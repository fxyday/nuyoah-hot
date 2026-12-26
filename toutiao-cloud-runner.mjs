import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const STATS_PATH = path.join(__dirname, 'account-stats.json');
const CLOUD_LEDGER_PATH = path.join(__dirname, 'cloud-publish-ledger.json');
const SESSIONS_DIR = path.join(__dirname, '.cloud-sessions');
const ADMIN_STATE_PATH = path.join(__dirname, 'toutiao-admin-state.json');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) out[a.slice(2, eq)] = a.slice(eq + 1);
      else out[a.slice(2)] = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
    }
  }
  return out;
}

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    year: bj.getUTCFullYear(),
    dateStr: bj.toISOString().slice(0, 10),
    hm: bj.toISOString().slice(11, 16),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
  };
}

function readJsonSafe(p, fb) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}
  return fb;
}

function writeJsonSafe(p, obj) {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, p);
}

function parseProxyEnv() {
  const raw = (process.env.TOUTIAO_CHINA_PROXY || '').trim();
  if (!raw) return undefined;
  try {
    const u = new URL(/^https?:\/\/|^socks5?:\/\//i.test(raw) ? raw : `http://${raw}`);
    return {
      server: `${u.protocol}//${u.hostname}${u.port ? ':' + u.port : ''}`,
      ...(u.username ? { username: decodeURIComponent(u.username) } : {}),
      ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
    };
  } catch {
    return { server: raw };
  }
}

function hydrateCloudSecrets() {
  let createdTempConfig = false;
  if (process.env.TOUTIAO_ACCOUNTS_CONFIG_B64) {
    const rawBuf = Buffer.from(process.env.TOUTIAO_ACCOUNTS_CONFIG_B64.trim(), 'base64');
    let text = '';
    try { text = zlib.gunzipSync(rawBuf).toString('utf8'); } catch { text = rawBuf.toString('utf8'); }
    JSON.parse(text); // Validate JSON before writing
    fs.writeFileSync(ACCOUNTS_CFG_PATH, text, 'utf8');
    createdTempConfig = true;
  }
  fs.mkdirSync(SESSIONS_DIR, { recursive: true });
  const sessionMap = {};
  if (process.env.TOUTIAO_SESSIONS_B64) {
    const rawBuf = Buffer.from(process.env.TOUTIAO_SESSIONS_B64.trim(), 'base64');
    let text = '';
    try { text = zlib.gunzipSync(rawBuf).toString('utf8'); } catch { text = rawBuf.toString('utf8'); }
    const bundle = JSON.parse(text);
    for (const [accId, stateObj] of Object.entries(bundle.accounts || bundle)) {
      const p = path.join(SESSIONS_DIR, `${accId}.json`);
      fs.writeFileSync(p, JSON.stringify(stateObj), 'utf8');
      sessionMap[accId] = p;
    }
  }
  return { createdTempConfig, sessionMap };
}

function cleanupCloudSecrets(createdTempConfig) {
  try { fs.rmSync(SESSIONS_DIR, { recursive: true, force: true }); } catch {}
  if (createdTempConfig) {
    try { fs.unlinkSync(ACCOUNTS_CFG_PATH); } catch {}
  }
}

function parseNum(s) {
  if (!s) return 0;
  s = String(s).trim().replace(/,/g, '');
  if (s.endsWith('万')) return Math.round(parseFloat(s) * 10000);
  return parseInt(s, 10) || 0;
}

function normalizePublishDate(timeStr, curYear, curDateStr) {
  if (!timeStr) return { date: curDateStr, time: '' };
  const mFull = timeStr.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/);
  if (mFull) return { date: `${mFull[1]}-${mFull[2]}-${mFull[3]}`, time: mFull[4] };
  const mShort = timeStr.match(/(\d{2})-(\d{2})\s+(\d{2}:\d{2})/);
  if (mShort) {
    let yr = curYear;
    const cand = `${yr}-${mShort[1]}-${mShort[2]}`;
    if (cand > curDateStr && mShort[1] === '12') yr -= 1;
    return { date: `${yr}-${mShort[1]}-${mShort[2]}`, time: mShort[3] };
  }
  return { date: curDateStr, time: '' };
}

async function launchCloudBrowser(proxyOpt) {
  const isCloudLinux = process.env.TOUTIAO_CLOUD_MODE === '1' || process.platform !== 'win32';
  const opts = {
    headless: true,
    ignoreDefaultArgs: ['--enable-automation'],
    args: [
      '--disable-blink-features=AutomationControlled',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--no-sandbox',
      '--renderer-process-limit=2',
    ],
  };
  if (!isCloudLinux) opts.channel = 'chrome';
  if (proxyOpt) opts.proxy = proxyOpt;
  return await chromium.launch(opts);
}

async function syncStatsForCloudAccount(browser, acc, sessionPath, maxPages = 4) {
  if (!sessionPath || !fs.existsSync(sessionPath)) {
    return { ok: false, reason: 'NO_SESSION' };
  }
  const ctx = await browser.newContext({
    storageState: sessionPath,
    viewport: { width: 1366, height: 880 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  await ctx.addInitScript(() => {
    try { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); } catch {}
  });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    await page.goto('https://mp.toutiao.com/profile_v4/manage/content/all', { waitUntil: 'domcontentloaded', timeout: 35000 }).catch(() => {});
    await page.waitForSelector('a[href*="/item/"], a[href*="/article/"], .byte-tabs-header-title', { timeout: 12000 }).catch(() => {});
    await sleep(1200);
    if (/\/auth\/|\/login/.test(page.url())) {
      return { ok: false, reason: 'SESSION_EXPIRED' };
    }
    const topTab = page.locator('.byte-tabs-header-title, [class*="tab-item"]').filter({ hasText: /^文章$/ }).first();
    if (await topTab.isVisible().catch(() => false)) {
      await topTab.click().catch(() => {});
      await sleep(1200);
    }

    const nowInfo = getBeijingNow();
    const byId = new Map();
    const grabPage = async () => {
      const rows = await page.evaluate(() => {
        const links = [...document.querySelectorAll('a[href*="/item/"], a[href*="/article/"]')];
        const seen = new Set();
        const out = [];
        for (const a of links) {
          let card = a.parentElement;
          while (card && card.parentElement) {
            const t = card.innerText || '';
            if (/展现/.test(t) && /阅读/.test(t) && /\d{2}-\d{2}\s+\d{2}:\d{2}/.test(t) && t.length < 650) {
              if (!seen.has(card)) {
                seen.add(card);
                const title = [...card.querySelectorAll('a')].map(x => x.innerText.trim()).find(s => s.length >= 6) || '';
                const timeM = t.match(/(?:\d{4}-)?\d{2}-\d{2}\s+\d{2}:\d{2}/);
                const impM = t.match(/展现\s*([\d.,]+万?)/);
                const readM = t.match(/阅读\s*([\d.,]+万?)/);
                const likeM = t.match(/点赞\s*([\d.,]+万?)/);
                const cmtM = t.match(/评论\s*([\d.,]+万?)/);
                const idM = (a.href || '').match(/(?:item|article)\/(\d+)/);
                out.push({
                  itemId: idM ? idM[1] : a.href,
                  href: a.href.split('?')[0],
                  title,
                  timeRaw: timeM ? timeM[0] : '',
                  impressionsRaw: impM ? impM[1] : '0',
                  readsRaw: readM ? readM[1] : '0',
                  likesRaw: likeM ? likeM[1] : '0',
                  commentsRaw: cmtM ? cmtM[1] : '0',
                  pushed: t.includes('已推送'),
                  firstPub: t.includes('首发'),
                });
              }
              break;
            }
            card = card.parentElement;
          }
        }
        return out;
      }).catch(() => []);
      for (const r of rows) {
        if (!r.title || !r.itemId || byId.has(r.itemId)) continue;
        const dt = normalizePublishDate(r.timeRaw, nowInfo.year, nowInfo.dateStr);
        const impressions = parseNum(r.impressionsRaw);
        const reads = parseNum(r.readsRaw);
        const likes = parseNum(r.likesRaw);
        const comments = parseNum(r.commentsRaw);
        byId.set(r.itemId, {
          id: r.itemId,
          title: r.title,
          date: dt.date,
          time: dt.time,
          impressions,
          reads,
          likes,
          comments,
          ctr: impressions > 0 ? +(reads / impressions * 100).toFixed(2) : 0,
          firstPub: r.firstPub,
          pushed: r.pushed,
          tier: reads >= 10000 ? 't10k' : (reads >= 5000 ? 't5k' : (reads >= 1000 ? 't1k' : (reads >= 100 ? 't100' : 'tLow'))),
          url: r.href,
        });
      }
    };

    await grabPage();
    for (let p = 2; p <= maxPages; p++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(300);
      const pBtn = page.locator(`[class*="pagination"] >> text="${p}"`).first();
      if (!(await pBtn.isVisible().catch(() => false))) break;
      await pBtn.click().catch(() => {});
      await sleep(1600);
      await grabPage();
    }
    return { ok: true, articles: [...byId.values()] };
  } finally {
    await ctx.close().catch(() => {});
  }
}

function mergeScrapedIntoAccountStats(accId, scrapedArticles) {
  const now = getBeijingNow();
  const stats = readJsonSafe(STATS_PATH, { updatedAt: now.fullStr, today: now.dateStr, accounts: [] });
  let accObj = (stats.accounts || []).find(a => a.id === accId);
  if (!accObj) return;
  accObj.daily = accObj.daily || {};

  const byDate = new Map();
  for (const a of scrapedArticles) {
    if (!byDate.has(a.date)) byDate.set(a.date, []);
    byDate.get(a.date).push(a);
  }
  for (const [dt, list] of byDate.entries()) {
    const prevList = accObj.daily[dt]?.articles || [];
    const mergedMap = new Map(prevList.map(x => [x.id || x.title, x]));
    for (const item of list) mergedMap.set(item.id || item.title, item);
    const merged = [...mergedMap.values()];
    const reads = merged.reduce((s, x) => s + Number(x.reads || 0), 0);
    const impressions = merged.reduce((s, x) => s + Number(x.impressions || 0), 0);
    const likes = merged.reduce((s, x) => s + Number(x.likes || 0), 0);
    const comments = merged.reduce((s, x) => s + Number(x.comments || 0), 0);
    accObj.daily[dt] = {
      total: merged.length,
      reads,
      impressions,
      likes,
      comments,
      ctr: impressions > 0 ? +(reads / impressions * 100).toFixed(2) : 0,
      t10k: merged.filter(x => x.reads >= 10000).length,
      t5k: merged.filter(x => x.reads >= 5000 && x.reads < 10000).length,
      t1k: merged.filter(x => x.reads >= 1000 && x.reads < 5000).length,
      t100: merged.filter(x => x.reads >= 100 && x.reads < 1000).length,
      tLow: merged.filter(x => x.reads < 100).length,
      firstPubCount: merged.filter(x => x.firstPub).length,
      articles: merged,
    };
  }
  stats.updatedAt = now.fullStr;
  stats.today = now.dateStr;
  writeJsonSafe(STATS_PATH, stats);
}

async function dismissDrawers(page) {
  await page.evaluate(() => {
    for (const dw of document.querySelectorAll('.ai-assistant-drawer, .byte-drawer-wrapper')) {
      if (dw.querySelector('.mp-ic-img-drawer') || dw.classList.contains('mp-ic-img-drawer')) continue;
      if (/本地上传|选择封面|正文图片/.test(dw.innerText || '')) continue;
      const closeBtn = dw.querySelector('.byte-drawer-close-icon, .byte-icon-close, [class*="close"]');
      if (closeBtn) closeBtn.click();
      else { dw.style.display = 'none'; dw.style.pointerEvents = 'none'; }
    }
  }).catch(() => {});
}

async function publishOneCloudArticle(browser, acc, sessionPath, art) {
  if (!sessionPath || !fs.existsSync(sessionPath)) return { status: 'NO_SESSION' };
  const title = String((art.titles && art.titles[0]) || '').trim();
  const body = String(art.body || '').trim();
  const paragraphs = body.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const dedupDir = path.join(__dirname, 'images_dedup', art.id);
  const imgs = (art.images || []).slice(0, 3).map((_, i) => path.join(dedupDir, `img_${i + 1}.jpg`)).filter(p => fs.existsSync(p));
  if (!title || title.length > 30 || !paragraphs.length || !imgs.length) return { status: 'INVALID_DRAFT' };

  const ctx = await browser.newContext({
    storageState: sessionPath,
    viewport: { width: 1380, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  await ctx.addInitScript(() => {
    try { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); } catch {}
  });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    await page.goto('https://mp.toutiao.com/profile_v4/graphic/publish', { waitUntil: 'domcontentloaded', timeout: 40000 }).catch(() => {});
    await sleep(3000);
    if (/\/auth\/|\/login/.test(page.url())) return { status: 'SESSION_EXPIRED' };
    const editor = page.locator('.ProseMirror').first();
    if (!(await editor.isVisible().catch(() => false))) return { status: 'EDITOR_NOT_READY' };

    await dismissDrawers(page);
    const titleBox = page.locator('textarea[placeholder*="请输入文章标题"]').first();
    await titleBox.click();
    await titleBox.fill(title);
    await sleep(1000);

    await editor.click();
    await sleep(400);
    let uploaded = 0;
    const midPara = Math.max(2, Math.min(paragraphs.length - 1, Math.ceil(paragraphs.length / 2)));
    const placeMap = new Map();
    if (imgs.length === 1) placeMap.set(1, 0);
    else if (imgs.length === 2) { placeMap.set(1, 0); placeMap.set(paragraphs.length, 1); }
    else { placeMap.set(1, 0); placeMap.set(midPara, 1); placeMap.set(paragraphs.length, 2); }

    for (let i = 0; i < paragraphs.length; i++) {
      await page.keyboard.insertText(paragraphs[i]);
      await sleep(randInt(350, 700));
      await page.keyboard.press('Enter');
      await sleep(250);
      if (placeMap.has(i + 1)) {
        const imgPath = imgs[placeMap.get(i + 1)];
        uploaded++;
        await page.locator('.syl-toolbar-tool.image').first().click();
        await sleep(900);
        const drawer = page.locator('.mp-ic-img-drawer').first();
        await drawer.waitFor({ state: 'visible', timeout: 10000 });
        await drawer.locator('input[type="file"]').first().setInputFiles(imgPath);
        await sleep(2500);
        const okBtn = drawer.locator('button.byte-btn-primary:has-text("确定"), button:has-text("插入")').first();
        if (await okBtn.isVisible().catch(() => false)) { await okBtn.click(); await sleep(1000); }
        await page.evaluate(() => {
          const pm = document.querySelector('.ProseMirror');
          if (!pm) return;
          pm.focus();
          const r = document.createRange();
          r.selectNodeContents(pm);
          r.collapse(false);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
        });
        await sleep(300);
        if (i < paragraphs.length - 1) await page.keyboard.press('Enter');
      }
    }

    // Cover: try 三图 if 3 images, fallback cleanly to auto single cover
    await dismissDrawers(page);
    if (imgs.length >= 3) {
      const tripleRadio = page.locator('label.byte-radio:has-text("三图")').first();
      if (await tripleRadio.isVisible().catch(() => false)) {
        await tripleRadio.click().catch(() => {});
        await sleep(1500);
      }
    }

    // 100% 投放广告赚收益 (if available), STRICT 0 首发!
    const adRadio = page.locator('label.byte-radio:has-text("投放广告赚收益")').first();
    if (await adRadio.isVisible({ timeout: 2500 }).catch(() => false)) {
      await adRadio.click().catch(() => {});
      await sleep(500);
    }
    const fpLabel = page.locator('label.byte-checkbox:has-text("头条首发")').first();
    if (await fpLabel.isVisible().catch(() => false)) {
      const checked = await fpLabel.evaluate(el => el.classList.contains('byte-checkbox-checked') || !!el.querySelector('input:checked')).catch(() => false);
      if (checked) await fpLabel.click().catch(() => {});
    }
    const stmtLabel = page.locator('label.byte-checkbox:has-text("个人观点，仅供参考")').first();
    if (await stmtLabel.isVisible().catch(() => false)) {
      const checked = await stmtLabel.evaluate(el => el.classList.contains('byte-checkbox-checked') || !!el.querySelector('input:checked')).catch(() => false);
      if (!checked) await stmtLabel.click().catch(() => {});
    }
    await sleep(randInt(18000, 28000)); // Natural human dwell before submitting

    await dismissDrawers(page);
    await page.locator('button.publish-btn-last, button:has-text("预览并发布")').first().click();
    await sleep(2200);
    const confirmBtn = page.locator('button.publish-btn-last:has-text("确认发布"), button.byte-btn-primary:has-text("确认发布")').last();
    await confirmBtn.waitFor({ state: 'visible', timeout: 12000 });
    await confirmBtn.click();

    const deadline = Date.now() + 16000;
    while (Date.now() < deadline) {
      await sleep(1000);
      const u = page.url();
      const txt = await page.evaluate(() => (document.body?.innerText || '').slice(0, 500)).catch(() => '');
      if (!u.includes('/graphic/publish') || /发布成功|作品管理/.test(txt)) {
        return { status: 'PUBLISHED', title, images: uploaded };
      }
      if (/安全验证|滑动验证|拖动滑块/.test(txt)) return { status: 'CAPTCHA_BLOCKED' };
    }
    return { status: 'PUBLISH_UNCERTAIN' };
  } catch (e) {
    return { status: 'ERROR', error: String(e && e.message || e).slice(0, 140) };
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const phase = args.phase || 'morning';
  const dryRun = args['dry-run'] === 'true';
  const maxPerAccInPhase = Math.max(1, Math.min(5, parseInt(args['per-account'] || '3', 10)));
  const now = getBeijingNow();
  const proxyOpt = parseProxyEnv();
  const { createdTempConfig, sessionMap } = hydrateCloudSecrets();

  const summary = { phase, date: now.dateStr, startedAt: now.fullStr, usingProxy: !!proxyOpt, statsSynced: [], harvested: 0, published: [], errors: [] };

  try {
    if (!fs.existsSync(ACCOUNTS_CFG_PATH)) {
      throw new Error('Missing accounts-config.json (set TOUTIAO_ACCOUNTS_CONFIG_B64 secret in GitHub Actions)');
    }
    const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [] });
    const activeAccounts = (cfg.accounts || []).filter(a => a.status === 'active');

    // 1. Sync live stats (including impressions, reads, likes, comments) for all accounts with cloud sessions
    if (Object.keys(sessionMap).length > 0) {
      const browser = await launchCloudBrowser(proxyOpt);
      try {
        for (const acc of activeAccounts) {
          const sp = sessionMap[acc.id];
          if (!sp) continue;
          const r = await syncStatsForCloudAccount(browser, acc, sp, phase === 'nightly' ? 6 : 3);
          if (r.ok) {
            mergeScrapedIntoAccountStats(acc.id, r.articles);
            summary.statsSynced.push({ account: acc.name, count: r.articles.length });
          } else {
            summary.errors.push(`${acc.name} stats sync: ${r.reason}`);
          }
        }
      } finally {
        await browser.close().catch(() => {});
      }
    } else {
      summary.errors.push('未检测到 TOUTIAO_SESSIONS_B64 Secret，跳过云端拉数与发文（仅跑本地数据复盘）');
    }

    // 2. Run Closed-Loop Nightly Review + Expected-vs-Actual Positive Feedback Engine BEFORE harvesting!
    execFileSync(process.execPath, [path.join(__dirname, 'nightly-review.mjs'), `--phase=${phase === 'nightly' ? 'nightly' : 'midday'}`, '--push=false'], { cwd: __dirname, stdio: 'inherit', timeout: 90000 });
    execFileSync(process.execPath, [path.join(__dirname, 'positive-feedback-engine.mjs')], { cwd: __dirname, stdio: 'inherit', timeout: 60000 });

    // 3. Harvest + Dedup + 6-Link Anti-Similarity Self-Check + Auto-Publish (morning / midday / evening)
    if (phase !== 'nightly' && phase !== 'review_only') {
      try {
        const hOut = execFileSync(process.execPath, [
          path.join(__dirname, 'harvest-daily-viral.mjs'),
          '--slot', `cloud_${phase}`,
          '--stories-per-slot', '6',
          '--per-account', '6',
          '--count', '30',
          '--max-hours', '36',
          '--min-reads', '5000',
          '--priority-reads', '10000',
          '--no-site-fallback',
        ], { cwd: __dirname, encoding: 'utf8', timeout: 420000, env: { ...process.env, TOUTIAO_CLOUD_MODE: '1' } });
        const jIdx = hOut.lastIndexOf('{');
        if (jIdx !== -1) {
          const parsed = JSON.parse(hOut.slice(jIdx));
          summary.harvested = Number(parsed.createdCount || 0);
        }
      } catch (e) {
        summary.errors.push(`harvest warning: ${String(e.message || e).slice(0, 120)}`);
      }

      // Run 6-link + 5-way cross-account anti-similarity compliance gate (auto-quarantines any off-vertical or duplicate draft!)
      execFileSync(process.execPath, [path.join(__dirname, 'toutiao-daily-selfcheck.mjs'), `--phase=cloud_${phase}`, '--fix=true'], { cwd: __dirname, stdio: 'inherit', timeout: 60000 });

      // Direct Auto-Publish (ZERO manual review needed!)
      if (!dryRun && Object.keys(sessionMap).length > 0) {
        const cloudLedger = readJsonSafe(CLOUD_LEDGER_PATH, { publishedIds: [], byDate: {} });
        const publishedSet = new Set(cloudLedger.publishedIds || []);
        const articlesDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
        const todayArts = (articlesDoc.articles || []).filter(a =>
          String(a.createdAt || '').startsWith(now.dateStr) &&
          a.reviewStatus !== 'rejected' &&
          !publishedSet.has(a.id)
        );

        const pyBin = process.platform === 'win32' ? 'python' : 'python3';
        const browser = await launchCloudBrowser(proxyOpt);
        try {
          for (const acc of activeAccounts) {
            const sp = sessionMap[acc.id];
            if (!sp) continue;
            const accDayRecs = cloudLedger.byDate?.[now.dateStr]?.[acc.id] || [];
            const dailyCap = Number(acc.dailyLimit || 10);
            const remain = Math.min(maxPerAccInPhase, Math.max(0, dailyCap - accDayRecs.length));
            if (remain <= 0) continue;

            const queue = todayArts
              .filter(a => (a.targetAccountId || a.exclusiveAccountId) === acc.id)
              .slice(0, remain);

            for (const art of queue) {
              // Ensure V8 cloud image dedup & cover_meta.json exist
              try {
                execFileSync(pyBin, [path.join(__dirname, 'cloud-image-dedup.py'), '--article-id', art.id], { cwd: __dirname, timeout: 45000 });
              } catch {}
              const res = await publishOneCloudArticle(browser, acc, sp, art);
              if (res.status === 'PUBLISHED') {
                publishedSet.add(art.id);
                cloudLedger.publishedIds = [...publishedSet].slice(-600);
                cloudLedger.byDate[now.dateStr] = cloudLedger.byDate[now.dateStr] || {};
                cloudLedger.byDate[now.dateStr][acc.id] = [...(cloudLedger.byDate[now.dateStr][acc.id] || []), {
                  articleId: art.id,
                  title: res.title,
                  publishedAt: getBeijingNow().fullStr,
                  source: 'cloud_github_actions',
                }];
                writeJsonSafe(CLOUD_LEDGER_PATH, cloudLedger);
                summary.published.push({ account: acc.name, title: res.title });
                // Anti-same-IP staggered delay (90~180s) between cloud publishes
                await sleep(randInt(90000, 180000));
              } else {
                summary.errors.push(`${acc.name} publish [${res.status}]: ${(art.titles?.[0] || art.id).slice(0, 24)}`);
                if (res.status === 'SESSION_EXPIRED' || res.status === 'CAPTCHA_BLOCKED') break;
              }
            }
          }
        } finally {
          await browser.close().catch(() => {});
        }
      }
    } else {
      execFileSync(process.execPath, [path.join(__dirname, 'toutiao-daily-selfcheck.mjs'), `--phase=cloud_${phase}`, '--fix=true'], { cwd: __dirname, stdio: 'inherit', timeout: 60000 });
    }

    // Refresh latestPositiveFeedback & latestSelfCheck inside toutiao-admin-state.json so mobile UI reflects cloud updates immediately!
    const adminState = readJsonSafe(ADMIN_STATE_PATH, {});
    const fbDoc = readJsonSafe(path.join(__dirname, 'daily-positive-feedback.json'), {});
    const scDoc = readJsonSafe(path.join(__dirname, 'daily-selfcheck-reports.json'), {});
    adminState.updatedAt = getBeijingNow().fullStr;
    adminState.cloudLastRunAt = getBeijingNow().fullStr;
    adminState.cloudLastPhase = phase;
    if (fbDoc.latest) adminState.latestPositiveFeedback = fbDoc.latest;
    if (Array.isArray(fbDoc.history)) adminState.positiveFeedbackHistory = fbDoc.history.slice(0, 7);
    if (scDoc.latest) adminState.latestSelfCheck = scDoc.latest;
    writeJsonSafe(ADMIN_STATE_PATH, adminState);

    // Append human-readable Markdown report into GitHub Actions Step Summary!
    if (process.env.GITHUB_STEP_SUMMARY && fs.existsSync(path.join(__dirname, 'daily-positive-feedback-report.md'))) {
      const md = fs.readFileSync(path.join(__dirname, 'daily-positive-feedback-report.md'), 'utf8');
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n${md}\n\n### ☁️ 本次云端执行结果（${phase}）\n- 同步账号：${summary.statsSynced.length} 个 · 新抓入库：${summary.harvested} 篇 · 自动发布：${summary.published.length} 篇\n`, 'utf8');
    }

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    cleanupCloudSecrets(createdTempConfig);
  }
}

main().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});

import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const ADMIN_STATE_PATH = path.join(__dirname, 'toutiao-admin-state.json');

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

function hydrateAccountsConfigOnly() {
  let createdTempConfig = false;
  if (process.env.TOUTIAO_ACCOUNTS_CONFIG_B64) {
    const alreadyExisted = fs.existsSync(ACCOUNTS_CFG_PATH);
    const rawBuf = Buffer.from(process.env.TOUTIAO_ACCOUNTS_CONFIG_B64.trim(), 'base64');
    let text = '';
    try { text = zlib.gunzipSync(rawBuf).toString('utf8'); } catch { text = rawBuf.toString('utf8'); }
    const cfg = JSON.parse(text);
    // Overlay tracked non-secret account-verticals.json so Cloud ALWAYS uses latest verticals even if Secret wasn't re-pasted yet!
    const vertMapPath = path.join(__dirname, 'account-verticals.json');
    if (fs.existsSync(vertMapPath)) {
      try {
        const vm = JSON.parse(fs.readFileSync(vertMapPath, 'utf8'));
        const byAcc = vm && vm.verticalsByAccount;
        if (byAcc && Array.isArray(cfg.accounts)) {
          cfg.globalRules = cfg.globalRules || {};
          cfg.globalRules.weatherOnlyMode = false;
          for (const a of cfg.accounts) {
            if (Array.isArray(byAcc[a.id]) && byAcc[a.id].length) {
              a.verticals = byAcc[a.id];
              if (byAcc[a.id].includes('weather')) a.preferredProvinces = [];
            }
          }
        }
      } catch {}
    }
    fs.writeFileSync(ACCOUNTS_CFG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
    createdTempConfig = !alreadyExisted;
  }
  return { createdTempConfig };
}

function mergeHarvestLedgers(remoteLedger, cloudLedger) {
  const base = (remoteLedger && typeof remoteLedger === 'object') ? { ...remoteLedger } : {};
  const src = (cloudLedger && typeof cloudLedger === 'object') ? cloudLedger : {};
  if (Array.isArray(base.runs) || Array.isArray(src.runs)) {
    const seen = new Set();
    const merged = [];
    for (const item of [...(src.runs || []), ...(base.runs || [])]) {
      const k = item && `${item.date || ''}|${item.slot || ''}|${item.executedAt || ''}`;
      if (!k || seen.has(k)) continue;
      seen.add(k);
      merged.push(item);
    }
    base.runs = merged.slice(0, 600);
  }
  if (Array.isArray(base.entries) || Array.isArray(src.entries)) {
    const seen = new Set();
    const merged = [];
    for (const item of [...(src.entries || []), ...(base.entries || [])]) {
      const k = item && (item.id || item.originId || item.articleId || JSON.stringify(item));
      if (!k || seen.has(k)) continue;
      seen.add(k);
      merged.push(item);
    }
    base.entries = merged.slice(0, 1500);
  }
  if (Array.isArray(base.seenOriginIds) || Array.isArray(src.seenOriginIds)) {
    base.seenOriginIds = [...new Set([...(src.seenOriginIds || []), ...(base.seenOriginIds || [])])].slice(0, 4000);
  }
  for (const [k, v] of Object.entries(src)) {
    if (k === 'runs' || k === 'entries' || k === 'seenOriginIds') continue;
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      base[k] = { ...base[k], ...v };
    } else if (v !== undefined) {
      base[k] = v;
    }
  }
  return base;
}

function cloudSmartMergeAndPush(phase, snapshot) {
  const git = (args) => execFileSync('git', args, { cwd: __dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const stageFiles = [
    'articles.json',
    'harvest-ledger.json',
    'nightly-reviews.json',
    'account-learning-profiles.json',
    'daily-positive-feedback.json',
    'daily-positive-feedback-report.md',
    'daily-selfcheck-reports.json',
    'toutiao-admin-state.json',
    'showcase/ai-wallpapers/ai-wallpapers-data.js',
    'cloud-wallpaper-engine/used-wallpaper-ledger.json',
    'index.html',
  ];

  git(['config', 'user.name', 'toutiao-cloud-bot']);
  git(['config', 'user.email', 'toutiao-cloud-bot@users.noreply.github.com']);

  // CRITICAL: Back up newly harvested images/ & images_review/ into os.tmpdir() BEFORE attempt loop!
  // Otherwise, if attempt 1 commits them -> push rejected -> attempt 2 runs `git reset --hard origin/main` and WIPES them from disk!
  const imgBackupRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-cloud-imgs-'));
  const backupIds = [...new Set((snapshot.newArticles || []).map(a => a && a.id).filter(Boolean))];
  const copyDirSync = (src, dst) => {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dst, { recursive: true });
    for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
      const s = path.join(src, ent.name);
      const d = path.join(dst, ent.name);
      if (ent.isDirectory()) copyDirSync(s, d);
      else fs.copyFileSync(s, d);
    }
  };
  for (const aid of backupIds) {
    copyDirSync(path.join(__dirname, 'images', aid), path.join(imgBackupRoot, 'images', aid));
    copyDirSync(path.join(__dirname, 'images_review', aid), path.join(imgBackupRoot, 'images_review', aid));
  }

  try {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      git(['fetch', 'origin', 'main']);
      git(['reset', '--hard', 'origin/main']);

      // Restore backed-up cloud images after git reset --hard so retries NEVER lose newly harvested images!
      for (const aid of backupIds) {
        copyDirSync(path.join(imgBackupRoot, 'images', aid), path.join(__dirname, 'images', aid));
        copyDirSync(path.join(imgBackupRoot, 'images_review', aid), path.join(__dirname, 'images_review', aid));
      }

      // 1. Smart-merge articles.json (preserve all PC review/publish state, prepend new cloud drafts)
      const remoteArts = readJsonSafe(ARTICLES_PATH, { updatedAt: '', articles: [] });
      const existingIds = new Set((remoteArts.articles || []).map(a => a && a.id).filter(Boolean));
      const freshNew = (snapshot.newArticles || []).filter(a => a && a.id && !existingIds.has(a.id));
      const mergedArticles = [...freshNew, ...(remoteArts.articles || [])];
      if (snapshot.quarantinedIds && snapshot.quarantinedIds.size > 0) {
        for (const a of mergedArticles) {
          if (a && snapshot.quarantinedIds.has(a.id) && a.reviewStatus !== 'published') {
            a.reviewStatus = 'rejected';
            if (snapshot.quarantineReasons[a.id]) a.rejectReason = snapshot.quarantineReasons[a.id];
          }
        }
      }
      remoteArts.articles = mergedArticles;
      remoteArts.updatedAt = getBeijingNow().fullStr.slice(0, 16);
      writeJsonSafe(ARTICLES_PATH, remoteArts);

      // 2. Smart-merge harvest-ledger.json
      if (snapshot.harvestLedger) {
        const remoteLedger = readJsonSafe(path.join(__dirname, 'harvest-ledger.json'), {});
        writeJsonSafe(path.join(__dirname, 'harvest-ledger.json'), mergeHarvestLedgers(remoteLedger, snapshot.harvestLedger));
      }

      // 3. Write cloud-computed review / learning / feedback / selfcheck outputs
      if (snapshot.nightlyReviewsText) fs.writeFileSync(path.join(__dirname, 'nightly-reviews.json'), snapshot.nightlyReviewsText, 'utf8');
      if (snapshot.learningProfilesText) fs.writeFileSync(path.join(__dirname, 'account-learning-profiles.json'), snapshot.learningProfilesText, 'utf8');
      if (snapshot.positiveFeedbackText) fs.writeFileSync(path.join(__dirname, 'daily-positive-feedback.json'), snapshot.positiveFeedbackText, 'utf8');
      if (snapshot.positiveFeedbackMdText) fs.writeFileSync(path.join(__dirname, 'daily-positive-feedback-report.md'), snapshot.positiveFeedbackMdText, 'utf8');
      if (snapshot.selfCheckText) fs.writeFileSync(path.join(__dirname, 'daily-selfcheck-reports.json'), snapshot.selfCheckText, 'utf8');

      // 4. Smart-overlay toutiao-admin-state.json (preserve PC live stats/cookies; overlay cloud metadata & feedback)
      const remoteAdmin = readJsonSafe(ADMIN_STATE_PATH, {});
      remoteAdmin.updatedAt = getBeijingNow().fullStr;
      remoteAdmin.cloudLastRunAt = snapshot.cloudLastRunAt;
      remoteAdmin.cloudLastPhase = phase;
      remoteAdmin.cloudMode = 'HARVEST_AND_REVIEW_ONLY';
      if (snapshot.latestPositiveFeedback) remoteAdmin.latestPositiveFeedback = snapshot.latestPositiveFeedback;
      if (snapshot.positiveFeedbackHistory) remoteAdmin.positiveFeedbackHistory = snapshot.positiveFeedbackHistory;
      if (snapshot.latestSelfCheck) remoteAdmin.latestSelfCheck = snapshot.latestSelfCheck;
      writeJsonSafe(ADMIN_STATE_PATH, remoteAdmin);

      // 4b. Daily AI Dynamic Wallpapers Cloud Harvest (10 distinct styles, domestic + global, idempotent once per Beijing day)
      try {
        const wpScript = path.join(__dirname, 'cloud-wallpaper-engine', 'harvest-daily-wallpapers.mjs');
        if (fs.existsSync(wpScript)) {
          execFileSync(process.execPath, [wpScript], { cwd: __dirname, stdio: 'inherit', timeout: 75000 });
        }
      } catch (wpErr) {
        console.warn(`[AI-Wallpapers] non-fatal cloud harvest warning: ${String(wpErr && wpErr.message || wpErr).slice(0, 180)}`);
      }

      // 5. Stage explicit whitelist + cloud-generated images
      const toAdd = stageFiles.filter(f => fs.existsSync(path.join(__dirname, f)));
      if (fs.existsSync(path.join(__dirname, 'images'))) toAdd.push('images/');
      if (fs.existsSync(path.join(__dirname, 'images_review'))) toAdd.push('images_review/');
      git(['add', '--', ...toAdd]);

      const status = git(['status', '--porcelain']);
      if (!status) {
        return { pushed: true, attempt, note: 'no_changes' };
      }

      git(['commit', '-m', `chore(cloud-${phase}): zero-risk harvest, dedup images & positive-feedback report`]);
      git(['push', 'origin', 'main']);
      return { pushed: true, attempt, note: 'pushed_cleanly' };
    } catch (err) {
      const msg = String(err && (err.stderr || err.message) || err).slice(0, 260);
      console.warn(`[CloudSmartPush] attempt ${attempt}/3 failed: ${msg}`);
      if (attempt === 3) {
        return { pushed: false, attempt, error: msg };
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2500);
    }
  }
  return { pushed: false, attempt: 3, error: 'exhausted_retries' };
  } finally {
    try { fs.rmSync(imgBackupRoot, { recursive: true, force: true }); } catch {}
  }
}

function mirrorDedupToReview(articleId) {
  const dedupDir = path.join(__dirname, 'images_dedup', articleId);
  const revDir = path.join(__dirname, 'images_review', articleId);
  if (!fs.existsSync(dedupDir)) return 0;
  fs.mkdirSync(revDir, { recursive: true });
  const imgs = fs.readdirSync(dedupDir).filter(f => /^img_\d+\.jpg$/i.test(f)).sort();
  for (const f of imgs) {
    fs.copyFileSync(path.join(dedupDir, f), path.join(revDir, f));
  }
  return imgs.length;
}

/**
 * ZERO-RISK CLOUD HARVEST & POSITIVE-FEEDBACK RUNNER
 * - Strictly ANONYMOUS public harvesting + local JSON positive-feedback analytics + V8 image scrubbing + 5-way anti-similarity check.
 * - ZERO account cookies, ZERO mp.toutiao.com login, ZERO cloud publishing -> 0% overseas-IP risk to any Toutiao account!
 * - When the user's PC boots up, server.js automatically git-pulls these pre-baked drafts & images and publishes safely from home IP!
 */
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawPhase = args.phase || 'morning';
  const now = getBeijingNow();
  const bjHour = parseInt(now.hm.slice(0, 2), 10);
  // ALWAYS harvest on every scheduled cloud run (morning / midday / evening / nightly — even if GitHub cron drifts to 03:27 or 18:38 Beijing!).
  // Only skip harvesting on explicit manual '--phase=review_only'. Anonymous cloud harvesting has ZERO account risk and prevents morning draft starvation!
  let phase = rawPhase;
  if (rawPhase === 'nightly' && bjHour >= 5 && bjHour < 22) {
    phase = bjHour < 11 ? 'morning' : (bjHour < 15 ? 'midday' : 'evening');
    console.log(`[CloudPhaseGuard] Detected delayed daytime cron at Beijing ${now.hm} (raw=${rawPhase}) -> auto-recovered to harvest phase=${phase}`);
  }
  let { createdTempConfig } = hydrateAccountsConfigOnly();

  const summary = {
    mode: 'ZERO_RISK_HARVEST_AND_REVIEW_ONLY',
    phase,
    date: now.dateStr,
    startedAt: now.fullStr,
    cloudAccountLoginUsed: false,
    cloudPublishPerformed: false,
    harvested: 0,
    byAccount: {},
    imagesProcessed: 0,
    selfCheckScore: null,
    errors: [],
  };

  try {
    if (!fs.existsSync(ACCOUNTS_CFG_PATH)) {
      throw new Error('Missing accounts-config.json (set TOUTIAO_ACCOUNTS_CONFIG_B64 secret in GitHub Actions)');
    }

    // 1. Run Closed-Loop Review + Expected-vs-Actual Positive Feedback Engine FIRST (zero network/cookies; tunes next harvest's copy & image rules!)
    try {
      execFileSync(process.execPath, [
        path.join(__dirname, 'nightly-review.mjs'),
        `--phase=${phase === 'nightly' ? 'nightly' : 'midday'}`,
        '--push=false',
      ], { cwd: __dirname, stdio: 'inherit', timeout: 90000 });
    } catch (e) {
      summary.errors.push(`nightly-review warning: ${String(e.message || e).slice(0, 120)}`);
    }

    try {
      execFileSync(process.execPath, [path.join(__dirname, 'positive-feedback-engine.mjs')], {
        cwd: __dirname,
        stdio: 'inherit',
        timeout: 60000,
      });
    } catch (e) {
      summary.errors.push(`positive-feedback warning: ${String(e.message || e).slice(0, 120)}`);
    }

    // 2. Anonymous Public Viral Harvest (morning / midday / evening) — ZERO cookies, ZERO login!
    const preHarvestIds = new Set(
      (readJsonSafe(ARTICLES_PATH, { articles: [] }).articles || [])
        .map(a => a && a.id)
        .filter(Boolean)
    );
    const createdIds = [];
    if (phase !== 'review_only') {
      try {
        execFileSync(process.execPath, [
          path.join(__dirname, 'harvest-daily-viral.mjs'),
          '--slot', `cloud_${phase}`,
          '--stories-per-slot', '10',
          '--per-account', '10',
          '--count', '50',
          '--max-hours', '48',
          '--min-reads', '5000',
          '--priority-reads', '10000',
          '--no-site-fallback',
        ], {
          cwd: __dirname,
          encoding: 'utf8',
          timeout: 420000,
          env: { ...process.env, TOUTIAO_CLOUD_MODE: '1' },
        });
      } catch (e) {
        summary.errors.push(`harvest warning: ${String(e.message || e).slice(0, 140)}`);
      }

      // Diff articles.json directly (100% immune to nested JSON / log text in stdout!)
      const artsDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
      const newlyAdded = (artsDoc.articles || []).filter(a => a && a.id && !preHarvestIds.has(a.id));
      summary.harvested = newlyAdded.length;
      for (const a of newlyAdded) {
        createdIds.push(a.id);
        const accKey = a.targetAccountId || 'unknown';
        summary.byAccount[accKey] = (summary.byAccount[accKey] || 0) + 1;
      }

      // 3. V8 Cloud Watermark Scrub + Bright Editorial Filter + Cover Score for every newly harvested article
      const pyBin = process.platform === 'win32' ? 'python' : 'python3';
      const targetIds = createdIds.length
        ? createdIds
        : (artsDoc.articles || []).filter(a => String(a.createdAt || '').startsWith(now.dateStr) && a.reviewStatus !== 'rejected').slice(0, 30).map(a => a.id);

      for (const aid of targetIds) {
        try {
          execFileSync(pyBin, [path.join(__dirname, 'cloud-image-dedup.py'), '--article-id', aid], { cwd: __dirname, timeout: 45000 });
          if (mirrorDedupToReview(aid) > 0) summary.imagesProcessed++;
        } catch {}
      }
    }

    // 4. Run 6-Link Compliance + 5-Way Cross-Account Anti-Similarity Self-Check (auto-quarantines any off-vertical or duplicate draft!)
    try {
      const scOut = execFileSync(process.execPath, [
        path.join(__dirname, 'toutiao-daily-selfcheck.mjs'),
        `--phase=cloud_${phase}`,
        '--fix=true',
      ], { cwd: __dirname, encoding: 'utf8', timeout: 60000 });
      const jIdx = scOut.indexOf('{');
      if (jIdx !== -1) {
        const scObj = JSON.parse(scOut.slice(jIdx));
        summary.selfCheckScore = scObj.score;
      }
    } catch (e) {
      summary.errors.push(`selfcheck warning: ${String(e.message || e).slice(0, 120)}`);
    }

    // 5. Refresh mobile admin state snapshot with latest Positive Feedback & Self-Check
    const adminState = readJsonSafe(ADMIN_STATE_PATH, {});
    const fbDoc = readJsonSafe(path.join(__dirname, 'daily-positive-feedback.json'), {});
    const scDoc = readJsonSafe(path.join(__dirname, 'daily-selfcheck-reports.json'), {});
    const runFinishedAt = getBeijingNow().fullStr;
    adminState.updatedAt = runFinishedAt;
    adminState.cloudLastRunAt = runFinishedAt;
    adminState.cloudLastPhase = phase;
    adminState.cloudMode = 'HARVEST_AND_REVIEW_ONLY';
    if (fbDoc.latest) adminState.latestPositiveFeedback = fbDoc.latest;
    if (Array.isArray(fbDoc.history)) adminState.positiveFeedbackHistory = fbDoc.history.slice(0, 7);
    if (scDoc.latest) adminState.latestSelfCheck = scDoc.latest;
    writeJsonSafe(ADMIN_STATE_PATH, adminState);

    // 6. Conflict-proof smart-merge & push on GitHub Actions (eliminates JSON rebase conflicts with concurrent PC 15m live stats pushes!)
    if (process.env.GITHUB_ACTIONS === 'true') {
      if (createdTempConfig) {
        try { fs.unlinkSync(ACCOUNTS_CFG_PATH); } catch {}
        createdTempConfig = false;
      }
      const postArtsDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
      const createdIdSet = new Set(createdIds);
      const newArticles = (postArtsDoc.articles || []).filter(a => a && createdIdSet.has(a.id));
      const quarantinedIds = new Set();
      const quarantineReasons = {};
      for (const a of (postArtsDoc.articles || [])) {
        if (a && a.reviewStatus === 'rejected' && String(a.rejectReason || '').includes('自检')) {
          quarantinedIds.add(a.id);
          quarantineReasons[a.id] = a.rejectReason;
        }
      }
      const readRawIfExists = (name) => {
        const fp = path.join(__dirname, name);
        return fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : null;
      };
      const pushRes = cloudSmartMergeAndPush(phase, {
        newArticles,
        quarantinedIds,
        quarantineReasons,
        harvestLedger: readJsonSafe(path.join(__dirname, 'harvest-ledger.json'), null),
        nightlyReviewsText: readRawIfExists('nightly-reviews.json'),
        learningProfilesText: readRawIfExists('account-learning-profiles.json'),
        positiveFeedbackText: readRawIfExists('daily-positive-feedback.json'),
        positiveFeedbackMdText: readRawIfExists('daily-positive-feedback-report.md'),
        selfCheckText: readRawIfExists('daily-selfcheck-reports.json'),
        cloudLastRunAt: runFinishedAt,
        latestPositiveFeedback: fbDoc.latest || null,
        positiveFeedbackHistory: Array.isArray(fbDoc.history) ? fbDoc.history.slice(0, 7) : null,
        latestSelfCheck: scDoc.latest || null,
      });
      summary.cloudSmartPush = pushRes;
      if (!pushRes.pushed) {
        throw new Error(`CloudSmartPush failed after retries: ${pushRes.error}`);
      }
    }

    if (process.env.GITHUB_STEP_SUMMARY && fs.existsSync(path.join(__dirname, 'daily-positive-feedback-report.md'))) {
      const md = fs.readFileSync(path.join(__dirname, 'daily-positive-feedback-report.md'), 'utf8');
      fs.appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        `\n${md}\n\n### ☁️ 云端零风控抓稿与复盘结果（${phase} · 不登录账号 / 不云端发文）\n- 新抓入库：**${summary.harvested}** 篇（各号：${JSON.stringify(summary.byAccount)}）\n- 已完成云端去水印洗图：**${summary.imagesProcessed}** 篇\n- 6环+跨号防雷同自检得分：**${summary.selfCheckScore ?? '--'} 分**\n- 发稿方式：待本机开机后由国内家庭 IP 自动拉取并免审错峰发布（0 异地登录风险）\n`,
        'utf8'
      );
    }

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    if (createdTempConfig) {
      try { fs.unlinkSync(ACCOUNTS_CFG_PATH); } catch {}
    }
  }
}

main().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});

import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const ACCOUNT_STATS_PATH = path.join(__dirname, 'account-stats.json');
const DRAFTS_LEDGER_PATH = path.join(__dirname, 'toutiao-drafts-ledger.json');
const AUTO_PUB_SCRIPT = path.join(__dirname, 'toutiao-auto-publish.mjs');

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    dateStr: bj.toISOString().slice(0, 10),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
  };
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function readJsonSafe(p, fb) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fb; } }
function writeJsonSafe(p, obj) {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, p);
}
function normTitle(t) {
  return String(t || '').replace(/[\s，。！？、：；“”"'（）()【】\[\]-]/g, '').slice(0, 16);
}
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
      out[k] = v;
    }
  }
  return out;
}

function loadPublishedTitleSet(accountId) {
  const set = new Set();
  const st = readJsonSafe(ACCOUNT_STATS_PATH, {});
  const accStats = st?.accounts?.[accountId] || st?.[accountId] || null;
  for (const row of (accStats?.articles || accStats?.recentArticles || [])) {
    if (row && row.title) set.add(normTitle(row.title));
  }
  return set;
}

async function saveOneDraft(accountId, art, minEditSec) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [
      AUTO_PUB_SCRIPT,
      '--account', accountId,
      '--article-id', art.id,
      '--draft-only', 'true',
      '--allow-stale', 'true',
      '--min-edit-seconds', String(minEditSec),
    ], {
      cwd: __dirname,
      timeout: 180000,
      windowsHide: true,
      maxBuffer: 4 * 1024 * 1024,
    });
    const m = String(stdout || '').match(/\{[\s\S]*\}\s*$/);
    if (m) {
      const j = JSON.parse(m[0]);
      return { ok: j.status === 'DRAFT_SAVED', data: j };
    }
    return { ok: false, error: `UNEXPECTED_OUT:${String(stdout || stderr).slice(-300)}` };
  } catch (err) {
    const out = String(err?.stdout || err?.stderr || err?.message || '');
    const m = out.match(/\{[\s\S]*\}\s*$/);
    if (m) {
      try { return { ok: false, data: JSON.parse(m[0]) }; } catch {}
    }
    return { ok: false, error: out.slice(-400) };
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const now = getBeijingNow();
  const targetDate = args['date'] || now.dateStr;
  const maxPerAcc = Math.max(1, parseInt(args['max-per-account'] || '10', 10));
  const minGapSec = Math.max(15, parseInt(args['min-gap-sec'] || '75', 10));
  const maxGapSec = Math.max(minGapSec, parseInt(args['max-gap-sec'] || '150', 10));
  const minReads = Math.max(0, parseInt(args['min-reads'] || '5001', 10));
  const minEditSec = Math.max(10, parseInt(args['min-edit-seconds'] || '16', 10));
  const onlyOne = args['one-per-account'] === 'true';

  const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [] });
  const targetAccIds = args['accounts']
    ? String(args['accounts']).split(',').map(s => s.trim()).filter(Boolean)
    : (cfg.accounts || []).filter(a => a.status === 'active' && a.autoDraftEnabled === true).map(a => a.id);

  if (!targetAccIds.length) {
    console.log(JSON.stringify({ ok: true, saved: 0, message: 'No target accounts for auto-draft.' }));
    return;
  }

  const artsDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
  const ledger = readJsonSafe(DRAFTS_LEDGER_PATH, { updatedAt: '', savedArticleIds: [], byAccountDaily: {} });
  if (!Array.isArray(ledger.savedArticleIds)) ledger.savedArticleIds = [];
  if (!ledger.byAccountDaily) ledger.byAccountDaily = {};
  if (!ledger.byAccountDaily[targetDate]) ledger.byAccountDaily[targetDate] = {};
  const savedSet = new Set(ledger.savedArticleIds);

  // Build per-account queues of unsaved approved >5000-read articles for targetDate
  const queuesByAcc = new Map();
  for (const accId of targetAccIds) {
    const doneToday = Array.isArray(ledger.byAccountDaily[targetDate][accId]) ? ledger.byAccountDaily[targetDate][accId] : [];
    const doneTitles = new Set(doneToday.map(x => normTitle(x.title)));
    const pubTitles = loadPublishedTitleSet(accId);
    const remainCap = Math.max(0, (onlyOne ? 1 : maxPerAcc) - (onlyOne ? 0 : doneToday.length));
    if (remainCap <= 0) {
      queuesByAcc.set(accId, []);
      continue;
    }
    const list = (artsDoc.articles || [])
      .filter(a => {
        const aid = a.targetAccountId || a.exclusiveAccountId;
        if (aid !== accId) return false;
        if (a.reviewStatus !== 'approved') return false;
        if (!String(a.rewrittenBy || '').includes('antigravity')) return false;
        if (String(a.createdAt || '').slice(0, 10) !== targetDate) return false;
        if (Number(a.sourceReadCount || 0) < minReads) return false;
        if (savedSet.has(a.id)) return false;
        const t = (a.titles && a.titles[0]) || '';
        const nt = normTitle(t);
        if (!nt || doneTitles.has(nt) || pubTitles.has(nt)) return false;
        return true;
      })
      .sort((a, b) => Number(b.sourceReadCount || 0) - Number(a.sourceReadCount || 0))
      .slice(0, remainCap);
    queuesByAcc.set(accId, list);
  }

  // Round-robin interleave across accounts so consecutive saves to the SAME account are spaced 2x longer!
  const interleaved = [];
  let added = true;
  while (added) {
    added = false;
    for (const accId of targetAccIds) {
      const q = queuesByAcc.get(accId) || [];
      if (q.length > 0) {
        interleaved.push({ accId, art: q.shift() });
        added = true;
      }
    }
  }

  console.error(`[AutoDraft] ${now.fullStr} Queued ${interleaved.length} draft(s) across [${targetAccIds.join(', ')}] (stagger ${minGapSec}~${maxGapSec}s, minReads>=${minReads})`);
  if (!interleaved.length) {
    console.log(JSON.stringify({ ok: true, saved: 0, message: 'All qualifying articles already saved to drafts.' }));
    return;
  }

  const blockedAccs = new Set();
  const results = [];

  for (let i = 0; i < interleaved.length; i++) {
    const { accId, art } = interleaved[i];
    if (blockedAccs.has(accId)) continue;
    const title = (art.titles && art.titles[0]) || '';
    console.error(`[AutoDraft] (${i + 1}/${interleaved.length}) Saving draft -> [${accId}] ${title} (源文${art.sourceReadCount}读)...`);
    const res = await saveOneDraft(accId, art, minEditSec);
    if (res.ok) {
      const curNow = getBeijingNow();
      if (!ledger.savedArticleIds.includes(art.id)) ledger.savedArticleIds.push(art.id);
      if (!Array.isArray(ledger.byAccountDaily[targetDate][accId])) ledger.byAccountDaily[targetDate][accId] = [];
      ledger.byAccountDaily[targetDate][accId].push({
        articleId: art.id,
        title,
        sourceReadCount: art.sourceReadCount || 0,
        savedAt: curNow.fullStr,
        draftUrl: res.data?.draftUrl || '',
        draftSavedConfirmed: !!res.data?.draftSavedConfirmed,
        adEnabled: !!res.data?.adEnabled,
        firstPublishEnabled: !!res.data?.firstPublishEnabled,
        images: res.data?.bodyImagesRendered || 0,
      });
      ledger.updatedAt = curNow.fullStr;
      writeJsonSafe(DRAFTS_LEDGER_PATH, ledger);
      console.error(`[AutoDraft] ✅ SAVED [${accId}] ${title} (imgs=${res.data?.bodyImagesRendered}, ad=${res.data?.adEnabled}, 0首发=${!res.data?.firstPublishEnabled})`);
      results.push({ accId, articleId: art.id, title, ok: true });
    } else {
      const st = res.data?.status || res.error || 'UNKNOWN';
      console.error(`[AutoDraft] ❌ FAILED [${accId}] ${title}: ${st}`);
      results.push({ accId, articleId: art.id, title, ok: false, reason: st });
      if (/CAPTCHA|LOGIN|EXPIRED|RISK/i.test(String(st))) {
        blockedAccs.add(accId);
        console.error(`[AutoDraft] ⚠️ Pausing further draft saves for ${accId} due to ${st}`);
      }
    }

    if (i < interleaved.length - 1) {
      const next = interleaved[i + 1];
      if (!blockedAccs.has(next.accId)) {
        const waitSec = randInt(minGapSec, maxGapSec);
        console.error(`[AutoDraft] ⏳ Stagger wait ${waitSec}s before next draft...`);
        await sleep(waitSec * 1000);
      }
    }
  }

  console.log(JSON.stringify({
    ok: true,
    saved: results.filter(r => r.ok).length,
    failed: results.filter(r => !r.ok).length,
    blockedAccounts: [...blockedAccs],
    results,
  }, null, 2));
}

main().catch(err => {
  console.error('FATAL:', err && err.stack || err);
  process.exit(1);
});

import fs from 'fs';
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
    const rawBuf = Buffer.from(process.env.TOUTIAO_ACCOUNTS_CONFIG_B64.trim(), 'base64');
    let text = '';
    try { text = zlib.gunzipSync(rawBuf).toString('utf8'); } catch { text = rawBuf.toString('utf8'); }
    JSON.parse(text);
    fs.writeFileSync(ACCOUNTS_CFG_PATH, text, 'utf8');
    createdTempConfig = true;
  }
  return { createdTempConfig };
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
  const phase = args.phase || 'morning';
  const now = getBeijingNow();
  const { createdTempConfig } = hydrateAccountsConfigOnly();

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
    const createdIds = [];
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
        ], {
          cwd: __dirname,
          encoding: 'utf8',
          timeout: 420000,
          env: { ...process.env, TOUTIAO_CLOUD_MODE: '1' },
        });
        const jIdx = hOut.lastIndexOf('{');
        if (jIdx !== -1) {
          const parsed = JSON.parse(hOut.slice(jIdx));
          summary.harvested = Number(parsed.createdCount || 0);
          summary.byAccount = parsed.byAccount || {};
          for (const a of (parsed.articles || [])) {
            if (a && a.id) createdIds.push(a.id);
          }
        }
      } catch (e) {
        summary.errors.push(`harvest warning: ${String(e.message || e).slice(0, 140)}`);
      }

      // 3. V8 Cloud Watermark Scrub + Bright Editorial Filter + Cover Score for every newly harvested article
      const pyBin = process.platform === 'win32' ? 'python' : 'python3';
      const artsDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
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
    adminState.updatedAt = getBeijingNow().fullStr;
    adminState.cloudLastRunAt = getBeijingNow().fullStr;
    adminState.cloudLastPhase = phase;
    adminState.cloudMode = 'HARVEST_AND_REVIEW_ONLY';
    if (fbDoc.latest) adminState.latestPositiveFeedback = fbDoc.latest;
    if (Array.isArray(fbDoc.history)) adminState.positiveFeedbackHistory = fbDoc.history.slice(0, 7);
    if (scDoc.latest) adminState.latestSelfCheck = scDoc.latest;
    writeJsonSafe(ADMIN_STATE_PATH, adminState);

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

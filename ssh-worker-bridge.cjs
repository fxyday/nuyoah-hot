'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

function runCmdNoStdin(bin, args, { cwd, timeout = 120000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill('SIGTERM'); } catch {}
      reject(new Error(`Command timed out (${timeout}ms): ${bin} ${args.join(' ').slice(0, 120)}`));
    }, timeout);
    child.stdout.on('data', d => { if (stdout.length < 16 * 1024 * 1024) stdout += d.toString(); });
    child.stderr.on('data', d => { if (stderr.length < 4 * 1024 * 1024) stderr += d.toString(); });
    child.on('error', e => { clearTimeout(timer); reject(e); });
    child.on('close', code => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${bin} exited ${code}: ${(stderr || stdout).slice(-600)}`));
    });
  });
}

const SSH_HOST = process.env.TOUTIAO_SSH_HOST || 'ssh.mybi.top';
const REMOTE_DIR = process.env.TOUTIAO_SSH_DIR || '/home/fxy/project/product/toutiao-worker';
const REMOTE_CACHE_DIR = `${REMOTE_DIR}/.cache`;
const REMOTE_TMP_DIR = `${REMOTE_CACHE_DIR}/tmp`;
const REMOTE_XDG_CACHE = `${REMOTE_CACHE_DIR}/xdg`;
const REMOTE_NPM_CACHE = `${REMOTE_CACHE_DIR}/npm`;
const REMOTE_NODE_BIN = '/home/fxy/.local/node-v22/bin';
const REMOTE_PY_BIN = '/home/fxy/anaconda3/bin/python3';
const REMOTE_CHROME_BIN = '/home/stu1/.kombai-binaries/binaries/chrome-linux64/chrome';
// Server Ollama model permanently disabled per user instruction & V4.0 A/B audit (0.06 reads/article);
// articles are authored directly by Antigravity scheduled task + V4.0 quality gate!
const REMOTE_OLLAMA_URL = '';
const REMOTE_OLLAMA_MODEL = 'disabled';

const UPLOAD_CORE_FILES = [
  'harvest-daily-viral.mjs',
  'ssh-ollama-rewriter.mjs',
  'upgrade-pending-with-rtx3090.mjs',
  'toutiao-quality-gate.cjs',
  'toutiao-daily-selfcheck.mjs',
  'nightly-review.mjs',
  'positive-feedback-engine.mjs',
  'export-dedup-images.py',
  'run-v6-rgba.mjs',
  'detail.html',
  'auto-generate-weather.py',
  'proxy-config.mjs',
  'profile-lock.mjs',
  'accounts-config.json',
  'account-verticals.json',
  'account-stats.json',
  'account-learning-profiles.json',
  'articles.json',
  'global-dedup-registry.json',
  'harvest-ledger.json',
  'toutiao-health.json',
  'toutiao-warmup-ledger.json',
  'nightly-reviews.json',
  'daily-positive-feedback.json',
  'daily-selfcheck-reports.json',
  'weather-author-seeds.json',
  'sports-author-seeds.json',
  'viral-author-seeds.json',
];

function shellQuote(arg) {
  return `'${String(arg).replace(/'/g, `'\\''`)}'`;
}

async function runPipeTarUpload(repoDir, relFiles, timeoutMs = 60000) {
  const existing = relFiles.filter(f => fs.existsSync(path.join(repoDir, f)));
  if (!existing.length) return;
  const tmpTar = path.join(os.tmpdir(), `tt_up_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.tar.gz`);
  const remoteTar = `${REMOTE_TMP_DIR}/_sync_up.tar.gz`;
  try {
    await runCmdNoStdin('tar', ['-czf', tmpTar, ...existing], { cwd: repoDir, timeout: timeoutMs });
    await runCmdNoStdin('ssh', ['-n', '-T', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', SSH_HOST, `mkdir -p ${REMOTE_DIR} ${REMOTE_TMP_DIR} ${REMOTE_XDG_CACHE} ${REMOTE_NPM_CACHE}`], { timeout: 25000 });
    await runCmdNoStdin('scp', ['-q', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', tmpTar, `${SSH_HOST}:${remoteTar}`], { timeout: timeoutMs });
    await runCmdNoStdin('ssh', ['-n', '-T', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', SSH_HOST, `tar -xzf ${remoteTar} -C ${REMOTE_DIR} && rm -f ${remoteTar}`], { timeout: timeoutMs });
  } finally {
    try { fs.unlinkSync(tmpTar); } catch {}
  }
}

async function runPipeTarDownload(repoDir, remotePaths, timeoutMs = 150000) {
  const safeArgs = remotePaths.map(shellQuote).join(' ');
  const remoteTar = `${REMOTE_TMP_DIR}/_sync_down_${Date.now()}.tar.gz`;
  const tmpTar = path.join(os.tmpdir(), `tt_dn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.tar.gz`);
  try {
    const packCmd = `mkdir -p ${REMOTE_TMP_DIR} && cd ${REMOTE_DIR} && existing=""; for p in ${safeArgs}; do [ -e "$p" ] && existing="$existing $p"; done; if [ -n "$existing" ]; then tar -czf ${remoteTar} $existing && echo PACKED_OK; else echo PACKED_EMPTY; fi`;
    const { stdout } = await runCmdNoStdin('ssh', ['-n', '-T', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', SSH_HOST, packCmd], { timeout: timeoutMs });
    if (!String(stdout || '').includes('PACKED_OK')) return { gotBytes: 0 };
    await runCmdNoStdin('scp', ['-q', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', `${SSH_HOST}:${remoteTar}`, tmpTar], { timeout: timeoutMs });
    const size = fs.existsSync(tmpTar) ? fs.statSync(tmpTar).size : 0;
    if (size > 0) {
      const stageDir = path.join(os.tmpdir(), `tt_stage_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
      fs.mkdirSync(stageDir, { recursive: true });
      try {
        await runCmdNoStdin('tar', ['-xzf', tmpTar, '-C', stageDir], { timeout: timeoutMs });
        const copyRecursiveSafe = (src, dst) => {
          const st = fs.statSync(src);
          if (st.isDirectory()) {
            fs.mkdirSync(dst, { recursive: true });
            for (const entry of fs.readdirSync(src)) copyRecursiveSafe(path.join(src, entry), path.join(dst, entry));
          } else {
            fs.mkdirSync(path.dirname(dst), { recursive: true });
            const tmpDst = `${dst}.ssh_tmp_${process.pid}`;
            fs.copyFileSync(src, tmpDst);
            try { fs.renameSync(tmpDst, dst); } catch {
              fs.copyFileSync(tmpDst, dst);
              try { fs.unlinkSync(tmpDst); } catch {}
            }
          }
        };
        copyRecursiveSafe(stageDir, repoDir);
      } finally {
        try { fs.rmSync(stageDir, { recursive: true, force: true }); } catch {}
      }
    }
    await runCmdNoStdin('ssh', ['-n', '-T', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', SSH_HOST, `rm -f ${remoteTar}`], { timeout: 20000 }).catch(() => {});
    return { gotBytes: size };
  } finally {
    try { fs.unlinkSync(tmpTar); } catch {}
  }
}

async function execRemoteBash(scriptText, timeoutMs = 600000) {
  const cleanScript = String(scriptText || '').replace(/\r/g, '');
  return await runCmdNoStdin('ssh', [
    '-n', '-T',
    '-o', 'BatchMode=yes',
    '-o', 'ConnectTimeout=15',
    '-o', 'ServerAliveInterval=20',
    SSH_HOST,
    cleanScript,
  ], { timeout: timeoutMs });
}

function collectUploadFiles(repoDir) {
  const ledgers = fs.readdirSync(repoDir).filter(f => /^publish-ledger.*\.json$/.test(f));
  return [...new Set([...UPLOAD_CORE_FILES, ...ledgers])];
}

function readArticleIds(repoDir) {
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(repoDir, 'articles.json'), 'utf8'));
    return new Set((doc.articles || []).map(a => a && a.id).filter(Boolean));
  } catch {
    return new Set();
  }
}

/**
 * Offload heavy harvest + RTX 3090 Ollama Qwen2.5 deep originality rewrite + OpenCV/PIL image dedup
 * to ssh.mybi.top (ZERO local Windows RAM/CPU load!).
 */
async function runRemoteHarvestOnSsh(repoDir, cliArgs = [], timeoutMs = 720000) {
  const preIds = readArticleIds(repoDir);
  console.log(`[SSH-Worker] 正在同步状态到 ${SSH_HOST}（RTX 3090 + 62GB内存，零本地内存占用）...`);
  await runPipeTarUpload(repoDir, collectUploadFiles(repoDir), 45000);

  const quotedArgs = cliArgs.map(shellQuote).join(' ');
  const remoteCmd = [
    `export PATH="${REMOTE_NODE_BIN}:/home/fxy/anaconda3/bin:$PATH"`,
    `export TMPDIR="${REMOTE_TMP_DIR}"`,
    `export XDG_CACHE_HOME="${REMOTE_XDG_CACHE}"`,
    `export npm_config_cache="${REMOTE_NPM_CACHE}"`,
    `export PLAYWRIGHT_CHROME_PATH="${REMOTE_CHROME_BIN}"`,
    `export PYTHON_BIN="${REMOTE_PY_BIN}"`,
    `export OLLAMA_URL=""`,
    `export TOUTIAO_CLOUD_HARVEST="1"`,
    `mkdir -p "${REMOTE_TMP_DIR}" "${REMOTE_XDG_CACHE}" "${REMOTE_NPM_CACHE}"`,
    `cd ${REMOTE_DIR}`,
    `node harvest-daily-viral.mjs ${quotedArgs}`,
  ].join(' && ');

  console.log(`[SSH-Worker] 已在 ${SSH_HOST} 启动爆款抓取 + V6图片去水印（已禁用服务器模型，零本地内存占用）...`);
  const { stdout, stderr } = await execRemoteBash(remoteCmd, timeoutMs);

  // Pull updated articles.json & harvest-ledger.json first so we know exact new article IDs to download images for
  await runPipeTarDownload(repoDir, [
    'articles.json',
    'harvest-ledger.json',
    'weather-author-seeds.json',
    'sports-author-seeds.json',
  ], 45000);

  const postIds = readArticleIds(repoDir);
  const newIds = [...postIds].filter(id => !preIds.has(id));
  if (newIds.length > 0) {
    const imgDirs = [];
    for (const id of newIds) {
      imgDirs.push(`images/${id}`, `images_review/${id}`, `images_dedup/${id}`);
    }
    console.log(`[SSH-Worker] 正在拉回 ${newIds.length} 篇新文章的高清去重图片（${imgDirs.length} 目录）...`);
    await runPipeTarDownload(repoDir, imgDirs, 120000);
  }
  console.log(`[SSH-Worker] ✅ 远程制稿完成：新增 ${newIds.length} 篇高质量稿件（本地 0 爬虫/0 图片处理内存）`);
  return { ok: true, remote: SSH_HOST, model: REMOTE_OLLAMA_MODEL, createdIds: newIds, stdout, stderr };
}

/**
 * Offload nightly-review + positive-feedback-engine + V3.0 7-dimension selfcheck to ssh.mybi.top.
 */
async function runRemoteReviewAndSelfcheckOnSsh(repoDir, { phase = 'scheduled', runReview = true, runFeedback = true, runSelfcheck = true, applyFix = true } = {}, timeoutMs = 180000) {
  await runPipeTarUpload(repoDir, collectUploadFiles(repoDir), 45000);
  const steps = [
    `export PATH="${REMOTE_NODE_BIN}:/home/fxy/anaconda3/bin:$PATH"`,
    `export TMPDIR="${REMOTE_TMP_DIR}"`,
    `export XDG_CACHE_HOME="${REMOTE_XDG_CACHE}"`,
    `export npm_config_cache="${REMOTE_NPM_CACHE}"`,
    `export PYTHON_BIN="${REMOTE_PY_BIN}"`,
    `mkdir -p "${REMOTE_TMP_DIR}" "${REMOTE_XDG_CACHE}" "${REMOTE_NPM_CACHE}"`,
    `cd ${REMOTE_DIR}`,
  ];
  if (runReview) steps.push(`node nightly-review.mjs --phase=${shellQuote(phase)} --push=false`);
  if (runFeedback) steps.push(`node positive-feedback-engine.mjs`);
  if (runSelfcheck) steps.push(`node toutiao-daily-selfcheck.mjs --phase=${shellQuote(phase)} --fix=${applyFix ? 'true' : 'false'}`);

  const { stdout, stderr } = await execRemoteBash(steps.join(' && '), timeoutMs);

  await runPipeTarDownload(repoDir, [
    'nightly-reviews.json',
    'account-learning-profiles.json',
    'daily-positive-feedback.json',
    'daily-positive-feedback-report.md',
    'daily-selfcheck-reports.json',
    'articles.json',
  ], 45000);

  return { ok: true, remote: SSH_HOST, stdout, stderr };
}

module.exports = {
  SSH_HOST,
  REMOTE_DIR,
  REMOTE_OLLAMA_MODEL,
  runRemoteHarvestOnSsh,
  runRemoteReviewAndSelfcheckOnSsh,
};

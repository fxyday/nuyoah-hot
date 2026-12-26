import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const OUT_DIR = path.join(__dirname, '.cloud-secrets');

let withProfileLock = async (_id, _owner, fn) => await fn();
try {
  if (fs.existsSync(path.join(__dirname, 'profile-lock.mjs'))) {
    const mod = await import('./profile-lock.mjs');
    if (typeof mod.withProfileLock === 'function') withProfileLock = mod.withProfileLock;
  }
} catch {}

async function main() {
  if (!fs.existsSync(ACCOUNTS_CFG_PATH)) {
    throw new Error('accounts-config.json not found');
  }
  const cfgRaw = fs.readFileSync(ACCOUNTS_CFG_PATH, 'utf8');
  const cfg = JSON.parse(cfgRaw);
  const activeAccounts = (cfg.accounts || []).filter(a => a.status === 'active');

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const bundle = { exportedAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19), accounts: {} };
  const report = [];

  for (const acc of activeAccounts) {
    const pDir = path.join(__dirname, acc.profileDir || '');
    if (!fs.existsSync(pDir)) {
      report.push({ id: acc.id, name: acc.name, ok: false, reason: 'PROFILE_DIR_MISSING' });
      continue;
    }
    await withProfileLock(acc.id, 'cloud-export-sessions', async () => {
      const ctx = await chromium.launchPersistentContext(pDir, {
        channel: acc.channel || 'chrome',
        headless: true,
        args: ['--disable-blink-features=AutomationControlled', '--disable-gpu'],
      });
      try {
        const state = await ctx.storageState();
        // Keep ONLY Toutiao / ByteDance cookies so the GitHub Secret stays compact (< 48 KB!)
        const filteredCookies = (state.cookies || []).filter(c => /toutiao|bytedance|snssdk|toutiaocdn|zijieapi/i.test(c.domain || ''));
        bundle.accounts[acc.id] = { cookies: filteredCookies, origins: [] };
        report.push({ id: acc.id, name: acc.name, ok: filteredCookies.length > 0, cookies: filteredCookies.length });
      } finally {
        await ctx.close().catch(() => {});
      }
    }, { timeoutMs: 45000 });
  }

  const sessionsGzB64 = zlib.gzipSync(Buffer.from(JSON.stringify(bundle), 'utf8')).toString('base64');
  const cfgGzB64 = zlib.gzipSync(Buffer.from(cfgRaw, 'utf8')).toString('base64');

  fs.writeFileSync(path.join(OUT_DIR, 'TOUTIAO_SESSIONS_B64.txt'), sessionsGzB64, 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'TOUTIAO_ACCOUNTS_CONFIG_B64.txt'), cfgGzB64, 'utf8');

  console.log(JSON.stringify({
    ok: true,
    outputDir: OUT_DIR,
    sessionsB64Length: sessionsGzB64.length,
    configB64Length: cfgGzB64.length,
    accounts: report,
    nextStep: 'Paste TOUTIAO_SESSIONS_B64.txt & TOUTIAO_ACCOUNTS_CONFIG_B64.txt into GitHub Repo Settings -> Secrets and variables -> Actions (plus optional TOUTIAO_CHINA_PROXY). NEVER commit .cloud-secrets/!',
  }, null, 2));
}

main().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});

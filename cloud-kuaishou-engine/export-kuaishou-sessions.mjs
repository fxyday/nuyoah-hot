#!/usr/bin/env node
/**
 * Ultra-Lightweight Secure Kuaishou Session Exporter for GitHub Actions Cloud Runner.
 * Reads 4-account metadata from kuaishou-drama.json + non-locking cookie backup JSONs from
 * g:/e/Antigravity/kuaishou/data/chrome-profiles/*_cookies_backup.json,
 * compresses via gzip+base64 into .cloud-secrets/KUAISHOU_SESSIONS_B64.txt (100% .gitignored!).
 */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, '.cloud-secrets');
const DRAMA_JSON_PATH = path.join(REPO_ROOT, 'kuaishou-drama.json');
const PROFILES_DIR = 'g:/e/Antigravity/kuaishou/data/chrome-profiles';

function cstNow() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const snap = JSON.parse(fs.readFileSync(DRAMA_JSON_PATH, 'utf8'));
  const accounts = (snap.accounts || []).map((b) => b.account).filter(Boolean);
  const bundle = { exportedAt: cstNow(), accounts: {} };
  const report = [];

  for (const acc of accounts) {
    const key = acc.account_key;
    const backupCandidates = [
      path.join(PROFILES_DIR, key, 'kuaishou_session_backup.json'),
      path.join(PROFILES_DIR, `${key}_cookies_backup.json`),
      path.join(PROFILES_DIR, key, 'cookies_backup.json'),
    ];
    let cookies = [];
    let source = 'none';
    for (const bp of backupCandidates) {
      if (!fs.existsSync(bp)) continue;
      try {
        const raw = JSON.parse(fs.readFileSync(bp, 'utf8'));
        const arr = Array.isArray(raw) ? raw : Array.isArray(raw.cookies) ? raw.cookies : [];
        cookies = arr.filter((c) => /kuaishou|kwai/i.test(String(c.domain || '')));
        if (cookies.length > 0) {
          source = path.basename(bp);
          break;
        }
      } catch {}
    }

    bundle.accounts[key] = {
      id: acc.id,
      nickname: acc.nickname,
      uid: acc.uid || '',
      eid: acc.eid || '',
      can_promote_drama: acc.can_promote_drama ? 1 : 0,
      isAutoPublish: !String(acc.status || '').includes('手动发片'),
      cookies,
    };
    report.push({ id: acc.id, key, nickname: acc.nickname, ok: cookies.length > 0, cookies: cookies.length, source });
  }

  const sessionsGzB64 = zlib.gzipSync(Buffer.from(JSON.stringify(bundle), 'utf8')).toString('base64');
  const outPath = path.join(OUT_DIR, 'KUAISHOU_SESSIONS_B64.txt');
  fs.writeFileSync(outPath, sessionsGzB64, 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        exportedAt: bundle.exportedAt,
        outPath,
        b64Length: sessionsGzB64.length,
        accounts: report,
      },
      null,
      2
    )
  );
}

main();

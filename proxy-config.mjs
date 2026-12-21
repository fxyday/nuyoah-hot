import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');

const VIEWPORT_PROFILES = {
  acc_5:      { w: 1366, h: 860 },
  acc_4:      { w: 1440, h: 940 },
  acc_3:      { w: 1536, h: 900 },
  acc_yisilu: { w: 1280, h: 840 },
  acc_2:      { w: 1472, h: 920 },
};

/**
 * Parse per-account proxy setting into Playwright `proxy` option.
 * Supports:
 *   - string: "http://user:pass@1.2.3.4:8080" | "socks5://1.2.3.4:1080" | "1.2.3.4:8080"
 *   - object: { server: "http://1.2.3.4:8080", username: "...", password: "..." }
 * Returns undefined when no dedicated proxy is configured (falls back to direct connection).
 * NOTE: Never use overseas VPN nodes for China domestic Toutiao accounts; use China domestic residential IPs only!
 */
export function parseProxyOption(rawProxy) {
  if (!rawProxy) return undefined;
  if (typeof rawProxy === 'object') {
    const server = String(rawProxy.server || rawProxy.url || '').trim();
    if (!server) return undefined;
    const out = { server: /^https?:\/\/|^socks5?:\/\//i.test(server) ? server : `http://${server}` };
    if (rawProxy.username) out.username = String(rawProxy.username);
    if (rawProxy.password) out.password = String(rawProxy.password);
    return out;
  }
  const s = String(rawProxy).trim();
  if (!s) return undefined;
  const normalized = /^https?:\/\/|^socks5?:\/\//i.test(s) ? s : `http://${s}`;
  try {
    const u = new URL(normalized);
    const out = { server: `${u.protocol}//${u.hostname}${u.port ? ':' + u.port : ''}` };
    if (u.username) out.username = decodeURIComponent(u.username);
    if (u.password) out.password = decodeURIComponent(u.password);
    return out;
  } catch {
    return { server: normalized };
  }
}

export function resolveAccountProxy(accountOrId) {
  if (!accountOrId) return undefined;
  let acc = typeof accountOrId === 'object' ? accountOrId : null;
  if (!acc) {
    try {
      const cfg = JSON.parse(fs.readFileSync(ACCOUNTS_CFG_PATH, 'utf8'));
      acc = (cfg.accounts || []).find(a => a.id === accountOrId) || null;
    } catch {}
  }
  if (!acc || acc.proxyDisabled === true) return undefined;
  return parseProxyOption(acc.proxy);
}

export function resolveAccountViewport(accountId) {
  const base = VIEWPORT_PROFILES[accountId] || { w: 1420, h: 920 };
  const jw = Math.floor(Math.random() * 41) - 18;
  const jh = Math.floor(Math.random() * 41) - 16;
  return { width: base.w + jw, height: base.h + jh };
}

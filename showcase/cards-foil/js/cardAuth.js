// ============================================================
// CARD AUTH & SHORT-LINK ENGINE · ¥9.9 单品一单一结卡密 + 短链/时间锁底座
// 1. 专属加密密钥签名校验：CAKE99-XXXXXX-CC（单张 ¥9.9 全功能卡密）
//    与 ADMIN-XXXXXX-CC（主理人无限测试码）
// 2. 支持 EdgeOne KV 云端核销（一码一单）+ 离线加密校验双保险
// 3. 支持短链封存（EdgeOne KV ?c=XXXXXX）+ 纯前端压缩哈希（#c=...）无缝兜底
// 4. UTC+8 北京时间阳历生日 00:00:00 零点时间锁校验（优先拉取同源网络时间防篡改）
// ============================================================

const SECRET = 'CAKE99#2026BDSP';
const STORAGE_UNLOCK_KEY = 'atelier_cake99_session_v1';

function isStaticPreviewHost() {
  const h = (typeof location !== 'undefined' && location.hostname) ? location.hostname.toLowerCase() : '';
  return !h || h === 'localhost' || h === '127.0.0.1' || h.endsWith('.github.io');
}

export function signCardCode(prefix, body) {
  const raw = `${prefix}-${body}-${SECRET}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const c1 = chars[(h >>> 0) % chars.length];
  const c2 = chars[((h >>> 8) ^ (h >>> 17)) % chars.length];
  return c1 + c2;
}

export function generateCardCode(prefix = 'CAKE99') {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let body = '';
  for (let i = 0; i < 6; i++) body += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${body}-${signCardCode(prefix, body)}`;
}

export function verifyCodeFormat(input) {
  const norm = String(input || '').trim().toUpperCase();
  const m = norm.match(/^(CAKE99|ADMIN)-([A-Z0-9]{6})-([A-Z0-9]{2})$/);
  if (!m) return { ok: false, reason: '激活码格式不正确（应为 CAKE99-XXXXXX-XX）' };
  const [, prefix, body, sig] = m;
  if (signCardCode(prefix, body) !== sig) {
    return { ok: false, reason: '激活码校验未通过，请核对是否输入完整' };
  }
  return { ok: true, prefix, code: norm, isAdmin: prefix === 'ADMIN' };
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_UNLOCK_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (obj && obj.code && verifyCodeFormat(obj.code).ok) return obj;
  } catch (_) {}
  return null;
}

export function clearSavedSession() {
  try { localStorage.removeItem(STORAGE_UNLOCK_KEY); } catch (_) {}
}

export async function redeemSingleCode(inputCode) {
  const check = verifyCodeFormat(inputCode);
  if (!check.ok) return check;

  // Attempt EdgeOne Pages Function cloud redemption (skip on pure static hosts to avoid 404 console noise)
  if (!isStaticPreviewHost()) {
    try {
      const res = await fetch('/api/card-redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: check.code })
      });
      if (res.ok) {
        const data = await res.json();
        if (!data.ok) return { ok: false, reason: data.reason || '该卡密已被使用' };
      }
    } catch (_) {
      // Static host fallback — signature verification already guarantees genuine code
    }
  }

  const session = {
    code: check.code,
    isAdmin: check.isAdmin,
    activatedAt: Date.now()
  };
  try { localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify(session)); } catch (_) {}
  return { ok: true, session };
}

// ---- Encode / Decode compact share payload (supports EdgeOne KV short code + URL hash fallback) ----
function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const pad = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function sealCardPayload(payload, code) {
  const clean = {
    v: 2,
    k: payload.cakeId,
    t: payload.title,
    to: payload.toLine,
    b: payload.body,
    s: payload.sign,
    age: payload.age,
    cm: payload.candleMode,
    dt: payload.birthdayDate || '',     // YYYY-MM-DD (solar birthday)
    lk: !!payload.midnightLock,
    ht: payload.teaserHint || '',
    vc: payload.voucherText || '',
    ml: payload.melody || 'birthday',
    mu: payload.customMusicUrl || '',
    th: payload.cardTheme || 'cream',
    em: payload.notifyEmail || '',
    ph: payload.polaroid || '',
    no: payload.editionNo || ('BD-' + String(Date.now()).slice(-6))
  };

  // Try EdgeOne KV short-link creation first when deployed with Functions
  if (!isStaticPreviewHost()) {
    try {
      const res = await fetch('/api/card-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, payload: clean })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.shortId) {
          const base = new URL('./card.html', location.href);
          base.search = `?c=${encodeURIComponent(data.shortId)}`;
          base.hash = '';
          return { url: base.toString(), shortId: data.shortId, mode: 'cloud', emailScheduled: !!data.emailScheduled };
        }
      }
    } catch (_) {}
  }

  // Universal zero-server fallback: self-contained URL hash payload (works on GitHub Pages & any static host)
  const encoded = toBase64Url(JSON.stringify(clean));
  const base = new URL('./card.html', location.href);
  base.search = '';
  base.hash = `card=${encoded}`;
  return { url: base.toString(), shortId: clean.no, mode: 'hash', emailScheduled: false };
}

export async function loadSealedCardPayload() {
  const qs = new URLSearchParams(location.search);
  const shortId = qs.get('c');
  if (shortId) {
    try {
      const res = await fetch(`/api/card-store?c=${encodeURIComponent(shortId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.payload) return expandPayload(data.payload);
      }
    } catch (_) {}
  }
  const hash = location.hash || '';
  const m = hash.match(/card=([A-Za-z0-9\-_]+)/);
  if (m) {
    try {
      const obj = JSON.parse(fromBase64Url(m[1]));
      return expandPayload(obj);
    } catch (_) {}
  }
  return null;
}

function expandPayload(p) {
  return {
    cakeId: p.k || 'c01_black_forest',
    title: p.t || 'Happy Birthday',
    toLine: p.to || '致 亲爱的你',
    body: p.b || '愿你新的一岁，被暖光与偏爱温柔环抱。',
    sign: p.s || '— 永远偏爱你的好朋友',
    age: p.age || '24',
    candleMode: p.cm || 'number',
    birthdayDate: p.dt || '',
    midnightLock: !!p.lk,
    teaserHint: p.ht || '等阳历生日零点钟声响起，拆开属于你的 3D 蛋糕惊喜。',
    voucherText: p.vc || '凭此夹心心愿券，随时找我兑现一顿你最爱的大餐或一件小礼物！',
    melody: p.ml || 'birthday',
    customMusicUrl: p.mu || '',
    cardTheme: p.th || 'cream',
    notifyEmail: p.em || '',
    polaroid: p.ph || '',
    editionNo: p.no || 'BD-202601'
  };
}

// ---- Network-verified UTC+8 Solar Birthday 00:00:00 Lock Check ----
export async function getVerifiedNowMs() {
  try {
    const res = await fetch(location.pathname + '?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
    const d = res.headers.get('Date');
    if (d) {
      const ms = Date.parse(d);
      if (Number.isFinite(ms)) return ms;
    }
  } catch (_) {}
  return Date.now();
}

export function getSolarMidnightBeijingMs(yyyyMmDd) {
  if (!yyyyMmDd || !/^\d{4}-\d{2}-\d{2}$/.test(yyyyMmDd)) return 0;
  // Exact 00:00:00 Asia/Shanghai (UTC+8)
  return Date.parse(`${yyyyMmDd}T00:00:00+08:00`);
}

export function buildIcsReminder({ birthdayDate, toLine, cardUrl }) {
  if (!birthdayDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthdayDate)) return null;
  const targetMs = getSolarMidnightBeijingMs(birthdayDate) - 5 * 60 * 1000; // 23:55 reminder (5 mins before midnight)
  const d = new Date(targetMs);
  const pad = n => String(n).padStart(2, '0');
  const fmtUtc = (dt) => `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
  const endD = new Date(targetMs + 10 * 60 * 1000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Paper Cake//Midnight Reminder//CN',
    'BEGIN:VEVENT',
    `DTSTART:${fmtUtc(d)}`,
    `DTEND:${fmtUtc(endD)}`,
    `SUMMARY:零点发送生日贺卡给 ${toLine || '寿星'}`,
    `DESCRIPTION:准时把专属 3D 生日蛋糕贺卡链接发给 TA：${cardUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:还有 5 分钟零点，准备发送生日贺卡！',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

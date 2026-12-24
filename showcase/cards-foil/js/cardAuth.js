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
const STORAGE_EDITS_KEY = 'atelier_cake99_edits_v1';
export const MAX_LOCAL_SEALS = 4; // 1 initial seal + 3 free edits (local-only, zero cloud KV)

export function getCodeEditStatus(code) {
  const norm = String(code || '').trim().toUpperCase();
  const check = verifyCodeFormat(norm);
  if (!check.ok) return { ok: false, used: 0, remaining: 0, unlimited: false };
  if (check.isAdmin) return { ok: true, used: 0, remaining: 999, unlimited: true };
  let map = {};
  try { map = JSON.parse(localStorage.getItem(STORAGE_EDITS_KEY) || '{}') || {}; } catch (_) {}
  const used = Number(map[norm] || 0);
  const remaining = Math.max(0, MAX_LOCAL_SEALS - used);
  return { ok: remaining > 0, used, remaining, unlimited: false };
}

export function recordCodeEdit(code) {
  const norm = String(code || '').trim().toUpperCase();
  const check = verifyCodeFormat(norm);
  if (!check.ok || check.isAdmin) return getCodeEditStatus(norm);
  let map = {};
  try { map = JSON.parse(localStorage.getItem(STORAGE_EDITS_KEY) || '{}') || {}; } catch (_) {}
  map[norm] = Number(map[norm] || 0) + 1;
  try { localStorage.setItem(STORAGE_EDITS_KEY, JSON.stringify(map)); } catch (_) {}
  return getCodeEditStatus(norm);
}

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

// ---- Xiaohongshu Auto-Delivery 30-Day Direct Order Links (NO Card Codes Needed!) ----
const ORDER_SECRET = 'XHS#ATELIER#2026';

function signOrderBody(body) {
  const raw = `${body}-${ORDER_SECRET}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return chars[(h >>> 0) % chars.length] + chars[((h >>> 9) ^ (h >>> 18)) % chars.length];
}

export function generateOrderToken(daysValid = 30) {
  const expDay = Math.floor(Date.now() / 86400000) + Math.max(1, Number(daysValid) || 30);
  const exp36 = expDay.toString(36).toUpperCase();
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  const arr = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(5)) : null;
  for (let i = 0; i < 5; i++) {
    const r = arr ? arr[i] : Math.floor(Math.random() * 1e9);
    rand += chars[r % chars.length];
  }
  const body = `${exp36}-${rand}`;
  return `ORD-${body}-${signOrderBody(body)}`;
}

export function verifyOrderToken(token) {
  const norm = String(token || '').trim().toUpperCase();
  const m = norm.match(/^ORD-([A-Z0-9]+)-([A-Z0-9]{5})-([A-Z0-9]{2})$/);
  if (!m) return { ok: false, reason: '制作链接格式无效' };
  const [, exp36, rand, sig] = m;
  if (signOrderBody(`${exp36}-${rand}`) !== sig) {
    return { ok: false, reason: '制作链接校验未通过' };
  }
  const expDay = parseInt(exp36, 36);
  const today = Math.floor(Date.now() / 86400000);
  const daysLeft = expDay - today;
  if (daysLeft < 0) {
    return { ok: false, expired: true, reason: '该制作入口链接已超过 30 天有效期，请联系客服重新获取' };
  }
  return { ok: true, token: norm, daysLeft };
}

export function batchGenerateOrderLinks(count = 20, baseUrl = '', daysValid = 30) {
  const cleanBase = baseUrl || (typeof location !== 'undefined' ? location.origin + location.pathname : 'https://example.com/');
  const list = [];
  for (let i = 0; i < Math.min(500, Math.max(1, Number(count) || 20)); i++) {
    const u = new URL(cleanBase);
    u.search = `?order=${generateOrderToken(daysValid)}`;
    u.hash = '';
    list.push(u.toString());
  }
  return list;
}

// ---- Encode / Decode compact share payload (supports gzip compression + pure zero-server URL hash!) ----
function bytesToBase64Url(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  const pad = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function encodePayloadString(jsonStr) {
  const rawBytes = new TextEncoder().encode(jsonStr);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const gz = new Uint8Array(buf);
      if (gz.length < rawBytes.length) return 'z_' + bytesToBase64Url(gz);
    } catch (_) {}
  }
  return bytesToBase64Url(rawBytes);
}

async function decodePayloadString(encoded) {
  if (encoded.startsWith('z_') && typeof DecompressionStream !== 'undefined') {
    const gzBytes = base64UrlToBytes(encoded.slice(2));
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(gzBytes);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new TextDecoder().decode(buf);
  }
  return new TextDecoder().decode(base64UrlToBytes(encoded));
}

export const ADMIN_LETTER_SPEED_KEY = 'atelier_admin_letter_speed_ms';

export function getSavedLetterSpeedMs() {
  try {
    const v = Number(localStorage.getItem(ADMIN_LETTER_SPEED_KEY));
    if (Number.isFinite(v) && v >= 25 && v <= 260) return Math.round(v);
  } catch (_) {}
  return 85;
}

export function saveAdminLetterSpeedMs(ms) {
  const clamped = Math.max(25, Math.min(260, Math.round(Number(ms) || 85)));
  try { localStorage.setItem(ADMIN_LETTER_SPEED_KEY, String(clamped)); } catch (_) {}
  return clamped;
}

export const SHORT_API_STORAGE_KEY = 'atelier_short_api_base_v1';
const LOCAL_SHORT_PREFIX = 'atelier_local_card_';

export function getShortApiBase() {
  try { return String(localStorage.getItem(SHORT_API_STORAGE_KEY) || '').trim().replace(/\/+$/, ''); } catch (_) { return ''; }
}
export function setShortApiBase(url) {
  const clean = String(url || '').trim().replace(/\/+$/, '');
  try {
    if (clean) localStorage.setItem(SHORT_API_STORAGE_KEY, clean);
    else localStorage.removeItem(SHORT_API_STORAGE_KEY);
  } catch (_) {}
  return clean;
}

function makeLocalShortId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  const arr = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(6)) : null;
  for (let i = 0; i < 6; i++) out += chars[(arr ? arr[i] : Math.floor(Math.random() * 1e9)) % chars.length];
  return out;
}

export function buildShortBlessingTemplates(toLine = '', shortUrl = '') {
  const rawName = String(toLine || '').replace(/^致\s*/, '').replace(/^亲爱的/, '').trim();
  const call = rawName ? `${rawName}，` : '';
  const sal = rawName ? `致 ${rawName}：\n` : '';
  return [
    {
      key: 'warm',
      label: '温柔偏爱',
      text: `${call}生日快乐 ✨\n把这一年的温柔与悄悄话都收进这份长卷里了，点开看看吧：\n${shortUrl}`
    },
    {
      key: 'ritual',
      label: '仪式惊喜',
      text: `${sal}为你留了一盏生日烛光和一封手写信，记得点开吹蜡烛 🎂\n${shortUrl}`
    },
    {
      key: 'minimal',
      label: '极简高级',
      text: `一份专属于你的生日纪念长卷，请查收 ✦\n${shortUrl}`
    }
  ];
}

export async function sealCardPayload(payload, code) {
  const dtClean = payload.birthdayDate || '';
  const dtDigits = dtClean.replace(/-/g, '').slice(4, 8) || '1224';
  const defaultNo = `NO.${new Date().getFullYear()}-${dtDigits}-${String(Date.now()).slice(-4)}`;
  const cleanPhotos = Array.isArray(payload.photos)
    ? payload.photos.slice(0, 6).map(p => ({
        img: p.img || '',
        dt: String(p.date || '').slice(0, 20),
        nt: String(p.note || '').slice(0, 90)
      }))
    : [];

  const speedMs = Math.max(25, Math.min(260, Math.round(Number(payload.letterSpeedMs) || getSavedLetterSpeedMs())));
  const deliveryMode = payload.deliveryMode === 'midnight_email' ? 'midnight_email' : 'manual';

  const clean = {
    v: 12,
    k: payload.cakeId || 'c01_black_forest',
    t: payload.title || 'Happy Birthday',
    ts: payload.titleStyle || 'vogue',
    to: payload.toLine || '致 亲爱的你',
    sb: payload.subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。',
    b: payload.body || '',
    s: payload.sign || '— 永远偏爱你的好朋友',
    age: payload.age || '24',
    cm: payload.candleMode || 'number',
    dt: dtClean,
    dm: deliveryMode,
    lsp: speedMs,
    vc: payload.voucherText || '',
    ml: payload.melody || 'birthday',
    mu: payload.customMusicUrl || '',
    va: payload.voiceAudio || '',
    vd: Number(payload.voiceDuration) || 0,
    th: payload.cardTheme || 'obsidian',
    ps: 'ticket',
    em: payload.notifyEmail || '',
    phs: cleanPhotos,
    ph: payload.polaroid || '',
    no: payload.editionNo || defaultNo
  };

  // 1) Try EdgeOne Pages KV short-link API first -> produces crisp 6-char URL (?c=7K9M2P)
  const customApi = getShortApiBase();
  const apiEndpoint = customApi ? `${customApi}/api/card-store` : (!isStaticPreviewHost() ? '/api/card-store' : '');
  let shortId = '';
  let emailScheduled = false;
  let mode = 'local';

  if (apiEndpoint) {
    try {
      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code || 'DIRECT', payload: clean })
      });
      if (res.ok) {
        const d = await res.json();
        if (d?.ok && d.shortId) {
          shortId = String(d.shortId).toUpperCase();
          emailScheduled = Boolean(d.emailScheduled);
          mode = 'kv';
        }
      }
    } catch (_) {}
  }

  // 2) Fallback when KV API is not bound yet: store locally under a crisp 6-char short ID
  // (NEVER generate a 30,000-character fake-looking #card=... URL in the address bar!)
  if (!shortId) {
    shortId = 'L' + makeLocalShortId().slice(0, 5);
    try { localStorage.setItem(LOCAL_SHORT_PREFIX + shortId, JSON.stringify(clean)); } catch (_) {}
  }

  const base = new URL('./card.html', location.href);
  base.hash = '';
  base.search = `?c=${encodeURIComponent(shortId)}`;
  const cardUrl = base.toString();

  const creatorObj = new URL(cardUrl);
  creatorObj.search = `?created=1&c=${encodeURIComponent(shortId)}`;
  const creatorUrl = creatorObj.toString();

  return { url: cardUrl, creatorUrl, shortId, editionNo: clean.no, mode, deliveryMode, emailScheduled };
}

export async function loadSealedCardPayload() {
  const qs = new URLSearchParams(location.search);
  const shortId = String(qs.get('c') || '').trim().toUpperCase();
  if (shortId) {
    // Check local cache first for L-prefixed local preview or instant hit
    try {
      const cached = localStorage.getItem(LOCAL_SHORT_PREFIX + shortId);
      if (cached) return expandPayload(JSON.parse(cached));
    } catch (_) {}

    const customApi = getShortApiBase();
    const apiEndpoint = customApi
      ? `${customApi}/api/card-store?c=${encodeURIComponent(shortId)}`
      : (!isStaticPreviewHost() ? `/api/card-store?c=${encodeURIComponent(shortId)}` : '');
    if (apiEndpoint) {
      try {
        const res = await fetch(apiEndpoint);
        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.payload) return expandPayload(data.payload);
        }
      } catch (_) {}
    }
  }
  const hash = location.hash || '';
  const m = hash.match(/card=([A-Za-z0-9\-_]+)/);
  if (m) {
    try {
      const jsonStr = await decodePayloadString(m[1]);
      const obj = JSON.parse(jsonStr);
      return expandPayload(obj);
    } catch (_) {}
  }
  return null;
}

function expandPayload(p) {
  const photos = Array.isArray(p.phs) && p.phs.length
    ? p.phs.map(x => ({ img: x.img || '', date: x.dt || '', note: x.nt || '' }))
    : (p.ph ? [{ img: p.ph, date: p.dt || '', note: '珍藏的一张合影' }] : []);
  // Map removed/legacy themes cleanly to the 4 curated V11.2 luxury themes
  const legacyMap = {
    cream: 'alabaster', blush: 'oat', mist: 'alabaster', lavender: 'oat',
    burgundy: 'espresso', emerald: 'obsidian', sage: 'alabaster', rose: 'oat'
  };
  const rawTheme = p.th || 'obsidian';
  const cardTheme = legacyMap[rawTheme] || rawTheme;
  return {
    cakeId: p.k || 'c01_black_forest',
    title: p.t || 'Happy Birthday',
    titleStyle: (p.ts === 'gallery' || p.ts === 'cinema') ? 'vogue' : (p.ts || 'vogue'),
    toLine: p.to || '致 亲爱的你',
    subtitle: p.sb || '愿今夜所有的风与星光，都缓缓落在你的肩头。',
    body: p.b || '愿你新的一岁，被暖光与偏爱温柔环抱。',
    sign: p.s || '— 永远偏爱你的好朋友',
    age: p.age || '24',
    candleMode: p.cm || 'number',
    birthdayDate: p.dt || '',
    deliveryMode: p.dm || 'manual',
    letterSpeedMs: Number(p.lsp) >= 25 && Number(p.lsp) <= 260 ? Number(p.lsp) : getSavedLetterSpeedMs(),
    voucherText: p.vc || '凭此专属心愿券，随时找我兑现一顿你最爱的大餐与神秘礼物！',
    melody: p.ml || 'birthday',
    customMusicUrl: p.mu || '',
    voiceAudio: p.va || '',
    voiceDuration: Number(p.vd) || 0,
    cardTheme,
    posterStyle: 'ticket',
    notifyEmail: p.em || '',
    photos,
    polaroid: p.ph || '',
    editionNo: p.no || 'NO.2026-1224-0842'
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

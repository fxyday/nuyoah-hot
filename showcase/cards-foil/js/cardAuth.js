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

export function generateOrderToken(daysValid = 7) {
  const expDay = Math.floor(Date.now() / 86400000) + Math.max(1, Number(daysValid) || 7);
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
    return { ok: false, expired: true, reason: '该订单的 7 天免费修改期已届满（已生成的贺卡链接永久有效）' };
  }
  return { ok: true, token: norm, daysLeft };
}

export function batchGenerateOrderLinks(count = 20, baseUrl = '', daysValid = 7) {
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

export async function loadOrderDraft(orderToken) {
  const norm = String(orderToken || '').trim().toUpperCase();
  if (!norm || !norm.startsWith('ORD-')) return null;
  try {
    const localId = localStorage.getItem('atelier_order_map_' + norm);
    if (localId) {
      const raw = localStorage.getItem(LOCAL_SHORT_PREFIX + localId);
      if (raw) return { shortId: localId, state: expandPayload(JSON.parse(raw)) };
    }
  } catch (_) {}

  const customApi = getShortApiBase();
  const apiEndpoint = customApi
    ? `${customApi}/api/card-store?order=${encodeURIComponent(norm)}`
    : (!isStaticPreviewHost() ? `/api/card-store?order=${encodeURIComponent(norm)}` : '');
  if (!apiEndpoint) return null;
  try {
    const res = await fetch(apiEndpoint);
    if (res.ok) {
      const d = await res.json();
      if (d?.ok && d.exists && d.payload) {
        return { shortId: d.shortId, emailLocked: Boolean(d.emailLocked), state: expandPayload(d.payload) };
      }
    }
  } catch (_) {}
  return null;
}

export function buildEmailPreviewHtml({ toLine, title, subtitle, sign, birthdayDate, age, cardUrl }) {
  const esc = (s) => String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const safeTo = esc(toLine || '致 亲爱的你');
  const safeTitle = esc(title || 'Happy Birthday');
  const safeSub = esc(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
  const safeSign = esc(sign || '— 永远偏爱你的好朋友');
  const safeDate = esc(birthdayDate || '');
  const safeAge = esc(age || '24');
  const safeUrl = esc(cardUrl || 'https://wish.yourdomain.com/card.html?c=7K9M2P');
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"></head>
  <body style="margin:0;padding:18px 12px;background:#F4EFE6;font-family:'PingFang SC','Microsoft YaHei',Georgia,serif;color:#241E18;">
    <div style="max-width:480px;margin:0 auto;background:#FAF7F1;border:1px solid #D9C49B;border-radius:16px;overflow:hidden;">
      <div style="padding:24px 24px 14px;text-align:center;border-bottom:1px solid #EAE0CE;">
        <div style="font-family:Georgia,serif;font-size:10px;letter-spacing:3px;color:#9E7840;">BIRTHDAY EDITION · N°${safeAge}</div>
        <div style="font-family:Georgia,serif;font-size:28px;letter-spacing:2.5px;color:#241E18;margin:10px 0 6px;">${safeTitle}</div>
        <div style="font-size:13px;color:#8D6B37;letter-spacing:2px;">${safeTo}</div>
      </div>
      <div style="padding:24px 26px 20px;text-align:center;">
        <div style="display:inline-block;padding:4px 14px;border:1px solid #D9C49B;border-radius:999px;font-size:11px;color:#8D6B37;letter-spacing:1.4px;margin-bottom:16px;">
          ${safeDate ? `🎂 阳历生日 · ${safeDate} 零点准时送达 ✨` : '🎂 专属生日零点惊喜 ✨'}
        </div>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#332A21;">
          祝你生日快乐 🎂✨ 有人为你悄悄封存了一份 3D 生日纪念长卷：<br/>
          里面收好了复古拍立得、手写长信、专属语音、新岁灵签与属于你的 3D 生日烛光 🕯️
        </p>
        <p style="margin:0 0 22px;font-size:13px;line-height:1.8;color:#736658;font-style:italic;">“${safeSub}”</p>
        <a href="${safeUrl}" target="_blank" style="display:inline-block;padding:12px 28px;border-radius:999px;background:#1F1A16;border:1px solid #C8A15A;color:#F6E5BE;font-size:13.5px;font-weight:600;letter-spacing:1.6px;text-decoration:none;">
          🎂 开启我的生日惊喜 ✨
        </a>
        <div style="margin-top:18px;font-size:11px;color:#8D7E6E;line-height:1.65;">
          专属链接（永久有效）：<br/>
          <span style="color:#9E7840;word-break:break-all;">${safeUrl}</span>
        </div>
      </div>
      <div style="padding:14px 24px 18px;text-align:center;border-top:1px solid #EAE0CE;background:#F6F1E7;">
        <div style="font-family:Georgia,'Songti SC',serif;font-size:12.5px;color:#8D6B37;">${safeSign}</div>
        <div style="font-size:10px;color:#A19484;margin-top:5px;">此纪念长卷永久有效 · 随时可回看保存高清电影票根</div>
      </div>
    </div>
  </body></html>`;
}

export const ADMIN_PASS_STORAGE_KEY = 'wish_admin_pass_v1';

export function getSavedAdminPass() {
  try {
    const fromLs = String(localStorage.getItem(ADMIN_PASS_STORAGE_KEY) || '').trim();
    if (fromLs) return fromLs;
    const fromSs = String(sessionStorage.getItem('bday_admin_pass_v12') || '').trim();
    if (fromSs) return fromSs;
  } catch (_) {}
  return '';
}

export function saveAdminPass(pass) {
  const clean = String(pass || '').trim();
  try {
    if (clean) localStorage.setItem(ADMIN_PASS_STORAGE_KEY, clean);
    else localStorage.removeItem(ADMIN_PASS_STORAGE_KEY);
  } catch (_) {}
  return clean;
}

// ---- Chunked Cloud Custom Background Music Upload (1.0MB Sweet-Spot -> ~60s chorus highlight, fits 8,500+ full orders in FREE 10GB R2!) ----
export const MAX_CUSTOM_MUSIC_BYTES = 1.0 * 1024 * 1024;
const AUDIO_CHUNK_RAW_BYTES = 360 * 1024; // ~480KB base64 per chunk -> always well under Upstash 1MB limit!

function uint8ToBase64(bytes) {
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
  }
  return btoa(bin);
}

// 100% lossless metadata cleanup for MP3: strips unused ID3v2 album cover art (often 300KB~1.5MB!)
// and trailing 128-byte ID3v1 tag, keeping 100% bit-exact original audio frames. NEVER cuts or trims the song!
function stripMp3MetadataLosslessly(bytes) {
  let start = 0;
  let strippedHeader = false;
  if (bytes.length > 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    const id3Size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
    const hasFooter = (bytes[5] & 0x10) !== 0;
    const afterId3 = 10 + id3Size + (hasFooter ? 10 : 0);
    if (afterId3 > 10 && afterId3 < bytes.length - 4096) {
      start = afterId3;
      strippedHeader = true;
    }
  }
  if (strippedHeader) {
    // Align start cleanly to valid MPEG audio frame sync (0xFF 0xE0+)
    const scanLimit = Math.min(bytes.length - 2, start + 16384);
    for (let i = start; i < scanLimit; i++) {
      if (bytes[i] === 0xff && (bytes[i + 1] & 0xe0) === 0xe0) {
        start = i;
        break;
      }
    }
  }
  let end = bytes.length;
  if (end - start > 128 && bytes[end - 128] === 0x54 && bytes[end - 127] === 0x41 && bytes[end - 126] === 0x47) {
    end -= 128;
  }
  return {
    bytes: (start > 0 || end < bytes.length) ? bytes.subarray(start, end) : bytes,
    strippedHeader
  };
}

export async function prepareCustomAudioFile(file) {
  if (!file) throw new Error('未选择音频文件');
  const nameLower = String(file.name || '').toLowerCase();
  const isMp3 = file.type === 'audio/mpeg' || file.type === 'audio/mp3' || nameLower.endsWith('.mp3');
  const mimeType = file.type && file.type.startsWith('audio/')
    ? file.type
    : (isMp3 ? 'audio/mpeg' : (nameLower.endsWith('.m4a') ? 'audio/mp4' : (nameLower.endsWith('.wav') ? 'audio/wav' : (nameLower.endsWith('.ogg') ? 'audio/ogg' : 'audio/mpeg'))));

  if (!isMp3 && file.size > MAX_CUSTOM_MUSIC_BYTES) {
    throw new Error(`音频文件超过 1MB（当前 ${(file.size / 1024 / 1024).toFixed(2)}MB），请重新压缩后再上传`);
  }
  // Even for MP3, an ID3 cover rarely exceeds ~8MB; fast-reject huge files to avoid wasting memory
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(`音频文件超过 1MB（当前 ${(file.size / 1024 / 1024).toFixed(2)}MB），请重新压缩后再上传`);
  }

  const rawBuf = await file.arrayBuffer();
  let bytes = new Uint8Array(rawBuf);
  let strippedHeader = false;

  if (isMp3) {
    const opt = stripMp3MetadataLosslessly(bytes);
    bytes = opt.bytes;
    strippedHeader = opt.strippedHeader;
  }

  if (bytes.length > MAX_CUSTOM_MUSIC_BYTES) {
    throw new Error(`音频文件超过 1MB（当前 ${(bytes.length / 1024 / 1024).toFixed(2)}MB），请重新压缩后再上传`);
  }

  const cleanFile = strippedHeader
    ? new File([bytes], file.name || 'music.mp3', { type: mimeType })
    : file;

  return { bytes, mimeType, file: cleanFile, strippedHeader };
}

export async function uploadCustomAudioFile(file, { onProgress, orderId = '', adminPass = '' } = {}) {
  const prep = await prepareCustomAudioFile(file);
  const { bytes, mimeType } = prep;
  const trimmed = false;

  const customApi = getShortApiBase();
  const apiEndpoint = customApi ? `${customApi}/api/card-store` : (!isStaticPreviewHost() ? '/api/card-store' : '');

  // Pure static localhost preview fallback (embed as DataURL when <= 1.0MB)
  if (!apiEndpoint) {
    if (bytes.length > MAX_CUSTOM_MUSIC_BYTES) {
      throw new Error('音频文件超过 1MB，请重新压缩后再上传');
    }
    onProgress?.(100);
    return {
      ok: true,
      audioUrl: `data:${mimeType};base64,${uint8ToBase64(bytes)}`,
      sizeKb: Math.max(1, Math.round(bytes.length / 1024)),
      trimmed,
      storage: 'local_dataurl'
    };
  }

  const audioId = 'A' + makeLocalShortId() + makeLocalShortId().slice(0, 4);
  const totalChunks = Math.max(1, Math.ceil(bytes.length / AUDIO_CHUNK_RAW_BYTES));
  let finalAudioUrl = '';

  for (let i = 0; i < totalChunks; i++) {
    const start = i * AUDIO_CHUNK_RAW_BYTES;
    const end = Math.min(bytes.length, start + AUDIO_CHUNK_RAW_BYTES);
    const chunkBase64 = uint8ToBase64(bytes.subarray(start, end));
    const res = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'audio_chunk',
        orderId: String(orderId || '').trim().toUpperCase(),
        adminPass: String(adminPass || '').trim(),
        audioId,
        chunkIndex: i,
        totalChunks,
        totalBytes: bytes.length,
        chunkSize: AUDIO_CHUNK_RAW_BYTES,
        mimeType,
        chunkBase64
      })
    });
    const d = await res.json().catch(() => null);
    if (!res.ok || !d?.ok) {
      throw new Error(d?.reason ? `音频上传失败（${d.reason}）` : '音频上传失败，请重试');
    }
    if (d.audioUrl) finalAudioUrl = d.audioUrl;
    onProgress?.(Math.round(((i + 1) / totalChunks) * 100));
  }

  return {
    ok: true,
    audioId,
    audioUrl: finalAudioUrl || `${location.origin}/api/card-store?audio=${audioId}`,
    sizeKb: Math.max(1, Math.round(bytes.length / 1024)),
    trimmed,
    storage: 'cloud_chunked'
  };
}

export async function sendTestBirthdayEmail({ email, payload, cardUrl, adminFlag = false, adminPass = '' }) {
  const customApi = getShortApiBase();
  const apiEndpoint = customApi
    ? `${customApi}/api/send-email`
    : (!isStaticPreviewHost() ? '/api/send-email' : '');
  if (!apiEndpoint) {
    return {
      ok: false,
      reason: 'STATIC_HOST',
      message: '当前为静态预览网址（无发信后端），请部署到 EdgeOne Pages 并配置免费 RESEND_API_KEY 后即可发信。'
    };
  }
  try {
    const passToSend = String(adminPass || getSavedAdminPass() || '').trim();
    const res = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, payload, cardUrl, isTest: true, adminFlag: Boolean(adminFlag), adminPass: passToSend })
    });
    return await res.json();
  } catch (_) {
    return { ok: false, reason: 'NETWORK', message: '网络请求失败，请检查 EdgeOne 函数部署状态' };
  }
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

const DRAFT_SESSION_KEY = 'atelier_draft_session_v12';
const DRAFT_STATE_KEY = 'atelier_draft_state_v12';
const DEVICE_ID_KEY = 'atelier_device_id_v12';
const LOCAL_DEVICES_KEY = 'atelier_local_devices_v12';
const SEVEN_DAYS_MS = 7 * 86400 * 1000;

// Silent Zero-Permission Hardware Fingerprint (WebGL GPU + Screen/DPR + CPU Cores + TZ -> links cross-browser same-device!)
export function getHardwareFingerprint() {
  let gpuLabel = '';
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const rawGpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      gpuLabel = String(rawGpu || '').replace(/^ANGLE\s*\(/i, '').replace(/\)$/g, '').replace(/Direct3D.*$/i, '').trim().slice(0, 34);
    }
  } catch (_) {}
  const scr = (typeof screen !== 'undefined') ? `${screen.width}x${screen.height}@${Math.round((window.devicePixelRatio || 1) * 10)}` : '';
  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? String(navigator.hardwareConcurrency) : '';
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } })();
  const rawSig = `${gpuLabel}|${scr}|${cores}|${tz}`;
  let h1 = 2166136261, h2 = 5381;
  for (let i = 0; i < rawSig.length; i++) {
    const ch = rawSig.charCodeAt(i);
    h1 ^= ch; h1 = Math.imul(h1, 16777619);
    h2 = ((h2 << 5) + h2) ^ ch;
  }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let fp = '';
  for (let i = 0; i < 6; i++) {
    fp += chars[(((i % 2 === 0 ? h1 : h2) >>> 0) >>> (i * 4)) % chars.length];
  }
  return { fpHash: `FP-${fp}`, gpuLabel: gpuLabel || scr || '标准显示核心' };
}

// Silent Zero-Permission Device Identifier (NO browser permission prompts ever!)
export function getAnonymousDeviceInfo() {
  let deviceId = '';
  try { deviceId = localStorage.getItem(DEVICE_ID_KEY) || ''; } catch (_) {}
  if (!deviceId) {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let r = '';
    const arr = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(6)) : null;
    for (let i = 0; i < 6; i++) r += chars[(arr ? arr[i] : Math.floor(Math.random() * 1e9)) % chars.length];
    deviceId = `DEV-${r}`;
    try { localStorage.setItem(DEVICE_ID_KEY, deviceId); } catch (_) {}
  }
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  let os = '桌面端';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua)) os = 'iPad';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Macintosh/i.test(ua)) os = 'Mac';
  else if (/Windows/i.test(ua)) os = 'Windows';

  let app = '浏览器';
  if (/MicroMessenger/i.test(ua)) app = '微信';
  else if (/UCBrowser/i.test(ua)) app = 'UC浏览器';
  else if (/QQ\//i.test(ua)) app = 'QQ';
  else if (/Quark/i.test(ua)) app = '夸克';
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) app = 'Safari';
  else if (/Chrome/i.test(ua)) app = 'Chrome';

  const hw = getHardwareFingerprint();
  return { deviceId, deviceLabel: `${os} · ${app}`, fpHash: hw.fpHash, gpuLabel: hw.gpuLabel };
}

export function getLocalDevicesMap() {
  try { return JSON.parse(localStorage.getItem(LOCAL_DEVICES_KEY) || '{}') || {}; } catch (_) { return {}; }
}

function recordLocalDeviceLink(shortId, payload, updatedInPlace) {
  try {
    const { deviceId, deviceLabel } = getAnonymousDeviceInfo();
    const map = getLocalDevicesMap();
    const today = new Date().toISOString().slice(0, 10);
    const rec = map[deviceId] || { deviceId, label: deviceLabel, firstDate: today, lastDate: today, lastAt: Date.now(), links: [] };
    rec.label = deviceLabel;
    rec.lastDate = today;
    rec.lastAt = Date.now();
    const found = rec.links.find(l => l.shortId === shortId);
    if (found) {
      found.edits = (Number(found.edits) || 0) + (updatedInPlace ? 1 : 0);
      found.toLine = String(payload.to || '').slice(0, 20);
      found.deliveryMode = payload.dm || 'manual';
      found.updatedDate = today;
    } else {
      rec.links.unshift({ shortId, toLine: String(payload.to || '').slice(0, 20), deliveryMode: payload.dm || 'manual', edits: 0, createdDate: today, updatedDate: today });
    }
    map[deviceId] = rec;
    localStorage.setItem(LOCAL_DEVICES_KEY, JSON.stringify(map));
  } catch (_) {}
}

export function getDraftSession() {
  try {
    const raw = localStorage.getItem(DRAFT_SESSION_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && obj.editToken) return obj;
    }
  } catch (_) {}
  const fresh = {
    shortId: '',
    createdAt: 0,
    editDeadline: 0,
    editToken: 'et_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10)
  };
  try { localStorage.setItem(DRAFT_SESSION_KEY, JSON.stringify(fresh)); } catch (_) {}
  return fresh;
}

export function setDraftShortId(shortId, createdAt = 0, editDeadline = 0, emailLocked = undefined, editCount = undefined) {
  const sess = getDraftSession();
  sess.shortId = String(shortId || '').trim().toUpperCase();
  if (createdAt > 0) sess.createdAt = Number(createdAt);
  else if (!sess.createdAt) sess.createdAt = Date.now();
  sess.editDeadline = editDeadline > 0 ? Number(editDeadline) : (sess.createdAt + SEVEN_DAYS_MS);
  if (typeof emailLocked === 'boolean') sess.emailLocked = emailLocked;
  if (Number.isFinite(editCount)) sess.editCount = Math.max(0, Number(editCount));
  try { localStorage.setItem(DRAFT_SESSION_KEY, JSON.stringify(sess)); } catch (_) {}
  return sess;
}

export function formatEditWindowLeft(editDeadline) {
  const dl = Number(editDeadline) || 0;
  if (!dl) return { expired: false, text: '7 天内可无限次修改（请及时保存专属链接）' };
  const rem = dl - Date.now();
  if (rem <= 0) return { expired: true, text: '该链接已满 7 天修改期（已自动定稿，成品链接永久有效）' };
  const days = Math.floor(rem / 86400000);
  const hours = Math.floor((rem % 86400000) / 3600000);
  return {
    expired: false,
    days,
    hours,
    text: `7 天修改期剩余 ${days} 天 ${hours} 小时 · 请及时保存专属链接（满 7 天自动定稿，成品永久有效）`
  };
}

export function clearDraftSession() {
  try {
    localStorage.removeItem(DRAFT_SESSION_KEY);
    localStorage.removeItem(DRAFT_STATE_KEY);
  } catch (_) {}
  return getDraftSession();
}

export function saveDraftState(stateObj) {
  try {
    const safe = { ...stateObj, localMusicUrl: '' };
    if (typeof safe.voiceAudio === 'string' && safe.voiceAudio.startsWith('blob:')) safe.voiceAudio = '';
    localStorage.setItem(DRAFT_STATE_KEY, JSON.stringify(safe));
  } catch (_) {}
}

export function loadDraftState() {
  try {
    const raw = localStorage.getItem(DRAFT_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) { return null; }
}

const ORDER_DRAFT_PREFIX = 'wish_ord_draft_v1_';
const ORDER_DRAFT_LRU_KEY = 'wish_ord_draft_lru_v1';

export function saveOrderLocalDraft(orderId, stateObj) {
  const keyId = String(orderId || '').trim().toUpperCase();
  if (!keyId || !stateObj) return;
  try {
    let prev = null;
    try { const pr = localStorage.getItem(ORDER_DRAFT_PREFIX + keyId); if (pr) prev = JSON.parse(pr); } catch (_) {}
    const safe = { ...stateObj, localMusicUrl: '', _savedAt: Date.now() };
    // Never persist ephemeral blob: URLs; keep previously uploaded cloud URL if still uploading
    if (typeof safe.customMusicUrl === 'string' && safe.customMusicUrl.startsWith('blob:')) {
      safe.customMusicUrl = (prev && typeof prev.customMusicUrl === 'string' && !prev.customMusicUrl.startsWith('blob:')) ? prev.customMusicUrl : '';
    }
    if (typeof safe.voiceAudio === 'string' && safe.voiceAudio.startsWith('blob:')) {
      safe.voiceAudio = (prev && typeof prev.voiceAudio === 'string' && !prev.voiceAudio.startsWith('blob:')) ? prev.voiceAudio : '';
    }
    // Keep LRU of at most 3 orders in browser localStorage so local quota is never exceeded
    let lru = [];
    try { lru = JSON.parse(localStorage.getItem(ORDER_DRAFT_LRU_KEY) || '[]') || []; } catch (_) {}
    lru = [keyId, ...lru.filter(k => k !== keyId)];
    while (lru.length > 3) {
      const drop = lru.pop();
      try { localStorage.removeItem(ORDER_DRAFT_PREFIX + drop); } catch (_) {}
    }
    try {
      localStorage.setItem(ORDER_DRAFT_PREFIX + keyId, JSON.stringify(safe));
      localStorage.setItem(ORDER_DRAFT_LRU_KEY, JSON.stringify(lru));
    } catch (_) {
      // If quota tight (e.g. multiple big photos), evict oldest other order drafts first and retry once
      while (lru.length > 1) {
        const drop = lru.pop();
        try { localStorage.removeItem(ORDER_DRAFT_PREFIX + drop); } catch (_) {}
      }
      try {
        localStorage.setItem(ORDER_DRAFT_PREFIX + keyId, JSON.stringify(safe));
        localStorage.setItem(ORDER_DRAFT_LRU_KEY, JSON.stringify(lru));
      } catch (_) {}
    }
  } catch (_) {}
}

export function loadOrderLocalDraft(orderId) {
  const keyId = String(orderId || '').trim().toUpperCase();
  if (!keyId) return null;
  try {
    const raw = localStorage.getItem(ORDER_DRAFT_PREFIX + keyId);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object') {
      obj.localMusicUrl = '';
      if (typeof obj.voiceAudio === 'string' && obj.voiceAudio.startsWith('blob:')) obj.voiceAudio = '';
      return obj;
    }
  } catch (_) {}
  return null;
}

export function clearOrderLocalDraft(orderId) {
  const keyId = String(orderId || '').trim().toUpperCase();
  if (!keyId) return;
  try { localStorage.removeItem(ORDER_DRAFT_PREFIX + keyId); } catch (_) {}
}

// ---- Device-Local IndexedDB Audio Store (Zero Server/Redis Space While Picking, Switching, or Refreshing!) ----
const LOCAL_AUDIO_DB_NAME = 'wish_local_media_v1';
const LOCAL_AUDIO_STORE = 'audio_blobs';

function openLocalAudioDb() {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    try {
      const req = indexedDB.open(LOCAL_AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(LOCAL_AUDIO_STORE)) {
          db.createObjectStore(LOCAL_AUDIO_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

export async function saveLocalOrderAudio(orderKey, slot, fileOrBlob, name = '') {
  const k = `${String(orderKey || '').trim().toUpperCase()}:${slot}`;
  if (!orderKey || !fileOrBlob) return false;
  const db = await openLocalAudioDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LOCAL_AUDIO_STORE, 'readwrite');
      tx.objectStore(LOCAL_AUDIO_STORE).put({
        blob: fileOrBlob,
        name: String(name || fileOrBlob.name || 'custom-audio.mp3').slice(0, 64),
        type: String(fileOrBlob.type || 'audio/mpeg'),
        savedAt: Date.now()
      }, k);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (_) {
      resolve(false);
    }
  });
}

export async function loadLocalOrderAudio(orderKey, slot) {
  const k = `${String(orderKey || '').trim().toUpperCase()}:${slot}`;
  if (!orderKey) return null;
  const db = await openLocalAudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LOCAL_AUDIO_STORE, 'readonly');
      const req = tx.objectStore(LOCAL_AUDIO_STORE).get(k);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

export async function clearLocalOrderAudio(orderKey, slot = '') {
  const prefix = String(orderKey || '').trim().toUpperCase();
  if (!prefix) return;
  const db = await openLocalAudioDb();
  if (!db) return;
  const keys = slot ? [`${prefix}:${slot}`] : [`${prefix}:music`, `${prefix}:voice`];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LOCAL_AUDIO_STORE, 'readwrite');
      const st = tx.objectStore(LOCAL_AUDIO_STORE);
      keys.forEach(k => st.delete(k));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (_) {
      resolve(false);
    }
  });
}

export function buildAssistSendNotes(toLine = '') {
  const rawName = String(toLine || '').replace(/^致\s*/, '').replace(/^亲爱的/, '').trim();
  const call = rawName ? `${rawName}，` : '';
  const sal = rawName ? `致 ${rawName}：\n` : '';
  return [
    {
      key: 'warm',
      label: '温柔偏爱',
      note: `${call}生日快乐 🎂✨ 把这一年的温柔与悄悄话都收进这份长卷里了，记得在安静的时候点开看看～`
    },
    {
      key: 'ritual',
      label: '仪式惊喜',
      note: `${sal}为你留了一盏零点的 3D 生日烛光和一封手写信，记得点开许愿吹蜡烛 🕯️🎂`
    },
    {
      key: 'minimal',
      label: '极简高级',
      note: `一份专属于你的生日纪念长卷，愿新岁万事胜意，请查收 ✨`
    }
  ];
}

export function buildShortBlessingTemplates(toLine = '', shortUrl = '', customNote = '') {
  const presets = buildAssistSendNotes(toLine);
  const list = presets.map(p => ({ key: p.key, label: p.label, text: `${p.note}\n${shortUrl}` }));
  if (String(customNote || '').trim()) {
    return [{ key: 'custom', label: '我的话语', text: `${String(customNote).trim()}\n${shortUrl}` }, ...list];
  }
  return list;
}

export const ACTIVE_ORDER_STORAGE_KEY = 'wish_active_xhs_order_v1';

export function getSavedOrderId() {
  try { return String(localStorage.getItem(ACTIVE_ORDER_STORAGE_KEY) || '').trim().toUpperCase(); } catch (_) { return ''; }
}
export function saveActiveOrderId(orderId) {
  const clean = String(orderId || '').trim().toUpperCase().replace(/\s+/g, '');
  try {
    if (clean) localStorage.setItem(ACTIVE_ORDER_STORAGE_KEY, clean);
    else localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY);
  } catch (_) {}
  return clean;
}
export function clearActiveOrderId() {
  try { localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY); } catch (_) {}
}

export async function loginBuyerOrder(rawOrderId, planParam = '') {
  const orderId = String(rawOrderId || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!orderId) return { ok: false, reason: '输入错误' };
  const cleanPlan = String(planParam || '').trim().toLowerCase();
  const planQs = cleanPlan ? `&plan=${encodeURIComponent(cleanPlan)}` : '';

  const customApi = getShortApiBase();
  const apiEndpoint = customApi
    ? `${customApi}/api/card-store?xhs_order=${encodeURIComponent(orderId)}${planQs}`
    : (!isStaticPreviewHost() ? `/api/card-store?xhs_order=${encodeURIComponent(orderId)}${planQs}` : '');

  if (!apiEndpoint) {
    // Local static preview fallback: validate standard Xiaohongshu P-order format cleanly
    if (!/^P\d{16,22}$/.test(orderId)) {
      return { ok: false, reason: '输入错误' };
    }
    saveActiveOrderId(orderId);
    const localPlan = cleanPlan === 'voice1314' ? 'voice' : 'photo';
    return { ok: true, orderId, plan: localPlan, exists: false, editExpired: false, emailLocked: false, state: null };
  }

  try {
    const res = await fetch(apiEndpoint, { cache: 'no-store' });
    const d = await res.json().catch(() => null);
    if (!res.ok || !d?.ok) {
      return {
        ok: false,
        revoked: Boolean(d?.revoked),
        orderExpired: Boolean(d?.orderExpired),
        reason: d?.reason || '输入错误'
      };
    }
    saveActiveOrderId(d.orderId || orderId);
    if (d.exists && d.shortId) {
      setDraftShortId(d.shortId, Number(d.createdAt || 0), Number(d.editDeadline || 0), Boolean(d.emailLocked), Number(d.editCount || 0));
    }
    return {
      ok: true,
      orderId: d.orderId || orderId,
      plan: d.plan === 'photo' ? 'photo' : 'voice',
      exists: Boolean(d.exists),
      shortId: d.shortId || '',
      createdAt: Number(d.createdAt || 0),
      updatedAt: Number(d.updatedAt || d.createdAt || 0),
      resetAt: Number(d.resetAt || 0),
      editCount: Math.max(0, Number(d.editCount || 0)),
      maxEdits: Number(d.maxEdits || 5),
      editsRemaining: Number.isFinite(d.editsRemaining) ? Number(d.editsRemaining) : Math.max(0, Number(d.maxEdits || 5) - Number(d.editCount || 0)),
      editDeadline: Number(d.editDeadline || 0),
      editExpired: Boolean(d.editExpired),
      emailLocked: Boolean(d.emailLocked),
      state: d.payload ? expandPayload(d.payload) : null
    };
  } catch (_) {
    return { ok: false, reason: '网络繁忙，请稍后重试' };
  }
}

export async function sealCardPayload(payload, code, opts = {}) {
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
    pl: payload.plan === 'photo' ? 'photo' : 'voice',
    k: payload.cakeId || 'c01_black_forest',
    t: payload.title || 'Happy Birthday',
    ts: payload.titleStyle || 'vogue',
    to: payload.toLine || '致 亲爱的你',
    sb: payload.subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。',
    sn: payload.sendNote || '',
    sdb: payload.sendDateBadge || '',
    ec: (payload.emailCard && typeof payload.emailCard === 'object') ? payload.emailCard : null,
    b: payload.body || '',
    s: payload.sign || '— 永远偏爱你的好朋友',
    age: payload.age || '24',
    cm: payload.candleMode || 'number',
    dt: dtClean,
    bd: payload.birthDate || '',
    zd: payload.zodiacKey || '',
    dm: deliveryMode,
    lsp: speedMs,
    vc: payload.voucherText || '',
    ml: payload.melody || 'birthday',
    mu: payload.customMusicUrl || '',
    mn: String(payload.customMusicName || '').slice(0, 48),
    va: payload.plan === 'photo' ? '' : (payload.voiceAudio || ''),
    vd: payload.plan === 'photo' ? 0 : (Number(payload.voiceDuration) || 0),
    th: payload.cardTheme || 'obsidian',
    ps: 'ticket',
    em: payload.notifyEmail || '',
    phs: cleanPhotos,
    ph: payload.polaroid || '',
    no: payload.editionNo || defaultNo
  };
  // Strip empty optional keys to keep stored JSON ultra-compact!
  for (const k of ['sn', 'sdb', 'bd', 'mu', 'mn', 'va', 'em', 'ph']) {
    if (!clean[k]) delete clean[k];
  }
  if (!clean.vd) delete clean.vd;
  if (!clean.ec) delete clean.ec;

  // 1) Try EdgeOne Pages KV/Upstash short-link API first -> produces STABLE 6-char URL (?c=7K9M2P)
  const sess = getDraftSession();
  const devInfo = getAnonymousDeviceInfo();
  const customApi = getShortApiBase();
  const apiEndpoint = customApi ? `${customApi}/api/card-store` : (!isStaticPreviewHost() ? '/api/card-store' : '');
  let shortId = '';
  let createdAt = 0;
  let editDeadline = 0;
  let editCount = 0;
  let maxEdits = 5;
  let editsRemaining = 5;
  let emailScheduled = false;
  let emailLocked = false;
  let emailMode = '';
  let emailBlockedByCombo = false;
  let adminBypass = false;
  let updatedInPlace = false;
  let mode = 'local';

  if (apiEndpoint) {
    try {
      const adminPassToSend = String(opts?.adminPass || '').trim();
      const orderIdToSend = String(opts?.orderId !== undefined ? opts.orderId : (adminPassToSend ? '' : getSavedOrderId())).trim().toUpperCase();
      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code || 'DIRECT',
          orderId: orderIdToSend,
          plan: String(opts?.planParam || '').trim(),
          payload: clean,
          existingShortId: sess.shortId || '',
          editToken: sess.editToken || '',
          deviceId: devInfo.deviceId,
          deviceLabel: devInfo.deviceLabel,
          fpHash: devInfo.fpHash || '',
          gpuLabel: devInfo.gpuLabel || '',
          adminPass: adminPassToSend,
          skipEmailSend: Boolean(opts?.skipEmailSend),
          sendMetaOnly: Boolean(opts?.sendMetaOnly)
        })
      });
      const d = await res.json().catch(() => null);
      if (!res.ok && d) {
        const err = new Error(d.reason || '保存失败，请核对订单状态');
        err.expired = Boolean(d.expired);
        err.orderExpired = Boolean(d.orderExpired);
        err.editLimitReached = Boolean(d.editLimitReached);
        err.editCount = Number(d.editCount || 0);
        err.maxEdits = Number(d.maxEdits || 5);
        err.revoked = Boolean(d.revoked);
        err.needOrder = Boolean(d.needOrder);
        err.shortId = d.shortId || sess.shortId || '';
        err.editDeadline = Number(d.editDeadline || 0);
        if (err.expired && err.shortId) setDraftShortId(err.shortId, Number(d.createdAt || 0), err.editDeadline);
        throw err;
      }
      if (res.ok && d?.ok && d.shortId) {
        shortId = String(d.shortId).toUpperCase();
        createdAt = Number(d.createdAt || Date.now());
        editDeadline = Number(d.editDeadline || (createdAt + SEVEN_DAYS_MS));
        editCount = Math.max(0, Number(d.editCount || 0));
        maxEdits = Number(d.maxEdits || 5);
        editsRemaining = Number.isFinite(d.editsRemaining) ? Number(d.editsRemaining) : Math.max(0, maxEdits - editCount);
        emailScheduled = Boolean(d.emailScheduled);
        emailLocked = Boolean(d.emailLocked);
        emailMode = String(d.emailMode || '');
        emailBlockedByCombo = Boolean(d.emailBlockedByCombo);
        adminBypass = Boolean(d.adminBypass);
        updatedInPlace = Boolean(d.updatedInPlace);
        mode = d.storage || 'kv';
        setDraftShortId(shortId, createdAt, editDeadline, emailLocked, editCount);
      }
    } catch (e) {
      if (e?.expired || e?.revoked || e?.needOrder || e?.message) throw e;
    }
  }

  // 2) Fallback when cloud API is not bound yet: reuse SAME shortId across session edits!
  if (!shortId) {
    const normCode = String(code || '').trim().toUpperCase();
    if (normCode.startsWith('ORD-')) {
      try { shortId = localStorage.getItem('atelier_order_map_' + normCode) || ''; } catch (_) {}
    } else if (sess.shortId) {
      shortId = sess.shortId;
      updatedInPlace = true;
    }
    if (!shortId) shortId = 'L' + makeLocalShortId().slice(0, 5);
    setDraftShortId(shortId);
    try {
      localStorage.setItem(LOCAL_SHORT_PREFIX + shortId, JSON.stringify(clean));
      if (normCode.startsWith('ORD-')) localStorage.setItem('atelier_order_map_' + normCode, shortId);
    } catch (_) {}
  }

  saveDraftState(payload);
  recordLocalDeviceLink(shortId, clean, updatedInPlace);

  const base = new URL('./card.html', location.href);
  base.hash = '';
  base.search = `?c=${encodeURIComponent(shortId)}`;
  const cardUrl = base.toString();

  const creatorObj = new URL(cardUrl);
  creatorObj.search = `?created=1&c=${encodeURIComponent(shortId)}`;
  const creatorUrl = creatorObj.toString();

  return {
    url: cardUrl,
    creatorUrl,
    shortId,
    createdAt: createdAt || Date.now(),
    editCount,
    maxEdits,
    editsRemaining,
    editDeadline: editDeadline || (Date.now() + SEVEN_DAYS_MS),
    editionNo: clean.no,
    mode,
    updatedInPlace,
    deliveryMode,
    emailScheduled,
    emailLocked,
    emailMode,
    emailBlockedByCombo,
    adminBypass
  };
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
        if (res.status === 410) {
          return { __revoked: true };
        }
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
    burgundy: 'espresso', emerald: 'obsidian', sage: 'alabaster', rose: 'glacier', oat: 'glacier'
  };
  const rawTheme = p.th || 'obsidian';
  const cardTheme = legacyMap[rawTheme] || rawTheme;
  const plan = p.pl === 'photo' ? 'photo' : 'voice';
  return {
    plan,
    cakeId: p.k || 'c01_black_forest',
    title: p.t || 'Happy Birthday',
    titleStyle: (p.ts === 'gallery' || p.ts === 'cinema') ? 'vogue' : (p.ts || 'vogue'),
    toLine: p.to || '致 亲爱的你',
    subtitle: p.sb || '愿今夜所有的风与星光，都缓缓落在你的肩头。',
    sendNote: p.sn || '',
    sendDateBadge: p.sdb || '',
    emailCard: (p.ec && typeof p.ec === 'object') ? p.ec : null,
    body: p.b || '愿你新的一岁，被暖光与偏爱温柔环抱。',
    sign: p.s || '— 永远偏爱你的好朋友',
    age: p.age || '24',
    candleMode: p.cm || 'number',
    birthdayDate: p.dt || '',
    birthDate: p.bd || '',
    zodiacKey: p.zd || '',
    deliveryMode: p.dm || 'manual',
    letterSpeedMs: Number(p.lsp) >= 25 && Number(p.lsp) <= 260 ? Number(p.lsp) : getSavedLetterSpeedMs(),
    voucherText: p.vc || '凭此专属心愿券，随时找我兑现一顿你最爱的大餐与神秘礼物！',
    melody: p.ml || 'birthday',
    customMusicUrl: p.mu || '',
    customMusicName: p.mn || '',
    voiceAudio: plan === 'photo' ? '' : (p.va || ''),
    voiceDuration: plan === 'photo' ? 0 : (Number(p.vd) || 0),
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
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), 1400) : null;
    const res = await fetch(location.pathname + '?t=' + Date.now(), {
      method: 'HEAD',
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    });
    if (t) clearTimeout(t);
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

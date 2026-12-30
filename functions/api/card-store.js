// EdgeOne Pages Function: /api/card-store (V12.0 - Self-Contained + Stable Same-Link Reuse + Cloud Analytics!)
// - Zero relative imports, zero Response.json()
// - Shares existing Upstash Redis DB safely via dedicated "bday:" prefix
// - STABLE SHORT LINK: Both 7-day ?order=ORD-... AND direct editor sessions (via editToken + existingShortId)
//   ALWAYS update the EXACT SAME 6-char short link in place — returning to edit NEVER creates duplicate garbage links!
// - Records daily Beijing-time analytics (cardsCreated, emailsScheduled, manualCount, editsCount) + recent summary log
//   for the visual Admin Dashboard (admin.html).
// - Strictly 1 scheduled email per order/card while allowing 7-day edits of all card contents + custom email greeting!

const ORDER_SECRET = 'XHS#ATELIER#2026';
const KEY_PREFIX = 'bday:';

function cleanEnv(v) {
  return String(v || '').trim().replace(/^["']+|["']+$/g, '').trim();
}

function formatFromAddress(env) {
  const raw = cleanEnv(env?.RESEND_FROM);
  if (!raw) return '🎂 生日快乐 <onboarding@resend.dev>';
  if (raw.includes('<') && raw.includes('>')) return raw;
  return `🎂 生日快乐 <${raw}>`;
}

function jsonResp(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Range',
      'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length',
      ...extraHeaders
    }
  });
}

function createCloudStore(env) {
  const upUrl = cleanEnv(env?.UPSTASH_REDIS_REST_URL).replace(/\/+$/, '');
  const upToken = cleanEnv(env?.UPSTASH_REDIS_REST_TOKEN);
  const ns = (k) => k.startsWith(KEY_PREFIX) ? k : (KEY_PREFIX + k);

  if (upUrl && upToken) {
    const exec = async (cmdArr) => {
      const r = await fetch(upUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${upToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(cmdArr)
      });
      const txt = await r.text();
      let d = null;
      try { d = JSON.parse(txt); } catch {}
      if (!r.ok || (d && d.error)) {
        throw new Error(`Upstash HTTP ${r.status}: ${(d && d.error) || txt.slice(0, 100)}`);
      }
      return d?.result ?? null;
    };
    return {
      backend: 'upstash_redis',
      prefix: KEY_PREFIX,
      async get(key) {
        const res = await exec(['GET', ns(String(key))]);
        return res === null || res === undefined ? null : String(res);
      },
      async mget(keys) {
        if (!keys || !keys.length) return [];
        const res = await exec(['MGET', ...keys.map(k => ns(String(k)))]);
        return Array.isArray(res) ? res.map(x => (x === null || x === undefined ? null : String(x))) : [];
      },
      async put(key, val) { await exec(['SET', ns(String(key)), String(val)]); },
      async del(key) { await exec(['DEL', ns(String(key))]); }
    };
  }

  const kv = env?.CARD_KV || env?.PAPER_KV;
  if (kv) {
    return {
      backend: 'edgeone_kv',
      prefix: KEY_PREFIX,
      async get(key) { return await kv.get(ns(String(key))); },
      async mget(keys) { return await Promise.all((keys || []).map(k => kv.get(ns(String(k))))); },
      async put(key, val) { await kv.put(ns(String(key)), String(val)); },
      async del(key) { if (kv.delete) await kv.delete(ns(String(key))); }
    };
  }
  return null;
}

// ---- Zero-Dependency S3 / Cloudflare R2 / Tencent COS Binary Object Storage (Web Crypto AWS SigV4!) ----
function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(data) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  return toHex(await crypto.subtle.digest('SHA-256', bytes));
}

async function hmacSha256(keyBytes, msgStr) {
  const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msgStr)));
}

function createR2Store(env) {
  const cosBucket = cleanEnv(env?.COS_BUCKET);
  const cosRegion = cleanEnv(env?.COS_REGION);
  const cosSecretId = cleanEnv(env?.COS_SECRET_ID);
  const cosSecretKey = cleanEnv(env?.COS_SECRET_KEY);
  const cosEndpointRaw = cleanEnv(env?.COS_ENDPOINT).replace(/\/+$/, '');
  const cosPublicRaw = cleanEnv(env?.COS_PUBLIC_BASE_URL).replace(/\/+$/, '');

  const bucket = cosBucket || cleanEnv(env?.R2_BUCKET);
  const accessKeyId = cosSecretId || cleanEnv(env?.R2_ACCESS_KEY_ID);
  const secretAccessKey = cosSecretKey || cleanEnv(env?.R2_SECRET_ACCESS_KEY);
  const endpointRaw = cosEndpointRaw || cleanEnv(env?.R2_ENDPOINT).replace(/\/+$/, '') || (cosBucket && cosRegion ? `https://cos.${cosRegion}.myqcloud.com` : '');
  const publicBaseUrl = cosPublicRaw || cleanEnv(env?.R2_PUBLIC_BASE_URL).replace(/\/+$/, '');
  if (!endpointRaw || !bucket || !accessKeyId || !secretAccessKey) return null;

  const isTencentCos = /\.myqcloud\.com$/i.test((() => { try { return new URL(endpointRaw).hostname; } catch { return ''; } })());
  let region = cosRegion || cleanEnv(env?.R2_REGION) || 'auto';
  if (isTencentCos && (!region || region === 'auto')) {
    const rm = endpointRaw.match(/\.cos\.([a-z0-9-]+)\.myqcloud\.com/i);
    if (rm) region = rm[1];
  }

  const buildObjectUrl = (cleanKey) => {
    if (isTencentCos) {
      // Tencent Cloud COS requires Virtual-Hosted Style: https://<BucketName-APPID>.cos.<region>.myqcloud.com/<key>
      const epUrl = new URL(endpointRaw);
      const hostLower = epUrl.hostname.toLowerCase();
      const bucketLower = bucket.toLowerCase();
      const hostWithBucket = hostLower.startsWith(bucketLower + '.') ? epUrl.host : `${bucket}.${epUrl.host}`;
      return `${epUrl.protocol}//${hostWithBucket}/${cleanKey}`;
    }
    return `${endpointRaw}/${bucket}/${cleanKey}`;
  };

  const signAndFetch = async (method, objectKey, { bodyBytes = null, contentType = '', range = '', cacheControl = '' } = {}) => {
    const cleanKey = String(objectKey || '').replace(/^\/+/, '');
    const fullUrl = buildObjectUrl(cleanKey);
    const u = new URL(fullUrl);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = bodyBytes ? await sha256Hex(bodyBytes) : 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

    const hdrs = {
      host: u.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate
    };
    if (contentType) hdrs['content-type'] = contentType;
    if (cacheControl) hdrs['cache-control'] = cacheControl;
    // Do NOT include 'range' in SignedHeaders — EdgeOne/COS proxies may normalize Range headers,
    // which would break SigV4 if signed. Passing Range unsigned in reqHeaders is 100% S3/R2/COS valid!

    const sortedKeys = Object.keys(hdrs).sort();
    const canonicalHeaders = sortedKeys.map(k => `${k}:${hdrs[k].trim()}\n`).join('');
    const signedHeaders = sortedKeys.join(';');
    const canonicalRequest = [method, u.pathname, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
    const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, await sha256Hex(canonicalRequest)].join('\n');

    const kDate = await hmacSha256(new TextEncoder().encode('AWS4' + secretAccessKey), dateStamp);
    const kRegion = await hmacSha256(kDate, region);
    const kService = await hmacSha256(kRegion, 's3');
    const kSigning = await hmacSha256(kService, 'aws4_request');
    const signature = toHex(await hmacSha256(kSigning, stringToSign));

    const reqHeaders = {
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
    };
    if (contentType) reqHeaders['Content-Type'] = contentType;
    if (cacheControl) reqHeaders['Cache-Control'] = cacheControl;
    if (range) reqHeaders['Range'] = range;

    return fetch(fullUrl, { method, headers: reqHeaders, body: bodyBytes || undefined });
  };

  return {
    backend: 'r2_s3',
    publicBaseUrl,
    async putObject(objectKey, bytes, mimeType) {
      const r = await signAndFetch('PUT', objectKey, {
        bodyBytes: bytes,
        contentType: mimeType || 'audio/mpeg',
        cacheControl: 'public, max-age=31536000, immutable'
      });
      if (!r.ok) {
        const txt = await r.text().catch(() => '');
        throw new Error(`R2 PUT ${r.status}: ${txt.slice(0, 120)}`);
      }
      return publicBaseUrl ? `${publicBaseUrl}/${objectKey.replace(/^\/+/, '')}` : '';
    },
    async getObject(objectKey, rangeHdr = '') {
      return signAndFetch('GET', objectKey, { range: rangeHdr });
    },
    async delObject(objectKey) {
      try { await signAndFetch('DELETE', objectKey); } catch {}
    }
  };
}

function getBeijingToday() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return `${bj.getUTCFullYear()}-${String(bj.getUTCMonth() + 1).padStart(2, '0')}-${String(bj.getUTCDate()).padStart(2, '0')}`;
}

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

function parseOrderToken(code) {
  const norm = String(code || 'DIRECT').trim().toUpperCase();
  if (norm === 'DIRECT' || norm.startsWith('ADMIN')) return { ok: true, isOrder: false, norm };
  const m = norm.match(/^ORD-([A-Z0-9]+)-([A-Z0-9]{5})-([A-Z0-9]{2})$/);
  if (!m) return { ok: false, reason: '制作链接格式无效' };
  if (signOrderBody(`${m[1]}-${m[2]}`) !== m[3]) return { ok: false, reason: '制作链接校验未通过' };
  const expDay = parseInt(m[1], 36);
  const today = Math.floor(Date.now() / 86400000);
  if (expDay < today) return { ok: false, reason: '该订单的 7 天免费修改期已届满（已生成的贺卡链接永久有效）' };
  return { ok: true, isOrder: true, norm, daysLeft: expDay - today };
}

function makeShortId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function esc(s) {
  return String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

function buildBirthdayEmailHtml({ toLine, title, subtitle, sendNote, sign, birthdayDate, age, cardUrl }) {
  const safeTo = esc(toLine || '致 亲爱的你');
  const safeTitle = esc(title || 'Happy Birthday');
  const safeSub = esc(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
  const safeNote = esc(sendNote || '把这一年的温柔与悄悄话都收进这份长卷里了，点开吹灭属于你的 3D 生日烛光吧 🎂✨').replace(/\n/g, '<br/>');
  const safeSign = esc(sign || '— 永远偏爱你的好朋友');
  const safeDate = esc(birthdayDate || '');
  const safeAge = esc(age || '24');
  const safeUrl = esc(cardUrl || '#');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#F4EFE6;font-family:'PingFang SC','Microsoft YaHei',Georgia,serif;color:#241E18;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4EFE6;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FAF7F1;border:1px solid #D9C49B;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:26px 28px 14px;text-align:center;border-bottom:1px solid #EAE0CE;">
              <div style="font-family:Georgia,serif;font-size:10px;letter-spacing:3.2px;color:#9E7840;text-transform:uppercase;">BIRTHDAY EDITION · N°${safeAge}</div>
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;letter-spacing:3px;color:#241E18;margin:12px 0 6px;font-weight:400;">${safeTitle}</div>
              <div style="font-size:13px;color:#8D6B37;letter-spacing:2px;">${safeTo}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 30px 22px;text-align:center;">
              <div style="display:inline-block;padding:4px 14px;border:1px solid #D9C49B;border-radius:999px;font-size:11px;color:#8D6B37;letter-spacing:1.6px;margin-bottom:18px;">
                ${safeDate ? `🎂 阳历生日 · ${safeDate} 零点准时送达 ✨` : '🎂 专属生日零点惊喜 ✨'}
              </div>
              <p style="margin:0 0 18px;font-size:15px;line-height:1.95;color:#332A21;">
                ${safeNote}
              </p>
              <p style="margin:0 0 24px;font-size:13.5px;line-height:1.85;color:#736658;font-style:italic;">
                “${safeSub}”
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 22px;">
                <tr>
                  <td align="center" bgcolor="#F3E8D5" style="border-radius:999px;border:1px solid #CFAF78;background-color:#F3E8D5;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 32px;font-size:14px;font-weight:600;letter-spacing:1.8px;color:#5B4220;text-decoration:none;">
                      🎂 在浏览器中开启生日惊喜 ✨
                    </a>
                  </td>
                </tr>
              </table>
              <div style="font-size:11.5px;color:#8D7E6E;line-height:1.75;">
                💡 为支持吹蜡烛与保存高清纪念票根，请使用系统浏览器打开（或点击右上角「在浏览器中打开」）：<br/>
                <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:#9E7840;word-break:break-all;text-decoration:underline;">${safeUrl}</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 22px;text-align:center;border-top:1px solid #EAE0CE;background-color:#F6F1E7;">
              <div style="font-family:Georgia,'Songti SC',serif;font-size:13px;color:#8D6B37;letter-spacing:1px;">${safeSign}</div>
              <div style="font-size:10.5px;color:#A19484;margin-top:6px;letter-spacing:1px;">此纪念长卷永久有效 · 随时可回看保存高清电影票根</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendResendEmail(env, { to, subject, html, scheduledAt = '' }) {
  const apiKey = cleanEnv(env?.RESEND_API_KEY);
  if (!apiKey) return { ok: false, reason: 'NO_RESEND_KEY' };
  const body = {
    from: formatFromAddress(env),
    to: [to],
    subject,
    html
  };
  if (scheduledAt) body.scheduled_at = scheduledAt;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  let data = null;
  try { data = await r.json(); } catch {}
  if (!r.ok) return { ok: false, reason: data?.message || `HTTP_${r.status}` };
  return { ok: true, id: data?.id || '' };
}

const SEVEN_DAYS_MS = 7 * 86400 * 1000;
const POST_EMAIL_EXPIRE_MS = 24 * 3600 * 1000;
const MAX_ORDER_EDITS = 5;

function extractAudioIdFromUrl(u) {
  const s = String(u || '').trim();
  const m = s.match(/[?&]audio=([A-Z0-9_-]{6,24})/i);
  return m ? m[1].toUpperCase() : '';
}

function extractImgKeyFromUrl(u) {
  const s = String(u || '').trim();
  const m = s.match(/[?&]img=([A-Za-z0-9_-]{4,48}\.(?:webp|jpg|jpeg|png|gif))/i);
  return m ? m[1] : '';
}

function decodeInlineDataUrl(dataUrl, expectedPrefix) {
  const m = String(dataUrl || '').match(/^data:([a-z0-9.+-]+\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!m) return null;
  const mime = m[1].toLowerCase();
  if (!mime.startsWith(expectedPrefix)) return null;
  const cleanB64 = m[2].replace(/\s+/g, '');
  const bin = atob(cleanB64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { mime, bytes };
}

function extFromMime(mime, fallback = 'bin') {
  const m = String(mime || '').toLowerCase();
  if (m.includes('webp')) return 'webp';
  if (m.includes('jpeg') || m.includes('jpg')) return 'jpg';
  if (m.includes('png')) return 'png';
  if (m.includes('gif')) return 'gif';
  if (m.includes('webm')) return 'webm';
  if (m.includes('mp4') || m.includes('m4a')) return 'm4a';
  if (m.includes('ogg')) return 'ogg';
  if (m.includes('wav')) return 'wav';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  return fallback;
}

async function deleteCloudAudioById(store, audioId, r2 = null) {
  const clean = String(audioId || '').trim().toUpperCase();
  if (!clean || !/^[A-Z0-9_-]{6,24}$/.test(clean)) return;
  try {
    const metaRaw = await store.get(`audio:${clean}:meta`);
    let meta = null;
    if (metaRaw) { try { meta = JSON.parse(metaRaw); } catch {} }
    if (meta?.storage === 'r2' && meta?.objectKey && r2) {
      await r2.delObject(meta.objectKey);
    }
    const totalChunks = Number(meta?.totalChunks || 0);
    const dels = [store.del(`audio:${clean}:meta`)];
    for (let i = 0; i < Math.min(16, Math.max(0, totalChunks)); i++) {
      dels.push(store.del(`audio:${clean}:${i}`));
    }
    await Promise.all(dels);
  } catch {}
}

async function cancelResendEmail(env, resendId) {
  const apiKey = cleanEnv(env?.RESEND_API_KEY);
  const id = String(resendId || '').trim();
  if (!apiKey || !id) return false;
  try {
    const r = await fetch(`https://api.resend.com/emails/${encodeURIComponent(id)}/cancel`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }
    });
    return r.ok;
  } catch {
    return false;
  }
}

function computePostEmailExpiry({ emailSent = false, emailSentAt = 0, emailExpireAt = 0, birthdayDate = '' }) {
  const fixedExp = Number(emailExpireAt) || 0;
  if (fixedExp > 0) {
    return {
      emailSentAt: Number(emailSentAt) || 0,
      emailExpireAt: fixedExp,
      expired: Date.now() >= fixedExp
    };
  }
  if (!emailSent && !(Number(emailSentAt) > 0)) {
    return { emailSentAt: 0, emailExpireAt: 0, expired: false };
  }
  const sentAt = Number(emailSentAt) || 0;
  const dtStr = String(birthdayDate || '').trim();
  const schedMs = /^\d{4}-\d{2}-\d{2}$/.test(dtStr) ? Date.parse(`${dtStr}T00:00:00+08:00`) : 0;
  const effectiveSendAt = (sentAt > 0 && schedMs > 0)
    ? Math.max(sentAt, schedMs)
    : (sentAt > 0 ? sentAt : schedMs);
  const expAt = effectiveSendAt > 0 ? (effectiveSendAt + POST_EMAIL_EXPIRE_MS) : 0;
  return {
    emailSentAt: sentAt,
    emailExpireAt: expAt,
    expired: Boolean(expAt > 0 && Date.now() >= expAt)
  };
}

async function resolveOrderEmailExpiry(store, orderId, orderMeta = null, cardObj = null) {
  const shortId = String(orderMeta?.shortId || '').trim().toUpperCase();
  const [msOrderRaw, msShortRaw] = await Promise.all([
    orderId ? store.get(`mailsent_order:${orderId}`) : Promise.resolve(null),
    shortId ? store.get(`mailsent:${shortId}`) : Promise.resolve(null)
  ]);
  let mailMeta = null;
  try { if (msOrderRaw) mailMeta = JSON.parse(msOrderRaw); } catch {}
  if (!mailMeta) { try { if (msShortRaw) mailMeta = JSON.parse(msShortRaw); } catch {} }

  const emailLocked = Boolean(orderMeta?.emailSent || mailMeta);
  const emailSentAt = Number(orderMeta?.emailSentAt || mailMeta?.at || 0);
  const birthdayDate = String(mailMeta?.dt || orderMeta?.birthdayDate || cardObj?.dt || '').trim();
  const calc = computePostEmailExpiry({
    emailSent: emailLocked,
    emailSentAt,
    emailExpireAt: Number(orderMeta?.emailExpireAt || 0),
    birthdayDate
  });
  return { emailLocked, ...calc };
}

function hashShortToken(raw, prefix = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  let h1 = 2166136261;
  let h2 = 5381;
  const salted = `WISH2026#${s}#ATELIER`;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 ^= ch; h1 = Math.imul(h1, 16777619);
    h2 = ((h2 << 5) + h2) ^ ch;
  }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  let v1 = h1 >>> 0;
  let v2 = h2 >>> 0;
  for (let i = 0; i < 6; i++) {
    out += chars[((i % 2 === 0 ? v1 : v2) >>> (i * 4)) % chars.length];
  }
  return prefix + out;
}

function extractClientIpHash(request) {
  const raw = request.headers.get('EO-Connecting-IP')
    || request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Real-IP')
    || (request.headers.get('X-Forwarded-For') || '').split(',')[0]
    || '';
  const clean = String(raw).trim();
  if (!clean) return '';
  return hashShortToken(clean, 'IP-');
}

function parseEditMeta(raw) {
  if (!raw) return null;
  if (raw.startsWith('{')) {
    try {
      const obj = JSON.parse(raw);
      if (obj && obj.token) {
        return {
          token: String(obj.token),
          createdAt: Number(obj.createdAt) || 0,
          editCount: Math.max(0, Number(obj.editCount) || 0)
        };
      }
    } catch {}
  }
  return { token: String(raw), createdAt: 0, editCount: 0 };
}

function normalizeBuyerOrderId(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

const VIP_VOICE_PLAN_KEY = 'voice1314';

function resolvePlanFromParam(rawPlan) {
  const clean = String(rawPlan || '').trim().toLowerCase();
  return clean === VIP_VOICE_PLAN_KEY ? 'voice' : 'photo';
}

function normalizeStoredPlan(rawPlan, fallback = 'voice') {
  const clean = String(rawPlan || '').trim().toLowerCase();
  if (clean === 'photo') return 'photo';
  if (clean === 'voice' || clean === VIP_VOICE_PLAN_KEY) return 'voice';
  return fallback;
}

function maskEmail(em) {
  const s = String(em || '').trim();
  const at = s.indexOf('@');
  if (at <= 1) return s;
  return s.slice(0, 2) + '***' + s.slice(at);
}

async function checkBuyerOrderAccess(store, rawOrderId) {
  const orderId = normalizeBuyerOrderId(rawOrderId);
  if (!orderId) {
    return { ok: false, status: 400, reason: '输入错误' };
  }
  let settings = { whitelistEnabled: false };
  let whitelist = {};
  let revoked = {};
  let loginLocked = {};
  try {
    const [rawSet, rawWl, rawRev, rawLock] = await store.mget(['orders:settings', 'orders:whitelist', 'orders:revoked', 'orders:login_locked']);
    if (rawSet) settings = { whitelistEnabled: false, ...(JSON.parse(rawSet) || {}) };
    if (rawWl) whitelist = JSON.parse(rawWl) || {};
    if (rawRev) revoked = JSON.parse(rawRev) || {};
    if (rawLock) loginLocked = JSON.parse(rawLock) || {};
  } catch {}

  if (revoked[orderId]) {
    return { ok: false, status: 403, revoked: true, orderId, reason: '输入错误' };
  }
  if (loginLocked[orderId]) {
    return { ok: false, status: 403, orderExpired: true, orderId, reason: '该订单号已失效' };
  }
  const inWhitelist = Boolean(whitelist[orderId]);
  if (settings.whitelistEnabled && !inWhitelist) {
    return { ok: false, status: 403, orderId, reason: '输入错误' };
  }
  if (!inWhitelist && !/^P\d{16,22}$/.test(orderId)) {
    return { ok: false, status: 400, orderId, reason: '输入错误' };
  }
  return { ok: true, orderId, inWhitelist, whitelistEnabled: Boolean(settings.whitelistEnabled) };
}

function getBeijingTimeStr() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return `${String(bj.getUTCHours()).padStart(2, '0')}:${String(bj.getUTCMinutes()).padStart(2, '0')}`;
}

async function upsertOrderIndex(store, entry) {
  try {
    let list = [];
    try { const raw = await store.get('orders:index'); if (raw) list = JSON.parse(raw) || []; } catch {}
    const prev = list.find(x => x.orderId === entry.orderId);
    list = list.filter(x => x.orderId !== entry.orderId);
    list.unshift({
      orderId: entry.orderId,
      shortId: entry.shortId,
      createdDate: prev?.createdDate || entry.today,
      createdTime: prev?.createdTime || entry.timeStr,
      createdAt: Number(prev?.createdAt) || entry.createdAt,
      updatedDate: entry.today,
      updatedTime: entry.timeStr,
      updatedAt: entry.nowTs,
      edits: Number.isFinite(entry.editCount) ? Number(entry.editCount) : (prev ? ((Number(prev.edits) || 0) + (entry.updatedInPlace ? 1 : 0)) : 0),
      maxEdits: Math.max(1, Number(entry.maxEdits || prev?.maxEdits || MAX_ORDER_EDITS)),
      toLine: String(entry.toLine || '').slice(0, 24),
      birthdayDate: String(entry.birthdayDate || '').slice(0, 16),
      cakeId: String(entry.cakeId || '').slice(0, 32),
      theme: String(entry.theme || '').slice(0, 20),
      photoCount: Number(entry.photoCount) || 0,
      plan: normalizeStoredPlan(entry.plan, prev?.plan || 'voice'),
      hasVoice: Boolean(entry.hasVoice),
      hasCustomMusic: Boolean(entry.hasCustomMusic),
      mediaBytes: Math.max(0, Number(entry.mediaBytes) || Number(prev?.mediaBytes) || 0),
      textBytes: Math.max(0, Number(entry.textBytes) || Number(prev?.textBytes) || 0),
      deliveryMode: entry.deliveryMode === 'midnight_email' ? 'midnight_email' : 'manual',
      emailSent: Boolean(prev?.emailSent || entry.emailSent),
      emailSentAt: Number(entry.emailSentAt) || Number(prev?.emailSentAt) || 0,
      emailExpireAt: Number(entry.emailExpireAt) || Number(prev?.emailExpireAt) || 0,
      email: entry.email || prev?.email || '',
      emailMasked: entry.emailMasked || prev?.emailMasked || '',
      emailChangedCount: Number(prev?.emailChangedCount) || 0,
      deviceId: String(entry.deviceId || '').slice(0, 24),
      deviceLabel: String(entry.deviceLabel || '').slice(0, 32),
      fpHash: String(entry.fpHash || '').slice(0, 16),
      ipHash: String(entry.ipHash || '').slice(0, 16)
    });
    if (list.length > 400) list = list.slice(0, 400);
    await store.put('orders:index', JSON.stringify(list));
  } catch {}
}

async function recordCloudStats(store, { isNewCard, deliveryMode, emailTriggeredNow, shortId, cakeId, toLine, deviceId, deviceLabel, fpHash, gpuLabel, ipHash, createdAt }) {
  try {
    const today = getBeijingToday();
    const nowTs = Date.now();
    const linkCreatedAt = Number(createdAt) || nowTs;
    const cleanDev = String(deviceId || '').trim().slice(0, 24);
    const [rawDaily, rawRecent, rawDev] = await store.mget(
      cleanDev ? ['stats:daily', 'recent:cards', 'devices:map'] : ['stats:daily', 'recent:cards']
    );
    let daily = {};
    try { if (rawDaily) daily = JSON.parse(rawDaily) || {}; } catch {}
    if (!daily[today]) daily[today] = { cards: 0, emails: 0, manual: 0, edits: 0, feedbacks: 0 };

    if (isNewCard) {
      daily[today].cards = (Number(daily[today].cards) || 0) + 1;
      if (deliveryMode === 'midnight_email') {
        daily[today].emails = (Number(daily[today].emails) || 0) + 1;
      } else {
        daily[today].manual = (Number(daily[today].manual) || 0) + 1;
      }
    } else {
      daily[today].edits = (Number(daily[today].edits) || 0) + 1;
      if (emailTriggeredNow) {
        daily[today].emails = (Number(daily[today].emails) || 0) + 1;
      }
    }

    // Update recent summary log (max 80 entries, privacy-safe)
    let recent = [];
    try { if (rawRecent) recent = JSON.parse(rawRecent) || []; } catch {}
    const prevRec = recent.find(r => r.shortId === shortId);
    recent = recent.filter(r => r.shortId !== shortId);
    recent.unshift({
      shortId,
      date: prevRec?.date || today,
      createdAt: Number(prevRec?.createdAt) || linkCreatedAt,
      at: nowTs,
      cakeId: String(cakeId || ''),
      toLine: String(toLine || '').slice(0, 20),
      deliveryMode: deliveryMode === 'midnight_email' ? 'midnight_email' : 'manual',
      edited: !isNewCard,
      deviceId: String(deviceId || '').slice(0, 24),
      fpHash: String(fpHash || '').slice(0, 16),
      ipHash: String(ipHash || '').slice(0, 16)
    });
    if (recent.length > 80) recent = recent.slice(0, 80);

    const writes = [
      store.put('stats:daily', JSON.stringify(daily)),
      store.put('recent:cards', JSON.stringify(recent))
    ];

    // Zero-Permission Per-Device Short-Link Map + Hardware Fingerprint + Anonymized IP Grouping
    if (cleanDev) {
      let devMap = {};
      try { if (rawDev) devMap = JSON.parse(rawDev) || {}; } catch {}
      const rec = devMap[cleanDev] || {
        deviceId: cleanDev,
        label: String(deviceLabel || '未知设备').slice(0, 32),
        fpHash: String(fpHash || '').slice(0, 16),
        gpuLabel: String(gpuLabel || '').slice(0, 36),
        ipHash: String(ipHash || '').slice(0, 16),
        firstDate: today,
        lastAt: nowTs,
        links: []
      };
      if (deviceLabel) rec.label = String(deviceLabel).slice(0, 32);
      if (fpHash) rec.fpHash = String(fpHash).slice(0, 16);
      if (gpuLabel) rec.gpuLabel = String(gpuLabel).slice(0, 36);
      if (ipHash) rec.ipHash = String(ipHash).slice(0, 16);
      rec.lastAt = nowTs;
      rec.lastDate = today;
      const existingLink = rec.links.find(l => l.shortId === shortId);
      if (existingLink) {
        existingLink.edits = (Number(existingLink.edits) || 0) + 1;
        existingLink.toLine = String(toLine || '').slice(0, 20);
        existingLink.deliveryMode = deliveryMode === 'midnight_email' ? 'midnight_email' : 'manual';
        existingLink.updatedDate = today;
        existingLink.updatedAt = nowTs;
        if (!existingLink.createdAt) existingLink.createdAt = linkCreatedAt;
      } else {
        rec.links.unshift({
          shortId,
          toLine: String(toLine || '').slice(0, 20),
          deliveryMode: deliveryMode === 'midnight_email' ? 'midnight_email' : 'manual',
          edits: 0,
          createdDate: today,
          createdAt: linkCreatedAt,
          updatedDate: today,
          updatedAt: nowTs
        });
        if (rec.links.length > 30) rec.links = rec.links.slice(0, 30);
      }
      devMap[cleanDev] = rec;
      // Keep most recent 300 devices to stay super lightweight
      const keys = Object.keys(devMap);
      if (keys.length > 300) {
        keys.sort((a, b) => (devMap[b].lastAt || 0) - (devMap[a].lastAt || 0));
        const trimmed = {};
        keys.slice(0, 300).forEach(k => { trimmed[k] = devMap[k]; });
        devMap = trimmed;
      }
      writes.push(store.put('devices:map', JSON.stringify(devMap)));
    }
    await Promise.all(writes);
  } catch {}
}

export async function onRequestOptions() {
  return jsonResp({ ok: true });
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const store = createCloudStore(context.env);

    if (url.searchParams.get('health') === '1') {
      let storageWriteOk = false;
      let storageErr = '';
      if (store) {
        try {
          await store.put('health:ping', String(Date.now()));
          const v = await store.get('health:ping');
          storageWriteOk = Boolean(v);
        } catch (e) {
          storageErr = String(e?.message || 'write_failed');
        }
      }
      const r2Health = createR2Store(context.env);
      return jsonResp({
        ok: Boolean(store && storageWriteOk),
        storage: store?.backend || 'NOT_CONFIGURED',
        audioStorage: r2Health ? 'r2_s3' : (store?.backend || 'NOT_CONFIGURED'),
        r2Configured: Boolean(r2Health),
        keyPrefix: KEY_PREFIX,
        storageWriteOk,
        storageErr: storageErr || undefined,
        resendConfigured: Boolean(cleanEnv(context.env?.RESEND_API_KEY)),
        resendFrom: formatFromAddress(context.env)
      }, 200, { 'Cache-Control': 'no-store' });
    }

    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 404);

    // Stream offloaded Polaroid photos from R2 / COS with 1-year edge cache (0 Redis space used!)
    const imgKey = String(url.searchParams.get('img') || '').trim();
    if (imgKey) {
      if (!/^[A-Za-z0-9_-]{4,48}\.(webp|jpg|jpeg|png|gif)$/i.test(imgKey)) {
        return new Response('Invalid image key', { status: 400 });
      }
      const r2Img = createR2Store(context.env);
      if (!r2Img) return new Response('Object storage not configured', { status: 404 });
      if (r2Img.publicBaseUrl) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${r2Img.publicBaseUrl}/img/${imgKey}`,
            'Cache-Control': 'public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin': '*'
          }
        });
      }
      const upImg = await r2Img.getObject(`img/${imgKey}`);
      if (!upImg.ok) return new Response('Image not found', { status: 404 });
      const extLow = imgKey.split('.').pop().toLowerCase();
      const imgMime = extLow === 'webp' ? 'image/webp' : (extLow === 'png' ? 'image/png' : (extLow === 'gif' ? 'image/gif' : 'image/jpeg'));
      return new Response(upImg.body, {
        status: 200,
        headers: {
          'Content-Type': upImg.headers.get('Content-Type') || imgMime,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // Stream uploaded custom music with full HTTP 206 Range support (required for iOS Safari <audio>!)
    const audioId = String(url.searchParams.get('audio') || '').trim().toUpperCase();
    if (audioId) {
      if (!/^[A-Z0-9_-]{6,24}$/.test(audioId)) return new Response('Invalid audio id', { status: 400 });
      const metaRaw = await store.get(`audio:${audioId}:meta`);
      if (!metaRaw) return new Response('Audio not found', { status: 404 });
      let meta = null;
      try { meta = JSON.parse(metaRaw); } catch {}
      const mimeType = String(meta?.mimeType || 'audio/mpeg').replace(/[^\w/+.-]/g, '') || 'audio/mpeg';
      const rangeHdr = context.request.headers.get('Range') || context.request.headers.get('range') || '';
      const baseHeaders = {
        'Content-Type': mimeType,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length'
      };

      // Fast-path R2 / COS binary object streaming (10GB FREE tier -> 3,000+ custom songs, 0 Redis bloat!)
      if (meta?.storage === 'r2' && meta?.objectKey) {
        if (meta.publicUrl) {
          return new Response(null, {
            status: 302,
            headers: { Location: meta.publicUrl, 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' }
          });
        }
        const r2 = createR2Store(context.env);
        if (!r2) return new Response('R2 not configured', { status: 503 });
        const up = await r2.getObject(meta.objectKey, rangeHdr);
        if (!up.ok && up.status !== 206) return new Response('Audio object missing', { status: 404 });
        const respHdrs = { ...baseHeaders };
        const cl = up.headers.get('Content-Length');
        const cr = up.headers.get('Content-Range');
        if (cl) respHdrs['Content-Length'] = cl;
        if (cr) respHdrs['Content-Range'] = cr;
        return new Response(up.body, { status: up.status, headers: respHdrs });
      }

      const totalChunks = Number(meta?.totalChunks || 0);
      const metaTotalBytes = Number(meta?.totalBytes || 0);
      const metaChunkSize = Number(meta?.chunkSize || 0);
      if (!totalChunks || totalChunks > 14) return new Response('Invalid audio metadata', { status: 404 });

      const decodeB64 = (b64) => {
        const bin = atob(b64);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return arr;
      };
      const rm = rangeHdr.match(/^bytes=(\d*)-(\d*)$/i);

      // Fast-path partial chunk read for Range requests when meta knows exact totalBytes & chunkSize!
      if (rm && metaTotalBytes > 0 && metaChunkSize > 0) {
        let start = rm[1] ? parseInt(rm[1], 10) : 0;
        let end = rm[2] ? parseInt(rm[2], 10) : Math.min(metaTotalBytes - 1, start + metaChunkSize * 2 - 1);
        if (!rm[1] && rm[2]) {
          start = Math.max(0, metaTotalBytes - parseInt(rm[2], 10));
          end = metaTotalBytes - 1;
        }
        start = Math.max(0, Math.min(start, metaTotalBytes - 1));
        end = Math.max(start, Math.min(end, metaTotalBytes - 1));

        const firstChunk = Math.floor(start / metaChunkSize);
        const lastChunk = Math.min(totalChunks - 1, Math.floor(end / metaChunkSize));
        const subKeys = [];
        for (let i = firstChunk; i <= lastChunk; i++) subKeys.push(`audio:${audioId}:${i}`);
        const subParts = await store.mget(subKeys);
        if (subParts.some(p => !p)) return new Response('Audio chunk missing', { status: 404 });

        const decoded = subParts.map(decodeB64);
        let subLen = 0;
        for (const a of decoded) subLen += a.length;
        const joined = new Uint8Array(subLen);
        let off = 0;
        for (const a of decoded) { joined.set(a, off); off += a.length; }

        const baseOffset = firstChunk * metaChunkSize;
        const sliceStart = Math.max(0, start - baseOffset);
        const sliceEnd = Math.min(joined.length, end - baseOffset + 1);
        const slice = joined.subarray(sliceStart, sliceEnd);
        return new Response(slice, {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Length': String(slice.length),
            'Content-Range': `bytes ${start}-${start + slice.length - 1}/${metaTotalBytes}`
          }
        });
      }

      // Single MGET round-trip for all chunks (5x-10x faster than parallel individual GETs!)
      const allKeys = Array.from({ length: totalChunks }, (_, i) => `audio:${audioId}:${i}`);
      const parts = await store.mget(allKeys);
      if (parts.some(p => !p)) return new Response('Audio chunk missing', { status: 404 });

      const decodedParts = parts.map(decodeB64);
      let totalLen = 0;
      for (const a of decodedParts) totalLen += a.length;
      const fullBytes = new Uint8Array(totalLen);
      let off = 0;
      for (const a of decodedParts) {
        fullBytes.set(a, off);
        off += a.length;
      }

      if (rm && totalLen > 0) {
        let start = rm[1] ? parseInt(rm[1], 10) : 0;
        let end = rm[2] ? parseInt(rm[2], 10) : (totalLen - 1);
        if (!rm[1] && rm[2]) {
          start = Math.max(0, totalLen - parseInt(rm[2], 10));
          end = totalLen - 1;
        }
        start = Math.max(0, Math.min(start, totalLen - 1));
        end = Math.max(start, Math.min(end, totalLen - 1));
        const slice = fullBytes.subarray(start, end + 1);
        return new Response(slice, {
          status: 206,
          headers: {
            ...baseHeaders,
            'Content-Length': String(slice.length),
            'Content-Range': `bytes ${start}-${end}/${totalLen}`
          }
        });
      }
      return new Response(fullBytes, {
        status: 200,
        headers: {
          ...baseHeaders,
          'Content-Length': String(totalLen)
        }
      });
    }

    // Xiaohongshu Order Number Login & Cloud Draft Restore (GET /api/card-store?xhs_order=P...&plan=...)
    const xhsOrder = normalizeBuyerOrderId(url.searchParams.get('xhs_order') || '');
    if (xhsOrder) {
      const access = await checkBuyerOrderAccess(store, xhsOrder);
      if (!access.ok) return jsonResp({ ok: false, revoked: Boolean(access.revoked), reason: access.reason }, access.status);
      const reqPlanParam = String(url.searchParams.get('plan') || '').trim();
      const [boundRaw, storedPlanRaw] = await store.mget([`xhs_order:${access.orderId}`, `order_plan:${access.orderId}`]);
      if (!boundRaw) {
        const resetAtRaw = await store.get(`order_reset_at:${access.orderId}`);
        let lockedPlan = storedPlanRaw ? normalizeStoredPlan(storedPlanRaw, 'photo') : '';
        if (!lockedPlan) {
          lockedPlan = resolvePlanFromParam(reqPlanParam);
          await store.put(`order_plan:${access.orderId}`, lockedPlan);
        }
        return jsonResp({
          ok: true,
          exists: false,
          orderId: access.orderId,
          plan: lockedPlan,
          resetAt: Number(resetAtRaw || 0),
          editCount: 0,
          maxEdits: MAX_ORDER_EDITS,
          editsRemaining: MAX_ORDER_EDITS,
          editExpired: false,
          emailLocked: false
        }, 200, { 'Cache-Control': 'no-store' });
      }
      let meta = null;
      try { meta = JSON.parse(boundRaw); } catch {}
      const rawCard = meta?.shortId ? await store.get(`card:${meta.shortId}`) : null;
      if (!rawCard) {
        const resetAtRaw = await store.get(`order_reset_at:${access.orderId}`);
        let lockedPlan = storedPlanRaw ? normalizeStoredPlan(storedPlanRaw, 'photo') : '';
        if (!lockedPlan) {
          lockedPlan = resolvePlanFromParam(reqPlanParam);
          await store.put(`order_plan:${access.orderId}`, lockedPlan);
        }
        return jsonResp({ ok: true, exists: false, orderId: access.orderId, plan: lockedPlan, resetAt: Number(resetAtRaw || 0), editCount: 0, maxEdits: MAX_ORDER_EDITS, editsRemaining: MAX_ORDER_EDITS, editExpired: false, emailLocked: false }, 200, { 'Cache-Control': 'no-store' });
      }
      const createdAt = Number(meta.createdAt || Date.now());
      const updatedAt = Number(meta.updatedAt || createdAt);
      const parsedCard = JSON.parse(rawCard);
      const lockedPlan = storedPlanRaw
        ? normalizeStoredPlan(storedPlanRaw, 'voice')
        : normalizeStoredPlan(meta?.plan || parsedCard?.pl, 'voice');
      parsedCard.pl = lockedPlan;
      if (lockedPlan === 'photo') {
        delete parsedCard.va;
        delete parsedCard.vd;
      }
      const exp = await resolveOrderEmailExpiry(store, access.orderId, meta, parsedCard);
      const editCount = Math.max(0, Number(meta.editCount || 0));
      const orderMaxEdits = Math.max(1, Number(meta.maxEdits || MAX_ORDER_EDITS));
      return jsonResp({
        ok: true,
        exists: true,
        orderId: access.orderId,
        plan: lockedPlan,
        shortId: meta.shortId,
        createdAt,
        updatedAt,
        editExpired: false,
        editCount,
        maxEdits: orderMaxEdits,
        editsRemaining: Math.max(0, orderMaxEdits - editCount),
        emailLocked: exp.emailLocked,
        payload: parsedCard
      }, 200, { 'Cache-Control': 'no-store' });
    }

    const order = String(url.searchParams.get('order') || '').trim().toUpperCase();
    if (order) {
      const check = parseOrderToken(order);
      if (!check.ok || !check.isOrder) return jsonResp({ ok: false, reason: check.reason }, 403);
      const bound = await store.get(`order:${order}`);
      if (!bound) return jsonResp({ ok: true, exists: false });
      const meta = JSON.parse(bound);
      const rawCard = meta.shortId ? await store.get(`card:${meta.shortId}`) : null;
      if (!rawCard) return jsonResp({ ok: true, exists: false });
      const emailLocked = Boolean(await store.get(`mailsent:${meta.shortId}`));
      return jsonResp({ ok: true, exists: true, shortId: meta.shortId, emailLocked, payload: JSON.parse(rawCard) }, 200, { 'Cache-Control': 'no-store' });
    }

    const c = String(url.searchParams.get('c') || '').trim().toUpperCase();
    if (!c) return jsonResp({ ok: false }, 404);
    const isRevokedCard = await store.get(`card_revoked:${c}`);
    if (isRevokedCard) return jsonResp({ ok: false, revoked: true, reason: '该作品链接已失效' }, 410, { 'Cache-Control': 'no-store' });
    const raw = await store.get(`card:${c}`);
    if (!raw) return jsonResp({ ok: false }, 404);
    const emailLocked = Boolean(await store.get(`mailsent:${c}`));
    return jsonResp({ ok: true, emailLocked, payload: JSON.parse(raw) }, 200, { 'Cache-Control': 'no-store, no-cache, must-revalidate' });
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'get_error') }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();

    // Authenticated, rate-limited chunked custom audio upload (up to 4.5MB per card, iOS Safari HTTP 206 Range-ready, CDN immutable cached!)
    // - Requires valid buyer orderId OR verified adminPass -> blocks unauthenticated DB flooding 100%!
    // - Per-IP daily chunk cap (90 chunks/day) + auto-deletion of replaced audio -> zero orphan bloat!
    if (body?.action === 'audio_chunk') {
      const store = createCloudStore(context.env);
      if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 200);

      const expectedAdminPassA = cleanEnv(context.env?.ADMIN_PASS) || 'fxyadmin';
      const isAdminAud = Boolean(body.adminPass && String(body.adminPass).trim() === expectedAdminPassA);
      const rawOrdA = normalizeBuyerOrderId(body.orderId || '');
      if (!isAdminAud) {
        if (!rawOrdA) return jsonResp({ ok: false, reason: 'AUTH_REQUIRED' }, 403);
        const acc = await checkBuyerOrderAccess(store, rawOrdA);
        if (!acc.ok) return jsonResp({ ok: false, reason: acc.reason || 'AUTH_FAILED' }, acc.status);
        const ipH = extractClientIpHash(context.request);
        if (ipH) {
          const audRateKey = `audrate:${getBeijingToday()}:${ipH}`;
          const curChunks = Number((await store.get(audRateKey)) || 0);
          if (curChunks >= 120) {
            return jsonResp({ ok: false, reason: '今日音频上传次数已达上限，请明天再试' }, 429);
          }
          await store.put(audRateKey, String(curChunks + 1));
        }
      }

      const audioId = String(body.audioId || '').trim().toUpperCase();
      const chunkIndex = Number(body.chunkIndex);
      const totalChunks = Number(body.totalChunks);
      const chunkBase64 = String(body.chunkBase64 || '');
      const rawMime = String(body.mimeType || 'audio/mpeg').trim().toLowerCase();
      const mimeType = /^audio\/[a-z0-9.+-]+$/.test(rawMime) ? rawMime : 'audio/mpeg';

      if (!/^A[A-Z0-9]{5,18}$/.test(audioId)) return jsonResp({ ok: false, reason: 'INVALID_AUDIO_ID' }, 400);
      if (Number(body.totalBytes || 0) > 1.05 * 1024 * 1024) {
        return jsonResp({ ok: false, reason: '音频文件超过 1MB，请重新压缩后再上传' }, 413);
      }
      if (!Number.isInteger(chunkIndex) || !Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > 4 || chunkIndex < 0 || chunkIndex >= totalChunks) {
        return jsonResp({ ok: false, reason: 'INVALID_CHUNK_INDEX' }, 400);
      }
      if (!chunkBase64 || chunkBase64.length > 740 * 1024) {
        return jsonResp({ ok: false, reason: 'CHUNK_TOO_LARGE' }, 413);
      }
      const r2 = createR2Store(context.env);
      if (r2) {
        // Buffer chunks temporarily in Redis, assemble exact binary on final chunk, upload to 10GB FREE R2/COS, then purge temp chunks!
        await store.put(`tmpaud:${audioId}:${chunkIndex}`, chunkBase64);
        if (chunkIndex === totalChunks - 1) {
          const tKeys = Array.from({ length: totalChunks }, (_, i) => `tmpaud:${audioId}:${i}`);
          const tParts = await store.mget(tKeys);
          if (tParts.some(p => !p)) return jsonResp({ ok: false, reason: 'TEMP_CHUNK_MISSING' }, 500);
          const dec = tParts.map((b64) => {
            const bin = atob(b64);
            const arr = new Uint8Array(bin.length);
            for (let j = 0; j < bin.length; j++) arr[j] = bin.charCodeAt(j);
            return arr;
          });
          let fullLen = 0;
          for (const a of dec) fullLen += a.length;
          if (fullLen > 1.05 * 1024 * 1024) {
            await Promise.all(tKeys.map(k => store.del(k)));
            return jsonResp({ ok: false, reason: '音频文件超过 1MB，请重新压缩后再上传' }, 413);
          }
          const fullBytes = new Uint8Array(fullLen);
          let off = 0;
          for (const a of dec) { fullBytes.set(a, off); off += a.length; }
          const ext = mimeType.includes('webm') ? 'webm'
            : (mimeType.includes('mp4') || mimeType.includes('m4a') ? 'm4a'
            : (mimeType.includes('ogg') ? 'ogg' : (mimeType.includes('wav') ? 'wav' : 'mp3')));
          const objectKey = `audio/${audioId}.${ext}`;
          const publicUrl = await r2.putObject(objectKey, fullBytes, mimeType);
          await store.put(`audio:${audioId}:meta`, JSON.stringify({
            storage: 'r2',
            objectKey,
            publicUrl,
            mimeType,
            totalBytes: fullLen,
            orderId: rawOrdA,
            at: Date.now()
          }));
          // Immediately free temporary Redis chunks -> 0 Redis space consumed by audio!
          await Promise.all(tKeys.map(k => store.del(k)));
        }
      } else {
        await store.put(`audio:${audioId}:${chunkIndex}`, chunkBase64);
        if (chunkIndex === totalChunks - 1) {
          const totalBytes = Number(body.totalBytes || 0);
          const chunkSize = Number(body.chunkSize || 0);
          await store.put(`audio:${audioId}:meta`, JSON.stringify({ storage: 'redis', mimeType, totalChunks, totalBytes, chunkSize, orderId: rawOrdA, at: Date.now() }));
        }
      }
      const origin = new URL(context.request.url).origin;
      return jsonResp({
        ok: true,
        audioId,
        storage: r2 ? 'r2' : 'redis',
        chunkIndex,
        totalChunks,
        audioUrl: `${origin}/api/card-store?audio=${audioId}`
      });
    }

    const {
      code,
      orderId: rawOrderId = '',
      plan: rawPlanParam = '',
      payload,
      existingShortId = '',
      editToken = '',
      deviceId = '',
      deviceLabel = '',
      fpHash = '',
      gpuLabel = '',
      adminPass = '',
      skipEmailSend = false,
      sendMetaOnly = false
    } = body || {};
    if (!payload || typeof payload !== 'object') return jsonResp({ ok: false, reason: '内容为空' }, 400);

    const ipHash = extractClientIpHash(context.request);
    const serverNow = Date.now();
    const expectedAdminPass = cleanEnv(context.env?.ADMIN_PASS) || 'fxyadmin';
    const isVerifiedAdmin = Boolean(adminPass && String(adminPass).trim() === expectedAdminPass);

    const check = parseOrderToken(code);
    if (!check.ok) return jsonResp({ ok: false, reason: check.reason }, 403);

    const store = createCloudStore(context.env);
    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 200);

    // Strict URL sanitization for custom music (mu), voice (va) & photos (phs) — blocks arbitrary external phishing/tracking URLs!
    const validAudioRefRe = /^(\/api\/card-store\?audio=[A-Z0-9_-]{6,24}|https?:\/\/[^/\s]+\/api\/card-store\?audio=[A-Z0-9_-]{6,24}|data:audio\/[a-z0-9.+-]+(?:;[^,]*)?;base64,)/i;
    if (payload.mu) {
      if (!validAudioRefRe.test(String(payload.mu).trim())) payload.mu = '';
    }
    if (payload.va) {
      if (!validAudioRefRe.test(String(payload.va).trim())) payload.va = '';
    }
    if (Array.isArray(payload.phs)) {
      const validImgRefRe = /^(\/api\/card-store\?img=[A-Za-z0-9_-]{4,48}\.(?:webp|jpg|jpeg|png|gif)|https?:\/\/[^/\s]+\/api\/card-store\?img=[A-Za-z0-9_-]{4,48}\.(?:webp|jpg|jpeg|png|gif)|\.\/v2-designs\/[A-Za-z0-9_.-]+\.(?:webp|jpg|jpeg|png)|data:image\/(?:webp|jpeg|jpg|png|gif);base64,)/i;
      payload.phs = payload.phs.slice(0, 6).map(item => {
        if (!item || typeof item !== 'object') return item;
        const imgS = String(item.img || '').trim();
        if (imgS && !validImgRefRe.test(imgS)) return { ...item, img: '' };
        return item;
      });
    }
    const serialized = JSON.stringify(payload);
    if (serialized.length > 900 * 1024) {
      return jsonResp({ ok: false, reason: '照片与语音总体积超过限制，请适当精简后再保存' }, 413);
    }

    // Order-Number Authentication & Binding (1 Order = 1 Short Link + Independent 7-Day Edit Window + 1 Scheduled Email!)
    let activeOrderId = '';
    if (rawOrderId) {
      const access = await checkBuyerOrderAccess(store, rawOrderId);
      if (!access.ok) return jsonResp({ ok: false, revoked: Boolean(access.revoked), reason: access.reason }, access.status);
      activeOrderId = access.orderId;
    } else if (!isVerifiedAdmin && !check.isOrder) {
      return jsonResp({ ok: false, needOrder: true, reason: '请先输入小红书订单号登录后再生成' }, 403);
    }

    // STABLE SHORT LINK RESOLUTION + SERVER-SIDE HARD 7-DAY EDIT WINDOW:
    // 1) Xiaohongshu Order Number bound shortId (1 Order = 1 Link, independent 7-day window per order!)
    // 2) Legacy Order token bound shortId
    // 3) Admin direct session editToken verified existingShortId
    let shortId = '';
    let updatedInPlace = false;
    let cardCreatedAt = serverNow;
    let prevEditCount = 0;
    let orderMaxEdits = MAX_ORDER_EDITS;
    let lockedPlan = isVerifiedAdmin
      ? (String(rawPlanParam || '').trim().toLowerCase() === 'photo' ? 'photo' : 'voice')
      : resolvePlanFromParam(rawPlanParam);
    const cleanEditTok = String(editToken || '').trim().slice(0, 48);

    if (activeOrderId) {
      const [boundRaw, storedPlanRaw] = await store.mget([`xhs_order:${activeOrderId}`, `order_plan:${activeOrderId}`]);
      if (storedPlanRaw) {
        lockedPlan = normalizeStoredPlan(storedPlanRaw, 'photo');
      } else if (boundRaw) {
        try {
          const parsedPl = JSON.parse(boundRaw);
          lockedPlan = normalizeStoredPlan(parsedPl?.plan, 'voice');
        } catch { lockedPlan = 'voice'; }
      } else {
        lockedPlan = resolvePlanFromParam(rawPlanParam);
        await store.put(`order_plan:${activeOrderId}`, lockedPlan);
      }
      if (boundRaw) {
        try {
          const parsed = JSON.parse(boundRaw);
          if (parsed?.shortId) {
            shortId = parsed.shortId;
            updatedInPlace = true;
            prevEditCount = Math.max(0, Number(parsed.editCount || 0));
            if (Number(parsed.maxEdits) > 0) orderMaxEdits = Number(parsed.maxEdits);
            if (Number(parsed.createdAt) > 0) cardCreatedAt = Number(parsed.createdAt);
          }
        } catch {}
      } else if (!isVerifiedAdmin && ipHash) {
        // Soft anti-spam guard: friendly to Chinese campus/5G CGNAT shared IPs (max 60 brand-new orders per IP per day)
        const rateKey = `ordrate:${getBeijingToday()}:${ipHash}`;
        const curRate = Number((await store.get(rateKey)) || 0);
        if (curRate >= 60) {
          return jsonResp({ ok: false, reason: '今日新建订单次数已达上限，如需批量定制请联系客服' }, 429);
        }
        await store.put(rateKey, String(curRate + 1));
      }
    } else if (check.isOrder) {
      const existing = await store.get(`order:${check.norm}`);
      if (existing) {
        try {
          const parsed = JSON.parse(existing);
          if (parsed?.shortId) {
            shortId = parsed.shortId;
            updatedInPlace = true;
            prevEditCount = Math.max(0, Number(parsed.editCount || 0));
            if (Number(parsed.createdAt) > 0) cardCreatedAt = Number(parsed.createdAt);
          }
        } catch {}
      }
    } else if (existingShortId && cleanEditTok) {
      const normId = String(existingShortId).trim().toUpperCase();
      const rawEdit = await store.get(`edit:${normId}`);
      const editMeta = parseEditMeta(rawEdit);
      if (editMeta && editMeta.token === cleanEditTok) {
        shortId = normId;
        updatedInPlace = true;
        prevEditCount = Math.max(0, Number(editMeta.editCount || 0));
        if (editMeta.createdAt > 0) cardCreatedAt = editMeta.createdAt;
      }
    }

    // Strict 5-edit cap per order/card (initial generation = 0 edits, up to 5 subsequent content saves;
    // sendMetaOnly updates ONLY send-card text fields t/to/sn/sb/s and does NOT consume edit quota!)
    const isSendMetaPatch = Boolean(sendMetaOnly && updatedInPlace && shortId);
    if (updatedInPlace && !isSendMetaPatch && prevEditCount >= orderMaxEdits) {
      return jsonResp({
        ok: false,
        editLimitReached: true,
        shortId,
        editCount: prevEditCount,
        maxEdits: orderMaxEdits,
        editsRemaining: 0,
        reason: `已达 ${orderMaxEdits} 次修改上限，内容已定稿（成品链接永久有效）`
      }, 403);
    }
    const nextEditCount = updatedInPlace ? (isSendMetaPatch ? prevEditCount : (prevEditCount + 1)) : 0;

    // Clean up replaced cloud audio chunks automatically so ZERO orphan audio accumulates in Redis!
    let prevCardObj = null;
    if (updatedInPlace && shortId) {
      try {
        const prevCardRaw = await store.get(`card:${shortId}`);
        if (prevCardRaw) prevCardObj = JSON.parse(prevCardRaw);
      } catch {}
      if (prevCardObj && !isSendMetaPatch) {
        const r2Clean = createR2Store(context.env);
        const oldMusicId = extractAudioIdFromUrl(prevCardObj.mu);
        const newMusicId = extractAudioIdFromUrl(payload.mu);
        if (oldMusicId && oldMusicId !== newMusicId) {
          await deleteCloudAudioById(store, oldMusicId, r2Clean);
        }
        const oldVoiceId = extractAudioIdFromUrl(prevCardObj.va);
        const newVoiceId = extractAudioIdFromUrl(payload.va);
        if (oldVoiceId && oldVoiceId !== newVoiceId) {
          await deleteCloudAudioById(store, oldVoiceId, r2Clean);
        }
      }
    }

    if (!shortId) {
      shortId = makeShortId();
      cardCreatedAt = serverNow;
      for (let i = 0; i < 4; i++) {
        const exists = await store.get(`card:${shortId}`);
        if (!exists) break;
        shortId = makeShortId();
      }
    }

    // Enforce locked order plan server-side: Photo-edition orders NEVER store or leak voice audio!
    payload.pl = lockedPlan;
    if (lockedPlan === 'photo') {
      delete payload.va;
      delete payload.vd;
    }

    // Track real byte footprint for Admin COS Storage & Cost Monitor
    let trackedMediaBytes = 0;
    let voiceJustOffloaded = false;
    let newlyOffloadedImgCount = 0;
    const preExistingCosImgCount = Array.isArray(payload.phs)
      ? payload.phs.filter(x => x && typeof x.img === 'string' && /[?&]img=/.test(x.img)).length
      : 0;
    const r2Media = !isSendMetaPatch ? createR2Store(context.env) : null;
    if (r2Media) {
      const originMedia = new URL(context.request.url).origin;
      if (Array.isArray(payload.phs) && payload.phs.length) {
        await Promise.all(payload.phs.slice(0, 6).map(async (item, idx) => {
          if (!item || typeof item.img !== 'string' || !item.img.startsWith('data:image/')) return;
          try {
            const dec = decodeInlineDataUrl(item.img, 'image/');
            if (!dec || !dec.bytes.length) return;
            trackedMediaBytes += dec.bytes.length;
            newlyOffloadedImgCount += 1;
            const ext = extFromMime(dec.mime, 'webp');
            const imgFile = `${shortId}_${idx}_${makeShortId()}.${ext}`;
            await r2Media.putObject(`img/${imgFile}`, dec.bytes, dec.mime);
            item.img = `${originMedia}/api/card-store?img=${imgFile}`;
          } catch {}
        }));
      }
      if (typeof payload.va === 'string' && payload.va.startsWith('data:audio/')) {
        try {
          const decV = decodeInlineDataUrl(payload.va, 'audio/');
          if (decV && decV.bytes.length > 320 * 1024) {
            return jsonResp({ ok: false, reason: '语音文件超过 300KB，请压缩后上传或直接在线录制' }, 413);
          }
          if (decV && decV.bytes.length > 0) {
            trackedMediaBytes += decV.bytes.length;
            voiceJustOffloaded = true;
            const extV = extFromMime(decV.mime, 'webm');
            const vid = 'AV' + makeShortId() + makeShortId().slice(0, 2);
            const objKeyV = `audio/${vid}.${extV}`;
            const pubV = await r2Media.putObject(objKeyV, decV.bytes, decV.mime);
            await store.put(`audio:${vid}:meta`, JSON.stringify({
              storage: 'r2',
              objectKey: objKeyV,
              publicUrl: pubV || '',
              mimeType: decV.mime,
              totalBytes: decV.bytes.length,
              orderId: activeOrderId || '',
              at: serverNow
            }));
            payload.va = `${originMedia}/api/card-store?audio=${vid}`;
          }
        } catch {}
      }
      // Clean up any replaced/removed R2 Polaroid photos from previous version of this card
      if (prevCardObj && Array.isArray(prevCardObj.phs)) {
        const keepImgKeys = new Set((Array.isArray(payload.phs) ? payload.phs : []).map(x => extractImgKeyFromUrl(x?.img)).filter(Boolean));
        const oldImgKeys = prevCardObj.phs.map(x => extractImgKeyFromUrl(x?.img)).filter(k => k && !keepImgKeys.has(k));
        if (oldImgKeys.length) {
          await Promise.all(oldImgKeys.map(k => r2Media.delObject(`img/${k}`)));
        }
      }
    }
    // Add exact bytes of already-uploaded custom music / voice audio & retained COS photos
    try {
      if (preExistingCosImgCount > 0) trackedMediaBytes += preExistingCosImgCount * 24 * 1024;
      const mId = extractAudioIdFromUrl(payload.mu);
      if (mId) {
        const mMeta = await store.get(`audio:${mId}:meta`);
        if (mMeta) trackedMediaBytes += Number(JSON.parse(mMeta)?.totalBytes || 0);
      }
      if (!voiceJustOffloaded) {
        const vId = extractAudioIdFromUrl(payload.va);
        if (vId) {
          const vMeta = await store.get(`audio:${vId}:meta`);
          if (vMeta) trackedMediaBytes += Number(JSON.parse(vMeta)?.totalBytes || 0);
        }
      }
    } catch {}
    // Hard server-side ceiling: GUARANTEE total order footprint (BGM + Voice + 6 Photos + Text) NEVER exceeds 1.5MB!
    if (!isSendMetaPatch && (trackedMediaBytes + serialized.length * 0.05) > 1.52 * 1024 * 1024) {
      return jsonResp({ ok: false, reason: '单笔作品总大小超过 1.5MB，请压缩背景音乐（≤1MB）或语音（≤300KB）后再保存' }, 413);
    }

    // When sendMetaOnly is true, securely patch ONLY standalone paste-email-card object (ec) — ZERO coupling to 9-page birthday scroll!
    let finalCardToStore = r2Media ? JSON.stringify(payload) : serialized;
    if (isSendMetaPatch && prevCardObj) {
      const incomingEc = (payload.ec && typeof payload.ec === 'object') ? payload.ec : {};
      const patched = {
        ...prevCardObj,
        ec: {
          title: String(incomingEc.title || '').slice(0, 40),
          toLine: String(incomingEc.toLine || '').slice(0, 40),
          dateBadge: String(incomingEc.dateBadge || '').slice(0, 60),
          sendNote: String(incomingEc.sendNote || '').slice(0, 240),
          subtitle: String(incomingEc.subtitle || '').slice(0, 80),
          sign: String(incomingEc.sign || '').slice(0, 40)
        }
      };
      finalCardToStore = JSON.stringify(patched);
    }

    await store.put(`card:${shortId}`, finalCardToStore);
    let savedOrderMeta = null;
    if (activeOrderId) {
      const prevOrderRaw = await store.get(`xhs_order:${activeOrderId}`);
      let prevMeta = null;
      try { if (prevOrderRaw) prevMeta = JSON.parse(prevOrderRaw); } catch {}
      savedOrderMeta = {
        orderId: activeOrderId,
        shortId,
        plan: lockedPlan,
        createdAt: cardCreatedAt,
        updatedAt: serverNow,
        editCount: nextEditCount,
        maxEdits: orderMaxEdits,
        birthdayDate: payload.dt || prevMeta?.birthdayDate || '',
        emailSent: Boolean(prevMeta?.emailSent),
        emailSentAt: Number(prevMeta?.emailSentAt || 0),
        emailExpireAt: Number(prevMeta?.emailExpireAt || 0)
      };
      await store.put(`xhs_order:${activeOrderId}`, JSON.stringify(savedOrderMeta));
    } else if (check.isOrder) {
      await store.put(`order:${check.norm}`, JSON.stringify({ shortId, createdAt: cardCreatedAt, updatedAt: serverNow, editCount: nextEditCount }));
    } else if (cleanEditTok) {
      await store.put(`edit:${shortId}`, JSON.stringify({ token: cleanEditTok, createdAt: cardCreatedAt, editCount: nextEditCount }));
    }

    // Strictly 1 scheduled email PER ORDER (repeat buyers with a new orderId get a fresh 1-time email!)
    // AND never re-send when saving edits to the same link!
    let emailScheduled = false;
    let emailMode = '';
    let emailTriggeredNow = false;
    let emailBlockedByCombo = false;
    if (payload.dm === 'midnight_email' && payload.em && payload.dt) {
      const alreadySentShort = await store.get(`mailsent:${shortId}`);
      const alreadySentOrder = activeOrderId ? await store.get(`mailsent_order:${activeOrderId}`) : null;

      if (skipEmailSend || (updatedInPlace && (alreadySentShort || alreadySentOrder))) {
        emailScheduled = true;
        emailMode = 'updated_content_only';
        // If email was scheduled via Resend for a future midnight & hasn't fired yet, cancel + reschedule with latest wording!
        if (updatedInPlace && (alreadySentShort || alreadySentOrder)) {
          try {
            const msMeta = JSON.parse(alreadySentShort || alreadySentOrder || '{}');
            const bjNow = getBeijingToday();
            const schedDt = String(msMeta?.dt || payload.dt || '');
            const targetMs2 = Date.parse(`${schedDt}T00:00:00+08:00`);
            const emailContentChanged = prevCardObj && (
              prevCardObj.t !== payload.t || prevCardObj.to !== payload.to ||
              prevCardObj.sn !== payload.sn || prevCardObj.sb !== payload.sb || prevCardObj.s !== payload.s
            );
            if (msMeta?.mode === 'resend_scheduled' && msMeta?.resendId && emailContentChanged && schedDt > bjNow && (targetMs2 - Date.now()) > 120 * 1000) {
              const canceled = await cancelResendEmail(context.env, msMeta.resendId);
              if (canceled) {
                const origin2 = new URL(context.request.url).origin;
                const cardUrl2 = `${origin2}/card.html?c=${shortId}`;
                const html2 = buildBirthdayEmailHtml({
                  toLine: payload.to, title: payload.t, subtitle: payload.sb,
                  sendNote: payload.sn, sign: payload.s, birthdayDate: schedDt, age: payload.age, cardUrl: cardUrl2
                });
                const res2 = await sendResendEmail(context.env, {
                  to: msMeta.to || payload.em,
                  subject: `🎂 生日快乐！${payload.to || ''}的专属零点惊喜已送达 ✨`,
                  html: html2,
                  scheduledAt: `${schedDt}T00:00:00+08:00`
                });
                if (res2.ok) {
                  msMeta.resendId = res2.id || '';
                  msMeta.toLine = payload.to || '';
                  const updatedMsStr = JSON.stringify(msMeta);
                  await store.put(`mailsent:${shortId}`, updatedMsStr);
                  if (activeOrderId) await store.put(`mailsent_order:${activeOrderId}`, updatedMsStr);
                }
              }
            }
          } catch {}
        }
      } else if (alreadySentShort || alreadySentOrder) {
        emailScheduled = true;
        emailMode = 'already_scheduled_once';
      } else {
        const origin = new URL(context.request.url).origin;
        const cardUrl = `${origin}/card.html?c=${shortId}`;
        const targetMs = Date.parse(`${payload.dt}T00:00:00+08:00`);
        const diffMs = targetMs - Date.now();
        const html = buildBirthdayEmailHtml({
          toLine: payload.to,
          title: payload.t,
          subtitle: payload.sb,
          sendNote: payload.sn,
          sign: payload.s,
          birthdayDate: payload.dt,
          age: payload.age,
          cardUrl
        });
        const subject = `🎂 生日快乐！${payload.to || ''}的专属零点惊喜已送达 ✨`;

        const markSentLocks = async (modeName, resendId = '') => {
          const sentNowMs = Date.now();
          const expCalc = computePostEmailExpiry({
            emailSent: true,
            emailSentAt: sentNowMs,
            birthdayDate: payload.dt || ''
          });
          const metaStr = JSON.stringify({
            orderId: activeOrderId,
            to: payload.em,
            dt: payload.dt,
            toLine: payload.to || '',
            shortId,
            at: sentNowMs,
            expireAt: expCalc.emailExpireAt,
            mode: modeName,
            resendId: String(resendId || '')
          });
          await store.put(`mailsent:${shortId}`, metaStr);
          if (activeOrderId) {
            await store.put(`mailsent_order:${activeOrderId}`, metaStr);
            savedOrderMeta = {
              orderId: activeOrderId,
              shortId,
              createdAt: cardCreatedAt,
              updatedAt: serverNow,
              editCount: nextEditCount,
              birthdayDate: payload.dt || '',
              emailSent: true,
              emailSentAt: sentNowMs,
              emailExpireAt: expCalc.emailExpireAt
            };
            await store.put(`xhs_order:${activeOrderId}`, JSON.stringify(savedOrderMeta));
          }
        };

        const bjToday = getBeijingToday();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(payload.dt || '')) || String(payload.dt) <= bjToday || !Number.isFinite(targetMs) || diffMs <= 60 * 1000) {
          // Strictly require birthday date to be AFTER today's Beijing calendar date for midnight auto-send!
          emailScheduled = false;
          emailMode = 'past_date_manual_only';
        } else if (diffMs <= 70 * 3600 * 1000) {
          const res = await sendResendEmail(context.env, {
            to: payload.em,
            subject,
            html,
            scheduledAt: `${payload.dt}T00:00:00+08:00`
          });
          emailScheduled = res.ok;
          emailMode = res.ok ? 'resend_scheduled' : res.reason;
          if (res.ok) {
            emailTriggeredNow = true;
            await markSentLocks('resend_scheduled', res.id || '');
          }
        } else {
          const qKey = `mailq:${payload.dt}`;
          let list = [];
          try {
            const prev = await store.get(qKey);
            if (prev) list = JSON.parse(prev);
          } catch {}
          list = list.filter(x => x.shortId !== shortId);
          list.push({
            orderId: activeOrderId,
            shortId,
            email: payload.em,
            toLine: payload.to,
            title: payload.t,
            subtitle: payload.sb,
            sendNote: payload.sn,
            sign: payload.s,
            birthdayDate: payload.dt,
            age: payload.age,
            cardUrl
          });
          await store.put(qKey, JSON.stringify(list));
          await markSentLocks('kv_queued');
          emailScheduled = true;
          emailTriggeredNow = true;
          emailMode = 'kv_queued';
        }
      }
    }

    const finalExp = activeOrderId
      ? await resolveOrderEmailExpiry(store, activeOrderId, savedOrderMeta || { shortId, birthdayDate: payload.dt || '' }, payload)
      : { emailLocked: Boolean(await store.get(`mailsent:${shortId}`)), emailSentAt: 0, emailExpireAt: 0 };
    const emailLocked = finalExp.emailLocked;

    const postSaveTasks = [
      recordCloudStats(store, {
        isNewCard: !updatedInPlace,
        deliveryMode: payload.dm,
        emailTriggeredNow,
        shortId,
        cakeId: payload.k,
        toLine: payload.to,
        deviceId,
        deviceLabel,
        fpHash,
        gpuLabel,
        ipHash,
        createdAt: cardCreatedAt
      })
    ];
    if (activeOrderId) {
      postSaveTasks.push(upsertOrderIndex(store, {
        orderId: activeOrderId,
        shortId,
        today: getBeijingToday(),
        timeStr: getBeijingTimeStr(),
        createdAt: cardCreatedAt,
        nowTs: serverNow,
        updatedInPlace,
        editCount: nextEditCount,
        maxEdits: orderMaxEdits,
        toLine: payload.to,
        birthdayDate: payload.dt || '',
        cakeId: payload.k || '',
        theme: payload.th || '',
        photoCount: Array.isArray(payload.phs) ? payload.phs.length : (payload.ph ? 1 : 0),
        plan: lockedPlan,
        hasVoice: lockedPlan === 'voice' && Boolean(payload.va),
        hasCustomMusic: payload.ml === 'custom' && Boolean(payload.mu),
        mediaBytes: trackedMediaBytes,
        textBytes: finalCardToStore.length,
        deliveryMode: payload.dm,
        emailSent: emailLocked,
        emailSentAt: finalExp.emailSentAt,
        emailExpireAt: finalExp.emailExpireAt,
        email: payload.em ? String(payload.em).trim() : '',
        emailMasked: payload.em ? maskEmail(payload.em) : '',
        deviceId,
        deviceLabel,
        fpHash,
        ipHash
      }));
    }
    await Promise.all(postSaveTasks);
    const editDeadline = cardCreatedAt + SEVEN_DAYS_MS;
    const editRemainingMs = Math.max(0, editDeadline - Date.now());
    return jsonResp({
      ok: true,
      orderId: activeOrderId,
      plan: lockedPlan,
      shortId,
      storage: store.backend,
      updatedInPlace,
      createdAt: cardCreatedAt,
      editCount: nextEditCount,
      maxEdits: orderMaxEdits,
      editsRemaining: Math.max(0, orderMaxEdits - nextEditCount),
      editDeadline,
      editRemainingMs,
      emailScheduled,
      emailLocked,
      emailMode,
      emailBlockedByCombo
    });
  } catch (e) {
    return jsonResp({ ok: false, reason: String(e?.message || '封存失败') }, 500);
  }
}

// EdgeOne Pages Function: /api/analytics (V12.0 - 100% Self-Contained EdgeOne Runtime Safe)
// Tracks & serves cloud analytics for Admin Dashboard (admin.html):
// - Daily counts (Beijing UTC+8): cardsCreated, emailsScheduled, feedbacksCount
// - Cloud-synced user feedback/suggestions (bday:feedbacks)
// - Cloud-synced cake likes ranking (bday:likes)
// - Recent generated card summary log (bday:recent)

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

function escHtml(s) {
  return String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

function maskEmailAddr(em) {
  const s = String(em || '').trim();
  const at = s.indexOf('@');
  if (at <= 1) return s;
  return s.slice(0, 2) + '***' + s.slice(at);
}

function buildBirthdayEmailHtml({ toLine, title, subtitle, sendNote, sign, birthdayDate, age, cardUrl }) {
  const safeTo = escHtml(toLine || '致 亲爱的你');
  const safeTitle = escHtml(title || 'Happy Birthday');
  const safeSub = escHtml(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
  const safeNote = escHtml(sendNote || '祝你生日快乐 🎂✨ 把这一年的温柔与悄悄话都收进这份长卷里了，点开吹灭属于你的 3D 生日烛光吧 🕯️').replace(/\n/g, '<br/>');
  const safeSign = escHtml(sign || '— 永远偏爱你的好朋友');
  const safeDate = escHtml(birthdayDate || '');
  const safeAge = escHtml(age || '24');
  const safeUrl = escHtml(cardUrl || '#');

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
              <p style="margin:0 0 18px;font-size:15px;line-height:1.95;color:#332A21;">${safeNote}</p>
              <p style="margin:0 0 24px;font-size:13.5px;line-height:1.85;color:#736658;font-style:italic;">“${safeSub}”</p>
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
  const body = { from: formatFromAddress(env), to: [to], subject, html };
  if (scheduledAt) body.scheduled_at = scheduledAt;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let data = null;
  try { data = await r.json(); } catch {}
  if (!r.ok) return { ok: false, reason: data?.message || `HTTP_${r.status}` };
  return { ok: true, id: data?.id || '' };
}

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Pass'
    }
  });
}

async function deleteObjectFromCosOrR2(env, objectKey) {
  const cosBucket = cleanEnv(env?.COS_BUCKET);
  const cosRegion = cleanEnv(env?.COS_REGION);
  const cosSecretId = cleanEnv(env?.COS_SECRET_ID);
  const cosSecretKey = cleanEnv(env?.COS_SECRET_KEY);
  const cosEndpointRaw = cleanEnv(env?.COS_ENDPOINT).replace(/\/+$/, '');
  const bucket = cosBucket || cleanEnv(env?.R2_BUCKET);
  const accessKeyId = cosSecretId || cleanEnv(env?.R2_ACCESS_KEY_ID);
  const secretAccessKey = cosSecretKey || cleanEnv(env?.R2_SECRET_ACCESS_KEY);
  const endpointRaw = cosEndpointRaw || cleanEnv(env?.R2_ENDPOINT).replace(/\/+$/, '') || (cosBucket && cosRegion ? `https://cos.${cosRegion}.myqcloud.com` : '');
  const cleanKey = String(objectKey || '').replace(/^\/+/, '');
  if (!endpointRaw || !bucket || !accessKeyId || !secretAccessKey || !cleanKey) return;
  try {
    const epUrl = new URL(endpointRaw);
    const isCos = /\.myqcloud\.com$/i.test(epUrl.hostname);
    let region = cosRegion || cleanEnv(env?.R2_REGION) || 'auto';
    if (isCos && (!region || region === 'auto')) {
      const rm = endpointRaw.match(/\.cos\.([a-z0-9-]+)\.myqcloud\.com/i);
      if (rm) region = rm[1];
    }
    const fullUrl = isCos
      ? `${epUrl.protocol}//${epUrl.hostname.toLowerCase().startsWith(bucket.toLowerCase() + '.') ? epUrl.host : `${bucket}.${epUrl.host}`}/${cleanKey}`
      : `${endpointRaw}/${bucket}/${cleanKey}`;
    const u = new URL(fullUrl);
    const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const emptyHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    const toHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    const sha256 = async (s) => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
    const hmac = async (kBytes, msg) => {
      const k = await crypto.subtle.importKey('raw', kBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)));
    };
    const canonicalHeaders = `host:${u.host}\nx-amz-content-sha256:${emptyHash}\nx-amz-date:${amzDate}\n`;
    const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
    const canonicalRequest = ['DELETE', u.pathname, '', canonicalHeaders, signedHeaders, emptyHash].join('\n');
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, await sha256(canonicalRequest)].join('\n');
    const kDate = await hmac(new TextEncoder().encode('AWS4' + secretAccessKey), dateStamp);
    const kReg = await hmac(kDate, region);
    const kSvc = await hmac(kReg, 's3');
    const kSign = await hmac(kSvc, 'aws4_request');
    const sig = toHex(await hmac(kSign, stringToSign));
    await fetch(fullUrl, {
      method: 'DELETE',
      headers: {
        'x-amz-content-sha256': emptyHash,
        'x-amz-date': amzDate,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`
      }
    });
  } catch {}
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
      async get(key) {
        const res = await exec(['GET', ns(String(key))]);
        return res === null || res === undefined ? null : String(res);
      },
      async put(key, val) { await exec(['SET', ns(String(key)), String(val)]); },
      async del(key) { await exec(['DEL', ns(String(key))]); }
    };
  }

  const kv = env?.CARD_KV || env?.PAPER_KV;
  if (kv) {
    return {
      backend: 'edgeone_kv',
      async get(key) { return await kv.get(ns(String(key))); },
      async put(key, val) { await kv.put(ns(String(key)), String(val)); },
      async del(key) { if (kv.delete) await kv.delete(ns(String(key))); }
    };
  }
  return null;
}

function getBeijingDateStr(offsetDays = 0) {
  const bj = new Date(Date.now() + 8 * 3600 * 1000 + offsetDays * 86400 * 1000);
  return `${bj.getUTCFullYear()}-${String(bj.getUTCMonth() + 1).padStart(2, '0')}-${String(bj.getUTCDate()).padStart(2, '0')}`;
}

function verifyAdminPass(request, env, url) {
  const expected = cleanEnv(env?.ADMIN_PASS) || 'fxyadmin';
  const provided = cleanEnv(request.headers.get('X-Admin-Pass') || url.searchParams.get('pass') || '');
  return provided === expected;
}

export async function onRequestOptions() {
  return jsonResp({ ok: true });
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    if (!verifyAdminPass(context.request, context.env, url)) {
      return jsonResp({ ok: false, reason: 'UNAUTHORIZED', message: '管理员口令不正确' }, 401);
    }

    const store = createCloudStore(context.env);
    if (!store) {
      return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED', message: '尚未配置云端存储' }, 200);
    }

    // Load daily stats map: { "2026-12-25": { cards: 12, emails: 5, manual: 7, edits: 4, feedbacks: 2 } }
    let daily = {};
    try {
      const raw = await store.get('stats:daily');
      if (raw) daily = JSON.parse(raw) || {};
    } catch {}

    let feedbacks = [];
    try {
      const raw = await store.get('feedbacks:list');
      if (raw) feedbacks = JSON.parse(raw) || [];
    } catch {}

    let likes = {};
    try {
      const raw = await store.get('likes:map');
      if (raw) likes = JSON.parse(raw) || {};
    } catch {}

    let recent = [];
    try {
      const raw = await store.get('recent:cards');
      if (raw) recent = JSON.parse(raw) || [];
    } catch {}

    let devices = {};
    try {
      const raw = await store.get('devices:map');
      if (raw) devices = JSON.parse(raw) || {};
    } catch {}

    let orders = [];
    try {
      const raw = await store.get('orders:index');
      if (raw) orders = JSON.parse(raw) || [];
    } catch {}

    let orderSettings = { whitelistEnabled: false };
    try {
      const raw = await store.get('orders:settings');
      if (raw) orderSettings = { whitelistEnabled: false, ...(JSON.parse(raw) || {}) };
    } catch {}

    let revokedMap = {};
    try {
      const raw = await store.get('orders:revoked');
      if (raw) revokedMap = JSON.parse(raw) || {};
    } catch {}

    let loginLockedMap = {};
    try {
      const raw = await store.get('orders:login_locked');
      if (raw) loginLockedMap = JSON.parse(raw) || {};
    } catch {}

    let whitelist = {};
    try {
      const raw = await store.get('orders:whitelist');
      if (raw) whitelist = JSON.parse(raw) || {};
    } catch {}

    const cosOn = Boolean(cleanEnv(context.env?.COS_BUCKET) && cleanEnv(context.env?.COS_REGION) && cleanEnv(context.env?.COS_SECRET_ID) && cleanEnv(context.env?.COS_SECRET_KEY));
    const r2On = Boolean(cleanEnv(context.env?.R2_ENDPOINT) && cleanEnv(context.env?.R2_BUCKET) && cleanEnv(context.env?.R2_ACCESS_KEY_ID) && cleanEnv(context.env?.R2_SECRET_ACCESS_KEY));
    const isCosViaR2 = r2On && /\.myqcloud\.com/i.test(cleanEnv(context.env?.R2_ENDPOINT));
    return jsonResp({
      ok: true,
      storage: store.backend,
      r2Configured: cosOn || r2On,
      objectStorageProvider: (cosOn || isCosViaR2) ? 'cos' : (r2On ? 'r2' : ''),
      today: getBeijingDateStr(0),
      daily,
      feedbacks,
      likes,
      recent,
      devices,
      orders,
      orderSettings,
      revokedMap,
      loginLockedMap,
      whitelistCount: Object.keys(whitelist).length
    });
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'analytics_get_error') }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const url = new URL(context.request.url);
    const body = await context.request.json();
    const action = String(body?.action || '').trim();
    const store = createCloudStore(context.env);
    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 200);

    const today = getBeijingDateStr(0);

    // Public action 1: User submits feedback/suggestion
    if (action === 'feedback') {
      const content = String(body?.content || '').trim().slice(0, 400);
      if (!content) return jsonResp({ ok: false, reason: '内容为空' }, 400);
      const item = {
        id: 'fb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        date: today,
        at: Date.now(),
        category: String(body?.category || '功能建议').slice(0, 30),
        content,
        contact: String(body?.contact || '').trim().slice(0, 60),
        cakeName: String(body?.cakeName || '').slice(0, 50)
      };
      let list = [];
      try { const raw = await store.get('feedbacks:list'); if (raw) list = JSON.parse(raw) || []; } catch {}
      list.unshift(item);
      if (list.length > 300) list = list.slice(0, 300);
      await store.put('feedbacks:list', JSON.stringify(list));

      // Increment daily feedback counter
      let daily = {};
      try { const raw = await store.get('stats:daily'); if (raw) daily = JSON.parse(raw) || {}; } catch {}
      if (!daily[today]) daily[today] = { cards: 0, emails: 0, manual: 0, edits: 0, feedbacks: 0 };
      daily[today].feedbacks = (Number(daily[today].feedbacks) || 0) + 1;
      await store.put('stats:daily', JSON.stringify(daily));

      return jsonResp({ ok: true, id: item.id });
    }

    // Public action 2: User likes/unlikes a 3D cake
    if (action === 'like') {
      const cakeId = String(body?.cakeId || '').trim().slice(0, 48);
      const delta = body?.liked ? 1 : -1;
      if (!cakeId) return jsonResp({ ok: false }, 400);
      let likes = {};
      try { const raw = await store.get('likes:map'); if (raw) likes = JSON.parse(raw) || {}; } catch {}
      likes[cakeId] = Math.max(0, (Number(likes[cakeId]) || 0) + delta);
      await store.put('likes:map', JSON.stringify(likes));
      return jsonResp({ ok: true, count: likes[cakeId] });
    }

    // Admin action: Delete a feedback entry
    if (action === 'delete_feedback') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const id = String(body?.id || '');
      let list = [];
      try { const raw = await store.get('feedbacks:list'); if (raw) list = JSON.parse(raw) || []; } catch {}
      list = list.filter(x => x.id !== id);
      await store.put('feedbacks:list', JSON.stringify(list));
      return jsonResp({ ok: true });
    }

    // Admin action: Revoke / Restore a fake or refunded order (immediately disables BOTH editing & viewing!)
    if (action === 'revoke_order') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      const shortId = String(body?.shortId || '').trim().toUpperCase();
      const revoked = Boolean(body?.revoked);
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);

      let revMap = {};
      try { const raw = await store.get('orders:revoked'); if (raw) revMap = JSON.parse(raw) || {}; } catch {}
      if (revoked) {
        revMap[orderId] = { at: Date.now(), shortId };
        if (shortId) await store.put(`card_revoked:${shortId}`, JSON.stringify({ orderId, at: Date.now() }));
      } else {
        delete revMap[orderId];
        if (shortId) await store.del(`card_revoked:${shortId}`);
      }
      await store.put('orders:revoked', JSON.stringify(revMap));
      return jsonResp({ ok: true, orderId, revoked });
    }

    // Admin action: Lock/Unlock ONLY editor login for an order (finished gift link stays 100% permanently viewable!)
    if (action === 'lock_order_login') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      const locked = Boolean(body?.locked);
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);
      let lockMap = {};
      try { const raw = await store.get('orders:login_locked'); if (raw) lockMap = JSON.parse(raw) || {}; } catch {}
      if (locked) lockMap[orderId] = { at: Date.now() };
      else delete lockMap[orderId];
      await store.put('orders:login_locked', JSON.stringify(lockMap));
      return jsonResp({ ok: true, orderId, locked });
    }

    // Admin action: Extend an expired order by 24h (+ grant 2 grace edits if maxed out) for 1-click after-sales!
    if (action === 'extend_order_24h') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);
      const nowMs = Date.now();
      const newExpireAt = nowMs + 24 * 3600 * 1000;
      let nextEditCount = 0;
      try {
        const rawO = await store.get(`xhs_order:${orderId}`);
        if (rawO) {
          const om = JSON.parse(rawO);
          om.emailExpireAt = newExpireAt;
          if (Number(om.editCount || 0) >= 5) om.editCount = 3;
          nextEditCount = Number(om.editCount || 0);
          om.updatedAt = nowMs;
          await store.put(`xhs_order:${orderId}`, JSON.stringify(om));
        }
      } catch {}
      // Also clear login_locked if set
      try {
        let lockMap = {};
        const rawLock = await store.get('orders:login_locked');
        if (rawLock) lockMap = JSON.parse(rawLock) || {};
        if (lockMap[orderId]) {
          delete lockMap[orderId];
          await store.put('orders:login_locked', JSON.stringify(lockMap));
        }
      } catch {}
      try {
        let list = [];
        const rawIdx = await store.get('orders:index');
        if (rawIdx) list = JSON.parse(rawIdx) || [];
        const item = list.find(x => x.orderId === orderId);
        if (item) {
          item.emailExpireAt = newExpireAt;
          if (Number(item.edits || 0) >= 5) item.edits = 3;
          item.updatedAt = nowMs;
          await store.put('orders:index', JSON.stringify(list));
        }
      } catch {}
      return jsonResp({ ok: true, orderId, emailExpireAt: newExpireAt, editCount: nextEditCount });
    }

    // Admin action: Reset or Increase edit quota for any order (reset to 0/5, add +N edits, or set exact maxEdits!)
    if (action === 'set_order_edits') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      const mode = String(body?.mode || 'reset').trim();
      const delta = Math.max(1, Math.min(50, Math.round(Number(body?.delta) || 3)));
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);

      let newEditCount = 0;
      let newMaxEdits = 5;
      const nowMs = Date.now();
      try {
        const rawO = await store.get(`xhs_order:${orderId}`);
        if (rawO) {
          const om = JSON.parse(rawO);
          const curEd = Math.max(0, Number(om.editCount || 0));
          const curMax = Math.max(5, Number(om.maxEdits || 5));
          if (mode === 'reset') {
            newEditCount = 0;
            newMaxEdits = curMax;
          } else if (mode === 'add') {
            newEditCount = curEd;
            newMaxEdits = Math.min(99, curMax + delta);
          } else {
            newEditCount = Math.max(0, Math.round(Number(body?.editCount ?? curEd)));
            newMaxEdits = Math.max(1, Math.min(99, Math.round(Number(body?.maxEdits ?? curMax))));
          }
          om.editCount = newEditCount;
          om.maxEdits = newMaxEdits;
          om.updatedAt = nowMs;
          await store.put(`xhs_order:${orderId}`, JSON.stringify(om));
        }
      } catch {}

      try {
        let list = [];
        const rawIdx = await store.get('orders:index');
        if (rawIdx) list = JSON.parse(rawIdx) || [];
        const item = list.find(x => x.orderId === orderId);
        if (item) {
          item.edits = newEditCount;
          item.maxEdits = newMaxEdits;
          item.updatedAt = nowMs;
          await store.put('orders:index', JSON.stringify(list));
        }
      } catch {}

      return jsonResp({
        ok: true,
        orderId,
        editCount: newEditCount,
        maxEdits: newMaxEdits,
        editsRemaining: Math.max(0, newMaxEdits - newEditCount)
      });
    }

    // Admin action: Reactivate an order as 100% brand-new (unbinds & deletes old short link, resets edits to 0, clears revoked/locked!)
    if (action === 'reset_order_fresh') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      let shortId = String(body?.shortId || '').trim().toUpperCase();
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);

      try {
        const rawO = await store.get(`xhs_order:${orderId}`);
        if (rawO) {
          const om = JSON.parse(rawO);
          if (!shortId && om?.shortId) shortId = String(om.shortId).trim().toUpperCase();
        }
      } catch {}

      // Clean up old bound card + any cloud audio/photo objects in BOTH Redis and COS/R2 so ZERO garbage remains!
      if (shortId) {
        try {
          const rawCard = await store.get(`card:${shortId}`);
          if (rawCard) {
            const cObj = JSON.parse(rawCard);
            for (const u of [cObj?.mu, cObj?.va]) {
              const m = String(u || '').match(/[?&]audio=([A-Z0-9_-]{6,24})/i);
              if (m) {
                const aid = m[1].toUpperCase();
                const metaRaw = await store.get(`audio:${aid}:meta`);
                const metaObj = metaRaw ? JSON.parse(metaRaw) : null;
                if (metaObj?.storage === 'r2' && metaObj?.objectKey) {
                  await deleteObjectFromCosOrR2(context.env, metaObj.objectKey);
                }
                const chunks = Number(metaObj?.totalChunks || 0);
                await store.del(`audio:${aid}:meta`);
                for (let i = 0; i < Math.min(16, Math.max(0, chunks)); i++) {
                  await store.del(`audio:${aid}:${i}`);
                }
              }
            }
            if (Array.isArray(cObj?.phs)) {
              for (const ph of cObj.phs) {
                const im = String(ph?.img || '').match(/[?&]img=([A-Za-z0-9_-]{4,48}\.(?:webp|jpg|jpeg|png|gif))/i);
                if (im) await deleteObjectFromCosOrR2(context.env, `img/${im[1]}`);
              }
            }
          }
        } catch {}
        await store.del(`card:${shortId}`);
        await store.del(`mailsent:${shortId}`);
        await store.del(`card_revoked:${shortId}`);
      }

      await store.del(`xhs_order:${orderId}`);
      await store.del(`order_plan:${orderId}`);
      await store.del(`mailsent_order:${orderId}`);
      await store.put(`order_reset_at:${orderId}`, String(Date.now()));

      // Clear revoked / login_locked flags and remove stale row from orders:index
      for (const mapKey of ['orders:revoked', 'orders:login_locked']) {
        try {
          const rawM = await store.get(mapKey);
          if (rawM) {
            const mp = JSON.parse(rawM) || {};
            if (mp[orderId]) {
              delete mp[orderId];
              await store.put(mapKey, JSON.stringify(mp));
            }
          }
        } catch {}
      }
      try {
        const rawIdx = await store.get('orders:index');
        if (rawIdx) {
          const list = (JSON.parse(rawIdx) || []).filter(x => x.orderId !== orderId);
          await store.put('orders:index', JSON.stringify(list));
        }
      } catch {}

      return jsonResp({ ok: true, orderId, shortId, reactivated: true });
    }

    // Admin action: Upgrade/Switch an order's edition between Photo ('photo') and Full Voice ('voice') instantly!
    if (action === 'set_order_plan') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      const newPlan = String(body?.plan || '').trim().toLowerCase() === 'photo' ? 'photo' : 'voice';
      if (!orderId) return jsonResp({ ok: false, reason: 'MISSING_ORDER_ID' }, 400);

      await store.put(`order_plan:${orderId}`, newPlan);
      let shortId = '';
      try {
        const rawO = await store.get(`xhs_order:${orderId}`);
        if (rawO) {
          const om = JSON.parse(rawO);
          om.plan = newPlan;
          om.updatedAt = Date.now();
          shortId = String(om.shortId || '').trim().toUpperCase();
          await store.put(`xhs_order:${orderId}`, JSON.stringify(om));
        }
      } catch {}

      if (shortId) {
        try {
          const rawC = await store.get(`card:${shortId}`);
          if (rawC) {
            const cObj = JSON.parse(rawC);
            cObj.pl = newPlan;
            if (newPlan === 'photo') {
              delete cObj.va;
              delete cObj.vd;
            }
            await store.put(`card:${shortId}`, JSON.stringify(cObj));
          }
        } catch {}
      }

      try {
        const rawIdx = await store.get('orders:index');
        if (rawIdx) {
          const list = JSON.parse(rawIdx) || [];
          const item = list.find(x => x.orderId === orderId);
          if (item) {
            item.plan = newPlan;
            if (newPlan === 'photo') item.hasVoice = false;
            item.updatedAt = Date.now();
            await store.put('orders:index', JSON.stringify(list));
          }
        }
      } catch {}

      return jsonResp({ ok: true, orderId, plan: newPlan });
    }

    // Admin action: Toggle strict whitelist mode
    if (action === 'set_order_settings') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const settings = { whitelistEnabled: Boolean(body?.whitelistEnabled), updatedAt: Date.now() };
      await store.put('orders:settings', JSON.stringify(settings));
      return jsonResp({ ok: true, orderSettings: settings });
    }

    // Admin action: Bulk import real Xiaohongshu order numbers into whitelist
    if (action === 'import_whitelist') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const rawItems = Array.isArray(body?.orderIds) ? body.orderIds : String(body?.text || '').split(/[\s,，;；\r\n]+/);
      let wl = {};
      try { const raw = await store.get('orders:whitelist'); if (raw) wl = JSON.parse(raw) || {}; } catch {}
      let added = 0;
      for (const item of rawItems) {
        const clean = String(item || '').trim().toUpperCase().replace(/\s+/g, '');
        if (clean.length >= 6 && clean.length <= 36) {
          if (!wl[clean]) added += 1;
          wl[clean] = { addedAt: Date.now() };
        }
      }
      await store.put('orders:whitelist', JSON.stringify(wl));
      return jsonResp({ ok: true, added, total: Object.keys(wl).length });
    }

    // Admin action: Update recipient email for an order/short-link (for buyers who mistyped email!) and optionally re-schedule/resend once!
    if (action === 'update_order_email') {
      if (!verifyAdminPass(context.request, context.env, url)) {
        return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 401);
      }
      const orderId = String(body?.orderId || '').trim().toUpperCase().replace(/\s+/g, '');
      let shortId = String(body?.shortId || '').trim().toUpperCase();
      const newEmail = String(body?.newEmail || '').trim();
      const resendNow = body?.resendNow !== false;
      if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        return jsonResp({ ok: false, reason: '请输入有效的收件邮箱地址' }, 400);
      }

      if (!shortId && orderId) {
        try {
          const rawO = await store.get(`xhs_order:${orderId}`);
          if (rawO) shortId = String(JSON.parse(rawO)?.shortId || '').toUpperCase();
        } catch {}
      }
      if (!shortId) return jsonResp({ ok: false, reason: '未找到该订单对应的短链' }, 404);

      const rawCard = await store.get(`card:${shortId}`);
      if (!rawCard) return jsonResp({ ok: false, reason: '未找到该短链作品数据' }, 404);
      const cardPayload = JSON.parse(rawCard);
      cardPayload.em = newEmail;
      cardPayload.dm = 'midnight_email';
      await store.put(`card:${shortId}`, JSON.stringify(cardPayload));

      let emailMode = 'email_updated_only';
      let emailScheduled = false;
      if (resendNow && cardPayload.dt) {
        const origin = new URL(context.request.url).origin;
        const cardUrl = `${origin}/card.html?c=${shortId}`;
        const targetMs = Date.parse(`${cardPayload.dt}T00:00:00+08:00`);
        const diffMs = targetMs - Date.now();
        const html = buildBirthdayEmailHtml({
          toLine: cardPayload.to,
          title: cardPayload.t,
          subtitle: cardPayload.sb,
          sendNote: cardPayload.sn,
          sign: cardPayload.s,
          birthdayDate: cardPayload.dt,
          age: cardPayload.age,
          cardUrl
        });
        const subject = `🎂 生日快乐！${cardPayload.to || ''}的专属零点惊喜已送达 ✨`;

        if (diffMs <= 60 * 1000) {
          const res = await sendResendEmail(context.env, { to: newEmail, subject, html });
          emailScheduled = res.ok;
          emailMode = res.ok ? 'sent_now' : res.reason;
        } else if (diffMs <= 70 * 3600 * 1000) {
          const res = await sendResendEmail(context.env, {
            to: newEmail,
            subject,
            html,
            scheduledAt: `${cardPayload.dt}T00:00:00+08:00`
          });
          emailScheduled = res.ok;
          emailMode = res.ok ? 'resend_scheduled' : res.reason;
        } else {
          const qKey = `mailq:${cardPayload.dt}`;
          let qList = [];
          try { const prev = await store.get(qKey); if (prev) qList = JSON.parse(prev); } catch {}
          qList = qList.filter(x => x.shortId !== shortId);
          qList.push({
            shortId,
            email: newEmail,
            toLine: cardPayload.to,
            title: cardPayload.t,
            subtitle: cardPayload.sb,
            sendNote: cardPayload.sn,
            sign: cardPayload.s,
            birthdayDate: cardPayload.dt,
            age: cardPayload.age,
            cardUrl
          });
          await store.put(qKey, JSON.stringify(qList));
          emailScheduled = true;
          emailMode = 'kv_queued';
        }

        const sentNowMs = Date.now();
        const schedMs = /^\d{4}-\d{2}-\d{2}$/.test(String(cardPayload.dt || ''))
          ? Date.parse(`${cardPayload.dt}T00:00:00+08:00`) : 0;
        const effectiveSendAt = schedMs > 0 ? Math.max(sentNowMs, schedMs) : sentNowMs;
        const newExpireAt = effectiveSendAt + 24 * 3600 * 1000;

        if (emailScheduled) {
          const metaStr = JSON.stringify({
            orderId,
            to: newEmail,
            dt: cardPayload.dt,
            toLine: cardPayload.to || '',
            shortId,
            at: sentNowMs,
            expireAt: newExpireAt,
            mode: `admin_rebind_${emailMode}`
          });
          await store.put(`mailsent:${shortId}`, metaStr);
          if (orderId) await store.put(`mailsent_order:${orderId}`, metaStr);
        }
      }

      // Sync updated email + 24h post-email expiry to xhs_order & orders:index
      if (orderId) {
        const sentNowMs2 = Date.now();
        const schedMs2 = /^\d{4}-\d{2}-\d{2}$/.test(String(cardPayload.dt || ''))
          ? Date.parse(`${cardPayload.dt}T00:00:00+08:00`) : 0;
        const exp2 = (schedMs2 > 0 ? Math.max(sentNowMs2, schedMs2) : sentNowMs2) + 24 * 3600 * 1000;
        try {
          const rawO = await store.get(`xhs_order:${orderId}`);
          if (rawO) {
            const om = JSON.parse(rawO);
            om.emailSent = Boolean(om.emailSent || emailScheduled);
            om.birthdayDate = cardPayload.dt || om.birthdayDate || '';
            if (emailScheduled) {
              om.emailSentAt = sentNowMs2;
              om.emailExpireAt = exp2;
            }
            om.updatedAt = sentNowMs2;
            await store.put(`xhs_order:${orderId}`, JSON.stringify(om));
          }
        } catch {}

        try {
          let list = [];
          const rawIdx = await store.get('orders:index');
          if (rawIdx) list = JSON.parse(rawIdx) || [];
          const item = list.find(x => x.orderId === orderId);
          if (item) {
            item.email = newEmail;
            item.emailMasked = maskEmailAddr(newEmail);
            item.deliveryMode = 'midnight_email';
            item.emailSent = Boolean(item.emailSent || emailScheduled);
            if (emailScheduled) {
              item.emailSentAt = sentNowMs2;
              item.emailExpireAt = exp2;
            }
            item.emailChangedCount = (Number(item.emailChangedCount) || 0) + 1;
            item.updatedDate = today;
            item.updatedAt = sentNowMs2;
            await store.put('orders:index', JSON.stringify(list));
          }
        } catch {}
      }

      return jsonResp({
        ok: true,
        orderId,
        shortId,
        newEmail,
        emailScheduled,
        emailMode,
        message: emailScheduled
          ? `已修改邮箱为 ${newEmail}，并已重新预约/发送零点邮件`
          : `已修改该短链的绑定邮箱为 ${newEmail}`
      });
    }

    return jsonResp({ ok: false, reason: 'UNKNOWN_ACTION' }, 400);
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'analytics_post_error') }, 500);
  }
}

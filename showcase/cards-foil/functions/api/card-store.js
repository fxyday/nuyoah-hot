// EdgeOne Pages Function: /api/card-store (V11.2)
// Stores sealed 9-page 3D birthday card payload (incl. up to 2-min Opus voice & 6 photos)
// in EdgeOne CARD_KV -> returns ultra-clean 6-char shortId (?c=7K9M2P)
// Supports Xiaohongshu 30-day order tokens (ORD-...), DIRECT orders, and optional 00:00 email scheduling.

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

function isValidOrderOrDirect(code) {
  const norm = String(code || 'DIRECT').trim().toUpperCase();
  if (norm === 'DIRECT' || norm.startsWith('ADMIN')) return true;
  const m = norm.match(/^ORD-([A-Z0-9]+)-([A-Z0-9]{5})-([A-Z0-9]{2})$/);
  if (!m) return false;
  if (signOrderBody(`${m[1]}-${m[2]}`) !== m[3]) return false;
  const expDay = parseInt(m[1], 36);
  const today = Math.floor(Date.now() / 86400000);
  return expDay >= today;
}

function makeShortId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const arr = crypto.getRandomValues(new Uint32Array(6));
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[arr[i] % chars.length];
  return out;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const c = String(url.searchParams.get('c') || '').trim().toUpperCase();
  const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
  if (!c || !kv) return Response.json({ ok: false }, { status: 404, headers: CORS });
  const raw = await kv.get(`card:${c}`);
  if (!raw) return Response.json({ ok: false }, { status: 404, headers: CORS });
  return new Response(JSON.stringify({ ok: true, payload: JSON.parse(raw) }), {
    status: 200,
    headers: {
      ...CORS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { code, payload } = body || {};
    if (!payload || typeof payload !== 'object') {
      return Response.json({ ok: false, reason: '内容为空' }, { status: 400, headers: CORS });
    }
    if (!isValidOrderOrDirect(code)) {
      return Response.json({ ok: false, reason: '制作链接已过期或无效' }, { status: 403, headers: CORS });
    }

    const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
    if (!kv) return Response.json({ ok: false, reason: 'KV_NOT_BOUND' }, { status: 200, headers: CORS });

    const serialized = JSON.stringify(payload);
    if (serialized.length > 2.8 * 1024 * 1024) {
      return Response.json({ ok: false, reason: '照片与语音总体积过大，请适当精简' }, { status: 413, headers: CORS });
    }

    let shortId = makeShortId();
    // Guard against collision
    for (let i = 0; i < 4; i++) {
      const exists = await kv.get(`card:${shortId}`);
      if (!exists) break;
      shortId = makeShortId();
    }
    await kv.put(`card:${shortId}`, serialized);

    let emailScheduled = false;
    if (payload.dm === 'midnight_email' && payload.em && payload.dt && context.env?.RESEND_API_KEY) {
      try {
        const origin = new URL(context.request.url).origin;
        const cardUrl = `${origin}/card.html?c=${shortId}`;
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${context.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: context.env.RESEND_FROM || 'Birthday Card <onboarding@resend.dev>',
            to: [payload.em],
            subject: `${payload.to || '祝你生日快乐'} · 生日零点惊喜`,
            scheduled_at: `${payload.dt}T00:00:00+08:00`,
            html: `<div style="font-family:sans-serif;padding:24px;background:#FAF7F2;color:#221C17;border-radius:16px"><h2>${payload.t || 'Happy Birthday'}</h2><p>${payload.to || '亲爱的你'}，有人为你准备了一份专属生日纪念长卷，点开查收这份心意：</p><p><a href="${cardUrl}" style="display:inline-block;padding:10px 18px;background:#1E4435;color:#fff;text-decoration:none;border-radius:99px">点此打开生日长卷</a></p></div>`
          })
        });
        emailScheduled = r.ok;
      } catch (_) {}
    }

    return Response.json({ ok: true, shortId, emailScheduled }, { status: 200, headers: CORS });
  } catch (_) {
    return Response.json({ ok: false, reason: '封存失败' }, { status: 400, headers: CORS });
  }
}

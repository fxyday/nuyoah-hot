// EdgeOne Pages Function: /api/card-store
// Stores sealed 3D birthday card payload in CARD_KV -> returns crisp shortId (?c=XXXXXX)
// Also marks optional solar-birthday 00:00 email schedule if RESEND_API_KEY is configured
const SECRET = 'CAKE99#2026BDSP';

function sign(prefix, body) {
  const raw = `${prefix}-${body}-${SECRET}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return chars[(h >>> 0) % chars.length] + chars[((h >>> 8) ^ (h >>> 17)) % chars.length];
}

function makeShortId() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const c = String(url.searchParams.get('c') || '').trim().toUpperCase();
  const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
  if (!c || !kv) return Response.json({ ok: false }, { status: 404 });
  const raw = await kv.get(`card:${c}`);
  if (!raw) return Response.json({ ok: false }, { status: 404 });
  return Response.json({ ok: true, payload: JSON.parse(raw) });
}

export async function onRequestPost(context) {
  try {
    const { code, payload } = await context.request.json();
    const norm = String(code || '').trim().toUpperCase();
    const m = norm.match(/^(CAKE99|ADMIN)-([A-Z0-9]{6})-([A-Z0-9]{2})$/);
    if (!m || sign(m[1], m[2]) !== m[3]) {
      return Response.json({ ok: false, reason: '激活码无效' }, { status: 403 });
    }
    const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
    if (!kv) return Response.json({ ok: false, reason: 'KV_NOT_BOUND' }, { status: 200 });

    const shortId = makeShortId();
    await kv.put(`card:${shortId}`, JSON.stringify(payload));
    if (m[1] !== 'ADMIN') {
      await kv.put(`redeemed:${norm}`, JSON.stringify({ shortId, at: Date.now() }));
    }

    let emailScheduled = false;
    if (payload.em && payload.dt && context.env?.RESEND_API_KEY) {
      try {
        const cardUrl = `${new URL(context.request.url).origin}/card.html?c=${shortId}`;
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${context.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: context.env.RESEND_FROM || 'Birthday Card <onboarding@resend.dev>',
            to: [payload.em],
            subject: `零点惊喜 · ${payload.to || '祝你生日快乐'}`,
            scheduled_at: `${payload.dt}T00:00:00+08:00`,
            html: `<div style="font-family:sans-serif;padding:24px;background:#FAF7F2;color:#221C17;border-radius:16px"><h2>${payload.t || 'Happy Birthday'}</h2><p>${payload.to || '亲爱的你'}，有人为你准备了一张 3D 立体生日蛋糕贺卡，阳历生日零点已准时解封：</p><p><a href="${cardUrl}" style="display:inline-block;padding:10px 18px;background:#1E4435;color:#fff;text-decoration:none;border-radius:99px">点此打开吹灭 3D 蜡烛</a></p></div>`
          })
        });
        emailScheduled = r.ok;
      } catch (_) {}
    }

    return Response.json({ ok: true, shortId, emailScheduled });
  } catch (e) {
    return Response.json({ ok: false, reason: '封存失败' }, { status: 400 });
  }
}

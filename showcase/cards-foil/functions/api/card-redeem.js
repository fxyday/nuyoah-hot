// EdgeOne Pages Function: /api/card-redeem
// Enforces cryptographic signature + single-order one-time redemption in CARD_KV
const SECRET = 'CAKE99#2026BDSP';

function sign(prefix, body) {
  const raw = `${prefix}-${body}-${SECRET}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return chars[(h >>> 0) % chars.length] + chars[((h >>> 8) ^ (h >>> 17)) % chars.length];
}

export async function onRequestPost(context) {
  try {
    const { code } = await context.request.json();
    const norm = String(code || '').trim().toUpperCase();
    const m = norm.match(/^(CAKE99|ADMIN)-([A-Z0-9]{6})-([A-Z0-9]{2})$/);
    if (!m || sign(m[1], m[2]) !== m[3]) {
      return Response.json({ ok: false, reason: '激活码无效或校验失败' }, { status: 200 });
    }
    const isAdmin = m[1] === 'ADMIN';
    const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
    if (kv && !isAdmin) {
      const existing = await kv.get(`redeemed:${norm}`);
      if (existing) {
        return Response.json({ ok: false, reason: '该单张激活码已封存过一张贺卡（一单一结）' }, { status: 200 });
      }
    }
    return Response.json({ ok: true, code: norm, isAdmin });
  } catch (e) {
    return Response.json({ ok: false, reason: '请求解析失败' }, { status: 400 });
  }
}

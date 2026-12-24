// EdgeOne Pages Function: /api/card-store (V11.3)
// - Stores sealed 9-page 3D birthday card payload in EdgeOne CARD_KV -> returns crisp 6-char permanent shortId (?c=7K9M2P)
// - 1-Order-1-ShortId 7-Day Free Editing: re-opening ?order=ORD-... within 7 days loads the existing card AND
//   updates the EXACT SAME permanent short link in place! After 7 days editing locks while the card link stays valid FOREVER.
// - Supports both Resend instant/72h scheduled email AND KV daily midnight queue for birthdays further in the future.

import { buildBirthdayEmailHtml, sendResendEmail } from './send-email.js';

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
  const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
  if (!kv) return Response.json({ ok: false }, { status: 404, headers: CORS });

  // Mode A: Load existing card bound to a buyer's ?order=ORD-... so they can edit it within 7 days!
  const order = String(url.searchParams.get('order') || '').trim().toUpperCase();
  if (order) {
    const check = parseOrderToken(order);
    if (!check.ok || !check.isOrder) return Response.json({ ok: false, reason: check.reason }, { status: 403, headers: CORS });
    const bound = await kv.get(`order:${order}`);
    if (!bound) return Response.json({ ok: true, exists: false }, { status: 200, headers: CORS });
    const meta = JSON.parse(bound);
    const rawCard = meta.shortId ? await kv.get(`card:${meta.shortId}`) : null;
    if (!rawCard) return Response.json({ ok: true, exists: false }, { status: 200, headers: CORS });
    return Response.json({ ok: true, exists: true, shortId: meta.shortId, payload: JSON.parse(rawCard) }, {
      status: 200,
      headers: { ...CORS, 'Cache-Control': 'no-store' }
    });
  }

  // Mode B: Load permanent recipient card by 6-char shortId (?c=7K9M2P)
  const c = String(url.searchParams.get('c') || '').trim().toUpperCase();
  if (!c) return Response.json({ ok: false }, { status: 404, headers: CORS });
  const raw = await kv.get(`card:${c}`);
  if (!raw) return Response.json({ ok: false }, { status: 404, headers: CORS });
  return new Response(JSON.stringify({ ok: true, payload: JSON.parse(raw) }), {
    status: 200,
    headers: {
      ...CORS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300'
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
    const check = parseOrderToken(code);
    if (!check.ok) {
      return Response.json({ ok: false, reason: check.reason }, { status: 403, headers: CORS });
    }

    const kv = context.env?.CARD_KV || context.env?.PAPER_KV;
    if (!kv) return Response.json({ ok: false, reason: 'KV_NOT_BOUND' }, { status: 200, headers: CORS });

    const serialized = JSON.stringify(payload);
    if (serialized.length > 2.8 * 1024 * 1024) {
      return Response.json({ ok: false, reason: '照片与语音总体积过大，请适当精简' }, { status: 413, headers: CORS });
    }

    // 1-Order-1-ShortId: if this order already generated a short link, UPDATE the exact same shortId in place!
    let shortId = '';
    let updatedInPlace = false;
    if (check.isOrder) {
      const existing = await kv.get(`order:${check.norm}`);
      if (existing) {
        try {
          const parsed = JSON.parse(existing);
          if (parsed?.shortId) {
            shortId = parsed.shortId;
            updatedInPlace = true;
          }
        } catch (_) {}
      }
    }

    if (!shortId) {
      shortId = makeShortId();
      for (let i = 0; i < 4; i++) {
        const exists = await kv.get(`card:${shortId}`);
        if (!exists) break;
        shortId = makeShortId();
      }
    }

    await kv.put(`card:${shortId}`, serialized);
    if (check.isOrder) {
      await kv.put(`order:${check.norm}`, JSON.stringify({ shortId, updatedAt: Date.now() }));
    }

    // Automatic Midnight Email Scheduling (supports Today instant, <=72h Resend native schedule, >72h KV midnight queue!)
    let emailScheduled = false;
    let emailMode = '';
    if (payload.dm === 'midnight_email' && payload.em && payload.dt) {
      const origin = new URL(context.request.url).origin;
      const cardUrl = `${origin}/card.html?c=${shortId}`;
      const targetMs = Date.parse(`${payload.dt}T00:00:00+08:00`);
      const diffMs = targetMs - Date.now();
      const html = buildBirthdayEmailHtml({
        toLine: payload.to,
        title: payload.t,
        subtitle: payload.sb,
        sign: payload.s,
        birthdayDate: payload.dt,
        age: payload.age,
        cardUrl,
        isTest: false
      });
      const subject = `${payload.to || '祝你生日快乐'} · 零点生日惊喜已送达`;

      if (diffMs <= 60 * 1000) {
        // Birthday is today / already arrived -> send immediately!
        const res = await sendResendEmail(context.env, { to: payload.em, subject, html });
        emailScheduled = res.ok;
        emailMode = res.ok ? 'sent_now' : res.reason;
      } else if (diffMs <= 70 * 3600 * 1000) {
        // Within 72 hours -> use Resend native exact scheduled_at!
        const res = await sendResendEmail(context.env, {
          to: payload.em,
          subject,
          html,
          scheduledAt: `${payload.dt}T00:00:00+08:00`
        });
        emailScheduled = res.ok;
        emailMode = res.ok ? 'resend_scheduled' : res.reason;
      } else {
        // More than 72 hours away -> store in CARD_KV midnight dispatch queue (deduplicated by shortId)
        const qKey = `mailq:${payload.dt}`;
        let list = [];
        try {
          const prev = await kv.get(qKey);
          if (prev) list = JSON.parse(prev);
        } catch (_) {}
        list = list.filter(x => x.shortId !== shortId);
        list.push({
          shortId,
          email: payload.em,
          toLine: payload.to,
          title: payload.t,
          subtitle: payload.sb,
          sign: payload.s,
          birthdayDate: payload.dt,
          age: payload.age,
          cardUrl
        });
        await kv.put(qKey, JSON.stringify(list));
        emailScheduled = true;
        emailMode = 'kv_queued';
      }
    }

    return Response.json({ ok: true, shortId, updatedInPlace, emailScheduled, emailMode }, { status: 200, headers: CORS });
  } catch (_) {
    return Response.json({ ok: false, reason: '封存失败' }, { status: 400, headers: CORS });
  }
}

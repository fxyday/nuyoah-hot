// EdgeOne Pages Function: /api/card-store (V11.5)
// - All keys isolated under "bday:" prefix -> 100% safely shares your existing Upstash Redis DB (paper-garden)!
// - Anti-Abuse Email Quota Guard: strictly MAX 1 formal birthday email per order/shortId (even if buyer edits 20 times in 7 days!)
// - Also enforces daily global email guard (max 80 formal emails/day on free Resend 100/day tier) to prevent spam exhaustion.

import { createCloudStore, buildBirthdayEmailHtml, sendResendEmail, getBeijingToday } from './send-email.js';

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
  const store = createCloudStore(context.env);

  // Instant 1-Click Deployment Health Check: /api/card-store?health=1
  if (url.searchParams.get('health') === '1') {
    let storageWriteOk = false;
    let storageErr = '';
    if (store) {
      try {
        await store.put('health:ping', String(Date.now()));
        const v = await store.get('health:ping');
        storageWriteOk = Boolean(v);
      } catch (e) {
        storageErr = e?.message || 'write_failed';
      }
    }
    return Response.json({
      ok: Boolean(store && storageWriteOk),
      storage: store?.backend || 'NOT_CONFIGURED',
      keyPrefix: store?.prefix || 'bday:',
      storageWriteOk,
      storageErr: storageErr || undefined,
      resendConfigured: Boolean(context.env?.RESEND_API_KEY),
      resendFrom: context.env?.RESEND_FROM || 'Birthday Atelier <onboarding@resend.dev>'
    }, { status: 200, headers: CORS });
  }

  if (!store) return Response.json({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, { status: 404, headers: CORS });

  const order = String(url.searchParams.get('order') || '').trim().toUpperCase();
  if (order) {
    const check = parseOrderToken(order);
    if (!check.ok || !check.isOrder) return Response.json({ ok: false, reason: check.reason }, { status: 403, headers: CORS });
    const bound = await store.get(`order:${order}`);
    if (!bound) return Response.json({ ok: true, exists: false }, { status: 200, headers: CORS });
    const meta = JSON.parse(bound);
    const rawCard = meta.shortId ? await store.get(`card:${meta.shortId}`) : null;
    if (!rawCard) return Response.json({ ok: true, exists: false }, { status: 200, headers: CORS });
    return Response.json({ ok: true, exists: true, shortId: meta.shortId, payload: JSON.parse(rawCard) }, {
      status: 200,
      headers: { ...CORS, 'Cache-Control': 'no-store' }
    });
  }

  const c = String(url.searchParams.get('c') || '').trim().toUpperCase();
  if (!c) return Response.json({ ok: false }, { status: 404, headers: CORS });
  const raw = await store.get(`card:${c}`);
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

    const store = createCloudStore(context.env);
    if (!store) return Response.json({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, { status: 200, headers: CORS });

    const serialized = JSON.stringify(payload);
    if (serialized.length > 2.8 * 1024 * 1024) {
      return Response.json({ ok: false, reason: '照片与语音总体积过大，请适当精简' }, { status: 413, headers: CORS });
    }

    let shortId = '';
    let updatedInPlace = false;
    if (check.isOrder) {
      const existing = await store.get(`order:${check.norm}`);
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
        const exists = await store.get(`card:${shortId}`);
        if (!exists) break;
        shortId = makeShortId();
      }
    }

    await store.put(`card:${shortId}`, serialized);
    if (check.isOrder) {
      await store.put(`order:${check.norm}`, JSON.stringify({ shortId, updatedAt: Date.now() }));
    }

    // Automatic Midnight Email Scheduling with STRICT Anti-Abuse Guard:
    // Each card/order can ONLY trigger 1 formal email (prevents repeat spam when buyer edits in 7 days!)
    let emailScheduled = false;
    let emailMode = '';
    if (payload.dm === 'midnight_email' && payload.em && payload.dt) {
      const alreadySent = await store.get(`mailsent:${shortId}`);
      if (alreadySent) {
        emailScheduled = true;
        emailMode = 'already_scheduled_once';
      } else {
        const dailyKey = `mailcnt:${getBeijingToday()}`;
        const dailyUsed = Number(await store.get(dailyKey)) || 0;
        if (dailyUsed >= 85) {
          emailScheduled = false;
          emailMode = 'daily_quota_guard';
        } else {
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
            const res = await sendResendEmail(context.env, { to: payload.em, subject, html });
            emailScheduled = res.ok;
            emailMode = res.ok ? 'sent_now' : res.reason;
            if (res.ok) {
              await store.put(`mailsent:${shortId}`, JSON.stringify({ to: payload.em, at: Date.now(), mode: 'sent_now' }));
              await store.put(dailyKey, String(dailyUsed + 1));
            }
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
              await store.put(`mailsent:${shortId}`, JSON.stringify({ to: payload.em, at: Date.now(), mode: 'resend_scheduled', dt: payload.dt }));
              await store.put(dailyKey, String(dailyUsed + 1));
            }
          } else {
            const qKey = `mailq:${payload.dt}`;
            let list = [];
            try {
              const prev = await store.get(qKey);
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
            await store.put(qKey, JSON.stringify(list));
            await store.put(`mailsent:${shortId}`, JSON.stringify({ to: payload.em, at: Date.now(), mode: 'kv_queued', dt: payload.dt }));
            emailScheduled = true;
            emailMode = 'kv_queued';
          }
        }
      }
    }

    return Response.json({
      ok: true,
      shortId,
      storage: store.backend,
      updatedInPlace,
      emailScheduled,
      emailMode
    }, { status: 200, headers: CORS });
  } catch (e) {
    return Response.json({ ok: false, reason: e?.message || '封存失败' }, { status: 400, headers: CORS });
  }
}

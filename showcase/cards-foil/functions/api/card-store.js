// EdgeOne Pages Function: /api/card-store (V11.7 - 100% Self-Contained EdgeOne Runtime Safe!)
// - Zero relative imports, zero Response.json() (uses standard new Response(JSON.stringify(...)))
// - Shares your existing Upstash Redis DB safely via dedicated "bday:" prefix
// - 7-day same-link free content edits + strictly 1 scheduled birthday email per order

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
      'Access-Control-Allow-Headers': 'Content-Type',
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
      async put(key, val) { await kv.put(ns(String(key)), String(val)); },
      async del(key) { if (kv.delete) await kv.delete(ns(String(key))); }
    };
  }
  return null;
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

function buildBirthdayEmailHtml({ toLine, title, subtitle, sign, birthdayDate, age, cardUrl }) {
  const safeTo = esc(toLine || '致 亲爱的你');
  const safeTitle = esc(title || 'Happy Birthday');
  const safeSub = esc(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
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
              <p style="margin:0 0 16px;font-size:15px;line-height:1.95;color:#332A21;">
                祝你生日快乐 🎂✨ 有人为你悄悄封存了一份 3D 生日纪念长卷：<br/>
                里面收好了复古拍立得、手写长信、专属语音、新岁灵签与属于你的 3D 生日烛光 🕯️
              </p>
              <p style="margin:0 0 24px;font-size:13.5px;line-height:1.85;color:#736658;font-style:italic;">
                “${safeSub}”
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 22px;">
                <tr>
                  <td align="center" bgcolor="#1F1A16" style="border-radius:999px;border:1px solid #C8A15A;">
                    <a href="${safeUrl}" target="_blank" style="display:inline-block;padding:13px 32px;font-size:14px;font-weight:600;letter-spacing:1.8px;color:#F6E5BE;text-decoration:none;">
                      🎂 开启我的生日惊喜 ✨
                    </a>
                  </td>
                </tr>
              </table>
              <div style="font-size:11.5px;color:#8D7E6E;line-height:1.7;">
                若按钮无法点击，请复制下方专属链接在浏览器中打开：<br/>
                <a href="${safeUrl}" target="_blank" style="color:#9E7840;word-break:break-all;text-decoration:underline;">${safeUrl}</a>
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

export async function onRequestOptions() {
  return jsonResp({ ok: true });
}

export async function onRequestGet(context) {
  try {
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
          storageErr = String(e?.message || 'write_failed');
        }
      }
      return jsonResp({
        ok: Boolean(store && storageWriteOk),
        storage: store?.backend || 'NOT_CONFIGURED',
        keyPrefix: KEY_PREFIX,
        storageWriteOk,
        storageErr: storageErr || undefined,
        resendConfigured: Boolean(cleanEnv(context.env?.RESEND_API_KEY)),
        resendFrom: formatFromAddress(context.env)
      }, 200, { 'Cache-Control': 'no-store' });
    }

    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 404);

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
    const raw = await store.get(`card:${c}`);
    if (!raw) return jsonResp({ ok: false }, 404);
    return jsonResp({ ok: true, payload: JSON.parse(raw) }, 200, { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' });
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'get_error') }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { code, payload } = body || {};
    if (!payload || typeof payload !== 'object') return jsonResp({ ok: false, reason: '内容为空' }, 400);

    const check = parseOrderToken(code);
    if (!check.ok) return jsonResp({ ok: false, reason: check.reason }, 403);

    const store = createCloudStore(context.env);
    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 200);

    const serialized = JSON.stringify(payload);
    if (serialized.length > 2.8 * 1024 * 1024) {
      return jsonResp({ ok: false, reason: '照片与语音总体积过大，请适当精简' }, 413);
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
        } catch {}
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

    // Strictly 1 scheduled email per order while allowing 7-day edits of all card contents!
    let emailScheduled = false;
    let emailMode = '';
    if (payload.dm === 'midnight_email' && payload.em && payload.dt) {
      const alreadySent = await store.get(`mailsent:${shortId}`);
      if (alreadySent) {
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
          sign: payload.s,
          birthdayDate: payload.dt,
          age: payload.age,
          cardUrl
        });
        const subject = `🎂 生日快乐！${payload.to || ''}的专属零点惊喜已送达 ✨`;

        if (diffMs <= 60 * 1000) {
          const res = await sendResendEmail(context.env, { to: payload.em, subject, html });
          emailScheduled = res.ok;
          emailMode = res.ok ? 'sent_now' : res.reason;
          if (res.ok) await store.put(`mailsent:${shortId}`, JSON.stringify({ to: payload.em, at: Date.now(), mode: 'sent_now' }));
        } else if (diffMs <= 70 * 3600 * 1000) {
          const res = await sendResendEmail(context.env, {
            to: payload.em,
            subject,
            html,
            scheduledAt: `${payload.dt}T00:00:00+08:00`
          });
          emailScheduled = res.ok;
          emailMode = res.ok ? 'resend_scheduled' : res.reason;
          if (res.ok) await store.put(`mailsent:${shortId}`, JSON.stringify({ to: payload.em, at: Date.now(), mode: 'resend_scheduled', dt: payload.dt }));
        } else {
          const qKey = `mailq:${payload.dt}`;
          let list = [];
          try {
            const prev = await store.get(qKey);
            if (prev) list = JSON.parse(prev);
          } catch {}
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

    return jsonResp({
      ok: true,
      shortId,
      storage: store.backend,
      updatedInPlace,
      emailScheduled,
      emailMode
    });
  } catch (e) {
    return jsonResp({ ok: false, reason: String(e?.message || '封存失败') }, 500);
  }
}

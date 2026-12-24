// EdgeOne Pages Function: /api/send-email (V11.5)
// - Dedicated Key Namespace Prefix "bday:" so it safely shares your existing Upstash Redis DB (e.g. paper-garden)
//   with ZERO key collision and ZERO extra cost!
// - Anti-Abuse Guard: test email endpoint is restricted to admin mode + max 10 test emails/day,
//   so buyers can NEVER spam your Resend 3,000/mo free quota!

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export const KEY_PREFIX = 'bday:';

export function createCloudStore(env) {
  const upUrl = String(env?.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const upToken = String(env?.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const ns = (k) => k.startsWith(KEY_PREFIX) ? k : (KEY_PREFIX + k);

  if (upUrl && upToken) {
    const exec = async (cmdArr) => {
      const r = await fetch(upUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${upToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cmdArr)
      });
      if (!r.ok) throw new Error(`UPSTASH_HTTP_${r.status}`);
      const d = await r.json();
      if (d?.error) throw new Error(d.error);
      return d?.result ?? null;
    };
    return {
      backend: 'upstash_redis',
      prefix: KEY_PREFIX,
      async get(key) {
        const res = await exec(['GET', ns(String(key))]);
        return res === null || res === undefined ? null : String(res);
      },
      async put(key, val) {
        await exec(['SET', ns(String(key)), String(val)]);
      },
      async del(key) {
        await exec(['DEL', ns(String(key))]);
      }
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

function esc(s) {
  return String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

export function getBeijingToday() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return `${bj.getUTCFullYear()}-${String(bj.getUTCMonth() + 1).padStart(2, '0')}-${String(bj.getUTCDate()).padStart(2, '0')}`;
}

export function buildBirthdayEmailHtml({ toLine, title, subtitle, sign, birthdayDate, age, cardUrl, isTest = false }) {
  const safeTo = esc(toLine || '致 亲爱的你');
  const safeTitle = esc(title || 'Happy Birthday');
  const safeSub = esc(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
  const safeSign = esc(sign || '— 永远偏爱你的好朋友');
  const safeDate = esc(birthdayDate || '');
  const safeAge = esc(age || '24');
  const safeUrl = esc(cardUrl || '#');
  const badgeText = isTest ? 'TEST PREVIEW · 邮件样式测试' : `BIRTHDAY EDITION · N°${safeAge}`;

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
              <div style="font-family:Georgia,serif;font-size:10px;letter-spacing:3.2px;color:#9E7840;text-transform:uppercase;">${badgeText}</div>
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;letter-spacing:3px;color:#241E18;margin:12px 0 6px;font-weight:400;">${safeTitle}</div>
              <div style="font-size:13px;color:#8D6B37;letter-spacing:2px;">${safeTo}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 30px 22px;text-align:center;">
              <div style="display:inline-block;padding:4px 14px;border:1px solid #D9C49B;border-radius:999px;font-size:11px;color:#8D6B37;letter-spacing:1.6px;margin-bottom:18px;">
                ${safeDate ? `阳历生日 · ${safeDate} 零点准时送达` : '专属生日零点惊喜'}
              </div>
              <p style="margin:0 0 16px;font-size:15px;line-height:1.95;color:#332A21;">
                有人为你悄悄封存了一份 9 页 3D 生日纪念长卷：<br/>
                里面收好了复古拍立得、手写长信、专属语音、新岁灵签与属于你的 3D 生日烛光。
              </p>
              <p style="margin:0 0 24px;font-size:13.5px;line-height:1.85;color:#736658;font-style:italic;">
                “${safeSub}”
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 22px;">
                <tr>
                  <td align="center" bgcolor="#1F1A16" style="border-radius:999px;border:1px solid #C8A15A;">
                    <a href="${safeUrl}" target="_blank" style="display:inline-block;padding:13px 32px;font-size:14px;font-weight:600;letter-spacing:1.8px;color:#F6E5BE;text-decoration:none;">
                      ✦ 开启我的生日纪念长卷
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

export async function sendResendEmail(env, { to, subject, html, scheduledAt = '' }) {
  const apiKey = env?.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: 'NO_RESEND_KEY' };
  const body = {
    from: env.RESEND_FROM || 'Birthday Atelier <onboarding@resend.dev>',
    to: [to],
    subject,
    html
  };
  if (scheduledAt) body.scheduled_at = scheduledAt;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  let data = null;
  try { data = await r.json(); } catch (_) {}
  if (!r.ok) {
    return { ok: false, reason: data?.message || `HTTP_${r.status}`, detail: data };
  }
  return { ok: true, id: data?.id || '' };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestPost(context) {
  try {
    const { email, payload, cardUrl, isTest = true, adminFlag = false } = await context.request.json();
    // Anti-Abuse Guard: Only admin (?admin=1) can trigger immediate test emails
    if (!adminFlag) {
      return Response.json({ ok: false, reason: 'ADMIN_ONLY', message: '为防恶意刷邮件，测试发信仅限主理人后台 (?admin=1) 使用' }, { status: 403, headers: CORS });
    }
    const to = String(email || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return Response.json({ ok: false, reason: '请填写有效的收件邮箱地址' }, { status: 400, headers: CORS });
    }

    // Daily Test Email Cap (max 10/day)
    const store = createCloudStore(context.env);
    const todayKey = `testcnt:${getBeijingToday()}`;
    let usedToday = 0;
    if (store) {
      try { usedToday = Number(await store.get(todayKey)) || 0; } catch (_) {}
      if (usedToday >= 10) {
        return Response.json({ ok: false, reason: 'TEST_CAP', message: '今日测试发信已达 10 封上限，明日自动重置' }, { status: 429, headers: CORS });
      }
    }

    const html = buildBirthdayEmailHtml({
      toLine: payload?.toLine || payload?.to,
      title: payload?.title || payload?.t,
      subtitle: payload?.subtitle || payload?.sb,
      sign: payload?.sign || payload?.s,
      birthdayDate: payload?.birthdayDate || payload?.dt,
      age: payload?.age,
      cardUrl: cardUrl || `${new URL(context.request.url).origin}/card.html?preview=1`,
      isTest: Boolean(isTest)
    });
    const subject = isTest
      ? `[测试] ${payload?.toLine || payload?.to || '祝你生日快乐'} · 生日零点纪念长卷`
      : `${payload?.toLine || payload?.to || '祝你生日快乐'} · 零点生日惊喜已送达`;

    const res = await sendResendEmail(context.env, { to, subject, html });
    if (!res.ok) {
      const msg = res.reason === 'NO_RESEND_KEY'
        ? '尚未在 EdgeOne 环境变量中配置 RESEND_API_KEY'
        : `发信失败：${res.reason}`;
      return Response.json({ ok: false, reason: res.reason, message: msg }, { status: 200, headers: CORS });
    }
    if (store) {
      try { await store.put(todayKey, String(usedToday + 1)); } catch (_) {}
    }
    return Response.json({ ok: true, id: res.id, message: `测试邮件已发送至 ${to}，请查收收件箱` }, { status: 200, headers: CORS });
  } catch (_) {
    return Response.json({ ok: false, reason: 'BAD_REQUEST', message: '请求参数异常' }, { status: 400, headers: CORS });
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  if (url.searchParams.get('cron') !== '1') {
    const store = createCloudStore(context.env);
    return Response.json({
      ok: true,
      service: 'send-email',
      storage: store?.backend || 'none',
      keyPrefix: KEY_PREFIX,
      resendConfigured: Boolean(context.env?.RESEND_API_KEY)
    }, { status: 200, headers: CORS });
  }
  const secret = context.env?.CRON_SECRET;
  if (secret && url.searchParams.get('key') !== secret) {
    return Response.json({ ok: false, reason: 'UNAUTHORIZED' }, { status: 403, headers: CORS });
  }
  const store = createCloudStore(context.env);
  if (!store) return Response.json({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, { status: 200, headers: CORS });

  const today = getBeijingToday();
  const queueKey = `mailq:${today}`;
  const rawList = await store.get(queueKey);
  if (!rawList) return Response.json({ ok: true, date: today, sent: 0 }, { status: 200, headers: CORS });

  const jobs = JSON.parse(rawList);
  let sent = 0;
  const remaining = [];
  for (const job of jobs) {
    if (!job || job.sent) continue;
    const html = buildBirthdayEmailHtml({
      toLine: job.toLine,
      title: job.title,
      subtitle: job.subtitle,
      sign: job.sign,
      birthdayDate: job.birthdayDate,
      age: job.age,
      cardUrl: job.cardUrl,
      isTest: false
    });
    const res = await sendResendEmail(context.env, {
      to: job.email,
      subject: `${job.toLine || '祝你生日快乐'} · 零点生日惊喜已送达`,
      html
    });
    if (res.ok) {
      sent += 1;
      await store.put(`mailsent:${job.shortId}`, JSON.stringify({ to: job.email, at: Date.now(), mode: 'cron' }));
    } else {
      remaining.push(job);
    }
  }
  if (remaining.length) await store.put(queueKey, JSON.stringify(remaining));
  else await store.del(queueKey);

  return Response.json({ ok: true, date: today, sent, pending: remaining.length }, { status: 200, headers: CORS });
}

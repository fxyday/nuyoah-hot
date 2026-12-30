// EdgeOne Pages Function: /api/send-email (V11.7 - 100% Self-Contained EdgeOne Runtime Safe!)
// - Zero relative imports, zero Response.json() (uses standard new Response(JSON.stringify(...)))
// - Auto-formats plain RESEND_FROM (e.g. "hi@fangyuart.top") as "方屿生日礼 <hi@fangyuart.top>"
// - Shares Upstash Redis DB safely via dedicated "bday:" key prefix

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

function esc(s) {
  return String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
}

function getBeijingToday() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return `${bj.getUTCFullYear()}-${String(bj.getUTCMonth() + 1).padStart(2, '0')}-${String(bj.getUTCDate()).padStart(2, '0')}`;
}

function buildBirthdayEmailHtml({ toLine, title, subtitle, sendNote, sign, birthdayDate, age, cardUrl, isTest = false }) {
  const safeTo = esc(toLine || '致 亲爱的你');
  const safeTitle = esc(title || 'Happy Birthday');
  const safeSub = esc(subtitle || '愿今夜所有的风与星光，都缓缓落在你的肩头。');
  const safeNote = esc(sendNote || '祝你生日快乐 🎂✨ 把这一年的温柔与悄悄话都收进这份长卷里了，点开吹灭属于你的 3D 生日烛光吧 🕯️').replace(/\n/g, '<br/>');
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
  if (!r.ok) {
    return { ok: false, reason: data?.message || `HTTP_${r.status}`, detail: data };
  }
  return { ok: true, id: data?.id || '' };
}

export async function onRequestOptions() {
  return jsonResp({ ok: true });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { email, payload, cardUrl, isTest = true, adminPass = '' } = body || {};
    const expectedAdminPass = cleanEnv(context.env?.ADMIN_PASS) || 'fxyadmin';
    const passOk = Boolean(adminPass && String(adminPass).trim() === expectedAdminPass);
    if (!passOk) {
      return jsonResp({ ok: false, reason: 'ADMIN_ONLY', message: '请先在左侧主理人后台输入管理员口令后再测试发信' }, 403);
    }
    const to = String(email || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return jsonResp({ ok: false, reason: 'INVALID_EMAIL', message: '请填写有效的收件邮箱地址' }, 400);
    }

    const html = buildBirthdayEmailHtml({
      toLine: payload?.toLine || payload?.to,
      title: payload?.title || payload?.t,
      subtitle: payload?.subtitle || payload?.sb,
      sendNote: payload?.sendNote || payload?.sn,
      sign: payload?.sign || payload?.s,
      birthdayDate: payload?.birthdayDate || payload?.dt,
      age: payload?.age,
      cardUrl: cardUrl || `${new URL(context.request.url).origin}/card.html?preview=1`,
      isTest: Boolean(isTest)
    });
    const subject = isTest
      ? `[测试] 🎂 生日快乐 · ${payload?.toLine || payload?.to || '专属零点惊喜'} ✨`
      : `🎂 生日快乐！${payload?.toLine || payload?.to || ''}的专属零点惊喜已送达 ✨`;

    const res = await sendResendEmail(context.env, { to, subject, html });
    if (!res.ok) {
      const msg = res.reason === 'NO_RESEND_KEY'
        ? '尚未在 EdgeOne 环境变量中配置 RESEND_API_KEY'
        : `发信失败：${res.reason}`;
      return jsonResp({ ok: false, reason: res.reason, message: msg }, 200);
    }
    return jsonResp({ ok: true, id: res.id, message: `测试邮件已发送至 ${to}，请查收收件箱` }, 200);
  } catch (e) {
    return jsonResp({ ok: false, reason: 'ERROR', message: String(e?.message || '发信异常') }, 500);
  }
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const store = createCloudStore(context.env);
    if (url.searchParams.get('cron') !== '1') {
      return jsonResp({
        ok: true,
        service: 'send-email',
        storage: store?.backend || 'none',
        keyPrefix: KEY_PREFIX,
        resendConfigured: Boolean(cleanEnv(context.env?.RESEND_API_KEY)),
        resendFrom: formatFromAddress(context.env)
      });
    }

    const secret = cleanEnv(context.env?.CRON_SECRET) || cleanEnv(context.env?.ADMIN_PASS) || 'fxyadmin';
    if (url.searchParams.get('key') !== secret) {
      return jsonResp({ ok: false, reason: 'UNAUTHORIZED' }, 403);
    }
    if (!store) return jsonResp({ ok: false, reason: 'STORAGE_NOT_CONFIGURED' }, 200);

    const today = getBeijingToday();
    const queueKey = `mailq:${today}`;
    const rawList = await store.get(queueKey);
    if (!rawList) return jsonResp({ ok: true, date: today, sent: 0 });

    const jobs = JSON.parse(rawList);
    let sent = 0;
    const remaining = [];
    for (const job of jobs) {
      if (!job || job.sent) continue;
      // Skip if admin revoked this card
      if (job.shortId) {
        const isRev = await store.get(`card_revoked:${job.shortId}`);
        if (isRev) continue;
      }
      // Pull LATEST card payload so edits made before birthday midnight are always reflected in the sent email!
      let latest = null;
      if (job.shortId) {
        try {
          const rawC = await store.get(`card:${job.shortId}`);
          if (rawC) latest = JSON.parse(rawC);
        } catch {}
      }
      const finalEmail = String(latest?.em || job.email || '').trim();
      if (!finalEmail) continue;
      const finalTo = latest?.to || job.toLine || '';
      const finalTitle = latest?.t || job.title || 'Happy Birthday';
      const finalSub = latest?.sb || job.subtitle || '';
      const finalNote = latest?.sn || job.sendNote || '';
      const finalSign = latest?.s || job.sign || '';
      const finalAge = latest?.age || job.age || '24';
      const finalDate = latest?.dt || job.birthdayDate || today;

      const html = buildBirthdayEmailHtml({
        toLine: finalTo,
        title: finalTitle,
        subtitle: finalSub,
        sendNote: finalNote,
        sign: finalSign,
        birthdayDate: finalDate,
        age: finalAge,
        cardUrl: job.cardUrl,
        isTest: false
      });
      const res = await sendResendEmail(context.env, {
        to: finalEmail,
        subject: `🎂 生日快乐！${finalTo}的专属零点惊喜已送达 ✨`,
        html
      });
      if (res.ok) {
        sent += 1;
        const sentAt = Date.now();
        const expireAt = sentAt + 24 * 3600 * 1000;
        const metaStr = JSON.stringify({ orderId: job.orderId || '', to: finalEmail, dt: finalDate, at: sentAt, expireAt, mode: 'cron' });
        await store.put(`mailsent:${job.shortId}`, metaStr);
        if (job.orderId) {
          await store.put(`mailsent_order:${job.orderId}`, metaStr);
          try {
            const rawO = await store.get(`xhs_order:${job.orderId}`);
            if (rawO) {
              const om = JSON.parse(rawO);
              om.emailSent = true;
              om.emailSentAt = sentAt;
              om.emailExpireAt = expireAt;
              await store.put(`xhs_order:${job.orderId}`, JSON.stringify(om));
            }
          } catch {}
        }
      } else {
        remaining.push(job);
      }
    }
    if (remaining.length) await store.put(queueKey, JSON.stringify(remaining));
    else await store.del(queueKey);

    return jsonResp({ ok: true, date: today, sent, pending: remaining.length });
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'cron_error') }, 500);
  }
}

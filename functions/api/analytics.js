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

    let whitelist = {};
    try {
      const raw = await store.get('orders:whitelist');
      if (raw) whitelist = JSON.parse(raw) || {};
    } catch {}

    return jsonResp({
      ok: true,
      storage: store.backend,
      today: getBeijingDateStr(0),
      daily,
      feedbacks,
      likes,
      recent,
      devices,
      orders,
      orderSettings,
      revokedMap,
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

    return jsonResp({ ok: false, reason: 'UNKNOWN_ACTION' }, 400);
  } catch (e) {
    return jsonResp({ ok: false, error: String(e?.message || 'analytics_post_error') }, 500);
  }
}

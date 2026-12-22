// ============================================================
// STORYBOOK MEMBERSHIP & FEEDBACK ENGINE · 纸上花园 3D 绘本专属权限引擎
// 商业策略（绘本独立上线版）：
//   1. 前 3 册（Lv.1-01 / Lv.1-02 / Lv.1-03）永久免费完整试玩，第 4 册起锁定 🔒
//   2. 四档阶梯定价（含会员制 + 早鸟永久买断）：
//      - ONE  · 单册永久买断 ¥2.9（点击哪册永久绑定哪册，支持逐册叠加）
//      - M30  · 月度试用会员 ¥9.9 / 30 天（到期服务端自动锁回，防篡改手机时间）
//      - Y365 · 年度畅读会员 ¥29.9 / 365 天（含一年内所有上新）
//      - LIFE · 永久买断 ¥39.9（早鸟价·前 100 单，后续恢复 ¥59.9，含后续全部上新绘本！）
//   3. 每枚激活码自动绑定最多 2 台家庭常用设备（如手机 + iPad），防朋友圈扩散
// ============================================================

const STORAGE_KEY  = 'paper_story_pass_v2';
const ITEMS_KEY    = 'paper_story_items_v2';
const DEVICE_KEY   = 'paper_atelier_did_v1';
const LIKE_KEY     = 'paper_atelier_likes_v1';
const SEEN_UPD_KEY = 'paper_story_seen_upd_v2';
const CODE_SALT    = 'PA2026#K8M';
const API_ORIGIN   = (typeof location !== 'undefined' && location.hostname.endsWith('.github.io')) ? 'https://paper-garden-3d.edgeone.dev' : '';

export const TIER_SPECS = {
  ONE:   { name: '单册 3D 绘本永久买断',               price: '¥2.9',    days: 0,   scopes: ['single'],    badge: '单册买断' },
  M30:   { name: '月会员（30 天畅读全部 50 册）',       price: '¥9.9',    days: 30,  scopes: ['*', 'story'], badge: '👑 月会员' },
  Y365:  { name: '年会员（365 天含期内上新）',          price: '¥29.9',   days: 365, scopes: ['*', 'story'], badge: '👑 年会员' },
  LIFE:  { name: '永久会员（早鸟买断 · 含后续全部上新）', price: '¥39.9',  days: 0,   scopes: ['*', 'story'], badge: '👑 永久会员' },
  ADMIN: { name: '主理人全站管理权限（不限设备）',       price: '内部专用', days: 0,   scopes: ['*', 'story'], badge: '👑 主理人专属' },
  // 向下兼容旧版前缀
  P50:   { name: '3D 绘本 50 册永久买断',              price: '¥39.9',   days: 0,   scopes: ['story'],      badge: '👑 永久会员' },
  H180:  { name: '半年会员',                           price: '¥19.9',   days: 180, scopes: ['story'],      badge: '👑 半年会员' }
};

export function computeChecksum(prefix, body) {
  const str = `${prefix}-${body}-${CODE_SALT}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return alphabet[h % alphabet.length] + alphabet[Math.floor(h / alphabet.length) % alphabet.length];
}

export function validateCodeSyntax(raw) {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const parts = code.split('-');
  if (parts.length !== 3) return null;
  const [prefix, body, cc] = parts;
  if (!TIER_SPECS[prefix] || body.length < 4 || cc.length !== 2) return null;
  if (computeChecksum(prefix, body) !== cc) return null;
  return { code, prefix, spec: TIER_SPECS[prefix] };
}

function getDeviceId() {
  let did = localStorage.getItem(DEVICE_KEY);
  if (!did) {
    did = 'D' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    localStorage.setItem(DEVICE_KEY, did);
  }
  return did;
}

let cachedServerOffsetMs = 0;
let serverTimeSynced = false;

export function getUnlockedSingleItems() {
  try {
    const raw = localStorage.getItem(ITEMS_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

function saveUnlockedSingleItem(itemKey, meta) {
  const map = getUnlockedSingleItems();
  map[itemKey] = meta;
  localStorage.setItem(ITEMS_KEY, JSON.stringify(map));
}

export async function syncServerTime() {
  try {
    const res = await fetch(`${API_ORIGIN}/api/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: getStoredPass()?.code || '', deviceId: getDeviceId() })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.serverNow) {
        cachedServerOffsetMs = data.serverNow - Date.now();
        serverTimeSynced = true;
      }
      if (data.revoked || data.expired) {
        const cur = getStoredPass();
        if (cur) {
          cur.expired = true;
          cur.expireAt = data.expireAt || cur.expireAt;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cur));
        }
      }
      return data;
    }
  } catch {}

  // 同源 HTTP Date 响应头兜底，防止篡改手机本地时间绕过月卡/年卡到期
  try {
    const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
    const dStr = r.headers.get('Date');
    if (dStr) {
      const srv = Date.parse(dStr);
      if (!Number.isNaN(srv)) {
        cachedServerOffsetMs = srv - Date.now();
        serverTimeSynced = true;
      }
    }
  } catch {}
  return null;
}

export function nowMs() {
  return Date.now() + (serverTimeSynced ? cachedServerOffsetMs : 0);
}

export function getStoredPass() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || !obj.prefix || !TIER_SPECS[obj.prefix]) return null;
    return obj;
  } catch {
    return null;
  }
}

export function getPassStatus() {
  const pass = getStoredPass();
  const singleCount = Object.keys(getUnlockedSingleItems()).length;
  if (!pass) return { active: false, expired: false, pass: null, daysLeft: 0, singleCount };
  const spec = TIER_SPECS[pass.prefix];
  if (!spec.days || spec.days === 0) {
    return { active: true, expired: false, pass, spec, daysLeft: Infinity, singleCount };
  }
  const remMs = (pass.expireAt || 0) - nowMs();
  if (remMs <= 0 || pass.expired) {
    return { active: false, expired: true, pass, spec, daysLeft: 0, singleCount };
  }
  return { active: true, expired: false, pass, spec, daysLeft: Math.ceil(remMs / 86400000), singleCount };
}

const FREE_ITEM_KEYS = new Set(['story:carousel', 'story:fireplace', 'story:cottage']);

export function canAccessItem(moduleKey, index, subTier = null, itemKey = null) {
  if (itemKey && FREE_ITEM_KEYS.has(itemKey)) return true;
  if (!itemKey && index < 3) return true;
  if (itemKey) {
    const singles = getUnlockedSingleItems();
    if (singles[itemKey]) return true;
  }
  const st = getPassStatus();
  if (!st.active || !st.spec) return false;
  const scopes = st.spec.scopes || [];
  if (scopes.includes('*') || scopes.includes(moduleKey)) return true;
  if (subTier && scopes.includes(`${moduleKey}:${subTier}`)) return true;
  return false;
}

export async function redeemCode(rawInput, familyName = '', targetItem = null) {
  const parsed = validateCodeSyntax(rawInput);
  if (!parsed) {
    return { ok: false, message: '激活码格式不对哦，请核对自动发货消息中的完整卡密（如 ONE- / M30- / Y365- / LIFE-）。' };
  }
  const did = getDeviceId();
  const cleanFamily = String(familyName || '').trim().slice(0, 10);
  const isSingle = parsed.prefix === 'ONE';
  const reqItemKey = targetItem?.itemKey || '';
  const reqItemLabel = targetItem?.itemLabel || '';

  try {
    const res = await fetch(`${API_ORIGIN}/api/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: parsed.code, deviceId: did, itemKey: reqItemKey, itemLabel: reqItemLabel })
    });
    if (res.ok) {
      const data = await res.json();
      if (!data.ok) return { ok: false, message: data.message || '激活失败，请检查激活码状态。' };
      if (isSingle) {
        const boundKey = data.boundItemKey || reqItemKey;
        const boundLabel = data.boundItemLabel || reqItemLabel || boundKey;
        if (!boundKey) {
          return { ok: false, message: '请先点开您想解锁的那一册 🔒 绘本，再输入 ¥2.9 单册激活码即可永久解锁该册！' };
        }
        saveUnlockedSingleItem(boundKey, {
          code: parsed.code,
          itemLabel: boundLabel,
          familyName: cleanFamily,
          activatedAt: data.activatedAt || nowMs()
        });
        return { ok: true, isSingle: true, boundItemKey: boundKey, spec: parsed.spec, message: `已永久解锁单册「${boundLabel}」！` };
      }
      const record = {
        code: parsed.code,
        prefix: parsed.prefix,
        familyName: cleanFamily,
        activatedAt: data.activatedAt,
        expireAt: data.expireAt,
        expired: false
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      const tip = parsed.spec.days > 0 ? `有效期 ${parsed.spec.days} 天，畅读全部 50 册 3D 绘本！` : '已永久解锁全部 50 册 3D 绘本 + 后续全部上新！';
      return { ok: true, spec: parsed.spec, record, message: `激活成功：${parsed.spec.name}（${tip}）` };
    }
  } catch {}

  await syncServerTime();
  const cur = nowMs();
  if (isSingle) {
    if (!reqItemKey) {
      return { ok: false, message: '请先点开您想解锁的那一册 🔒 绘本，再输入 ¥2.9 单册激活码即可永久解锁该册！' };
    }
    const singles = getUnlockedSingleItems();
    const alreadyUsed = Object.entries(singles).find(([, v]) => v?.code === parsed.code);
    if (alreadyUsed && alreadyUsed[0] !== reqItemKey) {
      return { ok: false, message: `该 ¥2.9 单册码已绑定给「${alreadyUsed[1].itemLabel || alreadyUsed[0]}」，不能重复解锁其他册哦～` };
    }
    saveUnlockedSingleItem(reqItemKey, {
      code: parsed.code,
      itemLabel: reqItemLabel || reqItemKey,
      familyName: cleanFamily,
      activatedAt: cur
    });
    return { ok: true, isSingle: true, boundItemKey: reqItemKey, spec: parsed.spec, message: `已永久解锁单册「${reqItemLabel || reqItemKey}」！` };
  }

  const existing = getStoredPass();
  let activatedAt = cur;
  let expireAt = parsed.spec.days > 0 ? cur + parsed.spec.days * 86400000 : 0;
  if (existing && existing.code === parsed.code && existing.expireAt) {
    activatedAt = existing.activatedAt;
    expireAt = existing.expireAt;
    if (parsed.spec.days > 0 && cur >= expireAt) {
      return { ok: false, message: '该会员激活码已到期，欢迎续费或趁早鸟价 ¥39.9 永久买断！' };
    }
  }
  const record = { code: parsed.code, prefix: parsed.prefix, familyName: cleanFamily, activatedAt, expireAt, expired: false };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  const tip = parsed.spec.days > 0 ? `有效期 ${parsed.spec.days} 天` : '永久有效含后续全部上新';
  return { ok: true, spec: parsed.spec, record, message: `激活成功：${parsed.spec.name}（${tip}）！` };
}

function injectStyles() {
  if (document.getElementById('pa-commercial-css')) return;
  const s = document.createElement('style');
  s.id = 'pa-commercial-css';
  s.textContent = `
    .pa-modal-bg{position:fixed;inset:0;background:rgba(28,22,17,.52);backdrop-filter:blur(8px);z-index:9990;display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
    .pa-modal{background:#FFFDF9;border:1px solid #E3D8C6;border-radius:24px;max-width:540px;width:100%;max-height:92dvh;overflow-y:auto;padding:20px 18px;box-shadow:0 24px 60px rgba(28,22,17,.22);color:#2B231C;position:relative}
    .pa-close{position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;border:1px solid #DDD1BE;background:#FAF6EE;color:#5D5348;cursor:pointer;font-size:16px;font-weight:700}
    .pa-kicker{font-family:Georgia,serif;font-size:10.5px;letter-spacing:1.8px;color:#B88B4A;font-weight:800}
    .pa-title{font-family:Georgia,"Songti SC",serif;font-size:19px;margin:4px 0 6px;color:#1D4536}
    .pa-sub{font-size:12.5px;color:#6D6155;line-height:1.55}
    .pa-expired-alert{margin-top:8px;padding:8px 11px;border-radius:11px;background:#FFF3E0;border:1px solid #E4AF6A;color:#9A5216;font-size:12px;font-weight:700}
    .pa-tiers{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0}
    .pa-tier{border:1.5px solid #E3D8C6;border-radius:15px;padding:11px 11px;background:#FAF7F1;display:flex;flex-direction:column;gap:4px;cursor:pointer;text-align:left;transition:all .16s ease;position:relative}
    .pa-tier:hover{border-color:#B88B4A;transform:translateY(-1px)}
    .pa-tier.selected{background:#F1F8F3;border:2px solid #1D4536;box-shadow:0 8px 20px rgba(29,69,54,.15)}
    .pa-tier.hot:not(.selected){background:#FFFDF4;border-color:#D8B072}
    .pa-tier-check{position:absolute;top:9px;right:10px;font-size:10.5px;font-weight:800;color:#FFFDF8;background:#1D4536;padding:1px 7px;border-radius:999px;display:none}
    .pa-tier.selected .pa-tier-check{display:inline-block}
    .pa-sel-tip{font-size:12px;font-weight:700;color:#1D4536;background:#EEF6F0;border:1px solid #B7D9C1;border-radius:10px;padding:7px 10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .pa-reset-btn{border:1px solid #D5C7B2;background:#FAF6EE;color:#6E5F50;padding:5px 10px;border-radius:8px;font-size:11.5px;font-weight:700;cursor:pointer;margin-top:8px}
    .pa-tier-top{display:flex;justify-content:space-between;align-items:baseline;gap:4px}
    .pa-tier strong{font-size:13px;color:#241D18}
    .pa-price{font-family:Georgia,serif;font-size:19px;font-weight:800;color:#B54334;white-space:nowrap}
    .pa-orig{font-size:11px;color:#9A8B7A;text-decoration:line-through;margin-left:3px;font-weight:500}
    .pa-tier small{font-size:11px;color:#6A5E52;line-height:1.45}
    .pa-hot-badge{display:inline-block;align-self:flex-start;background:#B54334;color:#FFFDF8;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px}
    .pa-buyout-note{font-size:11.5px;color:#4B4035;background:#EEF5F0;border-radius:12px;padding:9px 11px;line-height:1.6;margin-bottom:11px}
    .pa-code-row{display:flex;gap:8px;margin-top:0}
    .pa-code-input{flex:1;padding:10px 12px;border:1.5px solid #CDBEA7;border-radius:12px;font-size:13.5px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;background:#FFFFFF;color:#241D18}
    .pa-code-btn{border:none;background:#1D4536;color:#FFFDF8;padding:0 16px;border-radius:12px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
    .pa-msg{margin-top:8px;font-size:12px;font-weight:700;min-height:18px}
    .pa-msg.ok{color:#1D6B42}
    .pa-msg.err{color:#B54334}

    .pa-upd-btn{position:relative;border:1px solid rgba(184,139,74,.45);background:#FFFDF8;color:#2E251E;padding:6px 11px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px}
    .pa-upd-dot{width:7px;height:7px;border-radius:50%;background:#D9483B;box-shadow:0 0 0 3px rgba(217,72,59,.22);display:inline-block}
    .pa-upd-list{display:grid;gap:10px;margin-top:12px}
    .pa-upd-item{border:1px solid #E6DCCB;background:#FAF7F1;border-radius:14px;padding:12px}
    .pa-upd-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#8A5D1F;font-weight:700;margin-bottom:4px}

    .pa-fb-wrap{position:fixed;right:14px;bottom:12px;z-index:9900;display:flex;gap:6px;align-items:center;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
    .pa-fb-btn{border:1px solid rgba(194,150,86,.5);background:rgba(255,253,248,.94);backdrop-filter:blur(10px);color:#2E251E;padding:6px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;box-shadow:0 8px 22px rgba(48,36,24,.12)}
    .pa-fb-btn.liked{background:#1D4536;color:#FFFDF8;border-color:#1D4536}
    .pa-fb-pop{position:fixed;right:14px;bottom:52px;z-index:9910;width:min(320px,calc(100vw - 24px));background:#FFFDF9;border:1px solid #DFD2BE;border-radius:18px;padding:14px;box-shadow:0 16px 40px rgba(34,26,20,.18)}
    .pa-fb-pop textarea{width:100%;height:72px;border:1px solid #D4C5AE;border-radius:10px;padding:8px 10px;font-size:12.5px;resize:none;margin:8px 0;font-family:inherit}
    @media (max-width:480px){.pa-tiers{grid-template-columns:1fr}}
  `;
  document.head.appendChild(s);
}

export function openUnlockModal({ reason = '', itemKey = '', itemLabel = '', onUnlocked } = {}) {
  injectStyles();
  const old = document.getElementById('paUnlockModal');
  if (old) old.remove();

  const st = getPassStatus();
  const hasPurchased = st.active || st.singleCount > 0;
  const targetHint = st.active
    ? `您当前已激活 <b>「${st.spec.name}」</b>${st.daysLeft === Infinity ? '（永久有效，含后续全部上新）' : `（剩余 ${st.daysLeft} 天）`}，全部 50 册 3D 绘本均可直接畅读！如需升级或更换新卡密可在下方输入：`
    : itemLabel
      ? (hasPurchased
          ? `当前点击：<b>「${itemLabel}」</b>，可按需单册买断或升级全套会员/永久买断：`
          : `当前点击：<b>「${itemLabel}」</b>（已开放 3 册免费试用，其余 47 册按需解锁）：`)
      : (hasPurchased
          ? '您已解锁部分绘本，可继续单册叠加或一键升级全套 50 册永久买断：'
          : (reason || '已开放 3 册 3D 立体双语绘本免费试玩，满意后可按需选择单册、会员或早鸟永久买断：'));

  const bg = document.createElement('div');
  bg.id = 'paUnlockModal';
  bg.className = 'pa-modal-bg';
  bg.innerHTML = `
    <div class="pa-modal" role="dialog" aria-modal="true">
      <button type="button" class="pa-close" id="paCloseBtn" aria-label="关闭">×</button>
      <div class="pa-kicker">PAPER GARDEN · 3D BILINGUAL POP-UP BOOKS</div>
      <h3 class="pa-title">解锁全部 50 册 3D 立体双语绘本</h3>
      <p class="pa-sub">${targetHint}</p>
      ${st.expired ? `<div class="pa-expired-alert">您之前的会员已到期，已自动切回前 3 册免费试用。可续费或直接升级早鸟永久买断！</div>` : ''}
      <div class="pa-tiers" id="paTierGrid">
        <button type="button" class="pa-tier" data-tier="ONE">
          <span class="pa-tier-check">✓ 已选</span>
          <div class="pa-tier-top"><strong>单册买断</strong><span class="pa-price">¥2.9</span></div>
          <small>${itemLabel ? `永久解锁「${itemLabel}」这一册，对应 ONE- 激活码` : '点选任意 1 册锁定绘本永久解锁，对应 ONE- 激活码'}</small>
        </button>
        <button type="button" class="pa-tier" data-tier="M30">
          <span class="pa-tier-check">✓ 已选</span>
          <div class="pa-tier-top"><strong>月度试用</strong><span class="pa-price">¥9.9<span style="font-size:11px;font-weight:600;color:#786B5E;">/月</span></span></div>
          <small>30 天畅读全部 50 册 + 点读拼写 + 3D 动图，对应 M30- 激活码</small>
        </button>
        <button type="button" class="pa-tier" data-tier="Y365">
          <span class="pa-tier-check">✓ 已选</span>
          <div class="pa-tier-top"><strong>年度畅读</strong><span class="pa-price">¥29.9<span style="font-size:11px;font-weight:600;color:#786B5E;">/年</span></span></div>
          <small>365 天畅读全部 50 册 + 年内持续上新，对应 Y365- 激活码</small>
        </button>
        <button type="button" class="pa-tier hot selected" data-tier="LIFE">
          <span class="pa-tier-check">✓ 已选</span>
          <span class="pa-hot-badge">前 100 单早鸟特惠 · 含后续全部上新</span>
          <div class="pa-tier-top"><strong>永久买断</strong><span class="pa-price">¥39.9<span class="pa-orig">¥59.9</span></span></div>
          <small>一次性买断全部 50 册 + <b>后续全部上新免费畅读</b>，对应 LIFE- 激活码</small>
        </button>
      </div>
      <div class="pa-sel-tip" id="paSelTip">
        <span>当前选中：<strong>永久买断 ¥39.9（早鸟价）</strong></span>
        <span>卡密格式：<code>LIFE-XXXXXX-XX</code></span>
      </div>
      <div class="pa-buyout-note">
        <strong>下单与使用须知：</strong><br/>
        1. <b>虚拟数字产品，一经售卖发出卡密，概不退换货</b>；<br/>
        2. 单枚激活码支持同时绑定 <b>2 台常用设备</b>（如手机 + iPad），随时随地自由切换使用；<br/>
        3. 建议添加到手机桌面或微信收藏，永久买断用户后续上新自动同步。
      </div>
      <div style="display:grid;gap:7px;">
        <input type="text" id="paFamilyInput" class="pa-code-input" style="font-size:12.5px;text-transform:none;letter-spacing:0;padding:8px 11px;" maxlength="10" placeholder="选填：宝宝/家庭署名（如 糖豆一家，激活后展示在顶部）" />
        <div class="pa-code-row">
          <input type="text" id="paCodeInput" class="pa-code-input" placeholder="输入永久买断激活码（LIFE-XXXXXX-XX）" autocomplete="off" />
          <button type="button" id="paRedeemBtn" class="pa-code-btn">立即激活</button>
        </div>
      </div>
      <div class="pa-msg" id="paCodeMsg"></div>
      ${st.active ? `<button type="button" class="pa-reset-btn" id="paLogoutTestBtn">切换回未激活游客视图（便于测试）</button>` : ''}
    </div>
  `;
  document.body.appendChild(bg);

  const close = () => bg.remove();
  bg.querySelector('#paCloseBtn').addEventListener('click', close);
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });

  const input = bg.querySelector('#paCodeInput');
  const familyInput = bg.querySelector('#paFamilyInput');
  const msgEl = bg.querySelector('#paCodeMsg');
  const btn = bg.querySelector('#paRedeemBtn');
  const selTip = bg.querySelector('#paSelTip');

  const TIER_HINTS = {
    ONE:  { label: '单册买断 ¥2.9',          fmt: 'ONE-XXXXXX-XX',  ph: '输入单册激活码（ONE-XXXXXX-XX）' },
    M30:  { label: '月度试用 ¥9.9 / 月',     fmt: 'M30-XXXXXX-XX',  ph: '输入月度激活码（M30-XXXXXX-XX）' },
    Y365: { label: '年度畅读 ¥29.9 / 年',    fmt: 'Y365-XXXXXX-XX', ph: '输入年度激活码（Y365-XXXXXX-XX）' },
    LIFE: { label: '永久买断 ¥39.9（早鸟）', fmt: 'LIFE-XXXXXX-XX', ph: '输入永久买断激活码（LIFE-XXXXXX-XX）' }
  };

  function selectTier(tierKey) {
    const info = TIER_HINTS[tierKey] || TIER_HINTS.LIFE;
    bg.querySelectorAll('#paTierGrid .pa-tier').forEach(c => {
      c.classList.toggle('selected', c.dataset.tier === tierKey);
    });
    if (selTip) {
      selTip.innerHTML = `<span>当前选中：<strong>${info.label}</strong></span><span>卡密格式：<code>${info.fmt}</code></span>`;
    }
    input.placeholder = info.ph;
  }

  bg.querySelectorAll('#paTierGrid .pa-tier').forEach(card => {
    card.addEventListener('click', () => {
      selectTier(card.dataset.tier);
      input.focus();
    });
  });

  // 如果用户直接输入或粘贴某个前缀的卡密，自动联动高亮对应卡片
  input.addEventListener('input', () => {
    const pre = input.value.trim().toUpperCase().split('-')[0];
    if (TIER_HINTS[pre]) selectTier(pre);
  });

  bg.querySelector('#paLogoutTestBtn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ITEMS_KEY);
    close();
    onUnlocked?.({ ok: true, reset: true });
    location.reload();
  });

  async function submit() {
    btn.disabled = true; btn.textContent = '校验中…';
    const res = await redeemCode(input.value, familyInput?.value || '', { itemKey, itemLabel });
    btn.disabled = false; btn.textContent = '立即激活';
    msgEl.textContent = res.message;
    msgEl.className = 'pa-msg ' + (res.ok ? 'ok' : 'err');
    if (res.ok) {
      setTimeout(() => { close(); onUnlocked?.(res); }, 650);
    }
  }
  btn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  setTimeout(() => input.focus(), 60);
}

export async function mountUpdatesBell(containerEl, basePrefix = './') {
  injectStyles();
  if (!containerEl) return;
  let data = null;
  try {
    const r = await fetch(`${basePrefix}shared/updates.json?t=${Math.floor(Date.now() / 60000)}`);
    if (r.ok) data = await r.json();
  } catch {}
  if (!data || !Array.isArray(data.entries)) return;

  const seenId = localStorage.getItem(SEEN_UPD_KEY) || '';
  const hasNew = data.latestId && data.latestId !== seenId;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pa-upd-btn';
  btn.id = 'paUpdatesBellBtn';
  btn.innerHTML = `${hasNew ? '<span class="pa-upd-dot"></span>' : ''}<span>上新动态</span>`;
  containerEl.prepend(btn);

  btn.addEventListener('click', () => {
    if (data.latestId) localStorage.setItem(SEEN_UPD_KEY, data.latestId);
    btn.querySelector('.pa-upd-dot')?.remove();
    const old = document.getElementById('paUpdatesModal');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'paUpdatesModal';
    bg.className = 'pa-modal-bg';
    bg.innerHTML = `
      <div class="pa-modal" role="dialog" aria-modal="true">
        <button type="button" class="pa-close" id="paUpdClose">×</button>
        <div class="pa-kicker">WHAT'S NEW · 持续上新公告</div>
        <h3 class="pa-title">纸上花园 3D 绘本 · 上新动态</h3>
        <p class="pa-sub">${data.headline || '永久买断用户可自动免费畅读所有后续新增 3D 立体绘本！'}</p>
        <div class="pa-upd-list">
          ${data.entries.map(e => `
            <div class="pa-upd-item">
              <div class="pa-upd-meta"><span>${e.tag || '上新'}</span><span>${e.date || ''}</span></div>
              <strong style="font-size:14px;color:#1D4536;display:block;margin-bottom:4px;">${e.title}</strong>
              <div style="font-size:12.5px;color:#5A4F44;line-height:1.6;">${e.detail}</div>
            </div>
          `).join('')}
        </div>
        <div class="pa-buyout-note" style="margin-top:12px;margin-bottom:0;">
          💡 <strong>小贴士：</strong>将本网址「添加到手机桌面」或「微信收藏」，后续上新每次打开都会自动亮红点提示！
        </div>
      </div>
    `;
    document.body.appendChild(bg);
    bg.querySelector('#paUpdClose').addEventListener('click', () => bg.remove());
    bg.addEventListener('click', (ev) => { if (ev.target === bg) bg.remove(); });
  });
}

export function mountFeedbackWidget({ getItemKey, getItemLabel }) {
  injectStyles();
  if (document.getElementById('paFeedbackWrap')) return;

  const likes = new Set(JSON.parse(localStorage.getItem(LIKE_KEY) || '[]'));
  const wrap = document.createElement('div');
  wrap.id = 'paFeedbackWrap';
  wrap.className = 'pa-fb-wrap';
  wrap.innerHTML = `
    <button type="button" class="pa-fb-btn" id="paLikeBtn">喜欢这册</button>
    <button type="button" class="pa-fb-btn" id="paWishBtn">许愿新绘本</button>
  `;
  document.body.appendChild(wrap);

  const likeBtn = wrap.querySelector('#paLikeBtn');
  const wishBtn = wrap.querySelector('#paWishBtn');

  function syncLikeUI() {
    const key = getItemKey?.() || 'story';
    const isLiked = likes.has(key);
    likeBtn.classList.toggle('liked', isLiked);
    likeBtn.textContent = isLiked ? '已喜欢 ★' : '喜欢这册';
  }
  syncLikeUI();

  likeBtn.addEventListener('click', () => {
    const key = getItemKey?.() || 'story';
    const label = getItemLabel?.() || key;
    if (likes.has(key)) {
      likes.delete(key);
    } else {
      likes.add(key);
      fetch(`${API_ORIGIN}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'like', itemKey: key, itemLabel: label, deviceId: getDeviceId() })
      }).catch(() => {});
    }
    localStorage.setItem(LIKE_KEY, JSON.stringify([...likes]));
    syncLikeUI();
  });

  wishBtn.addEventListener('click', () => {
    const exist = document.getElementById('paFbPop');
    if (exist) { exist.remove(); return; }
    const key = getItemKey?.() || 'story';
    const label = getItemLabel?.() || key;
    const pop = document.createElement('div');
    pop.id = 'paFbPop';
    pop.className = 'pa-fb-pop';
    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:13.5px;color:#1D4536;">想看什么新主题或建议？</strong>
        <button type="button" id="paFbClose" style="border:none;background:none;font-size:16px;cursor:pointer;color:#7C6E60;">×</button>
      </div>
      <div style="font-size:11px;color:#7C6E60;margin-top:2px;">当前绘本：${label}</div>
      <textarea id="paFbText" maxlength="200" placeholder=""></textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span id="paFbStatus" style="font-size:11.5px;color:#1D6B42;font-weight:700;"></span>
        <button type="button" id="paFbSend" class="pa-code-btn" style="padding:7px 14px;font-size:12px;">提交许愿</button>
      </div>
    `;
    document.body.appendChild(pop);
    pop.querySelector('#paFbClose').addEventListener('click', () => pop.remove());
    pop.querySelector('#paFbSend').addEventListener('click', async () => {
      const txt = pop.querySelector('#paFbText').value.trim();
      if (!txt) { pop.querySelector('#paFbStatus').textContent = '写一句话再提交哦～'; return; }
      pop.querySelector('#paFbStatus').textContent = '已收到！优先安排上新';
      try {
        await fetch(`${API_ORIGIN}/api/feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'wish', itemKey: key, itemLabel: label, message: txt, deviceId: getDeviceId() })
        });
      } catch {}
      setTimeout(() => pop.remove(), 900);
    });
  });

  return { refresh: syncLikeUI };
}

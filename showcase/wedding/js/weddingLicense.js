// ============================================================
// ATELIER VOW · 执手婚礼高定自助工坊 · 独立零服务器防伪卡密引擎
// 支持小红书千帆 / 阿奇索 / 闲鱼自动发货：VW9-(全案畅享通卡) / VW1-(单品体验卡)
// ============================================================

const STORAGE_KEY = 'atelier_vow_license_v1';
const LICENSE_SECRET = 'ATELIER_VOW_WEDDING_2026_SECURE';
export const WEDDING_SHOP = {
  brandName: 'ATELIER VOW · 执手婚礼高定自助工坊',
  brandSlogan: '填一次新人信息，5 大婚礼高定视觉与备婚全案一键生成 · 300dpi 直出打印',
  xiaohongshuAccount: '小红书搜：执手婚礼纸品与备婚馆',
  adminPin: '8888',
  demoCode: 'VOW888',
  unlockGuideText: '本工具支持全功能免费排版与预览；导出 300dpi 无水印印刷 PDF（婚礼报纸/迎宾座位图/全套纸品/流程总控表）及生成专属电子请柬链接，请输入小红书店铺自动发放的【执手专属激活码】即可永久畅享（演示体验码：VOW888）。'
};

function fnv1aHash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36).toUpperCase().padStart(6, '0').slice(0, 4);
}

function signCode(prefix, body) {
  return fnv1aHash(`${prefix}|${body}|${LICENSE_SECRET}`);
}

export function generateWeddingCode(type = 'PASS') {
  const prefix = type === 'ONCE' ? 'VW1' : 'VW9';
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let body = '';
  for (let i = 0; i < 6; i++) {
    body += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${body}-${signCode(prefix, body)}`;
}

export function generateWeddingBatchCodes(count = 50, type = 'PASS') {
  const set = new Set();
  let guard = 0;
  while (set.size < count && guard < count * 8) {
    set.add(generateWeddingCode(type));
    guard++;
  }
  return Array.from(set);
}

export function verifyWeddingCode(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (!code) return { valid: false, message: '请输入激活码（体验可填 VOW888）' };
  if (code === WEDDING_SHOP.demoCode.toUpperCase()) {
    return { valid: true, type: 'PASS', remaining: 999, code, message: '✨ 体验畅享码激活成功！全馆 5 大模块 300dpi 无水印导出已开启' };
  }
  const m = code.match(/^(VW9|VW1)-([A-Z0-9]{6})-([A-Z0-9]{4})$/);
  if (!m) return { valid: false, message: '激活码格式有误，正确格式如：VW9-XXXXXX-XXXX' };
  const [, prefix, body, sig] = m;
  if (signCode(prefix, body) !== sig) {
    return { valid: false, message: '激活码校验未通过，请核对小红书自动发货消息中的卡密' };
  }
  if (prefix === 'VW1') {
    return { valid: true, type: 'ONCE', remaining: 3, code, message: '🎫 单品体验卡激活成功（含 3 次高清导出机会，方便试印微调）！' };
  }
  return { valid: true, type: 'PASS', remaining: 999, code, message: '💍 全案畅享通卡激活成功！婚礼全套视觉与备婚全案永久无限次导出' };
}

export function getWeddingUnlockState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlocked: false, type: 'NONE', remaining: 0 };
    const st = JSON.parse(raw);
    if (st.type === 'ONCE' && (!st.remaining || st.remaining <= 0)) {
      return { unlocked: false, type: 'EXPIRED', remaining: 0 };
    }
    return { unlocked: true, ...st };
  } catch {
    return { unlocked: false, type: 'NONE', remaining: 0 };
  }
}

export function activateWeddingLicense(raw) {
  const res = verifyWeddingCode(raw);
  if (res.valid) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      code: res.code,
      type: res.type,
      remaining: res.remaining,
      activatedAt: Date.now()
    }));
  }
  return res;
}

export function activateWeddingAdmin(pin) {
  if (String(pin || '').trim() === WEDDING_SHOP.adminPin) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      code: 'ADMIN-DIRECT',
      type: 'ADMIN',
      remaining: 9999,
      activatedAt: Date.now()
    }));
    return true;
  }
  return false;
}

export function consumeWeddingCredit() {
  const st = getWeddingUnlockState();
  if (!st.unlocked || st.type !== 'ONCE') return;
  const next = Math.max(0, (st.remaining || 1) - 1);
  if (next <= 0) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...st, remaining: next }));
  }
}

export function clearWeddingUnlock() {
  localStorage.removeItem(STORAGE_KEY);
}

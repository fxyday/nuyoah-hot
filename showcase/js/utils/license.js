// ============================================================
// 纯前端零服务器卡密签名、核验与小红书批量发货导出系统
// 支持：单次解锁码 (ONCE-xxxx)、全能畅享套卡 (PASS-xxxx)、店主特权码
// ============================================================

import { SHOP_CONFIG } from '../config.js';

const STORAGE_UNLOCK_KEY = 'liyu_studio_unlock_state_v1';
const STORAGE_USED_ONCE_KEY = 'liyu_studio_used_once_v1';

// FNV-1a 32-bit 签名算法（带密钥盐值，防伪造）
function fnvHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0);
}

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 去除易混淆的 0/O/1/I

function toBase32(num, len) {
  let out = '';
  let v = num >>> 0;
  for (let i = 0; i < len; i++) {
    out = ALPHABET[v % 32] + out;
    v = Math.floor(v / 32);
  }
  return out;
}

function computeSignature(prefix, payload) {
  const raw = `${prefix}|${payload}|${SHOP_CONFIG.licenseSecret}`;
  const h1 = fnvHash(raw);
  const h2 = fnvHash(raw + '#CHECK');
  return toBase32(h1 ^ (h2 >>> 3), 4);
}

/**
 * 生成一张签名卡密
 * @param {'PASS'|'ONCE'} type PASS=无限畅玩通卡, ONCE=单次定制卡
 */
export function generateLicenseCode(type = 'PASS') {
  const prefix = type === 'ONCE' ? 'XY1' : 'XY9';
  let payload = '';
  const randArr = new Uint8Array(6);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(randArr);
  } else {
    for (let i = 0; i < 6; i++) randArr[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < 6; i++) {
    payload += ALPHABET[randArr[i] % 32];
  }
  const sig = computeSignature(prefix, payload);
  // 格式示例: XY9-K7M4P2-8Q3W
  return `${prefix}-${payload}-${sig}`;
}

/**
 * 批量生成卡密列表，供导入小红书自动发货软件（千帆/阿奇索）
 */
export function generateBatchCodes(count = 50, type = 'PASS') {
  const set = new Set();
  while (set.size < count) {
    set.add(generateLicenseCode(type));
  }
  return Array.from(set);
}

/**
 * 校验卡密是否合法
 * @returns {{ valid: boolean, type?: 'ADMIN'|'PASS'|'ONCE', message: string }}
 */
export function verifyLicenseCode(input) {
  if (!input) return { valid: false, message: '请输入心意解锁码' };
  const clean = input.trim().toUpperCase().replace(/\s+/g, '');

  if (clean === SHOP_CONFIG.demoCode.toUpperCase()) {
    return { valid: true, type: 'PASS', code: clean, message: 'VIP 体验通卡验证通过 ✨' };
  }

  const m = clean.match(/^(XY1|XY9)-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})$/);
  if (!m) {
    return { valid: false, message: '解锁码格式不正确，请核对小红书自动发货消息哦' };
  }

  const [, prefix, payload, sig] = m;
  const expected = computeSignature(prefix, payload);
  if (sig !== expected) {
    return { valid: false, message: '解锁码无效或输入有误，请重新核对' };
  }

  if (prefix === 'XY1') {
    const used = getUsedOnceCodes();
    if (used.includes(clean)) {
      return { valid: false, message: '该单次解锁码已在本设备使用过啦' };
    }
    return { valid: true, type: 'ONCE', code: clean, message: '单次定制解锁码验证通过 🎉' };
  }

  return { valid: true, type: 'PASS', code: clean, message: '全能畅享解锁码激活成功 💖' };
}

function getUsedOnceCodes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_USED_ONCE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getUnlockState() {
  if (!SHOP_CONFIG.enableLicenseGate) {
    return { unlocked: true, type: 'FREE', remaining: Infinity };
  }
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_UNLOCK_KEY) || 'null');
    if (!data) return { unlocked: false, type: null, remaining: 0 };
    if (data.type === 'PASS' || data.type === 'ADMIN') {
      return { unlocked: true, type: data.type, code: data.code, remaining: Infinity };
    }
    if (data.type === 'ONCE' && data.remaining > 0) {
      return { unlocked: true, type: 'ONCE', code: data.code, remaining: data.remaining };
    }
    return { unlocked: false, type: null, remaining: 0 };
  } catch {
    return { unlocked: false, type: null, remaining: 0 };
  }
}

export function activateLicense(input) {
  const res = verifyLicenseCode(input);
  if (!res.valid) return res;

  if (res.type === 'ONCE') {
    localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify({
      type: 'ONCE',
      code: res.code,
      remaining: 2 // 单次卡赠送 2 次高清导出容错（防手滑改错字，买家体验极好！）
    }));
  } else {
    localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify({
      type: res.type,
      code: res.code,
      remaining: 999999
    }));
  }
  return res;
}

export function activateAdminMode(pin) {
  if (String(pin).trim() === String(SHOP_CONFIG.adminPin)) {
    localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify({
      type: 'ADMIN',
      code: 'ADMIN-MASTER',
      remaining: 999999
    }));
    return true;
  }
  return false;
}

export function consumeExportCredit() {
  if (!SHOP_CONFIG.enableLicenseGate) return true;
  const st = getUnlockState();
  if (!st.unlocked) return false;
  if (st.type === 'ONCE') {
    const next = st.remaining - 1;
    if (next <= 0) {
      const used = getUsedOnceCodes();
      if (st.code && !used.includes(st.code)) {
        used.push(st.code);
        localStorage.setItem(STORAGE_USED_ONCE_KEY, JSON.stringify(used));
      }
      localStorage.removeItem(STORAGE_UNLOCK_KEY);
    } else {
      localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify({
        type: 'ONCE',
        code: st.code,
        remaining: next
      }));
    }
  }
  return true;
}

export function clearUnlockState() {
  localStorage.removeItem(STORAGE_UNLOCK_KEY);
}

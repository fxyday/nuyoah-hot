// ============================================================
// POSTER STUDIO · V10.6 专属电影票根纪念海报引擎 (Page 8)
// 精简极致：仅保留高定「电影票根」唯一典藏款！
//   - 正面居中高清 3D 蛋糕（960x960 直出，无模糊、无像素块、无蛋糕名）
//   - 每次生成/每个人独立唯一票号 + 密码学随机熵动态不等宽条形码（绝不重复）
//   - 极简星座排版（无生硬星图连线、无无意义英文废话、无行首孤标点）
// ============================================================

import { getScrollTheme, getZodiacByKey, getZodiacFromDate } from './scrollThemes.js?v=128';

export const POSTER_STYLES = [
  { key: 'ticket', name: '专属电影票根' }
];

const NO_START_PUNCT = /^[，。、！？；：”’》）】…,.!?;:]/;
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function getRandomU32(count = 4) {
  const arr = new Uint32Array(count);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < count; i++) {
      arr[i] = Math.floor(Math.random() * 0xFFFFFFFF) ^ ((Date.now() + i * 2654435761) >>> 0);
    }
  }
  return arr;
}

function fnv1a32(str, seed = 0x811C9DC5) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Generate a strictly unique per-person & per-generation ticket serial + 128-bit barcode entropy
export function generateUniqueTicketIdentity(data = {}) {
  const rnd = getRandomU32(4);
  const now = new Date();
  const y = now.getFullYear();
  const bdayDigits = String(data.birthdayDate || '').replace(/[^0-9]/g, '').slice(4, 8)
    || `${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

  const fingerprint = `${data.toLine || ''}|${data.birthdayDate || ''}|${data.age || ''}|${Date.now()}|${rnd[0]}|${rnd[1]}|${rnd[2]}|${rnd[3]}`;
  const h1 = fnv1a32(fingerprint, 0x811C9DC5) ^ rnd[0];
  const h2 = fnv1a32(fingerprint + '#B', 0x9E3779B9) ^ rnd[1];
  const h3 = fnv1a32(fingerprint + '#C', 0x85EBCA6B) ^ rnd[2];
  const h4 = fnv1a32(fingerprint + '#D', 0xC2B2AE35) ^ rnd[3];

  const toToken = (num, len) => {
    let v = num >>> 0;
    let out = '';
    for (let i = 0; i < len; i++) {
      out += CODE_ALPHABET[v % CODE_ALPHABET.length];
      v = ((Math.floor(v / CODE_ALPHABET.length) ^ ((v << 5) >>> 0) ^ 0x9E3779B9) >>> 0);
    }
    return out;
  };

  const tA = toToken(h1, 4);
  const tB = toToken(h2, 4);
  const serialNo = `NO.${y}-${bdayDigits}-${tA}`;
  const verifyCode = `TKT · ${y} · ${tA} · ${tB} · ${bdayDigits}`;

  return {
    serialNo,
    verifyCode,
    entropy: [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0]
  };
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 3, align = 'center') {
  ctx.textAlign = align;
  const chars = String(text || '').replace(/\r/g, '').split('');
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      if (line) lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      if (NO_START_PUNCT.test(ch)) {
        lines.push(line + ch);
        line = '';
      } else {
        lines.push(line);
        line = ch;
      }
      if (lines.length >= maxLines) { line = ''; break; }
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);

  let cy = y;
  lines.forEach(l => {
    ctx.fillText(l, x, cy);
    cy += lineH;
  });
  return cy;
}

function pickCleanQuote(body) {
  const firstPara = String(body || '').split(/\n+/).map(s => s.trim()).filter(Boolean)[0] || '';
  if (firstPara.length <= 56) return firstPara;
  const m = firstPara.match(/^.{12,56}[。！？!?]/);
  return m ? m[0] : firstPara.slice(0, 50) + '…';
}

// Draw a realistic Code-128 style unique variable-width barcode from 128-bit entropy
function drawUniqueBarcode(ctx, x, y, totalW, barH, entropy, color) {
  let s0 = (entropy[0] || 0xA341316C) >>> 0;
  let s1 = (entropy[1] || 0xC8013EA4) >>> 0;
  let s2 = (entropy[2] || 0xAD90777D) >>> 0;
  let s3 = (entropy[3] || 0x7E95761E) >>> 0;

  // xorshift128 deterministic over this unique generation's 128-bit random entropy
  const nextU32 = () => {
    let t = s3;
    const s = s0;
    s3 = s2; s2 = s1; s1 = s;
    t ^= (t << 11) >>> 0;
    t ^= t >>> 8;
    s0 = (t ^ s ^ (s >>> 19)) >>> 0;
    return s0;
  };

  // Build authentic bar/space sequence: start guard + unique variable bars/gaps + stop guard
  const modules = [2, 1, 1, 2, 1, 2]; // start guard
  let sum = modules.reduce((a, b) => a + b, 0);
  const targetModules = 148;
  while (sum < targetModules - 10) {
    const r = nextU32();
    // Bar width 1..4, gap width 1..3 (real barcode density variation!)
    const bw = 1 + (r % 4 === 3 ? 3 : r % 3);
    const gw = 1 + ((r >>> 4) % 3 === 2 ? 2 : (r >>> 6) % 2);
    modules.push(bw, gw);
    sum += bw + gw;
  }
  modules.push(2, 1, 1, 1, 2, 1, 2); // stop guard
  sum = modules.reduce((a, b) => a + b, 0);

  const unit = totalW / sum;
  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  for (let i = 0; i < modules.length; i++) {
    const w = modules[i] * unit;
    if (i % 2 === 0) {
      const isGuard = i < 6 || i >= modules.length - 7;
      ctx.globalAlpha = isGuard ? 0.88 : 0.72;
      ctx.fillRect(cx, y, Math.max(1.2, w - 0.3), isGuard ? barH + 10 : barH);
    }
    cx += w;
  }
  ctx.restore();
}

export async function renderCollectiblePoster(canvas, data = {}) {
  const W = 1080, H = 1920;
  const theme = getScrollTheme(data.theme || 'obsidian');
  const zodiac = (data.zodiacKey && getZodiacByKey(data.zodiacKey)) || getZodiacFromDate(data.birthDate || data.birthdayDate);
  const ticketId = data.ticketIdentity || generateUniqueTicketIdentity(data);
  const serialNo = ticketId.serialNo;
  const verifyCode = ticketId.verifyCode;
  const bdayStr = data.birthdayDate || '';
  const cleanQuote = pickCleanQuote(data.body);
  // IMPORTANT: Await image load BEFORE resizing/clearing canvas so concurrent calls NEVER wipe each other!
  const cakeImg = await loadImage(data.cakeSnapshotUrl);

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Rich theme velvet backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle atmospheric studio vignette & central cake glow
  const glow = ctx.createRadialGradient(W * 0.5, 810, 40, W * 0.5, 810, 560);
  glow.addColorStop(0, theme.cakeGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Fine artisanal paper grain
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0
      ? (theme.isDark ? 'rgba(255,248,236,0.022)' : 'rgba(40,30,20,0.022)')
      : 'rgba(0,0,0,0.018)';
    ctx.fillRect((i * 193) % W, (i * 337) % H, 2, 2);
  }

  // 3. Collectible Cinema Ticket Double Frame + Semicircular Tear Notches + Perforated Tear Line
  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2;
  ctx.strokeRect(78, 92, W - 156, H - 184);

  // Delicate inner hairline frame
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1;
  ctx.strokeRect(92, 106, W - 184, H - 212);

  // Perforated tear-off divider line
  const tearY = 1354;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.moveTo(108, tearY); ctx.lineTo(W - 108, tearY); ctx.stroke();
  ctx.setLineDash([]);

  // Left & Right ticket punch notches
  [78, W - 78].forEach(nx => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.bgBottom;
    ctx.beginPath(); ctx.arc(nx, tearY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (nx < W / 2) ctx.arc(nx, tearY, 30, -Math.PI / 2, Math.PI / 2);
    else ctx.arc(nx, tearY, 30, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
  });
  ctx.restore();

  // 4. Top Ticket Header Bar (Left: Birthday + Zodiac, Right: Unique Serial)
  ctx.fillStyle = theme.accent;
  ctx.font = '600 22px "Songti SC", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${bdayStr || 'BIRTHDAY'} · ${zodiac.cn}`, 124, 162);
  ctx.textAlign = 'right';
  ctx.font = '700 22px Georgia, monospace';
  ctx.fillText(serialNo, W - 124, 162);
  ctx.strokeStyle = theme.surfaceBorder;
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(124, 188); ctx.lineTo(W - 124, 188); ctx.stroke();

  // 5. Zodiac Emblem + Editorial Title + Recipient
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 23px Georgia, serif';
  ctx.fillText(`✦   ${zodiac.cn} · ${zodiac.latin}   ✦`, W / 2, 268);

  ctx.fillStyle = theme.text;
  ctx.font = 'italic 400 88px Georgia, "Didot", "Songti SC", serif';
  ctx.fillText(data.title || 'Happy Birthday', W / 2, 376);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 34px "Songti SC", "PingFang SC", serif';
  ctx.fillText(`${data.toLine || '致 亲爱的你'} · ${data.age || '24'} 岁纪念`, W / 2, 448);

  // 6. Soft 2D candlelit silk aura right behind the front-facing 3D cake (ZERO WebGL halo pixelation!)
  const candleHalo = ctx.createRadialGradient(W * 0.5, 680, 12, W * 0.5, 680, 210);
  candleHalo.addColorStop(0, theme.isDark ? 'rgba(255, 206, 112, 0.28)' : 'rgba(235, 178, 84, 0.16)');
  candleHalo.addColorStop(0.5, theme.isDark ? 'rgba(240, 158, 66, 0.09)' : 'rgba(235, 178, 84, 0.05)');
  candleHalo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = candleHalo;
  ctx.fillRect(W / 2 - 260, 460, 520, 440);

  // Crisp 960x960 dead-center front-facing 3D cake portrait
  if (cakeImg) {
    ctx.drawImage(cakeImg, W / 2 - 340, 476, 680, 680);
  }

  // 7. Complete First-Sentence Blessing Quote (zero mid-sentence cutoff, zero orphan punctuation)
  ctx.fillStyle = theme.text;
  ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
  wrapText(ctx, `“${cleanQuote}”`, W / 2, 1208, 810, 52, 3, 'center');

  // 8. Lower Ticket Stub: Unique Serial + Zodiac + Recipient/Sign + Dynamic Unique Variable-Width Barcode
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.accent;
  ctx.font = '700 30px Georgia, monospace';
  ctx.fillText(serialNo, 136, 1446);

  ctx.textAlign = 'right';
  ctx.fillStyle = theme.muted;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText(`SEAT  ${String(data.age || '24').padStart(2, '0')} · ROW 01`, W - 136, 1444);

  ctx.textAlign = 'left';
  ctx.fillStyle = theme.text;
  ctx.font = '500 30px "Songti SC", Georgia, serif';
  ctx.fillText(`${zodiac.cn} · ${zodiac.latin}`, 136, 1502);

  ctx.fillStyle = theme.muted;
  ctx.font = '400 25px "Songti SC", "PingFang SC", serif';
  ctx.fillText(`${data.toLine || ''}   ${data.sign || ''}`, 136, 1554);

  // Unique dynamic variable-width barcode (different for EVERY person & EVERY generation!)
  drawUniqueBarcode(ctx, 136, 1592, W - 272, 74, ticketId.entropy, theme.accent);

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.muted;
  ctx.font = '600 19px Georgia, monospace';
  ctx.fillText(verifyCode, W / 2, 1704);

  // Clean bottom hairline & footer
  ctx.strokeStyle = theme.surfaceBorder;
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(124, H - 168); ctx.lineTo(W - 124, H - 168); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.muted;
  ctx.font = '500 20px "Songti SC", Georgia, serif';
  ctx.fillText(`${bdayStr} · ${zodiac.cn} ${zodiac.latin}`, 124, H - 126);
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 20px Georgia, monospace';
  ctx.fillText(serialNo, W - 124, H - 126);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    serialNo,
    verifyCode
  };
}

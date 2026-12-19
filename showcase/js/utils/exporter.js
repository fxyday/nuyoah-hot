// ============================================================
// 纯前端零依赖导出引擎：
// 1. 真 300dpi 印刷级 PDF 二进制封装器（精确 A4 / A3 / 50x70cm 毫米尺寸）
// 2. UTF-8 URL-safe 贺卡分享链接编码/解码器
// 3. 零依赖 ISO/IEC 18004 二维码矩阵渲染与仪式感分享海报生成器
// ============================================================

import { SHOP_CONFIG } from '../config.js';

// 纸张物理尺寸规格（300 DPI 像素 & PDF Point 72pt/inch）
export const PAPER_SPECS = {
  A4: {
    id: 'A4',
    name: 'A4 标准礼盒纸',
    desc: '首饰、口红、手机盒 (21×29.7cm)',
    widthMm: 210,
    heightMm: 297,
    pxWidth: 2480,
    pxHeight: 3508,
    ptWidth: 595.28,
    ptHeight: 841.89
  },
  A3: {
    id: 'A3',
    name: 'A3 中大礼盒纸',
    desc: '书籍、香水、马克杯 (29.7×42cm)',
    widthMm: 297,
    heightMm: 420,
    pxWidth: 3508,
    pxHeight: 4961,
    ptWidth: 841.89,
    ptHeight: 1190.55
  },
  B2: {
    id: 'B2',
    name: '50×70 特大包装纸',
    desc: '鞋盒、乐高、大花束 (50×70cm)',
    widthMm: 500,
    heightMm: 700,
    pxWidth: 3543, // 180dpi+ 兼顾所有手机内存上限与超清写真机打印
    pxHeight: 4961,
    ptWidth: 1417.32,
    ptHeight: 1984.25
  }
};

function base64ToUint8Array(base64) {
  const bin = atob(base64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * 将 Canvas 直接封装为标准 PDF 1.4 文件（内嵌高质量 JPEG 流，物理尺寸精确到 0.01mm）
 */
export function canvasTo300DpiPdfBlob(canvas, spec = PAPER_SPECS.A4, jpegQuality = 0.94) {
  const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
  const b64 = dataUrl.split(',')[1];
  const imgBytes = base64ToUint8Array(b64);

  const imgW = canvas.width;
  const imgH = canvas.height;
  const ptW = spec.ptWidth.toFixed(2);
  const ptH = spec.ptHeight.toFixed(2);

  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteLength = 0;

  const pushStr = (s) => {
    const arr = encoder.encode(s);
    chunks.push(arr);
    byteLength += arr.length;
  };
  const pushBytes = (arr) => {
    chunks.push(arr);
    byteLength += arr.length;
  };
  const markObj = () => {
    offsets.push(byteLength);
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1 0 obj: Catalog
  markObj();
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2 0 obj: Pages
  markObj();
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3 0 obj: Page
  markObj();
  pushStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

  // 4 0 obj: Image XObject (DCTDecode = JPEG)
  markObj();
  pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`);
  pushBytes(imgBytes);
  pushStr('\nendstream\nendobj\n');

  // 5 0 obj: Page Content stream
  const contentStream = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ\n`;
  markObj();
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  // xref
  const xrefOffset = byteLength;
  pushStr(`xref\n0 6\n0000000000 65535 f \n`);
  for (let i = 1; i <= 5; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}

export function triggerDownload(blobOrUrl, filename) {
  const a = document.createElement('a');
  const isBlob = blobOrUrl instanceof Blob;
  const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (isBlob) {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

/**
 * 为预览样张叠加防盗半透明水印（未输入卡密时也允许买家免费导出带水印样张验货）
 */
export function drawPreviewWatermark(ctx, width, height) {
  ctx.save();
  const stepX = Math.max(260, Math.round(width / 4));
  const stepY = Math.max(220, Math.round(height / 5));
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 7);
  ctx.font = `bold ${Math.max(22, Math.round(width * 0.022))}px "Microsoft YaHei", sans-serif`;
  ctx.fillStyle = 'rgba(235, 65, 110, 0.20)';
  ctx.textAlign = 'center';
  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.fillText(`预览样张 · ${SHOP_CONFIG.brandName}`, x, y);
      ctx.fillText('输入心意解锁码去水印高清导出', x, y + Math.round(width * 0.028));
    }
  }
  ctx.restore();
}

// ==================== 贺卡分享链接编码与解码 ====================
// 采用轻量级异或混淆 + UTF-8 Base64URL 编码（复刻原片“在端侧加密存入链接，钥匙只在链接里”）
const CARD_XOR_KEY = 'StarCardJoy2026';

export function encodeCardPayload(payloadObj) {
  const json = JSON.stringify(payloadObj);
  const utf8 = new TextEncoder().encode(json);
  const xored = new Uint8Array(utf8.length);
  for (let i = 0; i < utf8.length; i++) {
    xored[i] = utf8[i] ^ CARD_XOR_KEY.charCodeAt(i % CARD_XOR_KEY.length);
  }
  let bin = '';
  for (let i = 0; i < xored.length; i++) bin += String.fromCharCode(xored[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCardPayload(token) {
  try {
    let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i) ^ CARD_XOR_KEY.charCodeAt(i % CARD_XOR_KEY.length);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch (e) {
    console.warn('Decode card token failed:', e);
    return null;
  }
}

/**
 * 将头像压缩为小巧清晰的分享贴纸图（约 3~6KB），使含照片贺卡也能直接塞进单条分享链接
 */
export function compressStickerForUrl(sourceCanvas, maxSize = 156) {
  if (!sourceCanvas) return '';
  const c = document.createElement('canvas');
  c.width = maxSize;
  c.height = maxSize;
  const ctx = c.getContext('2d');
  // 填充柔和浅底后压成高压缩比 WebP/JPEG，若是透明贴纸优先试 WebP
  ctx.clearRect(0, 0, maxSize, maxSize);
  ctx.drawImage(sourceCanvas, 0, 0, maxSize, maxSize);
  let url = c.toDataURL('image/webp', 0.68);
  if (!url.startsWith('data:image/webp') || url.length > 14000) {
    // 回退奶油白底 JPEG
    const c2 = document.createElement('canvas');
    c2.width = maxSize;
    c2.height = maxSize;
    const ctx2 = c2.getContext('2d');
    ctx2.fillStyle = '#FFFDF9';
    ctx2.fillRect(0, 0, maxSize, maxSize);
    ctx2.drawImage(sourceCanvas, 0, 0, maxSize, maxSize);
    url = c2.toDataURL('image/jpeg', 0.68);
  }
  return url;
}

// ==================== 极简离线二维码与仪式感分享卡生成器 ====================
// 内置标准 QR Code Byte Mode (ECC Level L, Version 1..22 自动适配，最大支持 ~1000 字节 URL)

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

// Version 1..20 ECC-L 参数: [totalDataCodewords, ecCodewordsPerBlock, numBlocksGroup1, dataPerBlockG1, numBlocksGroup2, dataPerBlockG2]
const QR_VER_L = [
  null,
  [19, 7, 1, 19, 0, 0],
  [34, 10, 1, 34, 0, 0],
  [55, 15, 1, 55, 0, 0],
  [80, 20, 1, 80, 0, 0],
  [108, 26, 1, 108, 0, 0],
  [136, 18, 2, 68, 0, 0],
  [156, 20, 2, 78, 0, 0],
  [194, 24, 2, 97, 0, 0],
  [232, 30, 2, 116, 0, 0],
  [274, 18, 2, 68, 2, 69],
  [324, 20, 4, 81, 0, 0],
  [370, 24, 2, 92, 2, 93],
  [428, 26, 4, 107, 0, 0],
  [461, 30, 3, 115, 1, 116],
  [523, 22, 5, 87, 1, 88],
  [589, 24, 5, 98, 1, 99],
  [647, 28, 1, 107, 5, 108],
  [721, 30, 5, 120, 1, 121],
  [795, 28, 3, 113, 4, 114],
  [861, 28, 3, 107, 5, 108]
];

const ALIGN_POS = [
  [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66],
  [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78],
  [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90]
];

export function encodeQRMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  let ver = 1;
  while (ver <= 20) {
    const cap = QR_VER_L[ver][0];
    const headerBits = ver <= 9 ? 12 : 20;
    if (Math.ceil((headerBits + bytes.length * 8) / 8) <= cap) break;
    ver++;
  }
  if (ver > 20) return null; // 超出容量时海报上展示专属短口令提示

  const [totalData, ecLen, g1Blocks, g1Data, g2Blocks, g2Data] = QR_VER_L[ver];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, ver <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  const maxBits = totalData * 8;
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = new Uint8Array(totalData);
  let cwIdx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataCw[cwIdx++] = b;
  }
  const padBytes = [0xec, 0x11];
  let p = 0;
  while (cwIdx < totalData) {
    dataCw[cwIdx++] = padBytes[p % 2];
    p++;
  }

  // 分块 RS 纠错与交织
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < g1Blocks; i++) {
    const blk = dataCw.slice(offset, offset + g1Data);
    offset += g1Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
  }
  for (let i = 0; i < g2Blocks; i++) {
    const blk = dataCw.slice(offset, offset + g2Data);
    offset += g2Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecLen));
  }

  const finalBits = [];
  const maxBlkLen = Math.max(g1Data, g2Data);
  for (let i = 0; i < maxBlkLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) {
        for (let b = 7; b >= 0; b--) finalBits.push((blk[i] >>> b) & 1);
      }
    }
  }
  for (let i = 0; i < ecLen; i++) {
    for (const blk of ecBlocks) {
      for (let b = 7; b >= 0; b--) finalBits.push((blk[i] >>> b) & 1);
    }
  }

  const size = ver * 4 + 17;
  const mat = Array.from({ length: size }, () => new Int8Array(size)); // 0/1
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mat[r][c] = val ? 1 : 0;
      isFunc[r][c] = 1;
    }
  };

  const placeFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r0 + dr, c0 + dc, inOuter && (onBorder || inCore));
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  const aligns = ALIGN_POS[ver];
  for (const ar of aligns) {
    for (const ac of aligns) {
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Reserve format info & dark module
  for (let i = 0; i <= 8; i++) {
    if (!isFunc[8][i]) isFunc[8][i] = 1;
    if (!isFunc[i][8]) isFunc[i][8] = 1;
    if (i < 8) {
      isFunc[8][size - 1 - i] = 1;
      isFunc[size - 1 - i][8] = 1;
    }
  }
  setFunc(size - 8, 8, 1);

  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const vBits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(b, a, bit);
      setFunc(a, b, bit);
    }
  }

  // Zigzag fill data + mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (!isFunc[r][c]) {
          const dark = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          const masked = ((r + c) % 2 === 0) ? (dark ^ 1) : dark;
          mat[r][c] = masked;
        }
      }
    }
    upward = !upward;
  }

  // Format bits for ECC L (01) and Mask 0 (000): data = 01000 -> BCH = 0x77c4
  const fmtBits = 0x77c4;
  for (let i = 0; i <= 5; i++) mat[8][i] = (fmtBits >>> i) & 1;
  mat[8][7] = (fmtBits >>> 6) & 1;
  mat[8][8] = (fmtBits >>> 7) & 1;
  mat[7][8] = (fmtBits >>> 8) & 1;
  for (let i = 9; i < 15; i++) mat[14 - i][8] = (fmtBits >>> i) & 1;

  for (let i = 0; i < 8; i++) mat[size - 1 - i][8] = (fmtBits >>> i) & 1;
  for (let i = 8; i < 15; i++) mat[8][size - 15 + i] = (fmtBits >>> i) & 1;

  return mat;
}

/**
 * 绘制高颜值小红书风仪式感贺卡分享海报（含二维码、收礼人称呼、寄语）
 */
export function renderSharePosterCanvas({ url, toName, fromName, templateTitle }) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');

  // 浪漫渐变背景
  const grad = ctx.createLinearGradient(0, 0, 900, 1280);
  grad.addColorStop(0, '#FFE8EE');
  grad.addColorStop(0.5, '#FFF8F2');
  grad.addColorStop(1, '#E8EEFF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1280);

  // 装饰星点
  ctx.fillStyle = 'rgba(255, 120, 155, 0.22)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 173) % 860 + 20;
    const y = (i * 239) % 1220 + 30;
    ctx.beginPath();
    ctx.arc(x, y, (i % 3) * 4 + 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 主卡片白底圆角框
  ctx.save();
  ctx.shadowColor = 'rgba(220, 110, 145, 0.16)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 75, 90, 750, 1100, 42);
  ctx.fill();
  ctx.restore();

  // 顶部丝带标签
  ctx.fillStyle = '#FF6B8B';
  roundRect(ctx, 290, 66, 320, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ 一份会动的专属心意 ✨', 450, 100);

  ctx.fillStyle = '#2B2D42';
  ctx.font = 'bold 44px "Microsoft YaHei", sans-serif';
  ctx.fillText(`To ${toName || '特别的你'}`, 450, 215);

  ctx.fillStyle = '#7A7F9A';
  ctx.font = '26px "Microsoft YaHei", sans-serif';
  ctx.fillText(`为你准备了一张「${templateTitle || '互动惊喜贺卡'}」`, 450, 275);
  ctx.fillText('长按识别二维码，亲手打开这份小惊喜吧 🎈', 450, 320);

  // 二维码区
  const qrMat = encodeQRMatrix(url);
  const qrBoxSize = 460;
  const qrX = (900 - qrBoxSize) / 2;
  const qrY = 380;

  ctx.fillStyle = '#FFF9FB';
  ctx.strokeStyle = '#FFD6E0';
  ctx.lineWidth = 4;
  roundRect(ctx, qrX - 24, qrY - 24, qrBoxSize + 48, qrBoxSize + 48, 28);
  ctx.fill();
  ctx.stroke();

  if (qrMat) {
    const n = qrMat.length;
    const cell = qrBoxSize / (n + 4);
    const pad = cell * 2;
    ctx.fillStyle = '#23253A';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qrMat[r][c]) {
          ctx.fillRect(qrX + pad + c * cell, qrY + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  } else {
    // 若链接内包含超大图超出 QR 容量，优雅提示使用专属链接/独立网页包打开
    ctx.fillStyle = '#FF6B8B';
    ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
    ctx.fillText('💌 含高清大图专属互动贺卡', 450, qrY + 185);
    ctx.fillStyle = '#6C728C';
    ctx.font = '24px "Microsoft YaHei", sans-serif';
    ctx.fillText('请直接点击随海报附赠的专属链接', 450, qrY + 235);
    ctx.fillText('或打开独立贺卡文件即可亲手畅玩 ✨', 450, qrY + 278);
  }

  // 署名与品牌底栏
  ctx.fillStyle = '#FF6B8B';
  ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
  ctx.fillText(`From ${fromName || '在乎你的人'} 💖`, 450, 965);

  ctx.strokeStyle = '#F3E8EC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 1030);
  ctx.lineTo(740, 1030);
  ctx.stroke();

  ctx.fillStyle = '#9BA0B8';
  ctx.font = '22px "Microsoft YaHei", sans-serif';
  ctx.fillText(`${SHOP_CONFIG.brandName} · ${SHOP_CONFIG.brandSlogan}`, 450, 1095);

  return canvas;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

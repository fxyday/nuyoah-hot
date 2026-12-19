// ============================================================
// 专属私物「全球唯一典藏编号」注册器 & 奶油香槟金实体礼盒吊牌导出引擎
// ============================================================

import { encodeQRMatrix } from './exporter.js';

const SERIAL_COUNTER_KEY = 'musebox_edition_counter_v2';

export function allocateEditionSerial(prefix = 'MB') {
  let num = 142;
  try {
    const saved = parseInt(localStorage.getItem(SERIAL_COUNTER_KEY) || '0', 10);
    num = saved > 0 ? saved + 1 : 142;
    localStorage.setItem(SERIAL_COUNTER_KEY, String(num));
  } catch {}
  const year = new Date().getFullYear();
  const tail = ((num * 7919) % 46656).toString(36).toUpperCase().padStart(3, '0');
  return `${prefix}-${year}-${String(num).padStart(4, '0')}-${tail}`;
}

export function getCurrentEditionDate() {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * 渲染女生超爱的「奶油棉纸 × 香槟金压纹」实体礼盒扫码吊牌 (300dpi)
 * 打印裁剪打孔穿丝带挂在鲜花/礼盒/蛋糕上，收礼人手机扫码即可拆开奶油私物盲盒！
 */
export function renderPhysicalHangTagCanvas({
  title = 'LITTLE MEMORY',
  subtitle = 'MUSE PRIVATE BLIND BOX',
  toName = '亲爱的你',
  fromName = '在乎你的人',
  serialNo = 'MB-2026-0142',
  url = ''
}) {
  const W = 1050;
  const H = 1650;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 外围裁剪底纸
  ctx.fillStyle = '#F3ECE2';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(154, 121, 76, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.setLineDash([]);

  // 吊牌主体：温润纯白棉纸卡片
  const tx = 115, ty = 115, tw = W - 230, th = H - 230;
  ctx.save();
  ctx.shadowColor = 'rgba(105, 86, 68, 0.14)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFFDF9';
  roundRect(ctx, tx, ty, tw, th, 42);
  ctx.fill();
  ctx.restore();

  // 双层香槟金压纹细线内框
  ctx.strokeStyle = '#C9A878';
  ctx.lineWidth = 2.8;
  roundRect(ctx, tx + 28, ty + 28, tw - 56, th - 56, 28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201, 168, 120, 0.45)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, tx + 42, ty + 42, tw - 84, th - 84, 22);
  ctx.stroke();

  // 顶部穿丝带打孔圆环
  ctx.fillStyle = '#F3ECE2';
  ctx.beginPath();
  ctx.arc(W / 2, ty + 96, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C9A878';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#A68356';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUSE BOX  //  PRIVATE EDITION', W / 2, ty + 190);

  ctx.fillStyle = '#3B322C';
  ctx.font = 'bold 48px Georgia, "Microsoft YaHei", serif';
  ctx.fillText(title.slice(0, 15), W / 2, ty + 278);

  ctx.fillStyle = '#8C7D70';
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillText(subtitle.slice(0, 32), W / 2, ty + 328);

  ctx.strokeStyle = 'rgba(201, 168, 120, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tx + 110, ty + 378);
  ctx.lineTo(tx + tw - 110, ty + 378);
  ctx.stroke();

  ctx.fillStyle = '#4A3F35';
  ctx.font = '26px "Microsoft YaHei", sans-serif';
  ctx.fillText(`FOR ${toName}   ·   FROM ${fromName}`, W / 2, ty + 432);

  // 居中扫码唤醒区
  const qrSize = 410;
  const qrX = (W - qrSize) / 2;
  const qrY = ty + 495;
  ctx.fillStyle = '#FAF7F2';
  ctx.strokeStyle = '#E5DACB';
  ctx.lineWidth = 2;
  roundRect(ctx, qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 22);
  ctx.fill();
  ctx.stroke();

  const mat = url ? encodeQRMatrix(url) : null;
  if (mat) {
    const n = mat.length;
    const cell = qrSize / (n + 4);
    const pad = cell * 2;
    ctx.fillStyle = '#3B322C';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) ctx.fillRect(qrX + pad + c * cell, qrY + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  } else {
    ctx.fillStyle = '#3B322C';
    ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    ctx.fillText('🎀 扫码拆开奶油私物盲盒', W / 2, qrY + 195);
    ctx.font = '21px Consolas, monospace';
    ctx.fillStyle = '#9A794C';
    ctx.fillText(serialNo, W / 2, qrY + 245);
  }

  ctx.fillStyle = '#7D7066';
  ctx.font = '22px "Microsoft YaHei", sans-serif';
  ctx.fillText('手机扫码 · 解开香槟丝带 · 领取你的专属盲盒私物', W / 2, qrY + qrSize + 76);

  // 底部唯一典藏编号铭牌
  ctx.fillStyle = '#FAF5EE';
  ctx.strokeStyle = '#D5BC96';
  ctx.lineWidth = 1.6;
  roundRect(ctx, tx + 96, ty + th - 190, tw - 192, 92, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C693F';
  ctx.font = 'bold 27px Consolas, monospace';
  ctx.fillText(`EDITION NO. ${serialNo}`, W / 2, ty + th - 142);

  ctx.fillStyle = '#9E8F82';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`ISSUED ${getCurrentEditionDate()}  ·  ONE OF ONE`, W / 2, ty + th - 108);

  ctx.fillStyle = '#8C7B6E';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.fillText('✂️ 推荐 250g~300g 米白棉纸或珠光纸打印裁剪，系上丝带挂在真实礼物上', W / 2, H - 18);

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

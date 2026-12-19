// ============================================================
// 模块 05 · 婚礼全套实体纸品 300dpi 一键套印工坊
// 统一新人信息与主题色，直出 4 大刚需实体印刷品（零改稿）：
//   1. 50×70 / A3 拱门迎宾牌  2. A4 双桌号立牌  3. A4 六联伴手礼吊牌(含裁剪线)  4. A4 新郎新娘双联誓言卡
// ============================================================

import { WEDDING_THEMES } from './weddingConfig.js';

export const STATIONERY_TYPES = [
  { id: 'welcome', icon: '🪧', name: '法式拱门迎宾牌', sub: 'A3 / 50×70cm 喷绘 KT 板' },
  { id: 'table', icon: '🍽️', name: '双面桌号立牌 (2联)', sub: 'A4 300g棉纸打印对折' },
  { id: 'favor', icon: '🎀', name: '伴手礼感谢吊牌 (6联)', sub: '自带裁剪参考线 · 系喜糖盒' },
  { id: 'vow', icon: '💌', name: '新郎&新娘誓言卡 (对卡)', sub: 'A4 一页双卡 · 仪式读誓言' }
];

function drawCover(ctx, src, x, y, w, h) {
  if (!src) return;
  const sw = src.naturalWidth || src.width || 1;
  const sh = src.naturalHeight || src.height || 1;
  const sr = sw / sh;
  const dr = w / h;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sr > dr) { cw = sh * dr; sx = (sw - cw) / 2; }
  else { ch = sw / dr; sy = (sh - ch) / 2; }
  ctx.drawImage(src, sx, sy, cw, ch, x, y, w, h);
}

function drawFloralDivider(ctx, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 120, cy);
  ctx.lineTo(cx - 22, cy);
  ctx.moveTo(cx + 22, cy);
  ctx.lineTo(cx + 120, cy);
  ctx.stroke();

  // 中央小菱形星徽
  ctx.beginPath();
  ctx.moveTo(cx, cy - 10);
  ctx.lineTo(cx + 10, cy);
  ctx.lineTo(cx, cy + 10);
  ctx.lineTo(cx - 10, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderStationeryCanvas(state, typeId = 'welcome', { tableStartNo = 1, watermark = false } = {}) {
  const W = 1654;
  const H = 2339;
  const cvs = document.createElement('canvas');
  cvs.width = W;
  cvs.height = H;
  const ctx = cvs.getContext('2d');

  const theme = WEDDING_THEMES[state.themeId] || WEDDING_THEMES.champagne;
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, W, H);

  const groom = state.groomName || '沈知远';
  const bride = state.brideName || '林初夏';
  const dateStr = state.weddingDate || '2026-10-01';
  const venue = state.venueName || '悦榕庄海景宴会厅';

  if (typeId === 'welcome') {
    // === 1. 法式拱门迎宾牌（带新人主照 + 高级排版） ===
    ctx.fillStyle = theme.paperAlt;
    ctx.beginPath();
    ctx.moveTo(110, H - 110);
    ctx.lineTo(110, 620);
    ctx.arc(W / 2, 620, W / 2 - 110, Math.PI, 0, false);
    ctx.lineTo(W - 110, H - 110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText('WELCOME TO THE WEDDING OF', W / 2, 310);

    ctx.fillStyle = theme.ink;
    ctx.font = '700 88px Georgia, "Songti SC", "PingFang SC", serif';
    ctx.fillText(`${groom}  &  ${bride}`, W / 2, 434);

    drawFloralDivider(ctx, W / 2, 494, theme.accent);

    // 拱门婚纱照窗口
    const px = 310, py = 560, pw = W - 620, ph = 1140;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px, py + ph);
    ctx.lineTo(px, py + pw / 2);
    ctx.arc(W / 2, py + pw / 2, pw / 2, Math.PI, 0, false);
    ctx.lineTo(px + pw, py + ph);
    ctx.closePath();
    ctx.clip();
    drawCover(ctx, state.heroPhoto, px, py, pw, ph);
    ctx.restore();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px, py + ph);
    ctx.lineTo(px, py + pw / 2);
    ctx.arc(W / 2, py + pw / 2, pw / 2, Math.PI, 0, false);
    ctx.lineTo(px + pw, py + ph);
    ctx.closePath();
    ctx.stroke();

    // 底部日期与场地
    ctx.fillStyle = theme.ink;
    ctx.font = '700 44px Georgia, monospace';
    ctx.fillText(dateStr.replace(/-/g, ' · '), W / 2, 1836);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 32px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(venue, W / 2, 1906);

    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 600 30px Georgia, serif';
    ctx.fillText('Forever Begins Today · 感谢您的到来与见证', W / 2, 2020);

  } else if (typeId === 'table') {
    // === 2. A4 双联桌号牌（打印裁剪摆在餐桌中央） ===
    const margin = 90;
    const cardW = W - margin * 2;
    const cardH = (H - margin * 2 - 70) / 2;

    for (let i = 0; i < 2; i++) {
      const no = Number(tableStartNo || 1) + i;
      const tbObj = (state.tables || [])[no - 1];
      const y = margin + i * (cardH + 70);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(margin, y, cardW, cardH);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(margin, y, cardW, cardH);
      ctx.strokeStyle = theme.accentSoft;
      ctx.lineWidth = 2;
      ctx.strokeRect(margin + 24, y + 24, cardW - 48, cardH - 48);

      ctx.textAlign = 'center';
      ctx.fillStyle = theme.accent;
      ctx.font = '600 30px Georgia, serif';
      ctx.fillText('TABLE', W / 2, y + 210);

      ctx.fillStyle = theme.ink;
      ctx.font = 'italic 700 260px Georgia, serif';
      ctx.fillText(String(no).padStart(2, '0'), W / 2, y + 510);

      drawFloralDivider(ctx, W / 2, y + 600, theme.accent);

      ctx.fillStyle = theme.ink;
      ctx.font = '700 42px "PingFang SC", serif';
      ctx.fillText(tbObj ? tbObj.name : `第 ${String(no).padStart(2, '0')} 桌 · 贵宾席`, W / 2, y + 704);

      ctx.fillStyle = theme.muted;
      ctx.font = '500 28px Georgia, "PingFang SC", sans-serif';
      ctx.fillText(`${groom} & ${bride}  ·  ${dateStr}`, W / 2, y + 830);
    }

    // 中间裁剪虚线
    ctx.strokeStyle = '#B8ADA1';
    ctx.lineWidth = 2;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.moveTo(40, H / 2);
    ctx.lineTo(W - 40, H / 2);
    ctx.stroke();
    ctx.setLineDash([]);

  } else if (typeId === 'favor') {
    // === 3. A4 六联伴手礼感谢吊牌 / 喜糖盒封口贴（带打孔点与裁剪线） ===
    const cols = 2, rows = 3;
    const padX = 110, padY = 120, gapX = 74, gapY = 66;
    const cw = (W - padX * 2 - gapX) / cols;
    const ch = (H - padY * 2 - gapY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * (cw + gapX);
        const y = padY + r * (ch + gapY);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, cw, ch);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x, y, cw, ch);
        ctx.strokeStyle = theme.accentSoft;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 18, y + 18, cw - 36, ch - 36);

        // 顶部打孔穿丝带标记圆
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + cw / 2, y + 54, 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = theme.accent;
        ctx.font = 'italic 700 48px Georgia, serif';
        ctx.fillText('Thank You', x + cw / 2, y + 178);

        ctx.fillStyle = theme.ink;
        ctx.font = '600 28px "PingFang SC", serif';
        ctx.fillText('感谢您见证我们的幸福时刻', x + cw / 2, y + 244);

        ctx.fillStyle = theme.muted;
        ctx.font = '500 22px "PingFang SC", sans-serif';
        ctx.fillText('愿这份小小的甜蜜，伴您岁岁常欢愉', x + cw / 2, y + 296);

        drawFloralDivider(ctx, x + cw / 2, y + 368, theme.accent);

        ctx.fillStyle = theme.ink;
        ctx.font = '700 32px Georgia, "PingFang SC", serif';
        ctx.fillText(`${groom}  &  ${bride}`, x + cw / 2, y + 452);

        ctx.fillStyle = theme.muted;
        ctx.font = '600 22px Georgia, monospace';
        ctx.fillText(dateStr.replace(/-/g, '.'), x + cw / 2, y + 506);

        ctx.fillStyle = theme.accent;
        ctx.font = '500 18px Georgia, serif';
        ctx.fillText(venue, x + cw / 2, y + 566);
      }
    }

  } else {
    // === 4. A4 新郎 & 新娘专属婚礼誓言对卡（仪式手持出片神器） ===
    const margin = 90;
    const cardW = W - margin * 2;
    const cardH = (H - margin * 2 - 70) / 2;
    const pairs = [
      { en: 'HIS VOWS', cn: `${groom} 的婚礼誓言`, sub: `To My Dearest ${bride}` },
      { en: 'HER VOWS', cn: `${bride} 的婚礼誓言`, sub: `To My Dearest ${groom}` }
    ];

    pairs.forEach((p, i) => {
      const y = margin + i * (cardH + 70);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(margin, y, cardW, cardH);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(margin, y, cardW, cardH);
      ctx.strokeStyle = theme.accentSoft;
      ctx.lineWidth = 2;
      ctx.strokeRect(margin + 26, y + 26, cardW - 52, cardH - 52);

      ctx.textAlign = 'center';
      ctx.fillStyle = theme.accent;
      ctx.font = '600 28px Georgia, serif';
      ctx.fillText(p.en, W / 2, y + 128);

      ctx.fillStyle = theme.ink;
      ctx.font = '700 54px Georgia, "Songti SC", "PingFang SC", serif';
      ctx.fillText(p.cn, W / 2, y + 206);

      ctx.fillStyle = theme.muted;
      ctx.font = 'italic 500 26px Georgia, serif';
      ctx.fillText(p.sub, W / 2, y + 258);

      drawFloralDivider(ctx, W / 2, y + 306, theme.accent);

      // 优雅手写横线（供新人亲笔抄写誓言，仪式感满分！）
      ctx.strokeStyle = theme.accentSoft;
      ctx.lineWidth = 2;
      for (let ln = 0; ln < 8; ln++) {
        const ly = y + 392 + ln * 68;
        ctx.beginPath();
        ctx.moveTo(margin + 130, ly);
        ctx.lineTo(W - margin - 130, ly);
        ctx.stroke();
      }

      ctx.fillStyle = theme.muted;
      ctx.font = '500 22px Georgia, serif';
      ctx.fillText(`${dateStr}  ·  ${venue}`, W / 2, y + cardH - 64);
    });
  }

  if (watermark) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(130, 108, 86, 0.14)';
    ctx.font = '700 72px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ATELIER VOW 预览样张 · 激活后无水印导出', 0, 0);
    ctx.restore();
  }

  return cvs;
}

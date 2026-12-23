// ============================================================
// POSTER STUDIO · V10.4 专属编号纪念海报多样式高清生成引擎 (Page 8)
// 支持 4 款高定样式自由切换：
//   01 magazine  · 高定杂志封面版 (Editorial Cover)
//   02 ticket    · 午夜电影典藏票根版 (Cinema Keepsake Ticket)
//   03 polaroid  · 拍立得画报留念版 (Polaroid Art Print)
//   04 celestial · 星空藏书票典藏版 (Celestial Ex-Libris)
// 必含唯一收藏编号 (NO.YYYY-MMDD-XXXX · LIMITED EDITION 1/1)、3D 蛋糕实拍、星座连线、祝语与落款！
// ============================================================

import { getScrollTheme, getZodiacFromDate } from './scrollThemes.js';

export const POSTER_STYLES = [
  { key: 'magazine',  name: '杂志封面' },
  { key: 'ticket',    name: '电影票根' },
  { key: 'polaroid',  name: '拍立得画报' },
  { key: 'celestial', name: '星空藏书票' }
];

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

function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 4, align = 'center') {
  ctx.textAlign = align;
  const chars = String(text || '').replace(/\r/g, '').split('');
  let line = '', cy = y, count = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      ctx.fillText(line, x, cy);
      line = ''; cy += lineH; count++;
      if (count >= maxLines) return cy;
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = ch; cy += lineH; count++;
      if (count >= maxLines) return cy;
    } else {
      line = test;
    }
  }
  if (line && count < maxLines) {
    ctx.fillText(line, x, cy);
    cy += lineH;
  }
  return cy;
}

function drawConstellationMini(ctx, zodiac, x, y, w, h, color) {
  ctx.save();
  const pts = zodiac.stars.map(([nx, ny, r]) => [x + nx * w, y + ny * h, r]);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 1.6;
  zodiac.edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(pts[a][0], pts[a][1]);
    ctx.lineTo(pts[b][0], pts[b][1]);
    ctx.stroke();
  });
  pts.forEach(([px, py, r]) => {
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.beginPath(); ctx.arc(px, py, r * 0.9, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

export async function renderCollectiblePoster(canvas, data = {}) {
  const W = 1080, H = 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const theme = getScrollTheme(data.theme || 'obsidian');
  const style = data.posterStyle || 'magazine';
  const zodiac = getZodiacFromDate(data.birthdayDate);
  const serialNo = data.editionNo || `NO.${new Date().getFullYear()}-0842`;
  const cakeImg = await loadImage(data.cakeSnapshotUrl);
  const memImg = await loadImage(data.memoryPhotoUrl);

  // Base background matching selected theme
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, 620);
  glow.addColorStop(0, theme.cakeGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Fine editorial paper/velvet grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0
      ? (theme.isDark ? 'rgba(255,248,236,0.025)' : 'rgba(40,30,20,0.025)')
      : 'rgba(0,0,0,0.02)';
    ctx.fillRect((i * 193) % W, (i * 337) % H, 2, 2);
  }

  const drawHeaderBar = (y = 108) => {
    ctx.fillStyle = theme.accent;
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('LIMITED EDITION 1/1', 96, y);
    ctx.textAlign = 'right';
    ctx.font = '700 24px Georgia, monospace';
    ctx.fillText(serialNo, W - 96, y);
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(96, y + 26); ctx.lineTo(W - 96, y + 26); ctx.stroke();
  };

  const drawFooterSeal = (y = H - 108) => {
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(96, y - 36); ctx.lineTo(W - 96, y - 36); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.muted;
    ctx.font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    const shortCake = String(data.cakeName || '高定蛋糕').slice(0, 9);
    ctx.fillText(`${data.birthdayDate || 'BIRTHDAY'} · ${zodiac.cn} · ${shortCake}`, 96, y + 4);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 20px Georgia, serif';
    ctx.fillText(`ARCHIVE · ${serialNo}`, W - 96, y + 4);
  };

  if (style === 'ticket') {
    // ---- STYLE 02: COLLECTIBLE CINEMA KEEPSAKE TICKET ----
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(84, 96, W - 168, H - 192);
    // Ticket stub perforation divider
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(84, 1340); ctx.lineTo(W - 84, 1340); ctx.stroke();
    ctx.setLineDash([]);
    // Side semi-circle ticket notches
    ctx.fillStyle = theme.bgBottom;
    [84, W - 84].forEach(nx => {
      ctx.beginPath(); ctx.arc(nx, 1340, 28, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    drawHeaderBar(164);
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 24px Georgia, serif';
    ctx.fillText('PRIVATE BIRTHDAY SCREENING · ADMIT ONE', W / 2, 260);
    ctx.fillStyle = theme.text;
    ctx.font = 'italic 400 84px Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 370);
    ctx.fillStyle = theme.muted;
    ctx.font = '600 34px "Songti SC", "PingFang SC", serif';
    ctx.fillText(`${data.toLine || '致 亲爱的你'}  ·  N°${data.age || '24'}`, W / 2, 444);

    if (cakeImg) {
      ctx.drawImage(cakeImg, W / 2 - 330, 490, 660, 660);
    }
    ctx.fillStyle = theme.text;
    ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, `“${String(data.body || '').slice(0, 72)}”`, W / 2, 1210, 820, 48, 2, 'center');

    // Bottom Stub Details + Mini Star Map + Serial Barcode lines
    drawConstellationMini(ctx, zodiac, 130, 1410, 320, 220, theme.accent);
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText(`SERIAL  ${serialNo}`, 500, 1460);
    ctx.fillStyle = theme.text;
    ctx.font = '500 28px "Songti SC", "PingFang SC", serif';
    ctx.fillText(`星穹归属 · ${zodiac.cn}`, 500, 1516);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 24px "PingFang SC", sans-serif';
    ctx.fillText(`落款：${data.sign || '— 永远偏爱你的好朋友'}`, 500, 1568);
    // Decorative ticket serial barcode
    for (let i = 0; i < 42; i++) {
      const bw = (i * 7 + 3) % 5 === 0 ? 5 : 2.5;
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(500 + i * 10.5, 1608, bw, 58);
    }
    ctx.globalAlpha = 1;
    drawFooterSeal(H - 134);
  } else if (style === 'polaroid') {
    // ---- STYLE 03: GALLERY POLAROID ART PRINT ----
    drawHeaderBar(116);
    // Translucent smoked Polaroid card in upper half
    ctx.save();
    ctx.fillStyle = theme.isDark ? 'rgba(255,248,236,0.07)' : 'rgba(255,255,255,0.82)';
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 2;
    ctx.fillRect(140, 210, W - 280, 920);
    ctx.strokeRect(140, 210, W - 280, 920);
    if (memImg) {
      const boxW = W - 360, boxH = 720;
      const sc = Math.max(boxW / memImg.width, boxH / memImg.height);
      const dw = memImg.width * sc, dh = memImg.height * sc;
      ctx.save();
      ctx.beginPath(); ctx.rect(180, 250, boxW, boxH); ctx.clip();
      ctx.drawImage(memImg, 180 + (boxW - dw) / 2, 250 + (boxH - dh) / 2, dw, dh);
      ctx.restore();
    } else if (cakeImg) {
      ctx.drawImage(cakeImg, W / 2 - 330, 270, 660, 660);
    }
    // Small cake badge overlay bottom-right of polaroid if memory photo is main
    if (memImg && cakeImg) {
      ctx.drawImage(cakeImg, W - 430, 730, 260, 260);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 600 32px Georgia, serif';
    ctx.fillText(`${data.birthdayDate || ''} · ${data.toLine || ''}`, 186, 1055);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.muted;
    ctx.font = '600 22px Georgia, monospace';
    ctx.fillText(serialNo, W - 186, 1055);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.text;
    ctx.font = '400 66px Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 1258);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, data.body || '', W / 2, 1360, 820, 54, 4, 'center');
    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 500 28px Georgia, "Songti SC", serif';
    ctx.fillText(data.sign || '', W / 2, 1650);
    drawFooterSeal(H - 104);
  } else if (style === 'celestial') {
    // ---- STYLE 04: BOUNDLESS CELESTIAL EX-LIBRIS ----
    // Deep boundless nebula wash
    const nb1 = ctx.createRadialGradient(W * 0.3, H * 0.28, 40, W * 0.3, H * 0.28, 660);
    nb1.addColorStop(0, theme.isDark ? 'rgba(116,84,148,0.34)' : 'rgba(176,148,116,0.18)');
    nb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nb1; ctx.fillRect(0, 0, W, H);

    // Scattered micro stars across full poster
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = theme.isDark ? 'rgba(255,247,228,0.45)' : 'rgba(140,110,68,0.28)';
      ctx.beginPath();
      ctx.arc((i * 157.3) % W, (i * 293.7) % H, 0.8 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHeaderBar(112);

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 24px Georgia, serif';
    ctx.fillText(`EX LIBRIS · ${zodiac.latin} · ${zodiac.cn}`, W / 2, 210);

    // Large boundless free-space constellation
    drawConstellationMini(ctx, zodiac, 120, 240, W - 240, 560, theme.accent);

    if (cakeImg) {
      ctx.drawImage(cakeImg, W / 2 - 260, 760, 520, 520);
    }
    ctx.fillStyle = theme.text;
    ctx.font = '400 68px Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 1365);
    ctx.fillStyle = theme.accent;
    ctx.font = '600 32px "Songti SC", serif';
    ctx.fillText(`${data.toLine || ''} · ${zodiac.poem}`, W / 2, 1445);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 28px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, data.body || '', W / 2, 1525, 820, 48, 3, 'center');
    drawFooterSeal(H - 96);
  } else {
    // ---- STYLE 01 (DEFAULT): HAUTE EDITORIAL MAGAZINE COVER ----
    drawHeaderBar(112);
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 24px Georgia, serif';
    ctx.fillText(`BESPOKE BIRTHDAY EDITION · N°${data.age || '24'}`, W / 2, 224);

    ctx.fillStyle = theme.text;
    ctx.font = '400 92px "Didot", Georgia, "Songti SC", serif';
    ctx.fillText((data.title || 'Happy Birthday').toUpperCase(), W / 2, 344);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 34px "Songti SC", "PingFang SC", serif';
    ctx.fillText(data.toLine || '致 亲爱的你', W / 2, 422);

    // Hero zero-pedestal 3D cake cleanly centered
    if (cakeImg) {
      ctx.drawImage(cakeImg, W / 2 - 360, 470, 720, 720);
    }

    // Editorial thin gold divider + heart-felt excerpt + mini zodiac signature
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(W / 2 - 70, 1226); ctx.lineTo(W / 2 + 70, 1226); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = theme.text;
    ctx.font = '400 32px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, data.body || '', W / 2, 1308, 820, 56, 4, 'center');

    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 500 30px Georgia, "Songti SC", serif';
    ctx.fillText(data.sign || '— 永远偏爱你的好朋友', W / 2, 1590);

    // Subtle zodiac constellation seal on right-bottom above footer
    drawConstellationMini(ctx, zodiac, W - 340, 1500, 220, 160, theme.accent);
    // Optional small memory photo inset on left-bottom above footer
    if (memImg) {
      ctx.save();
      ctx.fillStyle = theme.isDark ? 'rgba(255,248,236,0.08)' : '#FFFFFF';
      ctx.fillRect(104, 1510, 156, 178);
      ctx.beginPath(); ctx.rect(114, 1520, 136, 136); ctx.clip();
      const sc = Math.max(136 / memImg.width, 136 / memImg.height);
      const dw = memImg.width * sc, dh = memImg.height * sc;
      ctx.drawImage(memImg, 114 + (136 - dw) / 2, 1520 + (136 - dh) / 2, dw, dh);
      ctx.restore();
    }
    drawFooterSeal(H - 102);
  }

  return canvas.toDataURL('image/png');
}

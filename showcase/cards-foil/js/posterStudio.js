// ============================================================
// POSTER STUDIO · V10.5 极简高定编号纪念海报多样式高清生成引擎 (Page 8)
// 严格精简冗余内容：
//   - 彻底去除生硬星图连线（直接优雅书写对应星座名）
//   - 彻底去除无意义英文废话（删除 LIMITED EDITION 1/1、EX LIBRIS、ARCHIVE）
//   - 彻底去除蛋糕名称，聚焦收礼人、专属编号、星座文字、3D 蛋糕与走心祝福
//   - 智能中文防行首孤标点排版（绝不出现行首“、”“，”）
// ============================================================

import { getScrollTheme, getZodiacFromDate } from './scrollThemes.js';

export const POSTER_STYLES = [
  { key: 'magazine',  name: '杂志封面' },
  { key: 'ticket',    name: '电影票根' },
  { key: 'polaroid',  name: '拍立得画报' },
  { key: 'celestial', name: '星空典藏' }
];

const NO_START_PUNCT = /^[，。、！？；：”’》）】…,.!?;:]/;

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
      // Prevent Chinese punctuation from being orphaned at the start of the next line!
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
  if (firstPara.length <= 58) return firstPara;
  const m = firstPara.match(/^.{12,56}[。！？!?]/);
  return m ? m[0] : firstPara.slice(0, 52) + '…';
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
  const bdayStr = data.birthdayDate || '';
  const cleanQuote = pickCleanQuote(data.body);
  const cakeImg = await loadImage(data.cakeSnapshotUrl);
  const memImg = await loadImage(data.memoryPhotoUrl);

  // Rich theme gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Warm central ambient studio glow
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.43, 30, W * 0.5, H * 0.43, 620);
  glow.addColorStop(0, theme.cakeGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Delicate luxury velvet/paper grain
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0
      ? (theme.isDark ? 'rgba(255,248,236,0.024)' : 'rgba(40,30,20,0.024)')
      : 'rgba(0,0,0,0.02)';
    ctx.fillRect((i * 193) % W, (i * 337) % H, 2, 2);
  }

  // Clean meaningful top bar: Left = Date & Zodiac, Right = Exclusive Serial Number (NO meaningless filler!)
  const drawHeaderBar = (y = 116) => {
    ctx.fillStyle = theme.accent;
    ctx.font = '600 22px "Songti SC", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${bdayStr || 'BIRTHDAY'} · ${zodiac.cn}`, 96, y);
    ctx.textAlign = 'right';
    ctx.font = '700 23px Georgia, monospace';
    ctx.fillText(serialNo, W - 96, y);
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(96, y + 26); ctx.lineTo(W - 96, y + 26); ctx.stroke();
  };

  // Clean meaningful bottom bar: Left = Date & Zodiac Latin/CN (ZERO cake name!), Right = Serial No
  const drawFooterBar = (y = H - 104) => {
    ctx.strokeStyle = theme.surfaceBorder;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(96, y - 36); ctx.lineTo(W - 96, y - 36); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.muted;
    ctx.font = '500 21px "Songti SC", Georgia, serif';
    ctx.fillText(`${bdayStr} · ${zodiac.cn} ${zodiac.latin}`, 96, y + 4);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 21px Georgia, monospace';
    ctx.fillText(serialNo, W - 96, y + 4);
  };

  if (style === 'ticket') {
    // ---- STYLE 02: COLLECTIBLE CINEMA TICKET (NO constellation wireframe, NO cake name!) ----
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(84, 96, W - 168, H - 192);
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(84, 1348); ctx.lineTo(W - 84, 1348); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = theme.bgBottom;
    [84, W - 84].forEach(nx => {
      ctx.beginPath(); ctx.arc(nx, 1348, 28, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    drawHeaderBar(164);
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(`✦  ${zodiac.cn} · ${zodiac.latin}  ✦`, W / 2, 260);
    ctx.fillStyle = theme.text;
    ctx.font = 'italic 400 84px Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 372);
    ctx.fillStyle = theme.muted;
    ctx.font = '500 34px "Songti SC", "PingFang SC", serif';
    ctx.fillText(`${data.toLine || '致 亲爱的你'} · ${data.age || '24'} 岁纪念`, W / 2, 446);

    if (cakeImg) ctx.drawImage(cakeImg, W / 2 - 330, 492, 660, 660);

    ctx.fillStyle = theme.text;
    ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, `“${cleanQuote}”`, W / 2, 1212, 820, 50, 3, 'center');

    // Bottom Stub: Refined Zodiac Typography Badge + Serial Barcode (NO crude star-map!)
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '700 28px Georgia, monospace';
    ctx.fillText(serialNo, 140, 1456);
    ctx.fillStyle = theme.text;
    ctx.font = '500 30px "Songti SC", Georgia, serif';
    ctx.fillText(`${zodiac.cn} · ${zodiac.latin}`, 140, 1516);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 25px "Songti SC", "PingFang SC", serif';
    ctx.fillText(`${data.toLine || ''}   ${data.sign || ''}`, 140, 1572);

    for (let i = 0; i < 46; i++) {
      const bw = (i * 7 + 3) % 5 === 0 ? 5.5 : 2.5;
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.52;
      ctx.fillRect(140 + i * 17, 1618, bw, 56);
    }
    ctx.globalAlpha = 1;
    drawFooterBar(H - 132);
  } else if (style === 'polaroid') {
    // ---- STYLE 03: GALLERY POLAROID PRINT ----
    drawHeaderBar(116);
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
    if (memImg && cakeImg) ctx.drawImage(cakeImg, W - 430, 730, 260, 260);
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 600 30px Georgia, "Songti SC", serif';
    ctx.fillText(`${bdayStr} · ${zodiac.cn}`, 186, 1055);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.muted;
    ctx.font = '600 22px Georgia, monospace';
    ctx.fillText(serialNo, W - 186, 1055);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.text;
    ctx.font = '400 68px "Didot", Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 1262);
    ctx.fillStyle = theme.accent;
    ctx.font = '500 30px "Songti SC", serif';
    ctx.fillText(data.toLine || '', W / 2, 1330);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, cleanQuote, W / 2, 1404, 820, 54, 3, 'center');
    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 500 28px Georgia, "Songti SC", serif';
    ctx.fillText(data.sign || '', W / 2, 1688);
    drawFooterBar(H - 102);
  } else if (style === 'celestial') {
    // ---- STYLE 04: CELESTIAL EDITION (DREAMY STARDUST + PURE ZODIAC TYPOGRAPHY, ZERO WIREFRAME!) ----
    const nb1 = ctx.createRadialGradient(W * 0.28, H * 0.30, 40, W * 0.28, H * 0.30, 700);
    nb1.addColorStop(0, theme.isDark ? 'rgba(116,84,148,0.34)' : 'rgba(176,148,116,0.18)');
    nb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = nb1; ctx.fillRect(0, 0, W, H);

    // Rich organic micro stardust bokeh across full poster (NO crude stick-figure constellation!)
    for (let i = 0; i < 320; i++) {
      const hx = (Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) * W;
      const hy = (Math.abs(Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1) * H;
      const r = 0.7 + (i % 5) * 0.55;
      ctx.fillStyle = theme.isDark ? 'rgba(255,247,228,0.48)' : 'rgba(140,110,68,0.28)';
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
    }
    drawHeaderBar(116);

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 26px Georgia, serif';
    ctx.fillText(`✦   ${zodiac.latin}   ✦`, W / 2, 248);
    ctx.fillStyle = theme.text;
    ctx.font = '400 54px "Songti SC", Georgia, serif';
    ctx.fillText(`${zodiac.cn} · 生辰纪念`, W / 2, 326);

    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.45; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 90, 368); ctx.lineTo(W / 2 + 90, 368); ctx.stroke();
    ctx.globalAlpha = 1;

    if (cakeImg) ctx.drawImage(cakeImg, W / 2 - 360, 410, 720, 720);

    ctx.fillStyle = theme.text;
    ctx.font = '400 84px "Didot", Georgia, "Songti SC", serif';
    ctx.fillText(data.title || 'Happy Birthday', W / 2, 1236);
    ctx.fillStyle = theme.accent;
    ctx.font = '500 32px "Songti SC", serif';
    ctx.fillText(`${data.toLine || ''} · ${zodiac.poem}`, W / 2, 1318);
    ctx.fillStyle = theme.muted;
    ctx.font = '400 30px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, cleanQuote, W / 2, 1404, 820, 54, 3, 'center');
    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 500 28px Georgia, "Songti SC", serif';
    ctx.fillText(data.sign || '', W / 2, 1690);
    drawFooterBar(H - 100);
  } else {
    // ---- STYLE 01 (DEFAULT): HAUTE EDITORIAL MAGAZINE COVER (ZERO constellation wireframe, ZERO cake name!) ----
    drawHeaderBar(116);
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 24px Georgia, serif';
    ctx.fillText(`✦  ${zodiac.cn} · ${zodiac.latin} · N°${data.age || '24'}  ✦`, W / 2, 232);

    ctx.fillStyle = theme.text;
    ctx.font = '400 92px "Didot", Georgia, "Songti SC", serif';
    ctx.fillText((data.title || 'Happy Birthday').toUpperCase(), W / 2, 354);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 34px "Songti SC", "PingFang SC", serif';
    ctx.fillText(data.toLine || '致 亲爱的你', W / 2, 430);

    if (cakeImg) ctx.drawImage(cakeImg, W / 2 - 365, 476, 730, 730);

    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.52; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(W / 2 - 72, 1244); ctx.lineTo(W / 2 + 72, 1244); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = theme.text;
    ctx.font = '400 32px "Songti SC", "PingFang SC", serif';
    wrapText(ctx, cleanQuote, W / 2, 1322, 820, 56, 3, 'center');

    ctx.fillStyle = theme.accent;
    ctx.font = 'italic 500 30px Georgia, "Songti SC", serif';
    ctx.fillText(data.sign || '— 永远偏爱你的好朋友', W / 2, 1626);

    if (memImg) {
      ctx.save();
      ctx.fillStyle = theme.isDark ? 'rgba(255,248,236,0.08)' : '#FFFFFF';
      ctx.strokeStyle = theme.surfaceBorder;
      ctx.lineWidth = 1.5;
      ctx.fillRect(104, 1528, 148, 168);
      ctx.strokeRect(104, 1528, 148, 168);
      ctx.beginPath(); ctx.rect(114, 1538, 128, 128); ctx.clip();
      const sc = Math.max(128 / memImg.width, 128 / memImg.height);
      const dw = memImg.width * sc, dh = memImg.height * sc;
      ctx.drawImage(memImg, 114 + (128 - dw) / 2, 1538 + (128 - dh) / 2, dw, dh);
      ctx.restore();
    }
    drawFooterBar(H - 102);
  }

  return canvas.toDataURL('image/png');
}

// ============================================================
// 模块 01 · 复古婚礼晨袍报纸 (The Wedding Gazette) 300dpi 报刊排版引擎
// 小红书婚礼旺季最爆单品，买家自助填资料 30 秒生成 A3/A4 印刷级 PDF，零人工改稿
// ============================================================

import { WEDDING_THEMES } from './weddingConfig.js';

function drawCover(ctx, src, x, y, w, h, filterMode = 'bw') {
  if (!src) return;
  const sw = src.naturalWidth || src.width || 1;
  const sh = src.naturalHeight || src.height || 1;
  const sr = sw / sh;
  const dr = w / h;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sr > dr) {
    cw = sh * dr;
    sx = (sw - cw) / 2;
  } else {
    ch = sw / dr;
    sy = (sh - ch) / 2;
  }

  ctx.save();
  if (filterMode === 'bw') {
    ctx.filter = 'grayscale(100%) contrast(1.08) brightness(1.03)';
  } else if (filterMode === 'sepia') {
    ctx.filter = 'sepia(36%) contrast(1.04) brightness(1.02) saturate(0.86)';
  } else {
    ctx.filter = 'contrast(1.03) brightness(1.02)';
  }
  ctx.drawImage(src, sx, sy, cw, ch, x, y, w, h);
  ctx.restore();
}

function wrapLines(ctx, text, maxW, maxLines = 12) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let cur = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(cur);
      cur = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    if (ctx.measureText(cur + ch).width > maxW && cur) {
      lines.push(cur);
      cur = ch;
      if (lines.length >= maxLines) break;
    } else {
      cur += ch;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function drawPaperTexture(ctx, W, H, baseHex) {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, W, H);
  // 极细腻棉纸纤维颗粒感
  ctx.fillStyle = 'rgba(120, 100, 80, 0.028)';
  for (let i = 0; i < 1600; i++) {
    const x = (i * 197 + 31) % W;
    const y = (i * 353 + 71) % H;
    ctx.fillRect(x, y, 2 + (i % 3), 2);
  }
}

/**
 * 渲染高清 1654×2339 (A4/A3 通用 3:4.24 报刊比例) 复古婚礼报纸
 */
export function renderWeddingGazetteCanvas(state, { watermark = false } = {}) {
  const W = 1654;
  const H = 2339;
  const cvs = document.createElement('canvas');
  cvs.width = W;
  cvs.height = H;
  const ctx = cvs.getContext('2d');

  const theme = WEDDING_THEMES[state.themeId] || WEDDING_THEMES.champagne;
  const ink = theme.ink;
  const muted = theme.muted;
  const accent = theme.accent;

  drawPaperTexture(ctx, W, H, theme.paper);

  const M = 78;
  const innerW = W - M * 2;

  // ==================== 1. 顶部法式报头 ====================
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(M, 72);
  ctx.lineTo(W - M, 72);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(M, 82);
  ctx.lineTo(W - M, 82);
  ctx.stroke();

  // 报头元信息行
  ctx.fillStyle = muted;
  ctx.font = '600 22px Georgia, "PingFang SC", serif';
  ctx.textAlign = 'left';
  ctx.fillText(`VOL. ${String(state.weddingDate || '2026-10-01').slice(0, 4)}  ·  SPECIAL EDITION`, M, 118);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${state.groomName || '沈知远'}  &  ${state.brideName || '林初夏'} · 婚礼特刊`, W / 2, 118);

  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText(`${state.weddingDate || '2026.10.01'}  ·  PRICELESS`, W - M, 118);

  // 超大报刊主标 THE WEDDING GAZETTE
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = '700 106px Georgia, "Times New Roman", serif';
  ctx.fillText('THE WEDDING GAZETTE', W / 2, 232);

  // 副标装饰线
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(M, 258);
  ctx.lineTo(W - M, 258);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '600 23px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`📍 ${state.venueName || '悦榕庄海景宴会厅'}  ·  ${state.venueAddress || '诚挚敬邀至亲挚友共鉴白首之约'}`, W / 2, 294);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(M, 312);
  ctx.lineTo(W - M, 312);
  ctx.stroke();

  // ==================== 2. 头版大标题 ====================
  ctx.fillStyle = ink;
  ctx.font = '700 54px Georgia, "Songti SC", "PingFang SC", serif';
  const headLines = wrapLines(ctx, state.gazetteHeadline || '历经四季风月，我们决定正式结为人生挚友', innerW - 20, 2);
  let y = 382;
  headLines.forEach(ln => {
    ctx.fillText(ln, W / 2, y);
    y += 66;
  });

  ctx.fillStyle = muted;
  ctx.font = 'italic 500 26px Georgia, "PingFang SC", serif';
  ctx.fillText(state.gazetteSubhead || '从第一次心动到今天的交换誓言，感谢远道而来的每一位重要见证者', W / 2, y - 8);

  const bodyTop = y + 26;
  ctx.strokeStyle = 'rgba(46, 39, 35, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(M, bodyTop);
  ctx.lineTo(W - M, bodyTop);
  ctx.stroke();

  // ==================== 3. 中部双栏主体（左：主照+导语；右：时间线+快问快答） ====================
  const colGap = 46;
  const leftW = Math.round(innerW * 0.56);
  const rightX = M + leftW + colGap;
  const rightW = innerW - leftW - colGap;

  // 垂直分栏线
  ctx.strokeStyle = 'rgba(46, 39, 35, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(M + leftW + colGap / 2, bodyTop + 24);
  ctx.lineTo(M + leftW + colGap / 2, 1870);
  ctx.stroke();

  // 左栏：主婚纱照（带细腻细黑框）
  const photoY = bodyTop + 28;
  const photoH = 880;
  ctx.fillStyle = theme.paperAlt;
  ctx.fillRect(M, photoY, leftW, photoH);
  drawCover(ctx, state.heroPhoto, M + 8, photoY + 8, leftW - 16, photoH - 16, state.photoFilter || 'bw');
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(M, photoY, leftW, photoH);

  // 照片底部图注
  ctx.textAlign = 'left';
  ctx.fillStyle = muted;
  ctx.font = 'italic 500 20px Georgia, "PingFang SC", serif';
  ctx.fillText(`Fig.01 — ${state.groomName || '沈知远'} & ${state.brideName || '林初夏'} · 执手相伴，岁岁年年`, M, photoY + photoH + 34);

  // 左栏：主编恋爱纪实导语
  let ly = photoY + photoH + 88;
  ctx.fillStyle = accent;
  ctx.font = '700 24px Georgia, "PingFang SC", serif';
  ctx.fillText('OUR LOVE STORY · 我们的故事', M, ly);
  ly += 16;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(M, ly);
  ctx.lineTo(M + 260, ly);
  ctx.stroke();

  ly += 42;
  ctx.fillStyle = ink;
  ctx.font = '500 25px "PingFang SC", "Microsoft YaHei", serif';
  const storyLines = wrapLines(ctx, state.gazetteStory || '', leftW, 10);
  storyLines.forEach(ln => {
    ctx.fillText(ln, M, ly);
    ly += 42;
  });

  // 右栏上：爱情里程碑时间轴
  let ry = bodyTop + 56;
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '700 24px Georgia, "PingFang SC", serif';
  ctx.fillText('TIMELINE · 爱情大事记', rightX, ry);
  ry += 16;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightX, ry);
  ctx.lineTo(rightX + 240, ry);
  ctx.stroke();
  ry += 44;

  const milestones = state.milestones || [
    { year: '2021.05', text: '初次相遇，人群中一眼记住彼此' },
    { year: '2021.09', text: '正式在一起，开启浪漫同频生活' },
    { year: '2025.10', text: '海边夕阳下求婚，她说“我愿意”' },
    { year: String(state.weddingDate || '2026.10').slice(0, 7).replace('-', '.'), text: '今日礼成，携手步入人生新章' }
  ];

  // 时间轴竖线
  ctx.strokeStyle = theme.accentSoft;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rightX + 12, ry - 8);
  ctx.lineTo(rightX + 12, ry + (milestones.length - 1) * 96 + 8);
  ctx.stroke();

  milestones.slice(0, 4).forEach(ms => {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(rightX + 12, ry - 6, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.font = '700 24px Georgia, monospace';
    ctx.fillText(ms.year || '', rightX + 36, ry);

    ctx.fillStyle = muted;
    ctx.font = '500 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    const ml = wrapLines(ctx, ms.text || '', rightW - 40, 2);
    ml.forEach((l, li) => ctx.fillText(l, rightX + 36, ry + 34 + li * 30));
    ry += 96;
  });

  // 右栏中：新人默契快问快答 Q&A
  ry += 24;
  ctx.fillStyle = theme.paperAlt;
  ctx.fillRect(rightX, ry, rightW, 650);
  ctx.strokeStyle = 'rgba(46, 39, 35, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rightX, ry, rightW, 650);

  let qy = ry + 48;
  ctx.fillStyle = ink;
  ctx.font = '700 25px Georgia, "PingFang SC", serif';
  ctx.fillText('FUN FACTS · 新人默契问答', rightX + 28, qy);
  qy += 44;

  const qas = state.gazetteQA || [];
  qas.slice(0, 4).forEach((item, idx) => {
    ctx.fillStyle = accent;
    ctx.font = '700 22px "PingFang SC", sans-serif';
    ctx.fillText(`Q${idx + 1}. ${item.q}`, rightX + 28, qy);
    qy += 34;

    ctx.fillStyle = ink;
    ctx.font = '500 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    const ansLines = wrapLines(ctx, item.a, rightW - 56, 3);
    ansLines.forEach(al => {
      ctx.fillText(al, rightX + 28, qy);
      qy += 32;
    });
    qy += 22;
  });

  // 右栏下：婚礼速览卡片
  const schedY = ry + 686;
  ctx.fillStyle = accent;
  ctx.font = '700 23px Georgia, "PingFang SC", serif';
  ctx.fillText('ORDER OF THE DAY · 今日日程', rightX, schedY);

  const briefSchedule = (state.runsheet || []).slice(0, 4);
  let sy = schedY + 42;
  briefSchedule.forEach(row => {
    ctx.fillStyle = ink;
    ctx.font = '700 22px Georgia, monospace';
    ctx.fillText(row.time || '', rightX, sy);
    ctx.fillStyle = muted;
    ctx.font = '500 22px "PingFang SC", sans-serif';
    const shortTitle = String(row.title || '').slice(0, 17);
    ctx.fillText(shortTitle, rightX + 92, sy);
    sy += 38;
  });

  // ==================== 4. 底部致谢栏 & 报尾 ====================
  const footY = 1910;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(M, footY);
  ctx.lineTo(W - M, footY);
  ctx.stroke();

  ctx.fillStyle = theme.paperAlt;
  ctx.fillRect(M, footY + 26, innerW, 252);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(M + 10, footY + 36, innerW - 20, 232);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 24px Georgia, "PingFang SC", serif';
  ctx.fillText('THANK YOU NOTE · 新人致谢', W / 2, footY + 86);

  ctx.fillStyle = ink;
  ctx.font = '500 25px "PingFang SC", "Microsoft YaHei", serif';
  const tyLines = wrapLines(ctx, state.gazetteThankYou || '', innerW - 120, 3);
  tyLines.forEach((ln, i) => ctx.fillText(ln, W / 2, footY + 136 + i * 42));

  ctx.fillStyle = muted;
  ctx.font = 'italic 600 22px Georgia, "PingFang SC", serif';
  ctx.fillText(`With All Our Love,  ${state.groomName || '沈知远'} & ${state.brideName || '林初夏'}  ·  ${state.weddingDate || '2026.10.01'}`, W / 2, footY + 244);

  // 报底细边
  ctx.fillStyle = muted;
  ctx.font = '500 18px Georgia, serif';
  ctx.fillText('ATELIER VOW · PRINT-READY 300DPI WEDDING GAZETTE · DESIGNED FOR YOUR FOREVER DAY', W / 2, H - 64);

  if (watermark) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(130, 108, 86, 0.14)';
    ctx.font = '700 72px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ATELIER VOW 预览样张 · 激活后无水印 300dpi 导出', 0, 0);
    ctx.restore();
  }

  return cvs;
}

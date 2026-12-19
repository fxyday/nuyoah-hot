// ============================================================
// 模块 02 · 婚礼智能排座引擎 & 300dpi 高定迎宾座位图海报 (SEATING CHART)
// 解决备婚头号崩溃痛点：超载预警、一键搜人查座、批量导入、直出 A3/50×70 迎宾大展板
// ============================================================

import { WEDDING_THEMES } from './weddingConfig.js';

/** 计算全员排座统计与超载预警 */
export function analyzeSeatingTables(tables, maxPerTable = 10) {
  const safeTables = Array.isArray(tables) ? tables : [];
  let totalGuests = 0;
  const overloaded = [];
  const groupCounts = {};
  const guestIndex = [];

  safeTables.forEach((t, idx) => {
    const guests = (t.guests || []).map(g => String(g).trim()).filter(Boolean);
    totalGuests += guests.length;
    if (guests.length > maxPerTable) {
      overloaded.push({ tableIndex: idx, name: t.name, count: guests.length });
    }
    const grp = t.group || '其他亲友';
    groupCounts[grp] = (groupCounts[grp] || 0) + guests.length;
    guests.forEach(g => {
      guestIndex.push({ guest: g, tableName: t.name, group: grp, tableNo: idx + 1 });
    });
  });

  return {
    tableCount: safeTables.length,
    totalGuests,
    overloaded,
    groupCounts,
    guestIndex
  };
}

/** 批量解析粘贴文本：每行 `桌名 | 分类 | 宾客1 宾客2 宾客3` */
export function parseBulkSeatingText(rawText) {
  const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const result = [];
  lines.forEach((line, idx) => {
    const parts = line.split(/[|｜]/).map(s => s.trim());
    if (parts.length >= 3) {
      const guests = parts[2].split(/[\s,，、;；]+/).map(s => s.trim()).filter(Boolean);
      result.push({ id: `t_${Date.now()}_${idx}`, name: parts[0], group: parts[1], guests });
    } else if (parts.length === 2) {
      const guests = parts[1].split(/[\s,，、;；]+/).map(s => s.trim()).filter(Boolean);
      result.push({ id: `t_${Date.now()}_${idx}`, name: parts[0], group: '亲友贵宾', guests });
    } else {
      const guests = line.split(/[\s,，、;；]+/).map(s => s.trim()).filter(Boolean);
      result.push({ id: `t_${Date.now()}_${idx}`, name: `第 ${String(idx + 1).padStart(2, '0')} 桌`, group: '亲友贵宾', guests });
    }
  });
  return result;
}

/** 渲染 300dpi 级高定迎宾座位图海报 (1800×2520，完美适配 50×70cm / A3 KT板与亚克力迎宾牌) */
export function renderSeatingChartPoster(state, { style = 'arch', watermark = false } = {}) {
  const W = 1800;
  const H = 2520;
  const cvs = document.createElement('canvas');
  cvs.width = W;
  cvs.height = H;
  const ctx = cvs.getContext('2d');

  const theme = WEDDING_THEMES[state.themeId] || WEDDING_THEMES.champagne;
  const tables = state.tables || [];

  // 温润奶油棉纸底
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, W, H);

  if (style === 'arch') {
    // 法式拱门画廊外框
    ctx.fillStyle = theme.paperAlt;
    ctx.beginPath();
    ctx.moveTo(86, H - 86);
    ctx.lineTo(86, 560);
    ctx.arc(W / 2, 560, W / 2 - 86, Math.PI, 0, false);
    ctx.lineTo(W - 86, H - 86);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 内双细金线
    ctx.strokeStyle = 'rgba(181,146,98,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(112, H - 112);
    ctx.lineTo(112, 560);
    ctx.arc(W / 2, 560, W / 2 - 112, Math.PI, 0, false);
    ctx.lineTo(W - 112, H - 112);
    ctx.closePath();
    ctx.stroke();
  } else {
    // 极简现代画廊直框
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(76, 76, W - 152, H - 152);
    ctx.strokeStyle = 'rgba(181,146,98,0.42)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(98, 98, W - 196, H - 196);
  }

  // ==================== 顶部标题区 ====================
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText('FIND YOUR SEAT  ·  WELCOME TO OUR WEDDING', W / 2, 232);

  ctx.fillStyle = theme.ink;
  ctx.font = 'italic 700 84px Georgia, "Times New Roman", serif';
  ctx.fillText('Seating Chart', W / 2, 336);

  ctx.fillStyle = theme.ink;
  ctx.font = '700 34px "PingFang SC", "Songti SC", serif';
  ctx.fillText(`${state.groomName || '沈知远'}  &  ${state.brideName || '林初夏'} · 婚宴迎宾席位图`, W / 2, 398);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 24px Georgia, "PingFang SC", sans-serif';
  ctx.fillText(`${state.weddingDate || '2026-10-01'}   |   ${state.venueName || '悦榕庄海景宴会厅'}`, W / 2, 444);

  // 分隔线
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 210, 478);
  ctx.lineTo(W / 2 + 210, 478);
  ctx.stroke();

  // ==================== 自适应多列网格排版（4 ~ 24 桌自动精美适配） ====================
  const count = Math.max(1, tables.length);
  const cols = count <= 4 ? 2 : (count <= 12 ? 3 : 4);
  const rows = Math.ceil(count / cols);

  const areaX = 160;
  const areaY = 532;
  const areaW = W - 320;
  const areaH = H - 720;

  const colGap = cols === 4 ? 32 : 44;
  const rowGap = rows >= 5 ? 28 : 42;
  const cardW = (areaW - colGap * (cols - 1)) / cols;
  const cardH = Math.min(430, (areaH - rowGap * (rows - 1)) / rows);

  tables.forEach((tb, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = areaX + c * (cardW + colGap);
    const y = areaY + r * (cardH + rowGap);

    // 奶油卡片底
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = theme.accentSoft;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cardW, cardH);

    // 顶部桌号标题条
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x, y, cardW, 6);

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = `700 ${cols === 4 ? 24 : 28}px Georgia, "PingFang SC", serif`;
    ctx.fillText(tb.name || `第 ${idx + 1} 桌`, x + cardW / 2, y + 48);

    ctx.fillStyle = theme.accent;
    ctx.font = `600 ${cols === 4 ? 17 : 19}px "PingFang SC", sans-serif`;
    ctx.fillText(`${tb.group || '贵宾席'}  ·  ${(tb.guests || []).length} 位`, x + cardW / 2, y + 78);

    ctx.strokeStyle = theme.accentSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 96);
    ctx.lineTo(x + cardW - 28, y + 96);
    ctx.stroke();

    // 双列排布宾客名字（清爽易读，远看一目了然！）
    const guests = (tb.guests || []).filter(Boolean);
    const gCols = guests.length > 6 ? 2 : 1;
    const gFont = cols === 4 ? 20 : 23;
    const lineStep = Math.min(38, (cardH - 122) / Math.max(1, Math.ceil(guests.length / gCols)));
    ctx.fillStyle = theme.ink;
    ctx.font = `500 ${gFont}px "PingFang SC", "Microsoft YaHei", sans-serif`;

    guests.forEach((gName, gi) => {
      if (gCols === 2) {
        const gc = gi % 2;
        const gr = Math.floor(gi / 2);
        const gx = x + cardW * (gc === 0 ? 0.28 : 0.72);
        const gy = y + 132 + gr * lineStep;
        if (gy < y + cardH - 12) ctx.fillText(gName, gx, gy);
      } else {
        const gy = y + 134 + gi * lineStep;
        if (gy < y + cardH - 12) ctx.fillText(gName, x + cardW / 2, gy);
      }
    });
  });

  // 底部致谢落款
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.muted;
  ctx.font = 'italic 600 24px Georgia, "PingFang SC", serif';
  ctx.fillText('Thank you for celebrating our love today · 请按桌号入座，愿您尽兴而归', W / 2, H - 140);

  if (watermark) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(130, 108, 86, 0.14)';
    ctx.font = '700 76px "PingFang SC", sans-serif';
    ctx.fillText('ATELIER VOW 预览样张 · 激活后无水印导出', 0, 0);
    ctx.restore();
  }

  return cvs;
}

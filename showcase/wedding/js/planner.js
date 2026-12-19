// ============================================================
// 模块 03 · 动态倒计时算法 + 婚礼当日总控表 300dpi 打印引擎 + 科学预算环形图
// 真正的专业策划师内核，让新人买完直接落地执行一整场婚礼
// ============================================================

import { WEDDING_THEMES, BUDGET_CATEGORIES } from './weddingConfig.js';

/** 根据婚礼日期计算倒计时天数与每个任务的精确建议截止日期 */
export function computeWeddingCountdown(weddingDateStr) {
  const target = new Date(`${weddingDateStr || '2026-10-01'}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffMs / 86400000);
  return {
    valid: !Number.isNaN(target.getTime()),
    daysLeft: Number.isNaN(daysLeft) ? 0 : daysLeft,
    targetDate: target
  };
}

export function formatDueDate(weddingDateStr, daysBefore) {
  const base = new Date(`${weddingDateStr || '2026-10-01'}T00:00:00`);
  if (Number.isNaN(base.getTime())) return '—';
  const d = new Date(base.getTime() - daysBefore * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

/** 绘制优雅的奶油风预算占比环形图 */
export function renderBudgetDonutCanvas(canvas, totalBudget, actualMap) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) * 0.39;
  const ringW = Math.min(W, H) * 0.13;

  const actualTotal = BUDGET_CATEGORIES.reduce((sum, c) => sum + (Number(actualMap[c.id]) || 0), 0);
  const useActual = actualTotal > 0;
  const baseSum = useActual ? actualTotal : Math.max(1, totalBudget);

  let startAngle = -Math.PI / 2;
  BUDGET_CATEGORIES.forEach(cat => {
    const val = useActual ? (Number(actualMap[cat.id]) || 0) : totalBudget * cat.ratio;
    const sweep = (val / baseSum) * Math.PI * 2;
    if (sweep <= 0.002) return;
    ctx.beginPath();
    ctx.arc(cx, cy, R, startAngle, startAngle + sweep - 0.02);
    ctx.strokeStyle = cat.color;
    ctx.lineWidth = ringW;
    ctx.lineCap = 'butt';
    ctx.stroke();
    startAngle += sweep;
  });

  // 中心文字
  const pct = totalBudget > 0 ? Math.round((actualTotal / totalBudget) * 100) : 0;
  const over = actualTotal > totalBudget && totalBudget > 0;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A6F66';
  ctx.font = '600 13px "PingFang SC", sans-serif';
  ctx.fillText(useActual ? '已支出占比' : '建议科学分配', cx, cy - 22);

  ctx.fillStyle = over ? '#B8403A' : '#2E2723';
  ctx.font = '700 32px Georgia, monospace';
  ctx.fillText(useActual ? `${pct}%` : '100%', cx, cy + 12);

  ctx.fillStyle = over ? '#B8403A' : '#96764A';
  ctx.font = '600 13px "PingFang SC", sans-serif';
  const sub = useActual
    ? (over ? `超支 ¥${(actualTotal - totalBudget).toLocaleString()}` : `余 ¥${(totalBudget - actualTotal).toLocaleString()}`)
    : `总预算 ¥${Number(totalBudget || 0).toLocaleString()}`;
  ctx.fillText(sub, cx, cy + 36);
}

/** 渲染 300dpi A4 婚礼当日分钟级总控执行表（发给总管/伴郎伴娘/四大金刚人手一份！） */
export function renderRunSheetPrintCanvas(state, { watermark = false } = {}) {
  const W = 1654;
  const H = 2339;
  const cvs = document.createElement('canvas');
  cvs.width = W;
  cvs.height = H;
  const ctx = cvs.getContext('2d');

  const theme = WEDDING_THEMES[state.themeId] || WEDDING_THEMES.champagne;
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, W, H);

  const M = 84;
  const innerW = W - M * 2;

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 24px Georgia, serif';
  ctx.fillText('WEDDING DAY MASTER RUN-SHEET  ·  婚礼当日分钟级总控执行表', W / 2, 134);

  ctx.fillStyle = theme.ink;
  ctx.font = '700 56px Georgia, "Songti SC", "PingFang SC", serif';
  ctx.fillText(`${state.groomName || '沈知远'} & ${state.brideName || '林初夏'} · 婚礼总控日程`, W / 2, 212);

  ctx.fillStyle = theme.muted;
  ctx.font = '500 25px "PingFang SC", sans-serif';
  ctx.fillText(`日期：${state.weddingDate || '2026-10-01'}    |    场地：${state.venueName || '悦榕庄海景宴会厅'}    |    地址：${state.venueAddress || '详情见请柬'}`, W / 2, 264);

  // 表头
  const tableTop = 318;
  const colW = [165, 515, 305, innerW - 985];
  const headers = ['时间', '核心环节与执行事项', '责任人 / 团队', '关键备忘与避坑提示'];

  ctx.fillStyle = theme.ink;
  ctx.fillRect(M, tableTop, innerW, 64);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "PingFang SC", sans-serif';
  let cx = M;
  headers.forEach((h, i) => {
    ctx.fillText(h, cx + 18, tableTop + 42);
    cx += colW[i];
  });

  // 表格行
  const rows = state.runsheet || [];
  let y = tableTop + 64;
  const maxRowH = Math.min(168, Math.floor((H - tableTop - 250) / Math.max(1, rows.length)));

  rows.forEach((row, idx) => {
    if (y + maxRowH > H - 170) return;
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : theme.paperAlt;
    ctx.fillRect(M, y, innerW, maxRowH);
    ctx.strokeStyle = theme.accentSoft;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(M, y, innerW, maxRowH);

    // 竖线
    let vx = M;
    for (let i = 0; i < 3; i++) {
      vx += colW[i];
      ctx.beginPath();
      ctx.moveTo(vx, y);
      ctx.lineTo(vx, y + maxRowH);
      ctx.stroke();
    }

    // 内容
    ctx.fillStyle = theme.accent;
    ctx.font = '700 28px Georgia, monospace';
    ctx.fillText(row.time || '', M + 20, y + 54);

    ctx.fillStyle = theme.ink;
    ctx.font = '700 24px "PingFang SC", sans-serif';
    drawWrappedCell(ctx, row.title || '', M + colW[0] + 18, y + 50, colW[1] - 32, 34, 3);

    ctx.fillStyle = theme.ink;
    ctx.font = '500 22px "PingFang SC", sans-serif';
    drawWrappedCell(ctx, row.owner || '', M + colW[0] + colW[1] + 18, y + 50, colW[2] - 32, 32, 3);

    ctx.fillStyle = theme.muted;
    ctx.font = '500 21px "PingFang SC", sans-serif';
    drawWrappedCell(ctx, row.note || '', M + colW[0] + colW[1] + colW[2] + 18, y + 50, colW[3] - 32, 32, 3);

    y += maxRowH;
  });

  // 底部总管急救提示栏
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.muted;
  ctx.font = '600 22px "PingFang SC", sans-serif';
  ctx.fillText('✨ 建议打印 6 份分发给：婚礼总管 · 伴郎长 · 伴娘长 · 酒店宴会经理 · 司仪 · 摄影总控，确保全场丝滑零差错', W / 2, H - 108);

  if (watermark) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(130, 108, 86, 0.14)';
    ctx.font = '700 72px "PingFang SC", sans-serif';
    ctx.fillText('ATELIER VOW 预览样张 · 激活后无水印导出', 0, 0);
    ctx.restore();
  }

  return cvs;
}

function drawWrappedCell(ctx, text, x, y, maxW, lineH, maxLines) {
  const chars = Array.from(String(text || ''));
  let line = '';
  let count = 0;
  for (const ch of chars) {
    if (ctx.measureText(line + ch).width > maxW && line) {
      ctx.fillText(line, x, y + count * lineH);
      count++;
      line = ch;
      if (count >= maxLines) return;
    } else {
      line += ch;
    }
  }
  if (line && count < maxLines) ctx.fillText(line, x, y + count * lineH);
}

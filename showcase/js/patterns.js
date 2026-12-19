// ============================================================
// 《做一张包装纸》16款高清矢量无缝花纹与 300dpi 印刷排版引擎
// 100% 复刻原片 01~11 号全部花纹（含 The Birthday Gazette 复古报纸融合版面）
// + 新增 12~16 号小红书高需求节日/情侣/暴富主题
// ============================================================

export const WRAPPING_PATTERNS = [
  { id: 'gray_dots', code: '01', name: '灰色波点', bg: '#F7F6F2', accent: '#B8B5AD', textColor: '#4A4843', thumbBg: '#F4F3EE' },
  { id: 'mint_bow', code: '02', name: '薄荷蝴蝶结', bg: '#CBEFE3', accent: '#3B8F77', textColor: '#276754', thumbBg: '#C4ECDF' },
  { id: 'candy_cane', code: '03', name: '粉色拐杖糖', bg: '#FFE5EC', accent: '#E63963', textColor: '#C92A52', thumbBg: '#FFE0E9' },
  { id: 'bw_dots', code: '04', name: '白底黑波点', bg: '#FFFFFF', accent: '#22242A', textColor: '#1D1F24', thumbBg: '#FFFFFF' },
  { id: 'newspaper', code: '05', name: '复古报纸', bg: '#EFE9DC', accent: '#2D2A26', textColor: '#23201D', thumbBg: '#ECE5D5' },
  { id: 'blue_stars', code: '06', name: '蓝色星星', bg: '#F4F8FF', accent: '#6B9EF5', textColor: '#3B6FD4', thumbBg: '#EEF5FF' },
  { id: 'film_strip', code: '07', name: '胶片底片', bg: '#FAF7F0', accent: '#262423', textColor: '#262423', thumbBg: '#F4EFE6' },
  { id: 'cherry', code: '08', name: '樱桃', bg: '#FFF9F2', accent: '#D9383A', textColor: '#B8292B', thumbBg: '#FFF5EA' },
  { id: 'sprinkles', code: '09', name: '彩糖', bg: '#FFFDF8', accent: '#FF8FAB', textColor: '#D6456B', thumbBg: '#FFFDF7' },
  { id: 'bw_numbers', code: '10', name: '黑白数字', bg: '#FFFFFF', accent: '#1F2328', textColor: '#1F2328', thumbBg: '#FFFFFF' },
  { id: 'tiffany_pearl', code: '11', name: 'Tiffany 蓝珍珠', bg: '#81D8D0', accent: '#FFFFFF', textColor: '#135D56', thumbBg: '#81D8D0' },
  { id: 'love_hearts', code: '12', name: '恋爱满屏心', bg: '#FFF0F3', accent: '#FF4D6D', textColor: '#C9184A', thumbBg: '#FFE8EE' },
  { id: 'xmas_holly', code: '13', name: '圣诞松枝果', bg: '#F4F9F4', accent: '#2B7A4B', textColor: '#B92B27', thumbBg: '#EAF4EC' },
  { id: 'lucky_gold', code: '14', name: '暴富小元宝', bg: '#FFF8E7', accent: '#E89C1E', textColor: '#B5381A', thumbBg: '#FFF3D6' },
  { id: 'daisy_cream', code: '15', name: '奶黄小雏菊', bg: '#FFFBEA', accent: '#F4B41A', textColor: '#6B5314', thumbBg: '#FFF8DC' },
  { id: 'dopamine_check', code: '16', name: '多巴胺棋盘', bg: '#FFF5F8', accent: '#FFB3C6', textColor: '#9D2B54', thumbBg: '#FFEBF1' }
];

/**
 * 绘制花纹缩略卡片预览小图 (160x100)
 */
export function renderPatternThumbnail(patternId) {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 100;
  renderWrappingPaperSheet(c, {
    patternId,
    photoCount: 0,
    stickers: [],
    sideText: '',
    density: 'normal',
    isThumb: true
  });
  return c.toDataURL('image/png');
}

/**
 * 在任意尺寸目标 Canvas 上完整渲染包装纸（既可用于 800px 实时预览，也可用于 3508x4961 真 300dpi 印刷导出）
 * @param {HTMLCanvasElement} canvas
 * @param {Object} opts
 */
export function renderWrappingPaperSheet(canvas, opts = {}) {
  const {
    patternId = 'blue_stars',
    photoCount = 2,
    stickers = [], // Array of HTMLCanvasElement
    sideText = 'Happy Birthday',
    density = 'normal', // 'compact' | 'normal' | 'large'
    isThumb = false
  } = opts;

  const pat = WRAPPING_PATTERNS.find(p => p.id === patternId) || WRAPPING_PATTERNS[5];
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  ctx.save();
  ctx.fillStyle = pat.bg;
  ctx.fillRect(0, 0, W, H);

  const activeStickers = photoCount > 0 ? stickers.slice(0, photoCount).filter(Boolean) : [];
  const labelText = (sideText === undefined || sideText === null || sideText === '')
    ? 'Happy Birthday'
    : String(sideText).slice(0, 24);

  // 基准列数：A4 竖版在标准密度下横向排 5~6 个单元，与原片一致
  let cols = density === 'compact' ? 7 : (density === 'large' ? 4 : 5);
  if (isThumb) cols = 3;
  const cellW = W / cols;
  const cellH = cellW * (pat.id === 'newspaper' ? 1.18 : 0.96);
  const rows = Math.ceil(H / cellH) + 1;

  // 特殊版式 05：复古报纸《The Birthday Gazette》（照片与文字直接融入英文报纸排版）
  if (pat.id === 'newspaper') {
    drawNewspaperSheet(ctx, W, H, pat, activeStickers, labelText, isThumb, density);
    ctx.restore();
    return;
  }

  // 1. 先铺设全幅精致底纹肌理
  drawPatternBackdrop(ctx, W, H, pat, cellW, isThumb);

  // 2. 如果选择了上传照片（1~3 张），将人像贴纸与文字按错位棋盘格交错铺满整张纸
  if (!isThumb && activeStickers.length > 0) {
    let avatarCounter = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cellW;
        const cy = (r + 0.5) * cellH;
        const isAvatarSlot = (r + c) % 2 === 0;

        if (isAvatarSlot) {
          const stk = activeStickers[avatarCounter % activeStickers.length];
          avatarCounter++;
          const sSize = cellW * 0.78;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(((r + c) % 3 - 1) * 0.05);
          ctx.drawImage(stk, -sSize / 2, -sSize / 2, sSize, sSize);
          ctx.restore();
        } else {
          drawGreetingTypography(ctx, cx, cy, cellW * 0.84, labelText, pat);
        }
      }
    }
  } else if (!isThumb && photoCount === 0 && sideText && sideText.trim()) {
    // 纯花纹模式但用户填写了定制文字时，优雅点缀文字
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 3 === 1) {
          drawGreetingTypography(ctx, (c + 0.5) * cellW, (r + 0.5) * cellH, cellW * 0.84, labelText, pat);
        }
      }
    }
  }

  ctx.restore();
}

/**
 * 绘制照片旁边的定制花体/艺术字（支持自动双行换行与自适应字号）
 */
function drawGreetingTypography(ctx, cx, cy, maxWidth, text, pat) {
  if (!text) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = pat.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 智能拆分为最多两行
  let lines = [];
  const words = text.trim().split(/\s+/);
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  } else if (text.length > 7) {
    const mid = Math.ceil(text.length / 2);
    lines = [text.slice(0, mid), text.slice(mid)];
  } else {
    lines = [text];
  }

  let fontSize = Math.round(maxWidth * (lines.length === 1 ? 0.22 : 0.19));
  ctx.font = `bold italic ${fontSize}px Georgia, "Times New Roman", "Microsoft YaHei", serif`;

  // 若单行超宽则自动缩小字号（复刻原片“太长会自动换行、缩小”）
  const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
  if (widest > maxWidth * 0.92) {
    fontSize = Math.max(10, Math.floor(fontSize * (maxWidth * 0.92) / widest));
    ctx.font = `bold italic ${fontSize}px Georgia, "Times New Roman", "Microsoft YaHei", serif`;
  }

  // 白描边让文字在深色或丰富花纹上也清晰醒目
  ctx.lineJoin = 'round';
  ctx.strokeStyle = pat.id === 'tiffany_pearl' ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.9)';
  ctx.lineWidth = Math.max(2, fontSize * 0.18);

  const lineH = fontSize * 1.22;
  const startY = -((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => {
    const y = startY + i * lineH;
    ctx.strokeText(line, 0, y);
    ctx.fillText(line, 0, y);
  });

  ctx.restore();
}

/**
 * 05 复古报纸版面渲染器（复刻原片 The Birthday Gazette 经典双栏报头与照片嵌版）
 */
function drawNewspaperSheet(ctx, W, H, pat, stickers, labelText, isThumb, density) {
  // 复古旧报纸微黄肌理与暗角线条
  ctx.fillStyle = '#EFE9DC';
  ctx.fillRect(0, 0, W, H);

  if (isThumb) {
    ctx.fillStyle = '#26231F';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('The Birth', 12, 34);
    ctx.strokeStyle = '#26231F';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 44);
    ctx.lineTo(150, 44);
    ctx.moveTo(10, 48);
    ctx.lineTo(150, 48);
    ctx.stroke();
    ctx.fillStyle = '#6B655C';
    for (let y = 58; y < 90; y += 7) {
      ctx.fillRect(12, y, 60, 2.5);
      ctx.fillRect(84, y, 60, 2.5);
    }
    return;
  }

  const blockCols = density === 'large' ? 2 : 3;
  const blockW = W / blockCols;
  const blockH = blockW * 1.28;
  const blockRows = Math.ceil(H / blockH) + 1;

  let stkIdx = 0;
  for (let br = 0; br < blockRows; br++) {
    const y0 = br * blockH;
    for (let bc = 0; bc < blockCols; bc++) {
      const x0 = bc * blockW - (br % 2 === 1 ? blockW * 0.35 : 0);
      drawSingleGazettePage(ctx, x0, y0, blockW, blockH, stickers, stkIdx, labelText);
      stkIdx += 2;
      if (br % 2 === 1 && bc === blockCols - 1) {
        drawSingleGazettePage(ctx, x0 + blockW, y0, blockW, blockH, stickers, stkIdx, labelText);
        stkIdx += 2;
      }
    }
  }
}

function drawSingleGazettePage(ctx, x, y, w, h, stickers, stkStart, labelText) {
  const pad = w * 0.05;
  ctx.save();
  ctx.strokeStyle = 'rgba(45, 42, 38, 0.25)';
  ctx.lineWidth = Math.max(1, w * 0.003);
  ctx.strokeRect(x + pad * 0.5, y + pad * 0.5, w - pad, h - pad);

  // 报头 The Birthday Gazette
  ctx.fillStyle = '#23201C';
  ctx.textAlign = 'center';
  const mastSize = Math.round(w * 0.088);
  ctx.font = `bold ${mastSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText('The Birthday Gazette', x + w / 2, y + pad + mastSize * 0.9);

  // 双细线报眉
  const ruleY = y + pad + mastSize * 1.2;
  ctx.strokeStyle = '#23201C';
  ctx.lineWidth = Math.max(1.5, w * 0.005);
  ctx.beginPath();
  ctx.moveTo(x + pad, ruleY);
  ctx.lineTo(x + w - pad, ruleY);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, w * 0.002);
  ctx.beginPath();
  ctx.moveTo(x + pad, ruleY + w * 0.012);
  ctx.lineTo(x + w - pad, ruleY + w * 0.012);
  ctx.stroke();

  // 内部 2x2 专栏网格：交替放置贴纸头像与报纸专栏报道
  const innerTop = ruleY + w * 0.035;
  const innerH = y + h - pad - innerTop;
  const colW = (w - pad * 2) / 2;
  const rowH = innerH / 2;

  const snippets = [
    ['SPECIAL EDITION', 'A very joyful day', 'celebrated with love,', 'cake & bright smiles', 'all around town.'],
    ['GOOD TIMES ONLY', 'Wishing endless joy,', 'sweet surprises and', 'wonderful memories', 'every single day.']
  ];

  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const cx = x + pad + (c + 0.5) * colW;
      const cy = innerTop + (r + 0.5) * rowH;

      // 分栏竖线
      if (c === 1) {
        ctx.strokeStyle = 'rgba(45,42,38,0.3)';
        ctx.beginPath();
        ctx.moveTo(x + pad + colW, innerTop);
        ctx.lineTo(x + pad + colW, innerTop + innerH);
        ctx.stroke();
      }

      if ((r + c) % 2 === 1 && stickers.length > 0) {
        const stk = stickers[(stkStart + r + c) % stickers.length];
        const s = Math.min(colW, rowH) * 0.84;
        ctx.drawImage(stk, cx - s / 2, cy - s / 2, s, s);
      } else {
        // 定制标题 + 迷你英文新闻排线
        ctx.fillStyle = '#23201C';
        const headSz = Math.max(9, Math.round(colW * 0.135));
        ctx.font = `bold italic ${headSz}px Georgia, "Microsoft YaHei", serif`;
        ctx.fillText(labelText.slice(0, 16), cx, cy - rowH * 0.24);

        const snip = snippets[(r + c) % snippets.length];
        const bodySz = Math.max(7, Math.round(colW * 0.072));
        ctx.font = `${bodySz}px Georgia, serif`;
        ctx.fillStyle = '#544E46';
        snip.forEach((ln, idx) => {
          ctx.fillText(ln, cx, cy - rowH * 0.06 + idx * (bodySz * 1.35));
        });
      }
    }
  }

  ctx.restore();
}

/**
 * 绘制其余 15 款高清矢量底纹元素
 */
function drawPatternBackdrop(ctx, W, H, pat, cellW, isThumb) {
  const step = isThumb ? 48 : cellW * 0.5;
  const cols = Math.ceil(W / step) + 2;
  const rows = Math.ceil(H / step) + 2;

  if (pat.id === 'dopamine_check') {
    const sq = isThumb ? 28 : cellW * 0.33;
    ctx.fillStyle = '#FFD6E3';
    for (let r = 0; r < Math.ceil(H / sq) + 1; r++) {
      for (let c = 0; c < Math.ceil(W / sq) + 1; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(c * sq, r * sq, sq, sq);
      }
    }
    return;
  }

  if (pat.id === 'film_strip') {
    const stripH = isThumb ? 38 : cellW * 0.44;
    const gap = isThumb ? 62 : cellW * 0.96;
    ctx.save();
    for (let y = -stripH; y < H + gap; y += gap) {
      ctx.save();
      ctx.translate(W / 2, y);
      ctx.rotate(-0.08);
      ctx.fillStyle = '#232120';
      ctx.fillRect(-W, -stripH / 2, W * 2, stripH);
      // 上下胶片齿孔与内框
      const hole = stripH * 0.13;
      ctx.fillStyle = pat.bg;
      for (let hx = -W; hx < W; hx += hole * 2.1) {
        ctx.fillRect(hx, -stripH * 0.43, hole, hole);
        ctx.fillRect(hx, stripH * 0.30, hole, hole);
      }
      ctx.fillStyle = '#EAE3D5';
      const frameW = stripH * 0.85;
      for (let fx = -W; fx < W; fx += frameW * 1.18) {
        ctx.fillRect(fx, -stripH * 0.22, frameW, stripH * 0.44);
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (pat.id === 'tiffany_pearl') {
    // 珍珠弧线串 + 白色丝带蝴蝶结
    const bowStep = isThumb ? 80 : cellW * 0.95;
    for (let r = 0; r < Math.ceil(H / bowStep) + 1; r++) {
      for (let c = 0; c < Math.ceil(W / bowStep) + 1; c++) {
        const bx = (c + (r % 2) * 0.5) * bowStep;
        const by = (r + 0.4) * bowStep;
        // 珍珠垂链
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        for (let t = 0; t <= 10; t++) {
          const px = bx - bowStep * 0.5 + (t / 10) * bowStep;
          const py = by + Math.sin((t / 10) * Math.PI) * (bowStep * 0.26);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2, bowStep * 0.032), 0, Math.PI * 2);
          ctx.fill();
        }
        drawRibbonBow(ctx, bx, by, bowStep * 0.22, '#FFFFFF');
      }
    }
    return;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * step + (r % 2 === 1 ? step * 0.5 : 0);
      const y = r * step;

      if (pat.id === 'gray_dots') {
        ctx.fillStyle = '#C9C5BC';
        ctx.beginPath();
        ctx.arc(x, y, step * 0.30, 0, Math.PI * 2);
        ctx.fill();
      } else if (pat.id === 'bw_dots') {
        ctx.fillStyle = '#1E2026';
        ctx.beginPath();
        ctx.arc(x, y, step * 0.11, 0, Math.PI * 2);
        ctx.fill();
      } else if (pat.id === 'mint_bow') {
        if ((r + c) % 2 === 0) drawRibbonBow(ctx, x, y, step * 0.42, '#3E8E78');
      } else if (pat.id === 'candy_cane') {
        if ((r + c) % 2 === 0) drawCandyCane(ctx, x, y, step * 0.36);
        else {
          ctx.fillStyle = '#F25C84';
          ctx.beginPath();
          ctx.arc(x, y, step * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pat.id === 'blue_stars') {
        const col = (r + c) % 2 === 0 ? '#7AA7F7' : '#B7D2FC';
        drawFiveStar(ctx, x, y, step * ((r + c) % 2 === 0 ? 0.26 : 0.17), col, (r * 0.3 + c * 0.2));
      } else if (pat.id === 'cherry') {
        if ((r + c) % 2 === 0) drawCherryPair(ctx, x, y, step * 0.34);
      } else if (pat.id === 'sprinkles') {
        const spColors = ['#FF8FAB', '#FFD166', '#74C0FC', '#7CE0C3', '#C084FC', '#FFA94D'];
        for (let k = 0; k < 3; k++) {
          const sx = x + ((k * 37 + r * 17) % 30 - 15) * (step / 42);
          const sy = y + ((k * 23 + c * 19) % 30 - 15) * (step / 42);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate((r * 3 + c * 5 + k * 1.7));
          ctx.fillStyle = spColors[(r + c + k) % spColors.length];
          ctx.beginPath();
          const w = step * 0.20, h = step * 0.075;
          ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, h / 2) : ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.fill();
          ctx.restore();
        }
      } else if (pat.id === 'bw_numbers') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(((r * 7 + c * 11) % 7 - 3) * 0.18);
        ctx.fillStyle = '#1E2126';
        ctx.font = `bold ${Math.round(step * 0.38)}px Georgia, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String((r * 3 + c * 7) % 10), 0, 0);
        ctx.restore();
      } else if (pat.id === 'love_hearts') {
        const hc = (r + c) % 2 === 0 ? '#FF5D8F' : '#FFA6C1';
        drawHeartIcon(ctx, x, y, step * ((r + c) % 2 === 0 ? 0.26 : 0.17), hc);
      } else if (pat.id === 'xmas_holly') {
        if ((r + c) % 2 === 0) drawHollyBerry(ctx, x, y, step * 0.32);
      } else if (pat.id === 'lucky_gold') {
        if ((r + c) % 2 === 0) drawGoldIngot(ctx, x, y, step * 0.32);
      } else if (pat.id === 'daisy_cream') {
        if ((r + c) % 2 === 0) drawDaisyFlower(ctx, x, y, step * 0.28);
      }
    }
  }
}

function drawRibbonBow(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.16);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // 左耳环与右耳环
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s, -s * 0.85, -s * 1.15, s * 0.55, 0, 0);
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(s, -s * 0.85, s * 1.15, s * 0.55, 0, 0);
  // 飘带脚
  ctx.moveTo(-s * 0.08, s * 0.05);
  ctx.quadraticCurveTo(-s * 0.45, s * 0.65, -s * 0.72, s * 0.95);
  ctx.moveTo(s * 0.08, s * 0.05);
  ctx.quadraticCurveTo(s * 0.45, s * 0.65, s * 0.72, s * 0.95);
  ctx.stroke();
  ctx.restore();
}

function drawCandyCane(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(3, s * 0.32);
  const path = () => {
    ctx.beginPath();
    ctx.arc(0, -s * 0.35, s * 0.36, Math.PI, 0);
    ctx.lineTo(s * 0.36, s * 0.75);
  };
  path();
  ctx.stroke();
  ctx.strokeStyle = '#E63963';
  ctx.setLineDash([Math.max(3, s * 0.22), Math.max(3, s * 0.22)]);
  path();
  ctx.stroke();
  ctx.restore();
}

function drawFiveStar(ctx, x, y, r, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCherryPair(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#4B8B3B';
  ctx.lineWidth = Math.max(1.8, s * 0.11);
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.35);
  ctx.quadraticCurveTo(-s * 0.15, -s * 0.55, s * 0.12, -s * 0.72);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.25, s * 0.44, s * 0.38);
  ctx.stroke();
  // 小绿叶
  ctx.fillStyle = '#5CA84A';
  ctx.beginPath();
  ctx.ellipse(s * 0.32, -s * 0.62, s * 0.28, s * 0.13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // 两颗红樱桃
  ctx.fillStyle = '#D9383A';
  ctx.beginPath();
  ctx.arc(-s * 0.44, s * 0.44, s * 0.32, 0, Math.PI * 2);
  ctx.arc(s * 0.44, s * 0.46, s * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(-s * 0.52, s * 0.34, s * 0.08, 0, Math.PI * 2);
  ctx.arc(s * 0.36, s * 0.36, s * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHeartIcon(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.85);
  ctx.bezierCurveTo(-r * 1.2, r * 0.15, -r * 0.9, -r * 0.9, 0, -r * 0.3);
  ctx.bezierCurveTo(r * 0.9, -r * 0.9, r * 1.2, r * 0.15, 0, r * 0.85);
  ctx.fill();
  ctx.restore();
}

function drawHollyBerry(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2F855A';
  [-0.5, 0.5].forEach(ang => {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.38, s * 0.24, s * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = '#E53E3E';
  [[0, 0], [-s * 0.2, s * 0.16], [s * 0.2, s * 0.16]].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawGoldIngot(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#F59F00';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.12, s * 0.42, s * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FCC419';
  ctx.beginPath();
  ctx.moveTo(-s * 0.8, -s * 0.1);
  ctx.quadraticCurveTo(0, s * 0.85, s * 0.8, -s * 0.1);
  ctx.quadraticCurveTo(0, s * 0.2, -s * 0.8, -s * 0.1);
  ctx.fill();
  ctx.restore();
}

function drawDaisyFlower(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.55, s * 0.24, s * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#FCC419';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

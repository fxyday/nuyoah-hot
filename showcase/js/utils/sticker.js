// ============================================================
// 智能人像白边贴纸抠图引擎 + 9款派对帽/皇冠/兔耳矢量渲染器
// 完美还原原片：「自动抠出人像的头，加一圈白边」+ 宠物/任意照片贴纸化
// ============================================================

export const HAT_STYLES = [
  { id: 'none', name: '不戴', icon: '⊘' },
  { id: 'polka', name: '波点派对', icon: '🎉' },
  { id: 'mintstar', name: '薄荷星星', icon: '⭐' },
  { id: 'crown', name: '小金冠', icon: '👑' },
  { id: 'silver', name: '银色亮片', icon: '✨' },
  { id: 'plaid', name: '格子球球', icon: '🎀' },
  { id: 'santa', name: '圣诞红帽', icon: '🎅' },
  { id: 'bunny', name: '软萌兔耳', icon: '🐰' },
  { id: 'grad', name: '毕业学士', icon: '🎓' }
];

export const STICKER_SHAPES = [
  { id: 'auto', name: '✨ 智能抠人像+白边' },
  { id: 'circle', name: '⭕ 经典圆贴纸+白边' },
  { id: 'flower', name: '🌸 花朵波浪贴+白边' },
  { id: 'heart', name: '💖 恋爱爱心贴+白边' },
  { id: 'squircle', name: '▢ 奶油方圆贴+白边' }
];

/**
 * 生成内置高颜值默认示例头像 1：奶牛小猫咪（复刻原片猫咪头像）
 */
export function createDefaultCatAvatar() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 320;
  const ctx = c.getContext('2d');

  // 浅蓝背景（便于测试智能抠图也能直接抠出猫咪轮廓！）
  ctx.fillStyle = '#BDE6FA';
  ctx.fillRect(0, 0, 320, 320);

  // 猫耳朵
  ctx.fillStyle = '#22252E';
  ctx.beginPath();
  ctx.moveTo(75, 145);
  ctx.lineTo(62, 58);
  ctx.lineTo(135, 96);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(245, 145);
  ctx.lineTo(258, 58);
  ctx.lineTo(185, 96);
  ctx.closePath();
  ctx.fill();

  // 粉耳廓
  ctx.fillStyle = '#FFADB8';
  ctx.beginPath();
  ctx.moveTo(82, 130);
  ctx.lineTo(74, 76);
  ctx.lineTo(120, 102);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(238, 130);
  ctx.lineTo(246, 76);
  ctx.lineTo(200, 102);
  ctx.closePath();
  ctx.fill();

  // 猫脸白底
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.ellipse(160, 180, 96, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  // 奶牛猫黑色刘海斑纹
  ctx.fillStyle = '#22252E';
  ctx.beginPath();
  ctx.ellipse(115, 132, 54, 42, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(206, 132, 52, 40, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // 水汪汪大眼睛
  ctx.fillStyle = '#1E2028';
  ctx.beginPath();
  ctx.arc(122, 178, 16, 0, Math.PI * 2);
  ctx.arc(198, 178, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(117, 172, 5.5, 0, Math.PI * 2);
  ctx.arc(193, 172, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // 腮红与粉鼻子
  ctx.fillStyle = 'rgba(255, 135, 160, 0.45)';
  ctx.beginPath();
  ctx.ellipse(94, 202, 16, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(226, 202, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FF8DA1';
  ctx.beginPath();
  ctx.moveTo(160, 198);
  ctx.lineTo(152, 189);
  ctx.lineTo(168, 189);
  ctx.closePath();
  ctx.fill();

  // W 小嘴与胡须
  ctx.strokeStyle = '#3A3D4D';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(151, 204, 9, 0, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(169, 204, 9, Math.PI * 0.15, Math.PI);
  ctx.stroke();

  return c;
}

/**
 * 生成内置高颜值默认示例头像 2：元气波波头少女（复刻原片双头像交错效果）
 */
export function createDefaultGirlAvatar() {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 320;
  const ctx = c.getContext('2d');

  // 奶油暖底（智能抠图可自动剥离背景）
  ctx.fillStyle = '#FBE8D3';
  ctx.fillRect(0, 0, 320, 320);

  // 后发波波头
  ctx.fillStyle = '#B8432E';
  ctx.beginPath();
  ctx.ellipse(160, 176, 96, 104, 0, 0, Math.PI * 2);
  ctx.fill();

  // 脖颈与衣领
  ctx.fillStyle = '#FFE0CC';
  ctx.fillRect(142, 238, 36, 40);
  ctx.fillStyle = '#FF6B8B';
  ctx.beginPath();
  ctx.ellipse(160, 286, 68, 32, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // 脸庞
  ctx.fillStyle = '#FFE5D4';
  ctx.beginPath();
  ctx.ellipse(160, 178, 68, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // 齐刘海与侧发
  ctx.fillStyle = '#C84B31';
  ctx.beginPath();
  ctx.arc(160, 152, 74, Math.PI * 1.04, Math.PI * 1.96);
  ctx.fill();

  // 笑眼与微笑
  ctx.fillStyle = '#2B2220';
  ctx.beginPath();
  ctx.arc(133, 180, 9, 0, Math.PI * 2);
  ctx.arc(187, 180, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(130, 177, 3.2, 0, Math.PI * 2);
  ctx.arc(184, 177, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // 腮红
  ctx.fillStyle = 'rgba(255, 110, 135, 0.42)';
  ctx.beginPath();
  ctx.ellipse(115, 200, 14, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(205, 200, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 甜美笑容
  ctx.strokeStyle = '#D9534F';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(160, 198, 17, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  return c;
}

/**
 * 从 File / DataURL 加载 Image 对象
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * 智能边缘洪泛抠图（剥离四周背景色，保留中心人物/宠物主体；若照片背景极复杂则平滑融合椭圆主体保护罩）
 */
function extractSubjectCanvas(sourceImg, size = 280, zoom = 1, offsetX = 0, offsetY = 0) {
  const work = document.createElement('canvas');
  work.width = size;
  work.height = size;
  const wctx = work.getContext('2d', { willReadFrequently: true });

  // 居中正方形裁切绘制原图
  const sw = sourceImg.width || size;
  const sh = sourceImg.height || size;
  const minSide = Math.min(sw, sh) / Math.max(0.5, zoom);
  const sx = (sw - minSide) / 2 - offsetX * (minSide * 0.4);
  const sy = (sh - minSide) / 2 - offsetY * (minSide * 0.4);
  wctx.drawImage(sourceImg, sx, sy, minSide, minSide, 0, 0, size, size);

  const imgData = wctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  // 采样四边边缘像素提取主要背景色簇
  const samples = [];
  const step = Math.max(4, Math.floor(size / 24));
  for (let i = 0; i < size; i += step) {
    const pushPx = (x, y) => {
      const idx = (y * size + x) * 4;
      if (d[idx + 3] > 200) samples.push([d[idx], d[idx + 1], d[idx + 2]]);
    };
    pushPx(i, 2);
    pushPx(2, i);
    pushPx(size - 3, i);
  }

  if (samples.length < 4) return work;

  // 从边缘向内 BFS 洪泛抠除与边缘相似的背景区域，同时保护中心人脸核心区
  const visited = new Uint8Array(size * size);
  const isBg = new Uint8Array(size * size);
  const queue = new Int32Array(size * size);
  let head = 0;
  let tail = 0;

  const colorDistSq = (r, g, b, sr, sg, sb) => {
    const dr = r - sr;
    const dg = g - sg;
    const db = b - sb;
    return dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
  };

  const matchesEdgeBg = (x, y) => {
    // 中心椭圆核心区强制保护（不把白衣服/眼白误抠）
    const nx = (x - size * 0.5) / (size * 0.25);
    const ny = (y - size * 0.54) / (size * 0.30);
    if (nx * nx + ny * ny < 1.0) return false;

    const idx = (y * size + x) * 4;
    const r = d[idx], g = d[idx + 1], b = d[idx + 2];
    // 与最接近的边缘采样点比较
    let minD = 999999;
    for (let k = 0; k < samples.length; k += 2) {
      const s = samples[k];
      const dist = colorDistSq(r, g, b, s[0], s[1], s[2]);
      if (dist < minD) minD = dist;
      if (minD < 1350) return true;
    }
    return minD < 1350;
  };

  const enqueue = (x, y) => {
    const p = y * size + x;
    if (!visited[p]) {
      visited[p] = 1;
      if (matchesEdgeBg(x, y)) {
        isBg[p] = 1;
        queue[tail++] = p;
      }
    }
  };

  for (let i = 0; i < size; i++) {
    enqueue(i, 0);
    enqueue(0, i);
    enqueue(size - 1, i);
    // 底边只从左右两侧角进入，保留底部肩膀连接
    if (i < size * 0.2 || i > size * 0.8) enqueue(i, size - 1);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % size;
    const y = (p / size) | 0;
    if (x > 0) enqueue(x - 1, y);
    if (x < size - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < size - 1) enqueue(x, y + 1);
  }

  // 统计抠除比例：若背景极其杂乱导致抠除不足 12%，自动启用优雅的圆润人像胸像遮罩（同原片圆形兜底策略）
  let bgCount = 0;
  for (let i = 0; i < isBg.length; i++) bgCount += isBg[i];
  const bgRatio = bgCount / (size * size);

  if (bgRatio < 0.12 || bgRatio > 0.86) {
    // 使用柔和圆润人像贴纸蒙版
    const out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    const octx = out.getContext('2d');
    octx.beginPath();
    octx.arc(size / 2, size / 2, size * 0.43, 0, Math.PI * 2);
    octx.closePath();
    octx.clip();
    octx.drawImage(work, 0, 0);
    return out;
  }

  // 应用柔和羽化边缘，同时裁成圆润底边防止生硬直角
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      const dx = (x - size / 2) / (size * 0.46);
      const dy = (y - size / 2) / (size * 0.46);
      if (isBg[p] || dx * dx + dy * dy > 1.0) {
        d[p * 4 + 3] = 0;
      }
    }
  }
  wctx.putImageData(imgData, 0, 0);
  return work;
}

function applyShapeClip(ctx, shape, cx, cy, r) {
  ctx.beginPath();
  if (shape === 'heart') {
    const topY = cy - r * 0.35;
    ctx.moveTo(cx, cy + r * 0.88);
    ctx.bezierCurveTo(cx - r * 1.22, cy + r * 0.18, cx - r * 0.95, cy - r * 0.98, cx, topY);
    ctx.bezierCurveTo(cx + r * 0.95, cy - r * 0.98, cx + r * 1.22, cy + r * 0.18, cx, cy + r * 0.88);
  } else if (shape === 'flower') {
    const petals = 10;
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const rad = r * (0.88 + 0.12 * Math.cos(a * petals));
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  } else if (shape === 'squircle') {
    const s = r * 0.88;
    const cr = r * 0.36;
    ctx.moveTo(cx - s + cr, cy - s);
    ctx.arcTo(cx + s, cy - s, cx + s, cy + s, cr);
    ctx.arcTo(cx + s, cy + s, cx - s, cy + s, cr);
    ctx.arcTo(cx - s, cy + s, cx - s, cy - s, cr);
    ctx.arcTo(cx - s, cy - s, cx + s, cy - s, cr);
  } else {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
  ctx.closePath();
}

/**
 * 绘制 9 款高颜值派对帽 / 皇冠 / 兔耳 / 学士帽
 */
export function drawPartyHat(ctx, hatId, cx, topY, scale = 1, tiltDeg = 0) {
  if (!hatId || hatId === 'none') return;
  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.scale(scale, scale);

  // 帽子外白边贴纸底衬
  const drawConeOutline = (w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -h - 10);
    ctx.lineTo(-w - 8, 8);
    ctx.quadraticCurveTo(0, 18, w + 8, 8);
    ctx.closePath();
    ctx.fill();
  };

  if (hatId === 'polka') {
    // 粉色波点派对帽
    drawConeOutline(44, 78);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(-42, 4);
    ctx.quadraticCurveTo(0, 14, 42, 4);
    ctx.closePath();
    ctx.fillStyle = '#FF8FAB';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#FFF0F5';
    [[-16, -20], [12, -12], [-4, -44], [18, -36], [-24, 0], [4, 2]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    // 顶部毛绒球
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(0, -78, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatId === 'mintstar') {
    // 薄荷绿星星派对帽
    drawConeOutline(44, 78);
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(-42, 4);
    ctx.quadraticCurveTo(0, 14, 42, 4);
    ctx.closePath();
    ctx.fillStyle = '#7CE0C3';
    ctx.fill();
    drawMiniStar(ctx, -10, -24, 9, '#FFF3B0');
    drawMiniStar(ctx, 14, -12, 7, '#FFFFFF');
    drawMiniStar(ctx, 2, -48, 7, '#FFF3B0');
    drawMiniStar(ctx, 0, -80, 14, '#FFD166');
  } else if (hatId === 'crown') {
    // 精致立体小金冠
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    const crownPath = () => {
      ctx.beginPath();
      ctx.moveTo(-42, 6);
      ctx.lineTo(-48, -42);
      ctx.lineTo(-20, -18);
      ctx.lineTo(0, -54);
      ctx.lineTo(20, -18);
      ctx.lineTo(48, -42);
      ctx.lineTo(42, 6);
      ctx.closePath();
    };
    crownPath();
    ctx.stroke();
    const g = ctx.createLinearGradient(0, -55, 0, 10);
    g.addColorStop(0, '#FFE066');
    g.addColorStop(1, '#F59F00');
    ctx.fillStyle = g;
    crownPath();
    ctx.fill();
    // 皇冠宝石
    ctx.fillStyle = '#FF6B8B';
    ctx.beginPath();
    ctx.arc(0, -14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#74C0FC';
    ctx.beginPath();
    ctx.arc(-24, -10, 4.5, 0, Math.PI * 2);
    ctx.arc(24, -10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatId === 'silver') {
    // 银色亮片派对帽
    drawConeOutline(42, 78);
    const g = ctx.createLinearGradient(-40, -76, 40, 8);
    g.addColorStop(0, '#F1F3F5');
    g.addColorStop(0.5, '#CED4DA');
    g.addColorStop(1, '#E9ECEF');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(-40, 4);
    ctx.quadraticCurveTo(0, 14, 40, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 12; i++) {
      const sx = ((i * 23) % 52) - 26;
      const sy = -((i * 17) % 60) - 4;
      if (Math.abs(sx) < (76 + sy) * 0.48) {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawMiniStar(ctx, 0, -80, 13, '#A5D8FF');
  } else if (hatId === 'plaid') {
    // 蓝白格子球球帽
    drawConeOutline(44, 78);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.lineTo(-42, 4);
    ctx.quadraticCurveTo(0, 14, 42, 4);
    ctx.closePath();
    ctx.fillStyle = '#74C0FC';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 6;
    for (let k = -60; k <= 60; k += 18) {
      ctx.beginPath();
      ctx.moveTo(k, -85);
      ctx.lineTo(k + 35, 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(k, 20);
      ctx.lineTo(k + 35, -85);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#FF8787';
    ctx.beginPath();
    ctx.arc(0, -79, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatId === 'santa') {
    // 圣诞红帽
    drawConeOutline(48, 74);
    ctx.fillStyle = '#E03131';
    ctx.beginPath();
    ctx.moveTo(14, -70);
    ctx.quadraticCurveTo(-20, -64, -44, 4);
    ctx.lineTo(44, 4);
    ctx.quadraticCurveTo(36, -42, 14, -70);
    ctx.closePath();
    ctx.fill();
    // 白绒帽檐与白绒球
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-48, -6, 96, 20, 10) : ctx.fillRect(-48, -6, 96, 20);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(20, -68, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatId === 'bunny') {
    // 软萌兔耳
    [-24, 24].forEach((ox, idx) => {
      ctx.save();
      ctx.translate(ox, 4);
      ctx.rotate(idx === 0 ? -0.18 : 0.18);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, -40, 17, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFB3C6';
      ctx.beginPath();
      ctx.ellipse(0, -38, 9, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (hatId === 'grad') {
    // 毕业博士学士帽
    ctx.fillStyle = '#212529';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(58, -32);
    ctx.lineTo(0, -12);
    ctx.lineTo(-58, -32);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.fillRect(-30, -22, 60, 22);
    // 金色流苏穗
    ctx.strokeStyle = '#FCC419';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(44, -22);
    ctx.lineTo(44, 6);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMiniStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 生成最终带奶油白边贴纸 + 可选派对帽的高清透明贴纸 Canvas
 * @param {HTMLImageElement|HTMLCanvasElement} sourceImg
 * @param {Object} opts { shape, hat, whiteBorder, zoom, offsetX, offsetY, hatScale, hatTilt }
 */
export function buildPortraitSticker(sourceImg, opts = {}) {
  const {
    shape = 'auto',
    hat = 'none',
    whiteBorder = true,
    zoom = 1,
    offsetX = 0,
    offsetY = 0,
    hatScale = 1,
    hatTilt = -6
  } = opts;

  const outSize = 380;
  const out = document.createElement('canvas');
  out.width = outSize;
  out.height = outSize;
  const ctx = out.getContext('2d');

  // 如果戴了帽子，头像整体略往下留出帽子空间
  const hasHat = hat && hat !== 'none';
  const headCenterY = hasHat ? 222 : 192;
  const headSize = hasHat ? 228 : 264;
  const cx = outSize / 2;

  let coreCanvas;
  if (shape === 'auto') {
    coreCanvas = extractSubjectCanvas(sourceImg, 260, zoom, offsetX, offsetY);
  } else {
    coreCanvas = document.createElement('canvas');
    coreCanvas.width = 260;
    coreCanvas.height = 260;
    const cctx = coreCanvas.getContext('2d');
    applyShapeClip(cctx, shape, 130, 130, 118);
    cctx.clip();

    const sw = sourceImg.width || 260;
    const sh = sourceImg.height || 260;
    const minSide = Math.min(sw, sh) / Math.max(0.5, zoom);
    const sx = (sw - minSide) / 2 - offsetX * (minSide * 0.4);
    const sy = (sh - minSide) / 2 - offsetY * (minSide * 0.4);
    cctx.drawImage(sourceImg, sx, sy, minSide, minSide, 0, 0, 260, 260);
  }

  const drawX = cx - headSize / 2;
  const drawY = headCenterY - headSize / 2;

  // 贴纸柔和投影 + 16方向膨胀奶油白边（真正还原原片剪贴画贴纸质感！）
  if (whiteBorder) {
    const silhouette = document.createElement('canvas');
    silhouette.width = headSize;
    silhouette.height = headSize;
    const sctx = silhouette.getContext('2d');
    sctx.drawImage(coreCanvas, 0, 0, headSize, headSize);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, headSize, headSize);

    ctx.save();
    ctx.shadowColor = 'rgba(40, 45, 75, 0.16)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;

    const borderPx = Math.round(headSize * 0.045); // ~10-12px 白边
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      ctx.drawImage(
        silhouette,
        drawX + Math.cos(ang) * borderPx,
        drawY + Math.sin(ang) * borderPx
      );
    }
    ctx.restore();
    // 再叠一圈纯白盖住内部投影
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ctx.drawImage(
        silhouette,
        drawX + Math.cos(ang) * (borderPx * 0.75),
        drawY + Math.sin(ang) * (borderPx * 0.75)
      );
    }
  }

  // 绘制主体人像/宠物
  ctx.drawImage(coreCanvas, drawX, drawY, headSize, headSize);

  // 绘制头顶派对帽/皇冠
  if (hasHat) {
    drawPartyHat(ctx, hat, cx + (hatTilt * 0.8), drawY + headSize * 0.11, hatScale * 1.05, hatTilt);
  }

  return out;
}

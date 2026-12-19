// ============================================================
// LUMINA 3D · 拾光全系列通用 3D 空间粒子变幻与视差光影引擎
// 零外部依赖 · 纯原生 3D 透视投影 + 实时 3D 几何形态平滑变幻 (Morphing)
// 支持形态：torus(香槟星环) / lotus(法式花冠) / heart(立体爱心) / helix(星河螺旋) / sphere(星象仪) / wave(极光丝绸)
// 支持交互：鼠标/触屏 3D 镜头视差 + 光尘拖尾 + 点击 3D 粒子涟漪爆发 + 卡片 3D 物理倾斜与镜面扫光
// ============================================================

const PALETTES = {
  cream: {
    colors: [
      [196, 158, 102], // 香槟金
      [226, 190, 142], // 暖珠金
      [230, 178, 182], // 玫瑰雾粉
      [188, 174, 214], // 鸢尾丁香
      [255, 248, 236]  // 珍珠白
    ],
    lineColor: 'rgba(196, 158, 102,',
    orbA: 'rgba(246, 224, 194, 0.32)',
    orbB: 'rgba(242, 214, 220, 0.24)',
    additive: false
  },
  wedding: {
    colors: [
      [191, 154, 98],  // 执手香槟
      [235, 212, 178], // 奶油象牙
      [228, 186, 192], // 晨露玫瑰
      [152, 176, 156], // 鼠尾草绿
      [255, 250, 242]  // 婚纱柔白
    ],
    lineColor: 'rgba(186, 148, 94,',
    orbA: 'rgba(247, 232, 208, 0.36)',
    orbB: 'rgba(232, 212, 218, 0.25)',
    additive: false
  },
  memory: {
    colors: [
      [204, 156, 106], // 暖琥珀金
      [234, 174, 180], // 樱花粉
      [246, 214, 168], // 烛光金
      [188, 168, 216], // 晚霞紫
      [255, 246, 232]  // 星光白
    ],
    lineColor: 'rgba(202, 156, 104,',
    orbA: 'rgba(248, 222, 196, 0.34)',
    orbB: 'rgba(242, 206, 216, 0.26)',
    additive: false
  },
  ink: {
    colors: [
      [218, 186, 138], // 暖砂金
      [246, 226, 188], // 星辉白金
      [148, 182, 232], // 冰河星蓝
      [196, 170, 228], // 月光紫
      [255, 250, 240]  // 晨星白
    ],
    lineColor: 'rgba(214, 182, 138,',
    orbA: 'rgba(62, 92, 150, 0.24)',
    orbB: 'rgba(214, 182, 138, 0.14)',
    additive: true
  },
  radar: {
    colors: [
      [186, 142, 86],  // 雷达香槟金
      [126, 164, 138], // 翡翠鼠尾草
      [214, 156, 156], // 玫瑰金
      [228, 198, 148], // 暖光金
      [255, 249, 240]  // 纯白光点
    ],
    lineColor: 'rgba(179, 141, 91,',
    orbA: 'rgba(242, 226, 200, 0.32)',
    orbB: 'rgba(212, 228, 218, 0.24)',
    additive: false
  }
};

export const SHAPE_LABELS = {
  torus: '✦ 星环光晕',
  lotus: '❀ 法式花冠',
  helix: '〰 银河螺旋',
  heart: '♡ 立体星心',
  sphere: '◎ 悬浮星象仪',
  wave: '≈ 极光丝绸'
};

function computeFormationTargets(shape, count, scale = 1) {
  const pts = new Array(count);
  const s = scale;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const phi = Math.acos(1 - 2 * (i + 0.5) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    let x = 0, y = 0, z = 0;

    if (shape === 'torus') {
      const a = u * Math.PI * 2 * 5;
      const b = (i % 24) / 24 * Math.PI * 2;
      const R = 210 * s;
      const r = (58 + 18 * Math.sin(a * 2)) * s;
      x = (R + r * Math.cos(b)) * Math.cos(a);
      y = (R + r * Math.cos(b)) * Math.sin(a) * 0.62;
      z = r * Math.sin(b) * 1.45;
    } else if (shape === 'lotus') {
      const layer = i % 3;
      const petals = layer === 0 ? 6 : (layer === 1 ? 8 : 12);
      const t = u * Math.PI * 2 * 3;
      const rad = (90 + layer * 62 + 48 * Math.sin(petals * t)) * s;
      x = Math.cos(t) * rad;
      z = Math.sin(t) * rad;
      y = (Math.cos(petals * t) * 42 + (layer - 1) * 46) * s;
    } else if (shape === 'helix') {
      const strand = i % 2 === 0 ? 1 : -1;
      const t = (u - 0.5) * Math.PI * 5.2;
      const R = (145 + Math.sin(t * 1.5) * 32) * s;
      x = Math.cos(t) * R * strand;
      y = (u - 0.5) * 360 * s;
      z = Math.sin(t) * R * strand;
    } else if (shape === 'heart') {
      const t = u * Math.PI * 2;
      const layer = ((i % 9) - 4) / 4;
      const spread = 1 - Math.abs(layer) * 0.28;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      x = hx * 11.2 * spread * s;
      y = hy * 11.2 * spread * s;
      z = layer * 88 * Math.sin(Math.max(0.15, Math.abs(Math.sin(t)))) * s;
    } else if (shape === 'sphere') {
      const R = (i % 7 === 0 ? 245 : 178) * s;
      x = R * Math.sin(phi) * Math.cos(theta);
      y = R * Math.cos(phi);
      z = R * Math.sin(phi) * Math.sin(theta);
    } else {
      // wave: 3D 丝绸波浪曲面
      const cols = Math.ceil(Math.sqrt(count * 1.5));
      const rows = Math.ceil(count / cols);
      const gx = (i % cols) / Math.max(1, cols - 1) - 0.5;
      const gz = Math.floor(i / cols) / Math.max(1, rows - 1) - 0.5;
      x = gx * 520 * s;
      z = gz * 340 * s;
      y = (Math.sin(gx * 5.4) * 58 + Math.cos(gz * 4.2) * 44) * s;
    }

    // 外层微尘增加空间包裹感
    if (i % 5 === 0) {
      x *= 1.48;
      y *= 1.38;
      z *= 1.35;
    }
    pts[i] = { x, y, z };
  }
  return pts;
}

/**
 * 初始化全屏 3D 空间动态粒子与形态变幻画布
 */
export function initSpatialBackdrop(options = {}) {
  const {
    canvasId = 'spatial3dCanvas',
    palette = 'cream',
    shapes = ['torus', 'lotus', 'helix', 'sphere', 'wave'],
    particleCount = 135,
    autoMorphMs = 9500,
    connectDist = 86,
    showSwitcher = true,
    radarRings = false
  } = options;

  let cvs = document.getElementById(canvasId);
  if (!cvs) {
    cvs = document.createElement('canvas');
    cvs.id = canvasId;
    cvs.className = 'spatial-3d-canvas';
    cvs.setAttribute('aria-hidden', 'true');
    document.body.prepend(cvs);
  }
  const ctx = cvs.getContext('2d');
  if (!ctx) return null;

  let palKey = PALETTES[palette] ? palette : 'cream';
  let pal = PALETTES[palKey];
  let shapeIdx = 0;
  let currentShape = shapes[0] || 'torus';

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(1.75, window.devicePixelRatio || 1);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(1.75, window.devicePixelRatio || 1);
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    cvs.style.width = W + 'px';
    cvs.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const count = W < 640 ? Math.min(88, particleCount) : particleCount;
  const scaleFactor = W < 640 ? 0.68 : 1.05;
  let targets = computeFormationTargets(currentShape, count, scaleFactor);

  const particles = Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - 0.5) * 600,
    y: (Math.random() - 0.5) * 500,
    z: (Math.random() - 0.5) * 400,
    vx: 0,
    vy: 0,
    vz: 0,
    r: 1.5 + (i % 5) * 0.72,
    colorIdx: i % 5,
    phase: Math.random() * Math.PI * 2,
    isStar: i % 7 === 0,
    isPetal: i % 11 === 0
  }));

  // 鼠标/触控流光拖尾与点击爆发粒子
  const bursts = [];
  const trails = [];
  let mx = 0, my = 0; // 归一化 [-1, 1]
  let smx = 0, smy = 0;
  let lastTrailAt = 0;

  function spawnBurst(clientX, clientY, amount = 22) {
    const cx = clientX;
    const cy = clientY;
    for (let i = 0; i < amount; i++) {
      const ang = (Math.PI * 2 * i) / amount + (Math.random() - 0.5) * 0.4;
      const spd = 1.4 + Math.random() * 4.4;
      const c = pal.colors[i % pal.colors.length];
      bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        r: 1.8 + Math.random() * 2.8,
        life: 1,
        decay: 0.018 + Math.random() * 0.018,
        c,
        star: i % 3 === 0
      });
    }
    if (bursts.length > 260) bursts.splice(0, bursts.length - 260);
  }

  function onPointerMove(e) {
    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;
    mx = (pt.clientX / Math.max(1, W)) * 2 - 1;
    my = (pt.clientY / Math.max(1, H)) * 2 - 1;

    const now = performance.now();
    if (now - lastTrailAt > 28) {
      lastTrailAt = now;
      const c = pal.colors[Math.floor(Math.random() * pal.colors.length)];
      trails.push({
        x: pt.clientX,
        y: pt.clientY,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.4 - Math.random() * 0.8,
        r: 1.5 + Math.random() * 2.2,
        life: 0.88,
        c
      });
      if (trails.length > 75) trails.shift();
    }
  }

  function onPointerDown(e) {
    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;
    spawnBurst(pt.clientX, pt.clientY, 16);
    // 给 3D 粒子一个温柔的呼吸推力
    for (let i = 0; i < particles.length; i += 2) {
      particles[i].vx += (Math.random() - 0.5) * 9;
      particles[i].vy += (Math.random() - 0.5) * 9;
      particles[i].vz += (Math.random() - 0.5) * 9;
    }
  }

  window.addEventListener('mousemove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  // 可选：精致悬浮 3D 粒子形态切换胶囊（让用户直观感受到「各种变幻效果」）
  let switcherBtn = null;
  function updateSwitcherText() {
    if (switcherBtn) {
      switcherBtn.innerHTML = `<span class="s3d-pulse"></span><span>3D 光景 · ${SHAPE_LABELS[currentShape] || currentShape}</span>`;
    }
  }

  function morphTo(nextShape) {
    currentShape = nextShape;
    const idx = shapes.indexOf(nextShape);
    if (idx >= 0) shapeIdx = idx;
    targets = computeFormationTargets(currentShape, count, W < 640 ? 0.68 : 1.05);
    // 切换形态时施加一瞬间 3D 螺旋散射张力，变幻极其惊艳
    for (let i = 0; i < particles.length; i++) {
      const a = (i / particles.length) * Math.PI * 2;
      particles[i].vx += Math.cos(a) * 14;
      particles[i].vy += (Math.random() - 0.5) * 12;
      particles[i].vz += Math.sin(a) * 14;
    }
    updateSwitcherText();
  }

  function nextMorph() {
    shapeIdx = (shapeIdx + 1) % shapes.length;
    morphTo(shapes[shapeIdx]);
  }

  if (showSwitcher && !document.getElementById('spatialMorphPill')) {
    switcherBtn = document.createElement('button');
    switcherBtn.type = 'button';
    switcherBtn.id = 'spatialMorphPill';
    switcherBtn.className = 'spatial-morph-pill';
    switcherBtn.title = '点击切换 3D 动态粒子星阵变幻形态';
    switcherBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      nextMorph();
      spawnBurst(ev.clientX || W - 80, ev.clientY || H - 40, 26);
    });
    document.body.appendChild(switcherBtn);
    updateSwitcherText();
  }

  let autoTimer = autoMorphMs > 0 ? setInterval(() => {
    if (!document.hidden) nextMorph();
  }, autoMorphMs) : null;

  // 绘制柔光十字星芒
  function drawStar(x, y, r, colorStr, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = Math.max(0.8, r * 0.34);
    ctx.beginPath();
    ctx.moveTo(x - r * 2.4, y);
    ctx.lineTo(x + r * 2.4, y);
    ctx.moveTo(x, y - r * 2.4);
    ctx.lineTo(x, y + r * 2.4);
    ctx.stroke();
    ctx.restore();
  }

  // 绘制柔和漂浮花瓣
  function drawPetal(x, y, r, rot, colorStr, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colorStr;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 2.1, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let t = 0;
  let rafId = 0;
  const projected = new Array(count);

  function frame() {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) return;

    t += 0.011;
    smx += (mx - smx) * 0.045;
    smy += (my - smy) * 0.045;

    ctx.clearRect(0, 0, W, H);

    // 1. 流动变幻的 3D 空气感极光光晕层（呼吸与视差位移）
    const ox1 = W * (0.18 + Math.sin(t * 0.42) * 0.08 - smx * 0.06);
    const oy1 = H * (0.16 + Math.cos(t * 0.36) * 0.07 - smy * 0.06);
    const g1 = ctx.createRadialGradient(ox1, oy1, 10, ox1, oy1, Math.max(W, H) * 0.46);
    g1.addColorStop(0, pal.orbA);
    g1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const ox2 = W * (0.82 + Math.cos(t * 0.35) * 0.09 + smx * 0.06);
    const oy2 = H * (0.82 + Math.sin(t * 0.4) * 0.08 + smy * 0.06);
    const g2 = ctx.createRadialGradient(ox2, oy2, 10, ox2, oy2, Math.max(W, H) * 0.48);
    g2.addColorStop(0, pal.orbB);
    g2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // 3D 旋转矩阵（自动优雅巡航 + 鼠标 3D 镜头倾角）
    const rotY = t * 0.38 + smx * 0.72;
    const rotX = Math.sin(t * 0.25) * 0.24 - smy * 0.52;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    const cx = W * 0.5 + smx * 26;
    const cy = H * 0.46 + smy * 20;
    const fov = 560;

    // 可选：3D 雷达经纬轨道光环（为雷达看板与星象仪注入强烈立体纵深感）
    if (radarRings || currentShape === 'sphere' || currentShape === 'torus') {
      ctx.save();
      const ringAlpha = radarRings ? 0.22 : 0.13;
      const ringRadii = radarRings ? [150, 235, 315] : [185, 265];
      ringRadii.forEach((rad, ri) => {
        ctx.beginPath();
        const segs = 64;
        const tilt = ri * 0.55 + t * (ri % 2 === 0 ? 0.22 : -0.18);
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          let rx = Math.cos(a) * rad;
          let ry = Math.sin(a) * rad * Math.sin(tilt);
          let rz = Math.sin(a) * rad * Math.cos(tilt);
          // 应用 3D 镜头旋转
          const x1 = rx * cosY - rz * sinY;
          const z1 = rx * sinY + rz * cosY;
          const y2 = ry * cosX - z1 * sinX;
          const z2 = ry * sinX + z1 * cosX;
          const sc = fov / (fov + z2 + 240);
          const px = cx + x1 * sc;
          const py = cy + y2 * sc;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `${pal.lineColor}${ringAlpha})`;
        ctx.lineWidth = ri === 0 ? 1.2 : 0.85;
        ctx.stroke();
      });
      ctx.restore();
    }

    // 2. 更新 3D 粒子弹簧插值（实时形态 Morphing）并投影到屏幕
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const tg = targets[i];
      const wobbleX = Math.sin(t * 1.4 + p.phase) * 8;
      const wobbleY = Math.cos(t * 1.15 + p.phase) * 8;
      const wobbleZ = Math.sin(t * 0.9 + p.phase * 1.3) * 8;

      p.vx = (p.vx + (tg.x + wobbleX - p.x) * 0.022) * 0.86;
      p.vy = (p.vy + (tg.y + wobbleY - p.y) * 0.022) * 0.86;
      p.vz = (p.vz + (tg.z + wobbleZ - p.z) * 0.022) * 0.86;
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      // Y 轴旋转 → X 轴旋转
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const depth = z2 + 280;
      const scale = Math.max(0.18, fov / Math.max(110, fov + depth));
      projected[i] = {
        sx: cx + x1 * scale,
        sy: cy + y2 * scale,
        z: z2,
        scale,
        p
      };
    }

    // 3. 3D 星座光丝连线（仅连接近距离核心粒子，营造轻盈通透空间网）
    const maxLinks = Math.min(count, 84);
    const maxDistSq = connectDist * connectDist;
    ctx.lineWidth = 0.72;
    for (let i = 0; i < maxLinks; i++) {
      const a = projected[i];
      if (a.z > 240) continue;
      for (let j = i + 1; j < maxLinks; j++) {
        const b = projected[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxDistSq) {
          const alpha = (1 - Math.sqrt(d2) / connectDist) * 0.24 * Math.min(1, a.scale);
          ctx.strokeStyle = `${pal.lineColor}${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // 4. 远近景深排序渲染 3D 粒子（近大远小 + 柔光散景光晕 + 星芒/花瓣）
    projected.sort((a, b) => b.z - a.z);
    if (pal.additive) ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < count; i++) {
      const it = projected[i];
      const p = it.p;
      const c = pal.colors[p.colorIdx % pal.colors.length];
      const twinkle = 0.56 + 0.44 * Math.sin(t * 2.4 + p.phase);
      const depthAlpha = Math.max(0.14, Math.min(0.85, (1.15 - it.z / 420) * 0.65)) * twinkle;
      const rr = Math.max(0.9, p.r * it.scale * 1.45);
      const rgb = `rgb(${c[0]},${c[1]},${c[2]})`;

      // 柔和散景光晕
      if (rr > 1.8) {
        const halo = ctx.createRadialGradient(it.sx, it.sy, 0, it.sx, it.sy, rr * 3.8);
        halo.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${(depthAlpha * 0.65).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, rr * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.isPetal) {
        drawPetal(it.sx, it.sy, rr * 0.95, t * 1.2 + p.phase, rgb, depthAlpha * 0.72);
      } else {
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, rr, 0, Math.PI * 2);
        ctx.fill();
        if (p.isStar && it.scale > 0.75) {
          drawStar(it.sx, it.sy, rr, rgb, depthAlpha * 0.85);
        }
      }
    }

    // 5. 鼠标光尘拖尾
    for (let i = trails.length - 1; i >= 0; i--) {
      const tr = trails[i];
      tr.x += tr.vx;
      tr.y += tr.vy;
      tr.life -= 0.024;
      if (tr.life <= 0) { trails.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(${tr.c[0]},${tr.c[1]},${tr.c[2]},${(tr.life * 0.58).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r * tr.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. 点击 3D 涟漪星尘爆发
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.045;
      b.vx *= 0.975;
      b.life -= b.decay;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      const rgb = `rgb(${b.c[0]},${b.c[1]},${b.c[2]})`;
      ctx.fillStyle = `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${(b.life * 0.82).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      if (b.star) drawStar(b.x, b.y, b.r * b.life, rgb, b.life * 0.72);
    }

    ctx.globalCompositeOperation = 'source-over';
  }
  rafId = requestAnimationFrame(frame);

  return {
    morphTo,
    nextMorph,
    burst: spawnBurst,
    setPalette(nextKey) {
      if (PALETTES[nextKey]) {
        palKey = nextKey;
        pal = PALETTES[palKey];
      }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (autoTimer) clearInterval(autoTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      switcherBtn?.remove();
    }
  };
}

/**
 * 为卡片 / 预览展台 / 手机模型注入真实 3D 物理倾斜与动态镜面扫光
 * 兼容动态生成的 DOM（通过事件委托 + 轻量 rAF 插值）
 */
export function initTilt3D(selector = '.tilt-3d', maxDeg = 7.5) {
  let activeEl = null;

  function handleMove(e) {
    const el = e.target?.closest?.(selector);
    if (activeEl && activeEl !== el) {
      activeEl.style.transform = '';
      activeEl.classList.remove('is-tilting');
      activeEl = null;
    }
    if (!el) return;
    activeEl = el;
    const rect = el.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const deg = Number(el.dataset.tiltDeg || maxDeg);
    const rx = (0.5 - py) * deg * 2;
    const ry = (px - 0.5) * deg * 2;
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px) translateZ(10px)`;
    el.classList.add('is-tilting');
  }

  function handleLeave() {
    if (activeEl) {
      activeEl.style.transform = '';
      activeEl.classList.remove('is-tilting');
      activeEl = null;
    }
  }

  document.addEventListener('mousemove', handleMove, { passive: true });
  document.addEventListener('mouseleave', handleLeave, { passive: true });
  return {
    destroy() {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    }
  };
}

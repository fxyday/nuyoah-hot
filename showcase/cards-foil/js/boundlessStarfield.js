// ============================================================
// BOUNDLESS STARFIELD · V10.4 无边界浩瀚星云与动态描线星座引擎 (Page 5)
// 100% 彻底去除外圆框！全屏无界银河星雾 + 240 颗闪烁星尘 + 优雅流星
// 滑入画面时以激光金线一笔一划动态“划出”出生当天对应的真实星座连线，支持指尖星尘涟漪互动！
// ============================================================

import { getZodiacFromDate } from './scrollThemes.js';

export function mountBoundlessStarfield(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 360, H = 640, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let zodiac = getZodiacFromDate(opts.birthdayDate || '2002-12-23');
  let theme = opts.theme || { isDark: true, accent: '#E4BF76', nebulaA: '#64487C', nebulaB: '#B88449' };

  let drawProgress = opts.autoPlay ? 0 : 1; // 0 -> 1 laser-gold animated constellation drawing
  let drawStartTs = performance.now();
  let playing = Boolean(opts.autoPlay);
  let rafId = 0;
  let elapsed = 0;
  let lastTs = performance.now();

  // Persistent background deep-sky stars (independent deterministic hash -> organic full-sky distribution + gentle milky-way cluster!)
  const stars = Array.from({ length: 260 }, (_, i) => {
    const h1 = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1;
    const h3 = Math.abs(Math.sin(i * 419.2 + 74.1) * 43758.5453) % 1;
    // 70% evenly scattered across entire boundless sky, 30% subtly concentrated along soft milky-way sweep
    const x = i < 185 ? h1 : ((h1 * 0.68 + h2 * 0.32) % 1);
    const y = i < 185 ? h2 : Math.max(0.02, Math.min(0.98, 1 - x + (h3 - 0.5) * 0.36));
    return {
      x, y,
      r: 0.45 + (i % 5) * 0.32,
      phase: i * 1.37,
      speed: 0.7 + (i % 4) * 0.45,
      depth: 0.4 + (i % 3) * 0.3
    };
  });

  // Periodic graceful shooting stars + pointer stardust ripples
  const meteors = [];
  const ripples = [];
  let parallaxX = 0, parallaxY = 0;
  let targetPx = 0, targetPy = 0;

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect() || { width: 360, height: 640 };
    W = Math.max(240, rect.width);
    H = Math.max(320, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
  }
  resize();
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  function spawnMeteor() {
    meteors.push({
      x: W * (0.18 + Math.random() * 0.65),
      y: H * (0.06 + Math.random() * 0.32),
      vx: (Math.random() > 0.3 ? 1 : -1) * (170 + Math.random() * 140),
      vy: 90 + Math.random() * 90,
      life: 0,
      maxLife: 0.75 + Math.random() * 0.45
    });
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    targetPx = nx * 18;
    targetPy = ny * 14;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: 0 });
    spawnMeteor();
  });

  function hexToRgba(hex, a) {
    const c = String(hex || '#E4BF76').replace('#', '');
    const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r},${g},${b},${a})`;
  }

  function drawStarburst(x, y, rad, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 4.4);
    g.addColorStop(0, hexToRgba(theme.accent, theme.isDark ? 0.42 : 0.34));
    g.addColorStop(1, hexToRgba(theme.accent, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad * 4.4, 0, Math.PI * 2);
    ctx.fill();

    // 4-point crisp needle star bloom
    ctx.fillStyle = theme.isDark ? '#FFFDF6' : theme.accent;
    ctx.beginPath();
    const L = rad * 3.1, S = rad * 0.36;
    ctx.moveTo(x, y - L); ctx.lineTo(x + S, y - S);
    ctx.lineTo(x + L, y); ctx.lineTo(x + S, y + S);
    ctx.lineTo(x, y + L); ctx.lineTo(x - S, y + S);
    ctx.lineTo(x - L, y); ctx.lineTo(x - S, y - S);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x, y, rad * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt;

    if (playing && drawProgress < 1) {
      drawProgress = Math.min(1, (ts - drawStartTs) / 1350);
    }

    parallaxX += (targetPx - parallaxX) * Math.min(1, dt * 4);
    parallaxY += (targetPy - parallaxY) * Math.min(1, dt * 4);

    if (Math.random() < dt * 0.35 && meteors.length < 2) spawnMeteor();

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    // 1. Boundless drifting Milky-Way aurora nebula washes (ZERO circular frame!)
    const drift1X = W * 0.28 + Math.sin(elapsed * 0.22) * 28 + parallaxX * 0.5;
    const drift1Y = H * 0.34 + Math.cos(elapsed * 0.18) * 22 + parallaxY * 0.5;
    const n1 = ctx.createRadialGradient(drift1X, drift1Y, 10, drift1X, drift1Y, Math.max(W, H) * 0.68);
    n1.addColorStop(0, hexToRgba(theme.nebulaA, theme.isDark ? 0.34 : 0.18));
    n1.addColorStop(0.55, hexToRgba(theme.nebulaA, theme.isDark ? 0.11 : 0.06));
    n1.addColorStop(1, hexToRgba(theme.nebulaA, 0));
    ctx.fillStyle = n1;
    ctx.fillRect(0, 0, W, H);

    const drift2X = W * 0.74 + Math.cos(elapsed * 0.20) * 26 - parallaxX * 0.4;
    const drift2Y = H * 0.56 + Math.sin(elapsed * 0.16) * 24 - parallaxY * 0.4;
    const n2 = ctx.createRadialGradient(drift2X, drift2Y, 10, drift2X, drift2Y, Math.max(W, H) * 0.62);
    n2.addColorStop(0, hexToRgba(theme.nebulaB, theme.isDark ? 0.26 : 0.15));
    n2.addColorStop(0.55, hexToRgba(theme.nebulaB, theme.isDark ? 0.08 : 0.04));
    n2.addColorStop(1, hexToRgba(theme.nebulaB, 0));
    ctx.fillStyle = n2;
    ctx.fillRect(0, 0, W, H);

    // 2. Infinite deep-sky twinkling starfield
    const starRgb = theme.isDark ? '#FFF7E4' : theme.accent;
    for (const s of stars) {
      const tw = 0.26 + 0.74 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      const sx = (s.x * W + parallaxX * s.depth + W) % W;
      const sy = (s.y * H + parallaxY * s.depth + H) % H;
      ctx.fillStyle = hexToRgba(starRgb, tw * (theme.isDark ? 0.82 : 0.46));
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Shooting stars streaking freely across open sky
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      if (m.life >= m.maxLife) { meteors.splice(i, 1); continue; }
      const p = m.life / m.maxLife;
      const alpha = Math.sin(p * Math.PI) * (theme.isDark ? 0.92 : 0.65);
      const hx = m.x + m.vx * m.life;
      const hy = m.y + m.vy * m.life;
      const tx = hx - m.vx * 0.18;
      const ty = hy - m.vy * 0.18;
      const mg = ctx.createLinearGradient(tx, ty, hx, hy);
      mg.addColorStop(0, hexToRgba(theme.accent, 0));
      mg.addColorStop(1, hexToRgba(theme.isDark ? '#FFFDF6' : theme.accent, alpha));
      ctx.strokeStyle = mg;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hx, hy);
      ctx.stroke();
    }

    // 4. Interactive stardust ripples on tap
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.t += dt * 1.4;
      if (rp.t >= 1) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = hexToRgba(theme.accent, (1 - rp.t) * 0.45);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 8 + rp.t * 86, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Animated Laser-Gold Zodiac Constellation Path Drawing in Open Free Space!
    const padX = W * 0.10;
    const padY = H * 0.22;
    const spanW = W * 0.80;
    const spanH = H * 0.46;
    const pts = zodiac.stars.map(([nx, ny, r]) => [
      padX + nx * spanW + parallaxX * 0.85,
      padY + ny * spanH + parallaxY * 0.85,
      r
    ]);

    const totalEdges = zodiac.edges.length;
    const edgeFloat = drawProgress * totalEdges;
    for (let i = 0; i < totalEdges; i++) {
      const segP = Math.max(0, Math.min(1, edgeFloat - i));
      if (segP <= 0) continue;
      const [ai, bi] = zodiac.edges[i];
      const [ax, ay] = pts[ai];
      const [bx, by] = pts[bi];
      const cx = ax + (bx - ax) * segP;
      const cy = ay + (by - ay) * segP;

      // Soft outer gold aura line
      ctx.strokeStyle = hexToRgba(theme.accent, theme.isDark ? 0.22 : 0.16);
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();

      // Crisp laser-gold hairline
      ctx.strokeStyle = hexToRgba(theme.accent, theme.isDark ? 0.82 : 0.72);
      ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();

      // Moving spark at drawing tip
      if (segP > 0.02 && segP < 0.99) {
        drawStarburst(cx, cy, 2.8, 0.95);
      }
    }

    // 6. Constellation Starburst Nodes blooming progressively as laser reaches them
    pts.forEach(([x, y, r], idx) => {
      const threshold = idx / Math.max(1, pts.length);
      const localA = Math.max(0, Math.min(1, (drawProgress - threshold * 0.72) / 0.28));
      if (localA <= 0) return;
      const pulse = 0.88 + 0.16 * Math.sin(elapsed * 2.4 + idx);
      drawStarburst(x, y, r * pulse, localA);
    });

    ctx.restore();
  }
  rafId = requestAnimationFrame(frame);

  return {
    setBirthday(dateStr) {
      zodiac = getZodiacFromDate(dateStr);
      drawProgress = 0;
      drawStartTs = performance.now();
      playing = true;
      return zodiac;
    },
    setTheme(nextTheme) {
      theme = nextTheme;
    },
    replay() {
      drawProgress = 0;
      drawStartTs = performance.now();
      playing = true;
    },
    getZodiac: () => zodiac,
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    }
  };
}

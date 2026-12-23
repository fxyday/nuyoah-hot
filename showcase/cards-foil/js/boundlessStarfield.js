// ============================================================
// BOUNDLESS STARFIELD · V10.5 AWWWARDS 级 3D 粒子星河与彗星拖尾动态星座引擎 (Page 5)
//   - 100% 无边界浩瀚深空：3 层流动银河星雾 + 420 颗 3D 景深视差粒子（近景散景微晕 + 远景细密星尘）
//   - 彗星粒子拖尾动态描线：星座金线一笔划出时，光束前端实时喷洒 90+ 颗飘散金箔微粒！
//   - 光学衍射十字主星芒 + 呼吸光晕环 + 指尖滑动实时触发流动金粉星轨与星尘漩涡！
// ============================================================

import { getZodiacFromDate } from './scrollThemes.js';

export function mountBoundlessStarfield(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 360, H = 640, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let zodiac = getZodiacFromDate(opts.birthdayDate || '2002-12-23');
  let theme = opts.theme || { isDark: true, accent: '#E4BF76', nebulaA: '#64487C', nebulaB: '#B88449' };

  let drawProgress = opts.autoPlay ? 0 : 1;
  let drawStartTs = performance.now();
  let playing = Boolean(opts.autoPlay);
  let paused = false;
  let rafId = 0;
  let elapsed = 0;
  let lastTs = performance.now();

  // 420 multi-depth 3D parallax galaxy particles (75% free cosmos + 25% soft diagonal Milky Way belt!)
  const stars = Array.from({ length: 420 }, (_, i) => {
    const h1 = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1;
    const h3 = Math.abs(Math.sin(i * 419.2 + 74.1) * 43758.5453) % 1;
    const isBand = i >= 310;
    const x = isBand ? h1 : h1;
    const y = isBand ? Math.max(0.02, Math.min(0.98, 1.0 - h1 * 0.85 + (h3 - 0.5) * 0.34)) : h2;
    const z = 0.25 + h3 * 1.15; // depth layer (near = bokeh, far = pinpoint)
    return {
      x, y, z,
      r: (0.35 + (i % 6) * 0.26) * (0.65 + z * 0.55),
      phase: i * 1.43,
      speed: 0.65 + (i % 5) * 0.42,
      vx: (h3 - 0.5) * 4.5 * z,
      vy: -2.2 * z - (i % 3) * 1.1,
      warm: i % 3 === 0
    };
  });

  // Dynamic glowing gold stardust sparks (emitted along laser comet tip & finger pointer drag!)
  const sparks = [];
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

  function spawnSpark(x, y, burst = 1) {
    for (let k = 0; k < burst; k++) {
      if (sparks.length > 220) sparks.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 8 + Math.random() * 34;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 6,
        r: 0.9 + Math.random() * 1.9,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.95
      });
    }
  }

  function spawnMeteor() {
    meteors.push({
      x: W * (0.14 + Math.random() * 0.68),
      y: H * (0.05 + Math.random() * 0.30),
      vx: (Math.random() > 0.25 ? 1 : -1) * (185 + Math.random() * 150),
      vy: 95 + Math.random() * 95,
      life: 0,
      maxLife: 0.75 + Math.random() * 0.45
    });
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    targetPx = (px / Math.max(1, r.width) - 0.5) * 22;
    targetPy = (py / Math.max(1, r.height) - 0.5) * 18;
    spawnSpark(px, py, 2);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    ripples.push({ x: px, y: py, t: 0 });
    spawnSpark(px, py, 16);
    spawnMeteor();
  });

  function hexToRgba(hex, a) {
    const c = String(hex || '#E4BF76').replace('#', '');
    const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function drawOpticalStar(x, y, rad, alpha, pulsePhase) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft outer corona bokeh
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 5.6);
    g.addColorStop(0, hexToRgba(theme.accent, theme.isDark ? 0.50 : 0.36));
    g.addColorStop(0.45, hexToRgba(theme.accent, theme.isDark ? 0.14 : 0.10));
    g.addColorStop(1, hexToRgba(theme.accent, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad * 5.6, 0, Math.PI * 2); ctx.fill();

    // Breathing delicate diffraction ring
    const ringR = rad * (2.6 + Math.sin(elapsed * 2.2 + pulsePhase) * 0.55);
    ctx.strokeStyle = hexToRgba(theme.accent, theme.isDark ? 0.24 : 0.18);
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(x, y, ringR, 0, Math.PI * 2); ctx.stroke();

    // Primary 4-point + secondary diagonal optical diffraction spikes
    ctx.fillStyle = theme.isDark ? '#FFFDF6' : theme.accent;
    const drawSpike = (len, thin, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -len); ctx.lineTo(thin, -thin);
      ctx.lineTo(len, 0); ctx.lineTo(thin, thin);
      ctx.lineTo(0, len); ctx.lineTo(-thin, thin);
      ctx.lineTo(-len, 0); ctx.lineTo(-thin, -thin);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawSpike(rad * 3.6, rad * 0.34, 0);
    ctx.globalAlpha = alpha * 0.45;
    drawSpike(rad * 1.9, rad * 0.22, Math.PI / 4);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(x, y, rad * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    if (paused) { lastTs = ts; return; }
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt;

    if (playing && drawProgress < 1) {
      drawProgress = Math.min(1, (ts - drawStartTs) / 1500);
    }

    parallaxX += (targetPx - parallaxX) * Math.min(1, dt * 4);
    parallaxY += (targetPy - parallaxY) * Math.min(1, dt * 4);
    if (Math.random() < dt * 0.48 && meteors.length < 2) spawnMeteor();

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    // 1. Three volumetric breathing aurora-nebula washes (100% boundless!)
    const nebLayers = [
      { cx: 0.26, cy: 0.32, rx: 0.74, col: theme.nebulaA, a: theme.isDark ? 0.38 : 0.18, sp: 0.22 },
      { cx: 0.74, cy: 0.54, rx: 0.68, col: theme.nebulaB, a: theme.isDark ? 0.28 : 0.15, sp: -0.19 },
      { cx: 0.48, cy: 0.68, rx: 0.58, col: theme.accent,  a: theme.isDark ? 0.14 : 0.10, sp: 0.15 }
    ];
    nebLayers.forEach(nb => {
      const gx = W * nb.cx + Math.sin(elapsed * nb.sp) * 32 + parallaxX * 0.5;
      const gy = H * nb.cy + Math.cos(elapsed * nb.sp * 0.9) * 24 + parallaxY * 0.5;
      const gr = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(W, H) * nb.rx);
      gr.addColorStop(0, hexToRgba(nb.col, nb.a));
      gr.addColorStop(0.55, hexToRgba(nb.col, nb.a * 0.32));
      gr.addColorStop(1, hexToRgba(nb.col, 0));
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    });

    // 2. 420 Drifting 3D Parallax Depth Stars & Bokeh Dust Motes
    const coolRgb = theme.isDark ? '#F7F1E6' : theme.accent;
    for (const s of stars) {
      const sx = ((s.x * W + s.vx * elapsed + parallaxX * s.z) % W + W) % W;
      const sy = ((s.y * H + s.vy * elapsed + parallaxY * s.z) % H + H) % H;
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      const col = s.warm ? theme.accent : coolRgb;
      if (s.z > 1.05 && s.r > 1.5) {
        // Near-plane soft glowing bokeh mote
        const bg = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 3.2);
        bg.addColorStop(0, hexToRgba(col, tw * (theme.isDark ? 0.62 : 0.34)));
        bg.addColorStop(1, hexToRgba(col, 0));
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(sx, sy, s.r * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = hexToRgba(col, tw * (theme.isDark ? 0.88 : 0.52));
      ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Streaking Meteors
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      if (m.life >= m.maxLife) { meteors.splice(i, 1); continue; }
      const alpha = Math.sin((m.life / m.maxLife) * Math.PI) * (theme.isDark ? 0.94 : 0.65);
      const hx = m.x + m.vx * m.life, hy = m.y + m.vy * m.life;
      const tx = hx - m.vx * 0.22, ty = hy - m.vy * 0.22;
      const mg = ctx.createLinearGradient(tx, ty, hx, hy);
      mg.addColorStop(0, hexToRgba(theme.accent, 0));
      mg.addColorStop(1, hexToRgba(theme.isDark ? '#FFFDF6' : theme.accent, alpha));
      ctx.strokeStyle = mg; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = hexToRgba('#FFFDF6', alpha);
      ctx.beginPath(); ctx.arc(hx, hy, 1.9, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Laser-Gold Constellation Drawing with Real Comet Particle Spray!
    const padX = W * 0.11, padY = H * 0.22, spanW = W * 0.78, spanH = H * 0.45;
    const pts = zodiac.stars.map(([nx, ny, r]) => [
      padX + nx * spanW + parallaxX * 0.9,
      padY + ny * spanH + parallaxY * 0.9,
      r
    ]);

    const totalEdges = zodiac.edges.length;
    const edgeFloat = drawProgress * totalEdges;
    for (let i = 0; i < totalEdges; i++) {
      const segP = Math.max(0, Math.min(1, edgeFloat - i));
      if (segP <= 0) continue;
      const [ai, bi] = zodiac.edges[i];
      const [ax, ay] = pts[ai], [bx, by] = pts[bi];
      const cx = ax + (bx - ax) * segP, cy = ay + (by - ay) * segP;

      ctx.strokeStyle = hexToRgba(theme.accent, theme.isDark ? 0.24 : 0.16);
      ctx.lineWidth = 5.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();

      ctx.strokeStyle = hexToRgba(theme.accent, theme.isDark ? 0.88 : 0.75);
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();

      // Emit glowing gold stardust trail from comet tip while actively drawing!
      if (segP > 0.02 && segP < 0.99) {
        drawOpticalStar(cx, cy, 3.4, 0.98, i);
        spawnSpark(cx, cy, 3);
      }
    }

    // Subtle ambient orbiting gold particles around completed constellation stars
    if (drawProgress >= 0.99 && Math.random() < dt * 14) {
      const pick = pts[Math.floor(Math.random() * pts.length)];
      spawnSpark(pick[0] + (Math.random() - 0.5) * 14, pick[1] + (Math.random() - 0.5) * 14, 1);
    }

    // 5. Shimmering Gold Micro-Sparks Physics
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) { sparks.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96; sp.vy *= 0.96;
      const a = (1 - sp.life / sp.maxLife) * (theme.isDark ? 0.92 : 0.65);
      ctx.fillStyle = hexToRgba(theme.accent, a);
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * (1 - sp.life / sp.maxLife * 0.4), 0, Math.PI * 2); ctx.fill();
    }

    // 6. Optical Starburst Main Zodiac Nodes
    pts.forEach(([x, y, r], idx) => {
      const threshold = idx / Math.max(1, pts.length);
      const localA = Math.max(0, Math.min(1, (drawProgress - threshold * 0.68) / 0.32));
      if (localA <= 0) return;
      const pulse = 0.90 + 0.16 * Math.sin(elapsed * 2.6 + idx);
      drawOpticalStar(x, y, r * pulse, localA, idx);
    });

    // 7. Tap Stardust Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.t += dt * 1.3;
      if (rp.t >= 1) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = hexToRgba(theme.accent, (1 - rp.t) * 0.48);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 10 + rp.t * 105, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }
  rafId = requestAnimationFrame(frame);

  return {
    setBirthday(dateStr) {
      zodiac = getZodiacFromDate(dateStr);
      drawProgress = 0; drawStartTs = performance.now(); playing = true;
      return zodiac;
    },
    setTheme(nextTheme) { theme = nextTheme; },
    replay() { drawProgress = 0; drawStartTs = performance.now(); playing = true; },
    setPaused(v) { paused = Boolean(v); if (!paused) lastTs = performance.now(); },
    getZodiac: () => zodiac,
    destroy() { cancelAnimationFrame(rafId); ro.disconnect(); }
  };
}

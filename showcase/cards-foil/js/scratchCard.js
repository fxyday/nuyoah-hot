// ============================================================
// SCRATCH CARD · V10.4 低饱和哑光暗金拉丝刮刮心愿券 + 真实 WebAudio 物理刮箔音效
// 彻底告别刺眼亮黄！沉稳哑光黑金/微暖古铜金属刮层，随指尖滑动速度实时合成沙沙/簌簌刮涂层声，
// 刮开超过 52% 自动伴随清脆风铃和弦全开揭晓！
// ============================================================

export function mountScratchCard(canvas, opts = {}) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let theme = opts.theme || { isDark: true, scratchA: '#2B241C', scratchB: '#3D3226', accent: '#E4BF76' };
  let W = 320, H = 188, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let drawing = false;
  let revealed = false;
  let lastX = 0, lastY = 0;
  let strokeTicks = 0;

  // ---- Real-time Physical Foil Scratch Sound Engine (WebAudio Bandpass Noise) ----
  let audioCtx = null;
  let noiseGain = null;
  let filterNode = null;
  let fadeTimer = null;

  function ensureScratchAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      audioCtx = new AC();
      const bufLen = audioCtx.sampleRate * 2;
      const buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      // Textured granular pink/metallic micro-friction noise buffer
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        const grit = (Math.random() > 0.94 ? (Math.random() - 0.5) * 0.9 : 0);
        data[i] = (b0 + b1 + b2 + w * 0.36 + grit) * 0.42;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      filterNode = audioCtx.createBiquadFilter();
      filterNode.type = 'bandpass';
      filterNode.frequency.value = 2350;
      filterNode.Q.value = 1.65;

      const hp = audioCtx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 900;

      noiseGain = audioCtx.createGain();
      noiseGain.gain.value = 0.0001;

      src.connect(filterNode);
      filterNode.connect(hp);
      hp.connect(noiseGain);
      noiseGain.connect(audioCtx.destination);
      src.start();
      return true;
    } catch (_) {
      return false;
    }
  }

  function triggerScratchRustle(speed) {
    if (!ensureScratchAudio() || !noiseGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    const clamped = Math.min(1, Math.max(0.14, speed / 26));
    filterNode.frequency.setTargetAtTime(1750 + clamped * 1850, now, 0.025);
    noiseGain.gain.cancelScheduledValues(now);
    noiseGain.gain.setTargetAtTime(0.055 + clamped * 0.135, now, 0.015);
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      if (noiseGain && audioCtx) {
        noiseGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.035);
      }
    }, 75);
  }

  function stopScratchRustle() {
    clearTimeout(fadeTimer);
    if (noiseGain && audioCtx) {
      noiseGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.03);
    }
  }

  function playRevealChime() {
    if (!ensureScratchAudio() || !audioCtx) return;
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.08;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  // ---- Paint Subdued Brushed Matte Dark-Bronze / Smoked-Foil Coating ----
  function paintFoil() {
    const rect = canvas.parentElement?.getBoundingClientRect() || { width: 320, height: 188 };
    W = Math.max(220, Math.round(rect.width));
    H = Math.max(150, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);

    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0.0, theme.scratchA);
    g.addColorStop(0.36, theme.scratchB);
    g.addColorStop(0.68, theme.scratchA);
    g.addColorStop(1.0, theme.scratchB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Brushed metallic diagonal hairline sheen (subdued luxury feel)
    ctx.strokeStyle = theme.isDark ? 'rgba(232, 200, 140, 0.065)' : 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1;
    for (let x = -H; x < W + H; x += 4.5) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H * 0.55, H);
      ctx.stroke();
    }
    // Fine stipple metallic grain
    for (let i = 0; i < 650; i++) {
      const gx = (i * 97) % W;
      const gy = (i * 53) % H;
      ctx.fillStyle = i % 2 === 0
        ? (theme.isDark ? 'rgba(238,208,150,0.06)' : 'rgba(255,255,255,0.16)')
        : 'rgba(0,0,0,0.07)';
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }

    // Subtle hairline border + calm prompt text
    ctx.strokeStyle = theme.isDark ? 'rgba(228,191,118,0.34)' : 'rgba(130,104,68,0.32)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8.5, 8.5, W - 17, H - 17);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.isDark ? 'rgba(238, 212, 162, 0.86)' : 'rgba(54, 42, 28, 0.78)';
    ctx.font = '600 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('指尖轻轻刮开 · 揭晓专属心愿券', W / 2, H / 2 - 10);
    ctx.fillStyle = theme.isDark ? 'rgba(228, 191, 118, 0.58)' : 'rgba(98, 78, 52, 0.62)';
    ctx.font = '500 10.5px Georgia, "PingFang SC", serif';
    ctx.fillText('SCRATCH TO REVEAL · 含真实刮箔音效', W / 2, H / 2 + 14);
    ctx.restore();
    revealed = false;
    strokeTicks = 0;
  }

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function eraseSegment(x0, y0, x1, y1) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    // Organic irregular bristle speckles along the scratched edge
    for (let i = 0; i < 4; i++) {
      const t = Math.random();
      const bx = x0 + (x1 - x0) * t + (Math.random() - 0.5) * 24;
      const by = y0 + (y1 - y0) * t + (Math.random() - 0.5) * 24;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + Math.random() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function calcProgress() {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0, total = 0;
    const step = 16 * 4;
    for (let i = 3; i < img.length; i += step) {
      total++;
      if (img[i] < 40) cleared++;
    }
    return total ? cleared / total : 0;
  }

  function revealAll() {
    if (revealed) return;
    revealed = true;
    stopScratchRustle();
    playRevealChime();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    opts.onProgress?.(1);
    opts.onReveal?.();
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    drawing = true;
    canvas.setPointerCapture?.(e.pointerId);
    const p = getPos(e);
    lastX = p.x; lastY = p.y;
    eraseSegment(p.x, p.y, p.x + 0.5, p.y + 0.5);
    triggerScratchRustle(10);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || revealed) return;
    const p = getPos(e);
    const dist = Math.hypot(p.x - lastX, p.y - lastY);
    if (dist < 1.5) return;
    eraseSegment(lastX, lastY, p.x, p.y);
    lastX = p.x; lastY = p.y;
    triggerScratchRustle(dist);
    strokeTicks++;
    if (strokeTicks % 6 === 0) {
      const pct = calcProgress();
      opts.onProgress?.(pct);
      if (pct >= 0.50) revealAll();
    }
  });
  const endDraw = () => {
    if (!drawing) return;
    drawing = false;
    stopScratchRustle();
    if (!revealed) {
      const pct = calcProgress();
      opts.onProgress?.(pct);
      if (pct >= 0.50) revealAll();
    }
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  paintFoil();
  const ro = new ResizeObserver(() => {
    if (!revealed) paintFoil();
  });
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  return {
    setTheme(nextTheme) {
      theme = nextTheme;
      if (!revealed) paintFoil();
    },
    reset() {
      paintFoil();
      opts.onProgress?.(0);
    },
    revealAll,
    isRevealed: () => revealed,
    destroy() {
      stopScratchRustle();
      ro.disconnect();
      if (audioCtx) audioCtx.close().catch(() => {});
    }
  };
}

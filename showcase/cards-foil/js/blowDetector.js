// ============================================================
// BLOW DETECTOR · 真实麦克风吹气吹灭 3D 蜡烛引擎（附长按兜底）
// 使用 Web Audio AnalyserNode 实时分析气流宽频噪声能量，
// 精准区分轻柔吹气与普通说话，吹气时实时驱动 GLSL 火焰偏斜直到熄灭
// ============================================================

export function createBlowDetector({ onLevel, onBlowOut, onState, onFallback }) {
  let ctx = null;
  let stream = null;
  let analyser = null;
  let rafId = 0;
  let active = false;
  let sustain = 0;
  let holdTimer = 0;
  let holding = false;

  async function startMic() {
    if (active) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onState?.('unsupported');
      onFallback?.('当前内置页面不支持麦克风，请点右上角用系统浏览器打开，或长按「按住吹灭」');
      return false;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
        });
      } catch (_) {
        // Fallback for strict mobile browsers that reject advanced constraints
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      if (!ctx && AudioCtx) ctx = new AudioCtx();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      const src = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.4;
      src.connect(analyser);
      active = true;
      sustain = 0;
      onState?.('listening');

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (!active || !analyser) return;
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        // 1) Broadband breath wind noise energy (low-to-mid bins 1..64)
        let sum = 0;
        let lowSum = 0;
        for (let i = 1; i < 65; i++) {
          sum += freqData[i];
          if (i < 18) lowSum += freqData[i];
        }
        const avg = sum / 64;
        const lowAvg = lowSum / 17;
        const freqLevel = Math.max(0, (avg * 0.6 + lowAvg * 0.4 - 16) / 56);

        // 2) Time-domain RMS amplitude (catches mobile mics with built-in wind-cut filters)
        let sq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          sq += v * v;
        }
        const rms = Math.sqrt(sq / timeData.length);
        const rmsLevel = Math.max(0, (rms - 0.032) / 0.16);

        const level = Math.min(1, Math.max(freqLevel, rmsLevel));
        onLevel?.(level);

        if (level > 0.28) {
          sustain += 0.036 + level * 0.055;
          if (sustain >= 1.0) {
            stopMic();
            onLevel?.(0);
            onBlowOut?.('mic');
            return;
          }
        } else {
          sustain = Math.max(0, sustain - 0.018);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return true;
    } catch (e) {
      stopMic();
      onState?.('denied');
      onFallback?.('麦克风权限未开启（邮箱/微信内置页通常会禁用麦克风），请用系统浏览器打开或直接「长按吹灭」');
      return false;
    }
  }

  function stopMic() {
    active = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    analyser = null;
    onState?.('idle');
  }

  // Fallback: press-and-hold button to simulate gentle breath extinguishing candles (wall-clock 0.9s on any FPS!)
  function startHoldBlow() {
    if (holding) return;
    holding = true;
    const startT = performance.now();
    const step = (now) => {
      if (!holding) return;
      const prog = Math.min(1, Math.max(0, (now - startT) / 900));
      onLevel?.(Math.min(1, prog * 1.15));
      if (prog >= 1.0) {
        holding = false;
        onLevel?.(0);
        onBlowOut?.('hold');
        return;
      }
      holdTimer = requestAnimationFrame(step);
    };
    holdTimer = requestAnimationFrame(step);
  }

  function cancelHoldBlow() {
    holding = false;
    if (holdTimer) cancelAnimationFrame(holdTimer);
    holdTimer = 0;
    onLevel?.(0);
  }

  return {
    startMic,
    stopMic,
    isListening: () => active,
    startHoldBlow,
    cancelHoldBlow,
    stopHoldBlow: cancelHoldBlow
  };
}

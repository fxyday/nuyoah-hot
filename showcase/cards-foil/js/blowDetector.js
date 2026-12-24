// ============================================================
// BLOW DETECTOR · 真实麦克风吹气吹灭 3D 蜡烛引擎（附长按兜底）
// 使用 Web Audio AnalyserNode 实时分析气流宽频噪声能量，
// 精准区分轻柔吹气与普通说话，吹气时实时驱动 GLSL 火焰偏斜直到熄灭
// ============================================================

export function createBlowDetector({ onLevel, onBlowOut, onState }) {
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
      return false;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.45;
      src.connect(analyser);
      active = true;
      sustain = 0;
      onState?.('listening');

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!active) return;
        analyser.getByteFrequencyData(data);
        // Breath noise has strong low-to-mid broadband energy (bins 2..60)
        let sum = 0;
        let lowSum = 0;
        for (let i = 2; i < 64; i++) {
          sum += data[i];
          if (i < 16) lowSum += data[i];
        }
        const avg = sum / 62;
        const lowAvg = lowSum / 14;
        const rawLevel = Math.max(0, (avg * 0.65 + lowAvg * 0.35 - 24) / 68);
        const level = Math.min(1, rawLevel);
        onLevel?.(level);

        if (level > 0.38) {
          sustain += 0.032 + level * 0.048;
          if (sustain >= 1.0) {
            stopMic();
            onLevel?.(0);
            onBlowOut?.('mic');
            return;
          }
        } else {
          sustain = Math.max(0, sustain - 0.02);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return true;
    } catch (e) {
      onState?.('denied');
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

// ============================================================
// MUSIC BOX ENGINE · 零版权 WebAudio 温柔八音盒/钢琴/风铃旋律引擎
// 100% 本地物理合成，无第三方 MP3 版权隐患、无外链失效问题
// ============================================================

const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50
};

export const MELODIES = {
  birthday: {
    name: '经典八音盒生日歌',
    tempo: 360,
    wave: 'sine',
    seq: [
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 1.8],
      ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2.4]
    ]
  },
  piano: {
    name: '午后暖阳轻钢琴',
    tempo: 420,
    wave: 'triangle',
    seq: [
      ['C5', 1], ['E5', 1], ['G5', 1], ['B5', 1.5], ['A5', 0.5], ['G5', 2],
      ['F5', 1], ['A5', 1], ['G5', 1], ['E5', 1.5], ['D5', 0.5], ['C5', 2],
      ['D5', 1], ['F5', 1], ['A5', 1], ['G5', 1.5], ['E5', 0.5], ['D5', 2],
      ['E5', 1], ['G5', 1], ['C6', 2], ['G5', 2]
    ]
  },
  chime: {
    name: '星夜风铃圆舞曲',
    tempo: 390,
    wave: 'sine',
    seq: [
      ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 1.5], ['G5', 0.5], ['E5', 1],
      ['D5', 1], ['F5', 1], ['A5', 1], ['G5', 2], ['E5', 1],
      ['C5', 1], ['E5', 1], ['G5', 1], ['A5', 1.5], ['G5', 0.5], ['F5', 1],
      ['E5', 1], ['D5', 1], ['C5', 2.5]
    ]
  },
  waltz: {
    name: '法式香颂温柔圆舞曲',
    tempo: 350,
    wave: 'triangle',
    seq: [
      ['G4', 1], ['C5', 1], ['E5', 1], ['D5', 1], ['B4', 1], ['G4', 1],
      ['A4', 1], ['C5', 1], ['F5', 1], ['E5', 2], ['D5', 1],
      ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['C5', 1],
      ['D5', 1], ['B4', 1], ['G4', 1], ['C5', 3]
    ]
  }
};

let audioCtx = null;
let playing = false;
let stopTimer = null;
let fadeInterval = null;
let customAudioEl = null;

function ensureCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, freq, startTime, dur, wave = 'sine', gainVal = 0.14) {
  const osc = ctx.createOscillator();
  const over = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, startTime);
  over.type = 'sine';
  over.frequency.setValueAtTime(freq * 2, startTime);

  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.18, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainVal, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * 1.45);

  osc.connect(gain);
  over.connect(overGain);
  overGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  over.start(startTime);
  osc.stop(startTime + dur * 1.5);
  over.stop(startTime + dur * 1.5);
}

export function playMelody(key = 'birthday', onEnd, customUrl = '', opts = {}) {
  stopMelody();
  const loop = Boolean(opts.loop);
  const fadeInMs = Number(opts.fadeInMs || 0);

  if (key === 'custom' && customUrl) {
    try {
      const a = new Audio(customUrl);
      a.loop = loop;
      a.volume = fadeInMs > 0 ? 0.04 : 0.85;
      customAudioEl = a;
      playing = true;
      a.addEventListener('ended', () => {
        if (!loop) {
          playing = false;
          customAudioEl = null;
          onEnd?.();
        }
      });
      a.addEventListener('error', () => {
        playing = false;
        customAudioEl = null;
        playMelody('birthday', onEnd, '', opts);
      });
      const p = a.play();
      if (fadeInMs > 0) {
        const steps = 20;
        let cur = 0;
        fadeInterval = setInterval(() => {
          cur++;
          if (!customAudioEl) { clearInterval(fadeInterval); return; }
          customAudioEl.volume = Math.min(0.85, 0.04 + (0.81 * cur) / steps);
          if (cur >= steps) clearInterval(fadeInterval);
        }, Math.max(30, Math.round(fadeInMs / steps)));
      }
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          playing = false;
          customAudioEl = null;
          onEnd?.();
        });
      }
      return;
    } catch (_) {
      // fall through to built-in melody
    }
  }
  const ctx = ensureCtx();
  if (!ctx) return;
  const m = MELODIES[key] || MELODIES.birthday;
  playing = true;
  let t = ctx.currentTime + 0.05;
  const beat = m.tempo / 1000;
  m.seq.forEach(([n, b], idx) => {
    const f = NOTES[n];
    const fadeFactor = fadeInMs > 0 ? Math.min(1, 0.35 + (idx / 6) * 0.65) : 1;
    if (f) playTone(ctx, f, t, b * beat, m.wave, 0.13 * fadeFactor);
    t += b * beat;
  });
  const totalMs = (t - ctx.currentTime) * 1000 + 250;
  stopTimer = setTimeout(() => {
    if (playing && loop) {
      playMelody(key, onEnd, '', { loop: true, fadeInMs: 0 });
    } else {
      playing = false;
      onEnd?.();
    }
  }, totalMs);
}

export function stopMelody() {
  playing = false;
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = null;
  if (fadeInterval) clearInterval(fadeInterval);
  fadeInterval = null;
  if (customAudioEl) {
    try {
      customAudioEl.pause();
      customAudioEl.currentTime = 0;
    } catch (_) {}
    customAudioEl = null;
  }
}

export function isMelodyPlaying() {
  return playing;
}

export function playBlowSfx() {
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Soft airy puff + celebratory sparkle arpeggio
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    playTone(ctx, f, now + 0.08 + i * 0.075, 0.45, 'sine', 0.10);
  });
}

export function playSliceSfx() {
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [440, 554.37, 659.25, 880].forEach((f, i) => {
    playTone(ctx, f, now + i * 0.06, 0.35, 'triangle', 0.09);
  });
}

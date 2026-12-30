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
let preloadedAudioEl = null;
let preloadedAudioUrl = '';
let melodyMasterGain = null;
let activeMelodyOscs = [];
let melodySessionId = 0;
let activeOnEnd = null;
let autoStopBound = false;

// Cross-tab audio mutex: ensures ONLY ONE tab/iframe across the origin can play at a time (ZERO cross-tab duet!)
const TAB_AUDIO_ID = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
let audioBus = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    audioBus = new BroadcastChannel('wish_bday_audio_v1');
    audioBus.onmessage = (ev) => {
      if (ev?.data?.type === 'CLAIM_AUDIO' && ev.data.tabId !== TAB_AUDIO_ID && playing) {
        const cb = activeOnEnd;
        stopMelody();
        try { cb?.(); } catch (_) {}
      }
    };
  }
} catch (_) {}

function claimAudioAcrossTabs() {
  try { audioBus?.postMessage({ type: 'CLAIM_AUDIO', tabId: TAB_AUDIO_ID }); } catch (_) {}
}

function getGlobalRegistry() {
  if (typeof window === 'undefined') return { gains: new Set(), oscs: new Set(), audios: new Set() };
  if (!window.__ATELIER_AUDIO_REG__) {
    window.__ATELIER_AUDIO_REG__ = { gains: new Set(), oscs: new Set(), audios: new Set() };
  }
  return window.__ATELIER_AUDIO_REG__;
}

function bindAutoPauseOnHide() {
  if (autoStopBound || typeof document === 'undefined') return;
  autoStopBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      const cb = activeOnEnd;
      stopMelody();
      try { cb?.(); } catch (_) {}
    }
  });
  window.addEventListener('pagehide', () => {
    if (playing) stopMelody();
  });
}

function killAllSynthNodes() {
  const reg = getGlobalRegistry();
  if (melodyMasterGain) reg.gains.add(melodyMasterGain);
  for (const g of reg.gains) {
    try {
      const now = audioCtx ? audioCtx.currentTime : 0;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(0.0001, now);
      g.disconnect();
    } catch (_) {}
  }
  reg.gains.clear();
  melodyMasterGain = null;

  for (const o of activeMelodyOscs) reg.oscs.add(o);
  for (const o of reg.oscs) {
    try { o.stop(); } catch (_) {}
    try { o.disconnect(); } catch (_) {}
  }
  reg.oscs.clear();
  activeMelodyOscs = [];
}

function killAllAudioElements(keepPreloadedUrl = '') {
  const reg = getGlobalRegistry();
  if (customAudioEl) reg.audios.add(customAudioEl);
  for (const a of reg.audios) {
    try {
      a.onended = null;
      a.onerror = null;
      a.pause();
      if (keepPreloadedUrl && a === preloadedAudioEl && preloadedAudioUrl === keepPreloadedUrl) {
        // Keep warm buffered <audio> in RAM so the next tap starts in < 20ms instead of re-fetching!
        continue;
      }
      a.currentTime = 0;
      a.removeAttribute('src');
      a.load();
    } catch (_) {}
  }
  reg.audios.clear();
  if (keepPreloadedUrl && preloadedAudioEl && preloadedAudioUrl === keepPreloadedUrl) {
    reg.audios.add(preloadedAudioEl);
  } else {
    preloadedAudioEl = null;
    preloadedAudioUrl = '';
  }
  customAudioEl = null;
}

// Pre-warm custom music in background as soon as card loads so tapping play is INSTANT (<20ms)!
export function preloadCustomMelody(customUrl = '') {
  const cleanUrl = String(customUrl || '').trim();
  if (!cleanUrl || typeof Audio === 'undefined') return null;
  if (preloadedAudioEl && preloadedAudioUrl === cleanUrl) return preloadedAudioEl;
  try {
    if (preloadedAudioEl && preloadedAudioEl !== customAudioEl) {
      try { preloadedAudioEl.pause(); preloadedAudioEl.removeAttribute('src'); preloadedAudioEl.load(); } catch (_) {}
    }
    const a = new Audio();
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.setAttribute('webkit-playsinline', '');
    a.src = cleanUrl;
    a.load();
    preloadedAudioEl = a;
    preloadedAudioUrl = cleanUrl;
    getGlobalRegistry().audios.add(a);
    return a;
  } catch (_) {
    return null;
  }
}

function ensureCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function ensureSfxCtx() {
  const ctx = ensureCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function playTone(ctx, freq, startTime, dur, wave = 'sine', gainVal = 0.14, destNode = null, trackList = null) {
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
  gain.connect(destNode || ctx.destination);

  osc.start(startTime);
  over.start(startTime);
  osc.stop(startTime + dur * 1.5);
  over.stop(startTime + dur * 1.5);
  if (trackList) {
    trackList.push(osc, over);
    const reg = getGlobalRegistry();
    reg.oscs.add(osc);
    reg.oscs.add(over);
  }
}

export function playMelody(key = 'birthday', onEnd, customUrl = '', opts = {}) {
  bindAutoPauseOnHide();
  const cleanUrl = String(customUrl || '').trim();
  // Keep preloaded buffer warm if we are playing the exact same customUrl!
  stopMelody(key === 'custom' ? cleanUrl : '');
  claimAudioAcrossTabs();

  const mySession = ++melodySessionId;
  activeOnEnd = onEnd || null;
  const loop = Boolean(opts.loop);
  const fadeInMs = Number(opts.fadeInMs || 0);
  const onAutoplayBlocked = typeof opts.onAutoplayBlocked === 'function' ? opts.onAutoplayBlocked : null;
  const onStateChange = typeof opts.onStateChange === 'function' ? opts.onStateChange : null;
  const onLoading = typeof opts.onLoading === 'function' ? opts.onLoading : null;
  const notifyStart = () => { try { onStateChange?.(true); } catch (_) {} };
  const notifyStop = () => { try { onStateChange?.(false); onEnd?.(); } catch (_) {} };

  if (key === 'custom' && cleanUrl) {
    try {
      const a = (preloadedAudioEl && preloadedAudioUrl === cleanUrl)
        ? preloadedAudioEl
        : preloadCustomMelody(cleanUrl) || new Audio(cleanUrl);
      a.loop = loop;
      a.volume = fadeInMs > 0 ? 0.48 : 0.85;
      try { if (a.readyState >= 1 && a.ended) a.currentTime = 0; } catch (_) {}
      const reg = getGlobalRegistry();
      reg.audios.add(a);
      customAudioEl = a;
      playing = false;
      if (a.readyState < 2) {
        try { onLoading?.(); } catch (_) {}
      }

      a.onended = () => {
        if (mySession !== melodySessionId) return;
        if (!loop) {
          playing = false;
          killAllAudioElements(cleanUrl);
          notifyStop();
        }
      };
      a.onerror = () => {
        if (mySession !== melodySessionId) return;
        killAllAudioElements('');
        playing = false;
        playMelody('birthday', onEnd, '', { loop, fadeInMs, onAutoplayBlocked, onStateChange });
      };

      const startFade = () => {
        const effFade = Math.min(fadeInMs, 300);
        if (effFade <= 0) { a.volume = 0.85; return; }
        const steps = 10;
        let cur = 0;
        fadeInterval = setInterval(() => {
          cur++;
          if (mySession !== melodySessionId || !customAudioEl) { clearInterval(fadeInterval); return; }
          customAudioEl.volume = Math.min(0.85, 0.48 + (0.37 * cur) / steps);
          if (cur >= steps) clearInterval(fadeInterval);
        }, Math.max(20, Math.round(effFade / steps)));
      };

      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (mySession !== melodySessionId) { killAllAudioElements(cleanUrl); return; }
          playing = !a.paused;
          if (playing) { startFade(); notifyStart(); }
          else notifyStop();
        }).catch((err) => {
          if (mySession !== melodySessionId) return;
          const isBlocked = err && (err.name === 'NotAllowedError' || err.name === 'AbortError');
          // IMPORTANT: on NotAllowedError, KEEP warm buffered preloadedAudioEl so first tap plays in <20ms!
          killAllAudioElements(isBlocked ? cleanUrl : '');
          playing = false;
          if (isBlocked) {
            onAutoplayBlocked?.();
            notifyStop();
          } else {
            playMelody('birthday', onEnd, '', { loop, fadeInMs, onAutoplayBlocked, onStateChange });
          }
        });
      } else {
        playing = !a.paused;
        if (playing) { startFade(); notifyStart(); }
        else notifyStop();
      }
      return;
    } catch (_) {
      // fall through to built-in melody
    }
  }

  const ctx = ensureCtx();
  if (!ctx) return;
  const m = MELODIES[key] || MELODIES.birthday;
  // Do NOT mark playing=true until AudioContext is confirmed 'running'!
  playing = false;

  const scheduleNotes = () => {
    if (mySession !== melodySessionId) return;
    if (ctx.state !== 'running') {
      melodySessionId += 1;
      playing = false;
      onAutoplayBlocked?.();
      notifyStop();
      return;
    }
    killAllSynthNodes();
    playing = true;
    notifyStart();

    const master = ctx.createGain();
    master.gain.setValueAtTime(1, ctx.currentTime);
    master.connect(ctx.destination);
    melodyMasterGain = master;
    getGlobalRegistry().gains.add(master);

    const oscs = [];
    activeMelodyOscs = oscs;

    let t = ctx.currentTime + 0.05;
    const beat = m.tempo / 1000;
    m.seq.forEach(([n, b], idx) => {
      const f = NOTES[n];
      const fadeFactor = fadeInMs > 0 ? Math.min(1, 0.35 + (idx / 6) * 0.65) : 1;
      if (f) playTone(ctx, f, t, b * beat, m.wave, 0.13 * fadeFactor, master, oscs);
      t += b * beat;
    });
    const endAudioTime = t + 0.22;

    const pollEnd = () => {
      if (mySession !== melodySessionId || !playing) return;
      const remainingSec = endAudioTime - ctx.currentTime;
      if (remainingSec > 0.04) {
        stopTimer = setTimeout(pollEnd, Math.min(1200, Math.max(80, Math.round(remainingSec * 1000))));
        return;
      }
      if (playing && loop) {
        playMelody(key, onEnd, '', { loop: true, fadeInMs: 0, onAutoplayBlocked, onStateChange });
      } else {
        killAllSynthNodes();
        playing = false;
        notifyStop();
      }
    };
    const initialMs = Math.max(400, Math.round((endAudioTime - ctx.currentTime) * 1000));
    stopTimer = setTimeout(pollEnd, initialMs);
  };

  if (ctx.state === 'suspended') {
    let settled = false;
    const blockGuard = setTimeout(() => {
      if (settled || mySession !== melodySessionId) return;
      if (ctx.state !== 'running') {
        settled = true;
        melodySessionId += 1;
        playing = false;
        onAutoplayBlocked?.();
        notifyStop();
      }
    }, 180);
    ctx.resume().then(() => {
      clearTimeout(blockGuard);
      if (settled || mySession !== melodySessionId) return;
      settled = true;
      scheduleNotes();
    }).catch(() => {
      clearTimeout(blockGuard);
      if (settled || mySession !== melodySessionId) return;
      settled = true;
      playing = false;
      onAutoplayBlocked?.();
      notifyStop();
    });
  } else {
    scheduleNotes();
  }
}

export function stopMelody(keepPreloadedUrl = '') {
  melodySessionId += 1;
  playing = false;
  activeOnEnd = null;
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = null;
  if (fadeInterval) clearInterval(fadeInterval);
  fadeInterval = null;
  killAllSynthNodes();
  killAllAudioElements(keepPreloadedUrl || preloadedAudioUrl);
}

export function isMelodyPlaying() {
  return playing;
}

export function playBlowSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Soft airy puff + celebratory sparkle arpeggio
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    playTone(ctx, f, now + 0.08 + i * 0.075, 0.45, 'sine', 0.10);
  });
}

export function playSliceSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [440, 554.37, 659.25, 880].forEach((f, i) => {
    playTone(ctx, f, now + i * 0.06, 0.35, 'triangle', 0.09);
  });
}

// Retro Polaroid Camera mechanical shutter "咔嚓！" + instant-film motor eject "滋——" SFX!
export function playCameraShutterSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    // 1) Crisp dual-leaf mechanical shutter snap ("咔嚓")
    [0, 0.045].forEach((offset, idx) => {
      const len = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = idx === 0 ? 2600 : 1850;
      bp.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.32 : 0.24, now + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.032);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start(now + offset);
    });

    // 2) Vintage Polaroid instant-film motor whirr ("滋——" ejecting photo from slot)
    const mOsc = ctx.createOscillator();
    const mMod = ctx.createOscillator();
    const mModG = ctx.createGain();
    const mGain = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    mOsc.type = 'sawtooth';
    mOsc.frequency.setValueAtTime(148, now + 0.09);
    mOsc.frequency.linearRampToValueAtTime(178, now + 0.28);
    mOsc.frequency.linearRampToValueAtTime(132, now + 0.56);
    mMod.frequency.value = 38;
    mModG.gain.value = 16;
    mMod.connect(mModG); mModG.connect(mOsc.frequency);
    lp.type = 'bandpass'; lp.frequency.value = 540; lp.Q.value = 1.2;
    mGain.gain.setValueAtTime(0.0001, now + 0.09);
    mGain.gain.linearRampToValueAtTime(0.055, now + 0.14);
    mGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    mOsc.connect(lp); lp.connect(mGain); mGain.connect(ctx.destination);
    mOsc.start(now + 0.09); mMod.start(now + 0.09);
    mOsc.stop(now + 0.60); mMod.stop(now + 0.60);
  } catch (_) {}
}

// Soft tactile paper-card 3D flip whoosh
export function playPaperFlipSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.12);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(now);
  } catch (_) {}
}

// Wishing Pool: Champagne-gold coin metallic ring "叮——" + resonant water plop "扑通！" + crystalline hope chime
export function playCoinSplashSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    [2480, 3720, 4960].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.055 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34 - i * 0.05);
      o.connect(g); g.connect(ctx.destination);
      o.start(now); o.stop(now + 0.36);
    });

    const plopT = now + 0.36;
    const pOsc = ctx.createOscillator();
    const pG = ctx.createGain();
    pOsc.type = 'sine';
    pOsc.frequency.setValueAtTime(290, plopT);
    pOsc.frequency.exponentialRampToValueAtTime(760, plopT + 0.09);
    pOsc.frequency.exponentialRampToValueAtTime(420, plopT + 0.16);
    pG.gain.setValueAtTime(0.0001, plopT);
    pG.gain.linearRampToValueAtTime(0.18, plopT + 0.018);
    pG.gain.exponentialRampToValueAtTime(0.0001, plopT + 0.19);
    pOsc.connect(pG); pG.connect(ctx.destination);
    pOsc.start(plopT); pOsc.stop(plopT + 0.21);

    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.34));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1450; bp.Q.value = 0.9;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.09, plopT);
    ng.gain.exponentialRampToValueAtTime(0.0001, plopT + 0.22);
    src.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
    src.start(plopT);

    [659.25, 880, 1174.66, 1318.5].forEach((f, i) => {
      playTone(ctx, f, plopT + 0.08 + i * 0.075, 0.55, 'sine', 0.055);
    });
  } catch (_) {}
}

// Fortune Wish Slip: delicate silk paper reveal + warm lucky chime
export function playSlipFlipSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  playPaperFlipSfx();
  [587.33, 880, 1174.66].forEach((f, i) => {
    playTone(ctx, f, now + 0.04 + i * 0.065, 0.42, 'sine', 0.06);
  });
}

// Candle Ignition: authentic match-strike + warm glowing flame bloom whoosh
export function playMatchLightSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI) * Math.exp(-i / (len * 0.55));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, now);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.22);
    bp.Q.value = 1.1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(now);

    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      playTone(ctx, f, now + 0.12 + i * 0.06, 0.58, 'sine', 0.065);
    });
  } catch (_) {}
}

// Temple Bamboo Fortune Cylinder Shake SFX ("沙沙咔哒—咔哒咔哒" dry resonant bamboo sticks rattling inside wooden cylinder)
export function playBambooShakeSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    // 10 organic staggered woody bamboo clacks over ~0.95s
    const hits = [0.02, 0.11, 0.17, 0.27, 0.35, 0.44, 0.53, 0.62, 0.72, 0.84];
    hits.forEach((off, idx) => {
      const t = now + off;
      // Short woody bandpass impulse
      const len = Math.floor(ctx.sampleRate * 0.028);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + ((idx * 317) % 680);
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18 + (idx % 3) * 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start(t);

      // Subtle hollow wooden cylinder body resonance
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340 + (idx % 4) * 55, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.036);
      og.gain.setValueAtTime(0.06, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.04);
    });
  } catch (_) {}
}

// Single Bamboo Fortune Stick Landing Clack SFX ("嗒——嗒·嗒！" crisp triple-bounce bamboo landing + serene bell)
export function playStickDropSfx() {
  const ctx = ensureSfxCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    // 3 realistic decaying wooden bounces on lacquer table (main hit, medium bounce, micro settle)
    const bounces = [
      { t: 0.00, amp: 0.34, freq: 1480, body: 410 },
      { t: 0.14, amp: 0.18, freq: 1620, body: 440 },
      { t: 0.23, amp: 0.09, freq: 1740, body: 460 }
    ];
    bounces.forEach(b => {
      const t = now + b.t;
      const len = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = b.freq; bp.Q.value = 4.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(b.amp, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start(t);

      // Crisp woody click tone
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(b.body, t);
      o.frequency.exponentialRampToValueAtTime(b.body * 0.52, t + 0.042);
      og.gain.setValueAtTime(b.amp * 0.42, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      o.connect(og); og.connect(ctx.destination);
      o.start(t); o.stop(t + 0.048);
    });

    // Subtle serene temple bronze-bell harmonic after stick settles
    playTone(ctx, 528, now + 0.28, 1.15, 'sine', 0.055);
    playTone(ctx, 1056, now + 0.30, 0.85, 'sine', 0.025);
  } catch (_) {}
}

// ============================================================
// 零外部依赖 WebAudio 治愈系八音盒与互动音效合成引擎
// 国内微信/小红书内无需下载任何 mp3，永不卡顿、零版权风险
// ============================================================

let ctx = null;
let bgmTimer = null;
let isMuted = false;
let currentSongId = 'birthday';
let stepIdx = 0;

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50, R: 0
};

export const SONGS = {
  birthday: {
    name: '🎵 生日快乐八音盒',
    tempo: 360,
    notes: [
      ['G4',1],['G4',1],['A4',2],['G4',2],['C5',2],['B4',4],
      ['G4',1],['G4',1],['A4',2],['G4',2],['D5',2],['C5',4],
      ['G4',1],['G4',1],['G5',2],['E5',2],['C5',2],['B4',2],['A4',3],
      ['F5',1],['F5',1],['E5',2],['C5',2],['D5',2],['C5',4],['R',2]
    ]
  },
  starlight: {
    name: '✨ 星夜许愿圆舞曲',
    tempo: 340,
    notes: [
      ['C5',2],['E5',2],['G5',2],['B5',3],['G5',1],['E5',2],
      ['A4',2],['C5',2],['E5',2],['G5',4],['E5',2],
      ['F4',2],['A4',2],['C5',2],['E5',3],['D5',1],['C5',2],
      ['G4',2],['B4',2],['D5',2],['C5',4],['R',2]
    ]
  },
  sweet: {
    name: '💖 心动微风小调',
    tempo: 300,
    notes: [
      ['E5',2],['G5',2],['A5',2],['G5',2],['E5',2],['C5',2],['D5',4],
      ['E5',2],['G5',2],['A5',2],['C6',2],['B5',2],['G5',2],['A5',4],
      ['F5',2],['A5',2],['G5',2],['E5',2],['D5',2],['F5',2],['E5',4],
      ['D5',2],['E5',2],['D5',2],['B4',2],['C5',4],['R',2]
    ]
  },
  none: {
    name: '🔇 安静无音乐',
    tempo: 400,
    notes: []
  }
};

function playMusicBoxTone(freq, durationSec = 0.7, volume = 0.09) {
  if (isMuted || !freq) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  // 主音 + 八音盒金属泛音
  const osc1 = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const gain = ac.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g2 = ac.createGain();
  g2.gain.setValueAtTime(0.18, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

  osc1.connect(gain);
  osc2.connect(g2);
  g2.connect(gain);
  gain.connect(ac.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.05);
  osc2.stop(now + durationSec + 0.05);
}

export function startBGM(songId = currentSongId) {
  currentSongId = songId;
  stopBGM();
  if (isMuted || songId === 'none' || !SONGS[songId] || !SONGS[songId].notes.length) return;

  const song = SONGS[songId];
  stepIdx = 0;

  const scheduleNext = () => {
    if (isMuted || currentSongId !== songId) return;
    const [note, beats] = song.notes[stepIdx % song.notes.length];
    stepIdx++;
    const freq = NOTE_FREQ[note] || 0;
    if (freq > 0) {
      playMusicBoxTone(freq, Math.max(0.55, beats * 0.35), 0.075);
    }
    bgmTimer = setTimeout(scheduleNext, beats * song.tempo);
  };

  scheduleNext();
}

export function stopBGM() {
  if (bgmTimer) {
    clearTimeout(bgmTimer);
    bgmTimer = null;
  }
}

export function toggleMute() {
  isMuted = !isMuted;
  if (isMuted) stopBGM();
  else startBGM(currentSongId);
  return isMuted;
}

export function setMuted(val) {
  isMuted = !!val;
  if (isMuted) stopBGM();
}

export function getMuted() {
  return isMuted;
}

// 交互音效：风铃拨动星星
export function playChime(index = 0) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
  const f = scale[Math.abs(index) % scale.length];
  playMusicBoxTone(f * 1.5, 0.65, 0.11);
}

// 交互音效：开门喷彩带 / 许愿达成和弦
export function playCelebrationChord() {
  const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
  notes.forEach((f, idx) => {
    setTimeout(() => playMusicBoxTone(f, 0.9, 0.09), idx * 65);
  });
}

// 交互音效：按住星星蓄力音
export function playChargeTick(progress01 = 0) {
  const f = 380 + progress01 * 520;
  playMusicBoxTone(f, 0.25, 0.06);
}

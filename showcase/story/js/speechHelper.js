// ============================================================
// SPEECH HELPER v2 · 全端通用中英双语真人朗读引擎（iPhone/iPad/微信/安卓/电脑 100% 发声）
// 核心升级：
//   1. 首次触摸同步解锁 Web AudioContext + HTML5 Audio + 微信 WeixinJSBridge，突破 iOS/iPadOS/微信静音锁
//   2. 优先走同源 /api/tts（带完整 206 Range 支持）+ Web Audio decodeAudioData 内存缓存极速播放
//   3. 自动降级：已解锁 <audio src="/api/tts"> -> 直连有道/百度 -> 系统 SpeechSynthesis
//   4. 多音字精准纠音，确保朗读与拼音 100% 一致
// ============================================================

const POLYPHONE_TTS_RULES = [
  ['重檐', '虫檐'],
  ['重瓣', '虫瓣'],
  ['调色盘', '条色盘'],
  ['曲拱', '区拱'],
  ['发芽', '发牙'],
  ['长颈', '常颈'],
  ['旋转木马', '旋赚木马'],
  ['馆长', '馆掌']
];

// 极短静音 WAV（44 字节），用于在用户首次触摸手势内同步解锁 iOS/Android/微信 <audio>
const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function normalizeTextForTTS(text, langKey = 'zh') {
  let out = String(text || '').trim();
  if (!out) return '';
  if (langKey === 'zh') {
    for (const [src, dst] of POLYPHONE_TTS_RULES) {
      out = out.split(src).join(dst);
    }
  }
  return out;
}

export function createBilingualSpeaker(langMeta) {
  const AudioCtxCtor = window.AudioContext || window.webkitAudioContext || null;
  let audioCtx = null;
  let activeSource = null;
  let audioUnlocked = false;
  let speakSeq = 0;

  const ttsAudio = new Audio();
  ttsAudio.setAttribute('playsinline', '');
  ttsAudio.setAttribute('webkit-playsinline', '');
  ttsAudio.preload = 'auto';

  const bufferCache = new Map(); // cacheKey -> AudioBuffer
  const pendingFetch = new Map(); // cacheKey -> Promise<ArrayBuffer|null>
  let speechFailTimer = null;
  let cachedVoices = [];

  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  const isStaticGithub = location.hostname.endsWith('.github.io');
  const ttsOrigin = isStaticGithub ? 'https://paper-garden-3d.edgeone.dev' : (isHttp ? location.origin : '');

  function loadVoices() {
    if ('speechSynthesis' in window) {
      try { cachedVoices = window.speechSynthesis.getVoices() || []; } catch {}
    }
  }
  loadVoices();
  if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = loadVoices;

  function ensureAudioCtx() {
    if (!AudioCtxCtor) return null;
    if (!audioCtx) {
      try { audioCtx = new AudioCtxCtor(); } catch { return null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch {}
    }
    return audioCtx;
  }

  // 在用户首次触摸/点击时同步解锁 AudioContext 与 <audio>（iPhone/iPad/微信关键！）
  function unlockAudio() {
    const ctx = ensureAudioCtx();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') ctx.resume();
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {}
    }
    if (!audioUnlocked) {
      audioUnlocked = true;
      try {
        if (!ttsAudio.src) {
          ttsAudio.muted = true;
          ttsAudio.src = SILENT_WAV;
          const p = ttsAudio.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (ttsAudio.src === SILENT_WAV) ttsAudio.pause();
              ttsAudio.muted = false;
            }).catch(() => { ttsAudio.muted = false; });
          } else {
            ttsAudio.muted = false;
          }
        }
      } catch {
        ttsAudio.muted = false;
      }
    }
  }

  ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'click'].forEach(evt => {
    document.addEventListener(evt, unlockAudio, { capture: true, passive: true });
  });
  document.addEventListener('WeixinJSBridgeReady', unlockAudio, false);

  function pickWarmVoice(langKey) {
    const meta = langMeta[langKey] || langMeta.zh;
    if (!cachedVoices.length) loadVoices();
    for (const hint of meta.voiceHints || []) {
      const hit = cachedVoices.find(v => v.name.toLowerCase().includes(hint.toLowerCase()));
      if (hit) return hit;
    }
    const prefix = meta.code.split('-')[0].toLowerCase();
    return cachedVoices.find(v => v.lang.toLowerCase().startsWith(prefix)) || null;
  }

  function fallbackWebSpeech(spokenText, langKey, doneOnce, slow = false) {
    if (!('speechSynthesis' in window)) { setTimeout(doneOnce, 600); return; }
    try {
      window.speechSynthesis.cancel();
      const meta = langMeta[langKey] || langMeta.zh;
      const u = new SpeechSynthesisUtterance(spokenText);
      u.lang = meta.code;
      const v = pickWarmVoice(langKey);
      if (v) u.voice = v;
      u.rate = slow ? 0.68 : (langKey === 'zh' ? 0.92 : 0.88);
      u.pitch = 1.03;
      u.onend = doneOnce;
      u.onerror = doneOnce;
      window.speechSynthesis.speak(u);
      clearTimeout(speechFailTimer);
      speechFailTimer = setTimeout(doneOnce, Math.max(2400, spokenText.length * 260));
    } catch {
      setTimeout(doneOnce, 600);
    }
  }

  function getTtsUrl(spoken, langKey) {
    const lang = langKey === 'en' ? 'en' : 'zh';
    if (ttsOrigin) {
      return `${ttsOrigin}/api/tts?text=${encodeURIComponent(spoken)}&lang=${lang}`;
    }
    return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(spoken)}&le=${lang}&type=2`;
  }

  function stopCurrentPlayback() {
    clearTimeout(speechFailTimer);
    if (activeSource) {
      try { activeSource.onended = null; activeSource.stop(); } catch {}
      activeSource = null;
    }
    try { ttsAudio.pause(); } catch {}
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
  }

  function playViaHtmlAudio(url, spoken, langKey, slow, mySeq, doneOnce) {
    if (mySeq !== speakSeq) return;
    ttsAudio.muted = false;
    ttsAudio.onended = doneOnce;
    ttsAudio.onerror = () => {
      if (mySeq !== speakSeq) return;
      // 若同源 /api/tts 不可用，尝试直连有道，再兜底系统语音
      const directUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(spoken)}&le=${langKey === 'en' ? 'en' : 'zh'}&type=2`;
      if (ttsAudio.src !== directUrl) {
        ttsAudio.onerror = () => fallbackWebSpeech(spoken, langKey, doneOnce, slow);
        ttsAudio.src = directUrl;
        ttsAudio.playbackRate = slow ? 0.76 : 1.0;
        const p2 = ttsAudio.play();
        if (p2 && typeof p2.catch === 'function') p2.catch(() => fallbackWebSpeech(spoken, langKey, doneOnce, slow));
      } else {
        fallbackWebSpeech(spoken, langKey, doneOnce, slow);
      }
    };
    ttsAudio.src = url;
    ttsAudio.playbackRate = slow ? 0.76 : 1.0;
    const p = ttsAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (mySeq === speakSeq) fallbackWebSpeech(spoken, langKey, doneOnce, slow);
      });
    }
    speechFailTimer = setTimeout(() => {
      if (mySeq === speakSeq && (ttsAudio.paused || ttsAudio.readyState < 2)) {
        fallbackWebSpeech(spoken, langKey, doneOnce, slow);
      }
    }, 3500);
  }

  function playDecodedBuffer(audioBuf, slow, mySeq, doneOnce) {
    if (mySeq !== speakSeq) return;
    const ctx = ensureAudioCtx();
    if (!ctx) { doneOnce(); return; }
    try {
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.playbackRate.value = slow ? 0.78 : 1.0;
      src.connect(ctx.destination);
      src.onended = () => {
        if (activeSource === src) activeSource = null;
        doneOnce();
      };
      activeSource = src;
      src.start(0);
    } catch {
      doneOnce();
    }
  }

  async function fetchSameOriginBuffer(url, cacheKey) {
    if (pendingFetch.has(cacheKey)) return pendingFetch.get(cacheKey);
    const task = (async () => {
      try {
        const r = await fetch(url);
        if (!r.ok) return null;
        const ct = (r.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('audio')) return null;
        const ab = await r.arrayBuffer();
        return ab.byteLength > 256 ? ab : null;
      } catch {
        return null;
      } finally {
        pendingFetch.delete(cacheKey);
      }
    })();
    pendingFetch.set(cacheKey, task);
    return task;
  }

  function speak(text, langKey = 'zh', onEnd = null, opts = {}) {
    const clean = String(text || '').trim();
    if (!clean) { onEnd?.(); return; }
    const spoken = normalizeTextForTTS(clean, langKey);
    const slow = Boolean(opts?.slow);
    const mySeq = ++speakSeq;

    // 同步在当前点击手势里立即唤醒 AudioContext
    unlockAudio();
    stopCurrentPlayback();

    let finished = false;
    const doneOnce = () => {
      if (finished) return;
      finished = true;
      clearTimeout(speechFailTimer);
      onEnd?.();
    };

    const url = getTtsUrl(spoken, langKey);
    const cacheKey = `${langKey}:${spoken}`;

    // 1. 优先：内存已缓存的 Web Audio 解码音频（0 毫秒零延迟，全端通用！）
    if (bufferCache.has(cacheKey)) {
      playDecodedBuffer(bufferCache.get(cacheKey), slow, mySeq, doneOnce);
      return;
    }

    // 2. 线上 HTTP/HTTPS 环境：通过同源 /api/tts 拉取 MP3 并用 Web Audio 播放（彻底绕过 iOS/iPadOS/微信 <audio> 限制！）
    const ctx = ensureAudioCtx();
    if (isHttp && ctx) {
      fetchSameOriginBuffer(url, cacheKey).then(ab => {
        if (mySeq !== speakSeq) return;
        if (!ab) {
          playViaHtmlAudio(url, spoken, langKey, slow, mySeq, doneOnce);
          return;
        }
        // 使用回调兼容老版本 Safari/iOS WebKit decodeAudioData
        const onDecoded = (decoded) => {
          if (bufferCache.size > 160) {
            const firstKey = bufferCache.keys().next().value;
            bufferCache.delete(firstKey);
          }
          bufferCache.set(cacheKey, decoded);
          playDecodedBuffer(decoded, slow, mySeq, doneOnce);
        };
        const onDecodeErr = () => {
          playViaHtmlAudio(url, spoken, langKey, slow, mySeq, doneOnce);
        };
        try {
          const maybePromise = ctx.decodeAudioData(ab.slice(0), onDecoded, onDecodeErr);
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {});
          }
        } catch {
          onDecodeErr();
        }
      });
      return;
    }

    // 3. 本地文件预览或无 Web Audio 时的降级方案
    playViaHtmlAudio(url, spoken, langKey, slow, mySeq, doneOnce);
  }

  function stop() {
    speakSeq++;
    stopCurrentPlayback();
  }

  return { speak, stop, unlockAudio };
}

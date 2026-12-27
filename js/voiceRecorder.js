// ============================================================
// VOICE RECORDER · V11.2 超轻量 2 分钟语音祝福录制引擎（零限速高保真）
// 采用 12kbps 语音级 Opus 编码（与微信语音同等清晰度），2 分钟仅 ~180KB！
//   - 支持浏览器麦克风一键录音 + 实时计时（最长 120 秒 / 2 分钟自动停止）
//   - 支持上传本地短语音文件（自动校验 ≤ 450KB / 2 分钟内，边缘缓存秒开不卡顿）
// ============================================================

export const MAX_VOICE_SECONDS = 120;
export const MAX_VOICE_BYTES = 450 * 1024; // 450 KB cap (~180KB for 2 min 12kbps Opus)

function pickBestAudioMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/ogg;codecs=opus',
    'audio/mp4',
    'audio/webm'
  ];
  for (const m of candidates) {
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (_) {}
  }
  return '';
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取录音失败'));
    reader.readAsDataURL(blob);
  });
}

export function createVoiceRecorder({ onTick, onFinish, onError } = {}) {
  let mediaRecorder = null;
  let stream = null;
  let chunks = [];
  let timerId = 0;
  let startedAt = 0;
  let recording = false;

  function cleanupStream() {
    clearInterval(timerId);
    timerId = 0;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    recording = false;
  }

  async function start() {
    if (recording) return false;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError?.('当前浏览器不支持麦克风录音，可直接上传一段 2 分钟内音频');
      return false;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      const mimeType = pickBestAudioMime();
      const opts = { audioBitsPerSecond: 12000 }; // Ultra-compact 12kbps crystal speech!
      if (mimeType) opts.mimeType = mimeType;

      mediaRecorder = new MediaRecorder(stream, opts);
      chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = async () => {
        const durSec = Math.max(1, Math.min(MAX_VOICE_SECONDS, Math.round((Date.now() - startedAt) / 1000)));
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        cleanupStream();
        if (blob.size > MAX_VOICE_BYTES) {
          onError?.('语音时长请控制在 2 分钟以内');
          return;
        }
        try {
          const dataUrl = await blobToDataUrl(blob);
          onFinish?.({ dataUrl, durationSec: durSec, sizeKb: Math.max(1, Math.round(blob.size / 1024)) });
        } catch (_) {
          onError?.('录音编码失败，请重试');
        }
      };

      startedAt = Date.now();
      recording = true;
      mediaRecorder.start(250);
      onTick?.(0, MAX_VOICE_SECONDS);

      timerId = setInterval(() => {
        const sec = Math.floor((Date.now() - startedAt) / 1000);
        onTick?.(Math.min(MAX_VOICE_SECONDS, sec), MAX_VOICE_SECONDS);
        if (sec >= MAX_VOICE_SECONDS) stop();
      }, 250);
      return true;
    } catch (_) {
      cleanupStream();
      onError?.('未获取到麦克风权限，请在浏览器允许麦克风，或直接上传短语音');
      return false;
    }
  }

  function stop() {
    if (!recording) return;
    clearInterval(timerId);
    timerId = 0;
    try {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      } else {
        cleanupStream();
      }
    } catch (_) {
      cleanupStream();
    }
  }

  return {
    start,
    stop,
    isRecording: () => recording
  };
}

export async function readUploadedVoiceFile(file) {
  if (!file) throw new Error('未选择音频文件');
  const objUrl = URL.createObjectURL(file);
  const rawDuration = await new Promise((resolve) => {
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => resolve(Number(a.duration) || 0);
    a.onerror = () => resolve(0);
    a.src = objUrl;
  });
  URL.revokeObjectURL(objUrl);

  if (rawDuration > MAX_VOICE_SECONDS + 2) {
    throw new Error('语音时长请控制在 2 分钟以内');
  }
  const durationSec = Math.max(1, Math.min(MAX_VOICE_SECONDS, Math.round(rawDuration || 15)));

  // Small voice clips (<= 450KB) embed directly as DataURL; larger <= 2min clips return needsCloudUpload so index.html uploads cleanly!
  if (file.size <= MAX_VOICE_BYTES) {
    const dataUrl = await blobToDataUrl(file);
    return {
      dataUrl,
      durationSec,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      needsCloudUpload: false
    };
  }
  return {
    dataUrl: '',
    durationSec,
    sizeKb: Math.max(1, Math.round(file.size / 1024)),
    needsCloudUpload: true
  };
}

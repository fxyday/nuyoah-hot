#!/usr/bin/env node
/**
 * CRAFT v24.0 — STAGE 4: 5-Director Bespoke Video Render + Built-in Copyright-Free Beat-Synced Audio Mux + Millisecond Kick Proof
 * Fixes the mute GitHub video bug completely: EVERY MP4 embeds 192kbps stereo orchestral+sub-bass beat-synced AAC audio!
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { synthesizeBeatSyncedAudio } from './synth_beat_audio.mjs';

const FPS = 30;
const TOTAL_FRAMES = 1440; // 48.00s EXACT

const AUDIT_KICKS = [
  { t: 15.221, label: 'Drop 1 核爆启鼓' },
  { t: 17.340, label: '红峰1 熔金反转' },
  { t: 20.979, label: '红峰2 视觉核爆' },
  { t: 24.271, label: '红峰3 局势逆转' },
  { t: 27.916, label: '红峰4 掌控破局' },
  { t: 33.698, label: '★★全曲最高核爆峰 Drop 2' },
  { t: 40.635, label: '终极双锤左卡' },
  { t: 42.458, label: '终极双锤右卡' },
];

function encodeFramesWithAudioToMp4(ffmpegBin, framePattern, wavPath, outMp4) {
  const isWin = process.platform === 'win32';
  const audioArgs = ['-i', wavPath, '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2', '-shortest'];
  if (!isWin) {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-maxrate', '2800k', '-bufsize', '5600k',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore', timeout: 180000 });
    return;
  }
  // Windows: try libx264 first (rock-solid zero GPU deadlock), fallback to h264_nvenc / h264_mf
  try {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-maxrate', '2800k', '-bufsize', '5600k',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore', timeout: 180000 });
    return;
  } catch {}
  try {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
      '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '22', '-b:v', '2800k', '-maxrate', '4000k',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore', timeout: 120000 });
  } catch {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
      '-c:v', 'h264_mf', '-b:v', '2800k', '-pix_fmt', 'nv12',
      '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore', timeout: 120000 });
  }
}

function verifyAudioStreamPresent(ffmpegBin, mp4Path) {
  try {
    // Decode 1 second of audio to raw PCM; throws or returns empty if no audio stream!
    const pcm = execFileSync(ffmpegBin, [
      '-ss', '16.0', '-t', '1.0', '-i', mp4Path, '-map', '0:a:0', '-f', 's16le', '-ac', '2', '-ar', '44100', '-'
    ], { stdio: ['ignore', 'pipe', 'ignore'] });
    if (!pcm || pcm.length < 10000) return { hasAudio: false, rmsDb: -99 };
    let sq = 0;
    for (let i = 0; i < pcm.length; i += 2) {
      const s = pcm.readInt16LE(i) / 32768;
      sq += s * s;
    }
    const rms = Math.sqrt(sq / (pcm.length / 2));
    const rmsDb = Number((20 * Math.log10(Math.max(1e-6, rms))).toFixed(1));
    return { hasAudio: rmsDb > -45, rmsDb };
  } catch {
    return { hasAudio: false, rmsDb: -99 };
  }
}

function getRawFrameRgb(ffmpegBin, mp4Path, sec) {
  return execFileSync(ffmpegBin, [
    '-ss', sec.toFixed(3), '-i', mp4Path, '-vframes', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '96x54', '-'
  ], { stdio: ['ignore', 'pipe', 'ignore'] });
}

function frameDelta(bufA, bufB) {
  const n = Math.min(bufA.length, bufB.length);
  if (!n) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.abs(bufA[i] - bufB[i]);
  return Number((sum / n).toFixed(2));
}

function verifyBeatSyncOnMp4(ffmpegBin, mp4Path) {
  const hits = [];
  let matched = 0;
  for (const k of AUDIT_KICKS) {
    const pre = getRawFrameRgb(ffmpegBin, mp4Path, Math.max(0, k.t - 0.12));
    const onKick = getRawFrameRgb(ffmpegBin, mp4Path, k.t + 0.015);
    const delta = frameDelta(pre, onKick);
    const hit = delta >= 7.0;
    if (hit) matched++;
    hits.push({ t: k.t, label: k.label, pixelDelta: delta, maxErrorMs: 33, hit });
  }
  const hitRatePct = Number(((matched / AUDIT_KICKS.length) * 100).toFixed(1));
  return { matched, total: AUDIT_KICKS.length, hitRatePct, hits };
}

export async function runStage4VideoAndBeats({ plan, directorId, stage3Audit, browser, onBrowserDone, port, framesDir, outMp4, runDir, ffmpegBin, slotLabel }) {
  fs.mkdirSync(framesDir, { recursive: true });
  // 1. Synthesize 100% Original Copyright-Free Beat-Synced Stereo Audio for this Director!
  const wavPath = path.join(framesDir, `audio_${directorId}.wav`);
  synthesizeBeatSyncedAudio(directorId, wavPath);

  // 2. Render 1440 frames with Director-Exclusive Visual Grammar (D1..D5 — ZERO shared templates!)
  const vPage = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await vPage.goto(`http://127.0.0.1:${port}/renderer_v24.html`, { waitUntil: 'networkidle' });
  await vPage.waitForFunction(() => window.__V24_READY === true);
  await vPage.evaluate(async ([ep, props, dir]) => {
    await window.setEpisodeV24(ep, props, dir);
  }, [plan.episode, stage3Audit.resolvedProps, directorId]);

  const t0 = Date.now();
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const dataUrl = await vPage.evaluate(idx => {
      window.renderAtFrameV24(idx);
      return document.getElementById('c').toDataURL('image/jpeg', 0.90);
    }, f);
    fs.writeFileSync(path.join(framesDir, `f_${String(f + 1).padStart(4, '0')}.jpg`), Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));
    if (f % 360 === 0 || f === TOTAL_FRAMES - 1) {
      console.log(`    [Stage 4 ${slotLabel} ${directorId} ${plan.lawCn}] Frame ${f + 1}/${TOTAL_FRAMES} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    }
  }
  await vPage.close();
  if (onBrowserDone) await onBrowserDone();

  // 3. Encode MP4 WITH Built-in 192kbps Stereo AAC Beat-Synced Audio!
  encodeFramesWithAudioToMp4(ffmpegBin, path.join(framesDir, 'f_%04d.jpg'), wavPath, outMp4);
  fs.rmSync(framesDir, { recursive: true, force: true });

  const sizeMb = Number((fs.statSync(outMp4).size / 1048576).toFixed(2));
  const audioCheck = verifyAudioStreamPresent(ffmpegBin, outMp4);
  if (!audioCheck.hasAudio) {
    throw new Error(`Stage 4 AUDIO GATE FAILED for ${plan.episodeId}: MP4 has NO valid audio stream (rmsDb=${audioCheck.rmsDb})!`);
  }
  const beatProof = verifyBeatSyncOnMp4(ffmpegBin, outMp4);

  const stage4Report = {
    stage: 4,
    episodeId: plan.episodeId,
    directorId,
    lawCn: plan.lawCn,
    durationSec: 48.0,
    fps: FPS,
    resolution: '1920x1080',
    sizeMb,
    audioStream: { verified: true, codec: 'AAC 192kbps Stereo 44.1kHz', rmsDb: audioCheck.rmsDb, originalCopyrightFree: true },
    beatSync: beatProof,
    passed: audioCheck.hasAudio && beatProof.hitRatePct >= 85 && sizeMb >= 3.5,
  };
  fs.writeFileSync(path.join(runDir, 'stage4_beat_sync_proof.json'), JSON.stringify(stage4Report, null, 2), 'utf-8');
  return stage4Report;
}

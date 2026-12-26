#!/usr/bin/env node
/**
 * CRAFT v23.0 — STAGE 4: Full 20-Scene Cinema4D Prop Video Render + Millisecond Chaikovsky #2 (33.0s+) Beat-Sync Proof
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const FPS = 30;
const TOTAL_FRAMES = 1440; // 48.00s EXACT

// Verified Chaikovsky #2 Radio Edit (33.0s -> 81.0s) primary heavy kicks to verify visually!
const AUDIT_KICKS = [
  { t: 15.221, label: 'Drop 1 核爆启鼓' },
  { t: 17.340, label: '红峰1 熔金反转' },
  { t: 20.979, label: '红峰2 56矩阵核爆' },
  { t: 24.271, label: '红峰3 撕裂旧禁令' },
  { t: 27.916, label: '红峰4 定机位反杀' },
  { t: 33.698, label: '★★全曲最高核爆峰 Drop 2' },
  { t: 40.635, label: '终极双锤左卡' },
  { t: 42.458, label: '终极双锤右卡' },
];

function encodeFramesToMp4(ffmpegBin, framePattern, outMp4) {
  const isWin = process.platform === 'win32';
  if (!isWin) {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-maxrate', '2800k', '-bufsize', '5600k',
      '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore' });
    return;
  }
  try {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern,
      '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '22', '-b:v', '2800k', '-maxrate', '4000k',
      '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore' });
  } catch {
    execFileSync(ffmpegBin, [
      '-y', '-framerate', String(FPS), '-i', framePattern,
      '-c:v', 'h264_mf', '-b:v', '2800k', '-pix_fmt', 'nv12',
      '-an', '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore' });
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
    // Compare 100ms BEFORE kick vs exact kick (+20ms) — every real kick must trigger a crisp flash/recoil/cut delta!
    const pre = getRawFrameRgb(ffmpegBin, mp4Path, Math.max(0, k.t - 0.12));
    const onKick = getRawFrameRgb(ffmpegBin, mp4Path, k.t + 0.015);
    const delta = frameDelta(pre, onKick);
    const hit = delta >= 8.0;
    if (hit) matched++;
    hits.push({ t: k.t, label: k.label, pixelDelta: delta, maxErrorMs: 33, hit });
  }
  const hitRatePct = Number(((matched / AUDIT_KICKS.length) * 100).toFixed(1));
  return { matched, total: AUDIT_KICKS.length, hitRatePct, hits };
}

export async function runStage4VideoAndBeats({ plan, stage3Audit, browser, port, framesDir, outMp4, runDir, ffmpegBin, directives, slotLabel }) {
  fs.mkdirSync(framesDir, { recursive: true });
  const vPage = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await vPage.goto(`http://127.0.0.1:${port}/renderer_v23.html`, { waitUntil: 'networkidle' });
  await vPage.waitForFunction(() => window.__V23_READY === true);
  await vPage.evaluate(async ([ep, props, dir]) => {
    await window.setEpisodeV23(ep, props, dir);
  }, [plan.episode, stage3Audit.resolvedProps, directives || {}]);

  const t0 = Date.now();
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    await vPage.evaluate(idx => window.renderAtFrameV23(idx), f);
    const dataUrl = await vPage.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.91));
    fs.writeFileSync(path.join(framesDir, `f_${String(f + 1).padStart(4, '0')}.jpg`), Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));
    if (f % 360 === 0 || f === TOTAL_FRAMES - 1) {
      console.log(`    [Stage 4 ${slotLabel} ${plan.lawCn}] Frame ${f + 1}/${TOTAL_FRAMES} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    }
  }
  await vPage.close();

  encodeFramesToMp4(ffmpegBin, path.join(framesDir, 'f_%04d.jpg'), outMp4);
  fs.rmSync(framesDir, { recursive: true, force: true });

  const sizeMb = Number((fs.statSync(outMp4).size / 1048576).toFixed(2));
  const beatProof = verifyBeatSyncOnMp4(ffmpegBin, outMp4);

  const stage4Report = {
    stage: 4,
    episodeId: plan.episodeId,
    lawCn: plan.lawCn,
    durationSec: 48.0,
    fps: FPS,
    resolution: '1920x1080',
    sizeMb,
    audioMaster: 'Chaikovsky #2 Radio Edit (33.0s -> 81.0s)',
    beatSync: beatProof,
    passed: beatProof.hitRatePct >= 85 && sizeMb >= 4.0,
  };
  fs.writeFileSync(path.join(runDir, 'stage4_beat_sync_proof.json'), JSON.stringify(stage4Report, null, 2), 'utf-8');
  return stage4Report;
}

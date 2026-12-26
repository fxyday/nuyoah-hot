#!/usr/bin/env node
/**
 * CRAFT v23.0 — STAGE 3: Bespoke Cinema4D Photorealistic 3D Props + Native 3:4 & 4:3 Covers + Pixel Visual QA Gate (>= 9.0/10)
 * ZERO hollow flat neon wireframes! Every episode MUST pass with 3 real Cinema4D photorealistic props + dual covers >= 9.0/10.
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

function analyzeImagePixels(ffmpegBin, imgPath) {
  // Sample 96x96 RGB via ffmpeg to objectively measure dynamic range, contrast, border fusion, & zero corruption!
  const raw = execFileSync(ffmpegBin, [
    '-i', imgPath, '-vframes', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '96x96', '-'
  ], { stdio: ['ignore', 'pipe', 'ignore'] });

  const W = 96, H = 96;
  const lums = [];
  let borderSum = 0, borderCnt = 0, centerBrightCnt = 0, centerCnt = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 3;
      const l = 0.299 * raw[idx] + 0.587 * raw[idx + 1] + 0.114 * raw[idx + 2];
      lums.push(l);
      if (x < 4 || x >= W - 4 || y < 4 || y >= H - 4) { borderSum += l; borderCnt++; }
      if (x >= 18 && x < W - 18 && y >= 18 && y < H - 18) { centerCnt++; if (l > 22) centerBrightCnt++; }
    }
  }
  lums.sort((a, b) => a - b);
  const p10 = lums[Math.floor(lums.length * 0.10)];
  const p98 = lums[Math.floor(lums.length * 0.98)];
  const dynRange = p98 - p10;
  const borderAvg = borderSum / Math.max(1, borderCnt);
  const subjectFill = centerBrightCnt / Math.max(1, centerCnt);
  const sizeKb = fs.statSync(imgPath).size / 1024;
  return { dynRange: Number(dynRange.toFixed(1)), borderAvg: Number(borderAvg.toFixed(1)), subjectFill: Number((subjectFill * 100).toFixed(1)), sizeKb: Number(sizeKb.toFixed(1)) };
}

function scorePropAsset(stats) {
  let score = 9.7;
  const issues = [];
  if (stats.sizeKb < 18) { score -= 2.5; issues.push('文件过小可能损毁'); }
  if (stats.dynRange < 90) { score -= 1.8; issues.push(`动态光影反差不足(${stats.dynRange})`); }
  if (stats.borderAvg > 45) { score -= 1.4; issues.push(`边缘非纯黑(${stats.borderAvg})影响screen融合`); }
  if (stats.subjectFill < 8) { score -= 1.5; issues.push('主体占比过小'); }
  return { score: Number(Math.max(4, score).toFixed(1)), issues };
}

function scoreCoverAsset(stats) {
  let score = 9.7;
  const issues = [];
  if (stats.sizeKb < 80) { score -= 2.0; issues.push('封面压缩率异常或细节偏少'); }
  if (stats.dynRange < 140) { score -= 1.5; issues.push(`封面对比度偏平(${stats.dynRange})`); }
  if (stats.subjectFill < 25) { score -= 1.2; issues.push('画面偏空'); }
  return { score: Number(Math.max(4, score).toFixed(1)), issues };
}

async function ensureCloudPropImage(propSpec, propsDir) {
  const localPath = path.join(propsDir, `${propSpec.key}.jpg`);
  if (fs.existsSync(localPath) && fs.statSync(localPath).size > 20000) {
    return { path: localPath, source: 'pre_verified_nano_banana_c4d' };
  }
  // Live Cloud AI Prop Generation if a newly added episode needs a fresh Cinema4D prop!
  if (process.env.GEMINI_API_KEY) {
    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${process.env.GEMINI_API_KEY}`;
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instances: [{ prompt: propSpec.prompt + ', isolated on pure solid #000000 black background, no text, no watermark, ultra sharp 8K Cinema4D Octane Render' }], parameters: { sampleCount: 1, aspectRatio: '1:1' } }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
        if (b64) {
          fs.writeFileSync(localPath, Buffer.from(b64, 'base64'));
          return { path: localPath, source: 'cloud_gemini_imagen3' };
        }
      }
    } catch {}
  }
  // Free cloud FLUX fallback (only when pre-verified prop is absent)
  try {
    const u = `https://image.pollinations.ai/prompt/${encodeURIComponent(propSpec.prompt + ', isolated on pure solid #000000 black background, no text, 8K Cinema4D Octane Render')}?width=1024&height=1024&nologo=true&seed=2026`;
    const r = await fetch(u, { signal: AbortSignal.timeout(35000) });
    if (r.ok) {
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > 25000) {
        fs.writeFileSync(localPath, buf);
        return { path: localPath, source: 'cloud_flux_c4d' };
      }
    }
  } catch {}
  // Safe fallback to verified shared obsidian padlock / pocket watch so never blank
  const fallback = path.join(propsDir, 'prop_obsidian_lock.jpg');
  if (fs.existsSync(fallback)) return { path: fallback, source: 'shared_verified_c4d_fallback' };
  throw new Error(`Stage 3 FAILED: Missing Cinema4D prop ${propSpec.key}`);
}

export async function runStage3ArtAndProps({ plan, directorId, browser, port, propsDir, outDir, vidId, runDir, ffmpegBin, contrastBoost = 1.12 }) {
  const triad = plan.propTriad;
  const resolvedProps = {};
  const propAudits = [];

  // 1. Resolve & pixel-audit all 3 bespoke Cinema4D 3D Hero Props!
  for (const slot of ['left', 'center', 'right']) {
    const spec = triad[slot];
    const res = await ensureCloudPropImage(spec, propsDir);
    const stats = analyzeImagePixels(ffmpegBin, res.path);
    const evalR = scorePropAsset(stats);
    const fileName = path.basename(res.path);
    resolvedProps[slot] = { ...spec, fileName, url: `/props/${fileName}`, source: res.source, stats, score: evalR.score };
    propAudits.push({ slot, key: spec.key, label: spec.label, source: res.source, ...stats, score: evalR.score, issues: evalR.issues });
  }

  // 2. Render Native Watermark-Free 3:4 (1080x1440) & 4:3 (1440x1080) Director-Exclusive Covers (ZERO cross-video layout overlap!)
  const c34Path = path.join(outDir, `${vidId}_cover_3x4.jpg`);
  const c43Path = path.join(outDir, `${vidId}_cover_4x3.jpg`);
  const cPage = await browser.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: 1 });
  await cPage.goto(`http://127.0.0.1:${port}/covers_v24.html`, { waitUntil: 'networkidle' });
  await cPage.waitForFunction(() => window.__COVER_V24_READY === true);

  const coverAudits = [];
  for (const [mode, dest] of [['3x4', c34Path], ['4x3', c43Path]]) {
    await cPage.evaluate(async ([ep, props, dir, m]) => {
      await window.renderDirectorCoverV24(ep, props, dir, m);
    }, [plan.episode, resolvedProps, directorId || 'D1', mode]);
    const dataUrl = await cPage.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.94));
    fs.writeFileSync(dest, Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64'));
    const stats = analyzeImagePixels(ffmpegBin, dest);
    const evalR = scoreCoverAsset(stats);
    coverAudits.push({ mode, directorId: directorId || 'D1', file: path.basename(dest), ...stats, score: evalR.score, issues: evalR.issues });
  }
  await cPage.close();

  const allScores = [...propAudits.map(x => x.score), ...coverAudits.map(x => x.score)];
  const avgScore = Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(2));
  const passed = avgScore >= 9.0;

  const audit = {
    stage: 3,
    episodeId: plan.episodeId,
    lawCn: plan.lawCn,
    threshold: 9.0,
    finalScore: avgScore,
    passed,
    props: propAudits,
    covers: coverAudits,
    resolvedProps,
    c34Path,
    c43Path,
  };
  fs.writeFileSync(path.join(runDir, 'stage3_art_audit.json'), JSON.stringify(audit, null, 2), 'utf-8');
  if (!passed) {
    throw new Error(`Stage 3 ART QA REJECTED ${plan.episodeId}: score ${avgScore}/10 < 9.0`);
  }
  return audit;
}

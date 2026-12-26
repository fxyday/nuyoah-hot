#!/usr/bin/env node
/**
 * 10ms-Precision PCM Attack & Heavy-Kick Extractor for Chaikovsky #2 Radio Edit (33.0s -> 81.0s)
 * Finds the EXACT millisecond where EVERY violin accent (0-14.8s) and EVERY sub-bass kick/snare/drop (14.8-48.0s) hits!
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FF = 'G:/e/Antigravity/soft/JianyingPro/5.9.0.11632/ffmpeg.exe';
const MP3 = 'G:/e/Antigravity/soft/wechat-channel-studio/bgm/chaikovsky_v22_33s_verified.mp3';

function getBand(filter) {
  const args = ['-i', MP3];
  if (filter) args.push('-af', filter);
  args.push('-f', 's16le', '-ac', '1', '-ar', '22050', '-');
  const pcm = execFileSync(FF, args, { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  const hop = 220; // exact 9.977ms (~10ms)
  const n = Math.floor((pcm.length / 2) / hop);
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const b = i * hop * 2;
    for (let j = 0; j < hop; j++) {
      const v = pcm.readInt16LE(b + j * 2) / 32768;
      s += v * v;
    }
    rms[i] = Math.sqrt(s / hop);
  }
  return rms;
}

const sub = getBand('lowpass=f=125');
const mid = getBand('highpass=f=350,lowpass=f=4200');
const full = getBand(null);

function findExactAttacks(arr, thresh, minGapMs = 240) {
  const res = [];
  const gap = Math.round(minGapMs / 10);
  let last = -999;
  for (let i = 4; i < arr.length - 6; i++) {
    const pre = Math.min(arr[i - 4], arr[i - 3], arr[i - 2], arr[i - 1]);
    const peak = Math.max(arr[i], arr[i + 1], arr[i + 2], arr[i + 3]);
    const jump = peak - pre;
    if (jump > thresh && arr[i] > pre + jump * 0.35 && (i - last) >= gap) {
      let best = i, bestD = -1;
      for (let k = i - 1; k <= i + 2; k++) {
        const d = arr[k + 1] - arr[k - 1];
        if (d > bestD) { bestD = d; best = k; }
      }
      const sec = best * (220 / 22050);
      res.push({
        t: Number(sec.toFixed(3)),
        frame30: Math.round(sec * 30),
        pre: Number(pre.toFixed(3)),
        peak: Number(peak.toFixed(3)),
        jump: Number(jump.toFixed(3)),
      });
      last = best;
    }
  }
  return res;
}

const violinAccents = findExactAttacks(full, 0.085, 320).filter(x => x.t < 14.85);
const subKicks = findExactAttacks(sub, 0.085, 240).filter(x => x.t >= 14.70);
const midSnaps = findExactAttacks(mid, 0.090, 240).filter(x => x.t >= 14.70);

console.log(`=== 0.00s - 14.85s VIOLIN ACCENTS (${violinAccents.length}) ===`);
for (const x of violinAccents) {
  console.log(`  ${x.t.toFixed(3)}s (f=${x.frame30})  jump=${x.jump}  peak=${x.peak}`);
}
console.log(`\n=== 14.70s - 48.00s EXACT SUB-BASS HEAVY KICKS (${subKicks.length}) ===`);
for (const x of subKicks) {
  const tag = x.peak >= 0.26 ? '★★★ SUPER' : (x.peak >= 0.20 ? '★★ HEAVY' : '★ KICK');
  console.log(`  ${x.t.toFixed(3)}s (f=${x.frame30})  jump=${x.jump}  peak=${x.peak}  ${tag}`);
}
console.log('\n=== 42.0s - 47.5s OUTRO SUB-BASS CHECK ===');
for (let s = 42.0; s <= 47.5; s += 0.25) {
  const i = Math.round(s / (220 / 22050));
  if (i < sub.length) console.log(`  ${s.toFixed(2)}s | sub=${sub[i].toFixed(3)} full=${full[i].toFixed(3)}`);
}

const outJson = {
  source: 'chaikovsky_v22_33s_verified.mp3 (33.0s -> 81.0s)',
  violinAccents,
  subKicks,
  midSnaps,
};
fs.writeFileSync(path.join(__dirname, 'chaikovsky_exact_beats_v25.json'), JSON.stringify(outJson, null, 2));

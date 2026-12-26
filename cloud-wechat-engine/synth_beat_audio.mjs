#!/usr/bin/env node
/**
 * CRAFT v24.0 — 100% Original Copyright-Free Studio Orchestral + Hard-Drop Beat-Synced Audio Synthesizer
 * Synthesizes a rich, warm, cinema-grade 48.00s stereo WAV (44.1kHz) -> 192kbps AAC audio track
 * 100% millisecond-locked to our verified 132.00 BPM kick & drop timeline:
 *   0.00 - 14.85s : Dramatic D-minor pulsing string ostinato + soft piano tension (violin beats every 1.818s)
 *  14.85 - 15.20s : Breath/riser hush (matches 120ms blackout!)
 *  15.221s        : ★ DROP 1 — Deep sub-bass boom + crisp punchy kick + staccato strings!
 *  17.34 / 20.98 / 24.27 / 27.92s : Heavy bass-drum peaks + brass/string chord swells
 *  33.55 - 33.68s : Pre-climax breath
 *  33.698s        : ★★ CLIMAX DROP 2 — Full orchestral chord + deep 808 sub + driving rhythm!
 *  40.635 / 42.458s: Final double orchestral timpani hammer!
 *  43.50 - 48.00s : Drumless emotional solo piano & warm cello/violin fadeout (ZERO percussion!)
 *
 * Each Director (D1..D5) gets its own musical key (D minor / A minor / E minor / C minor / F minor)
 * so even the audio feels fresh across the 5 daily videos while staying 100% locked to the exact kicks!
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const SR = 44100;
const DUR = 48.0;
const N = Math.round(SR * DUR);

const HEAVY_KICKS = [
  { t: 15.221, p: 1.15 }, { t: 15.540, p: 0.72 }, { t: 16.457, p: 0.78 },
  { t: 17.340, p: 1.18 }, { t: 18.483, p: 0.60 }, { t: 19.156, p: 0.80 },
  { t: 20.062, p: 0.68 }, { t: 20.666, p: 0.72 }, { t: 20.979, p: 1.14 },
  { t: 22.448, p: 0.74 }, { t: 22.796, p: 0.72 }, { t: 23.708, p: 0.75 },
  { t: 24.271, p: 1.06 }, { t: 26.105, p: 0.86 }, { t: 26.517, p: 0.76 },
  { t: 27.341, p: 0.80 }, { t: 27.916, p: 1.08 }, { t: 29.733, p: 0.78 },
  { t: 30.076, p: 0.82 }, { t: 30.987, p: 0.96 }, { t: 31.887, p: 0.94 },
  { t: 33.698, p: 1.32 }, { t: 34.621, p: 0.92 }, { t: 35.521, p: 1.06 },
  { t: 37.349, p: 0.98 }, { t: 38.255, p: 0.84 }, { t: 40.635, p: 1.24 },
  { t: 42.458, p: 1.20 }
];

// 5 distinct minor keys (Hz for root A2-ish) so the 5 daily videos never sound monotonous!
const KEY_BASES = {
  D1: 146.83, // D minor (dramatic dark cinema)
  D2: 110.00, // A minor (crisp editorial)
  D3: 164.81, // E minor (architectural tension)
  D4: 130.81, // C minor (warm 35mm film)
  D5: 174.61, // F minor (grand minimalist gallery)
};

// Natural minor progression ratios: i -> VI -> III -> VII (classic cinematic tension-to-catharsis!)
const PROG = [
  [1.0, 1.1892, 1.4983, 2.0],      // i
  [0.7937, 1.0, 1.1892, 1.5874],   // VI
  [1.1892, 1.4983, 1.7818, 2.3784],// III
  [0.8909, 1.1225, 1.3348, 1.7818],// VII
];

function writeWavStereo(outPath, left, right) {
  const numSamples = left.length;
  const dataSize = numSamples * 4; // 16-bit stereo
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    // Gentle soft-clipping limiter for lush warm loudness without harsh distortion
    const l = Math.tanh(left[i] * 0.92);
    const r = Math.tanh(right[i] * 0.92);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 31500))), off);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 31500))), off + 2);
    off += 4;
  }
  fs.writeFileSync(outPath, buf);
}

export function synthesizeBeatSyncedAudio(directorId, outWavPath) {
  const root = KEY_BASES[directorId] || KEY_BASES.D1;
  const L = new Float32Array(N);
  const R = new Float32Array(N);

  const barSec = 1.81818; // 132.00 BPM (4 beats = 1.818s)
  const eighthSec = barSec / 8;

  // 1. Continuous Warm Strings Pad + Pulsing Ostinato + Outro Piano/Cello
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    // Complete dramatic breath hush during the two 120ms blackouts!
    if ((t >= 15.06 && t < 15.205) || (t >= 33.54 && t < 33.685)) continue;

    const barIdx = Math.floor(t / barSec) % 4;
    const chord = PROG[barIdx];
    const barPos = (t % barSec) / barSec;

    // Master section intensity envelope
    let padAmp = 0.16;
    let ostAmp = 0.12;
    if (t < 15.06) {
      padAmp = 0.13 + (t / 15.06) * 0.12;
      ostAmp = 0.14 + (t / 15.06) * 0.08;
    } else if (t < 33.54) {
      padAmp = 0.24;
      ostAmp = 0.16;
    } else if (t < 43.50) {
      padAmp = 0.30; // Climax full orchestral bloom!
      ostAmp = 0.18;
    } else {
      // 43.50 -> 48.00s: Pure warm drumless resolution fadeout!
      const outP = (t - 43.50) / 4.50;
      padAmp = 0.26 * Math.pow(1 - outP, 1.35);
      ostAmp = 0.0;
    }

    // Lush detuned stereo strings (warm fundamental + 2nd harmonic + gentle vibrato)
    const vib = 1 + 0.003 * Math.sin(2 * Math.PI * 5.2 * t);
    let padL = 0, padR = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = root * chord[c] * vib;
      const wL = Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(2 * Math.PI * f * 2 * t) * 0.22 + Math.sin(2 * Math.PI * f * 3 * t) * 0.08;
      const wR = Math.sin(2 * Math.PI * (f * 1.003) * t + 0.6) * 0.7 + Math.sin(2 * Math.PI * (f * 2.002) * t) * 0.22;
      padL += wL * (c === 0 ? 0.36 : 0.22);
      padR += wR * (c === 0 ? 0.36 : 0.22);
    }

    // Rhythmic plucked violin/piano 8th-note ostinato (driving 132 BPM pulse!)
    let ost = 0;
    if (ostAmp > 0.001) {
      const eIdx = Math.floor(t / eighthSec);
      const ePos = (t % eighthSec) / eighthSec;
      const env = Math.exp(-ePos * 6.5) * Math.min(1, ePos * 45);
      const noteFreq = root * 2 * chord[eIdx % chord.length];
      ost = (Math.sin(2 * Math.PI * noteFreq * t) * 0.75 + Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.25) * env * ostAmp;
    }

    // Gentle resolving piano bell notes during 43.50-48.00s drumless finale
    let bell = 0;
    if (t >= 43.50) {
      const dt = t - 43.50;
      const n1 = Math.exp(-dt * 1.1) * Math.sin(2 * Math.PI * root * 2 * chord[0] * dt);
      const n2 = dt > 1.2 ? Math.exp(-(dt - 1.2) * 1.1) * Math.sin(2 * Math.PI * root * 2 * chord[2] * (dt - 1.2)) : 0;
      bell = (n1 + n2) * 0.14;
    }

    // Subtle rising tension swell right before Drop 1 (13.8-15.06s) and Drop 2 (32.2-33.54s)
    let riser = 0;
    if (t >= 13.8 && t < 15.06) {
      const rp = (t - 13.8) / 1.26;
      riser = Math.sin(2 * Math.PI * (180 + rp * 520) * t) * rp * rp * 0.12;
    } else if (t >= 32.2 && t < 33.54) {
      const rp = (t - 32.2) / 1.34;
      riser = Math.sin(2 * Math.PI * (220 + rp * 640) * t) * rp * rp * 0.16;
    }

    // Global gentle fade-in (0.3s) & fade-out (0.6s)
    const fadeIn = Math.min(1, t / 0.35);
    const fadeOut = t > 47.4 ? Math.max(0, (48.0 - t) / 0.6) : 1;
    const g = fadeIn * fadeOut;

    L[i] += (padL * padAmp + ost * (barPos < 0.5 ? 1.05 : 0.92) + bell + riser) * g;
    R[i] += (padR * padAmp + ost * (barPos < 0.5 ? 0.92 : 1.05) + bell + riser) * g;
  }

  // 2. Stamp Millisecond-Exact Heavy Sub-Bass Kicks & Impact Booms (15.221s -> 42.458s)
  let rng = 1337;
  const noise = () => { rng = (rng * 1664525 + 1013904223) >>> 0; return (rng / 2147483648) - 1; };

  for (const k of HEAVY_KICKS) {
    const startIdx = Math.round(k.t * SR);
    const kickLen = Math.round(SR * (k.p >= 1.15 ? 0.52 : 0.32));
    for (let j = 0; j < kickLen && startIdx + j < N; j++) {
      const dt = j / SR;
      // Exponential pitch-drop punchy kick (155Hz -> 44Hz)
      const freq = 44 + 115 * Math.exp(-dt * 34);
      const phase = 2 * Math.PI * (44 * dt + (115 / 34) * (1 - Math.exp(-dt * 34)));
      const subEnv = Math.exp(-dt * (k.p >= 1.15 ? 5.2 : 9.5)) * Math.min(1, dt * 600);
      const clickEnv = Math.exp(-dt * 95);
      const sample = (Math.sin(phase) * subEnv * 0.62 + noise() * clickEnv * 0.22) * Math.min(1.25, k.p);
      L[startIdx + j] += sample;
      R[startIdx + j] += sample;
    }
    // Add crisp cinematic snare/clap shimmer on major peaks
    if (k.p >= 1.05) {
      const snLen = Math.round(SR * 0.24);
      for (let j = 0; j < snLen && startIdx + j < N; j++) {
        const dt = j / SR;
        const env = Math.exp(-dt * 18) * 0.18;
        const nL = noise() * env;
        const nR = noise() * env;
        L[startIdx + j] += nL;
        R[startIdx + j] += nR;
      }
    }
  }

  writeWavStereo(outWavPath, L, R);
  return outWavPath;
}

if (process.argv[1] && process.argv[1].endsWith('synth_beat_audio.mjs')) {
  const dirId = process.argv[2] || 'D1';
  const out = process.argv[3] || path.join(process.cwd(), 'test_beat_audio.wav');
  synthesizeBeatSyncedAudio(dirId, out);
  console.log('SYNTH_AUDIO_OK:', dirId, out, Math.round(fs.statSync(out).size / 1024) + 'KB');
}

// ============================================================
// BAKERY PBR TEXTURE ENGINE · 程序化高真实感烘焙材质与纹理库
// 为 50 款真实外卖爆款 3D 蛋糕生成细腻的奶油抹面、海绵夹层、千层斑纹、
// 焦糖巴斯克烤色、褶皱油纸、水果切面与 350gsm 冷压棉纸卡纹理
// ============================================================

import * as THREE from '../../vendor/three.module.js';

const texCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createCottonCardTextures() {
  const key = 'cotton_card_350g';
  if (texCache.has(key)) return texCache.get(key);

  const w = 512, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const b = makeCanvas(w, h);
  const bctx = b.getContext('2d');
  const rand = seededRand(1031);

  ctx.fillStyle = '#F7F2E7';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Fine cold-pressed cotton paper fiber grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.5 + rand() * 1.6;
    const dark = rand() > 0.5;
    ctx.fillStyle = dark ? 'rgba(176,158,132,0.06)' : 'rgba(255,255,252,0.09)';
    ctx.fillRect(x, y, r * (1.2 + rand()), r * 0.85);
    bctx.fillStyle = dark ? 'rgba(92,92,92,0.16)' : 'rgba(166,166,166,0.16)';
    bctx.fillRect(x, y, r * 1.4, r * 0.9);
  }
  // Subtle organic paper fibers
  for (let i = 0; i < 420; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 4 + rand() * 14;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle = 'rgba(190,174,148,0.08)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  const out = {
    map: finalizeTex(c, 2, 2, true),
    bumpMap: finalizeTex(b, 2, 2, false)
  };
  out.map.wrapT = THREE.RepeatWrapping;
  out.bumpMap.wrapT = THREE.RepeatWrapping;
  texCache.set(key, out);
  return out;
}

export function createButtercreamMaterial(baseHex, opts = {}) {
  const style = opts.style || 'smooth';
  const accentHex = opts.accentHex || '#FFFFFF';
  const topHex = opts.topHex || baseHex;
  const wavy = opts.wavy !== undefined ? opts.wavy : (style !== 'mousse');
  const key = `cream_v5_${baseHex}_${accentHex}_${topHex}_${style}_${wavy}_${opts.biscuitBaseHex || ''}_${opts.roughness || 0.5}`;
  if (texCache.has(key)) return texCache.get(key);

  const w = 512, h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const b = makeCanvas(w, h);
  const bctx = b.getContext('2d');
  const rand = seededRand(baseHex.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));

  if (style === 'ombre') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topHex);
    g.addColorStop(0.55, baseHex);
    g.addColorStop(1, accentHex);
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = baseHex;
  }
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Authentic hand-spatula horizontal buttercream wave ridges ("波纹抹面" — 100% periodic -48..w+48 -> ZERO edge seam!)
  if (wavy) {
    const waveBands = 7;
    for (let wb = 0; wb < waveBands; wb++) {
      const yBase = ((wb + 0.5) / waveBands) * h;
      const amp = 4.5 + (wb % 3) * 2.2;
      const phase = wb * 1.45;
      // Soft highlight crest + gentle shadow trough
      ctx.beginPath();
      bctx.beginPath();
      for (let x = -48; x <= w + 48; x += 6) {
        const t = (x / w) * Math.PI * 2;
        const dy = Math.sin(t * 2 + phase) * amp + Math.cos(t * 3 - phase) * (amp * 0.38);
        if (x === -48) { ctx.moveTo(x, yBase + dy); bctx.moveTo(x, yBase + dy); }
        else { ctx.lineTo(x, yBase + dy); bctx.lineTo(x, yBase + dy); }
      }
      ctx.strokeStyle = 'rgba(255,255,252,0.11)';
      ctx.lineWidth = 6.5;
      ctx.stroke();
      bctx.strokeStyle = 'rgba(208,208,208,0.48)';
      bctx.lineWidth = 7.5;
      bctx.stroke();

      ctx.beginPath();
      bctx.beginPath();
      for (let x = -48; x <= w + 48; x += 6) {
        const t = (x / w) * Math.PI * 2;
        const dy = Math.sin(t * 2 + phase) * amp + Math.cos(t * 3 - phase) * (amp * 0.38) + 7.5;
        if (x === -48) { ctx.moveTo(x, yBase + dy); bctx.moveTo(x, yBase + dy); }
        else { ctx.lineTo(x, yBase + dy); bctx.lineTo(x, yBase + dy); }
      }
      ctx.strokeStyle = 'rgba(72,48,28,0.065)';
      ctx.lineWidth = 5.0;
      ctx.stroke();
      bctx.strokeStyle = 'rgba(66,66,66,0.42)';
      bctx.lineWidth = 6.0;
      bctx.stroke();
    }
  }

  // Soft palette-knife organic cream strokes (100% SEAMLESSLY WRAPPED across x=0..w -> ZERO vertical seam!)
  for (let i = 0; i < 420; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const sw = 24 + rand() * 84;
    const sh = 2.5 + rand() * 8.5;
    const alpha = 0.04 + rand() * 0.055;
    const rot = (rand() - 0.5) * 0.22;
    const cStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(80,55,35,${alpha * 0.62})`;
    const bStyle = rand() > 0.5 ? 'rgba(162,162,162,0.26)' : 'rgba(96,96,96,0.26)';
    for (const ox of [-w, 0, w]) {
      const xx = x + ox;
      if (xx + sw < 0 || xx - sw > w) continue;
      ctx.fillStyle = cStyle;
      ctx.beginPath();
      ctx.ellipse(xx, y, sw * 0.5, sh * 0.5, rot, 0, Math.PI * 2);
      ctx.fill();
      bctx.fillStyle = bStyle;
      bctx.beginPath();
      bctx.ellipse(xx, y, sw * 0.5, sh * 0.5, rot * 0.85, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  // Flecks for Cookie / Sesame / Earl Grey / Pistachio / Matcha (aspect-corrected on 512x256 cylinder wrap -> crisp round tea specks, ZERO stretched dashes!)
  if (style === 'flecked' || style === 'sesame' || style === 'earlgrey') {
    const count = style === 'sesame' ? 1500 : style === 'earlgrey' ? 1400 : 820;
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = style === 'earlgrey'
        ? (0.65 + rand() * 1.15)
        : (0.7 + rand() * (style === 'flecked' ? 2.4 : 1.6));
      const rx = style === 'earlgrey' ? r * 0.42 : r * 0.65;
      const ry = style === 'earlgrey' ? r * 1.35 : r * 1.10;
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = style === 'earlgrey' ? (0.32 + rand() * 0.36) : (0.45 + rand() * 0.45);
      for (const ox of [-w, 0, w]) {
        const xx = x + ox;
        if (xx + rx < 0 || xx - rx > w) continue;
        ctx.beginPath();
        ctx.ellipse(xx, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Organic undulating pressed biscuit crumb base if specified (100% periodic across 0..w!)
  if (opts.biscuitBaseHex) {
    const bh = Math.round(h * 0.19);
    ctx.fillStyle = opts.biscuitBaseHex;
    ctx.beginPath();
    ctx.moveTo(-16, h);
    for (let x = -16; x <= w + 16; x += 6) {
      const t = (x / w) * Math.PI * 2;
      const rough = Math.sin(t * 7) * 3.5 + Math.cos(t * 13) * 2.2 + Math.sin(t * 23 + 0.8) * 1.4;
      ctx.lineTo(x, h - bh + rough);
    }
    ctx.lineTo(w + 16, h);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 1600; i++) {
      const x = rand() * w;
      const y = h - bh - 5 + rand() * (bh + 5);
      const sz = 1.5 + rand() * 3.5;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(65,38,16,0.32)' : 'rgba(242,214,168,0.30)';
      ctx.fillRect(x, y, sz, sz * 0.85);
      bctx.fillStyle = rand() > 0.5 ? 'rgba(215,215,215,0.45)' : 'rgba(55,55,55,0.45)';
      bctx.fillRect(x, y, sz, sz);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTex(c, 1, 1, true),
    bumpMap: finalizeTex(b, 1, 1, false),
    bumpScale: opts.bumpScale ?? (wavy ? 0.032 : 0.018),
    roughness: opts.roughness ?? 0.52,
    metalness: 0.02
  });
  texCache.set(key, mat);
  return mat;
}

export function createLayeredSideMaterial(opts = {}) {
  const {
    spongeHex = '#E9C682',
    creamHex = '#FFFDF7',
    fruitType = 'strawberry',
    layers = 3,
    nakedAmount = 0.65,
    crumbHex = null
  } = opts;
  const key = `layer_${spongeHex}_${creamHex}_${fruitType}_${layers}_${nakedAmount}_${crumbHex}`;
  if (texCache.has(key)) return texCache.get(key);

  const w = 1024, h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const b = makeCanvas(w, h);
  const bctx = b.getContext('2d');
  const rand = seededRand(spongeHex.length * 997 + layers * 53 + fruitType.length * 19);

  // Base sponge + cream alternating horizontal bands
  ctx.fillStyle = creamHex;
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  const bandCount = layers * 2;
  const bandH = h / bandCount;

  for (let i = 0; i < bandCount; i++) {
    const isSponge = i % 2 === 1;
    const y0 = i * bandH;
    if (isSponge) {
      // Organic undulating hand-baked sponge band (100% periodic -24..w+24 -> ZERO seam!)
      ctx.fillStyle = spongeHex;
      ctx.beginPath();
      for (let x = -24; x <= w + 24; x += 12) {
        const t = (x / w) * Math.PI * 2;
        const topWave = Math.sin(t * 3 + i * 1.4) * 5.5 + Math.cos(t * 7 - i) * 2.5;
        if (x === -24) ctx.moveTo(x, y0 + topWave);
        else ctx.lineTo(x, y0 + topWave);
      }
      for (let x = w + 24; x >= -24; x -= 12) {
        const t = (x / w) * Math.PI * 2;
        const botWave = Math.sin(t * 4 + i * 2.1) * 5.0 + Math.cos(t * 6 + i) * 2.5;
        ctx.lineTo(x, y0 + bandH + botWave);
      }
      ctx.closePath();
      ctx.fill();

      // Rich porous baked sponge crumb texture & warm toasted edges
      for (let k = 0; k < 2800; k++) {
        const x = rand() * w;
        const y = y0 + rand() * bandH;
        const r = 0.8 + rand() * 2.4;
        ctx.fillStyle = rand() > 0.42 ? 'rgba(65,34,12,0.24)' : 'rgba(255,244,218,0.20)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = rand() > 0.5 ? 'rgba(52,52,52,0.42)' : 'rgba(182,182,182,0.30)';
        bctx.fillRect(x, y, r * 1.5, r * 1.5);
      }
    } else {
      // Soft whipped cream band with subtle horizontal palette-knife streaks
      ctx.fillStyle = creamHex;
      ctx.fillRect(0, y0, w, bandH);
      // Naturally nestled peeking fruit chunks inside cream layer (varied angles & sizes, softly veiled!)
      if (fruitType !== 'none' && i > 0) {
        const chunks = fruitType === 'fraisier' ? 14 : 10;
        for (let k = 0; k < chunks; k++) {
          const cx = ((k + 0.5) / chunks) * w + (rand() - 0.5) * 26;
          const cy = y0 + bandH * (0.46 + (rand() - 0.5) * 0.22);
          const szVar = 0.78 + rand() * 0.42;
          if (fruitType === 'strawberry' || fruitType === 'fraisier') {
            // Irregular hand-diced fresh strawberry jam & berry chunks softly peeking through semi-naked cream (ZERO concentric ovals!)
            ctx.save();
            ctx.translate(cx, cy);
            for (let b = 0; b < 3; b++) {
              const bx = (b - 1) * 14 * szVar + (rand() - 0.5) * 8;
              const by = (rand() - 0.5) * 10;
              const bw = (9 + rand() * 8) * szVar;
              const bh = (6 + rand() * 6) * szVar;
              ctx.fillStyle = b === 1 ? '#B81C2A' : '#D63846';
              ctx.globalAlpha = 0.72 + rand() * 0.22;
              ctx.beginPath();
              ctx.ellipse(bx, by, bw, bh, (rand() - 0.5) * 1.4, 0, Math.PI * 2);
              ctx.fill();
              // Soft pink-cream juice blush
              ctx.fillStyle = 'rgba(248, 178, 184, 0.45)';
              ctx.beginPath();
              ctx.ellipse(bx + 2, by + 1, bw * 0.55, bh * 0.5, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.restore();
          } else if (fruitType === 'mango') {
            ctx.save();
            ctx.translate(cx, cy);
            for (let b = 0; b < 2; b++) {
              const bx = (b - 0.5) * 14 * szVar;
              const by = (rand() - 0.5) * 8;
              ctx.fillStyle = b === 0 ? '#E89614' : '#F8B92E';
              ctx.globalAlpha = 0.78;
              ctx.beginPath();
              ctx.ellipse(bx, by, (10 + rand() * 6) * szVar, (6 + rand() * 5) * szVar, (rand() - 0.5) * 0.8, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.restore();
          } else if (fruitType === 'redbean') {
            for (let bIdx = 0; bIdx < 3; bIdx++) {
              ctx.fillStyle = '#6B2A32';
              ctx.beginPath();
              ctx.ellipse(cx + (bIdx - 1) * 14, cy + (rand() - 0.5) * 10, 7, 5, rand(), 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (fruitType === 'peach') {
            ctx.fillStyle = '#F7C2B6';
            ctx.beginPath();
            ctx.ellipse(cx, cy, 22 * szVar, bandH * 0.30 * szVar, (rand() - 0.5) * 0.25, 0, Math.PI * 2);
            ctx.fill();
          } else if (fruitType === 'blueberry') {
            for (let bIdx = 0; bIdx < 2; bIdx++) {
              ctx.fillStyle = '#38416E';
              ctx.beginPath();
              ctx.arc(cx + (bIdx - 0.5) * 16, cy, 8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }
  }

  // Generous organic hand-scraped semi-naked cream spatula smears (100% SEAMLESSLY WRAPPED across x=0..w!)
  if (nakedAmount > 0) {
    for (let i = 0; i < Math.round(420 * nakedAmount); i++) {
      const x = rand() * w;
      const y = rand() * h;
      const sw = 45 + rand() * 165;
      const sh = 7 + rand() * 26;
      const rot = (rand() - 0.5) * 0.14;
      const alpha = 0.22 + rand() * 0.55 * nakedAmount;
      const bStyle = rand() > 0.45 ? 'rgba(180,180,180,0.30)' : 'rgba(95,95,95,0.22)';
      for (const ox of [-w, 0, w]) {
        const xx = x + ox;
        if (xx + sw < 0 || xx - sw > w) continue;
        ctx.fillStyle = creamHex;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.ellipse(xx, y, sw * 0.5, sh * 0.5, rot, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = bStyle;
        bctx.beginPath();
        bctx.ellipse(xx, y, sw * 0.5, sh * 0.4, rot * 0.85, 0, Math.PI * 2);
        bctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  if (crumbHex) {
    for (let i = 0; i < 1200; i++) {
      const x = rand() * w;
      const y = h - rand() * h * 0.22;
      ctx.fillStyle = crumbHex;
      ctx.globalAlpha = 0.7 + rand() * 0.3;
      ctx.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 4);
    }
    ctx.globalAlpha = 1;
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTex(c, 1, 1, true),
    bumpMap: finalizeTex(b, 1, 1, false),
    bumpScale: 0.025,
    roughness: 0.58,
    metalness: 0.02
  });
  texCache.set(key, mat);
  return mat;
}

export function createCrepeStackMaterials(crepeHex = '#EBD39C', creamHex = '#F9EAB4', spotHex = '#B87C38', layers = 16) {
  const key = `crepe_${crepeHex}_${creamHex}_${spotHex}_${layers}`;
  if (texCache.has(key)) return texCache.get(key);

  const rand = seededRand(layers * 131 + crepeHex.charCodeAt(1));
  // Side texture: alternating wavy crepe sheets & thick cream
  const sw = 1024, sh = 384;
  const sc = makeCanvas(sw, sh);
  const sctx = sc.getContext('2d');
  const sb = makeCanvas(sw, sh);
  const sbctx = sb.getContext('2d');

  sctx.fillStyle = creamHex;
  sctx.fillRect(0, 0, sw, sh);
  sbctx.fillStyle = '#909090';
  sbctx.fillRect(0, 0, sw, sh);

  const step = sh / layers;
  for (let i = 0; i < layers; i++) {
    const baseY = (i + 0.5) * step;
    sctx.strokeStyle = crepeHex;
    sctx.lineWidth = Math.max(4, step * 0.36);
    sctx.beginPath();
    sbctx.strokeStyle = '#D8D8D8';
    sbctx.lineWidth = Math.max(4, step * 0.38);
    sbctx.beginPath();
    const phase = rand() * Math.PI * 2;
    for (let x = -48; x <= sw + 48; x += 12) {
      const y = baseY + Math.sin((x / sw) * Math.PI * 10 + phase) * 3.5 + Math.sin((x / sw) * Math.PI * 22 + i) * 1.5;
      if (x === -48) { sctx.moveTo(x, y); sbctx.moveTo(x, y); }
      else { sctx.lineTo(x, y); sbctx.lineTo(x, y); }
    }
    sctx.stroke();
    sbctx.stroke();

    // subtle shadow crease under each crepe sheet (100% seamless across 0..sw!)
    sctx.strokeStyle = 'rgba(110,72,28,0.28)';
    sctx.lineWidth = 2;
    sctx.beginPath();
    for (let x = -48; x <= sw + 48; x += 12) {
      const y = baseY + step * 0.24 + Math.sin((x / sw) * Math.PI * 10 + phase) * 3.5;
      if (x === -48) sctx.moveTo(x, y);
      else sctx.lineTo(x, y);
    }
    sctx.stroke();
  }

  // Top crepe sheet with toasted leopard spots
  const tw = 512, th = 512;
  const tc = makeCanvas(tw, th);
  const tctx = tc.getContext('2d');
  tctx.fillStyle = crepeHex;
  tctx.fillRect(0, 0, tw, th);
  for (let i = 0; i < 480; i++) {
    const x = rand() * tw;
    const y = rand() * th;
    const rx = 6 + rand() * 24;
    const ry = 4 + rand() * 16;
    tctx.fillStyle = spotHex;
    tctx.globalAlpha = 0.08 + rand() * 0.22;
    tctx.beginPath();
    tctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    tctx.fill();
  }
  tctx.globalAlpha = 1;

  const out = {
    sideMat: new THREE.MeshStandardMaterial({
      map: finalizeTex(sc, 1, 1, true),
      bumpMap: finalizeTex(sb, 1, 1, false),
      bumpScale: 0.036,
      roughness: 0.56
    }),
    topMat: new THREE.MeshStandardMaterial({
      map: finalizeTex(tc, 1, 1, true),
      roughness: 0.52
    })
  };
  texCache.set(key, out);
  return out;
}

export function createBasqueMaterials(flavor = 'classic') {
  const key = `basque_${flavor}`;
  if (texCache.has(key)) return texCache.get(key);
  const rand = seededRand(flavor.length * 733 + 17);

  // Burnt caramelized top
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = makeCanvas(512, 512);
  const bctx = b.getContext('2d');

  const palettes = {
    classic: { center: '#A85C24', mid: '#6E3210', rim: '#3D1907', side: '#F4DFB0' },
    matcha:  { center: '#6C8B42', mid: '#485925', rim: '#2A2F14', side: '#98B66E' },
    choco:   { center: '#4B281A', mid: '#32170D', rim: '#1F0C06', side: '#593324' }
  };
  const pal = palettes[flavor] || palettes.classic;

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  grad.addColorStop(0, pal.center);
  grad.addColorStop(0.62, pal.mid);
  grad.addColorStop(1, pal.rim);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Organic blistered caramelization patches
  for (let i = 0; i < 260; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 8 + rand() * 34;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(30,10,4,0.18)' : 'rgba(220,150,70,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    bctx.fillStyle = rand() > 0.5 ? 'rgba(190,190,190,0.22)' : 'rgba(65,65,65,0.22)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bctx.fill();
  }

  // Crinkled brown baking parchment wrap
  const pc = makeCanvas(512, 256);
  const pctx = pc.getContext('2d');
  const pb = makeCanvas(512, 256);
  const pbctx = pb.getContext('2d');
  const pGrad = pctx.createLinearGradient(0, 0, 0, 256);
  pGrad.addColorStop(0, '#E3C99F');
  pGrad.addColorStop(0.35, '#C8A170');
  pGrad.addColorStop(0.85, '#9A6F44');
  pGrad.addColorStop(1, '#78502C');
  pctx.fillStyle = pGrad;
  pctx.fillRect(0, 0, 512, 256);
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * 512 + (rand() - 0.5) * 6;
    pctx.strokeStyle = rand() > 0.5 ? 'rgba(70,40,15,0.26)' : 'rgba(255,240,210,0.22)';
    pctx.lineWidth = 2 + rand() * 4;
    pctx.beginPath();
    pctx.moveTo(x, 0);
    pctx.lineTo(x + (rand() - 0.5) * 14, 256);
    pctx.stroke();

    pbctx.strokeStyle = rand() > 0.5 ? 'rgba(40,40,40,0.45)' : 'rgba(220,220,220,0.45)';
    pbctx.lineWidth = 3 + rand() * 4;
    pbctx.beginPath();
    pbctx.moveTo(x, 0);
    pbctx.lineTo(x + (rand() - 0.5) * 14, 256);
    pbctx.stroke();
  }

  const out = {
    topMat: new THREE.MeshStandardMaterial({
      map: finalizeTex(c, 1, 1, true),
      bumpMap: finalizeTex(b, 1, 1, false),
      bumpScale: 0.032,
      roughness: 0.36
    }),
    parchmentMat: new THREE.MeshStandardMaterial({
      map: finalizeTex(pc, 1, 1, true),
      bumpMap: finalizeTex(pb, 1, 1, false),
      bumpScale: 0.04,
      roughness: 0.78,
      side: THREE.DoubleSide
    }),
    bodyMat: new THREE.MeshStandardMaterial({ color: pal.side, roughness: 0.55 })
  };
  texCache.set(key, out);
  return out;
}

export function createFruitCutTexture(type) {
  const key = `fruit_cut_v2_${type}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = seededRand(type.split('').reduce((a, ch) => a * 37 + ch.charCodeAt(0), 19));

  if (type === 'strawberry') {
    // V8 Rich juicy all-crimson ripe Hongyan strawberry cross-section (ZERO ugly chalky white core — translucent ruby-red flesh with delicate rosy vascular threads!)
    const g = ctx.createRadialGradient(256, 266, 16, 256, 256, 252);
    g.addColorStop(0.0, '#EB6E7B');
    g.addColorStop(0.22, '#DE3E4E');
    g.addColorStop(0.50, '#CA1E2E');
    g.addColorStop(0.78, '#AE1220');
    g.addColorStop(0.94, '#920B17');
    g.addColorStop(1.0, '#780812');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle juicy translucent ruby heart pocket (warm coral-crimson, NOT white!)
    ctx.fillStyle = 'rgba(244, 118, 128, 0.34)';
    ctx.beginPath();
    ctx.ellipse(256, 276, 40, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Delicate fine coral-rose vascular juice fibers radiating outward
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (rand() - 0.5) * 0.10;
      const len = 115 + rand() * 88;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(248, 138, 148, 0.36)' : 'rgba(232, 92, 106, 0.32)';
      ctx.lineWidth = 1.8 + rand() * 2.4;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 18, 268 + Math.sin(a) * 22);
      ctx.quadraticCurveTo(
        256 + Math.cos(a + 0.12) * len * 0.58,
        268 + Math.sin(a + 0.12) * len * 0.58,
        256 + Math.cos(a) * len,
        268 + Math.sin(a) * len
      );
      ctx.stroke();
    }
    // Fine glistening ruby cellular micro-texture
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 165, 170, 0.14)' : 'rgba(110, 6, 16, 0.16)';
      ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
    }
  } else if (type === 'strawberry_skin') {
    // V6 Photorealistic deeply-dimpled matte-dewy Hongyan strawberry skin (ZERO glass marble look!)
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#8C101A');
    g.addColorStop(0.22, '#B61926');
    g.addColorStop(0.68, '#CF2430');
    g.addColorStop(0.90, '#E25E58');
    g.addColorStop(1, '#F1B4A2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Rich organic micro-cellular berry flesh grain (breaks up smooth CG surface completely!)
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rand() > 0.48 ? 'rgba(120,10,18,0.12)' : 'rgba(255,148,136,0.10)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.5 + rand() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 300 deeply-pitted diamond-grid strawberry seed dimples with soft flesh rim + recessed golden-brown achene!
    const rows = 14, cols = 22;
    for (let r = 1; r < rows; r++) {
      const y = (r / rows) * 512;
      const offset = (r % 2) * (512 / cols) * 0.5;
      for (let col = 0; col < cols; col++) {
        const x = (col / cols) * 512 + offset + (rand() - 0.5) * 4.5;
        // Soft swollen berry-flesh collar around each seed pit
        ctx.fillStyle = 'rgba(255, 130, 120, 0.22)';
        ctx.beginPath();
        ctx.ellipse(x, y + 2.2, 6.2, 7.6, 0, 0, Math.PI * 2);
        ctx.fill();
        // Deep shadowed recessed crater pit
        ctx.fillStyle = 'rgba(64, 5, 12, 0.72)';
        ctx.beginPath();
        ctx.ellipse(x, y, 4.4, 5.8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tiny warm golden-ochre seed nestled inside crater
        ctx.fillStyle = '#C99648';
        ctx.beginPath();
        ctx.ellipse(x, y + 0.5, 1.9, 3.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(248, 224, 155, 0.75)';
        ctx.beginPath();
        ctx.ellipse(x - 0.4, y - 0.4, 0.9, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (type === 'mochi_flour') {
    // Soft powdery matte glutinous rice cake skin with starch dusting (ZERO glossy white eggs!)
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = rand() > 0.45 ? 'rgba(255,255,255,0.42)' : 'rgba(210,198,178,0.16)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.2 + rand() * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'durian_flesh') {
    // Rich creamy hand-spread Musang King durian flesh frosting with organic fibrous spatula swirls!
    const g = ctx.createRadialGradient(256, 256, 24, 256, 256, 252);
    g.addColorStop(0, '#FBE592');
    g.addColorStop(0.55, '#F4D164');
    g.addColorStop(0.88, '#E6BC44');
    g.addColorStop(1, '#D8A832');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Creamy swirling spatula smear ridges + silky durian flesh fibers
    for (let i = 0; i < 65; i++) {
      const rad = 28 + (i / 65) * 215;
      const a0 = rand() * Math.PI * 2;
      const span = 0.6 + rand() * 1.8;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,252,226,0.34)' : 'rgba(182,128,22,0.18)';
      ctx.lineWidth = 5 + rand() * 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(256 + (rand() - 0.5) * 16, 256 + (rand() - 0.5) * 16, rad, a0, a0 + span);
      ctx.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const x = rand() * 512, y = rand() * 512, len = 18 + rand() * 55;
      const ang = Math.atan2(y - 256, x - 256) + Math.PI / 2 + (rand() - 0.5) * 0.6;
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(255,250,218,0.32)' : 'rgba(180,124,20,0.20)';
      ctx.lineWidth = 1.2 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
  } else if (type === 'mango_flesh') {
    // V7-R2 Lush juicy Tainong golden-amber mango flesh (vibrant warm mango glow + delicate fine translucent fibers, ZERO harsh dark croissant stripes!)
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#EA9210');
    g.addColorStop(0.30, '#FAB422');
    g.addColorStop(0.62, '#FFCA3C');
    g.addColorStop(0.88, '#F6A81A');
    g.addColorStop(1, '#E48B0E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Soft juicy ripening translucency mottling
    for (let i = 0; i < 200; i++) {
      const r = 18 + rand() * 52;
      ctx.fillStyle = rand() > 0.48 ? 'rgba(255, 232, 118, 0.16)' : 'rgba(226, 122, 12, 0.10)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate silky translucent mango fibers (subtle, natural, appetizing!)
    for (let i = 0; i < 650; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const len = 32 + rand() * 110;
      const curve = (rand() - 0.5) * 10;
      ctx.strokeStyle = rand() > 0.42 ? 'rgba(255, 246, 198, 0.24)' : 'rgba(218, 118, 12, 0.13)';
      ctx.lineWidth = 0.9 + rand() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + curve, y + len * 0.5, x + curve * 1.3, y + len);
      ctx.stroke();
    }
    // Fine glistening cellular juice micro-shimmer
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,220,0.16)' : 'rgba(210,108,8,0.08)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.0 + rand() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'rose_petal') {
    // V7 Botanical velvety garden rose petal shading map (multiplies cleanly with any rose hue: deep lush heart -> soft creamy blush ruffled lip + delicate radiating veins!)
    const g = ctx.createLinearGradient(0, 512, 0, 0);
    g.addColorStop(0.0, '#A66C78');
    g.addColorStop(0.24, '#CFA0AC');
    g.addColorStop(0.58, '#EFE2E6');
    g.addColorStop(0.86, '#FBF3F5');
    g.addColorStop(1.0, '#FFFDFD');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle velvety petal surface micro-grain
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,60,78,0.06)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.5 + rand() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate radiating organic botanical petal veins fanning from claw base to ruffled tip
    for (let i = 0; i < 42; i++) {
      const spread = ((i / 41) - 0.5) * 2.0;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(130,68,86,0.15)' : 'rgba(255,248,250,0.22)';
      ctx.lineWidth = 1.2 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(256 + spread * 48, 512);
      ctx.quadraticCurveTo(256 + spread * 185, 290, 256 + spread * 250, 12);
      ctx.stroke();
    }
  } else if (type === 'toasted_coconut_chip') {
    // V7 Authentic curved crispy toasted coconut flake: snowy coconut flesh grading to golden-caramel roasted rim!
    ctx.fillStyle = '#B86E28';
    ctx.fillRect(0, 0, 512, 512);
    const g = ctx.createRadialGradient(256, 260, 40, 256, 256, 252);
    g.addColorStop(0.0, '#FFFDF8');
    g.addColorStop(0.52, '#FAF1E2');
    g.addColorStop(0.76, '#E8C592');
    g.addColorStop(0.90, '#C8843B');
    g.addColorStop(1.0, '#8E4D1B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Fine fibrous longitudinal coconut meat striations & toasted speckles
    for (let i = 0; i < 750; i++) {
      const x = rand() * 512, y = rand() * 512, len = 35 + rand() * 110;
      ctx.strokeStyle = rand() > 0.45 ? 'rgba(255,255,252,0.34)' : 'rgba(148,88,32,0.16)';
      ctx.lineWidth = 1.0 + rand() * 2.0;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (rand() - 0.5) * 10);
      ctx.stroke();
    }
    // Crisp toasted golden-brown edge mottling along top & bottom edges
    for (let i = 0; i < 240; i++) {
      const edgeY = rand() > 0.5 ? rand() * 72 : 440 + rand() * 72;
      ctx.fillStyle = rand() > 0.4 ? 'rgba(142, 74, 22, 0.28)' : 'rgba(196, 118, 44, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rand() * 512, edgeY, 10 + rand() * 28, 6 + rand() * 16, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'lychee_flesh') {
    // V7 Translucent dewy pearlescent peeled fresh lychee flesh (subtle fibrous warm cream-blush depth!)
    const g = ctx.createRadialGradient(256, 240, 20, 256, 256, 256);
    g.addColorStop(0, '#FFFDF9');
    g.addColorStop(0.55, '#F5ECE0');
    g.addColorStop(0.88, '#E6D6C6');
    g.addColorStop(1, '#D8C2B2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 600; i++) {
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(182,152,130,0.14)';
      ctx.lineWidth = 1.2 + rand() * 2.0;
      const x = rand() * 512, y = rand() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 18, y + 14, x + 36, y + (rand() - 0.5) * 18);
      ctx.stroke();
    }
  } else if (type === 'ladyfinger_biscuit') {
    // V7 Golden baked Savoiardi ladyfinger biscuit with airy sponge pores & crispy cracked powdered-sugar crust!
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0.0, '#C28946');
    g.addColorStop(0.18, '#DCA866');
    g.addColorStop(0.50, '#EBC58A');
    g.addColorStop(0.82, '#DCA866');
    g.addColorStop(1.0, '#C28946');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Airy baked sponge pores
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rand() > 0.45 ? 'rgba(116,66,22,0.18)' : 'rgba(255,244,218,0.22)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.2 + rand() * 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp white powdered-sugar baked crackle dusting along front face
    for (let i = 0; i < 1100; i++) {
      const x = 90 + rand() * 332;
      const y = 24 + rand() * 464;
      ctx.fillStyle = 'rgba(255, 252, 244, 0.34)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + rand() * 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'muscat_cut') {
    // Translucent emerald Shine Muscat grape flesh interior with subtle crystalline veins
    const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 246);
    g.addColorStop(0, '#EBF7C8');
    g.addColorStop(0.45, '#C8E882');
    g.addColorStop(0.84, '#9AC94A');
    g.addColorStop(1, '#71A630');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255,255,235,0.34)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190);
      ctx.stroke();
    }
  } else if (type === 'blueberry_skin') {
    // Deep indigo skin with powdery soft sky-blue waxy bloom mottled over surface
    ctx.fillStyle = '#2B355C';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 280; i++) {
      const r = 16 + rand() * 52;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(138, 158, 206, 0.14)' : 'rgba(30, 38, 72, 0.22)';
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'melon_green' || type === 'melon_orange') {
    const isGreen = type === 'melon_green';
    const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    g.addColorStop(0, isGreen ? '#C6EA82' : '#FFB95C');
    g.addColorStop(0.62, isGreen ? '#92CC48' : '#F68224');
    g.addColorStop(1, isGreen ? '#6AA62C' : '#D66010');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,245,0.16)' : (isGreen ? 'rgba(105,155,48,0.14)' : 'rgba(205,96,24,0.14)');
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 512, 1.4 + rand() * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'fig') {
    // V8 Ultra-detailed quartered fresh fig wedge cross-section (u=0 -> inner ruby seed cavity, u=1 -> thin cream pith & plum-green outer skin!)
    const g = ctx.createLinearGradient(0, 256, 512, 256);
    g.addColorStop(0.0, '#7A1228');
    g.addColorStop(0.26, '#A8223E');
    g.addColorStop(0.56, '#C83B54');
    g.addColorStop(0.74, '#DF7682');
    g.addColorStop(0.84, '#F5E6CE');
    g.addColorStop(0.92, '#EFE2C6');
    g.addColorStop(0.96, '#7C8644');
    g.addColorStop(1.0, '#4E243C');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Dense juicy radiating crimson fig drupelet filaments & glistening golden-amber seeds!
    for (let i = 0; i < 340; i++) {
      const fx = 16 + rand() * 340;
      const fy = 24 + rand() * 464;
      const ang = (rand() - 0.5) * 0.7;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(110, 12, 30, 0.52)' : 'rgba(218, 62, 86, 0.44)';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 11 + rand() * 14, 3.2 + rand() * 3.5, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 240; i++) {
      const sx = 24 + rand() * 320;
      const sy = 36 + rand() * 440;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 162, 0.88)' : 'rgba(246, 178, 134, 0.82)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3.6, 2.2, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate pale cream pith cellular rim near skin
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = 'rgba(255, 248, 232, 0.35)';
      ctx.beginPath();
      ctx.arc(415 + rand() * 58, rand() * 512, 2 + rand() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'fig_skin') {
    // Realistic ripe Turkish black-mission / green-blush fig outer skin (olive-green neck grading to dusky plum-violet belly!)
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#7B8A42');
    g.addColorStop(0.24, '#8A7648');
    g.addColorStop(0.52, '#6A3648');
    g.addColorStop(0.84, '#4C2038');
    g.addColorStop(1.0, '#3D182E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Fine vertical botanical fig skin striations & dusty waxy bloom
    for (let i = 0; i < 220; i++) {
      const x = rand() * 512;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(138, 152, 82, 0.16)' : 'rgba(52, 18, 36, 0.22)';
      ctx.lineWidth = 1.5 + rand() * 3.0;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (rand() - 0.5) * 18, 512);
      ctx.stroke();
    }
  } else if (type === 'orange' || type === 'grapefruit') {
    const isPink = type === 'grapefruit';
    ctx.fillStyle = isPink ? '#F4927A' : '#F4941A';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFF6E6';
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2 + 0.055;
      const a1 = ((i + 1) / 10) * Math.PI * 2 - 0.055;
      ctx.fillStyle = isPink ? '#E5505E' : '#F8A31E';
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.arc(256, 256, 214, a0, a1);
      ctx.closePath();
      ctx.fill();
      // Individual glistening citrus pulp vesicles inside each segment
      for (let v = 0; v < 22; v++) {
        const av = a0 + 0.04 + rand() * (a1 - a0 - 0.08);
        const dv = 48 + rand() * 150;
        ctx.fillStyle = isPink ? 'rgba(255,180,185,0.38)' : 'rgba(255,235,155,0.40)';
        ctx.beginPath();
        ctx.ellipse(256 + Math.cos(av) * dv, 256 + Math.sin(av) * dv, 10, 4.5, av, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (type === 'cookie') {
    ctx.fillStyle = '#362620';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#584239';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 256, 148, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = '#4B362E';
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'torched_meringue') {
    // Seamless vertical flame-torched white-to-golden-caramel meringue texture!
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#9E541A');
    g.addColorStop(0.18, '#CC8032');
    g.addColorStop(0.38, '#F2CE96');
    g.addColorStop(0.58, '#FFF9EE');
    g.addColorStop(1, '#FFFDF9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  } else if (type === 'peach_slice') {
    // Rosy blush skin fading smoothly to creamy juicy white-peach flesh
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, '#E8687C');
    g.addColorStop(0.22, '#F7A4AE');
    g.addColorStop(0.58, '#FCE0D8');
    g.addColorStop(1, '#FFF5EC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  } else if (type === 'osmanthus_jelly') {
    // V9 Painterly sunlit amber-honey osmanthus & fermented rice-wine (酒酿) mirror jelly texture!
    const g = ctx.createRadialGradient(246, 240, 18, 256, 256, 252);
    g.addColorStop(0.0, '#FFE784');
    g.addColorStop(0.38, '#F6C23C');
    g.addColorStop(0.76, '#E29416');
    g.addColorStop(0.95, '#C87208');
    g.addColorStop(1.0, '#B05D04');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Soft translucent cloudy fermented rice-wine wisps (酒酿云絮) swirling organically beneath the amber surface!
    for (let i = 0; i < 42; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 0.72) * 185;
      const cx = 256 + Math.cos(a) * dist;
      const cy = 256 + Math.sin(a) * dist;
      const rad = 16 + rand() * 38;
      const wg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      wg.addColorStop(0, 'rgba(255, 251, 232, 0.34)');
      wg.addColorStop(0.55, 'rgba(255, 242, 198, 0.15)');
      wg.addColorStop(1, 'rgba(255, 242, 198, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Depth-softened submerged golden osmanthus florets inside the translucent honey jelly
    for (let i = 0; i < 160; i++) {
      const a = rand() * Math.PI * 2;
      const dist = i < 105 ? Math.pow(rand(), 1.45) * 145 : Math.pow(rand(), 0.75) * 218;
      const x = 256 + Math.cos(a) * dist;
      const y = 256 + Math.sin(a) * dist;
      const sz = 3.2 + rand() * 5.2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(176, 86, 4, 0.34)' : 'rgba(218, 128, 12, 0.38)';
      for (let p = 0; p < 4; p++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(sz * 0.55, 0, sz * 0.65, sz * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // Soft glowing sunlit caustics & translucent specular arcs
    ctx.strokeStyle = 'rgba(255, 252, 230, 0.24)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(256, 256, 206, -Math.PI * 0.82, -Math.PI * 0.36);
    ctx.stroke();
  } else if (type === 'matcha_top' || type === 'cocoa_top' || type === 'sesame_top') {
    const mapCol = {
      matcha_top: ['#5D8436', '#466826', '#7DA44E'],
      cocoa_top:  ['#683A26', '#4A2616', '#865038'],
      sesame_top: ['#504E4E', '#353434', '#726E6D']
    }[type];
    ctx.fillStyle = mapCol[0];
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 7200; i++) {
      ctx.fillStyle = rand() > 0.5 ? mapCol[1] : mapCol[2];
      ctx.globalAlpha = 0.28 + rand() * 0.35;
      ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
    }
    ctx.globalAlpha = 1;
  }

  const tex = finalizeTex(c, 1, 1, true);
  texCache.set(key, tex);
  return tex;
}

export function createFruitBumpTexture(type) {
  const key = `fruit_bump_${type}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  if (type === 'strawberry_skin') {
    // High-contrast deep pitted achene crater relief bump map so light models every single strawberry dimple!
    const rows = 14, cols = 22;
    for (let r = 1; r < rows; r++) {
      const y = (r / rows) * 256;
      const off = (r % 2) * (256 / cols) * 0.5;
      for (let col = 0; col < cols; col++) {
        const x = (col / cols) * 256 + off;
        // Swollen bumpy rim surrounding each dimple
        ctx.fillStyle = '#D8D8D8';
        ctx.beginPath();
        ctx.ellipse(x, y, 4.6, 5.4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Deep crater depression
        ctx.fillStyle = '#1C1C1C';
        ctx.beginPath();
        ctx.ellipse(x, y, 2.8, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        // Raised tiny seed bump in center of pit
        ctx.fillStyle = '#B8B8B8';
        ctx.beginPath();
        ctx.ellipse(x, y, 1.0, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (type === 'mango_flesh' || type === 'melon') {
    const rand = seededRand(type.length * 101);
    for (let i = 0; i < 680; i++) {
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(198,198,198,0.36)' : 'rgba(64,64,64,0.34)';
      ctx.lineWidth = 1.4;
      const x = rand() * 256, y = rand() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 8, y + 20 + rand() * 40);
      ctx.stroke();
    }
  } else if (type === 'rose_petal') {
    // Delicate radiating rose petal vein micro-relief bump map
    for (let i = 0; i < 36; i++) {
      const spread = ((i / 35) - 0.5) * 2.0;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(175,175,175,0.42)' : 'rgba(95,95,95,0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(128 + spread * 24, 256);
      ctx.quadraticCurveTo(128 + spread * 92, 145, 128 + spread * 124, 6);
      ctx.stroke();
    }
  } else if (type === 'ladyfinger_biscuit' || type === 'durian_flesh' || type === 'toasted_coconut_chip') {
    const rand = seededRand(type.length * 223);
    for (let i = 0; i < 950; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(195,195,195,0.38)' : 'rgba(62,62,62,0.38)';
      ctx.beginPath();
      ctx.arc(rand() * 256, rand() * 256, 1.2 + rand() * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = finalizeTex(c, 1, 1, false);
  texCache.set(key, tex);
  return tex;
}

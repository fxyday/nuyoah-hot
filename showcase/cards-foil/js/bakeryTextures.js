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
  const key = `cream_${baseHex}_${accentHex}_${topHex}_${style}_${opts.roughness || 0.5}`;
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

  // Soft spatula palette-knife cream strokes
  for (let i = 0; i < 340; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const sw = 28 + rand() * 88;
    const sh = 3 + rand() * 9;
    const alpha = 0.04 + rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(80,55,35,${alpha * 0.6})`;
    ctx.beginPath();
    ctx.ellipse(x, y, sw * 0.5, sh * 0.5, (rand() - 0.5) * 0.16, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = rand() > 0.5 ? 'rgba(155,155,155,0.22)' : 'rgba(105,105,105,0.22)';
    bctx.beginPath();
    bctx.ellipse(x, y, sw * 0.5, sh * 0.5, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
    bctx.fill();
  }

  // Flecks for Oreo / Sesame / Earl Grey / Pistachio / Matcha
  if (style === 'flecked' || style === 'sesame' || style === 'earlgrey') {
    const count = style === 'sesame' ? 1400 : 750;
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.7 + rand() * (style === 'flecked' ? 2.6 : 1.7);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.45 + rand() * 0.45;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Subtle sponge-crumble base edge if specified
  if (opts.biscuitBaseHex) {
    const bh = Math.round(h * 0.16);
    ctx.fillStyle = opts.biscuitBaseHex;
    ctx.fillRect(0, h - bh, w, bh);
    for (let i = 0; i < 900; i++) {
      const x = rand() * w;
      const y = h - bh - 4 + rand() * (bh + 4);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(65,40,20,0.25)' : 'rgba(235,205,160,0.25)';
      ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTex(c, 1, 1, true),
    bumpMap: finalizeTex(b, 1, 1, false),
    bumpScale: opts.bumpScale ?? 0.018,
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
      ctx.fillStyle = spongeHex;
      ctx.fillRect(0, y0, w, bandH);
      // Realistic porous cake crumb texture
      for (let k = 0; k < 2200; k++) {
        const x = rand() * w;
        const y = y0 + rand() * bandH;
        const r = 0.8 + rand() * 2.2;
        ctx.fillStyle = rand() > 0.45 ? 'rgba(60,30,10,0.22)' : 'rgba(255,245,220,0.18)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = rand() > 0.5 ? 'rgba(60,60,60,0.35)' : 'rgba(170,170,170,0.25)';
        bctx.fillRect(x, y, r * 1.4, r * 1.4);
      }
    } else {
      ctx.fillStyle = creamHex;
      ctx.fillRect(0, y0, w, bandH);
      // Peeking fruit chunks inside cream layer
      if (fruitType !== 'none' && i > 0) {
        const chunks = fruitType === 'fraisier' ? 14 : 11;
        for (let k = 0; k < chunks; k++) {
          const cx = ((k + 0.5) / chunks) * w + (rand() - 0.5) * 18;
          const cy = y0 + bandH * 0.52;
          if (fruitType === 'strawberry' || fruitType === 'fraisier') {
            const rx = fruitType === 'fraisier' ? 28 : 26;
            const ry = fruitType === 'fraisier' ? bandH * 0.58 : bandH * 0.42;
            ctx.fillStyle = '#C92530';
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#F7C6C8';
            ctx.beginPath();
            ctx.ellipse(cx, cy + 2, rx * 0.55, ry * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF5F5';
            ctx.beginPath();
            ctx.ellipse(cx, cy + 2, rx * 0.25, ry * 0.28, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (fruitType === 'mango') {
            ctx.fillStyle = '#F5A623';
            ctx.beginPath();
            ctx.roundRect(cx - 22, cy - bandH * 0.34, 44, bandH * 0.68, 7);
            ctx.fill();
            ctx.fillStyle = '#FFD15C';
            ctx.fillRect(cx - 16, cy - bandH * 0.22, 20, bandH * 0.26);
          } else if (fruitType === 'redbean') {
            for (let bIdx = 0; bIdx < 3; bIdx++) {
              ctx.fillStyle = '#6B2A32';
              ctx.beginPath();
              ctx.ellipse(cx + (bIdx - 1) * 14, cy + (rand() - 0.5) * 10, 7, 5, rand(), 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (fruitType === 'peach') {
            ctx.fillStyle = '#F9C4B8';
            ctx.beginPath();
            ctx.ellipse(cx, cy, 24, bandH * 0.36, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (fruitType === 'blueberry') {
            for (let bIdx = 0; bIdx < 2; bIdx++) {
              ctx.fillStyle = '#38416E';
              ctx.beginPath();
              ctx.arc(cx + (bIdx - 0.5) * 16, cy, 9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }
  }

  // Semi-naked cream smear veil over the sponge bands
  if (nakedAmount > 0) {
    for (let i = 0; i < Math.round(280 * nakedAmount); i++) {
      const x = rand() * w;
      const y = rand() * h;
      const sw = 40 + rand() * 130;
      const sh = 6 + rand() * 18;
      ctx.fillStyle = creamHex;
      ctx.globalAlpha = 0.25 + rand() * 0.45 * nakedAmount;
      ctx.beginPath();
      ctx.ellipse(x, y, sw * 0.5, sh * 0.5, (rand() - 0.5) * 0.08, 0, Math.PI * 2);
      ctx.fill();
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
    for (let x = 0; x <= sw; x += 16) {
      const y = baseY + Math.sin((x / sw) * Math.PI * 10 + phase) * 3.5 + Math.sin((x / sw) * Math.PI * 22 + i) * 1.5;
      if (x === 0) { sctx.moveTo(x, y); sbctx.moveTo(x, y); }
      else { sctx.lineTo(x, y); sbctx.lineTo(x, y); }
    }
    sctx.stroke();
    sbctx.stroke();

    // subtle shadow crease under each crepe sheet
    sctx.strokeStyle = 'rgba(110,72,28,0.28)';
    sctx.lineWidth = 2;
    sctx.beginPath();
    for (let x = 0; x <= sw; x += 16) {
      const y = baseY + step * 0.24 + Math.sin((x / sw) * Math.PI * 10 + phase) * 3.5;
      if (x === 0) sctx.moveTo(x, y);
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
  const key = `fruit_cut_${type}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  if (type === 'strawberry') {
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 126);
    g.addColorStop(0, '#FFF5F5');
    g.addColorStop(0.38, '#F6C1C4');
    g.addColorStop(0.75, '#DB2E39');
    g.addColorStop(1, '#B31924');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84);
      ctx.stroke();
    }
  } else if (type === 'fig') {
    const g = ctx.createRadialGradient(128, 134, 10, 128, 128, 122);
    g.addColorStop(0, '#9E1F3A');
    g.addColorStop(0.62, '#C84860');
    g.addColorStop(0.84, '#F5E4D0');
    g.addColorStop(1, '#582848');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const rand = seededRand(88);
    ctx.fillStyle = 'rgba(255,220,180,0.75)';
    for (let i = 0; i < 65; i++) {
      const a = rand() * Math.PI * 2;
      const d = 15 + rand() * 68;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * d, 132 + Math.sin(a) * d, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'orange' || type === 'grapefruit') {
    const isPink = type === 'grapefruit';
    ctx.fillStyle = isPink ? '#F29A86' : '#F69A24';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#FFF5E2';
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2 + 0.06;
      const a1 = ((i + 1) / 10) * Math.PI * 2 - 0.06;
      ctx.fillStyle = isPink ? '#E55A64' : '#F8A928';
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.arc(128, 128, 106, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (type === 'cookie') {
    ctx.fillStyle = '#2B1F1B';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#4A3832';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 106, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 128, 74, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = '#3E2D28';
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'matcha_top' || type === 'cocoa_top' || type === 'sesame_top') {
    const mapCol = {
      matcha_top: ['#5D8436', '#466826', '#7DA44E'],
      cocoa_top:  ['#5C3220', '#3F1F12', '#7A4832'],
      sesame_top: ['#4A4848', '#2E2D2D', '#6C6968']
    }[type];
    ctx.fillStyle = mapCol[0];
    ctx.fillRect(0, 0, 256, 256);
    const rand = seededRand(type.length * 41);
    for (let i = 0; i < 5200; i++) {
      ctx.fillStyle = rand() > 0.5 ? mapCol[1] : mapCol[2];
      ctx.globalAlpha = 0.28 + rand() * 0.35;
      ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 2, 2 + rand() * 2);
    }
    ctx.globalAlpha = 1;
  }

  const tex = finalizeTex(c, 1, 1, true);
  texCache.set(key, tex);
  return tex;
}

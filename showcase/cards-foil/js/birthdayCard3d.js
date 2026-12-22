// ============================================================
// BIRTHDAY CARD 3D ENGINE · 纯 350g 棉纸对折 3D 生日贺卡核心舞台
// 彻底剔除礼盒与打包袋，专注极致精雕一张会呼吸的 350gsm 纯棉薄纸贺卡：
//   - 午后暖阳白桌 + 柔软长影 + 压纹冷压棉纸卡面（合拢封面 + 展开内页均正向可读）
//   - 50 款 1:1 真实烘焙级外卖爆款 3D 蛋糕（零穿模折叠）
//   - 3D 立体数字年龄蜡烛 / 经典法式蜡烛 + GLSL 实时吹气偏斜流体烛火 + 升烟与礼花
//   - 纸卡内页手撕和纸胶带拍立得合照 + 切一块蛋糕切片滑出彩蛋
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { CAKES_50 } from './cakesCatalog50.js';
import { createCottonCardTextures } from './bakeryTextures.js';
import { buildCakeA } from './cakesBuilderA.js';
import { buildCakeB } from './cakesBuilderB.js';
import { buildCakeC } from './cakesBuilderC.js';
import { buildCandlesRig } from './candleFluidShader.js';

export const CARD_THEMES = {
  cream:    { name: '暖米白棉纸', swatch: '#F7F2E7', cardBg: '#F9F5EC', coverBg: '#F7F2E7', envBg: '#EFE8DA', edge: 0xEDE5D6, crease: 0xD8CEBC, desk: 0xEFECE4, sceneBg: 0xF5F2EB, foil: '#A68046', foilRgb: '180, 142, 84', ink: '#261E18', subInk: '#8F6934', liner: 0xD8BC86 },
  blush:    { name: '樱花粉棉纸', swatch: '#FBE8EE', cardBg: '#FDF2F5', coverBg: '#FCEBF0', envBg: '#F4DCE3', edge: 0xF0D9E0, crease: 0xDEC0CA, desk: 0xF5ECEF, sceneBg: 0xF9F2F4, foil: '#B56B80', foilRgb: '184, 112, 134', ink: '#331E26', subInk: '#9C556A', liner: 0xE6B8C4 },
  mist:     { name: '雾霾蓝棉纸', swatch: '#E7F0F7', cardBg: '#EFF5FA', coverBg: '#E8F0F7', envBg: '#DCE7F0', edge: 0xD6E3EE, crease: 0xBACAD8, desk: 0xECF1F5, sceneBg: 0xF2F6F9, foil: '#5D7C99', foilRgb: '98, 130, 160', ink: '#1D2936', subInk: '#4A6884', liner: 0xB8CFE0 },
  sage:     { name: '鼠尾草棉纸', swatch: '#E9F0E6', cardBg: '#F1F6EE', coverBg: '#EAF1E7', envBg: '#DEE8DA', edge: 0xD8E4D3, crease: 0xBDCCB6, desk: 0xEDF2EB, sceneBg: 0xF3F6F1, foil: '#5E7D58', foilRgb: '104, 136, 98', ink: '#1F2B1E', subInk: '#4B6946', liner: 0xBFD1B6 },
  lavender: { name: '香芋紫棉纸', swatch: '#F1EBF8', cardBg: '#F6F1FB', coverBg: '#EFE9F7', envBg: '#E4DCF0', edge: 0xDFD5EC, crease: 0xC6B8DA, desk: 0xF1EEF5, sceneBg: 0xF6F3FA, foil: '#8468A4', foilRgb: '136, 108, 168', ink: '#2A2036', subInk: '#6E5290', liner: 0xCEBFE2 },
  espresso: { name: '复古奶咖纸', swatch: '#EAE0D2', cardBg: '#F1E8DC', coverBg: '#ECE1D3', envBg: '#E1D3C0', edge: 0xDACBB6, crease: 0xC2B098, desk: 0xECE5DC, sceneBg: 0xF3EEE6, foil: '#8F6434', foilRgb: '148, 104, 56', ink: '#2B1F16', subInk: '#785028', liner: 0xCFAF82 }
};

function getTheme(key) {
  return CARD_THEMES[key] || CARD_THEMES.cream;
}

function drawFourPointStar(ctx, cx, cy, rOuter, rInner) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function buildCakeMesh(id) {
  return buildCakeA(id) || buildCakeB(id) || buildCakeC(id) || buildCakeA('c01_black_forest');
}

function wrapTextLines(ctx, text, maxW, maxLines = 4) {
  const chars = Array.from(String(text || '').trim());
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    if (ctx.measureText(line + ch).width > maxW && line) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line += ch;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function renderInnerCardCanvas({ title, toLine, body, sign, dateStr, editionNo, polaroidImg, cardTheme }) {
  const th = getTheme(cardTheme);
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');

  // Curated 350gsm cold-pressed cotton background
  ctx.fillStyle = th.cardBg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle cotton speckles
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? `rgba(${th.foilRgb},0.05)` : 'rgba(255,255,255,0.10)';
    ctx.fillRect((i * 197) % 1200, (i * 353) % 840, 2, 2);
  }

  // Debossed double hairline foil frame (respecting fold margin at bottom!)
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.44)`;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(46, 42, c.width - 92, c.height - 96);
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.24)`;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(58, 54, c.width - 116, c.height - 120);

  const hasPhoto = Boolean(polaroidImg);
  const textX = hasPhoto ? 660 : 600;
  const textMaxW = hasPhoto ? 440 : 840;

  // Optional Polaroid pasted with hand-torn translucent washi tape on left side!
  if (hasPhoto) {
    ctx.save();
    ctx.translate(255, 365);
    ctx.rotate(-0.055);
    // Contact shadow
    ctx.fillStyle = 'rgba(42, 30, 18, 0.14)';
    ctx.fillRect(-142, -168, 296, 350);
    // Crisp white Polaroid frame
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-148, -176, 296, 350);
    ctx.strokeStyle = 'rgba(150,130,104,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-148, -176, 296, 350);
    // Cover-fit user photo inside 264x264 square
    const pw = 264, ph = 264;
    const sc = Math.max(pw / polaroidImg.width, ph / polaroidImg.height);
    const sw = pw / sc, sh = ph / sc;
    const sx = (polaroidImg.width - sw) / 2;
    const sy = (polaroidImg.height - sh) / 2;
    ctx.drawImage(polaroidImg, sx, sy, sw, sh, -132, -160, pw, ph);
    // Subtle Polaroid handwritten date caption
    ctx.fillStyle = '#7E6E5D';
    ctx.font = 'italic 22px Georgia, "Songti SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(dateStr || 'MEMORIES WITH YOU', 0, 142);
    // Translucent champagne washi tape at top
    ctx.rotate(0.06);
    ctx.fillStyle = 'rgba(222, 196, 152, 0.72)';
    ctx.fillRect(-62, -194, 124, 34);
    ctx.restore();
  }

  ctx.textAlign = hasPhoto ? 'left' : 'center';
  const anchorX = hasPhoto ? 450 : 600;

  // Kicker
  ctx.fillStyle = th.foil;
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(`ATELIER PAPER CAKE · ${editionNo || 'NO.BD-2026'}`, anchorX, 134);

  // Main title
  ctx.fillStyle = th.ink;
  ctx.font = '700 54px Georgia, "Songti SC", "STSong", serif';
  ctx.fillText(String(title || 'Happy Birthday').slice(0, 22), anchorX, 206);

  // Thin foil divider
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.46)`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (hasPhoto) {
    ctx.moveTo(anchorX, 232);
    ctx.lineTo(anchorX + 120, 232);
  } else {
    ctx.moveTo(520, 232);
    ctx.lineTo(680, 232);
  }
  ctx.stroke();

  // Recipient name
  ctx.fillStyle = th.subInk;
  ctx.font = '600 30px "PingFang SC", "Noto Sans SC", serif';
  ctx.fillText(String(toLine || '致 亲爱的你').slice(0, 22), anchorX, 282);

  // Heartfelt message body
  ctx.fillStyle = '#4B3F35';
  ctx.font = '400 25px "PingFang SC", "Noto Sans SC", sans-serif';
  const lines = wrapTextLines(ctx, body || '', textMaxW, 4);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, anchorX, 340 + idx * 42);
  });

  // Signature
  ctx.fillStyle = th.subInk;
  ctx.font = 'italic 600 24px Georgia, "Songti SC", serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(sign || '— 永远偏爱你的好朋友').slice(0, 24), c.width - 96, 560);

  // Solar date stamp
  if (dateStr) {
    ctx.fillStyle = th.foil;
    ctx.font = '500 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SOLAR DATE · ${dateStr}`, 96, 560);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function renderOuterCoverCanvas({ title, toLine, dateStr, editionNo, locked, cardTheme }) {
  const th = getTheme(cardTheme);
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');

  ctx.fillStyle = th.coverBg;
  ctx.fillRect(0, 0, c.width, c.height);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? `rgba(${th.foilRgb},0.06)` : 'rgba(255,255,255,0.10)';
    ctx.fillRect((i * 211) % 1200, (i * 389) % 840, 2, 2);
  }

  // Outer debossed border
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.56)`;
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 48, c.width - 108, c.height - 96);
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.28)`;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(70, 64, c.width - 140, c.height - 128);

  // Top edition kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = th.foil;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('350GSM COTTON BESPOKE POP-UP CARD', 600, 144);

  // Clean embossed botanical star-laurel foil crest (ZERO "B" monogram per user request!)
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.68)`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(600, 344, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.34)`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(600, 344, 62, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = `rgba(${th.foilRgb}, 0.52)`;
    ctx.beginPath();
    ctx.arc(600 + Math.cos(a) * 68, 344 + Math.sin(a) * 68, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = th.subInk;
  if (locked) {
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('00:00', 600, 356);
  } else {
    // Elegant minimalist 4-point foil sparkle star + tiny companion sparkles
    drawFourPointStar(ctx, 600, 344, 34, 10);
    ctx.fillStyle = `rgba(${th.foilRgb}, 0.68)`;
    drawFourPointStar(ctx, 566, 316, 10, 3.2);
    drawFourPointStar(ctx, 634, 370, 9, 2.8);
  }

  // Title & Recipient
  ctx.fillStyle = th.ink;
  ctx.font = '700 54px Georgia, "Songti SC", serif';
  ctx.fillText(String(title || 'Happy Birthday').slice(0, 22), 600, 512);

  ctx.fillStyle = th.subInk;
  ctx.font = '600 30px "PingFang SC", "Noto Sans SC", serif';
  ctx.fillText(String(toLine || '致 亲爱的你').slice(0, 22), 600, 574);

  // Bottom date & open prompt
  ctx.fillStyle = th.foil;
  ctx.font = '600 20px Georgia, "PingFang SC", serif';
  const foot = locked
    ? `阳历生日 ${dateStr || ''} 00:00 自动解封 · ${editionNo || ''}`
    : `轻点封面 · 展开属于你的 3D 立体生日蛋糕`;
  ctx.fillText(foot, 600, 686);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ============================================================
// V6 PHOTOREALISTIC 3D ARTISAN WAX SEAL + COTTON ENVELOPE RIG
// ============================================================
function createWaxSealMaps(locked = false) {
  const S = 512;
  const colC = document.createElement('canvas');
  colC.width = S; colC.height = S;
  const c = colC.getContext('2d');

  const bmpC = document.createElement('canvas');
  bmpC.width = S; bmpC.height = S;
  const b = bmpC.getContext('2d');

  // Rich translucent antique crimson-burgundy sealing wax base (deep vintage rose-red + warm molten depth)
  const bg = c.createRadialGradient(242, 232, 24, 256, 256, 250);
  if (locked) {
    bg.addColorStop(0, '#9E4C32');
    bg.addColorStop(0.58, '#7A2E1E');
    bg.addColorStop(0.88, '#541B12');
    bg.addColorStop(1, '#3D120C');
  } else {
    bg.addColorStop(0, '#B23338');
    bg.addColorStop(0.54, '#8E1E24');
    bg.addColorStop(0.84, '#6B1319');
    bg.addColorStop(1, '#4C0B10');
  }
  c.fillStyle = bg;
  c.fillRect(0, 0, S, S);

  b.fillStyle = '#585858';
  b.fillRect(0, 0, S, S);

  // Subtle hand-poured molten wax micro-swirls & fine waxy dimple texture
  for (let i = 0; i < 1400; i++) {
    const ang = (i * 2.399) % (Math.PI * 2);
    const rad = Math.sqrt(i / 1400) * 245;
    const x = 256 + Math.cos(ang) * rad;
    const y = 256 + Math.sin(ang) * rad;
    c.fillStyle = i % 2 === 0 ? 'rgba(255,190,170,0.045)' : 'rgba(38,4,8,0.065)';
    c.beginPath(); c.arc(x, y, 2 + (i % 5), 0, Math.PI * 2); c.fill();
    b.fillStyle = i % 2 === 0 ? 'rgba(130,130,130,0.12)' : 'rgba(65,65,65,0.12)';
    b.beginPath(); b.arc(x, y, 2 + (i % 4), 0, Math.PI * 2); b.fill();
  }

  // Thick raised rolled outer wax lip + stamped sunken circular basin
  b.strokeStyle = '#EFEFEF';
  b.lineWidth = 42;
  b.beginPath(); b.arc(256, 256, 208, 0, Math.PI * 2); b.stroke();

  c.strokeStyle = 'rgba(218, 166, 98, 0.34)';
  c.lineWidth = 14;
  c.beginPath(); c.arc(256, 256, 184, 0, Math.PI * 2); c.stroke();

  // Inner embossed gold-rubbed ring + beaded pearl border!
  const drawEmbossed = (fn, goldAlpha = 0.85, bumpVal = '#F6F6F6') => {
    b.save(); b.strokeStyle = bumpVal; b.fillStyle = bumpVal; fn(b); b.restore();
    // Subtle dark stamp shadow offset
    c.save(); c.translate(2.5, 3.0); c.strokeStyle = 'rgba(42,4,8,0.52)'; c.fillStyle = 'rgba(42,4,8,0.52)'; fn(c); c.restore();
    // Antique champagne-gold wax-pen rubbed highlight on raised relief!
    c.save(); c.strokeStyle = `rgba(232, 194, 120, ${goldAlpha})`; c.fillStyle = `rgba(232, 194, 120, ${goldAlpha})`; fn(c); c.restore();
  };

  drawEmbossed(ctx => {
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(256, 256, 166, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(256, 256, 152, 0, Math.PI * 2); ctx.stroke();
  }, 0.82);

  // Botanical laurel wreath (left & right curved olive/rosemary leaves wrapping the monogram!)
  drawEmbossed(ctx => {
    for (const side of [-1, 1]) {
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(256, 256, 122, side > 0 ? -Math.PI * 0.34 : Math.PI * 0.66, side > 0 ? Math.PI * 0.34 : Math.PI * 1.34);
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const t = -0.30 + (k / 7) * 0.60;
        const a = side > 0 ? t * Math.PI : Math.PI - t * Math.PI;
        const lx = 256 + Math.cos(a) * 122;
        const ly = 256 + Math.sin(a) * 122;
        for (const out of [-1, 1]) {
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(a + out * 0.62);
          ctx.beginPath();
          ctx.ellipse(0, -14, 6.2, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    // Delicate 4-point vintage star crown at top & tiny bow at bottom
    ctx.beginPath();
    ctx.arc(256, 134, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(256, 378, 7, 0, Math.PI * 2);
    ctx.fill();
  }, 0.88);

  // Center raised embossed vintage botanical starburst emblem (ZERO "B" monogram!)
  drawEmbossed(ctx => {
    if (locked) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 56px Georgia, serif';
      ctx.fillText('00:00', 256, 260);
    } else {
      // Sculpted 8-petal vintage star-flower wax crest
      drawFourPointStar(ctx, 256, 256, 76, 20);
      ctx.save();
      ctx.translate(256, 256);
      ctx.rotate(Math.PI / 4);
      drawFourPointStar(ctx, 0, 0, 50, 14);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(256, 256, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 0.94, '#FFFFFF');

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bmpC);
  bumpMap.anisotropy = 4;
  return { map, bumpMap };
}

function build3DArtisanWaxSeal(locked = false) {
  const g = new THREE.Group();
  const { map, bumpMap } = createWaxSealMaps(locked);

  // Organic irregular hand-poured molten wax puddle geometry (thick rolled irregular outer rim + sunken stamped basin!)
  const R = 0.34;
  const H = 0.056;
  const geo = new THREE.CylinderGeometry(R, R * 1.08, H, 72, 10, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const rad = Math.hypot(vx, vz);
    const ang = Math.atan2(vz, vx);
    // Natural hand-poured wavy molten puddle silhouette (NEVER a rigid compass circle!)
    const puddle = 1.0
      + 0.095 * Math.sin(ang * 3 + 0.5)
      + 0.062 * Math.cos(ang * 5 - 1.1)
      + 0.036 * Math.sin(ang * 8 + 2.2)
      + 0.022 * Math.cos(ang * 11);
    const nr = rad / R;
    // Soft melted shoulder & thick rolled raised wax lip around r = 0.72..0.96, sunken flat-stamped center basin!
    if (vy > 0) {
      let topRelief = 0;
      if (nr < 0.68) topRelief = -0.015; // crisp sunken brass-stamped inner basin
      else if (nr < 0.95) {
        const rimT = Math.sin(((nr - 0.68) / 0.27) * Math.PI);
        topRelief = rimT * 0.024 * (0.85 + 0.30 * Math.sin(ang * 4 + 0.7)); // plump rolled molten wax ridge!
      } else {
        topRelief = -0.012;
      }
      vy += topRelief;
    }
    pos.setXYZ(i, vx * puddle, vy, vz * puddle);
  }
  geo.computeVertexNormals();

  const waxSideMat = new THREE.MeshPhysicalMaterial({
    color: locked ? 0x6E2618 : 0x7E181E,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28
  });
  const waxTopMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.052,
    roughness: 0.30,
    metalness: 0.16,
    clearcoat: 0.44,
    clearcoatRoughness: 0.24
  });

  const sealMesh = new THREE.Mesh(geo, [waxSideMat, waxTopMat, waxSideMat]);
  sealMesh.position.y = H * 0.5;
  // Rotate +90° so the embossed calligraphic "B" & laurel wreath stand 100% upright facing the viewer!
  sealMesh.rotation.y = Math.PI / 2;
  sealMesh.castShadow = true;
  sealMesh.receiveShadow = true;
  g.add(sealMesh);
  return { group: g, waxTopMat, waxSideMat };
}

function createEnvelopeFrontTexture(toLine, dateStr, locked, cardTheme) {
  const th = getTheme(cardTheme);
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 860;
  const ctx = c.getContext('2d');
  // Theme-matched 350gsm woven cotton envelope paper
  ctx.fillStyle = th.envBg;
  ctx.fillRect(0, 0, 1200, 860);
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 === 0 ? `rgba(${th.foilRgb},0.065)` : 'rgba(255,253,248,0.10)';
    ctx.fillRect((i * 223) % 1200, (i * 379) % 860, 2 + (i % 3), 2);
  }
  // Subtle diagonal envelope side-flap fold crease shadows!
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.30)`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 860); ctx.lineTo(540, 445); ctx.lineTo(660, 445); ctx.lineTo(1200, 860);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(540, 445);
  ctx.moveTo(1200, 0); ctx.lineTo(660, 445);
  ctx.stroke();

  // Elegant bottom foil calligraphy on the envelope pocket
  ctx.textAlign = 'center';
  ctx.fillStyle = th.foil;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('BESPOKE 3D BIRTHDAY INVITATION', 600, 685);
  ctx.fillStyle = th.ink;
  ctx.font = '600 32px "PingFang SC", "Noto Sans SC", serif';
  ctx.fillText(String(toLine || '致 亲爱的你').slice(0, 22), 600, 742);
  ctx.fillStyle = th.subInk;
  ctx.font = '500 20px "PingFang SC", sans-serif';
  ctx.fillText(
    locked ? `阳历生日 ${dateStr || ''} 00:00 解封火漆` : '轻点火漆蜡章 · 拆开信封取出立体贺卡',
    600, 796
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function build3DEnvelopeRig(cardW, cardD, cotton, state) {
  const th = getTheme(state.cardTheme);
  const envRoot = new THREE.Group();
  const envW = cardW + 0.28;
  const envD = cardD + 0.24;
  const envH = 0.082;

  let envFrontTex = createEnvelopeFrontTexture(state.toLine, state.dateStr, state.locked, state.cardTheme);
  const envPaperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(th.envBg),
    bumpMap: cotton.bumpMap,
    bumpScale: 0.012,
    roughness: 0.88
  });
  const envTopMat = new THREE.MeshStandardMaterial({
    map: envFrontTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.011,
    roughness: 0.88
  });
  const goldLinerMat = new THREE.MeshStandardMaterial({
    color: th.liner,
    roughness: 0.42,
    metalness: 0.36,
    side: THREE.DoubleSide
  });

  // Tactile cotton-paper outer envelope pocket cleanly enclosing the closed card
  const pocket = new THREE.Mesh(
    new THREE.BoxGeometry(envW, envH, envD),
    [envPaperMat, envPaperMat, envTopMat, envPaperMat, envPaperMat, envPaperMat]
  );
  pocket.position.set(0, envH * 0.5 + 0.002, 0);
  pocket.castShadow = true;
  pocket.receiveShadow = true;
  envRoot.add(pocket);

  // Hinged pointed triangular V-flap pivoting at top edge (z = -envD/2)
  const vFlapPivot = new THREE.Group();
  vFlapPivot.position.set(0, envH + 0.004, -envD * 0.5);
  envRoot.add(vFlapPivot);

  const fShape = new THREE.Shape();
  fShape.moveTo(-envW * 0.498, 0);
  fShape.lineTo(envW * 0.498, 0);
  fShape.lineTo(0.16, -(envD * 0.55));
  fShape.quadraticCurveTo(0, -(envD * 0.60), -0.16, -(envD * 0.55));
  fShape.closePath();

  const fGeo = new THREE.ExtrudeGeometry(fShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2
  });
  fGeo.rotateX(-Math.PI / 2); // now lies flat in XZ extending toward +Z from z=0 to z=+envD*0.60!
  const vFlapMesh = new THREE.Mesh(fGeo, envPaperMat);
  vFlapMesh.position.y = 0.004;
  vFlapMesh.castShadow = true;
  vFlapMesh.receiveShadow = true;
  vFlapPivot.add(vFlapMesh);

  // Brushed champagne-gold inner envelope liner lining the underside of the V-flap!
  const linerGeo = new THREE.ShapeGeometry(fShape);
  linerGeo.rotateX(-Math.PI / 2);
  const liner = new THREE.Mesh(linerGeo, goldLinerMat);
  liner.scale.set(0.94, 1, 0.92);
  liner.position.set(0, 0.001, 0.02);
  vFlapPivot.add(liner);

  // Photorealistic 3D Sculpted Embossed Artisan Wax Seal stamped right on the V-flap tip!
  const sealRig = build3DArtisanWaxSeal(state.locked);
  sealRig.group.position.set(0, 0.018, envD * 0.54);
  vFlapPivot.add(sealRig.group);

  return {
    root: envRoot,
    vFlapPivot,
    sealGroup: sealRig.group,
    sealMats: [sealRig.waxTopMat, sealRig.waxSideMat],
    envMats: [envPaperMat, envTopMat, goldLinerMat],
    refreshTexture(toLine, dateStr, locked, cardTheme) {
      const t = getTheme(cardTheme);
      envPaperMat.color.set(t.envBg);
      goldLinerMat.color.setHex(t.liner);
      if (envFrontTex) envFrontTex.dispose();
      envFrontTex = createEnvelopeFrontTexture(toLine, dateStr, locked, cardTheme);
      envTopMat.map = envFrontTex;
      envTopMat.needsUpdate = true;
      const maps = createWaxSealMaps(locked);
      sealRig.waxTopMat.map?.dispose();
      sealRig.waxTopMat.bumpMap?.dispose();
      sealRig.waxTopMat.map = maps.map;
      sealRig.waxTopMat.bumpMap = maps.bumpMap;
      sealRig.waxTopMat.needsUpdate = true;
    }
  };
}

function renderBaseCardCanvas(editionNo, cardTheme) {
  const th = getTheme(cardTheme);
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');
  ctx.fillStyle = th.cardBg;
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 === 0 ? `rgba(${th.foilRgb},0.05)` : 'rgba(255,255,255,0.10)';
    ctx.fillRect((i * 173) % 1200, (i * 317) % 840, 2, 2);
  }
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.44)`;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(46, 46, c.width - 92, c.height - 92);
  ctx.strokeStyle = `rgba(${th.foilRgb}, 0.24)`;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(58, 58, c.width - 116, c.height - 116);

  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(${th.foilRgb}, 0.78)`;
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(`HANDCRAFTED 3D POP-UP BIRTHDAY EDITION · ${editionNo || '350GSM COTTON'}`, 600, 762);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function mountBirthdayCard3D(container, initialState = {}, callbacks = {}) {
  const state = {
    cakeId: initialState.cakeId || 'c01_black_forest',
    title: initialState.title || 'Happy Birthday',
    toLine: initialState.toLine || '致 亲爱的你',
    body: initialState.body || '愿你新的一岁浓郁丰盈，像黑森林的樱桃与可可一样恰到好处。',
    sign: initialState.sign || '— 永远偏爱你的好朋友',
    age: initialState.age || '24',
    candleMode: initialState.candleMode || 'number',
    dateStr: initialState.dateStr || '',
    editionNo: initialState.editionNo || 'NO.BD-202601',
    isOpen: initialState.isOpen !== undefined ? Boolean(initialState.isOpen) : true,
    stage: initialState.stage || (initialState.locked ? 'envelope' : (initialState.isOpen === false ? 'envelope' : 'card_open')),
    locked: Boolean(initialState.locked),
    polaroidUrl: initialState.polaroidUrl || '',
    cardTheme: initialState.cardTheme || 'cream'
  };

  let polaroidImgObj = null;
  const initTheme = getTheme(state.cardTheme);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initTheme.sceneBg);

  const W = Math.max(300, container.clientWidth || 640);
  const H = Math.max(280, container.clientHeight || 460);

  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 40);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';

  // Procedural Patisserie Softbox Studio Environment (dark studio room + 2 bright window softboxes -> crisp specular glints on glazed fruits & ganache WITHOUT washing out cream shadows!)
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x2E2822);
    const softbox1 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), new THREE.MeshBasicMaterial({ color: 0xFFF9EE, side: THREE.DoubleSide }));
    softbox1.position.set(-5.5, 5.2, 4.2);
    softbox1.lookAt(0, 0, 0);
    envScene.add(softbox1);
    const softbox2 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2), new THREE.MeshBasicMaterial({ color: 0xFFEED2, side: THREE.DoubleSide }));
    softbox2.position.set(5.2, 4.0, 2.0);
    softbox2.lookAt(0, 0, 0);
    envScene.add(softbox2);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    scene.environmentIntensity = 0.42;
    pmrem.dispose();
  } catch (_) {}

  // Warm afternoon window sunlight with rich sculptural shadow contrast
  const hemi = new THREE.HemisphereLight(0xFFFDF8, 0xDFD4C4, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xFFF5E2, 1.45);
  sun.position.set(-4.2, 6.2, 3.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 16;
  sun.shadow.camera.left = -3.8;
  sun.shadow.camera.right = 3.8;
  sun.shadow.camera.top = 3.8;
  sun.shadow.camera.bottom = -3.8;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xF6EFE6, 0.44);
  fill.position.set(4.0, 3.4, 2.2);
  scene.add(fill);

  // Clean sunlit studio desk surface (harmonizes softly with selected cotton card color!)
  const deskMat = new THREE.MeshStandardMaterial({ color: initTheme.desk, roughness: 0.88, metalness: 0.0 });
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), deskMat);
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.005;
  desk.receiveShadow = true;
  scene.add(desk);

  // ---- 350gsm Thin Cotton Fold-Open Card ----
  const cardRoot = new THREE.Group();
  scene.add(cardRoot);

  const cardW = 3.65;
  const cardD = 2.55;
  const cardT = 0.024;
  const cotton = createCottonCardTextures();
  const edgeMat = new THREE.MeshStandardMaterial({ color: initTheme.edge, roughness: 0.86 });

  let baseTex = renderBaseCardCanvas(state.editionNo, state.cardTheme);
  const baseTopMat = new THREE.MeshStandardMaterial({
    map: baseTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.008,
    roughness: 0.86
  });
  const basePanel = new THREE.Mesh(
    new THREE.BoxGeometry(cardW, cardT, cardD),
    [edgeMat, edgeMat, baseTopMat, edgeMat, edgeMat, edgeMat]
  );
  basePanel.position.set(0, cardT * 0.5, 0);
  basePanel.receiveShadow = true;
  basePanel.castShadow = true;
  cardRoot.add(basePanel);

  // Subtle debossed hinge crease bar
  const creaseMat = new THREE.MeshStandardMaterial({ color: initTheme.crease, roughness: 0.9 });
  const crease = new THREE.Mesh(new THREE.BoxGeometry(cardW * 0.96, 0.006, 0.018), creaseMat);
  crease.position.set(0, cardT + 0.002, -cardD * 0.5);
  cardRoot.add(crease);

  // Hinged upright back flap (pivots cleanly at z = -cardD/2, y = cardT)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, cardT, -cardD * 0.5);
  cardRoot.add(flapPivot);

  const flapBody = new THREE.Mesh(new THREE.BoxGeometry(cardW, cardT, cardD), edgeMat);
  flapBody.position.set(0, cardT * 0.5, cardD * 0.5);
  flapBody.castShadow = true;
  flapBody.receiveShadow = true;
  flapPivot.add(flapBody);

  // Inner decal (facing viewer when flap opens up! Strictly forward-readable!)
  let innerTex = renderInnerCardCanvas({ ...state, polaroidImg: polaroidImgObj });
  const innerMat = new THREE.MeshStandardMaterial({
    map: innerTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.006,
    roughness: 0.86
  });
  const innerDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 0.985, cardD * 0.985), innerMat);
  innerDecal.rotation.x = Math.PI / 2;
  innerDecal.position.set(0, -0.002, cardD * 0.5);
  flapPivot.add(innerDecal);

  // Outer cover decal (facing upward when closed flat! Strictly forward-readable!)
  let coverTex = renderOuterCoverCanvas(state);
  const coverMat = new THREE.MeshStandardMaterial({
    map: coverTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.007,
    roughness: 0.85
  });
  const coverDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 0.985, cardD * 0.985), coverMat);
  coverDecal.rotation.x = -Math.PI / 2;
  coverDecal.position.set(0, cardT + 0.002, cardD * 0.5);
  flapPivot.add(coverDecal);

  // ---- V6 Real 3D Hand-Crafted Cotton Envelope + Sculpted Embossed Wax Seal ----
  const envelopeRig = build3DEnvelopeRig(cardW, cardD, cotton, state);
  scene.add(envelopeRig.root);

  // ---- 3D Pop-Up Cake & Candles Container ----
  const popupPivot = new THREE.Group();
  popupPivot.position.set(0, cardT, 0.08);
  cardRoot.add(popupPivot);

  let cakeGroup = null;
  let candlesRig = null;
  let eggBounceTimer = -1;

  function loadCake(cakeId) {
    state.cakeId = cakeId;
    if (cakeGroup) popupPivot.remove(cakeGroup);
    if (candlesRig) popupPivot.remove(candlesRig.group);

    const meta = CAKES_50.find(c => c.id === cakeId) || CAKES_50[0];
    cakeGroup = buildCakeMesh(meta.id);

    // Strictly enforce Box3 safety bounds inside open 350g cotton card
    const box = new THREE.Box3().setFromObject(cakeGroup);
    const sz = new THREE.Vector3();
    box.getSize(sz);
    const maxW = 1.92;
    const sc = sz.x > maxW || sz.z > maxW ? Math.min(maxW / sz.x, maxW / sz.z) : 1.0;
    cakeGroup.scale.setScalar(sc);
    const box2 = new THREE.Box3().setFromObject(cakeGroup);
    cakeGroup.position.y -= box2.min.y;
    popupPivot.add(cakeGroup);

    // Mount candles on top of cake (offset rearward so hero toppings shine cleanly!)
    const candleZ = meta.id === 'c49_korean_bear' ? -0.36 : -0.14;
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase: (meta.candleY || 0.72) * sc,
      zOffset: candleZ
    });
    popupPivot.add(candlesRig.group);
    eggBounceTimer = -1;
  }

  function rebuildCandles() {
    if (!candlesRig) return;
    const wasLit = candlesRig.isLit();
    const yBase = candlesRig.group.position.y;
    const zOffset = candlesRig.group.position.z;
    popupPivot.remove(candlesRig.group);
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase,
      zOffset
    });
    if (!wasLit) candlesRig.extinguish();
    popupPivot.add(candlesRig.group);
  }

  function refreshCardTextures() {
    const th = getTheme(state.cardTheme);
    scene.background.setHex(th.sceneBg);
    deskMat.color.setHex(th.desk);
    edgeMat.color.setHex(th.edge);
    creaseMat.color.setHex(th.crease);
    if (innerTex) innerTex.dispose();
    if (coverTex) coverTex.dispose();
    if (baseTex) baseTex.dispose();
    innerTex = renderInnerCardCanvas({ ...state, polaroidImg: polaroidImgObj });
    coverTex = renderOuterCoverCanvas(state);
    baseTex = renderBaseCardCanvas(state.editionNo, state.cardTheme);
    innerMat.map = innerTex;
    innerMat.needsUpdate = true;
    coverMat.map = coverTex;
    coverMat.needsUpdate = true;
    baseTopMat.map = baseTex;
    baseTopMat.needsUpdate = true;
    envelopeRig.refreshTexture(state.toLine, state.dateStr, state.locked, state.cardTheme);
  }

  loadCake(state.cakeId);

  if (state.polaroidUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { polaroidImgObj = img; refreshCardTextures(); };
    img.src = state.polaroidUrl;
  }

  // ---- Orbit Camera Controls (Mouse + Single-finger drag + Pinch zoom + Click-to-Unseal Envelope / Open Card!) ----
  let targetYaw = state.stage === 'card_open' ? 0.20 : 0.04;
  let targetPitch = state.stage === 'card_open' ? 0.48 : 0.96;
  let targetDist = state.stage === 'card_open' ? 6.08 : 5.65;
  let curYaw = targetYaw, curPitch = targetPitch, curDist = targetDist;
  let autoOrbit = false;
  let dragging = false;
  let downX = 0, downY = 0, lastX = 0, lastY = 0;
  let pinchDist0 = 0;
  let openAnim = state.stage === 'card_open' ? 1 : 0;
  let openFrom = openAnim, openTo = openAnim, openStartMs = 0;
  let envAnim = state.stage === 'envelope' ? 1 : 0; // 1 = wrapped in sealed envelope, 0 = envelope completely gone!
  let envFrom = envAnim, envTo = envAnim, envStartMs = 0;

  function applyStage(nextStage) {
    if (state.locked && nextStage !== 'envelope') return state.stage;
    const nowMs = performance.now();
    state.stage = nextStage;
    state.isOpen = nextStage === 'card_open';
    const nextEnv = nextStage === 'envelope' ? 1 : 0;
    if (nextEnv !== envTo) {
      envFrom = envAnim;
      envTo = nextEnv;
      envStartMs = nowMs;
    }
    const nextOpen = nextStage === 'card_open' ? 1 : 0;
    if (nextOpen !== openTo) {
      openFrom = openAnim;
      openTo = nextOpen;
      openStartMs = nowMs;
    }
    if (nextStage === 'card_open') {
      targetYaw = 0.20; targetPitch = 0.48; targetDist = 6.08;
    } else if (nextStage === 'card_closed') {
      targetYaw = 0.05; targetPitch = 0.92; targetDist = 5.65;
    } else {
      targetYaw = 0.04; targetPitch = 0.98; targetDist = 5.55;
    }
    callbacks.onStageChange?.(state.stage);
    return state.stage;
  }

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    dragging = true;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    autoOrbit = false;
    dom.setPointerCapture?.(e.pointerId);
  });
  dom.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw -= dx * 0.0075;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0055, 0.20, 1.24);
  });
  dom.addEventListener('pointerup', (e) => {
    if (dragging) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      // Clean click/tap (< 8px drag): Stage 1 Envelope -> Dissolve Envelope & Show Card Cover; Stage 2 Card Cover -> Open Pop-Up Cake!
      if (moved < 8 && !state.locked) {
        if (state.stage === 'envelope') applyStage('card_closed');
        else if (state.stage === 'card_closed') applyStage('card_open');
      }
    }
    dragging = false;
  });
  dom.addEventListener('pointercancel', () => { dragging = false; });
  dom.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetDist = THREE.MathUtils.clamp(targetDist + e.deltaY * 0.0032, 3.2, 8.2);
  }, { passive: false });

  dom.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist0 = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });
  dom.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist0 > 0) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (pinchDist0 - d) * 0.012;
      targetDist = THREE.MathUtils.clamp(targetDist + delta, 3.2, 8.2);
      pinchDist0 = d;
    }
  }, { passive: true });

  // Resize observer
  const ro = new ResizeObserver(() => {
    const nw = Math.max(260, container.clientWidth);
    const nh = Math.max(240, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });
  ro.observe(container);

  // ---- Main Render Loop ----
  let lastNow = performance.now();
  let elapsed = 0;
  let rafId = 0;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    if (autoOrbit) targetYaw += dt * 0.42;

    curYaw += (targetYaw - curYaw) * Math.min(1, dt * 8);
    curPitch += (targetPitch - curPitch) * Math.min(1, dt * 8);
    curDist += (targetDist - curDist) * Math.min(1, dt * 8);

    // ---- Stage 0: Instant Wall-Clock Zero-Delay & Zero-Overlap Cotton Envelope Unsealing (280ms total!) ----
    if (envAnim !== envTo) {
      const dur = envTo === 0 ? 280 : 320;
      const t = Math.min(1, (now - envStartMs) / dur);
      envAnim = envFrom + (envTo - envFrom) * t;
    }

    // STRICT MUTUAL EXCLUSION: Envelope & Card can NEVER both be visible on the same frame -> ZERO overlap ever!
    const showEnv = envAnim > 0.44;
    envelopeRig.root.visible = showEnv;
    cardRoot.visible = !showEnv;

    if (showEnv) {
      // envAnim in (0.44 .. 1.0]: normalized u goes 0 (sealed) -> 1 (swept away!)
      const u = THREE.MathUtils.clamp((1 - envAnim) / 0.56, 0, 1);
      const flapOpen = THREE.MathUtils.smoothstep(u, 0.0, 0.62);
      envelopeRig.vFlapPivot.rotation.x = -flapOpen * 1.75;
      const sealLift = THREE.MathUtils.smoothstep(u, 0.0, 0.38);
      envelopeRig.sealGroup.position.y = 0.018 + sealLift * 0.22;
      envelopeRig.sealGroup.visible = u < 0.46;
      const slideOut = THREE.MathUtils.smoothstep(u, 0.22, 1.0);
      envelopeRig.root.position.set(0, -slideOut * 0.14, slideOut * 2.8);
      const envOpacity = 1 - THREE.MathUtils.smoothstep(u, 0.45, 1.0);
      [...envelopeRig.envMats, ...envelopeRig.sealMats].forEach(mt => {
        mt.transparent = envOpacity < 0.99;
        mt.opacity = envOpacity;
      });
    } else {
      // envAnim in [0.0 .. 0.44]: Card cover pops cleanly into view with zero envelope artifacts!
      const cPop = THREE.MathUtils.smoothstep(0.44 - envAnim, 0.0, 0.44);
      cardRoot.position.y = (1 - cPop) * -0.05;
      cardRoot.scale.setScalar(0.96 + cPop * 0.04);
    }

    // Two-stage zero-clipping pop-up card open/close physics (wall-clock 400ms smooth transition!)
    if (openAnim !== openTo) {
      const t = Math.min(1, (now - openStartMs) / 400);
      openAnim = openFrom + (openTo - openFrom) * t;
    }

    // Stage 1: Flap opens from 0° (closed flat) to 104° (-1.80 rad)
    const flapT = THREE.MathUtils.smoothstep(openAnim, 0.0, 0.82);
    flapPivot.rotation.x = -flapT * 1.80;

    // Stage 2: 3D cake pops up ONLY after flap lifts past 32% -> 100% zero penetration!
    const popT = THREE.MathUtils.smoothstep(openAnim, 0.32, 1.0);
    popupPivot.visible = popT > 0.01;
    let bounceY = 0;
    let bounceSc = 1;
    if (eggBounceTimer >= 0) {
      eggBounceTimer += dt;
      if (eggBounceTimer < 0.72) {
        const b = Math.sin(eggBounceTimer * Math.PI * 3.2) * Math.exp(-eggBounceTimer * 4.2);
        bounceY = Math.max(0, b) * 0.14;
        bounceSc = 1 + b * 0.06;
      } else {
        eggBounceTimer = -1;
      }
    }
    popupPivot.position.y = cardT + bounceY;
    popupPivot.scale.set((0.85 + popT * 0.15) * bounceSc, Math.max(0.001, popT) * bounceSc, (0.85 + popT * 0.15) * bounceSc);

    if (candlesRig) {
      candlesRig.update(dt, elapsed);
    }

    const portraitScale = camera.aspect < 1.05 ? Math.min(1.48, 1.08 / Math.max(0.68, camera.aspect)) : 1.0;
    const effDist = curDist * portraitScale;
    const lookY = state.isOpen ? 0.78 : 0.08;
    camera.position.set(
      Math.sin(curYaw) * Math.cos(curPitch) * effDist,
      Math.sin(curPitch) * effDist + (state.isOpen ? 0.42 : 0.28),
      Math.cos(curYaw) * Math.cos(curPitch) * effDist
    );
    camera.lookAt(0, lookY, 0);
    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    getCanvas: () => renderer.domElement,
    setCake(id) {
      loadCake(id);
    },
    setStage(st) {
      return applyStage(st);
    },
    getStage() {
      return state.stage;
    },
    advanceStage() {
      if (state.stage === 'envelope') return applyStage('card_closed');
      if (state.stage === 'card_closed') return applyStage('card_open');
      return applyStage('envelope');
    },
    setOpen(open) {
      applyStage(open ? 'card_open' : 'envelope');
      return state.isOpen;
    },
    setTheme(themeKey) {
      state.cardTheme = CARD_THEMES[themeKey] ? themeKey : 'cream';
      refreshCardTextures();
    },
    toggleCardFold() {
      // Independent fold/unfold of the cotton card itself without stuffing into envelope!
      if (state.stage === 'card_open') return applyStage('card_closed');
      return applyStage('card_open');
    },
    toggleEnvelope() {
      if (state.stage === 'envelope') return applyStage('card_closed');
      return applyStage('envelope');
    },
    toggleOpen() {
      if (state.stage === 'card_open') applyStage('card_closed');
      else if (state.stage === 'envelope') applyStage('card_closed');
      else applyStage('card_open');
      return state.isOpen;
    },
    setLocked(locked) {
      state.locked = Boolean(locked);
      if (state.locked) applyStage('envelope');
      refreshCardTextures();
    },
    setCandles({ mode, age }) {
      if (mode) state.candleMode = mode;
      if (age !== undefined) state.age = String(age);
      rebuildCandles();
    },
    setBlowLevel(v) {
      candlesRig?.setBlowLevel(v);
    },
    extinguishCandles() {
      const did = candlesRig?.extinguish();
      if (did) callbacks.onBlowOut?.();
      return did;
    },
    relightCandles() {
      candlesRig?.relight();
    },
    isLit: () => candlesRig ? candlesRig.isLit() : false,
    triggerSurpriseEgg() {
      // Joyful elastic celebration bounce + golden petal confetti shower (NO stiff cake slice board!)
      if (state.stage !== 'card_open') applyStage('card_open');
      eggBounceTimer = 0;
      candlesRig?.burstConfetti();
      return true;
    },
    triggerSlice() {
      return this.triggerSurpriseEgg();
    },
    updateText(patch = {}) {
      Object.assign(state, patch);
      if (patch.polaroidUrl !== undefined) {
        if (!patch.polaroidUrl) {
          polaroidImgObj = null;
          refreshCardTextures();
        } else {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => { polaroidImgObj = img; refreshCardTextures(); };
          img.src = patch.polaroidUrl;
        }
      } else {
        refreshCardTextures();
      }
    },
    toggleOrbit() {
      autoOrbit = !autoOrbit;
      return autoOrbit;
    },
    setOrbitAngle(yaw, pitch = 0.56) {
      autoOrbit = false;
      targetYaw = curYaw = yaw;
      targetPitch = curPitch = pitch;
      renderer.render(scene, camera);
    },
    resetView() {
      autoOrbit = false;
      targetYaw = 0.20;
      targetPitch = 0.48;
      targetDist = 6.08;
    },
    snapshotDataUrl() {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    }
  };
}

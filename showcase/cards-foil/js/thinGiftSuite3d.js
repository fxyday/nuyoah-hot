// ============================================================
// THIN GIFT SUITE 3D v2 · C.R.A.F.T. 零穿模精雕版
// 彻底修复实机截图发现的 4 大细节问题：
//   1. 薄纸对折立卡（thincard）：使用精确法线校验的双独立贴图面片，
//      展开 105° 朝前 100% 正向显示内页手写祝福，合上 0° 朝上 100% 正向显示烫金封面！
//   2. 高定丝带天地盖礼盒（giftbox）：彻底删除穿入盒内的实心丝带条，改为 4 条贴附外墙的薄丝带！
//      合盖采用二段式防穿模动画：先将主礼与气球彻底收拢进盒内，再顺滑盖盖、系回蝴蝶结！
//   3. 精品风琴手提打包袋（carrierbag）：淘汰尖锐三角锥拷贝纸，改用 6 片柔软弧面波浪薄绸纸，
//      袋口温柔自然，保留真实 V 形风琴侧折 + 4 枚金属鸡眼扣 + 垂挂火漆吊牌。
//   4. 4 套 3D 精雕主礼全部精细化升级（三层草莓烛光蛋糕 / 法式绸带捧花 / 三翼玻璃花房 / 纸雕花灯烟花拱门）。
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { buildBirthdayCakeById, CAKE_CATALOG, CAKE_CATEGORIES } from './cakeCatalog20.js';

export { CAKE_CATALOG, CAKE_CATEGORIES };

export const WRAP_PALETTES = {
  jomalone: {
    name: '奶油黑缎 · 经典静奢',
    paper: '#F6F0E3', paperHex: 0xf6f0e3,
    inner: '#FFFDF8', innerHex: 0xfffdf8,
    ribbon: '#3B312B', ribbonHex: 0x3b312b,
    foil: '#C29656', foilHex: 0xc29656,
    tissue: 0xfffcf6,
    ink: '#2A211B'
  },
  hermes: {
    name: '暖橘鎏金 · 炽热礼赞',
    paper: '#DF7A3B', paperHex: 0xdf7a3b,
    inner: '#FAF3E6', innerHex: 0xfaf3e6,
    ribbon: '#5C3422', ribbonHex: 0x5c3422,
    foil: '#E8C476', foilHex: 0xe8c476,
    tissue: 0xfff8ed,
    ink: '#3A2114'
  },
  tiffany: {
    name: '冰青白缎 · 清透浪漫',
    paper: '#95D4CE', paperHex: 0x95d4ce,
    inner: '#FBFDFC', innerHex: 0xfbfdfc,
    ribbon: '#FFFFFF', ribbonHex: 0xffffff,
    foil: '#B59B6A', foilHex: 0xb59b6a,
    tissue: 0xf7fcfb,
    ink: '#1F3A38'
  },
  rose: {
    name: '樱雾玫瑰金 · 法式柔光',
    paper: '#F2D5DC', paperHex: 0xf2d5dc,
    inner: '#FFFBF9', innerHex: 0xfffbf9,
    ribbon: '#A84E66', ribbonHex: 0xa84e66,
    foil: '#CFA062', foilHex: 0xcfa062,
    tissue: 0xfff7f9,
    ink: '#482430'
  }
};

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.76,
    metalness: opts.metalness ?? 0.04,
    flatShading: opts.flatShading ?? true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function makeCottonPaperTexture(opts = {}) {
  const {
    bg = '#FAF6EE',
    foil = '#B98D4F',
    ink = '#2B221B',
    kicker = 'ATELIER PAPER EDITION · 350GSM COTTON',
    title = 'Happy Birthday',
    toLine = '致 亲爱的你',
    body = '愿你新的一岁，被鲜花、暖光与温柔坚定地拥抱。',
    sign = '— 永远偏爱你的朋友',
    isCover = false,
    isFloor = false
  } = opts;

  const cvs = document.createElement('canvas');
  cvs.width = 1024; cvs.height = 1024;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // 细腻 350g 棉纸纤维肌理
  ctx.fillStyle = 'rgba(90, 72, 52, 0.024)';
  for (let i = 0; i < 1600; i++) {
    ctx.fillRect((i * 197) % 1024, (i * 353) % 1024, 2 + (i % 2), 1);
  }

  // 法式双层烫金细框（严格远离折痕边 76px）
  ctx.strokeStyle = foil;
  ctx.lineWidth = isCover ? 4 : 2.5;
  ctx.strokeRect(64, 64, 896, 868);
  ctx.strokeStyle = foil + '66';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(84, 84, 856, 828);

  // 四角微雕细线花角
  ctx.strokeStyle = foil;
  ctx.lineWidth = 2;
  [[64, 64, 1, 1], [960, 64, -1, 1], [64, 932, 1, -1], [960, 932, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x + sx * 34, y + sy * 10);
    ctx.lineTo(x + sx * 10, y + sy * 10);
    ctx.lineTo(x + sx * 10, y + sy * 34);
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  if (isFloor) {
    ctx.fillStyle = foil;
    ctx.font = '600 20px Georgia, serif';
    ctx.fillText('350GSM HANDCRAFTED POP-UP CARD', 512, 875);
  } else if (isCover) {
    ctx.save();
    ctx.translate(512, 350);
    ctx.strokeStyle = foil;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = foil;
    ctx.font = 'italic 700 62px Georgia, "Songti SC", serif';
    ctx.fillText('✦', 0, 22);
    ctx.restore();

    ctx.fillStyle = foil;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(kicker, 512, 520);
    ctx.fillStyle = ink;
    ctx.font = '700 58px Georgia, "Songti SC", serif';
    ctx.fillText(title, 512, 608, 780);
    ctx.fillStyle = ink + 'AA';
    ctx.font = '500 29px "PingFang SC", "Songti SC", serif';
    ctx.fillText(toLine, 512, 684, 760);
    ctx.fillStyle = foil;
    ctx.font = '500 22px "PingFang SC", sans-serif';
    ctx.fillText('轻触「展开薄纸卡片」开启 3D 纸上惊喜', 512, 825);
  } else {
    // 内页立面：信息集中排版于上半安全留白区（y=130..500），避免被下方 3D 立体主景遮挡！
    ctx.fillStyle = foil;
    ctx.font = '600 20px Georgia, serif';
    ctx.fillText(kicker, 512, 134);

    ctx.fillStyle = ink;
    ctx.font = '700 54px Georgia, "Songti SC", serif';
    ctx.fillText(title, 512, 214, 780);

    ctx.fillStyle = foil;
    ctx.font = '600 28px "PingFang SC", "Songti SC", serif';
    ctx.fillText(toLine, 512, 276, 760);

    ctx.strokeStyle = foil + '88';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(392, 306); ctx.lineTo(632, 306); ctx.stroke();

    ctx.fillStyle = ink + 'D8';
    ctx.font = '500 25px "PingFang SC", "Songti SC", sans-serif';
    const chars = Array.from(String(body || ''));
    let line = '', y = 356, lines = 0;
    for (const ch of chars) {
      if (ch === '\n' || (ctx.measureText(line + ch).width > 710 && line)) {
        ctx.fillText(line, 512, y);
        y += 40; lines++; line = ch === '\n' ? '' : ch;
        if (lines >= 3) break;
      } else line += ch;
    }
    if (line && lines < 3) ctx.fillText(line, 512, y);

    ctx.fillStyle = foil;
    ctx.font = 'italic 600 24px Georgia, "Songti SC", serif';
    ctx.fillText(sign, 512, 496, 720);
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function makeBagFrontTexture(pal, title, toLine) {
  const cvs = document.createElement('canvas');
  cvs.width = 768; cvs.height = 1024;
  const ctx = cvs.getContext('2d');
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, 768, 1024);

  ctx.fillStyle = 'rgba(0,0,0,0.020)';
  for (let i = 0; i < 1200; i++) {
    ctx.fillRect((i * 151) % 768, (i * 271) % 1024, 3, 1);
  }

  ctx.strokeStyle = pal.foil;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 86, 656, 852);

  ctx.textAlign = 'center';
  ctx.fillStyle = pal.foil;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('MAISON DU PAPIER · BOUTIQUE', 384, 386);

  ctx.strokeStyle = pal.foil;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(274, 418); ctx.lineTo(494, 418); ctx.stroke();

  ctx.fillStyle = pal.ink;
  ctx.font = '700 46px Georgia, "Songti SC", serif';
  ctx.fillText(title || 'Happy Birthday', 384, 492, 580);

  ctx.fillStyle = pal.ink + 'AA';
  ctx.font = '500 26px "PingFang SC", "Songti SC", serif';
  ctx.fillText(toLine || '致 亲爱的你', 384, 558, 560);

  ctx.fillStyle = pal.foil;
  ctx.font = 'italic 600 24px Georgia, serif';
  ctx.fillText('✦  LIMITED GIFT EDITION  ✦', 384, 845);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ============================================================
// 四套高定 3D 微缩主景（严格收束于卡片与礼盒安全边界内！）
// ============================================================
function buildCakePopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  const doily = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.04, 20), flatMat(0xe7c375, { metalness: 0.45, roughness: 0.35 }));
  doily.position.y = 0.02; grp.add(doily);

  const tiers = [
    { r: 0.86, h: 0.40, y: 0.24, col: 0xfff8ee, drip: 0xf4b6c4 },
    { r: 0.64, h: 0.36, y: 0.62, col: 0xfbe5ea, drip: 0xfff9f2 },
    { r: 0.42, h: 0.32, y: 0.96, col: 0xfff8ee, drip: 0xf4b6c4 }
  ];
  tiers.forEach((tr) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r * 1.02, tr.h, 16), flatMat(tr.col, { roughness: 0.72 }));
    body.position.y = tr.y; grp.add(body);
    const pearlCount = Math.max(8, Math.round(tr.r * 16));
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), flatMat(tr.drip));
      p.position.set(Math.cos(a) * (tr.r - 0.02), tr.y + tr.h / 2, Math.sin(a) * (tr.r - 0.02));
      grp.add(p);
    }
  });

  const berryMat = flatMat(0xd94348, { roughness: 0.42 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 6), berryMat);
    st.rotation.x = Math.PI;
    st.position.set(Math.cos(a) * 0.30, 1.18, Math.sin(a) * 0.30);
    grp.add(st);
  }

  const candleCols = [0xf29cb0, 0x9ac9d8, 0xf4c96b, 0xc3a8de, 0xf29cb0];
  [[0, 0], [-0.15, 0.12], [0.15, 0.12], [-0.12, -0.15], [0.12, -0.15]].forEach(([cx, cz], idx) => {
    const h = idx === 0 ? 0.34 : 0.26;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, h, 8), flatMat(candleCols[idx]));
    c.position.set(cx, 1.12 + h / 2, cz); grp.add(c);
    const fl = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.048, 0),
      flatMat(0xffdf7a, { emissive: 0xff9d2e, emissiveIntensity: 0.98 })
    );
    fl.scale.set(0.75, 1.42, 0.75);
    fl.position.set(cx, 1.12 + h + 0.06, cz);
    grp.add(fl);
    anim.flames.push({ mesh: fl, phase: idx * 1.4 });
  });

  // 柔和马卡龙小气球（紧凑贴近蛋糕，不越出礼盒与薄卡宽度！）
  const balCols = [0xf4a9b8, 0xf6d57a, 0xa2d4cf, 0xd4b8e8];
  [[-0.98, 1.24, -0.25], [-0.76, 1.46, -0.36], [0.96, 1.28, -0.26], [0.74, 1.48, -0.35]].forEach(([bx, by, bz], i) => {
    const bGrp = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), flatMat(balCols[i], { roughness: 0.45 }));
    orb.scale.set(0.95, 1.15, 0.95); bGrp.add(orb);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, by - 0.10, 4), flatMat(0xd4b26e));
    str.position.y = -(by - 0.10) / 2; bGrp.add(str);
    bGrp.position.set(bx, by, bz);
    grp.add(bGrp);
    anim.balloons.push({ grp: bGrp, baseY: by, phase: i * 1.3 });
  });

  return { grp, anim };
}

function buildBouquetPopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  const wrapMat = flatMat(0xf4ead8, { roughness: 0.85, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.22, 12, 1, true), wrapMat);
  cone.rotation.x = Math.PI; cone.position.set(0, 0.68, -0.05); grp.add(cone);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 6, 12), flatMat(0xc76478));
  bow.rotation.x = Math.PI / 2; bow.position.set(0, 0.36, -0.05); grp.add(bow);

  const roseCols = [0xf2a4b6, 0xf8cbd5, 0xfae1a8, 0xd4b8e3, 0xe87b92, 0xfef5ed];
  const leafMat = flatMat(0x6b9a76);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.25;
    const rad = i < 6 ? 0.24 : 0.54;
    const fy = i < 6 ? 1.38 + (i % 2) * 0.08 : 1.16 + (i % 3) * 0.08;
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 + (i % 3) * 0.025, 0), flatMat(roseCols[i % roseCols.length]));
    fl.position.set(Math.cos(a) * rad, fy, Math.sin(a) * rad * 0.85 - 0.05);
    grp.add(fl);
    if (i % 2 === 0) {
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 4), leafMat);
      lf.position.set(Math.cos(a) * (rad + 0.14), fy - 0.10, Math.sin(a) * (rad + 0.14) - 0.05);
      lf.rotation.z = -Math.cos(a) * 0.7;
      grp.add(lf);
    }
  }

  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), flatMat(0xffe594, { emissive: 0xffbd42, emissiveIntensity: 0.9 }));
    const a = (i / 8) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 0.96, 1.02 + (i % 3) * 0.22, Math.sin(a) * 0.72);
    grp.add(sp);
    anim.balloons.push({ grp: sp, baseY: sp.position.y, phase: i * 0.9 });
  }
  return { grp, anim };
}

function buildGlasshousePopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  const goldFrame = flatMat(0xcfa563, { roughness: 0.38, metalness: 0.45 });
  const glassMat = flatMat(0xe5f4f0, { roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.42 });
  const roseCols = [0xf2a5b7, 0xf8cfd7, 0xf7d88b, 0xe8869d];

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.02, 0.09, 8), flatMat(0xf0e9dc));
  plinth.position.y = 0.045; grp.add(plinth);
  const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.80, 8), glassMat);
  glassCore.position.y = 0.48; grp.add(glassCore);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.74, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  dome.position.y = 0.88; grp.add(dome);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.84, 6), goldFrame);
    col.position.set(Math.cos(a) * 0.74, 0.48, Math.sin(a) * 0.74); grp.add(col);
  }
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.028, 6, 16), goldFrame);
  ringTop.rotation.x = Math.PI / 2; ringTop.position.y = 0.88; grp.add(ringTop);

  [-0.96, 0.96].forEach(wx => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.58), glassMat);
    wing.position.set(wx, 0.36, -0.04); grp.add(wing);
    const wRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.48, 8, 1, false, 0, Math.PI), goldFrame);
    wRoof.rotation.z = Math.PI / 2; wRoof.position.set(wx, 0.65, -0.04); grp.add(wRoof);
  });

  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), flatMat(0xffe08a, { emissive: 0xffa834, emissiveIntensity: 0.95 }));
  lamp.position.y = 0.96; grp.add(lamp);
  anim.flames.push({ mesh: lamp, phase: 0 });

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), flatMat(roseCols[i % roseCols.length]));
    fl.position.set(Math.cos(a) * 1.02, 0.16 + (i % 2) * 0.06, Math.sin(a) * 0.80);
    grp.add(fl);
  }
  return { grp, anim };
}

// 精雕升级版：纸雕花灯祝福拱门花园（彻底告别旧版单薄灰拱与尖刺！）
function buildFireworkPopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  const gold = flatMat(0xe5ba58, { metalness: 0.52, roughness: 0.30 });
  const blush = flatMat(0xf4b6c4, { roughness: 0.68 });
  const ivory = flatMat(0xfff8ec, { roughness: 0.72 });
  const lanternGlow = flatMat(0xffdf8e, { emissive: 0xffa838, emissiveIntensity: 0.88 });
  const sage = flatMat(0x7ca684, { roughness: 0.76 });

  // 双级圆弧台阶花坛底座
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.15, 0.10, 14), ivory);
  step1.position.y = 0.05; grp.add(step1);
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.10, 14), flatMat(0xf5ead8));
  step2.position.y = 0.14; grp.add(step2);

  // 双层雕花金边繁花拱门 + 5 盏悬垂暖光小宫灯
  const archOuter = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 8, 22, Math.PI), ivory);
  archOuter.position.set(0, 0.18, -0.14); grp.add(archOuter);
  const archGold = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 6, 20, Math.PI), gold);
  archGold.position.set(0, 0.18, -0.14); grp.add(archGold);

  // 拱门缠绕繁花簇
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), i % 2 ? blush : flatMat(0xfae0a4));
    f.position.set(Math.cos(a) * 0.92, 0.18 + Math.sin(a) * 0.92, -0.10);
    grp.add(f);
    if (i % 2 === 0) {
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), sage);
      lf.position.set(Math.cos(a) * 1.02, 0.18 + Math.sin(a) * 1.02, -0.12);
      grp.add(lf);
    }
  }

  // 5 盏轻摇暖光祈愿纸灯笼 + 居中金色微缩许愿礼盒
  [-0.58, -0.28, 0, 0.28, 0.58].forEach((lx, idx) => {
    const ly = 0.18 + Math.sqrt(Math.max(0.04, 0.82 * 0.82 - lx * lx)) - 0.14;
    const lan = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 1), lanternGlow);
    lan.scale.set(0.9, 1.2, 0.9);
    lan.position.set(lx, ly, -0.10);
    grp.add(lan);
    anim.flames.push({ mesh: lan, phase: idx * 1.1 });
  });

  // 居中叠放小礼物盒与升空星光小灯笼
  const miniBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.46), blush);
  miniBox.position.set(0, 0.37, 0.08); grp.add(miniBox);
  const miniRib = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.08), gold);
  miniRib.position.set(0, 0.37, 0.08); grp.add(miniRib);

  [[-0.65, 1.32, 0.12], [0.68, 1.26, 0.10], [0, 1.48, 0.05]].forEach(([sx, sy, sz], i) => {
    const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), i === 1 ? blush : lanternGlow);
    orb.scale.set(0.9, 1.18, 0.9);
    orb.position.set(sx, sy, sz);
    grp.add(orb);
    anim.balloons.push({ grp: orb, baseY: sy, phase: i * 1.5 });
  });

  return { grp, anim };
}

function buildCenterpieceByTheme(theme) {
  if (theme === 'floral_bouquet') return buildBouquetPopupCenterpiece();
  if (theme === 'glasshouse_vow') return buildGlasshousePopupCenterpiece();
  if (theme === 'firework_wish') return buildFireworkPopupCenterpiece();
  if (theme && theme.startsWith('cake_')) return buildBirthdayCakeById(theme);
  return buildBirthdayCakeById('cake_01_strawberry');
}

// ============================================================
// 主挂载引擎：thincard / giftbox / carrierbag 三大形态零穿模精雕
// ============================================================
export function mountThinGiftSuite3D(container, initialOpts = {}) {
  let state = {
    mode: initialOpts.mode || 'thincard',
    theme: initialOpts.theme || 'birthday_cake',
    palette: initialOpts.palette || 'jomalone',
    title: initialOpts.title || 'Happy Birthday',
    toLine: initialOpts.toLine || '致 亲爱的你',
    body: initialOpts.body || '愿你新的一岁，被鲜花、暖光与温柔坚定地拥抱，所有愿望都稳稳发芽。',
    sign: initialOpts.sign || '— 永远偏爱你的朋友',
    isOpen: initialOpts.isOpen ?? true
  };

  container.innerHTML = '';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8f4ec);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const cam = { yaw: 0.30, pitch: 0.40, dist: 9.2, targetYaw: 0.30, targetPitch: 0.40, targetDist: 9.2, autoOrbit: false };

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;cursor:grab;';
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xfffef8, 0xe4d9c8, 0.96));
  const sun = new THREE.DirectionalLight(0xfff5e2, 1.48);
  sun.position.set(5.2, 8.6, 5.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -5.5; sun.shadow.camera.right = 5.5;
  sun.shadow.camera.top = 5.5; sun.shadow.camera.bottom = -5.5;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xf0f6ff, 0.44);
  fill.position.set(-5.0, 4.2, -4.0);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.ShadowMaterial({ opacity: 0.13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  let openVal = state.isOpen ? 1 : 0;
  let disposables = [];
  let activeRefs = {};

  function clearStage() {
    while (stageRoot.children.length) {
      const c = stageRoot.children[0];
      stageRoot.remove(c);
      c.traverse(n => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          if (Array.isArray(n.material)) n.material.forEach(m => m.dispose());
          else n.material.dispose();
        }
      });
    }
    disposables.forEach(d => d?.dispose?.());
    disposables = [];
    activeRefs = {};
  }

  // ----- 模式 1：350g 纤薄棉纸对折立体贺卡（100% 修正正反面与文字方向！） -----
  function buildThinCardScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();
    const cardW = 4.4, cardD = 3.2, thin = 0.024;

    const paperEdgeMat = flatMat(pal.paperHex, { roughness: 0.88 });
    const innerTex = makeCottonPaperTexture({
      bg: pal.inner, foil: pal.foil, ink: pal.ink,
      title: state.title, toLine: state.toLine, body: state.body, sign: state.sign, isCover: false
    });
    const coverTex = makeCottonPaperTexture({
      bg: pal.paper, foil: pal.foil, ink: pal.ink,
      title: state.title, toLine: state.toLine, isCover: true
    });
    const floorTex = makeCottonPaperTexture({
      bg: pal.inner, foil: pal.foil, ink: pal.ink, isFloor: true
    });
    disposables.push(innerTex, coverTex, floorTex);

    const innerMat = new THREE.MeshStandardMaterial({ map: innerTex, roughness: 0.84 });
    const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.78 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.88 });

    // 底部平放薄卡页（独立贴图面片确保正向）
    const baseBody = new THREE.Mesh(new THREE.BoxGeometry(cardW, thin, cardD), paperEdgeMat);
    baseBody.position.set(0, thin / 2, cardD / 2);
    baseBody.castShadow = true; baseBody.receiveShadow = true;
    grp.add(baseBody);

    const baseDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.01, cardD - 0.01), floorMat);
    baseDecal.rotation.x = -Math.PI / 2;
    baseDecal.position.set(0, thin + 0.002, cardD / 2);
    baseDecal.receiveShadow = true;
    grp.add(baseDecal);

    // 精准中缝压痕细线
    const crease = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, cardW, 6), flatMat(pal.foilHex, { roughness: 0.45 }));
    crease.rotation.z = Math.PI / 2;
    crease.position.set(0, thin + 0.004, 0);
    grp.add(crease);

    // 背后挺立薄卡片页（双独立贴图面片：合上朝上正向显示封面，展开 105° 朝前正向显示内页寄语！）
    const backPivot = new THREE.Group();
    backPivot.position.set(0, thin, 0);

    const backBody = new THREE.Mesh(new THREE.BoxGeometry(cardW, thin, cardD), paperEdgeMat);
    backBody.position.set(0, thin / 2, cardD / 2);
    backBody.castShadow = true; backBody.receiveShadow = true;
    backPivot.add(backBody);

    // 合上时朝上（+Y）的烫金封面面片
    const coverDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.01, cardD - 0.01), coverMat);
    coverDecal.rotation.x = -Math.PI / 2;
    coverDecal.position.set(0, thin + 0.002, cardD / 2);
    coverDecal.receiveShadow = true;
    backPivot.add(coverDecal);

    // 展开 -105° 时朝向观众（+Z）的内页祝福面片（数学证明 rotation.x = +Math.PI/2 → 展开后 100% 正向！）
    const innerDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.01, cardD - 0.01), innerMat);
    innerDecal.rotation.x = Math.PI / 2;
    innerDecal.position.set(0, -0.002, cardD / 2);
    innerDecal.receiveShadow = true;
    backPivot.add(innerDecal);

    grp.add(backPivot);

    // 3D 立体主景（位于薄卡前方安全区，合上前彻底收拢消失，100% 零穿模）
    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.position.set(0, thin + 0.01, cardD * 0.48);
    cp.grp.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    grp.add(cp.grp);

    grp.position.set(0, 0, -cardD * 0.42);
    stageRoot.add(grp);
    activeRefs = { mode: 'thincard', backPivot, centerpiece: cp.grp, anim: cp.anim };
  }

  // ----- 模式 2：奢牌丝带天地盖礼品盒（外墙贴附丝带 + 二段式零穿模开合！） -----
  function buildGiftBoxScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();

    const boxMat = flatMat(pal.paperHex, { roughness: 0.72 });
    const innerMat = flatMat(pal.innerHex, { roughness: 0.88 });
    const ribMat = flatMat(pal.ribbonHex, { roughness: 0.42, metalness: 0.12 });
    const foilMat = flatMat(pal.foilHex, { roughness: 0.30, metalness: 0.56 });

    // 空心厚壁礼盒底身（内部 100% 空心纯净，绝无任何丝带穿模！）
    const w = 3.1, h = 1.46, d = 3.1, wall = 0.12;
    const baseBottom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), boxMat);
    baseBottom.position.y = 0.06; grp.add(baseBottom);
    const wF = new THREE.Mesh(new THREE.BoxGeometry(w, h, wall), boxMat); wF.position.set(0, h / 2, d / 2 - wall / 2); grp.add(wF);
    const wB = wF.clone(); wB.position.z = -(d / 2 - wall / 2); grp.add(wB);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(wall, h, d - wall * 2), boxMat); wL.position.set(-(w / 2 - wall / 2), h / 2, 0); grp.add(wL);
    const wR = wL.clone(); wR.position.x = w / 2 - wall / 2; grp.add(wR);

    // 盒内柔绒承托垫
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(w - 0.30, 0.18, d - 0.30), innerMat);
    cushion.position.y = 0.21; grp.add(cushion);

    // 4 条极薄贴附外墙的立面丝带（绝不穿过空心盒内部！）
    const ribW = 0.28, ribT = 0.022;
    const rF = new THREE.Mesh(new THREE.BoxGeometry(ribW, h - 0.02, ribT), ribMat);
    rF.position.set(0, h / 2, d / 2 + ribT / 2); grp.add(rF);
    const rB = rF.clone(); rB.position.z = -(d / 2 + ribT / 2); grp.add(rB);
    const rL = new THREE.Mesh(new THREE.BoxGeometry(ribT, h - 0.02, ribW), ribMat);
    rL.position.set(-(w / 2 + ribT / 2), h / 2, 0); grp.add(rL);
    const rR = rL.clone(); rR.position.x = w / 2 + ribT / 2; grp.add(rR);

    // 独立天地盖盒盖 + 正向烫金顶标 + 外贴丝带与双耳蝴蝶结
    const lidGrp = new THREE.Group();
    const lw = w + 0.18, lh = 0.38, ld = d + 0.18;
    const lidTopTex = makeCottonPaperTexture({
      bg: pal.paper, foil: pal.foil, ink: pal.ink,
      title: state.title, toLine: state.toLine, isCover: true
    });
    disposables.push(lidTopTex);
    const lidTopMat = new THREE.MeshStandardMaterial({ map: lidTopTex, roughness: 0.72 });

    const lidSlab = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.09, ld), boxMat);
    lidSlab.position.y = lh - 0.045; lidGrp.add(lidSlab);
    const lidDecal = new THREE.Mesh(new THREE.PlaneGeometry(lw - 0.02, ld - 0.02), lidTopMat);
    lidDecal.rotation.x = -Math.PI / 2;
    lidDecal.position.y = lh + 0.002; lidGrp.add(lidDecal);

    const lF = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, 0.08), boxMat); lF.position.set(0, lh / 2, ld / 2 - 0.04); lidGrp.add(lF);
    const lB = lF.clone(); lB.position.z = -(ld / 2 - 0.04); lidGrp.add(lB);
    const lL = new THREE.Mesh(new THREE.BoxGeometry(0.08, lh, ld), boxMat); lL.position.set(-(lw / 2 - 0.04), lh / 2, 0); lidGrp.add(lL);
    const lR = lL.clone(); lR.position.x = lw / 2 - 0.04; lidGrp.add(lR);

    // 盒盖顶部与四边薄丝带 + 手打蝴蝶结
    const bowGrp = new THREE.Group();
    const topRibA = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.03, 0.022, ribW), ribMat); topRibA.position.y = lh + 0.014; bowGrp.add(topRibA);
    const topRibB = new THREE.Mesh(new THREE.BoxGeometry(ribW, 0.022, ld + 0.03), ribMat); topRibB.position.y = lh + 0.014; bowGrp.add(topRibB);
    const lrF = new THREE.Mesh(new THREE.BoxGeometry(ribW, lh, ribT), ribMat); lrF.position.set(0, lh / 2, ld / 2 + ribT / 2); bowGrp.add(lrF);
    const lrB = lrF.clone(); lrB.position.z = -(ld / 2 + ribT / 2); bowGrp.add(lrB);
    const lrL = new THREE.Mesh(new THREE.BoxGeometry(ribT, lh, ribW), ribMat); lrL.position.set(-(lw / 2 + ribT / 2), lh / 2, 0); bowGrp.add(lrL);
    const lrR = lrL.clone(); lrR.position.x = lw / 2 + ribT / 2; bowGrp.add(lrR);

    const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), ribMat);
    knot.position.set(0, lh + 0.08, 0); bowGrp.add(knot);
    [0.45, -0.45, 2.65, -2.65].forEach(ang => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.070, 6, 14), ribMat);
      loop.scale.set(1.22, 0.70, 0.62);
      loop.position.set(Math.cos(ang) * 0.32, lh + 0.16, Math.sin(ang) * 0.32);
      loop.rotation.y = -ang; loop.rotation.z = 0.22;
      bowGrp.add(loop);
    });
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12), foilMat);
    seal.position.set(0, lh + 0.16, 0); bowGrp.add(seal);
    lidGrp.add(bowGrp);
    grp.add(lidGrp);

    // 盒内主礼（严格在盒盖完全移开后才升起；合盖前彻底收拢消失，0 穿模！）
    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.position.set(0, 0.32, 0);
    grp.add(cp.grp);

    grp.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    stageRoot.add(grp);
    activeRefs = { mode: 'giftbox', lidGrp, bowGrp, centerpiece: cp.grp, anim: cp.anim, baseH: h };
  }

  // ----- 模式 3：精品风琴侧折手提打包袋（柔和弧面雾面拷贝纸，彻底淘汰尖刺锥！） -----
  function buildCarrierBagScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();

    const bagW = 2.85, bagH = 3.20, bagD = 1.38;
    const paperMat = flatMat(pal.paperHex, { roughness: 0.78 });
    const gussetDark = flatMat(new THREE.Color(pal.paperHex).multiplyScalar(0.90).getHex(), { roughness: 0.82 });
    const foilMat = flatMat(pal.foilHex, { roughness: 0.28, metalness: 0.62 });
    const ropeMat = flatMat(pal.ribbonHex, { roughness: 0.76 });
    const tissueMat = flatMat(pal.tissue, { roughness: 0.88, flatShading: false, transparent: true, opacity: 0.82, side: THREE.DoubleSide });

    const frontTex = makeBagFrontTexture(pal, state.title, state.toLine);
    disposables.push(frontTex);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78 });

    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, bagH, 0.06), [paperMat, paperMat, paperMat, paperMat, frontMat, paperMat]);
    frontPanel.position.set(0, bagH / 2, bagD / 2); grp.add(frontPanel);
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, bagH, 0.06), [paperMat, paperMat, paperMat, paperMat, paperMat, frontMat]);
    backPanel.position.set(0, bagH / 2, -bagD / 2); grp.add(backPanel);
    const bottomPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, 0.08, bagD), paperMat);
    bottomPanel.position.set(0, 0.04, 0); grp.add(bottomPanel);

    // 真实内凹 V 形风琴侧折
    [-1, 1].forEach(side => {
      const sx = side * (bagW / 2);
      const foldDepth = 0.24;
      const wingLen = Math.hypot(bagD / 2, foldDepth);
      const ang = Math.atan2(foldDepth, bagD / 2);
      const gF = new THREE.Mesh(new THREE.BoxGeometry(0.04, bagH, wingLen), gussetDark);
      gF.position.set(sx - side * (foldDepth / 2), bagH / 2, bagD / 4);
      gF.rotation.y = side * ang; grp.add(gF);
      const gB = new THREE.Mesh(new THREE.BoxGeometry(0.04, bagH, wingLen), gussetDark);
      gB.position.set(sx - side * (foldDepth / 2), bagH / 2, -bagD / 4);
      gB.rotation.y = -side * ang; grp.add(gB);
    });

    // 4 枚金属鸡眼扣 + 自然弧垂棉麻提绳
    [-bagD / 2 - 0.03, bagD / 2 + 0.03].forEach(rz => {
      [-0.64, 0.64].forEach(gx => {
        const grom = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 16), foilMat);
        grom.position.set(gx, bagH - 0.34, rz); grp.add(grom);
      });
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.046, 8, 22, Math.PI), ropeMat);
      handle.position.set(0, bagH - 0.34, rz); grp.add(handle);
    });

    // 垂挂火漆小吊牌
    const tagGrp = new THREE.Group();
    tagGrp.position.set(0.64, bagH - 0.34, bagD / 2 + 0.06);
    const tStr = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 4), foilMat);
    tStr.position.y = -0.28; tagGrp.add(tStr);
    const tCard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.02), flatMat(pal.innerHex));
    tCard.position.set(0.04, -0.78, 0.02); tCard.rotation.z = -0.14; tagGrp.add(tCard);
    const tWax = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10), foilMat);
    tWax.rotation.x = Math.PI / 2; tWax.position.set(0.04, -0.68, 0.04); tagGrp.add(tWax);
    grp.add(tagGrp);

    // 柔软圆润云朵弧面雾面拷贝纸（彻底取代尖锐三角锥！）
    const tissues = [];
    for (let i = 0; i < 6; i++) {
      const sheetGeo = new THREE.SphereGeometry(0.56, 12, 8, 0, Math.PI * 1.15, 0, Math.PI * 0.58);
      const ts = new THREE.Mesh(sheetGeo, tissueMat);
      ts.scale.set(1.15, 0.82, 0.42);
      ts.position.set(-0.88 + i * 0.35, bagH - 0.08, (i % 2 ? 0.14 : -0.14));
      ts.rotation.set((i % 2 ? 0.18 : -0.18), i * 0.52, (i - 2.5) * 0.16);
      grp.add(ts);
      tissues.push(ts);
    }

    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.position.set(0, 1.85, 0);
    grp.add(cp.grp);

    grp.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    stageRoot.add(grp);
    activeRefs = { mode: 'carrierbag', tagGrp, tissues, centerpiece: cp.grp, anim: cp.anim, bagH };
  }

  function rebuild() {
    clearStage();
    if (state.mode === 'giftbox') {
      buildGiftBoxScene();
      cam.targetDist = 10.2; cam.targetPitch = 0.46;
    } else if (state.mode === 'carrierbag') {
      buildCarrierBagScene();
      cam.targetDist = 11.4; cam.targetPitch = 0.28;
    } else {
      buildThinCardScene();
      cam.targetDist = 8.9; cam.targetPitch = 0.36;
    }
  }
  rebuild();

  const dom = renderer.domElement;
  let dragging = false, sx = 0, sy = 0;
  const onDown = (e) => { const p = e.touches ? e.touches[0] : e; dragging = true; sx = p.clientX; sy = p.clientY; dom.style.cursor = 'grabbing'; };
  const onMove = (e) => {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    cam.targetYaw -= (p.clientX - sx) * 0.0072;
    cam.targetPitch = Math.max(0.12, Math.min(1.12, cam.targetPitch + (p.clientY - sy) * 0.0055));
    sx = p.clientX; sy = p.clientY;
  };
  const onUp = () => { dragging = false; dom.style.cursor = 'grab'; };
  const onWheel = (e) => { e.preventDefault(); cam.targetDist = Math.max(6.2, Math.min(15.0, cam.targetDist + e.deltaY * 0.006)); };
  dom.addEventListener('mousedown', onDown); window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
  dom.addEventListener('touchstart', onDown, { passive: true }); window.addEventListener('touchmove', onMove, { passive: true }); window.addEventListener('touchend', onUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  function resize() {
    const w = Math.max(260, container.clientWidth || 520);
    const h = Math.max(280, container.clientHeight || 440);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(container);

  let rafId = 0, lastTs = performance.now();
  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now * 0.001;

    if (cam.autoOrbit && !dragging) cam.targetYaw += dt * 0.25;
    cam.yaw += (cam.targetYaw - cam.yaw) * 0.09;
    cam.pitch += (cam.targetPitch - cam.pitch) * 0.09;
    cam.dist += (cam.targetDist - cam.dist) * 0.09;

    const targetOpen = state.isOpen ? 1 : 0;
    openVal += (targetOpen - openVal) * 0.075;
    const ease = openVal * openVal * (3 - 2 * openVal);

    if (activeRefs.mode === 'thincard') {
      // 0 = 平盖成一张纤薄 350g 压纹封面卡片；1 = 背页优雅立起 105° 朝前正向展示内页寄语！
      activeRefs.backPivot.rotation.x = -ease * (Math.PI * 0.585);
      const popT = Math.max(0, Math.min(1, (openVal - 0.30) / 0.70));
      const popEase = popT * popT * (3 - 2 * popT);
      activeRefs.centerpiece.visible = popEase > 0.02;
      if (activeRefs.centerpiece.visible) {
        activeRefs.centerpiece.scale.set(0.45 + popEase * 0.55, Math.max(0.01, popEase), 0.45 + popEase * 0.55);
      }
    } else if (activeRefs.mode === 'giftbox') {
      // 严格三段式零穿模物理：
      //   0.00–0.22：解开/系回蝴蝶结丝带
      //   0.18–0.60：盒盖垂直高抬越过盒身、再优雅侧滑停靠在右侧桌面
      //   0.56–1.00：只有盒盖完全滑离上方后，主礼才从盒内柔绒托盘优雅升起！（合盖时主礼先完全收拢，绝不撞盖穿模！）
      const bowFade = Math.max(0, 1 - openVal / 0.24);
      activeRefs.bowGrp.visible = bowFade > 0.03;
      activeRefs.bowGrp.scale.setScalar(0.55 + bowFade * 0.45);

      const lidT = Math.max(0, Math.min(1, (openVal - 0.16) / 0.46));
      const lEase = lidT * lidT * (3 - 2 * lidT);
      activeRefs.lidGrp.position.set(
        lEase * 3.45,
        (activeRefs.baseH - 0.10) * (1 - lEase) + Math.sin(lEase * Math.PI) * 1.35,
        -lEase * 0.35
      );
      activeRefs.lidGrp.rotation.z = -lEase * 0.10;

      const giftT = Math.max(0, Math.min(1, (openVal - 0.54) / 0.46));
      const gEase = giftT * giftT * (3 - 2 * giftT);
      activeRefs.centerpiece.visible = gEase > 0.02;
      if (activeRefs.centerpiece.visible) {
        activeRefs.centerpiece.position.y = 0.28 + gEase * 0.48;
        activeRefs.centerpiece.scale.set(0.55 + gEase * 0.33, Math.max(0.01, gEase * 0.88), 0.55 + gEase * 0.33);
      }
    } else if (activeRefs.mode === 'carrierbag') {
      activeRefs.tagGrp.rotation.z = Math.sin(t * 2.0) * 0.09;
      activeRefs.tissues.forEach((ts, i) => {
        ts.rotation.z = (i - 2.5) * (0.16 + ease * 0.14) + Math.sin(t * 1.5 + i) * 0.03;
      });
      const liftT = Math.max(0, Math.min(1, (openVal - 0.18) / 0.82));
      const lEase = liftT * liftT * (3 - 2 * liftT);
      activeRefs.centerpiece.visible = lEase > 0.03;
      if (activeRefs.centerpiece.visible) {
        activeRefs.centerpiece.position.y = 2.05 + lEase * 1.48;
        activeRefs.centerpiece.scale.setScalar(0.40 + lEase * 0.44);
      }
    }

    if (activeRefs.anim && activeRefs.centerpiece?.visible) {
      activeRefs.anim.flames?.forEach(f => {
        f.mesh.scale.set(0.78 + Math.sin(t * 11 + f.phase) * 0.08, 1.38 + Math.cos(t * 10 + f.phase) * 0.16, 0.78);
      });
      activeRefs.anim.balloons?.forEach(b => {
        b.grp.position.y = b.baseY + Math.sin(t * 2.1 + b.phase) * 0.07;
      });
    }

    const lookY = state.mode === 'carrierbag' ? 1.85 : 1.05;
    camera.position.set(
      Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      Math.sin(cam.pitch) * cam.dist + lookY * 0.45,
      Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist
    );
    camera.lookAt(0, lookY, 0);
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    update(patch = {}) {
      const needRebuild = ['mode', 'theme', 'palette', 'title', 'toLine', 'body', 'sign'].some(k => patch[k] !== undefined && patch[k] !== state[k]);
      state = { ...state, ...patch };
      if (needRebuild) rebuild();
    },
    toggleOpen() { state.isOpen = !state.isOpen; return state.isOpen; },
    setOpen(v) { state.isOpen = !!v; return state.isOpen; },
    toggleOrbit() { cam.autoOrbit = !cam.autoOrbit; return cam.autoOrbit; },
    resetView() { cam.targetYaw = 0.30; cam.targetPitch = state.mode === 'carrierbag' ? 0.28 : 0.40; },
    snapshotDataUrl() { return renderer.domElement.toDataURL('image/png'); },
    destroy() {
      cancelAnimationFrame(rafId); ro?.disconnect();
      dom.removeEventListener('mousedown', onDown); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp);
      dom.removeEventListener('touchstart', onDown); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onUp);
      dom.removeEventListener('wheel', onWheel);
      clearStage(); renderer.dispose();
    }
  };
}

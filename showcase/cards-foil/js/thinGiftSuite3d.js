// ============================================================
// THIN GIFT SUITE 3D · 高定 350g 纤薄棉纸对折贺卡 × 奢牌丝带礼盒 × 风琴手提打包袋引擎
// 遵循 C.R.A.F.T. 纸艺与奢侈品包装工程原则：
//   1. 薄纸对折贺卡（thincard）：彻底告别厚硬壳书本！底层是 0.022 极薄 350g 纯棉对折卡，
//      中央压痕清晰、烫金严格避让折痕 3mm，合上即一张纤薄压纹卡片，展开 108° 立起精雕立体景致。
//   2. 高定丝带礼盒（giftbox）：独立天地盖 + 十字缎带双耳蝴蝶结 + 三段式解带掀盖露出绒面内衬与主礼。
//   3. 风琴手提打包袋（carrierbag）：真实内凹 V 形风琴侧折 + 4 枚金属鸡眼扣 + 圆编棉麻提绳 +
//      袋口云朵雾面拷贝纸 + 垂挂火漆吊牌 + 提礼升出动画。
// ============================================================

import * as THREE from '../../vendor/three.module.js';

export const WRAP_PALETTES = {
  jomalone: {
    name: '奶油黑缎 · 经典静奢',
    paper: '#F6F0E3', paperHex: 0xf6f0e3,
    inner: '#FFFDF8', innerHex: 0xfffdf8,
    ribbon: '#221E1B', ribbonHex: 0x221e1b,
    foil: '#C29656', foilHex: 0xc29656,
    tissue: 0xfbf8f2,
    ink: '#241D18'
  },
  hermes: {
    name: '暖橘鎏金 · 炽热礼赞',
    paper: '#DF7A3B', paperHex: 0xdf7a3b,
    inner: '#FAF3E6', innerHex: 0xfaf3e6,
    ribbon: '#4A2C1D', ribbonHex: 0x4a2c1d,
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
    ribbon: '#9E4B61', ribbonHex: 0x9e4b61,
    foil: '#CFA062', foilHex: 0xcfa062,
    tissue: 0xfff7f9,
    ink: '#482430'
  }
};

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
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
    isCover = false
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

  // 法式双层烫金细框（严格远离底部折痕 72px，符合 350g 烫金避让折痕法则！）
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
  if (isCover) {
    // 封面极简盲压烫金徽章
    ctx.save();
    ctx.translate(512, 370);
    ctx.strokeStyle = foil;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = foil;
    ctx.font = 'italic 700 66px Georgia, "Songti SC", serif';
    ctx.fillText('✦', 0, 22);
    ctx.restore();

    ctx.fillStyle = foil;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(kicker, 512, 540);
    ctx.fillStyle = ink;
    ctx.font = '700 58px Georgia, "Songti SC", serif';
    ctx.fillText(title, 512, 624, 780);
    ctx.fillStyle = ink + '99';
    ctx.font = '500 28px "PingFang SC", "Songti SC", serif';
    ctx.fillText(toLine, 512, 694, 760);
    ctx.fillStyle = foil;
    ctx.font = '500 21px "PingFang SC", sans-serif';
    ctx.fillText('轻触「展开薄卡」开启 3D 纸上惊喜', 512, 835);
  } else {
    // 内页立面：上方优雅留白排版寄语，下方留出立体景致呼吸区
    ctx.fillStyle = foil;
    ctx.font = '600 21px Georgia, serif';
    ctx.fillText(kicker, 512, 148);

    ctx.fillStyle = ink;
    ctx.font = '700 56px Georgia, "Songti SC", serif';
    ctx.fillText(title, 512, 232, 780);

    ctx.fillStyle = foil;
    ctx.font = '600 30px "PingFang SC", "Songti SC", serif';
    ctx.fillText(toLine, 512, 304, 760);

    // 细金线分隔
    ctx.strokeStyle = foil + '88';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(392, 340); ctx.lineTo(632, 340); ctx.stroke();

    // 正文换行
    ctx.fillStyle = ink + 'D8';
    ctx.font = '500 27px "PingFang SC", "Songti SC", sans-serif';
    const chars = Array.from(String(body || ''));
    let line = '', y = 398, lines = 0;
    for (const ch of chars) {
      if (ch === '\n' || (ctx.measureText(line + ch).width > 710 && line)) {
        ctx.fillText(line, 512, y);
        y += 44; lines++; line = ch === '\n' ? '' : ch;
        if (lines >= 4) break;
      } else line += ch;
    }
    if (line && lines < 4) ctx.fillText(line, 512, y);

    ctx.fillStyle = foil;
    ctx.font = 'italic 600 26px Georgia, "Songti SC", serif';
    ctx.fillText(sign, 512, 594, 720);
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

  // 柔和亚麻细纹
  ctx.fillStyle = 'rgba(0,0,0,0.022)';
  for (let i = 0; i < 1200; i++) {
    ctx.fillRect((i * 151) % 768, (i * 271) % 1024, 3, 1);
  }

  // 奢牌极简居中烫金框与徽标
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
// 四套高定 3D 微缩薄卡主景（长在极薄 350g 棉纸折痕上！）
// ============================================================
function buildCakePopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  // 雕花蕾丝薄金蛋糕底托
  const doily = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.04, 18), flatMat(0xe7c375, { metalness: 0.45, roughness: 0.35 }));
  doily.position.y = 0.02; grp.add(doily);

  // 三层奶油樱粉裱花蛋糕
  const tiers = [
    { r: 0.96, h: 0.46, y: 0.27, col: 0xfff8ee, drip: 0xf4b6c4 },
    { r: 0.72, h: 0.42, y: 0.71, col: 0xfbe5ea, drip: 0xfff9f2 },
    { r: 0.48, h: 0.36, y: 1.10, col: 0xfff8ee, drip: 0xf4b6c4 }
  ];
  tiers.forEach((tr) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r * 1.02, tr.h, 16), flatMat(tr.col, { roughness: 0.72 }));
    body.position.y = tr.y; grp.add(body);
    // 顶部一圈圆润奶油挤花珠
    const pearlCount = Math.max(8, Math.round(tr.r * 16));
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.062, 0), flatMat(tr.drip));
      p.position.set(Math.cos(a) * (tr.r - 0.03), tr.y + tr.h / 2, Math.sin(a) * (tr.r - 0.03));
      grp.add(p);
    }
  });

  // 6 颗鲜红草莓与绿叶托
  const berryMat = flatMat(0xd94348, { roughness: 0.42 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.17, 6), berryMat);
    st.rotation.x = Math.PI;
    st.position.set(Math.cos(a) * 0.34, 1.36, Math.sin(a) * 0.34);
    grp.add(st);
  }

  // 5 支细金条纹生日蜡烛与跳动暖光火苗
  const candleCols = [0xf29cb0, 0x9ac9d8, 0xf4c96b, 0xc3a8de, 0xf29cb0];
  [[0, 0], [-0.18, 0.14], [0.18, 0.14], [-0.14, -0.18], [0.14, -0.18]].forEach(([cx, cz], idx) => {
    const h = idx === 0 ? 0.42 : 0.32;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, h, 8), flatMat(candleCols[idx]));
    c.position.set(cx, 1.28 + h / 2, cz); grp.add(c);
    const fl = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      flatMat(0xffdf7a, { emissive: 0xff9d2e, emissiveIntensity: 0.98 })
    );
    fl.scale.set(0.75, 1.45, 0.75);
    fl.position.set(cx, 1.28 + h + 0.07, cz);
    grp.add(fl);
    anim.flames.push({ mesh: fl, phase: idx * 1.4 });
  });

  // 两侧飘浮的马卡龙立体气球束
  const balCols = [0xf4a9b8, 0xf6d57a, 0xa2d4cf, 0xd4b8e8];
  [[-1.32, 1.48, -0.35], [-1.05, 1.78, -0.52], [1.28, 1.56, -0.38], [1.02, 1.82, -0.50]].forEach(([bx, by, bz], i) => {
    const bGrp = new THREE.Group();
    const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), flatMat(balCols[i], { roughness: 0.45 }));
    orb.scale.set(0.95, 1.15, 0.95); bGrp.add(orb);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, by - 0.12, 4), flatMat(0xd4b26e));
    str.position.y = -(by - 0.12) / 2; bGrp.add(str);
    bGrp.position.set(bx, by, bz);
    grp.add(bGrp);
    anim.balloons.push({ grp: bGrp, baseY: by, phase: i * 1.3 });
  });

  return { grp, anim };
}

function buildBouquetPopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  // 法式折纸扇形包装纸筒 + 丝带蝴蝶结
  const wrapMat = flatMat(0xf4ead8, { roughness: 0.85, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.38, 10, 1, true), wrapMat);
  cone.rotation.x = Math.PI; cone.position.set(0, 0.78, -0.05); grp.add(cone);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 6, 12), flatMat(0xc76478));
  bow.rotation.x = Math.PI / 2; bow.position.set(0, 0.42, -0.05); grp.add(bow);

  // 18 朵圆润低饱和玫瑰/绣球花球簇 + 尤加利绿叶
  const roseCols = [0xf2a4b6, 0xf8cbd5, 0xfae1a8, 0xd4b8e3, 0xe87b92, 0xfef5ed];
  const leafMat = flatMat(0x6b9a76);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.25;
    const rad = i < 6 ? 0.28 : 0.62;
    const fy = i < 6 ? 1.56 + (i % 2) * 0.10 : 1.32 + (i % 3) * 0.09;
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19 + (i % 3) * 0.03, 0), flatMat(roseCols[i % roseCols.length]));
    fl.position.set(Math.cos(a) * rad, fy, Math.sin(a) * rad * 0.88 - 0.05);
    grp.add(fl);
    if (i % 2 === 0) {
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 4), leafMat);
      lf.position.set(Math.cos(a) * (rad + 0.16), fy - 0.12, Math.sin(a) * (rad + 0.16) - 0.05);
      lf.rotation.z = -Math.cos(a) * 0.7;
      grp.add(lf);
    }
  }

  // 环绕微光萤火粒子
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), flatMat(0xffe594, { emissive: 0xffbd42, emissiveIntensity: 0.9 }));
    const a = (i / 8) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 1.15, 1.15 + (i % 3) * 0.28, Math.sin(a) * 0.85);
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

  // 石台与中央八角玻璃花亭
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.10, 8), flatMat(0xf0e9dc));
  plinth.position.y = 0.05; grp.add(plinth);
  const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.92, 8), glassMat);
  glassCore.position.y = 0.56; grp.add(glassCore);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  dome.position.y = 1.02; grp.add(dome);

  // 8 根香槟金立柱与穹顶金肋
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.96, 6), goldFrame);
    col.position.set(Math.cos(a) * 0.86, 0.56, Math.sin(a) * 0.86); grp.add(col);
  }
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.032, 6, 16), goldFrame);
  ringTop.rotation.x = Math.PI / 2; ringTop.position.y = 1.02; grp.add(ringTop);

  // 左右双翼小拱花廊
  [-1.12, 1.12].forEach(wx => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.68), glassMat);
    wing.position.set(wx, 0.42, -0.05); grp.add(wing);
    const wRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 8, 1, false, 0, Math.PI), goldFrame);
    wRoof.rotation.z = Math.PI / 2; wRoof.position.set(wx, 0.76, -0.05); grp.add(wRoof);
  });

  // 室内暖琥珀吊灯 + 环绕满园重瓣玫瑰
  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), flatMat(0xffe08a, { emissive: 0xffa834, emissiveIntensity: 0.95 }));
  lamp.position.y = 1.15; grp.add(lamp);
  anim.flames.push({ mesh: lamp, phase: 0 });

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), flatMat(roseCols[i % roseCols.length]));
    fl.position.set(Math.cos(a) * 1.18, 0.18 + (i % 2) * 0.08, Math.sin(a) * 0.92);
    grp.add(fl);
  }
  return { grp, anim };
}

function buildFireworkPopupCenterpiece() {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  const gold = flatMat(0xe8bd5c, { metalness: 0.58, roughness: 0.28, emissive: 0xb87e1e, emissiveIntensity: 0.25 });
  const coral = flatMat(0xf28c7d, { emissive: 0xd95645, emissiveIntensity: 0.22 });
  const ivory = flatMat(0xfff6e5);

  // 纸雕叠层拱门底景
  const archBase = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.075, 6, 18, Math.PI), ivory);
  archBase.position.set(0, 0.08, -0.32); grp.add(archBase);

  // 三朵放射状立体金箔纸雕烟花
  [[0, 1.38, -0.05, 0.58, gold], [-0.95, 1.12, -0.18, 0.42, coral], [0.95, 1.18, -0.18, 0.44, gold]].forEach(([fx, fy, fz, rad, mat], idx) => {
    const burst = new THREE.Group();
    burst.position.set(fx, fy, fz);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(rad * 0.26, 0), mat);
    burst.add(core);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, rad, 4), r % 2 ? mat : ivory);
      spike.position.set(Math.cos(a) * (rad * 0.55), Math.sin(a) * (rad * 0.55), (r % 3 - 1) * 0.08);
      spike.rotation.z = a - Math.PI / 2;
      burst.add(spike);
    }
    grp.add(burst);
    anim.balloons.push({ grp: burst, baseY: fy, phase: idx * 1.6, spin: true });
  });
  return { grp, anim };
}

function buildCenterpieceByTheme(theme) {
  if (theme === 'floral_bouquet') return buildBouquetPopupCenterpiece();
  if (theme === 'glasshouse_vow') return buildGlasshousePopupCenterpiece();
  if (theme === 'firework_wish') return buildFireworkPopupCenterpiece();
  return buildCakePopupCenterpiece();
}

// ============================================================
// 主挂载引擎：支持 thincard / giftbox / carrierbag 三大形态无缝切换
// ============================================================
export function mountThinGiftSuite3D(container, initialOpts = {}) {
  let state = {
    mode: initialOpts.mode || 'thincard',         // 'thincard' | 'giftbox' | 'carrierbag'
    theme: initialOpts.theme || 'birthday_cake',  // 'birthday_cake' | 'floral_bouquet' | 'glasshouse_vow' | 'firework_wish'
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
  const cam = { yaw: 0.34, pitch: 0.42, dist: 9.2, targetYaw: 0.34, targetPitch: 0.42, targetDist: 9.2, autoOrbit: false };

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

  // ----- 模式 1：350g 纤薄棉纸对折立体贺卡（非厚书本！） -----
  function buildThinCardScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();
    const cardW = 4.5, cardD = 3.25, thin = 0.024; // 真正极薄的 350g 棉纸卡厚度！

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
      bg: pal.inner, foil: pal.foil, ink: pal.ink,
      kicker: '350GSM COTTON POP-UP CARD', title: '', toLine: '', body: '', sign: '', isCover: false
    });
    disposables.push(innerTex, coverTex, floorTex);

    const innerMat = new THREE.MeshStandardMaterial({ map: innerTex, roughness: 0.86 });
    const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.78 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.88 });

    // 底部平放薄卡页（0.024 厚度，自带压痕阴影线）
    const baseSheet = new THREE.Mesh(
      new THREE.BoxGeometry(cardW, thin, cardD),
      [paperEdgeMat, paperEdgeMat, floorMat, paperEdgeMat, paperEdgeMat, paperEdgeMat]
    );
    baseSheet.position.set(0, thin / 2, cardD / 2);
    baseSheet.castShadow = true; baseSheet.receiveShadow = true;
    grp.add(baseSheet);

    // 精准中缝压痕细线（Debossed Crease Line）
    const crease = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, cardW, 6), flatMat(pal.foilHex, { roughness: 0.45 }));
    crease.rotation.z = Math.PI / 2;
    crease.position.set(0, thin + 0.004, 0);
    grp.add(crease);

    // 背后挺立的薄卡片页（绕 z=0 折痕轴从 0°(合上盖平) → 108°(高定立卡展示角) 优雅展开！）
    const backPivot = new THREE.Group();
    backPivot.position.set(0, thin, 0);
    // BoxGeometry +Y 面是内页寄语（展开后面向观众），-Y 面是合上后的烫金封面！
    const backSheet = new THREE.Mesh(
      new THREE.BoxGeometry(cardW, thin, cardD),
      [paperEdgeMat, paperEdgeMat, innerMat, coverMat, paperEdgeMat, paperEdgeMat]
    );
    // 注意：当 backPivot.rotation.x = 0 时，背页完全平盖在底页上方（z 从 0 到 +cardD）；
    // 当 backPivot.rotation.x = -Math.PI * 0.58 (-104°) 时，背页向后优雅立起 104°！
    backSheet.position.set(0, thin / 2, cardD / 2);
    backSheet.castShadow = true; backSheet.receiveShadow = true;
    backPivot.add(backSheet);
    grp.add(backPivot);

    // 3D 立体主景（长在薄卡折痕前方，合上时顺滑折平消失，100% 零穿模！）
    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.position.set(0, thin + 0.01, cardD * 0.46);
    cp.grp.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    grp.add(cp.grp);

    grp.position.set(0, 0, -cardD * 0.42);
    stageRoot.add(grp);
    activeRefs = { mode: 'thincard', backPivot, centerpiece: cp.grp, anim: cp.anim, cardD };
  }

  // ----- 模式 2：奢牌丝带天地盖礼品包装盒（三段式解带掀盖开盒！） -----
  function buildGiftBoxScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();

    const boxMat = flatMat(pal.paperHex, { roughness: 0.72 });
    const innerMat = flatMat(pal.innerHex, { roughness: 0.88 });
    const ribMat = flatMat(pal.ribbonHex, { roughness: 0.42, metalness: 0.12 });
    const foilMat = flatMat(pal.foilHex, { roughness: 0.30, metalness: 0.56 });

    // 空心厚壁礼盒底身（4 面外墙 + 底板 + 柔软天鹅绒内托）
    const w = 3.1, h = 1.42, d = 3.1, wall = 0.12;
    const baseBottom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), boxMat);
    baseBottom.position.y = 0.06; grp.add(baseBottom);
    const wF = new THREE.Mesh(new THREE.BoxGeometry(w, h, wall), boxMat); wF.position.set(0, h / 2, d / 2 - wall / 2); grp.add(wF);
    const wB = wF.clone(); wB.position.z = -(d / 2 - wall / 2); grp.add(wB);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(wall, h, d - wall * 2), boxMat); wL.position.set(-(w / 2 - wall / 2), h / 2, 0); grp.add(wL);
    const wR = wL.clone(); wR.position.x = w / 2 - wall / 2; grp.add(wR);

    // 盒内柔绒承托垫
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(w - 0.30, 0.24, d - 0.30), innerMat);
    cushion.position.y = 0.22; grp.add(cushion);

    // 盒身环绕丝带
    const baseRibA = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h - 0.04, 0.26), ribMat);
    baseRibA.position.y = h / 2; grp.add(baseRibA);
    const baseRibB = new THREE.Mesh(new THREE.BoxGeometry(0.26, h - 0.04, d + 0.04), ribMat);
    baseRibB.position.y = h / 2; grp.add(baseRibB);

    // 独立天地盖盒盖 + 烫金顶标 + 手打双耳丝带蝴蝶结
    const lidGrp = new THREE.Group();
    const lw = w + 0.16, lh = 0.38, ld = d + 0.16;
    const lidTopTex = makeCottonPaperTexture({
      bg: pal.paper, foil: pal.foil, ink: pal.ink,
      title: state.title, toLine: state.toLine, isCover: true
    });
    disposables.push(lidTopTex);
    const lidTopMat = new THREE.MeshStandardMaterial({ map: lidTopTex, roughness: 0.72 });
    const lidTop = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.10, ld), [boxMat, boxMat, lidTopMat, innerMat, boxMat, boxMat]);
    lidTop.position.y = lh - 0.05; lidGrp.add(lidTop);

    const lF = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, 0.09), boxMat); lF.position.set(0, lh / 2, ld / 2 - 0.045); lidGrp.add(lF);
    const lB = lF.clone(); lB.position.z = -(ld / 2 - 0.045); lidGrp.add(lB);
    const lL = new THREE.Mesh(new THREE.BoxGeometry(0.09, lh, ld), boxMat); lL.position.set(-(lw / 2 - 0.045), lh / 2, 0); lidGrp.add(lL);
    const lR = lL.clone(); lR.position.x = lw / 2 - 0.045; lidGrp.add(lR);

    // 盒盖十字缎带与手打立体蝴蝶结
    const bowGrp = new THREE.Group();
    const lrA = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.04, lh + 0.02, 0.26), ribMat); lrA.position.y = lh / 2; bowGrp.add(lrA);
    const lrB = new THREE.Mesh(new THREE.BoxGeometry(0.26, lh + 0.02, ld + 0.04), ribMat); lrB.position.y = lh / 2; bowGrp.add(lrB);
    const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), ribMat);
    knot.position.set(0, lh + 0.08, 0); bowGrp.add(knot);
    // 4 只饱满丝带耳环 + 2 条垂落燕尾带
    [0.45, -0.45, 2.65, -2.65].forEach(ang => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 6, 14), ribMat);
      loop.scale.set(1.25, 0.72, 0.65);
      loop.position.set(Math.cos(ang) * 0.34, lh + 0.16, Math.sin(ang) * 0.34);
      loop.rotation.y = -ang;
      loop.rotation.z = 0.22;
      bowGrp.add(loop);
    });
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), foilMat);
    seal.position.set(0, lh + 0.16, 0); bowGrp.add(seal);
    lidGrp.add(bowGrp);
    grp.add(lidGrp);

    // 礼盒内部珍藏的立体主礼（开盒时优雅升起展示！）
    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.scale.setScalar(0.84);
    cp.grp.position.set(0, 0.34, 0);
    grp.add(cp.grp);

    grp.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    stageRoot.add(grp);
    activeRefs = { mode: 'giftbox', lidGrp, bowGrp, centerpiece: cp.grp, anim: cp.anim, baseH: h };
  }

  // ----- 模式 3：精品风琴侧折手提打包袋（真实 V 形侧折 + 金属鸡眼扣 + 拷贝纸 + 火漆吊牌！） -----
  function buildCarrierBagScene() {
    const pal = WRAP_PALETTES[state.palette] || WRAP_PALETTES.jomalone;
    const grp = new THREE.Group();

    const bagW = 2.85, bagH = 3.25, bagD = 1.38;
    const paperMat = flatMat(pal.paperHex, { roughness: 0.78 });
    const gussetDark = flatMat(new THREE.Color(pal.paperHex).multiplyScalar(0.90).getHex(), { roughness: 0.82 });
    const foilMat = flatMat(pal.foilHex, { roughness: 0.28, metalness: 0.62 });
    const ropeMat = flatMat(pal.ribbonHex, { roughness: 0.76 });
    const tissueMat = flatMat(pal.tissue, { roughness: 0.85, transparent: true, opacity: 0.84, side: THREE.DoubleSide });

    const frontTex = makeBagFrontTexture(pal, state.title, state.toLine);
    disposables.push(frontTex);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78 });

    // 前后高定硬挺袋面（带双层翻口加固折边）
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, bagH, 0.06), [paperMat, paperMat, paperMat, paperMat, frontMat, paperMat]);
    frontPanel.position.set(0, bagH / 2, bagD / 2); grp.add(frontPanel);
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, bagH, 0.06), [paperMat, paperMat, paperMat, paperMat, paperMat, frontMat]);
    backPanel.position.set(0, bagH / 2, -bagD / 2); grp.add(backPanel);
    const bottomPanel = new THREE.Mesh(new THREE.BoxGeometry(bagW, 0.08, bagD), paperMat);
    bottomPanel.position.set(0, 0.04, 0); grp.add(bottomPanel);

    // 左右真实内凹 V 形风琴侧折（Gusseted Side Folds — 彻底告别呆板方盒！）
    [-1, 1].forEach(side => {
      const sx = side * (bagW / 2);
      const foldDepth = 0.24;
      const wingLen = Math.hypot(bagD / 2, foldDepth);
      const ang = Math.atan2(foldDepth, bagD / 2);
      const gF = new THREE.Mesh(new THREE.BoxGeometry(0.04, bagH, wingLen), gussetDark);
      gF.position.set(sx - side * (foldDepth / 2), bagH / 2, bagD / 4);
      gF.rotation.y = side * ang;
      grp.add(gF);
      const gB = new THREE.Mesh(new THREE.BoxGeometry(0.04, bagH, wingLen), gussetDark);
      gB.position.set(sx - side * (foldDepth / 2), bagH / 2, -bagD / 4);
      gB.rotation.y = -side * ang;
      grp.add(gB);
    });

    // 4 枚拉丝香槟金金属打孔鸡眼扣（Grommets）+ 前后自然弧垂圆编棉麻提绳
    [-bagD / 2 - 0.03, bagD / 2 + 0.03].forEach(rz => {
      [-0.64, 0.64].forEach(gx => {
        const grom = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 16), foilMat);
        grom.position.set(gx, bagH - 0.34, rz);
        grp.add(grom);
      });
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.046, 8, 22, Math.PI), ropeMat);
      handle.position.set(0, bagH - 0.34, rz);
      grp.add(handle);
    });

    // 右前侧垂挂的定制火漆烫金纸吊牌
    const tagGrp = new THREE.Group();
    tagGrp.position.set(0.64, bagH - 0.34, bagD / 2 + 0.06);
    const tStr = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 4), foilMat);
    tStr.position.y = -0.28; tagGrp.add(tStr);
    const tCard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.02), flatMat(pal.innerHex));
    tCard.position.set(0.04, -0.78, 0.02); tCard.rotation.z = -0.14; tagGrp.add(tCard);
    const tWax = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 10), foilMat);
    tWax.rotation.x = Math.PI / 2; tWax.position.set(0.04, -0.68, 0.04); tagGrp.add(tWax);
    grp.add(tagGrp);

    // 袋口探出的 5 片半透明雾面拷贝纸云朵褶皱（Cloud-Fold Tissue Paper）
    const tissues = [];
    for (let i = 0; i < 5; i++) {
      const ts = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.05, 5), tissueMat);
      ts.scale.set(1.15, 1, 0.38);
      ts.position.set(-0.92 + i * 0.46, bagH + 0.22, (i % 2 ? 0.14 : -0.14));
      ts.rotation.set((i % 2 ? 0.24 : -0.24), i * 0.4, (i - 2) * 0.18);
      grp.add(ts);
      tissues.push(ts);
    }

    // 从打包袋内缓缓升起展示的立体主礼（点击「取出礼物」升出袋口！）
    const cp = buildCenterpieceByTheme(state.theme);
    cp.grp.scale.setScalar(0.76);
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
      cam.targetDist = 9.8; cam.targetPitch = 0.46;
    } else if (state.mode === 'carrierbag') {
      buildCarrierBagScene();
      cam.targetDist = 11.2; cam.targetPitch = 0.28;
    } else {
      buildThinCardScene();
      cam.targetDist = 8.8; cam.targetPitch = 0.40;
    }
  }
  rebuild();

  // 指针交互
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
      // 0 = 完全平盖成一张极薄 350g 压纹卡片；1 = 背页优雅立起 105°、立体景致完全弹起！
      activeRefs.backPivot.rotation.x = -ease * (Math.PI * 0.585);
      const popT = Math.max(0, Math.min(1, (openVal - 0.26) / 0.74));
      const popEase = popT * popT * (3 - 2 * popT);
      activeRefs.centerpiece.visible = popEase > 0.02;
      if (activeRefs.centerpiece.visible) {
        activeRefs.centerpiece.scale.set(0.5 + popEase * 0.5, Math.max(0.01, popEase), 0.5 + popEase * 0.5);
      }
    } else if (activeRefs.mode === 'giftbox') {
      // 三段式奢牌开盒：0–0.32 解蝴蝶结丝带，0.25–1.0 盒盖垂直抬起并优雅侧滑停靠，主礼浮出！
      const bowFade = Math.max(0, 1 - openVal / 0.34);
      activeRefs.bowGrp.visible = bowFade > 0.03;
      activeRefs.bowGrp.scale.setScalar(0.5 + bowFade * 0.5);
      const lidT = Math.max(0, Math.min(1, (openVal - 0.18) / 0.82));
      const lEase = lidT * lidT * (3 - 2 * lidT);
      activeRefs.lidGrp.position.set(lEase * 2.55, (activeRefs.baseH - 0.12) * (1 - lEase) + Math.sin(lEase * Math.PI) * 1.15, -lEase * 0.55);
      activeRefs.lidGrp.rotation.z = -lEase * 0.18;
      activeRefs.centerpiece.visible = lEase > 0.12;
      activeRefs.centerpiece.position.y = 0.34 + lEase * 0.52;
      activeRefs.centerpiece.scale.setScalar(0.58 + lEase * 0.30);
    } else if (activeRefs.mode === 'carrierbag') {
      // 打包袋：袋口拷贝纸轻绽、火漆吊牌微摆、主礼缓缓升出袋口！
      activeRefs.tagGrp.rotation.z = Math.sin(t * 2.0) * 0.09;
      activeRefs.tissues.forEach((ts, i) => {
        ts.rotation.z = (i - 2) * (0.18 + ease * 0.16) + Math.sin(t * 1.5 + i) * 0.03;
      });
      activeRefs.centerpiece.visible = ease > 0.08;
      activeRefs.centerpiece.position.y = 1.65 + ease * 1.72;
      activeRefs.centerpiece.scale.setScalar(0.45 + ease * 0.42);
    }

    // 立体主景鲜活微动效
    if (activeRefs.anim && activeRefs.centerpiece?.visible) {
      activeRefs.anim.flames?.forEach(f => {
        f.mesh.scale.set(0.75 + Math.sin(t * 11 + f.phase) * 0.09, 1.42 + Math.cos(t * 10 + f.phase) * 0.18, 0.75);
      });
      activeRefs.anim.balloons?.forEach(b => {
        b.grp.position.y = b.baseY + Math.sin(t * 2.1 + b.phase) * 0.08;
        if (b.spin) b.grp.rotation.z = t * 0.55 + b.phase;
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
    resetView() { cam.targetYaw = 0.34; cam.targetPitch = state.mode === 'carrierbag' ? 0.28 : 0.42; },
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

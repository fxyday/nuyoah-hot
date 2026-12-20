// ============================================================
// DIORAMAS INFANT v3 · C.R.A.F.T. 1:1 封面级精雕（0–1 岁 · Lv.1 童真零黑色 4 册）
// 严守永久色彩红线：零纯黑、零压抑深色！100% 对齐 cover-infant-01~04.jpg 设计图：
//   00A · infant_sun_moon    暖木云朵太阳月亮床铃（4层褶皱花瓣底盘 + 左侧弯木单臂 + 微笑太阳/弯月/折纸云/五角星）
//   00B · infant_whale       晴空蓝微笑小鲸鱼喷水（4层手风琴褶皱海浪环 + 微笑折面小鲸鱼 + 粉黄弧线喷泉水滴簇）
//   00C · infant_ladybug     嫩叶樱桃红小瓢虫（折面叶脉大嫩叶 + 左右两株立体白雏菊 + 6足微笑红瓢虫）
//   00D · infant_bear_blocks 马卡龙积木蜂蜜小熊（菱形菱格折面拼布垫 + 背景彩旗屏风小树 + 围兜坐姿熊 + 木马 + 三色积木）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  flatMat, tagInteractive, mkMesh,
  buildStar5, buildOrigamiCloud, buildCrescentMoon, buildBuntingString
} from './papercraftHelpers.js';

const CREAM_WHITE = 0xfffcf5;
const BUTTER_YEL  = 0xfbe5a4;
const MAPLE_WOOD  = 0xd8b182;
const MAPLE_DARK  = 0xc19668;
const SUN_YELLOW  = 0xf8d45c;
const CHERRY_RED  = 0xdf5d60;
const SKY_BLUE    = 0x90c4e2;
const MINT_GREEN  = 0x8cc9aa;
const SAKURA_PINK = 0xf4aec0;
const WARM_COCOA  = 0x6f513d; // 仅用于温柔眉眼鼻尖点缀，严禁纯黑！

// 通用：带手风琴折褶波浪边缘的立体花瓣圆盘
function buildScallopedPleatedRing(outerR, innerR, lobes, height, yPos, color) {
  const segs = lobes * 4;
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const wave = Math.sin(a * lobes);
    const r = outerR * (0.89 + 0.11 * wave);
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  const shape = new THREE.Shape(pts);
  if (innerR > 0.05) {
    const hole = new THREE.Path();
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const wave = Math.sin(a * lobes);
      const r = innerR * (0.92 + 0.08 * wave);
      if (i === 0) hole.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else hole.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    hole.closePath();
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.015, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  // 赋予轻微折纸高低起伏，强化手风琴切面光影
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    if (vy > height * 0.45) {
      const a = Math.atan2(vz, vx);
      const rad = Math.hypot(vx, vz);
      const pleat = Math.cos(a * lobes) * 0.032 * Math.min(1, rad / outerR);
      pos.setY(i, vy + pleat);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, flatMat(color, { roughness: 0.78 }));
  m.position.y = yPos;
  return m;
}

// 通用：球面法线贴合斑点（杜绝陷入球体）
function addSurfaceSpot(parent, radius, theta, phi, spotR, spotH, mat) {
  const nx = Math.sin(phi) * Math.cos(theta);
  const ny = Math.cos(phi);
  const nz = Math.sin(phi) * Math.sin(theta);
  const spot = new THREE.Mesh(new THREE.CylinderGeometry(spotR, spotR * 1.06, spotH, 6), mat);
  spot.position.set(nx * (radius + spotH * 0.18), ny * (radius + spotH * 0.18), nz * (radius + spotH * 0.18));
  spot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, ny, nz));
  parent.add(spot);
}

// ============================================================
// 00A · 暖木云朵太阳月亮床铃 (infant_sun_moon) — 1:1 对齐 cover-infant-01.jpg
// ============================================================
export function buildInfantSunMoonDiorama() {
  const root = new THREE.Group();

  // 1. 四层交错奶油白 & 鹅黄色手风琴花瓣褶皱底盘（宽展覆盖双页）
  const baseGrp = new THREE.Group();
  baseGrp.add(buildScallopedPleatedRing(2.18, 0, 12, 0.055, 0.00, 0xfaf3e3));
  baseGrp.add(buildScallopedPleatedRing(1.78, 0, 12, 0.060, 0.055, BUTTER_YEL));
  baseGrp.add(buildScallopedPleatedRing(1.38, 0, 12, 0.060, 0.112, CREAM_WHITE));
  baseGrp.add(buildScallopedPleatedRing(0.96, 0, 12, 0.055, 0.168, 0xfff3cb));
  baseGrp.add(buildScallopedPleatedRing(0.58, 0, 10, 0.045, 0.218, CREAM_WHITE));

  // 底盘边缘散落的小蓝折纸云 + 樱粉五角星 + 鹅黄小星星（严格还原封面左右前景）
  const groundCloud = buildOrigamiCloud(0.46, 0x9fcce6);
  groundCloud.position.set(-1.42, 0.24, 0.42);
  groundCloud.rotation.y = 0.4;
  baseGrp.add(groundCloud);

  const groundStarL = buildStar5(0.22, 0.08, SAKURA_PINK);
  groundStarL.position.set(-1.12, 0.28, 0.56);
  groundStarL.rotation.set(-0.28, 0.35, 0.15);
  baseGrp.add(groundStarL);

  const groundStarR = buildStar5(0.18, 0.07, SUN_YELLOW);
  groundStarR.position.set(1.38, 0.22, 0.28);
  groundStarR.rotation.set(-0.22, -0.3, -0.1);
  baseGrp.add(groundStarR);

  root.add(tagInteractive(baseGrp, 'garden'));

  // 2. 左侧浅枫木曲臂单柱支架 + 四臂拱形旋转吊架
  const mobileGrp = new THREE.Group();
  const woodMat = flatMat(MAPLE_WOOD, { roughness: 0.72 });
  const woodDarkMat = flatMat(MAPLE_DARK, { roughness: 0.76 });
  const cordMat = flatMat(0xe8dfd0, { roughness: 0.85 });

  // 八角木底座
  const plinth = mkMesh(new THREE.CylinderGeometry(0.26, 0.32, 0.22, 8), woodMat, { p: [-1.22, 0.24, -0.10] });
  const plinthCap = mkMesh(new THREE.CylinderGeometry(0.18, 0.24, 0.10, 8), woodDarkMat, { p: [-1.22, 0.38, -0.10] });
  mobileGrp.add(plinth, plinthCap);

  // 分段折角曲臂木柱（还原封面精致几何折木曲线）
  const armPts = [
    new THREE.Vector3(-1.22, 0.38, -0.10),
    new THREE.Vector3(-1.32, 1.38, -0.10),
    new THREE.Vector3(-1.12, 2.08, -0.06),
    new THREE.Vector3(-0.56, 2.52, -0.02),
    new THREE.Vector3(0.06, 2.48, 0.0)
  ];
  for (let i = 0; i < armPts.length - 1; i++) {
    const a = armPts[i], b = armPts[i + 1];
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.13, len + 0.06, 0.13), i % 2 === 0 ? woodMat : woodDarkMat);
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mobileGrp.add(seg);
  }
  // 顶端挂绳连接柱
  mobileGrp.add(mkMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6), cordMat, { p: [0.06, 2.28, 0] }));

  // 旋转十字木架（4 根向下微弯的枫木弧臂）
  const rotor = new THREE.Group();
  rotor.position.set(0.06, 2.12, 0);
  const hub = mkMesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 8), woodDarkMat, { p: [0, 0, 0] });
  rotor.add(hub);

  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const armG = new THREE.Group();
    armG.rotation.y = ang;
    const innerBar = mkMesh(new THREE.BoxGeometry(0.46, 0.09, 0.09), woodMat, { p: [0.24, 0, 0] });
    const outerBar = mkMesh(new THREE.BoxGeometry(0.54, 0.085, 0.085), woodDarkMat, { p: [0.64, -0.18, 0], r: [0, 0, -0.58] });
    armG.add(innerBar, outerBar);
    rotor.add(armG);
  }

  // 中央挂绳 + 微笑八芒星暖黄小太阳
  const sunDrop = new THREE.Group();
  sunDrop.position.set(0, -0.82, 0);
  sunDrop.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 5), cordMat, { p: [0, 0.42, 0] }));
  const sunMat = flatMat(SUN_YELLOW, { emissive: 0xffb830, emissiveIntensity: 0.24 });
  const sunCore = mkMesh(new THREE.DodecahedronGeometry(0.28, 1), sunMat, { s: [1, 1, 0.56] });
  sunDrop.add(sunCore);
  // 8 支尖锐折纸太阳光芒
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = mkMesh(new THREE.ConeGeometry(0.095, 0.22, 4), flatMat(i % 2 ? 0xf6c343 : 0xffe078), {
      p: [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0],
      r: [0, 0, a - Math.PI / 2],
      s: [1, 1, 0.52]
    });
    sunDrop.add(ray);
  }
  // 微笑小太阳脸部（双面均有暖可可弯弯笑眼 + 粉腮红 + 微笑弧线）
  [-1, 1].forEach(side => {
    const zf = side * 0.165;
    [-0.085, 0.085].forEach(ex => {
      const eye = mkMesh(new THREE.TorusGeometry(0.032, 0.010, 6, 10, Math.PI), flatMat(WARM_COCOA), { p: [ex, 0.035, zf] });
      const cheek = mkMesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 8), flatMat(SAKURA_PINK), { p: [ex * 1.35, -0.035, zf], r: [Math.PI / 2, 0, 0] });
      sunDrop.add(eye, cheek);
    });
    const smile = mkMesh(new THREE.TorusGeometry(0.048, 0.011, 6, 10, Math.PI), flatMat(WARM_COCOA), { p: [0, -0.025, zf], r: [0, 0, Math.PI] });
    sunDrop.add(smile);
  });
  rotor.add(sunDrop);

  // 4 根悬臂的 4 个吊饰：弯月、左蓝云、右蓝云、樱粉星星（+ 后方粉星）
  const moonDrop = new THREE.Group();
  moonDrop.position.set(-0.62, -1.16, 0.62);
  moonDrop.add(mkMesh(new THREE.CylinderGeometry(0.011, 0.011, 0.86, 5), cordMat, { p: [0, 0.48, 0] }));
  const moonObj = buildCrescentMoon(0.32, 0.13, 0xfef8e6);
  moonObj.rotation.set(0, 0.45, -0.25);
  moonDrop.add(moonObj);
  rotor.add(moonDrop);

  const cloudDropL = new THREE.Group();
  cloudDropL.position.set(-0.62, -0.82, -0.62);
  cloudDropL.add(mkMesh(new THREE.CylinderGeometry(0.011, 0.011, 0.54, 5), cordMat, { p: [0, 0.30, 0] }));
  cloudDropL.add(buildOrigamiCloud(0.62, 0xa8d4ec));
  rotor.add(cloudDropL);

  const starDropR = new THREE.Group();
  starDropR.position.set(0.62, -1.04, 0.62);
  starDropR.add(mkMesh(new THREE.CylinderGeometry(0.011, 0.011, 0.74, 5), cordMat, { p: [0, 0.42, 0] }));
  const starR = buildStar5(0.24, 0.09, SAKURA_PINK);
  starR.rotation.y = -0.35;
  starDropR.add(starR);
  rotor.add(starDropR);

  const cloudDropR = new THREE.Group();
  cloudDropR.position.set(0.62, -0.92, -0.62);
  cloudDropR.add(mkMesh(new THREE.CylinderGeometry(0.011, 0.011, 0.64, 5), cordMat, { p: [0, 0.35, 0] }));
  const bigCloud = buildOrigamiCloud(0.74, 0x9acae6);
  bigCloud.rotation.y = 0.5;
  cloudDropR.add(bigCloud);
  const miniPinkStar = buildStar5(0.18, 0.07, 0xf6b7c8);
  miniPinkStar.position.set(-0.28, 0.38, 0.18);
  cloudDropR.add(miniPinkStar);
  rotor.add(cloudDropR);

  mobileGrp.add(rotor);
  root.add(tagInteractive(mobileGrp, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        rotor.rotation.y = t * 0.34;
        sunDrop.position.y = -0.82 + Math.sin(t * 1.5) * 0.06;
        moonDrop.position.y = -1.16 + Math.cos(t * 1.5 + 0.5) * 0.06;
        starDropR.rotation.y = Math.sin(t * 1.2) * 0.25;
      }
    }
  };
}

// ============================================================
// 00B · 晴空蓝微笑小鲸鱼喷水 (infant_whale) — 1:1 对齐 cover-infant-02.jpg
// ============================================================
export function buildInfantWhaleDiorama() {
  const root = new THREE.Group();

  const skyMat = flatMat(0x88bddb, { roughness: 0.62 });
  const skyLightMat = flatMat(0xaad5ec, { roughness: 0.64 });
  const creamMat = flatMat(CREAM_WHITE, { roughness: 0.72 });
  const blushMat = flatMat(0xf4a5b6, { roughness: 0.68 });
  const eyeNavyMat = flatMat(0x3a6486, { roughness: 0.35 }); // 深海蓝眼眸（非纯黑）

  // 1. 四层手风琴折褶同心海浪垫（蓝 / 薄荷 / 奶油 / 浅水蓝，大面积铺展双页）
  const waveGrp = new THREE.Group();
  waveGrp.add(buildScallopedPleatedRing(2.26, 0, 16, 0.06, 0.00, 0x9bcce6));
  waveGrp.add(buildScallopedPleatedRing(1.88, 0, 16, 0.07, 0.06, 0xc3e4df));
  waveGrp.add(buildScallopedPleatedRing(1.48, 0, 14, 0.075, 0.125, 0xfaf3e3));
  waveGrp.add(buildScallopedPleatedRing(1.12, 0, 12, 0.07, 0.195, 0xb2dceb));
  root.add(tagInteractive(waveGrp, 'garden'));

  // 2. 居中圆润低多边形微笑小鲸鱼（折面圆头 + 奶油下颌 + 双侧胸鳍 + 上翘折纸分叉尾鳍 + 微笑表情）
  const whale = new THREE.Group();
  whale.position.set(-0.08, 0.84, 0.04);

  // 主躯干（多切面圆润造型）
  const headDome = mkMesh(new THREE.IcosahedronGeometry(0.84, 1), skyMat, { p: [-0.14, 0.04, 0], s: [1.18, 0.94, 0.96] });
  const midBody = mkMesh(new THREE.DodecahedronGeometry(0.72, 1), skyMat, { p: [0.46, -0.06, 0], s: [1.12, 0.80, 0.82] });
  const belly = mkMesh(new THREE.IcosahedronGeometry(0.74, 1), creamMat, { p: [-0.18, -0.26, 0], s: [1.10, 0.56, 0.88] });
  whale.add(headDome, midBody, belly);

  // 柔和微笑弧线 + 双侧蓝眸高光 + 樱粉椭圆腮红
  const smileArc = mkMesh(new THREE.TorusGeometry(0.56, 0.022, 6, 16, Math.PI * 0.62), eyeNavyMat, {
    p: [-0.54, -0.14, 0], r: [Math.PI / 2, 0.12, Math.PI * 0.69]
  });
  whale.add(smileArc);

  [-1, 1].forEach(side => {
    const eye = mkMesh(new THREE.DodecahedronGeometry(0.11, 1), eyeNavyMat, { p: [-0.66, -0.02, side * 0.62], s: [0.9, 1.08, 0.52] });
    const glint = mkMesh(new THREE.DodecahedronGeometry(0.036, 0), creamMat, { p: [-0.71, 0.03, side * 0.67] });
    const cheek = mkMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 10), blushMat, {
      p: [-0.48, -0.18, side * 0.68], r: [Math.PI / 2, 0.35 * side, 0], s: [1.22, 1, 0.72]
    });
    // 两侧展开胸鳍
    const fin = mkMesh(new THREE.ConeGeometry(0.24, 0.58, 4), skyLightMat, {
      p: [0.06, -0.34, side * 0.82],
      r: [side * 1.18, side * 0.25, -0.45],
      s: [1.0, 1.0, 0.32]
    });
    whale.add(eye, glint, cheek, fin);
  });

  // 上翘鱼尾段 + 宽展分叉对称尾鳍
  const tailNeck = mkMesh(new THREE.ConeGeometry(0.42, 0.96, 6), skyMat, {
    p: [1.02, 0.16, 0], r: [0, 0, -0.96]
  });
  whale.add(tailNeck);
  const tailPivot = new THREE.Group();
  tailPivot.position.set(1.38, 0.44, 0);
  [-1, 1].forEach(side => {
    const fluke = mkMesh(new THREE.ConeGeometry(0.32, 0.66, 4), skyLightMat, {
      p: [0.18, 0.22, side * 0.30],
      r: [side * 0.82, 0.18 * side, -0.58],
      s: [1.15, 1.0, 0.30]
    });
    tailPivot.add(fluke);
  });
  whale.add(tailPivot);

  // 3. 顶部多束粉黄喷泉水柱 + 12 颗飞溅折纸水滴（完全还原封面壮观彩喷泉）
  const spoutGrp = new THREE.Group();
  spoutGrp.position.set(-0.22, 0.78, 0);
  const spoutColors = [0xf4aebc, 0xf8dc82, 0xf7b9c4, 0xfbe394];
  const streams = [
    { dirX: -0.72, dirZ: 0.28, h: 0.98, col: 0xf4aebc },
    { dirX: 0.68,  dirZ: 0.26, h: 0.96, col: 0xf5b4c2 },
    { dirX: -0.42, dirZ: -0.46, h: 1.06, col: 0xf8dc82 },
    { dirX: 0.46,  dirZ: -0.44, h: 1.04, col: 0xf8dc82 },
    { dirX: -0.10, dirZ: 0.56, h: 0.90, col: 0xf4aebc },
    { dirX: 0.14,  dirZ: -0.62, h: 0.94, col: 0xf8dc82 }
  ];
  const droplets = [];
  streams.forEach((st, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(st.dirX * 0.22, st.h * 0.62, st.dirZ * 0.22),
      new THREE.Vector3(st.dirX * 0.76, st.h * 0.96, st.dirZ * 0.76),
      new THREE.Vector3(st.dirX * 1.06, st.h * 0.72, st.dirZ * 1.06)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.055, 5, false), flatMat(st.col));
    spoutGrp.add(tube);

    // 每束喷泉顶端与外侧配 2 颗折纸水滴
    for (let k = 0; k < 2; k++) {
      const drop = new THREE.Group();
      const tVal = k === 0 ? 1.0 : 0.78;
      const tip = curve.getPoint(tVal);
      const offsetY = k === 0 ? 0.16 : 0.34;
      const offsetOut = k === 0 ? 1.24 : 0.96;
      const cone = mkMesh(new THREE.ConeGeometry(0.085, 0.22, 5), flatMat(spoutColors[(idx + k) % 4]), { p: [0, 0.05, 0] });
      const bulb = mkMesh(new THREE.DodecahedronGeometry(0.085, 0), flatMat(spoutColors[(idx + k) % 4]), { p: [0, -0.05, 0] });
      drop.add(cone, bulb);
      const bx = tip.x * offsetOut, by = tip.y + offsetY, bz = tip.z * offsetOut;
      drop.position.set(bx, by, bz);
      drop.rotation.z = -Math.sign(st.dirX || 1) * (0.55 + k * 0.25);
      spoutGrp.add(drop);
      droplets.push({ mesh: drop, baseY: by, phase: idx * 0.8 + k * 1.4 });
    }
  });
  whale.add(spoutGrp);
  root.add(tagInteractive(whale, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        whale.position.y = 0.84 + Math.sin(t * 1.4) * 0.08;
        whale.rotation.z = Math.sin(t * 1.1) * 0.045;
        tailPivot.rotation.z = Math.sin(t * 2.2) * 0.12;
        droplets.forEach(d => {
          d.mesh.position.y = d.baseY + Math.sin(t * 2.8 + d.phase) * 0.11;
          d.mesh.scale.setScalar(0.92 + 0.12 * Math.sin(t * 2.8 + d.phase));
        });
      }
    }
  };
}

// ============================================================
// 00C · 嫩叶樱桃红小瓢虫 (infant_ladybug) — 1:1 对齐 cover-infant-03.jpg
// ============================================================
export function buildInfantLadybugDiorama() {
  const root = new THREE.Group();

  const leafMat = flatMat(0x88c7ab, { roughness: 0.72 });
  const leafDarkMat = flatMat(0x72b698, { roughness: 0.74 });
  const veinMat = flatMat(0xaadcc4, { roughness: 0.72 });
  const redMat = flatMat(0xdc585a, { roughness: 0.50 });
  const creamMat = flatMat(CREAM_WHITE, { roughness: 0.68 });
  const cocoaMat = flatMat(WARM_COCOA, { roughness: 0.72 });
  const peachMat = flatMat(0xf3cbb6, { roughness: 0.70 });
  const legMat = flatMat(0xc87d70, { roughness: 0.72 });
  const sunMat = flatMat(SUN_YELLOW, { roughness: 0.65 });

  // 1. 中央折面尖叶脉大绿叶（非圆盘！真实尖头折叠叶造型）
  const leafGrp = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(-2.15, 0);
  leafShape.quadraticCurveTo(-1.10, 1.18, 0.25, 1.06);
  leafShape.quadraticCurveTo(1.50, 0.92, 2.05, 0);
  leafShape.quadraticCurveTo(1.50, -0.92, 0.25, -1.06);
  leafShape.quadraticCurveTo(-1.10, -1.18, -2.15, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  leafGeo.rotateX(-Math.PI / 2);
  // 中轴 V 型叶折痕
  const lp = leafGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const vx = lp.getX(i), vy = lp.getY(i), vz = lp.getZ(i);
    const lift = Math.abs(vz) * 0.14 + Math.max(0, 1 - Math.abs(vx) / 2.2) * 0.05;
    lp.setY(i, vy + lift);
  }
  leafGeo.computeVertexNormals();
  const leafMesh = new THREE.Mesh(leafGeo, leafMat);
  leafMesh.rotation.y = 0.22;
  leafMesh.position.set(0, 0.04, 0.12);
  leafGrp.add(leafMesh);

  // 叶柄与中央主脉 + 5 对斜叶脉
  const veinGrp = new THREE.Group();
  veinGrp.rotation.y = 0.22;
  veinGrp.position.set(0, 0.15, 0.12);
  veinGrp.add(mkMesh(new THREE.BoxGeometry(3.85, 0.045, 0.08), veinMat, { p: [0.05, 0, 0] }));
  for (let i = -2; i <= 2; i++) {
    const vx = i * 0.62;
    const len = 0.92 - Math.abs(i) * 0.14;
    [-1, 1].forEach(side => {
      veinGrp.add(mkMesh(new THREE.BoxGeometry(len, 0.032, 0.045), veinMat, {
        p: [vx - 0.18, 0.05, side * len * 0.44],
        r: [0, side * 0.72, 0]
      }));
    });
  }
  leafGrp.add(veinGrp);

  // 2. 左右两株立体白色折纸雏菊（12 瓣倾斜纸花瓣 + 鹅黄多面花芯 + 绿茎对生折纸叶）
  function buildPaperDaisy(x, z, rotY, sc) {
    const dg = new THREE.Group();
    dg.position.set(x, 0.04, z);
    dg.rotation.y = rotY;
    dg.scale.setScalar(sc);
    // 底部定位托叶
    dg.add(mkMesh(new THREE.ConeGeometry(0.32, 0.06, 5), leafDarkMat, { p: [0, 0.03, 0] }));
    // 微弯花茎
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(-0.08, 0.56, 0.04),
      new THREE.Vector3(0.02, 1.08, 0.08)
    ]);
    dg.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.052, 6, false), leafDarkMat));
    // 两片对生折纸长叶
    [-1, 1].forEach(side => {
      const lf = mkMesh(new THREE.ConeGeometry(0.18, 0.64, 4), leafMat, {
        p: [side * 0.28, 0.44, 0.04],
        r: [0.18, side * 0.3, -side * 1.05],
        s: [1.0, 1.0, 0.28]
      });
      dg.add(lf);
    });
    // 花朵头（面向前方微倾）
    const head = new THREE.Group();
    head.position.set(0.02, 1.12, 0.12);
    head.rotation.x = 0.52;
    head.add(mkMesh(new THREE.IcosahedronGeometry(0.22, 1), sunMat, { s: [1, 0.72, 1] }));
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      const pet = mkMesh(new THREE.ConeGeometry(0.11, 0.48, 4), creamMat, {
        p: [Math.cos(a) * 0.38, -0.02 + (p % 2) * 0.03, Math.sin(a) * 0.38],
        r: [Math.sin(a) * 1.48, -a, -Math.cos(a) * 1.48],
        s: [1.0, 1.0, 0.22]
      });
      head.add(pet);
    }
    dg.add(head);
    return dg;
  }
  const daisyL = buildPaperDaisy(-1.68, -0.42, 0.36, 1.05);
  const daisyR = buildPaperDaisy(1.64, -0.36, -0.40, 1.02);
  leafGrp.add(daisyL, daisyR);
  root.add(tagInteractive(leafGrp, 'garden'));

  // 3. 居中樱桃红七星微笑小瓢虫（含暖棕桃色微笑圆脸 + 6 条关节小脚 + 法线精准贴合奶油六角斑点）
  const bug = new THREE.Group();
  bug.position.set(-0.08, 0.30, 0.08);
  bug.rotation.y = -0.68; // 面向右前方展现可爱微笑圆脸与红背壳（1:1 对齐 cover-infant-03.jpg）

  // 腹部底座
  bug.add(mkMesh(new THREE.CylinderGeometry(0.76, 0.68, 0.16, 10), cocoaMat, { p: [0, 0.08, 0] }));

  // 暖可可后脑 + 奶油蜜桃笑脸
  const head = new THREE.Group();
  head.position.set(0.76, 0.30, 0);
  head.add(mkMesh(new THREE.IcosahedronGeometry(0.38, 1), cocoaMat, { s: [0.95, 0.92, 1.04] }));
  head.add(mkMesh(new THREE.IcosahedronGeometry(0.32, 1), peachMat, { p: [0.14, -0.04, 0], s: [0.85, 0.86, 0.96] }));
  [-0.17, 0.17].forEach(ez => {
    head.add(mkMesh(new THREE.DodecahedronGeometry(0.075, 1), cocoaMat, { p: [0.36, 0.02, ez] }));
    head.add(mkMesh(new THREE.DodecahedronGeometry(0.026, 0), creamMat, { p: [0.42, 0.05, ez * 0.96] }));
    head.add(mkMesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 8), flatMat(SAKURA_PINK), {
      p: [0.34, -0.09, ez * 1.25], r: [0, 0, Math.PI / 2]
    }));
    // 弯曲关节触角
    const antA = mkMesh(new THREE.CylinderGeometry(0.024, 0.028, 0.34, 6), legMat, {
      p: [0.18, 0.36, ez * 1.15], r: [ez * 0.45, 0, -0.45]
    });
    const antB = mkMesh(new THREE.CylinderGeometry(0.020, 0.024, 0.22, 6), legMat, {
      p: [0.34, 0.50, ez * 1.38], r: [ez * 0.35, 0, -1.15]
    });
    const tip = mkMesh(new THREE.DodecahedronGeometry(0.055, 0), flatMat(0xf5cbb6), { p: [0.44, 0.52, ez * 1.44] });
    head.add(antA, antB, tip);
  });
  // 可爱微笑小嘴
  head.add(mkMesh(new THREE.TorusGeometry(0.068, 0.016, 6, 10, Math.PI), cocoaMat, {
    p: [0.40, -0.08, 0], r: [0, Math.PI / 2, Math.PI]
  }));
  bug.add(head);

  // 6 条关节小脚（左右各 3 条，舒展贴合在背壳下方叶面上）
  [-1, 1].forEach(side => {
    [-0.36, 0.02, 0.38].forEach((lx, li) => {
      const upper = mkMesh(new THREE.CylinderGeometry(0.032, 0.036, 0.30, 6), legMat, {
        p: [lx, 0.08, side * 0.68], r: [side * 1.18, (li - 1) * 0.20 * side, 0]
      });
      const lower = mkMesh(new THREE.CylinderGeometry(0.026, 0.030, 0.24, 6), legMat, {
        p: [lx + (li - 1) * 0.05, -0.04, side * 0.86], r: [side * 0.38, 0, 0]
      });
      const foot = mkMesh(new THREE.BoxGeometry(0.10, 0.032, 0.08), legMat, {
        p: [lx + (li - 1) * 0.06, -0.14, side * 0.92]
      });
      bug.add(upper, lower, foot);
    });
  });

  // 左右可呼吸张合的樱桃红折面翅鞘 + 精准球面法线六角奶油斑点
  const shellR_rad = 0.88;
  const shellL = new THREE.Group();
  shellL.position.set(0, 0.10, 0);
  shellL.add(mkMesh(new THREE.SphereGeometry(shellR_rad, 12, 8, 0, Math.PI, 0, Math.PI * 0.52), redMat));
  [
    [0.58, 0.62], [1.65, 0.55], [2.42, 0.82], [1.10, 1.08]
  ].forEach(([th, ph]) => addSurfaceSpot(shellL, shellR_rad, th, ph, 0.15, 0.045, creamMat));
  bug.add(shellL);

  const shellR = new THREE.Group();
  shellR.position.set(0, 0.10, 0);
  shellR.add(mkMesh(new THREE.SphereGeometry(shellR_rad, 12, 8, Math.PI, Math.PI, 0, Math.PI * 0.52), redMat));
  [
    [-0.58, 0.62], [-1.65, 0.55], [-2.42, 0.82], [-1.10, 1.08]
  ].forEach(([th, ph]) => addSurfaceSpot(shellR, shellR_rad, th, ph, 0.15, 0.045, creamMat));
  bug.add(shellR);

  // 中缝柔和棕线
  bug.add(mkMesh(new THREE.TorusGeometry(shellR_rad + 0.01, 0.018, 5, 16, Math.PI), cocoaMat, { p: [0, 0.10, 0] }));
  root.add(tagInteractive(bug, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        const flap = Math.max(0, Math.sin(t * 1.45)) * 0.16;
        shellL.rotation.x = flap;
        shellR.rotation.x = -flap;
        daisyL.rotation.z = Math.sin(t * 1.3) * 0.04;
        daisyR.rotation.z = Math.cos(t * 1.3) * 0.04;
      }
    }
  };
}

// ============================================================
// 00D · 马卡龙积木蜂蜜小熊摇铃 (infant_bear_blocks) — 1:1 对齐 cover-infant-04.jpg
// ============================================================
export function buildInfantBearBlocksDiorama() {
  const root = new THREE.Group();

  const honeyMat = flatMat(0xd59f61, { roughness: 0.72 });
  const honeyLightMat = flatMat(0xe5b880, { roughness: 0.74 });
  const creamMat = flatMat(CREAM_WHITE, { roughness: 0.74 });
  const pinkMat = flatMat(0xf5c8d2, { roughness: 0.74 });
  const skyMat = flatMat(0xa5cee8, { roughness: 0.70 });
  const mintMat = flatMat(0xb6d6ba, { roughness: 0.74 });
  const yellowMat = flatMat(0xf9e5a6, { roughness: 0.74 });
  const cocoaMat = flatMat(WARM_COCOA, { roughness: 0.68 });
  const wallMat = flatMat(0xf4dec8, { roughness: 0.80 });

  // 1. 菱形 4×4 折面绗缝拼布软垫 + 背景双翼彩旗屏风 + 4 棵折纸小树 + 木马 + 3 块马卡龙积木
  const boardGrp = new THREE.Group();
  const quiltGrp = new THREE.Group();
  quiltGrp.rotation.y = Math.PI / 4;
  // 底层奶油边托
  quiltGrp.add(mkMesh(new THREE.BoxGeometry(2.74, 0.05, 2.74), creamMat, { p: [0, 0.025, 0] }));
  const tileCols = [0xfcf5e6, 0xf8e5ad, 0xf6d3dc, 0xd8eaf6];
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 4; iz++) {
      const col = tileCols[(ix + iz * 2) % 4];
      const tx = -0.96 + ix * 0.64;
      const tz = -0.96 + iz * 0.64;
      // 柔和棱锥微鼓绗缝格子
      const tile = mkMesh(new THREE.ConeGeometry(0.45, 0.09, 4), flatMat(col, { roughness: 0.80 }), {
        p: [tx, 0.095, tz], r: [0, Math.PI / 4, 0]
      });
      quiltGrp.add(tile);
    }
  }
  boardGrp.add(quiltGrp);

  // 左右两面立体书折纸背景屏风 + 彩色小三角旗 + 4 棵马卡龙折纸树
  [[-1.18, -0.92, 0.38], [1.18, -0.92, -0.38]].forEach(([wx, wz, ry], idx) => {
    const scr = new THREE.Group();
    scr.position.set(wx, 0.05, wz);
    scr.rotation.y = ry;
    scr.add(mkMesh(new THREE.BoxGeometry(0.92, 1.12, 0.07), wallMat, { p: [0, 0.56, 0] }));
    scr.add(mkMesh(new THREE.BoxGeometry(0.56, 0.92, 0.07), flatMat(0xebd2b8), { p: [idx === 0 ? -0.52 : 0.52, 0.46, 0.22], r: [0, idx === 0 ? 0.62 : -0.62, 0] }));
    // 屏风前粉红小山丘
    scr.add(mkMesh(new THREE.ConeGeometry(0.32, 0.26, 5), pinkMat, { p: [0, 0.13, 0.14] }));
    scr.add(buildBuntingString(
      new THREE.Vector3(-0.44, 0.98, 0.06),
      new THREE.Vector3(0.44, 0.90, 0.06),
      [0xf5b6c4, 0xf9df8b, 0xa2cde8, 0xb2d8b8],
      5, 0.12
    ));
    boardGrp.add(scr);
  });

  // 4 棵折纸树环绕左右背景
  [
    [-1.78, -0.32, 0.95, mintMat],
    [-0.78, -1.24, 0.88, flatMat(0xc8dfbe)],
    [0.84, -1.24, 0.90, mintMat],
    [1.76, -0.34, 0.94, flatMat(0xc8dfbe)]
  ].forEach(([tx, tz, sc, mat]) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0.05, tz);
    tg.scale.setScalar(sc);
    tg.add(mkMesh(new THREE.ConeGeometry(0.07, 0.54, 5), flatMat(0xe6ccb2), { p: [0, 0.27, 0] }));
    tg.add(mkMesh(new THREE.OctahedronGeometry(0.30, 0), mat, { p: [0, 0.72, 0], s: [0.88, 1.24, 0.56] }));
    boardGrp.add(tg);
  });

  // 左侧手作原木摇摇马（高度还原封面摇摇马！）
  const horse = new THREE.Group();
  horse.position.set(-1.14, 0.12, 0.12);
  horse.rotation.y = 0.46;
  const hWood = flatMat(0xe5cfa8, { roughness: 0.74 });
  const hDark = flatMat(0xd3b78a, { roughness: 0.78 });
  // 双弧形摇摆底板
  [-0.14, 0.14].forEach(rz => {
    const rocker = mkMesh(new THREE.TorusGeometry(0.48, 0.032, 6, 14, Math.PI * 0.56), hDark, {
      p: [0, 0.48, rz], r: [0, 0, Math.PI * 1.22]
    });
    horse.add(rocker);
  });
  // 四条马腿 + 躯干 + 马颈 + 马头 + 尾巴
  [[-0.18, -0.11], [-0.18, 0.11], [0.18, -0.11], [0.18, 0.11]].forEach(([lx, lz]) => {
    horse.add(mkMesh(new THREE.BoxGeometry(0.065, 0.30, 0.06), hWood, { p: [lx, 0.20, lz], r: [0, 0, lx > 0 ? -0.18 : 0.18] }));
  });
  horse.add(mkMesh(new THREE.BoxGeometry(0.50, 0.22, 0.20), hWood, { p: [0, 0.38, 0] }));
  horse.add(mkMesh(new THREE.BoxGeometry(0.15, 0.30, 0.15), hWood, { p: [0.22, 0.56, 0], r: [0, 0, -0.35] }));
  horse.add(mkMesh(new THREE.BoxGeometry(0.26, 0.15, 0.14), hDark, { p: [0.32, 0.68, 0], r: [0, 0, -0.32] }));
  horse.add(mkMesh(new THREE.ConeGeometry(0.05, 0.12, 4), hDark, { p: [0.24, 0.78, 0.04] }));
  horse.add(mkMesh(new THREE.BoxGeometry(0.06, 0.20, 0.07), hDark, { p: [-0.28, 0.36, 0], r: [0, 0, 0.55] }));
  boardGrp.add(horse);

  // 右前景 3 块马卡龙立方积木（浅蓝 / 鼠尾草绿 / 樱花粉）
  [
    [0.82, 0.26, 0.88, 0.35, skyMat],
    [1.18, 0.28, 0.42, -0.22, mintMat],
    [1.46, 0.26, 0.84, 0.18, pinkMat]
  ].forEach(([bx, by, bz, ry, mat]) => {
    boardGrp.add(mkMesh(new THREE.BoxGeometry(0.40, 0.40, 0.40), mat, { p: [bx, by, bz], r: [0, ry, 0] }));
  });
  root.add(tagInteractive(boardGrp, 'garden'));

  // 2. 居中坐姿低多边形蜂蜜小熊（带晴空蓝三角围兜 + 圆耳 + 坐姿伸腿与小爪）
  const bear = new THREE.Group();
  bear.position.set(0, 0.12, 0.04);

  // 胖乎乎多面体躯干
  bear.add(mkMesh(new THREE.DodecahedronGeometry(0.58, 1), honeyMat, { p: [0, 0.56, 0], s: [1.05, 1.08, 0.94] }));
  // 晴空蓝折叠三角小围兜
  const bibShape = new THREE.Shape();
  bibShape.moveTo(-0.34, 0.24);
  bibShape.lineTo(0.34, 0.24);
  bibShape.lineTo(0.28, -0.12);
  bibShape.lineTo(0, -0.30);
  bibShape.lineTo(-0.28, -0.12);
  bibShape.closePath();
  const bibGeo = new THREE.ExtrudeGeometry(bibShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
  const bibMesh = new THREE.Mesh(bibGeo, skyMat);
  bibMesh.position.set(0, 0.72, 0.46);
  bibMesh.rotation.x = -0.28;
  bear.add(bibMesh);

  // 可爱坐姿双腿 + 浅蜜糖脚掌垫
  [-0.44, 0.44].forEach(lx => {
    const leg = mkMesh(new THREE.DodecahedronGeometry(0.25, 1), honeyMat, {
      p: [lx, 0.24, 0.34], s: [0.92, 0.92, 1.38], r: [0, -Math.sign(lx) * 0.28, 0]
    });
    const pad = mkMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 8), honeyLightMat, {
      p: [lx * 1.06, 0.22, 0.62], r: [Math.PI / 2, 0, -Math.sign(lx) * 0.28]
    });
    bear.add(leg, pad);
  });

  // 两侧下垂小手臂
  [-0.60, 0.60].forEach(ax => {
    bear.add(mkMesh(new THREE.DodecahedronGeometry(0.20, 1), honeyLightMat, {
      p: [ax, 0.68, 0.16], s: [0.82, 1.48, 0.85], r: [0.22, 0, Math.sign(ax) * 0.48]
    }));
  });

  // 呆萌大熊头 + 奶油鼻吻 + 暖可可鼻尖与豆豆眼 + 圆耳朵
  const head = new THREE.Group();
  head.position.set(0, 1.32, 0.04);
  head.add(mkMesh(new THREE.IcosahedronGeometry(0.50, 1), honeyLightMat, { s: [1.06, 0.96, 0.98] }));
  head.add(mkMesh(new THREE.DodecahedronGeometry(0.22, 1), creamMat, { p: [0, -0.09, 0.42], s: [1.15, 0.85, 0.78] }));
  head.add(mkMesh(new THREE.ConeGeometry(0.085, 0.09, 4), cocoaMat, { p: [0, -0.04, 0.57], r: [Math.PI / 2, 0, Math.PI] }));
  [-0.38, 0.38].forEach(ex => {
    head.add(mkMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 8), honeyMat, { p: [ex, 0.42, -0.02], r: [Math.PI / 2, 0, 0] }));
    head.add(mkMesh(new THREE.CylinderGeometry(0.10, 0.10, 0.13, 8), flatMat(0xf1c2a0), { p: [ex, 0.42, 0.01], r: [Math.PI / 2, 0, 0] }));
    head.add(mkMesh(new THREE.DodecahedronGeometry(0.068, 0), cocoaMat, { p: [ex * 0.62, 0.06, 0.44] }));
  });
  bear.add(head);
  root.add(tagInteractive(bear, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        bear.rotation.z = Math.sin(t * 1.4) * 0.055;
        head.rotation.y = Math.sin(t * 0.9) * 0.12;
        horse.rotation.z = Math.sin(t * 2.1) * 0.14;
      }
    }
  };
}

// ============================================================
// DIORAMAS WAVE 3 · 精雕 3D 立体微缩场景模块（13–18 册）
//   13 · steam_train       复古蒸汽火车站（钟楼红砖站台 + 细节蒸汽机车/客厢 + 枕木铁轨 + 蒸汽烟）
//   14 · hot_air_balloon   云端热气球山谷（12瓣彩条气囊 + 火焰燃烧器 + 编织吊篮悬索 + 双拱石桥）
//   15 · star_observatory  山顶星空天文台（铜绿拱形天文穹顶 + 黄铜折射望远镜 + 旋转微型太阳系仪）
//   16 · coral_submarine   珊瑚海底潜艇站（明黄铆钉潜艇 + 旋转尾桨 + 分枝红粉珊瑚礁 + 泡泡与小鱼）
//   17 · panda_bamboo      竹林熊猫亭院（六角茅草观竹亭 + 节节翠竹林 + 2只多零件坐姿大熊猫）
//   18 · penguin_iceberg   企鹅冰山极地站（晶莹层叠冰山 + 极地冰屋穹顶 + 4只摇摆围巾企鹅 + 极光幕）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  flatMat as hFlatMat, tagInteractive as hTag, mkMesh,
  buildFoldedTerrain, buildFacetedArch, buildOrigamiCloud, buildOrigamiFish,
  buildStar5, buildLayeredPine, buildDetailWindow, buildSpokedWheel, buildGablePrism
} from './papercraftHelpers.js';
import {
  craftPaperMat, createFluidFlameCluster, createSoftSteamColumn, buildBeveledBlock, getKilnBrickTexture,
  createFlowingWaterMesh, buildOrganicPapercraftBase
} from './craftShaders.js';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.04,
    flatShading: true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function tagInteractive(obj, interactId) {
  obj.userData.interactId = interactId;
  obj.traverse((child) => {
    child.userData.interactId = interactId;
    if (child.isMesh) {
      child.castShadow = !child.userData.noShadow;
      child.receiveShadow = true;
    }
  });
  return obj;
}

// ============================================================
// 13 · 复古蒸汽火车站 (steam_train) — 1:1 精雕 cover-book-13.jpg
// 倒角维多利亚红砖站房 + 钟楼表盘 + 波浪雨棚 + 森林绿黄铜蒸汽机车与客厢 + 柔和蒸汽云团
// ============================================================
export function buildSteamTrainDiorama() {
  const root = new THREE.Group();

  const gravel = buildBeveledBlock(5.45, 0.09, 2.86, 0xe4dccb, { bevel: 0.020 });
  gravel.position.set(0, 0.045, 0.06);
  root.add(gravel);

  // 枕木与双轨铁道（柔和炭蓝钢轨，无纯黑）
  const railMat = craftPaperMat(0x5c6872, { roughness: 0.42, metalness: 0.45 });
  const tieMat = craftPaperMat(0x7d5a3e, { roughness: 0.88 });
  for (let i = -9; i <= 9; i++) {
    root.add(mkMesh(new THREE.BoxGeometry(0.10, 0.04, 0.68), tieMat, { p: [i * 0.27, 0.10, 0.72] }));
  }
  [0.50, 0.94].forEach(rz => {
    root.add(mkMesh(new THREE.BoxGeometry(5.18, 0.042, 0.042), railMat, { p: [0, 0.13, rz] }));
  });

  // 维多利亚红砖双坡山墙站房 + 钟楼 + 拱门雨棚 + 候车木椅
  const stationGrp = new THREE.Group();
  stationGrp.position.set(-0.22, 0.09, -0.52);

  const trimCream = craftPaperMat(0xf5eedf, { roughness: 0.80 });
  const slateMat = craftPaperMat(0x566876, { roughness: 0.74 });
  const goldMat = craftPaperMat(0xdfb660, { roughness: 0.36, metalness: 0.42 });

  const plat = buildBeveledBlock(4.36, 0.22, 1.38, 0xd4cbbd, { bevel: 0.018 });
  plat.position.y = 0.11; stationGrp.add(plat);

  // 红砖主站厅（真实砌砖纹理 + 严密双坡灰瓦顶 + 中央维多利亚山墙三角檐 + 3 扇暖光格子窗）
  const brickTexMat = new THREE.MeshStandardMaterial({ map: getKilnBrickTexture(), roughness: 0.86, metalness: 0.02 });
  const hall = mkMesh(new THREE.BoxGeometry(2.48, 1.06, 0.96), brickTexMat, { p: [-0.22, 0.74, -0.14] });
  stationGrp.add(hall);
  const gable = buildGablePrism(0.98, 0.54, 2.48, 0xc47258);
  gable.rotation.y = Math.PI / 2;
  gable.position.set(-0.22, 1.27, -0.14);
  stationGrp.add(gable);
  [-1, 1].forEach(side => {
    stationGrp.add(mkMesh(new THREE.BoxGeometry(2.68, 0.065, 0.78), slateMat, {
      p: [-0.22, 1.52, -0.14 + side * 0.27], r: [side * 0.82, 0, 0]
    }));
  });
  // 中央正面突出的维多利亚红砖山墙门楼（1:1 呼应 cover-book-13.jpg！）
  const dormBox = mkMesh(new THREE.BoxGeometry(0.86, 0.44, 0.44), brickTexMat, { p: [-0.22, 1.38, 0.22] });
  const dormGable = buildGablePrism(0.88, 0.36, 0.46, 0xc47258);
  dormGable.position.set(-0.22, 1.60, 0.22);
  stationGrp.add(dormBox, dormGable);
  [-1, 1].forEach(s => {
    stationGrp.add(mkMesh(new THREE.BoxGeometry(0.62, 0.055, 0.56), slateMat, {
      p: [-0.22 + s * 0.24, 1.76, 0.22], r: [0, 0, -s * 0.68]
    }));
  });
  stationGrp.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14), trimCream, { p: [-0.22, 1.66, 0.46], r: [Math.PI / 2, 0, 0] }));
  [-0.96, -0.22, 0.52].forEach(wx => {
    const w = buildDetailWindow(0.32, 0.38, { frameCol: 0xf5eedf, glassCol: 0xffe49c, glow: 0.55 });
    w.position.set(wx, 0.74, 0.35); stationGrp.add(w);
  });
  stationGrp.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14), trimCream, { p: [-1.47, 1.44, -0.14], r: [0, 0, Math.PI / 2] }));

  // 站台波浪绿铁雨棚 + 3 根复古绿铁柱 + 候车长椅 + 行李箱
  const canopy = buildBeveledBlock(2.76, 0.06, 0.62, 0x567b72, { bevel: 0.012 });
  canopy.position.set(-0.22, 1.12, 0.50); canopy.rotation.x = 0.14; stationGrp.add(canopy);
  [-1.30, -0.22, 0.86].forEach(px => {
    stationGrp.add(mkMesh(new THREE.CylinderGeometry(0.030, 0.038, 0.86, 8), craftPaperMat(0x425b56), { p: [px, 0.65, 0.70] }));
  });
  const bench = buildBeveledBlock(0.56, 0.12, 0.20, 0x9b6d46, { bevel: 0.010 });
  bench.position.set(-0.76, 0.30, 0.54); stationGrp.add(bench);
  const luggage = buildBeveledBlock(0.24, 0.16, 0.14, 0x8a5838, { bevel: 0.010 });
  luggage.position.set(0.32, 0.30, 0.56); stationGrp.add(luggage);

  // 优雅砌砖时钟塔楼 + 奶油腰线 + 四面发光时钟盘 + 严密四坡灰瓦尖顶
  const tower = mkMesh(new THREE.BoxGeometry(0.76, 1.94, 0.76), brickTexMat, { p: [1.38, 1.19, -0.14] });
  stationGrp.add(tower);
  const belt = buildBeveledBlock(0.84, 0.08, 0.84, 0xf5eedf, { bevel: 0.012 });
  belt.position.set(1.38, 1.48, -0.14); stationGrp.add(belt);
  const eaves = buildBeveledBlock(0.86, 0.07, 0.86, 0xf5eedf, { bevel: 0.012 });
  eaves.position.set(1.38, 2.16, -0.14); stationGrp.add(eaves);
  stationGrp.add(mkMesh(new THREE.CylinderGeometry(0.06, 0.60, 0.68, 4), slateMat, {
    p: [1.38, 2.52, -0.14], r: [0, Math.PI / 4, 0]
  }));
  stationGrp.add(mkMesh(new THREE.SphereGeometry(0.065, 10, 8), goldMat, { p: [1.38, 2.88, -0.14] }));
  const dial = mkMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16), craftPaperMat(0xfffaf0, { emissive: 0xffe49c, emissiveIntensity: 0.25 }), {
    p: [1.38, 1.82, 0.25], r: [Math.PI / 2, 0, 0]
  });
  stationGrp.add(dial);
  const clockHand = mkMesh(new THREE.BoxGeometry(0.028, 0.16, 0.02), craftPaperMat(0x4a3e36), { p: [1.38, 1.86, 0.29] });
  stationGrp.add(clockHand);
  root.add(tagInteractive(stationGrp, 'house'));

  // 复古森林绿黄铜蒸汽火车头 + 暖光客车厢 + 10只辐条红车轮 + 柔和翻滚白蒸汽！
  const trainGrp = new THREE.Group();
  trainGrp.position.set(-0.22, 0.14, 0.72);
  const locoGreen = craftPaperMat(0x2e6450, { roughness: 0.52, metalness: 0.16 });
  const darkIron  = craftPaperMat(0x3f5b6e, { roughness: 0.44, metalness: 0.30 });

  const chassis = buildBeveledBlock(1.66, 0.14, 0.58, 0x3f5b6e, { bevel: 0.014 });
  chassis.position.set(0, 0.22, 0); trainGrp.add(chassis);
  trainGrp.add(mkMesh(new THREE.CylinderGeometry(0.25, 0.25, 1.02, 16), locoGreen, { p: [0.24, 0.50, 0], r: [0, 0, Math.PI / 2] }));
  [0.02, 0.36, 0.68].forEach(bx => {
    trainGrp.add(mkMesh(new THREE.TorusGeometry(0.255, 0.020, 8, 18), goldMat, { p: [bx, 0.50, 0], r: [0, Math.PI / 2, 0] }));
  });
  trainGrp.add(mkMesh(new THREE.SphereGeometry(0.12, 12, 10), goldMat, { p: [0.20, 0.74, 0] }));
  trainGrp.add(mkMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), craftPaperMat(0xfff0aa, { emissive: 0xffc848, emissiveIntensity: 1.15 }), { p: [0.76, 0.54, 0], r: [0, 0, Math.PI / 2] }));
  trainGrp.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.075, 0.40, 12), darkIron, { p: [0.56, 0.84, 0] }));
  trainGrp.add(mkMesh(new THREE.TorusGeometry(0.11, 0.022, 8, 14), goldMat, { p: [0.56, 1.04, 0], r: [Math.PI / 2, 0, 0] }));

  const cab = buildBeveledBlock(0.58, 0.66, 0.64, 0x2e6450, { bevel: 0.014 });
  cab.position.set(-0.48, 0.62, 0); trainGrp.add(cab);
  const cabRoof = buildBeveledBlock(0.72, 0.06, 0.72, 0xc84c3e, { bevel: 0.012 });
  cabRoof.position.set(-0.48, 0.98, 0); trainGrp.add(cabRoof);
  trainGrp.add(mkMesh(new THREE.BoxGeometry(0.24, 0.24, 0.67), craftPaperMat(0xffe8a6, { emissive: 0xffba48, emissiveIntensity: 0.62 }), { p: [-0.48, 0.70, 0] }));
  const bumper = buildBeveledBlock(0.20, 0.18, 0.52, 0xc84c3e, { bevel: 0.018 });
  bumper.position.set(0.88, 0.18, 0); trainGrp.add(bumper);

  const coach = buildBeveledBlock(1.40, 0.62, 0.60, 0xd8904a, { bevel: 0.016 });
  coach.position.set(-1.66, 0.56, 0); trainGrp.add(coach);
  const coachRoof = buildBeveledBlock(1.48, 0.08, 0.66, 0x5c4c40, { bevel: 0.016 });
  coachRoof.position.set(-1.66, 0.91, 0); trainGrp.add(coachRoof);
  [-2.04, -1.66, -1.28].forEach(wx => {
    trainGrp.add(mkMesh(new THREE.BoxGeometry(0.22, 0.22, 0.63), craftPaperMat(0xffe8a4, { emissive: 0xffba4a, emissiveIntensity: 0.58 }), { p: [wx, 0.60, 0] }));
  });

  const wheels = [];
  [-2.06, -1.26, -0.45, 0.12, 0.58].forEach(wx => {
    [-0.31, 0.31].forEach(wz => {
      const w = buildSpokedWheel(0.16, 0.045, 6, 0xc84c3e);
      w.position.set(wx, 0.16, wz);
      trainGrp.add(w);
      wheels.push(w);
    });
  });

  const trainSteam = createSoftSteamColumn({ count: 8, maxH: 1.18, baseR: 0.095, color: 0xffffff });
  trainSteam.group.position.set(0.56, 1.06, 0);
  trainGrp.add(trainSteam.group);
  root.add(tagInteractive(trainGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        trainGrp.position.x = -0.16 + Math.sin(t * 0.55) * 0.44;
        clockHand.rotation.z = -t * 0.5;
        wheels.forEach(w => { w.rotation.z = -Math.sin(t * 0.55) * 2.6; });
        trainSteam.update(t * 1.4);
      }
    }
  };
}

// ============================================================
// 14 · 云端热气球山谷 (hot_air_balloon) — 1:1 对齐 cover-book-14.jpg
// ============================================================
export function buildHotAirBalloonDiorama() {
  const root = new THREE.Group();

  // 1. 两侧有机剪纸梯田绿丘山谷 + 宽阔柔彩蜿蜒晴蓝溪流 + 拱形石桥 + 小径 + 森林树与5朵浮云
  const valley = new THREE.Group();
  const riverFlow = createFlowingWaterMesh(1.96, 2.52, {
    shape: 'curved-river', seed: 1.4, curveAmp: 0.16, riverWidth: 0.58,
    deepColor: 0x76c6d6, shallowColor: 0xc0eef4, foamColor: 0xf6feff,
    amp: 0.010, flowX: 0.1, flowZ: 1.0
  });
  riverFlow.mesh.position.set(0, 0.052, 0.02);
  valley.add(riverFlow.mesh);

  // 左右有机层叠梯田绿坡（告别生硬四方草块！）
  [-1, 1].forEach((side, si) => {
    const bank = buildOrganicPapercraftBase(1.12, 1.32, si === 0 ? 0x82ae64 : 0x8bb66c, {
      layers: 2, layerH: 0.055, lobeAmp: 0.095, seed: 1.4 + si * 1.1,
      stepColors: si === 0 ? [0x7da95e, 0x92bc72] : [0x84b066, 0x99c47a]
    });
    bank.position.set(side * 1.56, 0, 0.02);
    valley.add(bank);
    // 3 层阶梯山丘
    for (let t = 0; t < 3; t++) {
      const hill = mkMesh(
        new THREE.CylinderGeometry(0.95 - t * 0.24, 1.15 - t * 0.24, 0.18, 7),
        flatMat(t % 2 === 0 ? 0x739f56 : 0x88b468),
        { p: [side * (1.58 - t * 0.06), 0.16 + t * 0.17, -0.45 + si * 0.14] }
      );
      valley.add(hill);
    }
    valley.add(mkMesh(new THREE.ConeGeometry(0.56, 0.44, 6), flatMat(0x6c9950), { p: [side * 1.54, 0.80, -0.45 + si * 0.14] }));
    // 蜿蜒泥土小路
    valley.add(mkMesh(new THREE.BoxGeometry(1.45, 0.04, 0.24), flatMat(0xd5bd94), { p: [side * 1.38, 0.14, 0.68], r: [0, side * 0.14, 0] }));
  });

  // 跨河拱形石头小桥 + 双侧石护栏
  const bridge = new THREE.Group();
  bridge.position.set(0, 0.08, 0.68);
  const arch = buildFacetedArch(1.36, 0.46, 0.54, 0.18, 0xa8a092, 9);
  bridge.add(arch);
  [-0.24, 0.24].forEach(pz => {
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const bx = -0.64 + t * 1.28;
      const by = 0.20 + Math.sin(t * Math.PI) * 0.34;
      bridge.add(mkMesh(new THREE.BoxGeometry(0.20, 0.14, 0.08), flatMat(i % 2 ? 0xb5ada0 : 0x9f9789), { p: [bx, by, pz] }));
    }
  });
  valley.add(bridge);

  // 山谷小树（左2右3）
  [[-1.62, 0.68, 0.85], [-1.22, 0.92, 0.68], [1.18, 0.46, 0.62], [1.66, 0.84, 0.72], [1.96, 0.56, 0.90]].forEach(([tx, tz, sc], idx) => {
    const tr = new THREE.Group();
    tr.position.set(tx, 0.12, tz);
    tr.scale.setScalar(sc);
    tr.add(mkMesh(new THREE.CylinderGeometry(0.045, 0.07, 0.36, 5), flatMat(0x785032), { p: [0, 0.18, 0] }));
    tr.add(mkMesh(new THREE.IcosahedronGeometry(0.24, 1), flatMat(idx % 2 ? 0x67944b : 0x7ea95d), { p: [0, 0.48, 0] }));
    valley.add(tr);
  });

  // 5 朵悬浮折纸白云（带轻盈半透明纸片立柱）
  const clouds = [];
  [[-1.65, 1.08, 0.35, 0.66], [-1.36, 1.72, -0.62, 0.54], [-1.10, 0.78, 0.72, 0.42], [1.18, 1.66, -0.52, 0.58], [1.68, 1.18, 0.24, 0.64]].forEach(([cx, cy, cz, sc], idx) => {
    const cl = buildOrigamiCloud(sc, 0xf7f3ea);
    cl.position.set(cx, cy, cz);
    valley.add(cl);
    clouds.push({ g: cl, baseY: cy, ph: idx * 1.1 });
  });
  root.add(tagInteractive(valley, 'garden'));

  // 2. 中央 12 瓣彩条手雕大热气球（珊瑚红 / 暖姜黄 / 奶油白 / 孔雀蓝，完全对齐封面！）
  const balloon = new THREE.Group();
  balloon.position.set(0, 1.14, -0.04);
  const goreCols = [0xe07b67, 0xdfb158, 0x4b8d9a, 0xf2e4c8];
  const nGores = 12;
  for (let i = 0; i < nGores; i++) {
    const startA = (i / nGores) * Math.PI * 2;
    const slice = (Math.PI * 2) / nGores;
    const mat = flatMat(goreCols[i % goreCols.length], { roughness: 0.72 });
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.84, 3, 6, startA, slice, 0, Math.PI * 0.62), mat);
    upper.position.y = 1.12;
    balloon.add(upper);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.30, 0.72, 2, 2, true, startA, slice), mat);
    skirt.position.y = 0.50;
    balloon.add(skirt);
  }
  // 气囊底口环 + GLSL 有机流体火焰燃烧器（告别生硬锥体！）
  balloon.add(mkMesh(new THREE.TorusGeometry(0.28, 0.032, 8, 16), craftPaperMat(0x8a5f3b), { p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] }));
  const burnerFlame = createFluidFlameCluster({ scale: 0.36, sparkCount: 5, withLight: false });
  burnerFlame.group.position.set(0, -0.04, 0);
  balloon.add(burnerFlame.group);

  // 4 根斜拉悬索 + 编织藤篮 + 四角沙袋
  const ropeMat = flatMat(0x9b7548);
  [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([rx, rz]) => {
    const rCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(rx * 1.18, 0.14, rz * 1.18), new THREE.Vector3(rx, -0.34, rz)]);
    balloon.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 4, 0.011, 4, false), ropeMat));
  });
  balloon.add(mkMesh(new THREE.BoxGeometry(0.46, 0.36, 0.46), flatMat(0xb68652), { p: [0, -0.52, 0] }));
  for (let row = 0; row < 3; row++) {
    balloon.add(mkMesh(new THREE.BoxGeometry(0.49, 0.04, 0.49), flatMat(0x9a6d3e), { p: [0, -0.40 - row * 0.11, 0] }));
  }
  [[-0.25, 0], [0.25, 0]].forEach(([sx, sz]) => {
    balloon.add(mkMesh(new THREE.DodecahedronGeometry(0.06, 0), flatMat(0xd4b686), { p: [sx, -0.48, sz] }));
  });
  root.add(tagInteractive(balloon, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        riverFlow.update(t);
        balloon.position.y = 1.14 + Math.sin(t * 1.35) * 0.14;
        balloon.rotation.y = Math.sin(t * 0.55) * 0.24;
        burnerFlame.update(t);
        clouds.forEach(c => { c.g.position.y = c.baseY + Math.sin(t * 1.1 + c.ph) * 0.05; });
      }
    }
  };
}

// ============================================================
// 15 · 山顶星空天文台 (star_observatory) — 1:1 对齐 cover-book-15.jpg
// ============================================================
export function buildStarObservatoryDiorama() {
  const root = new THREE.Group();

  // 1. 左侧多面绿石山丘 + 两段石阶 + 铜绿开缝穹顶天文台 + 伸出黄铜望远镜
  const hillGrp = new THREE.Group();
  hillGrp.position.set(-1.12, 0.02, -0.05);
  hillGrp.add(mkMesh(new THREE.CylinderGeometry(1.16, 1.56, 0.54, 9), flatMat(0x8aa266), { p: [0, 0.27, 0] }));
  hillGrp.add(mkMesh(new THREE.CylinderGeometry(1.18, 1.38, 0.14, 9), flatMat(0xa59b84), { p: [0, 0.07, 0] }));

  // 左右两条绕坡石阶
  for (let s = 0; s < 5; s++) {
    hillGrp.add(mkMesh(new THREE.BoxGeometry(0.42, 0.10, 0.20), flatMat(0xb6afa0), {
      p: [-0.66 - s * 0.05, 0.52 - s * 0.10, 0.78 + s * 0.16], r: [0, 0.25, 0]
    }));
    hillGrp.add(mkMesh(new THREE.BoxGeometry(0.42, 0.10, 0.20), flatMat(0xb6afa0), {
      p: [0.58 + s * 0.11, 0.52 - s * 0.10, 0.74 + s * 0.14], r: [0, -0.45, 0]
    }));
  }

  // 铜绿圆筒塔身 + 拱形木门 + 开缝观测穹顶 + 伸出黄铜望远镜
  const patina = flatMat(0x6d9c8e, { roughness: 0.72 });
  const patinaDark = flatMat(0x527d70, { roughness: 0.76 });
  const brass = flatMat(0xcfa54c, { roughness: 0.34, metalness: 0.48 });
  hillGrp.add(mkMesh(new THREE.CylinderGeometry(0.76, 0.80, 0.72, 10), patina, { p: [0, 0.88, 0] }));
  hillGrp.add(mkMesh(new THREE.TorusGeometry(0.78, 0.055, 6, 12), patinaDark, { p: [0, 1.24, 0], r: [Math.PI / 2, 0, 0] }));
  // 入口门框
  hillGrp.add(mkMesh(new THREE.BoxGeometry(0.36, 0.44, 0.24), flatMat(0x88b0a2), { p: [0.34, 0.76, 0.68], r: [0, 0.44, 0] }));
  hillGrp.add(mkMesh(new THREE.BoxGeometry(0.22, 0.34, 0.26), flatMat(0x6b4b32), { p: [0.34, 0.72, 0.68], r: [0, 0.44, 0] }));

  // 可缓慢回转的开缝观测穹顶（左右双瓣留出观测缝 + 黄铜大折射镜筒）
  const domePivot = new THREE.Group();
  domePivot.position.set(0, 1.26, 0);
  domePivot.rotation.y = 0.52;
  domePivot.add(mkMesh(new THREE.SphereGeometry(0.74, 10, 7, 0.24, Math.PI * 0.78, 0, Math.PI / 2), patina));
  domePivot.add(mkMesh(new THREE.SphereGeometry(0.74, 10, 7, Math.PI * 1.02, Math.PI * 0.78, 0, Math.PI / 2), patinaDark));
  // 望远镜筒（多节黄铜镜筒 + 玻璃物镜）
  const scope = new THREE.Group();
  scope.position.set(0.16, 0.32, 0);
  scope.rotation.z = -0.92;
  scope.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.14, 0.92, 8), brass, { p: [0, 0.46, 0] }));
  scope.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8), flatMat(0xe2be68, { metalness: 0.5 }), { p: [0, 0.92, 0] }));
  scope.add(mkMesh(new THREE.CylinderGeometry(0.10, 0.10, 0.04, 8), flatMat(0x96cde2, { roughness: 0.12 }), { p: [0, 0.98, 0] }));
  domePivot.add(scope);
  hillGrp.add(domePivot);

  // 周围 5 棵尖柏树 + 折纸云朵 + 星星插牌
  [[-1.38, 0.10, 0.62, 0.78], [-1.22, 0.46, -0.58, 0.70], [0.94, 0.52, -0.42, 0.72], [1.14, 0.46, -0.14, 0.56]].forEach(([cx, cy, cz, sc]) => {
    const tr = new THREE.Group();
    tr.position.set(cx, cy, cz);
    tr.scale.setScalar(sc);
    tr.add(mkMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 5), flatMat(0x6e4a2e), { p: [0, 0.12, 0] }));
    tr.add(mkMesh(new THREE.ConeGeometry(0.24, 0.92, 6), flatMat(0x467252), { p: [0, 0.66, 0] }));
    hillGrp.add(tr);
  });
  const clL = buildOrigamiCloud(0.56, 0xf2e9d8);
  clL.position.set(-1.12, 2.04, -0.78);
  hillGrp.add(clL);
  root.add(tagInteractive(hillGrp, 'house'));

  // 2. 右侧独立雕塑级黄铜浑天太阳系仪（八角阶梯金底座 + 3 重交叉黄铜经纬环 + 发光金太阳 + 4 颗公转彩行星）
  const orrery = new THREE.Group();
  orrery.position.set(1.26, 0.04, 0.04);
  orrery.add(mkMesh(new THREE.CylinderGeometry(0.40, 0.48, 0.12, 8), brass, { p: [0, 0.06, 0] }));
  orrery.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.34, 0.14, 8), flatMat(0xb88e3a, { metalness: 0.46 }), { p: [0, 0.18, 0] }));
  orrery.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.12, 0.22, 8), brass, { p: [0, 0.34, 0] }));

  const sphereGrp = new THREE.Group();
  sphereGrp.position.set(0, 1.18, 0);
  // 3 个相交黄铜天球大环
  const ring1 = mkMesh(new THREE.TorusGeometry(0.84, 0.036, 6, 28), brass, { r: [0.35, 0.2, 0] });
  const ring2 = mkMesh(new THREE.TorusGeometry(0.76, 0.030, 6, 26), brass, { r: [1.32, 0.4, 0.3] });
  const ring3 = mkMesh(new THREE.TorusGeometry(0.62, 0.024, 6, 24), flatMat(0xe0b95c, { metalness: 0.48 }), { r: [0.85, -0.6, 0.5] });
  sphereGrp.add(ring1, ring2, ring3);

  const sun = mkMesh(new THREE.IcosahedronGeometry(0.24, 1), flatMat(0xffe06b, { emissive: 0xffb328, emissiveIntensity: 0.85 }));
  sphereGrp.add(sun);

  const planets = [
    { r: 0.42, sz: 0.085, col: 0xd96846, sp: 1.5, ph: 0.4, yOff: -0.14 },
    { r: 0.62, sz: 0.115, col: 0x5c96c8, sp: 1.0, ph: 2.1, yOff: 0.18 },
    { r: 0.78, sz: 0.125, col: 0xa47a6c, sp: 0.7, ph: 4.0, yOff: -0.22 },
    { r: 0.52, sz: 0.075, col: 0x7ac2a4, sp: 1.2, ph: 5.2, yOff: 0.24 }
  ].map(pd => {
    const p = mkMesh(new THREE.DodecahedronGeometry(pd.sz, 1), flatMat(pd.col));
    sphereGrp.add(p);
    return { mesh: p, ...pd };
  });
  orrery.add(sphereGrp);

  // 右前景 2 棵小柏树 + 星星插针 + 右侧折纸云
  const patchR = new THREE.Group();
  patchR.position.set(0.72, 0.02, 0.82);
  patchR.add(mkMesh(new THREE.CylinderGeometry(0.46, 0.52, 0.04, 6), flatMat(0x9ab274), { p: [0, 0.02, 0] }));
  patchR.add(mkMesh(new THREE.ConeGeometry(0.18, 0.76, 6), flatMat(0x467252), { p: [0.16, 0.42, 0] }));
  patchR.add(mkMesh(new THREE.ConeGeometry(0.14, 0.54, 6), flatMat(0x558460), { p: [-0.14, 0.30, 0.12] }));
  orrery.add(patchR);

  const st1 = buildStar5(0.16, 0.05, 0xe8c468); st1.position.set(-0.62, 1.54, -0.66); orrery.add(st1);
  const st2 = buildStar5(0.12, 0.04, 0xe8c468); st2.position.set(0.84, 0.92, 0.20); orrery.add(st2);
  const clR = buildOrigamiCloud(0.58, 0xf2e9d8); clR.position.set(0.56, 2.02, -0.78); orrery.add(clR);
  root.add(tagInteractive(orrery, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        domePivot.rotation.y = 0.52 + Math.sin(t * 0.45) * 0.32;
        ring1.rotation.y = t * 0.22;
        ring2.rotation.x = 1.32 + Math.sin(t * 0.35) * 0.18;
        planets.forEach(p => {
          const a = t * p.sp + p.ph;
          p.mesh.position.set(Math.cos(a) * p.r, p.yOff + Math.sin(a * 2) * 0.06, Math.sin(a) * p.r);
        });
      }
    }
  };
}

// ============================================================
// 16 · 珊瑚海底潜艇站 (coral_submarine) — 1:1 对齐 cover-book-16.jpg
// ============================================================
export function buildCoralSubmarineDiorama() {
  const root = new THREE.Group();

  // 1. 宽展孔雀蓝多阶层海底珊瑚台地（4 座阶梯珊瑚礁岛环绕中央潜艇海沟）
  const reefGrp = new THREE.Group();
  reefGrp.add(buildOrganicPapercraftBase(2.54, 1.38, 0x6ab4c0, {
    layers: 2, layerH: 0.042, lobeAmp: 0.095, seed: 1.6,
    stepColors: [0x64aebc, 0x82c8d2]
  }));

  function buildBranchCoral(col, sc = 1) {
    const g = new THREE.Group();
    const m = flatMat(col, { roughness: 0.72 });
    g.add(mkMesh(new THREE.CylinderGeometry(0.036 * sc, 0.055 * sc, 0.42 * sc, 5), m, { p: [0, 0.21 * sc, 0] }));
    [[-0.14, 0.42, 0.04, 0.58], [0.16, 0.44, -0.04, -0.62], [0.02, 0.48, 0.12, 0.18]].forEach(([bx, by, bz, rz]) => {
      g.add(mkMesh(new THREE.CylinderGeometry(0.022 * sc, 0.038 * sc, 0.36 * sc, 5), m, {
        p: [bx * sc, by * sc, bz * sc], r: [bz * 1.4, 0, rz]
      }));
    });
    return g;
  }

  // 4 座对称阶梯珊瑚台地
  const islandDefs = [
    [-1.46, -0.52, 0.92], [-1.42, 0.58, 0.88],
    [1.46, -0.52, 0.92],  [1.42, 0.58, 0.88]
  ];
  const coralCols = [0xe86c72, 0xeb848c, 0xd85c6c, 0xf09aa4];
  islandDefs.forEach(([ix, iz, sc], idx) => {
    const isl = new THREE.Group();
    isl.position.set(ix, 0.06, iz);
    isl.add(mkMesh(new THREE.CylinderGeometry(0.84 * sc, 0.96 * sc, 0.14, 7), flatMat(0x5da8b2), { p: [0, 0.07, 0] }));
    isl.add(mkMesh(new THREE.CylinderGeometry(0.62 * sc, 0.72 * sc, 0.14, 7), flatMat(0x82c2c6), { p: [0, 0.20, 0] }));
    // 分枝珊瑚 + 管状珊瑚 + 波浪海带 + 灰礁石
    const c1 = buildBranchCoral(coralCols[idx % 4], 1.15);
    c1.position.set(-0.18, 0.26, -0.06);
    isl.add(c1);
    const c2 = buildBranchCoral(coralCols[(idx + 1) % 4], 0.82);
    c2.position.set(0.24, 0.26, 0.12);
    c2.rotation.y = 1.2;
    isl.add(c2);
    // 海带波浪纸带
    for (let k = 0; k < 3; k++) {
      const kelp = mkMesh(new THREE.BoxGeometry(0.08, 0.72 + k * 0.16, 0.025), flatMat(k % 2 ? 0x5c8b5e : 0x72a26e), {
        p: [(idx < 2 ? -0.44 : 0.44) + k * 0.12, 0.56, -0.18 + k * 0.18],
        r: [0, k * 0.5, (k - 1) * 0.12]
      });
      isl.add(kelp);
    }
    isl.add(mkMesh(new THREE.DodecahedronGeometry(0.16, 0), flatMat(0x7c8e94), { p: [0.06, 0.34, 0.28], s: [1.2, 0.7, 1.0] }));
    reefGrp.add(isl);
  });

  // 4 条低多边形游动小鱼 + 10 颗上升晶莹泡泡
  const fishes = [];
  [[0xe87066, -0.78, 0.96, 0.35, 0], [0x6caad8, 0.88, 1.02, -0.22, 1.5], [0xf2b85c, 1.12, 0.76, 0.42, 3.0], [0x92cad4, -1.04, 0.84, -0.30, 4.5]].forEach(([col, fx, fy, fz, ph]) => {
    const f = buildOrigamiFish(col, 0.78);
    f.position.set(fx, fy, fz);
    reefGrp.add(f);
    fishes.push({ g: f, bx: fx, by: fy, bz: fz, ph });
  });
  const bubbles = [];
  const bubMat = flatMat(0xd6f4ff, { roughness: 0.1, transparent: true, opacity: 0.78 });
  [[-1.12, 1.2, -0.4], [-1.05, 1.65, -0.35], [1.15, 1.18, -0.32], [1.22, 1.70, -0.28], [-0.95, 1.05, 0.52], [0.98, 1.28, 0.46]].forEach(([bx, by, bz], i) => {
    const b = mkMesh(new THREE.IcosahedronGeometry(0.065 + (i % 2) * 0.03, 0), bubMat, { p: [bx, by, bz] });
    reefGrp.add(b);
    bubbles.push({ m: b, by, ph: i * 1.1 });
  });
  root.add(tagInteractive(reefGrp, 'garden'));

  // 2. 中央悬浮明黄探索号潜艇（3扇发光青蓝舷窗 + 潜望镜指挥塔 + 旋转四叶尾桨）
  const sub = new THREE.Group();
  sub.position.set(0, 1.38, 0.02);
  sub.rotation.y = 0.24;
  const subYel = flatMat(0xf2c641, { roughness: 0.48, metalness: 0.10 });
  const subGold = flatMat(0xdba628, { roughness: 0.42, metalness: 0.24 });
  const glowWin = flatMat(0x9bf4ff, { emissive: 0x4ad8f0, emissiveIntensity: 0.85, roughness: 0.16 });

  sub.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.36, 1.12, 10), subYel, { r: [0, 0, Math.PI / 2] }));
  sub.add(mkMesh(new THREE.SphereGeometry(0.36, 10, 8), subYel, { p: [-0.56, 0, 0], s: [1.1, 1, 1] }));
  sub.add(mkMesh(new THREE.ConeGeometry(0.36, 0.66, 10), subYel, { p: [0.88, 0, 0], r: [0, 0, -Math.PI / 2] }));

  // 两侧各 3 扇青蓝发光圆舷窗 + 金铜窗框
  [-0.32, 0.04, 0.40].forEach(px => {
    [-0.36, 0.36].forEach(pz => {
      sub.add(mkMesh(new THREE.CylinderGeometry(0.115, 0.115, 0.06, 10), subGold, { p: [px, 0.02, pz], r: [Math.PI / 2, 0, 0] }));
      sub.add(mkMesh(new THREE.CylinderGeometry(0.082, 0.082, 0.08, 10), glowWin, { p: [px, 0.02, pz], r: [Math.PI / 2, 0, 0] }));
    });
  });

  // 指挥塔 + 潜望镜 + 小舷窗
  sub.add(mkMesh(new THREE.CylinderGeometry(0.20, 0.24, 0.34, 8), subYel, { p: [-0.08, 0.44, 0] }));
  sub.add(mkMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 8), glowWin, { p: [-0.08, 0.46, 0], r: [Math.PI / 2, 0, 0] }));
  sub.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.048, 0.34, 6), subGold, { p: [-0.12, 0.72, 0] }));
  sub.add(mkMesh(new THREE.CylinderGeometry(0.046, 0.046, 0.16, 6), subGold, { p: [-0.20, 0.86, 0], r: [0, 0, Math.PI / 2] }));

  // 尾翼 + 旋转四叶螺旋桨
  sub.add(mkMesh(new THREE.BoxGeometry(0.24, 0.56, 0.05), subGold, { p: [0.96, 0, 0] }));
  sub.add(mkMesh(new THREE.BoxGeometry(0.24, 0.05, 0.52), subGold, { p: [0.96, 0, 0] }));
  const prop = new THREE.Group();
  prop.position.set(1.22, 0, 0);
  prop.add(mkMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6), subGold, { r: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    prop.add(mkMesh(new THREE.BoxGeometry(0.03, 0.22, 0.08), subGold, { p: [0.02, Math.cos(a) * 0.14, Math.sin(a) * 0.14], r: [a, 0.3, 0] }));
  }
  sub.add(prop);
  root.add(tagInteractive(sub, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        sub.position.y = 1.38 + Math.sin(t * 1.55) * 0.11;
        sub.rotation.z = Math.sin(t * 1.1) * 0.05;
        prop.rotation.x = t * 7.5;
        fishes.forEach(f => {
          f.g.position.x = f.bx + Math.sin(t * 1.4 + f.ph) * 0.16;
          f.g.position.y = f.by + Math.cos(t * 1.8 + f.ph) * 0.06;
        });
        bubbles.forEach(b => {
          b.m.position.y = b.by + ((t * 0.35 + b.ph) % 0.65);
        });
      }
    }
  };
}

// ============================================================
// 17 · 竹林熊猫亭院 (panda_bamboo) — 1:1 对齐 cover-book-17.jpg
// ============================================================
function buildSculptedPanda(scale = 1) {
  const g = new THREE.Group();
  const white = flatMat(0xfbf8f0, { roughness: 0.78 });
  const dark = flatMat(0x46484d, { roughness: 0.80 }); // 柔和暖炭灰，严守零纯黑
  const bam = flatMat(0x6da650);
  g.add(mkMesh(new THREE.IcosahedronGeometry(0.28 * scale, 1), white, { p: [0, 0.28 * scale, 0], s: [1.05, 1.08, 0.96] }));
  g.add(mkMesh(new THREE.CylinderGeometry(0.25 * scale, 0.28 * scale, 0.16 * scale, 8), dark, { p: [0, 0.44 * scale, 0] }));
  g.add(mkMesh(new THREE.IcosahedronGeometry(0.24 * scale, 1), white, { p: [0, 0.68 * scale, 0.04 * scale], s: [1.08, 0.96, 0.96] }));
  [-0.19, 0.19].forEach(ex => {
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.08 * scale, 0), dark, { p: [ex * scale, 0.88 * scale, 0.02 * scale] }));
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.065 * scale, 0), dark, { p: [ex * 0.48 * scale, 0.68 * scale, 0.22 * scale], s: [1.1, 0.85, 0.55] }));
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.095 * scale, 1), dark, { p: [ex * 1.12 * scale, 0.42 * scale, 0.14 * scale], s: [0.85, 1.35, 0.9], r: [0.45, 0, Math.sign(ex) * 0.35] }));
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.11 * scale, 1), dark, { p: [ex * 0.92 * scale, 0.14 * scale, 0.24 * scale], s: [0.9, 0.85, 1.35] }));
  });
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.042 * scale, 0), dark, { p: [0, 0.61 * scale, 0.26 * scale] }));
  // 怀抱翠绿小竹笋
  g.add(mkMesh(new THREE.CylinderGeometry(0.026 * scale, 0.030 * scale, 0.54 * scale, 6), bam, { p: [0.06 * scale, 0.44 * scale, 0.24 * scale], r: [0.22, 0, -0.45] }));
  return g;
}

export function buildPandaBambooDiorama() {
  const root = new THREE.Group();

  // 1. 两侧三阶翠绿苔坡 + 中央跌水清溪
  const stream = mkMesh(new THREE.BoxGeometry(0.64, 0.08, 2.52), flatMat(0x8bc2c6, { roughness: 0.22 }), { p: [-0.28, 0.04, 0.04] });
  root.add(stream);
  // 跌水小瀑布台阶
  root.add(mkMesh(new THREE.BoxGeometry(0.56, 0.24, 0.14), flatMat(0xb8e0e4), { p: [-0.28, 0.16, 0.52] }));

  // 左梯田苔坡 + 右观竹亭台地
  [
    { x: -1.42, z: 0.04, w: 1.85, d: 2.38, tiers: 3 },
    { x: 0.96,  z: 0.04, w: 2.38, d: 2.42, tiers: 3 }
  ].forEach((side, si) => {
    for (let t = 0; t < side.tiers; t++) {
      root.add(mkMesh(
        new THREE.CylinderGeometry((side.w * 0.52) - t * 0.22, (side.w * 0.58) - t * 0.22, 0.14, 7),
        flatMat(t % 2 === 0 ? 0x8ea96a : 0x9fb879),
        { p: [side.x, 0.07 + t * 0.13, side.z - t * 0.08], s: [1.1, 1, 1.05] }
      ));
    }
  });

  // 2. 六角竹木茅草观竹亭（6 根竹柱 + 雕花格栏 + 三级台阶 + 三层金黄茅草顶）
  const pav = new THREE.Group();
  pav.position.set(0.56, 0.36, -0.34);
  const bambooWood = flatMat(0xcfa56c, { roughness: 0.78 });
  const thatchA = flatMat(0xdec07c, { roughness: 0.88 });
  const thatchB = flatMat(0xcfad66, { roughness: 0.90 });

  pav.add(mkMesh(new THREE.CylinderGeometry(0.68, 0.74, 0.16, 6), bambooWood, { p: [0, 0.08, 0] }));
  for (let s = 0; s < 3; s++) {
    pav.add(mkMesh(new THREE.BoxGeometry(0.46, 0.06, 0.14), bambooWood, { p: [0, 0.12 - s * 0.055, 0.66 + s * 0.11] }));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    pav.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.048, 0.94, 6), bambooWood, { p: [Math.cos(a) * 0.58, 0.60, Math.sin(a) * 0.58] }));
    // 非入口边加围栏
    if (i !== 1) {
      const a2 = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
      const mx = (Math.cos(a) + Math.cos(a2)) * 0.29;
      const mz = (Math.sin(a) + Math.sin(a2)) * 0.29;
      pav.add(mkMesh(new THREE.BoxGeometry(0.56, 0.22, 0.04), bambooWood, { p: [mx, 0.30, mz], r: [0, -(a + a2) / 2 + Math.PI / 2, 0] }));
    }
  }
  // 3 层阶梯茅草六角顶 + 顶饰
  pav.add(mkMesh(new THREE.ConeGeometry(0.98, 0.30, 6), thatchA, { p: [0, 1.18, 0] }));
  pav.add(mkMesh(new THREE.ConeGeometry(0.74, 0.28, 6), thatchB, { p: [0, 1.40, 0] }));
  pav.add(mkMesh(new THREE.ConeGeometry(0.44, 0.26, 6), thatchA, { p: [0, 1.60, 0] }));
  pav.add(mkMesh(new THREE.BoxGeometry(0.14, 0.16, 0.14), thatchB, { p: [0, 1.76, 0] }));
  root.add(tagInteractive(pav, 'house'));

  // 3. 2 只坐姿抱竹大熊猫 + 14 根有竹节与尖叶的翠竹林 + 溪边石块
  const nature = new THREE.Group();
  const panda1 = buildSculptedPanda(0.92);
  panda1.position.set(0.68, 0.34, 0.58);
  panda1.rotation.y = 0.26;
  const panda2 = buildSculptedPanda(0.86);
  panda2.position.set(1.36, 0.32, 0.54);
  panda2.rotation.y = -0.34;
  nature.add(panda1, panda2);

  const bambooMat = flatMat(0x6fa154, { roughness: 0.72 });
  const nodeMat = flatMat(0x52803e, { roughness: 0.76 });
  const leafMat = flatMat(0x5c9046, { roughness: 0.70 });
  const stalks = [];
  const bambooCoords = [
    [-1.84, 0.12, 1.9], [-1.62, -0.22, 2.2], [-1.36, 0.08, 1.75], [-1.05, -0.58, 2.3],
    [-0.78, -0.42, 2.05], [-0.54, -0.74, 2.2], [1.44, -0.64, 2.25], [1.68, -0.32, 2.1],
    [1.86, 0.06, 1.85], [1.22, -0.78, 1.95], [1.96, -0.52, 2.0], [-1.52, -0.68, 1.8]
  ];
  bambooCoords.forEach(([bx, bz, bh], idx) => {
    const st = new THREE.Group();
    st.position.set(bx, 0.24, bz);
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      st.add(mkMesh(new THREE.CylinderGeometry(0.048 - s * 0.004, 0.052 - s * 0.004, bh / segs - 0.02, 6), bambooMat, { p: [0, (s + 0.5) * (bh / segs), 0] }));
      st.add(mkMesh(new THREE.TorusGeometry(0.054 - s * 0.004, 0.012, 4, 6), nodeMat, { p: [0, (s + 1) * (bh / segs), 0], r: [Math.PI / 2, 0, 0] }));
    }
    // 顶部与中段尖锐竹叶簇
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * Math.PI * 2 + idx;
      st.add(mkMesh(new THREE.ConeGeometry(0.055, 0.38, 3), leafMat, {
        p: [Math.cos(a) * 0.18, bh * (0.72 + (l % 3) * 0.12), Math.sin(a) * 0.18],
        r: [Math.sin(a) * 1.1, -a, -Math.cos(a) * 1.1],
        s: [1, 1, 0.22]
      }));
    }
    nature.add(st);
    stalks.push({ g: st, ph: idx * 0.7 });
  });

  // 苔石点缀
  [[-1.48, 0.34, 0.32, 0.22], [-0.72, 0.22, 0.38, 0.16], [1.82, 0.28, 0.68, 0.24]].forEach(([rx, ry, rz, r]) => {
    nature.add(mkMesh(new THREE.DodecahedronGeometry(r, 0), flatMat(0x8e8b7e), { p: [rx, ry, rz], s: [1.2, 0.8, 1.0] }));
  });
  root.add(tagInteractive(nature, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        panda1.rotation.z = Math.sin(t * 1.8) * 0.05;
        panda2.rotation.z = Math.cos(t * 1.6) * 0.05;
        stalks.forEach(s => { s.g.rotation.z = Math.sin(t * 1.2 + s.ph) * 0.032; });
      }
    }
  };
}

// ============================================================
// 18 · 企鹅冰山极地站 (penguin_iceberg) — 1:1 对齐 cover-book-18.jpg
// ============================================================
function buildSculptedPenguin(scarfColor, scale = 1) {
  const g = new THREE.Group();
  const slate = flatMat(0x465260, { roughness: 0.74 }); // 柔和冰川深岩灰蓝（零纯黑）
  const white = flatMat(0xfcfcf8, { roughness: 0.72 });
  const orange = flatMat(0xea8b34, { roughness: 0.66 });
  const scarf = flatMat(scarfColor, { roughness: 0.72 });
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.20 * scale, 1), slate, { p: [0, 0.28 * scale, 0], s: [0.94, 1.32, 0.90] }));
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.16 * scale, 1), white, { p: [0, 0.26 * scale, 0.09 * scale], s: [0.88, 1.18, 0.62] }));
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.15 * scale, 1), slate, { p: [0, 0.56 * scale, 0.02 * scale] }));
  g.add(mkMesh(new THREE.ConeGeometry(0.05 * scale, 0.12 * scale, 4), orange, { p: [0, 0.54 * scale, 0.18 * scale], r: [Math.PI / 2, 0, 0] }));
  // 针织彩围巾 + 垂坠围巾尾
  g.add(mkMesh(new THREE.TorusGeometry(0.15 * scale, 0.042 * scale, 6, 12), scarf, { p: [0, 0.44 * scale, 0.02 * scale], r: [Math.PI / 2, 0, 0] }));
  g.add(mkMesh(new THREE.BoxGeometry(0.075 * scale, 0.24 * scale, 0.03 * scale), scarf, { p: [0.05 * scale, 0.30 * scale, 0.16 * scale], r: [0, 0, 0.12] }));
  [-0.20, 0.20].forEach(wx => {
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.075 * scale, 0), slate, { p: [wx * scale, 0.30 * scale, 0], s: [0.38, 1.72, 0.85], r: [0, 0, Math.sign(wx) * 0.28] }));
  });
  [-0.08, 0.08].forEach(fx => {
    g.add(mkMesh(new THREE.BoxGeometry(0.09 * scale, 0.035 * scale, 0.15 * scale), orange, { p: [fx * scale, 0.02 * scale, 0.06 * scale] }));
  });
  return g;
}

export function buildPenguinIcebergDiorama() {
  const root = new THREE.Group();

  // 1:1 复刻新版日光极地企鹅冰湾 cover-book-18.jpg（彻底与27册北欧极光屋区隔！）
  const snowMat  = craftPaperMat(0xf7fafd, { roughness: 0.78 });
  const iceLight = craftPaperMat(0xc8e4ee, { roughness: 0.62 });
  const iceTeal  = craftPaperMat(0x8cc4d4, { roughness: 0.58 });
  const waterA   = craftPaperMat(0x7cc4d6, { roughness: 0.24 });
  const waterB   = craftPaperMat(0x5baac0, { roughness: 0.22 });

  // 1. 层叠冰川海湾底座 + 中央蜿蜒晴蓝浮冰河道 + 3块浮冰
  const leftShelf = buildBeveledBlock(2.25, 0.14, 2.52, 0xf6f9fc, { bevel: 0.024 });
  leftShelf.position.set(-1.32, 0.07, 0.06); root.add(leftShelf);
  const rightShelf = buildBeveledBlock(2.25, 0.14, 2.52, 0xf6f9fc, { bevel: 0.024 });
  rightShelf.position.set(1.32, 0.07, 0.06); root.add(rightShelf);
  root.add(mkMesh(new THREE.BoxGeometry(1.78, 0.05, 2.38), waterB, { p: [0.02, 0.03, 0.06] }));
  root.add(mkMesh(new THREE.BoxGeometry(1.42, 0.06, 2.18), waterA, { p: [0.02, 0.05, 0.14] }));
  [[-0.22, 0.09, 0.68, 0.18], [0.24, 0.09, 0.26, 0.24], [-0.14, 0.09, -0.22, 0.16]].forEach(([fx, fy, fz, r]) => {
    root.add(mkMesh(new THREE.CylinderGeometry(r, r * 1.06, 0.05, 6), snowMat, { p: [fx, fy, fz] }));
  });

  // 2. 左侧精雕多面晶莹冰川峰岭（晶莹阶梯山峰 + 柔白雪脊！）+ 弧形冰川大滑梯 + 右后冰峰 + 红色极地科考木屋 + 无线电塔
  const station = new THREE.Group();
  function buildGlacierPeak(x, y, z, rBot, h, colHex, sz = 0.82, rotY = 0.35) {
    const g = new THREE.Group();
    const baseH = h * 0.62;
    const topH = h * 0.42;
    const midR = rBot * 0.64;
    const baseM = mkMesh(new THREE.CylinderGeometry(midR, rBot, baseH, 6), craftPaperMat(colHex, { flatShading: true, roughness: 0.62 }), {
      p: [x, y + baseH * 0.5, z], s: [1, 1, sz], r: [0, rotY, 0]
    });
    const crownM = mkMesh(new THREE.CylinderGeometry(rBot * 0.16, midR * 1.02, topH, 6), snowMat, {
      p: [x, y + baseH + topH * 0.46, z], s: [1, 1, sz], r: [0, rotY + 0.18, 0]
    });
    g.add(baseM, crownM);
    return g;
  }
  // 晶莹层叠冰川主峰群（还原 cover-book-18.jpg 的阶梯折纸冰崖雕塑感）
  station.add(buildGlacierPeak(-1.78, 0.14, -0.52, 0.92, 1.48, 0x86c2d4, 0.84, 0.32));
  station.add(buildGlacierPeak(-1.26, 0.14, -0.66, 0.84, 1.82, 0xb8dfec, 0.78, 0.62));
  station.add(buildGlacierPeak(-1.92, 0.14, 0.02,  0.66, 0.88, 0xa2d2e0, 0.84, 0.25));
  station.add(buildGlacierPeak(-1.28, 0.14, -0.10, 0.64, 0.82, 0xd4ecf4, 0.86, 0.48));
  station.add(buildGlacierPeak(-0.78, 0.14, -0.58, 0.62, 1.12, 0x94ccd8, 0.78, 0.15));
  station.add(buildGlacierPeak(0.44,  0.14, -0.78, 0.86, 1.56, 0x98cedc, 0.74, 0.44));
  station.add(buildGlacierPeak(0.98,  0.14, -0.84, 0.66, 1.16, 0xc6e4f0, 0.74, 0.72));
  station.add(buildGlacierPeak(-2.08, 0.14, 0.54,  0.34, 0.52, 0xc0e0ec, 0.90, 0.28));

  // 标志性斜坡弧形冰滑梯（从冰崖平台自然滑入碧蓝海湾！）
  const slideGrp = new THREE.Group();
  slideGrp.position.set(-0.78, 0.48, 0.14);
  slideGrp.rotation.y = 0.48;
  const chute = buildBeveledBlock(0.56, 0.08, 1.48, 0xdcf0f6, { bevel: 0.016 });
  chute.rotation.x = 0.46; slideGrp.add(chute);
  [-0.27, 0.27].forEach(rx => {
    const rail = buildBeveledBlock(0.06, 0.14, 1.48, 0xf7fafd, { bevel: 0.012 });
    rail.position.set(rx, 0.06, 0);
    rail.rotation.x = 0.46;
    slideGrp.add(rail);
  });
  station.add(slideGrp);

  // 右侧冰川台地 + 红墙雪顶极地科考木屋（严密封脊双坡雪顶！）
  const cabinDeck = mkMesh(new THREE.CylinderGeometry(0.86, 0.96, 0.28, 8), iceLight, { p: [1.24, 0.28, -0.34], s: [1.05, 1, 0.80] });
  station.add(cabinDeck);
  station.add(mkMesh(new THREE.CylinderGeometry(0.84, 0.86, 0.05, 8), snowMat, { p: [1.24, 0.43, -0.34], s: [1.05, 1, 0.80] }));

  const cabin = new THREE.Group();
  cabin.position.set(1.16, 0.45, -0.36);
  cabin.rotation.y = -0.34;
  const timber = craftPaperMat(0xb89670, { roughness: 0.84 });
  const cabBody = buildBeveledBlock(0.86, 0.56, 0.74, 0xc8584a, { bevel: 0.014 });
  cabBody.position.y = 0.30; cabin.add(cabBody);
  const cabGable = buildGablePrism(0.86, 0.38, 0.74, 0xc8584a);
  cabGable.position.set(0, 0.58, 0);
  cabin.add(cabGable);
  [-1, 1].forEach(s => {
    const rf = buildBeveledBlock(0.64, 0.08, 0.92, 0xfafcff, { bevel: 0.018 });
    rf.position.set(s * 0.24, 0.76, 0);
    rf.rotation.z = -s * 0.72;
    cabin.add(rf);
  });
  // 严密雪脊封条（零屋脊缝隙！）
  cabin.add(mkMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 10), snowMat, { p: [0, 0.97, 0], r: [Math.PI / 2, 0, 0] }));
  cabin.add(mkMesh(new THREE.BoxGeometry(0.92, 0.06, 0.32), timber, { p: [0, 0.05, 0.48] }));
  [-0.38, 0.38].forEach(px => cabin.add(mkMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 6), timber, { p: [px, 0.28, 0.60] })));
  const wFront = buildDetailWindow(0.24, 0.24, { frameCol: 0xf7f2e6, glassCol: 0xffe49c, glow: 0.68 });
  wFront.position.set(0.18, 0.34, 0.38); cabin.add(wFront);
  const wSide = buildDetailWindow(0.22, 0.22, { frameCol: 0xf7f2e6, glassCol: 0xffe49c, glow: 0.62 });
  wSide.position.set(0.44, 0.34, 0); wSide.rotation.y = Math.PI / 2; cabin.add(wSide);
  cabin.add(mkMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.30, 6), craftPaperMat(0x88949c), { p: [0, 1.08, 0.26] }));
  cabin.add(mkMesh(new THREE.BoxGeometry(0.22, 0.04, 0.02), craftPaperMat(0x88949c), { p: [0, 1.19, 0.26] }));
  station.add(cabin);

  // 科考站旁木质桁架无线电塔
  const mast = new THREE.Group();
  mast.position.set(1.80, 0.44, -0.54);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    mast.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.020, 1.12, 6), timber, {
      p: [Math.cos(a) * 0.09, 0.56, Math.sin(a) * 0.09], r: [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14]
    }));
  }
  mast.add(mkMesh(new THREE.SphereGeometry(0.045, 8, 8), craftPaperMat(0xdc6252), { p: [0, 1.16, 0] }));
  station.add(mast);

  // 3 朵带纸艺立柄的折纸白云（1:1 呼应封面纸片立柱云朵！）
  const clouds = [];
  [[-1.02, 1.72, -0.78, 0.52, 0.55], [0.22, 1.94, -0.84, 0.62, 0.62], [1.14, 1.66, -0.74, 0.50, 0.52]].forEach(([cx, cy, cz, sc, stemH], idx) => {
    const cl = buildOrigamiCloud(sc, 0xfafcff);
    cl.position.set(cx, cy, cz);
    station.add(cl);
    station.add(mkMesh(new THREE.BoxGeometry(0.055, stemH, 0.025), craftPaperMat(0xf0ece4), { p: [cx, cy - stemH * 0.45, cz] }));
    clouds.push({ g: cl, baseY: cy, ph: idx * 1.4 });
  });
  root.add(tagInteractive(station, 'house'));

  // 3. 4 只可爱极地企鹅（1只俯身滑滑梯 + 2只在冰钓洞旁配小木桶 + 1只招手守木牌）
  const pengGrp = new THREE.Group();
  pengGrp.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14), waterB, { p: [-1.42, 0.145, 0.86] }));
  pengGrp.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.085, 0.16, 10), craftPaperMat(0xb8aa94), { p: [-1.04, 0.22, 0.84] }));

  const pFish1 = buildSculptedPenguin(0xd9584e, 0.94);
  pFish1.position.set(-1.66, 0.15, 0.72); pFish1.rotation.y = 0.62;
  const pFish2 = buildSculptedPenguin(0xf2c24c, 0.90);
  pFish2.position.set(-1.26, 0.15, 0.64); pFish2.rotation.y = -0.52;
  pengGrp.add(pFish1, pFish2);

  const pSlide = buildSculptedPenguin(0x52a6be, 0.86);
  pSlide.position.set(-0.78, 0.62, 0.16);
  pSlide.rotation.set(1.22, 0.48, 0);
  pengGrp.add(pSlide);

  const pWave = buildSculptedPenguin(0xe88258, 0.98);
  pWave.position.set(1.22, 0.15, 0.66); pWave.rotation.y = -0.34;
  pengGrp.add(pWave);

  const sign = new THREE.Group();
  sign.position.set(1.86, 0.15, 0.66);
  sign.rotation.y = -0.28;
  [-0.18, 0.18].forEach(sx => sign.add(mkMesh(new THREE.CylinderGeometry(0.025, 0.028, 0.48, 8), timber, { p: [sx, 0.24, 0] })));
  const board = buildBeveledBlock(0.56, 0.28, 0.05, 0xdcc29e, { bevel: 0.010 });
  board.position.set(0, 0.36, 0); sign.add(board);
  pengGrp.add(sign);
  root.add(tagInteractive(pengGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        pFish1.rotation.z = Math.sin(t * 2.2) * 0.07;
        pFish2.rotation.z = Math.cos(t * 2.0) * 0.07;
        pWave.rotation.z  = Math.sin(t * 2.5 + 1.2) * 0.09;
        const u = (t * 0.38) % 1;
        const slideOff = (u - 0.5) * 0.72;
        pSlide.position.set(-0.78 + slideOff * 0.46, 0.66 - slideOff * 0.48, 0.16 + slideOff * 0.88);
        clouds.forEach(c => { c.g.position.y = c.baseY + Math.sin(t * 1.1 + c.ph) * 0.04; });
      }
    }
  };
}

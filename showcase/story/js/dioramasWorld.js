// ============================================================
// DIORAMAS WAVE 5 v3 · C.R.A.F.T. 博物馆级 1:1 精雕（25–30 册）
// 全面接入 X-Designer GLSL 着色器与高辨识度角色雕塑：
//   25 · painter_atelier 塞纳河畔画室阁楼（斜顶天窗木梁 + 暖光法式格窗零纯黑 + 8幅画廊墙 + 颜料管/笔筒/画架）
//   26 · venice_canal    威尼斯拱桥水巷（GLSL 流动碧绿运河 + 6栋雕花阳台彩屋 + 里亚托石拱桥 + 海魂衫草帽船夫贡多拉）
//   27 · nordic_aurora   北欧极光玻璃雪屋（3层 GLSL 丝绸光柱北极光帷幕 + 暖居床铺玻璃穹顶 + 雕塑级分叉角白驯鹿）
//   28 · desert_oasis    丝路绿洲驼铃亭（GLSL 流动绿洲碧湖 + 雕塑级S颈双峰骆驼驼铃 + 松石肋纹穹顶驿亭 + 圆润棕榈叶）
//   29 · lantern_street  上元花灯古戏台（重檐翘角鎏金瓦顶 + 斗拱镂空栏杆 + 烫金匾额山水戏台屏 + 8盏流苏宫灯 + 戏鼓）
//   30 · castle_clock    童话齿轮钟楼城堡（GLSL 流动护城河 + 奶油石堡双尖塔红旗 + 罗马金钟 + 双咬合旋转金齿轮）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  mkMesh, tagInteractive, buildFoldedTerrain, buildFacetedArch, buildGablePrism, buildLayeredPine
} from './papercraftHelpers.js';
import {
  craftPaperMat, buildBeveledBlock, buildRoundedIvyPot, buildSoftRoseBloom,
  createFlowingWaterMesh, createAuroraCurtain, buildOrganicPapercraftBase,
  buildSculptedCamel, buildGondolaWithGondolier, buildSculptedReindeer
} from './craftShaders.js';

// ============================================================
// 25 · 塞纳河畔画室阁楼 (painter_atelier) — 1:1 精雕 cover-book-25.jpg
// ============================================================
export function buildPainterAtelierDiorama() {
  const root = new THREE.Group();

  const studio = new THREE.Group();
  // 精准朝向默认主视角（yaw=+0.34），让左画廊墙 8 幅油画与右法式格子窗同时 100% 舒展敞开！
  studio.rotation.y = -0.44;
  studio.scale.setScalar(1.02);

  const oakLight  = craftPaperMat(0xe2bc8c, { roughness: 0.78 });
  const oakMid    = craftPaperMat(0xd2a876, { roughness: 0.80 });
  const oakDark   = craftPaperMat(0x966740, { roughness: 0.82 });
  const wallCream = craftPaperMat(0xf8f3e8, { roughness: 0.86 });
  const trimCream = craftPaperMat(0xeae0ce, { roughness: 0.84 });
  const frameSage = craftPaperMat(0x6e7c78, { roughness: 0.56, metalness: 0.16 }); // 柔和灰绿钢窗框，零纯黑！
  const glassSky  = craftPaperMat(0xdaf0fc, { emissive: 0xc2e6fa, emissiveIntensity: 0.34, transparent: true, opacity: 0.58 });
  const sunPatch  = craftPaperMat(0xfff3cc, { emissive: 0xffe49c, emissiveIntensity: 0.36, transparent: true, opacity: 0.42 });

  // 1. 细腻倒角橡木人字/直拼木地板 + 阳光投射光斑 + 颜料点点地毯
  for (let i = 0; i < 9; i++) {
    const plank = buildBeveledBlock(2.54, 0.08, 0.27, i % 2 ? 0xe2bc8c : 0xd4aa78, { bevel: 0.008 });
    plank.position.set(0, 0.04, -1.12 + i * 0.28);
    studio.add(plank);
  }
  // 地面斜洒暖阳窗影光斑
  [[-0.25, 0.086, -0.35], [0.42, 0.086, -0.20]].forEach(([sx, sy, sz]) => {
    const patch = mkMesh(new THREE.BoxGeometry(0.58, 0.006, 0.72), sunPatch, { p: [sx, sy, sz], r: [0, 0.18, 0] });
    patch.userData.noShadow = true;
    studio.add(patch);
  });
  // 画室中央米白编织小地毯（带几滴彩色颜料点缀）
  const rug = buildBeveledBlock(1.16, 0.022, 0.86, 0xf2e8d6, { bevel: 0.008 });
  rug.position.set(-0.22, 0.09, 0.28);
  studio.add(rug);

  // 2. 右墙：巴黎法式大格窗 + 阁楼斜木梁 + 窗台圆润盆栽（独立可点击：window）
  const winWall = new THREE.Group();
  winWall.add(mkMesh(new THREE.BoxGeometry(2.54, 0.28, 0.12), wallCream, { p: [0, 1.76, -1.24] }));
  winWall.add(mkMesh(new THREE.BoxGeometry(2.54, 0.44, 0.12), wallCream, { p: [0, 0.26, -1.24] }));
  // 墙裙装饰线与窗台木板
  winWall.add(buildBeveledBlock(2.58, 0.06, 0.22, 0xeae0ce, { bevel: 0.010 }));
  winWall.children[winWall.children.length - 1].position.set(0, 0.49, -1.18);
  [-1.20, 0, 1.20].forEach(px => {
    winWall.add(mkMesh(new THREE.BoxGeometry(0.16, 1.84, 0.12), wallCream, { p: [px, 0.96, -1.24] }));
  });
  // 斜顶橡木桁架天窗屋梁（立体建筑层次大幅升级！）
  const roofSlope = buildBeveledBlock(2.56, 0.09, 0.76, 0xf2eadc, { bevel: 0.014 });
  roofSlope.position.set(0, 2.02, -0.96); roofSlope.rotation.x = 0.42; winWall.add(roofSlope);
  [-1.08, -0.36, 0.36, 1.08].forEach(bx => {
    const beam = buildBeveledBlock(0.08, 0.10, 0.82, 0x9c6e44, { bevel: 0.010 });
    beam.position.set(bx, 1.96, -0.94); beam.rotation.x = 0.42; winWall.add(beam);
  });

  // 两扇通透明亮法式格窗（零纯黑！柔灰绿窗棂 + 晴空微光玻璃 + 推开小气窗）
  [-0.58, 0.58].forEach(wx => {
    winWall.add(mkMesh(new THREE.BoxGeometry(0.98, 1.14, 0.03), glassSky, { p: [wx, 1.08, -1.24] }));
    for (let v = -2; v <= 2; v++) {
      winWall.add(mkMesh(new THREE.BoxGeometry(0.026, 1.16, 0.055), frameSage, { p: [wx + v * 0.23, 1.08, -1.22] }));
    }
    for (let h = -2; h <= 2; h++) {
      winWall.add(mkMesh(new THREE.BoxGeometry(1.00, 0.026, 0.055), frameSage, { p: [wx, 1.08 + h * 0.27, -1.22] }));
    }
    // 推开的透光小气窗（带玻璃，不再是黑方块！）
    const casement = new THREE.Group();
    casement.position.set(wx, 1.10, -1.16);
    casement.rotation.x = -0.34;
    casement.add(mkMesh(new THREE.BoxGeometry(0.42, 0.44, 0.02), glassSky));
    [[-0.21, 0, 0.022, 0.46], [0.21, 0, 0.022, 0.46], [0, 0.22, 0.44, 0.022], [0, -0.22, 0.44, 0.022]].forEach(([cx, cy, cw, ch]) => {
      casement.add(mkMesh(new THREE.BoxGeometry(cw, ch, 0.035), frameSage, { p: [cx, cy, 0] }));
    });
    winWall.add(casement);
  });
  // 窗台两盆圆润垂吊植物与小红陶花盆
  const pot1 = buildRoundedIvyPot(0xc46e4c, 0.72);
  pot1.position.set(0.96, 0.52, -1.14); winWall.add(pot1);
  const pot2 = buildRoundedIvyPot(0xd68c64, 0.58);
  pot2.position.set(-0.96, 0.52, -1.14); winWall.add(pot2);
  // 阁楼柔光顶灯
  const loftGlow = new THREE.PointLight(0xffdfb0, 1.25, 5.2);
  loftGlow.position.set(0.1, 1.65, -0.2); winWall.add(loftGlow);
  studio.add(tagInteractive(winWall, 'window'));

  // 3. 左墙：8 幅高定微缩画廊墙 + 挂壁置物木架 + 靠墙画布堆 + 画筒（独立可点击：gallery）
  const galWall = new THREE.Group();
  galWall.add(mkMesh(new THREE.BoxGeometry(0.12, 1.88, 2.54), wallCream, { p: [-1.24, 0.98, 0] }));
  const slopeL = buildBeveledBlock(0.12, 0.56, 1.56, 0xf8f3e8, { bevel: 0.012 });
  slopeL.position.set(-1.24, 1.98, -0.44); slopeL.rotation.x = 0.26; galWall.add(slopeL);
  // 墙裙木条
  galWall.add(mkMesh(new THREE.BoxGeometry(0.15, 0.06, 2.54), trimCream, { p: [-1.22, 0.49, 0] }));

  // 8 幅带多色笔触细节的木框画
  const paintings = [
    [-1.16, 1.48, -0.66, 0.38, 0.46, 0x6ca8c2, 0xf6d878],
    [-1.16, 1.54, -0.14, 0.42, 0.32, 0xf2c25c, 0xdc7658],
    [-1.16, 1.48,  0.42, 0.34, 0.40, 0x90ba84, 0xf6e6c4],
    [-1.16, 1.02, -0.72, 0.34, 0.36, 0xe8866c, 0xfaf0d8],
    [-1.16, 1.06, -0.20, 0.40, 0.44, 0x7cb490, 0x5c8ab4],
    [-1.16, 1.02,  0.34, 0.32, 0.34, 0xc29cd8, 0xf8d884],
    [-1.16, 1.24,  0.84, 0.34, 0.46, 0xe8a474, 0x6ea8b8],
    [-1.16, 1.66,  0.82, 0.24, 0.24, 0xf4a8b8, 0xfff6dc]
  ];
  paintings.forEach(([px, py, pz, w, h, c1, c2]) => {
    galWall.add(buildBeveledBlock(0.045, h, w, 0xa87648, { bevel: 0.008 }));
    galWall.children[galWall.children.length - 1].position.set(px, py, pz);
    galWall.add(mkMesh(new THREE.BoxGeometry(0.052, h - 0.07, w - 0.07), craftPaperMat(c1), { p: [px + 0.01, py, pz] }));
    galWall.add(mkMesh(new THREE.BoxGeometry(0.056, (h - 0.10) * 0.44, w - 0.11), craftPaperMat(c2), { p: [px + 0.014, py - h * 0.14, pz] }));
  });
  // 靠墙斜放 3 幅大画框 + 画纸卷筒 + 收纳木箱
  [0.64, 0.88, 1.06].forEach((kz, i) => {
    const lean = buildBeveledBlock(0.045, 0.52 - i * 0.10, 0.42 - i * 0.06, i === 1 ? 0xebe0ce : 0xfaf4e8, { bevel: 0.008 });
    lean.position.set(-1.04 + i * 0.07, 0.32 - i * 0.04, kz);
    lean.rotation.z = -0.16;
    galWall.add(lean);
  });
  const crate = buildBeveledBlock(0.44, 0.34, 0.36, 0xbe8e58, { bevel: 0.012 });
  crate.position.set(-0.84, 0.25, -0.82); galWall.add(crate);
  [[-1.02, -0.96, 0xf7efe0], [-0.90, -0.98, 0xe8d8c0]].forEach(([rx, rz, col]) => {
    galWall.add(mkMesh(new THREE.CylinderGeometry(0.052, 0.052, 0.72, 10), craftPaperMat(col), { p: [rx, 0.44, rz], r: [0.06, 0, -0.08] }));
  });
  studio.add(tagInteractive(galWall, 'gallery'));

  // 4. 左侧胡桃木三角大画架 + 印象派塞纳河日落油画（独立可点击：easel）
  const easel = new THREE.Group();
  easel.position.set(-0.56, 0.09, 0.32);
  easel.rotation.y = 0.78;
  [[-0.23, 0.64, 0.08, 0.12], [0.23, 0.64, 0.08, -0.12], [0, 0.62, -0.25, 0]].forEach(([lx, ly, lz, rz]) => {
    const leg = mkMesh(new THREE.CylinderGeometry(0.022, 0.026, 1.36, 8), oakDark, { p: [lx, ly, lz], r: [lz < 0 ? 0.26 : 0, 0, rz] });
    easel.add(leg);
  });
  const tray = buildBeveledBlock(0.72, 0.045, 0.13, 0x966740, { bevel: 0.008 });
  tray.position.set(0, 0.56, 0.12); easel.add(tray);
  const frameC = buildBeveledBlock(0.74, 0.70, 0.05, 0xc29258, { bevel: 0.010 });
  frameC.position.set(0, 0.92, 0.09); frameC.rotation.x = -0.12; easel.add(frameC);
  // 印象派日落塞纳河画布（多层云霞、太阳、远山、河面反光）
  [
    [0, 1.12, 0.120, 0xf8d274, 0.62, 0.18],
    [0, 0.95, 0.120, 0xef9472, 0.62, 0.18],
    [0, 0.76, 0.120, 0x5c96be, 0.62, 0.22],
    [0.06, 1.00, 0.128, 0xfff6be, 0.18, 0.18],
    [-0.14, 0.85, 0.126, 0x6e8c72, 0.28, 0.10]
  ].forEach(([x, y, z, c, w, h]) => {
    easel.add(mkMesh(new THREE.BoxGeometry(w, h, 0.014), craftPaperMat(c), { p: [x, y, z], r: [-0.12, 0, 0] }));
  });
  // 画架托盘上 2 支彩管颜料
  [[-0.18, 0xe86452], [0.16, 0x5292c8]].forEach(([tx, col]) => {
    easel.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.020, 0.12, 8), craftPaperMat(col), { p: [tx, 0.60, 0.15], r: [0, 0.3, Math.PI / 2] }));
  });
  studio.add(tagInteractive(easel, 'easel'));

  // 5. 窗前长橡木画桌 + 木质调色盘 + 彩笔筒 + 摊开素描本 + 颜料管 + 圆木凳（独立可点击：desk）
  const deskGrp = new THREE.Group();
  const desk = new THREE.Group();
  desk.position.set(0.46, 0.08, -0.56);
  const dTop = buildBeveledBlock(1.06, 0.065, 0.62, 0xd8ae7c, { bevel: 0.012 });
  dTop.position.y = 0.50; desk.add(dTop);
  [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]].forEach(([lx, lz]) => {
    desk.add(mkMesh(new THREE.CylinderGeometry(0.026, 0.030, 0.50, 8), oakDark, { p: [lx, 0.25, lz] }));
  });
  // 木调色盘与 6 色颜料滴
  const palette = new THREE.Group();
  palette.position.set(-0.14, 0.545, 0.06);
  palette.add(mkMesh(new THREE.CylinderGeometry(0.20, 0.20, 0.022, 16), craftPaperMat(0xead0a4), { s: [1.18, 1, 0.85] }));
  [0xd94b43, 0xf2b938, 0x4b87c4, 0x5ea368, 0xb075c9, 0xf6f0e4].forEach((c, idx) => {
    const a = (idx / 6) * Math.PI * 1.65;
    palette.add(mkMesh(new THREE.SphereGeometry(0.032, 8, 6), craftPaperMat(c), { p: [Math.cos(a) * 0.125, 0.02, Math.sin(a) * 0.10], s: [1, 0.55, 1] }));
  });
  desk.add(palette);
  // 摊开的水彩素描本
  desk.add(buildBeveledBlock(0.34, 0.025, 0.24, 0xfdf8ee, { bevel: 0.006 }));
  desk.children[desk.children.length - 1].position.set(0.28, 0.545, 0.08);
  desk.children[desk.children.length - 1].rotation.y = -0.18;
  // 陶瓷彩笔筒 + 5 支彩色画笔
  desk.add(mkMesh(new THREE.CylinderGeometry(0.068, 0.056, 0.16, 12), craftPaperMat(0xdc9e6c), { p: [-0.38, 0.61, -0.15] }));
  [[-0.02, 0.16, 0xc85844], [0.02, -0.18, 0x4e86b8], [0, 0.04, 0xe8b848], [-0.01, -0.10, 0x5c9a68], [0.025, 0.10, 0xa876c4]].forEach(([bx, rz, col]) => {
    desk.add(mkMesh(new THREE.CylinderGeometry(0.009, 0.011, 0.28, 6), craftPaperMat(col), { p: [-0.38 + bx, 0.72, -0.15], r: [0, 0, rz] }));
  });
  // 玻璃洗笔水杯 + 散落颜料管
  desk.add(mkMesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 10), craftPaperMat(0x98cce2, { transparent: true, opacity: 0.72 }), { p: [0.22, 0.585, -0.18] }));
  deskGrp.add(desk);

  // 三腿圆木画师凳
  const stool = new THREE.Group();
  stool.position.set(0.32, 0.08, 0.16);
  stool.add(mkMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.055, 16), oakMid, { p: [0, 0.35, 0] }));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    stool.add(mkMesh(new THREE.CylinderGeometry(0.022, 0.026, 0.36, 8), oakDark, {
      p: [Math.cos(a) * 0.11, 0.18, Math.sin(a) * 0.11], r: [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14]
    }));
  }
  deskGrp.add(stool);
  studio.add(tagInteractive(deskGrp, 'desk'));
  root.add(studio);

  return {
    root,
    animRefs: {
      onTick(t) {
        palette.rotation.y = Math.sin(t * 0.85) * 0.18;
      }
    }
  };
}

// ============================================================
// 26 · 威尼斯拱桥水巷 (venice_canal) — 1:1 精雕 + GLSL 流动运河水 + 海魂衫船夫贡多拉
// ============================================================
export function buildVeniceCanalDiorama() {
  const root = new THREE.Group();

  // 1. GLSL 实时流动翡翠碧绿威尼斯大运河水体（波纹流动 + 焦散闪光 + 岸边微沫，独立可点击：canal）
  const canalGrp = new THREE.Group();
  canalGrp.add(mkMesh(new THREE.BoxGeometry(5.1, 0.04, 2.72), craftPaperMat(0x286e6c), { p: [0, 0.02, 0.02] }));
  const flowingCanal = createFlowingWaterMesh(5.06, 2.68, {
    flowX: 0.20, flowZ: 1.0, amp: 0.020,
    deepColor: 0x2b7e7c, shallowColor: 0x62bfb6, foamColor: 0xe6faf6
  });
  flowingCanal.mesh.position.set(0, 0.075, 0.02);
  canalGrp.add(flowingCanal.mesh);
  root.add(tagInteractive(canalGrp, 'canal'));

  // 2. 两岸暖白倒角石砌堤岸 + 6 栋威尼斯彩屋（雕花石阳台、天竺葵花箱、百叶窗、红陶瓦顶，独立可点击：houses）
  const housesGrp = new THREE.Group();
  const stone = craftPaperMat(0xeee5d4, { roughness: 0.84 });
  const stoneShade = craftPaperMat(0xdcd1bc, { roughness: 0.86 });
  const roofTile = craftPaperMat(0xc86b4a, { roughness: 0.78 });
  const shutterG = craftPaperMat(0x4e7c6a);

  const quayL = buildBeveledBlock(1.52, 0.28, 2.68, 0xeee5d4, { bevel: 0.018 });
  quayL.position.set(-1.74, 0.15, 0.02);
  const quayR = buildBeveledBlock(1.52, 0.28, 2.68, 0xeee5d4, { bevel: 0.018 });
  quayR.position.set(1.74, 0.15, 0.02);
  housesGrp.add(quayL, quayR);
  // 岸边登船石阶
  housesGrp.add(buildBeveledBlock(0.42, 0.10, 0.26, 0x9c6e46, { bevel: 0.010 }));
  housesGrp.children[housesGrp.children.length - 1].position.set(-0.94, 0.14, 0.84);

  const houses = [
    { x: -1.86, z: -0.78, w: 0.94, h: 1.50, d: 0.84, col: 0xe49d7e, ry: 0.08 },
    { x: -1.62, z: 0.12,  w: 0.92, h: 1.40, d: 0.82, col: 0xf6ebd6, ry: 0.12 },
    { x: -1.88, z: 0.86,  w: 0.82, h: 1.12, d: 0.72, col: 0xe8b860, ry: 0.06 },
    { x: 1.04,  z: -0.96, w: 0.92, h: 1.58, d: 0.80, col: 0xedd388, ry: -0.06 },
    { x: 1.72,  z: -0.58, w: 0.86, h: 1.34, d: 0.78, col: 0xe08670, ry: -0.10 },
    { x: 1.86,  z: 0.34,  w: 0.96, h: 1.26, d: 0.84, col: 0xf2d49a, ry: -0.08 }
  ];
  houses.forEach((h, idx) => {
    const b = new THREE.Group();
    b.position.set(h.x, 0.29, h.z);
    b.rotation.y = h.ry;
    const wall = buildBeveledBlock(h.w, h.h, h.d, h.col, { bevel: 0.016 });
    wall.position.y = h.h / 2; b.add(wall);
    // 檐口线 + 四坡陶瓦顶 + 威尼斯漏斗形小烟囱
    b.add(buildBeveledBlock(h.w + 0.09, 0.065, h.d + 0.09, 0xeee5d4, { bevel: 0.010 }));
    b.children[b.children.length - 1].position.y = h.h + 0.03;
    b.add(mkMesh(new THREE.CylinderGeometry(0.14, Math.max(h.w, h.d) * 0.76, 0.44, 4), roofTile, {
      p: [0, h.h + 0.27, 0], r: [0, Math.PI / 4, 0], s: [h.w / Math.max(h.w, h.d) * 1.06, 1, h.d / Math.max(h.w, h.d) * 1.06]
    }));
    b.add(mkMesh(new THREE.CylinderGeometry(0.085, 0.058, 0.26, 8), craftPaperMat(0xdca88a), { p: [h.w * 0.24, h.h + 0.44, -0.10] }));

    const faceZ = h.d / 2 + 0.014;
    for (let fl = 0; fl < 2; fl++) {
      const wy = 0.50 + fl * 0.48;
      if (wy > h.h - 0.18) continue;
      [-0.22, 0.22].forEach(wx => {
        b.add(mkMesh(new THREE.BoxGeometry(0.15, 0.24, 0.03), craftPaperMat(0xffe6a6, { emissive: 0xffbc48, emissiveIntensity: 0.42 }), { p: [wx, wy, faceZ] }));
        b.add(mkMesh(new THREE.BoxGeometry(0.055, 0.24, 0.036), shutterG, { p: [wx - 0.10, wy, faceZ + 0.006] }));
        b.add(mkMesh(new THREE.BoxGeometry(0.055, 0.24, 0.036), shutterG, { p: [wx + 0.10, wy, faceZ + 0.006] }));
      });
    }
    // 雕花朱丽叶小阳台与粉红天竺葵花丛
    if (idx % 2 === 1) {
      b.add(buildBeveledBlock(0.50, 0.055, 0.18, 0xeee5d4, { bevel: 0.010 }));
      b.children[b.children.length - 1].position.set(0, 0.74, faceZ + 0.08);
      for (let k = -2; k <= 2; k++) {
        b.add(mkMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 6), stoneShade, { p: [k * 0.10, 0.83, faceZ + 0.15] }));
      }
      b.add(mkMesh(new THREE.BoxGeometry(0.50, 0.025, 0.035), stone, { p: [0, 0.90, faceZ + 0.15] }));
      const fl = buildSoftRoseBloom(0xee8a9c, 0xffe4a8, 0.42);
      fl.position.set(0.10, 0.80, faceZ + 0.11); b.add(fl);
    }
    b.add(buildBeveledBlock(0.22, 0.36, 0.04, 0x764c30, { bevel: 0.010 }));
    b.children[b.children.length - 1].position.set(0, 0.18, faceZ);
    housesGrp.add(b);
  });

  // 4 根红白/蓝白条纹系船柱 (Pali)
  [[-0.84, 0.62, 0x3b76a8], [-1.02, -0.66, 0xc8463e], [0.84, 0.56, 0x3b76a8], [1.14, 0.62, 0xc8463e]].forEach(([px, pz, col]) => {
    for (let s = 0; s < 5; s++) {
      housesGrp.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.042, 0.14, 10), craftPaperMat(s % 2 ? 0xfaf6ee : col), { p: [px, 0.14 + s * 0.14, pz] }));
    }
    housesGrp.add(mkMesh(new THREE.SphereGeometry(0.052, 10, 8), craftPaperMat(0xe2b652, { metalness: 0.36 }), { p: [px, 0.83, pz] }));
  });
  root.add(tagInteractive(housesGrp, 'houses'));

  // 3. 中央圆润倒角白石拱桥（独立可点击：bridge）
  const bridge = new THREE.Group();
  bridge.position.set(0, 0.12, -0.10);
  bridge.add(buildFacetedArch(2.12, 0.68, 0.72, 0.20, 0xeee6d6, 13));
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const bx = -0.96 + t * 1.92;
    const by = 0.24 + Math.sin(t * Math.PI) * 0.56;
    const step = buildBeveledBlock(0.22, 0.085, 0.66, 0xeee5d4, { bevel: 0.012 });
    step.position.set(bx, by, 0); bridge.add(step);
    [-0.34, 0.34].forEach(pz => {
      const bal = buildBeveledBlock(0.17, 0.22, 0.075, 0xe0d6c2, { bevel: 0.012 });
      bal.position.set(bx, by + 0.14, pz); bridge.add(bal);
    });
  }
  root.add(tagInteractive(bridge, 'bridge'));

  // 4. 一眼可认威尼斯海魂衫草帽船夫 + 贡多拉小船（独立可点击：gondola）
  const gondola = buildGondolaWithGondolier(1.06);
  gondola.position.set(0.24, 0.12, 0.62);
  gondola.rotation.y = -0.28;
  root.add(tagInteractive(gondola, 'gondola'));

  return {
    root,
    animRefs: {
      onTick(t) {
        flowingCanal.update(t);
        gondola.position.x = 0.24 + Math.sin(t * 0.68) * 0.36;
        gondola.position.y = 0.12 + Math.sin(t * 2.0) * 0.032;
        gondola.rotation.z = Math.sin(t * 1.5) * 0.045;
        if (gondola.userData.oar) {
          gondola.userData.oar.rotation.x = 0.58 + Math.sin(t * 2.2) * 0.20;
        }
      }
    }
  };
}

// ============================================================
// 27 · 北欧极光玻璃雪屋 (nordic_aurora) — GLSL 真实丝绸极光帷幕 + 暖居穹顶 + 雕塑级驯鹿
// ============================================================
export function buildNordicAuroraDiorama() {
  const root = new THREE.Group();

  // 1. 柔和起伏粉雪有机剪纸雪谷底盘（告别死板四方板！）
  const snowField = buildOrganicPapercraftBase(2.58, 1.44, 0xe8f0f6, {
    layers: 2, layerH: 0.055, lobeAmp: 0.08, seed: 2.7,
    stepColors: [0xe6eef6, 0xf3f7fb]
  });
  root.add(snowField);

  // 2. 居中拉丝香槟金框测地线玻璃雪屋 + 室内暖居小床与床头灯（独立可点击：igloo）
  const domeGrp = new THREE.Group();
  domeGrp.position.set(-0.14, 0.16, 0.04);
  const gold = craftPaperMat(0xdcb45c, { roughness: 0.32, metalness: 0.44 });
  const glass = craftPaperMat(0xe2f6ff, { roughness: 0.10, metalness: 0.08, transparent: true, opacity: 0.28, side: THREE.DoubleSide });

  domeGrp.add(mkMesh(new THREE.CylinderGeometry(0.96, 1.04, 0.10, 18), craftPaperMat(0xeef4f8), { p: [0, 0.05, 0] }));
  domeGrp.add(mkMesh(new THREE.SphereGeometry(0.88, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass, { p: [0, 0.10, 0] }));
  // 香槟金测地线经纬圆管骨架
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    domeGrp.add(mkMesh(new THREE.TorusGeometry(0.885, 0.020, 7, 22, Math.PI), gold, { p: [0, 0.10, 0], r: [0, a, 0] }));
  }
  [0.24, 0.56, 0.78].forEach(lat => {
    const r = Math.sqrt(Math.max(0.01, 0.885 * 0.885 - lat * lat));
    domeGrp.add(mkMesh(new THREE.TorusGeometry(r, 0.018, 7, 24), gold, { p: [0, 0.10 + lat, 0], r: [Math.PI / 2, 0, 0] }));
  });
  // 室内温暖微缩木床 + 红格被褥 + 暖光床头吊灯
  const bed = buildBeveledBlock(0.64, 0.14, 0.44, 0xa8784e, { bevel: 0.014 });
  bed.position.set(-0.14, 0.18, -0.06); domeGrp.add(bed);
  const quilt = buildBeveledBlock(0.56, 0.08, 0.42, 0xd8786e, { bevel: 0.018 });
  quilt.position.set(-0.10, 0.26, -0.06); domeGrp.add(quilt);
  const pillow = buildBeveledBlock(0.14, 0.08, 0.34, 0xfffaf0, { bevel: 0.018 });
  pillow.position.set(-0.36, 0.27, -0.06); domeGrp.add(pillow);
  const lantern = mkMesh(new THREE.SphereGeometry(0.11, 12, 10), craftPaperMat(0xffecaa, { emissive: 0xffb838, emissiveIntensity: 1.45 }), { p: [0, 0.72, 0] });
  domeGrp.add(lantern);
  const iglooGlow = new THREE.PointLight(0xffc25c, 1.8, 4.4);
  iglooGlow.position.set(0, 0.62, 0.05); domeGrp.add(iglooGlow);

  // 雪屋入口暖木小玄关
  const entry = new THREE.Group();
  entry.position.set(0.34, 0.10, 0.78);
  entry.rotation.y = 0.38;
  entry.add(buildBeveledBlock(0.48, 0.46, 0.34, 0xf6f8fb, { bevel: 0.016 }));
  entry.children[0].position.y = 0.23;
  entry.add(mkMesh(new THREE.BoxGeometry(0.30, 0.36, 0.36), craftPaperMat(0xffe49c, { emissive: 0xffb236, emissiveIntensity: 0.92 }), { p: [0, 0.18, 0] }));
  entry.add(buildBeveledBlock(0.50, 0.055, 0.38, 0xdcb45c, { bevel: 0.010 }));
  entry.children[entry.children.length - 1].position.y = 0.46;
  domeGrp.add(entry);
  root.add(tagInteractive(domeGrp, 'igloo'));

  // 3. 右侧一眼可辨识雕塑级北欧白驯鹿（独立可点击：reindeer）
  const deer = buildSculptedReindeer(1.06);
  deer.position.set(1.12, 0.14, 0.28);
  deer.rotation.y = -0.40;
  root.add(tagInteractive(deer, 'reindeer'));

  // 4. 两侧 5 棵覆雪冷杉松树与雪丘（独立可点击：pines）
  const pineGrp = new THREE.Group();
  [
    [-1.78, 0.12, 0.32, 1.02], [-1.24, 0.12, 0.66, 0.76],
    [-1.58, 0.12, -0.58, 0.86], [1.66, 0.12, -0.34, 0.96], [2.02, 0.12, 0.12, 0.72]
  ].forEach(([px, py, pz, sc]) => {
    const p = buildLayeredPine(sc, 0x568276, 0xf6f9fc, 3);
    p.position.set(px, py, pz);
    pineGrp.add(p);
  });
  root.add(tagInteractive(pineGrp, 'pines'));

  // 5. 3 层 X-Designer GLSL 真实丝绸光柱极光帷幕（彻底淘汰呆板塑料条与生硬灰拱！独立可点击：aurora）
  const auroraCurtain = createAuroraCurtain();
  root.add(tagInteractive(auroraCurtain.group, 'aurora'));

  return {
    root,
    animRefs: {
      onTick(t) {
        auroraCurtain.update(t);
        lantern.material.emissiveIntensity = 1.25 + Math.sin(t * 3.8) * 0.24;
        deer.rotation.y = -0.40 + Math.sin(t * 0.85) * 0.08;
      }
    }
  };
}

// ============================================================
// 28 · 丝路绿洲驼铃亭 (desert_oasis) — GLSL 流动绿洲碧湖 + 雕塑级双峰骆驼 + 圆润棕榈
// ============================================================
export function buildDesertOasisDiorama() {
  const root = new THREE.Group();

  // 1. 起伏柔暖金色沙漠大沙丘（含环绕绿洲的多面体立体沙脊，1:1 对标 cover-book-28.jpg！）
  const dunes = buildFoldedTerrain(5.1, 2.75, 0.14, 0xe8c47e, { amp: 0.24, segX: 12, segZ: 7, seed: 28 });
  dunes.position.y = 0.03;
  root.add(dunes);
  // 立体多面体暖金沙丘山脊（左后、右后、左前立体环抱绿洲）
  [
    [-1.92, 0.26, -0.78, 0.85, 0.56, 0xe4bc72],
    [-2.08, 0.22, 0.42, 0.72, 0.44, 0xecd08c],
    [1.92, 0.24, -0.74, 0.82, 0.52, 0xe2b86c],
    [-1.42, 0.18, 0.86, 0.58, 0.32, 0xefd492]
  ].forEach(([dx, dy, dz, dr, dh, col]) => {
    root.add(mkMesh(new THREE.ConeGeometry(dr, dh, 5), craftPaperMat(col, { roughness: 0.88 }), { p: [dx, dy, dz], s: [1.25, 1, 0.88] }));
  });

  // 2. GLSL 实时流动翡翠绿洲泉湖（波光潋滟 + 岸边微浪白沫，独立可点击：lake）
  const lakeGrp = new THREE.Group();
  lakeGrp.position.set(0.14, 0.16, 0.34);
  lakeGrp.add(mkMesh(new THREE.CylinderGeometry(1.04, 1.12, 0.06, 20), craftPaperMat(0xd4b67c), { p: [0, 0.02, 0], s: [1.18, 1, 0.74] }));
  const oasisWater = createFlowingWaterMesh(2.24, 1.44, {
    shape: 'organic', seed: 2.8, flowX: 0.85, flowZ: 0.35, amp: 0.014,
    deepColor: 0x5ebbb8, shallowColor: 0xa6e4dc, foamColor: 0xf4fdfc
  });
  oasisWater.mesh.position.set(0, 0.068, 0);
  lakeGrp.add(oasisWater.mesh);
  root.add(tagInteractive(lakeGrp, 'lake'));

  // 3. 左侧西域红砂岩松石穹顶驿亭（肋纹松石圆顶 + 金新月顶饰 + 倒角拱门 + 陶罐，独立可点击：pavilion）
  const pav = new THREE.Group();
  pav.position.set(-0.78, 0.20, -0.36);
  pav.rotation.y = 0.32;
  const adobe = craftPaperMat(0xd49266, { roughness: 0.86 });
  const adobeDark = craftPaperMat(0xba784e, { roughness: 0.88 });
  const turq = craftPaperMat(0x4eaab4, { roughness: 0.56 });
  const goldMat = craftPaperMat(0xe5bc54, { roughness: 0.34, metalness: 0.38 });

  pav.add(mkMesh(new THREE.CylinderGeometry(0.84, 0.90, 0.78, 12), adobe, { p: [0, 0.39, 0] }));
  pav.add(mkMesh(new THREE.TorusGeometry(0.85, 0.048, 8, 20), adobeDark, { p: [0, 0.78, 0], r: [Math.PI / 2, 0, 0] }));
  pav.add(mkMesh(new THREE.CylinderGeometry(0.56, 0.62, 0.18, 12), adobe, { p: [0, 0.88, 0] }));
  // 光滑肋纹松石绿圆顶 + 金色尖顶
  pav.add(mkMesh(new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), turq, { p: [0, 0.96, 0], s: [1, 1.14, 1] }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    pav.add(mkMesh(new THREE.TorusGeometry(0.555, 0.015, 6, 18, Math.PI), craftPaperMat(0x66c2ca), { p: [0, 0.96, 0], r: [0, a, 0], s: [1, 1.14, 1] }));
  }
  pav.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.032, 0.24, 8), goldMat, { p: [0, 1.66, 0] }));
  pav.add(mkMesh(new THREE.SphereGeometry(0.055, 10, 8), goldMat, { p: [0, 1.78, 0] }));
  // 暖光马蹄拱门与石阶
  pav.add(buildBeveledBlock(0.46, 0.54, 0.26, 0x764228, { bevel: 0.020 }));
  pav.children[pav.children.length - 1].position.set(0.22, 0.29, 0.76);
  pav.children[pav.children.length - 1].rotation.y = 0.26;
  for (let s = 0; s < 3; s++) {
    const st = buildBeveledBlock(0.56, 0.065, 0.16, 0xd89c70, { bevel: 0.010 });
    st.position.set(0.24, 0.04 - s * 0.035, 0.94 + s * 0.11);
    st.rotation.y = 0.26;
    pav.add(st);
  }
  // 侧翼小拱楼与门口双耳陶罐
  const wing = buildBeveledBlock(0.56, 0.58, 0.56, 0xbe7c52, { bevel: 0.018 });
  wing.position.set(-0.86, 0.29, 0.16); pav.add(wing);
  pav.add(mkMesh(new THREE.SphereGeometry(0.09, 10, 8), craftPaperMat(0xc86446), { p: [0.68, 0.12, 0.68], s: [0.85, 1.25, 0.85] }));
  root.add(tagInteractive(pav, 'pavilion'));

  // 4. 两株舒展弯曲椰枣树（零尖刺圆润羽叶！独立可点击：palm）
  const palmGrp = new THREE.Group();
  function buildSmoothPalm(x, z, bendDir, hSc) {
    const pg = new THREE.Group();
    pg.position.set(x, 0.18, z);
    const segs = 7;
    let cx = 0, cy = 0;
    for (let s = 0; s < segs; s++) {
      const tilt = bendDir * (0.10 + s * 0.055);
      pg.add(mkMesh(new THREE.CylinderGeometry(0.058 - s * 0.004, 0.074 - s * 0.004, 0.24 * hSc, 10), craftPaperMat(s % 2 ? 0x9b6b42 : 0x865936), {
        p: [cx, cy + 0.12 * hSc, 0], r: [0, 0, -tilt]
      }));
      cx += Math.sin(tilt) * 0.19 * hSc;
      cy += Math.cos(tilt) * 0.20 * hSc;
    }
    const crown = new THREE.Group();
    crown.position.set(cx, cy, 0);
    // 串串金椰枣果
    for (let d = 0; d < 4; d++) {
      const a = (d / 4) * Math.PI * 2;
      crown.add(mkMesh(new THREE.SphereGeometry(0.045, 7, 6), craftPaperMat(0xc87438), { p: [Math.cos(a) * 0.09, -0.05, Math.sin(a) * 0.09] }));
    }
    // 8 支圆润垂拱羽状棕榈大叶（零尖刺锥体！）
    const leafGeo = new THREE.SphereGeometry(0.12, 10, 7);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Group();
      frond.rotation.y = a;
      for (let k = 0; k < 3; k++) {
        const seg = new THREE.Mesh(leafGeo, craftPaperMat(i % 2 ? 0x5c9656 : 0x74ae68, { roughness: 0.76 }));
        seg.scale.set(1.65 - k * 0.25, 0.20, 0.72 - k * 0.12);
        seg.position.set(0.18 + k * 0.22, 0.05 - k * 0.075, 0);
        seg.rotation.z = -0.18 - k * 0.34;
        frond.add(seg);
      }
      crown.add(frond);
    }
    pg.add(crown);
    return { pg, crown };
  }
  const palm1 = buildSmoothPalm(0.32, -0.72, 0.85, 1.06);
  const palm2 = buildSmoothPalm(1.42, -0.18, -0.92, 0.96);
  palmGrp.add(palm1.pg, palm2.pg);
  root.add(tagInteractive(palmGrp, 'palm'));

  // 5. 右前景一眼可认丝路双峰骆驼（S型长颈 + 清晰双峰 + 红金鞍毯 + 金铃铛！独立可点击：camel）
  const camel = buildSculptedCamel(1.16);
  camel.position.set(1.26, 0.20, 0.64);
  camel.rotation.y = 0.42;
  root.add(tagInteractive(camel, 'camel'));

  return {
    root,
    animRefs: {
      onTick(t) {
        oasisWater.update(t);
        palm1.crown.rotation.z = Math.sin(t * 1.4) * 0.055;
        palm2.crown.rotation.z = Math.cos(t * 1.3) * 0.055;
        camel.rotation.z = Math.sin(t * 1.7) * 0.025;
      }
    }
  };
}

// ============================================================
// 29 · 上元花灯古戏台 (lantern_street) — 1:1 皇家精雕 cover-book-29.jpg
// 雕栏须弥座 + 斗拱镂空重檐翘角鎏金瓦顶 + 烫金匾额 + 暖光山水戏屏 + 戏鼓 + 8盏流苏宫灯
// ============================================================
export function buildLanternStreetDiorama() {
  const root = new THREE.Group();

  // 1. 浅暖青石板庭院基座 + 太湖石盆景（严守安全深宽，让重檐戏台宏伟填满书页！）
  const court = buildBeveledBlock(4.46, 0.09, 2.54, 0xf0e7d6, { bevel: 0.020 });
  court.position.set(0, 0.045, 0.04); root.add(court);
  [[-1.78, 0.16, 0.74, 0.20], [1.80, 0.14, 0.44, 0.18]].forEach(([rx, ry, rz, sc]) => {
    root.add(mkMesh(new THREE.SphereGeometry(sc, 10, 8), craftPaperMat(0xe2dad0), { p: [rx, ry, rz], s: [1.3, 0.72, 0.92] }));
  });

  const wood     = craftPaperMat(0xcba678, { roughness: 0.80 });
  const woodDark = craftPaperMat(0xa47c52, { roughness: 0.84 });
  const redCol   = craftPaperMat(0xb83830, { roughness: 0.58 });
  const redDeep  = craftPaperMat(0x962c26, { roughness: 0.62 });
  const goldRoof = craftPaperMat(0xebc662, { roughness: 0.46, metalness: 0.22 });
  const goldTrim = craftPaperMat(0xd6a43e, { roughness: 0.38, metalness: 0.34 });

  // 2. 须弥座台基 + 雕栏双石阶（独立可点击：steps）
  const stepsGrp = new THREE.Group();
  stepsGrp.position.set(0, 0.09, -0.06);
  const podium = buildBeveledBlock(3.04, 0.36, 1.82, 0xcba678, { bevel: 0.018 });
  podium.position.y = 0.18; stepsGrp.add(podium);
  const podiumTrim = buildBeveledBlock(3.12, 0.06, 1.90, 0xb0895c, { bevel: 0.012 });
  podiumTrim.position.y = 0.36; stepsGrp.add(podiumTrim);

  // 正前 + 左侧 4 级雕栏踏阶
  for (let s = 0; s < 4; s++) {
    const fSt = buildBeveledBlock(0.84, 0.085, 0.14, 0xb68e60, { bevel: 0.010 });
    fSt.position.set(0.24, 0.32 - s * 0.085, 0.96 + s * 0.11); stepsGrp.add(fSt);
    const lSt = buildBeveledBlock(0.14, 0.085, 0.58, 0xb68e60, { bevel: 0.010 });
    lSt.position.set(-1.58 - s * 0.11, 0.32 - s * 0.085, 0.10); stepsGrp.add(lSt);
  }
  // 精致镂空木栏杆（望柱 + 金顶球 + 横棂，彻底淘汰实心木板！）
  function addRailRun(x1, z1, x2, z2, count, yBase) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const ang = Math.atan2(z2 - z1, x2 - x1);
    const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    [0.10, 0.24].forEach(ry => {
      stepsGrp.add(mkMesh(new THREE.BoxGeometry(len, 0.032, 0.036), woodDark, { p: [mx, yBase + ry, mz], r: [0, -ang, 0] }));
    });
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const px = x1 + (x2 - x1) * t, pz = z1 + (z2 - z1) * t;
      const isEnd = i === 0 || i === count;
      stepsGrp.add(mkMesh(new THREE.BoxGeometry(isEnd ? 0.062 : 0.032, isEnd ? 0.32 : 0.24, isEnd ? 0.062 : 0.032), isEnd ? redCol : woodDark, { p: [px, yBase + (isEnd ? 0.16 : 0.12), pz] }));
      if (isEnd) stepsGrp.add(mkMesh(new THREE.SphereGeometry(0.042, 8, 8), goldTrim, { p: [px, yBase + 0.34, pz] }));
    }
  }
  addRailRun(-1.46, 0.88, -0.22, 0.88, 5, 0.38);
  addRailRun(0.70, 0.88, 1.46, 0.88, 3, 0.38);
  addRailRun(-1.46, -0.88, -1.46, 0.88, 6, 0.38);
  addRailRun(1.46, -0.88, 1.46, 0.88, 6, 0.38);
  root.add(tagInteractive(stepsGrp, 'steps'));

  // 3. 重檐飞檐鎏金瓦顶朱柱古戏台主体（斗拱 + 瓦楞 + 烫金匾额 + 二层回廊花格窗，独立可点击：stage）
  const opera = new THREE.Group();
  opera.position.set(0, 0.09, -0.06);

  // 一层八根朱红圆柱 + 石柱础 + 鎏金斗拱托座
  [[-1.32, 0.76], [-0.46, 0.76], [0.46, 0.76], [1.32, 0.76], [-1.32, -0.76], [1.32, -0.76]].forEach(([cx, cz]) => {
    opera.add(mkMesh(new THREE.CylinderGeometry(0.085, 0.095, 0.08, 10), craftPaperMat(0xe6dfd2), { p: [cx, 0.42, cz] }));
    opera.add(mkMesh(new THREE.CylinderGeometry(0.062, 0.068, 1.08, 12), redCol, { p: [cx, 0.96, cz] }));
    // 斗拱横木托架
    opera.add(buildBeveledBlock(0.22, 0.09, 0.22, 0xd6a43e, { bevel: 0.012 }));
    opera.children[opera.children.length - 1].position.set(cx, 1.46, cz);
  });
  // 雕花红金额枋 + 正中烫金戏台大匾额！
  opera.add(buildBeveledBlock(2.86, 0.14, 0.16, 0xb83830, { bevel: 0.012 }));
  opera.children[opera.children.length - 1].position.set(0, 1.42, 0.76);
  opera.add(buildBeveledBlock(2.80, 0.065, 0.18, 0xd6a43e, { bevel: 0.010 }));
  opera.children[opera.children.length - 1].position.set(0, 1.32, 0.76);
  // 中央鎏金匾额
  const plaque = buildBeveledBlock(0.76, 0.24, 0.07, 0x922822, { bevel: 0.012 });
  plaque.position.set(0, 1.42, 0.86); opera.add(plaque);
  const plaqueRim = buildBeveledBlock(0.82, 0.29, 0.04, 0xe8be54, { bevel: 0.012 });
  plaqueRim.position.set(0, 1.42, 0.84); opera.add(plaqueRim);

  // 一层重檐鎏金琉璃瓦顶（轴向严丝合缝矩形大坡顶 + 15 道筒瓦楞，彻底告别歪斜缩尺！）
  opera.add(buildBeveledBlock(3.40, 0.11, 2.08, 0xebc662, { bevel: 0.018 }));
  opera.children[opera.children.length - 1].position.set(0, 1.54, 0);
  const roof1Wrap = new THREE.Group();
  roof1Wrap.position.set(0, 1.76, 0);
  roof1Wrap.scale.set(1.24, 1, 0.76);
  roof1Wrap.add(mkMesh(new THREE.CylinderGeometry(1.16, 1.96, 0.38, 4), goldRoof, { r: [0, Math.PI / 4, 0] }));
  opera.add(roof1Wrap);
  for (let i = -7; i <= 7; i++) {
    opera.add(mkMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 6), goldTrim, {
      p: [i * 0.21, 1.74, 0.84], r: [-0.95, 0, 0]
    }));
  }

  // 二层观戏阁楼（红木格子轩窗 + 环绕雕花栏杆 + 重檐歇山鎏金大顶 + 屋脊正吻！）
  opera.add(buildBeveledBlock(2.42, 0.18, 1.44, 0xa88056, { bevel: 0.014 }));
  opera.children[opera.children.length - 1].position.set(0, 1.94, 0);
  // 二层前廊精细雕花栏杆
  opera.add(mkMesh(new THREE.BoxGeometry(2.36, 0.04, 0.04), goldTrim, { p: [0, 2.16, 0.68] }));
  for (let i = -5; i <= 5; i++) {
    opera.add(mkMesh(new THREE.BoxGeometry(0.036, 0.18, 0.036), redCol, { p: [i * 0.23, 2.08, 0.68] }));
  }
  opera.add(buildBeveledBlock(2.14, 0.64, 1.22, 0xb83830, { bevel: 0.014 }));
  opera.children[opera.children.length - 1].position.set(0, 2.30, -0.04);
  // 二层三扇暖光格栅花窗
  [-0.64, 0, 0.64].forEach(wx => {
    opera.add(mkMesh(new THREE.BoxGeometry(0.46, 0.40, 0.06), craftPaperMat(0xffe6a4, { emissive: 0xffb844, emissiveIntensity: 0.72 }), { p: [wx, 2.28, 0.58] }));
    opera.add(mkMesh(new THREE.BoxGeometry(0.48, 0.03, 0.08), goldTrim, { p: [wx, 2.28, 0.59] }));
    opera.add(mkMesh(new THREE.BoxGeometry(0.03, 0.42, 0.08), goldTrim, { p: [wx, 2.28, 0.59] }));
  });
  // 二层大飞檐鎏金顶 + 筒瓦楞 + 祥云正脊（轴向对齐！）
  opera.add(buildBeveledBlock(2.88, 0.11, 1.72, 0xebc662, { bevel: 0.018 }));
  opera.children[opera.children.length - 1].position.set(0, 2.64, 0);
  const roof2Wrap = new THREE.Group();
  roof2Wrap.position.set(0, 2.90, 0);
  roof2Wrap.scale.set(1.24, 1, 0.74);
  roof2Wrap.add(mkMesh(new THREE.CylinderGeometry(0.56, 1.66, 0.46, 4), goldRoof, { r: [0, Math.PI / 4, 0] }));
  opera.add(roof2Wrap);
  for (let i = -5; i <= 5; i++) {
    opera.add(mkMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6), goldTrim, {
      p: [i * 0.22, 2.88, 0.64], r: [-0.88, 0, 0]
    }));
  }
  const topRidge = buildBeveledBlock(1.48, 0.11, 0.14, 0xd6a43e, { bevel: 0.016 });
  topRidge.position.set(0, 3.14, 0); opera.add(topRidge);
  [-0.76, 0.76].forEach(rx => {
    opera.add(mkMesh(new THREE.SphereGeometry(0.082, 10, 8), goldTrim, { p: [rx, 3.20, 0], s: [0.85, 1.38, 0.85] }));
  });
  // 八角圆润上翘飞檐（贴合屋檐四角！）
  [
    [-1.70, 1.62, 1.04], [1.70, 1.62, 1.04], [-1.70, 1.62, -1.04], [1.70, 1.62, -1.04],
    [-1.44, 2.72, 0.86], [1.44, 2.72, 0.86], [-1.44, 2.72, -0.86], [1.44, 2.72, -0.86]
  ].forEach(([ex, ey, ez]) => {
    opera.add(mkMesh(new THREE.SphereGeometry(0.11, 8, 8), goldTrim, { p: [ex, ey, ez], s: [1.55, 0.62, 1.05] }));
  });
  root.add(tagInteractive(opera, 'stage'));

  // 4. 戏台暖光山水画屏 + 中式戏桌大红堂鼓（独立可点击：screen）
  const screenGrp = new THREE.Group();
  screenGrp.position.set(0, 0.09, -0.06);
  screenGrp.add(buildBeveledBlock(2.50, 0.98, 0.12, 0xf6ebd2, { bevel: 0.012 }));
  screenGrp.children[0].position.set(0, 0.88, -0.66);
  // 柔和圆润青绿山水浮雕
  [[-0.64, 0.66, 0.36, 0x76a28e], [0.02, 0.72, 0.44, 0x8cb49c], [0.66, 0.62, 0.34, 0x6c9684]].forEach(([mx, my, mr, col]) => {
    screenGrp.add(mkMesh(new THREE.SphereGeometry(mr, 12, 8), craftPaperMat(col), { p: [mx, my, -0.58], s: [1.35, 1.05, 0.24] }));
  });
  // 戏台中央红漆八仙桌 + 喜庆大红堂鼓 + 舞台暖光
  screenGrp.add(buildBeveledBlock(0.56, 0.24, 0.34, 0x9e322a, { bevel: 0.010 }));
  screenGrp.children[screenGrp.children.length - 1].position.set(0, 0.50, -0.10);
  screenGrp.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 14), redCol, { p: [-0.74, 0.56, 0.08], r: [Math.PI / 2, 0, 0.35] }));
  screenGrp.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.20, 14), craftPaperMat(0xf8edd4), { p: [-0.74, 0.56, 0.08], r: [Math.PI / 2, 0, 0.35] }));
  const stageGlow = new THREE.PointLight(0xffb85c, 1.8, 5.0);
  stageGlow.position.set(0, 1.05, 0.15); screenGrp.add(stageGlow);
  root.add(tagInteractive(screenGrp, 'screen'));

  // 5. 8 盏垂挂发光朱红圆宫灯 + 金流苏（悬于上下双檐外缘清晰醒目！独立可点击：lanterns）
  const lanternGrp = new THREE.Group();
  const lanterns = [];
  [
    [-1.68, 1.56, 1.04], [-1.02, 1.56, 1.08], [1.02, 1.56, 1.08], [1.68, 1.56, 1.04],
    [-1.42, 2.64, 0.86], [-0.78, 2.64, 0.88], [0.78, 2.64, 0.88], [1.42, 2.64, 0.86]
  ].forEach(([lx, ly, lz], idx) => {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    lp.add(mkMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6), goldTrim, { p: [0, -0.08, 0] }));
    lp.add(mkMesh(new THREE.SphereGeometry(0.165, 14, 12), craftPaperMat(0xee4634, { emissive: 0xff6824, emissiveIntensity: 1.15 }), { p: [0, -0.28, 0], s: [1, 1.12, 1] }));
    lp.add(mkMesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 10), goldTrim, { p: [0, -0.13, 0] }));
    lp.add(mkMesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 10), goldTrim, { p: [0, -0.43, 0] }));
    lp.add(mkMesh(new THREE.CylinderGeometry(0.020, 0.040, 0.17, 8), goldTrim, { p: [0, -0.53, 0] }));
    lanternGrp.add(lp);
    lanterns.push({ g: lp, ph: idx * 0.85 });
  });
  root.add(tagInteractive(lanternGrp, 'lanterns'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lanterns.forEach(l => { l.g.rotation.z = Math.sin(t * 2.1 + l.ph) * 0.11; });
      }
    }
  };
}

// ============================================================
// 30 · 童话齿轮钟楼城堡 (castle_clock) — GLSL 流动护城河 + 钟楼城堡 + 旋转双金齿轮
// ============================================================
export function buildCastleClockDiorama() {
  const root = new THREE.Group();

  // 1. 柔润双层手工剪纸有机波浪护城河（彻底告别僵硬四方塑料池！1:1 对标 cover-book-30.jpg，独立可点击：moat）
  const moatGrp = new THREE.Group();
  const moatRim = buildOrganicPapercraftBase(2.62, 1.46, 0x9cdde8, {
    layers: 2, layerH: 0.032, lobeAmp: 0.085, seed: 3.0, segments: 24,
    stepColors: [0x8cd2e0, 0xaee4ee], roughness: 0.65
  });
  moatGrp.add(moatRim);
  const flowingMoat = createFlowingWaterMesh(5.12, 2.86, {
    shape: 'organic', seed: 3.0, flowX: 0.9, flowZ: 0.3, amp: 0.012,
    deepColor: 0x7ac6d8, shallowColor: 0xbcecf4, foamColor: 0xf6feff
  });
  flowingMoat.mesh.position.set(0, 0.072, 0);
  moatGrp.add(flowingMoat.mesh);
  root.add(tagInteractive(moatGrp, 'moat'));

  const island = mkMesh(new THREE.CylinderGeometry(1.76, 1.98, 0.30, 14), craftPaperMat(0xc8beaa, { roughness: 0.88 }), { p: [0, 0.15, -0.06], s: [1.14, 1, 0.86] });
  const grass = mkMesh(new THREE.CylinderGeometry(1.70, 1.78, 0.06, 14), craftPaperMat(0x88a866), { p: [0, 0.32, -0.06], s: [1.12, 1, 0.84] });
  root.add(island, grass);
  for (let s = 0; s < 3; s++) {
    root.add(mkMesh(new THREE.BoxGeometry(0.42, 0.08, 0.16), craftPaperMat(0xdbd2c0), { p: [1.16, 0.28 - s * 0.08, 0.92 + s * 0.13] }));
    root.add(mkMesh(new THREE.BoxGeometry(0.42, 0.08, 0.16), craftPaperMat(0xdbd2c0), { p: [-1.42, 0.28 - s * 0.08, 0.62 + s * 0.13] }));
  }

  // 2. 奶油白童话石堡（独立可点击：castle）
  const castle = new THREE.Group();
  castle.position.set(-0.08, 0.34, -0.14);
  const stone = craftPaperMat(0xf0e7d4, { roughness: 0.80 });
  const stoneShade = craftPaperMat(0xded4be, { roughness: 0.84 });
  const royalBlue = craftPaperMat(0x466d9e, { roughness: 0.66 });
  const gold = craftPaperMat(0xdcb04c, { roughness: 0.34, metalness: 0.45 });
  const redFlag = craftPaperMat(0xd64844);

  castle.add(buildBeveledBlock(2.12, 0.86, 1.54, 0xf0e7d4, { bevel: 0.018 }));
  castle.children[0].position.set(0, 0.43, 0);
  for (let i = -4; i <= 4; i++) {
    castle.add(buildBeveledBlock(0.14, 0.14, 0.12, 0xded4be, { bevel: 0.010 }));
    castle.children[castle.children.length - 1].position.set(i * 0.24, 0.92, 0.74);
  }
  [[-1.06, 0.76], [1.06, 0.76], [-1.06, -0.76], [1.06, -0.76]].forEach(([tx, tz]) => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.26, 1.12, 12), stone, { p: [tx, 0.56, tz] }));
    castle.add(mkMesh(new THREE.CylinderGeometry(0.28, 0.26, 0.14, 12), stoneShade, { p: [tx, 1.16, tz] }));
  });
  castle.add(mkMesh(new THREE.BoxGeometry(0.54, 0.58, 0.24), craftPaperMat(0x6b462c), { p: [0, 0.30, 0.74] }));
  castle.add(mkMesh(new THREE.BoxGeometry(0.56, 0.08, 0.92), craftPaperMat(0xdcc6a0), { p: [0, 0.02, 1.16], r: [0.16, 0, 0] }));
  [-0.24, 0.24].forEach(cx => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.86, 6), craftPaperMat(0x7c7468), { p: [cx, 0.36, 1.08], r: [0.76, 0, 0] }));
  });
  castle.add(buildBeveledBlock(1.12, 1.24, 0.94, 0xf0e7d4, { bevel: 0.018 }));
  castle.children[castle.children.length - 1].position.set(0, 1.12, -0.06);
  const keepGable = buildGablePrism(1.14, 0.62, 0.96, 0xf0e7d4);
  keepGable.position.set(0, 1.74, -0.06);
  castle.add(keepGable);
  [-1, 1].forEach(side => {
    castle.add(mkMesh(new THREE.BoxGeometry(0.84, 0.06, 1.08), royalBlue, { p: [side * 0.34, 2.02, -0.06], r: [0, 0, -side * 0.78] }));
  });
  castle.add(mkMesh(new THREE.TorusGeometry(0.38, 0.055, 8, 22), gold, { p: [0, 1.48, 0.44] }));
  castle.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 20), craftPaperMat(0xfdf8ec), { p: [0, 1.48, 0.41], r: [Math.PI / 2, 0, 0] }));
  const handPivot = new THREE.Group();
  handPivot.position.set(0, 1.48, 0.46);
  handPivot.add(mkMesh(new THREE.BoxGeometry(0.04, 0.28, 0.03), gold, { p: [0, 0.12, 0] }));
  handPivot.add(mkMesh(new THREE.BoxGeometry(0.045, 0.20, 0.03), craftPaperMat(0xb88628), { p: [0.09, 0.05, 0.01], r: [0, 0, -1.1] }));
  castle.add(handPivot);
  [[-0.78, 0.12, 1.74], [0.78, 0.12, 1.66]].forEach(([tx, tz, th]) => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.28, th, 12), stone, { p: [tx, th / 2 + 0.34, tz] }));
    castle.add(mkMesh(new THREE.CylinderGeometry(0.04, 0.34, 0.84, 12), royalBlue, { p: [tx, th + 0.74, tz] }));
    castle.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 6), gold, { p: [tx, th + 1.32, tz] }));
    castle.add(mkMesh(new THREE.BoxGeometry(0.30, 0.13, 0.02), redFlag, { p: [tx + 0.15, th + 1.44, tz] }));
  });
  root.add(tagInteractive(castle, 'castle'));

  // 3. 右侧两枚咬合旋转的黄金机械大齿轮（独立可点击：gears）
  const gearGrp = new THREE.Group();
  function buildGear(rad, teeth, thickness) {
    const gg = new THREE.Group();
    gg.add(mkMesh(new THREE.TorusGeometry(rad, 0.075, 8, 22), gold));
    gg.add(mkMesh(new THREE.CylinderGeometry(rad * 0.26, rad * 0.26, thickness, 12), gold, { r: [Math.PI / 2, 0, 0] }));
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      gg.add(mkMesh(new THREE.BoxGeometry(rad * 1.9, 0.055, thickness * 0.7), gold, { r: [0, 0, a] }));
    }
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      gg.add(mkMesh(new THREE.BoxGeometry(0.11, 0.14, thickness), gold, {
        p: [Math.cos(a) * (rad + 0.09), Math.sin(a) * (rad + 0.09), 0], r: [0, 0, a + Math.PI / 2]
      }));
    }
    return gg;
  }
  const gearA = buildGear(0.48, 12, 0.10);
  gearA.position.set(1.26, 1.54, -0.36); gearA.rotation.y = -0.25;
  const gearB = buildGear(0.36, 10, 0.10);
  gearB.position.set(0.84, 2.26, -0.58); gearB.rotation.y = -0.25;
  gearGrp.add(gearA, gearB);
  [[-1.62, 0.34, 0.12, 0.76], [1.56, 0.34, 0.34, 0.82], [1.74, 0.34, -0.14, 0.74]].forEach(([tx, ty, tz, sc]) => {
    const tr = new THREE.Group();
    tr.position.set(tx, ty, tz); tr.scale.setScalar(sc);
    tr.add(mkMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), craftPaperMat(0x785032), { p: [0, 0.17, 0] }));
    tr.add(mkMesh(new THREE.SphereGeometry(0.26, 12, 10), craftPaperMat(0x6d9b52), { p: [0, 0.48, 0] }));
    gearGrp.add(tr);
  });
  root.add(tagInteractive(gearGrp, 'gears'));

  return {
    root,
    animRefs: {
      onTick(t) {
        flowingMoat.update(t);
        gearA.rotation.z = t * 0.55;
        gearB.rotation.z = -t * 0.72;
        handPivot.rotation.z = -t * 0.45;
      }
    }
  };
}

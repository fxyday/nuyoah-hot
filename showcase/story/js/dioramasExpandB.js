// ============================================================
// DIORAMAS EXPAND B v2 · C.R.A.F.T. 1:1 封面级高密度纸艺 3D 立体绘本 (37–42 册)
//   37 · deer_forest_bridge 梅花鹿森林溪桥（对标 cover-book-37.jpg）
//   38 · tulip_holland      荷兰郁金香花船河（对标 cover-book-38.jpg）
//   39 · pastel_ferris      棉花糖摩天轮乐园（对标 cover-book-39.jpg）
//   40 · herb_apothecary    薰衣草香草小木铺（对标 cover-book-40.jpg）
//   41 · alpine_cablecar    雪山红缆车木屋站（对标 cover-book-41.jpg）
//   42 · dolphin_lagoon     海豚音符珊瑚岛（对标 cover-book-42.jpg）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  paperMat, tagInteractive, buildFoldedTerrain, buildGablePrism, buildLayeredPine,
  buildFernFrond, buildWildflower, buildSpokedWheel, buildBuntingString,
  buildOrigamiCloud, buildDetailWindow
} from './papercraftHelpers.js';
import { createFlowingWaterMesh, buildOrganicPapercraftBase } from './craftShaders.js';

function buildDrinkingFawn(scale = 1, drinking = true) {
  const g = new THREE.Group();
  const fur = paperMat(0xd69664);
  const belly = paperMat(0xf4dfc4);
  const spotMat = paperMat(0xfff8ec);
  const hoof = paperMat(0x885e42);

  // 修长折纸躯干 + 背部白色梅花斑点
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 0), fur);
  body.scale.set(0.76, 0.86, 1.65);
  body.position.set(0, 0.44 * scale, 0);
  g.add(body);
  [[-0.08, 0.56, -0.06], [0.08, 0.55, 0.04], [-0.04, 0.57, -0.18], [0.06, 0.56, -0.14], [0, 0.56, 0.10]].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032 * scale, 0), spotMat);
    sp.position.set(sx * scale, sy * scale, sz * scale);
    g.add(sp);
  });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035 * scale, 0.12 * scale, 4), belly);
  tail.position.set(0, 0.50 * scale, -0.32 * scale);
  tail.rotation.x = -0.6;
  g.add(tail);

  // 低头饮水或微仰修长颈部与小鹿头
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.48 * scale, 0.24 * scale);
  neckPivot.rotation.x = drinking ? 1.05 : 0.25;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.095 * scale, 0.34 * scale, 6), fur);
  neck.position.set(0, 0.16 * scale, 0);
  neckPivot.add(neck);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095 * scale, 0), fur);
  head.scale.set(0.82, 0.85, 1.48);
  head.position.set(0, 0.33 * scale, 0.08 * scale);
  neckPivot.add(head);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.025 * scale, 0), hoof);
  nose.position.set(0, 0.31 * scale, 0.22 * scale);
  neckPivot.add(nose);
  [-0.07, 0.07].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.038 * scale, 0.15 * scale, 4), fur);
    ear.position.set(ex * scale, 0.40 * scale, 0.0);
    ear.rotation.z = ex > 0 ? -0.55 : 0.55;
    neckPivot.add(ear);
  });
  g.add(neckPivot);

  // 四条纤细小鹿腿 + 蹄子
  [[-0.08, 0.18], [0.08, 0.18], [-0.08, -0.18], [0.08, -0.18]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * scale, 0.018 * scale, 0.40 * scale, 5), fur);
    leg.position.set(lx * scale, 0.20 * scale, lz * scale);
    g.add(leg);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.020 * scale, 0.024 * scale, 0.04 * scale, 5), hoof);
    hf.position.set(lx * scale, 0.02 * scale, lz * scale);
    g.add(hf);
  });
  g.userData.neckPivot = neckPivot;
  return g;
}

function buildBluebellStem(scale = 1) {
  const g = new THREE.Group();
  const sMat = paperMat(0x6da468);
  const bMat = paperMat(0x9ab0e6);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06 * scale, 0.28 * scale, 0),
    new THREE.Vector3(0.18 * scale, 0.44 * scale, 0),
    new THREE.Vector3(0.28 * scale, 0.40 * scale, 0)
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.010 * scale, 4, false), sMat);
  g.add(stem);
  [0.65, 0.85, 1.0].forEach(t => {
    const p = curve.getPoint(t);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.11 * scale, 6), bMat);
    bell.position.set(p.x, p.y - 0.05 * scale, p.z);
    bell.rotation.z = 0.25;
    g.add(bell);
  });
  return g;
}

// ============================================================
// 37 · 梅花鹿森林溪桥 (deer_forest_bridge · 对标 cover-book-37.jpg)
// ============================================================
export function buildDeerForestBridgeDiorama() {
  const root = new THREE.Group();

  // 左右有机剪纸苔藓草坡（彻底告别四方平板与窄缝！）+ 宽阔蜿蜒柔彩林间清溪
  const bankL = buildOrganicPapercraftBase(1.18, 1.32, 0xa8c892, {
    layers: 2, layerH: 0.06, lobeAmp: 0.10, seed: 3.71,
    stepColors: [0xa6c690, 0xbcd8a4]
  });
  bankL.position.set(-1.52, 0, -0.04);
  const bankR = buildOrganicPapercraftBase(1.18, 1.32, 0xa8c892, {
    layers: 2, layerH: 0.06, lobeAmp: 0.10, seed: 3.79,
    stepColors: [0xa6c690, 0xbcd8a4]
  });
  bankR.position.set(1.52, 0, 0.04);
  root.add(bankL, bankR);

  // 宽阔柔美 S 形林间流动水彩清溪（完美衔接两岸、零突出边角！）
  const streamFlow = createFlowingWaterMesh(2.05, 2.52, {
    shape: 'curved-river', seed: 1.4, curveAmp: 0.22, riverWidth: 0.62,
    deepColor: 0x7ac8d6, shallowColor: 0xc2eef4, foamColor: 0xf6feff,
    amp: 0.010, flowX: 0.18, flowZ: 1.0
  });
  streamFlow.mesh.position.set(-0.02, 0.062, 0);
  root.add(streamFlow.mesh);
  // 溪流两岸错落润圆青苔溪石
  [[-0.64, 0.09, 0.84, 0.15], [-0.52, 0.09, -0.78, 0.14], [0.58, 0.09, -0.68, 0.13], [0.76, 0.09, 0.88, 0.14]].forEach(([rx, ry, rz, rr]) => {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), paperMat(0xb6c6ae));
    st.scale.set(1.25, 0.68, 0.95);
    st.position.set(rx, ry, rz);
    root.add(st);
  });

  // 苔藓弯曲木板小拱桥（10 块弧形木板 + 两侧苔藓绿折纸垂瓣）
  const bridge = new THREE.Group();
  bridge.position.set(-0.32, 0.08, -0.32);
  bridge.rotation.y = 0.35;
  const wood = paperMat(0xc49464);
  const woodDark = paperMat(0xa6784c);
  const mossMat = paperMat(0x88b874);
  for (let i = 0; i < 10; i++) {
    const u = (i / 9) * 2 - 1;
    const x = u * 1.18;
    const y = 0.14 + (1 - u * u) * 0.44;
    const slope = -u * 0.65;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.72), i % 2 ? wood : woodDark);
    plank.position.set(x, y, 0);
    plank.rotation.z = slope;
    bridge.add(plank);
    if (i === 2 || i === 5 || i === 7) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), mossMat);
      m.scale.set(1.5, 0.42, 0.75);
      m.position.set(x, y + 0.06, 0.32 * (i % 2 ? 1 : -1));
      bridge.add(m);
    }
  }
  root.add(tagInteractive(bridge, 'house'));

  // 右岸两只低头在溪边饮水的优雅梅花小鹿 + 水面涟漪圈
  const nature = new THREE.Group();
  const deer1 = buildDrinkingFawn(1.12, true);
  deer1.position.set(0.95, 0.14, -0.02);
  deer1.rotation.y = -1.25;
  const deer2 = buildDrinkingFawn(1.16, true);
  deer2.position.set(1.38, 0.14, 0.44);
  deer2.rotation.y = -1.10;
  nature.add(deer1, deer2);

  // 溪水饮水涟漪白圈
  [[0.46, 0.09, 0.20], [0.82, 0.09, 0.62]].forEach(([rx, ry, rz]) => {
    const rip = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 4, 14), paperMat(0xe8f9fc));
    rip.rotation.x = Math.PI / 2;
    rip.position.set(rx, ry, rz);
    nature.add(rip);
  });

  // 蓝铃花簇 + 折纸蕨叶 + 苔藓圆石 + 右后方双棵低多边形圆树
  [[-1.65, 0.14, -0.68, 1.05], [-0.92, 0.14, 0.72, 0.95], [1.48, 0.14, -0.62, 0.95], [0.22, 0.14, -1.05, 0.85]].forEach(([bx, by, bz, sc], i) => {
    const bb = buildBluebellStem(sc);
    bb.position.set(bx, by, bz);
    bb.rotation.y = i * 1.4;
    nature.add(bb);
  });
  [[-1.95, 0.14, 0.68, 0.65], [-2.12, 0.14, -0.18, 0.45], [1.92, 0.14, 0.62, -0.55], [1.75, 0.14, -0.18, -0.45]].forEach(([fx, fy, fz, rz]) => {
    const f = buildFernFrond(0.75, 6, 0x82b478);
    f.position.set(fx, fy, fz);
    f.rotation.z = rz;
    nature.add(f);
  });
  [[-1.35, 0.24, 0.85, 0.26, 0x9ec092], [-1.02, 0.20, 0.96, 0.17, 0xb2cca4], [2.04, 0.24, -0.18, 0.22, 0xa8c69a], [0.76, 0.22, -0.82, 0.22, 0x9ec092]].forEach(([rx, ry, rz, rr, col]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), paperMat(col));
    rock.position.set(rx, ry, rz);
    nature.add(rock);
  });
  [[1.12, 0.14, -0.92, 1.0], [1.48, 0.14, -0.82, 0.78]].forEach(([tx, ty, tz, s]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.065 * s, 0.42 * s, 5), paperMat(0x9a6d44));
    tr.position.set(tx, ty + 0.21 * s, tz);
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * s, 0), paperMat(0xb6ce88));
    cr.position.set(tx, ty + 0.56 * s, tz);
    nature.add(tr, cr);
  });
  root.add(tagInteractive(nature, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        streamFlow.update(t);
        deer1.userData.neckPivot.rotation.x = 1.05 + Math.sin(t * 1.5) * 0.07;
        deer2.userData.neckPivot.rotation.x = 1.05 + Math.cos(t * 1.7) * 0.07;
      }
    }
  };
}

// ============================================================
// 38 · 荷兰郁金香花船河 (tulip_holland · 对标 cover-book-38.jpg)
// ============================================================
export function buildTulipHollandDiorama() {
  const root = new THREE.Group();

  // 规整草坪花田 + 石砌河岸 + 前景天青运河
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 1.98), paperMat(0xb0d098));
  lawn.position.set(0, 0.07, -0.46);
  const quay = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.15, 0.18), paperMat(0xeee2cc));
  quay.position.set(0, 0.075, 0.62);
  const canalBase = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.05, 0.88), paperMat(0xa6dce8, { roughness: 0.45 }));
  canalBase.position.set(0, 0.025, 1.12);
  const canalFlow = createFlowingWaterMesh(5.06, 0.84, {
    deepColor: 0x88cade,
    shallowColor: 0xc6eef6,
    foamColor: 0xf7feff,
    amp: 0.008,
    flowX: 1.0,
    flowZ: 0.08
  });
  canalFlow.mesh.position.set(0, 0.062, 1.12);
  root.add(lawn, quay, canalBase, canalFlow.mesh);

  // 5 栋马卡龙阿姆斯特丹阶梯/钟形山墙运河排屋（每栋 3 层 7 扇精细白框窗 + 大门 + 红瓦顶）
  const town = new THREE.Group();
  const houseSpecs = [
    { x: -1.86, col: 0xaed2a6, doorCol: 0x7cb078, gable: 'step' },
    { x: -0.93, col: 0xa2c6df, doorCol: 0x72a2c4, gable: 'bell' },
    { x: 0.00,  col: 0xf0be9c, doorCol: 0xda8d62, gable: 'point' },
    { x: 0.93,  col: 0xf4dc8c, doorCol: 0xdcb44c, gable: 'neck' },
    { x: 1.86,  col: 0xf0aeb4, doorCol: 0xd87c88, gable: 'bell' }
  ];
  houseSpecs.forEach((h) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0.14, -1.04);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.38, 0.72), paperMat(h.col));
    body.position.y = 0.69;
    hg.add(body);
    // 屋顶斜坡瓦
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.56, 4), paperMat(0xe29876));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, 0.95);
    roof.position.set(0, 1.64, -0.04);
    hg.add(roof);
    // 荷兰特色对称正立面山墙装饰（严丝合缝零歪斜！）
    const gMat = paperMat(h.col);
    const trimMat = paperMat(0xfff9ee);
    if (h.gable === 'step') {
      [0.72, 0.48, 0.26].forEach((w, idx) => {
        const st = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 0.10), gMat);
        st.position.set(0, 1.46 + idx * 0.17, 0.34);
        hg.add(st);
      });
    } else {
      const cap = buildGablePrism(0.88, 0.56, 0.10, h.col);
      cap.position.set(0, 1.38, 0.34);
      hg.add(cap);
    }
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.08), trimMat);
    cornice.position.set(0, 1.38, 0.35);
    hg.add(cornice);
    // 二三层 6 扇白框四格窗 + 山墙小阁楼窗 + 一层门与窗
    [0.98, 0.60].forEach(wy => {
      [-0.26, 0, 0.26].forEach(wx => {
        const w = buildDetailWindow(0.18, 0.26, { frameCol: 0xfffdf8, glassCol: 0xffe8a6, glow: 0.32 });
        w.position.set(wx, wy, 0.365);
        hg.add(w);
      });
    });
    const atticW = buildDetailWindow(0.16, 0.18, { frameCol: 0xfffdf8, glassCol: 0xffe8a6, glow: 0.28 });
    atticW.position.set(0, 1.54, 0.37);
    hg.add(atticW);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.05), paperMat(h.doorCol));
    door.position.set(-0.22, 0.20, 0.365);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.40, 0.03), trimMat);
    doorFrame.position.set(-0.22, 0.21, 0.355);
    const gWin = buildDetailWindow(0.32, 0.26, { frameCol: 0xfffdf8, glassCol: 0xffe8a6, glow: 0.3 });
    gWin.position.set(0.18, 0.24, 0.365);
    hg.add(doorFrame, door, gWin);
    town.add(hg);
  });
  root.add(tagInteractive(town, 'house'));

  // 四行密植郁金香花田（40 株带绿叶杯状郁金香）+ 拱形木小桥 + 木码头 + 运河满载花盆木船
  const tulips = new THREE.Group();
  const rowCols = [0xf2c654, 0xf2a6be, 0xb89ee0, 0xe86878];
  const stemMat = paperMat(0x66a25e);
  for (let r = 0; r < 4; r++) {
    const z = -0.34 + r * 0.25;
    const bloomMat = paperMat(rowCols[r]);
    for (let i = 0; i < 10; i++) {
      const gap = i >= 5 ? 0.24 : 0;
      const x = -2.14 + i * 0.45 + gap;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.18, 4), stemMat);
      stem.position.set(x, 0.23, z);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 3), stemMat);
      leaf.position.set(x + 0.03, 0.21, z);
      leaf.rotation.z = -0.45;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.042, 0.12, 6), bloomMat);
      cup.position.set(x, 0.34, z);
      tulips.add(stem, leaf, cup);
    }
  }

  // 左岸小木拱桥 + 右岸小木码头
  const wood = paperMat(0xd4ac78);
  const footBridge = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 5, 10, Math.PI), wood);
  footBridge.scale.set(1.25, 0.72, 1.55);
  footBridge.position.set(-1.68, 0.12, 0.68);
  tulips.add(footBridge);

  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.32), wood);
  dock.position.set(1.68, 0.20, 0.72);
  tulips.add(dock);
  [-0.24, 0.24].forEach(dx => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 5), paperMat(0xb68a58));
    post.position.set(1.68 + dx, 0.16, 0.84);
    tulips.add(post);
  });

  // 运河满载 5 盆五彩郁金香的木尖船
  const boat = new THREE.Group();
  boat.position.set(0, 0.16, 1.12);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.20, 0.44), paperMat(0xc89a68));
  boat.add(hull);
  [-1, 1].forEach(s => {
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 4), paperMat(0xc89a68));
    bow.rotation.z = -s * Math.PI / 2;
    bow.scale.set(0.85, 1, 1.1);
    bow.position.set(s * 0.92, 0.02, 0);
    boat.add(bow);
  });
  const potCols = [0xe86472, 0xf6d458, 0xf28ea4, 0xf4b6c4, 0xb89ee0];
  potCols.forEach((col, i) => {
    const px = -0.52 + i * 0.26;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.14, 7), paperMat(0xdfbfa0));
    pot.position.set(px, 0.16, 0);
    boat.add(pot);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 0), paperMat(col));
      fl.position.set(px + Math.cos(a) * 0.055, 0.28 + (k % 2) * 0.04, Math.sin(a) * 0.055);
      boat.add(fl);
    }
  });
  tulips.add(boat);
  root.add(tagInteractive(tulips, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        canalFlow.update(t);
        boat.position.x = Math.sin(t * 0.55) * 0.52;
        boat.rotation.z = Math.sin(t * 1.6) * 0.04;
      }
    }
  };
}

// ============================================================
// 39 · 棉花糖摩天轮乐园 (pastel_ferris · 对标 cover-book-39.jpg)
// ============================================================
export function buildPastelFerrisDiorama() {
  const root = new THREE.Group();

  // 奶油广场 + 浅蜜桃放射步道与环形中心步道
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.06, 2.75), paperMat(0xf8f1e4));
  plaza.position.y = 0.03;
  root.add(plaza);
  const ringWalk = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 20), paperMat(0xf4d8c8));
  ringWalk.rotation.x = -Math.PI / 2;
  ringWalk.position.set(-0.08, 0.065, -0.05);
  root.add(ringWalk);
  [0.5, 2.2, 3.8, 5.4].forEach(a => {
    const path = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 1.35), paperMat(0xf4d8c8));
    path.position.set(Math.sin(a) * 1.35, 0.064, Math.cos(a) * 0.92);
    path.rotation.y = a;
    root.add(path);
  });

  // 中心奶油象牙双轮缘八舱马卡龙摩天轮
  const ferris = new THREE.Group();
  ferris.position.set(-0.12, 0.06, -0.26);
  const ivory = paperMat(0xf4ebd8);
  const gold = paperMat(0xe2be74, { metalness: 0.25, roughness: 0.45 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.72), ivory);
  plinth.position.y = 0.07;
  ferris.add(plinth);
  [-0.24, 0.24].forEach(z => {
    [-1, 1].forEach(side => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.72, 0.07), ivory);
      leg.position.set(side * 0.36, 0.88, z);
      leg.rotation.z = side * 0.26;
      ferris.add(leg);
    });
  });

  const wheel = new THREE.Group();
  wheel.position.set(0, 1.62, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 12), gold);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  [-0.18, 0.18].forEach(z => {
    const rimOuter = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.036, 5, 16), ivory);
    rimOuter.position.z = z;
    const rimInner = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.024, 5, 16), ivory);
    rimInner.position.z = z;
    wheel.add(rimOuter, rimInner);
  });

  const cabCols = [0xf4a8bc, 0xf8dc82, 0x9cd4c4, 0xa8cceb, 0xcab4e4, 0xf6b892, 0xe89ca4, 0xf4dc96];
  const cabins = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    [-0.18, 0.18].forEach(z => {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.24, 0.024), ivory);
      sp.rotation.z = a;
      sp.position.z = z;
      wheel.add(sp);
    });
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), gold);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
    wheel.add(axle);

    const cab = new THREE.Group();
    cab.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 6), paperMat(cabCols[i]));
    roof.position.y = -0.08;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.16, 6), paperMat(cabCols[i]));
    body.position.y = -0.24;
    cab.add(roof, body);
    wheel.add(cab);
    cabins.push(cab);
  }
  ferris.add(wheel);
  root.add(tagInteractive(ferris, 'house'));

  // 乐园爆米花推车 + 3 座马卡龙小售卖亭 + 3 组彩旗灯柱 + 粉蓝小旗 + 软色小松树
  const park = new THREE.Group();
  // 爆米花条纹推车（右前）
  const pop = new THREE.Group();
  pop.position.set(1.22, 0.06, 0.56);
  pop.rotation.y = -0.35;
  for (let i = 0; i < 5; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.50), paperMat(i % 2 ? 0xf6c4b8 : 0xfffaf0));
    st.position.set(-0.30 + i * 0.15, 0.36, 0);
    pop.add(st);
  }
  [[-0.34, -0.22], [0.34, -0.22], [-0.34, 0.22], [0.34, 0.22]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.54, 5), ivory);
    p.position.set(px, 0.84, pz);
    pop.add(p);
  });
  for (let i = 0; i < 5; i++) {
    const aw = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.64), paperMat(i % 2 ? 0xf2b4a8 : 0xfffaf0));
    aw.position.set(-0.34 + i * 0.17, 1.12, 0);
    pop.add(aw);
  }
  [-0.24, 0.24].forEach(wx => {
    const w = buildSpokedWheel(0.18, 0.04, 6, 0xe2c496);
    w.position.set(wx, 0.18, 0.28);
    pop.add(w);
  });
  // 蓬松奶油爆米花球堆
  [[-0.18, 0.64, 0.05], [0, 0.68, -0.02], [0.18, 0.64, 0.04], [-0.08, 0.72, 0.08], [0.10, 0.72, -0.08]].forEach(([kx, ky, kz]) => {
    const k = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), paperMat(0xfff4cc));
    k.position.set(kx, ky, kz);
    pop.add(k);
  });
  park.add(pop);

  // 3 座马卡龙游园小摊（粉 / 奶黄 / 晴蓝）
  [[-1.92, 0.06, 0.22, 0xf2b8c4, 0.55], [-1.52, 0.06, -0.35, 0xf8e2a4, 0.45], [2.04, 0.06, 0.18, 0xb0d4e6, -0.55]].forEach(([sx, sy, sz, col, ry]) => {
    const st = new THREE.Group();
    st.position.set(sx, sy, sz);
    st.rotation.y = ry;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.34), paperMat(col));
    b.position.y = 0.22;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.42), paperMat(0xfff9ee));
    r.position.set(0, 0.50, 0.02);
    r.rotation.x = 0.22;
    st.add(b, r);
    park.add(st);
  });

  // 3 组彩旗灯柱与飘扬小旗
  const postPairs = [
    [[-2.22, 0.06, -0.45], [-1.25, 0.06, -0.78]],
    [[-1.88, 0.06, 0.56], [-0.88, 0.06, 0.92]],
    [[1.38, 0.06, -0.72], [2.25, 0.06, -0.38]]
  ];
  postPairs.forEach(([a, b]) => {
    [a, b].forEach(([px, py, pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.88, 6), ivory);
      pole.position.set(px, py + 0.44, pz);
      park.add(pole);
    });
    park.add(buildBuntingString([a[0], a[1] + 0.82, a[2]], [b[0], b[1] + 0.82, b[2]], 0.18));
  });

  // 4 棵柔和粉/薄荷/奶白低多边形小树
  [[-2.24, 0.06, 0.65, 0.72, 0xf2cfc8], [1.18, 0.06, -0.45, 0.68, 0xbfd8be], [2.18, 0.06, 0.78, 0.68, 0xf2cfc8], [-1.15, 0.06, -0.58, 0.62, 0xf8e4b6]].forEach(([tx, ty, tz, s, col]) => {
    const tr = buildLayeredPine(s, col, null, 3);
    tr.position.set(tx, ty, tz);
    park.add(tr);
  });
  root.add(tagInteractive(park, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        wheel.rotation.z = t * 0.36;
        cabins.forEach(c => { c.rotation.z = -t * 0.36; });
      }
    }
  };
}

// ============================================================
// 40 · 薰衣草香草小木铺 (herb_apothecary · 对标 cover-book-40.jpg)
// ============================================================
export function buildHerbApothecaryDiorama() {
  const root = new THREE.Group();

  // 普罗旺斯有机剪纸石径花园底盘（告别四方平板！）
  const ground = buildOrganicPapercraftBase(2.52, 1.38, 0xe8dfc8, {
    layers: 2, layerH: 0.042, lobeAmp: 0.08, seed: 4.0,
    stepColors: [0xe0d5bc, 0xefe7d4]
  });
  root.add(ground);

  // 居中偏后普罗旺斯石墙香草小木屋（逐片桃粉陶瓦 + 烟囱 + 薄荷条纹遮阳棚 + 百叶窗 + 木门）
  const shop = new THREE.Group();
  shop.position.set(0.18, 0.08, -0.42);
  shop.rotation.y = 0.26;
  const plaster = paperMat(0xefe3cb);
  const stone = paperMat(0xd8c8ac);
  const tileCols = [0xeca68c, 0xf4baa2, 0xdf927a];

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.24, 1.12), plaster);
  wall.position.y = 0.62;
  shop.add(wall);
  // 四角复古砌石压角砖
  for (let i = 0; i < 6; i++) {
    [[-0.89, 0.56], [0.89, 0.56], [-0.89, -0.56], [0.89, -0.56]].forEach(([qx, qz]) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), stone);
      q.position.set(qx, 0.12 + i * 0.20, qz);
      shop.add(q);
    });
  }
  // 双坡屋顶 + 4 排 32 片手工色差珊瑚陶瓦 + 石烟囱
  [-1, 1].forEach(side => {
    const baseRoof = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.88), paperMat(0xdc8c72));
    baseRoof.position.set(0, 1.48, side * 0.34);
    baseRoof.rotation.x = side * 0.62;
    shop.add(baseRoof);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        const tile = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.035, 0.18), paperMat(tileCols[(r + c) % 3]));
        tile.position.set(-0.77 + c * 0.22, 1.69 - r * 0.13, side * (0.14 + r * 0.17));
        tile.rotation.x = side * 0.62;
        shop.add(tile);
      }
    }
  });
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.24), plaster);
  chimney.position.set(-0.62, 1.88, -0.18);
  shop.add(chimney);

  // 薄荷绿白条纹店铺遮阳棚 + 多格大橱窗 + 百叶二楼窗 + 原木门
  for (let i = 0; i < 7; i++) {
    const aw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.44), paperMat(i % 2 ? 0x9ec49e : 0xfffaf0));
    aw.position.set(-0.72 + i * 0.13, 0.66, 0.72);
    aw.rotation.x = 0.42;
    shop.add(aw);
  }
  const shopWin = buildDetailWindow(0.68, 0.36, { frameCol: 0xfff8ec, glassCol: 0xffe49e, glow: 0.45 });
  shopWin.position.set(-0.34, 0.38, 0.57);
  shop.add(shopWin);
  [-0.46, 0.38].forEach(wx => {
    const uw = buildDetailWindow(0.26, 0.30, { frameCol: 0xfff8ec, glassCol: 0xffe6a4, shutters: true, shutterCol: 0xdcb986 });
    uw.position.set(wx, 0.98, 0.57);
    shop.add(uw);
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.06), paperMat(0xc48e58));
  door.position.set(0.42, 0.30, 0.57);
  shop.add(door);

  // 右侧户外精油铜质蒸馏壶工作台
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.34), paperMat(0xb68454));
  bench.position.set(1.24, 0.34, 0.12);
  shop.add(bench);
  [[-0.26, -0.12], [0.26, -0.12], [-0.26, 0.12], [0.26, 0.12]].forEach(([lx, lz]) => {
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 5), paperMat(0x9a6d42));
    lg.position.set(1.24 + lx, 0.17, 0.12 + lz);
    shop.add(lg);
  });
  const pot1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), paperMat(0x88c8ce, { roughness: 0.35 }));
  pot1.position.set(1.12, 0.50, 0.12);
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 7), paperMat(0xd89268, { metalness: 0.35, roughness: 0.42 }));
  dome.position.set(1.12, 0.68, 0.12);
  const pot2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 8), paperMat(0x88c8ce, { roughness: 0.35 }));
  pot2.position.set(1.40, 0.48, 0.12);
  const pipe = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 5, 10, Math.PI), paperMat(0xd89268, { metalness: 0.35 }));
  pipe.position.set(1.26, 0.72, 0.12);
  shop.add(pot1, dome, pot2, pipe);
  root.add(tagInteractive(shop, 'house'));

  // 左右两座木质晾晒香草架 + 14 丛立体普罗旺斯薰衣草花垄 + 陶盆绿植
  const garden = new THREE.Group();
  [[-1.68, 0.08, -0.52, 0.48], [1.72, 0.08, -0.35, -0.45]].forEach(([rx, ry, rz, rot]) => {
    const rack = new THREE.Group();
    rack.position.set(rx, ry, rz);
    rack.rotation.y = rot;
    const rWood = paperMat(0xb68652);
    [-0.42, 0.42].forEach(lx => {
      [-0.12, 0.12].forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.78, 5), rWood);
        leg.position.set(lx, 0.38, lz);
        leg.rotation.x = lz > 0 ? -0.22 : 0.22;
        rack.add(leg);
      });
    });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.98, 6), rWood);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.72;
    rack.add(bar);
    // 挂晒 4 束倒吊香草束
    [0x9a7cd2, 0x88b482, 0xb896e0, 0xe8a894].forEach((col, i) => {
      const bun = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 5), paperMat(col));
      bun.position.set(-0.27 + i * 0.18, 0.56, 0);
      rack.add(bun);
    });
    garden.add(rack);
  });

  // 14 丛立体薰衣草（每丛绿叶座 + 5 支紫蓝花穗）
  const lavCols = [0x9272d0, 0xaa8ce4, 0x7e62be];
  const lavSpots = [
    [-2.05, 0.08, 0.38], [-1.58, 0.08, 0.56], [-1.12, 0.08, 0.72], [-0.66, 0.08, 0.86],
    [-1.85, 0.08, 0.02], [-1.38, 0.08, 0.18], [-0.92, 0.08, 0.35],
    [0.35, 0.08, 0.92], [0.85, 0.08, 0.96], [1.35, 0.08, 0.98],
    [1.68, 0.08, 0.52], [1.96, 0.08, 0.18], [1.22, 0.08, 0.56], [-0.95, 0.08, -0.82]
  ];
  lavSpots.forEach(([lx, ly, lz], idx) => {
    const bush = new THREE.Group();
    bush.position.set(lx, ly, lz);
    const leaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), paperMat(0x7ca872));
    leaves.scale.set(1.2, 0.65, 1.1);
    leaves.position.y = 0.08;
    bush.add(leaves);
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.34 + (s % 2) * 0.08, 5), paperMat(lavCols[(idx + s) % 3]));
      sp.position.set(Math.cos(a) * 0.08, 0.26, Math.sin(a) * 0.08);
      sp.rotation.z = Math.cos(a) * 0.18;
      bush.add(sp);
    }
    garden.add(bush);
  });
  root.add(tagInteractive(garden, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        garden.rotation.z = Math.sin(t * 1.4) * 0.008;
      }
    }
  };
}

// ============================================================
// 41 · 雪山红缆车木屋站 (alpine_cablecar · 对标 cover-book-41.jpg)
// ============================================================
export function buildAlpineCablecarDiorama() {
  const root = new THREE.Group();

  // 折纸雪谷冰蓝多面体地形底板
  const valley = buildFoldedTerrain(5.3, 2.85, 0.14, 0xdfe9f4, { amp: 0.08, seed: 7.3 });
  root.add(valley);

  // 后方三座壮丽阿尔卑斯折纸雪峰（冰蓝岩体 + 锐利纯白雪冠）
  const alps = new THREE.Group();
  const peakSpecs = [
    [-1.48, 0.12, -0.45, 1.05, 1.85, 0xc8d4e6],
    [-0.12, 0.12, -0.68, 1.32, 2.38, 0xbed4e6],
    [1.36, 0.12, -0.52, 1.12, 1.92, 0xc6d6e8]
  ];
  peakSpecs.forEach(([px, py, pz, r, h, col]) => {
    const mt = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), paperMat(col));
    mt.position.set(px, py + h * 0.5, pz);
    alps.add(mt);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.46, h * 0.46, 6), paperMat(0xfffefd));
    cap.position.set(px, py + h * 0.78, pz);
    alps.add(cap);
  });

  // 左前下山阿尔卑斯木屋站（正面三角山墙 + 双坡奶油雪顶 + 阳台栏杆 + 木台阶 + 烟囱 + 多格暖窗）
  const lowSt = new THREE.Group();
  lowSt.position.set(-0.98, 0.16, 0.46);
  lowSt.rotation.y = 0.44;
  const chaletWood = paperMat(0xdfb888);
  const chaletDark = paperMat(0xc49464);
  const stBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.64, 0.84), chaletWood);
  stBody.position.y = 0.32;
  lowSt.add(stBody);
  const stGable = buildGablePrism(0.98, 0.44, 0.84, 0xdfb888);
  stGable.position.y = 0.64;
  lowSt.add(stGable);
  [-1, 1].forEach(s => {
    const rf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 1.02), paperMat(0xf8e8cc));
    rf.position.set(s * 0.30, 0.86, 0);
    rf.rotation.z = -s * 0.72;
    lowSt.add(rf);
  });
  const chChim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), paperMat(0xeee0c8));
  chChim.position.set(-0.26, 1.08, -0.18);
  lowSt.add(chChim);
  // 侧面木质阳台与小台阶
  const porch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.42), chaletDark);
  porch.position.set(0.64, 0.10, 0.08);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.04), paperMat(0xb68252));
  rail.position.set(0.64, 0.26, 0.28);
  lowSt.add(porch, rail);
  [-0.24, 0.24].forEach(wx => {
    const w = buildDetailWindow(0.22, 0.22, { frameCol: 0xfff8ec, glassCol: 0xffe498, glow: 0.65 });
    w.position.set(wx, 0.36, 0.43);
    lowSt.add(w);
  });
  const atticW = buildDetailWindow(0.18, 0.18, { frameCol: 0xfff8ec, glassCol: 0xffe498, glow: 0.65 });
  atticW.position.set(0, 0.78, 0.43);
  lowSt.add(atticW);
  alps.add(lowSt);

  // 右后山脊上站木屋站房（含开放缆车入口门洞与暖光窗）
  const upSt = new THREE.Group();
  upSt.position.set(1.12, 1.06, -0.36);
  upSt.rotation.y = -0.35;
  const upBase = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.08, 6), paperMat(0xc8dae8));
  upBase.position.y = -0.48;
  upSt.add(upBase);
  const upBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.56), chaletWood);
  upBody.position.y = 0.24;
  const upDoor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.06), paperMat(0xffe096, { emissive: 0xffb240, emissiveIntensity: 0.55 }));
  upDoor.position.set(-0.08, 0.20, 0.29);
  const upRoof = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.34, 4), paperMat(0xe8be88));
  upRoof.rotation.y = Math.PI / 4;
  upRoof.position.y = 0.64;
  upSt.add(upBody, upDoor, upRoof);
  alps.add(upSt);

  // 双股绷紧斜拉黄铜索道缆线（从下站精准连至上站）
  const pStart = new THREE.Vector3(-0.72, 0.84, 0.38);
  const pEnd = new THREE.Vector3(1.06, 1.48, -0.28);
  const dist = pStart.distanceTo(pEnd);
  [-0.06, 0.06].forEach(off => {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, dist, 5), paperMat(0xc4a264));
    const mid = pStart.clone().lerp(pEnd, 0.5);
    cable.position.set(mid.x, mid.y, mid.z + off);
    cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pEnd.clone().sub(pStart).normalize());
    alps.add(cable);
  });

  // 12 棵覆雪薄荷冷杉松树
  [
    [-2.18, 0.14, 0.35, 0.88], [-1.85, 0.14, 0.62, 0.72], [-1.58, 0.14, 0.78, 0.62],
    [-2.02, 0.42, -0.32, 0.75], [-1.68, 0.38, -0.18, 0.65], [-1.32, 0.34, -0.12, 0.55],
    [1.82, 0.82, -0.35, 0.68], [2.12, 0.48, 0.02, 0.78], [1.85, 0.18, 0.45, 0.82],
    [1.48, 0.16, 0.65, 0.76], [1.18, 0.14, 0.78, 0.64], [2.16, 0.14, 0.58, 0.86]
  ].forEach(([tx, ty, tz, s]) => {
    const pine = buildLayeredPine(s, 0x8ab89a, 0xfffefd, 3);
    pine.position.set(tx, ty, tz);
    alps.add(pine);
  });
  root.add(tagInteractive(alps, 'house'));

  // 樱桃红全景玻璃高山缆车（沿双索道顺滑往复滑行）
  const car = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.30, 5), paperMat(0xa89a8c));
  arm.position.y = 0.24;
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.10), paperMat(0x887c72));
  bogie.position.y = 0.38;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.30), paperMat(0xe26266));
  const winF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.32), paperMat(0xffeaa2, { emissive: 0xffb848, emissiveIntensity: 0.45 }));
  winF.position.y = 0.05;
  const winS = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.22), paperMat(0xffeaa2, { emissive: 0xffb848, emissiveIntensity: 0.45 }));
  winS.position.y = 0.05;
  car.add(arm, bogie, cabin, winF, winS);
  root.add(tagInteractive(car, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        const u = 0.5 + Math.sin(t * 0.65) * 0.34;
        const pos = pStart.clone().lerp(pEnd, u);
        car.position.set(pos.x, pos.y - 0.38, pos.z);
        car.rotation.z = Math.cos(t * 0.65) * 0.06;
      }
    }
  };
}

// ============================================================
// 42 · 海豚音符珊瑚岛 (dolphin_lagoon · 对标 cover-book-42.jpg)
// ============================================================
function makeOrigamiDolphin(scale = 1, col = 0x8eb8ce, bellyCol = 0xeaf4fa) {
  const g = new THREE.Group();
  const mat = paperMat(col, { roughness: 0.62 });
  const bMat = paperMat(bellyCol, { roughness: 0.68 });
  // 弧形跃水流线体节
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20 * scale, 0), mat);
  body.scale.set(0.76, 0.85, 1.95);
  g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 * scale, 0), bMat);
  belly.scale.set(0.70, 0.55, 1.65);
  belly.position.set(0, -0.07 * scale, 0.02 * scale);
  g.add(belly);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.065 * scale, 0.26 * scale, 5), mat);
  snout.rotation.x = Math.PI / 2 + 0.15;
  snout.position.set(0, -0.04 * scale, 0.42 * scale);
  g.add(snout);
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.07 * scale, 0.22 * scale, 4), mat);
  dorsal.position.set(0, 0.22 * scale, -0.04 * scale);
  dorsal.rotation.x = -0.45;
  g.add(dorsal);
  // 双胸鳍 + 弯尾柄 + V形尾鳍
  [-1, 1].forEach(s => {
    const pec = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.22 * scale, 4), mat);
    pec.position.set(s * 0.18 * scale, -0.08 * scale, 0.08 * scale);
    pec.rotation.z = s * 1.15;
    pec.rotation.x = -0.3;
    g.add(pec);
  });
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.34 * scale, 5), mat);
  tailStem.rotation.x = -Math.PI / 2 - 0.25;
  tailStem.position.set(0, -0.05 * scale, -0.38 * scale);
  g.add(tailStem);
  [-1, 1].forEach(s => {
    const fluke = new THREE.Mesh(new THREE.ConeGeometry(0.065 * scale, 0.20 * scale, 4), mat);
    fluke.rotation.z = s * 1.15;
    fluke.position.set(s * 0.09 * scale, -0.11 * scale, -0.50 * scale);
    g.add(fluke);
  });
  return g;
}

function makePalmTree(scale = 1, lean = 0.18) {
  const g = new THREE.Group();
  const trunkMat = paperMat(0xb88658);
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry((0.042 - i * 0.005) * scale, (0.055 - i * 0.005) * scale, 0.22 * scale, 5), trunkMat);
    seg.position.set(Math.pow(i, 1.4) * lean * 0.08 * scale, (0.11 + i * 0.19) * scale, 0);
    seg.rotation.z = -lean * (i + 1) * 0.32;
    g.add(seg);
  }
  const topX = Math.pow(3, 1.4) * lean * 0.08 * scale;
  const topY = 0.80 * scale;
  const leafMat = paperMat(0x88bc72);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fGrp = new THREE.Group();
    fGrp.position.set(topX, topY, 0);
    fGrp.rotation.y = a;
    for (let s = 0; s < 3; s++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale * (1 - s * 0.18), 8, 6), leafMat);
      seg.scale.set(1.35, 0.26, 0.62);
      seg.position.set((0.12 + s * 0.12) * scale, (0.04 - s * 0.045) * scale, 0);
      seg.rotation.z = -0.22 - s * 0.24;
      fGrp.add(seg);
    }
    g.add(fGrp);
  }
  return g;
}

export function buildDolphinLagoonDiorama() {
  const root = new THREE.Group();

  // 三层手工剪纸波浪轮廓薄荷碧海 + 柔彩流动海波（彻底告别机械方板！1:1 对标 cover-book-42.jpg）
  const seaWaves = buildOrganicPapercraftBase(2.64, 1.44, 0x90d6e0, {
    layers: 3, layerH: 0.028, lobeAmp: 0.095, seed: 4.2, segments: 28,
    stepColors: [0x88d0dc, 0xa2dfe8, 0xbcebf0], layerShrink: 0.08, roughness: 0.55
  });
  const lagoonFlow = createFlowingWaterMesh(5.10, 2.74, {
    shape: 'organic', seed: 4.2,
    deepColor: 0x7acbd8,
    shallowColor: 0xbef0f4,
    foamColor: 0xf7feff,
    amp: 0.011,
    flowX: 0.85,
    flowZ: 0.35
  });
  lagoonFlow.mesh.position.y = 0.092;
  root.add(seaWaves, lagoonFlow.mesh);

  // 左右两座多面体金沙珊瑚小岛 + 7 棵弯曲椰子树 + 五彩宽幅立体彩虹拱 + 3 朵折纸云
  const isle = new THREE.Group();
  const sandL = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.24, 0.26, 9), paperMat(0xf4dca8));
  sandL.scale.set(1.25, 1.0, 0.92);
  sandL.position.set(-1.12, 0.20, 0.42);
  isle.add(sandL);
  const coralRim = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), paperMat(0xf2a6ae));
  coralRim.scale.set(1.6, 0.55, 0.8);
  coralRim.position.set(-1.45, 0.18, 0.78);
  isle.add(coralRim);

  const sandR = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.96, 0.24, 8), paperMat(0xf4dca8));
  sandR.position.set(1.48, 0.18, -0.18);
  isle.add(sandR);

  // 7 棵摇曳低多边形棕榈树
  [
    [-1.58, 0.30, 0.38, 1.05, 0.25], [-1.18, 0.30, 0.52, 0.82, -0.22], [-1.62, 0.30, -0.05, 0.92, 0.15],
    [1.12, 0.26, -0.28, 0.95, 0.18], [1.62, 0.26, -0.25, 0.88, -0.22], [1.85, 0.26, -0.02, 0.74, 0.25]
  ].forEach(([px, py, pz, sc, ln]) => {
    const pt = makePalmTree(sc, ln);
    pt.position.set(px, py, pz);
    isle.add(pt);
  });

  // 宽幅 5 色折纸棱柱彩虹拱（横跨左右小岛）
  const rCols = [0xf4b2a8, 0xf8dc94, 0xb0d8b6, 0xa2cce6, 0xcab6e0];
  rCols.forEach((col, bi) => {
    const rad = 1.98 - bi * 0.125;
    const mat = paperMat(col);
    for (let i = 0; i < 14; i++) {
      const a0 = (i / 14) * Math.PI;
      const a1 = ((i + 1) / 14) * Math.PI;
      const mid = (a0 + a1) * 0.5;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.128, rad * (a1 - a0) * 1.06, 0.28), mat);
      blk.position.set(Math.cos(mid) * rad, 0.12 + Math.sin(mid) * rad, -0.35);
      blk.rotation.z = mid;
      isle.add(blk);
    }
  });
  [[-1.65, 1.18, 0.05, 0.72], [1.68, 1.38, -0.10, 0.78], [1.28, 1.92, -0.35, 0.54]].forEach(([cx, cy, cz, s]) => {
    const cl = buildOrigamiCloud(s, 0xfffdf8);
    cl.position.set(cx, cy, cz);
    isle.add(cl);
  });
  root.add(tagInteractive(isle, 'house'));

  // 两只凌空跃起对跃的银蓝折纸海豚 + 多面体浪花水冠
  const pods = new THREE.Group();
  const d1 = makeOrigamiDolphin(1.12, 0x86aec8, 0xe8f4fa);
  d1.position.set(-0.22, 0.96, -0.12);
  d1.rotation.set(0.32, 1.25, 0.15);
  const d2 = makeOrigamiDolphin(1.06, 0xa2cce2, 0xf2f8fc);
  d2.position.set(0.42, 0.62, 0.36);
  d2.rotation.set(-0.25, -1.85, -0.12);
  pods.add(d1, d2);

  // 水面跃起柔圆珍珠水花（零尖刺！）
  [[-0.65, 0.16, 0.08], [0.85, 0.16, 0.54]].forEach(([sx, sy, sz]) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), paperMat(0xe4f9fd, { roughness: 0.25 }));
      drop.scale.set(0.85, 1.25, 0.85);
      drop.position.set(sx + Math.cos(a) * 0.14, sy + (i % 2) * 0.05, sz + Math.sin(a) * 0.14);
      pods.add(drop);
    }
  });
  root.add(tagInteractive(pods, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lagoonFlow.update(t);
        d1.position.y = 0.96 + Math.sin(t * 2.0) * 0.14;
        d1.rotation.x = 0.32 + Math.cos(t * 2.0) * 0.16;
        d2.position.y = 0.62 + Math.cos(t * 2.0) * 0.14;
        d2.rotation.x = -0.25 - Math.sin(t * 2.0) * 0.16;
      }
    }
  };
}

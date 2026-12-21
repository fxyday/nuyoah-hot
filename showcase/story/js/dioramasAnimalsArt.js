// ============================================================
// DIORAMAS WAVE 4 v2 · C.R.A.F.T. 1:1 封面级精雕（19–24 册）
// 100% 对齐 cover-book-19.jpg ~ cover-book-24.jpg 设计原图：
//   19 · bee_apiary    蜂蜜果园蜂箱谷（褶皱绿草地 + 鹅黄/薄荷/樱粉3座双坡木蜂箱 + 苹果大树 + 透光蜂蜜罐 + 野花蜜蜂）
//   20 · cat_pier      橘猫渔港木栈桥（折面碧海 + 斜伸木桩栈桥 + 双垂钓橘猫钓竿 + 蓝顶渔夫木屋木桶 + 红白双帆渔船）
//   21 · owl_library   树洞猫头鹰书馆（盘根巨型老橡树 + 暖光拱洞3层22册书架 + 圆镜猫头鹰馆长 + 垂挂六角金提灯）
//   22 · violin_stage  森林露天提琴舞台（7瓣褶皱象牙贝壳音乐亭 + 掀盖三角钢琴与立式大提琴 + 9排原木听众席 + 浮金音符）
//   23 · pottery_kiln  青花陶艺拉坯工坊（逐层红砖圆顶龙窑炉火 + 八角拉坯转盘旋转青花瓶 + 三层9件陶器晾架 + 工具桌柴堆）
//   24 · origami_crane 千纸鹤折纸和风屋（双层重檐和纸木亭回廊 + 三折马卡龙屏风 + 折纸手作桌 + 5只彩鹤悬弧展翅）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  flatMat, tagInteractive, mkMesh,
  buildFoldedTerrain, buildGablePrism, buildLayeredPine, buildFernFrond,
  buildWildflower, buildSteamRibbon, buildDetailWindow
} from './papercraftHelpers.js';
import {
  craftPaperMat, createFluidFlameCluster, createSoftSteamColumn, buildBeveledBlock,
  getKilnBrickTexture, getQinghuaPorcelainTexture,
  createFlowingWaterMesh, buildOrganicPapercraftBase
} from './craftShaders.js';

// ============================================================
// 19 · 蜂蜜果园蜂箱谷 (bee_apiary) — 1:1 对齐 cover-book-19.jpg
// ============================================================
export function buildBeeApiaryDiorama() {
  const root = new THREE.Group();

  // 1. 宽展双页折面绿草坡（r 铺满双页，带纸艺折边）
  const terrain = buildOrganicPapercraftBase(2.54, 1.38, 0x91b668, {
    layers: 2, layerH: 0.048, lobeAmp: 0.09, seed: 1.9,
    stepColors: [0x8ab062, 0xa2c678]
  });
  terrain.position.y = 0.02;
  root.add(terrain);

  // 2. 3 座错落人字顶彩绘木蜂箱（鹅黄 / 薄荷绿 / 樱花粉，严格对齐封面颜色与结构）
  const hiveGrp = new THREE.Group();
  const hiveDefs = [
    { x: -1.42, z: 0.24, ry: 0.28, body: 0xf6de84, roof: 0xe9cf6c, dark: 0xd4b954 },
    { x: -0.48, z: -0.44, ry: 0.16, body: 0xbdd8c6, roof: 0xa5c4b0, dark: 0x8ea997 },
    { x: 0.36, z: 0.16, ry: -0.22, body: 0xf4c2c6, roof: 0xe6adb2, dark: 0xd4969c }
  ];
  hiveDefs.forEach(d => {
    const hv = new THREE.Group();
    hv.position.set(d.x, 0.12, d.z);
    hv.rotation.y = d.ry;
    const bMat = flatMat(d.body, { roughness: 0.78 });
    const rMat = flatMat(d.roof, { roughness: 0.76 });
    const dMat = flatMat(d.dark, { roughness: 0.80 });
    // 四条木腿 + 底部起飞踏板
    [[-0.24, -0.20], [0.24, -0.20], [-0.24, 0.20], [0.24, 0.20]].forEach(([lx, lz]) => {
      hv.add(mkMesh(new THREE.BoxGeometry(0.075, 0.22, 0.075), dMat, { p: [lx, 0.11, lz] }));
    });
    hv.add(mkMesh(new THREE.BoxGeometry(0.68, 0.055, 0.64), bMat, { p: [0, 0.23, 0.05] }));
    // 3 层叠放蜂箱木箱 + 每层抠手拉槽
    for (let t = 0; t < 3; t++) {
      hv.add(mkMesh(new THREE.BoxGeometry(0.64 - t * 0.015, 0.22, 0.56 - t * 0.015), bMat, { p: [0, 0.36 + t * 0.23, 0] }));
      hv.add(mkMesh(new THREE.BoxGeometry(0.20, 0.036, 0.03), dMat, { p: [0, 0.38 + t * 0.23, 0.285] }));
    }
    // 精确三角形人字山墙 + 双坡盖板屋顶 + 圆蜂门孔
    const gable = buildGablePrism(0.66, 0.28, 0.58, d.body);
    gable.position.set(0, 0.94, 0);
    hv.add(gable);
    [-1, 1].forEach(side => {
      hv.add(mkMesh(new THREE.BoxGeometry(0.47, 0.048, 0.70), rMat, {
        p: [side * 0.19, 1.09, 0], r: [0, 0, -side * 0.69]
      }));
    });
    hv.add(mkMesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 8), flatMat(0x523b2a), {
      p: [0, 1.04, 0.29], r: [Math.PI / 2, 0, 0]
    }));
    hiveGrp.add(hv);
  });

  // 透亮琥珀玻璃蜂蜜罐 + 牛皮纸褶皱扎口盖（右前景）
  const jarGrp = new THREE.Group();
  jarGrp.position.set(1.06, 0.12, 0.56);
  jarGrp.add(mkMesh(new THREE.CylinderGeometry(0.22, 0.24, 0.38, 10), flatMat(0xf09c1e, { roughness: 0.18, metalness: 0.12, emissive: 0xd4760a, emissiveIntensity: 0.18 }), { p: [0, 0.20, 0] }));
  jarGrp.add(mkMesh(new THREE.CylinderGeometry(0.18, 0.21, 0.09, 10), flatMat(0xf8be42, { roughness: 0.22 }), { p: [0, 0.42, 0] }));
  jarGrp.add(mkMesh(new THREE.CylinderGeometry(0.22, 0.25, 0.10, 8), flatMat(0xe2cba8, { roughness: 0.85 }), { p: [0, 0.50, 0] }));
  jarGrp.add(mkMesh(new THREE.TorusGeometry(0.19, 0.02, 5, 10), flatMat(0x9b6e42), { p: [0, 0.45, 0], r: [Math.PI / 2, 0, 0] }));
  hiveGrp.add(jarGrp);
  root.add(tagInteractive(hiveGrp, 'house'));

  // 3. 右侧茂盛折面大苹果树（分叉枝干 + 9团层次树冠 + 9颗立体红苹果）+ 满地野花 + 4只蜜蜂
  const orchardGrp = new THREE.Group();
  const barkMat = flatMat(0x7c5436, { roughness: 0.88 });
  const tx = 1.56, tz = -0.36;
  orchardGrp.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.26, 1.12, 7), barkMat, { p: [tx, 0.66, tz] }));
  // 树根爪 + 分叉大枝
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    orchardGrp.add(mkMesh(new THREE.ConeGeometry(0.10, 0.40, 4), barkMat, {
      p: [tx + Math.cos(a) * 0.22, 0.20, tz + Math.sin(a) * 0.22], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]
    }));
  }
  [[-0.36, 1.24, 0.08, 0.65], [0.34, 1.28, -0.06, -0.58], [0.02, 1.32, 0.28, 0.12]].forEach(([bx, by, bz, rz]) => {
    orchardGrp.add(mkMesh(new THREE.CylinderGeometry(0.065, 0.095, 0.56, 6), barkMat, { p: [tx + bx * 0.5, by, tz + bz * 0.5], r: [bz * 1.1, 0, rz] }));
  });
  const crownDefs = [
    [-0.58, 1.56, 0.16, 0.44, 0x76a656], [0.56, 1.54, 0.12, 0.42, 0x89b766],
    [-0.18, 1.88, 0.22, 0.48, 0x98c272], [0.32, 1.86, -0.18, 0.46, 0x6f9e50],
    [0.02, 2.18, 0.0, 0.52, 0x83b162], [-0.46, 1.82, -0.26, 0.42, 0x67944a],
    [0.14, 1.52, 0.36, 0.40, 0x8dbb6c], [-0.12, 1.58, -0.38, 0.40, 0x6f9d50]
  ];
  crownDefs.forEach(([cx, cy, cz, r, col]) => {
    orchardGrp.add(mkMesh(new THREE.IcosahedronGeometry(r, 1), flatMat(col, { roughness: 0.80 }), { p: [tx + cx, cy, tz + cz] }));
  });
  const appleMat = flatMat(0xd9433d, { roughness: 0.42 });
  [
    [-0.52, 1.66, 0.52], [0.16, 1.62, 0.70], [0.64, 1.56, 0.44], [-0.08, 1.98, 0.58],
    [0.44, 1.92, 0.22], [-0.72, 1.38, 0.26], [0.52, 1.30, 0.12], [-0.28, 1.34, 0.42]
  ].forEach(([ax, ay, az]) => {
    orchardGrp.add(mkMesh(new THREE.DodecahedronGeometry(0.105, 0), appleMat, { p: [tx + ax, ay, tz + az] }));
    orchardGrp.add(mkMesh(new THREE.ConeGeometry(0.032, 0.09, 4), flatMat(0x528238), { p: [tx + ax + 0.04, ay + 0.11, tz + az], r: [0, 0, -0.5] }));
  });

  // 12 簇野花与草叶点缀草坪四周
  const wfCoords = [
    [-2.05, 0.36, 0xf8d864], [-1.72, 0.82, 0xa8d2ea], [-0.88, 0.88, 0xfffcf2],
    [-0.62, 0.72, 0xf8d864], [-1.98, -0.26, 0xf8d864], [0.02, 0.92, 0xfffcf2],
    [1.62, 0.74, 0xa8d2ea], [2.04, 0.42, 0xf8d864], [1.96, -0.18, 0xfffcf2],
    [-1.18, -0.82, 0xf8d864], [0.88, -0.86, 0xa8d2ea], [0.34, 0.86, 0xf8d864]
  ];
  wfCoords.forEach(([fx, fz, col]) => {
    const fl = buildWildflower(col, 0.92);
    fl.position.set(fx, 0.11, fz);
    orchardGrp.add(fl);
  });

  // 4 只多零件条纹小蜜蜂（暖棕条纹，无纯黑）
  const bees = [];
  const yellowM = flatMat(0xf8c83c), stripeM = flatMat(0x593d26);
  const wingM = flatMat(0xf4fbff, { transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  [
    { cx: -1.05, cy: 1.56, cz: 0.10, rx: 0.42, rz: 0.28, sp: 1.35, ph: 0 },
    { cx: 0.12,  cy: 1.78, cz: -0.18, rx: 0.48, rz: 0.32, sp: 1.50, ph: 1.6 },
    { cx: 0.46,  cy: 1.38, cz: 0.25, rx: 0.38, rz: 0.24, sp: 1.25, ph: 3.1 },
    { cx: 0.96,  cy: 1.24, cz: 0.12, rx: 0.40, rz: 0.26, sp: 1.45, ph: 4.7 }
  ].forEach(cfg => {
    const bee = new THREE.Group();
    bee.add(mkMesh(new THREE.DodecahedronGeometry(0.085, 1), yellowM, { s: [1.35, 0.92, 0.92] }));
    [-0.035, 0.035].forEach(sx => {
      bee.add(mkMesh(new THREE.CylinderGeometry(0.082, 0.082, 0.032, 8), stripeM, { p: [sx, 0, 0], r: [0, 0, Math.PI / 2] }));
    });
    const wl = mkMesh(new THREE.ConeGeometry(0.065, 0.15, 4), wingM, { p: [0, 0.09, 0.08], r: [0.55, 0, 0], s: [1, 1, 0.2] });
    const wr = mkMesh(new THREE.ConeGeometry(0.065, 0.15, 4), wingM, { p: [0, 0.09, -0.08], r: [-0.55, 0, 0], s: [1, 1, 0.2] });
    bee.add(wl, wr);
    orchardGrp.add(bee);
    bees.push({ grp: bee, wl, wr, ...cfg });
  });
  root.add(tagInteractive(orchardGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        bees.forEach(b => {
          const a = t * b.sp + b.ph;
          b.grp.position.set(b.cx + Math.cos(a) * b.rx, b.cy + Math.sin(t * 3.8 + b.ph) * 0.11, b.cz + Math.sin(a) * b.rz);
          b.grp.rotation.y = -a + Math.PI / 2;
          b.wl.rotation.x = 0.45 + Math.sin(t * 28 + b.ph) * 0.42;
          b.wr.rotation.x = -0.45 - Math.sin(t * 28 + b.ph) * 0.42;
        });
      }
    }
  };
}

// ============================================================
// 20 · 橘猫渔港木栈桥 (cat_pier) — 1:1 对齐 cover-book-20.jpg
// ============================================================
function buildGingerCat(scale = 1) {
  const g = new THREE.Group();
  const ginger = flatMat(0xe58e40, { roughness: 0.74 });
  const gingerDark = flatMat(0xcc742c, { roughness: 0.78 });
  const cream = flatMat(0xfbf2e0, { roughness: 0.80 });
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.20 * scale, 1), ginger, { p: [0, 0.22 * scale, 0], s: [0.95, 1.24, 1.05] }));
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.14 * scale, 0), cream, { p: [0, 0.20 * scale, 0.12 * scale] }));
  g.add(mkMesh(new THREE.DodecahedronGeometry(0.16 * scale, 1), ginger, { p: [0, 0.48 * scale, 0.05 * scale] }));
  [-0.09, 0.09].forEach(ex => {
    g.add(mkMesh(new THREE.ConeGeometry(0.055 * scale, 0.12 * scale, 4), gingerDark, { p: [ex * scale, 0.64 * scale, 0.05 * scale] }));
    g.add(mkMesh(new THREE.DodecahedronGeometry(0.06 * scale, 0), ginger, { p: [ex * 1.15 * scale, 0.28 * scale, 0.16 * scale], s: [0.8, 0.7, 1.3] }));
  });
  // 卷翘白尖猫尾
  const tail = mkMesh(new THREE.CylinderGeometry(0.036 * scale, 0.044 * scale, 0.36 * scale, 6), gingerDark, {
    p: [-0.08 * scale, 0.16 * scale, -0.22 * scale], r: [1.15, 0, 0.55]
  });
  const tip = mkMesh(new THREE.DodecahedronGeometry(0.045 * scale, 0), cream, { p: [-0.24 * scale, 0.22 * scale, -0.34 * scale] });
  g.add(tail, tip);
  return g;
}

export function buildCatPierDiorama() {
  const root = new THREE.Group();

  // 1. 有机双层剪纸晴蓝海面 + 柔彩流动港湾波光（彻底告别生硬四方蓝板！）+ 4 块礁石
  const sea = buildOrganicPapercraftBase(2.58, 1.40, 0x86ccd8, {
    layers: 2, layerH: 0.032, lobeAmp: 0.09, seed: 2.0, segments: 26,
    stepColors: [0x7ec6d4, 0xa4dde6], roughness: 0.56
  });
  const harborFlow = createFlowingWaterMesh(5.06, 2.74, {
    shape: 'organic', seed: 2.0, flowX: 0.85, flowZ: 0.25, amp: 0.011,
    deepColor: 0x76c2d2, shallowColor: 0xbceaf2, foamColor: 0xf6feff
  });
  harborFlow.mesh.position.y = 0.072;
  root.add(sea, harborFlow.mesh);

  const rockMat = flatMat(0x9a9080, { roughness: 0.88 });
  [[-1.85, 0.10, -0.28, 0.24], [-1.38, 0.09, 0.96, 0.18], [-0.10, 0.08, 0.88, 0.16], [1.96, 0.09, 0.52, 0.15]].forEach(([rx, ry, rz, sc]) => {
    root.add(mkMesh(new THREE.DodecahedronGeometry(sc, 0), rockMat, { p: [rx, ry, rz], s: [1.2, 0.7, 1.0] }));
  });

  // 2. 右后礁石岛 + 蓝顶渔夫木屋 + 侧廊木桶台阶 + 斜伸木桩渔港栈桥 + 双垂钓橘猫
  const pierGrp = new THREE.Group();
  const plankA = flatMat(0xc39c70, { roughness: 0.82 });
  const plankB = flatMat(0xb38b60, { roughness: 0.84 });
  const pileMat = flatMat(0x7d5a3b, { roughness: 0.88 });

  // 右后浅石岛基座
  pierGrp.add(mkMesh(new THREE.CylinderGeometry(1.12, 1.32, 0.24, 9), flatMat(0xb8aa92), { p: [0.64, 0.14, -0.58] }));

  // 渔夫小屋（斜置朝向前左，严格呼应封面透视）
  const shack = new THREE.Group();
  shack.position.set(0.62, 0.26, -0.58);
  shack.rotation.y = -0.38;
  // 木屋主体墙
  shack.add(mkMesh(new THREE.BoxGeometry(1.16, 0.92, 1.06), flatMat(0xd4be9c), { p: [-0.14, 0.46, 0] }));
  const shGable = buildGablePrism(1.18, 0.56, 1.08, 0xd4be9c);
  shGable.position.set(-0.14, 0.92, 0);
  shack.add(shGable);
  // 钢蓝色双坡屋顶 + 小烟囱
  const roofBlue = flatMat(0x4a6984, { roughness: 0.72 });
  [-1, 1].forEach(side => {
    shack.add(mkMesh(new THREE.BoxGeometry(0.84, 0.06, 1.24), roofBlue, {
      p: [-0.14 + side * 0.34, 1.18, 0], r: [0, 0, -side * 0.74]
    }));
  });
  shack.add(mkMesh(new THREE.BoxGeometry(0.18, 0.44, 0.18), flatMat(0xc6b89e), { p: [0.16, 1.48, -0.22] }));
  // 门窗明细
  shack.add(mkMesh(new THREE.BoxGeometry(0.30, 0.54, 0.05), flatMat(0x8e623d), { p: [-0.36, 0.28, 0.54] }));
  const win1 = buildDetailWindow(0.28, 0.28, 0x6f4e32, 0xffe4a0);
  win1.position.set(0.14, 0.48, 0.54);
  shack.add(win1);
  const win2 = buildDetailWindow(0.20, 0.20, 0x6f4e32, 0xffe4a0);
  win2.position.set(-0.14, 1.14, 0.55);
  shack.add(win2);
  // 右侧带顶蓬木走廊 + 台阶 + 3 只橡木鱼桶
  shack.add(mkMesh(new THREE.BoxGeometry(0.58, 0.09, 1.08), plankA, { p: [0.70, 0.06, 0] }));
  shack.add(mkMesh(new THREE.BoxGeometry(0.68, 0.055, 1.16), roofBlue, { p: [0.72, 0.88, 0], r: [0, 0, -0.32] }));
  [[-0.46], [0.46]].forEach(([pz]) => {
    shack.add(mkMesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), pileMat, { p: [0.96, 0.44, pz] }));
  });
  // 走廊前小木梯
  for (let s = 0; s < 3; s++) {
    shack.add(mkMesh(new THREE.BoxGeometry(0.32, 0.06, 0.12), plankB, { p: [0.68, -0.02 - s * 0.06, 0.60 + s * 0.11] }));
  }
  // 3 只木桶
  [[-0.68, 0.18, 0.60], [0.66, 0.24, -0.22], [0.84, 0.24, -0.04]].forEach(([bx, by, bz]) => {
    shack.add(mkMesh(new THREE.CylinderGeometry(0.10, 0.11, 0.26, 8), flatMat(0x8c5e3a), { p: [bx, by, bz] }));
    shack.add(mkMesh(new THREE.TorusGeometry(0.105, 0.012, 4, 8), flatMat(0x524840), { p: [bx, by + 0.06, bz], r: [Math.PI / 2, 0, 0] }));
  });
  pierGrp.add(shack);

  // 斜向前左延伸的木板栈桥 + 8 根木桩 + 纵梁
  const dock = new THREE.Group();
  dock.position.set(-0.56, 0.36, 0.16);
  dock.rotation.y = 0.56;
  [-0.36, 0.36].forEach(dz => {
    dock.add(mkMesh(new THREE.BoxGeometry(2.38, 0.08, 0.08), pileMat, { p: [0, -0.04, dz] }));
  });
  for (let i = 0; i < 12; i++) {
    dock.add(mkMesh(new THREE.BoxGeometry(0.175, 0.055, 0.96), i % 2 ? plankA : plankB, { p: [-1.06 + i * 0.195, 0.02, 0] }));
  }
  [-1.02, -0.34, 0.34, 0.98].forEach(px => {
    [-0.44, 0.44].forEach(pz => {
      dock.add(mkMesh(new THREE.BoxGeometry(0.10, 0.56, 0.10), pileMat, { p: [px, -0.14, pz] }));
    });
  });

  // 两只并排垂钓的橘猫 + 各自弯曲钓竿与浮标鱼线
  const cat1 = buildGingerCat(1.06);
  cat1.position.set(-0.76, 0.05, 0.20);
  cat1.rotation.y = -Math.PI / 2;
  dock.add(cat1);

  const cat2 = buildGingerCat(0.96);
  cat2.position.set(-0.78, 0.05, -0.22);
  cat2.rotation.y = -Math.PI / 2;
  dock.add(cat2);

  const rod1 = new THREE.Group();
  rod1.position.set(-0.92, 0.32, 0.36);
  rod1.add(mkMesh(new THREE.CylinderGeometry(0.010, 0.018, 0.88, 5), pileMat, { p: [-0.26, 0.24, 0.16], r: [0.35, 0, 0.82] }));
  rod1.add(mkMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.78, 4), flatMat(0xe8e0d0), { p: [-0.58, 0.06, 0.32] }));
  rod1.add(mkMesh(new THREE.DodecahedronGeometry(0.042, 0), flatMat(0xd96846), { p: [-0.58, -0.32, 0.32] }));
  dock.add(rod1);

  const rod2 = new THREE.Group();
  rod2.position.set(-0.92, 0.30, -0.34);
  rod2.add(mkMesh(new THREE.CylinderGeometry(0.010, 0.018, 0.84, 5), pileMat, { p: [-0.24, 0.22, -0.18], r: [-0.35, 0, 0.82] }));
  rod2.add(mkMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.74, 4), flatMat(0xe8e0d0), { p: [-0.56, 0.04, -0.32] }));
  rod2.add(mkMesh(new THREE.DodecahedronGeometry(0.040, 0), flatMat(0xd96846), { p: [-0.56, -0.32, -0.32] }));
  dock.add(rod2);

  pierGrp.add(dock);
  root.add(tagInteractive(pierGrp, 'house'));

  // 3. 右前景红白尖头小帆船（双三角白帆 + 驾驶舱 + 飘动顶旗）
  const boat = new THREE.Group();
  boat.position.set(1.22, 0.14, 0.56);
  boat.rotation.y = -0.52;
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.56, -0.22);
  hullShape.lineTo(0.32, -0.24);
  hullShape.lineTo(0.62, 0);
  hullShape.lineTo(0.32, 0.24);
  hullShape.lineTo(-0.56, 0.22);
  hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.20, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  hullGeo.rotateX(-Math.PI / 2);
  boat.add(new THREE.Mesh(hullGeo, flatMat(0xcc493e)));
  const trimGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.06, bevelEnabled: false });
  trimGeo.rotateX(-Math.PI / 2);
  const trimM = new THREE.Mesh(trimGeo, flatMat(0xfdf8ee));
  trimM.position.y = 0.20;
  boat.add(trimM);
  boat.add(mkMesh(new THREE.BoxGeometry(0.40, 0.22, 0.30), flatMat(0xfaf4e6), { p: [-0.08, 0.32, 0] }));
  boat.add(mkMesh(new THREE.CylinderGeometry(0.024, 0.032, 1.32, 6), pileMat, { p: [0.06, 0.84, 0] }));
  // 主帆 + 前三角帆 + 顶旗
  const mainSail = new THREE.Shape();
  mainSail.moveTo(0, 0); mainSail.lineTo(-0.46, 0); mainSail.lineTo(0, 0.96); mainSail.closePath();
  const msMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(mainSail, { depth: 0.025, bevelEnabled: false }), flatMat(0xfdfaf2));
  msMesh.position.set(0.04, 0.44, -0.012);
  boat.add(msMesh);
  const jibSail = new THREE.Shape();
  jibSail.moveTo(0, 0); jibSail.lineTo(0.44, 0); jibSail.lineTo(0, 0.82); jibSail.closePath();
  const jsMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(jibSail, { depth: 0.025, bevelEnabled: false }), flatMat(0xf5efe0));
  jsMesh.position.set(0.08, 0.44, -0.012);
  boat.add(jsMesh);
  boat.add(mkMesh(new THREE.BoxGeometry(0.22, 0.07, 0.02), flatMat(0xfdf8ee), { p: [-0.06, 1.46, 0] }));
  root.add(tagInteractive(boat, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        harborFlow.update(t);
        boat.position.y = 0.14 + Math.sin(t * 1.8) * 0.045;
        boat.rotation.z = Math.sin(t * 1.4) * 0.065;
        rod1.rotation.z = Math.sin(t * 2.0) * 0.06;
        rod2.rotation.z = Math.cos(t * 1.8) * 0.06;
        cat1.rotation.z = Math.sin(t * 1.7) * 0.04;
      }
    }
  };
}

// ============================================================
// 21 · 树洞猫头鹰书馆 (owl_library) — 1:1 对齐 cover-book-21.jpg
// ============================================================
export function buildOwlLibraryDiorama() {
  const root = new THREE.Group();

  // 1. 森林苔藓底毯 + 四角独立折纸石头草丛小岛（还原封面书页留白层次）
  const centerMoss = buildFoldedTerrain(3.2, 2.2, 0x8ea35a, 0.05, 8, 6, 21);
  centerMoss.position.set(0, 0.02, -0.05);
  root.add(centerMoss);

  [[-1.85, 0.72, 0.28], [-1.72, -0.58, 0.22], [1.72, 0.68, 0.30], [1.62, -0.42, 0.24]].forEach(([ix, iz, r], idx) => {
    const patch = new THREE.Group();
    patch.position.set(ix, 0.02, iz);
    patch.add(mkMesh(new THREE.CylinderGeometry(0.56, 0.64, 0.04, 6), flatMat(0xcbbca0), { p: [0, 0.02, 0] }));
    patch.add(mkMesh(new THREE.DodecahedronGeometry(r, 0), flatMat(idx % 2 ? 0x7c964c : 0x9b9284), { p: [0, r * 0.55, 0], s: [1.1, 0.8, 1.0] }));
    for (let k = 0; k < 3; k++) {
      patch.add(mkMesh(new THREE.ConeGeometry(0.05, 0.28, 3), flatMat(0x769249), {
        p: [(k - 1) * 0.16, 0.15, 0.18], r: [0.15, k, (k - 1) * 0.35]
      }));
    }
    root.add(patch);
  });

  // 2. 盘根错节巨型老橡树干 + 暖光拱形树洞 3 层 21 册彩脊书馆 + 繁茂折纸树冠 + 垂挂金灯笼
  const treeGrp = new THREE.Group();
  const bark = flatMat(0x7a573a, { roughness: 0.90 });
  const barkDark = flatMat(0x63442c, { roughness: 0.92 });
  const warmGlow = flatMat(0xf5dc9d, { emissive: 0xffb84a, emissiveIntensity: 0.42 });

  // 树干左右立柱 + 背板 + 上方拱顶，形成真实镂空树洞！
  treeGrp.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.52, 1.88, 6), bark, { p: [-0.66, 0.96, -0.10] }));
  treeGrp.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.52, 1.88, 6), bark, { p: [0.66, 0.96, -0.10] }));
  treeGrp.add(mkMesh(new THREE.BoxGeometry(1.16, 1.62, 0.34), warmGlow, { p: [0, 0.86, -0.34] }));
  treeGrp.add(mkMesh(new THREE.CylinderGeometry(0.84, 0.94, 0.72, 8), bark, { p: [0, 2.02, -0.12] }));

  // 6 条盘曲伸展的折纸树根
  [
    [-0.95, 0.12, 0.44, 0.55, 0.85], [-1.32, 0.10, -0.16, 0.15, 1.15],
    [-0.65, 0.12, 0.72, 0.95, 0.45], [0.98, 0.14, 0.48, -0.45, -0.90],
    [1.34, 0.10, 0.12, 0.12, -1.18], [0.76, 0.14, -0.52, -0.65, -0.75]
  ].forEach(([rx, ry, rz, rxr, rzr]) => {
    treeGrp.add(mkMesh(new THREE.ConeGeometry(0.18, 0.92, 5), barkDark, { p: [rx, ry, rz], r: [rxr, 0, rzr] }));
  });

  // 3 层书架 + 21 本高低错落的彩脊书
  const bookCols = [0xc94a3d, 0x4b748f, 0x5c8b56, 0xdba33c, 0x8a6494, 0xd4764a, 0x3f847c];
  for (let row = 0; row < 3; row++) {
    const sy = 0.24 + row * 0.44;
    treeGrp.add(mkMesh(new THREE.BoxGeometry(0.98, 0.055, 0.34), barkDark, { p: [0, sy, -0.06] }));
    for (let b = 0; b < 7; b++) {
      const bh = 0.24 + ((row * 2 + b) % 3) * 0.05;
      const tilt = (row === 1 && b === 4) ? -0.22 : (row === 2 && b === 2 ? 0.18 : 0);
      treeGrp.add(mkMesh(new THREE.BoxGeometry(0.10, bh, 0.22), flatMat(bookCols[(row * 5 + b) % bookCols.length]), {
        p: [-0.36 + b * 0.12, sy + 0.03 + bh / 2, -0.04], r: [0, 0, tilt]
      }));
    }
  }

  // 5 根向上斜伸的粗壮树枝 + 18 团折纸橡树叶簇
  [
    [-0.78, 2.38, -0.06, 0, 0, 0.68], [0.84, 2.34, 0.02, 0, 0, -0.74],
    [0.0, 2.52, -0.18, -0.35, 0, 0.08], [-0.46, 2.48, 0.22, 0.35, 0, 0.45],
    [1.18, 2.18, 0.24, 0.18, 0, -1.12]
  ].forEach(([bx, by, bz, rx, ry, rz]) => {
    treeGrp.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.15, 0.92, 6), bark, { p: [bx, by, bz], r: [rx, ry, rz] }));
  });
  const leafPal = [0x6e8b44, 0x86a354, 0x567336, 0x99b362];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = 0.68 + (i % 3) * 0.46;
    const cy = 2.66 + (i % 3) * 0.24 - Math.abs(Math.cos(a)) * 0.12;
    treeGrp.add(mkMesh(new THREE.DodecahedronGeometry(0.34 + (i % 2) * 0.12, 0), flatMat(leafPal[i % 4]), {
      p: [Math.cos(a) * rad, cy, Math.sin(a) * rad * 0.62 - 0.10], s: [1.2, 0.72, 1.0]
    }));
  }

  // 右侧树枝悬吊六角暖金提灯
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(1.28, 2.18, 0.34);
  lanternPivot.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.38, 5), barkDark, { p: [0, -0.19, 0] }));
  lanternPivot.add(mkMesh(new THREE.ConeGeometry(0.18, 0.14, 6), flatMat(0xc59a45), { p: [0, -0.40, 0] }));
  lanternPivot.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 6), flatMat(0xffe896, { emissive: 0xffb236, emissiveIntensity: 0.95 }), { p: [0, -0.58, 0] }));
  lanternPivot.add(mkMesh(new THREE.ConeGeometry(0.12, 0.10, 6), flatMat(0xc59a45), { p: [0, -0.74, 0], r: [Math.PI, 0, 0] }));
  treeGrp.add(lanternPivot);
  root.add(tagInteractive(treeGrp, 'house'));

  // 3. 右侧树根上停驻的圆框眼镜猫头鹰馆长（1:1 对齐封面造型）
  const owl = new THREE.Group();
  owl.position.set(0.84, 0.24, 0.48);
  owl.rotation.y = -0.34;
  const owlTan = flatMat(0xc79c6d, { roughness: 0.78 });
  const owlDark = flatMat(0xa57a4e, { roughness: 0.82 });
  const owlCream = flatMat(0xf4ead8, { roughness: 0.80 });
  const goldFrame = flatMat(0x523b26, { roughness: 0.42, metalness: 0.3 });
  owl.add(mkMesh(new THREE.DodecahedronGeometry(0.32, 1), owlTan, { p: [0, 0.36, 0], s: [0.95, 1.28, 0.92] }));
  owl.add(mkMesh(new THREE.DodecahedronGeometry(0.24, 1), owlCream, { p: [0, 0.34, 0.16], s: [0.92, 1.15, 0.65] }));
  [-0.28, 0.28].forEach(wx => {
    owl.add(mkMesh(new THREE.DodecahedronGeometry(0.18, 0), owlDark, { p: [wx, 0.34, -0.02], s: [0.46, 1.52, 0.88], r: [0, 0, Math.sign(wx) * 0.18] }));
  });
  const oHead = new THREE.Group();
  oHead.position.set(0, 0.78, 0.04);
  oHead.add(mkMesh(new THREE.DodecahedronGeometry(0.25, 1), owlTan, { s: [1.08, 0.94, 0.96] }));
  [-0.16, 0.16].forEach(ex => {
    oHead.add(mkMesh(new THREE.ConeGeometry(0.07, 0.16, 4), owlDark, { p: [ex, 0.22, 0], r: [0, 0, -Math.sign(ex) * 0.35] }));
    // 圆框眼镜 + 奶白眼盘 + 暖棕眸子
    oHead.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), owlCream, { p: [ex * 0.66, 0.02, 0.22], r: [Math.PI / 2, 0, 0] }));
    oHead.add(mkMesh(new THREE.TorusGeometry(0.115, 0.018, 6, 14), goldFrame, { p: [ex * 0.66, 0.02, 0.24] }));
    oHead.add(mkMesh(new THREE.DodecahedronGeometry(0.045, 0), goldFrame, { p: [ex * 0.66, 0.02, 0.25] }));
  });
  oHead.add(mkMesh(new THREE.BoxGeometry(0.08, 0.018, 0.02), goldFrame, { p: [0, 0.02, 0.25] }));
  oHead.add(mkMesh(new THREE.ConeGeometry(0.055, 0.13, 4), flatMat(0xdf9f3c), { p: [0, -0.06, 0.26], r: [Math.PI / 2 + 0.3, 0, 0] }));
  owl.add(oHead);
  // 双爪
  [-0.10, 0.10].forEach(fx => {
    owl.add(mkMesh(new THREE.BoxGeometry(0.08, 0.04, 0.14), flatMat(0xdca244), { p: [fx, 0.02, 0.10] }));
  });
  root.add(tagInteractive(owl, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lanternPivot.rotation.z = Math.sin(t * 1.9) * 0.11;
        oHead.rotation.y = Math.sin(t * 0.9) * 0.22;
      }
    }
  };
}

// ============================================================
// 22 · 森林露天提琴舞台 (violin_stage) — 1:1 对齐 cover-book-22.jpg
// ============================================================
export function buildViolinStageDiorama() {
  const root = new THREE.Group();

  // 1. 宽展森林草坡
  const ground = buildOrganicPapercraftBase(2.58, 1.40, 0x90b16d, {
    layers: 2, layerH: 0.048, lobeAmp: 0.09, seed: 2.2,
    stepColors: [0x88aa66, 0xa0c07c]
  });
  ground.position.y = 0.02;
  root.add(ground);

  // 2. 象牙白 7 瓣褶皱贝壳音乐亭 + 台阶 + 掀盖三角钢琴 + 立式大提琴 + 浮空金音符
  const stageGrp = new THREE.Group();
  stageGrp.position.set(0, 0.10, -0.34);
  const ivory = flatMat(0xf4ecd8, { roughness: 0.78 });
  const ivoryShade = flatMat(0xe5dac2, { roughness: 0.80 });
  const walnut = flatMat(0x4b382c, { roughness: 0.35, metalness: 0.15 }); // 深胡桃木代替纯黑

  // 舞台半圆台基 + 左右两侧小台阶
  stageGrp.add(mkMesh(new THREE.CylinderGeometry(1.42, 1.50, 0.24, 12), ivory, { p: [0, 0.12, 0.10], s: [1.18, 1, 0.82] }));
  [-1.22, 1.22].forEach(sx => {
    for (let s = 0; s < 3; s++) {
      stageGrp.add(mkMesh(new THREE.BoxGeometry(0.42, 0.075, 0.24), ivoryShade, {
        p: [sx, 0.04 + s * 0.07, 0.72 - s * 0.14], r: [0, sx > 0 ? -0.35 : 0.35, 0]
      }));
    }
  });

  // 3 层向后收拢的阶梯扇贝形穹顶（高度还原封面标志性手风琴音乐贝壳）
  [
    { r: 1.48, z: 0.12, depth: 0.36, segs: 9, col: ivory },
    { r: 1.22, z: -0.22, depth: 0.36, segs: 9, col: ivoryShade },
    { r: 0.94, z: -0.54, depth: 0.34, segs: 7, col: ivory }
  ].forEach(ring => {
    for (let i = 0; i < ring.segs; i++) {
      const a = Math.PI * (0.04 + (i / (ring.segs - 1)) * 0.92);
      const bx = Math.cos(a) * ring.r;
      const by = 0.24 + Math.sin(a) * ring.r * 0.94;
      stageGrp.add(mkMesh(new THREE.BoxGeometry(0.42, 0.20, ring.depth), ring.col, {
        p: [bx, by, ring.z], r: [0, 0, a - Math.PI / 2]
      }));
    }
  });
  // 背墙封闭圆板
  stageGrp.add(mkMesh(new THREE.CylinderGeometry(0.92, 0.92, 0.08, 10, 1, false, 0, Math.PI), ivoryShade, {
    p: [0, 0.24, -0.70], r: [Math.PI / 2, Math.PI / 2, 0]
  }));

  // 掀盖大三角钢琴 + 琴凳
  const piano = new THREE.Group();
  piano.position.set(-0.28, 0.24, 0.16);
  piano.rotation.y = 0.36;
  piano.add(mkMesh(new THREE.BoxGeometry(0.68, 0.14, 0.56), walnut, { p: [0, 0.30, 0] }));
  piano.add(mkMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 8), walnut, { p: [0.22, 0.30, -0.10] }));
  // 敞开琴盖 + 暖金音板
  piano.add(mkMesh(new THREE.BoxGeometry(0.64, 0.03, 0.50), flatMat(0xdca854, { roughness: 0.45 }), { p: [0.04, 0.38, -0.02] }));
  piano.add(mkMesh(new THREE.BoxGeometry(0.68, 0.035, 0.54), walnut, { p: [0.06, 0.58, -0.14], r: [0.68, 0, 0] }));
  piano.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 4), flatMat(0xdca854), { p: [0.24, 0.48, 0.04], r: [-0.2, 0, 0] }));
  // 琴键 + 3条琴腿 + 琴凳
  piano.add(mkMesh(new THREE.BoxGeometry(0.56, 0.04, 0.12), flatMat(0xfffdf6), { p: [-0.04, 0.26, 0.31] }));
  [[-0.26, 0.22], [0.26, 0.22], [0.16, -0.26]].forEach(([lx, lz]) => {
    piano.add(mkMesh(new THREE.CylinderGeometry(0.024, 0.018, 0.28, 6), walnut, { p: [lx, 0.14, lz] }));
  });
  piano.add(mkMesh(new THREE.BoxGeometry(0.26, 0.05, 0.14), walnut, { p: [-0.04, 0.16, 0.50] }));
  [[-0.10, 0.46], [0.02, 0.46], [-0.10, 0.54], [0.02, 0.54]].forEach(([lx, lz]) => {
    piano.add(mkMesh(new THREE.BoxGeometry(0.025, 0.16, 0.025), walnut, { p: [lx, 0.08, lz] }));
  });
  stageGrp.add(piano);

  // 右侧立体琥珀木大提琴
  const cello = new THREE.Group();
  cello.position.set(0.56, 0.26, 0.14);
  cello.rotation.y = -0.35;
  const amber = flatMat(0xc8742e, { roughness: 0.46 });
  cello.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 5), flatMat(0xc8b89a), { p: [0, 0.09, 0] }));
  cello.add(mkMesh(new THREE.DodecahedronGeometry(0.20, 1), amber, { p: [0, 0.30, 0], s: [0.98, 1.08, 0.42] }));
  cello.add(mkMesh(new THREE.DodecahedronGeometry(0.15, 1), amber, { p: [0, 0.54, 0], s: [0.92, 1.0, 0.40] }));
  cello.add(mkMesh(new THREE.BoxGeometry(0.055, 0.46, 0.045), flatMat(0x523420), { p: [0, 0.84, 0.03] }));
  cello.add(mkMesh(new THREE.BoxGeometry(0.16, 0.022, 0.02), flatMat(0x523420), { p: [0, 1.02, 0.03] }));
  stageGrp.add(cello);

  // 6 枚漂浮鎏金音符
  const notes = [];
  const noteMat = flatMat(0xe5b94c, { emissive: 0xd99b26, emissiveIntensity: 0.34, metalness: 0.25 });
  [[-0.86, 1.88, 0.12], [-0.42, 2.08, -0.04], [0.24, 2.12, 0.06], [0.76, 1.86, 0.16], [-0.58, 1.24, 0.36], [0.48, 1.32, 0.32]].forEach(([nx, ny, nz], idx) => {
    const ng = new THREE.Group();
    ng.position.set(nx, ny, nz);
    ng.add(mkMesh(new THREE.DodecahedronGeometry(0.068, 0), noteMat, { p: [0, 0, 0], s: [1.2, 0.85, 0.55] }));
    ng.add(mkMesh(new THREE.BoxGeometry(0.024, 0.26, 0.024), noteMat, { p: [0.05, 0.12, 0] }));
    ng.add(mkMesh(new THREE.BoxGeometry(0.12, 0.045, 0.024), noteMat, { p: [0.10, 0.23, 0], r: [0, 0, -0.35] }));
    stageGrp.add(ng);
    notes.push({ g: ng, baseY: ny, ph: idx * 1.1 });
  });
  root.add(tagInteractive(stageGrp, 'house'));

  // 3. 9 排扇形原木长椅 + 两侧森林松树阔叶树与蕨类灌木
  const forestGrp = new THREE.Group();
  const logMat = flatMat(0xa57548, { roughness: 0.86 });
  const stumpMat = flatMat(0x7c5432, { roughness: 0.88 });
  [
    [-0.92, 0.58, 0.06], [0.16, 0.62, -0.08], [1.14, 0.36, -0.45],
    [-1.08, 0.88, 0.08], [0.06, 0.92, -0.05], [1.28, 0.66, -0.42],
    [-1.24, 1.18, 0.08], [-0.04, 1.22, -0.04], [1.44, 0.94, -0.40]
  ].forEach(([bx, bz, ry]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0.11, bz);
    bench.rotation.y = ry;
    bench.add(mkMesh(new THREE.CylinderGeometry(0.075, 0.082, 0.82, 7), logMat, { p: [0, 0.12, 0], r: [0, 0, Math.PI / 2] }));
    [-0.28, 0.28].forEach(sx => {
      bench.add(mkMesh(new THREE.BoxGeometry(0.10, 0.12, 0.12), stumpMat, { p: [sx, 0.06, 0] }));
    });
    forestGrp.add(bench);
  });

  // 两侧松树 + 阔叶圆冠树 + 蕨类灌木
  [[-2.18, 0.08, 0.15, 0.88], [-1.72, 0.08, 0.38, 0.72], [-1.42, 0.08, -0.78, 0.94],
   [1.48, 0.08, -0.72, 0.92], [1.96, 0.08, -0.06, 0.86], [2.22, 0.08, 0.34, 0.72]
  ].forEach(([px, py, pz, sc]) => {
    const p = buildLayeredPine(sc, 0x5d8958, 0x729f66);
    p.position.set(px, py, pz);
    forestGrp.add(p);
  });
  [[-1.82, -0.32, 0.95], [1.68, -0.46, 0.90]].forEach(([tx, tz, sc]) => {
    const tr = new THREE.Group();
    tr.position.set(tx, 0.08, tz);
    tr.scale.setScalar(sc);
    tr.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.13, 0.96, 6), stumpMat, { p: [0, 0.48, 0] }));
    tr.add(mkMesh(new THREE.IcosahedronGeometry(0.42, 1), flatMat(0x88b064), { p: [0, 1.18, 0] }));
    tr.add(mkMesh(new THREE.IcosahedronGeometry(0.32, 1), flatMat(0x9ec474), { p: [0.28, 1.02, 0.14] }));
    tr.add(mkMesh(new THREE.IcosahedronGeometry(0.30, 1), flatMat(0x769f56), { p: [-0.26, 1.00, -0.10] }));
    forestGrp.add(tr);
  });
  [[-1.92, 0.88], [2.14, 0.72], [-1.62, 0.62]].forEach(([fx, fz]) => {
    const fern = buildFernFrond(0.46, 0x769f58);
    fern.position.set(fx, 0.10, fz);
    forestGrp.add(fern);
  });
  root.add(tagInteractive(forestGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        notes.forEach(n => {
          n.g.position.y = n.baseY + Math.sin(t * 2.1 + n.ph) * 0.11;
          n.g.rotation.y = Math.sin(t * 1.4 + n.ph) * 0.35;
        });
      }
    }
  };
}

// ============================================================
// 23 · 青花陶艺拉坯工坊 (pottery_kiln) — 1:1 精雕 cover-book-23.jpg
// 彻底消除窑顶锯齿毛刺 + 升级 GLSL 有机流体窑火 + 翻滚柔和蒸汽云团 + Lathe 高定陶瓷轮廓
// ============================================================
function buildLatheVessel(profilePts, colorHex, opts = {}) {
  const pts = profilePts.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 18);
  return new THREE.Mesh(geo, craftPaperMat(colorHex, { roughness: opts.roughness ?? 0.36, metalness: opts.metalness ?? 0.06 }));
}

export function buildPotteryKilnDiorama() {
  const root = new THREE.Group();

  // 1. 双阶米色棉纸作坊台地（圆润倒角石板基台）
  const floorBase = buildBeveledBlock(4.36, 0.14, 2.38, 0xe6d7be, { bevel: 0.022 });
  floorBase.position.set(0, 0.07, 0.08);
  root.add(floorBase);
  const floorUpper = buildBeveledBlock(3.86, 0.16, 1.56, 0xd8c6aa, { bevel: 0.020 });
  floorUpper.position.set(-0.08, 0.21, -0.24);
  root.add(floorUpper);

  // 2. 光滑圆润红陶蜂巢柴窑（Lathe 曲面窑顶 + 柔和环带窑纹 + 圆润倒角拱形窑口 + GLSL 流体窑火 + 翻滚白烟云）
  const kilnGrp = new THREE.Group();
  const brickCols = [0xc96c4e, 0xbc5e42, 0xd47a5c, 0xb0543a, 0xc26548];
  const kx = -0.82, kz = -0.22;

  // 平滑圆润的蜂巢红陶穹顶主体 + 程序化红陶砌砖曲面贴图（100% 砖墙质感 + 0 棱角毛刺！）
  const domePts = [
    [0.01, 0.00], [0.84, 0.00], [0.84, 0.24], [0.81, 0.50], [0.75, 0.74],
    [0.64, 0.96], [0.49, 1.14], [0.33, 1.26], [0.22, 1.32], [0.22, 1.44], [0.16, 1.44]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const domeGeo = new THREE.LatheGeometry(domePts, 28);
  const domeMat = new THREE.MeshStandardMaterial({
    map: getKilnBrickTexture(),
    roughness: 0.86,
    metalness: 0.02
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.set(kx, 0.28, kz);
  kilnGrp.add(domeMesh);

  // 5 道微妙窑体结构腰带压环（柔和贴附、绝无尖角外凸！）
  [
    { y: 0.44, r: 0.842, tube: 0.016, col: 0xb25438 },
    { y: 0.72, r: 0.798, tube: 0.014, col: 0xc96b4d },
    { y: 1.00, r: 0.708, tube: 0.013, col: 0xb05236 },
    { y: 1.26, r: 0.562, tube: 0.012, col: 0xc26548 }
  ].forEach(rg => {
    const ring = mkMesh(new THREE.TorusGeometry(rg.r, rg.tube, 8, 28), craftPaperMat(rg.col, { roughness: 0.86 }), {
      p: [kx, rg.y, kz], r: [Math.PI / 2, 0, 0]
    });
    kilnGrp.add(ring);
  });

  // 顶部圆润陶土排烟领口 + 柔和翻滚白烟云团（彻底替换生硬锯齿铁丝烟！）
  kilnGrp.add(mkMesh(new THREE.TorusGeometry(0.21, 0.045, 10, 20), craftPaperMat(0xa84e36, { roughness: 0.84 }), {
    p: [kx, 1.72, kz], r: [Math.PI / 2, 0, 0]
  }));
  const kilnSteam = createSoftSteamColumn({ count: 7, maxH: 1.02, baseR: 0.072, color: 0xfffaf2 });
  kilnSteam.group.position.set(kx, 1.76, kz);
  kilnGrp.add(kilnSteam.group);

  // 窑口拱形门廊（11 块圆润倒角楔形红砖 + 暖光深窑膛 + GLSL 流体窑火！）
  const mouthGrp = new THREE.Group();
  mouthGrp.position.set(kx + 0.58, 0.29, kz + 0.52);
  mouthGrp.rotation.y = 0.74;
  // 深暖发光拱形窑膛背景
  mouthGrp.add(mkMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16, 1, false, 0, Math.PI), craftPaperMat(0x5c2414, { emissive: 0x9e340e, emissiveIntensity: 0.55 }), {
    p: [0, 0.24, -0.06], r: [Math.PI / 2, Math.PI / 2, 0]
  }));
  mouthGrp.add(mkMesh(new THREE.BoxGeometry(0.64, 0.24, 0.24), craftPaperMat(0x5c2414, { emissive: 0x9e340e, emissiveIntensity: 0.55 }), { p: [0, 0.12, -0.06] }));
  // 11 块光滑倒角拱砖
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.04 + (i / 8) * 0.92);
    const vBrick = buildBeveledBlock(0.13, 0.18, 0.24, brickCols[i % 5], { bevel: 0.014 });
    vBrick.position.set(Math.cos(a) * 0.34, 0.24 + Math.sin(a) * 0.32, 0.06);
    vBrick.rotation.z = a - Math.PI / 2;
    mouthGrp.add(vBrick);
  }
  [-0.34, 0.34].forEach((sx, si) => {
    const baseB = buildBeveledBlock(0.16, 0.24, 0.24, brickCols[(si + 2) % 5], { bevel: 0.014 });
    baseB.position.set(sx, 0.12, 0.06);
    mouthGrp.add(baseB);
  });
  // 窑口柴火与 GLSL 流体火焰（灵动摇曳、圆润水滴、飘升火星！）
  mouthGrp.add(mkMesh(new THREE.CylinderGeometry(0.045, 0.048, 0.38, 10), craftPaperMat(0x5c3824), { p: [-0.06, 0.06, 0.04], r: [0, 0.4, Math.PI / 2] }));
  mouthGrp.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.046, 0.36, 10), craftPaperMat(0x6b432b), { p: [0.07, 0.07, 0.02], r: [0, -0.45, Math.PI / 2] }));
  const kilnFlame = createFluidFlameCluster({ scale: 0.66, sparkCount: 8, withLight: true });
  kilnFlame.group.position.set(0, 0.06, 0.06);
  mouthGrp.add(kilnFlame.group);
  kilnGrp.add(mouthGrp);

  // 窑旁木柴堆 + 左前景圆润坯砖堆 + 工具操作木桌
  for (let i = 0; i < 5; i++) {
    kilnGrp.add(mkMesh(new THREE.CylinderGeometry(0.052, 0.056, 0.46, 10), craftPaperMat(0x885c3c), {
      p: [0.18 + (i % 3) * 0.11, 0.33 + Math.floor(i / 3) * 0.09, -0.34], r: [0.22, 0.3, Math.PI / 2]
    }));
  }
  for (let i = 0; i < 6; i++) {
    const rawB = buildBeveledBlock(0.18, 0.10, 0.12, brickCols[i % 5], { bevel: 0.012 });
    rawB.position.set(-1.74 + (i % 2) * 0.19, 0.35 + Math.floor(i / 2) * 0.105, 0.16 + (i % 3) * 0.05);
    rawB.rotation.y = 0.2;
    kilnGrp.add(rawB);
  }
  const bench = new THREE.Group();
  bench.position.set(-1.32, 0.14, 0.72);
  bench.rotation.y = 0.18;
  const benchTop = buildBeveledBlock(0.78, 0.06, 0.40, 0xb68a5c, { bevel: 0.012 });
  benchTop.position.set(0, 0.34, 0); bench.add(benchTop);
  [[-0.32, -0.14], [0.32, -0.14], [-0.32, 0.14], [0.32, 0.14]].forEach(([lx, lz]) => {
    bench.add(mkMesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 8), craftPaperMat(0x8c643e), { p: [lx, 0.17, lz] }));
  });
  // 桌上雕刻刀、海绵与陶泥坯
  bench.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), craftPaperMat(0xdbcab2), { p: [-0.14, 0.38, 0.02], r: [0, 0.5, Math.PI / 2] }));
  bench.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), craftPaperMat(0xdbcab2), { p: [0.02, 0.38, -0.05], r: [0, -0.3, Math.PI / 2] }));
  bench.add(mkMesh(new THREE.SphereGeometry(0.075, 12, 8), craftPaperMat(0xc47252), { p: [0.22, 0.42, 0.02], s: [1.15, 0.78, 1.0] }));
  kilnGrp.add(bench);
  root.add(tagInteractive(kilnGrp, 'house'));

  // 3. 右前景圆润拉坯转盘 + 光滑 Lathe 青花梅瓶 + 三脚木凳 + 右后三层 9 件多轮廓陶器晾架
  const craftGrp = new THREE.Group();
  const wood = craftPaperMat(0xb68a5c, { roughness: 0.80 });
  const woodD = craftPaperMat(0x8e643e, { roughness: 0.84 });

  // 拉坯工作台
  const wheelStand = new THREE.Group();
  wheelStand.position.set(0.42, 0.14, 0.58);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    wheelStand.add(mkMesh(new THREE.CylinderGeometry(0.036, 0.042, 0.48, 8), woodD, { p: [Math.cos(a) * 0.30, 0.24, Math.sin(a) * 0.30] }));
  }
  wheelStand.add(mkMesh(new THREE.CylinderGeometry(0.46, 0.44, 0.14, 16), wood, { p: [0, 0.52, 0] }));
  wheelStand.add(mkMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 20), craftPaperMat(0xd0c8bc, { roughness: 0.56 }), { p: [0, 0.61, 0] }));

  // 光滑旋转青花瓷梅瓶（Lathe 流畅曲线 + 程序手绘缠枝青花釉面贴图！）
  const vase = new THREE.Group();
  vase.position.set(0, 0.645, 0);
  const vasePts = [[0.01, 0.0], [0.11, 0.0], [0.14, 0.10], [0.20, 0.26], [0.19, 0.38], [0.10, 0.48], [0.135, 0.58], [0.11, 0.59]].map(([r, y]) => new THREE.Vector2(r, y));
  const vaseMesh = new THREE.Mesh(
    new THREE.LatheGeometry(vasePts, 24),
    new THREE.MeshStandardMaterial({ map: getQinghuaPorcelainTexture(), roughness: 0.20, metalness: 0.08 })
  );
  vase.add(vaseMesh);
  wheelStand.add(vase);
  craftGrp.add(wheelStand);

  // 圆润三脚木凳
  const stool = new THREE.Group();
  stool.position.set(1.04, 0.14, 0.78);
  stool.add(mkMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), wood, { p: [0, 0.30, 0] }));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    stool.add(mkMesh(new THREE.CylinderGeometry(0.024, 0.030, 0.30, 8), woodD, { p: [Math.cos(a) * 0.11, 0.15, Math.sin(a) * 0.11] }));
  }
  craftGrp.add(stool);

  // 右后三层木架 + 9 件各具轮廓的 Lathe 精雕陶器（双耳陶壶、敞口碗、青花罐、长颈瓶！）
  const rack = new THREE.Group();
  rack.position.set(1.18, 0.29, -0.44);
  rack.rotation.y = -0.34;
  [[-0.56, -0.14], [0.56, -0.14], [-0.56, 0.14], [0.56, 0.14]].forEach(([px, pz]) => {
    rack.add(mkMesh(new THREE.CylinderGeometry(0.032, 0.034, 1.24, 8), woodD, { p: [px, 0.62, pz] }));
  });
  const potProfiles = [
    [[0.01, 0], [0.07, 0], [0.11, 0.10], [0.06, 0.20], [0.08, 0.25]], // 葫芦瓶
    [[0.01, 0], [0.06, 0], [0.12, 0.08], [0.12, 0.15]],                // 敞口陶碗
    [[0.01, 0], [0.08, 0], [0.11, 0.12], [0.09, 0.22], [0.10, 0.24]]  // 釉面茶罐
  ];
  const potColors = [0xc86446, 0xd88260, 0xb85c3e, 0xd8be96, 0xf6f4ee, 0x456b96, 0xc25e42, 0x3b648c, 0xbe6244];
  for (let tier = 0; tier < 3; tier++) {
    const ty = 0.24 + tier * 0.40;
    const shelf = buildBeveledBlock(1.20, 0.05, 0.34, 0xb68a5c, { bevel: 0.010 });
    shelf.position.set(0, ty, 0);
    rack.add(shelf);
    for (let k = 0; k < 3; k++) {
      const idx = tier * 3 + k;
      const vessel = buildLatheVessel(potProfiles[(tier + k) % 3], potColors[idx], { roughness: 0.32 });
      vessel.position.set(-0.36 + k * 0.36, ty + 0.025, 0);
      rack.add(vessel);
    }
  }
  craftGrp.add(rack);
  root.add(tagInteractive(craftGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        vase.rotation.y = t * 1.45;
        kilnFlame.update(t);
        kilnSteam.update(t);
      }
    }
  };
}

// ============================================================
// 24 · 千纸鹤折纸和风屋 (origami_crane) — 1:1 对齐 cover-book-24.jpg
// ============================================================
function buildOrigamiCrane(colorHex, scale = 1) {
  const g = new THREE.Group();
  const mat = flatMat(colorHex, { roughness: 0.64, side: THREE.DoubleSide });
  const matLight = flatMat(colorHex, { roughness: 0.56, side: THREE.DoubleSide });
  // 折纸钻石体
  g.add(mkMesh(new THREE.OctahedronGeometry(0.14 * scale, 0), mat, { s: [1.35, 0.68, 0.78] }));
  // 细长颈与尖嘴
  g.add(mkMesh(new THREE.ConeGeometry(0.042 * scale, 0.28 * scale, 3), mat, { p: [0.16 * scale, 0.14 * scale, 0], r: [0, 0, -0.52] }));
  g.add(mkMesh(new THREE.ConeGeometry(0.025 * scale, 0.11 * scale, 3), matLight, { p: [0.27 * scale, 0.24 * scale, 0], r: [0, 0, -1.68] }));
  // 上翘尖尾
  g.add(mkMesh(new THREE.ConeGeometry(0.042 * scale, 0.26 * scale, 3), mat, { p: [-0.18 * scale, 0.12 * scale, 0], r: [0, 0, 0.64] }));
  // 宽大折纸双翅（支持微扇动）
  const wingGeo = new THREE.ConeGeometry(0.18 * scale, 0.40 * scale, 3);
  const wL = mkMesh(wingGeo, matLight, { p: [0, 0.08 * scale, 0.20 * scale], r: [1.18, 0, 0], s: [1.15, 1, 0.24] });
  const wR = mkMesh(wingGeo, matLight, { p: [0, 0.08 * scale, -0.20 * scale], r: [-1.18, 0, 0], s: [1.15, 1, 0.24] });
  g.add(wL, wR);
  g.userData.wings = [wL, wR];
  return g;
}

export function buildOrigamiCraneDiorama() {
  const root = new THREE.Group();

  // 1. 椭圆枯山水细沙庭院与苔藓青石地台（严守书页前后安全深度，让和风木亭以 100% 宏伟原比例呈现！）
  const sandBase = mkMesh(new THREE.CylinderGeometry(2.36, 2.48, 0.08, 12), craftPaperMat(0xeadcc4, { roughness: 0.90 }), { p: [0, 0.04, 0.04], s: [1.06, 1, 0.62] });
  const mossIsland = mkMesh(new THREE.CylinderGeometry(1.78, 1.92, 0.09, 10), craftPaperMat(0xc0d2a2, { roughness: 0.88 }), { p: [-0.24, 0.09, -0.04], s: [1.06, 1, 0.64] });
  root.add(sandBase, mossIsland);

  // 庭院踏脚青石小径
  const stoneMat = craftPaperMat(0xb6b2a6, { roughness: 0.86 });
  [[-0.36, 0.14, 0.92, 0.15], [-0.14, 0.14, 1.06, 0.13], [0.16, 0.14, 1.04, 0.12], [-1.42, 0.14, 0.26, 0.14]].forEach(([sx, sy, sz, sr]) => {
    const st = mkMesh(new THREE.CylinderGeometry(sr, sr * 1.12, 0.04, 7), stoneMat, { p: [sx, sy, sz], s: [1.2, 1, 0.85] });
    root.add(st);
  });

  // 2. 复杂精雕双层重檐和风折纸木亭（雕花回廊 + 细木格障子门 + 室内榻榻米暖灯 + 双层瓦楞飞檐屋顶 + 鬼瓦脊饰）
  const pav = new THREE.Group();
  pav.position.set(-0.46, 0.13, -0.10);
  pav.rotation.y = 0.24;
  pav.scale.setScalar(1.06);
  const washi = craftPaperMat(0xf8f3e8, { roughness: 0.78 });
  const roofTile = craftPaperMat(0xf2eadc, { roughness: 0.74 });
  const roofAccent = craftPaperMat(0xdfd3be, { roughness: 0.74 });
  const cedar = craftPaperMat(0xc49c6e, { roughness: 0.78 });
  const cedarDark = craftPaperMat(0x9a7248, { roughness: 0.80 });
  const shojiGlow = flatMat(0xffebb8, { emissive: 0xffc664, emissiveIntensity: 0.42, roughness: 0.55 });
  const tatamiMat = craftPaperMat(0xd8d6a4, { roughness: 0.88 });

  // 架高回廊木地板 + 阶梯基座 + 8 根木脚柱 + 雕花回廊栏杆柱
  const deck = buildBeveledBlock(1.88, 0.09, 1.62, 0xc49c6e, { bevel: 0.015 });
  deck.position.set(0, 0.24, 0);
  pav.add(deck);
  [[-0.86, -0.76], [0.86, -0.76], [-0.86, 0.76], [0.86, 0.76], [0, -0.76], [0, 0.76], [-0.86, 0], [0.86, 0]].forEach(([px, pz]) => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.075, 0.24, 0.075), cedarDark, { p: [px, 0.12, pz] }));
  });
  // 四周雕花回廊扶手与立柱（前留入口）
  [[-0.90, 0, 0.045, 1.56], [0.90, 0, 0.045, 1.56], [0, -0.78, 1.82, 0.045]].forEach(([rx, rz, rw, rd]) => {
    pav.add(mkMesh(new THREE.BoxGeometry(rw, 0.045, rd), cedar, { p: [rx, 0.50, rz] }));
    pav.add(mkMesh(new THREE.BoxGeometry(rw, 0.03, rd), cedarDark, { p: [rx, 0.38, rz] }));
  });
  [-0.58, 0.58].forEach(rx => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.62, 0.045, 0.045), cedar, { p: [rx, 0.50, 0.78] }));
    pav.add(mkMesh(new THREE.BoxGeometry(0.62, 0.03, 0.045), cedarDark, { p: [rx, 0.38, 0.78] }));
  });
  // 12 根护栏宝珠立柱
  [
    [-0.90, -0.78], [-0.90, -0.26], [-0.90, 0.26], [-0.90, 0.78],
    [0.90, -0.78], [0.90, -0.26], [0.90, 0.26], [0.90, 0.78],
    [-0.30, 0.78], [0.30, 0.78], [-0.32, -0.78], [0.32, -0.78]
  ].forEach(([bx, bz]) => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.055, 0.26, 0.055), cedarDark, { p: [bx, 0.41, bz] }));
    pav.add(mkMesh(new THREE.SphereGeometry(0.036, 8, 6), craftPaperMat(0xe2b862, { metalness: 0.25 }), { p: [bx, 0.55, bz] }));
  });
  // 前、左两段四级和风木阶
  for (let s = 0; s < 3; s++) {
    pav.add(mkMesh(new THREE.BoxGeometry(0.54, 0.075, 0.14), cedar, { p: [0, 0.18 - s * 0.068, 0.88 + s * 0.11] }));
    pav.add(mkMesh(new THREE.BoxGeometry(0.14, 0.075, 0.46), cedar, { p: [-0.98 - s * 0.11, 0.18 - s * 0.068, 0] }));
  }

  // 一层和室主体：暖光障子墙 + 精致木格窗棂 (Kumiko) + 敞开室内榻榻米与矮桌灯笼
  pav.add(mkMesh(new THREE.BoxGeometry(1.26, 0.04, 1.08), tatamiMat, { p: [0, 0.30, 0] }));
  pav.add(mkMesh(new THREE.BoxGeometry(1.24, 0.80, 1.06), shojiGlow, { p: [0, 0.70, 0] }));
  // 8 根柱子 + 门额横梁
  [[-0.63, -0.54], [0.63, -0.54], [-0.63, 0.54], [0.63, 0.54], [-0.26, 0.54], [0.26, 0.54]].forEach(([cx, cz]) => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.075, 0.84, 0.075), cedarDark, { p: [cx, 0.70, cz] }));
  });
  pav.add(mkMesh(new THREE.BoxGeometry(1.36, 0.07, 1.18), cedarDark, { p: [0, 1.10, 0] }));
  // 前后左右障子细格棂
  [-0.44, 0.44].forEach(gx => {
    for (let r = 0; r < 4; r++) {
      pav.add(mkMesh(new THREE.BoxGeometry(0.32, 0.018, 0.03), cedar, { p: [gx, 0.42 + r * 0.18, 0.535] }));
    }
    pav.add(mkMesh(new THREE.BoxGeometry(0.018, 0.74, 0.03), cedar, { p: [gx, 0.69, 0.535] }));
  });
  [-0.635, 0.635].forEach(sx => {
    for (let r = 0; r < 4; r++) {
      pav.add(mkMesh(new THREE.BoxGeometry(0.03, 0.018, 0.98), cedar, { p: [sx, 0.42 + r * 0.18, 0] }));
    }
    [-0.26, 0, 0.26].forEach(sz => {
      pav.add(mkMesh(new THREE.BoxGeometry(0.03, 0.74, 0.018), cedar, { p: [sx, 0.69, sz] }));
    });
  });
  // 中央敞开推拉门洞 + 室内和纸吊灯 + 矮茶几
  pav.add(mkMesh(new THREE.BoxGeometry(0.46, 0.68, 0.04), craftPaperMat(0x9a6d42), { p: [0, 0.64, 0.525] }));
  pav.add(mkMesh(new THREE.BoxGeometry(0.38, 0.62, 0.05), flatMat(0xffe19c, { emissive: 0xffb848, emissiveIntensity: 0.45 }), { p: [0, 0.62, 0.53] }));
  // 门楣悬挂小和纸暖灯
  const doorLantern = mkMesh(new THREE.SphereGeometry(0.075, 10, 8), flatMat(0xfff1c4, { emissive: 0xffbc4c, emissiveIntensity: 0.85 }), { p: [0, 0.92, 0.68], s: [0.85, 1.15, 0.85] });
  pav.add(doorLantern);

  // 下层重檐大坡顶（轴向对齐零歪斜！）
  pav.add(mkMesh(new THREE.BoxGeometry(1.76, 0.05, 1.54), cedarDark, { p: [0, 1.13, 0] }));
  const lowerRoofWrap = new THREE.Group();
  lowerRoofWrap.position.set(0, 1.32, 0);
  lowerRoofWrap.scale.set(1.16, 1, 1.0);
  lowerRoofWrap.add(mkMesh(new THREE.ConeGeometry(1.52, 0.46, 4), roofTile, { r: [0, Math.PI / 4, 0] }));
  pav.add(lowerRoofWrap);
  // 下檐四角柔和飞檐翘角脊棱
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const ridge = mkMesh(new THREE.BoxGeometry(0.88, 0.055, 0.055), roofAccent, {
      p: [sx * 0.74, 1.24, sz * 0.66],
      r: [0, -Math.atan2(sz * 0.66, sx * 0.74), sx * -0.26]
    });
    pav.add(ridge);
    const tip = mkMesh(new THREE.SphereGeometry(0.048, 8, 6), craftPaperMat(0xe0b968, { metalness: 0.2 }), { p: [sx * 1.12, 1.18, sz * 0.98] });
    pav.add(tip);
  });

  // 二层和风阁楼（障子高窗 + 环廊细栏 + 歇山瓦楞顶 + 脊梁双鬼瓦 + 屋顶千纸鹤金饰）
  pav.add(mkMesh(new THREE.BoxGeometry(1.06, 0.05, 0.90), cedar, { p: [0, 1.50, 0] }));
  pav.add(mkMesh(new THREE.BoxGeometry(0.92, 0.40, 0.76), shojiGlow, { p: [0, 1.70, 0] }));
  [[-0.46, -0.38], [0.46, -0.38], [-0.46, 0.38], [0.46, 0.38]].forEach(([cx, cz]) => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), cedarDark, { p: [cx, 1.70, cz] }));
  });
  [-0.22, 0, 0.22].forEach(gx => {
    pav.add(mkMesh(new THREE.BoxGeometry(0.018, 0.38, 0.028), cedar, { p: [gx, 1.70, 0.385] }));
  });
  pav.add(mkMesh(new THREE.BoxGeometry(0.92, 0.02, 0.028), cedar, { p: [0, 1.70, 0.385] }));
  const upperRoofWrap = new THREE.Group();
  upperRoofWrap.position.set(0, 2.08, 0);
  upperRoofWrap.scale.set(1.20, 1, 0.96);
  upperRoofWrap.add(mkMesh(new THREE.ConeGeometry(1.08, 0.50, 4), washi, { r: [0, Math.PI / 4, 0] }));
  pav.add(upperRoofWrap);
  // 歇山顶脊梁 + 两端上翘鬼瓦金饰
  pav.add(mkMesh(new THREE.BoxGeometry(0.92, 0.085, 0.095), cedarDark, { p: [0, 2.33, 0] }));
  [-0.48, 0.48].forEach(fx => {
    pav.add(mkMesh(new THREE.SphereGeometry(0.062, 8, 6), craftPaperMat(0xe6be68, { metalness: 0.25 }), { p: [fx, 2.37, 0], s: [0.85, 1.35, 0.85] }));
  });

  // 亭畔日式暖光石灯笼 (Toro)
  const toro = new THREE.Group();
  toro.position.set(-1.26, 0.0, 0.62);
  toro.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.15, 0.08, 6), stoneMat, { p: [0, 0.04, 0] }));
  toro.add(mkMesh(new THREE.CylinderGeometry(0.055, 0.065, 0.34, 6), stoneMat, { p: [0, 0.25, 0] }));
  toro.add(mkMesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), flatMat(0xffebb6, { emissive: 0xffb848, emissiveIntensity: 0.85 }), { p: [0, 0.49, 0] }));
  toro.add(mkMesh(new THREE.ConeGeometry(0.18, 0.12, 6), stoneMat, { p: [0, 0.62, 0] }));
  pav.add(toro);
  root.add(tagInteractive(pav, 'pavilion'));

  // 3. 右侧鎏金边框三折和风彩绘屏风（带山岚圆日纹饰）
  const screenGrp = new THREE.Group();
  const screenCols = [0xf0b2b8, 0xf2df9e, 0xaed0e4];
  const screenPos = [
    { x: 0.72, z: -0.26, ry: 0.40 },
    { x: 1.05, z: -0.20, ry: -0.42 },
    { x: 1.38, z: -0.26, ry: 0.38 }
  ];
  screenPos.forEach((sp, idx) => {
    const pn = new THREE.Group();
    pn.position.set(sp.x, 0.12, sp.z);
    pn.rotation.y = sp.ry;
    pn.add(mkMesh(new THREE.BoxGeometry(0.40, 0.84, 0.04), cedarDark, { p: [0, 0.42, 0] }));
    pn.add(mkMesh(new THREE.BoxGeometry(0.34, 0.76, 0.05), craftPaperMat(screenCols[idx]), { p: [0, 0.42, 0] }));
    // 屏风手绘金色远山与红日
    pn.add(mkMesh(new THREE.CircleGeometry(0.075, 12), flatMat(idx === 1 ? 0xee7868 : 0xf6d87c), { p: [0, 0.56, 0.028] }));
    pn.add(mkMesh(new THREE.ConeGeometry(0.14, 0.22, 3), craftPaperMat(0xfff7e6), { p: [-0.04, 0.22, 0.028], s: [1.1, 1, 0.12] }));
    screenGrp.add(pn);
  });
  root.add(tagInteractive(screenGrp, 'screen'));

  // 4. 折纸手作工坊木桌（彩色和纸叠 + 青瓷笔筒 + 刚折好的桌上迷你纸鹤 + 小圆木凳）
  const tableGrp = new THREE.Group();
  tableGrp.position.set(1.04, 0.12, 0.52);
  tableGrp.rotation.y = -0.35;
  const tTop = buildBeveledBlock(0.84, 0.06, 0.48, 0xc49c6e, { bevel: 0.012 });
  tTop.position.set(0, 0.36, 0);
  tableGrp.add(tTop);
  [[-0.35, -0.18], [0.35, -0.18], [-0.35, 0.18], [0.35, 0.18]].forEach(([lx, lz]) => {
    tableGrp.add(mkMesh(new THREE.BoxGeometry(0.055, 0.36, 0.055), cedarDark, { p: [lx, 0.18, lz] }));
  });
  // 桌面上散落的彩色和纸叠
  [[-0.26, 0.04, 0xf29aa6], [-0.08, -0.05, 0x9acae6], [0.06, 0.07, 0xf6d878], [-0.14, 0.09, 0xb89ad6]].forEach(([px, pz, col], i) => {
    tableGrp.add(mkMesh(new THREE.BoxGeometry(0.16, 0.016, 0.16), craftPaperMat(col), { p: [px, 0.398 + i * 0.008, pz], r: [0, i * 0.42, 0] }));
  });
  // 青瓷笔筒与 2 支竹笔
  tableGrp.add(mkMesh(new THREE.CylinderGeometry(0.048, 0.042, 0.13, 8), craftPaperMat(0x9ac4d6), { p: [0.30, 0.45, -0.11] }));
  tableGrp.add(mkMesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 5), cedarDark, { p: [0.29, 0.52, -0.11], r: [0, 0, 0.16] }));
  // 桌面刚完成的金色迷你千纸鹤
  const miniCrane = buildOrigamiCrane(0xf26f64, 0.44);
  miniCrane.position.set(0.14, 0.46, 0.02);
  miniCrane.rotation.y = 0.6;
  tableGrp.add(miniCrane);
  // 桌前小原木圆凳
  tableGrp.add(mkMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 10), cedar, { p: [-0.04, 0.22, 0.42] }));
  tableGrp.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.10, 0.22, 8), cedarDark, { p: [-0.04, 0.11, 0.42] }));
  root.add(tagInteractive(tableGrp, 'table'));

  // 5. 6 只色彩明快的立体千纸鹤（珊瑚红 / 明黄 / 晴蓝 / 紫罗兰 / 薄荷绿 / 蜜桃粉）
  const cranesGrp = new THREE.Group();
  const craneDefs = [
    { col: 0xe66a60, x: -1.78, y: 2.18, z: 0.04, ry: -0.45, ph: 0.0 },
    { col: 0xf4c24c, x: -1.06, y: 2.74, z: -0.22, ry: 0.22, ph: 1.1 },
    { col: 0x6caad8, x: 0.38,  y: 2.82, z: -0.18, ry: -2.4, ph: 2.2 },
    { col: 0x9b7cc2, x: 1.04,  y: 2.24, z: 0.18, ry: -2.7, ph: 3.3 },
    { col: 0x76c298, x: 1.72,  y: 2.48, z: 0.02, ry: -2.2, ph: 4.4 },
    { col: 0xf49db2, x: -0.34, y: 2.94, z: 0.12, ry: -0.85, ph: 5.3 }
  ];
  const cranes = [];
  craneDefs.forEach(cd => {
    const cr = buildOrigamiCrane(cd.col, 1.18);
    cr.position.set(cd.x, cd.y, cd.z);
    cr.rotation.y = cd.ry;
    cranesGrp.add(cr);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cd.x * 0.72, 0.16, cd.z),
      new THREE.Vector3(cd.x * 0.94, cd.y * 0.55, cd.z + 0.08),
      new THREE.Vector3(cd.x, cd.y - 0.08, cd.z)
    ]);
    cranesGrp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.009, 4, false), flatMat(0xebe4d8, { transparent: true, opacity: 0.5 })));
    cranes.push({ grp: cr, baseY: cd.y, ph: cd.ph });
  });
  root.add(tagInteractive(cranesGrp, 'cranes'));

  return {
    root,
    animRefs: {
      onTick(t) {
        doorLantern.material.emissiveIntensity = 0.76 + Math.sin(t * 3.1) * 0.14;
        cranes.forEach(c => {
          c.grp.position.y = c.baseY + Math.sin(t * 2.0 + c.ph) * 0.10;
          const [wL, wR] = c.grp.userData.wings;
          const flap = Math.sin(t * 4.5 + c.ph) * 0.24;
          wL.rotation.x = 1.18 + flap;
          wR.rotation.x = -1.18 - flap;
        });
      }
    }
  };
}

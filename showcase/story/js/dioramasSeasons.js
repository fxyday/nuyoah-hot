// ============================================================
// DIORAMAS WAVE 2 v3 · C.R.A.F.T. 博物馆级 1:1 封面精雕（07–12 册）
// 全面接入 X-Designer 工艺体系（craftShaders.js）：
//   - 350gsm 冷压棉纸微颗粒哑光材质（craftPaperMat）
//   - 柔和翻滚云朵蒸汽（createSoftSteamColumn）替代生硬锯齿线
//   - 零毛刺倒角石砖（buildBeveledBlock）与重瓣圆润玫瑰/绣球/向日葵
//   - 严守零纯黑铁律 & 零光秃圆盘红线，每册 1:1 还原设计原图
//   07 · sakura_bridge   樱花朱桥茶亭（对标 cover-book-07.jpg）
//   08 · sunflower_mill  向日葵风车磨坊（对标 cover-book-08.jpg）
//   10 · snow_cabin      冬日雪松木屋（对标 cover-book-10.jpg）
//   11 · teahouse_garden 青瓷竹庭茶室（对标 cover-book-11.jpg）
//   12 · flower_cart     巴黎手推繁花摊（1:1 复刻新版 Montmartre cover-book-12.jpg！）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  tagInteractive, mkMesh, buildFoldedTerrain, buildDetailWindow, buildSpokedWheel, buildGablePrism
} from './papercraftHelpers.js';
import {
  craftPaperMat, createSoftSteamColumn, buildBeveledBlock,
  buildSoftRoseBloom, buildHydrangeaBouquet, buildSoftSunflower, createFlowingWaterMesh
} from './craftShaders.js';

function makeRoundedBlossomCloud(palette, count = 9, scale = 1) {
  const g = new THREE.Group();
  const sphGeo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const ring = i === 0 ? 0 : (i <= 4 ? 0.16 : 0.28);
    const rad = (i === 0 ? 0.24 : (i <= 4 ? 0.17 : 0.13)) * scale;
    const m = new THREE.Mesh(sphGeo, craftPaperMat(palette[i % palette.length], { roughness: 0.78 }));
    m.position.set(
      Math.cos(a) * ring * scale,
      (i === 0 ? 0.12 : (i % 2 === 0 ? 0.05 : -0.02)) * scale,
      Math.sin(a) * ring * scale
    );
    m.scale.set(rad * 1.18, rad * 0.78, rad * 1.10);
    g.add(m);
  }
  return g;
}

function makeWeepingSakuraTree(h = 1.95, scale = 1, lean = 1) {
  const g = new THREE.Group();
  const barkMat = craftPaperMat(0x6e4e3a, { roughness: 0.90 });
  const pal = [0xf8c6d4, 0xf2aec0, 0xfce0e8, 0xea98b0];

  // 主干与自然伸展枝桠
  const trunk = mkMesh(new THREE.CylinderGeometry(0.075 * scale, 0.145 * scale, h * 0.62, 10), barkMat, {
    p: [0, h * 0.30, 0], r: [0, 0, -lean * 0.14]
  });
  g.add(trunk);
  // 盘根
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.add(mkMesh(new THREE.CylinderGeometry(0.028 * scale, 0.055 * scale, 0.26 * scale, 7), barkMat, {
      p: [Math.cos(a) * 0.14 * scale, 0.06 * scale, Math.sin(a) * 0.14 * scale],
      r: [Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85]
    }));
  }
  // 3 根伸向池塘上方的优雅枝干
  [
    [lean * 0.34, h * 0.62, 0.10, -lean * 0.68, 0.15, 0.56],
    [-lean * 0.22, h * 0.64, -0.14, lean * 0.54, -0.22, 0.48],
    [lean * 0.14, h * 0.76, -0.08, -lean * 0.28, -0.18, 0.44]
  ].forEach(([bx, by, bz, rz, rx, len]) => {
    g.add(mkMesh(new THREE.CylinderGeometry(0.032 * scale, 0.056 * scale, len * scale, 8), barkMat, {
      p: [bx * scale, by, bz * scale], r: [rx, 0, rz]
    }));
  });

  // 6 团丰盈圆润的垂枝樱花云团 + 柔美垂坠花串（高度还原 cover-book-07.jpg！）
  [
    [lean * 0.12, h * 0.88, 0, 1.32],
    [lean * 0.62, h * 0.76, 0.18, 1.06],
    [-lean * 0.42, h * 0.76, -0.16, 0.98],
    [lean * 0.28, h * 1.02, -0.10, 0.92],
    [lean * 0.82, h * 0.62, 0.22, 0.78],
    [-lean * 0.12, h * 0.96, 0.22, 0.84]
  ].forEach(([cx, cy, cz, cs], idx) => {
    const cl = makeRoundedBlossomCloud(pal, 9, cs * scale);
    cl.position.set(cx * scale, cy, cz * scale);
    cl.rotation.y = idx * 1.1;
    g.add(cl);
  });
  // 垂枝粉花帘（柔和圆粒串）
  [[lean * 0.68, h * 0.58, 0.20], [lean * 0.42, h * 0.64, 0.26], [-lean * 0.36, h * 0.62, -0.14]].forEach(([dx, dy, dz], di) => {
    for (let k = 0; k < 4; k++) {
      g.add(mkMesh(new THREE.SphereGeometry((0.055 - k * 0.008) * scale, 7, 6), craftPaperMat(pal[(k + di) % 4]), {
        p: [dx * scale, dy - k * 0.11 * scale, dz * scale]
      }));
    }
  });
  return g;
}

// ============================================================
// 07 · 樱花朱桥茶亭 (sakura_bridge) — 1:1 精雕 cover-book-07.jpg
// ============================================================
export function buildSakuraBridgeDiorama() {
  const root = new THREE.Group();

  // 1. 下沉流动碧波锦鲤池塘（GLSL 动态流动水波！）+ 两侧多阶青苔驳岸 + 鹅卵石与汀步石
  const waterDeep = mkMesh(
    new THREE.CylinderGeometry(2.15, 2.25, 0.05, 28),
    craftPaperMat(0x529aa8, { roughness: 0.28, metalness: 0.08 }),
    { p: [0, 0.025, 0.08], s: [1.22, 1, 0.84] }
  );
  waterDeep.userData.noShadow = true;
  root.add(waterDeep);

  const pondWater = createFlowingWaterMesh(4.95, 3.38, {
    oval: true, flowX: 0.9, flowZ: 0.2, amp: 0.016,
    deepColor: 0x4ca2b0, shallowColor: 0x8cd8df, foamColor: 0xf2fcfc
  });
  pondWater.mesh.position.set(0, 0.072, 0.08);
  root.add(pondWater.mesh);

  // 左右两阶青苔折纸草岸
  const mossA = craftPaperMat(0x8fb06c, { roughness: 0.88 });
  const mossB = craftPaperMat(0x9fbe7a, { roughness: 0.86 });
  [
    [-1.78, 0.10, -0.10, 1.18, 0.16, 1.38, mossA],
    [-1.92, 0.22, -0.34, 0.86, 0.14, 1.02, mossB],
    [1.82, 0.10, -0.04, 1.16, 0.16, 1.36, mossA],
    [1.94, 0.22, -0.26, 0.84, 0.14, 0.98, mossB]
  ].forEach(([x, y, z, rx, h, rz, mat]) => {
    const bank = mkMesh(new THREE.CylinderGeometry(1.0, 1.10, h, 16), mat, { p: [x, y, z], s: [rx, 1, rz] });
    root.add(bank);
  });

  // 池边圆润鹅卵石 + 汀步石
  const stoneM = craftPaperMat(0xc0b9ac, { roughness: 0.88 });
  const stoneDark = craftPaperMat(0xa69f92, { roughness: 0.90 });
  [
    [-1.08, 0.12, 0.78, 0.16], [-0.88, 0.10, 0.96, 0.12], [-1.32, 0.14, 0.56, 0.14],
    [1.06, 0.12, 0.74, 0.17], [1.28, 0.12, 0.94, 0.13], [0.92, 0.10, -0.84, 0.15],
    [-0.98, 0.10, -0.86, 0.14], [1.46, 0.18, 0.44, 0.15]
  ].forEach(([sx, sy, sz, sr], idx) => {
    root.add(mkMesh(new THREE.SphereGeometry(sr, 10, 8), idx % 2 ? stoneM : stoneDark, {
      p: [sx, sy, sz], s: [1.35, 0.55, 1.05]
    }));
  });

  // 2. 曲拱朱漆太鼓桥（15 块倒角木桥板 + 双侧弧形朱栏 + 竖栅栏杆 + 鎏金拟宝珠柱头）
  const bridgeGrp = new THREE.Group();
  const vermilion = craftPaperMat(0xc84538, { roughness: 0.58 });
  const deckWood = craftPaperMat(0xb68558, { roughness: 0.82 });
  const goldMat = craftPaperMat(0xe5c06c, { roughness: 0.34, metalness: 0.38 });

  const span = 2.86, archH = 0.64, planks = 15;
  for (let i = 0; i < planks; i++) {
    const u = (i / (planks - 1)) * 2 - 1;
    const x = u * (span / 2);
    const y = 0.18 + (1 - u * u) * archH;
    const slope = Math.atan2(-2 * u * archH, span / 2);
    const plank = buildBeveledBlock(0.22, 0.065, 0.92, 0xb8885c, { bevel: 0.010 });
    plank.position.set(x, y, 0.06);
    plank.rotation.z = slope;
    bridgeGrp.add(plank);

    [-0.44, 0.44].forEach((sideZ) => {
      const beam = buildBeveledBlock(0.24, 0.095, 0.065, 0xc84538, { bevel: 0.010 });
      beam.position.set(x, y - 0.035, 0.06 + sideZ);
      beam.rotation.z = slope;
      bridgeGrp.add(beam);

      // 细密竖向栏杆小柱
      if (i % 2 === 1 && i > 0 && i < planks - 1) {
        bridgeGrp.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), vermilion, {
          p: [x, y + 0.18, 0.06 + sideZ]
        }));
      }
      // 主桥柱 + 圆润鎏金拟宝珠（无尖刺）
      if (i % 4 === 0 || i === planks - 1) {
        bridgeGrp.add(mkMesh(new THREE.BoxGeometry(0.072, 0.44, 0.072), vermilion, { p: [x, y + 0.22, 0.06 + sideZ] }));
        bridgeGrp.add(mkMesh(new THREE.SphereGeometry(0.048, 10, 8), goldMat, { p: [x, y + 0.47, 0.06 + sideZ], s: [1, 1.15, 1] }));
      }
    });
  }
  for (let i = 0; i < planks - 1; i++) {
    const u1 = (i / (planks - 1)) * 2 - 1;
    const u2 = ((i + 1) / (planks - 1)) * 2 - 1;
    const x1 = u1 * (span / 2), y1 = 0.18 + (1 - u1 * u1) * archH;
    const x2 = u2 * (span / 2), y2 = 0.18 + (1 - u2 * u2) * archH;
    const len = Math.hypot(x2 - x1, y2 - y1) + 0.02;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    [-0.44, 0.44].forEach((sideZ) => {
      [0.39, 0.22].forEach((rh) => {
        bridgeGrp.add(mkMesh(new THREE.BoxGeometry(len, 0.042, 0.045), vermilion, {
          p: [(x1 + x2) / 2, (y1 + y2) / 2 + rh, 0.06 + sideZ], r: [0, 0, ang]
        }));
      });
    });
  }
  root.add(tagInteractive(bridgeGrp, 'house'));

  // 3. 左右双株垂枝樱花大树 + 日式雪见石灯笼 + 竹篱笆 + 荷叶莲花 + 3 条灵动锦鲤
  const sakuraGrp = new THREE.Group();
  const t1 = makeWeepingSakuraTree(2.05, 1.08, 1);
  t1.position.set(-1.82, 0.24, -0.58);
  sakuraGrp.add(t1);
  const t2 = makeWeepingSakuraTree(1.78, 0.94, -1);
  t2.position.set(1.86, 0.24, -0.52);
  sakuraGrp.add(t2);

  // 右岸竹篱笆小景
  const bamM = craftPaperMat(0x9ab070, { roughness: 0.80 });
  for (let k = 0; k < 5; k++) {
    sakuraGrp.add(mkMesh(new THREE.CylinderGeometry(0.022, 0.024, 0.44, 8), bamM, {
      p: [1.62 + k * 0.14, 0.38, 0.62 - k * 0.08]
    }));
  }
  sakuraGrp.add(mkMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 8), bamM, {
    p: [1.90, 0.48, 0.46], r: [0, 0.52, Math.PI / 2]
  }));

  // 精致雪见石灯笼（暖黄灯芯 + 柔和六角伞顶）
  const lantern = new THREE.Group();
  lantern.position.set(1.52, 0.18, 0.72);
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.22, 0.11, 12), stoneM, { p: [0, 0.055, 0] }));
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.072, 0.088, 0.34, 10), stoneM, { p: [0, 0.28, 0] }));
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.15, 0.13, 0.06, 8), stoneDark, { p: [0, 0.46, 0] }));
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 8), craftPaperMat(0xffe6a6, { emissive: 0xffb848, emissiveIntensity: 0.78, roughness: 0.35 }), { p: [0, 0.56, 0] }));
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.06, 0.30, 0.15, 8), stoneM, { p: [0, 0.72, 0] }));
  lantern.add(mkMesh(new THREE.SphereGeometry(0.05, 8, 8), stoneDark, { p: [0, 0.82, 0] }));
  sakuraGrp.add(lantern);

  // 荷叶 + 柔和粉荷花 + 3 条流线锦鲤（无尖锐锥体）
  const lilyMat = craftPaperMat(0x5e945a, { roughness: 0.76 });
  [[-0.86, 0.09, 0.92, 0.24, true], [-0.46, 0.09, 1.14, 0.18, false], [0.78, 0.09, -0.78, 0.22, true], [-0.36, 0.09, -0.74, 0.16, false]].forEach(([x, y, z, r, hasFlower]) => {
    sakuraGrp.add(mkMesh(new THREE.CylinderGeometry(r, r, 0.022, 14), lilyMat, { p: [x, y, z] }));
    if (hasFlower) {
      const lotus = buildSoftRoseBloom(0xf8bfd0, 0xffe49c, 0.56);
      lotus.position.set(x, y + 0.04, z);
      sakuraGrp.add(lotus);
    }
  });

  const koiList = [];
  [0xe86442, 0xf2a63c, 0xfaf5ec].forEach((c, idx) => {
    const koi = new THREE.Group();
    const body = mkMesh(new THREE.SphereGeometry(0.08, 10, 8), craftPaperMat(c, { roughness: 0.38 }), { s: [0.72, 0.58, 1.75] });
    const tail = mkMesh(new THREE.SphereGeometry(0.055, 8, 6), craftPaperMat(0xfff1dc, { roughness: 0.45 }), { p: [0, 0, -0.15], s: [0.35, 0.85, 1.25] });
    koi.add(body, tail);
    koi.position.set(0, 0.092, 0);
    sakuraGrp.add(koi);
    koiList.push({ grp: koi, tail, radius: 0.82 + idx * 0.28, speed: 0.42 + idx * 0.12, phase: idx * 2.1 });
  });
  root.add(tagInteractive(sakuraGrp, 'garden'));

  // 空中缓慢飘落的圆润樱花瓣
  const petals = [];
  const petalGeo = new THREE.SphereGeometry(0.042, 7, 5);
  const petalMat = craftPaperMat(0xfac8d6, { roughness: 0.65 });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.scale.set(1.2, 0.18, 0.85);
    const bx = ((i * 73) % 42 - 21) * 0.11;
    const bz = ((i * 41) % 30 - 15) * 0.11;
    p.position.set(bx, 0.5 + (i % 5) * 0.34, bz);
    p.userData.noShadow = true;
    root.add(p);
    petals.push({ mesh: p, bx, bz, phase: i * 0.45 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        pondWater.update(t);
        koiList.forEach(k => {
          const a = t * k.speed + k.phase;
          k.grp.position.x = Math.cos(a) * k.radius;
          k.grp.position.z = Math.sin(a) * k.radius * 0.64 + 0.12;
          k.grp.rotation.y = -a;
          k.tail.rotation.y = Math.sin(t * 7.5 + k.phase) * 0.28;
        });
        petals.forEach(pt => {
          const cyc = (t * 0.16 + pt.phase) % 1;
          pt.mesh.position.y = 2.25 - cyc * 2.02;
          pt.mesh.position.x = pt.bx + Math.sin(t * 1.4 + pt.phase) * 0.24;
          pt.mesh.rotation.set(t * 1.5 + pt.phase, t * 1.0, pt.phase);
        });
      }
    }
  };
}

// ============================================================
// 08 · 向日葵风车磨坊 (sunflower_mill) — 1:1 精雕 cover-book-08.jpg
// ============================================================
export function buildSunflowerMillDiorama() {
  const root = new THREE.Group();

  // 1. 双阶阳光折纸草丘 + 蜿蜒倒角石板小径 + 田园双栏木篱笆
  const meadow = buildFoldedTerrain(5.1, 2.76, 0.12, 0x98b86a, { amp: 0.06, segX: 12, segZ: 7, seed: 8.1 });
  root.add(meadow);
  const upperHill = mkMesh(new THREE.CylinderGeometry(1.48, 1.72, 0.18, 16), craftPaperMat(0xa4c474, { roughness: 0.88 }), {
    p: [0.15, 0.18, -0.22], s: [1.18, 1, 0.88]
  });
  root.add(upperHill);

  // 蜿蜒鹅卵石板小径（8 块圆润倒角青石板）
  [
    [0.18, 0.28, 0.56], [0.22, 0.24, 0.78], [0.34, 0.18, 0.98],
    [0.52, 0.15, 1.14], [0.76, 0.14, 1.24], [1.02, 0.13, 1.28]
  ].forEach(([px, py, pz], idx) => {
    const step = buildBeveledBlock(0.36, 0.055, 0.22, idx % 2 ? 0xd4cab8 : 0xc6bba6, { bevel: 0.012 });
    step.position.set(px, py, pz);
    step.rotation.y = idx * 0.12;
    root.add(step);
  });

  // 2. 八角石砌奶油灰泥风车磨坊塔（零毛刺石块点缀 + 木格阳环 + 暖光百叶窗 + 四翼木格亚麻帆叶）
  const millGrp = new THREE.Group();
  millGrp.position.set(0.15, 0.26, -0.26);

  const stoneMat = craftPaperMat(0xc4baa8, { roughness: 0.90 });
  const plasterMat = craftPaperMat(0xf4ecda, { roughness: 0.84 });
  const roofSlate = craftPaperMat(0x52728a, { roughness: 0.74 });
  const woodMat = craftPaperMat(0x885c3a, { roughness: 0.84 });
  const sailCloth = craftPaperMat(0xfef9ec, { roughness: 0.76, side: THREE.DoubleSide });

  millGrp.add(mkMesh(new THREE.CylinderGeometry(0.86, 1.04, 0.76, 12), stoneMat, { p: [0, 0.38, 0] }));
  // 贴合基座表面的圆润块石装饰
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const sb = buildBeveledBlock(0.22, 0.14, 0.08, i % 2 ? 0xb4a996 : 0xd0c6b4, { bevel: 0.014 });
    sb.position.set(Math.cos(a) * 0.94, 0.22 + (i % 2) * 0.26, Math.sin(a) * 0.94);
    sb.rotation.y = -a + Math.PI / 2;
    millGrp.add(sb);
  }
  millGrp.add(mkMesh(new THREE.CylinderGeometry(0.90, 0.92, 0.10, 12), craftPaperMat(0xa69b88), { p: [0, 0.76, 0] }));
  millGrp.add(mkMesh(new THREE.CylinderGeometry(0.66, 0.85, 1.38, 12), plasterMat, { p: [0, 1.46, 0] }));

  // 环绕木廊观景台 + 细木扶手
  millGrp.add(mkMesh(new THREE.CylinderGeometry(1.06, 1.02, 0.08, 12), woodMat, { p: [0, 0.84, 0] }));
  millGrp.add(mkMesh(new THREE.TorusGeometry(1.00, 0.025, 8, 20), woodMat, { p: [0, 1.14, 0], r: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    millGrp.add(mkMesh(new THREE.CylinderGeometry(0.024, 0.026, 0.30, 6), woodMat, {
      p: [Math.cos(a) * 0.99, 0.99, Math.sin(a) * 0.99]
    }));
  }

  // 圆润蓝灰瓦顶 + 铜质球形风标
  millGrp.add(mkMesh(new THREE.CylinderGeometry(0.14, 0.80, 0.66, 14), roofSlate, { p: [0, 2.48, 0] }));
  millGrp.add(mkMesh(new THREE.SphereGeometry(0.14, 12, 8), roofSlate, { p: [0, 2.80, 0] }));
  millGrp.add(mkMesh(new THREE.CylinderGeometry(0.022, 0.036, 0.28, 8), craftPaperMat(0xdca84e, { metalness: 0.38 }), { p: [0, 2.98, 0] }));
  millGrp.add(mkMesh(new THREE.SphereGeometry(0.055, 10, 8), craftPaperMat(0xe8be64, { metalness: 0.42 }), { p: [0, 3.12, 0] }));

  // 正面拱门 + 百叶暖光窗
  const door = buildBeveledBlock(0.42, 0.62, 0.12, 0x7c5030, { bevel: 0.016 });
  door.position.set(0, 0.32, 0.94); millGrp.add(door);
  const win = buildDetailWindow(0.30, 0.34, { frameCol: 0x7c5030, glassCol: 0xffe498, shutters: true, shutterCol: 0x628094 });
  win.position.set(0, 1.44, 0.78); millGrp.add(win);

  // 四翼精细木格亚麻帆叶转子
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.04, 0.80);
  rotor.add(mkMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 12), woodMat, { r: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2 + 0.25;
    blade.add(mkMesh(new THREE.BoxGeometry(0.062, 1.44, 0.052), woodMat, { p: [0, 0.74, 0] }));
    const cloth = mkMesh(new THREE.BoxGeometry(0.34, 1.08, 0.018), sailCloth, { p: [0.19, 0.86, 0.012], r: [0, 0.14, 0] });
    blade.add(cloth);
    for (let r = 0; r < 5; r++) {
      blade.add(mkMesh(new THREE.BoxGeometry(0.37, 0.026, 0.028), woodMat, { p: [0.19, 0.40 + r * 0.22, 0.028] }));
    }
    rotor.add(blade);
  }
  millGrp.add(rotor);
  root.add(tagInteractive(millGrp, 'house'));

  // 3. 14 株圆润 14 瓣向日葵田（buildSoftSunflower）+ 橡木面粉桶 + 田园木栏
  const fieldGrp = new THREE.Group();
  const sfSpots = [
    [-1.82, 0.14, 0.36, 0.56, 0.96], [-1.52, 0.14, 0.78, 0.62, 1.02], [-1.96, 0.14, 0.88, 0.50, 0.90],
    [-1.18, 0.14, 1.06, 0.54, 0.94], [-1.74, 0.14, -0.26, 0.64, 1.04], [-1.38, 0.14, -0.68, 0.58, 0.98],
    [-1.92, 0.14, -0.78, 0.50, 0.90], [1.62, 0.14, 0.68, 0.58, 0.98], [1.96, 0.14, 0.38, 0.64, 1.02],
    [1.46, 0.14, 1.04, 0.50, 0.92], [1.92, 0.14, 0.96, 0.54, 0.95], [2.08, 0.14, -0.14, 0.60, 0.98],
    [1.64, 0.14, -0.72, 0.56, 0.96], [-0.58, 0.14, 1.16, 0.52, 0.92]
  ];
  sfSpots.forEach(([sx, sy, sz, h, sc], idx) => {
    const sf = buildSoftSunflower(h, sc);
    sf.position.set(sx, sy, sz);
    sf.rotation.y = (idx * 0.65) - 0.8;
    fieldGrp.add(sf);
  });

  // 3 只铜箍橡木粮桶 + 木篱笆段
  const brassM = craftPaperMat(0xcaa054, { metalness: 0.38 });
  [[-1.08, 0.28, 0.42, 1.0], [-0.82, 0.26, 0.62, 0.88], [1.26, 0.26, 0.48, 0.92]].forEach(([bx, by, bz, sc]) => {
    fieldGrp.add(mkMesh(new THREE.CylinderGeometry(0.14 * sc, 0.16 * sc, 0.32 * sc, 12), woodMat, { p: [bx, by, bz] }));
    [-0.08, 0.08].forEach(ry => {
      fieldGrp.add(mkMesh(new THREE.TorusGeometry(0.155 * sc, 0.013, 6, 14), brassM, { p: [bx, by + ry * sc, bz], r: [Math.PI / 2, 0, 0] }));
    });
  });
  [[-2.18, 0.26, 0.04, 0.2], [2.18, 0.26, 0.14, -0.25]].forEach(([fx, fy, fz, ry]) => {
    const f = new THREE.Group();
    f.position.set(fx, fy, fz);
    f.rotation.y = ry;
    [-0.36, 0, 0.36].forEach(px => f.add(mkMesh(new THREE.CylinderGeometry(0.028, 0.032, 0.36, 7), woodMat, { p: [px, 0, 0] })));
    [0.06, -0.06].forEach(py => f.add(mkMesh(new THREE.BoxGeometry(0.84, 0.036, 0.026), woodMat, { p: [0, py, 0] })));
    fieldGrp.add(f);
  });
  root.add(tagInteractive(fieldGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        rotor.rotation.z = -t * 0.58;
      }
    }
  };
}

// ============================================================
// 10 · 冬日雪松木屋 (snow_cabin) — 1:1 精雕 cover-book-10.jpg
// ============================================================
export function buildSnowCabinDiorama() {
  const root = new THREE.Group();

  // 1. 起伏柔厚冬雪折纸坡地 + 踏雪石板路
  const snowHill = buildFoldedTerrain(5.15, 2.76, 0.14, 0xf6f9fc, { amp: 0.07, segX: 12, segZ: 7, seed: 10.3 });
  root.add(snowHill);

  const logA = craftPaperMat(0x94623c, { roughness: 0.86 });
  const logB = craftPaperMat(0x825332, { roughness: 0.88 });
  const snowMat = craftPaperMat(0xfafcff, { roughness: 0.78 });
  const warmGlow = craftPaperMat(0xffe08a, { emissive: 0xffb042, emissiveIntensity: 0.78 });

  // 2. 交错原木榫卯北欧冬日木屋（圆润雪被屋檐无尖刺 + 倒角石砌烟囱 + 翻滚白烟 + 柴堆棚）
  const cabinGrp = new THREE.Group();
  cabinGrp.position.set(-0.22, 0.14, -0.22);

  for (let row = 0; row < 7; row++) {
    const y = 0.085 + row * 0.15;
    [-0.74, 0.74].forEach((zPos) => {
      cabinGrp.add(mkMesh(new THREE.CylinderGeometry(0.078, 0.078, 2.02, 10), row % 2 ? logA : logB, {
        p: [0, y, zPos], r: [0, 0, Math.PI / 2]
      }));
    });
    [-0.88, 0.88].forEach((xPos) => {
      cabinGrp.add(mkMesh(new THREE.CylinderGeometry(0.078, 0.078, 1.76, 10), row % 2 ? logB : logA, {
        p: [xPos, y + 0.04, 0], r: [Math.PI / 2, 0, 0]
      }));
    });
  }
  cabinGrp.add(mkMesh(new THREE.BoxGeometry(1.72, 1.04, 1.44), logB, { p: [0, 0.54, 0] }));
  // 严丝合缝的原木三角山墙（封合双坡雪顶两端，零空洞！）
  const cabinGable = buildGablePrism(1.52, 0.72, 1.84, 0x8c5a38);
  cabinGable.rotation.y = Math.PI / 2;
  cabinGable.position.set(0, 1.06, 0);
  cabinGrp.add(cabinGable);
  // 暖光门廊雨檐与门前小木台
  const porchDeck = buildBeveledBlock(0.92, 0.09, 0.42, 0x825332, { bevel: 0.012 });
  porchDeck.position.set(0.36, 0.05, 0.98); cabinGrp.add(porchDeck);
  [-0.04, 0.76].forEach(px => {
    cabinGrp.add(mkMesh(new THREE.CylinderGeometry(0.032, 0.036, 0.86, 8), logA, { p: [px, 0.48, 1.12] }));
  });
  const porchLight = new THREE.PointLight(0xffbe5c, 1.1, 3.6);
  porchLight.position.set(0.38, 0.82, 1.06);
  cabinGrp.add(porchLight);

  // 柔和厚雪被双坡屋顶 + 圆润垂雪檐边（零尖锐冰刺！）
  [-1, 1].forEach(side => {
    const rf = buildBeveledBlock(2.26, 0.18, 1.24, 0xfafcff, { bevel: 0.045, roughness: 0.74 });
    rf.position.set(0, 1.48, side * 0.50);
    rf.rotation.x = -side * 0.56;
    cabinGrp.add(rf);
  });
  // 檐下圆润雪滴珠装饰
  for (let i = -4; i <= 4; i++) {
    cabinGrp.add(mkMesh(new THREE.SphereGeometry(0.068 + (Math.abs(i) % 2) * 0.018, 8, 8), snowMat, {
      p: [i * 0.25, 1.08, 1.02], s: [1.15, 0.85, 0.95]
    }));
  }

  // 暖光木格飘窗 + 圣诞花环木门 + 倒角石烟囱与翻滚炊烟
  const win = buildDetailWindow(0.48, 0.40, { frameCol: 0x623b22, glassCol: 0xffe290, glow: 0.76, shutters: true, shutterCol: 0x7c4e30 });
  win.position.set(-0.36, 0.62, 0.80); cabinGrp.add(win);
  const door = buildBeveledBlock(0.42, 0.68, 0.10, 0x6b3f24, { bevel: 0.015 });
  door.position.set(0.38, 0.36, 0.80); cabinGrp.add(door);
  cabinGrp.add(mkMesh(new THREE.TorusGeometry(0.09, 0.028, 7, 14), craftPaperMat(0x4a7d58), { p: [0.38, 0.50, 0.86] }));

  const chimney = buildBeveledBlock(0.36, 0.92, 0.36, 0x989088, { bevel: 0.022 });
  chimney.position.set(0.62, 1.82, -0.24); cabinGrp.add(chimney);
  const chimCap = buildBeveledBlock(0.42, 0.09, 0.42, 0xfafcff, { bevel: 0.024 });
  chimCap.position.set(0.62, 2.28, -0.24); cabinGrp.add(chimCap);

  const cabinSteam = createSoftSteamColumn({ count: 7, maxH: 1.05, baseR: 0.078, color: 0xffffff });
  cabinSteam.group.position.set(0.62, 2.34, -0.24);
  cabinGrp.add(cabinSteam.group);

  // 屋侧劈柴堆
  for (let i = 0; i < 6; i++) {
    cabinGrp.add(mkMesh(new THREE.CylinderGeometry(0.05, 0.055, 0.42, 8), i % 2 ? logA : logB, {
      p: [-1.18, 0.06 + Math.floor(i / 3) * 0.09, -0.18 + (i % 3) * 0.11], r: [0, 0, Math.PI / 2]
    }));
  }
  root.add(tagInteractive(cabinGrp, 'house'));

  // 3. 5 棵圆润覆雪松树 + 红围巾小雪人 + 木雪橇
  const winterGrp = new THREE.Group();
  const pineGreen = craftPaperMat(0x46725e, { roughness: 0.84 });
  [
    [-1.88, 0.14, 0.48, 1.02], [1.62, 0.14, -0.64, 1.15],
    [-1.56, 0.14, -0.98, 0.88], [1.96, 0.14, -0.12, 0.82], [-2.12, 0.14, -0.34, 0.76]
  ].forEach(([px, py, pz, s]) => {
    const pine = new THREE.Group();
    pine.position.set(px, py, pz);
    pine.add(mkMesh(new THREE.CylinderGeometry(0.065 * s, 0.10 * s, 0.34 * s, 8), logB, { p: [0, 0.17 * s, 0] }));
    [0.44, 0.78, 1.08].forEach((cy, lvl) => {
      const r = (0.48 - lvl * 0.11) * s;
      // 柔和圆肩松针层（用光滑高段数圆台替代尖锐棱锥）
      pine.add(mkMesh(new THREE.CylinderGeometry(r * 0.22, r, 0.42 * s, 12), pineGreen, { p: [0, cy * s, 0] }));
      pine.add(mkMesh(new THREE.CylinderGeometry(r * 0.16, r * 0.82, 0.18 * s, 12), snowMat, { p: [0, (cy + 0.13) * s, 0] }));
    });
    pine.add(mkMesh(new THREE.SphereGeometry(0.11 * s, 10, 8), snowMat, { p: [0, 1.32 * s, 0] }));
    winterGrp.add(pine);
  });

  // 圆润红围巾小雪人
  const snowman = new THREE.Group();
  snowman.position.set(1.42, 0.15, 0.78);
  snowman.rotation.y = -0.35;
  snowman.add(mkMesh(new THREE.SphereGeometry(0.27, 14, 12), snowMat, { p: [0, 0.25, 0] }));
  snowman.add(mkMesh(new THREE.SphereGeometry(0.19, 14, 12), snowMat, { p: [0, 0.60, 0] }));
  snowman.add(mkMesh(new THREE.TorusGeometry(0.155, 0.042, 8, 16), craftPaperMat(0xd45246), { p: [0, 0.45, 0], r: [Math.PI / 2, 0, 0] }));
  snowman.add(mkMesh(new THREE.BoxGeometry(0.065, 0.22, 0.03), craftPaperMat(0xd45246), { p: [0.06, 0.34, 0.16], r: [0, 0, 0.12] }));
  snowman.add(mkMesh(new THREE.CylinderGeometry(0.012, 0.032, 0.14, 8), craftPaperMat(0xec8638), { p: [0, 0.60, 0.21], r: [Math.PI / 2, 0, 0] }));
  snowman.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.17, 12), craftPaperMat(0x4b5c6e), { p: [0, 0.85, 0] }));
  snowman.add(mkMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.025, 12), craftPaperMat(0x4b5c6e), { p: [0, 0.76, 0] }));
  winterGrp.add(snowman);

  // 小木雪橇
  const sled = new THREE.Group();
  sled.position.set(0.68, 0.16, 0.94);
  sled.rotation.y = 0.42;
  sled.add(buildBeveledBlock(0.56, 0.04, 0.28, 0xb87848, { bevel: 0.010 }));
  [-0.12, 0.12].forEach(sz => {
    sled.add(mkMesh(new THREE.BoxGeometry(0.64, 0.025, 0.024), craftPaperMat(0x7c5436), { p: [0, -0.05, sz] }));
  });
  winterGrp.add(sled);
  root.add(tagInteractive(winterGrp, 'garden'));

  // 柔和圆球飞雪粒子
  const flakes = [];
  const flakeGeo = new THREE.SphereGeometry(0.032, 7, 6);
  for (let i = 0; i < 24; i++) {
    const fl = new THREE.Mesh(flakeGeo, snowMat);
    const bx = ((i * 61) % 42 - 21) * 0.11;
    const bz = ((i * 43) % 30 - 15) * 0.11;
    fl.userData.noShadow = true;
    root.add(fl);
    flakes.push({ mesh: fl, bx, bz, phase: i * 0.31 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        cabinSteam.update(t);
        flakes.forEach(f => {
          const cyc = (t * 0.20 + f.phase) % 1;
          f.mesh.position.set(f.bx + Math.sin(t * 1.1 + f.phase) * 0.18, 2.55 - cyc * 2.38, f.bz);
        });
      }
    }
  };
}

// ============================================================
// 11 · 青瓷竹庭茶室 (teahouse_garden) — 1:1 精雕 cover-book-11.jpg
// ============================================================
export function buildTeahouseGardenDiorama() {
  const root = new THREE.Group();

  // 1. 禅意青苔庭院 + 枯山水白砂垫 + 6 块汀步石
  const yard = buildFoldedTerrain(5.05, 2.70, 0.10, 0x8ea86c, { amp: 0.04, segX: 10, segZ: 6, seed: 11.2 });
  root.add(yard);
  const sandPad = buildBeveledBlock(3.85, 0.05, 2.15, 0xf0eadc, { bevel: 0.020 });
  sandPad.position.set(0.18, 0.11, 0.12);
  root.add(sandPad);

  // 枯山水踏脚石
  [[-0.22, 0.14, 1.05], [0.18, 0.14, 0.92], [0.58, 0.14, 0.98], [0.96, 0.14, 0.86]].forEach(([sx, sy, sz]) => {
    root.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12), craftPaperMat(0xb6b0a2), { p: [sx, sy, sz], s: [1.25, 1, 0.9] }));
  });

  // 2. 青瓦歇山顶日式茶室（抬高缘侧廊台 + 暖光和纸格子障子门 + 青瓷茶具 + 柔和茶烟）
  const teaGrp = new THREE.Group();
  teaGrp.position.set(-0.20, 0.13, -0.22);

  const cedarMat = craftPaperMat(0x886242, { roughness: 0.82 });
  const shojiMat = craftPaperMat(0xfdf7e6, { emissive: 0xffd584, emissiveIntensity: 0.36, roughness: 0.68 });
  const tileMat = craftPaperMat(0x52787a, { roughness: 0.72 });
  const tileDark = craftPaperMat(0x3f6064, { roughness: 0.74 });
  const celadonMat = craftPaperMat(0x8ec0b6, { roughness: 0.24, metalness: 0.12 });

  const veranda = buildBeveledBlock(2.20, 0.20, 1.74, 0x8a6342, { bevel: 0.016 });
  veranda.position.y = 0.10; teaGrp.add(veranda);
  // 入口木踏阶
  const stepWood = buildBeveledBlock(0.74, 0.10, 0.28, 0x9b724e, { bevel: 0.012 });
  stepWood.position.set(0.08, 0.05, 0.96); teaGrp.add(stepWood);

  teaGrp.add(mkMesh(new THREE.BoxGeometry(1.68, 0.98, 1.22), shojiMat, { p: [0, 0.68, -0.04] }));
  // 细密格子障子门窗棂
  for (let i = -3; i <= 3; i++) {
    teaGrp.add(mkMesh(new THREE.BoxGeometry(0.030, 0.96, 0.038), cedarMat, { p: [i * 0.24, 0.68, 0.58] }));
  }
  [0.42, 0.68, 0.94].forEach(hy => {
    teaGrp.add(mkMesh(new THREE.BoxGeometry(1.68, 0.030, 0.038), cedarMat, { p: [0, hy, 0.58] }));
  });
  // 四角檐柱
  [[-1.02, -0.78], [1.02, -0.78], [-1.02, 0.78], [1.02, 0.78]].forEach(([px, pz]) => {
    teaGrp.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.046, 1.02, 8), cedarMat, { p: [px, 0.68, pz] }));
  });

  // 双层青瓷色瓦顶 + 12 道精致瓦楞脊线 + 翘角屋脊正吻 + 室内暖光灯！
  const lowerEave = buildBeveledBlock(2.54, 0.11, 2.04, 0x52787a, { bevel: 0.018 });
  lowerEave.position.y = 1.22; teaGrp.add(lowerEave);
  const upperRoof = mkMesh(new THREE.CylinderGeometry(0.56, 1.48, 0.66, 4), tileMat, {
    p: [0, 1.60, 0], r: [0, Math.PI / 4, 0], s: [1.26, 1, 0.92]
  });
  teaGrp.add(upperRoof);
  // 正面瓦楞细肋（复刻 cover-book-11.jpg 青瓷筒瓦质感）
  for (let i = -5; i <= 5; i++) {
    teaGrp.add(mkMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.82, 6), tileDark, {
      p: [i * 0.21, 1.54, 0.62], r: [-0.72, 0, 0]
    }));
  }
  const ridge = buildBeveledBlock(1.26, 0.11, 0.14, 0x3f6064, { bevel: 0.018 });
  ridge.position.y = 1.94; teaGrp.add(ridge);
  const teaGlow = new THREE.PointLight(0xffcb74, 1.2, 4.2);
  teaGlow.position.set(0, 0.72, 0.35); teaGrp.add(teaGlow);

  // 缘侧矮茶几 + 光滑 Lathe 青瓷茶壶与茶碗 + 柔和茶烟
  const teaTable = buildBeveledBlock(0.56, 0.15, 0.36, 0x7c5436, { bevel: 0.012 });
  teaTable.position.set(0.10, 0.27, 0.72); teaGrp.add(teaTable);
  const potPts = [[0.01, 0], [0.06, 0], [0.10, 0.06], [0.09, 0.12], [0.05, 0.15], [0.02, 0.17]].map(([r, y]) => new THREE.Vector2(r, y));
  const pot = mkMesh(new THREE.LatheGeometry(potPts, 16), celadonMat, { p: [0.04, 0.35, 0.72] });
  teaGrp.add(pot);
  teaGrp.add(mkMesh(new THREE.CylinderGeometry(0.048, 0.036, 0.068, 12), celadonMat, { p: [0.22, 0.38, 0.72] }));

  const teaSteam = createSoftSteamColumn({ count: 5, maxH: 0.56, baseR: 0.040, color: 0xfffdf8 });
  teaSteam.group.position.set(0.04, 0.52, 0.72);
  teaGrp.add(teaSteam.group);
  root.add(tagInteractive(teaGrp, 'house'));

  // 3. 左右修长青竹林（带竹节与柔和圆弧竹叶簇）+ 惊鹿石水钵
  const bambooGrp = new THREE.Group();
  const bamA = craftPaperMat(0x5a9256, { roughness: 0.72 });
  const bamB = craftPaperMat(0x70a664, { roughness: 0.72 });
  const bamSpots = [
    [1.48, -0.74, 2.20], [1.78, -0.40, 2.48], [1.62, 0.10, 1.92], [1.94, 0.44, 2.10],
    [-1.70, -0.76, 2.08], [-1.92, -0.24, 1.84], [-1.84, 0.32, 1.66]
  ];
  const stalks = [];
  bamSpots.forEach(([bx, bz, bh], idx) => {
    const stalk = new THREE.Group();
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      stalk.add(mkMesh(new THREE.CylinderGeometry(0.045, 0.050, bh / segs - 0.015, 10), s % 2 ? bamA : bamB, {
        p: [0, (s + 0.5) * (bh / segs), 0]
      }));
      stalk.add(mkMesh(new THREE.TorusGeometry(0.052, 0.012, 6, 12), craftPaperMat(0x88b878), {
        p: [0, (s + 1) * (bh / segs), 0], r: [Math.PI / 2, 0, 0]
      }));
    }
    // 修长飘逸的日式多层竹叶细枝（彻底淘汰圆球棒棒糖顶！）
    const leafCols = [0x5e9a58, 0x76b068, 0x4c8448];
    const lfGeo = new THREE.SphereGeometry(0.068, 7, 5);
    for (let lvl = 0; lvl < 3; lvl++) {
      const ly = bh * (0.58 + lvl * 0.20);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2 + lvl * 0.8 + idx;
        const lf = new THREE.Mesh(lfGeo, craftPaperMat(leafCols[(lvl + b) % 3], { roughness: 0.76 }));
        lf.scale.set(2.15, 0.24, 0.56);
        lf.position.set(Math.cos(a) * 0.18, ly, Math.sin(a) * 0.18);
        lf.rotation.set(Math.sin(a) * 0.32, -a, -Math.cos(a) * 0.32);
        stalk.add(lf);
      }
    }
    stalk.position.set(bx, 0.10, bz);
    stalk.rotation.z = (idx % 2 ? 1 : -1) * 0.05;
    bambooGrp.add(stalk);
    stalks.push({ g: stalk, ph: idx * 0.8 });
  });

  // 惊鹿石水钵 + 竹筒清泉
  const basin = new THREE.Group();
  basin.position.set(1.36, 0.13, 0.84);
  basin.add(mkMesh(new THREE.CylinderGeometry(0.30, 0.25, 0.26, 14), craftPaperMat(0x9e9a90), { p: [0, 0.13, 0] }));
  basin.add(mkMesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 14), craftPaperMat(0x7cc8ce, { roughness: 0.18 }), { p: [0, 0.25, 0] }));
  basin.add(mkMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 8), bamA, { p: [0.24, 0.34, -0.06], r: [0, 0, 0.92] }));
  bambooGrp.add(basin);
  root.add(tagInteractive(bambooGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        teaSteam.update(t);
        stalks.forEach(s => { s.g.rotation.z = Math.sin(t * 1.15 + s.ph) * 0.035; });
      }
    }
  };
}

// ============================================================
// 12 · 巴黎手推繁花摊 (flower_cart) — 1:1 博物馆级精雕新版 cover-book-12.jpg！
// 扇形彩砖鹅卵石广场 + 双栋法式奥斯曼建筑背景 + 鼠尾草绿攀缘玫瑰铁艺拱门
// + 粉白波浪棚双轮繁花推车（7桶玫瑰/向日葵/薰衣草/雏菊/绣球）
// + 鼠尾草绿法式路灯（零纯黑！）双吊花篮 + 木画架黑板 + 咖啡双人雅座！
// ============================================================
export function buildFlowerCartDiorama() {
  const root = new THREE.Group();

  const sageIron  = craftPaperMat(0x6e9082, { roughness: 0.62, metalness: 0.18 });
  const sageLight = craftPaperMat(0x88aa9a, { roughness: 0.74 });
  const creamWood = craftPaperMat(0xf5eee0, { roughness: 0.78 });
  const stoneWarm = craftPaperMat(0xeae0d0, { roughness: 0.88 });
  const walnut    = craftPaperMat(0x8c6242, { roughness: 0.82 });
  const brassMat  = craftPaperMat(0xd6ad58, { roughness: 0.36, metalness: 0.36 });
  const zincMat   = craftPaperMat(0xbec6ca, { roughness: 0.44, metalness: 0.26 });

  // 1. 扇形拼色鹅卵石巴黎街角广场（彻底淘汰光秃圆盘！52块倒角彩砖拼铺）
  const plazaGrp = new THREE.Group();
  const cobbleCols = [0xe8dfd0, 0xddd2c0, 0xe4d6c4, 0xd4d6d6, 0xebdfd2];
  const basePlate = buildBeveledBlock(4.95, 0.07, 2.68, 0xede5d6, { bevel: 0.025 });
  basePlate.position.set(0, 0.035, 0.08);
  plazaGrp.add(basePlate);

  // 扇形同心鹅卵石砖块
  [
    { r: 0.68, n: 10 }, { r: 1.08, n: 14 }, { r: 1.48, n: 18 }, { r: 1.88, n: 20 }
  ].forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const a = -0.15 + (i / (ring.n - 1)) * (Math.PI + 0.30);
      const x = Math.cos(a) * ring.r * 1.18;
      const z = Math.sin(a) * ring.r * 0.68 + 0.05;
      if (Math.abs(x) > 2.35 || z > 1.32 || z < -1.05) continue;
      const stone = buildBeveledBlock(0.24, 0.032, 0.17, cobbleCols[(ri * 7 + i) % cobbleCols.length], { bevel: 0.008 });
      stone.position.set(x, 0.075, z);
      stone.rotation.y = -a + Math.PI / 2;
      plazaGrp.add(stone);
    }
  });
  root.add(plazaGrp);

  // 2. 背景左右双栋微缩巴黎奥斯曼建筑立面 + 铁艺花坛栏杆 + 鼠尾草绿攀缘玫瑰大拱门
  const archBackdrop = new THREE.Group();

  // 左右微缩巴黎建筑（米白石灰岩墙 + 灰青孟莎斜屋顶 + 阁楼老虎窗 + 烟囱 + 攀墙藤蔓）
  [-1.36, 1.36].forEach((bx, bi) => {
    const bldg = new THREE.Group();
    bldg.position.set(bx, 0.07, -0.78);
    bldg.rotation.y = bi === 0 ? 0.24 : -0.24;
    bldg.add(buildBeveledBlock(1.18, 1.24, 0.62, 0xeae0ce, { bevel: 0.016 }));
    bldg.children[0].position.y = 0.62;
    // 孟莎灰青屋顶
    const roof = mkMesh(new THREE.CylinderGeometry(0.46, 0.66, 0.38, 4), craftPaperMat(0x8c8a82, { roughness: 0.80 }), {
      p: [0, 1.42, 0], r: [0, Math.PI / 4, 0], s: [1.34, 1, 0.72]
    });
    bldg.add(roof);
    // 烟囱
    bldg.add(buildBeveledBlock(0.14, 0.26, 0.14, 0xe4d9c6, { bevel: 0.010 }));
    bldg.children[bldg.children.length - 1].position.set(bi === 0 ? -0.34 : 0.34, 1.62, -0.06);
    // 2 扇建筑立面格子窗 + 老虎窗
    [-0.26, 0.26].forEach(wx => {
      const w1 = buildDetailWindow(0.22, 0.30, { frameCol: 0x9b8c78, glassCol: 0xfff0c8, glow: 0.32 });
      w1.position.set(wx, 0.86, 0.32); bldg.add(w1);
      const w2 = buildDetailWindow(0.22, 0.32, { frameCol: 0x9b8c78, glassCol: 0xf7e6be, glow: 0.26 });
      w2.position.set(wx, 0.34, 0.32); bldg.add(w2);
    });
    const dorm = buildDetailWindow(0.18, 0.18, { frameCol: 0xeae0ce, glassCol: 0xfff0c8, glow: 0.28 });
    dorm.position.set(0, 1.38, 0.26); bldg.add(dorm);
    // 屋前鼠尾草铁艺栅栏与矮砖玫瑰花槽
    const planter = buildBeveledBlock(0.76, 0.20, 0.22, 0xd8c6ae, { bevel: 0.012 });
    planter.position.set(bi === 0 ? -0.14 : 0.14, 0.10, 0.44);
    bldg.add(planter);
    for (let k = 0; k < 4; k++) {
      const r = buildSoftRoseBloom(k % 2 ? 0xee96a8 : 0xf7beca, 0xffe4b8, 0.56);
      r.position.set((bi === 0 ? -0.40 : -0.12) + k * 0.18, 0.24, 0.44);
      bldg.add(r);
    }
    archBackdrop.add(bldg);
  });

  // 中央标志性鼠尾草绿雕花攀缘玫瑰大拱门（高挑完整高出粉白遮阳棚，1:1 复刻 cover-book-12.jpg！）
  const arch = new THREE.Group();
  arch.position.set(0, 0.07, -0.44);
  const archR = 1.38, archBaseH = 1.12;
  // 左右双立柱铁艺框架
  [-archR, archR].forEach(ax => {
    [-0.08, 0.08].forEach(az => {
      arch.add(mkMesh(new THREE.CylinderGeometry(0.024, 0.026, archBaseH, 8), sageIron, { p: [ax, archBaseH / 2, az] }));
    });
    for (let k = 0; k < 5; k++) {
      arch.add(mkMesh(new THREE.BoxGeometry(0.032, 0.025, 0.18), sageIron, { p: [ax, 0.18 + k * 0.21, 0] }));
    }
  });
  // 双层同心弧形铁艺拱顶 + 镂空小圆环纹饰 + 顶部雕花徽饰
  arch.add(mkMesh(new THREE.TorusGeometry(archR, 0.028, 8, 32, Math.PI), sageIron, { p: [0, archBaseH, 0] }));
  arch.add(mkMesh(new THREE.TorusGeometry(archR - 0.13, 0.022, 8, 28, Math.PI), sageIron, { p: [0, archBaseH, 0] }));
  for (let i = 0; i < 13; i++) {
    const a = 0.10 + (i / 12) * (Math.PI - 0.20);
    const sc = mkMesh(new THREE.TorusGeometry(0.056, 0.013, 6, 12), sageIron, {
      p: [Math.cos(a) * (archR - 0.065), archBaseH + Math.sin(a) * (archR - 0.065), 0]
    });
    arch.add(sc);
  }
  arch.add(mkMesh(new THREE.SphereGeometry(0.062, 8, 8), sageIron, { p: [0, archBaseH + archR + 0.09, 0], s: [0.85, 1.45, 0.72] }));

  // 22 朵丰盈重瓣粉玫瑰 + 圆润绿叶簇沿高挑铁艺拱门攀缘盛放！
  const leafM = craftPaperMat(0x6c9c64, { roughness: 0.80 });
  const leafDark = craftPaperMat(0x558450, { roughness: 0.82 });
  for (let i = 0; i < 20; i++) {
    let rx, ry, rz = 0.06;
    if (i < 4) {
      rx = -archR + (i % 2 ? 0.05 : -0.05); ry = 0.26 + i * 0.24;
    } else if (i >= 16) {
      const idx = i - 16;
      rx = archR + (idx % 2 ? -0.05 : 0.05); ry = 0.26 + idx * 0.24;
    } else {
      const a = Math.PI - ((i - 4) / 11) * Math.PI;
      rx = Math.cos(a) * (archR - 0.04);
      ry = archBaseH + Math.sin(a) * (archR - 0.04);
    }
    const lf = mkMesh(new THREE.SphereGeometry(0.10, 8, 6), i % 2 ? leafM : leafDark, {
      p: [rx, ry, rz - 0.03], s: [1.35, 0.68, 0.85]
    });
    arch.add(lf);
    const rose = buildSoftRoseBloom(i % 3 === 0 ? 0xf6b8c6 : (i % 3 === 1 ? 0xeb889c : 0xfad2dc), 0xffe4be, 0.78);
    rose.position.set(rx, ry, rz + 0.04);
    rose.rotation.x = Math.PI / 2;
    arch.add(rose);
  }
  archBackdrop.add(arch);
  root.add(tagInteractive(archBackdrop, 'garden'));

  // 3. 中央主角：巴黎鼠尾草木条手推繁花车（粉白波浪遮阳棚 + 8辐大木轮 + 7大桶立体繁花！）
  const cartGrp = new THREE.Group();
  cartGrp.position.set(-0.08, 0.07, 0.08);
  cartGrp.rotation.y = 0.22;

  const stripePink  = craftPaperMat(0xf2b0bc, { roughness: 0.74 });
  const stripeCream = craftPaperMat(0xfffaf2, { roughness: 0.76 });

  // 鼠尾草绿+奶油条纹木箱车体
  const bodyCore = buildBeveledBlock(1.66, 0.44, 0.94, 0x86a898, { bevel: 0.016 });
  bodyCore.position.y = 0.48; cartGrp.add(bodyCore);
  for (let i = -6; i <= 6; i++) {
    cartGrp.add(mkMesh(new THREE.BoxGeometry(0.055, 0.36, 0.98), creamWood, { p: [i * 0.125, 0.48, 0] }));
  }
  const topRim = buildBeveledBlock(1.74, 0.075, 1.02, 0x7c9e8e, { bevel: 0.014 });
  topRim.position.y = 0.72; cartGrp.add(topRim);

  // 右侧推车木扶手 + 支撑脚
  [-0.32, 0.32].forEach(hz => {
    cartGrp.add(mkMesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8), sageLight, {
      p: [1.06, 0.64, hz], r: [0, 0, Math.PI / 2 - 0.22]
    }));
    cartGrp.add(mkMesh(new THREE.BoxGeometry(0.055, 0.36, 0.055), sageIron, { p: [0.68, 0.18, hz] }));
  });

  // 两侧八辐条奶油胡桃大木轮
  const wheels = [];
  [-0.53, 0.53].forEach(wz => {
    const wh = buildSpokedWheel(0.38, 0.055, 8, 0xd8b88c);
    wh.position.set(-0.14, 0.38, wz);
    cartGrp.add(wh);
    wheels.push(wh);
  });

  // 四根车棚奶油立柱 + 人字粉白条纹波浪遮阳顶棚
  [[-0.76, -0.44], [0.76, -0.44], [-0.76, 0.44], [0.76, 0.44]].forEach(([px, pz]) => {
    cartGrp.add(mkMesh(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 8), creamWood, { p: [px, 1.18, pz] }));
  });
  const stripes = 8;
  const sw = 1.84 / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = -0.92 + (i + 0.5) * sw;
    const mat = i % 2 === 0 ? stripePink : stripeCream;
    [-1, 1].forEach(side => {
      cartGrp.add(mkMesh(new THREE.BoxGeometry(sw + 0.004, 0.05, 0.76), mat, {
        p: [sx, 1.78, side * 0.30], r: [side * 0.46, 0, 0]
      }));
      // 柔和半圆波浪垂帘（无锯齿！）
      cartGrp.add(mkMesh(new THREE.CylinderGeometry(sw * 0.48, sw * 0.48, 0.035, 10), mat, {
        p: [sx, 1.60, side * 0.61], r: [Math.PI / 2, 0, 0]
      }));
    });
  }

  // 7 只黄铜/镀锌大花桶 + 7 类迥异精雕立体繁花束（1:1 复刻设计图！）
  function makeBucket(x, y, z, mat) {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.125, 0.28, 14), mat, { p: [0, 0.14, 0] }));
    b.add(mkMesh(new THREE.TorusGeometry(0.16, 0.014, 6, 16), mat, { p: [0, 0.28, 0], r: [Math.PI / 2, 0, 0] }));
    return b;
  }

  // 桶 1（左后黄铜）：粉玫瑰束
  const b1 = makeBucket(-0.56, 0.74, -0.18, brassMat);
  [[-0.06, 0.34, 0.04], [0.07, 0.36, -0.02], [0, 0.42, 0], [-0.04, 0.30, -0.08], [0.06, 0.31, 0.07]].forEach(([ox, oy, oz], idx) => {
    const r = buildSoftRoseBloom(idx % 2 ? 0xf29eb0 : 0xfac2cf, 0xffe0b5, 0.72);
    r.position.set(ox, oy, oz); b1.add(r);
  });
  cartGrp.add(b1);

  // 桶 2（中后黄铜）：明黄向日葵束
  const b2 = makeBucket(-0.08, 0.74, -0.20, brassMat);
  [[-0.07, 0.10, 0.02, 0.32], [0.08, 0.12, -0.02, 0.34], [0.0, 0.12, -0.06, 0.42]].forEach(([ox, oy, oz, hh], idx) => {
    const sf = buildSoftSunflower(hh, 0.68);
    sf.position.set(ox, oy, oz); sf.rotation.y = (idx - 1) * 0.4; b2.add(sf);
  });
  cartGrp.add(b2);

  // 桶 3（右后镀锌银）：普罗旺斯紫薰衣草束
  const b3 = makeBucket(0.46, 0.74, -0.18, zincMat);
  const lavCols = [0x9278bc, 0xa892d0, 0x7e64a8];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Group();
    sp.position.set(Math.cos(a) * 0.06, 0.26, Math.sin(a) * 0.06);
    sp.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    sp.add(mkMesh(new THREE.CylinderGeometry(0.01, 0.012, 0.26, 6), craftPaperMat(0x5c8c58), { p: [0, 0.12, 0] }));
    for (let k = 0; k < 4; k++) {
      sp.add(mkMesh(new THREE.SphereGeometry(0.028 - k * 0.003, 7, 6), craftPaperMat(lavCols[(i + k) % 3]), { p: [0, 0.20 + k * 0.048, 0] }));
    }
    b3.add(sp);
  }
  cartGrp.add(b3);

  // 桶 4（前左黄铜）：桃粉郁金香玫瑰束
  const b4 = makeBucket(-0.52, 0.74, 0.22, brassMat);
  [[-0.05, 0.34, 0.03], [0.06, 0.36, 0.02], [0, 0.40, -0.04], [0.02, 0.31, 0.08]].forEach(([ox, oy, oz], idx) => {
    const r = buildSoftRoseBloom(idx % 2 ? 0xf08c9e : 0xf7b2a6, 0xffe4b8, 0.68);
    r.position.set(ox, oy, oz); b4.add(r);
  });
  cartGrp.add(b4);

  // 桶 5（前中左镀锌银）：淡丁香绣球束
  const b5 = makeBucket(-0.14, 0.74, 0.24, zincMat);
  const hyL = buildHydrangeaBouquet(0xbca0dc, 0xd4bef0, 1.05);
  hyL.position.set(0, 0.34, 0); b5.add(hyL);
  cartGrp.add(b5);

  // 桶 6（前中右镀锌银）：白金雏菊束
  const b6 = makeBucket(0.24, 0.74, 0.24, zincMat);
  [[-0.06, 0.34, 0.04], [0.06, 0.36, 0.02], [0, 0.40, -0.03], [0, 0.32, 0.07]].forEach(([ox, oy, oz]) => {
    const ds = buildSoftRoseBloom(0xfffdf8, 0xf5cc48, 0.62);
    ds.position.set(ox, oy, oz); b6.add(ds);
  });
  cartGrp.add(b6);

  // 桶 7（前右黄铜）：天蓝大绣球束
  const b7 = makeBucket(0.60, 0.74, 0.22, brassMat);
  const hyB = buildHydrangeaBouquet(0x7caad4, 0xa2c8e8, 1.12);
  hyB.position.set(0, 0.36, 0); b7.add(hyB);
  cartGrp.add(b7);
  root.add(tagInteractive(cartGrp, 'house'));

  // 4. 左侧鼠尾草绿法式复古路灯（彻底告别纯黑！）+ 双垂挂花篮 + A字木画架 + 2盆圆球绿植
  const streetGrp = new THREE.Group();

  const lamp = new THREE.Group();
  lamp.position.set(-1.76, 0.07, 0.22);
  lamp.add(mkMesh(new THREE.CylinderGeometry(0.10, 0.16, 0.32, 12), sageIron, { p: [0, 0.16, 0] }));
  lamp.add(mkMesh(new THREE.CylinderGeometry(0.042, 0.068, 1.48, 10), sageIron, { p: [0, 1.04, 0] }));
  // 双侧弯曲花篮挂臂 + 2 只装满粉蓝小花的编织吊篮
  [-1, 1].forEach((side, si) => {
    lamp.add(mkMesh(new THREE.BoxGeometry(0.46, 0.028, 0.028), sageIron, { p: [side * 0.22, 1.42, 0] }));
    const hb = new THREE.Group();
    hb.position.set(side * 0.36, 1.18, 0);
    hb.add(mkMesh(new THREE.CylinderGeometry(0.010, 0.010, 0.22, 5), sageIron, { p: [0, 0.12, 0] }));
    hb.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.065, 0.12, 10), craftPaperMat(0xc49c6e), { p: [0, 0, 0] }));
    const fl = buildHydrangeaBouquet(si === 0 ? 0xf4a8bc : 0xb49ed8, 0xfce4ec, 0.68);
    fl.position.y = 0.08; hb.add(fl);
    lamp.add(hb);
  });
  // 六角暖光玻璃灯笼与柔绿穹盖
  const lampGlass = mkMesh(new THREE.CylinderGeometry(0.14, 0.10, 0.28, 6), craftPaperMat(0xfff0b4, { emissive: 0xffc852, emissiveIntensity: 1.05, roughness: 0.24 }), { p: [0, 1.88, 0] });
  lamp.add(lampGlass);
  lamp.add(mkMesh(new THREE.CylinderGeometry(0.04, 0.20, 0.15, 6), sageIron, { p: [0, 2.09, 0] }));
  lamp.add(mkMesh(new THREE.SphereGeometry(0.036, 8, 8), sageIron, { p: [0, 2.18, 0] }));
  streetGrp.add(lamp);

  // 前左木质 A 字小黑板画架（暖灰板面，零纯黑）
  const easel = new THREE.Group();
  easel.position.set(-1.38, 0.07, 0.88);
  easel.rotation.y = 0.38;
  easel.add(mkMesh(new THREE.BoxGeometry(0.42, 0.56, 0.04), creamWood, { p: [0, 0.34, 0.06], r: [-0.22, 0, 0] }));
  easel.add(mkMesh(new THREE.BoxGeometry(0.34, 0.46, 0.048), craftPaperMat(0x525860, { roughness: 0.90 }), { p: [0, 0.35, 0.065], r: [-0.22, 0, 0] }));
  easel.add(mkMesh(new THREE.BoxGeometry(0.40, 0.56, 0.035), creamWood, { p: [0, 0.34, -0.10], r: [0.22, 0, 0] }));
  streetGrp.add(easel);

  // 左右两盆法式修剪圆球绿植红陶盆
  [[-1.96, 0.07, 0.56], [0.92, 0.07, 0.82]].forEach(([tx, ty, tz]) => {
    const topiary = new THREE.Group();
    topiary.position.set(tx, ty, tz);
    topiary.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.11, 0.26, 12), craftPaperMat(0xc47858), { p: [0, 0.13, 0] }));
    topiary.add(mkMesh(new THREE.CylinderGeometry(0.032, 0.038, 0.22, 8), walnut, { p: [0, 0.32, 0] }));
    topiary.add(mkMesh(new THREE.SphereGeometry(0.21, 12, 10), craftPaperMat(0x6e9a5c), { p: [0, 0.54, 0] }));
    streetGrp.add(topiary);
  });

  // 5. 右侧法式露天咖啡双人雅座（圆桌 + 2把弯曲木咖啡椅 + 冒热气拉花咖啡杯！）
  const bistro = new THREE.Group();
  bistro.position.set(1.62, 0.07, 0.44);
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.68, 0.72, 0.04, 18), stoneWarm, { p: [0, 0.02, 0] }));
  // 咖啡圆桌
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.038, 16), creamWood, { p: [0, 0.44, 0] }));
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.026, 0.036, 0.42, 10), creamWood, { p: [0, 0.22, 0] }));
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 12), creamWood, { p: [0, 0.05, 0] }));
  // 桌上白瓷咖啡杯碟 + 柔和咖啡热气
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.06, 0.015, 12), craftPaperMat(0xfffdf8), { p: [0, 0.468, 0] }));
  bistro.add(mkMesh(new THREE.CylinderGeometry(0.052, 0.042, 0.07, 12), craftPaperMat(0xfffdf8), { p: [0, 0.505, 0] }));
  const bistroSteam = createSoftSteamColumn({ count: 4, maxH: 0.32, baseR: 0.026, color: 0xfffaf2 });
  bistroSteam.group.position.set(0, 0.54, 0);
  bistro.add(bistroSteam.group);

  // 2 把法式曲木椅
  [[-0.42, 0.06, 1.38], [0.42, 0.06, -1.38]].forEach(([cx, cy, ry]) => {
    const ch = new THREE.Group();
    ch.position.set(cx, cy, 0);
    ch.rotation.y = ry;
    ch.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.032, 12), creamWood, { p: [0, 0.24, 0] }));
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      ch.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.018, 0.24, 6), creamWood, { p: [Math.cos(a) * 0.11, 0.12, Math.sin(a) * 0.11] }));
    }
    ch.add(mkMesh(new THREE.TorusGeometry(0.14, 0.020, 7, 14, Math.PI), creamWood, { p: [0, 0.42, -0.14] }));
    [-0.14, 0.14].forEach(bx => {
      ch.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 6), creamWood, { p: [bx, 0.34, -0.14] }));
    });
    bistro.add(ch);
  });
  streetGrp.add(bistro);
  root.add(tagInteractive(streetGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        cartGrp.position.y = 0.07 + Math.sin(t * 1.4) * 0.008;
        bistroSteam.update(t);
        lampGlass.material.emissiveIntensity = 0.96 + Math.sin(t * 3.2) * 0.12;
      }
    }
  };
}

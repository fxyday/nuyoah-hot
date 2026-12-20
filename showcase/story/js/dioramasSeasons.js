// ============================================================
// DIORAMAS WAVE 2 · 精雕 3D 立体微缩场景模块（07–12 册）
// 严守 C.R.A.F.T. 反初级几何红线：每册独立建筑骨架、多零件手雕细节与专属动态
//   07 · sakura_bridge   樱花朱桥茶亭（曲拱朱桥 + 垂枝樱簇 + 池塘锦鲤 + 石灯笼 + 飘瓣）
//   08 · sunflower_mill  向日葵风车磨坊（八角石塔 + 四翼木格帆叶旋转 + 18株向日葵田）
//   09 · maple_treehouse 枫叶书屋树屋（分叉大枫树 + 悬空廊台双窗树屋 + 绳梯 + 飘落红叶）
//   10 · snow_cabin      冬日雪松木屋（错缝圆木墙 + 积雪屋檐冰棱 + 暖光飘窗 + 围巾雪人 + 飞雪）
//   11 · teahouse_garden 青瓷竹庭茶室（歇山飞檐青瓦 + 格子障子门 + 翠竹林 + 石钵流水 + 茶烟）
//   12 · flower_cart     巴黎手推繁花摊（条纹遮阳棚 + 十二辐雕花双轮花车 + 阶梯花桶 + 铁艺路灯）
// ============================================================

import * as THREE from '../../vendor/three.module.js';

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

function makeLayeredBlossomCluster(palette, count = 7, scale = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = (i === 0 ? 0 : 0.16 + (i % 2) * 0.11) * scale;
    const rad = (i === 0 ? 0.24 : 0.15 + (i % 3) * 0.03) * scale;
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(rad, 0),
      flatMat(palette[i % palette.length], { roughness: 0.72 })
    );
    m.position.set(Math.cos(a) * r, (i === 0 ? 0.10 : (i % 2) * 0.06) * scale, Math.sin(a) * r);
    m.scale.set(1.15, 0.72, 1.05);
    m.rotation.set(i * 0.4, i * 0.9, 0.2);
    g.add(m);
  }
  return g;
}

function makePuffTree(trunkColor, canopyPalette, h = 1.6, scale = 1) {
  const g = new THREE.Group();
  const trunkMat = flatMat(trunkColor, { roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.15 * scale, h * 0.68, 7), trunkMat);
  trunk.position.y = h * 0.34;
  trunk.rotation.z = 0.05;
  g.add(trunk);
  [[-0.22, h * 0.56, 0.12, 0.55], [0.24, h * 0.62, -0.10, -0.52]].forEach(([bx, by, bz, rz]) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * scale, 0.062 * scale, 0.46 * scale, 6), trunkMat);
    br.position.set(bx * scale, by, bz * scale);
    br.rotation.z = rz;
    g.add(br);
  });
  const layers = [
    [0, h * 0.78, 0, 1.05],
    [-0.32 * scale, h * 0.68, 0.18 * scale, 0.78],
    [0.34 * scale, h * 0.70, -0.16 * scale, 0.82],
    [0.08 * scale, h * 0.92, -0.05 * scale, 0.68]
  ];
  layers.forEach(([x, y, z, s], idx) => {
    const cl = makeLayeredBlossomCluster(canopyPalette, 6, s * scale);
    cl.position.set(x, y, z);
    cl.rotation.y = idx * 1.1;
    g.add(cl);
  });
  return g;
}

// ============================================================
// 07 · 樱花朱桥茶亭 (sakura_bridge)
// ============================================================
export function buildSakuraBridgeDiorama() {
  const root = new THREE.Group();

  // 碧波池塘底面与鹅卵石驳岸
  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.68, 0.05, 20),
    flatMat(0x88c7cf, { roughness: 0.24, metalness: 0.14, transparent: true, opacity: 0.88 })
  );
  pond.position.set(0, 0.03, 0.05);
  pond.userData.noShadow = true;
  root.add(pond);

  const bankMat = flatMat(0x9ea87a, { roughness: 0.86 });
  [[-1.85, 0.06, -0.25, 1.25, 1.65], [1.92, 0.06, 0.15, 1.25, 1.55]].forEach(([x, y, z, rx, rz]) => {
    const bank = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.12, 0.12, 10), bankMat);
    bank.scale.set(rx, 1, rz);
    bank.position.set(x, y, z);
    root.add(bank);
  });

  // 曲拱朱漆木桥（13 块弧形桥板 + 双侧朱红栏杆 + 镀金拟宝珠柱头）
  const bridgeGrp = new THREE.Group();
  const vermilion = flatMat(0xc74337, { roughness: 0.52 });
  const deckWood = flatMat(0xa5744a, { roughness: 0.82 });
  const goldMat = flatMat(0xe5bf6a, { roughness: 0.34, metalness: 0.42 });

  const span = 2.95, archH = 0.62, planks = 13;
  for (let i = 0; i < planks; i++) {
    const u = (i / (planks - 1)) * 2 - 1;
    const x = u * (span / 2);
    const y = 0.12 + (1 - u * u) * archH;
    const slope = Math.atan2(-2 * u * archH, span / 2);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.92), deckWood);
    plank.position.set(x, y, 0.12);
    plank.rotation.z = slope;
    bridgeGrp.add(plank);

    [-0.44, 0.44].forEach((sideZ) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), vermilion);
      beam.position.set(x, y - 0.04, 0.12 + sideZ);
      beam.rotation.z = slope;
      bridgeGrp.add(beam);
    });

    if (i % 3 === 0) {
      [-0.44, 0.44].forEach((sideZ) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.44, 0.075), vermilion);
        post.position.set(x, y + 0.22, 0.12 + sideZ);
        bridgeGrp.add(post);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
        cap.position.set(x, y + 0.47, 0.12 + sideZ);
        bridgeGrp.add(cap);
      });
    }
  }
  // 弧形上扶手与中横栏
  for (let i = 0; i < planks - 1; i++) {
    const u1 = (i / (planks - 1)) * 2 - 1;
    const u2 = ((i + 1) / (planks - 1)) * 2 - 1;
    const x1 = u1 * (span / 2), y1 = 0.12 + (1 - u1 * u1) * archH;
    const x2 = u2 * (span / 2), y2 = 0.12 + (1 - u2 * u2) * archH;
    const len = Math.hypot(x2 - x1, y2 - y1) + 0.02;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    [-0.44, 0.44].forEach((sideZ) => {
      [0.38, 0.22].forEach((rh) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.045, 0.045), vermilion);
        rail.position.set((x1 + x2) / 2, (y1 + y2) / 2 + rh, 0.12 + sideZ);
        rail.rotation.z = ang;
        bridgeGrp.add(rail);
      });
    });
  }
  root.add(tagInteractive(bridgeGrp, 'house'));

  // 左侧双株垂枝樱花树 + 石灯笼
  const sakuraGrp = new THREE.Group();
  const sPal = [0xf7c2d0, 0xf2a9bc, 0xfbe0e7, 0xe88ca6];
  const t1 = makePuffTree(0x5d4132, sPal, 2.05, 1.15);
  t1.position.set(-1.95, 0.10, -0.78);
  sakuraGrp.add(t1);
  const t2 = makePuffTree(0x5d4132, sPal, 1.55, 0.88);
  t2.position.set(1.88, 0.10, -0.82);
  sakuraGrp.add(t2);

  // 日式雪见石灯笼（带暖光灯芯）
  const stoneMat = flatMat(0xbdb7ac, { roughness: 0.92 });
  const lantern = new THREE.Group();
  lantern.position.set(1.52, 0.12, 0.95);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 6), stoneMat);
  lBase.position.y = 0.06; lantern.add(lBase);
  const lPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.34, 6), stoneMat);
  lPillar.position.y = 0.28; lantern.add(lPillar);
  const lGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.18),
    flatMat(0xffe19c, { emissive: 0xffb347, emissiveIntensity: 0.72, roughness: 0.3 })
  );
  lGlow.position.y = 0.54; lantern.add(lGlow);
  const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 6), stoneMat);
  lRoof.position.y = 0.72; lantern.add(lRoof);
  sakuraGrp.add(lantern);

  // 荷叶与 3 条游动红白锦鲤
  const koiList = [];
  const lilyMat = flatMat(0x5e9459, { roughness: 0.76 });
  [[-0.85, 0.065, 1.08, 0.26], [-0.45, 0.065, 1.32, 0.20], [0.78, 0.065, -0.92, 0.24]].forEach(([x, y, z, r]) => {
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.02, 9), lilyMat);
    leaf.position.set(x, y, z);
    sakuraGrp.add(leaf);
  });
  [0xe85d3f, 0xf4a236, 0xfaf6f0].forEach((c, idx) => {
    const koi = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 5), flatMat(c, { roughness: 0.45 }));
    body.rotation.x = Math.PI / 2;
    koi.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.11, 4), flatMat(0xfff1dc, { roughness: 0.5 }));
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.14;
    koi.add(tail);
    koi.position.set(0, 0.075, 0);
    sakuraGrp.add(koi);
    koiList.push({ grp: koi, radius: 0.95 + idx * 0.34, speed: 0.42 + idx * 0.12, phase: idx * 2.1 });
  });
  root.add(tagInteractive(sakuraGrp, 'garden'));

  // 空中缓慢飘落的樱花瓣
  const petals = [];
  const petalMat = flatMat(0xf9c6d4, { roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.06), petalMat);
    const bx = ((i * 73) % 44 - 22) * 0.11;
    const bz = ((i * 41) % 34 - 17) * 0.11;
    p.position.set(bx, 0.5 + (i % 5) * 0.36, bz);
    p.userData.noShadow = true;
    root.add(p);
    petals.push({ mesh: p, bx, bz, phase: i * 0.45 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        koiList.forEach(k => {
          const a = t * k.speed + k.phase;
          k.grp.position.x = Math.cos(a) * k.radius;
          k.grp.position.z = Math.sin(a) * k.radius * 0.68 + 0.12;
          k.grp.rotation.y = -a;
        });
        petals.forEach(pt => {
          const cyc = (t * 0.18 + pt.phase) % 1;
          pt.mesh.position.y = 2.25 - cyc * 2.05;
          pt.mesh.position.x = pt.bx + Math.sin(t * 1.4 + pt.phase) * 0.25;
          pt.mesh.rotation.set(t * 1.6 + pt.phase, t * 1.1, pt.phase);
        });
      }
    }
  };
}

// ============================================================
// 08 · 向日葵风车磨坊 (sunflower_mill)
// ============================================================
export function buildSunflowerMillDiorama() {
  const root = new THREE.Group();

  // 起伏麦浪草坡底座
  const hill = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.75, 0.14, 14),
    flatMat(0x95b668, { roughness: 0.88 })
  );
  hill.position.y = 0.07;
  root.add(hill);

  // 八角砖石风车磨坊塔（基座石砌 + 奶油灰泥中塔 + 蓝灰锥穹顶 + 木格窗 + 拱形门）
  const millGrp = new THREE.Group();
  millGrp.position.set(0.25, 0.12, -0.25);

  const stoneMat = flatMat(0xbeb5a4, { roughness: 0.90 });
  const plasterMat = flatMat(0xf3ead7, { roughness: 0.82 });
  const roofBlue = flatMat(0x4a6982, { roughness: 0.72 });
  const woodMat = flatMat(0x7d5333, { roughness: 0.84 });
  const sailCloth = flatMat(0xfdf7e9, { roughness: 0.74, side: THREE.DoubleSide });

  const baseTower = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.06, 0.78, 8), stoneMat);
  baseTower.position.y = 0.39; millGrp.add(baseTower);

  // 石砌腰带环
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.10, 8), flatMat(0x9e9382));
  belt.position.y = 0.78; millGrp.add(belt);

  const midTower = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 1.42, 8), plasterMat);
  midTower.position.y = 1.50; millGrp.add(midTower);

  // 木廊观景环台
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.02, 0.08, 8), woodMat);
  deck.position.y = 0.86; millGrp.add(deck);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.32, 0.055), woodMat);
    p.position.set(Math.cos(a) * 0.98, 1.02, Math.sin(a) * 0.98);
    millGrp.add(p);
  }

  // 穹顶帽檐与金色风向尖顶
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.72, 8), roofBlue);
  cap.position.y = 2.55; millGrp.add(cap);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.34, 6), flatMat(0xdca84c, { metalness: 0.45 }));
  spire.position.y = 3.02; millGrp.add(spire);

  // 正面红木拱门与暖黄圆窗
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.12), woodMat);
  door.position.set(0, 0.34, 0.94); millGrp.add(door);
  const winGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.10, 8),
    flatMat(0xffe18c, { emissive: 0xffb84d, emissiveIntensity: 0.55 })
  );
  winGlow.rotation.x = Math.PI / 2;
  winGlow.position.set(0, 1.48, 0.78); millGrp.add(winGlow);

  // 四翼木格帆叶转子（带纵横木条与微斜亚麻帆布）
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.08, 0.80);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.24, 8), woodMat);
  hub.rotation.x = Math.PI / 2; rotor.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.48, 0.055), woodMat);
    spar.position.y = 0.76; blade.add(spar);
    // 帆布与 5 根横格条
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 1.12), sailCloth);
    cloth.position.set(0.20, 0.88, 0.01);
    cloth.rotation.y = 0.16;
    blade.add(cloth);
    for (let r = 0; r < 5; r++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.03), woodMat);
      slat.position.set(0.19, 0.42 + r * 0.23, 0.03);
      blade.add(slat);
    }
    rotor.add(blade);
  }
  millGrp.add(rotor);
  root.add(tagInteractive(millGrp, 'house'));

  // 18 株层次分明的立体向日葵花田 + 面粉木桶堆
  const fieldGrp = new THREE.Group();
  const stemMat = flatMat(0x4d7e3c, { roughness: 0.82 });
  const petalMat = flatMat(0xf5bc2c, { roughness: 0.65 });
  const seedMat = flatMat(0x5c3720, { roughness: 0.90 });

  const spots = [
    [-1.75, 0.45], [-1.45, 0.85], [-1.95, 0.95], [-1.20, 1.18], [-1.62, 1.32],
    [-2.05, -0.15], [-1.68, -0.45], [-1.35, -0.82], [-1.85, -0.95],
    [1.65, 0.75], [1.95, 0.42], [1.45, 1.15], [1.85, 1.05], [2.15, -0.12],
    [1.62, -0.78], [1.98, -0.58], [-0.55, 1.38], [0.95, 1.35]
  ];
  spots.forEach(([sx, sz], idx) => {
    const sf = new THREE.Group();
    const h = 0.42 + (idx % 4) * 0.11;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, h, 5), stemMat);
    stem.position.y = h / 2; sf.add(stem);
    const head = new THREE.Group();
    head.position.set(0, h, 0);
    head.rotation.x = 0.45;
    head.rotation.y = (idx * 0.5) % Math.PI;
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), seedMat);
    disk.rotation.x = Math.PI / 2; head.add(disk);
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.022), petalMat);
      pet.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, -0.01);
      pet.rotation.z = a - Math.PI / 2;
      head.add(pet);
    }
    sf.add(head);
    sf.position.set(sx, 0.12, sz);
    fieldGrp.add(sf);
  });

  // 橡木粮桶
  [[-1.08, 0.28, 0.48], [-0.82, 0.26, 0.65]].forEach(([bx, by, bz]) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.34, 8), woodMat);
    barrel.position.set(bx, by, bz); fieldGrp.add(barrel);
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
// 09 · 枫叶书屋树屋 (maple_treehouse)
// ============================================================
export function buildMapleTreehouseDiorama() {
  const root = new THREE.Group();

  // 秋日落叶苔藓草丘
  const mound = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.65, 0.18, 14),
    flatMat(0xa59a5a, { roughness: 0.90 })
  );
  mound.position.y = 0.09;
  root.add(mound);

  // 巨型盘根老枫树干 + 悬空木平台 + 双斜顶木书屋 + 绳梯
  const treeHouse = new THREE.Group();
  const barkMat = flatMat(0x5e3e29, { roughness: 0.92 });
  const warmWood = flatMat(0xa46c3e, { roughness: 0.82 });
  const roofSlate = flatMat(0x6b3a2e, { roughness: 0.78 });
  const winGlow = flatMat(0xffdf8e, { emissive: 0xffb347, emissiveIntensity: 0.58 });

  // 盘根树干
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.55, 8), barkMat);
  trunk.position.set(-0.15, 0.88, -0.15);
  treeHouse.add(trunk);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.22, 0.75, 6), barkMat);
    r.position.set(-0.15 + Math.cos(a) * 0.52, 0.26, -0.15 + Math.sin(a) * 0.52);
    r.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    treeHouse.add(r);
  }
  // 悬空平台与支撑斜梁
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.24, 0.12, 8), warmWood);
  plat.position.set(0.05, 1.38, -0.05);
  treeHouse.add(plat);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.055), barkMat);
    post.position.set(0.05 + Math.cos(a) * 1.16, 1.58, -0.05 + Math.sin(a) * 1.16);
    treeHouse.add(post);
  }

  // 树屋本体 + 坡屋顶 + 暖光圆窗与烟囱
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 1.05), flatMat(0xc9935b, { roughness: 0.80 }));
  cabin.position.set(0.10, 1.88, -0.12);
  treeHouse.add(cabin);
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.76), roofSlate);
  roofL.position.set(0.10, 2.48, -0.44); roofL.rotation.x = 0.54; treeHouse.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.76), roofSlate);
  roofR.position.set(0.10, 2.48, 0.20); roofR.rotation.x = -0.54; treeHouse.add(roofR);

  const roundWin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 10), winGlow);
  roundWin.rotation.x = Math.PI / 2;
  roundWin.position.set(0.10, 1.92, 0.42);
  treeHouse.add(roundWin);

  // 绳梯（双麻绳 + 7 根横木踏板）
  const ropeMat = flatMat(0xd4b686, { roughness: 0.90 });
  [-0.20, 0.20].forEach(rx => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 5), ropeMat);
    rope.position.set(0.15 + rx, 0.74, 0.98);
    rope.rotation.x = 0.20;
    treeHouse.add(rope);
  });
  for (let s = 0; s < 6; s++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.055), warmWood);
    rung.position.set(0.15, 0.24 + s * 0.20, 1.10 - s * 0.04);
    treeHouse.add(rung);
  }
  root.add(tagInteractive(treeHouse, 'house'));

  // 满冠红橘金秋枫树冠 + 树下秋日图书野餐垫与飘落红叶
  const mapleGrp = new THREE.Group();
  const mPal = [0xd65336, 0xe87b35, 0xf2b138, 0xb83728];
  [[-0.85, 2.68, -0.35, 1.15], [0.95, 2.62, -0.45, 1.05], [0.02, 3.02, -0.20, 1.25], [-0.45, 2.45, 0.55, 0.78]].forEach(([x, y, z, s], i) => {
    const cl = makeLayeredBlossomCluster(mPal, 7, s);
    cl.position.set(x, y, z);
    cl.rotation.y = i * 1.3;
    mapleGrp.add(cl);
  });

  // 树下秋叶野餐垫 + 翻开的小故事书 + 暖茶杯
  const matMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.74), flatMat(0xe8d9be));
  matMesh.position.set(-1.38, 0.20, 0.88); matMesh.rotation.y = 0.28; mapleGrp.add(matMesh);
  const miniBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.22), flatMat(0x8e3b2e));
  miniBook.position.set(-1.35, 0.24, 0.88); miniBook.rotation.y = 0.45; mapleGrp.add(miniBook);
  root.add(tagInteractive(mapleGrp, 'garden'));

  const leaves = [];
  for (let i = 0; i < 16; i++) {
    const lf = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.075, 0),
      flatMat(mPal[i % mPal.length], { roughness: 0.7 })
    );
    lf.scale.set(1.2, 0.25, 1.0);
    const bx = ((i * 59) % 42 - 21) * 0.11;
    const bz = ((i * 37) % 34 - 17) * 0.11;
    lf.userData.noShadow = true;
    root.add(lf);
    leaves.push({ mesh: lf, bx, bz, phase: i * 0.41 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        leaves.forEach(lf => {
          const cyc = (t * 0.16 + lf.phase) % 1;
          lf.mesh.position.set(
            lf.bx + Math.sin(t * 1.5 + lf.phase) * 0.28,
            2.55 - cyc * 2.25,
            lf.bz + Math.cos(t * 1.2 + lf.phase) * 0.18
          );
          lf.mesh.rotation.set(t * 1.8 + lf.phase, t * 1.1, lf.phase);
        });
      }
    }
  };
}

// ============================================================
// 10 · 冬日雪松木屋 (snow_cabin)
// ============================================================
export function buildSnowCabinDiorama() {
  const root = new THREE.Group();

  // 柔和起伏厚雪坡底盘
  const snowBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.75, 0.16, 16),
    flatMat(0xf4f7fb, { roughness: 0.85 })
  );
  snowBase.position.y = 0.08;
  root.add(snowBase);

  // 错缝圆木榫卯北欧冬日木屋（逐根圆木墙 + 厚雪屋顶 + 屋檐冰棱 + 石砌烟囱 + 暖光飘窗）
  const cabinGrp = new THREE.Group();
  cabinGrp.position.set(-0.18, 0.16, -0.22);

  const logA = flatMat(0x8c5a36, { roughness: 0.86 });
  const logB = flatMat(0x7a4c2d, { roughness: 0.88 });
  const snowMat = flatMat(0xf8fbff, { roughness: 0.72 });
  const iceMat = flatMat(0xcde7f7, { roughness: 0.22, metalness: 0.12, transparent: true, opacity: 0.88 });
  const warmGlow = flatMat(0xffd97d, { emissive: 0xffa73b, emissiveIntensity: 0.76 });

  // 7 层交错水平圆木拼接墙体（露出四角榫头！）
  for (let row = 0; row < 7; row++) {
    const y = 0.09 + row * 0.155;
    [-0.78, 0.78].forEach((zPos) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 2.08, 7), row % 2 ? logA : logB);
      log.rotation.z = Math.PI / 2;
      log.position.set(0, y, zPos);
      cabinGrp.add(log);
    });
    [-0.92, 0.92].forEach((xPos) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.82, 7), row % 2 ? logB : logA);
      log.rotation.x = Math.PI / 2;
      log.position.set(xPos, y + 0.04, 0);
      cabinGrp.add(log);
    });
  }
  const coreFill = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.06, 1.50), logB);
  coreFill.position.y = 0.56; cabinGrp.add(coreFill);

  // 厚厚雪被双坡屋顶 + 挂满屋檐的水晶冰棱
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.16, 1.24), snowMat);
  roofL.position.set(0, 1.50, -0.52); roofL.rotation.x = 0.56; cabinGrp.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.16, 1.24), snowMat);
  roofR.position.set(0, 1.50, 0.52); roofR.rotation.x = -0.56; cabinGrp.add(roofR);

  for (let i = -4; i <= 4; i++) {
    const ic = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16 + (Math.abs(i) % 2) * 0.08, 5), iceMat);
    ic.rotation.x = Math.PI;
    ic.position.set(i * 0.24, 1.04, 1.04);
    cabinGrp.add(ic);
  }

  // 暖光木格飘窗与拱门 + 石砌烟囱
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.12), warmGlow);
  win.position.set(-0.36, 0.62, 0.84); cabinGrp.add(win);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.12), flatMat(0x5b351e));
  door.position.set(0.38, 0.36, 0.84); cabinGrp.add(door);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.88, 0.34), flatMat(0x8e8780));
  chimney.position.set(0.62, 1.82, -0.25); cabinGrp.add(chimney);
  root.add(tagInteractive(cabinGrp, 'house'));

  // 3 棵雾凇覆雪松树 + 红围巾胡萝卜鼻小雪人
  const winterGrp = new THREE.Group();
  const pineGreen = flatMat(0x3a6453, { roughness: 0.82 });
  [[-1.82, 0.14, 0.42, 1.05], [1.62, 0.14, -0.68, 1.18], [-1.52, 0.14, -1.12, 0.88]].forEach(([px, py, pz, s]) => {
    const pine = new THREE.Group();
    pine.position.set(px, py, pz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.11 * s, 0.36 * s, 6), logB);
    tr.position.y = 0.18 * s; pine.add(tr);
    [0.48, 0.86, 1.20].forEach((cy, lvl) => {
      const r = (0.52 - lvl * 0.12) * s;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 0.50 * s, 7), pineGreen);
      cone.position.y = cy * s; pine.add(cone);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, 0.24 * s, 7), snowMat);
      cap.position.y = (cy + 0.15) * s; pine.add(cap);
    });
    winterGrp.add(pine);
  });

  // 红围巾小雪人
  const snowman = new THREE.Group();
  snowman.position.set(1.42, 0.16, 0.85);
  const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), snowMat); b1.position.y = 0.26; snowman.add(b1);
  const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), snowMat); b2.position.y = 0.62; snowman.add(b2);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 6, 12), flatMat(0xc84136));
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.46; snowman.add(scarf);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.16, 5), flatMat(0xeb7b2d));
  nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.62, 0.22); snowman.add(nose);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 8), flatMat(0x2f3b49));
  hat.position.y = 0.86; snowman.add(hat);
  winterGrp.add(snowman);
  root.add(tagInteractive(winterGrp, 'garden'));

  // 飘雪粒子 + 烟囱白烟
  const flakes = [];
  for (let i = 0; i < 24; i++) {
    const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), snowMat);
    const bx = ((i * 61) % 44 - 22) * 0.11;
    const bz = ((i * 43) % 36 - 18) * 0.11;
    fl.userData.noShadow = true;
    root.add(fl);
    flakes.push({ mesh: fl, bx, bz, phase: i * 0.31 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        flakes.forEach(f => {
          const cyc = (t * 0.22 + f.phase) % 1;
          f.mesh.position.set(
            f.bx + Math.sin(t * 1.1 + f.phase) * 0.18,
            2.65 - cyc * 2.45,
            f.bz
          );
          f.mesh.rotation.y = t + f.phase;
        });
      }
    }
  };
}

// ============================================================
// 11 · 青瓷竹庭茶室 (teahouse_garden)
// ============================================================
export function buildTeahouseGardenDiorama() {
  const root = new THREE.Group();

  // 枯山水白砂庭院底座 + 踏脚石
  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.66, 0.10, 16),
    flatMat(0xeee8da, { roughness: 0.94 })
  );
  sand.position.y = 0.05;
  root.add(sand);

  // 飞檐歇山青瓦茶室（木柱廊台 + 格子和纸障子门 + 翘角青瓦顶 + 茶桌青瓷壶）
  const teaGrp = new THREE.Group();
  teaGrp.position.set(-0.22, 0.10, -0.25);

  const cedarMat = flatMat(0x7c5739, { roughness: 0.84 });
  const shojiMat = flatMat(0xfdf7e6, { emissive: 0xffd27d, emissiveIntensity: 0.35, roughness: 0.65 });
  const tileMat = flatMat(0x4f6f73, { roughness: 0.68 });
  const celadonMat = flatMat(0x8dbab2, { roughness: 0.28, metalness: 0.15 });

  // 抬高木地台 + 四角木柱
  const veranda = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.20, 1.72), cedarMat);
  veranda.position.y = 0.10; teaGrp.add(veranda);
  const shojiRoom = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.98, 1.24), shojiMat);
  shojiRoom.position.y = 0.68; teaGrp.add(shojiRoom);

  // 格子窗棂
  for (let i = -3; i <= 3; i++) {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.96, 0.04), cedarMat);
    vBar.position.set(i * 0.24, 0.68, 0.63); teaGrp.add(vBar);
  }
  [0.42, 0.68, 0.94].forEach(hy => {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.032, 0.04), cedarMat);
    hBar.position.set(0, hy, 0.63); teaGrp.add(hBar);
  });

  // 双层飞檐青瓦屋顶 + 屋脊正吻
  const lowerEave = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.10, 1.98), tileMat);
  lowerEave.position.y = 1.22; teaGrp.add(lowerEave);
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.72, 4), tileMat);
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.scale.set(1.22, 1.0, 0.92);
  upperRoof.position.y = 1.62; teaGrp.add(upperRoof);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 0.12), flatMat(0x3a5458));
  ridge.position.y = 1.96; teaGrp.add(ridge);

  // 廊台青瓷茶壶与茶碗
  const teaTable = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.36), cedarMat);
  teaTable.position.set(0.10, 0.28, 0.86); teaGrp.add(teaTable);
  const pot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), celadonMat);
  pot.position.set(0.06, 0.44, 0.86); teaGrp.add(pot);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.07, 8), celadonMat);
  cup.position.set(0.24, 0.40, 0.86); teaGrp.add(cup);
  root.add(tagInteractive(teaGrp, 'house'));

  // 右侧与后方高耸翠竹节林 + 庭院石水钵
  const bambooGrp = new THREE.Group();
  const bamA = flatMat(0x558a52, { roughness: 0.68 });
  const bamB = flatMat(0x6da360, { roughness: 0.68 });
  const bamSpots = [
    [1.48, -0.78, 2.25], [1.78, -0.42, 2.55], [1.62, 0.12, 1.95], [1.95, 0.48, 2.15],
    [-1.68, -0.82, 2.10], [-1.92, -0.28, 1.82]
  ];
  bamSpots.forEach(([bx, bz, bh], idx) => {
    const stalk = new THREE.Group();
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, bh / segs - 0.02, 7), s % 2 ? bamA : bamB);
      seg.position.y = (s + 0.5) * (bh / segs);
      stalk.add(seg);
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 5, 8), flatMat(0x88b876));
      node.rotation.x = Math.PI / 2;
      node.position.y = (s + 1) * (bh / segs);
      stalk.add(node);
    }
    const tuft = makeLayeredBlossomCluster([0x5a9652, 0x7ab468, 0x477a42], 5, 0.68);
    tuft.position.y = bh; stalk.add(tuft);
    stalk.position.set(bx, 0.08, bz);
    stalk.rotation.z = (idx % 2 ? 1 : -1) * 0.06;
    bambooGrp.add(stalk);
  });

  // 石水钵与清泉
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.26, 8), flatMat(0x9a968c));
  basin.position.set(1.22, 0.22, 0.92); bambooGrp.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 8), flatMat(0x7ac5cb, { roughness: 0.18 }));
  water.position.set(1.22, 0.34, 0.92); bambooGrp.add(water);
  root.add(tagInteractive(bambooGrp, 'garden'));

  // 袅袅茶烟
  const steams = [];
  for (let i = 0; i < 6; i++) {
    const sm = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.06, 0),
      flatMat(0xffffff, { transparent: true, opacity: 0.45 })
    );
    sm.userData.noShadow = true;
    root.add(sm);
    steams.push({ mesh: sm, phase: i * 0.18 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        steams.forEach(s => {
          const cyc = (t * 0.45 + s.phase) % 1;
          s.mesh.position.set(-0.16 + Math.sin(t * 2 + s.phase) * 0.06, 0.62 + cyc * 0.72, 0.61);
          s.mesh.scale.setScalar(0.5 + cyc * 0.9);
          s.mesh.material.opacity = (1 - cyc) * 0.48;
        });
      }
    }
  };
}

// ============================================================
// 12 · 巴黎手推繁花摊 (flower_cart)
// ============================================================
export function buildFlowerCartDiorama() {
  const root = new THREE.Group();

  // 法式米白扇形石板街角广场
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.58, 0.10, 16),
    flatMat(0xe8dfd0, { roughness: 0.90 })
  );
  plaza.position.y = 0.05;
  root.add(plaza);

  // 雕花双轮法式手推花车（阶梯花架 + 粉白条纹波浪遮阳棚 + 8辐条双木轮 + 推车把手）
  const cartGrp = new THREE.Group();
  cartGrp.position.set(-0.15, 0.10, 0.05);

  const creamWood = flatMat(0xf4ede0, { roughness: 0.76 });
  const sageTrim = flatMat(0x7d9b85, { roughness: 0.72 });
  const walnut = flatMat(0x6d4a31, { roughness: 0.84 });
  const stripePink = flatMat(0xdf8292, { roughness: 0.70 });
  const stripeWhite = flatMat(0xfefbf6, { roughness: 0.74 });

  // 车体木箱 + 推车把手
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.48, 1.05), creamWood);
  body.position.y = 0.52; cartGrp.add(body);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 1.10), sageTrim);
  trim.position.y = 0.76; cartGrp.add(trim);
  [-0.36, 0.36].forEach(hz => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.68, 6), walnut);
    handle.rotation.z = Math.PI / 2 - 0.18;
    handle.position.set(1.22, 0.62, hz);
    cartGrp.add(handle);
  });

  // 两侧八辐条古典大车轮
  const wheels = [];
  [-0.58, 0.58].forEach(wz => {
    const wh = new THREE.Group();
    wh.position.set(-0.22, 0.44, wz);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 7, 16), walnut);
    wh.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.10, 8), flatMat(0xd4a957, { metalness: 0.4 }));
    hub.rotation.x = Math.PI / 2; wh.add(hub);
    for (let sp = 0; sp < 8; sp++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.80, 0.028), walnut);
      spoke.rotation.z = (sp / 8) * Math.PI;
      wh.add(spoke);
    }
    cartGrp.add(wh);
    wheels.push(wh);
  });

  // 支撑立柱与 10 条粉白相间斜顶遮阳棚
  [[-0.86, -0.44], [0.86, -0.44], [-0.86, 0.44], [0.86, 0.44]].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.32, 6), creamWood);
    pole.position.set(px, 1.38, pz);
    cartGrp.add(pole);
  });
  for (let s = 0; s < 10; s++) {
    const sx = -0.90 + s * 0.20;
    const mat = s % 2 === 0 ? stripePink : stripeWhite;
    const slatF = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.055, 0.72), mat);
    slatF.position.set(sx, 2.08, 0.30); slatF.rotation.x = 0.28; cartGrp.add(slatF);
    const slatB = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.055, 0.72), mat);
    slatB.position.set(sx, 2.08, -0.30); slatB.rotation.x = -0.28; cartGrp.add(slatB);
  }
  root.add(tagInteractive(cartGrp, 'house'));

  // 6 只镀锌法式花桶满载郁金香/绣球/薰衣草/向日葵 + 铁艺巴黎街灯
  const floraGrp = new THREE.Group();
  const bucketMat = flatMat(0xb9c2c6, { roughness: 0.45, metalness: 0.32 });
  const palettes = [
    [0xf49bb0, 0xf9cbd6, 0xe46b89],
    [0x9ab8ea, 0xc7daf8, 0x7699d6],
    [0xf5cd6b, 0xfae3a3, 0xe6a83c],
    [0xb896da, 0xd8c3ef, 0x9773c2],
    [0xf4a683, 0xfbd0bc, 0xe47e56],
    [0xfef8f0, 0xf7dbe0, 0xe8b8c2]
  ];
  [
    [-0.78, 0.88, -0.18], [-0.15, 0.88, -0.18], [0.48, 0.88, -0.18],
    [-0.65, 0.88, 0.28], [0.00, 0.88, 0.28], [0.62, 0.88, 0.28]
  ].forEach(([fx, fy, fz], idx) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 8), bucketMat);
    b.position.set(fx - 0.15, fy + 0.08, fz + 0.05); floraGrp.add(b);
    const cl = makeLayeredBlossomCluster(palettes[idx], 7, 0.82);
    cl.position.set(fx - 0.15, fy + 0.28, fz + 0.05); floraGrp.add(cl);
  });

  // 街角古典铁艺路灯
  const ironMat = flatMat(0x2c3b38, { roughness: 0.45, metalness: 0.45 });
  const lampPost = new THREE.Group();
  lampPost.position.set(1.68, 0.10, -0.82);
  const lpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.45, 8), ironMat);
  lpBase.position.y = 0.22; lampPost.add(lpBase);
  const lpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.05, 8), ironMat);
  lpStem.position.y = 1.42; lampPost.add(lpStem);
  const lpBulb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    flatMat(0xfff0b8, { emissive: 0xffc65c, emissiveIntensity: 0.78 })
  );
  lpBulb.position.y = 2.52; lampPost.add(lpBulb);
  const lpCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 6), ironMat);
  lpCap.position.y = 2.70; lampPost.add(lpCap);
  floraGrp.add(lampPost);
  root.add(tagInteractive(floraGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        cartGrp.position.y = 0.10 + Math.sin(t * 1.4) * 0.012;
      }
    }
  };
}

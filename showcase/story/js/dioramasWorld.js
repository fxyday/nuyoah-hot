// ============================================================
// DIORAMAS WAVE 5 · 精雕 3D 立体微缩场景模块（25–30 册）
//   25 · painter_atelier 塞纳河畔画室阁楼（法式落地格窗阁楼 + 三角木画架油画 + 调色盘画笔筒 + 天竺葵）
//   26 · venice_canal    威尼斯拱桥水巷（经典三孔石拱桥 + 彩墙百叶窗水岸建筑 + 摇曳贡多拉 + 条纹木桩）
//   27 · nordic_aurora   北欧极光玻璃雪屋（测地线透明玻璃观星穹顶 + 室内暖火炉 + 驯鹿 + 流动极光幕）
//   28 · desert_oasis    丝路绿洲驼铃亭（圆顶马赛克风塔驿站 + 碧绿月牙绿洲池 + 多层棕榈树 + 商队骆驼）
//   29 · lantern_street  上元花灯古戏台（双层飞檐雕柱古戏台 + 8盏摇曳红金宫灯 + 石狮牌坊 + 糖画车）
//   30 · castle_clock    童话齿轮钟楼城堡（双尖塔石砌童话城堡 + 旋转时针分针金钟面 + 吊桥 + 飘动彩旗）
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

// ============================================================
// 25 · 塞纳河畔画室阁楼 (painter_atelier)
// ============================================================
export function buildPainterAtelierDiorama() {
  const root = new THREE.Group();

  // 人字拼橡木画室地板
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.14, 3.4),
    flatMat(0xc59a68, { roughness: 0.80 })
  );
  floor.position.y = 0.07; root.add(floor);

  // 法式折角敞开阁楼（象牙白护墙板 + 巨型弧形落地格窗 + 挂满微缩油画的艺术墙）
  const loftGrp = new THREE.Group();
  loftGrp.position.set(0, 0.14, -0.35);
  const wallCream = flatMat(0xf7f2e7, { roughness: 0.82 });
  const frameBlack = flatMat(0x2f363c, { roughness: 0.48, metalness: 0.35 });
  const glassSky = flatMat(0xd5eefc, { emissive: 0x9cd8fa, emissiveIntensity: 0.32, transparent: true, opacity: 0.78 });

  // 后墙与左侧画廊墙
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.05, 0.14), wallCream);
  backWall.position.set(0, 1.02, -1.05); loftGrp.add(backWall);
  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.05, 2.35), wallCream);
  sideWall.position.set(-1.68, 1.02, 0.08); loftGrp.add(sideWall);

  // 巨型法式工业风落地格窗
  const winPane = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.56, 0.08), glassSky);
  winPane.position.set(0.22, 1.08, -0.96); loftGrp.add(winPane);
  [-0.68, -0.08, 0.52, 1.12].forEach(gx => {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.58, 0.11), frameBlack);
    mull.position.set(gx, 1.08, -0.94); loftGrp.add(mull);
  });
  [0.32, 0.82, 1.32, 1.84].forEach(gy => {
    const trans = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.04, 0.11), frameBlack);
    trans.position.set(0.22, gy, -0.94); loftGrp.add(trans);
  });

  // 左侧画廊墙 3 幅色彩鲜明的小油画框
  const goldFrame = flatMat(0xdca952, { metalness: 0.45 });
  [
    [-1.58, 1.38, -0.45, 0xe87b58],
    [-1.58, 1.32, 0.35, 0x6ca9c9],
    [-1.58, 0.72, -0.05, 0xf2c55c]
  ].forEach(([px, py, pz, col]) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.62), goldFrame);
    fr.position.set(px, py, pz); loftGrp.add(fr);
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.52), flatMat(col));
    cv.position.set(px + 0.01, py, pz); loftGrp.add(cv);
  });
  root.add(tagInteractive(loftGrp, 'house'));

  // 中央三角木画架与七彩油画 + 调色盘画笔筒 + 窗台红天竺葵盆栽
  const easelGrp = new THREE.Group();
  easelGrp.position.set(0.18, 0.14, 0.32); easelGrp.rotation.y = -0.35;
  const oak = flatMat(0x885c36);
  [[-0.32, 0.78, 0.16, 0.18], [0.32, 0.78, 0.16, -0.18], [0, 0.78, -0.32, 0]].forEach(([lx, ly, lz, rz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.62, 6), oak);
    leg.position.set(lx, ly, lz); leg.rotation.z = rz;
    if (lz < 0) leg.rotation.x = 0.25;
    easelGrp.add(leg);
  });
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.74, 0.05), flatMat(0xfdfbf5));
  canvas.position.set(0, 1.04, 0.10); canvas.rotation.x = -0.14; easelGrp.add(canvas);
  // 画布上立体光影色块（日落海面印象派）
  [[-0.22, 1.18, 0.13, 0xf6c555, 0.36, 0.22], [0.18, 1.15, 0.13, 0xe87b68, 0.34, 0.24], [0, 0.86, 0.13, 0x5c9ab8, 0.78, 0.26]].forEach(([x, y, z, c, w, h]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), flatMat(c));
    p.position.set(x, y, z); p.rotation.x = -0.14; easelGrp.add(p);
  });

  // 颜料推车 + 木调色盘 + 彩色画笔束
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.48, 8), oak);
  stool.position.set(0.96, 0.24, 0.42); easelGrp.add(stool);
  const palette = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), flatMat(0xdcb888));
  palette.position.set(0.96, 0.50, 0.42); easelGrp.add(palette);
  const dots = [0xd94b43, 0xf2b938, 0x4b87c4, 0x5ea368, 0x9b6bc2];
  dots.forEach((c, idx) => {
    const a = (idx / dots.length) * Math.PI * 1.6;
    const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), flatMat(c));
    d.position.set(0.96 + Math.cos(a) * 0.13, 0.53, 0.42 + Math.sin(a) * 0.13);
    easelGrp.add(d);
  });
  root.add(tagInteractive(easelGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        palette.rotation.y = Math.sin(t * 0.9) * 0.25;
      }
    }
  };
}

// ============================================================
// 26 · 威尼斯拱桥水巷 (venice_canal)
// ============================================================
export function buildVeniceCanalDiorama() {
  const root = new THREE.Group();

  // 翠绿琉璃威尼斯运河水面
  const canal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.72, 0.06, 18),
    flatMat(0x52a6ab, { roughness: 0.20, metalness: 0.16 })
  );
  canal.position.y = 0.03; canal.userData.noShadow = true; root.add(canal);

  // 左右水岸彩色威尼斯联排小楼（赭黄/珊瑚粉/奶油白 + 百叶窗 + 红陶瓦）+ 中央白石拱桥
  const cityGrp = new THREE.Group();
  const stone = flatMat(0xefe9dd, { roughness: 0.80 });
  const roofTile = flatMat(0xc46045, { roughness: 0.78 });
  const shutterGreen = flatMat(0x4c7c69);

  // 两岸石砌码头
  [-1.92, 1.92].forEach(qx => {
    const quay = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.26, 3.65), stone);
    quay.position.set(qx, 0.15, -0.08); cityGrp.add(quay);
  });

  // 4 栋错落多彩水岸建筑
  [
    [-1.95, 0.28, -0.82, 1.15, 1.48, 1.18, 0xf2c879],
    [-1.92, 0.28, 0.58, 1.12, 1.16, 1.10, 0xe8988a],
    [1.92, 0.28, -0.78, 1.16, 1.56, 1.22, 0xf6e6c8],
    [1.95, 0.28, 0.62, 1.10, 1.22, 1.06, 0xdba072]
  ].forEach(([bx, by, bz, w, h, d, col]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flatMat(col));
    b.position.set(bx, by + h / 2, bz); cityGrp.add(b);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 0.46, 4), roofTile);
    rf.rotation.y = Math.PI / 4; rf.position.set(bx, by + h + 0.22, bz); cityGrp.add(rf);
    const faceX = bx < 0 ? bx + w / 2 + 0.02 : bx - w / 2 - 0.02;
    [0.45, 0.92].forEach(wy => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.20), shutterGreen);
      win.position.set(faceX, by + wy, bz - 0.22); cityGrp.add(win);
      const win2 = win.clone(); win2.position.z = bz + 0.22; cityGrp.add(win2);
    });
  });

  // 经典白石台阶拱桥（横跨运河）
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1;
    const x = u * 1.28;
    const y = 0.26 + (1 - u * u) * 0.62;
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.84), stone);
    step.position.set(x, y, -0.25); cityGrp.add(step);
    [-0.38, 0.38].forEach(rz => {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.06), stone);
      bal.position.set(x, y + 0.18, -0.25 + rz); cityGrp.add(bal);
    });
  }
  root.add(tagInteractive(cityGrp, 'house'));

  // 摇曳黑漆金饰贡多拉小舟 + 红白条纹系船木桩
  const gondGrp = new THREE.Group();
  const gondola = new THREE.Group();
  gondola.position.set(0, 0.12, 0.95);
  const hullMat = flatMat(0x232429, { roughness: 0.35, metalness: 0.25 });
  const gold = flatMat(0xe4b855, { metalness: 0.52 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 1.48), hullMat);
  body.position.y = 0.08; gondola.add(body);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), gold);
  bow.position.set(0, 0.28, 0.78); bow.rotation.x = 0.45; gondola.add(bow);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.42), flatMat(0xc43c44));
  seat.position.set(0, 0.18, 0); gondola.add(seat);
  gondGrp.add(gondola);

  // 红白条纹系船木桩
  [[-1.08, 0.55], [1.08, 1.12]].forEach(([px, pz]) => {
    for (let s = 0; s < 4; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.18, 8), flatMat(s % 2 ? 0xfaf7f2 : 0xc8433b));
      seg.position.set(px, 0.14 + s * 0.18, pz); gondGrp.add(seg);
    }
  });
  root.add(tagInteractive(gondGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        gondola.position.z = 0.75 + Math.sin(t * 0.7) * 0.45;
        gondola.position.y = 0.10 + Math.sin(t * 2.1) * 0.032;
        gondola.rotation.z = Math.sin(t * 1.6) * 0.06;
      }
    }
  };
}

// ============================================================
// 27 · 北欧极光玻璃雪屋 (nordic_aurora)
// ============================================================
export function buildNordicAuroraDiorama() {
  const root = new THREE.Group();

  const snow = new THREE.Mesh(
    new THREE.CylinderGeometry(2.54, 2.70, 0.16, 16),
    flatMat(0xedf4fb, { roughness: 0.85 })
  );
  snow.position.y = 0.08; root.add(snow);

  // 测地线透明玻璃观星穹顶 + 室内暖橘火炉与地毯 + 木拱入口
  const domeGrp = new THREE.Group();
  domeGrp.position.set(-0.22, 0.16, -0.10);

  const ringBase = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.32, 0.24, 12), flatMat(0x7c5838));
  ringBase.position.y = 0.12; domeGrp.add(ringBase);

  const glassDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.18, 1),
    flatMat(0xc9ecff, { transparent: true, opacity: 0.38, roughness: 0.12, metalness: 0.18 })
  );
  glassDome.scale.set(1, 0.92, 1);
  glassDome.position.y = 0.42; domeGrp.add(glassDome);

  // 金属测地线框架（Wireframe 线框穹架！）
  const wireDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.20, 1),
    new THREE.MeshStandardMaterial({ color: 0xe2c07a, wireframe: true, roughness: 0.35, metalness: 0.5 })
  );
  wireDome.scale.set(1, 0.92, 1);
  wireDome.position.y = 0.42; domeGrp.add(wireDome);

  // 穹顶内部暖光床铺与小火炉
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.64), flatMat(0xf5e8d4));
  bed.position.set(-0.22, 0.34, -0.18); domeGrp.add(bed);
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.38, 8), flatMat(0x3a3e44));
  stove.position.set(0.45, 0.42, 0.12); domeGrp.add(stove);
  const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), flatMat(0xffbe48, { emissive: 0xff8224, emissiveIntensity: 0.95 }));
  ember.position.set(0.45, 0.46, 0.24); domeGrp.add(ember);
  root.add(tagInteractive(domeGrp, 'house'));

  // 庭院立体北欧小驯鹿 + 雪松 + 空中三层流动青紫极光幕
  const deerGrp = new THREE.Group();
  const deer = new THREE.Group();
  deer.position.set(1.42, 0.16, 0.65); deer.rotation.y = -0.65;
  const fur = flatMat(0x9a6d48), antlerMat = flatMat(0xe6d6bc);
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.54), fur); dBody.position.y = 0.44; deer.add(dBody);
  const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.34, 6), fur);
  dNeck.position.set(0, 0.66, 0.22); dNeck.rotation.x = 0.32; deer.add(dNeck);
  const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.26), fur); dHead.position.set(0, 0.80, 0.32); deer.add(dHead);
  [[-0.09, 0.18], [0.09, 0.18], [-0.09, -0.18], [0.09, -0.18]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.36, 5), fur);
    leg.position.set(lx, 0.18, lz); deer.add(leg);
  });
  [-0.07, 0.07].forEach(ax => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.34, 5), antlerMat);
    ant.position.set(ax, 0.98, 0.26); ant.rotation.z = ax > 0 ? -0.38 : 0.38; deer.add(ant);
  });
  deerGrp.add(deer);
  root.add(tagInteractive(deerGrp, 'garden'));

  const ribbons = [];
  [0x4ef2b8, 0x67d0ff, 0xb87ef5].forEach((col, i) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.95 + i * 0.16, 0.14, 6, 18, Math.PI * 0.85),
      flatMat(col, { emissive: col, emissiveIntensity: 0.65, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    r.position.set(0, 1.95 + i * 0.26, -0.85);
    r.rotation.set(0.25, 0.2, Math.PI * 0.08);
    r.userData.noShadow = true;
    root.add(r);
    ribbons.push({ mesh: r, phase: i * 1.4 });
  });

  return {
    root,
    animRefs: {
      onTick(t) {
        ribbons.forEach(r => {
          r.mesh.rotation.z = Math.PI * 0.08 + Math.sin(t * 0.8 + r.phase) * 0.14;
          r.mesh.material.opacity = 0.26 + Math.sin(t * 1.5 + r.phase) * 0.14;
        });
        ember.scale.setScalar(0.9 + Math.sin(t * 10) * 0.12);
      }
    }
  };
}

// ============================================================
// 28 · 丝路绿洲驼铃亭 (desert_oasis)
// ============================================================
export function buildDesertOasisDiorama() {
  const root = new THREE.Group();

  // 暖金沙丘底盘 + 碧玉月牙绿洲湖
  const dunes = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.72, 0.16, 16),
    flatMat(0xebd09e, { roughness: 0.92 })
  );
  dunes.position.y = 0.08; root.add(dunes);

  const oasisPool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.02, 0.05, 14),
    flatMat(0x4cb5ad, { roughness: 0.18, metalness: 0.14 })
  );
  oasisPool.scale.set(1.25, 1, 0.78);
  oasisPool.position.set(0.55, 0.16, 0.72); oasisPool.userData.noShadow = true; root.add(oasisPool);

  // 丝路白泥圆顶驿站 + 孔雀蓝马赛克穹顶 + 彩织商队帐篷
  const postGrp = new THREE.Group();
  postGrp.position.set(-0.68, 0.16, -0.42);
  const adobe = flatMat(0xf4e4c4, { roughness: 0.86 });
  const mosaicTeal = flatMat(0x3a8c94, { roughness: 0.42, metalness: 0.18 });
  const goldFin = flatMat(0xe5ba54, { metalness: 0.55 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.02, 1.32), adobe);
  hall.position.y = 0.51; postGrp.add(hall);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), mosaicTeal);
  dome.position.y = 1.02; postGrp.add(dome);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), goldFin);
  spire.position.y = 1.82; postGrp.add(spire);
  // 尖拱门洞
  const arch = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.12), flatMat(0x523726));
  arch.position.set(0, 0.32, 0.64); postGrp.add(arch);
  // 侧面圆塔
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.48, 10), adobe);
  tower.position.set(-0.88, 0.74, -0.22); postGrp.add(tower);
  const tDome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), mosaicTeal);
  tDome.position.set(-0.88, 1.50, -0.22); postGrp.add(tDome);
  root.add(tagInteractive(postGrp, 'house'));

  // 3 株多层羽叶椰枣棕榈树 + 双峰丝路小骆驼
  const oasisGrp = new THREE.Group();
  const palmTrunk = flatMat(0x8e643e), palmLeaf = flatMat(0x558e4c);
  [[1.48, -0.45, 1.85], [1.75, 0.38, 1.48], [-1.58, 0.82, 1.62]].forEach(([px, pz, ph], idx) => {
    const palm = new THREE.Group();
    palm.position.set(px, 0.16, pz);
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.075 - s * 0.008, 0.09 - s * 0.008, ph / 5, 6), palmTrunk);
      seg.position.set(s * 0.04, (s + 0.5) * (ph / 5), 0);
      seg.rotation.z = -0.06 * s;
      palm.add(seg);
    }
    const crown = new THREE.Group();
    crown.position.set(0.18, ph, 0);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.18), palmLeaf);
      frond.position.set(Math.cos(a) * 0.32, -0.04, Math.sin(a) * 0.32);
      frond.rotation.y = -a; frond.rotation.z = -0.35;
      crown.add(frond);
    }
    palm.add(crown);
    palm.rotation.y = idx * 1.4;
    oasisGrp.add(palm);
  });

  // 立体双峰骆驼与红毯鞍垫
  const camel = new THREE.Group();
  camel.position.set(-0.55, 0.16, 1.05); camel.rotation.y = 0.62;
  const sandFur = flatMat(0xc9965c);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.62), sandFur); cBody.position.y = 0.52; camel.add(cBody);
  [-0.14, 0.14].forEach(hz => {
    const hump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), sandFur);
    hump.position.set(0, 0.72, hz); camel.add(hump);
  });
  const rug = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), flatMat(0xc9483e));
  rug.position.y = 0.66; camel.add(rug);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.42, 6), sandFur);
  neck.position.set(0, 0.74, 0.38); neck.rotation.x = 0.42; camel.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.24), sandFur);
  head.position.set(0, 0.92, 0.52); camel.add(head);
  [[-0.10, 0.22], [0.10, 0.22], [-0.10, -0.22], [0.10, -0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.44, 5), sandFur);
    leg.position.set(lx, 0.22, lz); camel.add(leg);
  });
  oasisGrp.add(camel);
  root.add(tagInteractive(oasisGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        camel.rotation.z = Math.sin(t * 1.5) * 0.04;
      }
    }
  };
}

// ============================================================
// 29 · 上元花灯古戏台 (lantern_street)
// ============================================================
export function buildLanternStreetDiorama() {
  const root = new THREE.Group();

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.70, 0.12, 16),
    flatMat(0xd4ccc0, { roughness: 0.90 })
  );
  plaza.position.y = 0.06; root.add(plaza);

  // 双层飞檐雕柱中式古戏台（青石须弥座 + 朱漆四柱 + 重檐琉璃金瓦顶 + 金字匾额）
  const stageGrp = new THREE.Group();
  stageGrp.position.set(0, 0.12, -0.25);
  const vermilion = flatMat(0xb8362c, { roughness: 0.56 });
  const glazeGold = flatMat(0xdca03a, { roughness: 0.40, metalness: 0.28 });
  const stone = flatMat(0xbcb5a8);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.42, 1.92), stone);
  plinth.position.y = 0.21; stageGrp.add(plinth);
  [[-1.02, -0.78], [1.02, -0.78], [-1.02, 0.78], [1.02, 0.78]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 1.28, 8), vermilion);
    col.position.set(px, 1.06, pz); stageGrp.add(col);
  });
  // 背景木屏风与金匾
  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.12, 0.08), flatMat(0x5b2822));
  screen.position.set(0, 0.98, -0.68); stageGrp.add(screen);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.08), glazeGold);
  plaque.position.set(0, 1.54, 0.82); stageGrp.add(plaque);

  // 重檐琉璃瓦屋顶
  const eave1 = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.14, 2.34), glazeGold);
  eave1.position.y = 1.72; stageGrp.add(eave1);
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.44, 1.44), vermilion);
  tier2.position.y = 2.00; stageGrp.add(tier2);
  const roofTop = new THREE.Mesh(new THREE.ConeGeometry(1.62, 0.78, 4), glazeGold);
  roofTop.rotation.y = Math.PI / 4; roofTop.scale.set(1.22, 1, 0.96);
  roofTop.position.y = 2.58; stageGrp.add(roofTop);
  root.add(tagInteractive(stageGrp, 'house'));

  // 8 盏摇曳红金宫灯 + 前庭石灯杆与糖画小木车
  const lanternsGrp = new THREE.Group();
  const lanterns = [];
  const lanRed = flatMat(0xe84235, { emissive: 0xd93025, emissiveIntensity: 0.75 });
  const lanPos = [
    [-1.32, 1.66, 1.06], [-0.45, 1.66, 1.06], [0.45, 1.66, 1.06], [1.32, 1.66, 1.06],
    [-1.32, 1.66, -1.06], [1.32, 1.66, -1.06], [-1.72, 1.18, 0.78], [1.72, 1.18, 0.78]
  ];
  lanPos.forEach(([lx, ly, lz], idx) => {
    const pv = new THREE.Group();
    pv.position.set(lx, ly, lz);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lanRed);
    orb.scale.set(1, 1.25, 1); orb.position.y = -0.20; pv.add(orb);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), glazeGold);
    cap.position.y = -0.05; pv.add(cap);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), glazeGold);
    tassel.position.y = -0.42; pv.add(tassel);
    lanternsGrp.add(pv);
    lanterns.push({ pv, phase: idx * 0.85 });
  });
  // 两根立杆
  [-1.72, 1.72].forEach(px => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.18, 6), vermilion);
    p.position.set(px, 0.68, 0.78); lanternsGrp.add(p);
  });
  root.add(tagInteractive(lanternsGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lanterns.forEach(l => {
          l.pv.rotation.z = Math.sin(t * 2.2 + l.phase) * 0.14;
        });
      }
    }
  };
}

// ============================================================
// 30 · 童话齿轮钟楼城堡 (castle_clock)
// ============================================================
export function buildCastleClockDiorama() {
  const root = new THREE.Group();

  // 护城河碧水与绿草城堡岛
  const moat = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.72, 0.06, 18),
    flatMat(0x69b2cf, { roughness: 0.22, metalness: 0.14 })
  );
  moat.position.y = 0.03; moat.userData.noShadow = true; root.add(moat);

  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 2.15, 0.18, 12),
    flatMat(0x8bb569, { roughness: 0.88 })
  );
  island.position.set(0, 0.12, -0.15); root.add(island);

  // 石砌童话主城堡 + 中央高耸大钟楼（转动时针分针与裸露金齿轮）+ 左右尖塔与飘动彩旗
  const castleGrp = new THREE.Group();
  castleGrp.position.set(0, 0.20, -0.25);

  const stoneCream = flatMat(0xf2ead9, { roughness: 0.82 });
  const roofRoyal = flatMat(0x4b6894, { roughness: 0.64 });
  const goldMat = flatMat(0xe5ba52, { roughness: 0.30, metalness: 0.56 });
  const flagRed = flatMat(0xd9534f, { side: THREE.DoubleSide });

  // 城墙主体与城垛
  const keep = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.08, 1.38), stoneCream);
  keep.position.y = 0.54; castleGrp.add(keep);
  for (let i = -3; i <= 3; i++) {
    const mer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), stoneCream);
    mer.position.set(i * 0.30, 1.16, 0.64); castleGrp.add(mer);
  }

  // 中央高耸钟楼
  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.12, 0.96), stoneCream);
  clockTower.position.set(0, 1.06, -0.10); castleGrp.add(clockTower);
  const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.08, 6), roofRoyal);
  mainSpire.position.set(0, 2.66, -0.10); castleGrp.add(mainSpire);

  // 正面雕花金边大钟面 + 匀速旋转的时针与分针
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 16), goldMat);
  dialRing.position.set(0, 1.66, 0.40); castleGrp.add(dialRing);
  const dialFace = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 16), flatMat(0xfffdf8));
  dialFace.rotation.x = Math.PI / 2; dialFace.position.set(0, 1.66, 0.39); castleGrp.add(dialFace);

  const minPivot = new THREE.Group(); minPivot.position.set(0, 1.66, 0.43);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.26, 0.02), flatMat(0x282930));
  minHand.position.y = 0.11; minPivot.add(minHand); castleGrp.add(minPivot);

  const hrPivot = new THREE.Group(); hrPivot.position.set(0, 1.66, 0.44);
  const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.18, 0.02), flatMat(0xc4483a));
  hrHand.position.y = 0.07; hrPivot.add(hrHand); castleGrp.add(hrPivot);

  // 左右双圆尖塔与飘扬红三角旗
  const flags = [];
  [[-1.12, 0.45, 1.56], [1.12, 0.45, 1.56]].forEach(([tx, tz, th], idx) => {
    const tCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, th, 10), stoneCream);
    tCyl.position.set(tx, th / 2, tz); castleGrp.add(tCyl);
    const tCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.78, 10), roofRoyal);
    tCone.position.set(tx, th + 0.38, tz); castleGrp.add(tCone);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 5), goldMat);
    pole.position.set(tx, th + 0.92, tz); castleGrp.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.16), flagRed);
    fl.position.set(tx + 0.15, th + 1.02, tz); castleGrp.add(fl);
    flags.push({ mesh: fl, phase: idx * 1.5 });
  });

  // 城堡拱门与护城河吊桥
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.12), flatMat(0x5c3c22));
  gate.position.set(0, 0.32, 0.70); castleGrp.add(gate);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 1.25), flatMat(0x8e623c));
  bridge.position.set(0, 0.02, 1.32); castleGrp.add(bridge);
  root.add(tagInteractive(castleGrp, 'house'));

  // 城堡外侧两个旋转金色童话齿轮装饰
  const gearsGrp = new THREE.Group();
  const gearA = new THREE.Group(); gearA.position.set(-1.35, 0.85, -0.45);
  const gRimA = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 6, 12), goldMat); gearA.add(gRimA);
  for (let t = 0; t < 8; t++) {
    const a = (t / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.06), goldMat);
    tooth.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0); tooth.rotation.z = a; gearA.add(tooth);
  }
  gearsGrp.add(gearA);

  const gearB = gearA.clone(); gearB.scale.setScalar(0.72);
  gearB.position.set(1.35, 0.92, -0.45);
  gearsGrp.add(gearB);
  root.add(tagInteractive(gearsGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        minPivot.rotation.z = -t * 1.2;
        hrPivot.rotation.z = -t * 0.12;
        gearA.rotation.z = t * 0.85;
        gearB.rotation.z = -t * 1.18;
        flags.forEach(f => { f.mesh.rotation.y = Math.sin(t * 3.8 + f.phase) * 0.35; });
      }
    }
  };
}

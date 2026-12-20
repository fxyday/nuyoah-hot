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
// 25 · 塞纳河畔画室阁楼 (painter_atelier) — 1:1 复刻 cover-book-25.jpg！
// ============================================================
export function buildPainterAtelierDiorama() {
  const root = new THREE.Group();

  // 1:1 还原封面 45° 斜角切边橡木拼板地板（严守书页安全边界）
  const studio = new THREE.Group();
  studio.rotation.y = Math.PI / 4; // 与封面一致的优雅 45° 转角阁楼构图！

  const oakLight = flatMat(0xdcb482, { roughness: 0.78 });
  const oakMid = flatMat(0xcfa36f, { roughness: 0.80 });
  const wallCream = flatMat(0xf8f3e8, { roughness: 0.82 });
  const ironSlate = flatMat(0x424a52, { roughness: 0.45, metalness: 0.35 });
  const glassSky = flatMat(0xdff2fc, { emissive: 0xb6e2fa, emissiveIntensity: 0.25, transparent: true, opacity: 0.55 });
  const woodDark = flatMat(0x8c5e38, { roughness: 0.80 });

  // 逐条拼接木地板（8 根浅暖色差橡木条）
  for (let i = 0; i < 8; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 0.28), i % 2 ? oakLight : oakMid);
    plank.position.set(0, 0.04, -1.02 + i * 0.29);
    studio.add(plank);
  }

  // 两面带斜切阁楼顶角的象牙白墙（复刻封面转角斜顶轮廓）
  const loftGrp = new THREE.Group();
  // 左墙（画廊墙）
  const wL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.72, 2.38), wallCream);
  wL.position.set(-1.18, 0.90, 0); loftGrp.add(wL);
  const slopeL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.55, 1.42), wallCream);
  slopeL.position.set(-1.18, 1.88, -0.35); slopeL.rotation.x = 0.24; loftGrp.add(slopeL);

  // 右墙（双扇落地法式格窗墙，中间留空装窗！）
  const wRTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.24, 0.10), wallCream);
  wRTop.position.set(0, 1.66, -1.18); loftGrp.add(wRTop);
  const wRBot = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.44, 0.10), wallCream);
  wRBot.position.set(0, 0.26, -1.18); loftGrp.add(wRBot);
  [-1.12, 0, 1.12].forEach(px => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.72, 0.10), wallCream);
    pil.position.set(px, 0.90, -1.18); loftGrp.add(pil);
  });

  // 两扇法式格窗（含横竖细铁条 + 微微向外推开的小气窗 + 窗台小绿植！）
  [-0.56, 0.56].forEach(wx => {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.10, 0.03), glassSky);
    pane.position.set(wx, 1.00, -1.18); loftGrp.add(pane);
    for (let v = -2; v <= 2; v++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.12, 0.05), ironSlate);
      m.position.set(wx + v * 0.22, 1.00, -1.17); loftGrp.add(m);
    }
    for (let h = -2; h <= 2; h++) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.025, 0.05), ironSlate);
      tr.position.set(wx, 1.00 + h * 0.26, -1.17); loftGrp.add(tr);
    }
    // 微微推开的小窗扇
    const casement = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.03), ironSlate);
    casement.position.set(wx, 0.86, -1.06); casement.rotation.x = -0.28; loftGrp.add(casement);
  });
  // 窗台小陶盆绿植
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 7), flatMat(0xc46e48));
  pot.position.set(0.92, 0.55, -1.04); loftGrp.add(pot);
  const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), flatMat(0x5c9655));
  plant.scale.set(0.9, 1.35, 0.9); plant.position.set(0.92, 0.70, -1.04); loftGrp.add(plant);

  // 左侧画廊墙 6 幅错落大小木框画 + 地上靠墙白画框 + 角落纸卷与木收纳箱
  const frameWood = flatMat(0x9a6b3e);
  [
    [-1.11, 1.28, -0.52, 0.36, 0.46, 0x67a3ba],
    [-1.11, 1.36, 0.02, 0.38, 0.30, 0xf2bf55],
    [-1.11, 0.92, -0.58, 0.30, 0.34, 0xe87b64],
    [-1.11, 0.88, -0.02, 0.28, 0.26, 0x7cb088],
    [-1.11, 1.04, 0.52, 0.36, 0.42, 0xe3966e],
    [-1.11, 1.46, 0.50, 0.22, 0.22, 0xb896d6]
  ].forEach(([px, py, pz, w, h, col]) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, w), frameWood);
    fr.position.set(px, py, pz); loftGrp.add(fr);
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.07, w - 0.07), flatMat(col));
    cv.position.set(px + 0.01, py, pz); loftGrp.add(cv);
  });
  // 靠墙斜放两幅空白画框与角落画纸卷
  [0.72, 0.96].forEach((kz, i) => {
    const lean = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46 - i * 0.12, 0.36 - i * 0.08), flatMat(0xf4ead8));
    lean.position.set(-1.02 + i * 0.08, 0.28 - i * 0.05, kz); lean.rotation.z = -0.14; loftGrp.add(lean);
  });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.34), flatMat(0xb68652));
  crate.position.set(-0.78, 0.25, -0.78); loftGrp.add(crate);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 8), flatMat(0xf7efe0));
  roll.position.set(-1.02, 0.44, -0.96); roll.rotation.z = -0.08; loftGrp.add(roll);
  studio.add(tagInteractive(loftGrp, 'house'));

  // 左侧 H 型木画架（带多层色块日落印象派画布）+ 窗前画桌（调色盘、画笔筒、圆木凳）
  const propsGrp = new THREE.Group();
  const easel = new THREE.Group();
  easel.position.set(-0.56, 0.08, 0.35); easel.rotation.y = 0.75;
  [[-0.22, 0.62, 0.08, 0.12], [0.22, 0.62, 0.08, -0.12], [0, 0.60, -0.24, 0]].forEach(([lx, ly, lz, rz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.32, 0.045), woodDark);
    leg.position.set(lx, ly, lz); leg.rotation.z = rz;
    if (lz < 0) leg.rotation.x = 0.26;
    easel.add(leg);
  });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.12), woodDark);
  tray.position.set(0, 0.56, 0.12); easel.add(tray);
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.04), flatMat(0xfdfbf5));
  canvas.position.set(0, 0.88, 0.09); canvas.rotation.x = -0.12; easel.add(canvas);
  // 印象派日落山海画布多层色块
  [
    [0, 1.08, 0.115, 0xf6c964, 0.60, 0.18],
    [0, 0.90, 0.115, 0xee8a68, 0.60, 0.18],
    [0, 0.72, 0.115, 0x4f8cb8, 0.60, 0.20],
    [0, 0.96, 0.122, 0xfff0a6, 0.18, 0.16]
  ].forEach(([x, y, z, c, w, h]) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.015), flatMat(c));
    patch.position.set(x, y, z); patch.rotation.x = -0.12; easel.add(patch);
  });
  propsGrp.add(easel);

  // 窗前长木工作台 + 调色盘 + 画笔筒 + 圆木凳
  const desk = new THREE.Group();
  desk.position.set(0.46, 0.08, -0.58);
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.56), oakMid);
  dTop.position.y = 0.48; desk.add(dTop);
  [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.05), woodDark);
    leg.position.set(lx, 0.24, lz); desk.add(leg);
  });
  const palette = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.024, 12), flatMat(0xe5c496));
  palette.scale.set(1.15, 1, 0.85); palette.position.set(-0.08, 0.525, 0.04); desk.add(palette);
  [0xd94b43, 0xf2b938, 0x4b87c4, 0x5ea368, 0xb075c9].forEach((c, idx) => {
    const a = (idx / 5) * Math.PI * 1.5;
    const dot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), flatMat(c));
    dot.position.set(-0.08 + Math.cos(a) * 0.12, 0.55, 0.04 + Math.sin(a) * 0.10); desk.add(dot);
  });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.15, 8), flatMat(0xd4a472));
  cup.position.set(-0.34, 0.58, -0.14); desk.add(cup);
  [[-0.02, 0.16], [0.02, -0.18], [0, 0.04]].forEach(([bx, rz], idx) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.26, 5), flatMat(idx === 1 ? 0x5288b8 : 0xc46042));
    br.position.set(-0.34 + bx, 0.68, -0.14); br.rotation.z = rz; desk.add(br);
  });
  propsGrp.add(desk);

  // 三腿小圆木凳
  const stool = new THREE.Group();
  stool.position.set(0.32, 0.08, 0.10);
  const sTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 10), oakMid);
  sTop.position.y = 0.34; stool.add(sTop);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.35, 6), woodDark);
    leg.position.set(Math.cos(a) * 0.10, 0.17, Math.sin(a) * 0.10);
    leg.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14);
    stool.add(leg);
  }
  propsGrp.add(stool);
  studio.add(tagInteractive(propsGrp, 'garden'));
  root.add(studio);

  return {
    root,
    animRefs: {
      onTick(t) {
        palette.rotation.y = Math.sin(t * 0.85) * 0.22;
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
  const hullMat = flatMat(0x52392d, { roughness: 0.38, metalness: 0.20 });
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
// 27 · 北欧极光玻璃雪屋 (nordic_aurora) — 1:1 复刻 cover-book-27.jpg！
// 彻底淘汰旧版方块棕鹿与越界大白盘：精雕 16 零件象牙白多面体驯鹿 + 4 棵冰绿雪松 + 金框拱门穹顶！
// ============================================================
function buildSculptedArcticReindeer() {
  const g = new THREE.Group();
  const ivoryFur = flatMat(0xf1e7d5, { roughness: 0.78 });
  const creamChest = flatMat(0xfaf5eb, { roughness: 0.80 });
  const antlerBrown = flatMat(0x9d7a58, { roughness: 0.76 });
  const hoofBrown = flatMat(0x6b513d, { roughness: 0.82 });

  // 优雅多面体躯干（流线肩背与圆润臀部）
  const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), ivoryFur);
  torso.scale.set(0.86, 0.92, 1.58); torso.position.set(0, 0.56, 0); g.add(torso);
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), creamChest);
  chest.scale.set(0.95, 1.05, 0.92); chest.position.set(0, 0.62, 0.24); g.add(chest);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 5), creamChest);
  tail.rotation.x = -0.8; tail.position.set(0, 0.64, -0.36); g.add(tail);

  // 修长微曲颈部 + 精致锥形头吻 + 双耳
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.135, 0.36, 7), ivoryFur);
  neck.position.set(0, 0.80, 0.30); neck.rotation.x = 0.28; g.add(neck);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 1), ivoryFur);
  head.scale.set(0.82, 0.85, 1.38); head.position.set(0, 0.96, 0.42); g.add(head);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 6), antlerBrown);
  snout.rotation.x = Math.PI / 2; snout.position.set(0, 0.93, 0.56); g.add(snout);

  [-0.085, 0.085].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 4), ivoryFur);
    ear.position.set(ex, 1.03, 0.36); ear.rotation.z = ex > 0 ? -0.68 : 0.68; g.add(ear);
    // 多分叉优雅鹿角（主干 + 前叉 + 顶叉！）
    const mainAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.020, 0.36, 5), antlerBrown);
    mainAnt.position.set(ex * 1.1, 1.18, 0.38); mainAnt.rotation.set(-0.22, 0, ex > 0 ? -0.34 : 0.34); g.add(mainAnt);
    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.013, 0.18, 4), antlerBrown);
    tine1.position.set(ex * 1.4, 1.24, 0.46); tine1.rotation.set(0.45, 0, ex > 0 ? -0.55 : 0.55); g.add(tine1);
    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.15, 4), antlerBrown);
    tine2.position.set(ex * 1.6, 1.34, 0.34); tine2.rotation.set(-0.4, 0, ex > 0 ? -0.25 : 0.25); g.add(tine2);
  });

  // 4 条修长渐缩四肢与小蹄子
  [[-0.10, 0.22], [0.10, 0.22], [-0.10, -0.22], [0.10, -0.22]].forEach(([lx, lz]) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.030, 0.24, 6), ivoryFur);
    upper.position.set(lx, 0.34, lz); g.add(upper);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.24, 6), ivoryFur);
    lower.position.set(lx, 0.14, lz); g.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.05, 6), hoofBrown);
    hoof.position.set(lx, 0.025, lz); g.add(hoof);
  });
  return g;
}

export function buildNordicAuroraDiorama() {
  const root = new THREE.Group();

  // 1:1 复刻封面左右切面低多边形雪丘（严守书页边界，绝不越界！）
  const snowWhite = flatMat(0xf4f8fc, { roughness: 0.78 });
  const snowIce = flatMat(0xdcebf7, { roughness: 0.72 });
  const moundL = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 0.16, 7), snowIce);
  moundL.position.set(-1.38, 0.08, 0.08); root.add(moundL);
  const moundR = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.42, 0.16, 7), snowWhite);
  moundR.position.set(1.28, 0.08, 0.02); root.add(moundR);
  const centerSnow = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.42, 0.12, 10), snowWhite);
  centerSnow.position.set(-0.08, 0.06, -0.05); root.add(centerSnow);

  // 中央金色测地线透明玻璃雪屋 + 金边暖光小拱门 + 室内暖琥珀吊灯
  const domeGrp = new THREE.Group();
  domeGrp.position.set(-0.18, 0.12, -0.05);
  const goldMat = flatMat(0xdcb262, { roughness: 0.34, metalness: 0.52 });

  const glassDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    flatMat(0xd6f0ff, { transparent: true, opacity: 0.36, roughness: 0.12, metalness: 0.16 })
  );
  glassDome.scale.set(1, 0.88, 1); glassDome.position.y = 0.24; domeGrp.add(glassDome);

  const wireDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.94, 1),
    new THREE.MeshStandardMaterial({ color: 0xdcb262, wireframe: true, roughness: 0.32, metalness: 0.55 })
  );
  wireDome.scale.set(1, 0.88, 1); wireDome.position.y = 0.24; domeGrp.add(wireDome);

  // 正面金边拱门入口与室内暖光灯笼
  const porch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.50, 0.42), snowWhite);
  porch.position.set(0.28, 0.25, 0.72); porch.rotation.y = 0.38; domeGrp.add(porch);
  const porchGold = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.45), flatMat(0xffe194, { emissive: 0xffad3b, emissiveIntensity: 0.82 }));
  porchGold.position.set(0.28, 0.22, 0.72); porchGold.rotation.y = 0.38; domeGrp.add(porchGold);

  const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), flatMat(0xffe18a, { emissive: 0xffa634, emissiveIntensity: 0.96 }));
  ember.position.set(0, 0.46, 0); domeGrp.add(ember);
  root.add(tagInteractive(domeGrp, 'house'));

  // 1:1 复刻象牙白雕塑北欧驯鹿 + 4 棵冰绿覆雪松树
  const natureGrp = new THREE.Group();
  const deer = buildSculptedArcticReindeer();
  deer.position.set(1.06, 0.16, 0.36); deer.rotation.y = -0.78;
  natureGrp.add(deer);

  const pineMint = flatMat(0x7aa89e, { roughness: 0.78 });
  [
    [-1.72, 0.16, 0.38, 0.88], [-1.22, 0.16, 0.68, 0.62],
    [1.62, 0.16, -0.58, 0.84], [1.96, 0.16, -0.18, 0.60]
  ].forEach(([px, py, pz, s]) => {
    const p = new THREE.Group(); p.position.set(px, py, pz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.08 * s, 0.26 * s, 6), flatMat(0x88603f));
    tr.position.y = 0.13 * s; p.add(tr);
    [0.38, 0.70, 0.98].forEach((cy, lvl) => {
      const r = (0.42 - lvl * 0.10) * s;
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, 0.42 * s, 6), pineMint);
      c.position.y = cy * s; p.add(c);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.84, 0.20 * s, 6), snowWhite);
      cap.position.y = (cy + 0.13) * s; p.add(cap);
    });
    natureGrp.add(p);
  });
  root.add(tagInteractive(natureGrp, 'garden'));

  // 双层波浪丝带状青绿与淡紫极光幕（紧凑拱跨穹顶上方）
  const ribbons = [];
  [0x63e8be, 0x9b72d6].forEach((col, i) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.58 + i * 0.14, 0.12, 6, 20, Math.PI * 0.82),
      flatMat(col, { emissive: col, emissiveIntensity: 0.45, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    r.position.set(0, 1.56 + i * 0.16, -0.72);
    r.rotation.set(0.20, 0.15, Math.PI * 0.09);
    r.userData.noShadow = true;
    root.add(r);
    ribbons.push({ mesh: r, phase: i * 1.5 });
  });

  return {
    root,
    animRefs: {
      onTick(t) {
        ribbons.forEach(r => {
          r.mesh.rotation.z = Math.PI * 0.09 + Math.sin(t * 0.8 + r.phase) * 0.10;
          r.mesh.material.opacity = 0.34 + Math.sin(t * 1.4 + r.phase) * 0.10;
        });
        ember.scale.setScalar(0.92 + Math.sin(t * 9) * 0.10);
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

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
import { mkMesh, buildFoldedTerrain, buildFacetedArch, buildGablePrism, buildLayeredPine, buildDetailWindow } from './papercraftHelpers.js';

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
// 26 · 威尼斯拱桥水巷 (venice_canal) — 1:1 对齐 cover-book-26.jpg
// ============================================================
export function buildVeniceCanalDiorama() {
  const root = new THREE.Group();

  // 1. 宽展折面翡翠绿威尼斯大运河水面
  const canal = buildFoldedTerrain(5.1, 2.75, 0x529b8e, 0.06, 12, 8, 26);
  canal.position.y = 0.02;
  root.add(canal);

  // 2. 两岸暖白石砌码头 + 6 栋错落威尼斯彩色联排小楼（赭黄 / 珊瑚陶红 / 奶油杏 + 绿百叶窗 + 红陶瓦四坡顶 + 阳台）
  const cityGrp = new THREE.Group();
  const stone = flatMat(0xeae1cf, { roughness: 0.84 });
  const stoneShade = flatMat(0xd6cbb6, { roughness: 0.86 });
  const roofTile = flatMat(0xc86a48, { roughness: 0.78 });
  const shutterG = flatMat(0x4c7666);

  // 左右石砌堤岸
  cityGrp.add(mkMesh(new THREE.BoxGeometry(1.52, 0.28, 2.66), stone, { p: [-1.72, 0.16, 0.02] }));
  cityGrp.add(mkMesh(new THREE.BoxGeometry(1.52, 0.28, 2.66), stone, { p: [1.72, 0.16, 0.02] }));
  // 岸边小木船阶
  cityGrp.add(mkMesh(new THREE.BoxGeometry(0.42, 0.10, 0.24), flatMat(0x9a6d44), { p: [-0.94, 0.14, 0.82] }));

  const houses = [
    { x: -1.86, z: -0.78, w: 0.94, h: 1.48, d: 0.84, col: 0xe29a7c, ry: 0.08 },
    { x: -1.62, z: 0.12,  w: 0.92, h: 1.38, d: 0.82, col: 0xf4e8d2, ry: 0.12 },
    { x: -1.88, z: 0.86,  w: 0.82, h: 1.08, d: 0.72, col: 0xe6b45c, ry: 0.06 },
    { x: 1.02,  z: -0.96, w: 0.92, h: 1.56, d: 0.80, col: 0xebd084, ry: -0.06 },
    { x: 1.72,  z: -0.58, w: 0.86, h: 1.32, d: 0.78, col: 0xde826c, ry: -0.10 },
    { x: 1.86,  z: 0.34,  w: 0.96, h: 1.24, d: 0.84, col: 0xf0d096, ry: -0.08 }
  ];
  houses.forEach((h, idx) => {
    const b = new THREE.Group();
    b.position.set(h.x, 0.30, h.z);
    b.rotation.y = h.ry;
    b.add(mkMesh(new THREE.BoxGeometry(h.w, h.h, h.d), flatMat(h.col, { roughness: 0.80 }), { p: [0, h.h / 2, 0] }));
    // 红陶四坡瓦顶 + 屋檐线 + 烟囱
    b.add(mkMesh(new THREE.BoxGeometry(h.w + 0.08, 0.06, h.d + 0.08), stone, { p: [0, h.h + 0.03, 0] }));
    b.add(mkMesh(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.78, 0.44, 4), roofTile, {
      p: [0, h.h + 0.27, 0], r: [0, Math.PI / 4, 0], s: [h.w / Math.max(h.w, h.d) * 1.06, 1, h.d / Math.max(h.w, h.d) * 1.06]
    }));
    b.add(mkMesh(new THREE.BoxGeometry(0.14, 0.28, 0.14), flatMat(0xd6a488), { p: [h.w * 0.24, h.h + 0.42, -0.10] }));

    // 多排拱形百叶窗 + 暖光窗内 + 白色小阳台
    const faceZ = h.d / 2 + 0.015;
    for (let fl = 0; fl < 2; fl++) {
      const wy = 0.50 + fl * 0.48;
      if (wy > h.h - 0.18) continue;
      [-0.22, 0.22].forEach(wx => {
        b.add(mkMesh(new THREE.BoxGeometry(0.15, 0.24, 0.03), flatMat(0x523b2c), { p: [wx, wy, faceZ] }));
        b.add(mkMesh(new THREE.BoxGeometry(0.055, 0.24, 0.035), shutterG, { p: [wx - 0.10, wy, faceZ + 0.005] }));
        b.add(mkMesh(new THREE.BoxGeometry(0.055, 0.24, 0.035), shutterG, { p: [wx + 0.10, wy, faceZ + 0.005] }));
      });
    }
    if (idx % 2 === 1) {
      b.add(mkMesh(new THREE.BoxGeometry(0.46, 0.06, 0.18), stone, { p: [0, 0.74, faceZ + 0.08] }));
      b.add(mkMesh(new THREE.BoxGeometry(0.46, 0.14, 0.04), stoneShade, { p: [0, 0.84, faceZ + 0.16] }));
    }
    // 门洞
    b.add(mkMesh(new THREE.BoxGeometry(0.20, 0.34, 0.04), flatMat(0x6e472d), { p: [0, 0.17, faceZ] }));
    cityGrp.add(b);
  });

  // 3. 中央阶梯白石里亚托式拱桥（带阶梯踏步 + 两侧镂空护栏柱）
  const bridge = new THREE.Group();
  bridge.position.set(0, 0.12, -0.08);
  bridge.add(buildFacetedArch(2.12, 0.68, 0.72, 0.20, 0xeae2d2, 11));
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const bx = -0.96 + t * 1.92;
    const by = 0.24 + Math.sin(t * Math.PI) * 0.56;
    bridge.add(mkMesh(new THREE.BoxGeometry(0.22, 0.09, 0.64), stone, { p: [bx, by, 0] }));
    [-0.34, 0.34].forEach(pz => {
      bridge.add(mkMesh(new THREE.BoxGeometry(0.18, 0.22, 0.07), stoneShade, { p: [bx, by + 0.14, pz] }));
    });
  }
  cityGrp.add(bridge);

  // 4 根红白 / 蓝白条纹威尼斯系船柱 (Pali)
  [[-0.84, 0.62, 0x3b76a8], [-1.02, -0.66, 0xc8463e], [0.84, 0.56, 0x3b76a8], [1.14, 0.62, 0xc8463e]].forEach(([px, pz, col]) => {
    for (let s = 0; s < 5; s++) {
      cityGrp.add(mkMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 7), flatMat(s % 2 ? 0xfaf6ee : col), { p: [px, 0.14 + s * 0.14, pz] }));
    }
    cityGrp.add(mkMesh(new THREE.DodecahedronGeometry(0.058, 0), flatMat(0xdca84a), { p: [px, 0.82, pz] }));
  });
  root.add(tagInteractive(cityGrp, 'house'));

  // 4. 运河上轻摇的新月型贡多拉小船（深胡桃木弯船体 + 红色丝绒座垫 + 金船首饰 + 船桨）
  const gondola = new THREE.Group();
  gondola.position.set(0.32, 0.14, 0.62);
  gondola.rotation.y = -0.35;
  const gWood = flatMat(0x3a322d, { roughness: 0.42 }); // 深胡桃木代替纯黑
  const gCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.22, 0),
    new THREE.Vector3(-0.34, 0.04, 0),
    new THREE.Vector3(0.34, 0.04, 0),
    new THREE.Vector3(0.64, 0.26, 0)
  ]);
  const hull = new THREE.Mesh(new THREE.TubeGeometry(gCurve, 12, 0.12, 6, false), gWood);
  hull.scale.set(1, 0.85, 1.38);
  gondola.add(hull);
  gondola.add(mkMesh(new THREE.BoxGeometry(0.36, 0.08, 0.24), flatMat(0xc84844), { p: [-0.02, 0.14, 0] }));
  gondola.add(mkMesh(new THREE.BoxGeometry(0.10, 0.16, 0.24), flatMat(0xe6be68), { p: [0.16, 0.18, 0] }));
  gondola.add(mkMesh(new THREE.BoxGeometry(0.04, 0.26, 0.03), flatMat(0xdcb45c), { p: [0.66, 0.36, 0], r: [0, 0, -0.25] }));
  const oar = mkMesh(new THREE.CylinderGeometry(0.014, 0.018, 0.92, 5), flatMat(0xb6864c), { p: [-0.18, 0.24, 0.22], r: [0.68, 0, -0.45] });
  gondola.add(oar);
  root.add(tagInteractive(gondola, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        gondola.position.x = 0.32 + Math.sin(t * 0.72) * 0.34;
        gondola.position.y = 0.14 + Math.sin(t * 2.0) * 0.035;
        gondola.rotation.z = Math.sin(t * 1.6) * 0.05;
        oar.rotation.x = 0.68 + Math.sin(t * 2.2) * 0.16;
      }
    }
  };
}

// ============================================================
// 27 · 北欧极光玻璃雪屋 (nordic_aurora) — 1:1 对齐 cover-book-27.jpg
// ============================================================
function buildSculptedArcticReindeer(scale = 1) {
  const g = new THREE.Group();
  const coat = flatMat(0xeae0ce, { roughness: 0.76 });
  const coatShade = flatMat(0xd6c7b0, { roughness: 0.78 });
  const horn = flatMat(0x8a6444, { roughness: 0.80 });
  const hoof = flatMat(0x5c4838);

  g.add(mkMesh(new THREE.BoxGeometry(0.62 * scale, 0.32 * scale, 0.26 * scale), coat, { p: [0, 0.56 * scale, 0] }));
  g.add(mkMesh(new THREE.CylinderGeometry(0.10 * scale, 0.14 * scale, 0.42 * scale, 6), coatShade, { p: [-0.26 * scale, 0.78 * scale, 0], r: [0, 0, 0.34] }));
  g.add(mkMesh(new THREE.BoxGeometry(0.28 * scale, 0.18 * scale, 0.16 * scale), coat, { p: [-0.42 * scale, 0.96 * scale, 0], r: [0, 0, 0.24] }));
  [[-0.22, -0.09], [-0.22, 0.09], [0.22, -0.09], [0.22, 0.09]].forEach(([lx, lz]) => {
    g.add(mkMesh(new THREE.BoxGeometry(0.065 * scale, 0.44 * scale, 0.065 * scale), coatShade, { p: [lx * scale, 0.24 * scale, lz * scale] }));
    g.add(mkMesh(new THREE.BoxGeometry(0.07 * scale, 0.06 * scale, 0.07 * scale), hoof, { p: [lx * scale, 0.03 * scale, lz * scale] }));
  });
  // 分叉立体鹿角
  [-0.07, 0.07].forEach(az => {
    const main = mkMesh(new THREE.CylinderGeometry(0.016 * scale, 0.024 * scale, 0.42 * scale, 5), horn, {
      p: [-0.36 * scale, 1.22 * scale, az * scale * 1.8], r: [az * 3.8, 0, -0.22]
    });
    const sub = mkMesh(new THREE.CylinderGeometry(0.012 * scale, 0.018 * scale, 0.24 * scale, 5), horn, {
      p: [-0.44 * scale, 1.28 * scale, az * scale * 2.2], r: [az * 2.2, 0, 0.65]
    });
    g.add(main, sub);
  });
  return g;
}

export function buildNordicAuroraDiorama() {
  const root = new THREE.Group();

  // 1. 宽展折面冰雪原双页地形（零纯黑，清透冰白配冰蓝暗面）
  const snowField = buildFoldedTerrain(5.1, 2.75, 0xf2f6fa, 0.12, 12, 7, 27);
  snowField.position.y = 0.02;
  root.add(snowField);

  // 2. 居中拉丝金框测地线玻璃雪屋 + 暖光提灯 + 拱门玄关
  const domeGrp = new THREE.Group();
  domeGrp.position.set(-0.12, 0.16, -0.04);
  const gold = flatMat(0xd6ad58, { roughness: 0.34, metalness: 0.48 });
  const glass = flatMat(0xdcf4ff, { roughness: 0.12, metalness: 0.08, transparent: true, opacity: 0.34, side: THREE.DoubleSide });

  // 雪地环形矮地台
  domeGrp.add(mkMesh(new THREE.CylinderGeometry(0.94, 1.02, 0.10, 12), flatMat(0xeef4f8), { p: [0, 0.05, 0] }));
  domeGrp.add(mkMesh(new THREE.SphereGeometry(0.86, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass, { p: [0, 0.10, 0] }));
  // 金色测地线经纬三角骨架（直接用 Wireframe 立体感加厚）
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.87, 1),
    new THREE.MeshStandardMaterial({ color: 0xcfa44e, wireframe: true, metalness: 0.5, roughness: 0.3 })
  );
  // 裁剪成上半球骨架：改用经线+纬线实体金色圆管以获得极致清晰阴影！
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    domeGrp.add(mkMesh(new THREE.TorusGeometry(0.865, 0.022, 5, 16, Math.PI), gold, { p: [0, 0.10, 0], r: [0, a, 0] }));
  }
  [0.24, 0.56, 0.80].forEach(lat => {
    const r = Math.sqrt(Math.max(0.01, 0.865 * 0.865 - lat * lat));
    domeGrp.add(mkMesh(new THREE.TorusGeometry(r, 0.020, 5, 18), gold, { p: [0, 0.10 + lat, 0], r: [Math.PI / 2, 0, 0] }));
  });
  // 雪屋入口小拱门 + 室内暖光马灯
  const entry = new THREE.Group();
  entry.position.set(0.32, 0.10, 0.78);
  entry.rotation.y = 0.38;
  entry.add(mkMesh(new THREE.BoxGeometry(0.46, 0.44, 0.34), flatMat(0xf5f7fa), { p: [0, 0.22, 0] }));
  entry.add(mkMesh(new THREE.BoxGeometry(0.30, 0.36, 0.36), flatMat(0xffe296, { emissive: 0xffb236, emissiveIntensity: 0.92 }), { p: [0, 0.18, 0] }));
  entry.add(mkMesh(new THREE.BoxGeometry(0.48, 0.05, 0.36), gold, { p: [0, 0.44, 0] }));
  domeGrp.add(entry);

  const lantern = mkMesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 6), flatMat(0xffe89c, { emissive: 0xffb330, emissiveIntensity: 1.4 }), { p: [0, 0.34, 0] });
  domeGrp.add(lantern);
  root.add(tagInteractive(domeGrp, 'house'));

  // 3. 右侧北欧白鹿 + 两侧 4 棵覆雪冷杉松树 + 空中双彩翡翠紫极光折纸幕带
  const natureGrp = new THREE.Group();
  const deer = buildSculptedArcticReindeer(0.96);
  deer.position.set(1.06, 0.14, 0.28);
  deer.rotation.y = -0.35;
  natureGrp.add(deer);

  // 4 棵覆雪松树
  [[-1.68, 0.12, 0.34, 0.96], [-1.18, 0.12, 0.64, 0.72], [1.62, 0.12, -0.34, 0.94], [1.96, 0.12, 0.06, 0.70]].forEach(([px, py, pz, sc]) => {
    const p = buildLayeredPine(sc, 0x5c8478, 0xf2f7fa);
    p.position.set(px, py, pz);
    natureGrp.add(p);
  });

  // 拱形冰纸支架 + 翡翠薄荷与紫罗兰极光飘带（精准悬于雪屋正上方，不顶出画幅）
  const archIce = buildFacetedArch(1.78, 0.16, 0.10, 11, [0xe4eef4, 0xd8e6f0]);
  archIce.position.set(0, 0.12, -0.78);
  natureGrp.add(archIce);

  const auroras = [];
  [
    { pts: [[-1.78, 1.48, -0.56], [-0.92, 1.94, -0.78], [-0.04, 2.12, -0.82], [0.88, 1.76, -0.64], [1.68, 1.58, -0.44]], col: 0x6ae8b8 },
    { pts: [[-1.56, 1.24, -0.42], [-0.68, 1.68, -0.62], [0.22, 1.84, -0.68], [1.10, 2.04, -0.52], [1.78, 1.82, -0.36]], col: 0x9b68c8 }
  ].forEach((ad, idx) => {
    const curve = new THREE.CatmullRomCurve3(ad.pts.map(v => new THREE.Vector3(...v)));
    const segs = 22;
    const hBand = 0.34;
    const verts = [], indices = [];
    for (let i = 0; i <= segs; i++) {
      const pt = curve.getPoint(i / segs);
      verts.push(pt.x, pt.y - hBand * 0.5, pt.z);
      verts.push(pt.x, pt.y + hBand * 0.5, pt.z);
      if (i < segs) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    rGeo.setIndex(indices);
    rGeo.computeVertexNormals();
    const ribbon = new THREE.Mesh(
      rGeo,
      flatMat(ad.col, { emissive: ad.col, emissiveIntensity: 0.36, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    ribbon.userData.noShadow = true;
    natureGrp.add(ribbon);
    auroras.push({ mesh: ribbon, ph: idx * 1.4 });
  });
  root.add(tagInteractive(natureGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        auroras.forEach(a => { a.mesh.position.y = Math.sin(t * 1.2 + a.ph) * 0.07; });
        lantern.material.emissiveIntensity = 1.25 + Math.sin(t * 4.2) * 0.25;
        deer.rotation.y = -0.35 + Math.sin(t * 0.8) * 0.06;
      }
    }
  };
}

// ============================================================
// 28 · 丝路绿洲驼铃亭 (desert_oasis) — 1:1 对齐 cover-book-28.jpg
// ============================================================
export function buildDesertOasisDiorama() {
  const root = new THREE.Group();

  // 1. 高低起伏折面金色大沙丘 + 下沉翡翠蓝绿洲泉池
  const dunes = buildFoldedTerrain(5.1, 2.75, 0xe2bc74, 0.26, 12, 7, 28);
  dunes.position.y = 0.04;
  root.add(dunes);

  // 绿洲水池（双层台阶池岸 + 澄澈碧绿水面，精准让出右前沙岸给骆驼站立）
  const poolGrp = new THREE.Group();
  poolGrp.position.set(0.16, 0.12, 0.32);
  poolGrp.add(mkMesh(new THREE.CylinderGeometry(0.94, 1.02, 0.10, 10), flatMat(0x88c4b8), { p: [0, 0.05, 0], s: [1.16, 1, 0.72] }));
  poolGrp.add(mkMesh(new THREE.CylinderGeometry(0.80, 0.84, 0.12, 10), flatMat(0x3a948e, { roughness: 0.14, metalness: 0.16 }), { p: [0, 0.07, 0], s: [1.12, 1, 0.68] }));
  root.add(poolGrp);

  // 2. 左侧西域红砂岩圆顶驿亭（松石绿折面圆顶 + 马蹄尖拱门 + 侧翼小门亭 + 石阶）
  const pav = new THREE.Group();
  pav.position.set(-0.68, 0.24, -0.34);
  pav.rotation.y = 0.32;
  const adobe = flatMat(0xcf8c62, { roughness: 0.86 });
  const adobeDark = flatMat(0xb6744c, { roughness: 0.88 });
  const turq = flatMat(0x52a8b2, { roughness: 0.62 });

  // 八角主楼 + 檐口女墙 + 穹顶鼓座 + 绿松石穹顶
  pav.add(mkMesh(new THREE.CylinderGeometry(0.84, 0.88, 0.76, 8), adobe, { p: [0, 0.38, 0] }));
  pav.add(mkMesh(new THREE.CylinderGeometry(0.88, 0.86, 0.10, 8), adobeDark, { p: [0, 0.78, 0] }));
  pav.add(mkMesh(new THREE.CylinderGeometry(0.56, 0.60, 0.18, 8), adobe, { p: [0, 0.88, 0] }));
  pav.add(mkMesh(new THREE.SphereGeometry(0.54, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.56), turq, { p: [0, 0.96, 0], s: [1, 1.12, 1] }));
  // 前方主尖拱门 + 暗暖洞内 + 石阶
  pav.add(mkMesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), flatMat(0x703e26), { p: [0.22, 0.28, 0.74], r: [0, 0.26, 0] }));
  for (let s = 0; s < 3; s++) {
    pav.add(mkMesh(new THREE.BoxGeometry(0.54, 0.07, 0.16), adobe, { p: [0.24, 0.04 - s * 0.04, 0.92 + s * 0.10], r: [0, 0.26, 0] }));
  }
  // 左侧附楼小拱亭
  pav.add(mkMesh(new THREE.BoxGeometry(0.54, 0.56, 0.56), adobeDark, { p: [-0.88, 0.28, 0.16] }));
  pav.add(mkMesh(new THREE.BoxGeometry(0.24, 0.36, 0.58), flatMat(0x6e3d24), { p: [-0.88, 0.20, 0.16] }));
  root.add(tagInteractive(pav, 'house'));

  // 3. 两株弯曲沙枣椰树 + 戴红金绒鞍的丝路双峰骆驼
  const lifeGrp = new THREE.Group();
  function buildPalm(x, z, bendDir, hSc) {
    const pg = new THREE.Group();
    pg.position.set(x, 0.16, z);
    const segs = 7;
    let cx = 0, cy = 0;
    for (let s = 0; s < segs; s++) {
      const tilt = bendDir * (0.12 + s * 0.06);
      pg.add(mkMesh(new THREE.CylinderGeometry(0.062 - s * 0.005, 0.078 - s * 0.005, 0.24 * hSc, 6), flatMat(s % 2 ? 0x9b6b42 : 0x845734), {
        p: [cx, cy + 0.12 * hSc, 0], r: [0, 0, -tilt]
      }));
      cx += Math.sin(tilt) * 0.20 * hSc;
      cy += Math.cos(tilt) * 0.21 * hSc;
    }
    const crown = new THREE.Group();
    crown.position.set(cx, cy, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frond = mkMesh(new THREE.ConeGeometry(0.16, 0.78 * hSc, 4), flatMat(i % 2 ? 0x5c9154 : 0x72a866), {
        p: [Math.cos(a) * 0.34, -0.02 + (i % 2) * 0.08, Math.sin(a) * 0.34],
        r: [Math.sin(a) * 1.18, -a, -Math.cos(a) * 1.18],
        s: [1, 1, 0.22]
      });
      crown.add(frond);
    }
    pg.add(crown);
    return { pg, crown };
  }
  const palm1 = buildPalm(0.32, -0.68, 0.9, 1.08);
  const palm2 = buildPalm(1.36, -0.14, -1.0, 0.96);
  lifeGrp.add(palm1.pg, palm2.pg);

  // 雕塑级丝路骆驼（稳立绿洲水畔右侧干沙丘，四蹄踩实金沙！）
  const camel = new THREE.Group();
  camel.position.set(1.34, 0.22, 0.68);
  camel.rotation.y = 0.26;
  const tan = flatMat(0xc89964, { roughness: 0.80 });
  const tanD = flatMat(0xb2824e, { roughness: 0.82 });
  camel.add(mkMesh(new THREE.BoxGeometry(0.60, 0.30, 0.26), tan, { p: [0, 0.56, 0] }));
  camel.add(mkMesh(new THREE.ConeGeometry(0.16, 0.26, 5), tanD, { p: [-0.08, 0.78, 0] }));
  camel.add(mkMesh(new THREE.ConeGeometry(0.14, 0.22, 5), tanD, { p: [0.16, 0.76, 0] }));
  // 朱红金边驼鞍毯
  camel.add(mkMesh(new THREE.BoxGeometry(0.38, 0.26, 0.30), flatMat(0xc6443d), { p: [0.02, 0.66, 0] }));
  camel.add(mkMesh(new THREE.BoxGeometry(0.40, 0.05, 0.32), flatMat(0xe5bc54), { p: [0.02, 0.52, 0] }));
  // 弯曲长颈与驼头
  camel.add(mkMesh(new THREE.CylinderGeometry(0.075, 0.11, 0.38, 6), tan, { p: [-0.34, 0.68, 0], r: [0, 0, 0.58] }));
  camel.add(mkMesh(new THREE.BoxGeometry(0.24, 0.14, 0.14), tanD, { p: [-0.50, 0.82, 0] }));
  [[-0.22, -0.09], [-0.22, 0.09], [0.22, -0.09], [0.22, 0.09]].forEach(([lx, lz]) => {
    camel.add(mkMesh(new THREE.BoxGeometry(0.065, 0.48, 0.065), tanD, { p: [lx, 0.24, lz] }));
  });
  lifeGrp.add(camel);
  root.add(tagInteractive(lifeGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        palm1.crown.rotation.z = Math.sin(t * 1.4) * 0.06;
        palm2.crown.rotation.z = Math.cos(t * 1.3) * 0.06;
        camel.rotation.z = Math.sin(t * 1.8) * 0.03;
      }
    }
  };
}

// ============================================================
// 29 · 上元花灯古戏台 (lantern_street) — 1:1 对齐 cover-book-29.jpg
// ============================================================
export function buildLanternStreetDiorama() {
  const root = new THREE.Group();

  // 1. 浅暖木地坪与中式折纸太湖石
  root.add(mkMesh(new THREE.BoxGeometry(4.4, 0.08, 2.55), flatMat(0xefe6d4, { roughness: 0.86 }), { p: [0, 0.04, 0.04] }));
  [[-1.65, 0.16, 0.78, 0.22], [1.68, 0.14, 0.42, 0.20]].forEach(([rx, ry, rz, sc]) => {
    root.add(mkMesh(new THREE.DodecahedronGeometry(sc, 0), flatMat(0xe6dfd0), { p: [rx, ry, rz], s: [1.3, 0.75, 0.9] }));
  });

  // 2. 重檐鎏金瓦顶朱柱中式双层古戏台（完全还原封面宏伟建筑层次！）
  const opera = new THREE.Group();
  opera.position.set(0, 0.08, -0.06);
  const wood = flatMat(0xc5a278, { roughness: 0.80 });
  const woodDark = flatMat(0xa58056, { roughness: 0.84 });
  const redCol = flatMat(0xb83c32, { roughness: 0.62 });
  const goldRoof = flatMat(0xeac362, { roughness: 0.52, metalness: 0.18 });
  const goldTrim = flatMat(0xd4a442, { roughness: 0.44, metalness: 0.26 });

  // 戏台须弥座基台 + 前/左双石阶 + 雕花木护栏
  opera.add(mkMesh(new THREE.BoxGeometry(2.86, 0.34, 1.72), wood, { p: [0, 0.17, 0] }));
  for (let s = 0; s < 3; s++) {
    opera.add(mkMesh(new THREE.BoxGeometry(0.76, 0.10, 0.16), woodDark, { p: [0.32, 0.28 - s * 0.10, 0.92 + s * 0.13] }));
    opera.add(mkMesh(new THREE.BoxGeometry(0.16, 0.10, 0.56), woodDark, { p: [-1.50 - s * 0.13, 0.28 - s * 0.10, 0.12] }));
  }
  // 围栏
  [[-0.86, 0.84, 1.08], [1.14, 0.84, 0.56]].forEach(([rx, rz, rw]) => {
    opera.add(mkMesh(new THREE.BoxGeometry(rw, 0.26, 0.06), woodDark, { p: [rx, 0.46, rz] }));
  });
  [-1.40, 1.40].forEach(rx => {
    opera.add(mkMesh(new THREE.BoxGeometry(0.06, 0.26, 1.66), woodDark, { p: [rx, 0.46, 0] }));
  });

  // 一层朱红八柱 + 戏台山水屏风背板 + 雕花额枋
  [[-1.24, 0.72], [-0.42, 0.72], [0.42, 0.72], [1.24, 0.72], [-1.24, -0.72], [1.24, -0.72]].forEach(([cx, cz]) => {
    opera.add(mkMesh(new THREE.BoxGeometry(0.12, 1.08, 0.12), redCol, { p: [cx, 0.88, cz] }));
  });
  opera.add(mkMesh(new THREE.BoxGeometry(2.42, 0.96, 0.12), flatMat(0xe5d8be), { p: [0, 0.82, -0.66] }));
  // 屏风山石祥云浮雕
  opera.add(mkMesh(new THREE.ConeGeometry(0.42, 0.46, 4), flatMat(0x88aa96), { p: [-0.56, 0.56, -0.56], s: [1.3, 1, 0.3] }));
  opera.add(mkMesh(new THREE.ConeGeometry(0.36, 0.42, 4), flatMat(0x9cb8a2), { p: [0.48, 0.54, -0.56], s: [1.3, 1, 0.3] }));
  opera.add(mkMesh(new THREE.BoxGeometry(2.64, 0.14, 0.16), redCol, { p: [0, 1.34, 0.72] }));
  opera.add(mkMesh(new THREE.BoxGeometry(2.58, 0.08, 0.18), goldTrim, { p: [0, 1.24, 0.72] }));

  // 一层大飞檐鎏金屋顶
  opera.add(mkMesh(new THREE.BoxGeometry(3.26, 0.10, 2.08), goldRoof, { p: [0, 1.44, 0] }));
  opera.add(mkMesh(new THREE.ConeGeometry(2.26, 0.38, 4), goldRoof, { p: [0, 1.66, 0], r: [0, Math.PI / 4, 0], s: [1.14, 1, 0.72] }));

  // 二层观戏阁楼（紧凑高贵比例，画面更舒展宏伟）
  opera.add(mkMesh(new THREE.BoxGeometry(2.22, 0.20, 1.38), woodDark, { p: [0, 1.78, 0] }));
  opera.add(mkMesh(new THREE.BoxGeometry(2.02, 0.56, 1.18), redCol, { p: [0, 2.08, -0.06] }));
  opera.add(mkMesh(new THREE.BoxGeometry(0.74, 0.44, 0.14), flatMat(0x6b3a24), { p: [0, 2.04, 0.50] }));
  opera.add(mkMesh(new THREE.BoxGeometry(2.68, 0.10, 1.68), goldRoof, { p: [0, 2.38, 0] }));
  opera.add(mkMesh(new THREE.ConeGeometry(1.76, 0.44, 4), goldRoof, { p: [0, 2.62, 0], r: [0, Math.PI / 4, 0], s: [1.18, 1, 0.74] }));
  opera.add(mkMesh(new THREE.BoxGeometry(1.78, 0.09, 0.11), goldTrim, { p: [0, 2.84, 0] }));
  // 翘角飞檐饰件
  [[-1.62, 1.52, 0.98], [1.62, 1.52, 0.98], [-1.32, 2.44, 0.78], [1.32, 2.44, 0.78]].forEach(([ex, ey, ez]) => {
    opera.add(mkMesh(new THREE.ConeGeometry(0.10, 0.26, 4), goldTrim, { p: [ex, ey, ez], r: [0.35, 0, ex > 0 ? -0.85 : 0.85] }));
  });
  root.add(tagInteractive(opera, 'house'));

  // 3. 6 盏垂挂发光朱红圆宫灯 + 金流苏（上下双檐对称摇曳）
  const lanternGrp = new THREE.Group();
  const lanterns = [];
  [
    [-1.46, 1.36, 0.92], [-0.94, 1.36, 0.96], [1.46, 1.36, 0.92],
    [-1.18, 2.30, 0.76], [-0.74, 2.30, 0.78], [1.18, 2.30, 0.76]
  ].forEach(([lx, ly, lz], idx) => {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    lp.add(mkMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 4), goldTrim, { p: [0, -0.08, 0] }));
    lp.add(mkMesh(new THREE.IcosahedronGeometry(0.15, 1), flatMat(0xe84838, { emissive: 0xff6228, emissiveIntensity: 0.95 }), { p: [0, -0.26, 0], s: [1, 1.12, 1] }));
    lp.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6), goldTrim, { p: [0, -0.14, 0] }));
    lp.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6), goldTrim, { p: [0, -0.38, 0] }));
    lp.add(mkMesh(new THREE.ConeGeometry(0.045, 0.16, 5), goldTrim, { p: [0, -0.48, 0] }));
    lanternGrp.add(lp);
    lanterns.push({ g: lp, ph: idx * 0.9 });
  });
  root.add(tagInteractive(lanternGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lanterns.forEach(l => { l.g.rotation.z = Math.sin(t * 2.1 + l.ph) * 0.12; });
      }
    }
  };
}

// ============================================================
// 30 · 童话齿轮钟楼城堡 (castle_clock) — 1:1 对齐 cover-book-30.jpg
// ============================================================
export function buildCastleClockDiorama() {
  const root = new THREE.Group();

  // 1. 宽展晴蓝护城河水面 + 多边形城堡岩岛 + 两侧登岛石阶 + 小树
  const moat = buildFoldedTerrain(5.1, 2.75, 0x62b2c8, 0.05, 10, 7, 30);
  moat.position.y = 0.02;
  root.add(moat);

  const island = mkMesh(new THREE.CylinderGeometry(1.76, 1.98, 0.30, 9), flatMat(0xc8beaa, { roughness: 0.88 }), { p: [0, 0.15, -0.06], s: [1.14, 1, 0.86] });
  const grass = mkMesh(new THREE.CylinderGeometry(1.70, 1.78, 0.06, 9), flatMat(0x88a866), { p: [0, 0.32, -0.06], s: [1.12, 1, 0.84] });
  root.add(island, grass);
  // 左右登岸小石阶
  for (let s = 0; s < 3; s++) {
    root.add(mkMesh(new THREE.BoxGeometry(0.42, 0.08, 0.16), flatMat(0xdbd2c0), { p: [1.16, 0.28 - s * 0.08, 0.92 + s * 0.13] }));
    root.add(mkMesh(new THREE.BoxGeometry(0.42, 0.08, 0.16), flatMat(0xdbd2c0), { p: [-1.42, 0.28 - s * 0.08, 0.62 + s * 0.13] }));
  }

  // 2. 奶油白童话石堡（围墙垛口 + 4 座角楼 + 吊桥铁闸门 + 双蓝顶尖塔红旗 + 中央巨型罗马金钟面）
  const castle = new THREE.Group();
  castle.position.set(-0.08, 0.34, -0.14);
  const stone = flatMat(0xf0e7d4, { roughness: 0.80 });
  const stoneShade = flatMat(0xded4be, { roughness: 0.84 });
  const royalBlue = flatMat(0x466d9e, { roughness: 0.66 });
  const gold = flatMat(0xdcb04c, { roughness: 0.34, metalness: 0.45 });
  const redFlag = flatMat(0xd64844);

  // 外城围墙 + 垛口锯齿
  castle.add(mkMesh(new THREE.BoxGeometry(2.12, 0.86, 1.54), stone, { p: [0, 0.43, 0] }));
  for (let i = -4; i <= 4; i++) {
    castle.add(mkMesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), stoneShade, { p: [i * 0.24, 0.92, 0.74] }));
  }
  // 4 座八角垛口角塔
  [[-1.06, 0.76], [1.06, 0.76], [-1.06, -0.76], [1.06, -0.76]].forEach(([tx, tz]) => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.26, 1.12, 8), stone, { p: [tx, 0.56, tz] }));
    castle.add(mkMesh(new THREE.CylinderGeometry(0.28, 0.26, 0.14, 8), stoneShade, { p: [tx, 1.16, tz] }));
  });

  // 正中拱门洞 + 木吊桥 + 两根铁拉索
  castle.add(mkMesh(new THREE.BoxGeometry(0.54, 0.58, 0.24), flatMat(0x6b462c), { p: [0, 0.30, 0.74] }));
  castle.add(mkMesh(new THREE.BoxGeometry(0.56, 0.08, 0.92), flatMat(0xdcc6a0), { p: [0, 0.02, 1.16], r: [0.16, 0, 0] }));
  [-0.24, 0.24].forEach(cx => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.86, 5), flatMat(0x7c7468), { p: [cx, 0.36, 1.08], r: [0.76, 0, 0] }));
  });

  // 中央主钟楼山墙殿 + 蓝瓦双坡顶 + 巨型浮雕金钟盘 + 旋转双针
  castle.add(mkMesh(new THREE.BoxGeometry(1.12, 1.24, 0.94), stone, { p: [0, 1.12, -0.06] }));
  const keepGable = buildGablePrism(1.14, 0.62, 0.96, 0xf0e7d4);
  keepGable.position.set(0, 1.74, -0.06);
  castle.add(keepGable);
  [-1, 1].forEach(side => {
    castle.add(mkMesh(new THREE.BoxGeometry(0.84, 0.06, 1.08), royalBlue, { p: [side * 0.34, 2.02, -0.06], r: [0, 0, -side * 0.78] }));
  });

  // 巨型金边大钟面
  castle.add(mkMesh(new THREE.TorusGeometry(0.38, 0.055, 6, 16), gold, { p: [0, 1.48, 0.44] }));
  castle.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 14), flatMat(0xfdf8ec), { p: [0, 1.48, 0.41], r: [Math.PI / 2, 0, 0] }));
  const handPivot = new THREE.Group();
  handPivot.position.set(0, 1.48, 0.46);
  handPivot.add(mkMesh(new THREE.BoxGeometry(0.04, 0.28, 0.03), gold, { p: [0, 0.12, 0] }));
  handPivot.add(mkMesh(new THREE.BoxGeometry(0.045, 0.20, 0.03), flatMat(0xb88628), { p: [0.09, 0.05, 0.01], r: [0, 0, -1.1] }));
  castle.add(handPivot);

  // 左右两座高耸蓝锥顶主塔 + 飘动红燕尾旗
  [[-0.78, 0.12, 1.74], [0.78, 0.12, 1.66]].forEach(([tx, tz, th]) => {
    castle.add(mkMesh(new THREE.CylinderGeometry(0.24, 0.28, th, 8), stone, { p: [tx, th / 2 + 0.34, tz] }));
    castle.add(mkMesh(new THREE.ConeGeometry(0.34, 0.84, 8), royalBlue, { p: [tx, th + 0.74, tz] }));
    castle.add(mkMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 4), gold, { p: [tx, th + 1.32, tz] }));
    castle.add(mkMesh(new THREE.BoxGeometry(0.30, 0.13, 0.02), redFlag, { p: [tx + 0.15, th + 1.44, tz] }));
  });
  root.add(tagInteractive(castle, 'house'));

  // 3. 右侧外露两枚咬合旋转的巨型黄金机械齿轮 + 岛边 4 棵圆冠绿树
  const gearGrp = new THREE.Group();
  function buildGear(rad, teeth, thickness) {
    const gg = new THREE.Group();
    gg.add(mkMesh(new THREE.TorusGeometry(rad, 0.075, 6, 18), gold));
    gg.add(mkMesh(new THREE.CylinderGeometry(rad * 0.26, rad * 0.26, thickness, 8), gold, { r: [Math.PI / 2, 0, 0] }));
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
  gearA.position.set(1.26, 1.54, -0.36);
  gearA.rotation.y = -0.25;
  const gearB = buildGear(0.36, 10, 0.10);
  gearB.position.set(0.84, 2.26, -0.58);
  gearB.rotation.y = -0.25;
  gearGrp.add(gearA, gearB);

  [[-1.62, 0.34, 0.12, 0.76], [1.56, 0.34, 0.34, 0.82], [1.74, 0.34, -0.14, 0.74]].forEach(([tx, ty, tz, sc]) => {
    const tr = new THREE.Group();
    tr.position.set(tx, ty, tz);
    tr.scale.setScalar(sc);
    tr.add(mkMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 5), flatMat(0x785032), { p: [0, 0.17, 0] }));
    tr.add(mkMesh(new THREE.IcosahedronGeometry(0.26, 1), flatMat(0x6d9b52), { p: [0, 0.48, 0] }));
    gearGrp.add(tr);
  });
  root.add(tagInteractive(gearGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        gearA.rotation.z = t * 0.55;
        gearB.rotation.z = -t * 0.72;
        handPivot.rotation.z = -t * 0.45;
      }
    }
  };
}

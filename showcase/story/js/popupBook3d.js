// ============================================================
// POPUP BOOK 3D · 风格化低多边形 3D 立体纸上微缩世界引擎
// 对标「纸上花园 / THE LITTLE GARDEN」精工细节标准：
//   - 深森绿/藏蓝/玫瑰精装硬壳翻开书本 + 叠层奶油纸页 + 书页动态印刷中英衬线文字
//   - 真实午后斜射柔光阴影 (PCFSoftShadowMap) + 暖光室内格子窗 + 逐片色差红瓦屋顶
//   - 3 套超高细节风格化低多边形场景（纸上花园红瓦木屋 / 海风灯塔港湾 / 月光烘焙蛋糕屋）
//   - 360° 阻尼环视 + 一键合上/立体弹起(Pop-Up) + 射线检测点击物件弹跳发声与记忆寻宝联动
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
    opacity: opts.opacity ?? 1
  });
}

function tagInteractive(obj, interactId) {
  obj.userData.interactId = interactId;
  obj.traverse((child) => {
    child.userData.interactId = interactId;
    if (child.isMesh) {
      child.castShadow = child.userData.noShadow ? false : true;
      child.receiveShadow = true;
    }
  });
  return obj;
}

/** 生成印有精致杂志衬线文字的奶油书页纹理 */
function createPrintedPageTexture(side, plateLabel, titleText, subtitleText, accentHex = '#7B6753') {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');

  // 暖象牙棉纸底色 + 书脊处柔和阴影渐变
  const g = side === 'left'
    ? ctx.createLinearGradient(0, 0, 1024, 0)
    : ctx.createLinearGradient(1024, 0, 0, 0);
  g.addColorStop(0, '#F7F1E5');
  g.addColorStop(0.84, '#F5EFE2');
  g.addColorStop(0.95, '#E6DDD0');
  g.addColorStop(1, '#D2C6B4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  // 极细棉纸纤维质感
  ctx.fillStyle = 'rgba(130, 106, 78, 0.028)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect((i * 197) % 1024, (i * 313) % 1024, 2, 2);
  }

  // 精致书页细框
  ctx.strokeStyle = 'rgba(138, 118, 94, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 928, 928);

  // 前缘印刷典雅杂志衬线文字（与参考图底部文字呼应！）
  ctx.save();
  ctx.translate(512, 872);
  ctx.textAlign = 'center';
  ctx.fillStyle = accentHex;
  ctx.font = '600 22px Georgia, "Songti SC", serif';
  ctx.fillText(plateLabel || 'PLATE I · THE LITTLE GARDEN', 0, 0);

  ctx.fillStyle = '#3F342A';
  ctx.font = 'italic 700 46px Georgia, "Songti SC", serif';
  ctx.fillText(titleText || 'A place to grow', 0, 56);

  if (subtitleText) {
    ctx.fillStyle = 'rgba(105, 88, 72, 0.78)';
    ctx.font = '500 22px "PingFang SC", "Songti SC", sans-serif';
    ctx.fillText(subtitleText, 0, 96);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** 构建精装立体书本底座（深色硬壳 + 叠层纸页 + 印刷图文） */
function buildHardcoverBook(options = {}) {
  const {
    coverColor = 0x1d4536,
    leftPlate = 'PLATE II · THE HEDGEROW',
    leftTitle = 'Down by the gate',
    leftSub = '纸上花园 · 橡树与木篱笆',
    rightPlate = 'PLATE I · THE COTTAGE',
    rightTitle = 'A place to grow',
    rightSub = '红瓦小屋与小菜园'
  } = options;

  const bookRoot = new THREE.Group();
  const coverMat = flatMat(coverColor, { roughness: 0.82 });
  const spineGoldMat = flatMat(0xc9a265, { roughness: 0.35, metalness: 0.45 });
  const pageEdgeMat = flatMat(0xe7dfd0, { roughness: 0.88 });

  const leftTex = createPrintedPageTexture('left', leftPlate, leftTitle, leftSub);
  const rightTex = createPrintedPageTexture('right', rightPlate, rightTitle, rightSub);

  const leftPageMat = new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.88, metalness: 0.0 });
  const rightPageMat = new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.88, metalness: 0.0 });

  // 左半本（绕中轴 x=0 折叠，实现真 3D 翻合书本动画！）
  const leftWing = new THREE.Group();
  const pageW = 3.85, pageD = 4.9, pageH = 0.22;

  const lCover = new THREE.Mesh(new THREE.BoxGeometry(pageW + 0.18, 0.09, pageD + 0.24), coverMat);
  lCover.position.set(-(pageW + 0.12) / 2, -0.14, 0);
  lCover.castShadow = true; lCover.receiveShadow = true;
  leftWing.add(lCover);

  const lPages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageD), [
    pageEdgeMat, pageEdgeMat, leftPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat
  ]);
  lPages.position.set(-pageW / 2 - 0.02, 0, 0);
  lPages.castShadow = true; lPages.receiveShadow = true;
  leftWing.add(lPages);

  // 左页纸张叠层装饰细条
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(pageW - 0.04 * i, 0.03, pageD - 0.05 * i), pageEdgeMat);
    step.position.set(-pageW / 2 - 0.02, -0.07 + i * 0.045, 0);
    leftWing.add(step);
  }

  // 右半本
  const rightWing = new THREE.Group();
  const rCover = new THREE.Mesh(new THREE.BoxGeometry(pageW + 0.18, 0.09, pageD + 0.24), coverMat);
  rCover.position.set((pageW + 0.12) / 2, -0.14, 0);
  rCover.castShadow = true; rCover.receiveShadow = true;
  rightWing.add(rCover);

  const rPages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageD), [
    pageEdgeMat, pageEdgeMat, rightPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat
  ]);
  rPages.position.set(pageW / 2 + 0.02, 0, 0);
  rPages.castShadow = true; rPages.receiveShadow = true;
  rightWing.add(rPages);

  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(pageW - 0.04 * i, 0.03, pageD - 0.05 * i), pageEdgeMat);
    step.position.set(pageW / 2 + 0.02, -0.07 + i * 0.045, 0);
    rightWing.add(step);
  }

  // 中央硬壳书脊 + 细金书签线
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, pageD + 0.24), coverMat);
  spine.position.set(0, -0.15, 0);
  bookRoot.add(spine);

  const crease = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, pageD, 8), spineGoldMat);
  crease.rotation.x = Math.PI / 2;
  crease.position.set(0, 0.105, 0);
  bookRoot.add(crease);

  bookRoot.add(leftWing);
  bookRoot.add(rightWing);
  return { bookRoot, leftWing, rightWing, disposables: [leftTex, rightTex] };
}

/** 通用细节工具：弯曲木桩篱笆 */
function buildCurvedFence(radius, startAngle, endAngle, postsCount, centerX, centerZ) {
  const grp = new THREE.Group();
  const woodDark = flatMat(0x7d5533, { roughness: 0.86 });
  const woodLight = flatMat(0x966941, { roughness: 0.85 });
  const pts = [];

  for (let i = 0; i <= postsCount; i++) {
    const a = startAngle + (endAngle - startAngle) * (i / postsCount);
    const px = centerX + Math.cos(a) * radius;
    const pz = centerZ + Math.sin(a) * radius;
    pts.push(new THREE.Vector3(px, 0, pz));

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42 + (i % 2) * 0.04, 0.08), i % 2 ? woodDark : woodLight);
    post.position.set(px, 0.21, pz);
    post.rotation.y = -a;
    grp.add(post);
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = a.distanceTo(b);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const ang = Math.atan2(b.z - a.z, b.x - a.x);
    [0.14, 0.30].forEach(ry => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.03, 0.045, 0.035), woodLight);
      rail.position.set(mid.x, ry, mid.z);
      rail.rotation.y = -ang;
      grp.add(rail);
    });
  }
  return grp;
}

/** 通用细节工具：逐片色差红瓦/蓝瓦坡屋顶 */
function buildTiledGableRoof(width, depth, ridgeH, paletteHexes) {
  const grp = new THREE.Group();
  const slopeLen = Math.hypot(depth / 2 + 0.16, ridgeH);
  const slopeAng = Math.atan2(ridgeH, depth / 2 + 0.12);
  const baseMat = flatMat(paletteHexes[0], { roughness: 0.72 });

  // 内层屋顶实心山墙三角 + 底板
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-depth / 2, 0);
  gableShape.lineTo(depth / 2, 0);
  gableShape.lineTo(0, ridgeH);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: width - 0.04, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-(width - 0.04) / 2, 0, 0);
  const gableMesh = new THREE.Mesh(gableGeo, flatMat(0xefe6d5, { roughness: 0.85 }));
  grp.add(gableMesh);

  // 前后两面逐行瓦片（带微妙色差与凸起层次，一眼高级手作低多边形感！）
  const rows = 6;
  const cols = Math.max(6, Math.round(width * 4.5));
  const tileW = (width + 0.18) / cols;
  const tileH = slopeLen / rows;

  [-1, 1].forEach((side) => {
    const planeGrp = new THREE.Group();
    planeGrp.position.set(0, ridgeH, 0);
    planeGrp.rotation.x = side * (Math.PI / 2 - slopeAng);

    // 底层背板防漏光
    const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.22, slopeLen, 0.05), baseMat);
    backing.position.set(0, -slopeLen / 2, side * 0.01);
    planeGrp.add(backing);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hex = paletteHexes[(r * 5 + c * 3) % paletteHexes.length];
        const tMat = flatMat(hex, { roughness: 0.74 });
        const tile = new THREE.Mesh(new THREE.BoxGeometry(tileW * 0.94, tileH * 0.92, 0.055), tMat);
        const jitter = ((r + c) % 3 - 1) * 0.008;
        tile.position.set(
          -(width + 0.18) / 2 + (c + 0.5) * tileW,
          -(r + 0.52) * tileH,
          side * (0.045 + r * 0.006 + jitter)
        );
        planeGrp.add(tile);
      }
    }
    grp.add(planeGrp);
  });

  // 屋脊瓦条与锯齿装饰
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.11, 0.14), flatMat(paletteHexes[1], { roughness: 0.68 }));
  ridge.position.set(0, ridgeH + 0.04, 0);
  grp.add(ridge);

  return grp;
}

/** 通用细节工具：温暖发光格子窗 */
function buildGlowingWindow(w = 0.34, h = 0.42) {
  const grp = new THREE.Group();
  const frameMat = flatMat(0x4d3422, { roughness: 0.8 });
  const glowMat = flatMat(0xffe7a3, { roughness: 0.25, emissive: 0xffc65c, emissiveIntensity: 0.85 });

  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), glowMat);
  grp.add(pane);

  // 窗框四边 + 十字格栅
  const t = 0.036;
  const topB = new THREE.Mesh(new THREE.BoxGeometry(w + t, t, 0.06), frameMat); topB.position.y = h / 2;
  const botB = new THREE.Mesh(new THREE.BoxGeometry(w + t * 1.4, t * 1.2, 0.08), frameMat); botB.position.y = -h / 2;
  const leftB = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.06), frameMat); leftB.position.x = -w / 2;
  const rightB = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.06), frameMat); rightB.position.x = w / 2;
  const midV = new THREE.Mesh(new THREE.BoxGeometry(0.022, h, 0.055), frameMat);
  const midH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, 0.055), frameMat);
  grp.add(topB, botB, leftB, rightB, midV, midH);
  return grp;
}

// ============================================================================
// 场景 01：《纸上花园 · 红瓦木屋》(1:1 致敬参考图风格化低多边形工艺！)
// ============================================================================
function buildCottageGardenDiorama() {
  const root = new THREE.Group();
  const animRefs = { bird: null, smokes: [], flowers: [], water: null, beacon: null };

  const plasterMat = flatMat(0xf4ece0, { roughness: 0.86 });
  const timberMat = flatMat(0x523724, { roughness: 0.84 });
  const stoneMat = flatMat(0xb6a997, { roughness: 0.9 });
  const grassMat = flatMat(0xa5b77c, { roughness: 0.9 });
  const tilePalette = [0xa8382c, 0xbc4535, 0x8f2e24, 0xc9523d, 0x9b3428];

  // 1. 主红瓦木屋（半木骨架 + 发光窗 + 烟囱 + 左侧副屋）
  const houseGrp = new THREE.Group();
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 1.56), stoneMat);
  baseSlab.position.set(0.35, 0.07, -0.2);
  houseGrp.add(baseSlab);

  const mainWall = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.32, 1.42), plasterMat);
  mainWall.position.set(0.35, 0.78, -0.2);
  houseGrp.add(mainWall);

  // 都铎深胡桃木外露骨架（横梁、立柱、斜撑）
  const beamPositionsX = [-0.6, -0.12, 0.35, 0.82, 1.3];
  beamPositionsX.forEach(bx => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.34, 1.47), timberMat);
    col.position.set(bx, 0.78, -0.2);
    houseGrp.add(col);
  });
  [0.18, 0.78, 1.41].forEach(by => {
    const row = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.065, 1.48), timberMat);
    row.position.set(0.35, by, -0.2);
    houseGrp.add(row);
  });
  // 斜撑木条
  [-0.36, 0.58].forEach((bx, idx) => {
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 1.46), timberMat);
    diag.position.set(bx, 0.48, -0.2);
    diag.rotation.z = idx % 2 === 0 ? 0.38 : -0.38;
    houseGrp.add(diag);
  });

  // 正面 3 扇二楼发光窗 + 2 扇一楼发光窗 + 拱形橡木门
  [-0.36, 0.12, 0.60, 1.06].forEach((wx, idx) => {
    const winTop = buildGlowingWindow(0.30, 0.36);
    winTop.position.set(wx, 1.12, 0.52);
    houseGrp.add(winTop);
    if (idx !== 1) {
      const winBot = buildGlowingWindow(0.30, 0.38);
      winBot.position.set(wx, 0.48, 0.52);
      houseGrp.add(winBot);
    }
  });
  // 侧面发光窗
  const sideWin = buildGlowingWindow(0.32, 0.38);
  sideWin.rotation.y = Math.PI / 2;
  sideWin.position.set(1.33, 1.08, -0.2);
  houseGrp.add(sideWin);

  // 橡木大门 + 铜门把 + 石台阶
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.06), flatMat(0x6d472c, { roughness: 0.78 }));
  door.position.set(0.12, 0.44, 0.52);
  houseGrp.add(door);
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.24), stoneMat);
  step.position.set(0.12, 0.12, 0.62);
  houseGrp.add(step);

  // 主红瓦坡屋顶 + 砌砖烟囱
  const mainRoof = buildTiledGableRoof(2.08, 1.56, 0.92, tilePalette);
  mainRoof.position.set(0.35, 1.44, -0.2);
  houseGrp.add(mainRoof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.24), flatMat(0x8c4738, { roughness: 0.85 }));
  chimney.position.set(1.06, 2.15, -0.32);
  houseGrp.add(chimney);
  const chimTop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, 0.30), flatMat(0x693429, { roughness: 0.85 }));
  chimTop.position.set(1.06, 2.48, -0.32);
  houseGrp.add(chimTop);

  // 袅袅飘升的低多边形奶白炊烟
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.09 + i * 0.025, 0),
      flatMat(0xffffff, { transparent: true, opacity: 0.55 - i * 0.1, roughness: 0.9 })
    );
    puff.userData.noShadow = true;
    puff.position.set(1.06, 2.66 + i * 0.24, -0.32);
    houseGrp.add(puff);
    animRefs.smokes.push({ mesh: puff, phase: i * 1.55, baseX: 1.06, baseY: 2.66, baseZ: -0.32 });
  }

  // 左侧连体小屋（错落双屋顶层次，神还原参考图！）
  const wingWall = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.96, 1.18), plasterMat);
  wingWall.position.set(-1.12, 0.58, -0.06);
  houseGrp.add(wingWall);
  [-1.66, -1.12, -0.58].forEach(bx => {
    const wc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.98, 1.22), timberMat);
    wc.position.set(bx, 0.58, -0.06);
    houseGrp.add(wc);
  });
  const wingWin = buildGlowingWindow(0.32, 0.34);
  wingWin.position.set(-1.12, 0.66, 0.54);
  houseGrp.add(wingWin);
  const wingRoof = buildTiledGableRoof(1.24, 1.32, 0.66, tilePalette);
  wingRoof.position.set(-1.12, 1.06, -0.06);
  houseGrp.add(wingRoof);

  // 室内温暖灯光溢出
  const cottageGlow = new THREE.PointLight(0xffcb78, 0.95, 4.5);
  cottageGlow.position.set(0.35, 0.85, 0.95);
  houseGrp.add(cottageGlow);

  root.add(tagInteractive(houseGrp, 'cottage'));

  // 2. 屋脊上停落的小青鸟（参考图灵魂细节！）
  const birdGrp = new THREE.Group();
  const birdMat = flatMat(0x1f7e86, { roughness: 0.55 });
  const birdWingMat = flatMat(0x155d64, { roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), birdMat);
  body.scale.set(1.25, 0.92, 0.88);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.105, 0), birdMat);
  head.position.set(-0.14, 0.13, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 5), flatMat(0xe8a848));
  beak.rotation.z = Math.PI / 2; beak.position.set(-0.25, 0.12, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.11), birdWingMat);
  tail.position.set(0.18, 0.04, 0); tail.rotation.z = 0.35;
  const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.18), birdWingMat);
  lWing.position.set(0.02, 0.04, 0.12);
  const rWing = lWing.clone(); rWing.position.z = -0.12;
  birdGrp.add(body, head, beak, tail, lWing, rWing);
  birdGrp.position.set(0.28, 2.52, -0.20);
  birdGrp.rotation.y = 0.35;
  animRefs.bird = { group: birdGrp, lWing, rWing, baseY: 2.52 };
  root.add(tagInteractive(birdGrp, 'bird'));

  // 3. 左侧多层树冠大橡树 + 小草坪 + 木围栏
  const treeGrp = new THREE.Group();
  const lawnL = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.22, 0.06, 12), grassMat);
  lawnL.position.set(-2.22, 0.03, 0.32);
  treeGrp.add(lawnL);

  const trunkMat = flatMat(0x6e4a2d, { roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.02, 7), trunkMat);
  trunk.position.set(-2.35, 0.52, 0.15);
  trunk.rotation.z = -0.08;
  treeGrp.add(trunk);

  const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.55, 6), trunkMat);
  branchA.position.set(-2.15, 0.95, 0.22); branchA.rotation.z = -0.58;
  treeGrp.add(branchA);

  const leafColors = [0x4c7c3e, 0x62964b, 0x77aa58, 0x3f6b34];
  const canopySpecs = [
    [-2.42, 1.32, 0.16, 0.68, 0.24],
    [-2.08, 1.18, 0.28, 0.54, 0.20],
    [-2.62, 1.15, -0.05, 0.48, 0.19],
    [-2.32, 1.54, 0.14, 0.48, 0.21],
    [-2.28, 1.72, 0.12, 0.30, 0.16]
  ];
  canopySpecs.forEach(([x, y, z, rad, sy], i) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), flatMat(leafColors[i % leafColors.length], { roughness: 0.86 }));
    crown.scale.set(1.12, sy / rad * 1.45, 1.05);
    crown.position.set(x, y, z);
    treeGrp.add(crown);
  });

  // 左侧木栅栏
  const fenceL = buildCurvedFence(1.22, Math.PI * 0.25, Math.PI * 1.08, 7, -2.25, 0.28);
  treeGrp.add(fenceL);
  root.add(tagInteractive(treeGrp, 'tree'));

  // 4. 门口双橡木小木桶（点击叮咚彩蛋）
  const barrelGrp = new THREE.Group();
  const bWood = flatMat(0x8a5b35, { roughness: 0.82 });
  const bBand = flatMat(0x3b3532, { roughness: 0.5, metalness: 0.45 });
  [[-1.62, 0.18, 0.82], [-1.34, 0.15, 0.96]].forEach(([bx, by, bz], idx) => {
    const sc = idx === 0 ? 1 : 0.82;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * sc, 0.11 * sc, 0.32 * sc, 8), bWood);
    b.position.set(bx, by, bz);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.125 * sc, 0.015, 6, 12), bBand);
    r1.rotation.x = Math.PI / 2; r1.position.set(bx, by + 0.08 * sc, bz);
    const r2 = r1.clone(); r2.position.y = by - 0.08 * sc;
    barrelGrp.add(b, r1, r2);
  });
  root.add(tagInteractive(barrelGrp, 'barrel'));

  // 5. 右侧围栏蔬菜花园（胡萝卜、小卷心菜、野花朵朵！）
  const gardenGrp = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.08, 10), flatMat(0x7c5c40, { roughness: 0.95 }));
  soil.position.set(2.22, 0.04, 0.28);
  gardenGrp.add(soil);

  // 围栏
  const fenceR = buildCurvedFence(1.06, -Math.PI * 0.42, Math.PI * 0.72, 7, 2.22, 0.28);
  gardenGrp.add(fenceR);

  // 蔬菜与小红花
  const carrotMat = flatMat(0xe87332);
  const cabMat = flatMat(0x6da652);
  const flowerColors = [0xe85a6c, 0xf6c959, 0xffffff, 0xf29bb4];
  const veggies = [
    [1.92, 0.14, 0.06, 'carrot'], [2.18, 0.14, 0.14, 'carrot'], [2.46, 0.14, 0.04, 'carrot'],
    [2.04, 0.15, 0.48, 'cabbage'], [2.36, 0.15, 0.52, 'cabbage'], [2.62, 0.15, 0.32, 'cabbage'],
    [1.82, 0.16, 0.34, 'flower'], [2.52, 0.16, 0.62, 'flower'], [2.22, 0.16, -0.14, 'flower'], [1.96, 0.16, 0.72, 'flower']
  ];
  veggies.forEach(([vx, vy, vz, kind], idx) => {
    if (kind === 'carrot') {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 6), carrotMat);
      c.rotation.x = Math.PI; c.position.set(vx, vy, vz);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 5), cabMat);
      top.position.set(vx, vy + 0.12, vz);
      gardenGrp.add(c, top);
    } else if (kind === 'cabbage') {
      const cb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), cabMat);
      cb.position.set(vx, vy, vz);
      gardenGrp.add(cb);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 5), cabMat);
      stem.position.set(vx, vy, vz);
      const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), flatMat(flowerColors[idx % flowerColors.length]));
      bud.position.set(vx, vy + 0.11, vz);
      gardenGrp.add(stem, bud);
      animRefs.flowers.push({ mesh: bud, phase: idx });
    }
  });
  root.add(tagInteractive(gardenGrp, 'garden'));

  return { root, animRefs };
}

// ============================================================================
// 场景 02：《海风灯塔 · 蓝色港湾》（系列 2：海洋与探险多语言绘本）
// ============================================================================
function buildHarborLighthouseDiorama() {
  const root = new THREE.Group();
  const animRefs = { bird: null, smokes: [], flowers: [], boat: null, beacon: null };

  // 蔚蓝几何海面 + 暖沙滩礁石岛
  const sea = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.07, 3.8), flatMat(0x6fb1c9, { roughness: 0.35, metalness: 0.12 }));
  sea.position.set(0, 0.04, -0.1);
  root.add(sea);

  const island = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.95, 0.36, 9), flatMat(0xd9caa8, { roughness: 0.9 }));
  island.position.set(1.15, 0.20, -0.25);
  root.add(island);

  // 1. 红白条纹低多边形灯塔 + 旋转灯束
  const lhGrp = new THREE.Group();
  const stripes = [0xf6f0e4, 0xc9493b, 0xf6f0e4, 0xc9493b, 0xf6f0e4];
  stripes.forEach((col, i) => {
    const rBot = 0.56 - i * 0.055, rTop = 0.56 - (i + 1) * 0.055;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 0.42, 8), flatMat(col));
    seg.position.set(1.25, 0.58 + i * 0.42, -0.35);
    lhGrp.add(seg);
  });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.08, 8), flatMat(0x2e3b4e));
  deck.position.set(1.25, 2.66, -0.35);
  lhGrp.add(deck);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 8), flatMat(0xfff0b2, { emissive: 0xffcf66, emissiveIntensity: 1.0 }));
  lantern.position.set(1.25, 2.86, -0.35);
  lhGrp.add(lantern);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 8), flatMat(0xc9493b));
  cap.position.set(1.25, 3.18, -0.35);
  lhGrp.add(cap);

  // 旋转暖光灯束圆锥
  const beaconGrp = new THREE.Group();
  beaconGrp.position.set(1.25, 2.86, -0.35);
  const beamGeo = new THREE.ConeGeometry(0.42, 2.4, 12, 1, true);
  beamGeo.rotateZ(Math.PI / 2);
  beamGeo.translate(-1.2, 0, 0);
  const beam = new THREE.Mesh(beamGeo, flatMat(0xffe69c, { transparent: true, opacity: 0.24, emissive: 0xffd773, emissiveIntensity: 0.5 }));
  beam.userData.noShadow = true;
  beaconGrp.add(beam);
  lhGrp.add(beaconGrp);
  animRefs.beacon = beaconGrp;
  root.add(tagInteractive(lhGrp, 'lighthouse'));

  // 2. 守塔人小白屋
  const cabinGrp = new THREE.Group();
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.85), flatMat(0xf7f2e8));
  cw.position.set(0.22, 0.62, 0.12);
  const cr = buildTiledGableRoof(1.16, 0.96, 0.52, [0x3b6382, 0x4b7799, 0x2f516c]);
  cr.position.set(0.22, 0.98, 0.12);
  const cwin = buildGlowingWindow(0.28, 0.32);
  cwin.position.set(0.22, 0.66, 0.56);
  cabinGrp.add(cw, cr, cwin);
  root.add(tagInteractive(cabinGrp, 'cabin'));

  // 3. 木栈桥
  const pierGrp = new THREE.Group();
  const pMat = flatMat(0x8a623f);
  for (let i = 0; i < 6; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.62), pMat);
    plank.position.set(-0.75 - i * 0.22, 0.24, 0.38);
    pierGrp.add(plank);
  }
  [-0.85, -1.4, -1.9].forEach(px => {
    [0.12, 0.64].forEach(pz => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.38, 6), flatMat(0x69492d));
      post.position.set(px, 0.18, pz);
      pierGrp.add(post);
    });
  });
  root.add(tagInteractive(pierGrp, 'pier'));

  // 4. 摇曳白色小帆船
  const boatGrp = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.44), flatMat(0x8e4b38));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.15, 6), flatMat(0x5e3e26));
  mast.position.y = 0.62;
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.92, 3), flatMat(0xfffdf6));
  sail.position.set(0.06, 0.66, 0); sail.scale.set(1, 1, 0.15);
  boatGrp.add(hull, mast, sail);
  boatGrp.position.set(-2.05, 0.20, -0.58);
  animRefs.boat = { group: boatGrp, baseY: 0.20 };
  root.add(tagInteractive(boatGrp, 'boat'));

  // 5. 礁石小白海鸥
  const gullGrp = new THREE.Group();
  const gb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), flatMat(0xffffff));
  gb.scale.set(1.3, 0.85, 0.85);
  const gh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), flatMat(0xffffff));
  gh.position.set(-0.14, 0.12, 0);
  const gbk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.10, 5), flatMat(0xf2a33a));
  gbk.rotation.z = Math.PI / 2; gbk.position.set(-0.24, 0.11, 0);
  const gwL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.22), flatMat(0xd6dee6)); gwL.position.set(0.02, 0.04, 0.14);
  const gwR = gwL.clone(); gwR.position.z = -0.14;
  gullGrp.add(gb, gh, gbk, gwL, gwR);
  gullGrp.position.set(2.15, 0.52, 0.48);
  animRefs.bird = { group: gullGrp, lWing: gwL, rWing: gwR, baseY: 0.52 };
  root.add(tagInteractive(gullGrp, 'gull'));

  return { root, animRefs };
}

// ============================================================================
// 场景 03：《月光烘焙屋 · 奶油蛋糕花园》（适配绘本系列 3 & 3D 生日立体贺卡！）
// ============================================================================
function buildBakeryBirthdayDiorama() {
  const root = new THREE.Group();
  const animRefs = { bird: null, smokes: [], flowers: [], flame: null };

  const creamWall = flatMat(0xfff7ea, { roughness: 0.84 });
  const woodMat = flatMat(0x7d5336, { roughness: 0.82 });
  const roofPal = [0xd67486, 0xe58b9b, 0xc26174, 0xeb9aa9];

  // 1. 法式奶油烘焙屋 + 粉白条纹遮阳篷
  const shopGrp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.24, 1.38), creamWall);
  body.position.set(-0.2, 0.68, -0.32);
  shopGrp.add(body);

  const roof = buildTiledGableRoof(2.08, 1.52, 0.86, roofPal);
  roof.position.set(-0.2, 1.30, -0.32);
  shopGrp.add(roof);

  // 粉白条纹遮阳篷
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.48), flatMat(i % 2 === 0 ? 0xe58b9b : 0xfffdf8));
    seg.position.set(-0.9 + i * 0.28, 0.88, 0.54);
    seg.rotation.x = 0.36;
    shopGrp.add(seg);
  }
  const winL = buildGlowingWindow(0.46, 0.42); winL.position.set(-0.68, 0.54, 0.38);
  const winR = buildGlowingWindow(0.46, 0.42); winR.position.set(0.32, 0.54, 0.38);
  shopGrp.add(winL, winR);

  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), flatMat(0xc48a6b));
  chim.position.set(-0.88, 1.98, -0.42);
  shopGrp.add(chim);
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + i * 0.02, 0), flatMat(0xfff4f6, { transparent: true, opacity: 0.55 - i * 0.1 }));
    puff.userData.noShadow = true;
    puff.position.set(-0.88, 2.42 + i * 0.22, -0.42);
    shopGrp.add(puff);
    animRefs.smokes.push({ mesh: puff, phase: i * 1.4, baseX: -0.88, baseY: 2.42, baseZ: -0.42 });
  }
  const shopLight = new THREE.PointLight(0xffcf88, 1.0, 4.5);
  shopLight.position.set(-0.2, 0.85, 0.95);
  shopGrp.add(shopLight);
  root.add(tagInteractive(shopGrp, 'bakery'));

  // 2. 庭院中央：3 层奶油草莓生日蛋糕圆桌（可点吹蜡烛！）
  const cakeGrp = new THREE.Group();
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 10), flatMat(0xfffaf2));
  tableTop.position.set(1.65, 0.36, 0.35);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.36, 8), woodMat);
  tableLeg.position.set(1.65, 0.18, 0.35);
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.24, 12), flatMat(0xfff3de));
  tier1.position.set(1.65, 0.52, 0.35);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.20, 12), flatMat(0xffd6e0));
  tier2.position.set(1.65, 0.74, 0.35);
  const berry = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), flatMat(0xe04658));
  berry.position.set(1.65, 0.89, 0.35);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6), flatMat(0xffe194));
  candle.position.set(1.65, 1.02, 0.35);
  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), flatMat(0xffcf56, { emissive: 0xffa822, emissiveIntensity: 1.2 }));
  flame.position.set(1.65, 1.19, 0.35);
  flame.scale.set(0.75, 1.4, 0.75);
  animRefs.flame = flame;
  cakeGrp.add(tableTop, tableLeg, tier1, tier2, berry, candle, flame);
  root.add(tagInteractive(cakeGrp, 'cake'));

  // 3. 左侧低多边形樱花树
  const sakuraGrp = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 0.98, 7), woodMat);
  trunk.position.set(-2.15, 0.49, 0.22);
  sakuraGrp.add(trunk);
  const pinks = [0xf7b8c6, 0xfad2dc, 0xee96ac, 0xffe4eb];
  [[-2.22, 1.25, 0.22, 0.62], [-1.88, 1.12, 0.36, 0.46], [-2.42, 1.08, 0.05, 0.44], [-2.12, 1.52, 0.18, 0.42]].forEach(([x, y, z, r], i) => {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), flatMat(pinks[i % pinks.length]));
    c.scale.set(1.15, 0.62, 1.08); c.position.set(x, y, z);
    sakuraGrp.add(c);
  });
  sakuraGrp.add(buildCurvedFence(1.08, Math.PI * 0.25, Math.PI * 1.05, 6, -2.05, 0.28));
  root.add(tagInteractive(sakuraGrp, 'sakura'));

  // 4. 暖光法式路灯
  const lampGrp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.38, 6), flatMat(0x3a322d));
  pole.position.set(0.95, 0.69, 0.85);
  const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), flatMat(0xfff0b2, { emissive: 0xffcc66, emissiveIntensity: 1.0 }));
  globe.position.set(0.95, 1.44, 0.85);
  lampGrp.add(pole, globe);
  root.add(tagInteractive(lampGrp, 'lamp'));

  // 5. 门口坐着的低多边形焦糖小熊面包师
  const bearGrp = new THREE.Group();
  const bMat = flatMat(0xb67a4b);
  const bBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), bMat);
  bBody.position.y = 0.22;
  const bHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), bMat);
  bHead.position.y = 0.48;
  const earL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), bMat); earL.position.set(-0.11, 0.60, 0);
  const earR = earL.clone(); earR.position.x = 0.11;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.14, 7), flatMat(0xffffff)); hat.position.y = 0.66;
  bearGrp.add(bBody, bHead, earL, earR, hat);
  bearGrp.position.set(-0.18, 0.02, 0.88);
  root.add(tagInteractive(bearGrp, 'bear'));

  return { root, animRefs };
}

const DIORAMA_BUILDERS = {
  cottage: {
    coverColor: 0x1d4536,
    build: buildCottageGardenDiorama
  },
  lighthouse: {
    coverColor: 0x1f3856,
    build: buildHarborLighthouseDiorama
  },
  bakery: {
    coverColor: 0x6b3343,
    build: buildBakeryBirthdayDiorama
  }
};

/**
 * 挂载真 Three.js 风格化低多边形 3D 立体纸上微缩书本展台
 */
export function mountPopupBook3D(container, options = {}) {
  const {
    sceneId = 'cottage',
    pageText = {},
    onObjectClick = null
  } = options;

  container.innerHTML = '';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6f2e9);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const camState = { yaw: 0.34, pitch: 0.48, dist: 10.6, targetYaw: 0.34, targetPitch: 0.48, targetDist: 10.6, autoOrbit: false };

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.cursor = 'grab';
  container.appendChild(renderer.domElement);

  // 午后暖阳柔光无影棚光照系统
  const hemi = new THREE.HemisphereLight(0xfffdf6, 0xded2be, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff3dc, 1.55);
  sun.position.set(5.6, 8.8, 5.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.left = -6;
  sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -6;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xeef5ff, 0.42);
  fill.position.set(-5.5, 4.0, -4.5);
  scene.add(fill);

  // 无影棚底面柔和接影
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.ShadowMaterial({ opacity: 0.14 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.22;
  floor.receiveShadow = true;
  scene.add(floor);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  // 点击交互弹跳动画队列 & 暖金微粒爆发
  const bounces = new Map();
  const sparkCount = 90;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = Array.from({ length: sparkCount }, () => ({ vx: 0, vy: 0, vz: 0, life: 0 }));
  for (let i = 0; i < sparkCount; i++) sparkPos[i * 3 + 1] = -99;
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: 0xf4c25e, size: 0.14, transparent: true, opacity: 0 });
  const sparkPts = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparkPts);

  function burst3D(pos) {
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = pos.x; sparkPos[i * 3 + 1] = pos.y + 0.4; sparkPos[i * 3 + 2] = pos.z;
      const a = Math.random() * Math.PI * 2, sp = 0.8 + Math.random() * 2.4;
      sparkVel[i] = { vx: Math.cos(a) * sp, vy: 1.2 + Math.random() * 2.4, vz: Math.sin(a) * sp, life: 1 };
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkMat.opacity = 0.95;
  }

  let currentBook = null;
  let currentDiorama = null;
  let currentAnimRefs = {};
  let isClosed = false;
  let foldCur = 0; // 0 = 完全展开，1 = 合上书本

  function clearStage() {
    while (stageRoot.children.length > 0) {
      const ch = stageRoot.children[0];
      stageRoot.remove(ch);
      ch.traverse(n => {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          if (Array.isArray(n.material)) n.material.forEach(m => m.dispose());
          else n.material.dispose();
        }
      });
    }
    currentBook?.disposables?.forEach(d => d?.dispose?.());
    bounces.clear();
  }

  function loadScene(nextSceneId, nextPageText = {}) {
    clearStage();
    const spec = DIORAMA_BUILDERS[nextSceneId] || DIORAMA_BUILDERS.cottage;
    currentBook = buildHardcoverBook({ coverColor: spec.coverColor, ...nextPageText });
    stageRoot.add(currentBook.bookRoot);

    const built = spec.build();
    currentDiorama = built.root;
    currentDiorama.position.y = 0.11;
    currentAnimRefs = built.animRefs || {};
    stageRoot.add(currentDiorama);

    // 每次切换都来一次优雅的「书页弹起 Pop-Up」仪式感！
    isClosed = false;
    foldCur = 0.85;
  }

  loadScene(sceneId, pageText);

  // 射线检测与 360° 丝滑阻尼环视
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragging = false, startX = 0, startY = 0, moved = 0;

  const dom = renderer.domElement;
  const onDown = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    dragging = true; startX = pt.clientX; startY = pt.clientY; moved = 0;
    dom.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - startX, dy = pt.clientY - startY;
    moved += Math.abs(dx) + Math.abs(dy);
    startX = pt.clientX; startY = pt.clientY;
    camState.targetYaw -= dx * 0.0068;
    camState.targetPitch = Math.max(0.18, Math.min(1.18, camState.targetPitch + dy * 0.0055));
  };
  const onUp = (e) => {
    if (!dragging) return;
    dragging = false; dom.style.cursor = 'grab';
    if (moved < 10 && !isClosed && currentDiorama) {
      const pt = e.changedTouches ? e.changedTouches[0] : e;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(currentDiorama.children, true);
      const hit = hits.find(h => h.object.userData?.interactId);
      if (hit) {
        const id = hit.object.userData.interactId;
        // 找到顶层交互组触发弹跳
        let grp = hit.object;
        while (grp.parent && grp.parent !== currentDiorama) grp = grp.parent;
        bounces.set(grp, { t: 0 });
        burst3D(hit.point);
        onObjectClick?.(id);
      }
    }
  };
  const onWheel = (e) => {
    e.preventDefault();
    camState.targetDist = Math.max(6.8, Math.min(14.5, camState.targetDist + e.deltaY * 0.006));
  };

  dom.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  dom.addEventListener('touchstart', onDown, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  function resize() {
    const w = Math.max(280, container.clientWidth || 640);
    const h = Math.max(260, container.clientHeight || 460);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(container);

  let rafId = 0, lastTs = performance.now();
  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now * 0.001;

    if (camState.autoOrbit && !dragging) camState.targetYaw += dt * 0.24;
    camState.yaw += (camState.targetYaw - camState.yaw) * 0.09;
    camState.pitch += (camState.targetPitch - camState.pitch) * 0.09;
    camState.dist += (camState.targetDist - camState.dist) * 0.09;

    camera.position.set(
      Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.dist,
      Math.sin(camState.pitch) * camState.dist + 0.55,
      Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.dist
    );
    camera.lookAt(0, 0.72, 0);

    // 书本合上 ↔ 立体弹起物理插值
    const targetFold = isClosed ? 1 : 0;
    foldCur += (targetFold - foldCur) * 0.09;
    if (currentBook && currentDiorama) {
      currentBook.leftWing.rotation.z = -foldCur * 1.48;
      currentBook.rightWing.rotation.z = foldCur * 1.48;
      const popScale = Math.max(0.001, 1 - foldCur * 1.05);
      currentDiorama.scale.set(1 - foldCur * 0.2, popScale, 1 - foldCur * 0.15);
      currentDiorama.visible = popScale > 0.02;
    }

    // 场景鲜活微动态（炊烟袅袅、小鸟呼吸振翅、灯塔旋转光束、帆船摇曳、烛火跳动）
    if (currentAnimRefs.smokes) {
      currentAnimRefs.smokes.forEach(sm => {
        const cyc = (t * 0.55 + sm.phase) % 1;
        sm.mesh.position.y = sm.baseY + cyc * 0.95;
        sm.mesh.position.x = sm.baseX + Math.sin(t * 1.4 + sm.phase) * 0.10;
        sm.mesh.scale.setScalar(0.65 + cyc * 0.85);
        sm.mesh.material.opacity = (1 - cyc) * 0.52;
      });
    }
    if (currentAnimRefs.bird) {
      const b = currentAnimRefs.bird;
      b.group.position.y = b.baseY + Math.abs(Math.sin(t * 2.2)) * 0.04;
      b.lWing.rotation.x = Math.sin(t * 6.5) * 0.18;
      b.rWing.rotation.x = -Math.sin(t * 6.5) * 0.18;
    }
    if (currentAnimRefs.beacon) currentAnimRefs.beacon.rotation.y = t * 0.9;
    if (currentAnimRefs.boat) {
      currentAnimRefs.boat.group.position.y = currentAnimRefs.boat.baseY + Math.sin(t * 1.8) * 0.045;
      currentAnimRefs.boat.group.rotation.z = Math.sin(t * 1.5) * 0.07;
    }
    if (currentAnimRefs.flame) {
      currentAnimRefs.flame.scale.set(0.75 + Math.sin(t * 12) * 0.08, 1.35 + Math.cos(t * 10) * 0.18, 0.75);
    }

    // 物件点击弹跳弹簧
    bounces.forEach((st, grp) => {
      st.t += dt * 5.2;
      if (st.t >= Math.PI) { grp.scale.set(1, 1, 1); bounces.delete(grp); }
      else {
        const s = 1 + Math.sin(st.t) * 0.16;
        grp.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
      }
    });

    // 3D 金粉粒子爆发
    if (sparkMat.opacity > 0.01) {
      for (let i = 0; i < sparkCount; i++) {
        const sv = sparkVel[i];
        sv.vy -= 4.2 * dt;
        sparkPos[i * 3] += sv.vx * dt;
        sparkPos[i * 3 + 1] += sv.vy * dt;
        sparkPos[i * 3 + 2] += sv.vz * dt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparkMat.opacity = Math.max(0, sparkMat.opacity - dt * 0.9);
    }

    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    loadScene,
    toggleFold() { isClosed = !isClosed; return isClosed; },
    toggleOrbit() { camState.autoOrbit = !camState.autoOrbit; return camState.autoOrbit; },
    resetView() { camState.targetYaw = 0.34; camState.targetPitch = 0.48; camState.targetDist = 10.6; },
    pulseObject(interactId) {
      if (!currentDiorama) return;
      for (const ch of currentDiorama.children) {
        if (ch.userData?.interactId === interactId) {
          bounces.set(ch, { t: 0 });
          const box = new THREE.Box3().setFromObject(ch);
          burst3D(box.getCenter(new THREE.Vector3()));
          break;
        }
      }
    },
    snapshotDataUrl() { return renderer.domElement.toDataURL('image/png'); },
    destroy() {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      dom.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      dom.removeEventListener('touchstart', onDown);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      dom.removeEventListener('wheel', onWheel);
      clearStage();
      sparkGeo.dispose(); sparkMat.dispose();
      renderer.dispose();
    }
  };
}

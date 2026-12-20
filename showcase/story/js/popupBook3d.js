// ============================================================
// POPUP BOOK 3D · 风格化低多边形 3D 立体纸上微缩世界引擎（精修防穿模版）
// 核心修复与精工打磨：
//   1. 真正零穿模折纸合书物理：合上时先让立体微缩建筑顺滑折平收进书页内，再由右封面优雅合拢 180° 盖在左封面上，
//      完全合上后呈现一本饰有烫金压纹的精装硬壳书，任何角度绝不漏出内部模型！
//   2. 更高密度低多边形手工细节：石板小径、木百叶窗、屋脊尖顶、繁花灌木簇、多层叠翠树冠与柔和接触影。
//   3. 4 套风格化低多边形微缩场景：纸上花园红瓦木屋 / 海风灯塔港湾 / 月光烘焙蛋糕屋 / 玻璃花房婚礼请柬。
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
      child.castShadow = !child.userData.noShadow;
      child.receiveShadow = true;
    }
  });
  return obj;
}

/** 印刷优雅衬线文字的奶油书页贴图 */
function createPrintedPageTexture(side, plateLabel, titleText, subtitleText, accentHex = '#7B6753') {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');

  const g = side === 'left'
    ? ctx.createLinearGradient(0, 0, 1024, 0)
    : ctx.createLinearGradient(1024, 0, 0, 0);
  g.addColorStop(0, '#F7F1E5');
  g.addColorStop(0.84, '#F5EFE2');
  g.addColorStop(0.95, '#E6DDD0');
  g.addColorStop(1, '#D2C6B4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = 'rgba(130, 106, 78, 0.026)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect((i * 197) % 1024, (i * 313) % 1024, 2, 2);
  }

  ctx.strokeStyle = 'rgba(138, 118, 94, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 928, 928);

  ctx.save();
  ctx.translate(512, 874);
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

/** 精装书合上后朝上的烫金硬壳封面贴图（合上书本时也能像艺术品一样欣赏！） */
function createEmbossedCoverTexture(coverHexStr, titleText, subText) {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = coverHexStr;
  ctx.fillRect(0, 0, 1024, 1024);

  // 布纹精装肌理
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 1200; i++) {
    ctx.fillRect((i * 173) % 1024, (i * 257) % 1024, 3, 1);
  }

  // 双层法式烫金框线
  ctx.strokeStyle = '#D5B070';
  ctx.lineWidth = 5;
  ctx.strokeRect(72, 72, 880, 880);
  ctx.strokeStyle = 'rgba(213,176,112,0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(94, 94, 836, 836);

  // 居中植物细线徽章
  ctx.save();
  ctx.translate(512, 370);
  ctx.strokeStyle = '#DFBE82';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -48); ctx.lineTo(0, 48);
  ctx.moveTo(-26, -12); ctx.quadraticCurveTo(0, -34, 26, -12);
  ctx.moveTo(-30, 16); ctx.quadraticCurveTo(0, -8, 30, 16);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CA8F';
  ctx.font = 'italic 700 54px Georgia, "Songti SC", serif';
  ctx.fillText(titleText || 'The Little Garden', 512, 540);

  ctx.fillStyle = 'rgba(232,202,143,0.78)';
  ctx.font = '600 24px Georgia, "PingFang SC", serif';
  ctx.fillText(subText || 'STYLIZED 3D POP-UP EDITION', 512, 600);

  ctx.fillStyle = 'rgba(232,202,143,0.55)';
  ctx.font = '500 20px "PingFang SC", sans-serif';
  ctx.fillText('点击「展开」按钮唤醒立体微缩世界', 512, 820);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** 构建精装立体书本底座（右封翼 0°→180° 优雅合盖在左封翼上，100% 零穿模） */
function buildHardcoverBook(options = {}) {
  const {
    coverColor = 0x1d4536,
    coverHexStr = '#1D4536',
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
  const embossedCoverTex = createEmbossedCoverTexture(coverHexStr, rightTitle, rightSub);

  const leftPageMat = new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.88, metalness: 0.0 });
  const rightPageMat = new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.88, metalness: 0.0 });
  const embossedCoverMat = new THREE.MeshStandardMaterial({ map: embossedCoverTex, roughness: 0.68, metalness: 0.14 });

  const pageW = 3.85, pageD = 4.9, pageH = 0.20;

  // 左半本（稳稳平放桌面作为承托底座）
  const leftWing = new THREE.Group();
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

  // 右半本（绕书脊中轴 pivotY = +0.10 向上翻转 180° 精准盖在左半本上方！）
  const rightPivot = new THREE.Group();
  rightPivot.position.set(0, 0.10, 0);

  // 右硬壳底面（-Y 面，翻过 180° 后变成朝上的烫金精装封面！）
  const rCover = new THREE.Mesh(new THREE.BoxGeometry(pageW + 0.18, 0.09, pageD + 0.24), [
    coverMat, coverMat, coverMat, embossedCoverMat, coverMat, coverMat
  ]);
  rCover.position.set((pageW + 0.12) / 2, -0.24, 0);
  rCover.castShadow = true; rCover.receiveShadow = true;
  rightPivot.add(rCover);

  const rPages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageD), [
    pageEdgeMat, pageEdgeMat, rightPageMat, pageEdgeMat, pageEdgeMat, pageEdgeMat
  ]);
  rPages.position.set(pageW / 2 + 0.02, -0.10, 0);
  rPages.castShadow = true; rPages.receiveShadow = true;
  rightPivot.add(rPages);

  // 中央硬壳书脊 + 细金书签线
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, pageD + 0.24), coverMat);
  spine.position.set(0, -0.15, 0);
  bookRoot.add(spine);

  const crease = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, pageD, 8), spineGoldMat);
  crease.rotation.x = Math.PI / 2;
  crease.position.set(0, 0.105, 0);
  bookRoot.add(crease);

  bookRoot.add(leftWing);
  bookRoot.add(rightPivot);
  return { bookRoot, leftWing, rightPivot, disposables: [leftTex, rightTex, embossedCoverTex] };
}

/** 弯曲木桩篱笆 */
function buildCurvedFence(radius, startAngle, endAngle, postsCount, centerX, centerZ) {
  const grp = new THREE.Group();
  const woodDark = flatMat(0x78502f, { roughness: 0.86 });
  const woodLight = flatMat(0x94673f, { roughness: 0.85 });
  const pts = [];

  for (let i = 0; i <= postsCount; i++) {
    const a = startAngle + (endAngle - startAngle) * (i / postsCount);
    const px = centerX + Math.cos(a) * radius;
    const pz = centerZ + Math.sin(a) * radius;
    pts.push(new THREE.Vector3(px, 0, pz));

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.42 + (i % 2) * 0.04, 0.075), i % 2 ? woodDark : woodLight);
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
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.03, 0.044, 0.034), woodLight);
      rail.position.set(mid.x, ry, mid.z);
      rail.rotation.y = -ang;
      grp.add(rail);
    });
  }
  return grp;
}

/** 逐片色差红瓦/蓝瓦坡屋顶（加精致屋檐收边与山墙装饰） */
function buildTiledGableRoof(width, depth, ridgeH, paletteHexes) {
  const grp = new THREE.Group();
  const slopeLen = Math.hypot(depth / 2 + 0.18, ridgeH);
  const slopeAng = Math.atan2(ridgeH, depth / 2 + 0.14);
  const baseMat = flatMat(paletteHexes[0], { roughness: 0.72 });

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-depth / 2, 0);
  gableShape.lineTo(depth / 2, 0);
  gableShape.lineTo(0, ridgeH);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: width - 0.04, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-(width - 0.04) / 2, 0, 0);
  grp.add(new THREE.Mesh(gableGeo, flatMat(0xefe6d5, { roughness: 0.85 })));

  const rows = 7;
  const cols = Math.max(7, Math.round(width * 4.8));
  const tileW = (width + 0.22) / cols;
  const tileH = slopeLen / rows;

  [-1, 1].forEach((side) => {
    const planeGrp = new THREE.Group();
    planeGrp.position.set(0, ridgeH, 0);
    planeGrp.rotation.x = side * (Math.PI / 2 - slopeAng);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, slopeLen, 0.05), baseMat);
    backing.position.set(0, -slopeLen / 2, side * 0.01);
    planeGrp.add(backing);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hex = paletteHexes[(r * 5 + c * 3) % paletteHexes.length];
        const tile = new THREE.Mesh(new THREE.BoxGeometry(tileW * 0.93, tileH * 0.90, 0.055), flatMat(hex, { roughness: 0.74 }));
        const jitter = ((r + c) % 3 - 1) * 0.007;
        tile.position.set(
          -(width + 0.22) / 2 + (c + 0.5) * tileW,
          -(r + 0.52) * tileH,
          side * (0.045 + r * 0.005 + jitter)
        );
        planeGrp.add(tile);
      }
    }
    grp.add(planeGrp);
  });

  // 屋脊瓦条 + 锯齿细饰
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, 0.11, 0.14), flatMat(paletteHexes[1], { roughness: 0.68 }));
  ridge.position.set(0, ridgeH + 0.04, 0);
  grp.add(ridge);

  for (let i = 0; i < cols; i += 2) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), flatMat(paletteHexes[2]));
    fin.position.set(-(width + 0.12) / 2 + (i + 0.5) * tileW, ridgeH + 0.12, 0);
    grp.add(fin);
  }
  return grp;
}

/** 温暖发光格子窗（加窗台花箱可选细节） */
function buildGlowingWindow(w = 0.34, h = 0.42, withFlowerBox = false) {
  const grp = new THREE.Group();
  const frameMat = flatMat(0x4a3120, { roughness: 0.8 });
  const glowMat = flatMat(0xffe7a3, { roughness: 0.25, emissive: 0xffc65c, emissiveIntensity: 0.88 });

  grp.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), glowMat));
  const t = 0.036;
  const topB = new THREE.Mesh(new THREE.BoxGeometry(w + t, t, 0.06), frameMat); topB.position.y = h / 2;
  const botB = new THREE.Mesh(new THREE.BoxGeometry(w + t * 1.5, t * 1.25, 0.09), frameMat); botB.position.y = -h / 2;
  const leftB = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.06), frameMat); leftB.position.x = -w / 2;
  const rightB = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.06), frameMat); rightB.position.x = w / 2;
  const midV = new THREE.Mesh(new THREE.BoxGeometry(0.022, h, 0.055), frameMat);
  const midH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, 0.055), frameMat);
  grp.add(topB, botB, leftB, rightB, midV, midH);

  if (withFlowerBox) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, 0.09), flatMat(0x7b5233));
    box.position.set(0, -h / 2 - 0.04, 0.05);
    grp.add(box);
    [-0.08, 0, 0.08].forEach((fx, i) => {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), flatMat(i === 1 ? 0xf6c959 : 0xe86c7c));
      fl.position.set(fx, -h / 2 + 0.015, 0.06);
      grp.add(fl);
    });
  }
  return grp;
}

// ============================================================================
// 场景 01：《纸上花园 · 红瓦木屋》
// ============================================================================
function buildCottageGardenDiorama() {
  const root = new THREE.Group();
  const animRefs = { bird: null, smokes: [], flowers: [] };

  const plasterMat = flatMat(0xf4ece0, { roughness: 0.86 });
  const timberMat = flatMat(0x523724, { roughness: 0.84 });
  const stoneMat = flatMat(0xb6a997, { roughness: 0.9 });
  const grassMat = flatMat(0xa5b77c, { roughness: 0.9 });
  const tilePalette = [0xa8382c, 0xbc4535, 0x8f2e24, 0xc9523d, 0x9b3428];

  const houseGrp = new THREE.Group();
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 1.56), stoneMat);
  baseSlab.position.set(0.35, 0.07, -0.2);
  houseGrp.add(baseSlab);

  const mainWall = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.32, 1.42), plasterMat);
  mainWall.position.set(0.35, 0.78, -0.2);
  houseGrp.add(mainWall);

  [-0.6, -0.12, 0.35, 0.82, 1.3].forEach(bx => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.34, 1.47), timberMat);
    col.position.set(bx, 0.78, -0.2);
    houseGrp.add(col);
  });
  [0.18, 0.78, 1.41].forEach(by => {
    const row = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.065, 1.48), timberMat);
    row.position.set(0.35, by, -0.2);
    houseGrp.add(row);
  });
  [-0.36, 0.58].forEach((bx, idx) => {
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 1.46), timberMat);
    diag.position.set(bx, 0.48, -0.2);
    diag.rotation.z = idx % 2 === 0 ? 0.38 : -0.38;
    houseGrp.add(diag);
  });

  [-0.36, 0.12, 0.60, 1.06].forEach((wx, idx) => {
    const winTop = buildGlowingWindow(0.30, 0.36, idx === 0 || idx === 3);
    winTop.position.set(wx, 1.12, 0.52);
    houseGrp.add(winTop);
    if (idx !== 1) {
      const winBot = buildGlowingWindow(0.30, 0.38, false);
      winBot.position.set(wx, 0.48, 0.52);
      houseGrp.add(winBot);
    }
  });
  const sideWin = buildGlowingWindow(0.32, 0.38, true);
  sideWin.rotation.y = Math.PI / 2;
  sideWin.position.set(1.33, 1.08, -0.2);
  houseGrp.add(sideWin);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.06), flatMat(0x6d472c, { roughness: 0.78 }));
  door.position.set(0.12, 0.44, 0.52);
  houseGrp.add(door);
  // 门前石板小径（提升手工质感）
  [[0.12, 0.04, 0.66, 0.46, 0.24], [0.16, 0.03, 0.96, 0.34, 0.18], [0.06, 0.03, 1.22, 0.28, 0.16]].forEach(([sx, sy, sz, sw, sd]) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(sw, sy * 2, sd), stoneMat);
    st.position.set(sx, sy, sz);
    houseGrp.add(st);
  });

  const mainRoof = buildTiledGableRoof(2.08, 1.56, 0.92, tilePalette);
  mainRoof.position.set(0.35, 1.44, -0.2);
  houseGrp.add(mainRoof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.66, 0.24), flatMat(0x8c4738, { roughness: 0.85 }));
  chimney.position.set(1.06, 2.15, -0.32);
  houseGrp.add(chimney);
  const chimTop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.08, 0.30), flatMat(0x693429, { roughness: 0.85 }));
  chimTop.position.set(1.06, 2.48, -0.32);
  houseGrp.add(chimTop);

  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.085 + i * 0.022, 0),
      flatMat(0xffffff, { transparent: true, opacity: 0.52 - i * 0.1, roughness: 0.9 })
    );
    puff.userData.noShadow = true;
    puff.position.set(1.06, 2.66 + i * 0.24, -0.32);
    houseGrp.add(puff);
    animRefs.smokes.push({ mesh: puff, phase: i * 1.55, baseX: 1.06, baseY: 2.66, baseZ: -0.32 });
  }

  const wingWall = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.96, 1.18), plasterMat);
  wingWall.position.set(-1.12, 0.58, -0.06);
  houseGrp.add(wingWall);
  [-1.66, -1.12, -0.58].forEach(bx => {
    const wc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.98, 1.22), timberMat);
    wc.position.set(bx, 0.58, -0.06);
    houseGrp.add(wc);
  });
  const wingWin = buildGlowingWindow(0.32, 0.34, true);
  wingWin.position.set(-1.12, 0.66, 0.54);
  houseGrp.add(wingWin);
  const wingRoof = buildTiledGableRoof(1.24, 1.32, 0.66, tilePalette);
  wingRoof.position.set(-1.12, 1.06, -0.06);
  houseGrp.add(wingRoof);

  const cottageGlow = new THREE.PointLight(0xffcb78, 0.9, 4.4);
  cottageGlow.position.set(0.35, 0.85, 0.95);
  houseGrp.add(cottageGlow);
  root.add(tagInteractive(houseGrp, 'cottage'));

  // 屋脊小青鸟
  const birdGrp = new THREE.Group();
  const birdMat = flatMat(0x1f7e86, { roughness: 0.55 });
  const birdWingMat = flatMat(0x155d64, { roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), birdMat); body.scale.set(1.25, 0.92, 0.88);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.105, 0), birdMat); head.position.set(-0.14, 0.13, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 5), flatMat(0xe8a848)); beak.rotation.z = Math.PI / 2; beak.position.set(-0.25, 0.12, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.11), birdWingMat); tail.position.set(0.18, 0.04, 0); tail.rotation.z = 0.35;
  const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.18), birdWingMat); lWing.position.set(0.02, 0.04, 0.12);
  const rWing = lWing.clone(); rWing.position.z = -0.12;
  birdGrp.add(body, head, beak, tail, lWing, rWing);
  birdGrp.position.set(0.28, 2.54, -0.20); birdGrp.rotation.y = 0.35;
  animRefs.bird = { group: birdGrp, lWing, rWing, baseY: 2.54 };
  root.add(tagInteractive(birdGrp, 'bird'));

  // 左侧多层树冠大橡树 + 小草坪 + 木围栏 + 灌木花丛
  const treeGrp = new THREE.Group();
  const lawnL = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.22, 0.06, 12), grassMat);
  lawnL.position.set(-2.22, 0.03, 0.32);
  treeGrp.add(lawnL);

  const trunkMat = flatMat(0x6e4a2d, { roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.02, 7), trunkMat);
  trunk.position.set(-2.35, 0.52, 0.15); trunk.rotation.z = -0.08;
  treeGrp.add(trunk);
  const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.55, 6), trunkMat);
  branchA.position.set(-2.15, 0.95, 0.22); branchA.rotation.z = -0.58;
  treeGrp.add(branchA);

  const leafColors = [0x4c7c3e, 0x62964b, 0x77aa58, 0x3f6b34];
  [[-2.42, 1.32, 0.16, 0.68, 0.24], [-2.08, 1.18, 0.28, 0.54, 0.20], [-2.62, 1.15, -0.05, 0.48, 0.19], [-2.32, 1.54, 0.14, 0.48, 0.21], [-2.28, 1.72, 0.12, 0.30, 0.16]].forEach(([x, y, z, rad, sy], i) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), flatMat(leafColors[i % leafColors.length], { roughness: 0.86 }));
    crown.scale.set(1.12, sy / rad * 1.45, 1.05);
    crown.position.set(x, y, z);
    treeGrp.add(crown);
  });
  treeGrp.add(buildCurvedFence(1.22, Math.PI * 0.25, Math.PI * 1.08, 7, -2.25, 0.28));
  root.add(tagInteractive(treeGrp, 'tree'));

  // 橡木小木桶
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

  // 右侧围栏蔬菜花园
  const gardenGrp = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.08, 10), flatMat(0x7c5c40, { roughness: 0.95 }));
  soil.position.set(2.22, 0.04, 0.28);
  gardenGrp.add(soil);
  gardenGrp.add(buildCurvedFence(1.06, -Math.PI * 0.42, Math.PI * 0.72, 7, 2.22, 0.28));

  const carrotMat = flatMat(0xe87332);
  const cabMat = flatMat(0x6da652);
  const flowerColors = [0xe85a6c, 0xf6c959, 0xffffff, 0xf29bb4];
  [[1.92, 0.14, 0.06, 'carrot'], [2.18, 0.14, 0.14, 'carrot'], [2.46, 0.14, 0.04, 'carrot'],
   [2.04, 0.15, 0.48, 'cabbage'], [2.36, 0.15, 0.52, 'cabbage'], [2.62, 0.15, 0.32, 'cabbage'],
   [1.82, 0.16, 0.34, 'flower'], [2.52, 0.16, 0.62, 'flower'], [2.22, 0.16, -0.14, 'flower'], [1.96, 0.16, 0.72, 'flower']
  ].forEach(([vx, vy, vz, kind], idx) => {
    if (kind === 'carrot') {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 6), carrotMat); c.rotation.x = Math.PI; c.position.set(vx, vy, vz);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 5), cabMat); top.position.set(vx, vy + 0.12, vz);
      gardenGrp.add(c, top);
    } else if (kind === 'cabbage') {
      const cb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), cabMat); cb.position.set(vx, vy, vz);
      gardenGrp.add(cb);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 5), cabMat); stem.position.set(vx, vy, vz);
      const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), flatMat(flowerColors[idx % flowerColors.length])); bud.position.set(vx, vy + 0.11, vz);
      gardenGrp.add(stem, bud);
    }
  });
  root.add(tagInteractive(gardenGrp, 'garden'));

  return { root, animRefs };
}

// ============================================================================
// 场景 02：《海风灯塔 · 蓝色港湾》
// ============================================================================
function buildHarborLighthouseDiorama() {
  const root = new THREE.Group();
  const animRefs = { bird: null, smokes: [], boat: null, beacon: null };

  const sea = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.07, 3.8), flatMat(0x6fb1c9, { roughness: 0.35, metalness: 0.12 }));
  sea.position.set(0, 0.04, -0.1);
  root.add(sea);
  const island = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.95, 0.36, 9), flatMat(0xd9caa8, { roughness: 0.9 }));
  island.position.set(1.15, 0.20, -0.25);
  root.add(island);

  const lhGrp = new THREE.Group();
  [0xf6f0e4, 0xc9493b, 0xf6f0e4, 0xc9493b, 0xf6f0e4].forEach((col, i) => {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.56 - (i + 1) * 0.055, 0.56 - i * 0.055, 0.42, 8), flatMat(col));
    seg.position.set(1.25, 0.58 + i * 0.42, -0.35);
    lhGrp.add(seg);
  });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.08, 8), flatMat(0x2e3b4e)); deck.position.set(1.25, 2.66, -0.35);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 8), flatMat(0xfff0b2, { emissive: 0xffcf66, emissiveIntensity: 1.0 })); lantern.position.set(1.25, 2.86, -0.35);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 8), flatMat(0xc9493b)); cap.position.set(1.25, 3.18, -0.35);
  lhGrp.add(deck, lantern, cap);

  const beaconGrp = new THREE.Group(); beaconGrp.position.set(1.25, 2.86, -0.35);
  const beamGeo = new THREE.ConeGeometry(0.42, 2.4, 12, 1, true); beamGeo.rotateZ(Math.PI / 2); beamGeo.translate(-1.2, 0, 0);
  const beam = new THREE.Mesh(beamGeo, flatMat(0xffe69c, { transparent: true, opacity: 0.24, emissive: 0xffd773, emissiveIntensity: 0.5 }));
  beam.userData.noShadow = true; beaconGrp.add(beam); lhGrp.add(beaconGrp);
  animRefs.beacon = beaconGrp;
  root.add(tagInteractive(lhGrp, 'lighthouse'));

  const cabinGrp = new THREE.Group();
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.85), flatMat(0xf7f2e8)); cw.position.set(0.22, 0.62, 0.12);
  const cr = buildTiledGableRoof(1.16, 0.96, 0.52, [0x3b6382, 0x4b7799, 0x2f516c]); cr.position.set(0.22, 0.98, 0.12);
  const cwin = buildGlowingWindow(0.28, 0.32, true); cwin.position.set(0.22, 0.66, 0.56);
  cabinGrp.add(cw, cr, cwin);
  root.add(tagInteractive(cabinGrp, 'cabin'));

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

  const boatGrp = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.44), flatMat(0x8e4b38));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.15, 6), flatMat(0x5e3e26)); mast.position.y = 0.62;
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.92, 3), flatMat(0xfffdf6)); sail.position.set(0.06, 0.66, 0); sail.scale.set(1, 1, 0.15);
  boatGrp.add(hull, mast, sail); boatGrp.position.set(-2.05, 0.20, -0.58);
  animRefs.boat = { group: boatGrp, baseY: 0.20 };
  root.add(tagInteractive(boatGrp, 'boat'));

  const gullGrp = new THREE.Group();
  const gb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), flatMat(0xffffff)); gb.scale.set(1.3, 0.85, 0.85);
  const gh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), flatMat(0xffffff)); gh.position.set(-0.14, 0.12, 0);
  const gbk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.10, 5), flatMat(0xf2a33a)); gbk.rotation.z = Math.PI / 2; gbk.position.set(-0.24, 0.11, 0);
  const gwL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.22), flatMat(0xd6dee6)); gwL.position.set(0.02, 0.04, 0.14);
  const gwR = gwL.clone(); gwR.position.z = -0.14;
  gullGrp.add(gb, gh, gbk, gwL, gwR); gullGrp.position.set(2.15, 0.52, 0.48);
  animRefs.bird = { group: gullGrp, lWing: gwL, rWing: gwR, baseY: 0.52 };
  root.add(tagInteractive(gullGrp, 'gull'));

  return { root, animRefs };
}

// ============================================================================
// 场景 03：《月光烘焙屋 · 奶油蛋糕花园》
// ============================================================================
function buildBakeryBirthdayDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [], flame: null };

  const creamWall = flatMat(0xfff7ea, { roughness: 0.84 });
  const woodMat = flatMat(0x7d5336, { roughness: 0.82 });
  const roofPal = [0xd67486, 0xe58b9b, 0xc26174, 0xeb9aa9];

  const shopGrp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.24, 1.38), creamWall); body.position.set(-0.2, 0.68, -0.32);
  shopGrp.add(body);
  const roof = buildTiledGableRoof(2.08, 1.52, 0.86, roofPal); roof.position.set(-0.2, 1.30, -0.32);
  shopGrp.add(roof);
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.48), flatMat(i % 2 === 0 ? 0xe58b9b : 0xfffdf8));
    seg.position.set(-0.9 + i * 0.28, 0.88, 0.54); seg.rotation.x = 0.36;
    shopGrp.add(seg);
  }
  const winL = buildGlowingWindow(0.46, 0.42, true); winL.position.set(-0.68, 0.54, 0.38);
  const winR = buildGlowingWindow(0.46, 0.42, true); winR.position.set(0.32, 0.54, 0.38);
  shopGrp.add(winL, winR);

  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), flatMat(0xc48a6b)); chim.position.set(-0.88, 1.98, -0.42);
  shopGrp.add(chim);
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + i * 0.02, 0), flatMat(0xfff4f6, { transparent: true, opacity: 0.52 - i * 0.1 }));
    puff.userData.noShadow = true; puff.position.set(-0.88, 2.42 + i * 0.22, -0.42);
    shopGrp.add(puff); animRefs.smokes.push({ mesh: puff, phase: i * 1.4, baseX: -0.88, baseY: 2.42, baseZ: -0.42 });
  }
  const shopLight = new THREE.PointLight(0xffcf88, 0.95, 4.4); shopLight.position.set(-0.2, 0.85, 0.95);
  shopGrp.add(shopLight);
  root.add(tagInteractive(shopGrp, 'bakery'));

  const cakeGrp = new THREE.Group();
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 10), flatMat(0xfffaf2)); tableTop.position.set(1.65, 0.36, 0.35);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.36, 8), woodMat); tableLeg.position.set(1.65, 0.18, 0.35);
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.24, 12), flatMat(0xfff3de)); tier1.position.set(1.65, 0.52, 0.35);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.20, 12), flatMat(0xffd6e0)); tier2.position.set(1.65, 0.74, 0.35);
  const berry = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), flatMat(0xe04658)); berry.position.set(1.65, 0.89, 0.35);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 6), flatMat(0xffe194)); candle.position.set(1.65, 1.02, 0.35);
  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), flatMat(0xffcf56, { emissive: 0xffa822, emissiveIntensity: 1.2 }));
  flame.position.set(1.65, 1.19, 0.35); flame.scale.set(0.75, 1.4, 0.75);
  animRefs.flame = flame;
  cakeGrp.add(tableTop, tableLeg, tier1, tier2, berry, candle, flame);
  root.add(tagInteractive(cakeGrp, 'cake'));

  const sakuraGrp = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 0.98, 7), woodMat); trunk.position.set(-2.15, 0.49, 0.22);
  sakuraGrp.add(trunk);
  const pinks = [0xf7b8c6, 0xfad2dc, 0xee96ac, 0xffe4eb];
  [[-2.22, 1.25, 0.22, 0.62], [-1.88, 1.12, 0.36, 0.46], [-2.42, 1.08, 0.05, 0.44], [-2.12, 1.52, 0.18, 0.42]].forEach(([x, y, z, r], i) => {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), flatMat(pinks[i % pinks.length]));
    c.scale.set(1.15, 0.62, 1.08); c.position.set(x, y, z);
    sakuraGrp.add(c);
  });
  sakuraGrp.add(buildCurvedFence(1.08, Math.PI * 0.25, Math.PI * 1.05, 6, -2.05, 0.28));
  root.add(tagInteractive(sakuraGrp, 'sakura'));

  const lampGrp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.38, 6), flatMat(0x3a322d)); pole.position.set(0.95, 0.69, 0.85);
  const globe = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), flatMat(0xfff0b2, { emissive: 0xffcc66, emissiveIntensity: 1.0 })); globe.position.set(0.95, 1.44, 0.85);
  lampGrp.add(pole, globe);
  root.add(tagInteractive(lampGrp, 'lamp'));

  const bearGrp = new THREE.Group();
  const bMat = flatMat(0xb67a4b);
  const bBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), bMat); bBody.position.y = 0.22;
  const bHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), bMat); bHead.position.y = 0.48;
  const earL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), bMat); earL.position.set(-0.11, 0.60, 0);
  const earR = earL.clone(); earR.position.x = 0.11;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.14, 7), flatMat(0xffffff)); hat.position.y = 0.66;
  bearGrp.add(bBody, bHead, earL, earR, hat); bearGrp.position.set(-0.18, 0.02, 0.88);
  root.add(tagInteractive(bearGrp, 'bear'));

  return { root, animRefs };
}

// ============================================================================
// 场景 04：《1:1 复刻封面级 · 维多利亚三翼繁花玻璃花房》（中央八角玻璃主穹顶 + 左右拱形玻璃花廊翼楼 + 双开拱门石阶 + 圆润重瓣玫瑰与垂藤）
// ============================================================================
function buildRoseBloom(petalHex, centerHex, scale = 1) {
  const g = new THREE.Group();
  const pMat = flatMat(petalHex, { roughness: 0.78 });
  const cMat = flatMat(centerHex, { roughness: 0.65 });
  // 柔和圆润的重瓣玫瑰杯型（彻底取代尖刺圆锥）
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.082, 0), pMat);
    petal.scale.set(1.0, 0.72, 0.86);
    petal.position.set(Math.cos(a) * 0.068, 0.04, Math.sin(a) * 0.068);
    g.add(petal);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const inner = new THREE.Mesh(new THREE.DodecahedronGeometry(0.056, 0), pMat);
    inner.position.set(Math.cos(a) * 0.032, 0.075, Math.sin(a) * 0.032);
    g.add(inner);
  }
  const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.046, 0), cMat);
  bud.position.y = 0.095;
  g.add(bud);
  g.scale.setScalar(scale);
  return g;
}

function buildLushFlowerBed(x, y, z, cols, scale = 1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const leafCols = [0x2a6f5c, 0x38856d, 0x4b997e, 0x255a4c];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), flatMat(leafCols[i % 4]));
    lf.scale.set(1.35, 0.35, 0.78);
    lf.position.set(Math.cos(a) * 0.16, 0.05 + (i % 2) * 0.04, Math.sin(a) * 0.16);
    lf.rotation.y = -a;
    grp.add(lf);
  }
  [[0, 0.12, 0, 1.05], [-0.14, 0.08, 0.10, 0.85], [0.14, 0.09, 0.09, 0.9], [0.02, 0.08, -0.12, 0.82]].forEach(([ox, oy, oz, sc], idx) => {
    const r = buildRoseBloom(cols[idx % cols.length], 0xffe6a3, sc);
    r.position.set(ox, oy, oz);
    grp.add(r);
  });
  grp.scale.setScalar(scale);
  return grp;
}

function buildGlasshouseWeddingDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [] };

  const goldFrame = flatMat(0xdcb878, { roughness: 0.42, metalness: 0.28 });
  const creamTrim = flatMat(0xf4ecdd, { roughness: 0.78 });
  const glassMat = flatMat(0xfff5dc, { transparent: true, opacity: 0.34, roughness: 0.12, emissive: 0xffd27a, emissiveIntensity: 0.16 });
  const warmFloor = flatMat(0xf0dfc2, { emissive: 0xffc66e, emissiveIntensity: 0.22 });

  // 1. 精致奶油纸雕十字阶梯底座（复刻封面贴合书页感，不再突兀放一大坨深绿圆盘）
  const floorMain = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.10, 1.56), creamTrim);
  floorMain.position.set(0, 0.05, -0.25); floorMain.receiveShadow = true;
  const floorCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.12, 8), warmFloor);
  floorCenter.position.set(0, 0.06, -0.25); floorCenter.receiveShadow = true;
  root.add(floorMain, floorCenter);

  const pavGrp = new THREE.Group();

  // 2. 中央高耸八角主穹顶玻璃厅
  const domeY = 1.62;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * 1.02;
    const cz = -0.25 + Math.sin(a) * 1.02;
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.52, 0.055), goldFrame);
    col.position.set(cx, 0.86, cz); col.castShadow = true;
    pavGrp.add(col);
  }
  const centerGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 1.48, 8, 1, true), glassMat);
  centerGlass.position.set(0, 0.86, -0.25);
  const centerDome = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.78, 8), glassMat);
  centerDome.position.set(0, 2.02, -0.25);
  const domeCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.22, 8), goldFrame);
  domeCrown.position.set(0, 2.42, -0.25);
  const domeSpire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), goldFrame);
  domeSpire.position.set(0, 2.66, -0.25);
  const centerRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.042, 6, 8), goldFrame);
  centerRing.rotation.x = Math.PI / 2; centerRing.rotation.z = Math.PI / 8; centerRing.position.set(0, domeY, -0.25);
  pavGrp.add(centerGlass, centerDome, domeCrown, domeSpire, centerRing);
  // 穹顶 8 条香槟金弧肋
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.18, 0.032), goldFrame);
    rib.position.set(Math.cos(a) * 0.56, 2.02, -0.25 + Math.sin(a) * 0.56);
    rib.rotation.y = -a; rib.rotation.z = 0.86;
    pavGrp.add(rib);
  }

  // 3. 左右双侧拱形玻璃花廊翼楼（复刻 cover-cards-3d.jpg 三翼建筑群落！）
  [-1.32, 1.32].forEach(wx => {
    const wingWall = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.06, 1.24), glassMat);
    wingWall.position.set(wx, 0.63, -0.25);
    const wingRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.12, 6), glassMat);
    wingRoof.rotation.z = Math.PI / 2; wingRoof.position.set(wx, 1.24, -0.25);
    const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 0.05), goldFrame);
    ridgeBar.position.set(wx, 1.84, -0.25);
    const wingFinial = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), goldFrame);
    wingFinial.position.set(wx + (wx < 0 ? -0.46 : 0.46), 1.96, -0.25);
    pavGrp.add(wingWall, wingRoof, ridgeBar, wingFinial);
    // 翼楼精致细窗格竖肋与横梁
    for (let k = -2; k <= 2; k++) {
      const barF = new THREE.Mesh(new THREE.BoxGeometry(0.034, 1.10, 0.038), goldFrame);
      barF.position.set(wx + k * 0.25, 0.64, 0.37);
      const barB = barF.clone(); barB.position.z = -0.87;
      pavGrp.add(barF, barB);
    }
    const corniceF = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.05), goldFrame);
    corniceF.position.set(wx, 1.16, 0.37);
    const corniceB = corniceF.clone(); corniceB.position.z = -0.87;
    pavGrp.add(corniceF, corniceB);
  });

  // 4. 正面突出拱形双开门廊 + 三级奶白石阶（复刻封面迎宾入口）
  const porticoRoof = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.42, 4), glassMat);
  porticoRoof.rotation.y = Math.PI / 4; porticoRoof.position.set(0, 1.54, 0.68);
  const porticoArch = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.038, 6, 12, Math.PI), goldFrame);
  porticoArch.position.set(0, 0.92, 1.02);
  [-0.38, 0.38].forEach(px => {
    const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.24, 0.055), goldFrame);
    pCol.position.set(px, 0.72, 1.02);
    pavGrp.add(pCol);
  });
  // 敞开的双扇法式格子木门
  [-0.36, 0.36].forEach((dx, di) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.86, 0.03), creamTrim);
    door.position.set(dx + (di === 0 ? -0.10 : 0.10), 0.54, 1.18);
    door.rotation.y = di === 0 ? -0.92 : 0.92;
    pavGrp.add(door);
  });
  // 三级精致纸雕台阶
  [0, 1, 2].forEach(s => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.84 + s * 0.16, 0.055, 0.22), creamTrim);
    st.position.set(0, 0.09 - s * 0.03, 1.14 + s * 0.16);
    st.receiveShadow = true;
    pavGrp.add(st);
  });
  pavGrp.add(porticoRoof, porticoArch);

  // 5. 花房中央温暖琥珀吊灯（柔和溢光洒满整个玻璃亭）
  const lanternLight = new THREE.PointLight(0xffcb66, 2.2, 6.8, 1.4);
  lanternLight.position.set(0, 1.48, -0.22);
  pavGrp.add(lanternLight);
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.28, 6), flatMat(0xfff4c2, { emissive: 0xffb830, emissiveIntensity: 1.45 }));
  lanternBody.position.set(0, 1.54, -0.25);
  const lanternChain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 5), goldFrame);
  lanternChain.position.set(0, 1.96, -0.25);
  pavGrp.add(lanternBody, lanternChain);
  root.add(tagInteractive(pavGrp, 'glasshouse'));

  // 6. 满溢室内外的重瓣玫瑰花丛 + 攀爬青碧藤蔓（完全复刻封面低饱和粉/金/柿橘/青绿美学）
  const roseCols = [0xe48b9c, 0xebb95e, 0xdc6f46, 0xf8c3cf, 0xfff0df];
  const blooms = new THREE.Group();
  // 花房内部花床
  [[0, 0.11, -0.32, 1.15], [-0.95, 0.11, -0.25, 0.92], [0.95, 0.11, -0.25, 0.92], [-0.46, 0.11, 0.25, 0.78], [0.46, 0.11, 0.25, 0.78]].forEach(([bx, by, bz, sc], i) => {
    blooms.add(buildLushFlowerBed(bx, by, bz, [roseCols[i % 5], roseCols[(i + 2) % 5], roseCols[(i + 3) % 5]], sc));
  });
  // 门廊两侧与翼楼墙根环绕的 10 簇大朵玫瑰
  [
    [-1.88, 0.06, 0.12, 1.05], [-1.52, 0.06, 0.54, 1.12], [-0.96, 0.06, 0.72, 1.02], [-0.56, 0.06, 1.02, 0.88],
    [1.88, 0.06, 0.12, 1.05],  [1.52, 0.06, 0.54, 1.12],  [0.96, 0.06, 0.72, 1.02],  [0.56, 0.06, 1.02, 0.88],
    [-1.65, 0.06, -0.92, 0.95], [1.65, 0.06, -0.92, 0.95]
  ].forEach(([bx, by, bz, sc], i) => {
    blooms.add(buildLushFlowerBed(bx, by, bz, [roseCols[i % 5], roseCols[(i + 1) % 5], roseCols[(i + 3) % 5]], sc));
  });
  // 沿着玻璃翼楼窗格向上攀援的柔和青碧枝叶与花苞
  [-1.56, -0.82, 0.82, 1.56].forEach((vx, vi) => {
    for (let k = 0; k < 5; k++) {
      const vy = 0.26 + k * 0.22;
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), flatMat(k % 2 ? 0x2a6f5c : 0x3f8f76));
      lf.scale.set(1.2, 0.45, 0.7);
      lf.position.set(vx + Math.sin(k + vi) * 0.12, vy, 0.40);
      blooms.add(lf);
      if (k === 2 || k === 4) {
        const bud = buildRoseBloom(roseCols[(vi + k) % 5], 0xffe6a3, 0.68);
        bud.position.set(vx + Math.cos(k) * 0.1, vy + 0.05, 0.45);
        blooms.add(bud);
      }
    }
  });
  root.add(tagInteractive(blooms, 'flowers'));

  return { root, animRefs };
}

// ============================================================================
// 通用模块化儿童 3D 绘本工坊（支撑全部 30 套不同造型与学习主题的 3D 立体绘本）
// ============================================================================
function buildBrickFireplaceDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [] };
  const brickCols = [0x9e4b3a, 0xb55a44, 0x8a4236, 0xc46b4c, 0x7d4c42];
  const pickB = i => flatMat(brickCols[i % brickCols.length]);
  const fp = new THREE.Group();
  fp.position.set(-0.15, 0.06, -0.2);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.15, 1.36), flatMat(0x9a7865));
  plinth.position.set(0, 0.08, 0.04); fp.add(plinth);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.32, 0.96), flatMat(0xd5c6b3)); leftW.position.set(-0.84, 0.80, -0.06);
  const rightW = leftW.clone(); rightW.position.x = 0.84;
  const topW = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 0.96), flatMat(0xd5c6b3)); topW.position.set(0, 1.29, -0.06);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(1.10, 1.08, 0.16), flatMat(0x7c3e2a, { emissive: 0x551c08, emissiveIntensity: 0.35 })); backW.position.set(0, 0.68, -0.45);
  fp.add(leftW, rightW, topW, backW);
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.04 + (i / 10) * 0.92);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.18), pickB(i));
    bk.position.set(Math.cos(a) * 0.58, 0.66 + Math.sin(a) * 0.50, 0.38); bk.rotation.z = a - Math.PI / 2;
    fp.add(bk);
  }
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.14, 1.26), flatMat(0x704c33)); mantel.position.set(0, 1.54, 0);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.88, 0.78), flatMat(0x8e4a38)); chimney.position.set(0, 2.04, -0.10);
  fp.add(mantel, chimney);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.08), pickB(r * 4 + c));
      b.position.set(-0.44 + c * 0.30, 1.68 + r * 0.16, 0.28); fp.add(b);
    }
  }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.10, 0.22, 7), flatMat(0xa64e38)); pot.position.set(-0.92, 1.72, 0.12);
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), flatMat(0x3a7a48)); bush.position.set(-0.92, 1.94, 0.12);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.20, 8), flatMat(0xe5d6c3)); mug.position.set(0.88, 1.71, 0.12);
  fp.add(pot, bush, mug);
  const flLight = new THREE.PointLight(0xff8424, 2.4, 6); flLight.position.set(0, 0.72, 0.25); fp.add(flLight);
  const fl1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 5), flatMat(0xff5a1f, { emissive: 0xff4500, emissiveIntensity: 1.2 })); fl1.position.set(0, 0.48, -0.05);
  const fl2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 5), flatMat(0xffd93d, { emissive: 0xffc400, emissiveIntensity: 1.6 })); fl2.position.set(0, 0.42, 0.04);
  fp.add(fl1, fl2);
  root.add(tagInteractive(fp, 'house'));
  const logs = new THREE.Group();
  [[1.42, 0.12, 0.42], [1.62, 0.12, 0.45], [1.52, 0.24, 0.43]].forEach(([x, y, z]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.52, 5), flatMat(0x704a2e));
    l.rotation.x = Math.PI / 2; l.position.set(x, y, z); logs.add(l);
  });
  root.add(tagInteractive(logs, 'props'));
  return { root, animRefs };
}

function buildThemedChildrenDiorama(cfg) {
  const root = new THREE.Group();
  const animRefs = { smokes: [] };

  // 基地地形（草地 / 雪地 / 沙洲 / 水塘 / 森林）
  const baseCol = cfg.ground || 0x8cb369;
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.14, 14), flatMat(baseCol));
  mound.position.set(0, 0.07, -0.08); mound.receiveShadow = true;
  root.add(mound);

  if (cfg.water) {
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.15, 0.04, 14), flatMat(cfg.water, { roughness: 0.22, emissive: cfg.water, emissiveIntensity: 0.12 }));
    pond.position.set(0, 0.14, 0.12);
    root.add(pond);
  }

  const hero = new THREE.Group();
  const bodyCol = cfg.body || 0xf4ead8;
  const roofCol = cfg.roof || 0xb54334;
  const trimCol = cfg.trim || 0x5c3e28;
  const glowCol = cfg.glow || 0xffe29a;

  if (cfg.archetype === 'cabin') {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.12, 1.48), flatMat(bodyCol)); wall.position.set(0, 0.68, -0.25); wall.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.96, 4), flatMat(roofCol)); roof.rotation.y = Math.PI / 4; roof.position.set(0, 1.66, -0.25); roof.castShadow = true;
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.06), flatMat(glowCol, { emissive: glowCol, emissiveIntensity: 0.75 })); winL.position.set(-0.42, 0.74, 0.50);
    const winR = winL.clone(); winR.position.x = 0.42;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.07), flatMat(trimCol)); door.position.set(0, 0.46, 0.50);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.66, 0.28), flatMat(0x9a4c3a)); ch.position.set(0.46, 1.94, -0.38);
    hero.add(wall, roof, winL, winR, door, ch);
    if (cfg.snow) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.52, 4), flatMat(0xf5f9ff)); cap.rotation.y = Math.PI / 4; cap.position.set(0, 1.94, -0.25);
      hero.add(cap);
    }
  } else if (cfg.archetype === 'treehouse') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.65, 7), flatMat(0x6b452a)); trunk.position.set(0, 0.92, -0.22);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.02, 0.14, 8), flatMat(0x8c5e3a)); plat.position.set(0, 1.38, -0.22);
    const hut = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.82, 0.96), flatMat(bodyCol)); hut.position.set(0, 1.84, -0.22);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.96, 0.62, 6), flatMat(roofCol)); roof.position.set(0, 2.52, -0.22);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.06), flatMat(glowCol, { emissive: glowCol, emissiveIntensity: 0.85 })); win.position.set(0, 1.86, 0.27);
    hero.add(trunk, plat, hut, roof, win);
    [[-0.95, 2.38, -0.55, 0.58], [0.95, 2.34, -0.45, 0.55], [0, 2.75, -0.78, 0.62]].forEach(([cx, cy, cz, r], i) => {
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), flatMat(i % 2 ? roofCol : (cfg.accent || 0xff9f38))); cr.position.set(cx, cy, cz);
      hero.add(cr);
    });
  } else if (cfg.archetype === 'bridge') {
    for (let i = 0; i < 9; i++) {
      const t = (i / 8) - 0.5;
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.88), flatMat(roofCol));
      arch.position.set(t * 2.5, 0.24 + Math.cos(t * Math.PI) * 0.62, 0.12);
      arch.rotation.z = -Math.sin(t * Math.PI) * 0.58;
      hero.add(arch);
    }
    [-1.45, 1.45].forEach((hx, hi) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25 + hi * 0.2, 0.95), flatMat(hi ? 0xf6d59c : bodyCol));
      h.position.set(hx, 0.78, -0.68);
      const r = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.55, 4), flatMat(hi ? 0xd96b43 : roofCol)); r.rotation.y = Math.PI / 4; r.position.set(hx, 1.62 + hi * 0.1, -0.68);
      hero.add(h, r);
    });
  } else if (cfg.archetype === 'windmill') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 1.95, 8), flatMat(bodyCol)); tower.position.set(0, 1.08, -0.22);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.56, 8), flatMat(roofCol)); dome.position.set(0, 2.32, -0.22);
    const hub = new THREE.Group(); hub.position.set(0, 1.88, 0.28);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.22, 0.04), flatMat(0xf5e5c4));
      blade.position.set(Math.cos(i * Math.PI / 2) * 0.62, Math.sin(i * Math.PI / 2) * 0.62, 0);
      blade.rotation.z = i * Math.PI / 2 + Math.PI / 2;
      hub.add(blade);
    }
    hero.add(tower, dome, hub);
  } else if (cfg.archetype === 'observatory') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.08, 1.06, 10), flatMat(bodyCol)); base.position.set(0, 0.64, -0.22);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.96, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.52), flatMat(roofCol)); dome.position.set(0, 1.15, -0.22);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.05, 8), flatMat(0xdcb878, { metalness: 0.4, roughness: 0.35 }));
    scope.position.set(0.42, 1.68, 0.28); scope.rotation.x = 0.75; scope.rotation.z = -0.35;
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.03, 5, 18), flatMat(glowCol, { emissive: glowCol, emissiveIntensity: 0.9 }));
    starRing.rotation.x = 1.2; starRing.position.set(0, 1.72, -0.22);
    hero.add(base, dome, scope, starRing);
  } else if (cfg.archetype === 'balloon') {
    const dock = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 0.22, 8), flatMat(0x8c6240)); dock.position.set(0, 0.25, -0.2);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), flatMat(0x9e6e42)); basket.position.set(0, 0.95, -0.2);
    const env = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), flatMat(roofCol)); env.scale.set(1, 1.16, 1); env.position.set(0, 2.08, -0.2);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 6, 14), flatMat(glowCol)); band.rotation.x = Math.PI / 2; band.position.set(0, 2.08, -0.2);
    hero.add(dock, basket, env, band);
    [[-1.3, 0.4, 0.3], [1.35, 0.52, -0.2], [0.2, 0.36, 1.0]].forEach(([x, y, z]) => {
      const cl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), flatMat(0xfffdf8)); cl.scale.set(1.4, 0.65, 1.1); cl.position.set(x, y, z);
      hero.add(cl);
    });
  } else if (cfg.archetype === 'carousel') {
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.42, 0.22, 12), flatMat(0xf5ebd8)); deck.position.set(0, 0.22, -0.2);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.65, 8), flatMat(0xdcb878)); pole.position.set(0, 1.08, -0.2);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.68, 12), flatMat(roofCol)); top.position.set(0, 2.18, -0.2);
    hero.add(deck, pole, top);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.52, 5), flatMat(0xdcb878));
      rod.position.set(Math.cos(a) * 0.96, 1.08, -0.2 + Math.sin(a) * 0.96);
      const pony = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.44), flatMat(i % 2 ? 0xf6b7c6 : 0xfff4e0));
      pony.position.set(Math.cos(a) * 0.96, 0.72 + (i % 2) * 0.16, -0.2 + Math.sin(a) * 0.96);
      pony.rotation.y = -a;
      hero.add(rod, pony);
    }
  } else if (cfg.archetype === 'train') {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.1), flatMat(0xd8cbb6)); plat.position.set(0, 0.22, -0.75);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.95), flatMat(roofCol)); roof.position.set(0, 1.38, -0.75);
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.15, 8), flatMat(0x284b5c)); boiler.rotation.z = Math.PI / 2; boiler.position.set(-0.22, 0.58, 0.45);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.68), flatMat(roofCol)); cab.position.set(0.62, 0.74, 0.45);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.42, 7), flatMat(0x2b2725)); stack.position.set(-0.62, 0.98, 0.45);
    hero.add(plat, roof, boiler, cab, stack);
  } else if (cfg.archetype === 'tent') {
    const tent = new THREE.Mesh(new THREE.ConeGeometry(1.18, 1.35, 4), flatMat(bodyCol)); tent.rotation.y = Math.PI / 4; tent.position.set(-0.22, 0.78, -0.35);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 5), flatMat(0xff7a1a, { emissive: 0xff5a1f, emissiveIntensity: 1.3 })); fire.position.set(0.88, 0.36, 0.48);
    const flLight = new THREE.PointLight(0xffa438, 1.8, 5); flLight.position.set(0.88, 0.62, 0.48);
    hero.add(tent, fire, flLight);
    if (cfg.aurora) {
      const rib1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.09, 6, 18, Math.PI), flatMat(0x3ef0d0, { emissive: 0x3ef0d0, emissiveIntensity: 0.9, transparent: true, opacity: 0.72 }));
      rib1.position.set(0, 1.45, -0.75);
      const rib2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.07, 6, 18, Math.PI), flatMat(0xf6b7c6, { emissive: 0xf6b7c6, emissiveIntensity: 0.85, transparent: true, opacity: 0.65 }));
      rib2.position.set(0.18, 1.62, -0.88);
      hero.add(rib1, rib2);
    }
  } else {
    // 海洋 / 极地 / 庭院 / 码头等自然主角造型
    const main = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86, 0), flatMat(bodyCol)); main.scale.set(1.3, 0.95, 1.1); main.position.set(0, 0.68, -0.25);
    const accent = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.88, 6), flatMat(roofCol)); accent.position.set(0.75, 0.64, -0.52);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), flatMat(glowCol, { emissive: glowCol, emissiveIntensity: 1.3 })); lantern.position.set(-0.68, 1.18, 0.45);
    hero.add(main, accent, lantern);
  }
  root.add(tagInteractive(hero, 'house'));

  // 周边树丛 / 花簇 / 漂浮微缩点缀
  const nature = new THREE.Group();
  const treeCol = cfg.tree || 0x3d7d5e;
  [[-1.68, 0.14, 0.25, 0.92], [1.68, 0.14, 0.18, 0.86], [-1.35, 0.14, -1.05, 1.04], [1.45, 0.14, -0.95, 0.96]].forEach(([tx, ty, tz, sc], idx) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.42, 5), flatMat(0x6e4a2e)); tr.position.set(tx, ty + 0.20, tz);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.38 * sc, 0.72 * sc, 6), flatMat(idx % 2 ? treeCol : (cfg.tree2 || 0x4f9470))); c1.position.set(tx, ty + 0.64, tz);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.28 * sc, 0.56 * sc, 6), flatMat(cfg.tree2 || 0x5ca67c)); c2.position.set(tx, ty + 0.98, tz);
    nature.add(tr, c1, c2);
  });
  root.add(tagInteractive(nature, 'tree'));

  const props = new THREE.Group();
  const fCols = cfg.blooms || [0xf6b7c6, 0xffd93d, 0xff7a1a];
  [[-1.02, 0.14, 0.88], [1.05, 0.14, 0.86], [0, 0.14, 1.18]].forEach(([px, py, pz], i) => {
    props.add(buildLushFlowerBed(px, py, pz, [fCols[i % fCols.length], fCols[(i + 1) % fCols.length], 0xfff5e4], 0.78));
  });
  root.add(tagInteractive(props, 'garden'));

  return { root, animRefs };
}

const EXTRA_SCENES = {
  b01: { coverColor: 0x1d4536, coverHexStr: '#1D4536', build: buildCottageGardenDiorama },
  b02: { coverColor: 0x264a3e, coverHexStr: '#264A3E', build: buildGlasshouseWeddingDiorama },
  b03: { coverColor: 0x182b44, coverHexStr: '#182B44', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0xeaf4fc, body:0x8c5a3c, roof:0x4b6a8a, glow:0xffd966, snow:true, tree:0x2b5d5a, tree2:0x56a3b8, blooms:[0x56ccf2,0xf0f7ff,0xffd93d] }) },
  b04: { coverColor: 0x6b2f1f, coverHexStr: '#6B2F1F', build: () => buildThemedChildrenDiorama({ archetype:'treehouse', ground:0x9c8248, body:0xe8cba2, roof:0xd95626, accent:0xffb91e, tree:0xc94e22, tree2:0xe69f24, blooms:[0xff7a1a,0xffd93d,0xef476f] }) },
  b05: { coverColor: 0x5c3648, coverHexStr: '#5C3648', build: () => buildThemedChildrenDiorama({ archetype:'bridge', ground:0x7aa374, water:0x3ef0d0, body:0xfaf2e8, roof:0xe88ca2, tree:0xf6b7c6, tree2:0xffd4df, blooms:[0xf6b7c6,0xfff5f8,0xffd93d] }) },
  b06: { coverColor: 0x1f3856, coverHexStr: '#1F3856', build: buildHarborLighthouseDiorama },
  b07: { coverColor: 0x203952, coverHexStr: '#203952', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0xeef6fc, body:0x7a5035, roof:0xb54334, snow:true, tree:0x285948, tree2:0x3c7a62, blooms:[0x56ccf2,0xffd93d,0xfff8e2] }) },
  b08: { coverColor: 0x174863, coverHexStr: '#174863', build: () => buildThemedChildrenDiorama({ archetype:'bridge', ground:0xd9ccb8, water:0x0ea5e9, body:0xf6b79c, roof:0xc8553d, tree:0x3b7a5e, tree2:0x529978, blooms:[0xff7a1a,0xffd93d,0xf6b7c6] }) },
  b09: { coverColor: 0x735224, coverHexStr: '#735224', build: () => buildThemedChildrenDiorama({ archetype:'windmill', ground:0xa3ad58, body:0xf4e8d2, roof:0xb84a32, tree:0x4b7c47, tree2:0x689c52, blooms:[0xffd93d,0xe69f24,0xff7a1a] }) },
  b10: { coverColor: 0x1f4536, coverHexStr: '#1F4536', build: () => buildThemedChildrenDiorama({ archetype:'carousel', ground:0xdcd3c4, roof:0x1f5c48, tree:0x487a52, tree2:0x64996b, blooms:[0xf6b7c6,0xffd93d,0xfff5e4] }) },
  b11: { coverColor: 0x6b3343, coverHexStr: '#6B3343', build: buildBakeryBirthdayDiorama },
  b12: { coverColor: 0x4a2a20, coverHexStr: '#4A2A20', build: buildBrickFireplaceDiorama },
  b13: { coverColor: 0x6a3c4e, coverHexStr: '#6A3C4E', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0xd6cbb8, body:0xfff4e8, roof:0xd97a8b, tree:0x3c7d63, tree2:0x559c7f, blooms:[0xf6b7c6,0xffd93d,0xff7a1a,0x56ccf2] }) },
  b14: { coverColor: 0x3b2c26, coverHexStr: '#3B2C26', build: () => buildThemedChildrenDiorama({ archetype:'train', ground:0x8da372, roof:0xb54334, tree:0x3c6e4b, tree2:0x5a8c62, blooms:[0xffd93d,0xe94e1b,0xf6b7c6] }) },
  b15: { coverColor: 0x5c3c24, coverHexStr: '#5C3C24', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0x9eb372, body:0xf0dfc4, roof:0x2d6a78, tree:0x487d52, tree2:0x6aa368, blooms:[0xff7a1a,0xffd93d,0x56ccf2] }) },
  b16: { coverColor: 0x131d38, coverHexStr: '#131D38', build: () => buildThemedChildrenDiorama({ archetype:'observatory', ground:0x253554, body:0xeae3d6, roof:0x1e3a6e, glow:0xffd93d, tree:0x1f4552, tree2:0x2f6373, blooms:[0xffd93d,0x56ccf2,0xf6b7c6] }) },
  b17: { coverColor: 0x142c36, coverHexStr: '#142C36', build: () => buildThemedChildrenDiorama({ archetype:'tent', ground:0x2a5448, body:0xf7ecd8, tree:0x1b4238, tree2:0x2d6354, blooms:[0xffd93d,0xff7a1a,0x3ef0d0] }) },
  b18: { coverColor: 0x0e2438, coverHexStr: '#0E2438', build: () => buildThemedChildrenDiorama({ archetype:'tent', ground:0xe4f3fc, body:0xf7fbff, aurora:true, tree:0x2b6270, tree2:0x4b8a99, blooms:[0x3ef0d0,0xf6b7c6,0x56ccf2] }) },
  b19: { coverColor: 0x26486e, coverHexStr: '#26486E', build: () => buildThemedChildrenDiorama({ archetype:'balloon', ground:0xd6ecfa, roof:0xe94e1b, glow:0xffd93d, tree:0x56a3c8, tree2:0x82c4e6, blooms:[0xffd93d,0xf6b7c6,0x56ccf2] }) },
  b20: { coverColor: 0x0a2e45, coverHexStr: '#0A2E45', build: () => buildThemedChildrenDiorama({ archetype:'nature', ground:0x0c4a6e, water:0x0bc5ea, body:0xffd93d, roof:0xef476f, glow:0x3ef0d0, tree:0x3ef0d0, tree2:0x0ea5e9, blooms:[0xef476f,0xffd93d,0x3ef0d0] }) },
  b21: { coverColor: 0x143352, coverHexStr: '#143352', build: () => buildThemedChildrenDiorama({ archetype:'nature', ground:0x0ea5e9, water:0x38bdf8, body:0xf0f7ff, roof:0xa5f3fc, glow:0xffd93d, tree:0xcceeff, tree2:0xe6f7ff, blooms:[0x56ccf2,0xf0f7ff,0xffd93d] }) },
  b22: { coverColor: 0x1d4736, coverHexStr: '#1D4736', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0x76a665, body:0xfaf6ee, roof:0x2b5942, tree:0x2f7d4c, tree2:0x4da362, blooms:[0xffd93d,0xf6b7c6,0xfff5e4] }) },
  b23: { coverColor: 0x7d4e24, coverHexStr: '#7D4E24', build: () => buildThemedChildrenDiorama({ archetype:'tent', ground:0xe8c47c, water:0x0bc5ea, body:0xd96b43, tree:0x3d7d52, tree2:0x599c68, blooms:[0xff7a1a,0xffd93d,0x3ef0d0] }) },
  b24: { coverColor: 0x523620, coverHexStr: '#523620', build: () => buildThemedChildrenDiorama({ archetype:'treehouse', ground:0x889e52, body:0xd9a773, roof:0x8c4a26, accent:0xe69f24, tree:0x597d3c, tree2:0x7d9e4a, blooms:[0xff7a1a,0xffd93d,0xf6b7c6] }) },
  b25: { coverColor: 0x181c3a, coverHexStr: '#181C3A', build: () => buildThemedChildrenDiorama({ archetype:'bridge', ground:0x262c52, water:0xff7a1a, body:0xfffdf5, roof:0x4a4d7c, glow:0xffe57f, tree:0x283059, tree2:0x3d4678, blooms:[0xff7a1a,0xffe57f,0xf6b7c6] }) },
  b26: { coverColor: 0x6b2f48, coverHexStr: '#6B2F48', build: () => buildThemedChildrenDiorama({ archetype:'carousel', ground:0xf0e4d2, roof:0xd96b84, tree:0x4f8c6e, tree2:0x6eb08c, blooms:[0xf6b7c6,0xffd93d,0x56ccf2] }) },
  b27: { coverColor: 0x1e3a5c, coverHexStr: '#1E3A5C', build: () => buildThemedChildrenDiorama({ archetype:'observatory', ground:0x3a6e7c, water:0x0ea5e9, body:0xfaf2e4, roof:0xdcb878, glow:0xffe94a, tree:0x2a665e, tree2:0x3e887a, blooms:[0xffd93d,0x3ef0d0,0xf6b7c6] }) },
  b28: { coverColor: 0x6e3b28, coverHexStr: '#6E3B28', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0xcbb494, body:0xf2e4cf, roof:0xc25838, tree:0x5c7c48, tree2:0x789c5e, blooms:[0xe94e1b,0xffb91e,0xf6b7c6] }) },
  b29: { coverColor: 0x3b2c1a, coverHexStr: '#3B2C1A', build: () => buildThemedChildrenDiorama({ archetype:'cabin', ground:0xe8dcc8, body:0xfaf3e6, roof:0x3a4e73, glow:0xffd93d, tree:0x4d7d63, tree2:0x6ba382, blooms:[0xffd93d,0xf6b7c6,0x56ccf2] }) },
  b30: { coverColor: 0x0f1833, coverHexStr: '#0F1833', build: () => buildThemedChildrenDiorama({ archetype:'bridge', ground:0x1b2b4a, water:0x0ea5e9, body:0xffe94a, roof:0xef476f, glow:0xffe94a, tree:0x1d4a4f, tree2:0x2b6e70, blooms:[0xffe94a,0xff88b4,0x3ef0d0] }) }
};

const DIORAMA_BUILDERS = {
  cottage: { coverColor: 0x1d4536, coverHexStr: '#1D4536', build: buildCottageGardenDiorama },
  lighthouse: { coverColor: 0x1f3856, coverHexStr: '#1F3856', build: buildHarborLighthouseDiorama },
  bakery: { coverColor: 0x6b3343, coverHexStr: '#6B3343', build: buildBakeryBirthdayDiorama },
  glasshouse: { coverColor: 0x264a3e, coverHexStr: '#264A3E', build: buildGlasshouseWeddingDiorama },
  ...EXTRA_SCENES
};

export function mountPopupBook3D(container, options = {}) {
  const { sceneId = 'cottage', pageText = {}, onObjectClick = null } = options;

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

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.ShadowMaterial({ opacity: 0.14 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.22;
  floor.receiveShadow = true;
  scene.add(floor);

  const stageRoot = new THREE.Group();
  scene.add(stageRoot);

  const bounces = new Map();
  const sparkCount = 90;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = Array.from({ length: sparkCount }, () => ({ vx: 0, vy: 0, vz: 0, life: 0 }));
  for (let i = 0; i < sparkCount; i++) sparkPos[i * 3 + 1] = -99;
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: 0xf4c25e, size: 0.14, transparent: true, opacity: 0 });
  scene.add(new THREE.Points(sparkGeo, sparkMat));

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
  let foldCur = 0; // 0 = 完全展开，1 = 优雅合盖成精装书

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
    currentBook = buildHardcoverBook({
      coverColor: spec.coverColor,
      coverHexStr: spec.coverHexStr,
      ...nextPageText
    });
    stageRoot.add(currentBook.bookRoot);

    const built = spec.build();
    currentDiorama = built.root;
    currentDiorama.position.y = 0.105;
    currentAnimRefs = built.animRefs || {};
    stageRoot.add(currentDiorama);

    // 切换场景时从合盖状态自然翻开弹起，零穿模！
    isClosed = false;
    foldCur = 0.92;
  }

  loadScene(sceneId, pageText);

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
    if (moved < 10 && !isClosed && foldCur < 0.15 && currentDiorama) {
      const pt = e.changedTouches ? e.changedTouches[0] : e;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(currentDiorama.children, true);
      const hit = hits.find(h => h.object.userData?.interactId);
      if (hit) {
        const id = hit.object.userData.interactId;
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
    const w = Math.max(260, container.clientWidth || 640);
    const h = Math.max(240, container.clientHeight || 460);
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

    if (camState.autoOrbit && !dragging) camState.targetYaw += dt * 0.22;
    camState.yaw += (camState.targetYaw - camState.yaw) * 0.09;
    camState.pitch += (camState.targetPitch - camState.pitch) * 0.09;
    camState.dist += (camState.targetDist - camState.dist) * 0.09;

    // 关键零穿模二段式折纸物理：
    //   foldCur 0.00 → 0.38：3D 立体微缩建筑顺滑折平并向书脊收拢隐藏（完全在封面盖上之前消失，绝不穿模！）
    //   foldCur 0.12 → 1.00：右封面绕书脊优雅翻转 0°→180° 精准盖合在左封面上，呈现烫金精装硬壳书！
    const targetFold = isClosed ? 1 : 0;
    foldCur += (targetFold - foldCur) * 0.085;
    if (currentBook && currentDiorama) {
      const coverT = Math.max(0, Math.min(1, (foldCur - 0.12) / 0.88));
      const smoothCover = coverT * coverT * (3 - 2 * coverT);
      currentBook.rightPivot.rotation.z = smoothCover * Math.PI;
      // 合上时整体向右轻移居中，让合上的精装书正好在画面正中央！
      currentBook.bookRoot.position.x = smoothCover * 1.92;

      const popT = Math.max(0, Math.min(1, 1 - foldCur / 0.36));
      const easePop = popT * popT * (3 - 2 * popT);
      currentDiorama.visible = easePop > 0.02;
      if (currentDiorama.visible) {
        currentDiorama.scale.set(0.45 + easePop * 0.55, Math.max(0.005, easePop), 0.72 + easePop * 0.28);
        currentDiorama.position.x = currentBook.bookRoot.position.x - (1 - easePop) * 0.45;
      }
    }

    camera.position.set(
      Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.dist,
      Math.sin(camState.pitch) * camState.dist + 0.55,
      Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.dist
    );
    camera.lookAt(0, 0.68, 0);

    // 鲜活微动态
    if (currentDiorama?.visible) {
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
    }

    bounces.forEach((st, grp) => {
      st.t += dt * 5.2;
      if (st.t >= Math.PI) { grp.scale.set(1, 1, 1); bounces.delete(grp); }
      else {
        const s = 1 + Math.sin(st.t) * 0.16;
        grp.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
      }
    });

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
      if (!currentDiorama || isClosed) return;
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

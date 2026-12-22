// ============================================================
// POPUP BOOK 3D · 风格化低多边形 3D 立体纸上微缩世界引擎（精修防穿模版）
// 核心修复与精工打磨：
//   1. 真正零穿模折纸合书物理：合上时先让立体微缩建筑顺滑折平收进书页内，再由右封面优雅合拢 180° 盖在左封面上，
//      完全合上后呈现一本饰有烫金压纹的精装硬壳书，任何角度绝不漏出内部模型！
//   2. 更高密度低多边形手工细节：石板小径、木百叶窗、屋脊尖顶、繁花灌木簇、多层叠翠树冠与柔和接触影。
//   3. 4 套风格化低多边形微缩场景：纸上花园红瓦木屋 / 海风灯塔港湾 / 月光烘焙蛋糕屋 / 玻璃花房婚礼请柬。
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { mkMesh, buildFoldedTerrain, buildOrigamiWave, buildOrigamiCloud, buildGablePrism, buildDetailWindow } from './papercraftHelpers.js';
import {
  craftPaperMat, createFluidFlameCluster, createSoftSteamColumn,
  buildBeveledBlock, buildRoundedIvyPot
} from './craftShaders.js';
import {
  buildInfantSunMoonDiorama,
  buildInfantWhaleDiorama,
  buildInfantLadybugDiorama,
  buildInfantBearBlocksDiorama
} from './dioramasInfant.js';
import {
  buildSakuraBridgeDiorama,
  buildSunflowerMillDiorama,
  buildSnowCabinDiorama,
  buildTeahouseGardenDiorama,
  buildFlowerCartDiorama
} from './dioramasSeasons.js';
import {
  buildSteamTrainDiorama,
  buildHotAirBalloonDiorama,
  buildStarObservatoryDiorama,
  buildCoralSubmarineDiorama,
  buildPandaBambooDiorama,
  buildPenguinIcebergDiorama
} from './dioramasExplore.js';
import {
  buildBeeApiaryDiorama,
  buildCatPierDiorama,
  buildOwlLibraryDiorama,
  buildViolinStageDiorama,
  buildPotteryKilnDiorama,
  buildOrigamiCraneDiorama
} from './dioramasAnimalsArt.js';
import {
  buildPainterAtelierDiorama,
  buildVeniceCanalDiorama,
  buildNordicAuroraDiorama,
  buildDesertOasisDiorama,
  buildLanternStreetDiorama,
  buildCastleClockDiorama
} from './dioramasWorld.js';
import {
  buildStrawberryPicnicDiorama,
  buildCloudRainbowSwingDiorama,
  buildFoxMushroomTeaDiorama,
  buildGingerbreadCocoaDiorama,
  buildMermaidShellDiorama,
  buildStarlightCampDiorama
} from './dioramasExpandA.js';
import {
  buildDeerForestBridgeDiorama,
  buildTulipHollandDiorama,
  buildPastelFerrisDiorama,
  buildHerbApothecaryDiorama,
  buildAlpineCablecarDiorama,
  buildDolphinLagoonDiorama
} from './dioramasExpandB.js';
import {
  buildPenguinPostDiorama,
  buildGoldenPaddyDiorama,
  buildCandyCarouselTowerDiorama,
  buildKoalaEucalyptusDiorama,
  buildHotSpringMonkeyDiorama
} from './dioramasExpandC.js';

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

  const lPages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageD), pageEdgeMat);
  lPages.position.set(-pageW / 2 - 0.02, 0, 0);
  lPages.castShadow = true; lPages.receiveShadow = true;
  leftWing.add(lPages);

  // 左书页独立贴图面片（rotation.x = -Math.PI/2 保证 100% 正向从左到右阅读！）
  const lPageDecal = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.01, pageD - 0.01), leftPageMat);
  lPageDecal.rotation.x = -Math.PI / 2;
  lPageDecal.position.set(-pageW / 2 - 0.02, pageH / 2 + 0.002, 0);
  lPageDecal.receiveShadow = true;
  leftWing.add(lPageDecal);

  // 右半本（绕书脊中轴 pivotY = +0.10 向上翻转 180° 精准盖在左半本上方！）
  const rightPivot = new THREE.Group();
  rightPivot.position.set(0, 0.10, 0);

  const rCover = new THREE.Mesh(new THREE.BoxGeometry(pageW + 0.18, 0.09, pageD + 0.24), coverMat);
  rCover.position.set((pageW + 0.12) / 2, -0.24, 0);
  rCover.castShadow = true; rCover.receiveShadow = true;
  rightPivot.add(rCover);

  // 合书后朝上的烫金硬壳封面独立面片（精确数学证明：rotation(PI/2, PI, 0, 'YXZ') 在 rightPivot 翻转 180° 后 100% 正向可读、与内页方向一致！）
  const frontCoverDecal = new THREE.Mesh(new THREE.PlaneGeometry(pageW + 0.16, pageD + 0.22), embossedCoverMat);
  frontCoverDecal.rotation.order = 'YXZ';
  frontCoverDecal.rotation.set(Math.PI / 2, Math.PI, 0);
  frontCoverDecal.position.set((pageW + 0.12) / 2, -0.288, 0);
  frontCoverDecal.receiveShadow = true;
  rightPivot.add(frontCoverDecal);

  const rPages = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, pageD), pageEdgeMat);
  rPages.position.set(pageW / 2 + 0.02, -0.10, 0);
  rPages.castShadow = true; rPages.receiveShadow = true;
  rightPivot.add(rPages);

  // 右书页独立贴图面片（100% 正向可读！）
  const rPageDecal = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.01, pageD - 0.01), rightPageMat);
  rPageDecal.rotation.x = -Math.PI / 2;
  rPageDecal.position.set(pageW / 2 + 0.02, 0.002, 0);
  rPageDecal.receiveShadow = true;
  rightPivot.add(rPageDecal);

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

  // 1. 宽展折面蔚蓝海浪双页底盘 + 4 排立体卷曲折纸白沫浪峰（1:1 复刻 cover-book-05.jpg！）
  const sea = buildFoldedTerrain(5.3, 2.85, 0x5ea6ba, 0.08, 14, 8, 5);
  sea.position.set(0, 0.02, 0.02);
  root.add(sea);

  // 4 道层叠卷曲海浪纸带 + 白沫浪冠
  [
    { x: -0.35, z: 0.42, w: 1.55, h: 0.46, col: 0x76bccb, ry: 0.25 },
    { x: 0.55,  z: 0.14, w: 1.75, h: 0.42, col: 0x62a9bc, ry: -0.18 },
    { x: 1.38,  z: 0.56, w: 1.32, h: 0.36, col: 0x7bc2d2, ry: -0.32 },
    { x: -1.35, z: 0.86, w: 1.24, h: 0.28, col: 0x8cccd9, ry: 0.36 }
  ].forEach(w => {
    const wv = buildOrigamiWave(w.w, w.h, 0.36, w.col, 0xfaf7f0);
    wv.position.set(w.x, 0.08, w.z);
    wv.rotation.y = w.ry;
    root.add(wv);
  });

  // 2. 左侧雄伟多面海角岩崖（灰岩 + 赭石折面峭壁）+ 崖顶红白条纹八角灯塔 + 旋转探照光束
  const lhGrp = new THREE.Group();
  const rockGrey = flatMat(0x9b9994, { roughness: 0.88 });
  const rockOchre = flatMat(0xa58564, { roughness: 0.90 });
  const rockLight = flatMat(0xb6b2aa, { roughness: 0.86 });
  [
    [-1.42, 0.52, -0.34, 0.96, 1.04, rockGrey],
    [-2.04, 0.46, 0.14,  0.84, 0.82, rockOchre],
    [-0.78, 0.54, -0.26, 0.82, 1.06, rockOchre],
    [-0.36, 0.44, -0.38, 0.62, 0.88, rockGrey],
    [-1.48, 0.88, -0.58, 0.82, 0.94, rockLight],
    [-2.24, 0.28, 0.56,  0.54, 0.48, rockGrey],
    [0.06,  0.30, -0.44, 0.46, 0.56, rockLight]
  ].forEach(([rx, ry, rz, r, h, mat]) => {
    lhGrp.add(mkMesh(new THREE.ConeGeometry(r, h, 5), mat, { p: [rx, ry, rz], s: [1.18, 1, 0.92] }));
  });
  // 灯塔基座平坦岩台
  lhGrp.add(mkMesh(new THREE.CylinderGeometry(0.58, 0.72, 0.16, 7), rockLight, { p: [-0.42, 0.92, -0.36] }));

  // 红白相间八角灯塔身 + 观景露台 + 发光灯室 + 红尖顶
  const lx = -0.42, lz = -0.36;
  [
    { col: 0xc9493b, h: 0.28, rB: 0.34, rT: 0.31, y: 1.12 },
    { col: 0xf6f0e4, h: 0.28, rB: 0.31, rT: 0.28, y: 1.40 },
    { col: 0xc9493b, h: 0.28, rB: 0.28, rT: 0.25, y: 1.68 },
    { col: 0xf6f0e4, h: 0.28, rB: 0.25, rT: 0.22, y: 1.96 }
  ].forEach(s => {
    lhGrp.add(mkMesh(new THREE.CylinderGeometry(s.rT, s.rB, s.h, 8), flatMat(s.col), { p: [lx, s.y, lz] }));
  });
  lhGrp.add(mkMesh(new THREE.CylinderGeometry(0.32, 0.28, 0.10, 8), flatMat(0xc9493b), { p: [lx, 2.14, lz] }));
  lhGrp.add(mkMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.30, 8), flatMat(0xfff0aa, { emissive: 0xffc852, emissiveIntensity: 1.25 }), { p: [lx, 2.34, lz] }));
  lhGrp.add(mkMesh(new THREE.ConeGeometry(0.26, 0.30, 8), flatMat(0xc9493b), { p: [lx, 2.62, lz] }));

  const beaconGrp = new THREE.Group();
  beaconGrp.position.set(lx, 2.34, lz);
  const beamGeo = new THREE.ConeGeometry(0.38, 2.2, 12, 1, true);
  beamGeo.rotateZ(-Math.PI / 2);
  beamGeo.translate(1.1, 0, 0);
  const beam = new THREE.Mesh(beamGeo, flatMat(0xffe69c, { transparent: true, opacity: 0.24, emissive: 0xffd773, emissiveIntensity: 0.5 }));
  beam.userData.noShadow = true;
  beaconGrp.add(beam);
  lhGrp.add(beaconGrp);
  animRefs.beacon = beaconGrp;
  root.add(tagInteractive(lhGrp, 'lighthouse'));

  // 3. 右侧纸片悬云拱桥（2 朵低多边形立体白云）
  const cloudGrp = new THREE.Group();
  const c1 = buildOrigamiCloud(0.86, 0xf6f2ea); c1.position.set(0.68, 2.04, -0.46);
  const c2 = buildOrigamiCloud(0.82, 0xf2eee6); c2.position.set(1.66, 1.56, -0.36);
  cloudGrp.add(c1, c2);
  // 细纸桥支架（还原封面立体书真实纸艺支撑结构）
  cloudGrp.add(mkMesh(new THREE.BoxGeometry(0.08, 1.38, 0.04), flatMat(0xebe3d2), { p: [1.66, 0.78, -0.36] }));
  root.add(tagInteractive(cloudGrp, 'cabin'));

  // 4. 乘风破浪的洁白折纸双帆船
  const boatGrp = new THREE.Group();
  boatGrp.position.set(0.82, 0.24, 0.42);
  boatGrp.rotation.y = 0.52;
  const hullSh = new THREE.Shape();
  hullSh.moveTo(-0.46, -0.18); hullSh.lineTo(0.24, -0.20); hullSh.lineTo(0.56, 0); hullSh.lineTo(0.24, 0.20); hullSh.lineTo(-0.46, 0.18); hullSh.closePath();
  const hGeo = new THREE.ExtrudeGeometry(hullSh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
  hGeo.rotateX(-Math.PI / 2);
  boatGrp.add(new THREE.Mesh(hGeo, flatMat(0xf4efe4)));
  boatGrp.add(mkMesh(new THREE.CylinderGeometry(0.018, 0.024, 1.12, 6), flatMat(0x887660), { p: [0.02, 0.68, 0] }));
  const sMain = new THREE.Shape(); sMain.moveTo(0, 0); sMain.lineTo(-0.42, 0); sMain.lineTo(0, 0.88); sMain.closePath();
  const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(sMain, { depth: 0.02, bevelEnabled: false }), flatMat(0xfffdf8));
  sm.position.set(0, 0.30, -0.01); boatGrp.add(sm);
  const sJib = new THREE.Shape(); sJib.moveTo(0, 0); sJib.lineTo(0.38, 0); sJib.lineTo(0, 0.74); sJib.closePath();
  const sj = new THREE.Mesh(new THREE.ExtrudeGeometry(sJib, { depth: 0.02, bevelEnabled: false }), flatMat(0xf5efe2));
  sj.position.set(0.04, 0.30, -0.01); boatGrp.add(sj);
  animRefs.boat = { group: boatGrp, baseY: 0.24 };
  root.add(tagInteractive(boatGrp, 'boat'));

  // 5. 展翅盘旋小海鸥
  const gullGrp = new THREE.Group();
  const gb = mkMesh(new THREE.DodecahedronGeometry(0.11, 0), flatMat(0xffffff), { s: [1.3, 0.8, 0.8] });
  const gh = mkMesh(new THREE.DodecahedronGeometry(0.075, 0), flatMat(0xffffff), { p: [-0.12, 0.09, 0] });
  const gbk = mkMesh(new THREE.ConeGeometry(0.025, 0.09, 4), flatMat(0xf2a33a), { p: [-0.20, 0.08, 0], r: [0, 0, Math.PI / 2] });
  const gwL = mkMesh(new THREE.BoxGeometry(0.14, 0.025, 0.24), flatMat(0xe2e8ee), { p: [0.02, 0.04, 0.14] });
  const gwR = mkMesh(new THREE.BoxGeometry(0.14, 0.025, 0.24), flatMat(0xe2e8ee), { p: [0.02, 0.04, -0.14] });
  gullGrp.add(gb, gh, gbk, gwL, gwR);
  gullGrp.position.set(1.24, 1.38, 0.38);
  animRefs.bird = { group: gullGrp, lWing: gwL, rWing: gwR, baseY: 1.38 };
  root.add(tagInteractive(gullGrp, 'gull'));

  return { root, animRefs };
}

// ============================================================================
// 场景 03：《月光烘焙屋 · 奶油蛋糕花园》 — 1:1 对齐 cover-book-06.jpg
// ============================================================================
function buildBakeryBirthdayDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [], flame: null };

  // 1. 铺石小院基台 + 环绕折面绿篱灌木 + 左右双石阶
  const yardGrp = new THREE.Group();
  yardGrp.add(mkMesh(new THREE.CylinderGeometry(2.14, 2.24, 0.24, 10), flatMat(0xdfd3be, { roughness: 0.88 }), { p: [0, 0.12, 0.04], s: [1.15, 1, 0.88] }));
  // 石板纹路块
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = 0.55 + (i % 3) * 0.42;
    yardGrp.add(mkMesh(new THREE.CylinderGeometry(0.18, 0.20, 0.03, 6), flatMat(i % 2 ? 0xcfc2ac : 0xe6dbc8), { p: [Math.cos(a) * rad, 0.25, Math.sin(a) * rad * 0.8 + 0.1] }));
  }
  // 环绕折纸绿篱灌木丛
  const hedgeCols = [0x769d66, 0x89ae74, 0x628b56];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    // 避开左右前入口石阶
    if (Math.sin(a) > 0.65 && Math.abs(Math.cos(a)) > 0.3 && Math.abs(Math.cos(a)) < 0.75) continue;
    const h = mkMesh(new THREE.DodecahedronGeometry(0.32 + (i % 2) * 0.08, 0), flatMat(hedgeCols[i % 3]), {
      p: [Math.cos(a) * 2.28, 0.34, Math.sin(a) * 1.76 + 0.04], s: [1.15, 0.88, 1.0]
    });
    yardGrp.add(h);
  }
  // 左右两座对称入园石阶
  [[-1.12, 1.48, 0.35], [1.12, 1.48, -0.35]].forEach(([sx, sz, ry]) => {
    const st = new THREE.Group();
    st.position.set(sx, 0.02, sz);
    st.rotation.y = ry;
    for (let k = 0; k < 3; k++) {
      st.add(mkMesh(new THREE.BoxGeometry(0.56, 0.075, 0.18), flatMat(0xd6cab6), { p: [0, 0.20 - k * 0.07, k * 0.13] }));
    }
    [-0.31, 0.31].forEach(wx => {
      st.add(mkMesh(new THREE.BoxGeometry(0.08, 0.26, 0.44), flatMat(0xc8bca8), { p: [wx, 0.16, 0.12] }));
    });
    yardGrp.add(st);
  });
  root.add(tagInteractive(yardGrp, 'lamp'));

  // 2. 樱花粉欧式双坡阁楼烘焙屋（两座老虎窗 + 粉白条纹遮阳篷 + 暖光格子橱窗）
  const shopGrp = new THREE.Group();
  shopGrp.position.set(-0.66, 0.24, -0.34);
  shopGrp.rotation.y = 0.28;
  const pinkWall = flatMat(0xf7ccd2, { roughness: 0.78 });
  const pinkRoof = flatMat(0xf2bcc4, { roughness: 0.74 });
  const trimCream = flatMat(0xfff7ec, { roughness: 0.76 });

  shopGrp.add(mkMesh(new THREE.BoxGeometry(1.76, 1.12, 1.24), pinkWall, { p: [0, 0.56, 0] }));
  // 屋脊沿 X 轴延展（前后双坡面），确保两座老虎窗稳稳嵌在前坡面上（1:1 对齐 cover-book-06.jpg）
  const gable = buildGablePrism(1.26, 0.82, 1.78, 0xf7ccd2);
  gable.rotation.y = Math.PI / 2;
  gable.position.set(0, 1.12, 0);
  shopGrp.add(gable);
  [-1, 1].forEach(side => {
    shopGrp.add(mkMesh(new THREE.BoxGeometry(1.94, 0.06, 1.06), pinkRoof, { p: [0, 1.50, side * 0.36], r: [side * 0.88, 0, 0] }));
  });
  // 屋顶前坡两座精致粉色小老虎窗
  [-0.44, 0.44].forEach(dx => {
    const dorm = new THREE.Group();
    dorm.position.set(dx, 1.32, 0.44);
    dorm.add(mkMesh(new THREE.BoxGeometry(0.36, 0.34, 0.42), pinkWall, { p: [0, 0.17, 0] }));
    const dg = buildGablePrism(0.38, 0.20, 0.44, 0xf2bcc4);
    dg.position.set(0, 0.34, 0);
    dorm.add(dg);
    [-1, 1].forEach(s => {
      dorm.add(mkMesh(new THREE.BoxGeometry(0.28, 0.04, 0.48), pinkRoof, { p: [s * 0.11, 0.44, 0], r: [0, 0, -s * 0.78] }));
    });
    const dw = buildDetailWindow(0.20, 0.22, 0xd8a898, 0xffe49c);
    dw.position.set(0, 0.18, 0.22);
    dorm.add(dw);
    shopGrp.add(dorm);
  });
  // 正面粉白条纹烘焙店遮阳篷
  for (let i = 0; i < 8; i++) {
    shopGrp.add(mkMesh(new THREE.BoxGeometry(0.21, 0.055, 0.52), flatMat(i % 2 === 0 ? 0xf2b0bc : 0xfffaf2), {
      p: [-0.74 + i * 0.21, 0.94, 0.80], r: [0.42, 0, 0]
    }));
  }
  // 温暖发光大橱窗 + 烘焙木门
  shopGrp.add(mkMesh(new THREE.BoxGeometry(0.38, 0.68, 0.06), flatMat(0xdca984), { p: [-0.42, 0.36, 0.63] }));
  const bigWin = buildDetailWindow(0.68, 0.48, 0xddac8e, 0xffe296);
  bigWin.position.set(0.32, 0.46, 0.63);
  shopGrp.add(bigWin);
  const sideWin = buildDetailWindow(0.46, 0.46, 0xddac8e, 0xffe296);
  sideWin.position.set(-0.89, 0.48, 0.04);
  sideWin.rotation.y = -Math.PI / 2;
  shopGrp.add(sideWin);
  const shopLight = new THREE.PointLight(0xffcf88, 0.95, 4.4);
  shopLight.position.set(0.2, 0.85, 1.15);
  shopGrp.add(shopLight);
  root.add(tagInteractive(shopGrp, 'bakery'));

  // 3. 庭院前右巨型双层奶油滴落草莓生日蛋糕（蕾丝纸垫 + 滴落白奶油 + 12 颗立体草莓 + 跳动金烛火）
  const cakeGrp = new THREE.Group();
  cakeGrp.position.set(0.62, 0.25, 0.52);
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.64, 0.66, 0.03, 16), trimCream, { p: [0, 0.015, 0] }));
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.50, 0.52, 0.36, 12), flatMat(0xf7c2cb), { p: [0, 0.21, 0] }));
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.52, 0.51, 0.12, 12), trimCream, { p: [0, 0.38, 0] }));
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.34, 0.36, 0.28, 12), flatMat(0xfad4dc), { p: [0, 0.56, 0] }));
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.36, 0.35, 0.09, 12), trimCream, { p: [0, 0.69, 0] }));
  // 12 颗立体红草莓与奶油小峰环绕两层
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    cakeGrp.add(mkMesh(new THREE.ConeGeometry(0.062, 0.13, 5), flatMat(0xdc4452), { p: [Math.cos(a) * 0.42, 0.48, Math.sin(a) * 0.42] }));
    cakeGrp.add(mkMesh(new THREE.ConeGeometry(0.045, 0.08, 5), trimCream, { p: [Math.cos(a + 0.39) * 0.42, 0.46, Math.sin(a + 0.39) * 0.42] }));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cakeGrp.add(mkMesh(new THREE.ConeGeometry(0.055, 0.12, 5), flatMat(0xdc4452), { p: [Math.cos(a) * 0.24, 0.77, Math.sin(a) * 0.24] }));
  }
  cakeGrp.add(mkMesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10), craftPaperMat(0xfae296), { p: [0, 0.90, 0] }));
  const candleFlame = createFluidFlameCluster({ scale: 0.32, sparkCount: 4, withLight: false });
  candleFlame.group.position.set(0, 1.06, 0);
  cakeGrp.add(candleFlame.group);
  animRefs.onTick = (t) => { candleFlame.update(t); };
  root.add(tagInteractive(cakeGrp, 'cake'));

  // 4. 右后繁茂樱花粉低多边形大花树（分叉木干 + 9 团多面樱粉花球）
  const sakuraGrp = new THREE.Group();
  sakuraGrp.position.set(1.22, 0.24, -0.44);
  const bark = flatMat(0x886246, { roughness: 0.86 });
  sakuraGrp.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.20, 1.05, 7), bark, { p: [0, 0.52, 0] }));
  [[-0.30, 1.08, 0.04, 0.56], [0.32, 1.06, -0.04, -0.58], [0, 1.14, 0.22, 0.14]].forEach(([bx, by, bz, rz]) => {
    sakuraGrp.add(mkMesh(new THREE.CylinderGeometry(0.055, 0.08, 0.48, 5), bark, { p: [bx, by, bz], r: [bz * 0.8, 0, rz] }));
  });
  const pinks = [0xf7bcc8, 0xfad2dc, 0xf2a8b8, 0xfde0e8];
  [
    [0, 1.76, 0, 0.42], [-0.46, 1.48, 0.14, 0.34], [0.48, 1.50, 0.08, 0.34],
    [-0.18, 1.44, 0.36, 0.32], [0.24, 1.38, 0.30, 0.30], [-0.36, 1.62, -0.26, 0.32],
    [0.36, 1.64, -0.22, 0.30], [0.58, 1.18, 0.16, 0.26], [-0.56, 1.16, -0.04, 0.24]
  ].forEach(([x, y, z, r], i) => {
    sakuraGrp.add(mkMesh(new THREE.IcosahedronGeometry(r, 1), flatMat(pinks[i % pinks.length]), { p: [x, y, z] }));
  });
  root.add(tagInteractive(sakuraGrp, 'sakura'));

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
// 03 · 逐砖拱门纸上壁炉 — 1:1 复刻 cover-book-03-hearth.jpg + X-Designer GLSL 流体火焰
// ============================================================================
function buildBrickFireplaceDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [] };

  const brickCols = [0xc97b5d, 0xba6a4e, 0xd48868, 0xb06046, 0xc47558];
  const creamWall = craftPaperMat(0xf4ecdc, { roughness: 0.88 });
  const trimCream = craftPaperMat(0xe8dec9, { roughness: 0.86 });
  const oakLight  = craftPaperMat(0xd4a976, { roughness: 0.82 });
  const oakMid    = craftPaperMat(0xc0925e, { roughness: 0.84 });
  const oakDark   = craftPaperMat(0xa37444, { roughness: 0.86 });

  // 1. 人字拼橡木地板垫 + 粉蓝奶油流苏编织地毯（1:1 复刻设计图地面层次）
  const floorGrp = new THREE.Group();
  floorGrp.add(mkMesh(new THREE.BoxGeometry(4.36, 0.04, 2.34), oakMid, { p: [0, 0.02, 0.16] }));
  // 精致交错人字木地板纹理条
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 11; c++) {
      const plank = mkMesh(
        new THREE.BoxGeometry(0.36, 0.014, 0.16),
        (r + c) % 2 === 0 ? oakLight : oakMid,
        { p: [-1.88 + c * 0.38, 0.042, -0.78 + r * 0.36], r: [0, (c % 2 ? 0.34 : -0.34), 0] }
      );
      floorGrp.add(plank);
    }
  }
  // 中央柔彩编织地毯 + 左右流苏
  const rug = new THREE.Group();
  rug.position.set(0.02, 0.056, 0.62);
  rug.add(mkMesh(new THREE.BoxGeometry(2.10, 0.024, 0.94), craftPaperMat(0xf0e4d4, { roughness: 0.94 })));
  const rugStripes = [0xe8c4bc, 0xc8d8d0, 0xf2dfc0, 0xd8cce0, 0xe8c4bc];
  for (let i = 0; i < 5; i++) {
    rug.add(mkMesh(new THREE.BoxGeometry(1.94, 0.028, 0.10), craftPaperMat(rugStripes[i], { roughness: 0.95 }), { p: [0, 0.002, -0.32 + i * 0.16] }));
  }
  // 两侧编织流苏穗
  [-1.09, 1.09].forEach(fx => {
    for (let k = -4; k <= 4; k++) {
      rug.add(mkMesh(new THREE.BoxGeometry(0.11, 0.014, 0.032), trimCream, { p: [fx, 0, k * 0.10] }));
    }
  });
  floorGrp.add(rug);
  root.add(floorGrp);

  // 2. 双面精雕法式暖墙：正面护墙板 + 背面欧式红砖烟囱庭院（360° 零平面死角！）
  const backScreen = new THREE.Group();
  backScreen.position.set(0, 0.04, -0.78);
  backScreen.add(mkMesh(new THREE.BoxGeometry(4.24, 2.38, 0.14), creamWall, { p: [0, 1.19, 0] }));
  // 墙顶一排坡面红陶压顶瓦（告别顶部生硬纸片边）
  for (let i = 0; i < 14; i++) {
    const cap = buildBeveledBlock(0.30, 0.09, 0.24, brickCols[i % brickCols.length], { bevel: 0.015 });
    cap.position.set(-1.96 + i * 0.302, 2.41, 0);
    backScreen.add(cap);
  }
  // 左右两翼立体石砖包角（侧面视角同样饱满精致）
  for (let r = 0; r < 9; r++) {
    const qW = r % 2 === 0 ? 0.22 : 0.14;
    [-2.06, 2.06].forEach((qx, qi) => {
      const quoin = buildBeveledBlock(qW, 0.21, 0.20, brickCols[(r + qi) % brickCols.length], { bevel: 0.014 });
      quoin.position.set(qx + (qi === 0 ? qW * 0.15 : -qW * 0.15), 0.18 + r * 0.25, -0.02);
      backScreen.add(quoin);
    });
  }
  // 正面下半部护墙板腰线与法式装饰框
  backScreen.add(mkMesh(new THREE.BoxGeometry(4.28, 0.06, 0.08), trimCream, { p: [0, 0.88, 0.06] }));
  backScreen.add(mkMesh(new THREE.BoxGeometry(4.28, 0.09, 0.08), trimCream, { p: [0, 0.05, 0.06] }));
  [-1.62, -1.04, 1.04, 1.62].forEach(px => {
    backScreen.add(mkMesh(new THREE.BoxGeometry(0.46, 0.62, 0.04), trimCream, { p: [px, 0.46, 0.08] }));
    backScreen.add(mkMesh(new THREE.BoxGeometry(0.36, 0.50, 0.05), creamWall, { p: [px, 0.46, 0.086] }));
  });

  // ===== 背面 3D 立体欧式外院（外砖烟囱塔 + 暖光百叶花窗 + 遮雨劈柴棚 + 攀藤花境） =====
  const backYard = new THREE.Group();
  backYard.position.set(0, 0, -0.08);
  const stoneMat = craftPaperMat(0xd6ccbc, { roughness: 0.90 });
  const mossMat  = craftPaperMat(0x9ab88a, { roughness: 0.92 });
  const leafA    = craftPaperMat(0x6e9e68, { roughness: 0.84 });
  const leafB    = craftPaperMat(0x88b478, { roughness: 0.84 });
  const shutterMat = craftPaperMat(0x88ae9e, { roughness: 0.80 });

  // 背面庭院草坪台基与错落鹅卵石小径
  backYard.add(mkMesh(new THREE.BoxGeometry(4.22, 0.05, 0.72), mossMat, { p: [0, 0.025, -0.36] }));
  for (let i = 0; i < 8; i++) {
    const paver = buildBeveledBlock(0.34, 0.04, 0.24, i % 2 ? 0xd8cfc0 : 0xcbc1b0, { bevel: 0.016 });
    paver.position.set(-1.72 + i * 0.49, 0.048, -0.46 + (i % 2 ? 0.06 : -0.05));
    backYard.add(paver);
  }
  // 背面石质墙裙腰线
  backYard.add(mkMesh(new THREE.BoxGeometry(4.24, 0.36, 0.08), stoneMat, { p: [0, 0.18, -0.03] }));

  // 背面中央：逐层收分的 3D 红砖外烟囱塔 + 双陶土烟囱筒 + 袅袅炊烟
  const chim = new THREE.Group();
  chim.position.set(0.02, 0, -0.22);
  // 底部石砖基座
  chim.add(buildBeveledBlock(1.22, 0.56, 0.46, 0xc9bfb0, { bevel: 0.02 }));
  chim.children[0].position.set(0, 0.28, 0);
  // 逐层交错红砖烟囱身（一直升至墙顶上方 y = 2.86）
  for (let r = 0; r < 11; r++) {
    const taper = r < 4 ? 1.0 : (r < 8 ? 0.84 : 0.72);
    const w = 1.04 * taper;
    const d = 0.38 * (r < 4 ? 1.0 : 0.84);
    const cols = r < 4 ? 4 : 3;
    const bw = w / cols;
    for (let c = 0; c < cols; c++) {
      const br = buildBeveledBlock(bw * 0.94, 0.17, d, brickCols[(r * 3 + c) % brickCols.length], { bevel: 0.014 });
      br.position.set(-w / 2 + (c + 0.5) * bw, 0.66 + r * 0.19, (r >= 4 ? 0.03 : 0));
      chim.add(br);
    }
  }
  // 烟囱顶部装饰檐口 + 双红陶烟囱罐 + 飘升柔和炊烟
  const chimCrown = buildBeveledBlock(0.92, 0.12, 0.40, 0xb8664c, { bevel: 0.018 });
  chimCrown.position.set(0, 2.76, 0.03);
  chim.add(chimCrown);
  [-0.18, 0.18].forEach((px, pi) => {
    chim.add(mkMesh(new THREE.CylinderGeometry(0.085, 0.105, 0.26, 12), craftPaperMat(pi ? 0xc47358 : 0xb5644a), { p: [px, 2.94, 0.03] }));
    chim.add(mkMesh(new THREE.TorusGeometry(0.088, 0.018, 6, 12), craftPaperMat(0xd4856a), { p: [px, 3.07, 0.03], r: [Math.PI / 2, 0, 0] }));
  });
  const chimneySmoke = createSoftSteamColumn({ count: 6, maxH: 0.78, baseR: 0.068, color: 0xfefbf4 });
  chimneySmoke.group.position.set(0, 3.10, 0.03);
  chim.add(chimneySmoke.group);
  backYard.add(chim);

  // 背面左翼（x = -1.26）：暖光格子木窗 + 立体微开薄荷绿百叶窗板 + 繁花窗台箱 + 攀爬常春藤
  const backWin = new THREE.Group();
  backWin.position.set(-1.26, 1.38, -0.06);
  backWin.rotation.y = Math.PI; // 面向背面 -z
  backWin.add(buildGlowingWindow(0.68, 0.78, true));
  // 两侧微开立体百叶窗扇
  [-0.44, 0.44].forEach((sx, si) => {
    const sh = new THREE.Group();
    sh.position.set(sx, 0, 0.05);
    sh.rotation.y = si === 0 ? -0.32 : 0.32;
    sh.add(buildBeveledBlock(0.22, 0.78, 0.045, 0x88ae9e, { bevel: 0.01 }));
    for (let sl = -3; sl <= 3; sl++) {
      sh.add(mkMesh(new THREE.BoxGeometry(0.16, 0.022, 0.056), craftPaperMat(0x74998a), { p: [0, sl * 0.095, 0.008] }));
    }
    backWin.add(sh);
  });
  // 窗顶红瓦小雨披
  const awning = buildBeveledBlock(0.96, 0.07, 0.24, 0xc27054, { bevel: 0.014 });
  awning.position.set(0, 0.46, 0.11);
  awning.rotation.x = 0.24;
  backWin.add(awning);
  backYard.add(backWin);

  // 左翼墙面立体攀爬常春藤与小粉花
  const vinePts = [
    [-1.82, 0.40], [-1.76, 0.68], [-1.84, 0.96], [-1.74, 1.28], [-1.80, 1.62], [-1.66, 1.94],
    [-0.78, 0.42], [-0.82, 0.74], [-0.74, 1.06], [-0.80, 1.44]
  ];
  vinePts.forEach(([vx, vy], vi) => {
    backYard.add(mkMesh(new THREE.DodecahedronGeometry(0.085 + (vi % 3) * 0.018, 1), vi % 2 ? leafA : leafB, { p: [vx, vy, -0.07 - (vi % 2) * 0.03] }));
    if (vi % 3 === 0) {
      backYard.add(mkMesh(new THREE.DodecahedronGeometry(0.042, 0), craftPaperMat(vi % 6 === 0 ? 0xf2a6b2 : 0xf7d87c), { p: [vx + 0.05, vy + 0.04, -0.12] }));
    }
  });
  // 左翼地面双层小灌木花簇
  const leftBush = new THREE.Group();
  leftBush.position.set(-1.42, 0.06, -0.34);
  [[0, 0.14, 0, 0.20], [-0.18, 0.10, 0.05, 0.15], [0.19, 0.11, -0.04, 0.16]].forEach(([bx, by, bz, br], bi) => {
    leftBush.add(mkMesh(new THREE.DodecahedronGeometry(br, 1), bi % 2 ? leafA : leafB, { p: [bx, by, bz] }));
  });
  [[-0.06, 0.26, -0.10, 0xf2a6b2], [0.10, 0.24, -0.08, 0xf6d878], [-0.16, 0.20, -0.06, 0xf8f2e4]].forEach(([fx, fy, fz, fc]) => {
    leftBush.add(mkMesh(new THREE.DodecahedronGeometry(0.045, 0), craftPaperMat(fc), { p: [fx, fy, fz] }));
  });
  backYard.add(leftBush);

  // 背面右翼（x = +1.28）：立体木顶遮雨劈柴棚 + 整齐叠放白桦圆木 + 暖光复古挂壁提灯
  const shed = new THREE.Group();
  shed.position.set(1.28, 0.05, -0.28);
  // 4 根木立柱 + 横梁
  [[-0.50, -0.18], [0.50, -0.18], [-0.50, 0.18], [0.50, 0.18]].forEach(([px, pz], pi) => {
    const h = pi < 2 ? 0.92 : 1.12;
    shed.add(mkMesh(new THREE.BoxGeometry(0.075, h, 0.075), oakDark, { p: [px, h / 2, pz] }));
  });
  // 斜坡红瓦棚顶
  const shedRoof = buildBeveledBlock(1.22, 0.08, 0.56, 0xc27054, { bevel: 0.015 });
  shedRoof.position.set(0, 1.05, 0);
  shedRoof.rotation.x = -0.34;
  shed.add(shedRoof);
  // 棚内 3 排整齐圆润木柴堆
  for (let row = 0; row < 3; row++) {
    const cnt = 5 - (row % 2);
    for (let col = 0; col < cnt; col++) {
      const log = mkMesh(
        new THREE.CylinderGeometry(0.068, 0.072, 0.34, 10),
        (row + col) % 2 ? oakLight : oakMid,
        { p: [-0.34 + col * 0.17 + (row % 2 ? 0.08 : 0), 0.11 + row * 0.13, 0], r: [Math.PI / 2, 0, 0] }
      );
      shed.add(log);
      // 木头切面奶油年轮端
      shed.add(mkMesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 10), craftPaperMat(0xf4e8d2), { p: [-0.34 + col * 0.17 + (row % 2 ? 0.08 : 0), 0.11 + row * 0.13, -0.172], r: [Math.PI / 2, 0, 0] }));
    }
  }
  backYard.add(shed);

  // 右翼墙上暖光复古黄铜壁灯
  const lantern = new THREE.Group();
  lantern.position.set(1.28, 1.66, -0.10);
  lantern.add(mkMesh(new THREE.BoxGeometry(0.08, 0.18, 0.04), craftPaperMat(0x523c2c), { p: [0, 0.06, 0.04] }));
  lantern.add(mkMesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), craftPaperMat(0x523c2c), { p: [0, 0.12, -0.05] }));
  lantern.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.06, 0.16, 6), craftPaperMat(0xffe79c, { emissive: 0xffbc4c, emissiveIntensity: 0.92 }), { p: [0, -0.02, -0.11] }));
  lantern.add(mkMesh(new THREE.ConeGeometry(0.11, 0.08, 6), craftPaperMat(0x523c2c), { p: [0, 0.09, -0.11] }));
  backYard.add(lantern);

  backScreen.add(backYard);
  root.add(backScreen);

  // 3. 逐块倒角红砖拱门壁炉主体（零毛刺倒角红砖 + 蜜糖橡木壁炉台 + 锥形抹灰烟罩）
  const fp = new THREE.Group();
  fp.position.set(0.02, 0.04, -0.34);

  // 炉台底部 9 块柔和倒角红陶地砖
  for (let i = 0; i < 9; i++) {
    const tile = buildBeveledBlock(0.24, 0.12, 0.36, brickCols[i % brickCols.length], { bevel: 0.016 });
    tile.position.set(-0.96 + i * 0.24, 0.06, 0.34);
    fp.add(tile);
  }
  fp.add(mkMesh(new THREE.BoxGeometry(2.14, 0.11, 0.62), craftPaperMat(0xc48064), { p: [0, 0.055, -0.06] }));

  // 左右奶油抹灰壁炉立柱 + 上横梁
  fp.add(mkMesh(new THREE.BoxGeometry(0.56, 1.38, 0.72), creamWall, { p: [-0.74, 0.80, -0.06] }));
  fp.add(mkMesh(new THREE.BoxGeometry(0.56, 1.38, 0.72), creamWall, { p: [0.74, 0.80, -0.06] }));
  fp.add(mkMesh(new THREE.BoxGeometry(1.06, 0.44, 0.72), creamWall, { p: [0, 1.27, -0.06] }));

  // 炉膛内壁柔和暖红耐火砖（发微暖光）
  fp.add(mkMesh(new THREE.BoxGeometry(1.06, 1.02, 0.12), craftPaperMat(0x8e422c, { emissive: 0x6b260c, emissiveIntensity: 0.35 }), { p: [0, 0.62, -0.36] }));
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      const ib = buildBeveledBlock(0.22, 0.13, 0.05, 0xa84f36, { bevel: 0.012, emissive: 0x6b240c, emissiveIntensity: 0.28 });
      ib.position.set(-0.34 + c * 0.23 + (r % 2 ? 0.06 : 0), 0.22 + r * 0.15, -0.29);
      fp.add(ib);
    }
  }

  // 拱门两侧 5 层圆润倒角竖砖 + 11 块圆润倒角楔形拱砖（彻底告别棱角毛刺！）
  for (let r = 0; r < 5; r++) {
    [-0.56, 0.56].forEach((sx, si) => {
      const sideBrick = buildBeveledBlock(0.18, 0.135, 0.14, brickCols[(r * 2 + si) % brickCols.length], { bevel: 0.016 });
      sideBrick.position.set(sx, 0.19 + r * 0.145, 0.28);
      fp.add(sideBrick);
    });
  }
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.04 + (i / 10) * 0.92);
    const archStone = buildBeveledBlock(0.16, 0.22, 0.16, brickCols[(i + 1) % brickCols.length], { bevel: 0.016 });
    archStone.position.set(Math.cos(a) * 0.56, 0.80 + Math.sin(a) * 0.44, 0.28);
    archStone.rotation.z = a - Math.PI / 2;
    fp.add(archStone);
  }

  // 蜜糖橡木厚壁炉搁板 + 双雕花牛腿托架 + 锥形抹灰烟道
  const mantel = buildBeveledBlock(2.38, 0.16, 0.86, 0xc89964, { bevel: 0.018 });
  mantel.position.set(0, 1.56, -0.02);
  fp.add(mantel);
  [-0.86, 0.86].forEach(cx => {
    const corbel = buildBeveledBlock(0.18, 0.22, 0.24, 0xb88652, { bevel: 0.016 });
    corbel.position.set(cx, 1.38, 0.24);
    fp.add(corbel);
  });
  const hoodGeo = new THREE.CylinderGeometry(0.54, 0.80, 0.78, 4);
  hoodGeo.rotateY(Math.PI / 4);
  const hood = mkMesh(hoodGeo, creamWall, { p: [0, 2.02, -0.30], s: [1.16, 1, 0.42] });
  fp.add(hood);

  // 4. 壁炉搁板 1:1 精致小件（全部清晰立于烟罩前方 z = +0.20~0.24，零穿模！）
  const ivyPot = buildRoundedIvyPot(0xb86246, 0.94);
  ivyPot.position.set(-0.88, 1.64, 0.16);
  fp.add(ivyPot);

  // 热气奶油可可杯
  const mugGrp = new THREE.Group();
  mugGrp.position.set(-0.36, 1.64, 0.22);
  mugGrp.add(mkMesh(new THREE.CylinderGeometry(0.095, 0.084, 0.18, 14), craftPaperMat(0xfaf3e6, { roughness: 0.42 }), { p: [0, 0.09, 0] }));
  mugGrp.add(mkMesh(new THREE.CylinderGeometry(0.078, 0.078, 0.02, 12), craftPaperMat(0x7c4f34, { roughness: 0.35 }), { p: [0, 0.175, 0] }));
  mugGrp.add(mkMesh(new THREE.TorusGeometry(0.052, 0.015, 8, 12), craftPaperMat(0xfaf3e6, { roughness: 0.42 }), { p: [0.092, 0.095, 0] }));
  const cocoaSteam = createSoftSteamColumn({ count: 5, maxH: 0.38, baseR: 0.032, color: 0xfffaf2 });
  cocoaSteam.group.position.set(0, 0.19, 0);
  mugGrp.add(cocoaSteam.group);
  fp.add(mugGrp);

  // 古典拱顶黄铜座钟（完全凸显于烟罩前方，表盘清晰可读！）
  const clockGrp = new THREE.Group();
  clockGrp.position.set(0.16, 1.64, 0.22);
  clockGrp.add(buildBeveledBlock(0.32, 0.065, 0.16, 0xc4984e, { bevel: 0.012 }));
  clockGrp.children[0].position.set(0, 0.032, 0);
  clockGrp.add(mkMesh(new THREE.CylinderGeometry(0.135, 0.155, 0.14, 18), craftPaperMat(0xd6ac5c, { roughness: 0.40, metalness: 0.28 }), { p: [0, 0.185, 0], r: [Math.PI / 2, 0, 0] }));
  clockGrp.add(mkMesh(new THREE.CylinderGeometry(0.105, 0.105, 0.02, 18), craftPaperMat(0xfffaf0), { p: [0, 0.185, 0.074], r: [Math.PI / 2, 0, 0] }));
  clockGrp.add(mkMesh(new THREE.BoxGeometry(0.014, 0.068, 0.012), craftPaperMat(0x4a382c), { p: [0, 0.21, 0.088], r: [0, 0, -0.35] }));
  clockGrp.add(mkMesh(new THREE.BoxGeometry(0.058, 0.014, 0.012), craftPaperMat(0x4a382c), { p: [0.022, 0.185, 0.088] }));
  fp.add(clockGrp);

  // 柔和风景装饰画框
  const frameGrp = new THREE.Group();
  frameGrp.position.set(0.76, 1.88, 0.18);
  frameGrp.rotation.y = -0.16;
  frameGrp.add(mkMesh(new THREE.BoxGeometry(0.38, 0.46, 0.045), oakMid));
  frameGrp.add(mkMesh(new THREE.BoxGeometry(0.30, 0.38, 0.052), craftPaperMat(0xdfe8f2), { p: [0, 0, 0.004] }));
  frameGrp.add(mkMesh(new THREE.BoxGeometry(0.30, 0.15, 0.056), craftPaperMat(0x98bc86), { p: [0, -0.11, 0.006] }));
  frameGrp.add(mkMesh(new THREE.BoxGeometry(0.18, 0.10, 0.058), craftPaperMat(0xb4c8d8), { p: [-0.04, 0.02, 0.007] }));
  fp.add(frameGrp);

  // 5. 炉膛白桦木柴 + 暖光碳灰层 + X-Designer GLSL 有机流体火焰（零棱锥、灵动摇曳+余烬火星！）
  const birchMat = craftPaperMat(0xebe0ce, { roughness: 0.88 });
  const barkMark = craftPaperMat(0x7c5e48, { roughness: 0.90 });
  [[-0.14, 0.20, 0.04, 0.34, 0.08], [0.14, 0.22, 0.02, -0.38, -0.06], [0, 0.29, -0.08, 0.08, 0.05]].forEach(([lx, ly, lz, ry, rx]) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    lg.rotation.set(rx, ry, Math.PI / 2);
    lg.add(mkMesh(new THREE.CylinderGeometry(0.068, 0.074, 0.66, 12), birchMat));
    [-0.18, 0.06, 0.22].forEach(by => {
      lg.add(mkMesh(new THREE.CylinderGeometry(0.072, 0.072, 0.028, 12), barkMark, { p: [0, by, 0] }));
    });
    fp.add(lg);
  });
  // 炽暖发光余烬碳床
  fp.add(mkMesh(new THREE.CylinderGeometry(0.30, 0.36, 0.06, 12), craftPaperMat(0xff8432, { emissive: 0xff5a18, emissiveIntensity: 0.95 }), { p: [0, 0.14, -0.02] }));

  const fluidFlame = createFluidFlameCluster({ scale: 1.06, sparkCount: 14, withLight: true });
  fluidFlame.group.position.set(0, 0.20, 0.00);
  fp.add(fluidFlame.group);
  root.add(tagInteractive(fp, 'house'));

  // 6. 左侧奶油翼背扶手椅 + 搭放条纹针织毛毯 + 右侧编织藤条柴火篮（1:1 对标新设计图！）
  const propsGrp = new THREE.Group();

  // 奶油软包扶手椅
  const chair = new THREE.Group();
  chair.position.set(-1.38, 0.05, 0.24);
  chair.rotation.y = 0.56;
  const chairMat = craftPaperMat(0xf7efe0, { roughness: 0.86 });
  const chairShade = craftPaperMat(0xebe0cc, { roughness: 0.88 });
  // 4 条橡木短椅腿
  [[-0.28, -0.24], [0.28, -0.24], [-0.28, 0.24], [0.28, 0.24]].forEach(([lx, lz]) => {
    chair.add(mkMesh(new THREE.CylinderGeometry(0.032, 0.022, 0.18, 8), oakDark, { p: [lx, 0.09, lz] }));
  });
  // 坐垫 + 厚椅背 + 双弧扶手
  const seatBase = buildBeveledBlock(0.72, 0.22, 0.68, 0xebe0cc, { bevel: 0.024 });
  seatBase.position.set(0, 0.28, 0); chair.add(seatBase);
  const cushion = buildBeveledBlock(0.56, 0.14, 0.58, 0xfbf5e8, { bevel: 0.026 });
  cushion.position.set(0, 0.43, 0.04); chair.add(cushion);
  const backRest = buildBeveledBlock(0.68, 0.72, 0.16, 0xf7efe0, { bevel: 0.030 });
  backRest.position.set(0, 0.72, -0.26); backRest.rotation.x = -0.14; chair.add(backRest);
  [-0.33, 0.33].forEach(ax => {
    const arm = buildBeveledBlock(0.15, 0.34, 0.64, 0xf4ead8, { bevel: 0.026 });
    arm.position.set(ax, 0.49, 0.02);
    chair.add(arm);
  });
  // 搭在扶手上的粉绿条纹针织软毯
  const throwCols = [0x9eb8a4, 0xe8b4b8, 0xf5ebd8, 0x9eb8a4, 0xe8b4b8];
  throwCols.forEach((tc, ti) => {
    const stripTop = mkMesh(new THREE.BoxGeometry(0.32, 0.035, 0.082), craftPaperMat(tc, { roughness: 0.94 }), {
      p: [-0.26, 0.675, -0.14 + ti * 0.082]
    });
    const stripDrop = mkMesh(new THREE.BoxGeometry(0.04, 0.46, 0.082), craftPaperMat(tc, { roughness: 0.94 }), {
      p: [-0.42, 0.44, -0.14 + ti * 0.082], r: [0, 0, -0.12]
    });
    chair.add(stripTop, stripDrop);
  });
  propsGrp.add(chair);

  // 右侧圆润藤编柴火篮 + 满满一篮劈柴
  const basket = new THREE.Group();
  basket.position.set(1.48, 0.05, 0.14);
  const wickA = craftPaperMat(0xd6b07c, { roughness: 0.88 });
  const wickB = craftPaperMat(0xc49c66, { roughness: 0.90 });
  basket.add(mkMesh(new THREE.CylinderGeometry(0.32, 0.25, 0.38, 14), wickB, { p: [0, 0.19, 0] }));
  for (let r = 0; r < 4; r++) {
    const t = r / 3;
    const rad = 0.26 + t * 0.07;
    basket.add(mkMesh(new THREE.TorusGeometry(rad, 0.026, 7, 16), r % 2 ? wickA : wickB, { p: [0, 0.07 + t * 0.31, 0], r: [Math.PI / 2, 0, 0] }));
  }
  [-0.30, 0.30].forEach(hx => {
    basket.add(mkMesh(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), wickA, { p: [hx, 0.38, 0], r: [0, Math.PI / 2, 0] }));
  });
  // 篮内斜插 6 根劈柴
  [[-0.08, 0.04, 0.14, -0.12], [0.08, -0.05, -0.16, 0.14], [0, 0.10, 0.06, 0.18], [-0.12, -0.08, 0.22, 0.12], [0.12, 0.06, -0.18, -0.10], [0, -0.02, 0.02, -0.05]].forEach(([lx, lz, rx, rz]) => {
    basket.add(mkMesh(new THREE.CylinderGeometry(0.055, 0.062, 0.44, 8), oakDark, { p: [lx, 0.34, lz], r: [rx, 0, rz] }));
  });
  propsGrp.add(basket);
  root.add(tagInteractive(propsGrp, 'props'));

  animRefs.onTick = (t) => {
    fluidFlame.update(t);
    cocoaSteam.update(t);
    chimneySmoke.update(t);
  };
  return { root, animRefs };
}

// ============================================================================
// 场景 05：《1:1 复刻封面级 · 雕花八音盒旋转木马》（12瓣粉白条纹顶棚 + 6匹多部位精雕木马 + 阶梯底座 + 4盏复古路灯 + 柔和玫瑰丛）
// ============================================================================
function buildSculptedCarouselHorse(coatHex, maneHex, saddleHex) {
  const horse = new THREE.Group();
  const coat = flatMat(coatHex, { roughness: 0.72 });
  const mane = flatMat(maneHex, { roughness: 0.78 });
  const gold = flatMat(saddleHex, { roughness: 0.38, metalness: 0.35 });
  const hoof = flatMat(0x6e5440, { roughness: 0.8 });

  // 1. 躯干（带胸膛与臀部弧度，绝非呆板方块）
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145, 0), coat);
  chest.scale.set(0.76, 0.88, 1.48); chest.position.set(0, 0.02, 0); horse.add(chest);
  const croup = new THREE.Mesh(new THREE.DodecahedronGeometry(0.125, 0), coat);
  croup.scale.set(0.74, 0.86, 1.05); croup.position.set(0, 0.03, -0.15); horse.add(croup);

  // 2. 昂扬弯曲的马颈 + 精致多面体马首与吻部 + 双耳
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.092, 0.24, 6), coat);
  neck.position.set(0, 0.16, 0.17); neck.rotation.x = 0.44; horse.add(neck);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.21, 5), coat);
  head.position.set(0, 0.24, 0.27); head.rotation.x = 2.05; horse.add(head);
  [-0.032, 0.032].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.055, 4), coat);
    ear.position.set(ex, 0.31, 0.21); ear.rotation.x = -0.2; horse.add(ear);
  });

  // 3. 飘逸鬃毛与蓬松马尾
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), mane);
    m.position.set(0, 0.27 - i * 0.055, 0.19 - i * 0.035);
    horse.add(m);
  }
  const tail1 = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), mane);
  tail1.position.set(0, -0.02, -0.28); tail1.rotation.x = -0.58; horse.add(tail1);

  // 4. 金色雕花马鞍与鞍垫
  const blanket = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.18, 7), gold);
  blanket.rotation.x = Math.PI / 2; blanket.scale.set(0.95, 1, 0.72); blanket.position.set(0, 0.055, -0.02);
  horse.add(blanket);

  // 5. 四条跃起奔跑姿态的马腿与马蹄
  const legSpecs = [
    [-0.062, -0.10, 0.14, -0.55], [0.062, -0.09, 0.12, -0.25],   // 前腿微抬跃起
    [-0.062, -0.11, -0.16, 0.32], [0.062, -0.11, -0.14, 0.15]    // 后腿蹬伸
  ];
  legSpecs.forEach(([lx, ly, lz, rx]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.24, 5), coat);
    leg.position.set(lx, ly, lz); leg.rotation.x = rx;
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.035, 5), hoof);
    hf.position.set(lx, ly - 0.11, lz + Math.sin(rx) * 0.11);
    horse.add(leg, hf);
  });

  return horse;
}

function buildMusicBoxCarouselDiorama() {
  const root = new THREE.Group();
  const animRefs = { smokes: [], carouselHorses: [] };

  const creamMat = flatMat(0xfbf4e6, { roughness: 0.82 });
  const pinkMat = flatMat(0xe5a0b0, { roughness: 0.78 });
  const goldMat = flatMat(0xdcb878, { roughness: 0.36, metalness: 0.38 });
  const bulbMat = flatMat(0xfff6cf, { emissive: 0xffc64a, emissiveIntensity: 1.5 });

  // 1. 三级八角象牙金边旋转木马阶梯底座 + 左右纸雕小台阶（复刻封面）
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.64, 0.12, 12), creamMat); base1.position.set(0, 0.06, -0.16); base1.receiveShadow = true;
  const trim1 = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.024, 5, 12), goldMat); trim1.rotation.x = Math.PI / 2; trim1.position.set(0, 0.12, -0.16);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.14, 12), creamMat); base2.position.set(0, 0.18, -0.16); base2.receiveShadow = true;
  const trim2 = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.024, 5, 12), goldMat); trim2.rotation.x = Math.PI / 2; trim2.position.set(0, 0.25, -0.16);
  root.add(base1, trim1, base2, trim2);

  // 左右两侧迎宾三阶小台阶
  [-1, 1].forEach(side => {
    for (let s = 0; s < 3; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56 - s * 0.08), creamMat);
      st.position.set(side * (1.62 + s * 0.14), 0.16 - s * 0.055, 0.42);
      st.rotation.y = side * -0.45; st.receiveShadow = true;
      root.add(st);
    }
  });

  // 2. 缓慢旋转的八音盒主转盘组（中柱 + 12 瓣粉白条纹顶棚 + 6 匹精雕木马）
  const rotor = new THREE.Group();
  rotor.position.set(0, 0.25, -0.16);

  // 2a. 香槟金浮雕八角中柱
  const colCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.68, 8), creamMat); colCore.position.y = 0.84; rotor.add(colCore);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.68, 0.05), goldMat);
    rib.position.set(Math.cos(a) * 0.34, 0.84, Math.sin(a) * 0.34); rib.rotation.y = -a;
    rotor.add(rib);
  }
  const colCap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.34, 0.14, 8), goldMat); colCap.position.y = 1.66; rotor.add(colCap);

  // 2b. 12 瓣交替樱粉与象牙白条纹锥形大顶棚（逐瓣拼合，还原封面条纹！）
  const segCount = 12;
  const segArc = (Math.PI * 2) / segCount;
  for (let i = 0; i < segCount; i++) {
    const wedgeGeo = new THREE.ConeGeometry(1.56, 0.82, 2, 1, false, i * segArc, segArc);
    const wedge = new THREE.Mesh(wedgeGeo, i % 2 === 0 ? pinkMat : creamMat);
    wedge.position.y = 2.28; wedge.castShadow = true;
    rotor.add(wedge);

    // 檐口围裙与金色菱形浮雕徽章 + 暖琥珀小灯珠
    const a = (i + 0.5) * segArc;
    const valance = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.05), i % 2 === 0 ? pinkMat : creamMat);
    valance.position.set(Math.cos(a) * 1.48, 1.78, Math.sin(a) * 1.48);
    valance.rotation.y = -a + Math.PI / 2;
    rotor.add(valance);

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    crest.scale.set(0.65, 1.35, 0.45);
    crest.position.set(Math.cos(i * segArc) * 1.54, 1.78, Math.sin(i * segArc) * 1.54);
    crest.rotation.y = -i * segArc;
    rotor.add(crest);

    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), bulbMat);
    bulb.position.set(Math.cos(a) * 1.52, 1.68, Math.sin(a) * 1.52);
    rotor.add(bulb);
  }
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.036, 6, 24), goldMat);
  crownRing.rotation.x = Math.PI / 2; crownRing.position.y = 1.90; rotor.add(crownRing);
  const topSpire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), goldMat); topSpire.position.y = 2.82; rotor.add(topSpire);

  // 顶部柔光点光源照亮 6 匹旋转木马
  const canopyGlow = new THREE.PointLight(0xffd782, 1.8, 6.2); canopyGlow.position.set(0, 1.55, 0); rotor.add(canopyGlow);

  // 2c. 6 匹不同柔和粉彩色精雕旋转木马（每匹 11 个独立解剖造型零件 + 独立上下起伏动画！）
  const horsePalettes = [
    [0xfffdf8, 0xe8d5b8, 0xdcb878], // 奶油白马
    [0xf2b5c4, 0xfff0f4, 0xe8c474], // 樱花粉马
    [0xcbb2e0, 0xf2e8fa, 0xdcb878], // 淡薰衣草马
    [0xf7d9b8, 0xfff5e8, 0xd99b56], // 香槟奶糖马
    [0xd2e6f2, 0xf4fafd, 0xdcb878], // 冰青微风马
    [0xf4c4b4, 0xfff1eb, 0xe2b462]  // 蜜桃奶油马
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rx = Math.cos(a) * 1.04;
    const rz = Math.sin(a) * 1.04;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.72, 6), goldMat);
    pole.position.set(rx, 0.86, rz);
    rotor.add(pole);

    const h = buildSculptedCarouselHorse(...horsePalettes[i]);
    const baseY = 0.66 + (i % 2) * 0.14;
    h.position.set(rx, baseY, rz);
    h.rotation.y = -a; // 沿着切线方向奔跑！
    rotor.add(h);
    animRefs.carouselHorses.push({ mesh: h, baseY, phase: i * 1.05 });
  }
  animRefs.carouselRotor = rotor;
  root.add(tagInteractive(rotor, 'house'));

  // 3. 四角复古暖光公园路灯 + 柔和粉玫瑰花丛（复刻封面氛围）
  const gardenGrp = new THREE.Group();
  const lanternPos = [[-1.68, 0.06, 0.92], [-2.05, 0.06, 0.12], [1.68, 0.06, 0.92], [2.05, 0.06, 0.12]];
  lanternPos.forEach(([lx, ly, lz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.78, 6), flatMat(0x3a322d));
    post.position.set(lx, ly + 0.39, lz);
    const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), bulbMat);
    lamp.position.set(lx, ly + 0.82, lz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 6), flatMat(0x3a322d));
    cap.position.set(lx, ly + 0.90, lz);
    gardenGrp.add(post, lamp, cap);
  });
  [[-1.36, 0.05, 1.02], [-1.92, 0.05, -0.35], [1.36, 0.05, 1.02], [1.92, 0.05, -0.35]].forEach(([fx, fy, fz], i) => {
    gardenGrp.add(buildLushFlowerBed(fx, fy, fz, [0xe694a4, 0xf7c5d0, 0xfff2e6], 0.94));
  });
  root.add(tagInteractive(gardenGrp, 'garden'));

  return { root, animRefs };
}

const DIORAMA_BUILDERS = {
  // 0–1 岁 · Lv.1 童真暖色启蒙 4 册（严禁黑色！）
  infant_sun_moon:    { coverColor: 0x3b6e8c, coverHexStr: '#3B6E8C', build: buildInfantSunMoonDiorama },
  infant_whale:       { coverColor: 0x3a7ca5, coverHexStr: '#3A7CA5', build: buildInfantWhaleDiorama },
  infant_ladybug:     { coverColor: 0x2f6b53, coverHexStr: '#2F6B53', build: buildInfantLadybugDiorama },
  infant_bear_blocks: { coverColor: 0x8f5b38, coverHexStr: '#8F5B38', build: buildInfantBearBlocksDiorama },
  // 已精雕旗舰 01–06
  carousel:        { coverColor: 0x6b2f44, coverHexStr: '#6B2F44', build: buildMusicBoxCarouselDiorama },
  glasshouse:      { coverColor: 0x264a3e, coverHexStr: '#264A3E', build: buildGlasshouseWeddingDiorama },
  fireplace:       { coverColor: 0x4a2a20, coverHexStr: '#4A2A20', build: buildBrickFireplaceDiorama },
  cottage:         { coverColor: 0x1d4536, coverHexStr: '#1D4536', build: buildCottageGardenDiorama },
  lighthouse:      { coverColor: 0x1f3856, coverHexStr: '#1F3856', build: buildHarborLighthouseDiorama },
  bakery:          { coverColor: 0x6b3343, coverHexStr: '#6B3343', build: buildBakeryBirthdayDiorama },
  // 精雕 Wave 2 · 四季自然与生活美学 07–12
  sakura_bridge:   { coverColor: 0x7b3346, coverHexStr: '#7B3346', build: buildSakuraBridgeDiorama },
  sunflower_mill:  { coverColor: 0x6f5522, coverHexStr: '#6F5522', build: buildSunflowerMillDiorama },
  snow_cabin:      { coverColor: 0x2c475c, coverHexStr: '#2C475C', build: buildSnowCabinDiorama },
  teahouse_garden: { coverColor: 0x294c48, coverHexStr: '#294C48', build: buildTeahouseGardenDiorama },
  flower_cart:     { coverColor: 0x7d3b4d, coverHexStr: '#7D3B4D', build: buildFlowerCartDiorama },
  // 精雕 Wave 3 · 探索星海与动物栖息 13–18
  steam_train:     { coverColor: 0x26473a, coverHexStr: '#26473A', build: buildSteamTrainDiorama },
  hot_air_balloon: { coverColor: 0x2c566b, coverHexStr: '#2C566B', build: buildHotAirBalloonDiorama },
  star_observatory:{ coverColor: 0x1f2f4d, coverHexStr: '#1F2F4D', build: buildStarObservatoryDiorama },
  coral_submarine: { coverColor: 0x1d5263, coverHexStr: '#1D5263', build: buildCoralSubmarineDiorama },
  panda_bamboo:    { coverColor: 0x294d34, coverHexStr: '#294D34', build: buildPandaBambooDiorama },
  penguin_iceberg: { coverColor: 0x244866, coverHexStr: '#244866', build: buildPenguinIcebergDiorama },
  // 精雕 Wave 4 · 奇趣自然与音乐手作 19–24
  bee_apiary:      { coverColor: 0x75521d, coverHexStr: '#75521D', build: buildBeeApiaryDiorama },
  cat_pier:        { coverColor: 0x284e63, coverHexStr: '#284E63', build: buildCatPierDiorama },
  owl_library:     { coverColor: 0x423426, coverHexStr: '#423426', build: buildOwlLibraryDiorama },
  violin_stage:    { coverColor: 0x5c3626, coverHexStr: '#5C3626', build: buildViolinStageDiorama },
  pottery_kiln:    { coverColor: 0x2a4566, coverHexStr: '#2A4566', build: buildPotteryKilnDiorama },
  origami_crane:   { coverColor: 0x6b3a4b, coverHexStr: '#6B3A4B', build: buildOrigamiCraneDiorama },
  // 精雕 Wave 5 · 世界文明与奇境建筑 25–30
  painter_atelier: { coverColor: 0x4b3f57, coverHexStr: '#4B3F57', build: buildPainterAtelierDiorama },
  venice_canal:    { coverColor: 0x25575c, coverHexStr: '#25575C', build: buildVeniceCanalDiorama },
  nordic_aurora:   { coverColor: 0x1e394d, coverHexStr: '#1E394D', build: buildNordicAuroraDiorama },
  desert_oasis:    { coverColor: 0x7a4f28, coverHexStr: '#7A4F28', build: buildDesertOasisDiorama },
  lantern_street:      { coverColor: 0x6e2320, coverHexStr: '#6E2320', build: buildLanternStreetDiorama },
  castle_clock:        { coverColor: 0x293b5c, coverHexStr: '#293B5C', build: buildCastleClockDiorama },
  // 扩展精雕 31–47 册（达成全套 50 册满配！）
  strawberry_picnic:   { coverColor: 0x8f3a4d, coverHexStr: '#8F3A4D', build: buildStrawberryPicnicDiorama },
  cloud_rainbow_swing: { coverColor: 0x4b7ea1, coverHexStr: '#4B7EA1', build: buildCloudRainbowSwingDiorama },
  fox_mushroom_tea:    { coverColor: 0x8a3d33, coverHexStr: '#8A3D33', build: buildFoxMushroomTeaDiorama },
  gingerbread_cocoa:   { coverColor: 0x7d4c30, coverHexStr: '#7D4C30', build: buildGingerbreadCocoaDiorama },
  mermaid_shell:       { coverColor: 0x3b7a85, coverHexStr: '#3B7A85', build: buildMermaidShellDiorama },
  starlight_camp:      { coverColor: 0x345e4a, coverHexStr: '#345E4A', build: buildStarlightCampDiorama },
  deer_forest_bridge:  { coverColor: 0x2f5e42, coverHexStr: '#2F5E42', build: buildDeerForestBridgeDiorama },
  tulip_holland:       { coverColor: 0x3b6c88, coverHexStr: '#3B6C88', build: buildTulipHollandDiorama },
  pastel_ferris:       { coverColor: 0x7c4a6b, coverHexStr: '#7C4A6B', build: buildPastelFerrisDiorama },
  herb_apothecary:     { coverColor: 0x5c4b7a, coverHexStr: '#5C4B7A', build: buildHerbApothecaryDiorama },
  alpine_cablecar:     { coverColor: 0x355c7a, coverHexStr: '#355C7A', build: buildAlpineCablecarDiorama },
  dolphin_lagoon:      { coverColor: 0x2b7388, coverHexStr: '#2B7388', build: buildDolphinLagoonDiorama },
  penguin_post:        { coverColor: 0x346285, coverHexStr: '#346285', build: buildPenguinPostDiorama },
  golden_paddy:        { coverColor: 0x80662a, coverHexStr: '#80662A', build: buildGoldenPaddyDiorama },
  candy_carousel_tower:{ coverColor: 0x8c4b62, coverHexStr: '#8C4B62', build: buildCandyCarouselTowerDiorama },
  koala_eucalyptus:    { coverColor: 0x3d6e5e, coverHexStr: '#3D6E5E', build: buildKoalaEucalyptusDiorama },
  hot_spring_monkey:   { coverColor: 0x5e4a38, coverHexStr: '#5E4A38', build: buildHotSpringMonkeyDiorama }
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
  renderer.domElement.style.touchAction = 'none';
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
    // 全局 3D 越界防呆护栏：强制所有立体场景严格收束在书页安全印刷框内（绝不超出书页或遮挡印刷文字！）
    const containerGroup = new THREE.Group();
    containerGroup.add(built.root);
    built.root.updateMatrixWorld(true);
    const bbox = new THREE.Box3().setFromObject(built.root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);
    const maxSafeW = 5.95; // 书页双面总宽 7.70，左右留足 0.88 奶油边距
    const maxSafeD = 3.28; // 书页总深 4.90，前方保留 1.15 印刷标题区、后方留足 0.47 边距
    const scaleX = size.x > maxSafeW ? maxSafeW / size.x : 1;
    const scaleZ = size.z > maxSafeD ? maxSafeD / size.z : 1;
    const fitScale = Math.min(1, scaleX, scaleZ);
    built.root.scale.multiplyScalar(fitScale);
    built.root.position.set(-center.x * fitScale, 0, (-center.z * fitScale) - 0.16);

    currentDiorama = containerGroup;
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
  let dragging = false, pinching = false, pinchStartDist = 0, pinchCamDist = 10.6;
  let startX = 0, startY = 0, moved = 0;
  const dom = renderer.domElement;

  function touchDist(t0, t1) {
    return Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
  }

  function findInteractGroup(node, id) {
    let best = node;
    let cur = node;
    while (cur && cur.parent && cur.parent !== currentDiorama) {
      if (cur.userData?.interactId === id) best = cur;
      cur = cur.parent;
    }
    return best;
  }

  function triggerBounce(grp) {
    if (!grp) return;
    if (!grp.userData.__baseScale) {
      grp.userData.__baseScale = grp.scale.clone();
    }
    bounces.set(grp, { t: 0, base: grp.userData.__baseScale.clone() });
  }

  const onDown = (e) => {
    if (e.touches && e.touches.length === 2) {
      pinching = true; dragging = false; moved = 999;
      pinchStartDist = touchDist(e.touches[0], e.touches[1]);
      pinchCamDist = camState.targetDist;
      return;
    }
    const pt = e.touches ? e.touches[0] : e;
    pinching = false; dragging = true; startX = pt.clientX; startY = pt.clientY; moved = 0;
    dom.style.cursor = 'grabbing';
  };
  const onMove = (e) => {
    if (e.touches && e.touches.length === 2) {
      const curD = touchDist(e.touches[0], e.touches[1]);
      if (pinchStartDist > 10) {
        const ratio = pinchStartDist / Math.max(10, curD);
        camState.targetDist = Math.max(6.4, Math.min(14.5, pinchCamDist * ratio));
      }
      moved = 999;
      return;
    }
    if (!dragging) {
      if (!e.touches && !isClosed && foldCur < 0.15 && currentDiorama) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(currentDiorama.children, true);
        const hit = hits.find(h => h.object.userData?.interactId);
        dom.style.cursor = hit ? 'pointer' : 'grab';
      }
      return;
    }
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - startX, dy = pt.clientY - startY;
    moved += Math.abs(dx) + Math.abs(dy);
    startX = pt.clientX; startY = pt.clientY;
    camState.targetYaw -= dx * 0.0068;
    camState.targetPitch = Math.max(0.18, Math.min(1.18, camState.targetPitch + dy * 0.0055));
  };
  const onUp = (e) => {
    if (pinching) {
      if (!e.touches || e.touches.length === 0) pinching = false;
      return;
    }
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
        const grp = findInteractGroup(hit.object, id);
        triggerBounce(grp);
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
    foldCur += (targetFold - foldCur) * (1 - Math.exp(-5.2 * dt));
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
      if (currentAnimRefs.carouselRotor) {
        currentAnimRefs.carouselRotor.rotation.y = t * 0.34;
      }
      if (currentAnimRefs.carouselHorses) {
        currentAnimRefs.carouselHorses.forEach(h => {
          h.mesh.position.y = h.baseY + Math.sin(t * 2.2 + h.phase) * 0.085;
        });
      }
      if (typeof currentAnimRefs.onTick === 'function') {
        currentAnimRefs.onTick(t, dt);
      }
    }

    bounces.forEach((st, grp) => {
      st.t += dt * 5.2;
      const base = st.base || new THREE.Vector3(1, 1, 1);
      if (st.t >= Math.PI) { grp.scale.copy(base); bounces.delete(grp); }
      else {
        const s = 1 + Math.sin(st.t) * 0.16;
        const inv = 1 / Math.sqrt(s);
        grp.scale.set(base.x * inv, base.y * s, base.z * inv);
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
      let target = null;
      currentDiorama.traverse((node) => {
        if (!target && node !== currentDiorama && node.userData?.interactId === interactId) {
          target = findInteractGroup(node, interactId);
        }
      });
      if (target) {
        triggerBounce(target);
        const box = new THREE.Box3().setFromObject(target);
        burst3D(box.getCenter(new THREE.Vector3()));
      }
    },
    snapshotDataUrl() { return renderer.domElement.toDataURL('image/png'); },
    getCanvas() { return renderer.domElement; },
    getCameraAngle() { return { yaw: camState.yaw, pitch: camState.pitch, dist: camState.dist }; },
    setCameraAngle(yaw, pitch = camState.pitch, dist = camState.dist) {
      camState.autoOrbit = false;
      camState.yaw = camState.targetYaw = yaw;
      camState.pitch = camState.targetPitch = pitch;
      camState.dist = camState.targetDist = dist;
      camera.position.set(
        Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.dist,
        Math.sin(camState.pitch) * camState.dist + 0.55,
        Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.dist
      );
      camera.lookAt(0, 0.68, 0);
    },
    renderFrame() { renderer.render(scene, camera); },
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

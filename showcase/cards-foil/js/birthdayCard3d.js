// ============================================================
// BIRTHDAY CARD 3D ENGINE · 纯 350g 棉纸对折 3D 生日贺卡核心舞台
// 彻底剔除礼盒与打包袋，专注极致精雕一张会呼吸的 350gsm 纯棉薄纸贺卡：
//   - 午后暖阳白桌 + 柔软长影 + 压纹冷压棉纸卡面（合拢封面 + 展开内页均正向可读）
//   - 50 款 1:1 真实烘焙级外卖爆款 3D 蛋糕（零穿模折叠）
//   - 3D 立体数字年龄蜡烛 / 经典法式蜡烛 + GLSL 实时吹气偏斜流体烛火 + 升烟与礼花
//   - 纸卡内页手撕和纸胶带拍立得合照 + 切一块蛋糕切片滑出彩蛋
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { CAKES_50 } from './cakesCatalog50.js';
import { createCottonCardTextures } from './bakeryTextures.js';
import { buildCakeA } from './cakesBuilderA.js';
import { buildCakeB } from './cakesBuilderB.js';
import { buildCakeC } from './cakesBuilderC.js';
import { buildCandlesRig } from './candleFluidShader.js';
import { buildInteractiveSlice } from './bakeryGarnishes.js';

function buildCakeMesh(id) {
  return buildCakeA(id) || buildCakeB(id) || buildCakeC(id) || buildCakeA('c01_black_forest');
}

function wrapTextLines(ctx, text, maxW, maxLines = 4) {
  const chars = Array.from(String(text || '').trim());
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    if (ctx.measureText(line + ch).width > maxW && line) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line += ch;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function renderInnerCardCanvas({ title, toLine, body, sign, dateStr, editionNo, polaroidImg }) {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');

  // Warm 350gsm ivory cotton background
  ctx.fillStyle = '#F9F5EC';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle cotton speckles
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(170,152,126,0.05)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect((i * 197) % 1200, (i * 353) % 840, 2, 2);
  }

  // Debossed double hairline gold frame (respecting fold margin at bottom!)
  ctx.strokeStyle = 'rgba(180, 142, 84, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(46, 42, c.width - 92, c.height - 96);
  ctx.strokeStyle = 'rgba(180, 142, 84, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(58, 54, c.width - 116, c.height - 120);

  const hasPhoto = Boolean(polaroidImg);
  const textX = hasPhoto ? 660 : 600;
  const textMaxW = hasPhoto ? 440 : 840;

  // Optional Polaroid pasted with hand-torn translucent washi tape on left side!
  if (hasPhoto) {
    ctx.save();
    ctx.translate(255, 365);
    ctx.rotate(-0.055);
    // Contact shadow
    ctx.fillStyle = 'rgba(42, 30, 18, 0.14)';
    ctx.fillRect(-142, -168, 296, 350);
    // Crisp white Polaroid frame
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-148, -176, 296, 350);
    ctx.strokeStyle = 'rgba(150,130,104,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-148, -176, 296, 350);
    // Cover-fit user photo inside 264x264 square
    const pw = 264, ph = 264;
    const sc = Math.max(pw / polaroidImg.width, ph / polaroidImg.height);
    const sw = pw / sc, sh = ph / sc;
    const sx = (polaroidImg.width - sw) / 2;
    const sy = (polaroidImg.height - sh) / 2;
    ctx.drawImage(polaroidImg, sx, sy, sw, sh, -132, -160, pw, ph);
    // Subtle Polaroid handwritten date caption
    ctx.fillStyle = '#7E6E5D';
    ctx.font = 'italic 22px Georgia, "Songti SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(dateStr || 'MEMORIES WITH YOU', 0, 142);
    // Translucent champagne washi tape at top
    ctx.rotate(0.06);
    ctx.fillStyle = 'rgba(222, 196, 152, 0.72)';
    ctx.fillRect(-62, -194, 124, 34);
    ctx.restore();
  }

  ctx.textAlign = hasPhoto ? 'left' : 'center';
  const anchorX = hasPhoto ? 450 : 600;

  // Kicker
  ctx.fillStyle = '#A68046';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(`ATELIER PAPER CAKE · ${editionNo || 'NO.BD-2026'}`, anchorX, 134);

  // Main title
  ctx.fillStyle = '#261E18';
  ctx.font = '700 54px Georgia, "Songti SC", "STSong", serif';
  ctx.fillText(String(title || 'Happy Birthday').slice(0, 22), anchorX, 206);

  // Thin gold divider
  ctx.strokeStyle = 'rgba(180, 142, 84, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (hasPhoto) {
    ctx.moveTo(anchorX, 232);
    ctx.lineTo(anchorX + 120, 232);
  } else {
    ctx.moveTo(520, 232);
    ctx.lineTo(680, 232);
  }
  ctx.stroke();

  // Recipient name
  ctx.fillStyle = '#8F6934';
  ctx.font = '600 30px "PingFang SC", "Noto Sans SC", serif';
  ctx.fillText(String(toLine || '致 亲爱的你').slice(0, 22), anchorX, 282);

  // Heartfelt message body
  ctx.fillStyle = '#4B3F35';
  ctx.font = '400 25px "PingFang SC", "Noto Sans SC", sans-serif';
  const lines = wrapTextLines(ctx, body || '', textMaxW, 4);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, anchorX, 340 + idx * 42);
  });

  // Signature
  ctx.fillStyle = '#8F6934';
  ctx.font = 'italic 600 24px Georgia, "Songti SC", serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(sign || '— 永远偏爱你的好朋友').slice(0, 24), c.width - 96, 560);

  // Solar date stamp
  if (dateStr) {
    ctx.fillStyle = '#9A8A78';
    ctx.font = '500 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SOLAR DATE · ${dateStr}`, 96, 560);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function renderOuterCoverCanvas({ title, toLine, dateStr, editionNo, locked }) {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F7F2E7';
  ctx.fillRect(0, 0, c.width, c.height);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(170,152,126,0.06)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect((i * 211) % 1200, (i * 389) % 840, 2, 2);
  }

  // Outer debossed border
  ctx.strokeStyle = 'rgba(176, 138, 82, 0.56)';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 48, c.width - 108, c.height - 96);
  ctx.strokeStyle = 'rgba(176, 138, 82, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(70, 64, c.width - 140, c.height - 128);

  // Top edition kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = '#A68046';
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('350GSM COTTON BESPOKE POP-UP CARD', 600, 144);

  // Center embossed champagne wax seal
  const grad = ctx.createRadialGradient(586, 336, 12, 600, 352, 92);
  grad.addColorStop(0, locked ? '#D99E68' : '#E7C47C');
  grad.addColorStop(0.65, locked ? '#A45A36' : '#B98C46');
  grad.addColorStop(1, locked ? '#763B20' : '#8A642C');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(600, 352, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 246, 224, 0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(600, 352, 68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFF9EC';
  ctx.font = 'italic 700 42px Georgia, serif';
  ctx.fillText(locked ? '00:00' : 'B', 600, 366);

  // Title & Recipient
  ctx.fillStyle = '#261E18';
  ctx.font = '700 54px Georgia, "Songti SC", serif';
  ctx.fillText(String(title || 'Happy Birthday').slice(0, 22), 600, 520);

  ctx.fillStyle = '#7E6852';
  ctx.font = '600 30px "PingFang SC", "Noto Sans SC", serif';
  ctx.fillText(String(toLine || '致 亲爱的你').slice(0, 22), 600, 582);

  // Bottom date & seal status
  ctx.fillStyle = '#A68046';
  ctx.font = '600 20px Georgia, "PingFang SC", serif';
  const foot = locked
    ? `阳历生日 ${dateStr || ''} 00:00 自动解封 · ${editionNo || ''}`
    : `轻触开启属于你的 3D 立体蛋糕 · ${dateStr || editionNo || ''}`;
  ctx.fillText(foot, 600, 690);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function renderBaseCardCanvas(editionNo) {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 840;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F9F5EC';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(170,152,126,0.05)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect((i * 173) % 1200, (i * 317) % 840, 2, 2);
  }
  ctx.strokeStyle = 'rgba(180, 142, 84, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(46, 46, c.width - 92, c.height - 92);
  ctx.strokeStyle = 'rgba(180, 142, 84, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(58, 58, c.width - 116, c.height - 116);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(146, 114, 68, 0.72)';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText(`HANDCRAFTED 3D POP-UP BIRTHDAY EDITION · ${editionNo || '350GSM COTTON'}`, 600, 762);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function mountBirthdayCard3D(container, initialState = {}, callbacks = {}) {
  const state = {
    cakeId: initialState.cakeId || 'c01_black_forest',
    title: initialState.title || 'Happy Birthday',
    toLine: initialState.toLine || '致 亲爱的你',
    body: initialState.body || '愿你新的一岁浓郁丰盈，像黑森林的樱桃与可可一样恰到好处。',
    sign: initialState.sign || '— 永远偏爱你的好朋友',
    age: initialState.age || '24',
    candleMode: initialState.candleMode || 'number',
    dateStr: initialState.dateStr || '',
    editionNo: initialState.editionNo || 'NO.BD-202601',
    isOpen: initialState.isOpen !== undefined ? Boolean(initialState.isOpen) : true,
    locked: Boolean(initialState.locked),
    polaroidUrl: initialState.polaroidUrl || ''
  };

  let polaroidImgObj = null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xF5F2EB);

  const W = Math.max(300, container.clientWidth || 640);
  const H = Math.max(280, container.clientHeight || 460);

  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 40);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';

  // Procedural Patisserie Softbox Studio Environment (dark studio room + 2 bright window softboxes -> crisp specular glints on glazed fruits & ganache WITHOUT washing out cream shadows!)
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x2E2822);
    const softbox1 = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), new THREE.MeshBasicMaterial({ color: 0xFFF9EE, side: THREE.DoubleSide }));
    softbox1.position.set(-5.5, 5.2, 4.2);
    softbox1.lookAt(0, 0, 0);
    envScene.add(softbox1);
    const softbox2 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.2), new THREE.MeshBasicMaterial({ color: 0xFFEED2, side: THREE.DoubleSide }));
    softbox2.position.set(5.2, 4.0, 2.0);
    softbox2.lookAt(0, 0, 0);
    envScene.add(softbox2);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    scene.environmentIntensity = 0.42;
    pmrem.dispose();
  } catch (_) {}

  // Warm afternoon window sunlight with rich sculptural shadow contrast
  const hemi = new THREE.HemisphereLight(0xFFFDF8, 0xDFD4C4, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xFFF5E2, 1.45);
  sun.position.set(-4.2, 6.2, 3.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 16;
  sun.shadow.camera.left = -3.8;
  sun.shadow.camera.right = 3.8;
  sun.shadow.camera.top = 3.8;
  sun.shadow.camera.bottom = -3.8;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xF6EFE6, 0.44);
  fill.position.set(4.0, 3.4, 2.2);
  scene.add(fill);

  // Clean sunlit warm-white studio desk surface
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0xEFECE4, roughness: 0.88, metalness: 0.0 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.005;
  desk.receiveShadow = true;
  scene.add(desk);

  // ---- 350gsm Thin Cotton Fold-Open Card ----
  const cardRoot = new THREE.Group();
  scene.add(cardRoot);

  const cardW = 3.65;
  const cardD = 2.55;
  const cardT = 0.024;
  const cotton = createCottonCardTextures();
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xEDE5D6, roughness: 0.86 });

  let baseTex = renderBaseCardCanvas(state.editionNo);
  const baseTopMat = new THREE.MeshStandardMaterial({
    map: baseTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.008,
    roughness: 0.86
  });
  const basePanel = new THREE.Mesh(
    new THREE.BoxGeometry(cardW, cardT, cardD),
    [edgeMat, edgeMat, baseTopMat, edgeMat, edgeMat, edgeMat]
  );
  basePanel.position.set(0, cardT * 0.5, 0);
  basePanel.receiveShadow = true;
  basePanel.castShadow = true;
  cardRoot.add(basePanel);

  // Subtle debossed hinge crease bar
  const crease = new THREE.Mesh(
    new THREE.BoxGeometry(cardW * 0.96, 0.006, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xD8CEBC, roughness: 0.9 })
  );
  crease.position.set(0, cardT + 0.002, -cardD * 0.5);
  cardRoot.add(crease);

  // Hinged upright back flap (pivots cleanly at z = -cardD/2, y = cardT)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, cardT, -cardD * 0.5);
  cardRoot.add(flapPivot);

  const flapBody = new THREE.Mesh(new THREE.BoxGeometry(cardW, cardT, cardD), edgeMat);
  flapBody.position.set(0, cardT * 0.5, cardD * 0.5);
  flapBody.castShadow = true;
  flapBody.receiveShadow = true;
  flapPivot.add(flapBody);

  // Inner decal (facing viewer when flap opens up! Strictly forward-readable!)
  let innerTex = renderInnerCardCanvas({ ...state, polaroidImg: polaroidImgObj });
  const innerMat = new THREE.MeshStandardMaterial({
    map: innerTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.006,
    roughness: 0.86
  });
  const innerDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 0.985, cardD * 0.985), innerMat);
  innerDecal.rotation.x = Math.PI / 2;
  innerDecal.position.set(0, -0.002, cardD * 0.5);
  flapPivot.add(innerDecal);

  // Outer cover decal (facing upward when closed flat! Strictly forward-readable!)
  let coverTex = renderOuterCoverCanvas(state);
  const coverMat = new THREE.MeshStandardMaterial({
    map: coverTex,
    bumpMap: cotton.bumpMap,
    bumpScale: 0.007,
    roughness: 0.85
  });
  const coverDecal = new THREE.Mesh(new THREE.PlaneGeometry(cardW * 0.985, cardD * 0.985), coverMat);
  coverDecal.rotation.x = -Math.PI / 2;
  coverDecal.position.set(0, cardT + 0.002, cardD * 0.5);
  flapPivot.add(coverDecal);

  // ---- 3D Pop-Up Cake & Candles Container ----
  const popupPivot = new THREE.Group();
  popupPivot.position.set(0, cardT, 0.08);
  cardRoot.add(popupPivot);

  let cakeGroup = null;
  let candlesRig = null;
  let sliceGroup = null;
  let sliceOut = false;
  let sliceProgress = 0;

  function loadCake(cakeId) {
    state.cakeId = cakeId;
    if (cakeGroup) popupPivot.remove(cakeGroup);
    if (candlesRig) popupPivot.remove(candlesRig.group);
    if (sliceGroup) popupPivot.remove(sliceGroup);

    const meta = CAKES_50.find(c => c.id === cakeId) || CAKES_50[0];
    cakeGroup = buildCakeMesh(meta.id);

    // Strictly enforce Box3 safety bounds inside open 350g cotton card
    const box = new THREE.Box3().setFromObject(cakeGroup);
    const sz = new THREE.Vector3();
    box.getSize(sz);
    const maxW = 1.92;
    const sc = sz.x > maxW || sz.z > maxW ? Math.min(maxW / sz.x, maxW / sz.z) : 1.0;
    cakeGroup.scale.setScalar(sc);
    const box2 = new THREE.Box3().setFromObject(cakeGroup);
    cakeGroup.position.y -= box2.min.y;
    popupPivot.add(cakeGroup);

    // Mount candles on top of cake (offset rearward so hero toppings & bear shine cleanly!)
    const candleZ = meta.id === 'c49_korean_bear' ? -0.36 : -0.14;
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase: (meta.candleY || 0.72) * sc,
      zOffset: candleZ
    });
    popupPivot.add(candlesRig.group);

    // Mount interactive slice wedge matching this cake's sponge & cream palette
    sliceGroup = buildInteractiveSlice(0.82 * sc, 0.66 * sc, meta.sponge, meta.cream, meta.top);
    sliceGroup.position.set(0, 0.004, 0);
    sliceGroup.rotation.y = Math.PI * 0.16;
    popupPivot.add(sliceGroup);
    sliceOut = false;
    sliceProgress = 0;
  }

  function rebuildCandles() {
    if (!candlesRig) return;
    const wasLit = candlesRig.isLit();
    const yBase = candlesRig.group.position.y;
    const zOffset = candlesRig.group.position.z;
    popupPivot.remove(candlesRig.group);
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase,
      zOffset
    });
    if (!wasLit) candlesRig.extinguish();
    popupPivot.add(candlesRig.group);
  }

  function refreshCardTextures() {
    if (innerTex) innerTex.dispose();
    if (coverTex) coverTex.dispose();
    if (baseTex) baseTex.dispose();
    innerTex = renderInnerCardCanvas({ ...state, polaroidImg: polaroidImgObj });
    coverTex = renderOuterCoverCanvas(state);
    baseTex = renderBaseCardCanvas(state.editionNo);
    innerMat.map = innerTex;
    innerMat.needsUpdate = true;
    coverMat.map = coverTex;
    coverMat.needsUpdate = true;
    baseTopMat.map = baseTex;
    baseTopMat.needsUpdate = true;
  }

  loadCake(state.cakeId);

  if (state.polaroidUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { polaroidImgObj = img; refreshCardTextures(); };
    img.src = state.polaroidUrl;
  }

  // ---- Orbit Camera Controls (Mouse + Single-finger drag + Pinch zoom) ----
  let targetYaw = 0.20;
  let targetPitch = 0.48;
  let targetDist = 6.08;
  let curYaw = targetYaw, curPitch = targetPitch, curDist = targetDist;
  let autoOrbit = false;
  let dragging = false;
  let lastX = 0, lastY = 0;
  let pinchDist0 = 0;
  let openAnim = state.isOpen ? 1 : 0;

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    autoOrbit = false;
    dom.setPointerCapture?.(e.pointerId);
  });
  dom.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw -= dx * 0.0075;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0055, 0.20, 1.24);
  });
  dom.addEventListener('pointerup', () => { dragging = false; });
  dom.addEventListener('pointercancel', () => { dragging = false; });
  dom.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetDist = THREE.MathUtils.clamp(targetDist + e.deltaY * 0.0032, 3.2, 8.2);
  }, { passive: false });

  dom.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      dragging = false;
      pinchDist0 = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });
  dom.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist0 > 0) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (pinchDist0 - d) * 0.012;
      targetDist = THREE.MathUtils.clamp(targetDist + delta, 3.2, 8.2);
      pinchDist0 = d;
    }
  }, { passive: true });

  // Resize observer
  const ro = new ResizeObserver(() => {
    const nw = Math.max(260, container.clientWidth);
    const nh = Math.max(240, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });
  ro.observe(container);

  // ---- Main Render Loop ----
  let lastNow = performance.now();
  let elapsed = 0;
  let rafId = 0;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    if (autoOrbit) targetYaw += dt * 0.42;

    curYaw += (targetYaw - curYaw) * Math.min(1, dt * 8);
    curPitch += (targetPitch - curPitch) * Math.min(1, dt * 8);
    curDist += (targetDist - curDist) * Math.min(1, dt * 8);

    // Two-stage zero-clipping pop-up card open/close physics!
    const wantOpen = state.isOpen ? 1 : 0;
    openAnim += (wantOpen - openAnim) * Math.min(1, dt * 4.5);

    // Stage 1: Flap opens from 0° (closed flat) to 104° (-1.815 rad)
    const flapT = THREE.MathUtils.smoothstep(openAnim, 0.0, 0.85);
    flapPivot.rotation.x = -flapT * 1.80;

    // Stage 2: 3D cake pops up ONLY after flap lifts past 35% -> 100% zero penetration!
    const popT = THREE.MathUtils.smoothstep(openAnim, 0.34, 1.0);
    popupPivot.visible = popT > 0.01;
    popupPivot.scale.set(0.85 + popT * 0.15, Math.max(0.001, popT), 0.85 + popT * 0.15);

    // Interactive slice slide-out animation
    if (sliceGroup) {
      const targetSlice = sliceOut ? 1 : 0;
      sliceProgress += (targetSlice - sliceProgress) * Math.min(1, dt * 6);
      sliceGroup.visible = sliceProgress > 0.02;
      const distOut = sliceProgress * 0.68;
      sliceGroup.position.set(Math.sin(0.55) * distOut, 0.006, Math.cos(0.55) * distOut);
    }

    if (candlesRig) {
      candlesRig.update(dt, elapsed);
    }

    const portraitScale = camera.aspect < 1.05 ? Math.min(1.48, 1.08 / Math.max(0.68, camera.aspect)) : 1.0;
    const effDist = curDist * portraitScale;
    const lookY = state.isOpen ? 0.78 : 0.08;
    camera.position.set(
      Math.sin(curYaw) * Math.cos(curPitch) * effDist,
      Math.sin(curPitch) * effDist + (state.isOpen ? 0.42 : 0.28),
      Math.cos(curYaw) * Math.cos(curPitch) * effDist
    );
    camera.lookAt(0, lookY, 0);
    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    getCanvas: () => renderer.domElement,
    setCake(id) {
      loadCake(id);
    },
    setOpen(open) {
      state.isOpen = Boolean(open);
      if (state.isOpen) { targetYaw = 0.20; targetPitch = 0.48; }
      else { targetYaw = 0.08; targetPitch = 0.88; }
      return state.isOpen;
    },
    toggleOpen() {
      return this.setOpen(!state.isOpen);
    },
    setLocked(locked) {
      state.locked = Boolean(locked);
      if (state.locked) this.setOpen(false);
      refreshCardTextures();
    },
    setCandles({ mode, age }) {
      if (mode) state.candleMode = mode;
      if (age !== undefined) state.age = String(age);
      rebuildCandles();
    },
    setBlowLevel(v) {
      candlesRig?.setBlowLevel(v);
    },
    extinguishCandles() {
      const did = candlesRig?.extinguish();
      if (did) callbacks.onBlowOut?.();
      return did;
    },
    relightCandles() {
      candlesRig?.relight();
    },
    isLit: () => candlesRig ? candlesRig.isLit() : false,
    triggerSlice() {
      sliceOut = !sliceOut;
      return sliceOut;
    },
    updateText(patch = {}) {
      Object.assign(state, patch);
      if (patch.polaroidUrl !== undefined) {
        if (!patch.polaroidUrl) {
          polaroidImgObj = null;
          refreshCardTextures();
        } else {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => { polaroidImgObj = img; refreshCardTextures(); };
          img.src = patch.polaroidUrl;
        }
      } else {
        refreshCardTextures();
      }
    },
    toggleOrbit() {
      autoOrbit = !autoOrbit;
      return autoOrbit;
    },
    setOrbitAngle(yaw, pitch = 0.56) {
      autoOrbit = false;
      targetYaw = curYaw = yaw;
      targetPitch = curPitch = pitch;
      renderer.render(scene, camera);
    },
    resetView() {
      autoOrbit = false;
      targetYaw = 0.20;
      targetPitch = 0.48;
      targetDist = 6.08;
    },
    snapshotDataUrl() {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    }
  };
}

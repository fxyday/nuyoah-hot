// ============================================================
// CAKE STAGE 3D · V10.4 无托架·透明底无缝影棚 3D 蛋糕引擎
// 彻底告别呆板托盘/高脚架与平面纸卡！
//   - WebGLRenderer(alpha: true) + 透明地面 ShadowMaterial（纯接触投影无缝融入任意背景色）
//   - 100% 复用 50 款精雕真实烘焙 3D 蛋糕 + 纯暖金流体烛火 + 吹气偏斜升烟 + 金箔礼花雨
//   - 支持单指 360° 轻触旋转、双指缩放、暗调/浅调自动布光适配、高清透明快照直出供第 8 页海报合成
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { CAKES_50 } from './cakesCatalog50.js';
import { buildCakeA } from './cakesBuilderA.js';
import { buildCakeB } from './cakesBuilderB.js';
import { buildCakeC } from './cakesBuilderC.js';
import { buildCandlesRig } from './candleFluidShader.js?v=185';

function buildCakeMesh(id) {
  return buildCakeA(id) || buildCakeB(id) || buildCakeC(id) || buildCakeA('c01_black_forest');
}

export function mountCakeStage3D(container, initialState = {}, callbacks = {}) {
  const state = {
    cakeId: initialState.cakeId || 'c01_black_forest',
    age: String(initialState.age || '24'),
    candleMode: initialState.candleMode || 'number',
    isDark: initialState.isDark !== undefined ? Boolean(initialState.isDark) : true,
    initialLit: initialState.initialLit !== undefined ? Boolean(initialState.initialLit) : true
  };

  const W = Math.max(240, container.clientWidth || 380);
  const H = Math.max(240, container.clientHeight || 380);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, W / H, 0.1, 30);

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true
    });
  } catch (_) {
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
    } catch (__) {
      renderer = null;
    }
  }

  // Graceful 2D fallback if browser (e.g. Edge with GPU disabled) blocks WebGL context
  if (!renderer) {
    let lit2d = state.initialLit;
    const getRenderSrc = () => {
      const m = String(state.cakeId || '').match(/^c(\d{2})/);
      return `./renders/cake-3d-${m ? m[1] : '01'}.jpg`;
    };
    const render2d = () => {
      const cakeObj = CAKES_50.find(c => c.id === state.cakeId) || CAKES_50[0];
      const imgSrc = getRenderSrc();
      container.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative;">
        <img src="${imgSrc}" alt="${cakeObj.name || '3D蛋糕'}" style="max-width:86%;max-height:86%;object-fit:contain;filter:${lit2d ? 'drop-shadow(0 0 22px rgba(240,185,84,0.45))' : 'none'};" />
      </div>`;
    };
    render2d();
    return {
      setDarkMode(d) { state.isDark = Boolean(d); },
      setCake(id) { state.cakeId = id || 'c01_black_forest'; render2d(); },
      setCandles(opts = {}) { if (opts.age) state.age = String(opts.age); if (opts.mode) state.candleMode = opts.mode; },
      lightCandles() { lit2d = true; render2d(); callbacks.onLight?.(); },
      relightCandles() { lit2d = true; render2d(); },
      extinguishCandles() { lit2d = false; render2d(); callbacks.onBlowOut?.(); },
      setBlowLevel() {},
      burstConfetti() {},
      isLit() { return lit2d; },
      setPaused() {},
      snapshotDataUrl() {
        return getRenderSrc();
      }
    };
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.25));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = state.isDark ? 1.10 : 1.09;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'pan-y';

  // Balanced dark & soft-daylight PMREM reflections (keeps cream sculpted, never overexposed!)
  let darkEnvTex = null;
  let lightEnvTex = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const makeEnv = (bgHex, boxColors) => {
      const es = new THREE.Scene();
      es.background = new THREE.Color(bgHex);
      const b1 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), new THREE.MeshBasicMaterial({ color: boxColors[0], side: THREE.DoubleSide }));
      b1.position.set(-4.6, 5.0, 3.8); b1.lookAt(0, 0, 0); es.add(b1);
      const b2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), new THREE.MeshBasicMaterial({ color: boxColors[1], side: THREE.DoubleSide }));
      b2.position.set(4.8, 3.6, 2.2); b2.lookAt(0, 0, 0); es.add(b2);
      return pmrem.fromScene(es, 0.04).texture;
    };
    darkEnvTex = makeEnv(0x231E1A, [0xFFF3DD, 0xFFE8C2]);
    lightEnvTex = makeEnv(0xB8AFA2, [0xFFFBF2, 0xFFF2DC]);
    scene.environment = state.isDark ? darkEnvTex : lightEnvTex;
    scene.environmentIntensity = state.isDark ? 0.54 : 0.52;
    pmrem.dispose();
  } catch (_) {}

  const hemi = new THREE.HemisphereLight(0xFFF6E8, 0x2C221A, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xFFEBD0, 1.60);
  keyLight.position.set(-3.2, 5.6, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 2.6;
  keyLight.shadow.camera.bottom = -2.6;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const frontFill = new THREE.DirectionalLight(0xFFFBF4, 0.28);
  frontFill.position.set(0.8, 2.2, 4.6);
  scene.add(frontFill);

  // Dual symmetric outer-rim lights to cleanly illuminate the cake perimeter/border edge!
  const rimLight = new THREE.DirectionalLight(0xFFF3DC, 0.72);
  rimLight.position.set(4.2, 2.6, -2.6);
  scene.add(rimLight);

  const rimLightL = new THREE.DirectionalLight(0xFFF3DC, 0.45);
  rimLightL.position.set(-4.2, 2.5, -2.4);
  scene.add(rimLightL);

  const candlePt = new THREE.PointLight(0xFFC46B, 1.85, 5.4, 1.65);
  candlePt.position.set(0, 1.56, 0.24);
  scene.add(candlePt);

  // Pure shadow-only invisible floor -> ZERO pedestal, ZERO plate, ZERO paper card!
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.44 });
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), shadowMat);
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = 0;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  let litGlowSmooth = state.initialLit ? 1 : 0;
  let cakeGroup = null;
  let candlesRig = null;
  let bounceTimer = -1;

  function applyLightingMode(isDark) {
    state.isDark = Boolean(isDark);
    if (darkEnvTex && lightEnvTex) {
      scene.environment = state.isDark ? darkEnvTex : lightEnvTex;
    }
    hemi.color.setHex(state.isDark ? 0xFFF2DA : 0xFFFDF8);
    hemi.groundColor.setHex(state.isDark ? 0x2A2018 : 0xD2C8BA);
    keyLight.color.setHex(state.isDark ? 0xFFE5B4 : 0xFFF7E9);
    rimLight.color.setHex(state.isDark ? 0xF5C980 : 0xFFFDF8);
    rimLightL.color.setHex(state.isDark ? 0xF5C980 : 0xFFF8EE);
    frontFill.color.setHex(state.isDark ? 0xFFEAD0 : 0xFFFDF8);
    candlePt.color.setHex(state.isDark ? 0xFFBC60 : 0xFFBF5E);
    candlePt.position.set(0, state.isDark ? 1.56 : 1.62, state.isDark ? 0.24 : 0.26);
    shadowMat.opacity = state.isDark ? 0.44 : 0.0;
    candlesRig?.setDarkMode?.(state.isDark);
    syncLitBrightness(litGlowSmooth, 0);
  }

  function syncLitBrightness(litAmt, tSec) {
    const flicker = 0.95 + Math.sin(tSec * 9.5) * 0.05;
    if (state.isDark) {
      renderer.toneMappingExposure = 1.09 + litAmt * 0.08;
      hemi.intensity = 0.64 + litAmt * 0.10;
      keyLight.intensity = 1.60 + litAmt * 0.18;
      frontFill.intensity = 0.22 + litAmt * 0.10;
      rimLight.intensity = 0.72 + litAmt * 0.16;
      rimLightL.intensity = 0.44 + litAmt * 0.14;
      scene.environmentIntensity = 0.52 + litAmt * 0.08;
      candlePt.intensity = 0.08 + litAmt * 1.95 * flicker;
    } else {
      // Restored previous bright airy bakery look (just softly dialed down from 1.145 -> 1.105 to avoid chalky glare)
      // with a CLEAR, unmistakable warm golden candlelight glow in the center when lit!
      renderer.toneMappingExposure = 1.05 + litAmt * 0.055;
      hemi.intensity = 0.80 + litAmt * 0.06;
      keyLight.intensity = 1.44 + litAmt * 0.10;
      frontFill.intensity = 0.23 + litAmt * 0.06;
      rimLight.intensity = 1.12 + litAmt * 0.20;
      rimLightL.intensity = 0.98 + litAmt * 0.18;
      scene.environmentIntensity = 0.47 + litAmt * 0.06;
      candlePt.intensity = 0.04 + litAmt * 0.92 * flicker;
    }
  }
  applyLightingMode(state.isDark);

  const stagePivot = new THREE.Group();
  scene.add(stagePivot);

  function loadCake(cakeId) {
    state.cakeId = cakeId;
    if (cakeGroup) stagePivot.remove(cakeGroup);
    if (candlesRig) stagePivot.remove(candlesRig.group);

    const meta = CAKES_50.find(c => c.id === cakeId) || CAKES_50[0];
    cakeGroup = buildCakeMesh(meta.id);
    const box = new THREE.Box3().setFromObject(cakeGroup);
    const sz = new THREE.Vector3(); box.getSize(sz);
    const maxW = 1.92;
    const sc = sz.x > maxW || sz.z > maxW ? Math.min(maxW / sz.x, maxW / sz.z) : 1.0;
    cakeGroup.scale.setScalar(sc);
    const box2 = new THREE.Box3().setFromObject(cakeGroup);
    cakeGroup.position.y -= box2.min.y;
    stagePivot.add(cakeGroup);

    const candleZ = meta.id === 'c49_korean_bear' ? -0.34 : -0.10;
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase: (meta.candleY || 0.72) * sc,
      zOffset: candleZ,
      initialLit: state.initialLit,
      isDark: state.isDark
    });
    stagePivot.add(candlesRig.group);
    bounceTimer = -1;
  }

  function rebuildCandles() {
    if (!candlesRig) return;
    const wasLit = candlesRig.isLit();
    const yBase = candlesRig.group.position.y;
    const zOffset = candlesRig.group.position.z;
    stagePivot.remove(candlesRig.group);
    candlesRig = buildCandlesRig({
      mode: state.candleMode,
      age: state.age,
      yBase,
      zOffset,
      initialLit: wasLit,
      isDark: state.isDark
    });
    stagePivot.add(candlesRig.group);
  }

  loadCake(state.cakeId);

  // Orbit interaction (horizontal drag orbits 360° smoothly while vertical scroll stays natural!)
  let targetYaw = 0.14;
  let targetPitch = 0.44;
  let targetDist = 4.65;
  let curYaw = targetYaw, curPitch = targetPitch, curDist = targetDist;
  let autoOrbit = true;
  let dragging = false;
  let lastX = 0, lastY = 0;

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    dragging = true;
    autoOrbit = false;
    lastX = e.clientX;
    lastY = e.clientY;
    dom.setPointerCapture?.(e.pointerId);
  });
  dom.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw -= dx * 0.0085;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0045, 0.22, 0.96);
  });
  dom.addEventListener('pointerup', () => { dragging = false; });
  dom.addEventListener('pointercancel', () => { dragging = false; });

  const ro = new ResizeObserver(() => {
    const nw = Math.max(200, container.clientWidth);
    const nh = Math.max(200, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });
  ro.observe(container);

  let lastNow = performance.now();
  let elapsed = 0;
  let rafId = 0;
  let paused = false;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    const now = performance.now();
    if (paused) { lastNow = now; return; }
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    if (autoOrbit) targetYaw += dt * 0.22;

    curYaw += (targetYaw - curYaw) * Math.min(1, dt * 8);
    curPitch += (targetPitch - curPitch) * Math.min(1, dt * 8);
    curDist += (targetDist - curDist) * Math.min(1, dt * 8);

    // Subtle celebratory bounce when candles blown or surprise triggered
    let bY = 0, bSc = 1;
    if (bounceTimer >= 0) {
      bounceTimer += dt;
      if (bounceTimer < 0.72) {
        const b = Math.sin(bounceTimer * Math.PI * 3.0) * Math.exp(-bounceTimer * 4.0);
        bY = Math.max(0, b) * 0.12;
        bSc = 1 + b * 0.05;
      } else {
        bounceTimer = -1;
      }
    }
    stagePivot.position.y = bY;
    stagePivot.scale.setScalar(bSc);

    if (candlesRig) {
      candlesRig.update(dt, elapsed);
      const targetLit = candlesRig.isLit() ? 1 : 0;
      litGlowSmooth += (targetLit - litGlowSmooth) * Math.min(1, dt * 6.5);
      syncLitBrightness(litGlowSmooth, elapsed);
    }

    const effDist = camera.aspect < 0.9 ? curDist * (0.95 / Math.max(0.65, camera.aspect)) : curDist;
    camera.position.set(
      Math.sin(curYaw) * Math.cos(curPitch) * effDist,
      Math.sin(curPitch) * effDist + 0.44,
      Math.cos(curYaw) * Math.cos(curPitch) * effDist
    );
    camera.lookAt(0, 0.54, 0);
    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    getCanvas: () => renderer.domElement,
    setCake(id) { loadCake(id); },
    setDarkMode(isDark) { applyLightingMode(isDark); },
    setCandles({ mode, age }) {
      if (mode) state.candleMode = mode;
      if (age !== undefined) state.age = String(age);
      rebuildCandles();
    },
    setBlowLevel(v) { candlesRig?.setBlowLevel(v); },
    extinguishCandles() {
      const did = candlesRig?.extinguish();
      if (did) {
        bounceTimer = 0;
        candlesRig?.burstConfetti();
        callbacks.onBlowOut?.();
      }
      return did;
    },
    relightCandles() {
      candlesRig?.relight();
      state.initialLit = true;
      bounceTimer = 0;
      renderer.render(scene, camera);
    },
    lightCandles() {
      if (!candlesRig || candlesRig.isLit()) return false;
      candlesRig.relight();
      state.initialLit = true;
      bounceTimer = 0;
      callbacks.onLight?.();
      return true;
    },
    isLit: () => (candlesRig ? candlesRig.isLit() : false),
    burstConfetti() {
      bounceTimer = 0;
      candlesRig?.burstConfetti();
    },
    toggleOrbit() {
      autoOrbit = !autoOrbit;
      return autoOrbit;
    },
    snapshotDataUrl() {
      // ALWAYS lock exact dead-center straight-on FRONT hero angle (yaw = 0) at crisp high-res,
      // with clean upright lit candle flames and zero transient confetti/smoke or alpha-halo artifacts!
      const savedPos = camera.position.clone();
      const savedAspect = camera.aspect;
      const savedPivotY = stagePivot.position.y;
      const savedPivotRot = stagePivot.rotation.clone();
      const savedPivotScale = stagePivot.scale.clone();
      const savedSize = new THREE.Vector2();
      renderer.getSize(savedSize);
      const savedPR = renderer.getPixelRatio();

      const savedCandlePt = candlePt.intensity;
      stagePivot.position.set(0, 0, 0);
      stagePivot.rotation.set(0, 0, 0);
      stagePivot.scale.setScalar(1);
      candlesRig?.setSnapshotMode?.(true);
      candlePt.intensity = state.isDark ? 1.85 : 0.78;

      // Render crisp 960x960 square front portrait for the HD cinema ticket poster
      renderer.setPixelRatio(1);
      renderer.setSize(960, 960, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();

      const frontYaw = 0.0;
      const frontPitch = 0.38;
      const frontDist = 4.45;
      camera.position.set(
        Math.sin(frontYaw) * Math.cos(frontPitch) * frontDist,
        Math.sin(frontPitch) * frontDist + 0.44,
        Math.cos(frontYaw) * Math.cos(frontPitch) * frontDist
      );
      camera.lookAt(0, 0.56, 0);
      renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL('image/png');

      // Restore live interactive viewport state cleanly
      candlePt.intensity = savedCandlePt;
      candlesRig?.setSnapshotMode?.(false);
      stagePivot.position.y = savedPivotY;
      stagePivot.rotation.copy(savedPivotRot);
      stagePivot.scale.copy(savedPivotScale);
      renderer.setPixelRatio(savedPR);
      renderer.setSize(savedSize.x, savedSize.y, false);
      camera.aspect = savedAspect;
      camera.updateProjectionMatrix();
      camera.position.copy(savedPos);
      camera.lookAt(0, 0.54, 0);
      renderer.render(scene, camera);
      return url;
    },
    setPaused(v) {
      paused = Boolean(v);
      if (!paused) { lastNow = performance.now(); renderer.render(scene, camera); }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
    }
  };
}

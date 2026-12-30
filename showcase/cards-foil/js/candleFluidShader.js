// ============================================================
// CANDLE FLUID SHADER & 3D NUMBER CANDLES · GLSL 流体烛火、立体数字蜡烛与吹灭升烟礼花
// 1. 自定义 GLSL 3层 fBm 体积流体烛火（支持麦克风吹气实时偏斜 uBlow 直到熄灭）
// 2. 0-9 香槟金立体圆润数字年龄蜡烛 + 经典法式细长生日蜡烛
// 3. 吹灭瞬间升起柔白青烟粒子 + 漫天香槟金纸艺花瓣礼花
// ============================================================

import * as THREE from '../../vendor/three.module.js';

function createTeardropFlameGeo() {
  const pts = [];
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * 0.25;
    // Authentic slender candle-flame teardrop: rounded cupped base tapering smoothly into a wispy flickering tip
    const r = Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.050 * (1.06 - t * 0.42);
    pts.push(new THREE.Vector2(Math.max(0.0008, r), y));
  }
  return new THREE.LatheGeometry(pts, 22);
}

const flameGeoShared = createTeardropFlameGeo();

function createHaloGlowTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Smooth falloff strictly inside r=104 (well away from quad edges) so ZERO rectangular edge bleed ever appears!
  const g = ctx.createRadialGradient(128, 134, 4, 128, 128, 104);
  g.addColorStop(0.00, 'rgba(255, 224, 132, 0.46)');
  g.addColorStop(0.28, 'rgba(255, 174, 64, 0.24)');
  g.addColorStop(0.62, 'rgba(255, 132, 28, 0.07)');
  g.addColorStop(1.00, 'rgba(255, 118, 20, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}
const flameHaloTex = createHaloGlowTex();

export function createFluidCandleFlame(seed = 0) {
  const uniforms = {
    uTime: { value: seed },
    uBlow: { value: 0 },     // 0 = calm, 0..1 = bending in breath wind
    uLit:  { value: 1 }      // 1 = lit, 0 = extinguished
  };

  // CRITICAL FIX: NormalBlending (NOT AdditiveBlending!) so blue base, dark wick core & rich golden-orange flame NEVER wash out to flat white on bright ivory cotton paper!
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.FrontSide,
    vertexShader: `
      uniform float uTime;
      uniform float uBlow;
      uniform float uLit;
      varying vec2 vUv;
      varying float vH;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        float h = clamp(position.y / 0.25, 0.0, 1.0);
        vH = h;
        vec3 p = position;
        float scaleLit = smoothstep(0.0, 0.22, uLit);
        p *= scaleLit;

        // Subtle realistic convection flicker & upward taper dance + responsive wind bend
        float sway = sin(uTime * 5.8 + h * 4.5) * 0.011 * h * h;
        float flutter = cos(uTime * 11.5 + h * 7.8) * (0.006 + uBlow * 0.038) * h;
        float pulse = 1.0 + sin(uTime * 9.2 + h * 3.0) * 0.045;
        p.x = p.x * pulse + sway + flutter + uBlow * 0.145 * h * h;
        p.z = p.z * pulse + cos(uTime * 4.8 + h * 3.6) * (0.009 + uBlow * 0.025) * h * h;
        p.y *= (1.0 + sin(uTime * 7.4) * 0.035) * (1.0 - uBlow * 0.34);

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBlow;
      uniform float uLit;
      varying vec2 vUv;
      varying float vH;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        if (uLit <= 0.01) discard;
        float n = noise(vec2(vUv.x * 5.0, vH * 6.5 - uTime * 6.2)) * 0.62
                + noise(vec2(vUv.x * 11.0, vH * 13.0 - uTime * 11.0)) * 0.38;
        float centerFactor = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);

        // Warm candlelit golden-amber flame optics (ZERO blue/purple base tint; calibrated for ACESFilmic on ivory card!)
        vec3 warmAmber  = vec3(0.96, 0.52, 0.06);   // Soft warm golden-amber flame base (no blue!)
        vec3 wickGlow   = vec3(0.72, 0.34, 0.05);   // Subtle warm dark-amber near charred wick
        vec3 richOrange = vec3(0.99, 0.56, 0.08);   // Outer luminous honey-orange flame mantle
        vec3 warmGold   = vec3(1.00, 0.80, 0.20);   // Mid golden-honey luminous body
        vec3 hotCream   = vec3(1.00, 0.96, 0.74);   // Soft warm incandescent ivory-cream core

        // Outer silhouette glows rich warm amber-gold; inner core glows luminous candlelit cream-gold
        vec3 outerCol = mix(warmAmber, richOrange, smoothstep(0.06, 0.30, vH));
        outerCol = mix(outerCol, warmGold, smoothstep(0.28, 0.62, vH));
        outerCol = mix(outerCol, vec3(0.95, 0.42, 0.06), smoothstep(0.74, 0.98, vH));

        vec3 innerCol = mix(wickGlow, hotCream, smoothstep(0.14, 0.44, vH));
        innerCol = mix(innerCol, warmGold, smoothstep(0.70, 0.96, vH));

        vec3 col = mix(outerCol, innerCol, pow(centerFactor, 1.32) * smoothstep(0.06, 0.26, vH));
        col *= (0.92 + n * 0.20);

        // Soft translucent feathered flame edges + wispy flickering tip
        float edgeAlpha = pow(centerFactor, 0.58);
        float baseFade = smoothstep(0.0, 0.12, vH);
        float tipFade = 1.0 - smoothstep(0.78, 1.0, vH + (n - 0.5) * 0.12);
        float alpha = edgeAlpha * baseFade * tipFade * 0.92;
        alpha *= smoothstep(0.0, 0.22, uLit) * (1.0 - uBlow * 0.25);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
      }
    `
  });

  const grp = new THREE.Group();
  const mesh = new THREE.Mesh(flameGeoShared, mat);
  grp.add(mesh);

  // Tiny glowing red-orange charred wick ember right at the flame base!
  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xFF5A14 })
  );
  ember.position.y = 0.016;
  grp.add(ember);

  // Soft warm golden light halo sprite hugging the flame (normal blending, clean straight-alpha)
  const haloMat = new THREE.SpriteMaterial({
    map: flameHaloTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.30, 0.38, 1);
  halo.position.y = 0.11;
  grp.add(halo);

  // Sync ember & halo visibility when extinguished via uLit proxy
  const origUniforms = uniforms;
  Object.defineProperty(grp, 'userData', {
    value: {
      flameUniforms: origUniforms,
      halo,
      ember,
      syncVisuals: (isDark = true) => {
        const lit = origUniforms.uLit.value > 0.05;
        ember.visible = lit;
        // On pastel light themes, hide translucent sprite halo so ZERO muddy grey/green halo circle ever forms around flames!
        halo.visible = lit && Boolean(isDark);
        haloMat.opacity = 0.52 * origUniforms.uLit.value * (1 - origUniforms.uBlow.value * 0.35);
      }
    }
  });
  return grp;
}

// Smooth vector stroke paths for digits 0-9 (refined bakery proportion: x in [-0.15, 0.15], y in [0, 0.40])
const DIGIT_STROKES = {
  '0': [[[-0.10, 0.05], [-0.11, 0.20], [-0.10, 0.35], [0, 0.39], [0.10, 0.35], [0.11, 0.20], [0.10, 0.05], [0, 0.01], [-0.10, 0.05]]],
  '1': [[[-0.07, 0.31], [0.015, 0.39], [0.015, 0.02]], [[-0.08, 0.02], [0.10, 0.02]]],
  '2': [[[-0.10, 0.31], [-0.04, 0.39], [0.06, 0.39], [0.11, 0.32], [0.10, 0.24], [-0.10, 0.03], [0.11, 0.03]]],
  '3': [[[-0.09, 0.34], [0.0, 0.39], [0.09, 0.34], [0.10, 0.27], [0.01, 0.21], [0.11, 0.14], [0.10, 0.06], [0.0, 0.01], [-0.10, 0.06]]],
  '4': [[[0.06, 0.02], [0.06, 0.39], [-0.11, 0.14], [0.12, 0.14]]],
  '5': [[[0.09, 0.38], [-0.08, 0.38], [-0.09, 0.22], [0.03, 0.24], [0.11, 0.17], [0.10, 0.07], [0.0, 0.01], [-0.10, 0.06]]],
  '6': [[[0.08, 0.35], [-0.01, 0.39], [-0.10, 0.28], [-0.10, 0.09], [-0.01, 0.01], [0.09, 0.07], [0.10, 0.17], [0.01, 0.23], [-0.09, 0.18]]],
  '7': [[[-0.10, 0.38], [0.10, 0.38], [-0.03, 0.02]]],
  '8': [
    [[0, 0.21], [-0.085, 0.26], [-0.08, 0.35], [0, 0.39], [0.08, 0.35], [0.085, 0.26], [0, 0.21]],
    [[0, 0.21], [-0.095, 0.14], [-0.09, 0.05], [0, 0.01], [0.09, 0.05], [0.095, 0.14], [0, 0.21]]
  ],
  '9': [[[-0.08, 0.05], [0.01, 0.01], [0.10, 0.12], [0.10, 0.30], [0.01, 0.39], [-0.09, 0.33], [-0.09, 0.23], [0.0, 0.18], [0.10, 0.23]]]
};

function createSoftSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 253, 248, 0.72)');
  g.addColorStop(0.42, 'rgba(244, 240, 232, 0.34)');
  g.addColorStop(0.76, 'rgba(235, 230, 222, 0.08)');
  g.addColorStop(1, 'rgba(235, 230, 222, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const smokeTexShared = createSoftSmokeTexture();

function buildDigitCandleMesh(ch, goldMat, stickMat, wickMat) {
  const g = new THREE.Group();
  const strokes = DIGIT_STROKES[ch] || DIGIT_STROKES['8'];

  // Subtle translucent cream holder pin entering the cake
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.009, 0.15, 10), stickMat);
  pin.position.y = -0.04;
  g.add(pin);

  // Smooth rounded champagne-gold 3D tube strokes for the digit
  strokes.forEach(pts => {
    const vecs = pts.map(([x, y]) => new THREE.Vector3(x, y + 0.05, 0));
    const curve = new THREE.CatmullRomCurve3(vecs, false, 'centripetal', 0.35);
    const tubeGeo = new THREE.TubeGeometry(curve, Math.max(20, pts.length * 7), 0.034, 12, false);
    const m = new THREE.Mesh(tubeGeo, goldMat);
    m.castShadow = true;
    g.add(m);
    [vecs[0], vecs[vecs.length - 1]].forEach(ep => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), goldMat);
      cap.position.copy(ep);
      g.add(cap);
    });
  });

  // Wick at top center
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.055, 8), wickMat);
  wick.position.set(0, 0.465, 0);
  g.add(wick);

  const flame = createFluidCandleFlame(Math.random() * 10);
  flame.scale.setScalar(0.84);
  flame.position.set(0, 0.48, 0);
  g.add(flame);

  return { group: g, flame };
}

export function buildCandlesRig({ mode = 'number', age = '24', yBase = 0.88, zOffset = -0.14, initialLit = true, isDark = true } = {}) {
  const rig = new THREE.Group();
  rig.position.set(0, yBase, zOffset);
  const flames = [];

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xE6BE72,
    roughness: 0.22,
    metalness: 0.66
  });
  const stickMat = new THREE.MeshStandardMaterial({ color: 0xFFF9EE, roughness: 0.45 });
  const wickMat = new THREE.MeshStandardMaterial({ color: 0x4A3B31, roughness: 0.85 });

  if (mode === 'number') {
    const clean = String(age || '24').replace(/[^0-9]/g, '').slice(0, 2) || '24';
    const digits = clean.split('');
    const spacing = 0.29;
    digits.forEach((ch, idx) => {
      const built = buildDigitCandleMesh(ch, goldMat, stickMat, wickMat);
      built.group.position.x = (idx - (digits.length - 1) / 2) * spacing;
      rig.add(built.group);
      flames.push(built.flame);
    });
  } else {
    // 5 slender French taper birthday candles
    const cols = [0xF7D7DF, 0xFFF7E4, 0xD6E8DF, 0xF5DFB0, 0xE7D7EC];
    const coords = [
      [0, 0, 0.44],
      [-0.20, 0.11, 0.38],
      [0.20, 0.11, 0.38],
      [-0.14, -0.14, 0.35],
      [0.14, -0.14, 0.35]
    ];
    coords.forEach(([x, z, h], idx) => {
      const mat = new THREE.MeshStandardMaterial({ color: cols[idx % cols.length], roughness: 0.38, metalness: 0.06 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, h, 14), mat);
      body.position.set(x, h * 0.5 - 0.03, z);
      body.castShadow = true;
      rig.add(body);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0045, 8, 16), goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, h * 0.35, z);
      rig.add(ring);

      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.048, 8), wickMat);
      wick.position.set(x, h - 0.01, z);
      rig.add(wick);

      const flame = createFluidCandleFlame(idx * 2.1);
      flame.scale.setScalar(0.80);
      flame.position.set(x, h + 0.01, z);
      rig.add(flame);
      flames.push(flame);
    });
  }

  // Warm ambient candlelight glowing on cake top
  const glowLight = new THREE.PointLight(0xFFBE64, 1.05, 3.6, 1.8);
  glowLight.position.set(0, 0.68, 0.12);
  rig.add(glowLight);

  // Soft wispy silk-white rising smoke sprites (strictly hidden until blown out!)
  const smokeGroup = new THREE.Group();
  smokeGroup.visible = false;
  const smokePuffs = [];
  for (let i = 0; i < 20; i++) {
    const smMat = new THREE.SpriteMaterial({
      map: smokeTexShared,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const sm = new THREE.Sprite(smMat);
    sm.scale.set(0.14, 0.14, 1);
    smokeGroup.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 20, ox: (Math.random() - 0.5) * 0.28, oz: (Math.random() - 0.5) * 0.10 });
  }
  rig.add(smokeGroup);

  // Paper-gold & petal confetti burst on blow-out (strictly hidden until triggered, depthWrite: false!)
  const confettiGroup = new THREE.Group();
  confettiGroup.visible = false;
  const confettiBits = [];
  const cCols = [0xE6C272, 0xF5C6D0, 0xFFFDF8, 0xB8D8C8, 0xF2B078];
  const cGeo = new THREE.PlaneGeometry(0.075, 0.045);
  for (let i = 0; i < 65; i++) {
    const m = new THREE.Mesh(
      cGeo,
      new THREE.MeshStandardMaterial({
        color: cCols[i % cCols.length],
        roughness: 0.35,
        metalness: i % 3 === 0 ? 0.55 : 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        opacity: 0
      })
    );
    confettiGroup.add(m);
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.7 + Math.random() * 1.4;
    confettiBits.push({
      mesh: m,
      vx: Math.cos(ang) * spd,
      vy: 1.4 + Math.random() * 1.6,
      vz: Math.sin(ang) * spd,
      rx: (Math.random() - 0.5) * 8,
      ry: (Math.random() - 0.5) * 8
    });
  }
  rig.add(confettiGroup);

  let lit = Boolean(initialLit);
  let darkMode = Boolean(isDark);
  let litAmount = lit ? 1 : 0;
  let blowLevel = 0;
  let smokeTimer = -1;
  let confettiTimer = -1;
  let savedSnapState = null;

  function syncGlowTheme() {
    glowLight.color.setHex(darkMode ? 0xFFBE64 : 0xFFB852);
    glowLight.intensity = lit ? (darkMode ? 1.05 : 0.62) : 0;
    flames.forEach(f => {
      f.userData.flameUniforms.uLit.value = litAmount;
      f.userData.syncVisuals?.(darkMode);
    });
  }
  syncGlowTheme();

  return {
    group: rig,
    flames,
    setDarkMode(d) {
      darkMode = Boolean(d);
      syncGlowTheme();
    },
    setBlowLevel(v) {
      blowLevel = THREE.MathUtils.clamp(v, 0, 1);
    },
    isLit() { return lit; },
    extinguish() {
      if (!lit) return false;
      lit = false;
      smokeTimer = 0;
      confettiTimer = 0;
      smokeGroup.visible = true;
      confettiGroup.visible = true;
      confettiBits.forEach(b => {
        b.mesh.position.set((Math.random() - 0.5) * 0.3, 0.65, (Math.random() - 0.5) * 0.2);
        b.mesh.material.opacity = 1;
      });
      return true;
    },
    burstConfetti() {
      confettiTimer = 0;
      confettiGroup.visible = true;
      confettiBits.forEach(b => {
        b.mesh.position.set((Math.random() - 0.5) * 0.42, 0.55, (Math.random() - 0.5) * 0.30);
        b.mesh.material.opacity = 1;
      });
    },
    relight() {
      lit = true;
      blowLevel = 0;
      smokeTimer = -1;
      confettiTimer = -1;
      smokeGroup.visible = false;
      confettiGroup.visible = false;
      smokePuffs.forEach(s => { s.mesh.material.opacity = 0; });
      confettiBits.forEach(b => { b.mesh.material.opacity = 0; });
    },
    setSnapshotMode(active) {
      if (active) {
        savedSnapState = {
          smokeVis: smokeGroup.visible,
          confVis: confettiGroup.visible,
          glowInt: glowLight.intensity,
          flames: flames.map(f => ({
            uLit: f.userData.flameUniforms.uLit.value,
            uBlow: f.userData.flameUniforms.uBlow.value,
            haloVis: f.userData.halo.visible
          }))
        };
        smokeGroup.visible = false;
        confettiGroup.visible = false;
        glowLight.intensity = darkMode ? 1.15 : 0.62;
        // Force clean upright lit flames & hide soft sprite halo during PNG export so ZERO alpha-quantization blocks appear!
        flames.forEach(f => {
          f.userData.flameUniforms.uLit.value = 1;
          f.userData.flameUniforms.uBlow.value = 0;
          f.userData.syncVisuals?.(darkMode);
          f.userData.halo.visible = false;
        });
      } else if (savedSnapState) {
        smokeGroup.visible = savedSnapState.smokeVis;
        confettiGroup.visible = savedSnapState.confVis;
        glowLight.intensity = savedSnapState.glowInt;
        flames.forEach((f, idx) => {
          const sv = savedSnapState.flames[idx];
          if (!sv) return;
          f.userData.flameUniforms.uLit.value = sv.uLit;
          f.userData.flameUniforms.uBlow.value = sv.uBlow;
          f.userData.syncVisuals?.(darkMode);
          f.userData.halo.visible = darkMode ? sv.haloVis : false;
        });
        savedSnapState = null;
      }
    },
    update(dt, elapsed) {
      const targetLit = lit ? 1 : 0;
      litAmount += (targetLit - litAmount) * Math.min(1, dt * 10);
      const baseGlow = darkMode ? 1.05 : 0.62;
      const flickAmp = darkMode ? 0.14 : 0.08;
      glowLight.intensity = litAmount * Math.max(0, baseGlow + Math.sin(elapsed * 8.5) * flickAmp - blowLevel * (darkMode ? 0.35 : 0.18));

      flames.forEach((f, idx) => {
        const u = f.userData.flameUniforms;
        u.uTime.value = elapsed + idx * 1.7;
        u.uBlow.value += (blowLevel - u.uBlow.value) * Math.min(1, dt * 14);
        u.uLit.value = litAmount;
        f.userData.syncVisuals?.(darkMode);
      });

      if (smokeTimer >= 0) {
        smokeTimer += dt;
        const life = 3.8;
        smokePuffs.forEach(p => {
          const t = (smokeTimer - p.phase * 1.1) / 2.2;
          if (t <= 0 || t >= 1 || smokeTimer > life) {
            p.mesh.material.opacity = 0;
          } else {
            p.mesh.position.set(
              p.ox + Math.sin(t * 5.2 + p.phase * 10) * 0.08,
              0.48 + t * 0.88,
              p.oz + Math.cos(t * 4.0) * 0.05
            );
            const sc = 0.14 + t * 0.34;
            p.mesh.scale.set(sc, sc * 1.18, 1);
            p.mesh.material.opacity = Math.sin(t * Math.PI) * 0.55;
          }
        });
        if (smokeTimer > life + 0.5) {
          smokeTimer = -1;
          smokeGroup.visible = false;
        }
      }

      if (confettiTimer >= 0) {
        confettiTimer += dt;
        const t = confettiTimer;
        confettiBits.forEach(b => {
          if (t < 3.6) {
            b.mesh.position.x += b.vx * dt * Math.max(0.18, 1 - t * 0.32);
            b.mesh.position.y += (b.vy - 2.4 * t) * dt;
            b.mesh.position.z += b.vz * dt * Math.max(0.18, 1 - t * 0.32);
            b.mesh.rotation.x += b.rx * dt;
            b.mesh.rotation.y += b.ry * dt;
            b.mesh.material.opacity = t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 1.2) : 0.95;
          } else {
            b.mesh.material.opacity = 0;
          }
        });
        if (confettiTimer > 3.8) {
          confettiTimer = -1;
          confettiGroup.visible = false;
        }
      }
    }
  };
}

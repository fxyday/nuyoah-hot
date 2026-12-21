// ============================================================
// CRAFT SHADERS & ORGANIC GEOMETRY KIT · X 顶流设计博主前沿 WebGL 技法库
// 融合灵感：
//   - Bruno Simon & Yuri Artiukh (@bruno_simon / @akella)：
//       1) 自定义 GLSL 流体噪波体积火焰着色器（彻底告别生硬三角锥火苗与尖刺毛刺！）
//       2) 暖金/青碧 Fresnel 边缘柔光与柔漫体积光晕（Soft Rim & Volumetric Halo）
//       3) 飘升余烬火星粒子流与柔和翻滚蒸汽云团（零锯齿铁丝烟）
//   - XorDev & 纸上花园标杆：
//       4) 350gsm 冷压棉纸微颗粒程序纹理（去塑料感、呈现真实手工纸艺质感）
//       5) 柔和倒角砖石、多层圆润花瓣束与无毛刺曲面构建器
// ============================================================

import * as THREE from '../../vendor/three.module.js';

// ------------------------------------------------------------
// 1. 350gsm 冷压棉纸微颗粒共享程序纹理（轻量缓存，全站复用）
// ------------------------------------------------------------
let _cottonGrainTex = null;
export function getCottonGrainTexture() {
  if (_cottonGrainTex) return _cottonGrainTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f8f6f2';
  g.fillRect(0, 0, 128, 128);
  const img = g.getImageData(0, 0, 128, 128);
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    // 3.5% 细腻 350gsm 冷压棉纸纤维微颗粒（保持原色明度不发灰）
    const n = (rand() - 0.5) * 16;
    img.data[i]     = Math.max(236, Math.min(255, 253 + n));
    img.data[i + 1] = Math.max(234, Math.min(255, 252 + n));
    img.data[i + 2] = Math.max(230, Math.min(255, 249 + n));
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  _cottonGrainTex = tex;
  return tex;
}

// 带细腻棉纸颗粒的高级哑光纸艺材质（无尖锐塑料高光）
export function craftPaperMat(color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    map: opts.noGrain ? null : getCottonGrainTexture(),
    roughness: opts.roughness ?? 0.86,
    metalness: opts.metalness ?? 0.02,
    flatShading: opts.flatShading ?? false,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
  return mat;
}

// ------------------------------------------------------------
// 2. X-Designer GLSL 有机流体火焰系统（零棱锥、零尖刺、灵动摇曳 + 飘升火星 + 柔和体积光晕）
// ------------------------------------------------------------
const FLAME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vHeight;

  void main() {
    vUv = uv;
    // 归一化高度 0(底) -> 1(顶)
    float h = clamp(uv.y, 0.0, 1.0);
    vHeight = h;

    vec3 pos = position;
    // 柔和流体 S 型火舌摇曳（底部稳固，中上部轻盈起舞，绝不僵硬）
    float swayX = sin(uTime * 3.8 + h * 4.2 + uSeed) * 0.11 * h * h
                + sin(uTime * 6.5 - h * 6.0 + uSeed * 1.7) * 0.045 * h;
    float swayZ = cos(uTime * 3.3 + h * 3.8 + uSeed * 0.8) * 0.09 * h * h;
    // 呼吸脉冲膨胀
    float breath = 1.0 + sin(uTime * 5.2 + uSeed + h * 2.5) * 0.08 * sin(h * 3.14159);
    pos.x = pos.x * breath + swayX;
    pos.z = pos.z * breath + swayZ;
    pos.y *= (1.0 + sin(uTime * 4.4 + uSeed) * 0.07 * h);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FLAME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uOuterColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vHeight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // 向上流动的流体火焰噪波
    vec2 flowUv = vec2(vUv.x * 3.2 + uSeed, vHeight * 2.6 - uTime * 2.35);
    float n = fbm(flowUv);

    // 视线法向丝滑 Fresnel 羽化边界（多簇火舌无缝融合成一团灵动流体火焰，绝无重叠椭圆边！）
    float ndotv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
    float softEdge = pow(ndotv, 1.22);

    // 火焰色彩层：炽白暖心 -> 奶油鎏金 -> 琥珀橘红
    float heat = clamp((1.0 - vHeight * 0.88) * 0.68 + softEdge * 0.40 + (n - 0.5) * 0.30, 0.0, 1.0);
    vec3 col = mix(uOuterColor, uMidColor, smoothstep(0.16, 0.58, heat));
    col = mix(col, uCoreColor, smoothstep(0.62, 0.92, heat));

    // 顶部与边缘自然羽化淡出，彻底无硬边毛刺
    float tipFade = smoothstep(1.0, 0.64, vHeight + (n - 0.5) * 0.18);
    float baseFade = smoothstep(0.0, 0.14, vHeight);
    float alpha = clamp(softEdge * tipFade * baseFade * 1.15, 0.0, 0.92);

    gl_FragColor = vec4(col * (1.12 + heat * 0.34), alpha);
  }
`;

// 柔和圆润水滴火焰旋转体（底部圆润饱满、顶端柔和收弧，绝非尖刺锥体！）
function makeTeardropFlameGeo(radius, height) {
  const pts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0..1
    // 圆润水滴轮廓曲线：sin(t*pi)^0.72 * (1 - 0.55*t^1.6)
    const r = radius * Math.pow(Math.sin(t * Math.PI), 0.72) * (1.0 - 0.48 * Math.pow(t, 1.45));
    pts.push(new THREE.Vector2(Math.max(0.002, r), t * height));
  }
  return new THREE.LatheGeometry(pts, 18);
}

// 柔和径向光晕纹理（用于火光体积光环与温暖余烬）
let _haloTex = null;
function getSoftHaloTexture() {
  if (_haloTex) return _haloTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(255, 246, 200, 0.85)');
  grad.addColorStop(0.32, 'rgba(255, 178, 72, 0.46)');
  grad.addColorStop(0.68, 'rgba(255, 112, 42, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 90, 30, 0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  _haloTex = new THREE.CanvasTexture(c);
  return _haloTex;
}

/**
 * 构建灵动 GLSL 流体火焰簇 + 柔和体积暖光晕 + 飘升余烬火星粒子
 * 返回 { group, update(t) }
 */
export function createFluidFlameCluster(opts = {}) {
  const scale = opts.scale ?? 1.0;
  const withLight = opts.withLight ?? true;
  const sparkCount = opts.sparkCount ?? 10;

  const group = new THREE.Group();
  const uniformsList = [];

  // 3 簇高低错落的圆润流体火舌（主焰 + 左副焰 + 右副焰）
  const tongues = [
    { x: 0,      y: 0.00, z: 0.00, r: 0.24, h: 0.62, seed: 0.4 },
    { x: -0.14,  y: 0.00, z: 0.05, r: 0.16, h: 0.44, seed: 2.3 },
    { x: 0.15,   y: 0.00, z: 0.03, r: 0.17, h: 0.48, seed: 4.1 },
    { x: 0.02,   y: 0.03, z: 0.08, r: 0.13, h: 0.34, seed: 5.8 }
  ];

  tongues.forEach((tg, idx) => {
    const isCore = idx === 3;
    const uniforms = {
      uTime: { value: 0 },
      uSeed: { value: tg.seed },
      uCoreColor:  { value: new THREE.Color(isCore ? 0xfffff0 : 0xfff8d2) },
      uMidColor:   { value: new THREE.Color(isCore ? 0xffd252 : 0xffb438) },
      uOuterColor: { value: new THREE.Color(isCore ? 0xff8a24 : 0xee5a20) }
    };
    uniformsList.push(uniforms);
    const mat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: isCore ? THREE.AdditiveBlending : THREE.NormalBlending,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(makeTeardropFlameGeo(tg.r * scale, tg.h * scale), mat);
    mesh.position.set(tg.x * scale, tg.y * scale, tg.z * scale);
    mesh.renderOrder = 2 + idx;
    mesh.userData.noShadow = true;
    group.add(mesh);
  });

  // 柔和体积光晕（Sprite 始终朝向镜头，无棱角、极温柔）
  const haloTex = getSoftHaloTexture();
  let haloSprite = null;
  if (haloTex) {
    const spMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    haloSprite = new THREE.Sprite(spMat);
    haloSprite.position.set(0, 0.28 * scale, 0.06 * scale);
    haloSprite.scale.set(1.15 * scale, 1.15 * scale, 1);
    haloSprite.userData.noShadow = true;
    group.add(haloSprite);
  }

  // 飘升发光余烬小火星（柔和圆球粒子，无尖刺）
  const sparks = [];
  const sparkGeo = new THREE.SphereGeometry(0.018 * scale, 6, 6);
  for (let i = 0; i < sparkCount; i++) {
    const spMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffe488 : 0xff9838,
      transparent: true,
      opacity: 0.85
    });
    const m = new THREE.Mesh(sparkGeo, spMat);
    m.userData.noShadow = true;
    group.add(m);
    sparks.push({
      mesh: m,
      mat: spMat,
      phase: (i / sparkCount) * Math.PI * 2,
      speed: 0.42 + (i % 4) * 0.14,
      rad: (0.08 + (i % 3) * 0.07) * scale,
      maxH: (0.65 + (i % 3) * 0.22) * scale
    });
  }

  let pointLight = null;
  if (withLight) {
    pointLight = new THREE.PointLight(0xff9238, 2.4 * scale, 5.5, 1.5);
    pointLight.position.set(0, 0.34 * scale, 0.22 * scale);
    group.add(pointLight);
  }

  function update(t) {
    for (let i = 0; i < uniformsList.length; i++) {
      uniformsList[i].uTime.value = t;
    }
    if (haloSprite) {
      const pulse = 0.94 + Math.sin(t * 5.2) * 0.08 + Math.cos(t * 8.7) * 0.04;
      haloSprite.scale.set(1.15 * scale * pulse, 1.15 * scale * pulse, 1);
      haloSprite.material.opacity = 0.50 + Math.sin(t * 6.4) * 0.10;
    }
    if (pointLight) {
      pointLight.intensity = (2.25 + Math.sin(t * 7.2) * 0.32 + Math.cos(t * 11.4) * 0.16) * scale;
    }
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const cyc = (t * s.speed + s.phase) % 1.0;
      const ang = cyc * 4.5 + s.phase;
      s.mesh.position.set(
        Math.cos(ang) * s.rad * (0.5 + cyc),
        0.16 * scale + cyc * s.maxH,
        Math.sin(ang) * s.rad * 0.65
      );
      const sc = Math.sin(cyc * Math.PI);
      s.mesh.scale.setScalar(Math.max(0.01, sc * 1.15));
      s.mat.opacity = sc * 0.9;
    }
  }

  // 默认初始化一帧，保证静态截屏第一帧就有灵动层次
  update(1.25);
  return { group, update };
}

// ------------------------------------------------------------
// 3. 柔和翻滚云朵烟雾团（替代生硬锯齿铁丝烟！）
// ------------------------------------------------------------
export function createSoftSteamColumn(opts = {}) {
  const count = opts.count ?? 6;
  const maxH = opts.maxH ?? 0.92;
  const baseR = opts.baseR ?? 0.085;
  const color = opts.color ?? 0xfffaf2;

  const group = new THREE.Group();
  const puffs = [];
  const geo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    group.add(m);
    puffs.push({ mesh: m, mat, phase: i / count });
  }

  function update(t) {
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const cyc = (t * 0.28 + p.phase) % 1.0;
      const r = baseR * (0.65 + cyc * 1.45);
      p.mesh.position.set(
        Math.sin(cyc * 5.2 + p.phase * 6.28) * 0.11 * cyc,
        cyc * maxH,
        Math.cos(cyc * 4.4 + p.phase * 6.28) * 0.07 * cyc
      );
      p.mesh.scale.set(r * 1.12, r * 0.88, r * 1.06);
      p.mat.opacity = Math.sin(cyc * Math.PI) * 0.62;
    }
  }
  update(0.8);
  return { group, update };
}

// ------------------------------------------------------------
// 4. 零毛刺精致倒角砖块与多层圆润繁花束构建器（供巴黎花摊 / 陶艺窑 / 壁炉 / 樱花桥等调用）
// ------------------------------------------------------------
export function buildBeveledBlock(w, h, d, color, opts = {}) {
  const r = Math.min(opts.bevel ?? 0.018, w * 0.22, h * 0.22);
  const hw = w / 2 - r, hh = h / 2 - r;
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh - r);
  s.lineTo(hw, -hh - r);
  s.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  s.lineTo(hw + r, hh);
  s.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  s.lineTo(-hw, hh + r);
  s.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  s.lineTo(-hw - r, -hh);
  s.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - r * 2),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r * 0.85,
    bevelSegments: 2
  });
  geo.center();
  return new THREE.Mesh(geo, craftPaperMat(color, opts));
}

// 精致重瓣圆润玫瑰/牡丹花束（零尖刺、零块状球）
export function buildSoftRoseBloom(petalCol, innerCol, scale = 1) {
  const g = new THREE.Group();
  const outerM = craftPaperMat(petalCol, { roughness: 0.78 });
  const innerM = craftPaperMat(innerCol ?? petalCol, { roughness: 0.72 });
  // 花心
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), innerM);
  center.scale.set(1, 0.85, 1);
  g.add(center);
  // 2 圈交错圆润弧形花瓣
  const petGeo = new THREE.SphereGeometry(0.052, 8, 6);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 5 : 7;
    const rad = ring === 0 ? 0.055 : 0.092;
    const mat = ring === 0 ? innerM : outerM;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.45;
      const p = new THREE.Mesh(petGeo, mat);
      p.scale.set(1.05, 0.72, 0.48);
      p.position.set(Math.cos(a) * rad, -0.01 * ring, Math.sin(a) * rad);
      p.rotation.set(Math.sin(a) * 0.55, -a, -Math.cos(a) * 0.55);
      g.add(p);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

// 丰盈绣球花团（由 11 朵迷你四瓣小花聚合而成，彻底淘汰单颗多面体疙瘩）
export function buildHydrangeaBouquet(colA, colB, scale = 1) {
  const g = new THREE.Group();
  const mA = craftPaperMat(colA, { roughness: 0.80 });
  const mB = craftPaperMat(colB ?? colA, { roughness: 0.82 });
  const floretGeo = new THREE.SphereGeometry(0.052, 7, 6);
  const offsets = [
    [0, 0.09, 0], [0.07, 0.05, 0.04], [-0.07, 0.05, 0.04], [0.04, 0.05, -0.07],
    [-0.05, 0.05, -0.06], [0.09, 0.0, -0.01], [-0.09, 0.0, -0.01], [0.0, 0.01, 0.09],
    [0.0, 0.01, -0.09], [0.06, -0.03, 0.06], [-0.06, -0.03, 0.06]
  ];
  offsets.forEach(([x, y, z], i) => {
    const f = new THREE.Mesh(floretGeo, i % 2 === 0 ? mA : mB);
    f.scale.set(1.1, 0.78, 1.1);
    f.position.set(x, y, z);
    g.add(f);
  });
  g.scale.setScalar(scale);
  return g;
}

// 圆润多瓣向日葵（14 片圆润椭圆花瓣 + 颗粒花盘 + 圆润叶）
export function buildSoftSunflower(h = 0.62, scale = 1) {
  const g = new THREE.Group();
  const stemM = craftPaperMat(0x5c8c4c);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, h, 8), stemM);
  stem.position.y = h * 0.5;
  g.add(stem);
  [-1, 1].forEach((side, idx) => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), stemM);
    lf.scale.set(1.35, 0.26, 0.72);
    lf.position.set(side * 0.085, h * (0.36 + idx * 0.16), 0);
    lf.rotation.z = side * 0.35;
    g.add(lf);
  });
  const head = new THREE.Group();
  head.position.set(0, h, 0.02);
  head.rotation.x = 0.35;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.042, 12), craftPaperMat(0x6e4a2d, { roughness: 0.90 }));
  disc.rotation.x = Math.PI / 2;
  head.add(disc);
  const pA = craftPaperMat(0xf5c438, { roughness: 0.74 });
  const pB = craftPaperMat(0xfad45c, { roughness: 0.74 });
  const petGeo = new THREE.SphereGeometry(0.042, 7, 5);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const p = new THREE.Mesh(petGeo, i % 2 ? pA : pB);
    p.scale.set(0.62, 1.55, 0.28);
    p.position.set(Math.cos(a) * 0.125, Math.sin(a) * 0.125, -0.008);
    p.rotation.z = a - Math.PI / 2;
    head.add(p);
  }
  g.add(head);
  g.scale.setScalar(scale);
  return g;
}

// 柔和圆润垂吊植物叶藤（替代尖刺三角锥叶片）
export function buildRoundedIvyPot(potColor = 0xb85c42, scale = 1) {
  const g = new THREE.Group();
  const potM = craftPaperMat(potColor, { roughness: 0.82 });
  const rimM = craftPaperMat(potColor, { roughness: 0.78 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.24, 14), potM);
  body.position.y = 0.12;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 8, 16), rimM);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.24;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.03, 12), craftPaperMat(0x6b4c36));
  soil.position.y = 0.23;
  g.add(body, rim, soil);

  const leafCols = [0x4c8856, 0x5d9c64, 0x6eaf72, 0x3f784a];
  const lfGeo = new THREE.SphereGeometry(0.068, 8, 6);
  // 顶部丰盈圆润叶片簇
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rad = i < 6 ? 0.06 : 0.14;
    const lf = new THREE.Mesh(lfGeo, craftPaperMat(leafCols[i % 4]));
    lf.scale.set(1.18, 0.34, 0.88);
    lf.position.set(Math.cos(a) * rad, 0.29 + (i % 3) * 0.045, Math.sin(a) * rad);
    lf.rotation.set(Math.sin(a) * 0.45, -a, -Math.cos(a) * 0.45);
    g.add(lf);
  }
  // 3 条自然垂落的圆叶藤蔓
  [[-0.14, 0.12], [-0.02, 0.17], [0.12, 0.13]].forEach(([vx, vz], vi) => {
    for (let k = 0; k < 5; k++) {
      const lf = new THREE.Mesh(lfGeo, craftPaperMat(leafCols[(k + vi) % 4]));
      lf.scale.set(0.86, 0.28, 0.68);
      lf.position.set(vx + Math.sin(k * 0.9 + vi) * 0.04, 0.20 - k * 0.11, vz + 0.02 + k * 0.012);
      lf.rotation.set(0.65, k * 0.8, 0.25);
      g.add(lf);
    }
  });
  g.scale.setScalar(scale);
  return g;
}

// ------------------------------------------------------------
// 5. 程序化曲面红陶砖纹理（零毛刺高定龙窑 / 火车站砖墙）与手绘青花瓷釉面纹理
// ------------------------------------------------------------
let _kilnBrickTex = null;
export function getKilnBrickTexture() {
  if (_kilnBrickTex) return _kilnBrickTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  // 温暖石灰砂浆底色
  g.fillStyle = '#d9bfa2';
  g.fillRect(0, 0, 512, 256);
  const cols = ['#c86748', '#b85a3e', '#d27556', '#ae5238', '#c26244', '#cb6f50'];
  const rows = 8, bricksPerRow = 10;
  const rh = 256 / rows, bw = 512 / bricksPerRow;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let b = -1; b <= bricksPerRow; b++) {
      const x = b * bw + offset;
      const y = r * rh;
      g.fillStyle = cols[(r * 7 + (b + 2) * 3) % cols.length];
      g.fillRect(x + 2.2, y + 2.2, bw - 4.4, rh - 4.4);
      // 柔和顶光渐变增加立体砖块倒角感
      g.fillStyle = 'rgba(255,244,228,0.16)';
      g.fillRect(x + 2.2, y + 2.2, bw - 4.4, 4);
      g.fillStyle = 'rgba(72,28,16,0.14)';
      g.fillRect(x + 2.2, y + rh - 6, bw - 4.4, 3.8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 1.35);
  _kilnBrickTex = tex;
  return tex;
}

let _qinghuaTex = null;
export function getQinghuaPorcelainTexture() {
  if (_qinghuaTex) return _qinghuaTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#faf7f0';
  g.fillRect(0, 0, 512, 256);
  // 钴蓝缠枝莲青花装饰带
  g.fillStyle = '#325d99';
  g.fillRect(0, 26, 512, 8);
  g.fillRect(0, 40, 512, 4);
  g.fillRect(0, 208, 512, 6);
  g.fillRect(0, 220, 512, 10);
  // 连续青花藤蔓与花朵纹样
  g.strokeStyle = '#3664a4';
  g.lineWidth = 4;
  g.beginPath();
  for (let x = 0; x <= 512; x += 8) {
    const y = 128 + Math.sin((x / 512) * Math.PI * 8) * 34;
    if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const cx = 32 + i * 64;
    const cy = 128 + (i % 2 === 0 ? -24 : 24);
    g.fillStyle = '#2d5894';
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      g.beginPath();
      g.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 5.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#eef4fc';
    g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  _qinghuaTex = tex;
  return tex;
}

// ------------------------------------------------------------
// 6. X-Designer GLSL 灵动流动水体着色器（绿洲湖 / 威尼斯水巷 / 池塘 / 溪流）
//    支持波纹流动、焦散光斑、阳光碎金闪点与岸边柔沫，彻底告别死水贴片！
// ------------------------------------------------------------
const WATER_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uFlowDir;
  uniform float uAmp;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 flow = uv * 6.0 - uFlowDir * uTime * 0.85;
    float w1 = sin(flow.x * 2.0 + cos(flow.y * 1.7) + uTime * 1.55);
    float w2 = cos(flow.y * 2.4 - sin(flow.x * 1.4) - uTime * 1.25);
    float h = (w1 * 0.55 + w2 * 0.45) * uAmp;
    pos.y += h;
    vWave = h;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec2 uFlowDir;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform float uShapeMode; // 0=rect, 1=oval, 2=organic lobe, 3=winding river
  uniform float uSeed;
  uniform float uCurveAmp;
  uniform float uRiverWidth;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    return vnoise(p) * 0.62 + vnoise(p * 2.13 + vec2(1.7, -2.4)) * 0.38;
  }

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float edgeFactor = 0.0;
    float alphaMask = 1.0;

    if (uShapeMode > 2.5) {
      // 3 = 自然弯曲 S 形溪流河道（彻底淘汰僵直窄缝！）
      float curveCenter = sin(centered.y * 2.25 + uSeed) * uCurveAmp + cos(centered.y * 1.15 - uSeed) * (uCurveAmp * 0.38);
      float halfW = uRiverWidth + 0.09 * sin(centered.y * 3.1 + uSeed * 1.7);
      float distFromRiver = abs(centered.x - curveCenter) / max(0.08, halfW);
      if (distFromRiver > 1.04) discard;
      edgeFactor = smoothstep(0.55, 1.0, distFromRiver);
      alphaMask = smoothstep(1.04, 0.88, distFromRiver) * smoothstep(1.0, 0.90, abs(centered.y));
    } else if (uShapeMode > 1.5) {
      // 2 = 手工剪纸有机波浪湖/护城河轮廓（零生硬四方角！）
      float ang = atan(centered.y, centered.x);
      float lobe = 0.86
        + 0.075 * sin(ang * 4.0 + uSeed)
        + 0.045 * cos(ang * 7.0 - uSeed * 1.4)
        + 0.032 * sin(ang * 2.0 + uSeed * 0.6);
      float rNorm = length(centered) / lobe;
      if (rNorm > 1.02) discard;
      edgeFactor = smoothstep(0.62, 1.0, rNorm);
      alphaMask = smoothstep(1.02, 0.90, rNorm);
    } else if (uShapeMode > 0.5) {
      // 1 = 柔润椭圆湖泊
      float rDist = length(centered);
      if (rDist > 1.0) discard;
      edgeFactor = smoothstep(0.56, 0.98, rDist);
      alphaMask = smoothstep(1.0, 0.90, rDist);
    } else {
      // 0 = 柔和直岸运河（去除刺眼塑料青框，改用极轻柔水墨渐变岸边）
      float boxEdge = max(abs(centered.x), abs(centered.y));
      edgeFactor = smoothstep(0.84, 0.99, boxEdge) * 0.35;
      alphaMask = 0.95;
    }

    // 柔和奶油水彩风双层流动水波（轻盈通透，彻底去除暗青机械塑料感！）
    vec2 uv1 = vUv * 4.8 - uFlowDir * uTime * 0.34;
    vec2 uv2 = vUv * 7.6 - uFlowDir * uTime * 0.52 + vec2(3.1, -1.9);
    float n1 = fbm(uv1 + vec2(sin(uv1.y * 2.2 + uTime * 0.9), 0.0) * 0.28);
    float n2 = fbm(uv2 + vec2(0.0, cos(uv2.x * 2.0 - uTime * 0.8)) * 0.26);

    float flowRibbon = sin((dot(vUv, uFlowDir) * 14.0 - uTime * 1.95) + n1 * 3.8) * 0.5 + 0.5;
    float caustic = pow(clamp(n1 * 0.52 + n2 * 0.52, 0.0, 1.0), 2.1);

    // 提亮为温润纸艺水彩渐变，避免深暗蓝绿脏色
    vec3 softDeep = mix(uDeepColor, vec3(0.56, 0.83, 0.88), 0.32);
    vec3 softShallow = mix(uShallowColor, vec3(0.78, 0.94, 0.96), 0.25);

    vec3 col = mix(softDeep, softShallow, clamp(edgeFactor * 0.58 + flowRibbon * 0.28 + n1 * 0.18 + vWave * 3.2, 0.0, 1.0));
    // 柔白水波流纹与自然碎光
    col = mix(col, uFoamColor, caustic * 0.26);
    float rippleLine = smoothstep(0.74, 0.90, flowRibbon * 0.65 + n2 * 0.45);
    col = mix(col, uFoamColor, rippleLine * 0.28);
    // 柔和岸边浅白水晕（不抢镜、无荧光边框！）
    float foamShore = smoothstep(0.76, 0.96, edgeFactor + (n1 - 0.5) * 0.14);
    col = mix(col, uFoamColor, foamShore * 0.42);

    gl_FragColor = vec4(col, alphaMask * 0.92);
  }
`;

export function createFlowingWaterMesh(w, d, opts = {}) {
  const geo = new THREE.PlaneGeometry(w, d, 32, 24);
  geo.rotateX(-Math.PI / 2);
  const flowX = opts.flowX ?? 1.0;
  const flowZ = opts.flowZ ?? 0.25;
  const len = Math.hypot(flowX, flowZ) || 1;
  let shapeMode = 0.0;
  if (opts.shape === 'curved-river') shapeMode = 3.0;
  else if (opts.shape === 'organic' || opts.shape === 'scalloped') shapeMode = 2.0;
  else if (opts.oval || opts.shape === 'oval') shapeMode = 1.0;

  const uniforms = {
    uTime: { value: 0 },
    uFlowDir: { value: new THREE.Vector2(flowX / len, flowZ / len) },
    uAmp: { value: opts.amp ?? 0.014 },
    uDeepColor: { value: new THREE.Color(opts.deepColor ?? 0x76c2cf) },
    uShallowColor: { value: new THREE.Color(opts.shallowColor ?? 0xb8e6ec) },
    uFoamColor: { value: new THREE.Color(opts.foamColor ?? 0xf5feff) },
    uShapeMode: { value: shapeMode },
    uSeed: { value: opts.seed ?? 1.6 },
    uCurveAmp: { value: opts.curveAmp ?? 0.24 },
    uRiverWidth: { value: opts.riverWidth ?? 0.56 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.noShadow = true;
  const update = (t) => { uniforms.uTime.value = t; };
  update(1.2);
  return { mesh, update };
}

// ------------------------------------------------------------
// 6B. 有机多层次手工剪纸地形底座（彻底淘汰呆板四方形平板草地/海面！）
// 返回 THREE.Group（自动含 2–3 层柔和波浪/折纸阶梯等高线 + 轻倒角纸边）
// ------------------------------------------------------------
export function buildOrganicPapercraftBase(rx, rz, baseColor, opts = {}) {
  const g = new THREE.Group();
  const layers = opts.layers ?? 2;
  const layerH = opts.layerH ?? 0.055;
  const ptsCount = opts.segments ?? 26;
  const lobeAmp = opts.lobeAmp ?? 0.095;
  const seed = opts.seed ?? 1.4;
  const stepColors = opts.stepColors || null;

  const baseCol = new THREE.Color(baseColor);
  for (let l = 0; l < layers; l++) {
    const shrink = 1.0 - l * (opts.layerShrink ?? 0.14);
    const shape = new THREE.Shape();
    for (let i = 0; i <= ptsCount; i++) {
      const a = (i / ptsCount) * Math.PI * 2;
      const w1 = Math.sin(a * 3.0 + seed + l * 0.7) * lobeAmp;
      const w2 = Math.cos(a * 5.0 - seed * 1.3 + l * 1.1) * (lobeAmp * 0.55);
      const w3 = Math.sin(a * 2.0 + seed * 0.4) * (lobeAmp * 0.45);
      const rad = shrink * (1.0 + w1 + w2 + w3);
      const x = Math.cos(a) * rx * rad;
      const y = Math.sin(a) * rz * rad;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: layerH,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.018,
      bevelSegments: 1
    });
    geo.rotateX(Math.PI / 2);

    let colHex = baseColor;
    if (stepColors && stepColors[l] != null) {
      colHex = stepColors[l];
    } else if (l > 0) {
      const c = baseCol.clone().offsetHSL(0.01 * l, 0.02 * l, 0.045 * l);
      colHex = c.getHex();
    }
    const mesh = new THREE.Mesh(geo, craftPaperMat(colHex, { roughness: opts.roughness ?? 0.86 }));
    mesh.position.y = (l + 1) * layerH;
    mesh.receiveShadow = true;
    mesh.castShadow = l > 0;
    g.add(mesh);
  }
  return g;
}

// ------------------------------------------------------------
// 7. X-Designer GLSL 真实丝绸极光帷幕着色器（多层垂坠光柱 + 柔风飘舞 + 翠绿→天青→紫罗兰渐变）
// ------------------------------------------------------------
const AURORA_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // 丝绸光幕随磁风轻盈起伏波浪
    float wave1 = sin(uv.x * 7.5 + uTime * 1.15 + uPhase) * 0.16;
    float wave2 = cos(uv.x * 13.0 - uTime * 0.85 + uPhase * 1.6) * 0.08;
    float topDrift = uv.y * 0.14 * sin(uv.x * 5.0 - uTime * 0.9 + uPhase);
    pos.z += (wave1 + wave2) * (0.45 + uv.y * 0.85);
    pos.x += topDrift;
    pos.y += sin(uv.x * 4.5 + uTime * 0.7 + uPhase) * 0.07;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uColorBot;
  uniform vec3 uColorMid;
  uniform vec3 uColorTop;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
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
    // 细腻纵向垂直极光射线光柱（真实北极光标志性光帘条纹！）
    float ray1 = sin(vUv.x * 42.0 + uTime * 1.8 + uPhase + noise(vec2(vUv.x * 6.0, uTime * 0.35)) * 4.0) * 0.5 + 0.5;
    float ray2 = sin(vUv.x * 74.0 - uTime * 1.3 + uPhase * 2.1) * 0.5 + 0.5;
    float curtain = pow(ray1 * 0.65 + ray2 * 0.35, 1.45);
    float shimmer = 0.68 + 0.32 * noise(vec2(vUv.x * 10.0 - uTime * 0.55, vUv.y * 2.5 - uTime * 0.4));

    // 下亮上柔的垂直极光能量衰减（底部翡翠高亮边缘，向上渐隐入紫罗兰夜空）
    float vFadeBot = smoothstep(0.0, 0.18, vUv.y);
    float vFadeTop = pow(smoothstep(1.0, 0.06, vUv.y), 1.35);
    float hFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

    vec3 col = mix(uColorBot, uColorMid, smoothstep(0.12, 0.55, vUv.y));
    col = mix(col, uColorTop, smoothstep(0.48, 0.92, vUv.y));
    // 底部极光能量亮缘强化
    col += uColorBot * smoothstep(0.32, 0.08, vUv.y) * 0.32 * ray1;

    float alpha = clamp((0.36 + curtain * 0.64) * shimmer * vFadeBot * vFadeTop * hFade * 0.92, 0.0, 0.90);
    gl_FragColor = vec4(col * 1.12, alpha);
  }
`;

export function createAuroraCurtain(opts = {}) {
  const group = new THREE.Group();
  const layers = opts.layers ?? [
    { pts: [[-1.92, 1.05, -0.58], [-0.96, 1.32, -0.82], [0.02, 1.42, -0.90], [0.98, 1.24, -0.74], [1.88, 1.06, -0.46]], h: 0.96, phase: 0.2, bot: 0x38e4a8, mid: 0x48c8e8, top: 0x8d62d8 },
    { pts: [[-1.68, 1.18, -0.42], [-0.72, 1.48, -0.66], [0.24, 1.56, -0.74], [1.14, 1.40, -0.56], [1.74, 1.22, -0.34]], h: 0.88, phase: 2.4, bot: 0x56f0bc, mid: 0x62b8f0, top: 0xa674e4 },
    { pts: [[-1.38, 1.26, -0.72], [-0.46, 1.58, -0.96], [0.42, 1.62, -0.98], [1.34, 1.36, -0.72]], h: 0.82, phase: 4.5, bot: 0x4ae0c0, mid: 0x8678e8, top: 0xc27ce6 }
  ];

  const uniformsList = [];
  layers.forEach((ly, li) => {
    const curve = new THREE.CatmullRomCurve3(ly.pts.map(v => new THREE.Vector3(...v)));
    const segU = 44, segV = 10;
    const verts = [], uvs = [], indices = [];
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const pt = curve.getPoint(u);
        verts.push(pt.x, pt.y + v * ly.h, pt.z);
        uvs.push(u, v);
      }
    }
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * (segU + 1) + iu;
        const b = a + 1;
        const c = a + (segU + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const uniforms = {
      uTime: { value: 0 },
      uPhase: { value: ly.phase },
      uColorBot: { value: new THREE.Color(ly.bot) },
      uColorMid: { value: new THREE.Color(ly.mid) },
      uColorTop: { value: new THREE.Color(ly.top) }
    };
    uniformsList.push(uniforms);

    const mat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERT,
      fragmentShader: AURORA_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 3 + li;
    m.userData.noShadow = true;
    group.add(m);
  });

  const update = (t) => {
    for (let i = 0; i < uniformsList.length; i++) uniformsList[i].uTime.value = t;
  };
  update(1.4);
  return { group, update };
}

// ------------------------------------------------------------
// 8. 一眼可辨识高精小动物与人物雕塑构件（双峰骆驼 / 威尼斯船夫贡多拉 / 北欧驯鹿 / 零倒刺雏菊）
// ------------------------------------------------------------

// 零倒刺圆润花瓣白雏菊（彻底替换尖刺锥体花瓣！）
export function buildRoundedDaisy(scale = 1) {
  const g = new THREE.Group();
  const leafDark = craftPaperMat(0x68aa88, { roughness: 0.78 });
  const leafLight = craftPaperMat(0x82c2a0, { roughness: 0.76 });
  const creamMat = craftPaperMat(0xfffdf6, { roughness: 0.70 });
  const pollenMat = craftPaperMat(0xf8cf48, { roughness: 0.62 });

  // 底部圆润托叶
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), leafDark)).position.set(0, 0.04, 0);
  g.children[0].scale.set(1.2, 0.25, 1.2);

  // 柔弯花茎
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(-0.07, 0.56, 0.04),
    new THREE.Vector3(0.02, 1.06, 0.08)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 12, 0.044, 8, false), leafDark));

  // 两片圆润椭圆形绿叶（绝对无尖刺！）
  [-1, 1].forEach(side => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), leafLight);
    lf.scale.set(1.55, 0.22, 0.65);
    lf.position.set(side * 0.24, 0.44, 0.04);
    lf.rotation.set(0.18, side * 0.25, -side * 0.42);
    g.add(lf);
  });

  // 圆润 14 瓣雏菊花头（丝滑椭圆球花瓣 + 饱满鹅黄绒芯）
  const head = new THREE.Group();
  head.position.set(0.02, 1.10, 0.10);
  head.rotation.x = 0.50;
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 10), pollenMat);
  center.scale.set(1, 0.56, 1);
  head.add(center);
  const petGeo = new THREE.SphereGeometry(0.11, 10, 8);
  for (let p = 0; p < 14; p++) {
    const a = (p / 14) * Math.PI * 2;
    const pet = new THREE.Mesh(petGeo, creamMat);
    pet.scale.set(0.68, 0.24, 2.05);
    pet.position.set(Math.sin(a) * 0.34, -0.015 + (p % 2) * 0.014, Math.cos(a) * 0.34);
    pet.rotation.y = a;
    head.add(pet);
  }
  g.add(head);
  g.scale.setScalar(scale);
  return g;
}

// 一眼可辨识雕塑级丝路双峰骆驼（S型长颈 + 圆润双峰 + 朱红金边绒毯 + 铜铃铛 + 四条关节长腿）
export function buildSculptedCamel(scale = 1) {
  const g = new THREE.Group();
  const sand    = craftPaperMat(0xd4a46a, { roughness: 0.80 });
  const sandDk  = craftPaperMat(0xb8864e, { roughness: 0.82 });
  const sandLt  = craftPaperMat(0xe6be8a, { roughness: 0.78 });
  const hoofMat = craftPaperMat(0x6b4e38, { roughness: 0.85 });
  const redMat  = craftPaperMat(0xc8443c, { roughness: 0.74 });
  const goldMat = craftPaperMat(0xe8be54, { roughness: 0.38, metalness: 0.32 });
  const eyeMat  = craftPaperMat(0x3a2a20, { roughness: 0.35 });

  // 1. 饱满圆润躯干
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), sand);
  torso.scale.set(1.52, 0.92, 0.78);
  torso.position.set(0, 0.54, 0);
  g.add(torso);

  // 2. 清晰挺拔的两个圆润驼峰（双峰轮廓一眼认出！）
  const hump1 = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), sandDk);
  hump1.scale.set(0.95, 1.32, 0.84);
  hump1.position.set(-0.13, 0.78, 0);
  const hump2 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), sandDk);
  hump2.scale.set(0.95, 1.24, 0.82);
  hump2.position.set(0.15, 0.76, 0);
  g.add(hump1, hump2);

  // 3. 华丽丝路红金锦缎驼鞍毯 + 金流苏边（贴合驼身不遮挡双峰！）
  const blanket = buildBeveledBlock(0.36, 0.16, 0.42, 0xc8443c, { bevel: 0.022 });
  blanket.position.set(0.01, 0.61, 0);
  const goldTrim = buildBeveledBlock(0.38, 0.045, 0.44, 0xe8be54, { bevel: 0.010 });
  goldTrim.position.set(0.01, 0.52, 0);
  g.add(blanket, goldTrim);

  // 4. 优雅下弯再昂起的 S 型骆驼长颈（真实骆驼标志性轮廓！）
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.30, 0.54, 0),
    new THREE.Vector3(-0.44, 0.50, 0),
    new THREE.Vector3(-0.52, 0.72, 0),
    new THREE.Vector3(-0.56, 0.90, 0)
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.072, 10, false), sand);
  g.add(neck);
  // 颈下金色驼铃铛！
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), goldMat);
  bell.position.set(-0.46, 0.43, 0);
  g.add(bell);

  // 5. 精致骆驼头部（长吻 + 垂唇 + 小圆耳 + 黑眸）
  const head = new THREE.Group();
  head.position.set(-0.62, 0.92, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), sand);
  skull.scale.set(1.25, 0.92, 0.84);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), sandLt);
  muzzle.scale.set(1.42, 0.76, 0.72);
  muzzle.position.set(-0.12, -0.025, 0);
  head.add(skull, muzzle);
  [-0.065, 0.065].forEach(ez => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), sandDk);
    ear.scale.set(0.7, 1.3, 0.5); ear.position.set(0.05, 0.085, ez);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 6), eyeMat);
    eye.position.set(-0.04, 0.025, ez * 1.05);
    head.add(ear, eye);
  });
  g.add(head);

  // 6. 四条修长关节骆驼腿 + 宽厚软蹄垫 + 尾毛
  [[-0.24, -0.10], [-0.24, 0.10], [0.24, -0.10], [0.24, 0.10]].forEach(([lx, lz]) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.28, 8), sandDk);
    upper.position.set(lx, 0.34, lz);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), sand);
    knee.position.set(lx, 0.21, lz);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.22, 8), sand);
    lower.position.set(lx, 0.11, lz);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.036, 8), hoofMat);
    hoof.position.set(lx, 0.018, lz);
    g.add(upper, knee, lower, hoof);
  });
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.22, 6), sandDk);
  tail.position.set(0.38, 0.44, 0); tail.rotation.z = 0.35;
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 6), hoofMat);
  tuft.position.set(0.42, 0.33, 0);
  g.add(tail, tuft);

  g.scale.setScalar(scale);
  return g;
}

// 一眼可辨识威尼斯贡多拉 + 海魂衫草帽船夫（可划桨动画！）
export function buildGondolaWithGondolier(scale = 1) {
  const g = new THREE.Group();
  const hullMat  = craftPaperMat(0x3a322d, { roughness: 0.44 }); // 深胡桃木（零纯黑）
  const goldMat  = craftPaperMat(0xe2b858, { roughness: 0.36, metalness: 0.38 });
  const redVelv  = craftPaperMat(0xc84642, { roughness: 0.72 });
  const whiteMat = craftPaperMat(0xfffdf8, { roughness: 0.76 });
  const navyMat  = craftPaperMat(0x365884, { roughness: 0.78 });
  const skinMat  = craftPaperMat(0xf5cfb4, { roughness: 0.74 });
  const strawMat = craftPaperMat(0xebd08c, { roughness: 0.80 });

  // 优雅新月形船体
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.76, 0.26, 0),
    new THREE.Vector3(-0.42, 0.04, 0),
    new THREE.Vector3(0.42, 0.04, 0),
    new THREE.Vector3(0.78, 0.30, 0)
  ]);
  const hull = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.13, 10, false), hullMat);
  hull.scale.set(1, 0.82, 1.38);
  g.add(hull);
  // 镀金船首 Ferro 饰件 + 红色丝绒扶手软座
  const ferro = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.026), goldMat);
  ferro.position.set(0.80, 0.40, 0); ferro.rotation.z = -0.22;
  g.add(ferro);
  const seat = buildBeveledBlock(0.38, 0.09, 0.26, 0xc84642, { bevel: 0.018 });
  seat.position.set(0.08, 0.15, 0);
  const backSeat = buildBeveledBlock(0.11, 0.18, 0.26, 0xe2b858, { bevel: 0.016 });
  backSeat.position.set(0.24, 0.20, 0);
  g.add(seat, backSeat);

  // 船尾站立的威尼斯海魂衫草帽船夫（100% 一眼可认！）
  const man = new THREE.Group();
  man.position.set(-0.38, 0.12, 0);
  // 双腿深蓝裤子
  [-0.042, 0.042].forEach(lz => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 0.22, 8), navyMat);
    leg.position.set(0, 0.11, lz); man.add(leg);
  });
  // 蓝白条纹海魂衫躯干
  for (let s = 0; s < 4; s++) {
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.074, 0.055, 10), s % 2 === 0 ? whiteMat : navyMat);
    stripe.position.set(0, 0.24 + s * 0.055, 0);
    man.add(stripe);
  }
  // 红色船夫丝巾
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12), redVelv);
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.44; man.add(scarf);
  // 微笑圆脸 + 经典红丝带草帽
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), skinMat);
  head.position.set(0, 0.52, 0); man.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14), strawMat);
  brim.position.set(0, 0.585, 0); man.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.072, 14), strawMat);
  crown.position.set(0, 0.625, 0); man.add(crown);
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.022, 14), redVelv);
  ribbon.position.set(0, 0.602, 0); man.add(ribbon);
  // 握桨双臂 + 划动木长桨
  [-0.085, 0.085].forEach(az => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.18, 7), whiteMat);
    arm.position.set(0.05, 0.36, az); arm.rotation.z = -0.65; arm.rotation.x = az * 2.2;
    man.add(arm);
  });
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 1.05, 7), craftPaperMat(0xc49458));
  oar.position.set(0.06, 0.20, 0.18);
  oar.rotation.set(0.58, 0, -0.35);
  man.add(oar);
  g.add(man);

  g.scale.setScalar(scale);
  g.userData.oar = oar;
  return g;
}

// 一眼可辨识雕塑级北欧雪白驯鹿（优雅分叉鹿角 + 圆润躯干与细长鹿腿 + 暖棕眸鼻）
export function buildSculptedReindeer(scale = 1) {
  const g = new THREE.Group();
  const coat   = craftPaperMat(0xf4ece0, { roughness: 0.78 });
  const shade  = craftPaperMat(0xdfd2be, { roughness: 0.80 });
  const mane   = craftPaperMat(0xfffaf2, { roughness: 0.84 });
  const antler = craftPaperMat(0x8e6644, { roughness: 0.82 });
  const hoof   = craftPaperMat(0x5c4636, { roughness: 0.85 });

  // 圆润身躯与蓬松胸毛
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), coat);
  body.scale.set(1.48, 0.88, 0.76); body.position.set(0, 0.54, 0);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mane);
  chest.position.set(-0.22, 0.58, 0);
  g.add(body, chest);

  // 优雅昂起鹿颈 + 柔和鹿首吻部 + 双耳 + 暖棕鼻尖眸子
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.105, 0.38, 10), shade);
  neck.position.set(-0.26, 0.76, 0); neck.rotation.z = 0.28;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8), coat);
  head.scale.set(1.48, 0.84, 0.78); head.position.set(-0.38, 0.96, 0); head.rotation.z = 0.20;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.030, 8, 6), hoof);
  nose.position.set(-0.53, 0.93, 0);
  g.add(neck, head, nose);

  [-0.065, 0.065].forEach(az => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 6), hoof);
    eye.position.set(-0.42, 0.98, az * 1.15);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 6), shade);
    ear.scale.set(0.6, 1.4, 0.45); ear.position.set(-0.30, 1.04, az * 1.45); ear.rotation.x = az * 4.5;
    // 主分叉鹿角 + 2 支优雅枝桠
    const mainA = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.020, 0.44, 7), antler);
    mainA.position.set(-0.31, 1.22, az * 1.9); mainA.rotation.set(az * 3.8, 0, -0.25);
    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.014, 0.22, 6), antler);
    tine1.position.set(-0.38, 1.26, az * 2.3); tine1.rotation.set(az * 2.5, 0, 0.65);
    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.18, 6), antler);
    tine2.position.set(-0.26, 1.36, az * 2.5); tine2.rotation.set(az * 2.0, 0, 0.28);
    g.add(eye, ear, mainA, tine1, tine2);
  });

  // 4 条修长驯鹿腿与小尾
  [[-0.20, -0.08], [-0.20, 0.08], [0.20, -0.08], [0.20, 0.08]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.46, 8), shade);
    leg.position.set(lx, 0.25, lz);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.04, 8), hoof);
    hf.position.set(lx, 0.02, lz);
    g.add(leg, hf);
  });
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), mane);
  tail.position.set(0.30, 0.58, 0);
  g.add(tail);

  g.scale.setScalar(scale);
  return g;
}

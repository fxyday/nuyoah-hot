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

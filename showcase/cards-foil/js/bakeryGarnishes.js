// ============================================================
// BAKERY GARNISHES 3D · 真实烘焙级 3D 奶油裱花、鲜果与手工装饰构件库
// 严守 C.R.A.F.T. 零尖刺毛刺原则：全部采用平滑曲面、星形裱花嘴螺旋曲面、
// 真实水果切面贴图与有机弯曲导管，1:1 复刻真实外卖爆款蛋糕质感
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { createFruitCutTexture, createFruitBumpTexture } from './bakeryTextures.js';

export function sMat(color, opts = {}) {
  if (opts.clearcoat) {
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: opts.roughness ?? 0.22,
      metalness: opts.metalness ?? 0.02,
      clearcoat: opts.clearcoat,
      clearcoatRoughness: opts.clearcoatRoughness ?? 0.10,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide
    });
  }
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.48,
    metalness: opts.metalness ?? 0.02,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

// Shared high-realism PBR fruit materials (with clearcoat wet glaze & bump maps!)
let _fruitMats = null;
function getFruitMats() {
  if (_fruitMats) return _fruitMats;
  _fruitMats = {
    strawberrySkin: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('strawberry_skin'),
      bumpMap: createFruitBumpTexture('strawberry_skin'),
      bumpScale: 0.014,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.09
    }),
    strawberryCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('strawberry'),
      roughness: 0.22,
      metalness: 0.0,
      clearcoat: 0.88,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide
    }),
    mangoFlesh: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('mango_flesh'),
      bumpMap: createFruitBumpTexture('mango_flesh'),
      bumpScale: 0.009,
      roughness: 0.20,
      metalness: 0.02,
      clearcoat: 0.94,
      clearcoatRoughness: 0.10
    }),
    muscatCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('muscat_cut'),
      roughness: 0.18,
      clearcoat: 0.94,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide
    }),
    muscatSkin: new THREE.MeshPhysicalMaterial({
      color: 0x8BC344,
      roughness: 0.16,
      clearcoat: 0.96,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.93
    }),
    blueberrySkin: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('blueberry_skin'),
      roughness: 0.46,
      metalness: 0.02
    }),
    figCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('fig'),
      roughness: 0.24,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide
    }),
    orangeCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('orange'),
      roughness: 0.20,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      side: THREE.DoubleSide
    }),
    grapefruitCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('grapefruit'),
      roughness: 0.20,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      side: THREE.DoubleSide
    }),
    melonGreen: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('melon_green'),
      bumpMap: createFruitBumpTexture('melon'),
      bumpScale: 0.008,
      roughness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.10
    }),
    melonOrange: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('melon_orange'),
      bumpMap: createFruitBumpTexture('melon'),
      bumpScale: 0.008,
      roughness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.10
    }),
    torchedMeringue: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('torched_meringue'),
      roughness: 0.34,
      clearcoat: 0.22
    }),
    peachSlice: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('peach_slice'),
      roughness: 0.22,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10
    }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x3E7B32, roughness: 0.48, side: THREE.DoubleSide })
  };
  return _fruitMats;
}

// 1. Plump French 1M star-tip fluted piped buttercream rosette (10 crisp rounded flutes + UVs for torched meringue!)
function makeFlutedRosetteGeo() {
  const segsU = 40;
  const segsV = 16;
  const positions = [];
  const uvs = [];
  const indices = [];
  const flutes = 10;
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0 = base, 1 = soft curl tip
    const y = v * 0.15;
    // Fuller creamy base belly tapering smoothly to a gentle piping tip
    const baseR = Math.pow(1 - v * 0.96, 0.58) * 0.095 * (1 + 0.10 * Math.sin(v * Math.PI));
    const twist = v * 2.15;
    const fluteAmp = (1 - v * 0.62) * 0.22;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = (iu / segsU) * Math.PI * 2;
      const r = baseR * (1 + fluteAmp * Math.cos(flutes * u + twist));
      const tipBend = v * v * 0.016;
      positions.push(Math.cos(u) * r + tipBend, y, Math.sin(u) * r);
      uvs.push(iu / segsU, 1 - v); // v=1 (tip) -> UV.y=0 (top of canvas), v=0 (base) -> UV.y=1
    }
  }
  const stride = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const rosetteGeoShared = makeFlutedRosetteGeo();

export function addPipedRosette(grp, x, y, z, col = 0xFFFBF2, sc = 1) {
  const m = new THREE.Mesh(rosetteGeoShared, sMat(col, { roughness: 0.36, clearcoat: 0.12, clearcoatRoughness: 0.35 }));
  m.position.set(x, y, z);
  m.scale.setScalar(sc);
  m.rotation.y = (x * 7 + z * 11) % (Math.PI * 2);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

// Flame-torched meringue peak with seamless white-to-caramel vertical gradient (No.29!)
export function addTorchedMeringuePeak(grp, x, y, z, sc = 1.25) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(rosetteGeoShared, mats.torchedMeringue);
  m.position.set(x, y, z);
  m.scale.set(sc * 0.95, sc * 1.28, sc * 0.95);
  m.rotation.y = (x * 9 + z * 13) % (Math.PI * 2);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function addPipedRosetteRing(grp, r, y, count = 14, col = 0xFFFBF2, sc = 1.0) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    addPipedRosette(grp, Math.cos(a) * r, y, Math.sin(a) * r, col, sc);
  }
}

export function addShellBorder(grp, r, y, count = 24, col = 0xFFFBF2, sc = 0.68) {
  const mat = sMat(col, { roughness: 0.42 });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(rosetteGeoShared, mat);
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    m.scale.set(sc * 0.9, sc * 0.85, sc * 1.05);
    m.rotation.set(0.35, -a + Math.PI * 0.5, 0.25);
    m.castShadow = true;
    grp.add(m);
  }
}

// 2. Smooth glossy ganache / caramel / berry drip skirt
export function addGanacheDripSkirt(grp, r, yTop, height = 0.42, col = 0x2F1810, opts = {}) {
  const mat = sMat(col, { roughness: opts.roughness ?? 0.16, metalness: opts.metalness ?? 0.08 });
  // Smooth glossy top glaze cap
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.012, r * 1.012, 0.026, 48), mat);
  topCap.position.y = yTop + 0.011;
  topCap.receiveShadow = true;
  grp.add(topCap);

  // Rounded shoulder bevel ring
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 1.002, 0.022, 10, 48), mat);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = yTop + 0.005;
  grp.add(lip);

  // Organic vertical drips hugging the cylinder side
  const dripCount = opts.count || 20;
  for (let i = 0; i < dripCount; i++) {
    const a = (i / dripCount) * Math.PI * 2 + (Math.sin(i * 3.7) * 0.06);
    const len = height * (0.34 + 0.66 * (0.5 + 0.5 * Math.sin(i * 2.35 + 0.7)));
    const w = 0.036 + (i % 3) * 0.009;
    const colGeo = new THREE.CylinderGeometry(w * 0.88, w * 0.78, len, 10);
    const drip = new THREE.Mesh(colGeo, mat);
    const dr = r + 0.008;
    drip.position.set(Math.cos(a) * dr, yTop - len * 0.5 + 0.005, Math.sin(a) * dr);
    grp.add(drip);

    const drop = new THREE.Mesh(new THREE.SphereGeometry(w * 1.05, 10, 8), mat);
    drop.scale.set(1, 1.25, 0.75);
    drop.position.set(Math.cos(a) * dr, yTop - len, Math.sin(a) * dr);
    grp.add(drop);
  }
}

// 3. C.R.A.F.T. Watertight photorealistic whole & halved strawberries + 3D side-wall strawberry slices!
function makeStrawberryGeo(phiLength = Math.PI * 2, phiStart = 0, isHalf = false) {
  const pts = [];
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = shoulder/base near calyx, 1 = plump pointed apex
    const y = t * 0.205;
    const r = Math.sin(Math.pow(t, 0.56) * Math.PI) * 0.104 * (1.10 - t * 0.44);
    pts.push(new THREE.Vector2(Math.max(0.0015, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 26, phiStart, phiLength);
  // Subtle organic lobing ONLY on whole berries (keep cut seam 100% flush & watertight on halves!)
  if (!isHalf) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const a = Math.atan2(vz, vx);
      const r = Math.hypot(vx, vz);
      if (r > 0.005) {
        const lobe = 1 + 0.04 * Math.sin(a * 3 + vy * 8) + 0.02 * Math.cos(a * 5);
        pos.setX(i, vx * lobe);
        pos.setZ(i, vz * lobe);
      }
    }
    geo.computeVertexNormals();
  }
  return geo;
}

function makeStrawberryHalfFaceGeo() {
  // Exact conical heart cross-section matching makeStrawberryGeo edge-to-edge on Z=0!
  const shape = new THREE.Shape();
  const segs = 22;
  shape.moveTo(0, 0.001);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * 0.205;
    const r = Math.sin(Math.pow(t, 0.56) * Math.PI) * 0.104 * (1.10 - t * 0.44);
    shape.lineTo(r, y);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const y = t * 0.205;
    const r = Math.sin(Math.pow(t, 0.56) * Math.PI) * 0.104 * (1.10 - t * 0.44);
    shape.lineTo(-r, y);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / 0.21) + 0.5;
    const v = 1 - (pos.getY(i) / 0.21);
    uvs.push(THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function makeCalyxLeafGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.019, 0.024, 0.008, 0.056);
  s.lineTo(0, 0.072);
  s.lineTo(-0.008, 0.056);
  s.quadraticCurveTo(-0.019, 0.024, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    pos.setZ(i, Math.pow(py / 0.072, 1.6) * 0.024);
  }
  geo.computeVertexNormals();
  return geo;
}

const strawberryGeoShared = makeStrawberryGeo(Math.PI * 2, 0, false);
// CRITICAL MATH: LatheGeometry uses x = r*sin(phi), z = r*cos(phi).
// phiStart = PI/2, phiLength = PI -> phi in [90°, 270°] -> x in [-r, +r], z in [-r, 0]!
// Flat cut seam lies 100% FLUSH on Z = 0, rounded back bulges solidly into -Z!
const strawberryHalfShellGeo = makeStrawberryGeo(Math.PI, Math.PI * 0.5, true);
const strawberryHalfFaceGeo = makeStrawberryHalfFaceGeo();
const calyxLeafGeoShared = makeCalyxLeafGeo();

export function addStrawberryWhole(grp, x, y, z, sc = 1, tiltX = 0.18, rotY = 0) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tiltX, rotY, 0);
  g.scale.setScalar(sc);

  const body = new THREE.Mesh(strawberryGeoShared, mats.strawberrySkin);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Sculpted 7-petal arched green calyx crown hugging the strawberry shoulder
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.12;
    const lf = new THREE.Mesh(calyxLeafGeoShared, mats.leafGreen);
    lf.position.set(0, 0.012, 0);
    lf.rotation.set(1.22 + (i % 2) * 0.18, a, 0);
    g.add(lf);
  }
  grp.add(g);
  return g;
}

export function addStrawberryHalf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.28) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);

  // 100% WATERTIGHT conical half-strawberry shell (bulges cleanly in -Z, seam flush at Z=0!)
  const shell = new THREE.Mesh(strawberryHalfShellGeo, mats.strawberrySkin);
  shell.scale.set(1, 1, 0.92);
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // Matching heart-tapered juicy cut cross-section cap sealing Z=0 completely!
  const face = new THREE.Mesh(strawberryHalfFaceGeo, mats.strawberryCut);
  face.position.z = 0.0005;
  g.add(face);

  // 4 delicate upturned green sepals hugging the rounded back shoulder
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.65 + (i / 3) * (Math.PI * 0.70);
    const lf = new THREE.Mesh(calyxLeafGeoShared, mats.leafGreen);
    lf.scale.setScalar(0.88);
    lf.position.set(0, 0.012, -0.008);
    lf.rotation.set(1.25, a, 0);
    g.add(lf);
  }
  grp.add(g);
  return g;
}

// 3b. Sculpted 3D Side-Wall Strawberry Slice (pressed around Fraisier, Strawberry Cream & Napoleon sides!)
export function addStrawberrySideSlice(grp, x, y, z, rotY = 0, sc = 1.0) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.set(sc * 1.05, sc * 1.05, sc * 0.34);

  // Thin plump berry backing + outward-facing glossy marbled heart cross-section!
  const back = new THREE.Mesh(strawberryHalfShellGeo, mats.strawberrySkin);
  back.position.y = -0.10;
  g.add(back);

  const face = new THREE.Mesh(strawberryHalfFaceGeo, mats.strawberryCut);
  face.position.set(0, -0.10, 0.001);
  g.add(face);
  grp.add(g);
  return g;
}

// 4. C.R.A.F.T. Heart-dimpled glossy Bing cherry with curved tapered woody stem
function makeCherryGeo() {
  const pts = [];
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    // Subtle top stem cavity indentation + plump heart-curve bottom
    const ang = t * Math.PI;
    const r = Math.sin(ang) * 0.076 * (1 + 0.08 * Math.sin(ang * 2));
    let y = (1 - Math.cos(ang)) * 0.068;
    if (t > 0.85) y -= (t - 0.85) * 0.08; // authentic sunken stem dimple!
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 22);
  // Subtle cherry cleft suture line along front
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vz = pos.getZ(i);
    const a = Math.atan2(vz, vx);
    const cleft = 1 - 0.065 * Math.exp(-Math.pow(a - Math.PI / 2, 2) * 10);
    pos.setX(i, vx * cleft);
    pos.setZ(i, vz * cleft);
  }
  geo.computeVertexNormals();
  return geo;
}
const cherryGeoShared = makeCherryGeo();

export function addCherry(grp, x, y, z, sc = 1, dark = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);

  const col = dark ? 0x6E0A1C : 0xCC1624;
  const berry = new THREE.Mesh(
    cherryGeoShared,
    sMat(col, { roughness: 0.09, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.05 })
  );
  berry.castShadow = true;
  g.add(berry);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.115, 0),
    new THREE.Vector3(0.015, 0.22, 0.01),
    new THREE.Vector3(0.062, 0.34, 0.025)
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.006, 7, false), sMat(0x4E6E34, { roughness: 0.52 }));
  g.add(stem);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), sMat(0x5E7A3E, { roughness: 0.6 }));
  tip.position.set(0.062, 0.34, 0.025);
  g.add(tip);

  grp.add(g);
  return g;
}

// 5. C.R.A.F.T. Beveled organic hand-diced juicy mango chunk & curved crescent mango petal slice (ZERO sharp boxes!)
function makeOrganicMangoChunkGeo() {
  const geo = new THREE.BoxGeometry(1, 0.78, 0.96, 6, 5, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // Crisp hand-diced beveled mango chunk (p=6.8 keeps appetizing diced silhouette with soft wet beveled edges!)
    const nx = x * 2, ny = y / 0.39, nz = z / 0.48;
    const len = Math.pow(Math.pow(Math.abs(nx), 6.8) + Math.pow(Math.abs(ny), 6.8) + Math.pow(Math.abs(nz), 6.8), 1 / 6.8);
    if (len > 0.001) {
      const pull = Math.min(1, 0.96 / len);
      x *= pull; y *= pull; z *= pull;
    }
    // Subtle hand-cut knife taper & organic surface ripple
    const taper = 1 - y * 0.14;
    const wave = 1 + 0.035 * Math.sin(x * 7 + z * 5) + 0.025 * Math.cos(y * 8);
    pos.setXYZ(i, x * taper * wave, y * wave, z * taper * wave);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeMangoCrescentGeo() {
  const s = new THREE.Shape();
  s.moveTo(-0.065, -0.14);
  s.quadraticCurveTo(0.055, -0.05, 0.058, 0.04);
  s.quadraticCurveTo(0.045, 0.13, -0.045, 0.15);
  s.quadraticCurveTo(-0.015, 0.04, -0.065, -0.14);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 3
  });
  geo.center();
  return geo;
}

const mangoChunkGeoShared = makeOrganicMangoChunkGeo();
const mangoCrescentGeoShared = makeMangoCrescentGeo();

export function addMangoCube(grp, x, y, z, sz = 0.135, rx = 0.1, ry = 0.4, rz = 0.08) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(mangoChunkGeoShared, mats.mangoFlesh);
  // Subtle organic size variation per chunk so pile feels freshly hand-diced!
  const v1 = 0.92 + ((Math.abs(x * 17 + z * 23) % 1) * 0.22);
  const v2 = 0.88 + ((Math.abs(x * 11 - z * 19) % 1) * 0.22);
  m.scale.set(sz * v1, sz * 0.96, sz * v2);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function addMangoSlice(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(mangoCrescentGeoShared, mats.mangoFlesh);
  m.scale.setScalar(sc * 1.05);
  m.position.set(x, y, z);
  m.rotation.set(0.08, rotY, 0.22);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 6. C.R.A.F.T. Translucent Shine Muscat emerald grape half & whole jewel with marbled flesh texture
export function addShineMuscatHalf(grp, x, y, z, sc = 1, rotY = 0, tilt = -0.68) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);

  // Watertight plump translucent grape dome (phi in [PI, 2*PI] -> Z <= 0, flush seam at Z = 0!)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 16, Math.PI, Math.PI), mats.muscatSkin);
  dome.scale.set(0.95, 1.22, 0.74);
  dome.castShadow = true;
  g.add(dome);

  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.087, 22), mats.muscatCut);
  cut.scale.set(0.95, 1.22, 1);
  cut.position.z = 0.0012;
  g.add(cut);
  grp.add(g);
  return g;
}

export function addShineMuscatWhole(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 16), mats.muscatSkin);
  m.scale.set(0.94 * sc, 1.18 * sc, 0.94 * sc);
  m.position.set(x, y + 0.075 * sc, z);
  m.rotation.set(0.32, rotY, 0.18);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 7. C.R.A.F.T. Oblate bloom-frosted blueberry with 5-point star calyx crown
export function addBlueberry(grp, x, y, z, sc = 1) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 12), mats.blueberrySkin);
  b.scale.set(1.08, 0.86, 1.08);
  b.position.y = 0.048;
  b.castShadow = true;
  g.add(b);
  const crownMat = sMat(0x232C4A, { roughness: 0.65 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.016, 4), crownMat);
    tooth.position.set(Math.cos(a) * 0.016, 0.095, Math.sin(a) * 0.016);
    tooth.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    g.add(tooth);
  }
  grp.add(g);
  return g;
}

// 8. Clustered smooth ruby raspberry (26 juicy plump drupelets)
export function addRaspberry(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const mat = sMat(0xCC1E44, { roughness: 0.26, clearcoat: 0.65, clearcoatRoughness: 0.18 });
  const drupe = new THREE.SphereGeometry(0.025, 10, 8);
  const rings = [
    { y: 0.024, r: 0.046, n: 8 },
    { y: 0.058, r: 0.043, n: 8 },
    { y: 0.090, r: 0.031, n: 6 },
    { y: 0.115, r: 0.015, n: 3 },
    { y: 0.128, r: 0.0,   n: 1 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (i / Math.max(1, rg.n)) * Math.PI * 2 + ri * 0.45;
      const m = new THREE.Mesh(drupe, mat);
      m.position.set(Math.cos(a) * rg.r, rg.y, Math.sin(a) * rg.r);
      m.castShadow = true;
      g.add(m);
    }
  });
  grp.add(g);
  return g;
}

// 9. C.R.A.F.T. Watertight Sculpted Teardrop Fresh Purple Fig Wedge (phiStart = PI/2 -> flush on Z=0!)
function makeFigTeardropGeo(phiLength = Math.PI) {
  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = t * 0.23;
    const r = Math.sin(Math.pow(t, 0.58) * Math.PI) * 0.112 * (1.08 - t * 0.56);
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return new THREE.LatheGeometry(pts, 20, Math.PI * 0.5, phiLength);
}
function makeFigFaceGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.001);
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const r = Math.sin(Math.pow(t, 0.58) * Math.PI) * 0.112 * (1.08 - t * 0.56);
    s.lineTo(r, t * 0.23);
  }
  for (let i = 18; i >= 0; i--) {
    const t = i / 18;
    const r = Math.sin(Math.pow(t, 0.58) * Math.PI) * 0.112 * (1.08 - t * 0.56);
    s.lineTo(-r, t * 0.23);
  }
  s.closePath();
  const geo = new THREE.ShapeGeometry(s, 10);
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    uvs.push(THREE.MathUtils.clamp(pos.getX(i) / 0.22 + 0.5, 0, 1), THREE.MathUtils.clamp(1 - pos.getY(i) / 0.23, 0, 1));
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}
const figShellGeoShared = makeFigTeardropGeo(Math.PI);
const figFaceGeoShared = makeFigFaceGeo();

export function addFigWedge(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(0.28, rotY, 0.1);
  g.scale.setScalar(sc);
  const skinMat = sMat(0x5A2A4C, { roughness: 0.42, clearcoat: 0.35 });
  const back = new THREE.Mesh(figShellGeoShared, skinMat);
  back.scale.set(1, 1, 0.90);
  back.castShadow = true;
  g.add(back);
  const face = new THREE.Mesh(figFaceGeoShared, mats.figCut);
  face.position.z = 0.0008;
  g.add(face);
  grp.add(g);
  return g;
}

// 9b. Reclining Lush Curved White-Peach Wedge (No.25 白桃乌龙 — wide overlapping floral fan!)
function makePeachWedgeGeo() {
  const s = new THREE.Shape();
  s.moveTo(-0.13, -0.02);
  s.quadraticCurveTo(0.0, 0.125, 0.13, -0.02);
  s.quadraticCurveTo(0.0, 0.035, -0.13, -0.02);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 4
  });
  geo.center();
  // Lay flat on XZ plane so top broad curved flesh catches light!
  geo.rotateX(-Math.PI / 2);
  // Normalize UVs across crescent width/depth for rosy blush skin -> creamy ivory flesh gradient
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp((pos.getZ(i) + 0.075) / 0.15, 0, 1);
    const v = THREE.MathUtils.clamp((pos.getX(i) + 0.14) / 0.28, 0, 1);
    uvs.push(u, v);
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}
const peachWedgeGeoShared = makePeachWedgeGeo();

export function addPeachSlice(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.28) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(peachWedgeGeoShared, mats.peachSlice);
  m.scale.set(sc * 1.15, sc * 1.0, sc * 1.22);
  m.position.set(x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(tilt, rotY, 0.12);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

// 10. C.R.A.F.T. Translucent Orange / Ruby Grapefruit Wedge with wet vesicles
export function addCitrusSlice(grp, x, y, z, sc = 1, rotY = 0, isGrapefruit = false) {
  const mats = getFruitMats();
  const rindMat = sMat(isGrapefruit ? 0xE87A68 : 0xEE8B14, { roughness: 0.34, clearcoat: 0.5 });
  const faceMat = isGrapefruit ? mats.grapefruitCut : mats.orangeCut;
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.132, 0.026, 22, 1, false, 0, Math.PI),
    [rindMat, faceMat, faceMat]
  );
  m.position.set(x, y, z);
  m.rotation.set(Math.PI / 2 - 0.35, rotY, 0);
  m.scale.setScalar(sc);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 10b. NEW C.R.A.F.T. Gourmet Garnishes for the 6 newly designed bestseller cakes!
// Freshly scooped juicy honeydew/cantaloupe melon sphere (No.39)
export function addMelonBall(grp, x, y, z, r = 0.105, isGreen = true) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), isGreen ? mats.melonGreen : mats.melonOrange);
  m.scale.set(1.03, 0.96, 1.01);
  m.position.set(x, y + r * 0.88, z);
  m.rotation.set(x * 4, z * 5, 0.2);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// Crisp curved toasted golden-edged coconut chip (No.08 生椰拿铁)
export function addToastedCoconutChip(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.3) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0.15);
  g.scale.setScalar(sc);
  const chip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.13, 12, 1, true, 0, Math.PI * 0.72),
    sMat(0xF6E6CC, { roughness: 0.62, side: THREE.DoubleSide })
  );
  chip.scale.set(1, 1, 0.45);
  chip.castShadow = true;
  const edge = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.008, 6, 12, Math.PI * 0.72),
    sMat(0xB87332, { roughness: 0.68 })
  );
  edge.rotation.x = Math.PI / 2;
  edge.position.y = 0.062;
  g.add(chip, edge);
  grp.add(g);
  return g;
}

// Ferrero Rocher crunchy hazelnut praline truffle + fluted gold cup (No.27)
export function addFerreroPraline(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.088, 0.055, 16, 1, true),
    sMat(0xD8A84E, { roughness: 0.30, metalness: 0.65, side: THREE.DoubleSide })
  );
  cup.position.y = 0.028;
  g.add(cup);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.096, 16, 12),
    sMat(0x5E341E, { roughness: 0.32, clearcoat: 0.65 })
  );
  core.position.y = 0.095;
  core.castShadow = true;
  g.add(core);
  // Crunchy chopped roasted hazelnut bumps all around praline shell!
  const nutMat = sMat(0xA86E3C, { roughness: 0.56 });
  const nutGeo = new THREE.DodecahedronGeometry(0.020, 0);
  for (let i = 0; i < 20; i++) {
    const phi = Math.acos(1 - 2 * (i + 0.5) / 20);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const nb = new THREE.Mesh(nutGeo, nutMat);
    nb.position.set(
      Math.sin(phi) * Math.cos(theta) * 0.094,
      0.095 + Math.cos(phi) * 0.094,
      Math.sin(phi) * Math.sin(theta) * 0.094
    );
    g.add(nb);
  }
  grp.add(g);
  return g;
}

// Sculpted glossy Korean balletcore satin ribbon bow with flowing tails (No.44)
export function addSatinBalletBow(grp, x, y, z, rotY = 0, col = 0xEA8FA6, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(sc);
  const ribMat = sMat(col, { roughness: 0.22, metalness: 0.08, clearcoat: 0.55 });

  [-1, 1].forEach(dir => {
    const lp = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 10, 20), ribMat);
    lp.scale.set(1.38, 0.72, 0.52);
    lp.position.set(dir * 0.068, 0.014, 0.008);
    lp.rotation.z = dir * 0.22;
    lp.castShadow = true;
    g.add(lp);

    // Gracefully curving satin ribbon tail
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.014, -0.005, 0.01),
      new THREE.Vector3(dir * 0.056, -0.095, 0.022),
      new THREE.Vector3(dir * 0.088, -0.21, 0.016)
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.014, 6, false), ribMat);
    tail.scale.set(1.2, 1, 0.32);
    tail.castShadow = true;
    g.add(tail);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), ribMat);
  knot.scale.set(1.15, 0.9, 0.75);
  g.add(knot);
  grp.add(g);
  return g;
}

// 11. Organic curled dark chocolate shaving (Black Forest signature!)
export function addChocolateCurl(grp, x, y, z, sc = 1, rotX = 0, rotY = 0, rotZ = 0, col = 0x522D1E) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.052, 0.24, 10, 1, true, 0, Math.PI * 1.18),
    sMat(col, { roughness: 0.28, metalness: 0.06, side: THREE.DoubleSide })
  );
  m.position.set(x, y, z);
  m.rotation.set(rotX, rotY, rotZ);
  m.scale.setScalar(sc);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 12. Embossed dark chocolate sandwich cookie with crisp ivory vanilla creme layer!
export function addSandwichCookie(grp, x, y, z, sc = 1, rotY = 0, tilt = -0.24) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);
  const faceMat = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cookie'), roughness: 0.54 });
  const sideMat = sMat(0x46342C, { roughness: 0.64 });
  const fillMat = sMat(0xFFFDF8, { roughness: 0.36 });
  const wafer1 = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.022, 24), [sideMat, faceMat, faceMat]);
  wafer1.rotation.x = Math.PI / 2;
  wafer1.position.z = 0.025;
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.028, 22), fillMat);
  fill.rotation.x = Math.PI / 2;
  const wafer2 = wafer1.clone();
  wafer2.position.z = -0.025;
  wafer1.castShadow = true;
  g.add(wafer1, fill, wafer2);
  grp.add(g);
  return g;
}

// 12b. Beveled caramelized cinnamon biscuit with raised embossed rim (No.26!)
function makeCaramelBiscuitGeo() {
  const s = new THREE.Shape();
  const w = 0.11, h = 0.068, r = 0.014;
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2
  });
  geo.center();
  return geo;
}
const caramelBiscuitGeoShared = makeCaramelBiscuitGeo();

export function addCaramelBiscuit(grp, x, y, z, sc = 1, rotY = 0, tilt = -0.28) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(tilt, rotY, 0.12);
  g.scale.setScalar(sc);
  const baseMat = sMat(0xB86A2A, { roughness: 0.56 });
  const rimMat = sMat(0xD28846, { roughness: 0.50 });
  const slab = new THREE.Mesh(caramelBiscuitGeoShared, baseMat);
  slab.castShadow = true;
  g.add(slab);
  // Crisp embossed bakery border frame on front face
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.095, 0.008), rimMat);
  frame.position.z = 0.012;
  g.add(frame);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.068, 0.009), baseMat);
  inner.position.z = 0.013;
  g.add(inner);
  grp.add(g);
  return g;
}

// 13. Savoiardi Ladyfinger biscuit fence + satin ribbon & bow (Tiramisu & Strawberry Charlotte!)
export function addLadyfingerRing(grp, r, h = 0.64, count = 24, ribbonCol = 0xE8D8BE) {
  const bisMat = sMat(0xD9A96E, { roughness: 0.66 });
  const sugMat = sMat(0xF6E6C6, { roughness: 0.78 });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const fg = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, h - 0.11, 6, 12), bisMat);
    b.scale.set(1.05, 1, 0.62);
    b.position.y = h * 0.5;
    b.castShadow = true;
    fg.add(b);
    // Subtle sugar dusting highlight
    const sg = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, h - 0.16, 4, 8), sugMat);
    sg.scale.set(0.85, 0.92, 0.35);
    sg.position.set(0, h * 0.5, 0.024);
    fg.add(sg);

    fg.position.set(Math.cos(a) * (r + 0.032), 0.02, Math.sin(a) * (r + 0.032));
    fg.rotation.y = -a + Math.PI / 2;
    grp.add(fg);
  }
  // Satin ribbon band
  const ribMat = sMat(ribbonCol, { roughness: 0.30, metalness: 0.12 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.072, r + 0.072, 0.075, 48, 1, true), ribMat);
  band.position.y = h * 0.44;
  grp.add(band);

  // Sculpted double-loop ribbon bow in front
  const bow = new THREE.Group();
  bow.position.set(0, h * 0.44, r + 0.082);
  [-1, 1].forEach(dir => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 18), ribMat);
    loop.scale.set(1.35, 0.72, 0.55);
    loop.position.set(dir * 0.095, 0.015, 0.01);
    loop.rotation.z = dir * 0.22;
    bow.add(loop);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.19, 0.012), ribMat);
    tail.position.set(dir * 0.07, -0.105, 0.012);
    tail.rotation.z = dir * 0.34;
    bow.add(tail);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ribMat);
  knot.scale.set(1.1, 0.9, 0.8);
  bow.add(knot);
  grp.add(bow);
}

// 14. Organic crumble / pork floss / pistachio / almond rim
export function addCrumbleRim(grp, r, yBase = 0.03, height = 0.24, cols = [0x9A6230, 0xC88A44, 0x354B2E], count = 130) {
  const geo = new THREE.DodecahedronGeometry(0.032, 0);
  const mats = cols.map(c => sMat(c, { roughness: 0.78 }));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(i * 5.1) * 0.08;
    const h = yBase + Math.pow((i * 0.6180339887) % 1, 1.35) * height;
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    m.scale.set(0.75 + (i % 3) * 0.32, 0.55 + (i % 4) * 0.2, 0.65);
    m.position.set(Math.cos(a) * (r + 0.012), h, Math.sin(a) * (r + 0.012));
    m.rotation.set(i * 1.1, a, i * 0.7);
    grp.add(m);
  }
}

// 15. Mochi balls & wavy piped taro puree ribbons
export function addMochiBall(grp, x, y, z, r = 0.095, col = 0xFAF6EE) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), sMat(col, { roughness: 0.72 }));
  m.scale.set(1.08, 0.82, 1.08);
  m.position.set(x, y + r * 0.75, z);
  m.castShadow = true;
  grp.add(m);
  return m;
}

export function addTaroRibbons(grp, y, r = 0.46, col = 0xB892C4) {
  const mat = sMat(col, { roughness: 0.46 });
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const z = -r * 0.80 + t * r * 1.60;
    const x = Math.sin(t * Math.PI * 5.5) * r * (0.88 - Math.abs(t - 0.5) * 0.85);
    pts.push(new THREE.Vector3(x, y + 0.042 + Math.abs(Math.sin(t * Math.PI * 5.5)) * 0.022, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 104, 0.052, 10, false), mat);
  tube.scale.set(1, 0.68, 1);
  tube.castShadow = true;
  grp.add(tube);
}

// 16. Mont Blanc dense woven chestnut vermicelli strands & candied chestnuts
export function addMontBlancStrands(grp, r = 0.72, h = 0.56, col = 0xA87C5C) {
  const mat = sMat(col, { roughness: 0.58 });
  const strands = 68;
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 9; k++) {
      const t = k / 9;
      const ang = a + Math.sin(t * 6 + i * 1.3) * 0.16;
      const rad = r * (0.12 + Math.sin(t * Math.PI * 0.54) * 0.90);
      const yy = h * (1.03 - Math.pow(t, 1.38) * 0.94);
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.max(0.05, yy), Math.sin(ang) * rad));
    }
    const c = new THREE.CatmullRomCurve3(pts);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 18, 0.024, 6, false), mat);
    grp.add(m);
  }
  // Woven horizontal rings hugging lower dome for full chestnut texture
  for (let k = 0; k < 4; k++) {
    const yy = 0.14 + k * 0.12;
    const rr = r * (1.00 - k * 0.025);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 6, 48), mat);
    ring.rotation.x = Math.PI / 2 + (k % 2 ? 0.05 : -0.05);
    ring.position.y = yy;
    grp.add(ring);
  }
}

export function addCandiedChestnut(grp, x, y, z, sc = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), sMat(0x753D1E, { roughness: 0.22, metalness: 0.08 }));
  m.scale.set(1.08, 0.92, 0.96);
  m.position.set(x, y + 0.082 * sc, z);
  m.scale.multiplyScalar(sc);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 17. Vintage Korean Lambeth scalloped swags & tiny piped buttercream bows
export function addLambethSwags(grp, r, yTop, swags = 8, creamCol = 0xFAF3E6, bowCol = 0xE8B4C2) {
  const cMat = sMat(creamCol, { roughness: 0.42 });
  const bMat = sMat(bowCol, { roughness: 0.44 });
  for (let s = 0; s < swags; s++) {
    const a0 = (s / swags) * Math.PI * 2;
    const a1 = ((s + 1) / swags) * Math.PI * 2;
    // Double ruffle garland
    [0.14, 0.21].forEach((sag, li) => {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const a = a0 + (a1 - a0) * t;
        const y = yTop - 0.06 - Math.sin(t * Math.PI) * sag;
        pts.push(new THREE.Vector3(Math.cos(a) * (r + 0.022), y, Math.sin(a) * (r + 0.022)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, li === 0 ? 0.026 : 0.018, 8, false), cMat));
    });

    // Sculpted blush buttercream bow at each swag junction
    const bg = new THREE.Group();
    bg.position.set(Math.cos(a0) * (r + 0.032), yTop - 0.075, Math.sin(a0) * (r + 0.032));
    bg.rotation.y = -a0 + Math.PI / 2;
    bg.scale.setScalar(1.24);
    [-1, 1].forEach(d => {
      const lp = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.011, 6, 12), bMat);
      lp.scale.set(1.25, 0.78, 0.6);
      lp.position.set(d * 0.038, 0.006, 0.005);
      bg.add(lp);
      const tl = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.055, 4, 6), bMat);
      tl.position.set(d * 0.025, -0.042, 0.004);
      tl.rotation.z = d * 0.28;
      bg.add(tl);
    });
    grp.add(bg);
  }
}

// 18. Sculpted Longevity Peach (No.20 elder's birthday cake)
export function addLongevityPeach(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(sc);

  // Smooth cream-to-blush-pink peach gradient texture
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#E87E90');
  grad.addColorStop(0.45, '#F6C2CA');
  grad.addColorStop(1, '#FFF5E8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const yy = t * 0.28;
    const rr = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.135 * (1.05 - t * 0.18);
    pts.push(new THREE.Vector2(Math.max(0.002, rr), yy));
  }
  const peach = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }));
  peach.castShadow = true;
  g.add(peach);

  const leafMat = sMat(0x7EA468, { roughness: 0.55 });
  [-1, 1].forEach(d => {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), leafMat);
    lf.scale.set(1.4, 0.22, 0.65);
    lf.position.set(d * 0.085, 0.04, 0.05);
    lf.rotation.set(0.25, d * 0.5, d * 0.32);
    g.add(lf);
  });
  grp.add(g);
  return g;
}

// 19. French Macaron with ruffled feet
export function addMacaron(grp, x, y, z, col = 0xF5B8C6, sc = 1, rotX = 0, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rotX, rotY, 0);
  g.scale.setScalar(sc);
  const shMat = sMat(col, { roughness: 0.34 });
  const flMat = sMat(0xFFFDF5, { roughness: 0.45 });
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), shMat);
  top.scale.set(1, 0.45, 1);
  top.position.y = 0.025;
  const bot = top.clone();
  bot.rotation.x = Math.PI;
  bot.position.y = -0.025;
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.042, 18), flMat);
  const feet = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 6, 18), shMat);
  feet.rotation.x = Math.PI / 2;
  feet.position.y = 0.022;
  const feet2 = feet.clone();
  feet2.position.y = -0.022;
  top.castShadow = true;
  g.add(top, bot, fill, feet, feet2);
  grp.add(g);
  return g;
}

// 20. Cute sculpted Korean buttercream bear (No.49)
export function addSculptedCreamBear(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const fur = sMat(0xCFA072, { roughness: 0.62 });
  const snout = sMat(0xFFF5E6, { roughness: 0.52 });
  const dark = sMat(0x3B281E, { roughness: 0.32 });
  const blush = sMat(0xF2A2AA, { roughness: 0.55 });
  const bow = sMat(0xE88296, { roughness: 0.42 });

  // Plump seated body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), fur);
  body.scale.set(1, 0.92, 0.9);
  body.position.y = 0.16;
  body.castShadow = true;
  g.add(body);

  // Cute round head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 20, 16), fur);
  head.scale.set(1.08, 0.96, 0.96);
  head.position.set(0, 0.40, 0.02);
  head.castShadow = true;
  g.add(head);

  // Ears, eyes, cheeks, limbs
  [-1, 1].forEach(d => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), fur);
    ear.position.set(d * 0.145, 0.54, 0.01);
    g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), dark);
    eye.position.set(d * 0.068, 0.42, 0.175);
    g.add(eye);
    const chk = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), blush);
    chk.scale.set(1.2, 0.7, 0.4);
    chk.position.set(d * 0.105, 0.375, 0.16);
    g.add(chk);
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), fur);
    arm.scale.set(0.85, 1.25, 0.85);
    arm.position.set(d * 0.175, 0.21, 0.08);
    arm.rotation.z = d * 0.45;
    g.add(arm);
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), fur);
    leg.scale.set(0.9, 0.85, 1.3);
    leg.position.set(d * 0.115, 0.06, 0.16);
    g.add(leg);
  });
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), snout);
  muzzle.scale.set(1.2, 0.88, 0.8);
  muzzle.position.set(0, 0.36, 0.17);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), dark);
  nose.scale.set(1.2, 0.8, 0.8);
  nose.position.set(0, 0.382, 0.222);
  g.add(muzzle, nose);

  // Cute pink ribbon bow at neck
  [-1, 1].forEach(d => {
    const lp = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 6, 12), bow);
    lp.position.set(d * 0.036, 0.265, 0.165);
    g.add(lp);
  });

  grp.add(g);
  return g;
}

// 21. C.R.A.F.T. Sculpted Curled Rose Petals, Serrated Mint Leaf Sprig, Roasted Acorn Hazelnut, Corrugated Walnut Half & Creased Coffee Bean
function makeRosePetalGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.036, 0.012, 0.044, 0.056, 0.018, 0.072);
  s.quadraticCurveTo(0, 0.078, -0.018, 0.072);
  s.bezierCurveTo(-0.044, 0.056, -0.036, 0.012, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i);
    // Cupped inward hollow + graceful outward petal tip curl!
    const cup = -0.018 * (1 - Math.min(1, (px * px) / 0.0018));
    const lip = Math.pow(Math.max(0, py / 0.078), 2.4) * 0.022;
    pos.setZ(i, cup + lip);
  }
  geo.computeVertexNormals();
  return geo;
}
function makeMintLeafGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.026, 0.022, 0.030, 0.056);
  s.quadraticCurveTo(0.024, 0.095, 0, 0.125);
  s.quadraticCurveTo(-0.024, 0.095, -0.030, 0.056);
  s.quadraticCurveTo(-0.026, 0.022, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i);
    const t = py / 0.125;
    // Natural leaf arch + subtle central V-fold along midrib!
    const fold = Math.abs(px) * 0.25;
    const arch = Math.sin(t * Math.PI) * 0.018 - t * t * 0.016;
    pos.setZ(i, arch + fold);
  }
  geo.computeVertexNormals();
  return geo;
}
const rosePetalGeoShared = makeRosePetalGeo();
const mintLeafGeoShared = makeMintLeafGeo();

export function addEdibleRose(grp, x, y, z, col = 0xE890A4, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const innerCol = new THREE.Color(col).multiplyScalar(0.86);
  const innerMat = sMat(innerCol, { roughness: 0.44, side: THREE.DoubleSide });
  const outerMat = sMat(col, { roughness: 0.48, side: THREE.DoubleSide });
  // Tight spiraled rosebud core + 3 layered rings of curved petals
  const rings = [
    { n: 4, rad: 0.014, tilt: 0.28, pSc: 0.72, mat: innerMat, y: 0.008 },
    { n: 6, rad: 0.032, tilt: 0.56, pSc: 0.94, mat: innerMat, y: 0.006 },
    { n: 8, rad: 0.054, tilt: 0.88, pSc: 1.15, mat: outerMat, y: 0.004 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (i / rg.n) * Math.PI * 2 + ri * 0.52;
      const p = new THREE.Mesh(rosePetalGeoShared, rg.mat);
      p.scale.setScalar(rg.pSc);
      p.position.set(Math.cos(a) * rg.rad, rg.y, Math.sin(a) * rg.rad);
      p.rotation.order = 'YXZ';
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = rg.tilt;
      p.castShadow = true;
      g.add(p);
    }
  });
  grp.add(g);
  return g;
}

export function addMintLeaf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.35) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0.12);
  g.scale.setScalar(sc);
  const mat = sMat(0x3B7D32, { roughness: 0.44, clearcoat: 0.22, side: THREE.DoubleSide });
  // Twin natural mint sprig leaves fanning slightly apart
  [-0.45, 0.42].forEach((ang, idx) => {
    const lf = new THREE.Mesh(mintLeafGeoShared, mat);
    lf.scale.setScalar(idx === 0 ? 1.0 : 0.84);
    lf.rotation.set(Math.PI * 0.42, ang, idx === 0 ? -0.15 : 0.15);
    lf.castShadow = true;
    g.add(lf);
  });
  grp.add(g);
  return g;
}

export function addRosemarySprig(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(0.32, rotY, 0.18);
  g.scale.setScalar(sc);
  const stemMat = sMat(0x4E6E3B, { roughness: 0.65 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.28, 6), stemMat);
  stem.position.y = 0.14;
  g.add(stem);
  for (let i = 0; i < 12; i++) {
    const a = i * 1.9;
    const nd = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.048, 4, 6), stemMat);
    nd.position.set(Math.cos(a) * 0.025, 0.05 + i * 0.020, Math.sin(a) * 0.025);
    nd.rotation.set(Math.sin(a) * 0.72, a, Math.cos(a) * 0.72);
    g.add(nd);
  }
  grp.add(g);
  return g;
}

export function addJasmineFlower(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const pMat = sMat(0xFFFDF8, { roughness: 0.42, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = new THREE.Mesh(rosePetalGeoShared, pMat);
    p.scale.set(0.65, 0.75, 0.65);
    p.position.set(Math.cos(a) * 0.012, 0.012, Math.sin(a) * 0.012);
    p.rotation.order = 'YXZ';
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = 1.32;
    g.add(p);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), sMat(0xF2D468, { roughness: 0.4 }));
  c.position.y = 0.018;
  g.add(c);
  grp.add(g);
  return g;
}

// Sculpted acorn-tipped roasted hazelnut (with pale flat hilum base!)
function makeHazelnutGeo() {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = t * 0.125;
    const r = Math.sin(Math.pow(t, 0.52) * Math.PI) * 0.062 * (1.06 - t * 0.34);
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return new THREE.LatheGeometry(pts, 16);
}
const hazelnutGeoShared = makeHazelnutGeo();

export function addHazelnut(grp, x, y, z, sc = 1, glazed = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(0.28, x * 7 + z * 5, 0.14);
  g.scale.setScalar(sc);
  const m = new THREE.Mesh(
    hazelnutGeoShared,
    sMat(glazed ? 0x9C541A : 0xB57A42, { roughness: glazed ? 0.16 : 0.48, clearcoat: glazed ? 0.85 : 0.15 })
  );
  m.castShadow = true;
  g.add(m);
  const hilum = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), sMat(0xDEC09A, { roughness: 0.72 }));
  hilum.rotation.x = Math.PI / 2;
  hilum.position.y = 0.004;
  g.add(hilum);
  grp.add(g);
  return g;
}

// Authentic butterfly twin-lobed corrugated roasted walnut half (No.41 Carrot Walnut & No.42 Mocha Walnut!)
export function addWalnutHalf(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y + 0.032 * sc, z);
  g.rotation.set(0.22, rotY, 0.08);
  g.scale.setScalar(sc);
  const mat = sMat(0xA66E3C, { roughness: 0.56 });
  const darkMat = sMat(0x7A4B24, { roughness: 0.65 });
  // Two curved corrugated walnut kernel wings joined by central bridge
  [-1, 1].forEach(dir => {
    const pts = [
      new THREE.Vector3(dir * 0.015, 0.01, -0.052),
      new THREE.Vector3(dir * 0.056, 0.022, -0.025),
      new THREE.Vector3(dir * 0.062, 0.018, 0.022),
      new THREE.Vector3(dir * 0.022, 0.008, 0.056)
    ];
    const lobe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.024, 8, false), mat);
    lobe.scale.set(1, 0.72, 1);
    lobe.castShadow = true;
    g.add(lobe);
    // Secondary brain-ridge folds on each lobe
    for (let r = -1; r <= 1; r++) {
      const rd = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mat);
      rd.scale.set(1.1, 0.65, 0.75);
      rd.position.set(dir * 0.044, 0.024, r * 0.028);
      g.add(rd);
    }
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.045), darkMat);
  bridge.position.y = 0.012;
  g.add(bridge);
  grp.add(g);
  return g;
}

export function addCoffeeBean(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y + 0.024 * sc, z);
  g.rotation.set(0.15, rotY, 0.08);
  g.scale.setScalar(sc);
  const beanMat = sMat(0x3D2215, { roughness: 0.24, clearcoat: 0.45 });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), beanMat);
  m.scale.set(1.25, 0.62, 0.86);
  m.castShadow = true;
  g.add(m);
  // Signature S-curved dark center crease groove on top of roasted coffee bean
  const crease = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.010, 0.008), sMat(0x1C0D06, { roughness: 0.75 }));
  crease.position.y = 0.025;
  g.add(crease);
  grp.add(g);
  return g;
}

export function addGoldLeafFlake(grp, x, y, z, sc = 1) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.055 * sc, 0.042 * sc),
    sMat(0xEAC45E, { roughness: 0.18, metalness: 0.85, side: THREE.DoubleSide })
  );
  m.position.set(x, y, z);
  m.rotation.set(-Math.PI / 2 + 0.15, x * 5, z * 3);
  grp.add(m);
  return m;
}

// 22. Delicate 4 tiny cream paper mounting tabs connecting the cake cleanly to the open cotton card (from cover-cake-18.jpg!)
export function addPaperMountingTabs(grp, r = 0.86) {
  const tabMat = sMat(0xF5EFE3, { roughness: 0.84, side: THREE.DoubleSide });
  const angles = [Math.PI * 0.22, Math.PI * 0.78, Math.PI * 1.18, Math.PI * 1.78];
  angles.forEach(a => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.045, 0);
    shape.lineTo(0.045, 0);
    shape.lineTo(0.028, 0.095);
    shape.quadraticCurveTo(0, 0.115, -0.028, 0.095);
    shape.closePath();
    const tab = new THREE.Mesh(new THREE.ShapeGeometry(shape), tabMat);
    tab.position.set(Math.cos(a) * (r + 0.015), 0.003, Math.sin(a) * (r + 0.015));
    tab.rotation.y = -a + Math.PI / 2;
    grp.add(tab);
  });
}

// 23. Interactive pulled cake slice (slides out smoothly when recipient taps "切一块蛋糕"!)
export function buildInteractiveSlice(r = 0.82, h = 0.66, spongeCol = 0xEAD096, creamCol = 0xFFFBF2, topCol = 0xFFFDF8) {
  const sliceGrp = new THREE.Group();
  const angleSpan = Math.PI / 5.5;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, r * 0.94, -angleSpan / 2, angleSpan / 2, false);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, { depth: h * 0.92, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2 });
  extrude.rotateX(-Math.PI / 2);

  const body = new THREE.Mesh(extrude, sMat(spongeCol, { roughness: 0.65 }));
  body.castShadow = true;
  sliceGrp.add(body);

  // Cream filling stripes on the cut faces
  [0.33, 0.66].forEach(frac => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(r * 0.92, 0.045, 0.018), sMat(creamCol, { roughness: 0.45 }));
    band.position.set(r * 0.46, h * frac, 0);
    sliceGrp.add(band);
  });

  // Top frosting cap on slice
  const capGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
  capGeo.rotateX(-Math.PI / 2);
  const cap = new THREE.Mesh(capGeo, sMat(topCol, { roughness: 0.42 }));
  cap.position.y = h * 0.92;
  sliceGrp.add(cap);

  addPipedRosette(sliceGrp, r * 0.66, h * 0.96, 0, creamCol, 0.85);
  sliceGrp.visible = false;
  return sliceGrp;
}

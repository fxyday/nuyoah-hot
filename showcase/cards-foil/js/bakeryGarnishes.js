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
      bumpScale: 0.048,
      roughness: 0.50,
      metalness: 0.0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.44
    }),
    strawberryCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('strawberry'),
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.28,
      clearcoatRoughness: 0.30,
      side: THREE.DoubleSide
    }),
    mangoFlesh: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('mango_flesh'),
      bumpMap: createFruitBumpTexture('mango_flesh'),
      bumpScale: 0.026,
      roughness: 0.40,
      metalness: 0.0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34
    }),
    muscatCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('muscat_cut'),
      roughness: 0.28,
      clearcoat: 0.34,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide
    }),
    muscatSkin: new THREE.MeshPhysicalMaterial({
      color: 0x8BC344,
      roughness: 0.28,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      transparent: true,
      opacity: 0.94
    }),
    blueberrySkin: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('blueberry_skin'),
      roughness: 0.62,
      metalness: 0.0
    }),
    figCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('fig'),
      roughness: 0.36,
      clearcoat: 0.28,
      clearcoatRoughness: 0.30,
      side: THREE.DoubleSide
    }),
    orangeCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('orange'),
      roughness: 0.30,
      clearcoat: 0.38,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide
    }),
    grapefruitCut: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('grapefruit'),
      roughness: 0.30,
      clearcoat: 0.38,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide
    }),
    melonGreen: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('melon_green'),
      bumpMap: createFruitBumpTexture('melon'),
      bumpScale: 0.022,
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34
    }),
    melonOrange: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('melon_orange'),
      bumpMap: createFruitBumpTexture('melon'),
      bumpScale: 0.022,
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34
    }),
    mochiFlour: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('mochi_flour'),
      roughness: 0.92,
      metalness: 0.0
    }),
    durianFlesh: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('durian_flesh'),
      bumpMap: createFruitBumpTexture('mango_flesh'),
      bumpScale: 0.024,
      roughness: 0.54,
      metalness: 0.0
    }),
    torchedMeringue: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('torched_meringue'),
      roughness: 0.38,
      clearcoat: 0.14
    }),
    peachSlice: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('peach_slice'),
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34
    }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x3E7B32, roughness: 0.48, side: THREE.DoubleSide })
  };
  return _fruitMats;
}

// 0. V5 C.R.A.F.T. Sculpted Artisan Cake Body (Soft hand-frosted rounded shoulder, 3D wavy spatula ridges, OR 16-layer physical ruffled mille-crepe!)
export function makeArtisanCakeBody(grp, r, h, sideMat, topMat, opts = {}) {
  const kind = opts.kind || 'frosted'; // 'frosted' | 'crepe' | 'smooth' | 'naked'

  if (kind === 'crepe') {
    // V6 Continuous Seamless Ultra-High-Res Sculpted 16-Layer Wavy Mille-Crepe Body (ZERO flat clipping sawtooth discs!)
    const layers = opts.layers || 16;
    const geo = new THREE.CylinderGeometry(r, r * 1.012, h, 80, 64, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const rad = Math.hypot(vx, vz);
      const v = (vy + h * 0.5) / h; // 0..1
      const ang = Math.atan2(vz, vx);
      if (rad > r * 0.80) {
        let bevel = 1.0;
        if (v > 0.93) bevel = 1.0 - Math.pow((v - 0.93) / 0.07, 2.0) * 0.032;
        else if (v < 0.04) bevel = 1.0 - Math.pow((0.04 - v) / 0.04, 2.0) * 0.015;
        // Soft continuous billowing 16-layer horizontal crepe ripples + organic hand-draped cloth folds!
        const clothFold = 0.012 * Math.sin(ang * 5 + v * 4.5) + 0.007 * Math.cos(ang * 9 - v * 7.2);
        const crepeBillow = Math.sin(v * Math.PI * 2 * layers + Math.sin(ang * 3) * 1.1) * 0.015 * Math.sin(v * Math.PI * 0.96 + 0.06);
        const sc = bevel * (1 + clothFold) + (crepeBillow / r);
        vx *= sc;
        vz *= sc;
      } else if (v > 0.99) {
        const nr = rad / r;
        vy += Math.sin(nr * 10 + ang * 2) * 0.004 * (1 - nr * 0.3);
      }
      pos.setXYZ(i, vx, vy, vz);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, [sideMat, topMat, opts.botMat || topMat]);
    m.position.y = h * 0.5;
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
    addPaperMountingTabs(grp, r);
    return m;
  }

  // Sculpted high-res organic cylinder with soft rounded hand-frosted top shoulder & optional 3D horizontal spatula waves ("波纹抹面")
  const geo = new THREE.CylinderGeometry(r, r * 1.006, h, 72, 26, false);
  const pos = geo.attributes.position;
  const waveCount = opts.waves ?? (kind === 'frosted' ? 7 : kind === 'naked' ? 4 : 0);
  const waveAmp = opts.waveAmp ?? (kind === 'frosted' ? 0.012 : kind === 'naked' ? 0.007 : 0.0);

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const rad = Math.hypot(vx, vz);
    const v = (vy + h * 0.5) / h; // 0 = bottom, 1 = top
    const ang = Math.atan2(vz, vx);

    if (rad > r * 0.85) {
      // Soft hand-frosted rounded top & bottom bevel (ZERO razor-sharp 90° CG rim!)
      let bevel = 1.0;
      if (v > 0.91) {
        const bt = (v - 0.91) / 0.09;
        bevel = 1.0 - Math.pow(bt, 2.2) * 0.036;
      } else if (v < 0.05) {
        const bt = (0.05 - v) / 0.05;
        bevel = 1.0 - Math.pow(bt, 2.0) * 0.016;
      }
      // Subtle organic hand-made silhouette irregularity + 3D horizontal spatula waves
      const organic = 1.0 + 0.0055 * Math.sin(ang * 3 + 0.6) + 0.0038 * Math.cos(ang * 5 - 1.1);
      const wave = waveAmp > 0
        ? Math.sin(v * Math.PI * 2 * waveCount + Math.sin(ang * 2) * 0.9) * waveAmp * Math.sin(v * Math.PI)
        : 0;
      const scale = bevel * organic + (wave / r);
      vx *= scale;
      vz *= scale;
    } else if (v > 0.99 && kind !== 'smooth') {
      // Gentle hand-swirled spiral spatula relief on top frosting face
      const nr = rad / r;
      vy += Math.sin(nr * 14 + ang * 1.0) * 0.0045 * (1 - nr * 0.4);
    }
    pos.setXYZ(i, vx, vy, vz);
  }
  geo.computeVertexNormals();

  const m = new THREE.Mesh(geo, [sideMat, topMat, opts.botMat || topMat]);
  m.position.y = h * 0.5;
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);

  // Optional physically sculpted lumpy crumbly graham-biscuit crust base (for cheesecakes & mousses!)
  if (opts.biscuitBase) {
    const bh = h * 0.175;
    const bGeo = new THREE.CylinderGeometry(r * 1.010, r * 1.022, bh, 64, 6, true);
    const bPos = bGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      const vx = bPos.getX(i), vy = bPos.getY(i), vz = bPos.getZ(i);
      const a = Math.atan2(vz, vx);
      const bump = 1 + 0.012 * Math.sin(a * 19 + vy * 35) + 0.008 * Math.cos(a * 31 - vy * 22);
      const topRough = vy > 0 ? (Math.sin(a * 9) * 0.012 + Math.cos(a * 17) * 0.007) : 0;
      bPos.setXYZ(i, vx * bump, vy + topRough, vz * bump);
    }
    bGeo.computeVertexNormals();
    const bMesh = new THREE.Mesh(bGeo, sMat(opts.biscuitBase, { roughness: 0.88 }));
    bMesh.position.y = bh * 0.5;
    bMesh.receiveShadow = true;
    grp.add(bMesh);
  }

  addPaperMountingTabs(grp, r);
  return m;
}

// 1. V6 Crisp 12-Flute Deep-Grooved French 8B/1M Extruded Star-Tip Whipped-Cream Rosette (restores authentic piped cream peaks across ALL 50 cakes!)
function makeFlutedRosetteGeo() {
  const segsU = 48;
  const segsV = 18;
  const positions = [];
  const uvs = [];
  const indices = [];
  const flutes = 11;
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0 = plump whipped base, 1 = soft delicate hooked cream peak
    const y = v * 0.148;
    // Plump billowy whipped-cream belly tapering smoothly into a delicate curved star-tip peak
    const belly = Math.pow(1 - v * 0.965, 0.54) * 0.100 * (1 + 0.14 * Math.sin(v * Math.PI));
    const twist = v * 2.35;
    // Crisp deep star-nozzle extruded flutes radiating from base up to tip!
    const fluteAmp = (1 - v * 0.52) * 0.26;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = (iu / segsU) * Math.PI * 2;
      const starWave = Math.cos(flutes * u + twist);
      // Slight sharpened ridge crest + rounded trough like a real metal star piping nozzle!
      const sharpFlute = starWave + 0.18 * Math.cos(2 * (flutes * u + twist));
      const r = belly * (1 + fluteAmp * sharpFlute);
      const tipCurlX = Math.pow(v, 2.2) * 0.022;
      const tipCurlZ = Math.pow(v, 2.5) * 0.008;
      positions.push(Math.cos(u) * r + tipCurlX, y, Math.sin(u) * r + tipCurlZ);
      uvs.push(iu / segsU, 1 - v);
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
const meringuePeakGeoShared = rosetteGeoShared;

export function addPipedRosette(grp, x, y, z, col = 0xFFFBF2, sc = 1) {
  const m = new THREE.Mesh(rosetteGeoShared, sMat(col, { roughness: 0.42, clearcoat: 0.08, clearcoatRoughness: 0.45 }));
  m.position.set(x, y - 0.004, z);
  m.scale.setScalar(sc * 1.02);
  m.rotation.y = (x * 7 + z * 11) % (Math.PI * 2);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

// Flame-torched meringue cloud with seamless white-to-caramel vertical gradient (No.29!)
export function addTorchedMeringuePeak(grp, x, y, z, sc = 1.25) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(meringuePeakGeoShared, mats.torchedMeringue);
  m.position.set(x, y, z);
  const vH = 0.92 + ((Math.abs(x * 13 + z * 17) % 1) * 0.28);
  m.scale.set(sc * 0.96, sc * 1.22 * vH, sc * 0.96);
  m.rotation.y = (x * 9 + z * 13) % (Math.PI * 2);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function addPipedRosetteRing(grp, r, y, count = 14, col = 0xFFFBF2, sc = 1.0) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const jitter = 0.96 + (i % 3) * 0.04;
    addPipedRosette(grp, Math.cos(a) * r, y, Math.sin(a) * r, col, sc * jitter);
  }
}

// Plump continuous overlapping braided fluted shell foot border (ZERO sparse pointy cones!)
export function addShellBorder(grp, r, y, count = 32, col = 0xFFFBF2, sc = 0.72) {
  const mat = sMat(col, { roughness: 0.44 });
  const n = Math.max(count, 30);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const m = new THREE.Mesh(meringuePeakGeoShared, mat);
    m.position.set(Math.cos(a) * (r + 0.012), y + 0.016, Math.sin(a) * (r + 0.012));
    m.scale.set(sc * 0.88, sc * 1.02, sc * 0.82);
    m.rotation.order = 'YXZ';
    m.rotation.y = -a;
    m.rotation.z = 1.18; // tucked smoothly along tangent so each shell overlaps the next like a braided cream rope!
    m.rotation.x = 0.14;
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

// 3. V6 C.R.A.F.T. Authentic Sculpted Hongyan Heart Strawberry (classic conical-heart berry with softly rounded apex + physical seed-dimple surface ripple + matte-dewy skin!)
function makeStrawberryGeo(phiLength = Math.PI * 2, phiStart = 0, isHalf = false) {
  const pts = [];
  const segs = 32;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = calyx base shoulder, 1 = softly blunted heart apex
    const y = (1 - Math.cos(t * Math.PI)) * 0.5 * 0.212;
    // Classic ripe Hongyan strawberry profile: plump broad shoulder -> graceful heart taper -> softly rounded apex (neither fat apple nor sharp cone!)
    const dome = Math.sin(t * Math.PI);
    const heartTaper = 1.32 * Math.pow(1 - t * 0.66, 0.82);
    const r = dome * 0.092 * heartTaper;
    pts.push(new THREE.Vector2(Math.max(0.0008, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 36, phiStart, phiLength);
  if (!isHalf) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const a = Math.atan2(vz, vx);
      const r = Math.hypot(vx, vz);
      if (r > 0.004) {
        // Gentle organic 3-lobe heart irregularity + subtle physical diamond-seed-dimple micro-relief!
        const lobe = 1 + 0.042 * Math.sin(a * 3 + vy * 5.5) + 0.022 * Math.cos(a * 4 - 0.7);
        const dimple = 1 - 0.018 * Math.pow(Math.sin(a * 11 + vy * 75) * Math.cos(a * 11 - vy * 75), 2);
        const oval = 1 + 0.045 * Math.cos(a * 2);
        pos.setX(i, vx * lobe * dimple * oval);
        pos.setZ(i, vz * lobe * dimple / oval);
      }
    }
    geo.computeVertexNormals();
  }
  return geo;
}

function makeStrawberryHalfFaceGeo() {
  const shape = new THREE.Shape();
  const segs = 28;
  shape.moveTo(0, 0.001);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = (1 - Math.cos(t * Math.PI)) * 0.5 * 0.188;
    const r = Math.sin(t * Math.PI) * 0.104 * (1.24 - 0.54 * Math.pow(t, 0.85));
    shape.lineTo(r, y);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const y = (1 - Math.cos(t * Math.PI)) * 0.5 * 0.188;
    const r = Math.sin(t * Math.PI) * 0.104 * (1.24 - 0.54 * Math.pow(t, 0.85));
    shape.lineTo(-r, y);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / 0.24) + 0.5;
    const v = 1 - (pos.getY(i) / 0.19);
    uvs.push(THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function makeCalyxLeafGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.024, 0.026, 0.011, 0.062);
  s.lineTo(0, 0.082);
  s.lineTo(-0.011, 0.062);
  s.quadraticCurveTo(-0.024, 0.026, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    pos.setZ(i, Math.pow(py / 0.082, 1.45) * 0.028);
  }
  geo.computeVertexNormals();
  return geo;
}

const strawberryGeoShared = makeStrawberryGeo(Math.PI * 2, 0, false);
const strawberryHalfShellGeo = makeStrawberryGeo(Math.PI, Math.PI * 0.5, true);
const strawberryHalfFaceGeo = makeStrawberryHalfFaceGeo();
const calyxLeafGeoShared = makeCalyxLeafGeo();

export function addStrawberryWhole(grp, x, y, z, sc = 1, tiltX = 0.24, rotY = 0) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  // Subtle deterministic organic variation in scale & resting tilt so berry clusters never look stamped/stiff!
  const seed = Math.abs(Math.sin(x * 37.3 + z * 53.7));
  const scVar = sc * (0.90 + seed * 0.20);
  g.position.set(x, y - 0.008 * scVar, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(tiltX + (seed - 0.5) * 0.22, rotY + seed * 0.7, (seed - 0.5) * 0.18);
  g.scale.set(scVar * (0.96 + seed * 0.08), scVar * (0.94 + (1 - seed) * 0.10), scVar);

  const body = new THREE.Mesh(strawberryGeoShared, mats.strawberrySkin);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Lush two-tier 9-petal organically curling green calyx crown + tiny natural stem stub
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.18;
    const lf = new THREE.Mesh(calyxLeafGeoShared, mats.leafGreen);
    lf.scale.setScalar(i % 2 === 0 ? 1.08 : 0.86);
    lf.position.set(0, 0.010, 0);
    lf.rotation.set(1.18 + (i % 2) * 0.24, a, 0);
    g.add(lf);
  }
  grp.add(g);
  return g;
}

// Per user V5 feedback: eliminate awkward stiff half-strawberries on cake tops -> render lush naturally-angled WHOLE plump strawberries!
export function addStrawberryHalf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.36) {
  return addStrawberryWhole(grp, x, y, z, sc * 0.98, Math.max(0.28, Math.abs(tilt) + 0.12), rotY);
}

function makeStrawberrySideFaceGeo() {
  // Authentic sliced Fraisier strawberry heart cross-section (broad plump shoulders + soft natural tapered tip!)
  const shape = new THREE.Shape();
  const segs = 26;
  shape.moveTo(0, 0.001);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * 0.215;
    const r = Math.sin(Math.pow(t, 0.56) * Math.PI) * 0.106 * (1.12 - 0.40 * t);
    shape.lineTo(r, y);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const y = t * 0.215;
    const r = Math.sin(Math.pow(t, 0.56) * Math.PI) * 0.106 * (1.12 - 0.40 * t);
    shape.lineTo(-r, y);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / 0.22) + 0.5;
    const v = 1 - (pos.getY(i) / 0.215);
    uvs.push(THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

const strawberrySideFaceGeo = makeStrawberrySideFaceGeo();

// 3b. Organic Embedded Side-Wall Strawberry Slice (softly nestled inside French Fraisier & Napoleon cream walls!)
export function addStrawberrySideSlice(grp, x, y, z, rotY = 0, sc = 1.0) {
  const mats = getFruitMats();
  const seed = Math.abs(Math.sin(x * 41.1 + z * 67.3));
  const g = new THREE.Group();
  g.position.set(x, y + (seed - 0.5) * 0.012, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(0, rotY, (seed - 0.5) * 0.10);
  const wVar = sc * (0.95 + seed * 0.14);
  const hVar = sc * (0.96 + (1 - seed) * 0.14);
  g.scale.set(wVar * 1.08, hVar * 1.12, sc * 0.22);

  const back = new THREE.Mesh(strawberryHalfShellGeo, mats.strawberrySkin);
  back.position.y = -0.102;
  g.add(back);

  const face = new THREE.Mesh(strawberrySideFaceGeo, mats.strawberryCut);
  face.position.set(0, -0.105, 0.002);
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

// 5. V6 C.R.A.F.T. Authentic Soft Juicy Curved Hand-Sliced Mango Chunks (ZERO wooden bricks / "板砖"!)
function makeOrganicMangoChunkGeo() {
  // Sculpted organic curved juicy mango chunk from an arched irregular hand-cut mango cheek slab!
  const s = new THREE.Shape();
  s.moveTo(-0.46, -0.34);
  s.quadraticCurveTo(0.02, -0.44, 0.48, -0.28);
  s.quadraticCurveTo(0.56, 0.04, 0.42, 0.36);
  s.quadraticCurveTo(-0.04, 0.46, -0.44, 0.30);
  s.quadraticCurveTo(-0.54, -0.02, -0.46, -0.34);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 10
  });
  geo.center();
  // Gently bend into an organic juicy curved mango cheek slice + subtle knife-cut fibrous undulation!
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const arch = (x * x + y * y) * 0.28;
    const ripple = 0.032 * Math.sin(x * 7.5 + y * 5.2) + 0.024 * Math.cos(z * 8.4 - x * 4.0);
    pos.setXYZ(i, x * (1 - z * 0.14), y * (1 + x * 0.06), z * 0.88 - arch + ripple);
    // Smooth normalized UV mapping across curved mango chunk (ZERO ExtrudeGeometry plaid tiling!)
    uvs.push(THREE.MathUtils.clamp((x + 0.62) / 1.24, 0.05, 0.95), THREE.MathUtils.clamp((y + 0.55) / 1.10, 0.05, 0.95));
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeMangoCrescentGeo() {
  // Lush symmetrical plump almond/teardrop curved mango petal (smoothly rounded on ALL edges — wraps cake base like golden lotus petals!)
  const s = new THREE.Shape();
  s.moveTo(0, -0.155);
  s.bezierCurveTo(0.088, -0.135, 0.105, -0.02, 0.082, 0.085);
  s.quadraticCurveTo(0.042, 0.165, 0, 0.175);
  s.quadraticCurveTo(-0.042, 0.165, -0.082, 0.085);
  s.bezierCurveTo(-0.105, -0.02, -0.088, -0.135, 0, -0.155);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 4
  });
  geo.center();
  // Gently bend the mango petal into a subtle concave curve so it hugs the round cake wall seamlessly!
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setZ(i, z - (x * x) * 1.15 - (y * y) * 0.28);
  }
  geo.computeVertexNormals();
  return geo;
}

const mangoChunkGeoShared = makeOrganicMangoChunkGeo();
const mangoCrescentGeoShared = makeMangoCrescentGeo();

export function addMangoCube(grp, x, y, z, sz = 0.135, rx = 0.1, ry = 0.4, rz = 0.08) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(mangoChunkGeoShared, mats.mangoFlesh);
  const s1 = Math.abs(Math.sin(x * 29.7 + z * 43.1));
  const s2 = Math.abs(Math.cos(x * 19.3 - z * 37.9));
  m.scale.set(sz * (0.82 + s1 * 0.36), sz * (0.78 + s2 * 0.34), sz * (0.80 + (1 - s1) * 0.34));
  m.position.set(x, y, z);
  m.rotation.set(rx + (s1 - 0.5) * 0.35, ry + s2 * 1.4, rz + (s2 - 0.5) * 0.30);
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

// 5b. Tightly overlapping curved golden mango petals wrapping smoothly around cake base (No.19!)
export function addMangoPetalSkirt(grp, r, yCenter = 0.18, count = 28) {
  const mats = getFruitMats();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(mangoCrescentGeoShared, mats.mangoFlesh);
    const hVar = 0.94 + (i % 3) * 0.05;
    m.scale.set(1.18, 1.12 * hVar, 0.85);
    m.position.set(Math.cos(a) * (r + 0.016), yCenter, Math.sin(a) * (r + 0.016));
    m.rotation.order = 'YXZ';
    m.rotation.y = -a + Math.PI / 2 + 0.18;
    m.rotation.z = 0.36; // graceful shingle lean wrapping tightly like a golden lotus skirt!
    m.rotation.x = -0.06;
    m.castShadow = true;
    grp.add(m);
  }
}

// 5c. Translucent glistening ruby-pink pomelo citrus pulp sac cluster (No.19!)
export function addPomeloPulpCluster(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const mat1 = sMat(0xE84E5C, { roughness: 0.16, clearcoat: 0.88, transparent: true, opacity: 0.92 });
  const mat2 = sMat(0xF57C86, { roughness: 0.18, clearcoat: 0.85, transparent: true, opacity: 0.88 });
  const sacGeo = new THREE.CapsuleGeometry(0.011, 0.032, 4, 6);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.4;
    const d = (i % 4) * 0.016;
    const s = new THREE.Mesh(sacGeo, i % 2 === 0 ? mat1 : mat2);
    s.position.set(Math.cos(a) * d, 0.018 + (i % 3) * 0.010, Math.sin(a) * d);
    s.rotation.set(0.8 + (i % 4) * 0.25, a, 0.35);
    g.add(s);
  }
  grp.add(g);
  return g;
}

// 5d. Glistening translucent crystalline tapioca sago pearls (No.19 — replaces sharp white Lego blocks!)
export function addSagoPearls(grp, y, r = 0.42, count = 42) {
  const pearlMat = sMat(0xFFFEFA, { roughness: 0.12, clearcoat: 0.92, transparent: true, opacity: 0.82 });
  const geo = new THREE.SphereGeometry(0.016, 8, 6);
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996;
    const d = Math.sqrt((i + 0.5) / count) * r;
    const m = new THREE.Mesh(geo, pearlMat);
    m.scale.setScalar(0.82 + (i % 3) * 0.18);
    m.position.set(Math.cos(a) * d, y + 0.014, Math.sin(a) * d);
    grp.add(m);
  }
}

// 6. V5 C.R.A.F.T. Translucent Plump Whole Shine Muscat Emerald Grape (ZERO awkward flat half-discs!)
export function addShineMuscatWhole(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const seed = Math.abs(Math.sin(x * 31.7 + z * 47.3));
  const s = sc * (0.90 + seed * 0.22);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 16), mats.muscatSkin);
  m.scale.set(0.95 * s, 1.18 * s, 0.93 * s);
  m.position.set(x, y + 0.072 * s, z);
  m.rotation.set(0.28 + (seed - 0.5) * 0.45, rotY + seed * 2.0, (seed - 0.5) * 0.35);
  m.castShadow = true;
  grp.add(m);
  return m;
}

export function addShineMuscatHalf(grp, x, y, z, sc = 1, rotY = 0) {
  return addShineMuscatWhole(grp, x, y - 0.04, z, sc * 0.94, rotY);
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
  // V5-R2 Lush Wide-Bloomed Quartered Purple Fig (rich ruby-seed interior clearly visible from front & top!)
  const mats = getFruitMats();
  const g = new THREE.Group();
  const seed = Math.abs(Math.sin(x * 23.1 + z * 37.9));
  g.position.set(x, y - 0.005, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(0.16 + (seed - 0.5) * 0.14, rotY, (seed - 0.5) * 0.12);
  g.scale.setScalar(sc * 0.98);
  const skinMat = sMat(0x522645, { roughness: 0.44, clearcoat: 0.22 });
  const fleshMat = mats.figCut;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const pet = new THREE.Group();
    pet.rotation.y = a;
    pet.rotation.x = 0.62; // gracefully split open so juicy crimson pulp blooms outward!
    const sh = new THREE.Mesh(figShellGeoShared, skinMat);
    sh.scale.set(0.84, 0.86, 0.62);
    sh.castShadow = true;
    pet.add(sh);
    const fc = new THREE.Mesh(figFaceGeoShared, fleshMat);
    fc.scale.set(0.82, 0.84, 1);
    fc.position.z = 0.002;
    pet.add(fc);
    g.add(pet);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), fleshMat);
  core.scale.set(1.06, 0.92, 1.06);
  core.position.y = 0.068;
  g.add(core);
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

// 14. V5 Cohesive Dense Textured Crumb / Nut / Pork-Floss / Biscuit Lower Skirt (ZERO sparse floating specks!)
export function addCrumbleRim(grp, r, yBase = 0.02, height = 0.24, cols = [0x9A6230, 0xC88A44, 0x354B2E], count = 160) {
  // Cohesive organically-bumped underlying crumb collar with ragged hand-pressed top edge
  const collarH = height * 0.78;
  const colGeo = new THREE.CylinderGeometry(r + 0.012, r + 0.024, collarH, 64, 6, true);
  const cPos = colGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i), vy = cPos.getY(i), vz = cPos.getZ(i);
    const a = Math.atan2(vz, vx);
    const bump = 1 + 0.015 * Math.sin(a * 17 + vy * 38) + 0.010 * Math.cos(a * 29 - vy * 24);
    const raggedTop = vy > 0 ? (Math.sin(a * 7) * 0.022 + Math.cos(a * 13) * 0.014) : 0;
    cPos.setXYZ(i, vx * bump, vy + raggedTop, vz * bump);
  }
  colGeo.computeVertexNormals();
  const collar = new THREE.Mesh(colGeo, sMat(cols[0], { roughness: 0.88 }));
  collar.position.y = yBase + collarH * 0.5;
  collar.receiveShadow = true;
  grp.add(collar);

  // Dense multi-scale 3D irregular crumb/nut/floss flakes tightly covering the entire collar & fading upward organically
  const geo = new THREE.DodecahedronGeometry(0.030, 0);
  const mats = cols.map(c => sMat(c, { roughness: 0.84 }));
  const total = Math.max(count * 1.9, 260);
  for (let i = 0; i < total; i++) {
    const a = (i / total) * Math.PI * 2 + Math.sin(i * 5.7) * 0.11;
    const hFrac = Math.pow((i * 0.6180339887) % 1, 1.18);
    const h = yBase + hFrac * height * 1.06;
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    const sx = 0.78 + (i % 4) * 0.28;
    const sy = 0.48 + (i % 3) * 0.26;
    const sz = 0.55 + ((i + 1) % 3) * 0.18;
    m.scale.set(sx, sy, sz);
    const rr = r + 0.016 + (1 - hFrac) * 0.014;
    m.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr);
    m.rotation.set(i * 1.3, a, i * 0.85);
    grp.add(m);
  }
}

// 15. V6 Soft Flour-Dusted Hand-Pinched Mochi Cushion & Lush Multi-Layer Piped Taro Puree (ZERO smooth white eggs!)
function makeMochiGeo() {
  const geo = new THREE.SphereGeometry(1, 22, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    // Soft hand-pinched glutinous rice cake cushion: slightly settled broad base, gentle top dimple & subtle organic pinch folds!
    const pinch = 1 + 0.055 * Math.sin(a * 3 + y * 2) + 0.035 * Math.cos(a * 5);
    const skirt = y < 0 ? 1 + (-y) * 0.14 : 1;
    let ny = y * 0.68;
    if (y > 0.65) ny -= (y - 0.65) * 0.18; // soft natural hand-settled top dimple!
    pos.setXYZ(i, x * pinch * skirt, ny, z * pinch * skirt);
  }
  geo.computeVertexNormals();
  return geo;
}
const mochiGeoShared = makeMochiGeo();

export function addMochiBall(grp, x, y, z, r = 0.088, col = 0xFAF6EE) {
  const mats = getFruitMats();
  const mat = col === 0xFAF6EE || col === 0xFDFBF5 ? mats.mochiFlour : new THREE.MeshStandardMaterial({
    map: createFruitCutTexture('mochi_flour'),
    color: col,
    roughness: 0.92,
    metalness: 0.0
  });
  const m = new THREE.Mesh(mochiGeoShared, mat);
  m.scale.setScalar(r * 0.92);
  m.position.set(x, y + r * 0.56, z);
  m.rotation.y = x * 9 + z * 11;
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function addTaroRibbons(grp, y, r = 0.48, col = 0xB892C4) {
  const mat1 = sMat(col, { roughness: 0.56 });
  const mat2 = sMat(0xC9A8D4, { roughness: 0.54 });
  // Lush layered criss-cross piped taro puree ribbons + creamy center mound!
  for (let layer = 0; layer < 2; layer++) {
    const pts = [];
    const rot = layer * 1.12;
    const cycles = layer === 0 ? 5.5 : 4.5;
    for (let i = 0; i <= 38; i++) {
      const t = i / 38;
      const u = -r * 0.84 + t * r * 1.68;
      const v = Math.sin(t * Math.PI * cycles) * r * (0.86 - Math.abs(t - 0.5) * 0.92);
      const x = u * Math.cos(rot) - v * Math.sin(rot);
      const z = u * Math.sin(rot) + v * Math.cos(rot);
      const yy = y + 0.036 + layer * 0.034 + Math.abs(Math.sin(t * Math.PI * cycles)) * 0.018;
      pts.push(new THREE.Vector3(x, yy, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 110, 0.044 - layer * 0.006, 10, false), layer === 0 ? mat1 : mat2);
    tube.scale.set(1, 0.72, 1);
    tube.castShadow = true;
    grp.add(tube);
  }
}

// 15b. Artisan Piped Musang King Durian Flesh Rosette Mound (No.05 — replaces smooth yellow pancake lump!)
export function addDurianFleshMound(grp, yTop, r = 0.52) {
  const mats = getFruitMats();
  // Organic layered hand-piped fibrous durian flesh swirls & piped peaks!
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pk = new THREE.Mesh(rosetteGeoShared, mats.durianFlesh);
    pk.position.set(Math.cos(a) * r * 0.68, yTop - 0.005, Math.sin(a) * r * 0.68);
    pk.scale.set(1.22, 0.95 + (i % 3) * 0.14, 1.22);
    pk.rotation.y = a + 0.4;
    pk.castShadow = true;
    grp.add(pk);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const pk = new THREE.Mesh(rosetteGeoShared, mats.durianFlesh);
    pk.position.set(Math.cos(a) * r * 0.34, yTop + 0.035, Math.sin(a) * r * 0.34);
    pk.scale.set(1.26, 1.15 + (i % 2) * 0.15, 1.26);
    pk.rotation.y = a;
    pk.castShadow = true;
    grp.add(pk);
  }
  const topPk = new THREE.Mesh(rosetteGeoShared, mats.durianFlesh);
  topPk.position.set(0, yTop + 0.075, 0.02);
  topPk.scale.set(1.32, 1.25, 1.32);
  topPk.castShadow = true;
  grp.add(topPk);
}

// 16. V5 Mont Blanc dense cascading woven chestnut vermicelli noodles & caramelized candied chestnuts
export function addMontBlancStrands(grp, r = 0.72, h = 0.56, col = 0x9E7152) {
  const mat = sMat(col, { roughness: 0.62 });
  const matLight = sMat(0xAE8262, { roughness: 0.58 });
  const strands = 92;
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const ang = a + Math.sin(t * 7 + i * 1.35) * 0.19;
      const rad = r * (0.10 + Math.sin(t * Math.PI * 0.54) * 0.92);
      const yy = h * (1.04 - Math.pow(t, 1.32) * 0.96);
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.max(0.03, yy), Math.sin(ang) * rad));
    }
    const c = new THREE.CatmullRomCurve3(pts);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.025, 6, false), i % 3 === 0 ? matLight : mat);
    grp.add(m);
  }
  for (let k = 0; k < 5; k++) {
    const yy = 0.08 + k * 0.11;
    const rr = r * (1.01 - k * 0.022);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.024, 7, 52), k % 2 ? matLight : mat);
    ring.rotation.x = Math.PI / 2 + (k % 2 ? 0.04 : -0.04);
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

// 18. V5 Sculpted Velvety Longevity Peach with realistic cleft & arched veined leaves (No.20!)
export function addLongevityPeach(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(sc * 1.12);

  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#E36C80');
  grad.addColorStop(0.32, '#F4A6B4');
  grad.addColorStop(0.68, '#FCE1DE');
  grad.addColorStop(1, '#FFF6EA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const yy = t * 0.29;
    const rr = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.145 * (1.06 - t * 0.22);
    pts.push(new THREE.Vector2(Math.max(0.002, rr), yy));
  }
  const pGeo = new THREE.LatheGeometry(pts, 24);
  // Subtle authentic peach cleft groove down one side!
  const pos = pGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vz = pos.getZ(i);
    const a = Math.atan2(vz, vx);
    const cleft = 1 - 0.10 * Math.exp(-Math.pow(a - Math.PI / 2, 2) * 14);
    pos.setX(i, vx * cleft);
    pos.setZ(i, vz * cleft);
  }
  pGeo.computeVertexNormals();
  const peach = new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 }));
  peach.castShadow = true;
  g.add(peach);

  const leafMat = sMat(0x5F8D4E, { roughness: 0.52, side: THREE.DoubleSide });
  [-1, 1].forEach(d => {
    const lf = new THREE.Mesh(mintLeafGeoShared, leafMat);
    lf.scale.setScalar(1.15);
    lf.position.set(d * 0.04, 0.025, 0.02);
    lf.rotation.set(1.15, d * 0.95, d * 0.22);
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

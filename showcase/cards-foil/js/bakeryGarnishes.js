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
      bumpScale: 0.014,
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.34,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide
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
      roughness: 0.28,
      clearcoat: 0.42,
      clearcoatRoughness: 0.24,
      side: THREE.DoubleSide
    }),
    figSkin: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('fig_skin'),
      roughness: 0.56,
      metalness: 0.0,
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
    durianFlesh: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('durian_flesh'),
      bumpMap: createFruitBumpTexture('durian_flesh'),
      bumpScale: 0.032,
      roughness: 0.48,
      clearcoat: 0.14,
      clearcoatRoughness: 0.42,
      metalness: 0.0,
      side: THREE.DoubleSide
    }),
    toastedCoconutChip: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('toasted_coconut_chip'),
      bumpMap: createFruitBumpTexture('toasted_coconut_chip'),
      bumpScale: 0.016,
      roughness: 0.60,
      metalness: 0.0,
      side: THREE.DoubleSide
    }),
    lycheeFlesh: new THREE.MeshPhysicalMaterial({
      map: createFruitCutTexture('lychee_flesh'),
      roughness: 0.24,
      clearcoat: 0.56,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.94
    }),
    ladyfingerBiscuit: new THREE.MeshStandardMaterial({
      map: createFruitCutTexture('ladyfinger_biscuit'),
      bumpMap: createFruitBumpTexture('ladyfinger_biscuit'),
      bumpScale: 0.022,
      roughness: 0.72,
      metalness: 0.0
    }),
    rosePetalMap: createFruitCutTexture('rose_petal'),
    rosePetalBump: createFruitBumpTexture('rose_petal'),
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

// Helper: Mathematically weld split CylinderGeometry seam normals (iu=0 vs iu=radialSegments) -> 100% ZERO vertical seam line on ALL 50 cakes!
function weldCylinderSeam(geo, radialSegments, heightSegments) {
  const pos = geo.attributes.position;
  const stride = radialSegments + 1;
  // 1. Snap seam positions identically before computing face normals
  for (let iv = 0; iv <= heightSegments; iv++) {
    const i0 = iv * stride;
    const i1 = i0 + radialSegments;
    if (i1 < pos.count) {
      pos.setXYZ(i1, pos.getX(i0), pos.getY(i0), pos.getZ(i0));
    }
  }
  geo.computeVertexNormals();
  // 2. Average & normalize seam vertex normals across iu=0 and iu=radialSegments
  const norm = geo.attributes.normal;
  for (let iv = 0; iv <= heightSegments; iv++) {
    const i0 = iv * stride;
    const i1 = i0 + radialSegments;
    if (i1 < norm.count) {
      let nx = norm.getX(i0) + norm.getX(i1);
      let ny = norm.getY(i0) + norm.getY(i1);
      let nz = norm.getZ(i0) + norm.getZ(i1);
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      norm.setXYZ(i0, nx, ny, nz);
      norm.setXYZ(i1, nx, ny, nz);
    }
  }
  norm.needsUpdate = true;
  // 3. Rotate UV seam to rear (-Z) as extra safeguard
  geo.rotateY(Math.PI);
}

// 0. V7 C.R.A.F.T. Seam-Free Sculpted Artisan Cake Body (100% welded 360° normals, soft hand-frosted shoulder, 3D wavy spatula ridges, OR 16-layer physical ruffled mille-crepe!)
export function makeArtisanCakeBody(grp, r, h, sideMat, topMat, opts = {}) {
  const kind = opts.kind || 'frosted'; // 'frosted' | 'crepe' | 'smooth' | 'naked'

  if (kind === 'crepe') {
    // V7 Continuous Seamless Ultra-High-Res Sculpted 16-Layer Wavy Mille-Crepe Body (ZERO seam + ZERO sawtooth discs!)
    const layers = opts.layers || 16;
    const radSegs = 80, hSegs = 64;
    const geo = new THREE.CylinderGeometry(r, r * 1.012, h, radSegs, hSegs, false);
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
    weldCylinderSeam(geo, radSegs, hSegs);
    const m = new THREE.Mesh(geo, [sideMat, topMat, opts.botMat || topMat]);
    m.position.y = h * 0.5;
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
    addPaperMountingTabs(grp, r);
    return m;
  }

  // Sculpted high-res organic cylinder with soft rounded hand-frosted top shoulder & optional 3D horizontal spatula waves ("波纹抹面")
  const radSegs = 72, hSegs = 26;
  const geo = new THREE.CylinderGeometry(r, r * 1.006, h, radSegs, hSegs, false);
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
  weldCylinderSeam(geo, radSegs, hSegs);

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
    weldCylinderSeam(bGeo, 64, 6);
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

// V8-R2 Snug Overlapping Piped Fluted Star-Tip Foot Shell Border ("底部花边" — hugs cake base continuously shoulder-to-shoulder!)
export function addShellBorder(grp, r, y, count = 32, col = 0xFFFBF2, sc = 0.80) {
  const mat = sMat(col, { roughness: 0.42, clearcoat: 0.06, clearcoatRoughness: 0.48 });
  const n = Math.max(count, 32);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const m = new THREE.Mesh(rosetteGeoShared, mat);
    m.position.set(Math.cos(a) * (r + 0.032), y - 0.004, Math.sin(a) * (r + 0.032));
    m.scale.set(sc * 0.84, sc * 0.74, sc * 0.84);
    m.rotation.order = 'YXZ';
    m.rotation.y = -a + Math.PI / 2;
    m.rotation.x = 0.36;
    m.castShadow = true;
    m.receiveShadow = true;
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
  // V7 Daintier patisserie-authentic strawberry proportions (~17% smaller per user feedback!) + organic cluster variation
  const seed = Math.abs(Math.sin(x * 37.3 + z * 53.7));
  const scVar = sc * 0.83 * (0.91 + seed * 0.18);
  g.position.set(x, y - 0.006 * scVar, z);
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
  // V8-R2 Classic plump ripe Hongyan strawberry heart cross-section (broad rounded base shoulders -> graceful natural strawberry apex, ZERO beet-oval & ZERO sharp triangle!)
  const shape = new THREE.Shape();
  const segs = 28;
  shape.moveTo(0, 0.002);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = broad flat-rounded calyx base, 1 = softly rounded berry heart apex
    const y = t * 0.222;
    const dome = Math.sin(Math.pow(t, 0.56) * Math.PI);
    const heart = 1.24 * Math.pow(1 - t * 0.62, 0.78);
    const r = dome * 0.095 * heart;
    shape.lineTo(r, y);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const y = t * 0.222;
    const dome = Math.sin(Math.pow(t, 0.56) * Math.PI);
    const heart = 1.24 * Math.pow(1 - t * 0.62, 0.78);
    const r = dome * 0.095 * heart;
    shape.lineTo(-r, y);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / 0.22) + 0.5;
    const v = 1 - (pos.getY(i) / 0.222);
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

// 5. V7-R2 C.R.A.F.T. 3 Crisp-Faced Irregular Hand-Cut Juicy Mango Chunks (asymmetric hand-chopped polygons with soft juicy bevels — ZERO bricks & ZERO caterpillar/croissant blobs!)
function makeOrganicMangoChunkVariant(variant = 0) {
  // 3 genuinely irregular casual hand-chopped mango chunk outlines (asymmetric 4- and 5-sided knife cuts!)
  const outlines = [
    // Variant 0: Casual hand-diced asymmetric pentagon chunk
    [[-0.46, -0.34], [0.34, -0.46], [0.54, 0.06], [0.16, 0.48], [-0.42, 0.34]],
    // Variant 1: Slanted hand-sliced irregular trapezoid chunk
    [[-0.48, -0.26], [0.46, -0.40], [0.38, 0.42], [-0.30, 0.38]],
    // Variant 2: Thick irregular curved-cheek mango wedge chunk
    [[-0.46, -0.36], [0.50, -0.20], [0.26, 0.44], [-0.38, 0.28]]
  ];
  const pts = outlines[variant % outlines.length];
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    // Softly round each knife-cut corner while preserving crisp hand-sliced flat edges!
    const p1x = curr[0] * 0.78 + prev[0] * 0.22;
    const p1y = curr[1] * 0.78 + prev[1] * 0.22;
    const p2x = curr[0] * 0.78 + next[0] * 0.22;
    const p2y = curr[1] * 0.78 + next[1] * 0.22;
    if (i === 0) s.moveTo(p1x, p1y);
    else s.lineTo(p1x, p1y);
    s.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.055,
    bevelSegments: 3,
    curveSegments: 6
  });
  geo.center();
  geo.rotateX(-Math.PI / 2);

  // Subtle organic hand-cut top tilt & slight juicy cheek curve + clean normalized UVs (ZERO ExtrudeGeometry plaid tiling!)
  const pos = geo.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // Gentle non-uniform knife angle slant on top face so no two chunks look like machine-stamped boxes
    const slant = (variant === 0 ? 0.14 * x : variant === 1 ? -0.12 * z : 0.10 * x - 0.10 * z);
    y = y * (0.94 + slant * 0.45) + slant * 0.14;
    pos.setXYZ(i, x, y, z);
    const u = THREE.MathUtils.clamp((x + 0.65) / 1.30 + y * 0.18, 0.08, 0.92);
    const v = THREE.MathUtils.clamp((z + 0.60) / 1.20 + y * 0.22, 0.08, 0.92);
    uvs.push(u, v);
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// V7-R2 Clean Outward-Facing Solid Fibrous Curved Mango Cheek Petal (ZERO notch, ZERO inside-out culling, ZERO cake wall bleed!)
function makeMangoCrescentGeo(asym = 0) {
  const segsV = 22;
  const ringSegs = 24;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0 = rounded bottom base, 1 = smooth rounded mango cheek tip
    const y = (v - 0.5) * 0.345;
    // Softly rounded natural sliced mango cheek profile (plump broad rounded top arch — matches cake-v2-19.jpg, ZERO sharp pointy tip!)
    const env = Math.pow(Math.sin(Math.pow(v, 0.86) * Math.PI), 0.62);
    const halfW = Math.max(0.005, env * 0.106 * (1.02 - v * 0.08));
    const halfT = Math.max(0.003, Math.pow(Math.sin(v * Math.PI), 0.72) * 0.020);
    const xCenter = Math.sin(v * Math.PI) * (0.010 + asym * 0.008);

    for (let iu = 0; iu <= ringSegs; iu++) {
      const th = (iu / ringSegs) * Math.PI * 2;
      const cx = Math.cos(th);
      const sz = Math.sin(th);
      const px = xCenter + cx * halfW;
      // Gently cupped concave curve hugging the round cake wall smoothly!
      const cupZ = -(px * px) * 0.95 - (y * y) * 0.18;
      const pz = cupZ + sz * halfT;
      positions.push(px, y, pz);
      const uTex = 0.08 + (cx * 0.5 + 0.5) * 0.84;
      const vTex = 0.08 + v * 0.84;
      uvs.push(uTex, vTex);
    }
  }
  const stride = ringSegs + 1;
  // FIXED outward-pointing winding (a, c, b / b, c, d) so normals face OUTWARD toward the viewer!
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < ringSegs; iu++) {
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
  const norm = geo.attributes.normal;
  for (let iv = 0; iv <= segsV; iv++) {
    const i0 = iv * stride;
    const i1 = i0 + ringSegs;
    let nx = norm.getX(i0) + norm.getX(i1);
    let ny = norm.getY(i0) + norm.getY(i1);
    let nz = norm.getZ(i0) + norm.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(i0, nx / len, ny / len, nz / len);
    norm.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  return geo;
}

const mangoChunkGeos = [
  makeOrganicMangoChunkVariant(0),
  makeOrganicMangoChunkVariant(1),
  makeOrganicMangoChunkVariant(2)
];
const mangoCrescentGeos = [
  makeMangoCrescentGeo(-0.4),
  makeMangoCrescentGeo(0.2),
  makeMangoCrescentGeo(0.8)
];

export function addMangoCube(grp, x, y, z, sz = 0.135, rx = 0.1, ry = 0.4, rz = 0.08) {
  const mats = getFruitMats();
  const hash = Math.abs(Math.round(x * 73 + z * 137 + y * 51));
  const geo = mangoChunkGeos[hash % mangoChunkGeos.length];
  const m = new THREE.Mesh(geo, mats.mangoFlesh);
  const s1 = Math.abs(Math.sin(x * 29.7 + z * 43.1));
  const s2 = Math.abs(Math.cos(x * 19.3 - z * 37.9));
  m.scale.set(sz * (0.96 + s1 * 0.34), sz * (0.88 + s2 * 0.28), sz * (0.94 + (1 - s1) * 0.34));
  m.position.set(x, y, z);
  m.rotation.set(rx + (s1 - 0.5) * 0.26, ry + s2 * 2.2, rz + (s2 - 0.5) * 0.24);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

export function addMangoSlice(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const m = new THREE.Mesh(mangoCrescentGeos[0], mats.mangoFlesh);
  m.scale.setScalar(sc * 1.05);
  m.position.set(x, y, z);
  m.rotation.set(0.08, rotY, 0.22);
  m.castShadow = true;
  grp.add(m);
  return m;
}

// 5b. Tightly overlapping solid notch-free curved fibrous golden mango petals clearing the cake wall cleanly (No.19!)
export function addMangoPetalSkirt(grp, r, yCenter = 0.19, count = 28) {
  const mats = getFruitMats();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const geo = mangoCrescentGeos[i % mangoCrescentGeos.length];
    const m = new THREE.Mesh(geo, mats.mangoFlesh);
    const hVar = 0.94 + ((i * 7) % 5) * 0.028;
    const wVar = 1.18 + ((i * 3) % 4) * 0.04;
    m.scale.set(wVar, 1.15 * hVar, 1.05);
    // Sit cleanly outside the frosted wave crests (r + 0.036) so ZERO white cream pokes through any petal!
    m.position.set(Math.cos(a) * (r + 0.036), yCenter + ((i % 3) - 1) * 0.006, Math.sin(a) * (r + 0.036));
    m.rotation.order = 'YXZ';
    m.rotation.y = -a + Math.PI / 2 + 0.16;
    m.rotation.z = 0.30 + ((i % 3) - 1) * 0.025;
    m.rotation.x = -0.04;
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  }
}

// 5c. Juicy Plump Ruby-Pink Pomelo Citrus Flesh Segment Cluster (tight glistening ruby-grapefruit crescent wedge, ZERO pink coral sticks!)
export function addPomeloPulpCluster(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y - 0.025, z);
  g.rotation.y = Math.atan2(x, z);
  g.scale.setScalar(sc);
  const mat1 = sMat(0xE64B5D, { roughness: 0.18, clearcoat: 0.78, transparent: true, opacity: 0.92 });
  const mat2 = sMat(0xF57A88, { roughness: 0.20, clearcoat: 0.72, transparent: true, opacity: 0.88 });
  // Plump glistening ruby pomelo segment core cushioned with tightly nestled translucent citrus vesicles
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mat1);
  core.scale.set(1.25, 0.72, 0.85);
  core.position.y = 0.022;
  g.add(core);
  const sacGeo = new THREE.SphereGeometry(0.018, 8, 6);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const ring = i < 10 ? 0.038 : 0.018;
    const s = new THREE.Mesh(sacGeo, i % 2 === 0 ? mat1 : mat2);
    s.scale.set(1.35, 0.75, 0.82);
    s.position.set(Math.cos(a) * ring * 1.2, 0.024 + (i >= 10 ? 0.016 : (i % 2) * 0.008), Math.sin(a) * ring * 0.85);
    s.rotation.set(0.2, a, 0.25);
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

// 6. V7 C.R.A.F.T. Translucent Plump Whole Shine Muscat Emerald Grape with natural stem dimple!
export function addShineMuscatWhole(grp, x, y, z, sc = 1, rotY = 0) {
  const mats = getFruitMats();
  const seed = Math.abs(Math.sin(x * 31.7 + z * 47.3));
  const s = sc * (0.90 + seed * 0.20);
  const g = new THREE.Group();
  g.position.set(x, y + 0.070 * s, z);
  g.rotation.set(0.28 + (seed - 0.5) * 0.42, rotY + seed * 2.0, (seed - 0.5) * 0.32);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.086, 22, 16), mats.muscatSkin);
  m.scale.set(0.94 * s, 1.18 * s, 0.92 * s);
  m.castShadow = true;
  g.add(m);
  // Subtle brown-olive pedicel stem scar dimple
  const scar = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * s, 0.011 * s, 0.010 * s, 8), sMat(0x5B4A2A, { roughness: 0.82 }));
  scar.position.y = 0.098 * s;
  g.add(scar);
  grp.add(g);
  return g;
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

// 8. V7 Velvety-Dewy Clustered Ruby Raspberry (28 plump organic drupelets, zero plastic specular glare!)
export function addRaspberry(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const seed = Math.abs(Math.sin(x * 41.3 + z * 59.1));
  g.scale.setScalar(sc * (0.94 + seed * 0.12));
  g.rotation.set((seed - 0.5) * 0.14, seed * 3.1, (seed - 0.5) * 0.14);
  const mat1 = sMat(0xC2183E, { roughness: 0.46, clearcoat: 0.18, clearcoatRoughness: 0.42 });
  const mat2 = sMat(0xD4244C, { roughness: 0.48, clearcoat: 0.16, clearcoatRoughness: 0.44 });
  const drupe = new THREE.SphereGeometry(0.0255, 10, 8);
  const rings = [
    { y: 0.023, r: 0.046, n: 9 },
    { y: 0.056, r: 0.043, n: 8 },
    { y: 0.088, r: 0.032, n: 6 },
    { y: 0.114, r: 0.017, n: 4 },
    { y: 0.128, r: 0.0,   n: 1 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (i / Math.max(1, rg.n)) * Math.PI * 2 + ri * 0.45;
      const m = new THREE.Mesh(drupe, (i + ri) % 2 === 0 ? mat1 : mat2);
      const jitter = 0.94 + ((i * 3 + ri) % 3) * 0.06;
      m.scale.setScalar(jitter);
      m.position.set(Math.cos(a) * rg.r, rg.y, Math.sin(a) * rg.r);
      m.castShadow = true;
      g.add(m);
    }
  });
  grp.add(g);
  return g;
}

// 9. V8-R2 Watertight Solid 3D Quartered Fresh Fig Wedge (EXACT LatheGeometry coordinate alignment: x=r*sin(phi), z=r*cos(phi) -> ZERO gap/bowtie, ruby cut faces facing skyward!)
function figRadiusProfile(t) {
  return Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.165 * (1.16 - t * 0.60);
}

const FIG_WEDGE_SPAN = Math.PI * 0.56;

function makeQuarterFigSkinGeo(spanAngle = FIG_WEDGE_SPAN) {
  const pts = [];
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * 0.295;
    pts.push(new THREE.Vector2(Math.max(0.002, figRadiusProfile(t)), y));
  }
  // LatheGeometry uses x = r*sin(phi), z = r*cos(phi) -> curved skin sits symmetrically around +Z!
  return new THREE.LatheGeometry(pts, 18, -spanAngle * 0.5, spanAngle);
}

function makeQuarterFigCutFaceGeo(phiAngle) {
  // Build cut-plane directly in the exact LatheGeometry (x=r*sin(phi), z=r*cos(phi)) plane -> 100% WATERTIGHT seam with skin!
  const segsV = 22;
  const segsU = 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  const sPhi = Math.sin(phiAngle);
  const cPhi = Math.cos(phiAngle);
  // Inward perpendicular normal direction for slight juicy seed-cavity concave dimple
  const nSign = phiAngle > 0 ? -1 : 1;
  const nx = cPhi * nSign;
  const nz = -sPhi * nSign;

  for (let iv = 0; iv <= segsV; iv++) {
    const t = iv / segsV;
    const y = t * 0.295;
    const rMax = Math.max(0.002, figRadiusProfile(t));
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU; // 0 = center spine, 1 = curved outer skin rim
      const rad = u * rMax;
      const dimple = Math.sin(u * Math.PI) * Math.sin(t * Math.PI) * 0.006;
      positions.push(rad * sPhi + nx * dimple, y, rad * cPhi + nz * dimple);
      uvs.push(u, 1 - t);
    }
  }
  const stride = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      if (phiAngle > 0) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const figWedgeSkinGeo = makeQuarterFigSkinGeo(FIG_WEDGE_SPAN);
const figWedgeFaceGeoL = makeQuarterFigCutFaceGeo(-FIG_WEDGE_SPAN * 0.5);
const figWedgeFaceGeoR = makeQuarterFigCutFaceGeo(+FIG_WEDGE_SPAN * 0.5);

export function addFigWedge(grp, x, y, z, sc = 1, rotY = 0, lean = 0.52) {
  // V8-R2 Solid Watertight Quartered Fresh Fig Wedge: rests naturally on its plum-olive belly (+Z rotated down) with BOTH broad crimson seeded cut faces facing UP & OUTWARD!
  const mats = getFruitMats();
  const g = new THREE.Group();
  const seed = Math.abs(Math.sin(x * 23.1 + z * 37.9));
  g.position.set(x, y + 0.015 * sc, z);
  g.rotation.order = 'YXZ';
  g.rotation.set(0, rotY, 0);
  g.scale.setScalar(sc * 0.96);

  const wedge = new THREE.Group();
  // Rotate +X by +1.05 rad -> moves curved skin belly (+Z) DOWN onto the cream, and tilts the open ruby V-cut (-Z) UPWARD toward viewer!
  wedge.rotation.order = 'XYZ';
  wedge.rotation.x = 1.02 + (lean - 0.52) * 0.45 + (seed - 0.5) * 0.14;
  wedge.rotation.z = (seed - 0.5) * 0.24;
  wedge.position.set(0, 0.11, -0.06);

  const skin = new THREE.Mesh(figWedgeSkinGeo, mats.figSkin);
  skin.castShadow = true;
  skin.receiveShadow = true;
  wedge.add(skin);

  const faceL = new THREE.Mesh(figWedgeFaceGeoL, mats.figCut);
  faceL.castShadow = true;
  wedge.add(faceL);

  const faceR = new THREE.Mesh(figWedgeFaceGeoR, mats.figCut);
  faceR.castShadow = true;
  wedge.add(faceR);

  g.add(wedge);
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

// V7 Authentic Thin Curved Flaky Toasted Coconut Chip (ONE seamless organic double-curved mesh, ZERO detached torus rim!)
function makeToastedCoconutChipGeo(variant = 0) {
  const segsU = 14, segsV = 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0..1 width across chip
    const vv = (v - 0.5) * 2; // -1..1
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU; // 0..1 length along curved chip
      const uu = (u - 0.5) * 2; // -1..1
      // Organic irregular crispy coconut shaving silhouette (rounded tapered ends + slight natural wavy margin)
      const endTaper = Math.pow(Math.max(0.04, 1 - uu * uu * 0.88), 0.55);
      const waveEdge = 1 + 0.12 * Math.sin(uu * 4.5 + variant * 1.7) + 0.08 * Math.cos(uu * 7.2);
      const lx = uu * 0.145;
      const lz = vv * 0.068 * endTaper * waveEdge;
      // Natural saddle-curled oven-toasted coconut flake curl!
      const archY = Math.cos(uu * Math.PI * 0.52) * 0.048 - Math.abs(vv) * 0.014 + 0.008 * Math.sin(uu * 3.2 + vv * 2.1 + variant);
      positions.push(lx, archY, lz);
      uvs.push(0.04 + u * 0.92, 0.04 + v * 0.92);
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
const coconutChipGeos = [
  makeToastedCoconutChipGeo(0),
  makeToastedCoconutChipGeo(1),
  makeToastedCoconutChipGeo(2)
];

export function addToastedCoconutChip(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.28) {
  const mats = getFruitMats();
  const hash = Math.abs(Math.round(x * 59 + z * 97));
  const m = new THREE.Mesh(coconutChipGeos[hash % coconutChipGeos.length], mats.toastedCoconutChip);
  m.position.set(x, y, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(tilt, rotY, ((hash % 5) - 2) * 0.14);
  m.scale.setScalar(sc * (0.92 + (hash % 3) * 0.10));
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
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

// 13. V7 Tightly-Packed Plump Shoulder-to-Shoulder Savoiardi Ladyfinger Biscuit Fence (ZERO white gaps between biscuits!)
export function addLadyfingerRing(grp, r, h = 0.64, count = 24, ribbonCol = 0xE8D8BE) {
  const mats = getFruitMats();
  const ringR = r + 0.044;
  // Compute exact plump ladyfinger width from circumference so every biscuit touches its neighbor tightly shoulder-to-shoulder!
  const arcPitch = (Math.PI * 2 * ringR) / count;
  const fingerRadius = Math.max(0.072, arcPitch * 0.515);
  const bodyLen = Math.max(0.22, h - fingerRadius * 1.85);
  const bisGeo = new THREE.CapsuleGeometry(fingerRadius, bodyLen, 8, 16);
  // Gently pillow-flatten front/back depth while keeping full plump shoulder width!
  const pos = bisGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    // Subtle authentic Savoiardi waist pinch + slight organic oven-baked surface swell
    const waist = 1 - 0.045 * Math.cos((vy / (h * 0.5)) * Math.PI);
    pos.setXYZ(i, vx * 1.04 * waist, vy, vz * 0.64);
  }
  bisGeo.computeVertexNormals();

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const b = new THREE.Mesh(bisGeo, mats.ladyfingerBiscuit);
    const hJitter = 0.985 + (i % 3) * 0.012;
    b.scale.set(1, hJitter, 1);
    b.position.set(Math.cos(a) * ringR, h * 0.50 + 0.012, Math.sin(a) * ringR);
    b.rotation.y = -a + Math.PI / 2;
    b.castShadow = true;
    b.receiveShadow = true;
    grp.add(b);
  }
  // Lush satin ribbon band hugging the plump ladyfinger wall tightly
  const ribMat = sMat(ribbonCol, { roughness: 0.28, metalness: 0.10, clearcoat: 0.22 });
  const bandR = ringR + fingerRadius * 0.68;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(bandR, bandR, 0.082, 56, 1, true), ribMat);
  band.position.y = h * 0.45;
  grp.add(band);

  // Sculpted double-loop satin ribbon bow in front
  const bow = new THREE.Group();
  bow.position.set(0, h * 0.45, bandR + 0.014);
  [-1, 1].forEach(dir => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.024, 10, 22), ribMat);
    loop.scale.set(1.38, 0.72, 0.52);
    loop.position.set(dir * 0.102, 0.016, 0.012);
    loop.rotation.z = dir * 0.22;
    loop.castShadow = true;
    bow.add(loop);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.020, -0.008, 0.012),
      new THREE.Vector3(dir * 0.068, -0.105, 0.024),
      new THREE.Vector3(dir * 0.095, -0.225, 0.014)
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.020, 8, false), ribMat);
    tail.scale.set(1.3, 1, 0.28);
    tail.castShadow = true;
    bow.add(tail);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), ribMat);
  knot.scale.set(1.15, 0.92, 0.78);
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
  weldCylinderSeam(colGeo, 64, 6);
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

// V8-R2 Lush Compact Delicate Ruffled Silk-Pleated Taro Puree Ribbon Sheet (9 tight organic undulating paper-thin folds — matches Image 5 Left!)
export function addTaroRibbons(grp, y, r = 0.44, col = 0xB892C4) {
  const mat = sMat(col, { roughness: 0.56, side: THREE.DoubleSide });
  const pts = [];
  const passes = 9.0;
  const steps = 280;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -r * 0.72 + t * r * 1.44;
    const env = Math.sqrt(Math.max(0.14, 1 - Math.pow((t - 0.5) * 1.80, 2)));
    // Softly hand-waved organic accordion folds (slightly wavering like real piped taro paste!)
    const handWobble = Math.sin(t * Math.PI * 23) * 0.018;
    const x = Math.sin(t * Math.PI * passes) * r * 0.88 * env + handWobble;
    const endTuck = Math.pow(Math.sin(t * Math.PI), 0.40);
    const yy = y + 0.002 + endTuck * 0.008;
    pts.push(new THREE.Vector3(x, yy, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const segsU = 260;
  // Crisp thin ruffled ribbon profile (thickness 0.012, height 0.056 with delicate curved lip!)
  const profPts = [
    [-0.006, 0.000],
    [-0.007, 0.018],
    [-0.006, 0.038],
    [-0.002, 0.054],
    [ 0.002, 0.054],
    [ 0.006, 0.038],
    [ 0.007, 0.018],
    [ 0.006, 0.000]
  ];
  const segsV = profPts.length - 1;
  const positions = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let iu = 0; iu <= segsU; iu++) {
    const u = iu / segsU;
    const p = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const right = new THREE.Vector3().crossVectors(up, tan).normalize();
    // Lush organic scalloped hand-piped ribbon ruffle wave along upper crest!
    const ruffle = Math.sin(u * Math.PI * 52) * 0.0055 + Math.cos(u * Math.PI * 29) * 0.0032;
    const endFade = Math.pow(Math.sin(u * Math.PI), 0.30);

    for (let iv = 0; iv <= segsV; iv++) {
      const [offR, offH] = profPts[iv];
      const hVal = offH * (0.50 + 0.50 * endFade) + (offH > 0.03 ? ruffle : 0);
      const leanR = offR + (offH > 0.02 ? Math.sin(u * Math.PI * passes) * 0.008 : 0);
      positions.push(
        p.x + right.x * leanR,
        p.y + hVal,
        p.z + right.z * leanR
      );
    }
  }
  const stride = segsV + 1;
  for (let iu = 0; iu < segsU; iu++) {
    for (let iv = 0; iv < segsV; iv++) {
      const a = iu * stride + iv;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const ribbon = new THREE.Mesh(geo, mat);
  ribbon.castShadow = true;
  ribbon.receiveShadow = true;
  grp.add(ribbon);
  return ribbon;
}

// V8 Delicate Thin Fluted Purple Taro Ribbon Nest cradling each mochi ball on No.07 (replaces thick rubber donuts!)
export function addTaroMochiNest(grp, x, y, z, col = 0xB892C4) {
  const mat = sMat(col, { roughness: 0.56 });
  for (let ring = 0; ring < 2; ring++) {
    const rad = 0.114 - ring * 0.016;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.013, 8, 28), mat);
    torus.rotation.x = Math.PI / 2;
    torus.position.set(x, y + 0.011 + ring * 0.014, z);
    torus.scale.set(1.04, 1.02, 0.72);
    torus.castShadow = true;
    torus.receiveShadow = true;
    grp.add(torus);
  }
}

// V8 Sparkling 24-Cube Crystalline Coconut-Water Jelly Mountain (No.36 Pandan Coconut — matches Image 4 Left 1:1!)
export function addCrystalCoconutJellyMound(grp, yTop) {
  const jShape = new THREE.Shape();
  const jw = 0.056;
  jShape.moveTo(-jw + 0.012, -jw);
  jShape.lineTo(jw - 0.012, -jw); jShape.quadraticCurveTo(jw, -jw, jw, -jw + 0.012);
  jShape.lineTo(jw, jw - 0.012); jShape.quadraticCurveTo(jw, jw, jw - 0.012, jw);
  jShape.lineTo(-jw + 0.012, jw); jShape.quadraticCurveTo(-jw, jw, -jw, jw - 0.012);
  jShape.lineTo(-jw, -jw + 0.012); jShape.quadraticCurveTo(-jw, -jw, -jw + 0.012, -jw);
  const cubeGeo = new THREE.ExtrudeGeometry(jShape, {
    depth: 0.088,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.011,
    bevelSegments: 3
  });
  cubeGeo.center();

  const matA = new THREE.MeshPhysicalMaterial({
    color: 0xF7FAF4,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.76
  });
  const matB = new THREE.MeshPhysicalMaterial({
    color: 0xEDF4EA,
    roughness: 0.12,
    metalness: 0.0,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
    transparent: true,
    opacity: 0.84
  });

  // Base layer: 13 cubes closely heaped across center (r ~0.34)
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + (i % 2) * 0.15;
    const rad = i < 4 ? 0.11 : 0.28 + (i % 3) * 0.04;
    const m = new THREE.Mesh(cubeGeo, i % 2 === 0 ? matA : matB);
    const sc = 0.88 + (i % 4) * 0.10;
    m.scale.set(sc, sc * 0.88, sc * 0.96);
    m.position.set(Math.cos(a) * rad, yTop + 0.044, Math.sin(a) * rad);
    m.rotation.set((i % 3 - 1) * 0.16, a * 1.4 + 0.3, ((i + 1) % 3 - 1) * 0.14);
    m.castShadow = true;
    grp.add(m);
  }
  // Upper glistening peak layer: 11 cubes piled naturally into a frosty crystal mound!
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.4;
    const rad = i < 3 ? 0.06 : 0.18 + (i % 2) * 0.04;
    const m = new THREE.Mesh(cubeGeo, i % 2 === 1 ? matA : matB);
    const sc = 0.84 + (i % 3) * 0.11;
    m.scale.set(sc, sc * 0.90, sc * 0.92);
    m.position.set(Math.cos(a) * rad, yTop + 0.105 + (i < 3 ? 0.048 : 0), Math.sin(a) * rad);
    m.rotation.set((i % 3 - 1) * 0.24, a * 1.7, (i % 2 ? 0.18 : -0.15));
    m.castShadow = true;
    grp.add(m);
  }
}

// V9-R2 Painterly Luminous Amber-Honey Osmanthus & Rice-Wine Crystal Jelly Puck (FIXED upward Lathe normals! Matches cake-v2-38.jpg 1:1!)
export function addOsmanthusJellyDome(grp, yTop, r = 0.62) {
  // 1. Thick beveled crystal-gloss golden amber-honey jelly puck (ordered BOTTOM-TO-TOP so Lathe normals face 100% UPWARD & OUTWARD!)
  const H_JELLY = 0.072;
  const pts = [
    new THREE.Vector2(r * 0.985, 0.0),
    new THREE.Vector2(r * 1.000, H_JELLY * 0.25),
    new THREE.Vector2(r * 0.995, H_JELLY * 0.62),
    new THREE.Vector2(r * 0.968, H_JELLY * 0.84),
    new THREE.Vector2(r * 0.915, H_JELLY * 0.95),
    new THREE.Vector2(r * 0.800, H_JELLY * 0.99),
    new THREE.Vector2(r * 0.520, H_JELLY * 1.00),
    new THREE.Vector2(r * 0.220, H_JELLY * 1.005),
    new THREE.Vector2(0.001,     H_JELLY * 1.008)
  ];
  const jellyGeo = new THREE.LatheGeometry(pts, 64);
  const jPos = jellyGeo.attributes.position;
  const jUvs = [];
  for (let i = 0; i < jPos.count; i++) {
    const px = jPos.getX(i), py = jPos.getY(i), pz = jPos.getZ(i);
    const a = Math.atan2(pz, px);
    const nr = Math.hypot(px, pz) / r;
    if (py > H_JELLY * 0.72) {
      const ripple = Math.sin(nr * 10 + a * 3) * 0.0018 * Math.sin(nr * Math.PI);
      jPos.setY(i, py + ripple);
    }
    jUvs.push(0.5 + px / (r * 2.02), 0.5 + pz / (r * 2.02));
  }
  jellyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(jUvs, 2));
  jellyGeo.computeVertexNormals();

  const jellyTex = createFruitCutTexture('osmanthus_jelly');
  const jellyMat = new THREE.MeshPhysicalMaterial({
    map: jellyTex,
    color: 0xFFF5D8,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.90
  });
  const dome = new THREE.Mesh(jellyGeo, jellyMat);
  dome.position.y = yTop + 0.001;
  dome.castShadow = true;
  dome.receiveShadow = true;
  grp.add(dome);

  // Subtle luminous warm honey rim base disc underneath so translucent edges glow like real backlit crystal agar jelly!
  const glowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(r * 0.98, 48),
    sMat(0xF6BE38, { roughness: 0.25, emissive: 0x6B3A00, emissiveIntensity: 0.16 })
  );
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.y = yTop + 0.002;
  grp.add(glowDisc);

  // 2. Organic plump 4-petal sculpted golden dried osmanthus blossoms (rounded cupped petals + tiny golden heart — ZERO sharp "+" crosses!)
  const petalGeo = new THREE.SphereGeometry(0.0082, 7, 6);
  petalGeo.scale(1.35, 0.34, 0.86);
  const flMats = [
    sMat(0xE8A018, { roughness: 0.38, clearcoat: 0.35 }),
    sMat(0xF6C03C, { roughness: 0.34, clearcoat: 0.40 }),
    sMat(0xC2720C, { roughness: 0.44, clearcoat: 0.28 })
  ];
  const budMat = sMat(0x8E4A06, { roughness: 0.55 });

  // Natural artisanal clusters (like cake-v2-38.jpg: dense fragrant sprays near center-left & drifting outward gracefully!)
  const clusters = [
    { cx: -0.06, cz:  0.04, n: 18, spread: 0.16 },
    { cx:  0.10, cz:  0.12, n: 14, spread: 0.15 },
    { cx: -0.18, cz: -0.06, n: 12, spread: 0.14 },
    { cx:  0.02, cz: -0.12, n: 11, spread: 0.15 },
    { cx:  0.22, cz: -0.02, n: 10, spread: 0.14 },
    { cx:  0.00, cz:  0.00, n: 24, spread: r * 0.78 }
  ];
  let idx = 0;
  clusters.forEach(cl => {
    for (let k = 0; k < cl.n; k++) {
      idx++;
      const h1 = Math.abs(Math.sin(idx * 127.1 + 19.3));
      const h2 = Math.abs(Math.sin(idx * 269.5 + 41.7));
      const h3 = Math.abs(Math.cos(idx * 419.2 + 9.4));
      const a = h2 * Math.PI * 2;
      const d = Math.pow(h1, 0.85) * cl.spread;
      const px = cl.cx + Math.cos(a) * d;
      const pz = cl.cz + Math.sin(a) * d;
      if (Math.hypot(px, pz) > r * 0.84) continue;
      const fg = new THREE.Group();
      const sc = 0.78 + h3 * 0.58;
      const mat = flMats[idx % flMats.length];
      for (let p = 0; p < 4; p++) {
        const pa = (p / 4) * Math.PI * 2 + 0.25;
        const pm = new THREE.Mesh(petalGeo, mat);
        pm.position.set(Math.cos(pa) * 0.0085, 0.002, Math.sin(pa) * 0.0085);
        pm.rotation.set(0.18, -pa, 0.12);
        fg.add(pm);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 5), budMat);
      center.position.y = 0.003;
      fg.add(center);
      fg.scale.setScalar(sc);
      fg.position.set(px, yTop + H_JELLY + 0.001 + (idx % 3) * 0.0012, pz);
      fg.rotation.set((h1 - 0.5) * 0.24, h2 * Math.PI * 2, (h3 - 0.5) * 0.24);
      grp.add(fg);
    }
  });

  // 3. Soft glistening translucent rice-wine pearls & golden honey micro-droplets nestled smoothly into the jelly surface
  const riceMat = new THREE.MeshPhysicalMaterial({
    color: 0xFFFBF0,
    roughness: 0.12,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.76
  });
  const riceGeo = new THREE.SphereGeometry(0.010, 8, 6);
  for (let i = 0; i < 32; i++) {
    const h1 = Math.abs(Math.sin(i * 93.7 + 11.1));
    const h2 = Math.abs(Math.cos(i * 211.3 + 27.9));
    const rad = Math.pow(h1, 1.05) * r * 0.74;
    const ang = h2 * Math.PI * 2 + i * 0.55;
    const rc = new THREE.Mesh(riceGeo, riceMat);
    rc.scale.set(1.42, 0.45, 0.85);
    rc.position.set(Math.cos(ang) * rad, yTop + H_JELLY - 0.001, Math.sin(ang) * rad);
    rc.rotation.y = ang;
    grp.add(rc);
  }
}

// 15b. V7-R2 Creamy Evenly Hand-Spread Musang King Durian Flesh Frosting Mound (FIXED upward +Y winding! Matches cake-v2-05.jpg!)
export function addDurianFleshMound(grp, yTop, r = 0.58) {
  const mats = getFruitMats();
  const radSegs = 56, ringSegs = 24;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let ir = 0; ir <= ringSegs; ir++) {
    const nr = ir / ringSegs; // 0 = center, 1 = softly feathered outer edge
    for (let ia = 0; ia <= radSegs; ia++) {
      const a = (ia / radSegs) * Math.PI * 2;
      const edgeWave = 1 + 0.052 * Math.sin(a * 5 + 0.7) + 0.030 * Math.cos(a * 9 - 0.4);
      const rad = nr * r * edgeWave;
      // Rich pillowy hand-spread durian frosting dome + organic spatula waves & creamy fibrous ripples!
      const baseDome = Math.pow(Math.cos(nr * Math.PI * 0.5), 0.78) * 0.155;
      const spatulaSwirl = Math.sin(nr * 15.0 - a * 2.0) * 0.016 * Math.sin(nr * Math.PI);
      const fibrousLumps = (Math.sin(a * 7 + nr * 11) * 0.010 + Math.cos(a * 11 - nr * 16) * 0.008) * (1 - nr * 0.65);
      const yy = Math.max(0.004, baseDome + spatulaSwirl + fibrousLumps);
      const px = Math.cos(a) * rad;
      const pz = Math.sin(a) * rad;
      positions.push(px, yy, pz);
      uvs.push(0.5 + (px / (r * 2.15)), 0.5 + (pz / (r * 2.15)));
    }
  }
  const stride = radSegs + 1;
  // FIXED upward-pointing (+Y) triangle winding (a, b, c / b, d, c)!
  for (let ir = 0; ir < ringSegs; ir++) {
    for (let ia = 0; ia < radSegs; ia++) {
      const a = ir * stride + ia;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  for (let ir = 0; ir <= ringSegs; ir++) {
    const i0 = ir * stride;
    const i1 = i0 + radSegs;
    let nx = norm.getX(i0) + norm.getX(i1);
    let ny = norm.getY(i0) + norm.getY(i1);
    let nz = norm.getZ(i0) + norm.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(i0, nx / len, ny / len, nz / len);
    norm.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  const mound = new THREE.Mesh(geo, mats.durianFlesh);
  mound.position.y = yTop - 0.002;
  mound.castShadow = true;
  mound.receiveShadow = true;
  grp.add(mound);
  return mound;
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

// 17. V8 Ornate Vintage Korean Lambeth Beaded Ruffle Swags, Vertical Drop-Fleurs & Blush Buttercream Bows (matches Image 6 Left 1:1!)
export function addLambethSwags(grp, r, yTop, swags = 8, creamCol = 0xFAF3E6, bowCol = 0xE8B4C2) {
  const cMat = sMat(creamCol, { roughness: 0.42 });
  const bMat = sMat(bowCol, { roughness: 0.44 });
  const beadGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const miniBeadGeo = new THREE.SphereGeometry(0.016, 8, 6);
  for (let s = 0; s < swags; s++) {
    const a0 = (s / swags) * Math.PI * 2;
    const a1 = ((s + 1) / swags) * Math.PI * 2;
    // Double beaded scalloped Lambeth buttercream garlands (plump overlapping piped shells along each draped swag!)
    [
      { sag: 0.16, beads: 11, geo: beadGeo, rOff: 0.028 },
      { sag: 0.25, beads: 13, geo: miniBeadGeo, rOff: 0.025 }
    ].forEach(({ sag, beads, geo, rOff }) => {
      const pts = [];
      for (let k = 0; k <= beads; k++) {
        const t = k / beads;
        const a = a0 + (a1 - a0) * t;
        const y = yTop - 0.08 - Math.sin(t * Math.PI) * sag;
        const px = Math.cos(a) * (r + rOff);
        const pz = Math.sin(a) * (r + rOff);
        pts.push(new THREE.Vector3(px, y, pz));
        const bd = new THREE.Mesh(geo, cMat);
        bd.scale.set(1.15, 0.92, 0.82);
        bd.position.set(px, y, pz);
        bd.castShadow = true;
        grp.add(bd);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.015, 7, false), cMat));
    });

    // Vintage piped vertical drop-fleur / baroque teardrop ornament centered under each swag (matches Image 6 Left!)
    const aMid = (a0 + a1) * 0.5;
    for (let d = 0; d < 3; d++) {
      const fl = new THREE.Mesh(d === 0 ? beadGeo : miniBeadGeo, cMat);
      fl.scale.set(0.85, 1.25 - d * 0.15, 0.72);
      fl.position.set(Math.cos(aMid) * (r + 0.026), yTop - 0.37 - d * 0.042, Math.sin(aMid) * (r + 0.026));
      grp.add(fl);
    }

    // Sculpted blush buttercream bow at each swag junction
    const bg = new THREE.Group();
    bg.position.set(Math.cos(a0) * (r + 0.036), yTop - 0.085, Math.sin(a0) * (r + 0.036));
    bg.rotation.y = -a0 + Math.PI / 2;
    bg.scale.setScalar(1.32);
    [-1, 1].forEach(d => {
      const lp = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.012, 8, 14), bMat);
      lp.scale.set(1.25, 0.78, 0.6);
      lp.position.set(d * 0.038, 0.006, 0.006);
      bg.add(lp);
      const tl = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.062, 4, 6), bMat);
      tl.position.set(d * 0.026, -0.045, 0.005);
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
    lf.scale.setScalar(1.12);
    lf.position.set(d * 0.085, 0.012, 0.025);
    lf.rotation.set(1.26, d * 0.95, d * 0.22);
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

// 21. V7-R3 C.R.A.F.T. Authentic Sculptural Wrapped French Garden Rose (petals wrap INWARD around rosebud heart with velvety recurved top lip — matches cake-v2-24.jpg 1:1!)
function makeRosePetalGeo(variant = 0) {
  const segsU = 14, segsV = 12;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0 = base claw, 1 = broad velvety rounded top rim
    // Lush wide semi-circular rose petal silhouette (widest at v=0.68, smooth round dome top — ZERO jagged tips!)
    const widthEnv = Math.pow(Math.sin(Math.pow(v, 0.58) * Math.PI * 0.98), 0.58);
    const halfW = 0.072 * Math.max(0.24, widthEnv);
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const uu = (u - 0.5) * 2; // -1..1 across petal width
      const px = uu * halfW;
      // Smooth rounded top edge with delicate subtle rose-petal cleft
      const topArch = Math.sqrt(Math.max(0.12, 1 - uu * uu * 0.45));
      const py = v * 0.112 * (0.84 + 0.16 * topArch) + Math.pow(v, 2.4) * 0.002 * Math.sin(uu * 3.0 + variant * 1.3);
      // CORRECT BOTANICAL CURVATURE: center bulges OUTWARD (+Z) while left & right edges wrap INWARD (-Z) hugging the rosebud!
      const wrapCup = 0.030 * (1 - uu * uu * 1.15) * Math.sin(v * Math.PI * 0.90);
      // Delicate graceful outward curl ONLY at the very top rim (v > 0.70)!
      const rolledLip = Math.pow(Math.max(0, (v - 0.68) / 0.32), 2.0) * 0.024 * (1 - uu * uu * 0.45);
      const pz = wrapCup + rolledLip;
      positions.push(px, py, pz);
      uvs.push(u, 1 - v);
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
const rosePetalGeos = [makeRosePetalGeo(0), makeRosePetalGeo(1), makeRosePetalGeo(2)];
const rosePetalGeoShared = rosePetalGeos[0];
const mintLeafGeoShared = makeMintLeafGeo();

export function addEdibleRose(grp, x, y, z, col = 0xE890A4, sc = 1) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  const seed = Math.abs(Math.sin(x * 31.3 + z * 47.9));
  g.position.set(x, y + 0.004, z);
  g.rotation.set((seed - 0.5) * 0.14, seed * Math.PI * 2, (seed - 0.5) * 0.14);
  g.scale.setScalar(sc * 0.90);

  const baseC = new THREE.Color(col);
  const whiteC = new THREE.Color(0xFFF8FA);
  const deepCol = baseC.clone().lerp(whiteC, 0.06);
  const midCol = baseC.clone().lerp(whiteC, 0.24);
  const outerCol = baseC.clone().lerp(whiteC, 0.46);

  const mkPetalMat = (c) => new THREE.MeshStandardMaterial({
    color: c,
    map: mats.rosePetalMap,
    bumpMap: mats.rosePetalBump,
    bumpScale: 0.008,
    roughness: 0.58,
    metalness: 0.0,
    emissive: c,
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide
  });
  const coreMat = mkPetalMat(deepCol);
  const midMat = mkPetalMat(midCol);
  const outerMat = mkPetalMat(outerCol);

  // Tightly spiraled tall velvety inner rosebud cone (forms crisp iconic rose center swirl!)
  const budHeart = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), coreMat);
  budHeart.scale.set(0.95, 1.48, 0.95);
  budHeart.position.y = 0.052;
  g.add(budHeart);

  // 4 cleanly wrapped concentric rose rings (22 broad cupped petals forming unmistakable spiral garden rose!)
  const rings = [
    { n: 3, rad: 0.015, tilt: 0.04, pSc: 0.68, mat: coreMat,  y: 0.030 },
    { n: 5, rad: 0.030, tilt: 0.16, pSc: 0.86, mat: coreMat,  y: 0.020 },
    { n: 6, rad: 0.048, tilt: 0.34, pSc: 1.04, mat: midMat,   y: 0.012 },
    { n: 8, rad: 0.066, tilt: 0.54, pSc: 1.16, mat: outerMat, y: 0.004 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (i / rg.n) * Math.PI * 2 + ri * 0.82;
      const p = new THREE.Mesh(rosePetalGeos[(i + ri) % rosePetalGeos.length], rg.mat);
      const vSc = rg.pSc * (0.96 + ((i * 5 + ri) % 3) * 0.03);
      p.scale.set(vSc, vSc * 1.10, vSc);
      p.position.set(Math.cos(a) * rg.rad, rg.y, Math.sin(a) * rg.rad);
      p.rotation.order = 'YXZ';
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = rg.tilt;
      p.rotation.z = 0.08;
      p.castShadow = true;
      p.receiveShadow = true;
      g.add(p);
    }
  });

  // 4 dainty emerald-olive botanical rose sepals peeking subtly beneath outer petals!
  const sepMat = sMat(0x4A7C3A, { roughness: 0.52, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const sp = new THREE.Mesh(mintLeafGeoShared, sepMat);
    sp.scale.set(0.58, 0.68, 0.58);
    sp.position.set(Math.cos(a) * 0.072, 0.006, Math.sin(a) * 0.072);
    sp.rotation.order = 'YXZ';
    sp.rotation.y = -a + Math.PI / 2;
    sp.rotation.x = 1.32;
    g.add(sp);
  }
  grp.add(g);
  return g;
}

// 21b. Translucent Dewy Pearlescent Peeled Lychee Flesh (No.24 Ispahan — replaces opaque white ping-pong spheres!)
export function addPeeledLychee(grp, x, y, z, sc = 1) {
  const mats = getFruitMats();
  const g = new THREE.Group();
  const seed = Math.abs(Math.sin(x * 29.1 + z * 43.7));
  g.position.set(x, y + 0.068 * sc, z);
  g.rotation.set(0.22 + (seed - 0.5) * 0.25, seed * 3.0, (seed - 0.5) * 0.2);
  g.scale.setScalar(sc);
  const geo = new THREE.SphereGeometry(0.082, 20, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const a = Math.atan2(vz, vx);
    // Subtle organic peeled lychee contour + gentle sunken stem cavity dimple on top!
    const dimple = vy > 0.055 ? (vy - 0.055) * 0.55 : 0;
    const ripple = 1 + 0.032 * Math.sin(a * 4 + vy * 18) + 0.020 * Math.cos(a * 7);
    pos.setXYZ(i, vx * 1.06 * ripple, vy * 0.90 - dimple, vz * 1.02 * ripple);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mats.lycheeFlesh);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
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

function makeCoffeeBeanGeo() {
  const geo = new THREE.SphereGeometry(0.046, 18, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    // Authentic carved central S-cleft groove on top face of roasted espresso bean (ZERO pasted box strip!)
    const sCurve = Math.sin(vx * 55) * 0.005;
    const distToCleft = Math.abs(vz - sCurve);
    let ny = vy * 0.64;
    if (vy > 0) {
      const groove = Math.exp(-Math.pow(distToCleft / 0.0075, 2)) * 0.016;
      ny -= groove;
    } else {
      ny *= 0.65; // slightly flatter underside
    }
    pos.setXYZ(i, vx * 1.26, ny, vz * 0.88);
  }
  geo.computeVertexNormals();
  return geo;
}
const coffeeBeanGeoShared = makeCoffeeBeanGeo();

export function addCoffeeBean(grp, x, y, z, sc = 1, rotY = 0) {
  const m = new THREE.Mesh(
    coffeeBeanGeoShared,
    sMat(0x3E2316, { roughness: 0.34, clearcoat: 0.24, clearcoatRoughness: 0.38 })
  );
  m.position.set(x, y + 0.018 * sc, z);
  m.rotation.set(0.14, rotY, 0.08);
  m.scale.setScalar(sc);
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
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

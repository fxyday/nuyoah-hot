// ============================================================
// BAKERY GARNISHES 3D · 真实烘焙级 3D 奶油裱花、鲜果与手工装饰构件库
// 严守 C.R.A.F.T. 零尖刺毛刺原则：全部采用平滑曲面、星形裱花嘴螺旋曲面、
// 真实水果切面贴图与有机弯曲导管，1:1 复刻真实外卖爆款蛋糕质感
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { createFruitCutTexture } from './bakeryTextures.js';

export function sMat(color, opts = {}) {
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

// 1. Star-tip fluted piped whipped cream rosette (real pastry-bag 8-flute spiral!)
function makeFlutedRosetteGeo() {
  const segsU = 32;
  const segsV = 14;
  const positions = [];
  const indices = [];
  const flutes = 8;
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV; // 0 = bottom, 1 = tip
    const y = v * 0.145;
    const baseR = Math.pow(1 - v, 0.72) * 0.088;
    const twist = v * 1.9;
    const fluteAmp = (1 - v * 0.65) * 0.24;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = (iu / segsU) * Math.PI * 2;
      const r = baseR * (1 + fluteAmp * Math.cos(flutes * u + twist));
      const tipBend = v * v * 0.014;
      positions.push(Math.cos(u) * r + tipBend, y, Math.sin(u) * r);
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const rosetteGeoShared = makeFlutedRosetteGeo();

export function addPipedRosette(grp, x, y, z, col = 0xFFFBF2, sc = 1) {
  const m = new THREE.Mesh(rosetteGeoShared, sMat(col, { roughness: 0.42 }));
  m.position.set(x, y, z);
  m.scale.setScalar(sc);
  m.rotation.y = (x * 7 + z * 11) % (Math.PI * 2);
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

// 3. Plump realistic whole & halved strawberries
function makeStrawberryGeo() {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = t * 0.19;
    const r = Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.095 * (1.06 - t * 0.35);
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return new THREE.LatheGeometry(pts, 18);
}
const strawberryGeoShared = makeStrawberryGeo();

export function addStrawberryWhole(grp, x, y, z, sc = 1, tiltX = 0.18, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tiltX, rotY, 0);
  g.scale.setScalar(sc);

  const body = new THREE.Mesh(strawberryGeoShared, sMat(0xCC222E, { roughness: 0.24 }));
  body.castShadow = true;
  g.add(body);

  // Tiny pale yellow seeds dotted around berry
  const seedMat = sMat(0xF5D994, { roughness: 0.5 });
  const seedGeo = new THREE.SphereGeometry(0.006, 5, 4);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.399;
    const t = 0.22 + (i / 14) * 0.6;
    const r = Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.096 * (1.06 - t * 0.35);
    const s = new THREE.Mesh(seedGeo, seedMat);
    s.position.set(Math.cos(a) * r, t * 0.19, Math.sin(a) * r);
    g.add(s);
  }

  // Green calyx leaves at base
  const leafMat = sMat(0x457B35, { roughness: 0.58 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 5), leafMat);
    leaf.scale.set(1.3, 0.22, 0.65);
    leaf.position.set(Math.cos(a) * 0.04, 0.015, Math.sin(a) * 0.04);
    leaf.rotation.y = -a;
    g.add(leaf);
  }
  grp.add(g);
  return g;
}

export function addStrawberryHalf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.28) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);

  const cutMat = new THREE.MeshStandardMaterial({
    map: createFruitCutTexture('strawberry'),
    roughness: 0.22
  });
  const backMat = sMat(0xC91E2A, { roughness: 0.26 });

  // Half dome berry
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI), backMat);
  dome.scale.set(1.0, 1.25, 0.55);
  dome.position.y = 0.095;
  dome.castShadow = true;
  g.add(dome);

  // Flat textured cut face
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.095, 18), cutMat);
  face.scale.set(1.0, 1.25, 1);
  face.position.set(0, 0.095, 0.002);
  face.rotation.y = Math.PI;
  g.add(face);
  const faceFront = face.clone();
  faceFront.rotation.y = 0;
  g.add(faceFront);

  const leafMat = sMat(0x467E36, { roughness: 0.58 });
  for (let i = -1; i <= 1; i++) {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), leafMat);
    lf.scale.set(1.2, 0.25, 0.6);
    lf.position.set(i * 0.035, 0.01, 0);
    g.add(lf);
  }
  grp.add(g);
  return g;
}

// 4. Glossy cherry with curved slender stem
export function addCherry(grp, x, y, z, sc = 1, dark = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);

  const col = dark ? 0x6F0D1E : 0xC91A28;
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), sMat(col, { roughness: 0.12, metalness: 0.06 }));
  berry.scale.set(1.08, 0.92, 1.02);
  berry.position.y = 0.066;
  berry.castShadow = true;
  g.add(berry);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0.02, 0.23, 0.01),
    new THREE.Vector3(0.065, 0.34, 0.025)
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0065, 6, false), sMat(0x4F6F36, { roughness: 0.55 }));
  g.add(stem);

  grp.add(g);
  return g;
}

// 5. Glossy golden mango cubes & thin slices
export function addMangoCube(grp, x, y, z, sz = 0.125, rx = 0.1, ry = 0.4, rz = 0.08) {
  // Smooth beveled rounded cube feel using slightly subdivided box-like sphere blend
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(sz, sz * 0.88, sz, 2, 2, 2),
    sMat(0xF6AE22, { roughness: 0.18, metalness: 0.04 })
  );
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  grp.add(m);
  return m;
}

export function addMangoSlice(grp, x, y, z, sc = 1, rotY = 0) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 10),
    sMat(0xF7B52B, { roughness: 0.22 })
  );
  m.scale.set(0.65 * sc, 1.45 * sc, 0.22 * sc);
  m.position.set(x, y, z);
  m.rotation.set(0, rotY, 0.18);
  grp.add(m);
  return m;
}

// 6. Translucent Shine Muscat grape half
export function addShineMuscatHalf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.35) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);

  const grapeMat = sMat(0x96C94E, { roughness: 0.16, metalness: 0.02, transparent: true, opacity: 0.93 });
  const innerMat = sMat(0xC6E688, { roughness: 0.2 });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12, 0, Math.PI), grapeMat);
  dome.scale.set(0.95, 1.2, 0.58);
  dome.castShadow = true;
  g.add(dome);

  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.081, 16), innerMat);
  cut.scale.set(0.95, 1.2, 1);
  cut.position.z = 0.001;
  g.add(cut);
  grp.add(g);
  return g;
}

// 7. Bloom-frosted blueberry
export function addBlueberry(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), sMat(0x364470, { roughness: 0.42 }));
  b.scale.set(1.06, 0.9, 1.06);
  b.position.y = 0.05;
  b.castShadow = true;
  g.add(b);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 10), sMat(0x283254, { roughness: 0.6 }));
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.098;
  g.add(crown);
  grp.add(g);
  return g;
}

// 8. Clustered smooth ruby raspberry (multi-drupelet)
export function addRaspberry(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const mat = sMat(0xC92144, { roughness: 0.34 });
  const drupe = new THREE.SphereGeometry(0.025, 8, 6);
  const rings = [
    { y: 0.026, r: 0.044, n: 7 },
    { y: 0.062, r: 0.040, n: 7 },
    { y: 0.095, r: 0.026, n: 5 },
    { y: 0.118, r: 0.0,   n: 1 }
  ];
  rings.forEach((rg, ri) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (i / Math.max(1, rg.n)) * Math.PI * 2 + ri * 0.45;
      const m = new THREE.Mesh(drupe, mat);
      m.position.set(Math.cos(a) * rg.r, rg.y, Math.sin(a) * rg.r);
      g.add(m);
    }
  });
  grp.add(g);
  return g;
}

// 9. Cut Purple Fig wedge
export function addFigWedge(grp, x, y, z, sc = 1, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(0.28, rotY, 0.1);
  g.scale.setScalar(sc);
  const skinMat = sMat(0x5A2C4E, { roughness: 0.46 });
  const cutMat = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('fig'), roughness: 0.25 });
  const back = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI), skinMat);
  back.scale.set(0.95, 1.25, 0.55);
  back.position.y = 0.11;
  g.add(back);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.108, 16), cutMat);
  face.scale.set(0.95, 1.25, 1);
  face.position.set(0, 0.11, 0.002);
  g.add(face);
  grp.add(g);
  return g;
}

// 10. Orange / Grapefruit wedge
export function addCitrusSlice(grp, x, y, z, sc = 1, rotY = 0, isGrapefruit = false) {
  const mat = new THREE.MeshStandardMaterial({
    map: createFruitCutTexture(isGrapefruit ? 'grapefruit' : 'orange'),
    roughness: 0.22,
    side: THREE.DoubleSide
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.024, 18, 1, false, 0, Math.PI), mat);
  m.position.set(x, y, z);
  m.rotation.set(Math.PI / 2 - 0.35, rotY, 0);
  m.scale.setScalar(sc);
  m.castShadow = true;
  grp.add(m);
  return m;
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

// 12. Embossed dark chocolate sandwich cookie (Oreo signature!)
export function addSandwichCookie(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.22) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0);
  g.scale.setScalar(sc);
  const faceMat = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cookie'), roughness: 0.65 });
  const sideMat = sMat(0x2A1E1A, { roughness: 0.72 });
  const fillMat = sMat(0xFFFDF8, { roughness: 0.45 });
  const wafer1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.022, 22), [sideMat, faceMat, faceMat]);
  wafer1.rotation.x = Math.PI / 2;
  wafer1.position.z = 0.022;
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.02, 20), fillMat);
  fill.rotation.x = Math.PI / 2;
  const wafer2 = wafer1.clone();
  wafer2.position.z = -0.022;
  wafer1.castShadow = true;
  g.add(wafer1, fill, wafer2);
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

// 21. Smooth edible rose, mint leaves, rosemary, jasmine, hazelnuts, coffee beans, gold leaf
export function addEdibleRose(grp, x, y, z, col = 0xE890A4, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const mat = sMat(col, { roughness: 0.48 });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), mat);
  center.position.y = 0.04;
  g.add(center);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 5 : 7;
    const rad = ring === 0 ? 0.042 : 0.074;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.4;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat);
      p.scale.set(1.0, 0.85, 0.32);
      p.position.set(Math.cos(a) * rad, 0.038 + ring * 0.006, Math.sin(a) * rad);
      p.rotation.set(0.42 + ring * 0.25, -a + Math.PI / 2, 0);
      g.add(p);
    }
  }
  grp.add(g);
  return g;
}

export function addMintLeaf(grp, x, y, z, sc = 1, rotY = 0, tilt = 0.35) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), sMat(0x3F7D38, { roughness: 0.52 }));
  m.scale.set(1.45 * sc, 0.14 * sc, 0.72 * sc);
  m.position.set(x, y, z);
  m.rotation.set(tilt, rotY, 0.15);
  grp.add(m);
  return m;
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
  for (let i = 0; i < 10; i++) {
    const a = i * 1.9;
    const nd = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.045, 4, 6), stemMat);
    nd.position.set(Math.cos(a) * 0.025, 0.05 + i * 0.022, Math.sin(a) * 0.025);
    nd.rotation.set(Math.sin(a) * 0.7, a, Math.cos(a) * 0.7);
    g.add(nd);
  }
  grp.add(g);
  return g;
}

export function addJasmineFlower(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const pMat = sMat(0xFFFDF8, { roughness: 0.42 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), pMat);
    p.scale.set(1.25, 0.2, 0.65);
    p.position.set(Math.cos(a) * 0.038, 0.01, Math.sin(a) * 0.038);
    p.rotation.y = -a;
    g.add(p);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), sMat(0xF2D468, { roughness: 0.4 }));
  c.position.y = 0.018;
  g.add(c);
  grp.add(g);
  return g;
}

export function addHazelnut(grp, x, y, z, sc = 1, glazed = true) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 12, 10),
    sMat(glazed ? 0x9C581E : 0xB57A42, { roughness: glazed ? 0.18 : 0.52, metalness: glazed ? 0.08 : 0.02 })
  );
  m.scale.set(1.0, 0.9, 0.95);
  m.position.set(x, y + 0.052 * sc, z);
  m.scale.multiplyScalar(sc);
  m.castShadow = true;
  grp.add(m);
  return m;
}

export function addCoffeeBean(grp, x, y, z, sc = 1, rotY = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), sMat(0x362015, { roughness: 0.24 }));
  m.scale.set(1.25 * sc, 0.62 * sc, 0.85 * sc);
  m.position.set(x, y + 0.024 * sc, z);
  m.rotation.y = rotY;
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

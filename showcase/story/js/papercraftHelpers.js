// ============================================================
// PAPERCRAFT HELPERS · C.R.A.F.T. 高定低多边形纸艺几何引擎
// 专用于 1:1 复刻设计图的高密度手工折纸微缩模型（零塑料感、零简陋方块）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import { getCottonGrainTexture } from './craftShaders.js';

export function paperMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    map: opts.noGrain || opts.transparent ? null : getCottonGrainTexture(),
    roughness: opts.roughness ?? 0.85,
    metalness: opts.metalness ?? 0.02,
    flatShading: opts.flatShading ?? true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

export const flatMat = paperMat;

export function mkMesh(geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (opts.p) m.position.set(opts.p[0], opts.p[1], opts.p[2]);
  if (opts.r) m.rotation.set(opts.r[0], opts.r[1], opts.r[2]);
  if (opts.s) m.scale.set(opts.s[0], opts.s[1], opts.s[2]);
  return m;
}

export function tagInteractive(obj, interactId) {
  obj.userData.interactId = interactId;
  obj.traverse((c) => {
    c.userData.interactId = interactId;
    if (c.isMesh) {
      c.castShadow = !c.userData.noShadow;
      c.receiveShadow = true;
    }
  });
  return obj;
}

// 1. 折纸肌理起伏地形板（淘汰呆板单色圆盘）
export function buildFoldedTerrain(w, d, thickness, color, opts = {}) {
  if (typeof thickness === 'number' && thickness > 0xff) {
    const aCol = thickness;
    const aAmp = typeof color === 'number' ? color : 0.06;
    const aSegX = typeof opts === 'number' ? opts : 10;
    const aSegZ = arguments[5] ?? 6;
    const aSeed = arguments[6] ?? 1.7;
    thickness = 0.10;
    color = aCol;
    opts = { amp: aAmp, segX: aSegX, segZ: aSegZ, seed: aSeed };
  }
  const segX = opts.segX ?? 10;
  const segZ = opts.segZ ?? 6;
  const amp = opts.amp ?? 0.055;
  const seed = opts.seed ?? 1.7;
  const geo = new THREE.BoxGeometry(w, thickness, d, segX, 1, segZ);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0) {
      const edgeFade = Math.min(1, (1 - Math.abs(x) / (w * 0.55)) * 1.4) * Math.min(1, (1 - Math.abs(z) / (d * 0.55)) * 1.4);
      const bump = (Math.sin(x * 2.1 + seed) * Math.cos(z * 2.4 - seed) + Math.sin((x + z) * 3.1) * 0.4) * amp * Math.max(0.15, edgeFade);
      pos.setY(i, y + bump);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, paperMat(color, opts));
  mesh.position.y = thickness / 2;
  return mesh;
}

// 2. 3D 立体折纸五角星 / 海星（棱面立体隆起）
export function buildStar5(outerR = 0.24, innerR = 0.10, depth = 0.07, color = 0xf5cc62, opts = {}) {
  if (typeof depth === 'number' && depth > 0xff) {
    color = depth;
    depth = innerR;
    innerR = outerR * 0.44;
  }
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * 0.45,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: innerR * 0.32,
    bevelSegments: 1
  });
  geo.center();
  return new THREE.Mesh(geo, paperMat(color, opts));
}

// 3. 3D 折纸卷曲海浪（实心流线尖峰折纸浪花，绝对无空心洞，1:1 对标封面 35）
export function buildOrigamiWave(scale = 1, color = 0x9cd8d6, crestColor = 0xe6faf8) {
  let sx = scale, sy = scale, sz = scale;
  if (arguments.length >= 4 && typeof arguments[3] === 'number' && arguments[3] > 0xff) {
    sx = scale / 1.15;
    sy = color / 0.76;
    sz = crestColor / 0.34;
    color = arguments[3];
    crestColor = arguments[4] ?? 0xe6faf8;
    scale = null;
  }
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.58, 0);
  shape.lineTo(-0.46, 0.36);
  shape.lineTo(-0.20, 0.64);
  shape.lineTo(0.10, 0.76);
  shape.lineTo(0.36, 0.64);
  shape.lineTo(0.42, 0.44);
  shape.lineTo(0.24, 0.48);
  shape.lineTo(0.14, 0.36);
  shape.lineTo(0.26, 0.16);
  shape.lineTo(0.58, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.035,
    bevelSegments: 1
  });
  geo.translate(0, 0, -0.14);
  const body = new THREE.Mesh(geo, paperMat(color, { roughness: 0.60 }));
  g.add(body);

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), paperMat(crestColor, { roughness: 0.66 }));
  crest.position.set(0.22, 0.64, 0.04);
  crest.rotation.z = -1.2;
  g.add(crest);

  if (scale === null) g.scale.set(sx, sy, sz);
  else g.scale.setScalar(scale);
  return g;
}

// 3b. 精确三角山墙棱柱（绝不歪斜、无穿模）
export function buildGablePrism(width, height, depth, color) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(0, height);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, paperMat(color));
}

// 4. 分段多面体拱门（珊瑚岩拱 / 糖果拱）
export function buildFacetedArch(radius = 0.68, width = 0.20, depth = 0.24, segments = 9, colors = [0xf7b8ae, 0xf2a59b]) {
  let archH = null;
  if (typeof colors === 'number') {
    const span = radius;
    archH = width;
    const dVal = depth;
    const thick = segments;
    const colHex = colors;
    const segN = arguments[5] ?? 9;
    radius = span * 0.5;
    width = thick;
    depth = dVal;
    segments = segN;
    colors = [colHex];
  }
  const g = new THREE.Group();
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI;
    const a1 = ((i + 1) / segments) * Math.PI;
    const mid = (a0 + a1) * 0.5;
    const segLen = radius * (a1 - a0) * 1.12;
    const mat = paperMat(colors[i % colors.length], { roughness: 0.80 });
    const blk = new THREE.Mesh(new THREE.BoxGeometry(width, segLen, depth), mat);
    blk.position.set(Math.cos(mid) * radius, Math.sin(mid) * (archH ?? radius), 0);
    blk.rotation.z = mid;
    g.add(blk);
  }
  return g;
}

// 5. 精致多棱扇贝半壳（9 道放射褶皱 + 波浪外缘 + 内凹弧度）
export function buildScallopShell(ribs = 9, radius = 0.88, isTop = true, matOuter, matInner) {
  const g = new THREE.Group();
  const spread = Math.PI * 0.82;
  for (let i = 0; i < ribs; i++) {
    const u = ribs === 1 ? 0 : (i / (ribs - 1)) * 2 - 1; // -1..1
    const ang = u * (spread * 0.5);
    const len = radius * (1.0 - Math.abs(u) * 0.14);
    const ribW = (radius * spread / ribs) * 0.92;

    const ribGrp = new THREE.Group();
    ribGrp.rotation.y = isTop ? 0 : ang;
    if (isTop) {
      // 上壳扇形垂直立起并带微弧包覆
      const rib = new THREE.Mesh(
        new THREE.CylinderGeometry(ribW * 0.62, ribW * 0.24, len, 4),
        i % 2 === 0 ? matOuter : matInner
      );
      rib.scale.set(1.0, 1.0, 0.36);
      rib.position.set(Math.sin(ang) * len * 0.52, Math.cos(ang) * len * 0.52, -Math.cos(ang) * 0.16 + 0.16);
      rib.rotation.z = -ang;
      rib.rotation.x = 0.22 * Math.cos(ang);
      ribGrp.add(rib);

      // 扇贝波浪边圆润棱瓣
      const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(ribW * 0.52, 0), i % 2 === 0 ? matOuter : matInner);
      lobe.scale.set(1.05, 0.85, 0.42);
      lobe.position.set(Math.sin(ang) * len * 1.0, Math.cos(ang) * len * 1.0, -Math.cos(ang) * 0.08 + 0.12);
      ribGrp.add(lobe);
    } else {
      // 下壳微碗状托盘扇面
      const rib = new THREE.Mesh(
        new THREE.CylinderGeometry(ribW * 0.62, ribW * 0.26, len, 4),
        i % 2 === 0 ? matOuter : matInner
      );
      rib.scale.set(1.0, 1.0, 0.34);
      rib.rotation.x = Math.PI / 2 - 0.18;
      rib.position.set(0, 0.11, len * 0.48);
      ribGrp.add(rib);

      const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(ribW * 0.48, 0), i % 2 === 0 ? matOuter : matInner);
      lobe.scale.set(1.0, 0.45, 0.85);
      lobe.position.set(0, 0.19, len * 0.94);
      ribGrp.add(lobe);
    }
    g.add(ribGrp);
  }
  return g;
}

// 6. 折纸海马（对标封面 35 右侧粉色海马）
export function buildOrigamiSeahorse(scale = 1, color = 0xf29eb4, finColor = 0xf9c5d3) {
  const g = new THREE.Group();
  const mat = paperMat(color, { roughness: 0.72 });
  const fMat = paperMat(finColor, { roughness: 0.75 });
  // S 形体节从尾卷到颈部
  const segs = [
    [0.06, 0.08, 0.055], [0.11, 0.14, 0.055], [0.06, 0.21, 0.062],
    [0.0, 0.28, 0.075], [-0.03, 0.38, 0.105], [0.0, 0.50, 0.12],
    [0.04, 0.62, 0.095], [0.02, 0.72, 0.085]
  ];
  segs.forEach(([x, y, r], i) => {
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    s.scale.set(1.0, 1.15, 0.78);
    s.position.set(x, y, 0);
    g.add(s);
    if (i >= 3 && i <= 6) {
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.10, 4), fMat);
      ridge.rotation.z = -1.2;
      ridge.position.set(x + r * 0.9, y, 0);
      g.add(ridge);
    }
  });
  // 头部与细长吻部
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), mat);
  head.scale.set(1.15, 0.95, 0.8);
  head.position.set(-0.04, 0.80, 0);
  g.add(head);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.20, 5), mat);
  snout.rotation.z = Math.PI / 2 + 0.2;
  snout.position.set(-0.19, 0.77, 0);
  g.add(snout);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), fMat);
  crown.position.set(0.02, 0.92, 0);
  crown.rotation.z = -0.35;
  g.add(crown);
  // 背鳍与小眼
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), fMat);
  fin.rotation.z = -Math.PI / 2;
  fin.scale.set(1, 1, 0.35);
  fin.position.set(0.14, 0.52, 0);
  g.add(fin);
  const eyeMat = paperMat(0x5a4640);
  [-0.075, 0.075].forEach(ez => {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.018, 0), eyeMat);
    eye.position.set(-0.08, 0.82, ez);
    g.add(eye);
  });
  if (scale === null) g.scale.set(sx, sy, sz);
  else g.scale.setScalar(scale);
  return g;
}

// 7. 折纸热带小鱼（对标封面 35 黄色小鱼）
export function buildOrigamiFish(scale = 1, bodyCol = 0xf5d46e, finCol = 0xf0a668) {
  if (scale > 0xff) {
    const c = scale;
    scale = typeof bodyCol === 'number' && bodyCol < 10 ? bodyCol : 1;
    bodyCol = c;
    finCol = c;
  }
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), paperMat(bodyCol));
  body.scale.set(1.45, 0.92, 0.42);
  g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), paperMat(finCol));
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(1, 1, 0.35);
  tail.position.set(-0.20, 0, 0);
  g.add(tail);
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 4), paperMat(finCol));
  dorsal.position.set(-0.02, 0.13, 0);
  dorsal.rotation.z = 0.45;
  g.add(dorsal);
  const eyeMat = paperMat(0x4e4038);
  [-0.048, 0.048].forEach(ez => {
    const e = new THREE.Mesh(new THREE.DodecahedronGeometry(0.016, 0), eyeMat);
    e.position.set(0.09, 0.02, ez);
    g.add(e);
  });
  if (scale === null) g.scale.set(sx, sy, sz);
  else g.scale.setScalar(scale);
  return g;
}

// 8. 多层折纸松树（可选顶部覆雪）
export function buildLayeredPine(scale = 1, leafCol = 0x7cb088, snowCol = null, tiers = 3) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.34, 6), paperMat(0xa67952));
  trunk.position.y = 0.17;
  g.add(trunk);
  for (let i = 0; i < tiers; i++) {
    const r = 0.42 - i * 0.095;
    const h = 0.42 - i * 0.04;
    const y = 0.38 + i * 0.28;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), paperMat(leafCol));
    c.position.y = y;
    c.rotation.y = i * 0.45;
    g.add(c);
    if (snowCol && i === tiers - 1) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62, h * 0.56, 7), paperMat(snowCol, { roughness: 0.72 }));
      cap.position.y = y + h * 0.24;
      cap.rotation.y = i * 0.45;
      g.add(cap);
    }
  }
  if (scale === null) g.scale.set(sx, sy, sz);
  else g.scale.setScalar(scale);
  return g;
}

// 9. 植物蕨叶枝条（对标封面 33 / 37 细腻绿植）
export function buildFernFrond(len = 0.68, pairs = 6, color = 0x84b87c) {
  if (pairs > 0xff) {
    color = pairs;
    pairs = 6;
  }
  const g = new THREE.Group();
  const mat = paperMat(color);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, len, 4), mat);
  stem.position.y = len * 0.5;
  g.add(stem);
  for (let i = 0; i < pairs; i++) {
    const t = (i + 1) / (pairs + 1);
    const lw = (0.14 * (1 - t * 0.55));
    const y = t * len;
    [-1, 1].forEach(side => {
      const leaf = new THREE.Mesh(new THREE.OctahedronGeometry(lw, 0), mat);
      leaf.scale.set(1.5, 0.45, 0.18);
      leaf.position.set(side * lw * 1.15, y, 0);
      leaf.rotation.z = side * (0.45 + t * 0.2);
      g.add(leaf);
    });
  }
  return g;
}

// 10. 折纸野花（茎 + 两叶 + 5 瓣花冠 + 花蕊）
export function buildWildflower(h = 0.34, petalCol = 0xf4b6c4, centerCol = 0xf8dc72, leafCol = 0x7cb074) {
  if (h > 0xff) {
    const pCol = h;
    const sc = typeof petalCol === 'number' && petalCol < 10 ? petalCol : 1;
    h = 0.32 * sc;
    petalCol = pCol;
  }
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, h, 4), paperMat(leafCol));
  stem.position.y = h * 0.5;
  g.add(stem);
  [-1, 1].forEach(s => {
    const lf = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), paperMat(leafCol));
    lf.scale.set(1.5, 0.5, 0.2);
    lf.position.set(s * 0.055, h * 0.36, 0);
    lf.rotation.z = s * 0.55;
    g.add(lf);
  });
  const head = new THREE.Group();
  head.position.y = h;
  head.rotation.x = 0.35;
  const pMat = paperMat(petalCol);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 0), pMat);
    pet.scale.set(1.0, 1.3, 0.32);
    pet.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0);
    pet.rotation.z = a - Math.PI / 2;
    head.add(pet);
  }
  const ctr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032, 0), paperMat(centerCol));
  ctr.position.z = 0.018;
  head.add(ctr);
  g.add(head);
  return g;
}

// 11. 辐射辐条木轮（对标封面 31 草莓车轮 & 39 爆米花车轮）
export function buildSpokedWheel(radius = 0.22, width = 0.05, spokes = 6, color = 0xdcb988) {
  const g = new THREE.Group();
  const mat = paperMat(color);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, width * 0.42, 6, 14), mat);
  g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width * 1.15, 8), mat);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  for (let i = 0; i < spokes; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.9, width * 0.32, width * 0.45), mat);
    sp.rotation.z = (i / spokes) * Math.PI;
    g.add(sp);
  }
  return g;
}

// 12. 纸艺卷曲热气雾带（对标封面 34 热可可 & 47 温泉雪猴）
export function buildSteamRibbon(height = 0.72, color = 0xfff8ee) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.09, height * 0.28, 0.02),
    new THREE.Vector3(-0.08, height * 0.58, -0.02),
    new THREE.Vector3(0.07, height * 0.84, 0.01),
    new THREE.Vector3(-0.02, height, 0)
  ]);
  const geo = new THREE.TubeGeometry(curve, 14, 0.026, 5, false);
  const mesh = new THREE.Mesh(geo, paperMat(color, { transparent: true, opacity: 0.76, roughness: 0.7 }));
  mesh.scale.set(1, 1, 0.45);
  mesh.userData.noShadow = true;
  return mesh;
}

// 13. 垂坠串灯花环（对标封面 36 露营谷串灯）
export function buildFairyLightString(pA, pB, sag = 0.28, bulbs = 7, cordCol = 0xc9a068, bulbCol = 0xffe48c) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = THREE.MathUtils.lerp(pA[0], pB[0], t);
    const y = THREE.MathUtils.lerp(pA[1], pB[1], t) - Math.sin(t * Math.PI) * sag;
    const z = THREE.MathUtils.lerp(pA[2], pB[2], t);
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.010, 4, false), paperMat(cordCol));
  cord.userData.noShadow = true;
  g.add(cord);

  const bMat = paperMat(bulbCol, { emissive: 0xffbc42, emissiveIntensity: 0.85, roughness: 0.28 });
  for (let i = 1; i <= bulbs; i++) {
    const p = curve.getPoint(i / (bulbs + 1));
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), bMat);
    b.position.set(p.x, p.y - 0.03, p.z);
    b.userData.noShadow = true;
    g.add(b);
  }
  return g;
}

// 14. 游园彩旗花串（对标封面 39 摩天轮彩旗）
export function buildBuntingString(pA, pB, sag = 0.16, colors = [0xf4a8b6, 0xf8dc82, 0x9cd8c8, 0xa8c8ec]) {
  const aArr = Array.isArray(pA) ? pA : [pA.x, pA.y, pA.z];
  const bArr = Array.isArray(pB) ? pB : [pB.x, pB.y, pB.z];
  let count = 6;
  if (Array.isArray(sag)) {
    colors = sag;
    count = typeof arguments[3] === 'number' ? arguments[3] : 6;
    sag = typeof arguments[4] === 'number' ? arguments[4] : 0.14;
  }
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector3(
      THREE.MathUtils.lerp(aArr[0], bArr[0], t),
      THREE.MathUtils.lerp(aArr[1], bArr[1], t) - Math.sin(t * Math.PI) * sag,
      THREE.MathUtils.lerp(aArr[2], bArr[2], t)
    ));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 4, false), paperMat(0xd6b888));
  g.add(cord);
  const dir = new THREE.Vector3(bArr[0] - aArr[0], 0, bArr[2] - aArr[2]).normalize();
  const yaw = Math.atan2(dir.x, dir.z);
  for (let i = 1; i <= count; i++) {
    const p = curve.getPoint(i / (count + 1));
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.13, 3), paperMat(colors[i % colors.length]));
    flag.rotation.x = Math.PI;
    flag.rotation.y = yaw;
    flag.scale.set(1, 1, 0.25);
    flag.position.set(p.x, p.y - 0.07, p.z);
    g.add(flag);
  }
  return g;
}

// 15. 折纸云朵群（对标封面 32 云端彩虹 & 42 海豚岛）
export function buildOrigamiCloud(scale = 1, color = 0xfffdf8) {
  const g = new THREE.Group();
  const mat = paperMat(color, { roughness: 0.86 });
  [
    [0, 0.22, 0, 0.42, 0.32, 0.28],
    [-0.36, 0.15, 0.03, 0.30, 0.22, 0.24],
    [0.36, 0.14, -0.02, 0.32, 0.22, 0.24],
    [-0.18, 0.30, -0.05, 0.24, 0.22, 0.22],
    [0.20, 0.28, 0.04, 0.24, 0.20, 0.22]
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    p.scale.set(sx, sy, sz);
    p.position.set(x, y, z);
    g.add(p);
  });
  if (scale === null) g.scale.set(sx, sy, sz);
  else g.scale.setScalar(scale);
  return g;
}

// 16. 精致多格建筑窗户（含窗框、窗格十字、发光暖玻与可选百叶窗）
export function buildDetailWindow(w = 0.28, h = 0.34, opts = {}) {
  if (typeof opts === 'number') {
    opts = { frameCol: opts, glassCol: arguments[3] ?? 0xffe49c };
  }
  const g = new THREE.Group();
  const frameCol = opts.frameCol ?? 0xfff7ea;
  const glassCol = opts.glassCol ?? 0xffe49c;
  const glow = opts.glow ?? 0.55;
  const fMat = paperMat(frameCol);
  const gMat = paperMat(glassCol, { emissive: 0xffba49, emissiveIntensity: glow, roughness: 0.32 });

  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), gMat);
  g.add(glass);
  // 外框四边 + 中间十字格栅
  const t = 0.026;
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + t * 2, t, 0.05), fMat);
  top.position.y = h / 2;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + t * 2.6, t * 1.4, 0.07), fMat);
  bot.position.y = -h / 2;
  const left = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.05), fMat);
  left.position.x = -w / 2;
  const right = new THREE.Mesh(new THREE.BoxGeometry(t, h, 0.05), fMat);
  right.position.x = w / 2;
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(t * 0.72, h, 0.045), fMat);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, t * 0.72, 0.045), fMat);
  g.add(top, bot, left, right, vBar, hBar);

  if (opts.shutters) {
    const sMat = paperMat(opts.shutterCol ?? 0xd8b888);
    [-1, 1].forEach(side => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, h, 0.032), sMat);
      sh.position.set(side * (w * 0.76), 0, 0.015);
      g.add(sh);
    });
  }
  return g;
}

// 17. 折纸金色月牙（对标封面 36 露营谷大月牙）
export function buildCrescentMoon(outerR = 0.42, thickness = 0.09, color = 0xf8db72) {
  const shape = new THREE.Shape();
  const segs = 12;
  for (let i = 0; i <= segs; i++) {
    const a = -Math.PI * 0.68 + (i / segs) * Math.PI * 1.36;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = -Math.PI * 0.62 + (i / segs) * Math.PI * 1.24;
    const x = Math.cos(a) * outerR * 0.72 + outerR * 0.28;
    const y = Math.sin(a) * outerR * 0.72;
    shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.35,
    bevelSize: 0.025,
    bevelSegments: 1
  });
  geo.center();
  return new THREE.Mesh(geo, paperMat(color, { emissive: 0xffc440, emissiveIntensity: 0.30, roughness: 0.55 }));
}

// ============================================================
// DIORAMAS INFANT v2 (0–1 岁 · Lv.1 纯真童心暖色系启蒙 4 册)
// 严守永久色彩红线：零黑色、零压抑深色！
// 采用高明度、高亲和力的童话婴儿房色调：
//   奶油白 #FFFDF8 · 浅枫木 #DFB889 · 阳光奶黄 #FFD859 · 樱桃暖红 #EE6B6E
//   晴空柔蓝 #8BC8EA · 薄荷嫩绿 #8FD4B0 · 樱花粉 #F7B7C8
//   00A · infant_sun_moon    暖木云朵太阳月亮床铃
//   00B · infant_whale       晴空蓝微笑小鲸鱼喷水
//   00C · infant_ladybug     嫩叶樱桃红小瓢虫
//   00D · infant_bear_blocks 马卡龙积木蜂蜜小熊摇铃
// ============================================================

import * as THREE from '../../vendor/three.module.js';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.03,
    flatShading: true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    side: opts.side ?? THREE.FrontSide
  });
}

function tagInteractive(obj, interactId) {
  obj.userData.interactId = interactId;
  obj.traverse((child) => {
    child.userData.interactId = interactId;
    if (child.isMesh) {
      child.castShadow = !child.userData.noShadow;
      child.receiveShadow = true;
    }
  });
  return obj;
}

const CREAM_WHITE = 0xfffcf5;
const MAPLE_WOOD  = 0xdfb889;
const SUN_YELLOW  = 0xffd859;
const CHERRY_RED  = 0xef6c6e;
const SKY_BLUE    = 0x8cc9eb;
const MINT_GREEN  = 0x8ed4ae;
const SAKURA_PINK = 0xf7b8c9;
const WARM_COCOA  = 0x7a5c47; // 仅用于微小瞳孔点缀，绝不用纯黑！

// ============================================================
// 00A · 暖木云朵太阳月亮床铃 (infant_sun_moon)
// ============================================================
export function buildInfantSunMoonDiorama() {
  const root = new THREE.Group();

  // 柔和奶白/奶黄/晴空蓝三层云朵同心垫（紧凑安全尺寸 r ≤ 1.65）
  const baseGrp = new THREE.Group();
  [
    { r: 1.68, h: 0.05, c: CREAM_WHITE },
    { r: 1.28, h: 0.07, c: 0xfff0c2 },
    { r: 0.84, h: 0.09, c: 0xdff1fc }
  ].forEach((layer, idx) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(layer.r, layer.r + 0.04, layer.h, 20), flatMat(layer.c));
    disc.position.y = layer.h / 2 + idx * 0.015;
    baseGrp.add(disc);
  });
  // 垫边 6 朵小软云装饰
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), flatMat(CREAM_WHITE));
    puff.scale.set(1.2, 0.72, 1.0);
    puff.position.set(Math.cos(a) * 1.48, 0.14, Math.sin(a) * 1.48);
    baseGrp.add(puff);
  }
  root.add(tagInteractive(baseGrp, 'garden'));

  // 浅枫木暖色床铃弧架 + 微笑暖黄小太阳 + 奶白小弯月 + 樱粉小星星 + 晴空小云朵
  const mobileGrp = new THREE.Group();
  const woodMat = flatMat(MAPLE_WOOD, { roughness: 0.76 });
  const sunMat = flatMat(SUN_YELLOW, { emissive: 0xffb830, emissiveIntensity: 0.22 });
  const creamMat = flatMat(CREAM_WHITE);
  const pinkMat = flatMat(SAKURA_PINK);
  const skyMat = flatMat(SKY_BLUE);
  const redMat = flatMat(CHERRY_RED);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.058, 8, 24, Math.PI), woodMat);
  arch.position.set(0, 1.26, 0); mobileGrp.add(arch);
  [-1.18, 1.18].forEach(x => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.075, 1.24, 8), woodMat);
    leg.position.set(x, 0.64, 0); mobileGrp.add(leg);
    const bead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), pinkMat);
    bead.position.set(x, 0.24, 0); mobileGrp.add(bead);
  });

  const rotor = new THREE.Group();
  rotor.position.set(0, 2.32, 0);
  const crossA = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.48, 6), woodMat);
  crossA.rotation.z = Math.PI / 2; rotor.add(crossA);
  const crossB = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.48, 6), woodMat);
  crossB.rotation.x = Math.PI / 2; rotor.add(crossB);
  const topPearl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 1), sunMat);
  rotor.add(topPearl);

  // 阳光奶黄小太阳吊饰
  const sunDrop = new THREE.Group();
  sunDrop.position.set(0.66, -0.76, 0);
  const sCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 5), woodMat);
  sCord.position.y = 0.36; sunDrop.add(sCord);
  sunDrop.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), sunMat));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), i % 2 ? redMat : creamMat);
    ray.position.set(Math.cos(a) * 0.30, Math.sin(a) * 0.30, 0);
    sunDrop.add(ray);
  }
  rotor.add(sunDrop);

  // 奶油白微笑弯月吊饰
  const moonDrop = new THREE.Group();
  moonDrop.position.set(-0.66, -0.82, 0);
  const mCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 5), woodMat);
  mCord.position.y = 0.39; moonDrop.add(mCord);
  const moonArc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.095, 8, 16, Math.PI * 1.32), creamMat);
  moonArc.rotation.z = 0.55; moonDrop.add(moonArc);
  const starDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), sunMat);
  starDot.position.set(0.08, 0.04, 0); moonDrop.add(starDot);
  rotor.add(moonDrop);

  // 前后两颗樱花粉小云朵与晴空蓝小星星铃球
  [[0, 0.66, pinkMat], [0, -0.66, skyMat]].forEach(([x, z, m], i) => {
    const drop = new THREE.Group();
    drop.position.set(x, -0.88, z);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.84, 5), woodMat);
    c.position.y = 0.42; drop.add(c);
    drop.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 1), m));
    const tiny = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 1), creamMat);
    tiny.position.set(0.16, -0.04, 0); drop.add(tiny);
    rotor.add(drop);
  });

  mobileGrp.add(rotor);
  root.add(tagInteractive(mobileGrp, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        rotor.rotation.y = t * 0.42;
        sunDrop.position.y = -0.76 + Math.sin(t * 1.6) * 0.07;
        moonDrop.position.y = -0.82 + Math.cos(t * 1.6) * 0.07;
      }
    }
  };
}

// ============================================================
// 00B · 晴空蓝微笑小鲸鱼喷水 (infant_whale)
// ============================================================
export function buildInfantWhaleDiorama() {
  const root = new THREE.Group();

  const skyMat = flatMat(SKY_BLUE, { roughness: 0.58 });
  const creamMat = flatMat(CREAM_WHITE);
  const blushMat = flatMat(SAKURA_PINK);
  const sunMat = flatMat(SUN_YELLOW);
  const eyeMat = flatMat(WARM_COCOA);

  // 清透晴空蓝与奶白三层柔软海浪垫（r ≤ 1.68）
  const waveGrp = new THREE.Group();
  [
    { r: 1.68, h: 0.06, c: 0xcde8f7 },
    { r: 1.32, h: 0.08, c: 0x9ed3f0 },
    { r: 0.94, h: 0.10, c: CREAM_WHITE }
  ].forEach((w, i) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(w.r, w.r + 0.04, w.h, 18), flatMat(w.c));
    disc.position.y = w.h / 2 + i * 0.015;
    waveGrp.add(disc);
  });
  root.add(tagInteractive(waveGrp, 'garden'));

  // 居中圆润天空蓝微笑小鲸鱼 + 樱粉腮红 + 奶黄/粉红跳动喷水星珠
  const whale = new THREE.Group();
  whale.position.set(0, 0.78, 0);

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 1), skyMat);
  body.scale.set(1.38, 0.92, 0.94); whale.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.66, 1), creamMat);
  belly.scale.set(1.26, 0.62, 0.86); belly.position.set(0.08, -0.28, 0); whale.add(belly);

  [-0.64, 0.64].forEach(ez => {
    const eyeW = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), creamMat);
    eyeW.rotation.x = Math.PI / 2; eyeW.position.set(0.56, 0.10, ez); whale.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.07, 10), eyeMat);
    pupil.rotation.x = Math.PI / 2; pupil.position.set(0.58, 0.10, ez * 1.03); whale.add(pupil);
    const cheek = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), blushMat);
    cheek.position.set(0.44, -0.12, ez * 1.02); whale.add(cheek);
  });

  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.74, 7), skyMat);
  tailStem.rotation.z = 0.95; tailStem.position.set(-1.02, 0.16, 0); whale.add(tailStem);
  [-0.30, 0.30].forEach(tz => {
    const fluke = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), skyMat);
    fluke.scale.set(1.1, 0.35, 1.0);
    fluke.position.set(-1.32, 0.42, tz); whale.add(fluke);
  });

  const drops = [];
  [[-0.22, 1.06, blushMat], [0, 1.30, sunMat], [0.22, 1.06, creamMat]].forEach(([dx, dy, m], idx) => {
    const dr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 1), m);
    dr.position.set(dx + 0.22, dy, 0);
    whale.add(dr);
    drops.push({ mesh: dr, baseY: dy, phase: idx * 1.1 });
  });
  root.add(tagInteractive(whale, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        whale.position.y = 0.80 + Math.sin(t * 1.35) * 0.12;
        whale.rotation.z = Math.sin(t * 1.1) * 0.06;
        drops.forEach(d => {
          d.mesh.position.y = d.baseY + Math.abs(Math.sin(t * 2.2 + d.phase)) * 0.22;
        });
      }
    }
  };
}

// ============================================================
// 00C · 嫩叶樱桃红小瓢虫 (infant_ladybug)
// ============================================================
export function buildInfantLadybugDiorama() {
  const root = new THREE.Group();

  const leafMat = flatMat(MINT_GREEN, { roughness: 0.74 });
  const veinMat = flatMat(0xb6e6c9);
  const redMat = flatMat(CHERRY_RED, { roughness: 0.46 });
  const creamMat = flatMat(CREAM_WHITE);
  const cocoaMat = flatMat(WARM_COCOA);
  const sunMat = flatMat(SUN_YELLOW);

  // 清新嫩绿舒展圆叶片（r ≤ 1.68）
  const leafGrp = new THREE.Group();
  const leaf = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.72, 0.10, 16), leafMat);
  leaf.scale.set(1.16, 1, 0.92); leaf.position.y = 0.05; leafGrp.add(leaf);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 0.12), veinMat);
  spine.position.y = 0.11; leafGrp.add(spine);
  // 叶片边两朵奶黄小雏菊
  [[-1.18, 0.16, 0.72], [1.22, 0.16, -0.66]].forEach(([fx, fy, fz]) => {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), creamMat);
    fl.position.set(fx, fy, fz); leafGrp.add(fl);
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), sunMat);
    core.position.set(fx, fy + 0.10, fz); leafGrp.add(core);
  });
  root.add(tagInteractive(leafGrp, 'garden'));

  // 居中圆鼓鼓樱桃红小瓢虫（浅暖可可色小头 + 奶油白圆点翅鞘，彻底零黑色！）
  const bug = new THREE.Group();
  bug.position.set(0, 0.14, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), cocoaMat);
  head.position.set(0.82, 0.32, 0); bug.add(head);
  [-0.22, 0.22].forEach(ez => {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), creamMat);
    eye.position.set(1.18, 0.40, ez); bug.add(eye);
    const pup = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), cocoaMat);
    pup.position.set(1.26, 0.40, ez); bug.add(pup);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.40, 6), flatMat(MAPLE_WOOD));
    ant.position.set(1.12, 0.72, ez * 1.12); ant.rotation.z = -0.45; bug.add(ant);
    const tip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), sunMat);
    tip.position.set(1.24, 0.90, ez * 1.12); bug.add(tip);
  });

  const shellL = new THREE.Group();
  shellL.add(new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 10, 0, Math.PI, 0, Math.PI / 2), redMat));
  [[0.36, 0.62, 0.36], [-0.22, 0.68, 0.42], [-0.52, 0.42, 0.48]].forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 10), creamMat);
    dot.position.set(x, y, z); dot.rotation.set(0.55, 0, -x * 0.6); shellL.add(dot);
  });
  bug.add(shellL);

  const shellR = new THREE.Group();
  shellR.add(new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 10, Math.PI, Math.PI, 0, Math.PI / 2), redMat));
  [[0.36, 0.62, -0.36], [-0.22, 0.68, -0.42], [-0.52, 0.42, -0.48]].forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 10), creamMat);
    dot.position.set(x, y, z); dot.rotation.set(-0.55, 0, -x * 0.6); shellR.add(dot);
  });
  bug.add(shellR);
  root.add(tagInteractive(bug, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        const flap = Math.max(0, Math.sin(t * 1.4)) * 0.15;
        shellL.rotation.x = flap;
        shellR.rotation.x = -flap;
        bug.rotation.y = Math.sin(t * 0.7) * 0.18;
      }
    }
  };
}

// ============================================================
// 00D · 马卡龙积木蜂蜜小熊摇铃 (infant_bear_blocks)
// ============================================================
export function buildInfantBearBlocksDiorama() {
  const root = new THREE.Group();

  const honeyMat = flatMat(0xdca065, { roughness: 0.76 });
  const creamMat = flatMat(CREAM_WHITE);
  const pinkMat = flatMat(SAKURA_PINK);
  const skyMat = flatMat(SKY_BLUE);
  const mintMat = flatMat(MINT_GREEN);
  const sunMat = flatMat(SUN_YELLOW);
  const cocoaMat = flatMat(WARM_COCOA);

  // 柔和奶油与淡鹅黄童趣软垫拼格（4×4 浅暖格，零黑色！）
  const boardGrp = new THREE.Group();
  const tileCols = [0xfffbf0, 0xffecc2, 0xe4f3fb, 0xfce7ee];
  for (let ix = -2; ix < 2; ix++) {
    for (let iz = -2; iz < 2; iz++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.10, 0.76),
        flatMat(tileCols[(ix + iz + 8) % 4])
      );
      tile.position.set(ix * 0.78 + 0.39, 0.05, iz * 0.78 + 0.39);
      boardGrp.add(tile);
    }
  }
  // 旁侧三块马卡龙童趣积木
  const blk1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mintMat);
  blk1.position.set(-1.12, 0.31, 0.65); blk1.rotation.y = 0.28; boardGrp.add(blk1);
  const blk2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.46, 10), skyMat);
  blk2.position.set(1.12, 0.33, 0.58); boardGrp.add(blk2);
  const blk3 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 6), pinkMat);
  blk3.position.set(1.12, 0.76, 0.58); boardGrp.add(blk3);
  root.add(tagInteractive(boardGrp, 'garden'));

  // 居中暖焦糖蜂蜜不倒翁小熊（奶白小肚肚 + 晴空蓝围兜 + 樱粉圆耳心 + 暖可可微笑豆眼）
  const bear = new THREE.Group();
  bear.position.set(0, 0.10, 0);
  const bBase = new THREE.Mesh(new THREE.SphereGeometry(0.58, 14, 10), honeyMat);
  bBase.position.y = 0.54; bear.add(bBase);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), creamMat);
  belly.position.set(0, 0.50, 0.24); bear.add(belly);
  const bib = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 8, 18), skyMat);
  bib.rotation.x = Math.PI / 2; bib.position.y = 0.90; bear.add(bib);

  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), honeyMat);
  bHead.position.y = 1.32; bear.add(bHead);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), creamMat);
  muzzle.position.set(0, 1.24, 0.38); bear.add(muzzle);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), flatMat(CHERRY_RED));
  nose.position.set(0, 1.29, 0.56); bear.add(nose);
  [-0.36, 0.36].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 12), honeyMat);
    ear.rotation.x = Math.PI / 2; ear.position.set(ex, 1.72, 0); bear.add(ear);
    const earIn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.11, 10), pinkMat);
    earIn.rotation.x = Math.PI / 2; earIn.position.set(ex, 1.72, 0.01); bear.add(earIn);
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.062, 0), cocoaMat);
    eye.position.set(ex * 0.45, 1.38, 0.41); bear.add(eye);
    const blush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), pinkMat);
    blush.position.set(ex * 0.72, 1.25, 0.38); bear.add(blush);
  });
  // 头顶一朵小星星蝴蝶结
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), sunMat);
  star.position.set(0, 1.80, 0.05); bear.add(star);
  root.add(tagInteractive(bear, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        bear.rotation.z = Math.sin(t * 1.9) * 0.14;
      }
    }
  };
}

// ============================================================
// DIORAMAS INFANT (0–1 岁 · Lv.1 蒙氏黑白红高对比视觉追视启蒙 4 册)
// 科学依据：0–12 个月婴儿视网膜最易捕捉「纯黑 + 奶白 + 朱红」强对比大轮廓图形
// 设计原则：零杂乱背景、单一居中大主角、柔和缓慢旋转追视动效、点击触发清脆柔和韵律
//   00A · infant_sun_moon   黑白红·太阳月亮追视床铃
//   00B · infant_whale      黑白红·微笑大鲸鱼喷水
//   00C · infant_ladybug    黑白红·七星红瓢虫大叶片
//   00D · infant_bear_blocks 黑白红·几何积木小熊摇铃
// ============================================================

import * as THREE from '../../vendor/three.module.js';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.04,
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

const INK_BLACK = 0x1a1a1c;
const PURE_WHITE = 0xfdfcf9;
const BABY_RED = 0xd9382e;
const SOFT_WARM = 0xf0e9dc;

// ============================================================
// 00A · 黑白红·太阳月亮追视床铃 (infant_sun_moon)
// ============================================================
export function buildInfantSunMoonDiorama() {
  const root = new THREE.Group();

  // 经典蒙氏黑白同心圆追视底盘（清晰高对比靶心，零杂乱干扰）
  const baseGrp = new THREE.Group();
  const ringRadii = [2.15, 1.68, 1.22, 0.76, 0.36];
  ringRadii.forEach((r, idx) => {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.03 + idx * 0.015, 24),
      flatMat(idx % 2 === 0 ? INK_BLACK : PURE_WHITE)
    );
    disc.position.y = 0.02 + idx * 0.008;
    baseGrp.add(disc);
  });
  root.add(tagInteractive(baseGrp, 'garden'));

  // 中央缓慢旋转床铃支架 + 朱红太阳 + 黑白弯月 + 红白圆珠
  const mobileGrp = new THREE.Group();
  const blackMat = flatMat(INK_BLACK);
  const whiteMat = flatMat(PURE_WHITE);
  const redMat = flatMat(BABY_RED, { emissive: 0x8f1a14, emissiveIntensity: 0.14 });

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.055, 8, 24, Math.PI), blackMat);
  arch.position.set(0, 1.38, 0);
  mobileGrp.add(arch);
  [-1.38, 1.38].forEach(x => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.42, 8), blackMat);
    leg.position.set(x, 0.71, 0);
    mobileGrp.add(leg);
  });

  const rotor = new THREE.Group();
  rotor.position.set(0, 2.55, 0);
  const crossA = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.045, 0.045), whiteMat);
  const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 1.75), blackMat);
  rotor.add(crossA, crossB);

  // 朱红太阳吊饰（12 枚黑白交替光芒）
  const sunDrop = new THREE.Group();
  sunDrop.position.set(0.76, -0.82, 0);
  const sCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.80, 5), blackMat);
  sCord.position.y = 0.40; sunDrop.add(sCord);
  const sunCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), redMat);
  sunDrop.add(sunCore);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), i % 2 ? whiteMat : blackMat);
    ray.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
    ray.rotation.z = a - Math.PI / 2;
    sunDrop.add(ray);
  }
  rotor.add(sunDrop);

  // 黑白半月吊饰
  const moonDrop = new THREE.Group();
  moonDrop.position.set(-0.76, -0.86, 0);
  const mCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.84, 5), blackMat);
  mCord.position.y = 0.42; moonDrop.add(mCord);
  const moonArc = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.11, 8, 16, Math.PI * 1.35), whiteMat);
  moonArc.rotation.z = 0.55; moonDrop.add(moonArc);
  const moonDot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), redMat);
  moonDot.position.set(0.08, 0.06, 0); moonDrop.add(moonDot);
  rotor.add(moonDrop);

  // 前后两颗高对比黑白红波点铃球
  [[0, 0.76, blackMat], [0, -0.76, redMat]].forEach(([x, z, m], i) => {
    const drop = new THREE.Group();
    drop.position.set(x, -0.96, z);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.94, 5), blackMat);
    c.position.y = 0.47; drop.add(c);
    const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), m);
    drop.add(ball);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.035, 6, 14), i === 0 ? whiteMat : blackMat);
    drop.add(band);
    rotor.add(drop);
  });

  mobileGrp.add(rotor);
  root.add(tagInteractive(mobileGrp, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        rotor.rotation.y = t * 0.42;
        sunDrop.position.y = -0.82 + Math.sin(t * 1.6) * 0.08;
        moonDrop.position.y = -0.86 + Math.cos(t * 1.6) * 0.08;
      }
    }
  };
}

// ============================================================
// 00B · 黑白红·微笑大鲸鱼喷水 (infant_whale)
// ============================================================
export function buildInfantWhaleDiorama() {
  const root = new THREE.Group();

  const blackMat = flatMat(INK_BLACK);
  const whiteMat = flatMat(PURE_WHITE);
  const redMat = flatMat(BABY_RED, { emissive: 0x8f1a14, emissiveIntensity: 0.12 });

  // 黑白交替极简波浪圆盘
  const waveGrp = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15 - i * 0.42, 2.22 - i * 0.42, 0.08 + i * 0.02, 16),
      i % 2 === 0 ? whiteMat : blackMat
    );
    w.position.y = 0.04 + i * 0.025;
    waveGrp.add(w);
  }
  root.add(tagInteractive(waveGrp, 'garden'));

  // 居中大轮廓黑白微笑鲸鱼 + 朱红喷水柱
  const whale = new THREE.Group();
  whale.position.set(0, 0.85, 0);

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.88, 1), blackMat);
  body.scale.set(1.45, 0.92, 0.95); whale.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 1), whiteMat);
  belly.scale.set(1.32, 0.62, 0.88); belly.position.set(0.10, -0.32, 0); whale.add(belly);

  // 清晰黑白大圆眼睛与朱红腮红
  [-0.74, 0.74].forEach(ez => {
    const eyeW = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), whiteMat);
    eyeW.rotation.x = Math.PI / 2; eyeW.position.set(0.68, 0.12, ez); whale.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10), blackMat);
    pupil.rotation.x = Math.PI / 2; pupil.position.set(0.70, 0.12, ez * 1.03); whale.add(pupil);
    const cheek = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), redMat);
    cheek.position.set(0.54, -0.14, ez * 1.02); whale.add(cheek);
  });

  // 翘起的大尾巴
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 6), blackMat);
  tailStem.rotation.z = 0.95; tailStem.position.set(-1.18, 0.18, 0); whale.add(tailStem);
  [-0.36, 0.36].forEach(tz => {
    const fluke = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.42), blackMat);
    fluke.position.set(-1.52, 0.46, tz); fluke.rotation.y = tz > 0 ? 0.45 : -0.45; whale.add(fluke);
  });

  // 顶部的三颗朱红与纯白喷泉水滴
  const drops = [];
  [[-0.24, 1.25, redMat], [0, 1.52, redMat], [0.24, 1.25, whiteMat]].forEach(([dx, dy, m], idx) => {
    const dr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), m);
    dr.position.set(dx + 0.25, dy, 0);
    whale.add(dr);
    drops.push({ mesh: dr, baseY: dy, phase: idx * 1.1 });
  });
  root.add(tagInteractive(whale, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        whale.position.y = 0.88 + Math.sin(t * 1.35) * 0.14;
        whale.rotation.z = Math.sin(t * 1.1) * 0.06;
        drops.forEach(d => {
          d.mesh.position.y = d.baseY + Math.abs(Math.sin(t * 2.2 + d.phase)) * 0.26;
        });
      }
    }
  };
}

// ============================================================
// 00C · 黑白红·七星红瓢虫大叶片 (infant_ladybug)
// ============================================================
export function buildInfantLadybugDiorama() {
  const root = new THREE.Group();

  const blackMat = flatMat(INK_BLACK);
  const whiteMat = flatMat(PURE_WHITE);
  const redMat = flatMat(BABY_RED, { roughness: 0.42 });

  // 黑白条纹大叶片底托（极简清晰叶脉）
  const leafGrp = new THREE.Group();
  const leaf = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.10, 14), whiteMat);
  leaf.scale.set(1.18, 1, 0.92); leaf.position.y = 0.05; leafGrp.add(leaf);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.14), blackMat);
  spine.position.y = 0.12; leafGrp.add(spine);
  for (let i = -2; i <= 2; i++) {
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 2.45 - Math.abs(i) * 0.35), blackMat);
    vein.position.set(i * 0.68, 0.115, 0);
    leafGrp.add(vein);
  }
  root.add(tagInteractive(leafGrp, 'garden'));

  // 居中硕大朱红七星瓢虫（可轻微呼吸开合黑点翅鞘 + 摇摆触角）
  const bug = new THREE.Group();
  bug.position.set(0, 0.16, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), blackMat);
  head.position.set(0.95, 0.36, 0); bug.add(head);
  [-0.26, 0.26].forEach(ez => {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), whiteMat);
    eye.position.set(1.36, 0.46, ez); bug.add(eye);
    const pup = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), blackMat);
    pup.position.set(1.46, 0.46, ez); bug.add(pup);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), blackMat);
    ant.position.set(1.32, 0.84, ez * 1.15); ant.rotation.z = -0.45; bug.add(ant);
    const tip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), redMat);
    tip.position.set(1.45, 1.06, ez * 1.15); bug.add(tip);
  });

  // 左右朱红壳翅 + 7 颗高对比大黑圆点
  const shellL = new THREE.Group();
  const sL = new THREE.Mesh(new THREE.SphereGeometry(1.02, 14, 10, 0, Math.PI, 0, Math.PI / 2), redMat);
  shellL.add(sL);
  [[0.42, 0.72, 0.42], [-0.25, 0.80, 0.48], [-0.62, 0.48, 0.56]].forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10), blackMat);
    dot.position.set(x, y, z); dot.rotation.set(0.55, 0, -x * 0.6); shellL.add(dot);
  });
  bug.add(shellL);

  const shellR = new THREE.Group();
  const sR = new THREE.Mesh(new THREE.SphereGeometry(1.02, 14, 10, Math.PI, Math.PI, 0, Math.PI / 2), redMat);
  shellR.add(sR);
  [[0.42, 0.72, -0.42], [-0.25, 0.80, -0.48], [-0.62, 0.48, -0.56]].forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10), blackMat);
    dot.position.set(x, y, z); dot.rotation.set(-0.55, 0, -x * 0.6); shellR.add(dot);
  });
  bug.add(shellR);

  const centerDot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.08, 10), blackMat);
  centerDot.position.set(0.15, 1.02, 0); bug.add(centerDot);
  root.add(tagInteractive(bug, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        const flap = Math.max(0, Math.sin(t * 1.4)) * 0.16;
        shellL.rotation.x = flap;
        shellR.rotation.x = -flap;
        bug.rotation.y = Math.sin(t * 0.7) * 0.18;
      }
    }
  };
}

// ============================================================
// 00D · 黑白红·几何积木小熊摇铃 (infant_bear_blocks)
// ============================================================
export function buildInfantBearBlocksDiorama() {
  const root = new THREE.Group();

  const blackMat = flatMat(INK_BLACK);
  const whiteMat = flatMat(PURE_WHITE);
  const redMat = flatMat(BABY_RED);

  // 黑白棋盘大格底盘（4x4 大格强视觉刺激）
  const boardGrp = new THREE.Group();
  for (let ix = -2; ix < 2; ix++) {
    for (let iz = -2; iz < 2; iz++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.10, 0.95),
        (ix + iz) % 2 === 0 ? blackMat : whiteMat
      );
      tile.position.set(ix * 0.96 + 0.48, 0.05, iz * 0.96 + 0.48);
      boardGrp.add(tile);
    }
  }
  root.add(tagInteractive(boardGrp, 'garden'));

  // 居中黑白红圆润几何不倒翁小熊（左右轻摇）+ 旁侧红白黑大积木
  const bear = new THREE.Group();
  bear.position.set(0, 0.10, 0);
  const bBase = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 10), whiteMat);
  bBase.position.y = 0.62; bear.add(bBase);
  const bStripe = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.10, 8, 18), redMat);
  bStripe.rotation.x = Math.PI / 2; bStripe.position.y = 0.56; bear.add(bStripe);

  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), blackMat);
  bHead.position.y = 1.48; bear.add(bHead);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), whiteMat);
  muzzle.position.set(0, 1.38, 0.42); bear.add(muzzle);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), redMat);
  nose.position.set(0, 1.44, 0.62); bear.add(nose);
  [-0.42, 0.42].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.10, 12), blackMat);
    ear.rotation.x = Math.PI / 2; ear.position.set(ex, 1.94, 0); bear.add(ear);
    const earIn = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.12, 10), redMat);
    earIn.rotation.x = Math.PI / 2; earIn.position.set(ex, 1.94, 0.01); bear.add(earIn);
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), whiteMat);
    eye.position.set(ex * 0.48, 1.56, 0.45); bear.add(eye);
  });
  root.add(tagInteractive(bear, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        bear.rotation.z = Math.sin(t * 1.9) * 0.16;
      }
    }
  };
}

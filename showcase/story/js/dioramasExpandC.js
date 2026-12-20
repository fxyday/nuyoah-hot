// ============================================================
// DIORAMAS EXPAND C · 精雕 3D 童话绘本 43–47 册（零黑色、严守书页边界、多零件手雕）
//   43 · penguin_post         小企鹅蓝顶邮局
//   44 · golden_paddy         稻浪草帽风车田
//   45 · candy_carousel_tower 马卡龙糖果旋转塔（0–1岁 Lv.1 纯真暖色）
//   46 · koala_eucalyptus     考拉尤加利树冠屋
//   47 · hot_spring_monkey    温泉雪猴竹石汤池
// ============================================================

import * as THREE from '../../vendor/three.module.js';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.74,
    metalness: opts.metalness ?? 0.04,
    flatShading: true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function tagInteractive(obj, interactId) {
  obj.userData.interactId = interactId;
  obj.traverse((c) => {
    c.userData.interactId = interactId;
    if (c.isMesh) { c.castShadow = !c.userData.noShadow; c.receiveShadow = true; }
  });
  return obj;
}

// ============================================================
// 43 · 小企鹅蓝顶邮局 (penguin_post)
// ============================================================
function buildBabyBluePenguin(scale = 1) {
  const g = new THREE.Group();
  const slateBlue = flatMat(0x52789e), white = flatMat(0xfffdf9), beakMat = flatMat(0xf5a044), capMat = flatMat(0xe86464);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 1), slateBlue);
  body.scale.set(0.95, 1.28, 0.90); body.position.y = 0.24 * scale; g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * scale, 1), white);
  belly.position.set(0, 0.22 * scale, 0.09 * scale); g.add(belly);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 * scale, 1), slateBlue);
  head.position.y = 0.48 * scale; g.add(head);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * scale, 0.12 * scale, 0.07 * scale, 8), capMat);
  cap.position.y = 0.60 * scale; g.add(cap);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036 * scale, 0.10 * scale, 5), beakMat);
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.46 * scale, 0.14 * scale); g.add(beak);
  const letter = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.11 * scale, 0.025 * scale), white);
  letter.position.set(0.14 * scale, 0.28 * scale, 0.14 * scale); g.add(letter);
  return g;
}

export function buildPenguinPostDiorama() {
  const root = new THREE.Group();
  const snow = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0xf5f9fd));
  snow.position.y = 0.06; root.add(snow);

  // 冰蓝斜顶小邮局 + 樱桃红邮筒 + 暖黄窗
  const post = new THREE.Group();
  post.position.set(-0.35, 0.12, -0.22);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.92, 1.02), flatMat(0xfff9f0));
  wall.position.y = 0.46; post.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.56, 4), flatMat(0x6ea8d6));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.16, 1, 0.92); roof.position.y = 1.20; post.add(roof);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.06), flatMat(0xffe18e, { emissive: 0xffb347, emissiveIntensity: 0.55 }));
  win.position.set(-0.28, 0.52, 0.52); post.add(win);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.06), flatMat(0x6ea8d6));
  door.position.set(0.28, 0.28, 0.52); post.add(door);

  const mailbox = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.52, 10), flatMat(0xe85a5c));
  mailbox.position.set(0.88, 0.26, 0.42); post.add(mailbox);
  const mbCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), flatMat(0xe85a5c));
  mbCap.position.set(0.88, 0.52, 0.42); post.add(mbCap);
  root.add(tagInteractive(post, 'house'));

  // 两只戴邮差帽送信小企鹅 + 木质包裹雪橇
  const crew = new THREE.Group();
  const p1 = buildBabyBluePenguin(1.05); p1.position.set(0.75, 0.12, 0.62); p1.rotation.y = -0.5; crew.add(p1);
  const p2 = buildBabyBluePenguin(0.85); p2.position.set(1.18, 0.12, 0.18); p2.rotation.y = -1.1; crew.add(p2);
  root.add(tagInteractive(crew, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        p1.rotation.z = Math.sin(t * 3.0) * 0.10;
        p2.rotation.z = Math.cos(t * 2.8) * 0.10;
      }
    }
  };
}

// ============================================================
// 44 · 稻浪草帽风车田 (golden_paddy)
// ============================================================
export function buildGoldenPaddyDiorama() {
  const root = new THREE.Group();
  // 三层金黄梯田稻浪
  const tiers = [
    { r: 1.74, y: 0.06, c: 0xebd06c },
    { r: 1.32, y: 0.18, c: 0xf2da7e },
    { r: 0.88, y: 0.30, c: 0xf7e494 }
  ];
  tiers.forEach(tr => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r + 0.08, 0.12, 14), flatMat(tr.c));
    disc.position.y = tr.y; root.add(disc);
  });

  // 旋转木水车 + 碧水渠
  const mill = new THREE.Group();
  mill.position.set(-0.62, 0.24, 0.28);
  const wood = flatMat(0xa87544);
  const wheel = new THREE.Group();
  wheel.position.set(0, 0.42, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 16), wood); wheel.add(rim);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.94, 0.16), wood);
    sp.rotation.z = a; wheel.add(sp);
  }
  mill.add(wheel);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.56, 0.10), wood);
  post.position.set(0, 0.22, -0.16); mill.add(post);
  root.add(tagInteractive(mill, 'house'));

  // 戴草帽微笑小稻草人 + 稻穗簇
  const scGrp = new THREE.Group();
  const sc = new THREE.Group();
  sc.position.set(0.42, 0.36, -0.12);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.05, 6), wood); stick.position.y = 0.52; sc.add(stick);
  const arms = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.86, 6), wood); arms.rotation.z = Math.PI / 2; arms.position.y = 0.68; sc.add(arms);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), flatMat(0x7eb8dc)); shirt.position.y = 0.62; sc.add(shirt);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), flatMat(0xf7dfb4)); head.position.y = 0.98; sc.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.04, 12), flatMat(0xebd078)); hatBrim.position.y = 1.12; sc.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.22, 10), flatMat(0xe0be5c)); hatTop.position.y = 1.24; sc.add(hatTop);
  scGrp.add(sc);
  root.add(tagInteractive(scGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        wheel.rotation.z = -t * 0.95;
        sc.rotation.z = Math.sin(t * 1.6) * 0.06;
      }
    }
  };
}

// ============================================================
// 45 · 马卡龙糖果旋转塔 (candy_carousel_tower — 0–1岁 Lv.1 纯真暖色)
// ============================================================
export function buildCandyCarouselTowerDiorama() {
  const root = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.78, 0.10, 18), flatMat(0xfff6f8));
  base.position.y = 0.05; root.add(base);

  // 三层马卡龙甜品旋转塔 + 顶部慢转四色星星风车
  const tower = new THREE.Group();
  tower.position.y = 0.10;
  [
    { r: 0.92, h: 0.34, y: 0.17, c: 0xf7c2d0 },
    { r: 0.68, h: 0.32, y: 0.50, c: 0xffe494 },
    { r: 0.46, h: 0.28, y: 0.80, c: 0xa8e0cb }
  ].forEach(tr => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r * 1.04, tr.h, 16), flatMat(tr.c));
    disc.position.y = tr.y; tower.add(disc);
    const cream = new THREE.Mesh(new THREE.TorusGeometry(tr.r * 0.96, 0.055, 6, 18), flatMat(0xfffdf9));
    cream.rotation.x = Math.PI / 2; cream.position.y = tr.y + tr.h / 2; tower.add(cream);
  });

  // 顶部四色圆润小风车
  const pinwheel = new THREE.Group();
  pinwheel.position.set(0, 1.48, 0);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.56, 6), flatMat(0xfff9f0));
  stick.position.y = -0.28; pinwheel.add(stick);
  const blades = new THREE.Group();
  [0xf48ca2, 0xfbe078, 0x8ccce8, 0x9cdbb4].forEach((c, i) => {
    const bl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), flatMat(c));
    bl.scale.set(1.3, 0.55, 0.24);
    const a = (i / 4) * Math.PI * 2;
    bl.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.04);
    bl.rotation.z = a;
    blades.add(bl);
  });
  pinwheel.add(blades);
  tower.add(pinwheel);
  root.add(tagInteractive(tower, 'house'));

  // 环绕 6 根彩色棒棒糖花朵
  const lolli = new THREE.Group();
  const lCols = [0xf498ac, 0x98d8e8, 0xf8d872, 0xb8e0b2, 0xd4b6ec, 0xf8b288];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const lx = Math.cos(a) * 1.28, lz = Math.sin(a) * 1.28;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 5), flatMat(0xfffdf8));
    st.position.set(lx, 0.36, lz); lolli.add(st);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), flatMat(lCols[i]));
    hd.rotation.x = Math.PI / 2; hd.rotation.y = a; hd.position.set(lx, 0.68, lz); lolli.add(hd);
  }
  root.add(tagInteractive(lolli, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        blades.rotation.z = -t * 0.85;
        lolli.rotation.y = t * 0.22;
      }
    }
  };
}

// ============================================================
// 46 · 考拉尤加利树冠屋 (koala_eucalyptus)
// ============================================================
function makeCuteKoala(scale = 1) {
  const g = new THREE.Group();
  const grey = flatMat(0xa5aeb8), cream = flatMat(0xf8f6f2), noseMat = flatMat(0x6e625a);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 * scale, 1), grey);
  body.scale.set(0.95, 1.15, 0.92); body.position.y = 0.20 * scale; g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * scale, 0), cream);
  belly.position.set(0, 0.18 * scale, 0.10 * scale); g.add(belly);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * scale, 1), grey);
  head.position.set(0, 0.42 * scale, 0.04 * scale); g.add(head);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048 * scale, 0), noseMat);
  nose.scale.set(0.8, 1.25, 0.8); nose.position.set(0, 0.41 * scale, 0.18 * scale); g.add(nose);
  [-0.14, 0.14].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * scale, 0.085 * scale, 0.05 * scale, 10), grey);
    ear.rotation.x = Math.PI / 2; ear.position.set(ex * scale, 0.48 * scale, 0.02 * scale); g.add(ear);
    const earIn = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.06 * scale, 8), cream);
    earIn.rotation.x = Math.PI / 2; earIn.position.set(ex * scale, 0.48 * scale, 0.025 * scale); g.add(earIn);
  });
  return g;
}

export function buildKoalaEucalyptusDiorama() {
  const root = new THREE.Group();
  const meadow = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0x9ec488));
  meadow.position.y = 0.05; root.add(meadow);

  // 银绿尤加利大树 + 抱树干的两只圆耳小考拉
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 1.65, 8), flatMat(0xbfa992));
  trunk.position.set(-0.25, 0.90, -0.15); tree.add(trunk);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.92, 7), flatMat(0xbfa992));
  br.position.set(0.22, 1.15, -0.12); br.rotation.z = -0.85; tree.add(br);
  [[-0.55, 1.82, -0.22, 0.62], [0.45, 1.72, -0.18, 0.56], [-0.08, 2.08, -0.15, 0.68]].forEach(([x, y, z, r], i) => {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), flatMat(i % 2 ? 0x7cb29e : 0x92c4ae));
    c.scale.set(1.2, 0.78, 1.05); c.position.set(x, y, z); tree.add(c);
  });
  root.add(tagInteractive(tree, 'house'));

  const koalas = new THREE.Group();
  const k1 = makeCuteKoala(1.0); k1.position.set(-0.02, 0.86, 0.08); k1.rotation.y = -0.45; koalas.add(k1);
  const k2 = makeCuteKoala(0.76); k2.position.set(0.42, 1.24, -0.02); k2.rotation.y = 0.35; koalas.add(k2);
  root.add(tagInteractive(koalas, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        k1.rotation.z = Math.sin(t * 1.4) * 0.05;
        k2.rotation.z = Math.cos(t * 1.6) * 0.06;
      }
    }
  };
}

// ============================================================
// 47 · 温泉雪猴竹石汤池 (hot_spring_monkey)
// ============================================================
export function buildHotSpringMonkeyDiorama() {
  const root = new THREE.Group();
  const snow = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0xf4f8fc));
  snow.position.y = 0.06; root.add(snow);

  // 天然卵石露天温泉池 + 碧蓝暖泉水 + 竹篱笆
  const poolGrp = new THREE.Group();
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.08, 0.20, 16), flatMat(0x88d4e0, { roughness: 0.18, emissive: 0x5ab2c4, emissiveIntensity: 0.16 }));
  water.position.set(0, 0.20, 0.08); poolGrp.add(water);
  const stoneCols = [0xc2bcb2, 0xb2aba0, 0xd4cec4];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.04, 0), flatMat(stoneCols[i % 3]));
    st.scale.set(1.1, 0.72, 0.95);
    st.position.set(Math.cos(a) * 1.12, 0.24, 0.08 + Math.sin(a) * 1.12);
    poolGrp.add(st);
  }
  // 后方温暖竹篱笆
  for (let i = -3; i <= 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 1.05, 6), flatMat(0xc8a464));
    b.position.set(i * 0.26, 0.62, -1.18); poolGrp.add(b);
  }
  root.add(tagInteractive(poolGrp, 'house'));

  // 两只头顶小白毛巾泡汤的萌系暖棕小雪猴 + 袅袅温泉白雾
  const monkeys = new THREE.Group();
  const fur = flatMat(0xb8865c), face = flatMat(0xf7c2b8), towelMat = flatMat(0xfffdf8);
  const mList = [];
  [[-0.36, 0.34, 0.18, 1.0], [0.42, 0.32, 0.02, 0.85]].forEach(([mx, my, mz, s], idx) => {
    const m = new THREE.Group(); m.position.set(mx, my, mz);
    const hd = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 * s, 1), fur); m.add(hd);
    const fc = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * s, 1), face);
    fc.position.set(0, -0.02 * s, 0.11 * s); m.add(fc);
    [-0.22, 0.22].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07 * s, 0), face);
      ear.position.set(ex * s, 0.02 * s, 0); m.add(ear);
    });
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.06 * s, 0.18 * s), towelMat);
    tw.position.y = 0.22 * s; m.add(tw);
    monkeys.add(m);
    mList.push({ grp: m, baseY: my, phase: idx * 1.8 });
  });
  root.add(tagInteractive(monkeys, 'garden'));

  const mists = [];
  for (let i = 0; i < 7; i++) {
    const ms = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), flatMat(0xffffff, { transparent: true, opacity: 0.50 }));
    ms.userData.noShadow = true; root.add(ms);
    mists.push({ mesh: ms, bx: ((i % 4) - 1.5) * 0.42, bz: (i % 2 ? 0.25 : -0.20), phase: i * 0.16 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        mList.forEach(m => { m.grp.position.y = m.baseY + Math.sin(t * 1.8 + m.phase) * 0.035; });
        mists.forEach(s => {
          const cyc = (t * 0.42 + s.phase) % 1;
          s.mesh.position.set(s.bx + Math.sin(t * 1.5 + s.phase) * 0.10, 0.45 + cyc * 1.05, s.bz);
          s.mesh.scale.setScalar(0.6 + cyc * 0.9);
          s.mesh.material.opacity = (1 - cyc) * 0.48;
        });
      }
    }
  };
}

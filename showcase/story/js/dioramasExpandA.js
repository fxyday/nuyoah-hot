// ============================================================
// DIORAMAS EXPAND A · 精雕 3D 童话绘本 31–36 册（零黑色、严守书页边界、多零件手雕）
//   31 · strawberry_picnic    草莓小火车野餐园
//   32 · cloud_rainbow_swing  云端彩虹秋千园（0–1岁 Lv.1 纯真暖色）
//   33 · fox_mushroom_tea     小狐狸蘑菇茶会
//   34 · gingerbread_cocoa    热可可姜饼糖果屋
//   35 · mermaid_shell        珍珠贝壳海底屋
//   36 · starlight_camp       星空露营帐篷谷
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

function makeStrawberry(scale = 1) {
  const g = new THREE.Group();
  const berry = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.30 * scale, 8), flatMat(0xe85258, { roughness: 0.45 }));
  berry.rotation.x = Math.PI; berry.position.y = 0.15 * scale; g.add(berry);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.04 * scale, 0.06 * scale, 6), flatMat(0x5fa658));
  crown.position.y = 0.31 * scale; g.add(crown);
  return g;
}

// ============================================================
// 31 · 草莓小火车野餐园 (strawberry_picnic)
// ============================================================
export function buildStrawberryPicnicDiorama() {
  const root = new THREE.Group();
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.88, 0.10, 16), flatMat(0xa5cc7a));
  grass.position.y = 0.05; root.add(grass);

  // 樱粉奶油草莓采摘小车（条纹蓬顶 + 4 只木轮 + 满载红草莓篮）
  const cart = new THREE.Group();
  cart.position.set(-0.42, 0.10, -0.18);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 0.86), flatMat(0xf7c5d0));
  body.position.y = 0.42; cart.add(body);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 0.90), flatMat(0xfff9f0));
  trim.position.y = 0.66; cart.add(trim);
  [[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.88, 6), flatMat(0xfff8ec));
    p.position.set(px, 1.08, pz); cart.add(p);
  });
  for (let i = 0; i < 6; i++) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.04), flatMat(i % 2 ? 0xee6d7a : 0xfffbf4));
    sl.position.set(-0.60 + i * 0.24, 1.54, 0); cart.add(sl);
  }
  [[-0.45, 0.44], [0.45, 0.44], [-0.45, -0.44], [0.45, -0.44]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 10), flatMat(0xb67e48));
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.22, wz); cart.add(w);
  });
  [[-0.36, 0.68, 0], [0, 0.68, 0.08], [0.36, 0.68, -0.05]].forEach(([sx, sy, sz]) => {
    const st = makeStrawberry(1.08); st.position.set(sx, sy, sz); cart.add(st);
  });
  root.add(tagInteractive(cart, 'house'));

  // 红白格子野餐垫 + 编织草莓大花篮 + 绿叶草莓苗圃
  const picnic = new THREE.Group();
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const sq = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.26), flatMat((ix + iz) % 2 ? 0xf4a4b4 : 0xfffcf5));
      sq.position.set(0.65 + ix * 0.26, 0.115, 0.25 + iz * 0.26); picnic.add(sq);
    }
  }
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.22, 0.24, 10), flatMat(0xd4a064));
  basket.position.set(1.04, 0.25, 0.52); picnic.add(basket);
  const bArch = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 14, Math.PI), flatMat(0xb88246));
  bArch.position.set(1.04, 0.36, 0.52); picnic.add(bArch);
  for (let i = 0; i < 4; i++) {
    const s = makeStrawberry(0.85);
    const a = (i / 4) * Math.PI * 2;
    s.position.set(1.04 + Math.cos(a) * 0.12, 0.34, 0.52 + Math.sin(a) * 0.12);
    picnic.add(s);
  }
  root.add(tagInteractive(picnic, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) { cart.position.y = 0.10 + Math.sin(t * 1.8) * 0.015; }
    }
  };
}

// ============================================================
// 32 · 云端彩虹秋千园 (cloud_rainbow_swing — 0–1岁 Lv.1 纯真暖色)
// ============================================================
export function buildCloudRainbowSwingDiorama() {
  const root = new THREE.Group();

  // 软绵奶油白云丘底盘
  const cloudBase = new THREE.Group();
  const cMat = flatMat(0xfffdf8, { roughness: 0.78 });
  [
    [0, 0.16, 0, 1.35, 0.32, 1.05], [-1.02, 0.18, 0.12, 0.72, 0.36, 0.72],
    [1.02, 0.18, 0.10, 0.72, 0.36, 0.72], [-0.52, 0.22, -0.58, 0.64, 0.32, 0.62],
    [0.52, 0.22, -0.56, 0.64, 0.32, 0.62]
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), cMat);
    p.scale.set(sx, sy, sz); p.position.set(x, y, z); cloudBase.add(p);
  });
  root.add(tagInteractive(cloudBase, 'garden'));

  // 六色马卡龙立体彩虹拱 + 中央垂挂轻荡木秋千 + 暖金小星星
  const rainbowGrp = new THREE.Group();
  const cols = [0xf48c94, 0xf8b97c, 0xfbe082, 0x9adbb4, 0x8ecae8, 0xcab2e8];
  cols.forEach((c, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.42 - i * 0.105, 0.056, 8, 26, Math.PI), flatMat(c));
    arc.position.set(0, 0.28, -0.15); rainbowGrp.add(arc);
  });

  // 垂挂摇荡花环木秋千
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 1.18, -0.15);
  [-0.24, 0.24].forEach(rx => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.76, 5), flatMat(0xdca864));
    rope.position.set(rx, -0.38, 0); swingPivot.add(rope);
  });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.24), flatMat(0xe5b882));
  seat.position.y = -0.76; swingPivot.add(seat);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.20), flatMat(0xf7b8c9));
  cushion.position.y = -0.70; swingPivot.add(cushion);
  rainbowGrp.add(swingPivot);

  const stars = [];
  const starMat = flatMat(0xffe074, { emissive: 0xffb830, emissiveIntensity: 0.35 });
  [[-1.18, 1.48, 0.22], [1.18, 1.54, 0.18], [0, 1.98, -0.12]].forEach(([sx, sy, sz], i) => {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), starMat);
    st.position.set(sx, sy, sz); rainbowGrp.add(st);
    stars.push({ mesh: st, baseY: sy, phase: i * 1.4 });
  });
  root.add(tagInteractive(rainbowGrp, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        swingPivot.rotation.x = Math.sin(t * 1.7) * 0.24;
        stars.forEach(s => {
          s.mesh.position.y = s.baseY + Math.sin(t * 2 + s.phase) * 0.08;
          s.mesh.rotation.y = t * 1.2 + s.phase;
        });
      }
    }
  };
}

// ============================================================
// 33 · 小狐狸蘑菇茶会 (fox_mushroom_tea)
// ============================================================
function makeCuteFox(scale = 1) {
  const g = new THREE.Group();
  const orange = flatMat(0xeb8442), cream = flatMat(0xfff7ea), cocoa = flatMat(0x6e4f3b);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 1), orange);
  body.scale.set(0.92, 1.15, 1.08); body.position.y = 0.20 * scale; g.add(body);
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * scale, 0), cream);
  chest.position.set(0, 0.20 * scale, 0.12 * scale); g.add(chest);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * scale, 1), orange);
  head.position.set(0, 0.44 * scale, 0.06 * scale); g.add(head);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.07 * scale, 0.16 * scale, 5), cream);
  snout.rotation.x = Math.PI / 2; snout.position.set(0, 0.41 * scale, 0.21 * scale); g.add(snout);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.025 * scale, 0), cocoa);
  nose.position.set(0, 0.41 * scale, 0.29 * scale); g.add(nose);
  [-0.09, 0.09].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.15 * scale, 4), orange);
    ear.position.set(ex * scale, 0.59 * scale, 0.04 * scale); g.add(ear);
  });
  const tail = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 * scale, 1), orange);
  tail.scale.set(0.8, 0.8, 1.75); tail.position.set(0, 0.16 * scale, -0.24 * scale); g.add(tail);
  const tip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 * scale, 0), cream);
  tip.position.set(0, 0.18 * scale, -0.40 * scale); g.add(tip);
  return g;
}

export function buildFoxMushroomTeaDiorama() {
  const root = new THREE.Group();
  const moss = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0x8cb870));
  moss.position.y = 0.06; root.add(moss);

  // 巨型珊瑚红波点蘑菇亭 + 奶油菌柄拱门
  const mush = new THREE.Group();
  mush.position.set(-0.35, 0.12, -0.25);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 1.12, 12), flatMat(0xfaf2e1));
  stalk.position.y = 0.56; mush.add(stalk);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.10), flatMat(0x8f5b38));
  door.position.set(0, 0.25, 0.56); mush.add(door);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.08, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), flatMat(0xe6645a));
  cap.scale.set(1.05, 0.85, 1.05); cap.position.y = 1.02; mush.add(cap);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 8), flatMat(0xfffaf0));
    dot.position.set(Math.cos(a) * 0.78, 1.38 + (i % 2) * 0.18, Math.sin(a) * 0.78);
    dot.rotation.set(Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65); mush.add(dot);
  }
  root.add(tagInteractive(mush, 'house'));

  // 两只橙白蓬尾小狐狸 + 橡果圆茶桌 + 陶瓷小茶壶
  const teaGrp = new THREE.Group();
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.26, 10), flatMat(0xb8804a));
  table.position.set(0.75, 0.25, 0.36); teaGrp.add(table);
  const pot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 1), flatMat(0x95ccd4));
  pot.position.set(0.75, 0.44, 0.36); teaGrp.add(pot);
  const fox1 = makeCuteFox(0.95); fox1.position.set(0.28, 0.12, 0.62); fox1.rotation.y = 0.95; teaGrp.add(fox1);
  const fox2 = makeCuteFox(0.86); fox2.position.set(1.22, 0.12, 0.46); fox2.rotation.y = -1.25; teaGrp.add(fox2);
  root.add(tagInteractive(teaGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        fox1.rotation.z = Math.sin(t * 2.0) * 0.05;
        fox2.rotation.z = Math.cos(t * 2.2) * 0.05;
      }
    }
  };
}

// ============================================================
// 34 · 热可可姜饼糖果屋 (gingerbread_cocoa)
// ============================================================
export function buildGingerbreadCocoaDiorama() {
  const root = new THREE.Group();
  const icingBase = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0xfff9f2));
  icingBase.position.y = 0.06; root.add(icingBase);

  // 奶油糖霜斜顶姜饼屋 + 红白拐杖糖 + 发光暖糖窗
  const house = new THREE.Group();
  house.position.set(-0.42, 0.12, -0.18);
  const cookie = flatMat(0xc48248, { roughness: 0.82 });
  const cream = flatMat(0xfffbf4, { roughness: 0.72 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.92, 1.12), cookie);
  wall.position.y = 0.46; house.add(wall);
  const rfL = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.82), cream);
  rfL.position.set(0, 1.16, -0.34); rfL.rotation.x = 0.56; house.add(rfL);
  const rfR = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.82), cream);
  rfR.position.set(0, 1.16, 0.34); rfR.rotation.x = -0.56; house.add(rfR);
  // 屋顶彩色糖豆
  [0xf48b9c, 0x8cd4b5, 0xf8d264, 0x8cc8ec].forEach((c, i) => {
    const gum = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), flatMat(c));
    gum.position.set(-0.42 + i * 0.28, 1.46, 0); house.add(gum);
  });
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.06), flatMat(0xffe190, { emissive: 0xffb347, emissiveIntensity: 0.65 }));
  win.position.set(-0.32, 0.52, 0.57); house.add(win);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.06), flatMat(0xe86b72));
  door.position.set(0.28, 0.28, 0.57); house.add(door);
  root.add(tagInteractive(house, 'house'));

  // 巨型奶油热可可杯（漂浮棉花糖 + 袅袅香甜蒸汽）
  const mug = new THREE.Group();
  mug.position.set(0.92, 0.12, 0.32);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.72, 14), flatMat(0xf4b6c4));
  cup.position.y = 0.36; mug.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 6, 12, Math.PI), flatMat(0xf4b6c4));
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.44, 0.38, 0); mug.add(handle);
  const cocoa = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.06, 14), flatMat(0x8c5636));
  cocoa.position.y = 0.68; mug.add(cocoa);
  [[-0.14, 0.74, 0.08], [0.12, 0.75, -0.06], [0.02, 0.76, 0.16]].forEach(([mx, my, mz]) => {
    const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 8), cream);
    mm.position.set(mx, my, mz); mug.add(mm);
  });
  root.add(tagInteractive(mug, 'garden'));

  const puffs = [];
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), flatMat(0xffffff, { transparent: true, opacity: 0.55 }));
    p.userData.noShadow = true; root.add(p);
    puffs.push({ mesh: p, phase: i * 0.22 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        puffs.forEach(p => {
          const cyc = (t * 0.48 + p.phase) % 1;
          p.mesh.position.set(0.92 + Math.sin(t * 2 + p.phase) * 0.08, 0.96 + cyc * 0.85, 0.32);
          p.mesh.scale.setScalar(0.55 + cyc * 0.85);
          p.mesh.material.opacity = (1 - cyc) * 0.55;
        });
      }
    }
  };
}

// ============================================================
// 35 · 珍珠贝壳海底屋 (mermaid_shell)
// ============================================================
export function buildMermaidShellDiorama() {
  const root = new THREE.Group();
  const lagoon = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0x88d4dc, { roughness: 0.28 }));
  lagoon.position.y = 0.05; root.add(lagoon);

  // 张开的珠光粉大扇贝凉亭 + 中央悬浮发光珍珠球
  const shell = new THREE.Group();
  shell.position.set(0, 0.12, -0.05);
  const pearlPink = flatMat(0xf7cad8, { roughness: 0.42, metalness: 0.16 });
  const pearlCream = flatMat(0xfff7f9, { roughness: 0.35, metalness: 0.18 });

  const botShell = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.65, 0.22, 12), pearlPink);
  botShell.scale.set(1.12, 1, 0.96); botShell.position.y = 0.12; shell.add(botShell);

  const topLid = new THREE.Group();
  topLid.position.set(0, 0.22, -0.78);
  for (let i = -3; i <= 3; i++) {
    const rib = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.48, 5), i % 2 ? pearlPink : pearlCream);
    rib.position.set(i * 0.24, 0.72, 0.12 - Math.abs(i) * 0.04);
    rib.rotation.z = -i * 0.16; rib.rotation.x = 0.24;
    topLid.add(rib);
  }
  shell.add(topLid);

  const pearl = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 1),
    flatMat(0xfff6e5, { emissive: 0xffd59e, emissiveIntensity: 0.52, roughness: 0.18, metalness: 0.22 })
  );
  pearl.position.set(0, 0.64, 0.05); shell.add(pearl);
  root.add(tagInteractive(shell, 'house'));

  // 粉珊瑚簇 + 五角小海星 + 冒泡
  const reef = new THREE.Group();
  [[-1.18, 0.12, 0.45, 0xf296a8], [1.18, 0.12, 0.42, 0x9cd8c8]].forEach(([x, y, z, col]) => {
    for (let b = 0; b < 3; b++) {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.48 + b * 0.12, 6), flatMat(col));
      br.position.set(x + (b - 1) * 0.12, y + 0.26, z); br.rotation.z = (b - 1) * 0.25; reef.add(br);
    }
  });
  const star = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 5), flatMat(0xf5b368));
  star.position.set(0.75, 0.14, 0.92); reef.add(star);
  root.add(tagInteractive(reef, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        pearl.position.y = 0.66 + Math.sin(t * 2.0) * 0.08;
        topLid.rotation.x = Math.sin(t * 0.9) * 0.06;
      }
    }
  };
}

// ============================================================
// 36 · 星空露营帐篷谷 (starlight_camp)
// ============================================================
export function buildStarlightCampDiorama() {
  const root = new THREE.Group();
  const field = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0x8eb87c));
  field.position.y = 0.06; root.add(field);

  // 奶油橘红条纹印第安尖顶帐篷 + 4 根木杆 + 串灯
  const camp = new THREE.Group();
  camp.position.set(-0.36, 0.12, -0.18);
  const tent = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.52, 8), flatMat(0xfaf2e2));
  tent.position.y = 0.76; camp.add(tent);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.72, 0.26, 8), flatMat(0xe88864));
  stripe.position.y = 0.46; camp.add(stripe);
  const entry = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 3), flatMat(0xffe18e, { emissive: 0xffb347, emissiveIntensity: 0.62 }));
  entry.position.set(0, 0.34, 0.72); camp.add(entry);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.92, 5), flatMat(0x9c6e44));
    pole.position.set(Math.cos(a) * 0.22, 0.92, Math.sin(a) * 0.22);
    pole.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28); camp.add(pole);
  }
  root.add(tagInteractive(camp, 'house'));

  // 卵石篝火堆 + 原木凳 + 两棵青松 + 暖月牙
  const fireGrp = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), flatMat(0xc5beb2));
    st.position.set(0.86 + Math.cos(a) * 0.24, 0.16, 0.45 + Math.sin(a) * 0.24); fireGrp.add(st);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 6), flatMat(0xffc952, { emissive: 0xff8224, emissiveIntensity: 0.92 }));
  flame.position.set(0.86, 0.34, 0.45); fireGrp.add(flame);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.68, 7), flatMat(0x9a6a40));
  log.rotation.z = Math.PI / 2; log.rotation.y = 0.5; log.position.set(0.82, 0.20, 0.96); fireGrp.add(log);

  [[1.12, 0.12, -0.78, 0.85], [-1.32, 0.12, 0.56, 0.72]].forEach(([px, py, pz, s]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.08 * s, 0.34 * s, 6), flatMat(0x8c5e3c));
    tr.position.set(px, py + 0.17 * s, pz); fireGrp.add(tr);
    [0.48, 0.84].forEach((cy, lvl) => {
      const cn = new THREE.Mesh(new THREE.ConeGeometry((0.46 - lvl * 0.12) * s, 0.48 * s, 7), flatMat(0x589162));
      cn.position.set(px, py + cy * s, pz); fireGrp.add(cn);
    });
  });
  root.add(tagInteractive(fireGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        flame.scale.set(0.85 + Math.sin(t * 11) * 0.12, 1.0 + Math.cos(t * 9) * 0.18, 0.85);
      }
    }
  };
}

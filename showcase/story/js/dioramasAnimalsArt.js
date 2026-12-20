// ============================================================
// DIORAMAS WAVE 4 · 精雕 3D 立体微缩场景模块（19–24 册）
//   19 · bee_apiary    蜂蜜果园蜂箱谷（三座人字顶彩绘木蜂箱 + 硕果红苹果树 + 六角蜂巢 + 盘旋小蜜蜂）
//   20 · cat_pier      橘猫渔港木栈桥（木桩渔港栈桥 + 尖顶小渔船彩旗 + 2只垂钓橘猫 + 晒鱼干架）
//   21 · owl_library   树洞猫头鹰书馆（巨型镂空树干书馆 + 弧形彩脊书架 + 圆镜猫头鹰馆长 + 枝头提灯）
//   22 · violin_stage  森林露天提琴舞台（贝壳弧面音乐亭 + 立体大提琴与三角钢琴 + 原木听众席 + 浮音符）
//   23 · pottery_kiln  青花陶艺拉坯工坊（拱顶红砖龙窑 + 匀速旋转拉坯转盘与青花瓶 + 晾坯木架）
//   24 · origami_crane 千纸鹤折纸和风屋（折面几何和纸亭 + 5只悬丝展翅千纸鹤盘旋 + 彩纸折扇屏风）
// ============================================================

import * as THREE from '../../vendor/three.module.js';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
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
  obj.traverse((child) => {
    child.userData.interactId = interactId;
    if (child.isMesh) {
      child.castShadow = !child.userData.noShadow;
      child.receiveShadow = true;
    }
  });
  return obj;
}

// ============================================================
// 19 · 蜂蜜果园蜂箱谷 (bee_apiary)
// ============================================================
export function buildBeeApiaryDiorama() {
  const root = new THREE.Group();

  const meadow = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.68, 0.14, 16),
    flatMat(0x9ec16b, { roughness: 0.88 })
  );
  meadow.position.y = 0.07; root.add(meadow);

  // 3 座彩绘层叠木蜂箱 + 蜂蜜玻璃罐木桌
  const hiveGrp = new THREE.Group();
  const hiveColors = [0xf5cf6b, 0xf2e6c9, 0x8fc0a9];
  const roofColors = [0xd67449, 0x5c808e, 0xc98a4b];
  [[-1.08, 0.14, 0.35, 0.25], [-0.22, 0.14, 0.65, -0.10], [0.68, 0.14, 0.45, -0.28]].forEach(([hx, hy, hz, ry], idx) => {
    const hv = new THREE.Group();
    hv.position.set(hx, hy, hz); hv.rotation.y = ry;
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.48), flatMat(0x7c5334));
    legs.position.y = 0.09; hv.add(legs);
    for (let tier = 0; tier < 3; tier++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.62 - tier * 0.02, 0.22, 0.54 - tier * 0.02), flatMat(hiveColors[idx]));
      box.position.y = 0.28 + tier * 0.23; hv.add(box);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.30, 4), flatMat(roofColors[idx]));
    roof.rotation.y = Math.PI / 4; roof.position.y = 1.00; hv.add(roof);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.04), flatMat(0x3a2515));
    slot.position.set(0, 0.26, 0.28); hv.add(slot);
    hiveGrp.add(hv);
  });

  // 金色六角蜂巢摆件与蜂蜜罐
  const honeyMat = flatMat(0xf4a825, { roughness: 0.22, metalness: 0.12 });
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.26, 8), honeyMat);
  jar.position.set(1.38, 0.27, 0.72); hiveGrp.add(jar);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 8), flatMat(0xfdf7e6));
  lid.position.set(1.38, 0.42, 0.72); hiveGrp.add(lid);
  root.add(tagInteractive(hiveGrp, 'house'));

  // 硕果累累的大苹果树 + 野花丛 + 4 只盘旋小蜜蜂
  const orchardGrp = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.35, 8), flatMat(0x6e492e));
  trunk.position.set(0.15, 0.76, -0.78); orchardGrp.add(trunk);
  [[-0.38, 1.65, -0.78, 0.62], [0.58, 1.72, -0.82, 0.58], [0.12, 2.02, -0.75, 0.68], [0.15, 1.55, -0.32, 0.52]].forEach(([x, y, z, r], i) => {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), flatMat(i % 2 ? 0x5c964d : 0x73ab5c));
    c.position.set(x, y, z); orchardGrp.add(c);
  });
  const appleMat = flatMat(0xd9433b, { roughness: 0.42 });
  [[-0.45, 1.48, -0.28], [0.55, 1.62, -0.35], [0.10, 1.88, -0.15], [-0.15, 1.38, -0.32], [0.42, 1.45, -1.15]].forEach(([ax, ay, az]) => {
    const ap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), appleMat);
    ap.position.set(ax, ay, az); orchardGrp.add(ap);
  });

  // 4 只多零件黄黑条纹小蜜蜂
  const bees = [];
  const yellow = flatMat(0xf7c531), black = flatMat(0x6b4528);
  const wingMat = flatMat(0xeef9ff, { transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const bee = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), yellow); b1.scale.set(1.3, 0.9, 0.9); bee.add(b1);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 8), black); st.rotation.z = Math.PI / 2; bee.add(st);
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), wingMat); wl.position.set(0, 0.08, 0.06); wl.rotation.x = 0.5; bee.add(wl);
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), wingMat); wr.position.set(0, 0.08, -0.06); wr.rotation.x = -0.5; bee.add(wr);
    orchardGrp.add(bee);
    bees.push({ grp: bee, wl, wr, rad: 0.85 + i * 0.28, baseY: 1.15 + i * 0.22, sp: 1.2 + i * 0.25, phase: i * 1.6 });
  }
  root.add(tagInteractive(orchardGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        bees.forEach(b => {
          const a = t * b.sp + b.phase;
          b.grp.position.set(Math.cos(a) * b.rad, b.baseY + Math.sin(t * 4 + b.phase) * 0.14, Math.sin(a) * b.rad * 0.75);
          b.grp.rotation.y = -a + Math.PI / 2;
          b.wl.rotation.x = 0.45 + Math.sin(t * 28 + b.phase) * 0.45;
          b.wr.rotation.x = -0.45 - Math.sin(t * 28 + b.phase) * 0.45;
        });
      }
    }
  };
}

// ============================================================
// 20 · 橘猫渔港木栈桥 (cat_pier)
// ============================================================
function buildGingerCat(scale = 1) {
  const g = new THREE.Group();
  const ginger = flatMat(0xe89342, { roughness: 0.78 });
  const cream = flatMat(0xfcf4e3, { roughness: 0.80 });
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 1), ginger);
  body.scale.set(0.95, 1.18, 1.12); body.position.y = 0.19 * scale; g.add(body);
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * scale, 0), cream);
  chest.position.set(0, 0.18 * scale, 0.12 * scale); g.add(chest);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * scale, 1), ginger);
  head.position.set(0, 0.42 * scale, 0.08 * scale); g.add(head);
  [-0.08, 0.08].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048 * scale, 0.11 * scale, 4), ginger);
    ear.position.set(ex * scale, 0.56 * scale, 0.08 * scale); g.add(ear);
  });
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 0.34 * scale, 6), ginger);
  tail.position.set(0, 0.24 * scale, -0.22 * scale); tail.rotation.x = -0.58; g.add(tail);
  return g;
}

export function buildCatPierDiorama() {
  const root = new THREE.Group();

  const sea = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.72, 0.06, 18),
    flatMat(0x63acc4, { roughness: 0.24, metalness: 0.14 })
  );
  sea.position.y = 0.03; sea.userData.noShadow = true; root.add(sea);

  // 木桩渔港栈桥 + 渔人小屋门廊 + 晒鱼干木架
  const pierGrp = new THREE.Group();
  const plankWood = flatMat(0xa57a52, { roughness: 0.86 });
  const darkPile = flatMat(0x69482c, { roughness: 0.90 });

  for (let i = 0; i < 11; i++) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.24), i % 2 ? plankWood : flatMat(0x956c47));
    pl.position.set(-1.65 + i * 0.26, 0.42, -0.15);
    pierGrp.add(pl);
  }
  [-1.55, -0.55, 0.45, 0.95].forEach(px => {
    [-0.62, 0.32].forEach(pz => {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.68, 7), darkPile);
      pile.position.set(px, 0.28, pz); pierGrp.add(pile);
    });
  });

  // 港边蓝白小木亭与红灯笼
  const shack = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.92, 0.96), flatMat(0xf5efe2));
  shack.position.set(-1.35, 0.90, -0.15); pierGrp.add(shack);
  const shackRoof = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.56, 4), flatMat(0x4b7796));
  shackRoof.rotation.y = Math.PI / 4; shackRoof.position.set(-1.35, 1.62, -0.15); pierGrp.add(shackRoof);

  // 2 只蹲在栈桥边垂钓的小橘猫 + 细钓竿
  const cat1 = buildGingerCat(1.05);
  cat1.position.set(0.62, 0.45, 0.12); cat1.rotation.y = 1.25; pierGrp.add(cat1);
  const cat2 = buildGingerCat(0.82);
  cat2.position.set(0.18, 0.45, -0.35); cat2.rotation.y = 0.85; pierGrp.add(cat2);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.12, 5), darkPile);
  rod.position.set(1.12, 0.86, 0.20); rod.rotation.z = -0.78; pierGrp.add(rod);
  root.add(tagInteractive(pierGrp, 'house'));

  // 摇曳白帆彩旗小渔船
  const boat = new THREE.Group();
  boat.position.set(1.42, 0.12, 0.72);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 0.54), flatMat(0xd95f4a));
  hull.position.y = 0.14; boat.add(hull);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.58), flatMat(0xfaf6ee));
  trim.position.y = 0.26; boat.add(trim);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.32, 6), darkPile);
  mast.position.y = 0.82; boat.add(mast);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.02, 3), flatMat(0xfdf8ec, { side: THREE.DoubleSide }));
  sail.position.set(0.14, 0.88, 0); sail.scale.set(0.18, 1, 1); boat.add(sail);
  root.add(tagInteractive(boat, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        boat.position.y = 0.12 + Math.sin(t * 1.9) * 0.048;
        boat.rotation.z = Math.sin(t * 1.5) * 0.07;
        cat1.rotation.x = Math.sin(t * 2.2) * 0.05;
      }
    }
  };
}

// ============================================================
// 21 · 树洞猫头鹰书馆 (owl_library)
// ============================================================
export function buildOwlLibraryDiorama() {
  const root = new THREE.Group();

  const moss = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.62, 0.16, 16),
    flatMat(0x6e9158, { roughness: 0.90 })
  );
  moss.position.y = 0.08; root.add(moss);

  // 巨型镂空老橡树干书馆（树皮外壁 + 暖光拱形树洞 + 3层彩脊微型书架 + 阶梯书堆）
  const treeGrp = new THREE.Group();
  const bark = flatMat(0x684830, { roughness: 0.92 });
  const warmWall = flatMat(0xf4e3be, { emissive: 0xffc766, emissiveIntensity: 0.28 });

  const trunkBase = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.32, 2.15, 10), bark);
  trunkBase.position.set(0, 1.15, -0.25); treeGrp.add(trunkBase);

  // 暖光树洞读书间 + 三层书架 + 18 本彩色书脊
  const alcove = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.32, 0.42), warmWall);
  alcove.position.set(0, 0.92, 0.68); treeGrp.add(alcove);
  const bookColors = [0xc94f42, 0x4f7894, 0x5d8c5a, 0xdca542, 0x8f669e, 0xd87c52];
  for (let row = 0; row < 3; row++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.24), flatMat(0x885c36));
    shelf.position.set(0, 0.52 + row * 0.36, 0.80); treeGrp.add(shelf);
    for (let b = 0; b < 6; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.22 + (b % 3) * 0.04, 0.16),
        flatMat(bookColors[(row * 3 + b) % bookColors.length])
      );
      bk.position.set(-0.40 + b * 0.16, 0.66 + row * 0.36, 0.82);
      treeGrp.add(bk);
    }
  }

  // 翠绿与暖金树冠 + 枝头摇曳暖黄小提灯
  const canopyPal = [0x4c7e4a, 0x629655, 0x3b693c, 0x85ab59];
  [[-0.95, 2.38, -0.35, 0.82], [0.95, 2.42, -0.42, 0.78], [0, 2.75, -0.22, 0.98]].forEach(([cx, cy, cz, r], i) => {
    const cn = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), flatMat(canopyPal[i % canopyPal.length]));
    cn.scale.set(1.22, 0.82, 1.1); cn.position.set(cx, cy, cz); treeGrp.add(cn);
  });

  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(1.12, 2.15, 0.55);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 4), bark);
  cord.position.y = -0.21; lanternPivot.add(cord);
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), flatMat(0xffe799, { emissive: 0xffb338, emissiveIntensity: 0.88 }));
  bulb.position.y = -0.48; lanternPivot.add(bulb);
  treeGrp.add(lanternPivot);
  root.add(tagInteractive(treeGrp, 'house'));

  // 戴金色圆框眼镜的猫头鹰馆长 + 巨型垫脚故事书堆
  const owlGrp = new THREE.Group();
  owlGrp.position.set(1.38, 0.16, 0.68);
  const owlBrown = flatMat(0x946846), owlBelly = flatMat(0xf0e1c6), gold = flatMat(0xe2b64e, { metalness: 0.5 });
  const oBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), owlBrown);
  oBody.scale.set(0.95, 1.25, 0.90); oBody.position.y = 0.36; owlGrp.add(oBody);
  const oBelly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), owlBelly);
  oBelly.position.set(0, 0.32, 0.14); owlGrp.add(oBelly);
  const oHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), owlBrown);
  oHead.position.y = 0.72; owlGrp.add(oHead);
  [-0.08, 0.08].forEach(gx => {
    const gl = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 5, 12), gold);
    gl.position.set(gx, 0.74, 0.21); owlGrp.add(gl);
  });
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 4), flatMat(0xe89a34));
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.68, 0.23); owlGrp.add(beak);
  root.add(tagInteractive(owlGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        lanternPivot.rotation.z = Math.sin(t * 2.0) * 0.12;
        owlGrp.rotation.y = -0.35 + Math.sin(t * 1.1) * 0.22;
      }
    }
  };
}

// ============================================================
// 22 · 森林露天提琴舞台 (violin_stage)
// ============================================================
export function buildViolinStageDiorama() {
  const root = new THREE.Group();

  const lawn = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.68, 0.12, 16),
    flatMat(0x88b068, { roughness: 0.88 })
  );
  lawn.position.y = 0.06; root.add(lawn);

  // 贝壳弧面木质露天声学音乐亭 + 三角小钢琴 + 立体大提琴
  const stageGrp = new THREE.Group();
  stageGrp.position.set(0, 0.12, -0.35);

  const deckMat = flatMat(0xc89860, { roughness: 0.76 });
  const shellCream = flatMat(0xf8f1e2, { roughness: 0.70, side: THREE.DoubleSide });
  const goldRib = flatMat(0xdca84c, { metalness: 0.42, roughness: 0.35 });

  const stageDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.56, 0.24, 14), deckMat);
  stageDeck.position.y = 0.12; stageGrp.add(stageDeck);

  // 半球扇贝声学穹壳 + 7 条金色穹肋
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.42, 14, 10, Math.PI, Math.PI, 0, Math.PI / 2), shellCream);
  shell.position.y = 0.24; stageGrp.add(shell);
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.025, 5, 14, Math.PI / 2), goldRib);
    rib.rotation.y = a; rib.position.y = 0.24; stageGrp.add(rib);
  }

  // 微缩黑漆三角小钢琴（撑开琴盖 + 琴键 + 三琴腿）
  const piano = new THREE.Group();
  piano.position.set(-0.42, 0.24, 0.12); piano.rotation.y = 0.32;
  const ebony = flatMat(0x75472f, { roughness: 0.34, metalness: 0.16 });
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.62), ebony);
  pBody.position.y = 0.40; piano.add(pBody);
  const pLid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.60), ebony);
  pLid.position.set(0, 0.62, -0.10); pLid.rotation.x = 0.45; piano.add(pLid);
  const keys = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.16), flatMat(0xfefdf9));
  keys.position.set(0, 0.42, 0.34); piano.add(keys);
  [[-0.30, 0.20], [0.30, 0.20], [0, -0.24]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.32, 6), ebony);
    leg.position.set(lx, 0.16, lz); piano.add(leg);
  });
  stageGrp.add(piano);

  // 舞台右侧温暖琥珀木大提琴
  const cello = new THREE.Group();
  cello.position.set(0.58, 0.62, 0.25); cello.rotation.set(-0.18, -0.35, 0.12);
  const amberWood = flatMat(0xb85e2a, { roughness: 0.45 });
  const cLo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10), amberWood); cLo.rotation.x = Math.PI / 2; cello.add(cLo);
  const cUp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10), amberWood); cUp.rotation.x = Math.PI / 2; cUp.position.y = 0.26; cello.add(cUp);
  const cNeck = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.46, 0.05), flatMat(0x3a2417)); cNeck.position.y = 0.56; cello.add(cNeck);
  stageGrp.add(cello);
  root.add(tagInteractive(stageGrp, 'house'));

  // 前排弧形原木听众座椅 + 飘浮金色立体音符
  const seatsGrp = new THREE.Group();
  const benchWood = flatMat(0x8c623d);
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.36;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.24), benchWood);
    bench.position.set(Math.sin(a) * 1.88, 0.20, 0.45 + Math.cos(a) * 1.12);
    bench.rotation.y = a;
    seatsGrp.add(bench);
  }
  root.add(tagInteractive(seatsGrp, 'garden'));

  const notes = [];
  for (let i = 0; i < 8; i++) {
    const n = new THREE.Group();
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), goldRib);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.22, 0.025), goldRib);
    stem.position.set(0.055, 0.11, 0); n.add(head); n.add(stem);
    n.userData.noShadow = true;
    root.add(n);
    notes.push({ grp: n, bx: ((i % 4) - 1.5) * 0.65, bz: -0.25 + (i % 2) * 0.45, phase: i * 0.42 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        cello.rotation.z = 0.12 + Math.sin(t * 2.6) * 0.08;
        notes.forEach(nt => {
          const cyc = (t * 0.32 + nt.phase) % 1;
          nt.grp.position.set(nt.bx + Math.sin(t * 2 + nt.phase) * 0.18, 0.85 + cyc * 1.65, nt.bz);
          nt.grp.rotation.y = t * 1.4 + nt.phase;
        });
      }
    }
  };
}

// ============================================================
// 23 · 青花陶艺拉坯工坊 (pottery_kiln)
// ============================================================
export function buildPotteryKilnDiorama() {
  const root = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.50, 2.65, 0.12, 16),
    flatMat(0xdfd3be, { roughness: 0.90 })
  );
  floor.position.y = 0.06; root.add(floor);

  // 拱顶红砖柴烧小龙窑（逐层拱顶 + 窑口暖红炉火 + 高烟囱）
  const kilnGrp = new THREE.Group();
  kilnGrp.position.set(-0.78, 0.12, -0.45);
  const brick = flatMat(0xb85e44, { roughness: 0.86 });
  const clay = flatMat(0xcfa884, { roughness: 0.84 });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brick);
  dome.scale.set(1.12, 1.05, 1.0); kilnGrp.add(dome);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.32), flatMat(0x8c422f));
  mouth.position.set(0, 0.24, 0.92); kilnGrp.add(mouth);
  const fire = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.10), flatMat(0xffbe4a, { emissive: 0xff6f24, emissiveIntensity: 0.92 }));
  fire.position.set(0, 0.22, 1.05); kilnGrp.add(fire);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.48, 8), brick);
  stack.position.set(-0.22, 1.22, -0.58); kilnGrp.add(stack);
  root.add(tagInteractive(kilnGrp, 'house'));

  // 匀速旋转拉坯转盘与正在成型的青花瓷瓶 + 三层晾坯木架
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(0.95, 0.12, 0.45);
  const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.44, 10), flatMat(0x7d5738));
  bench.position.y = 0.22; wheelGrp.add(bench);

  const turntable = new THREE.Group();
  turntable.position.y = 0.46;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 14), flatMat(0xa59d92));
  turntable.add(disc);
  // 正在旋转拉坯成型的青花瓷花瓶
  const porcelain = flatMat(0xf8f9fc, { roughness: 0.24, metalness: 0.08 });
  const cobalt = flatMat(0x315ca8, { roughness: 0.30 });
  const vFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.16, 12), porcelain); vFoot.position.y = 0.11; turntable.add(vFoot);
  const vBelly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), porcelain); vBelly.position.y = 0.34; turntable.add(vBelly);
  const vBand = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 6, 14), cobalt); vBand.rotation.x = Math.PI / 2; vBand.position.y = 0.34; turntable.add(vBand);
  const vNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.24, 12), porcelain); vNeck.position.y = 0.62; turntable.add(vNeck);
  const vLip = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.022, 6, 12), cobalt); vLip.rotation.x = Math.PI / 2; vLip.position.y = 0.74; turntable.add(vLip);
  wheelGrp.add(turntable);

  // 晾坯木架与 4 件彩釉小器物
  const rack = new THREE.Group();
  rack.position.set(0.32, 0, -1.25);
  [-0.52, 0.52].forEach(rx => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 0.06), flatMat(0x7c5434));
    post.position.set(rx, 0.58, 0); rack.add(post);
  });
  [0.42, 0.84].forEach((ry, idx) => {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.34), flatMat(0x9a6d47));
    pl.position.set(0, ry, 0); rack.add(pl);
    [-0.32, 0, 0.32].forEach((px, j) => {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.11, 0.22, 8),
        idx === 0 ? clay : (j % 2 ? porcelain : flatMat(0x88b5ab))
      );
      pot.position.set(px, ry + 0.14, 0); rack.add(pot);
    });
  });
  wheelGrp.add(rack);
  root.add(tagInteractive(wheelGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        turntable.rotation.y = t * 2.4;
        fire.material.emissiveIntensity = 0.78 + Math.sin(t * 9) * 0.22;
      }
    }
  };
}

// ============================================================
// 24 · 千纸鹤折纸和风屋 (origami_crane)
// ============================================================
function buildOrigamiCrane(colorHex, scale = 1) {
  const g = new THREE.Group();
  const mat = flatMat(colorHex, { roughness: 0.65, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 * scale, 0), mat);
  body.scale.set(0.75, 0.65, 1.35); g.add(body);
  const neck = new THREE.Mesh(new THREE.ConeGeometry(0.042 * scale, 0.24 * scale, 3), mat);
  neck.position.set(0, 0.14 * scale, 0.16 * scale); neck.rotation.x = 0.45; g.add(neck);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.042 * scale, 0.22 * scale, 3), mat);
  tail.position.set(0, 0.12 * scale, -0.18 * scale); tail.rotation.x = -0.58; g.add(tail);
  const wL = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.36 * scale, 3), mat);
  wL.rotation.z = Math.PI / 2; wL.scale.set(0.12, 1, 0.9); wL.position.set(-0.18 * scale, 0.05 * scale, 0); g.add(wL);
  const wR = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.36 * scale, 3), mat);
  wR.rotation.z = -Math.PI / 2; wR.scale.set(0.12, 1, 0.9); wR.position.set(0.18 * scale, 0.05 * scale, 0); g.add(wR);
  return { grp: g, wL, wR };
}

export function buildOrigamiCraneDiorama() {
  const root = new THREE.Group();

  // 榻榻米和纸方台
  const tatami = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.12, 3.4),
    flatMat(0xded5b8, { roughness: 0.88 })
  );
  tatami.position.y = 0.06; root.add(tatami);

  // 折面几何和纸亭 + 彩纸折扇屏风
  const houseGrp = new THREE.Group();
  houseGrp.position.set(0, 0.12, -0.45);
  const frameWood = flatMat(0x7c5132);
  const washiWhite = flatMat(0xfcf7eb, { roughness: 0.72 });

  // 四角折纸柱与折面金字塔和纸顶
  [[-0.95, -0.72], [0.95, -0.72], [-0.95, 0.72], [0.95, 0.72]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.32, 0.07), frameWood);
    col.position.set(px, 0.66, pz); houseGrp.add(col);
  });
  const foldedRoof = new THREE.Mesh(new THREE.ConeGeometry(1.62, 0.88, 8), washiWhite);
  foldedRoof.position.y = 1.72; houseGrp.add(foldedRoof);

  // 四折彩绘折纸屏风
  const fanColors = [0xf2a7b3, 0xf7d683, 0x9ac5b5, 0xa8bfe3];
  for (let i = 0; i < 4; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 0.04), flatMat(fanColors[i]));
    panel.position.set(-0.72 + i * 0.48, 0.46, -0.58 + (i % 2) * 0.12);
    panel.rotation.y = (i % 2 ? -0.25 : 0.25);
    houseGrp.add(panel);
  }
  root.add(tagInteractive(houseGrp, 'house'));

  // 5 只悬丝多面体展翅千纸鹤缓缓盘旋 + 彩纸折纸桌
  const cranesGrp = new THREE.Group();
  const cranes = [];
  const craneCols = [0xe86b6b, 0xf5be4f, 0x6ab8b0, 0xb88ce0, 0xf7a2b8];
  craneCols.forEach((c, idx) => {
    const cr = buildOrigamiCrane(c, 1.05);
    cranesGrp.add(cr.grp);
    cranes.push({ ...cr, rad: 0.95 + (idx % 2) * 0.55, baseY: 1.18 + idx * 0.22, phase: (idx / 5) * Math.PI * 2 });
  });
  // 折纸低桌与彩纸叠
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.72), frameWood);
  desk.position.set(0, 0.23, 0.82); cranesGrp.add(desk);
  craneCols.forEach((c, idx) => {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), flatMat(c));
    sheet.position.set(-0.34 + idx * 0.17, 0.35 + idx * 0.008, 0.82);
    sheet.rotation.y = idx * 0.22;
    cranesGrp.add(sheet);
  });
  root.add(tagInteractive(cranesGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        cranes.forEach(c => {
          const a = t * 0.65 + c.phase;
          c.grp.position.set(Math.cos(a) * c.rad, c.baseY + Math.sin(t * 2.2 + c.phase) * 0.12, Math.sin(a) * c.rad * 0.75 + 0.12);
          c.grp.rotation.y = -a;
          c.wL.rotation.z = Math.PI / 2 + Math.sin(t * 4.5 + c.phase) * 0.26;
          c.wR.rotation.z = -Math.PI / 2 - Math.sin(t * 4.5 + c.phase) * 0.26;
        });
      }
    }
  };
}

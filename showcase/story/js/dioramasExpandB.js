// ============================================================
// DIORAMAS EXPAND B · 精雕 3D 童话绘本 37–42 册（零黑色、严守书页边界、多零件手雕）
//   37 · deer_forest_bridge 梅花鹿森林溪桥
//   38 · tulip_holland      荷兰郁金香花船河
//   39 · pastel_ferris      棉花糖摩天轮乐园
//   40 · herb_apothecary    薰衣草香草小木铺
//   41 · alpine_cablecar    雪山红缆车木屋站
//   42 · dolphin_lagoon     海豚音符珊瑚岛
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

function buildSpottedFawn(scale = 1) {
  const g = new THREE.Group();
  const fur = flatMat(0xdba066), cream = flatMat(0xfff6e8), hoof = flatMat(0x8c6244);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 1), fur);
  body.scale.set(0.85, 0.90, 1.48); body.position.y = 0.44 * scale; g.add(body);
  // 背部白花斑点
  [[-0.08, 0.56, -0.04], [0.08, 0.55, 0.04], [0, 0.57, -0.14]].forEach(([sx, sy, sz]) => {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036 * scale, 0), cream);
    sp.position.set(sx * scale, sy * scale, sz * scale); g.add(sp);
  });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.10 * scale, 0.28 * scale, 6), fur);
  neck.position.set(0, 0.64 * scale, 0.22 * scale); neck.rotation.x = 0.28; g.add(neck);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095 * scale, 1), fur);
  head.scale.set(0.85, 0.85, 1.32); head.position.set(0, 0.78 * scale, 0.30 * scale); g.add(head);
  [-0.07, 0.07].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035 * scale, 0.12 * scale, 4), fur);
    ear.position.set(ex * scale, 0.86 * scale, 0.26 * scale); ear.rotation.z = ex > 0 ? -0.6 : 0.6; g.add(ear);
  });
  [[-0.08, 0.16], [0.08, 0.16], [-0.08, -0.16], [0.08, -0.16]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.020 * scale, 0.38 * scale, 6), fur);
    leg.position.set(lx * scale, 0.19 * scale, lz * scale); g.add(leg);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * scale, 0.024 * scale, 0.04 * scale, 6), hoof);
    hf.position.set(lx * scale, 0.02 * scale, lz * scale); g.add(hf);
  });
  return g;
}

// ============================================================
// 37 · 梅花鹿森林溪桥 (deer_forest_bridge)
// ============================================================
export function buildDeerForestBridgeDiorama() {
  const root = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0x8ec27a));
  base.position.y = 0.05; root.add(base);
  const brook = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 3.25), flatMat(0x7acde0, { roughness: 0.22 }));
  brook.position.set(0, 0.09, 0); brook.rotation.y = 0.18; root.add(brook);

  // 圆木苔藓小拱桥
  const bridge = new THREE.Group();
  const wood = flatMat(0x9a6d43);
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1;
    const x = u * 0.92;
    const y = 0.14 + (1 - u * u) * 0.42;
    const plank = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.72, 7), wood);
    plank.rotation.x = Math.PI / 2; plank.position.set(x, y, -0.18); bridge.add(plank);
  }
  root.add(tagInteractive(bridge, 'house'));

  // 两只圆润优雅小梅花鹿 + 蓝铃花丛
  const nature = new THREE.Group();
  const deer1 = buildSpottedFawn(1.05); deer1.position.set(-0.98, 0.10, 0.56); deer1.rotation.y = 1.05; nature.add(deer1);
  const deer2 = buildSpottedFawn(0.82); deer2.position.set(0.98, 0.10, 0.42); deer2.rotation.y = -1.25; nature.add(deer2);
  const bluebell = flatMat(0x8eb8f0);
  [[-1.25, 0.20, -0.62], [1.22, 0.20, -0.58], [0.88, 0.20, 0.95]].forEach(([fx, fy, fz]) => {
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), bluebell);
    fl.position.set(fx, fy, fz); nature.add(fl);
  });
  root.add(tagInteractive(nature, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        deer1.rotation.z = Math.sin(t * 1.5) * 0.04;
        deer2.rotation.z = Math.cos(t * 1.8) * 0.05;
      }
    }
  };
}

// ============================================================
// 38 · 荷兰郁金香花船河 (tulip_holland)
// ============================================================
export function buildTulipHollandDiorama() {
  const root = new THREE.Group();
  const field = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0x96c274));
  field.position.y = 0.05; root.add(field);
  const canal = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.78), flatMat(0x74c2d9, { roughness: 0.22 }));
  canal.position.set(0, 0.09, 0.85); root.add(canal);

  // 3 栋马卡龙阶梯山墙荷兰水岸小楼
  const town = new THREE.Group();
  [
    [-0.96, 1.28, 0xf2b8c4], [0, 1.48, 0xf8dc8c], [0.96, 1.24, 0x9cd2d8]
  ].forEach(([hx, hh, col]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.84, hh, 0.76), flatMat(col));
    b.position.set(hx, 0.10 + hh / 2, -0.78); town.add(b);
    const gable = new THREE.Mesh(new THREE.ConeGeometry(0.60, 0.42, 4), flatMat(0xe07858));
    gable.rotation.y = Math.PI / 4; gable.position.set(hx, 0.10 + hh + 0.20, -0.78); town.add(gable);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.06), flatMat(0xfff5d4));
    win.position.set(hx, 0.10 + hh * 0.62, -0.38); town.add(win);
  });
  root.add(tagInteractive(town, 'house'));

  // 四行多彩郁金香花田 + 运河花船
  const tulips = new THREE.Group();
  const tCols = [0xef6a72, 0xf8ce52, 0xf4a2c0, 0xb896e0];
  tCols.forEach((c, row) => {
    for (let i = 0; i < 6; i++) {
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 6), flatMat(c));
      fl.rotation.x = Math.PI;
      fl.position.set(-1.12 + i * 0.44, 0.24, -0.18 + row * 0.19);
      tulips.add(fl);
    }
  });
  const boat = new THREE.Group();
  boat.position.set(0, 0.14, 0.85);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 0.42), flatMat(0xb67e4a));
  boat.add(hull);
  [-0.24, 0, 0.24].forEach((bx, i) => {
    const bq = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), flatMat(tCols[i]));
    bq.position.set(bx, 0.16, 0); boat.add(bq);
  });
  tulips.add(boat);
  root.add(tagInteractive(tulips, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        boat.position.x = Math.sin(t * 0.65) * 0.65;
        boat.rotation.z = Math.sin(t * 1.8) * 0.05;
      }
    }
  };
}

// ============================================================
// 39 · 棉花糖摩天轮乐园 (pastel_ferris)
// ============================================================
export function buildPastelFerrisDiorama() {
  const root = new THREE.Group();
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0xf5efe2));
  plaza.position.y = 0.05; root.add(plaza);

  // 象牙金旋转八舱马卡龙摩天轮
  const ferris = new THREE.Group();
  ferris.position.set(-0.22, 0.10, -0.12);
  const gold = flatMat(0xe0b55c, { metalness: 0.42, roughness: 0.34 });
  const ivory = flatMat(0xfffaf0);

  // A 形支架腿
  [-0.36, 0.36].forEach(z => {
    [-0.45, 0.45].forEach(x => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 1.62, 6), ivory);
      leg.position.set(x * 0.72, 0.76, z); leg.rotation.z = x > 0 ? 0.28 : -0.28; ferris.add(leg);
    });
  });

  const wheel = new THREE.Group();
  wheel.position.set(0, 1.48, 0);
  const rimF = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.032, 6, 20), gold); rimF.position.z = 0.20; wheel.add(rimF);
  const rimB = rimF.clone(); rimB.position.z = -0.20; wheel.add(rimB);

  const cabCols = [0xf7b2c4, 0xf8dc82, 0x9cd8cc, 0xa8c8f0, 0xd4b6e8, 0xf6b08c, 0xf7b2c4, 0xa8c8f0];
  const cabins = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.92, 5), gold);
    sp.rotation.z = a; sp.position.z = 0.20; wheel.add(sp);
    const spB = sp.clone(); spB.position.z = -0.20; wheel.add(spB);

    const cab = new THREE.Group();
    cab.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0);
    const pod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), flatMat(cabCols[i]));
    pod.position.y = -0.14; cab.add(pod);
    wheel.add(cab);
    cabins.push(cab);
  }
  ferris.add(wheel);
  root.add(tagInteractive(ferris, 'house'));

  // 奶油爆米花小摊
  const stall = new THREE.Group();
  stall.position.set(1.08, 0.10, 0.45);
  const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.56), flatMat(0xfff7e8));
  sBox.position.y = 0.28; stall.add(sBox);
  const sRoof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.34, 4), flatMat(0xf498ab));
  sRoof.rotation.y = Math.PI / 4; sRoof.position.y = 0.72; stall.add(sRoof);
  root.add(tagInteractive(stall, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        wheel.rotation.z = t * 0.42;
        cabins.forEach(c => { c.rotation.z = -t * 0.42; });
      }
    }
  };
}

// ============================================================
// 40 · 薰衣草香草小木铺 (herb_apothecary)
// ============================================================
export function buildHerbApothecaryDiorama() {
  const root = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 16), flatMat(0xb6c894));
  base.position.y = 0.05; root.add(base);

  const shop = new THREE.Group();
  shop.position.set(-0.35, 0.10, -0.32);
  const stone = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.98, 1.02), flatMat(0xf2ead9));
  stone.position.y = 0.49; shop.add(stone);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.58, 4), flatMat(0xd47d58));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.16, 1, 0.94); roof.position.y = 1.26; shop.add(roof);
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.06), flatMat(0x9c82c4));
  shutter.position.set(-0.32, 0.54, 0.52); shop.add(shutter);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.06), flatMat(0x88603c));
  door.position.set(0.28, 0.32, 0.52); shop.add(door);
  root.add(tagInteractive(shop, 'house'));

  // 普罗旺斯薰衣草花垄 + 晾花束木架
  const lav = new THREE.Group();
  const lCols = [0x9c7cd4, 0xb89be6, 0x8668c2];
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 5), flatMat(lCols[(r + i) % 3]));
      sp.position.set(-0.98 + i * 0.42, 0.24, 0.42 + r * 0.22); lav.add(sp);
    }
  }
  root.add(tagInteractive(lav, 'garden'));

  return { root, animRefs: { onTick(t) { lav.position.y = Math.sin(t * 1.6) * 0.012; } } };
}

// ============================================================
// 41 · 雪山红缆车木屋站 (alpine_cablecar)
// ============================================================
export function buildAlpineCablecarDiorama() {
  const root = new THREE.Group();
  const snow = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.12, 16), flatMat(0xf4f8fc));
  snow.position.y = 0.06; root.add(snow);

  // 阿尔卑斯双雪峰 + 底部木屋缆车站 + 钢索
  const alps = new THREE.Group();
  const peakL = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.72, 6), flatMat(0xbad6ea));
  peakL.position.set(-0.92, 0.94, -0.45); alps.add(peakL);
  const capL = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.80, 6), flatMat(0xffffff));
  capL.position.set(-0.92, 1.44, -0.45); alps.add(capL);

  const station = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.78), flatMat(0xb68252));
  station.position.set(0.98, 0.44, 0.35); alps.add(station);
  const stRoof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.42, 4), flatMat(0xffffff));
  stRoof.rotation.y = Math.PI / 4; stRoof.position.set(0.98, 0.98, 0.35); alps.add(stRoof);

  // 倾斜黄铜索道缆线
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.38, 6), flatMat(0xd4a852));
  cable.position.set(0.05, 1.38, -0.05); cable.rotation.z = 0.42; cable.rotation.y = -0.35; alps.add(cable);
  root.add(tagInteractive(alps, 'house'));

  // 往复滑行的樱桃红高山小缆车
  const car = new THREE.Group();
  const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 5), flatMat(0xd4a852));
  hanger.position.y = 0.24; car.add(hanger);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.32), flatMat(0xe55c58));
  car.add(cabin);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.34), flatMat(0xffe69c, { emissive: 0xffb84d, emissiveIntensity: 0.45 }));
  win.position.y = 0.04; car.add(win);
  root.add(tagInteractive(car, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        const u = Math.sin(t * 0.72) * 0.62;
        car.position.set(0.05 + u * 0.92, 1.12 - u * 0.42, -0.05 + u * 0.36);
        car.rotation.z = Math.cos(t * 0.72) * 0.08;
      }
    }
  };
}

// ============================================================
// 42 · 海豚音符珊瑚岛 (dolphin_lagoon)
// ============================================================
function makeDolphin(scale = 1) {
  const g = new THREE.Group();
  const blue = flatMat(0x7ac4e6, { roughness: 0.42 }), belly = flatMat(0xf5fbff);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 1), blue);
  body.scale.set(0.82, 0.88, 1.85); g.add(body);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.20 * scale, 6), blue);
  snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.02 * scale, 0.36 * scale); g.add(snout);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.18 * scale, 4), blue);
  fin.position.set(0, 0.18 * scale, -0.02 * scale); fin.rotation.x = -0.35; g.add(fin);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28 * scale, 0.04 * scale, 0.16 * scale), belly);
  tail.position.set(0, 0, -0.36 * scale); g.add(tail);
  return g;
}

export function buildDolphinLagoonDiorama() {
  const root = new THREE.Group();
  const sea = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.08, 18), flatMat(0x69cce0, { roughness: 0.22 }));
  sea.position.y = 0.04; root.add(sea);

  // 热带金沙珊瑚岛 + 弯曲棕榈树 + 柔和彩虹拱
  const isle = new THREE.Group();
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.96, 0.22, 12), flatMat(0xf5dfa8));
  sand.position.set(-0.35, 0.15, -0.25); isle.add(sand);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.05, 6), flatMat(0xb07c4c));
  trunk.position.set(-0.42, 0.72, -0.32); trunk.rotation.z = -0.15; isle.add(trunk);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.16), flatMat(0x62ab66));
    fr.position.set(-0.32 + Math.cos(a) * 0.26, 1.24, -0.32 + Math.sin(a) * 0.26);
    fr.rotation.y = -a; fr.rotation.z = -0.32; isle.add(fr);
  }
  [0xf7a4b4, 0xfbe082, 0x9adbb4].forEach((c, i) => {
    const rb = new THREE.Mesh(new THREE.TorusGeometry(1.18 - i * 0.09, 0.045, 6, 22, Math.PI), flatMat(c));
    rb.position.set(0.18, 0.10, -0.32); isle.add(rb);
  });
  root.add(tagInteractive(isle, 'house'));

  // 两只跃水盘旋的银蓝微笑小海豚
  const pods = new THREE.Group();
  const d1 = makeDolphin(1.0); const d2 = makeDolphin(0.82);
  pods.add(d1, d2);
  root.add(tagInteractive(pods, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        [d1, d2].forEach((d, idx) => {
          const a = t * 1.15 + idx * Math.PI;
          d.position.set(0.25 + Math.cos(a) * 0.92, 0.34 + Math.abs(Math.sin(t * 2.3 + idx)) * 0.56, 0.22 + Math.sin(a) * 0.68);
          d.rotation.y = -a;
          d.rotation.x = -Math.cos(t * 2.3 + idx) * 0.45;
        });
      }
    }
  };
}

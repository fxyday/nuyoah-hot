// ============================================================
// DIORAMAS WAVE 3 · 精雕 3D 立体微缩场景模块（13–18 册）
//   13 · steam_train       复古蒸汽火车站（钟楼红砖站台 + 细节蒸汽机车/客厢 + 枕木铁轨 + 蒸汽烟）
//   14 · hot_air_balloon   云端热气球山谷（12瓣彩条气囊 + 火焰燃烧器 + 编织吊篮悬索 + 双拱石桥）
//   15 · star_observatory  山顶星空天文台（铜绿拱形天文穹顶 + 黄铜折射望远镜 + 旋转微型太阳系仪）
//   16 · coral_submarine   珊瑚海底潜艇站（明黄铆钉潜艇 + 旋转尾桨 + 分枝红粉珊瑚礁 + 泡泡与小鱼）
//   17 · panda_bamboo      竹林熊猫亭院（六角茅草观竹亭 + 节节翠竹林 + 2只多零件坐姿大熊猫）
//   18 · penguin_iceberg   企鹅冰山极地站（晶莹层叠冰山 + 极地冰屋穹顶 + 4只摇摆围巾企鹅 + 极光幕）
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
// 13 · 复古蒸汽火车站 (steam_train)
// ============================================================
export function buildSteamTrainDiorama() {
  const root = new THREE.Group();

  const gravel = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.08, 3.6),
    flatMat(0xdcd3c3, { roughness: 0.94 })
  );
  gravel.position.y = 0.04;
  root.add(gravel);

  // 枕木与双轨铁道
  const railMat = flatMat(0x636b73, { roughness: 0.42, metalness: 0.55 });
  const tieMat = flatMat(0x6a4b32, { roughness: 0.88 });
  for (let i = -9; i <= 9; i++) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.72), tieMat);
    tie.position.set(i * 0.28, 0.09, 0.85);
    root.add(tie);
  }
  [0.62, 1.08].forEach(rz => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.045, 0.045), railMat);
    r.position.set(0, 0.125, rz);
    root.add(r);
  });

  // 维多利亚红砖站台 + 时钟塔楼 + 雨棚
  const stationGrp = new THREE.Group();
  stationGrp.position.set(-0.25, 0.08, -0.55);

  const brickMat = flatMat(0xb8664e, { roughness: 0.85 });
  const trimCream = flatMat(0xf4ecdc, { roughness: 0.78 });
  const slateMat = flatMat(0x465868, { roughness: 0.74 });
  const goldMat = flatMat(0xdcb15c, { roughness: 0.36, metalness: 0.45 });

  const plat = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 1.45), flatMat(0xc5bbb0));
  plat.position.y = 0.12; stationGrp.add(plat);

  const hall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.10, 1.02), brickMat);
  hall.position.set(-0.2, 0.78, -0.14); stationGrp.add(hall);
  const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.62, 4), slateMat);
  hallRoof.rotation.y = Math.PI / 4;
  hallRoof.scale.set(1.22, 1, 0.62);
  hallRoof.position.set(-0.2, 1.62, -0.14); stationGrp.add(hallRoof);

  // 站台雨棚与铸铁支柱
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 0.62), flatMat(0x52736b));
  canopy.position.set(-0.2, 1.12, 0.56); canopy.rotation.x = 0.14; stationGrp.add(canopy);
  [-1.3, -0.2, 0.9].forEach(px => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.88, 6), flatMat(0x31403e));
    col.position.set(px, 0.66, 0.78); stationGrp.add(col);
  });

  // 钟楼与表盘
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.98, 0.76), brickMat);
  tower.position.set(1.42, 1.22, -0.15); stationGrp.add(tower);
  const towerCap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.68, 4), slateMat);
  towerCap.rotation.y = Math.PI / 4;
  towerCap.position.set(1.42, 2.54, -0.15); stationGrp.add(towerCap);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), trimCream);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(1.42, 1.85, 0.24); stationGrp.add(dial);
  const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.02), flatMat(0x2d2a26));
  clockHand.position.set(1.42, 1.90, 0.28); stationGrp.add(clockHand);
  root.add(tagInteractive(stationGrp, 'house'));

  // 复古森林绿+金边蒸汽火车头 + 客车厢
  const trainGrp = new THREE.Group();
  trainGrp.position.set(-0.35, 0.15, 0.85);
  const locoGreen = flatMat(0x2e6450, { roughness: 0.52, metalness: 0.18 });
  const locoRed = flatMat(0xc4483a, { roughness: 0.56 });
  const darkIron = flatMat(0x2f353b, { roughness: 0.45, metalness: 0.45 });

  // 锅炉、烟囱、驾驶室、排障器、6只红轮
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.62), darkIron);
  chassis.position.set(0, 0.24, 0); trainGrp.add(chassis);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.02, 10), locoGreen);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(0.24, 0.52, 0); trainGrp.add(boiler);
  const brassBand = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.024, 6, 12), goldMat);
  brassBand.rotation.y = Math.PI / 2; brassBand.position.set(0.45, 0.52, 0); trainGrp.add(brassBand);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.42, 8), darkIron);
  stack.position.set(0.56, 0.86, 0); trainGrp.add(stack);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.66), locoGreen);
  cab.position.set(-0.48, 0.64, 0); trainGrp.add(cab);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.74), locoRed);
  cabRoof.position.set(-0.48, 1.00, 0); trainGrp.add(cabRoof);
  const cowCatcher = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 4), locoRed);
  cowCatcher.rotation.z = -Math.PI / 2; cowCatcher.position.set(0.95, 0.20, 0); trainGrp.add(cowCatcher);

  // 客车厢
  const coach = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 0.62), flatMat(0xd68c45, { roughness: 0.65 }));
  coach.position.set(-1.68, 0.58, 0); trainGrp.add(coach);
  const coachRoof = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.08, 0.68), flatMat(0x52453b));
  coachRoof.position.set(-1.68, 0.94, 0); trainGrp.add(coachRoof);
  [-2.08, -1.68, -1.28].forEach(wx => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.65), flatMat(0xffe7a1, { emissive: 0xffb84d, emissiveIntensity: 0.55 }));
    win.position.set(wx, 0.62, 0); trainGrp.add(win);
  });

  const wheels = [];
  [-2.10, -1.26, -0.45, 0.12, 0.58].forEach(wx => {
    [-0.30, 0.30].forEach(wz => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), locoRed);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.16, wz);
      trainGrp.add(w);
      wheels.push(w);
    });
  });
  root.add(tagInteractive(trainGrp, 'garden'));

  // 烟囱白蒸汽球
  const puffs = [];
  for (let i = 0; i < 8; i++) {
    const pf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      flatMat(0xffffff, { transparent: true, opacity: 0.68 })
    );
    pf.userData.noShadow = true;
    root.add(pf);
    puffs.push({ mesh: pf, phase: i * 0.14 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        trainGrp.position.x = -0.18 + Math.sin(t * 0.55) * 0.52;
        clockHand.rotation.z = -t * 0.5;
        wheels.forEach(w => { w.rotation.y = Math.cos(t * 0.55) * 3.5; });
        puffs.forEach(p => {
          const cyc = (t * 0.65 + p.phase) % 1;
          p.mesh.position.set(
            trainGrp.position.x + 0.56 - cyc * 0.68,
            1.12 + cyc * 1.15,
            0.85 + Math.sin(t * 2 + p.phase) * 0.08
          );
          p.mesh.scale.setScalar(0.55 + cyc * 1.15);
          p.mesh.material.opacity = (1 - cyc) * 0.65;
        });
      }
    }
  };
}

// ============================================================
// 14 · 云端热气球山谷 (hot_air_balloon)
// ============================================================
export function buildHotAirBalloonDiorama() {
  const root = new THREE.Group();

  // 起伏绿丘山谷 + 溪流 + 双孔小石桥 + 蓬松白云
  const valley = new THREE.Group();
  const hillA = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.85, 9), flatMat(0x8bb66c));
  hillA.position.set(-1.32, 0.40, -0.58); valley.add(hillA);
  const hillB = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.72, 9), flatMat(0xa3c57a));
  hillB.position.set(1.42, 0.34, -0.42); valley.add(hillB);
  const river = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 3.8), flatMat(0x7ac3d1, { roughness: 0.25 }));
  river.position.set(0.05, 0.03, 0.25); valley.add(river);
  const stoneBridge = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.55), flatMat(0xd6cab7));
  stoneBridge.position.set(0.05, 0.16, 0.78); valley.add(stoneBridge);
  root.add(tagInteractive(valley, 'garden'));

  // 12 瓣彩条手雕大热气球（多面体梨形拼瓣 + 金丝纬环 + 火焰燃烧器 + 4根悬索 + 藤编吊篮）
  const balloon = new THREE.Group();
  balloon.position.set(0, 1.38, 0);
  const stripeColors = [0xe86b58, 0xfdf6e8, 0xf2ba49, 0x5ca4a9];
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const mat = flatMat(stripeColors[i % stripeColors.length], { roughness: 0.62 });
    const gore = new THREE.Mesh(new THREE.SphereGeometry(0.98, 10, 8, a, (Math.PI * 2) / segs + 0.015), mat);
    gore.scale.set(1, 1.18, 1);
    gore.position.y = 0.85;
    balloon.add(gore);
  }
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.28, 0.42, 12), flatMat(0xd99b43));
  skirt.position.y = -0.18; balloon.add(skirt);

  // 燃烧器火焰
  const burnerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.26, 6),
    flatMat(0xffbe42, { emissive: 0xff7b29, emissiveIntensity: 0.95 })
  );
  burnerFlame.position.y = -0.36; balloon.add(burnerFlame);

  // 4 根斜悬索 + 藤编吊篮 + 沙袋
  const ropeMat = flatMat(0x8e6b46);
  [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([rx, rz]) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 4), ropeMat);
    rope.position.set(rx * 1.15, -0.58, rz * 1.15);
    balloon.add(rope);
  });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.46), flatMat(0xb67e46, { roughness: 0.86 }));
  basket.position.y = -0.96; balloon.add(basket);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.06, 0.50), flatMat(0x86572b));
  rim.position.y = -0.78; balloon.add(rim);
  root.add(tagInteractive(balloon, 'house'));

  // 环绕飘浮的立体蓬松云朵
  const clouds = [];
  const cloudMat = flatMat(0xffffff, { roughness: 0.90 });
  [[-1.65, 1.88, -0.45], [1.72, 2.25, 0.35], [-1.35, 2.52, 0.78]].forEach(([cx, cy, cz], i) => {
    const cl = new THREE.Group();
    [[-0.22, 0, 0, 0.24], [0, 0.08, 0, 0.30], [0.24, -0.02, 0, 0.22]].forEach(([x, y, z, r]) => {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), cloudMat);
      p.position.set(x, y, z); cl.add(p);
    });
    cl.position.set(cx, cy, cz);
    root.add(cl);
    clouds.push({ grp: cl, baseX: cx, phase: i * 2.0 });
  });

  return {
    root,
    animRefs: {
      onTick(t) {
        balloon.position.y = 1.48 + Math.sin(t * 1.35) * 0.22;
        balloon.rotation.y = Math.sin(t * 0.5) * 0.28;
        burnerFlame.scale.setScalar(0.85 + Math.sin(t * 11) * 0.2);
        clouds.forEach(c => {
          c.grp.position.x = c.baseX + Math.sin(t * 0.5 + c.phase) * 0.28;
        });
      }
    }
  };
}

// ============================================================
// 15 · 山顶星空天文台 (star_observatory)
// ============================================================
export function buildStarObservatoryDiorama() {
  const root = new THREE.Group();

  // 星夜蓝灰山顶圆石平台
  const peak = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.72, 0.32, 12),
    flatMat(0x6e7b8a, { roughness: 0.90 })
  );
  peak.position.y = 0.16;
  root.add(peak);

  // 古典铜绿圆顶天文台（白石柱廊底座 + 旋转铜绿半球穹顶 + 伸出式黄铜折射望远镜 + 暖光拱窗）
  const obsGrp = new THREE.Group();
  obsGrp.position.set(-0.25, 0.32, -0.20);

  const stoneWhite = flatMat(0xefe9db, { roughness: 0.80 });
  const patinaGreen = flatMat(0x5a9186, { roughness: 0.54, metalness: 0.22 });
  const brassMat = flatMat(0xdca94f, { roughness: 0.30, metalness: 0.62 });

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, 1.02, 14), stoneWhite);
  drum.position.y = 0.51; obsGrp.add(drum);
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.12, 0.12, 14), flatMat(0xd9ceb8));
  cornice.position.y = 1.06; obsGrp.add(cornice);

  // 可旋转铜绿穹顶 + 黄铜折射望远镜
  const domePivot = new THREE.Group();
  domePivot.position.y = 1.12;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.06, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), patinaGreen);
  domePivot.add(dome);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.38), flatMat(0x253042));
  slit.position.set(0, 0.52, 0.86); slit.rotation.x = -0.45; domePivot.add(slit);

  const scope = new THREE.Group();
  scope.position.set(0, 0.58, 0.72);
  scope.rotation.x = -0.52;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.12, 10), brassMat);
  tube.rotation.x = Math.PI / 2; tube.position.z = 0.42; scope.add(tube);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.05, 10),
    flatMat(0x9ee8ff, { emissive: 0x62c4ff, emissiveIntensity: 0.65 })
  );
  lens.rotation.x = Math.PI / 2; lens.position.z = 0.98; scope.add(lens);
  domePivot.add(scope);
  obsGrp.add(domePivot);

  // 暖光拱门
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.12), flatMat(0xffdf8c, { emissive: 0xffb347, emissiveIntensity: 0.55 }));
  door.position.set(0, 0.30, 1.14); obsGrp.add(door);
  root.add(tagInteractive(obsGrp, 'house'));

  // 庭院右侧可旋转三轨黄铜太阳系星仪
  const orrery = new THREE.Group();
  orrery.position.set(1.52, 0.32, 0.68);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.42, 8), stoneWhite);
  ped.position.y = 0.21; orrery.add(ped);
  const sunBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.18, 1),
    flatMat(0xffca4b, { emissive: 0xff9a2e, emissiveIntensity: 0.85 })
  );
  sunBall.position.y = 0.92; orrery.add(sunBall);

  const planets = [];
  [
    { r: 0.38, size: 0.075, color: 0x69b8e6, sp: 1.4 },
    { r: 0.58, size: 0.095, color: 0xe6885c, sp: 0.95 },
    { r: 0.78, size: 0.105, color: 0xd9c282, sp: 0.62, ring: true }
  ].forEach((pl, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(pl.r, 0.014, 5, 24), brassMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.92; orrery.add(ring);
    const pivot = new THREE.Group();
    pivot.position.y = 0.92;
    const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(pl.size, 1), flatMat(pl.color));
    sphere.position.x = pl.r;
    pivot.add(sphere);
    if (pl.ring) {
      const satRing = new THREE.Mesh(new THREE.TorusGeometry(pl.size * 1.65, 0.018, 4, 14), brassMat);
      satRing.rotation.x = Math.PI / 2.4;
      satRing.position.x = pl.r;
      pivot.add(satRing);
    }
    orrery.add(pivot);
    planets.push({ pivot, sp: pl.sp, phase: idx * 1.7 });
  });
  root.add(tagInteractive(orrery, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        domePivot.rotation.y = Math.sin(t * 0.42) * 0.65;
        planets.forEach(p => { p.pivot.rotation.y = t * p.sp + p.phase; });
      }
    }
  };
}

// ============================================================
// 16 · 珊瑚海底潜艇站 (coral_submarine)
// ============================================================
export function buildCoralSubmarineDiorama() {
  const root = new THREE.Group();

  // 柔沙与渐变蓝绿海底圆台
  const seabed = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.68, 0.14, 16),
    flatMat(0xebd9b7, { roughness: 0.92 })
  );
  seabed.position.y = 0.07;
  root.add(seabed);

  // 复古明黄铆钉观光潜艇（艇身 + 观景圆舷窗 + 潜望镜指挥塔 + 旋转四叶铜尾桨）
  const sub = new THREE.Group();
  sub.position.set(0, 1.32, 0);
  const hullYellow = flatMat(0xf4be3c, { roughness: 0.42, metalness: 0.22 });
  const trimRed = flatMat(0xd65543, { roughness: 0.48 });
  const glassAqua = flatMat(0xaef2ff, { emissive: 0x62d9f7, emissiveIntensity: 0.55, roughness: 0.15 });
  const brass = flatMat(0xc99642, { metalness: 0.52, roughness: 0.32 });

  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), hullYellow);
  hull.scale.set(1.75, 0.88, 0.92); sub.add(hull);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 12), trimRed);
  stripe.rotation.z = Math.PI / 2; stripe.scale.set(1, 1.0, 0.96); sub.add(stripe);

  // 前部半球观景玻璃罩 + 侧面三舷窗
  const noseGlass = new THREE.Mesh(new THREE.SphereGeometry(0.40, 10, 8), glassAqua);
  noseGlass.position.set(0.76, 0.02, 0); sub.add(noseGlass);
  [-0.36, 0.02, 0.36].forEach(px => {
    [-0.54, 0.54].forEach(pz => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 10), brass);
      ring.position.set(px, 0.04, pz); sub.add(ring);
      const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), glassAqua);
      pane.rotation.x = Math.PI / 2; pane.position.set(px, 0.04, pz); sub.add(pane);
    });
  });

  // 指挥塔与潜望镜
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.48, 10), hullYellow);
  tower.position.set(-0.08, 0.64, 0); sub.add(tower);
  const peri = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 6), brass);
  peri.position.set(-0.04, 0.98, 0); sub.add(peri);
  const periHead = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 6), brass);
  periHead.rotation.z = Math.PI / 2; periHead.position.set(0.04, 1.18, 0); sub.add(periHead);

  // 尾部十字舵与旋转四叶螺旋桨
  const prop = new THREE.Group();
  prop.position.set(-1.14, 0, 0);
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.18, 8), brass);
  propHub.rotation.z = Math.PI / 2; prop.add(propHub);
  for (let i = 0; i < 4; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.14), brass);
    bl.rotation.x = (i * Math.PI) / 4;
    prop.add(bl);
  }
  sub.add(prop);
  root.add(tagInteractive(sub, 'house'));

  // 多分支红粉橘珊瑚礁 + 摇曳海藻 + 绕游热带小鱼 + 上升气泡
  const reefGrp = new THREE.Group();
  const coralColors = [0xee7878, 0xf29f6d, 0xd87bb2, 0xf5c06b];
  [[-1.58, 0.12, -0.58], [1.48, 0.12, -0.62], [-1.35, 0.12, 0.92], [1.55, 0.12, 0.78]].forEach(([cx, cy, cz], idx) => {
    const cMat = flatMat(coralColors[idx]);
    const coral = new THREE.Group();
    coral.position.set(cx, cy, cz);
    for (let b = 0; b < 4; b++) {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.52 + b * 0.10, 6), cMat);
      br.position.set((b - 1.5) * 0.12, 0.28 + b * 0.05, (b % 2 ? 0.10 : -0.10));
      br.rotation.z = (b - 1.5) * 0.25;
      coral.add(br);
    }
    reefGrp.add(coral);
  });

  // 摇曳海藻
  const kelps = [];
  const kelpMat = flatMat(0x4b9972);
  [[-0.85, -1.05], [0.92, -1.12], [-1.85, 0.15], [1.85, 0.10]].forEach(([kx, kz], i) => {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.95, 0.04), kelpMat);
    k.position.set(kx, 0.58, kz);
    reefGrp.add(k);
    kelps.push({ mesh: k, phase: i * 1.4 });
  });
  root.add(tagInteractive(reefGrp, 'garden'));

  const bubbles = [];
  const bubMat = flatMat(0xdff8ff, { transparent: true, opacity: 0.65, roughness: 0.1 });
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + (i % 3) * 0.02, 0), bubMat);
    b.userData.noShadow = true;
    root.add(b);
    bubbles.push({ mesh: b, bx: ((i * 53) % 36 - 18) * 0.12, bz: ((i * 31) % 28 - 14) * 0.12, phase: i * 0.21 });
  }

  return {
    root,
    animRefs: {
      onTick(t) {
        sub.position.y = 1.38 + Math.sin(t * 1.5) * 0.14;
        sub.rotation.z = Math.sin(t * 1.2) * 0.06;
        prop.rotation.x = t * 6.5;
        kelps.forEach(k => { k.mesh.rotation.z = Math.sin(t * 1.8 + k.phase) * 0.16; });
        bubbles.forEach(b => {
          const cyc = (t * 0.35 + b.phase) % 1;
          b.mesh.position.set(b.bx + Math.sin(t * 2 + b.phase) * 0.10, 0.25 + cyc * 2.25, b.bz);
        });
      }
    }
  };
}

// ============================================================
// 17 · 竹林熊猫亭院 (panda_bamboo)
// ============================================================
function buildSculptedPanda(scale = 1) {
  const g = new THREE.Group();
  const white = flatMat(0xfaf8f4, { roughness: 0.80 });
  const black = flatMat(0x282726, { roughness: 0.78 });

  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * scale, 1), white);
  belly.scale.set(1.0, 1.12, 0.95); belly.position.y = 0.28 * scale; g.add(belly);
  const chestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.27 * scale, 0.16 * scale, 9), black);
  chestBand.position.y = 0.42 * scale; g.add(chestBand);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 * scale, 1), white);
  head.position.set(0, 0.64 * scale, 0.04 * scale); g.add(head);

  // 双黑耳、黑眼圈、四肢、小圆尾
  [-0.16, 0.16].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075 * scale, 0), black);
    ear.position.set(ex * scale, 0.82 * scale, 0.02 * scale); g.add(ear);
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 * scale, 0), black);
    eye.position.set(ex * 0.56 * scale, 0.65 * scale, 0.21 * scale); g.add(eye);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.055 * scale, 0.28 * scale, 6), black);
    arm.position.set(ex * 1.45 * scale, 0.36 * scale, 0.14 * scale);
    arm.rotation.set(0.75, 0, ex > 0 ? 0.35 : -0.35); g.add(arm);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * scale, 0.075 * scale, 0.26 * scale, 6), black);
    leg.position.set(ex * 1.1 * scale, 0.12 * scale, 0.20 * scale);
    leg.rotation.x = Math.PI / 2; g.add(leg);
  });
  const shoot = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.03 * scale, 0.38 * scale, 5), flatMat(0x63a355));
  shoot.position.set(0.05 * scale, 0.40 * scale, 0.26 * scale);
  shoot.rotation.z = 0.42; g.add(shoot);
  return g;
}

export function buildPandaBambooDiorama() {
  const root = new THREE.Group();

  const meadow = new THREE.Mesh(
    new THREE.CylinderGeometry(2.52, 2.68, 0.12, 16),
    flatMat(0x95b870, { roughness: 0.88 })
  );
  meadow.position.y = 0.06; root.add(meadow);

  // 六角竹木观亭（六柱 + 翘角竹青攒尖顶 + 护栏）
  const pavGrp = new THREE.Group();
  pavGrp.position.set(-0.55, 0.12, -0.42);
  const wood = flatMat(0x885c37, { roughness: 0.84 });
  const thatch = flatMat(0xd4b678, { roughness: 0.90 });

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.16, 0.18, 6), flatMat(0xbdb4a5));
  floor.position.y = 0.09; pavGrp.add(floor);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.05, 6), wood);
    col.position.set(Math.cos(a) * 0.88, 0.70, Math.sin(a) * 0.88);
    pavGrp.add(col);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.76, 6), thatch);
  roof.position.y = 1.56; pavGrp.add(roof);
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flatMat(0x558c56));
  finial.position.y = 1.98; pavGrp.add(finial);
  root.add(tagInteractive(pavGrp, 'house'));

  // 2 只手雕圆润坐姿大熊猫（妈妈与小团子）+ 节节翠竹林
  const pandaGrp = new THREE.Group();
  const mom = buildSculptedPanda(1.18);
  mom.position.set(0.88, 0.12, 0.42); mom.rotation.y = -0.45; pandaGrp.add(mom);
  const cub = buildSculptedPanda(0.76);
  cub.position.set(1.48, 0.12, 0.86); cub.rotation.y = -0.95; pandaGrp.add(cub);

  const bamMat = flatMat(0x5a9654, { roughness: 0.68 });
  const bamStalks = [];
  [[1.42, -0.78, 2.25], [1.75, -0.25, 2.48], [1.92, 0.35, 1.95], [-1.78, -0.42, 2.15], [-1.62, 0.65, 1.88]].forEach(([bx, bz, bh], idx) => {
    const st = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, bh, 7), bamMat);
    stem.position.y = bh / 2; st.add(stem);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), flatMat(0x75b262));
    leaf.scale.set(1.4, 0.65, 1.2); leaf.position.y = bh; st.add(leaf);
    st.position.set(bx, 0.10, bz);
    pandaGrp.add(st);
    bamStalks.push({ grp: st, phase: idx * 1.1 });
  });
  root.add(tagInteractive(pandaGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        mom.rotation.z = Math.sin(t * 1.8) * 0.045;
        cub.rotation.z = Math.sin(t * 2.4 + 1) * 0.075;
        bamStalks.forEach(b => { b.grp.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.04; });
      }
    }
  };
}

// ============================================================
// 18 · 企鹅冰山极地站 (penguin_iceberg)
// ============================================================
function buildSculptedPenguin(scarfHex, scale = 1) {
  const g = new THREE.Group();
  const navy = flatMat(0x28364a, { roughness: 0.65 });
  const white = flatMat(0xf9fbfd, { roughness: 0.72 });
  const beakMat = flatMat(0xf09236, { roughness: 0.55 });

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20 * scale, 1), navy);
  body.scale.set(0.95, 1.32, 0.88); body.position.y = 0.26 * scale; g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * scale, 1), white);
  belly.scale.set(0.88, 1.15, 0.65); belly.position.set(0, 0.24 * scale, 0.11 * scale); g.add(belly);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 * scale, 1), navy);
  head.position.y = 0.52 * scale; g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036 * scale, 0.11 * scale, 5), beakMat);
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.51 * scale, 0.16 * scale); g.add(beak);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.125 * scale, 0.032 * scale, 5, 10), flatMat(scarfHex));
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.41 * scale; g.add(scarf);
  [-0.19, 0.19].forEach(wx => {
    const flip = new THREE.Mesh(new THREE.BoxGeometry(0.05 * scale, 0.22 * scale, 0.10 * scale), navy);
    flip.position.set(wx * scale, 0.28 * scale, 0); flip.rotation.z = wx > 0 ? -0.32 : 0.32; g.add(flip);
  });
  return g;
}

export function buildPenguinIcebergDiorama() {
  const root = new THREE.Group();

  // 湛蓝极地冰海面
  const sea = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.72, 0.06, 18),
    flatMat(0x5ea6c7, { roughness: 0.22, metalness: 0.15 })
  );
  sea.position.y = 0.03; sea.userData.noShadow = true; root.add(sea);

  // 层叠晶莹冰山阶梯 + 冰砖拱门极地雪屋
  const bergGrp = new THREE.Group();
  const iceLight = flatMat(0xeef8ff, { roughness: 0.45 });
  const iceBlue = flatMat(0xbde1f5, { roughness: 0.38 });

  const floeMain = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.98, 0.26, 9), iceLight);
  floeMain.position.set(-0.15, 0.16, -0.10); bergGrp.add(floeMain);
  const peak1 = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.48, 6), iceBlue);
  peak1.position.set(-1.18, 0.96, -0.78); bergGrp.add(peak1);
  const peak2 = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.02, 5), iceLight);
  peak2.position.set(-0.52, 0.72, -1.08); bergGrp.add(peak2);

  // 拱门冰砖圆穹雪屋（带暖橙门光）
  const igloo = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), iceLight);
  igloo.position.set(0.38, 0.28, -0.22); bergGrp.add(igloo);
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.48, 8, 1, false, 0, Math.PI), iceBlue);
  tunnel.rotation.z = Math.PI / 2; tunnel.rotation.y = Math.PI / 2;
  tunnel.position.set(0.38, 0.32, 0.48); bergGrp.add(tunnel);
  const warmDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.08), flatMat(0xffd782, { emissive: 0xffa63d, emissiveIntensity: 0.75 }));
  warmDoor.position.set(0.38, 0.42, 0.64); bergGrp.add(warmDoor);
  root.add(tagInteractive(bergGrp, 'house'));

  // 4 只彩色围巾摇摆小企鹅
  const pengGrp = new THREE.Group();
  const pengs = [];
  [
    [-0.95, 0.28, 0.68, 0xd94e4e, 1.05, 0.4],
    [-0.35, 0.28, 0.95, 0xf2b138, 0.85, -0.2],
    [1.18, 0.28, 0.52, 0x5cb88a, 0.96, -0.7],
    [1.42, 0.14, -0.82, 0x9b74cf, 0.82, -1.2]
  ].forEach(([px, py, pz, sc, s, ry], idx) => {
    const p = buildSculptedPenguin(sc, s);
    p.position.set(px, py, pz); p.rotation.y = ry;
    pengGrp.add(p);
    pengs.push({ grp: p, phase: idx * 1.4 });
  });
  root.add(tagInteractive(pengGrp, 'garden'));

  // 空中柔和半透明极光丝带
  const auroraBands = [];
  [0x6bf0c6, 0x86c8ff, 0xc394f7].forEach((c, idx) => {
    const band = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.55, 10, 1),
      flatMat(c, { emissive: c, emissiveIntensity: 0.45, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    band.position.set(0, 2.28 + idx * 0.22, -1.35 + idx * 0.12);
    band.userData.noShadow = true;
    root.add(band);
    auroraBands.push({ mesh: band, phase: idx * 1.3 });
  });

  return {
    root,
    animRefs: {
      onTick(t) {
        pengs.forEach(p => { p.grp.rotation.z = Math.sin(t * 3.2 + p.phase) * 0.11; });
        auroraBands.forEach(a => {
          a.mesh.position.x = Math.sin(t * 0.7 + a.phase) * 0.28;
          a.mesh.material.opacity = 0.22 + Math.sin(t * 1.4 + a.phase) * 0.12;
        });
      }
    }
  };
}

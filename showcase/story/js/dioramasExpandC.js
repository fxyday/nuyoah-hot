// ============================================================
// DIORAMAS EXPAND C v2 · C.R.A.F.T. 1:1 封面级高密度纸艺 3D 立体绘本 (43–47 册)
//   43 · penguin_post         小企鹅蓝顶邮局（对标 cover-book-43.jpg）
//   44 · golden_paddy         稻浪草帽风车田（对标 cover-book-44.jpg）
//   45 · candy_carousel_tower 马卡龙糖果旋转塔（对标 cover-book-45.jpg · 0–1岁零黑色）
//   46 · koala_eucalyptus     考拉尤加利树冠屋（对标 cover-book-46.jpg）
//   47 · hot_spring_monkey    温泉雪猴竹石汤池（对标 cover-book-47.jpg）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  paperMat, tagInteractive, buildFoldedTerrain, buildLayeredPine,
  buildWildflower, buildSteamRibbon, buildDetailWindow
} from './papercraftHelpers.js';
import { createFlowingWaterMesh, buildOrganicPapercraftBase } from './craftShaders.js';

// ============================================================
// 43 · 小企鹅蓝顶邮局 (penguin_post · 对标 cover-book-43.jpg)
// ============================================================
function buildPostmanPenguin(scale = 1, capHex = 0x7ea2c6) {
  const g = new THREE.Group();
  const blueGrey = paperMat(0x7c96b4);
  const cream = paperMat(0xfffdf8);
  const beakMat = paperMat(0xf2a44c);
  const satchelMat = paperMat(0xd0b48a);

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20 * scale, 0), blueGrey);
  body.scale.set(0.95, 1.24, 0.90);
  body.position.y = 0.28 * scale;
  g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 * scale, 0), cream);
  belly.scale.set(0.88, 1.15, 0.65);
  belly.position.set(0, 0.26 * scale, 0.11 * scale);
  g.add(belly);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * scale, 0), blueGrey);
  head.position.y = 0.54 * scale;
  g.add(head);
  const face = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 * scale, 0), cream);
  face.scale.set(0.92, 0.86, 0.55);
  face.position.set(0, 0.52 * scale, 0.09 * scale);
  g.add(face);
  // 邮差大檐帽
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * scale, 0.12 * scale, 0.08 * scale, 8), paperMat(capHex));
  capTop.position.set(0, 0.67 * scale, 0);
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.22 * scale, 0.025 * scale, 0.14 * scale), paperMat(capHex));
  capBrim.position.set(0, 0.63 * scale, 0.10 * scale);
  g.add(capTop, capBrim);
  // 橘黄小嘴 + 暖棕双脚 + 双鳍
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.042 * scale, 0.11 * scale, 4), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.50 * scale, 0.18 * scale);
  g.add(beak);
  [-0.08, 0.08].forEach(fx => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09 * scale, 0.035 * scale, 0.14 * scale), beakMat);
    foot.position.set(fx * scale, 0.02 * scale, 0.05 * scale);
    g.add(foot);
  });
  [-1, 1].forEach(s => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.06 * scale, 0.24 * scale, 4), blueGrey);
    wing.position.set(s * 0.20 * scale, 0.30 * scale, 0.02 * scale);
    wing.rotation.z = s * 0.65;
    g.add(wing);
  });
  // 斜挎牛皮邮差包 + 手里信封
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 0.13 * scale, 0.06 * scale), satchelMat);
  bag.position.set(-0.18 * scale, 0.20 * scale, 0.10 * scale);
  bag.rotation.y = 0.4;
  const letter = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.12 * scale, 0.02 * scale), paperMat(0xf6eee0));
  letter.position.set(0.22 * scale, 0.32 * scale, 0.16 * scale);
  letter.rotation.z = -0.22;
  g.add(bag, letter);
  return g;
}

export function buildPenguinPostDiorama() {
  const root = new THREE.Group();

  // 有机剪纸冰雪丘陵底盘（告别死板四方板！）
  const snow = buildOrganicPapercraftBase(2.54, 1.38, 0xeaf2f8, {
    layers: 2, layerH: 0.048, lobeAmp: 0.08, seed: 4.3,
    stepColors: [0xe4eef6, 0xf3f8fc]
  });
  root.add(snow);

  // 居中偏后奶油蓝顶小邮局（厚覆白雪屋顶 + 烟囱炊烟 + 门廊山墙 + 3 扇暖窗 + 石阶 + 红方邮筒）
  const post = new THREE.Group();
  post.position.set(-0.28, 0.10, -0.45);
  post.rotation.y = 0.34;
  const creamWall = paperMat(0xf8f0df);
  const blueRoof = paperMat(0x80b0d2);
  const snowWhite = paperMat(0xfffefd);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.94, 1.06), creamWall);
  wall.position.y = 0.47;
  post.add(wall);
  // 双坡蓝顶 + 不规则白雪盖层
  [-1, 1].forEach(s => {
    const rf = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 0.78), blueRoof);
    rf.position.set(0, 1.18, s * 0.30);
    rf.rotation.x = s * 0.62;
    post.add(rf);
    const drift = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), snowWhite);
    drift.scale.set(1.65, 0.22, 0.85);
    drift.position.set(-0.22 * s, 1.28, s * 0.28);
    drift.rotation.x = s * 0.62;
    post.add(drift);
  });
  // 入口突出三角门廊 + 拱门 + 两级冰蓝台阶
  const porch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.24), creamWall);
  porch.position.set(0.08, 0.37, 0.56);
  const pRoof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 4), blueRoof);
  pRoof.rotation.y = Math.PI / 4;
  pRoof.position.set(0.08, 0.90, 0.56);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.54, 0.06), paperMat(0xc89a68));
  door.position.set(0.08, 0.28, 0.68);
  const step = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.24), paperMat(0xa8c8dc));
  step.position.set(0.08, 0.05, 0.76);
  post.add(porch, pRoof, door, step);

  // 烟囱 + 飘逸白烟
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), creamWall);
  chim.position.set(0.52, 1.56, -0.10);
  const chimTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), blueRoof);
  chimTop.position.set(0.52, 1.82, -0.10);
  const smoke = buildSteamRibbon(0.55, 0xf2f4f8);
  smoke.position.set(0.52, 1.86, -0.10);
  post.add(chim, chimTop, smoke);

  // 温暖发光多格窗
  [[-0.46, 0.48, 0.54], [0.54, 0.48, 0.54]].forEach(([wx, wy, wz]) => {
    const w = buildDetailWindow(0.28, 0.32, { frameCol: 0xdfb984, glassCol: 0xffe49c, glow: 0.68 });
    w.position.set(wx, wy, wz);
    post.add(w);
  });
  const sideW = buildDetailWindow(0.26, 0.28, { frameCol: 0xdfb984, glassCol: 0xffe49c, glow: 0.55 });
  sideW.rotation.y = -Math.PI / 2;
  sideW.position.set(-0.79, 0.46, 0);
  post.add(sideW);

  // 经典复古红方形立柱邮筒
  const mb = new THREE.Group();
  mb.position.set(1.16, 0.02, 0.42);
  const mbBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.54, 0.28), paperMat(0xd85c5c));
  mbBody.position.y = 0.36;
  const mbRoof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 4), paperMat(0xd85c5c));
  mbRoof.rotation.y = Math.PI / 4;
  mbRoof.position.y = 0.71;
  const mbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), paperMat(0x7c3434));
  mbSlot.position.set(0, 0.46, 0.14);
  [[-0.12, -0.10], [0.12, -0.10], [-0.12, 0.10], [0.12, 0.10]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.04), paperMat(0xb64a4a));
    leg.position.set(lx, 0.07, lz);
    mb.add(leg);
  });
  mb.add(mbBody, mbRoof, mbSlot);
  post.add(mb);
  root.add(tagInteractive(post, 'house'));

  // 左前木质滑橇满载丝带包裹 + 右前两只互送信件的邮差小企鹅 + 6 棵雪松
  const crew = new THREE.Group();
  const sled = new THREE.Group();
  sled.position.set(-1.12, 0.10, 0.58);
  sled.rotation.y = -0.35;
  const sWood = paperMat(0xb88656);
  [-0.24, 0.24].forEach(rz => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.05), sWood);
    runner.position.set(0, 0.04, rz);
    sled.add(runner);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 5, 8, Math.PI), sWood);
    curl.position.set(0.56, 0.14, rz);
    curl.rotation.z = -Math.PI / 2;
    sled.add(curl);
  });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.54), paperMat(0x9e724a));
  bed.position.set(-0.04, 0.22, 0);
  sled.add(bed);
  // 3 个系丝带的牛皮纸礼盒包裹
  [[-0.22, 0.48, 0, 0.34, 0.34, 0.34], [0.16, 0.38, 0.06, 0.28, 0.24, 0.28], [0.18, 0.56, -0.02, 0.24, 0.14, 0.22]].forEach(([px, py, pz, w, h, d], idx) => {
    const pkg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paperMat(idx % 2 ? 0xe8cfb0 : 0xdec09e));
    pkg.position.set(px, py, pz);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, h + 0.015, 0.03), paperMat(0xd47c78));
    rib.position.set(px, py, pz);
    sled.add(pkg, rib);
  });
  crew.add(sled);

  const p1 = buildPostmanPenguin(1.06, 0x7ea2c6);
  p1.position.set(0.56, 0.10, 0.62);
  p1.rotation.y = 0.65;
  const p2 = buildPostmanPenguin(1.04, 0xdd7272);
  p2.position.set(1.36, 0.10, 0.52);
  p2.rotation.y = -0.82;
  crew.add(p1, p2);

  [
    [-1.98, 0.10, -0.18, 0.72], [-1.58, 0.10, -0.58, 0.92], [-2.05, 0.10, 0.85, 0.68],
    [1.26, 0.10, -0.78, 0.88], [1.62, 0.10, -0.45, 0.72], [2.04, 0.10, 0.76, 0.66]
  ].forEach(([tx, ty, tz, s]) => {
    const pn = buildLayeredPine(s, 0x8ebfa0, 0xfffefd, 3);
    pn.position.set(tx, ty, tz);
    crew.add(pn);
  });
  root.add(tagInteractive(crew, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        p1.rotation.z = Math.sin(t * 2.6) * 0.08;
        p2.rotation.z = Math.cos(t * 2.6) * 0.08;
        smoke.position.y = 1.86 + Math.sin(t * 1.8) * 0.05;
      }
    }
  };
}

// ============================================================
// 44 · 稻浪草帽风车田 (golden_paddy · 对标 cover-book-44.jpg)
// ============================================================
function buildOrigamiEgret(scale = 1) {
  const g = new THREE.Group();
  const white = paperMat(0xfffdf8);
  const legMat = paperMat(0x887464);
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 * scale, 0), white);
  body.scale.set(0.8, 0.85, 1.55);
  body.position.y = 0.28 * scale;
  g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * scale, 0.032 * scale, 0.24 * scale, 5), white);
  neck.position.set(0, 0.42 * scale, 0.12 * scale);
  neck.rotation.x = 0.25;
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 * scale, 0), white);
  head.position.set(0, 0.54 * scale, 0.16 * scale);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.018 * scale, 0.14 * scale, 4), paperMat(0xe8a64c));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.53 * scale, 0.26 * scale);
  g.add(neck, head, beak);
  [-0.035, 0.035].forEach(lx => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.010 * scale, 0.010 * scale, 0.26 * scale, 4), legMat);
    leg.position.set(lx * scale, 0.13 * scale, 0);
    g.add(leg);
  });
  return g;
}

export function buildGoldenPaddyDiorama() {
  const root = new THREE.Group();

  // 有机多层剪纸青绿山谷底盘 + 宽阔蜿蜒柔彩水车溪流（告别机械方板与暗蓝条！）
  const baseGreen = buildOrganicPapercraftBase(2.56, 1.38, 0xbcd49a, {
    layers: 2, layerH: 0.042, lobeAmp: 0.09, seed: 4.4,
    stepColors: [0xb4ce92, 0xc8dca6]
  });
  root.add(baseGreen);

  // 左侧柔彩 S 形蜿蜒瀑布清溪（自然流过旋转木水车！）
  const streamFlow = createFlowingWaterMesh(1.75, 2.38, {
    shape: 'curved-river', seed: 2.2, curveAmp: 0.24, riverWidth: 0.56,
    deepColor: 0x7ac8d4,
    shallowColor: 0xc2eef2,
    foamColor: 0xf6feff,
    amp: 0.010,
    flowX: 0.12,
    flowZ: 1.0
  });
  streamFlow.mesh.position.set(-1.42, 0.092, 0.06);
  streamFlow.mesh.rotation.y = -0.14;
  root.add(streamFlow.mesh);
  // 溪畔青苔鹅卵石
  [[-1.88, 0.12, 0.42, 0.15], [-1.04, 0.12, 0.88, 0.14], [-1.96, 0.12, -0.18, 0.16]].forEach(([rx, ry, rz, rr]) => {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), paperMat(0xaec698));
    st.scale.set(1.25, 0.65, 1.0); st.position.set(rx, ry, rz); root.add(st);
  });
  // 左侧浅绿折纸小山丘
  const hillL = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 5), paperMat(0xc8dca2));
  hillL.position.set(-2.02, 0.36, -0.78);
  root.add(hillL);

  // 3 层金色梯田水池（外田埂 + 内水镜 + 36 束金黄垂穗稻苗）
  const terraceSpecs = [
    { x: -0.35, y: 0.14, z: 0.56, r: 0.88 },
    { x: 0.08,  y: 0.28, z: -0.08, r: 0.92 },
    { x: 0.96,  y: 0.42, z: -0.52, r: 0.95 },
    { x: 1.02,  y: 0.18, z: 0.48, r: 0.72 }
  ];
  const bundMat = paperMat(0xe4c272);
  const waterMat = paperMat(0xa8dce0, { roughness: 0.22 });
  const stalkMat = paperMat(0x96b458);
  const grainMat = paperMat(0xefd062);

  const paddyGrp = new THREE.Group();
  terraceSpecs.forEach((tr, ti) => {
    const bund = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r + 0.08, 0.16, 7), bundMat);
    bund.position.set(tr.x, tr.y, tr.z);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(tr.r - 0.09, tr.r - 0.09, 0.17, 7), waterMat);
    pool.position.set(tr.x, tr.y + 0.005, tr.z);
    paddyGrp.add(bund, pool);

    // 稻田中密植 9 株弯曲垂穗金色稻谷
    const count = ti === 3 ? 4 : 9;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ti;
      const rad = (i % 2 === 0 ? 0.48 : 0.24) * tr.r;
      const gx = tr.x + Math.cos(a) * rad;
      const gz = tr.z + Math.sin(a) * rad;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 4), stalkMat);
      stalk.position.set(gx, tr.y + 0.24, gz);
      stalk.rotation.z = 0.22;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.16, 4), grainMat);
      head.position.set(gx - 0.08, tr.y + 0.40, gz);
      head.rotation.z = 1.15;
      paddyGrp.add(stalk, head);
    }
  });

  // 左侧精雕旋转木水车（双辐轮圈 + 10 块戽水木板 + A 字支架 + 溅起水花）
  const mill = new THREE.Group();
  mill.position.set(-1.12, 0.28, -0.35);
  mill.rotation.y = 0.32;
  const wood = paperMat(0xc89a64);
  const wheel = new THREE.Group();
  wheel.position.set(0, 0.52, 0);
  [-0.12, 0.12].forEach(z => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 5, 14), wood);
    rim.position.z = z;
    wheel.add(rim);
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.12, 0.03), wood);
    sp.rotation.z = a;
    wheel.add(sp);
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.28), paperMat(0xb0804e));
    paddle.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
    paddle.rotation.z = a;
    wheel.add(paddle);
  }
  mill.add(wheel);
  [-0.22, 0.22].forEach(lz => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), paperMat(0xa67848));
    leg.position.set(0, 0.28, lz);
    mill.add(leg);
  });
  root.add(tagInteractive(mill, 'house'));

  // 两只亭亭玉立的白鹭 + 右上角微笑草帽补丁衬衫小稻草人
  const egret1 = buildOrigamiEgret(0.92);
  egret1.position.set(0.56, 0.34, -0.18);
  egret1.rotation.y = -1.2;
  const egret2 = buildOrigamiEgret(0.95);
  egret2.position.set(0.86, 0.24, 0.42);
  egret2.rotation.y = 0.8;
  paddyGrp.add(egret1, egret2);

  const sc = new THREE.Group();
  sc.position.set(1.48, 0.50, -0.58);
  sc.rotation.y = -0.35;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.96, 5), wood);
  stick.position.y = 0.48;
  const arms = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 5), wood);
  arms.rotation.z = Math.PI / 2;
  arms.position.y = 0.68;
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.20), paperMat(0x94c2dc));
  shirt.position.y = 0.62;
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.22), paperMat(0xf0a69c));
  patch.position.set(0.08, 0.56, 0);
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), paperMat(0xf6ddb0));
  head.position.y = 0.96;
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.04, 10), paperMat(0xf2d478));
  hatBrim.position.y = 1.09;
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.20, 8), paperMat(0xe6c25c));
  hatTop.position.y = 1.20;
  sc.add(stick, arms, shirt, patch, head, hatBrim, hatTop);
  paddyGrp.add(sc);
  root.add(tagInteractive(paddyGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        streamFlow.update(t);
        wheel.rotation.z = -t * 0.85;
        sc.rotation.z = Math.sin(t * 1.5) * 0.05;
      }
    }
  };
}

// ============================================================
// 45 · 马卡龙糖果旋转塔 (candy_carousel_tower · 对标 cover-book-45.jpg · 0–1岁零黑色)
// ============================================================
function makeSculptedMacaron(radius = 0.34, shellCol = 0xf4b4c4, fillCol = 0xfff8ec) {
  const g = new THREE.Group();
  const sMat = paperMat(shellCol, { roughness: 0.72 });
  const fMat = paperMat(fillCol, { roughness: 0.78 });
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.86, radius * 0.36, 10), sMat);
  bot.position.y = radius * 0.18;
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, radius * 0.24, 10), fMat);
  fill.position.y = radius * 0.46;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.84, radius, radius * 0.38, 10), sMat);
  top.position.y = radius * 0.74;
  // 标志性裙边小圆珠（pied）
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pip = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.11, 0), sMat);
    pip.position.set(Math.cos(a) * radius * 0.96, radius * 0.36, Math.sin(a) * radius * 0.96);
    g.add(pip);
  }
  g.add(bot, fill, top);
  return g;
}

export function buildCandyCarouselTowerDiorama() {
  const root = new THREE.Group();

  // 三层波浪有机剪纸薄荷奶油糖果底座（1:1 对标 cover-book-45.jpg！）
  const mintBase = buildOrganicPapercraftBase(2.58, 1.38, 0xb8ded2, {
    layers: 2, layerH: 0.045, lobeAmp: 0.095, seed: 4.5, segments: 28,
    stepColors: [0xb4dcd0, 0xfdf4df], layerShrink: 0.12
  });
  root.add(mintBase);

  [-1.78, 1.78].forEach(hx => {
    const hill = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.82, 0.28, 7), paperMat(0xf8eed4));
    hill.position.set(hx, 0.20, -0.22);
    root.add(hill);
  });

  // 中央 10 颗金字塔马卡龙甜品塔 + 顶部慢转四叶折纸风车
  const tower = new THREE.Group();
  tower.position.set(0, 0.10, -0.05);
  const macLayers = [
    // 底层 4 颗
    [[-0.56, 0, 0.22, 0xa8cbe4], [0.56, 0, 0.22, 0xf6de84], [0, 0, 0.56, 0xf4b2c2], [0, 0, -0.42, 0xf4b2c2]],
    // 二层 3 颗
    [[-0.36, 0.34, 0.06, 0xf4b2c2], [0.36, 0.34, 0.06, 0xf4b2c2], [0, 0.34, 0.34, 0xfff0be]],
    // 三层 2 颗
    [[-0.34, 0.68, -0.02, 0xf6de84], [0.34, 0.68, -0.02, 0xa8cbe4]],
    // 顶层 1 颗
    [[0, 1.02, 0, 0xf4b2c2]]
  ];
  macLayers.forEach(layer => {
    layer.forEach(([mx, my, mz, col]) => {
      const m = makeSculptedMacaron(0.32, col, 0xfffaf0);
      m.position.set(mx, my, mz);
      tower.add(m);
    });
  });

  // 顶部四叶折纸小风车
  const pinwheel = new THREE.Group();
  pinwheel.position.set(0, 1.82, 0);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.58, 6), paperMat(0xc8e4ec));
  stick.position.y = -0.28;
  pinwheel.add(stick);
  const blades = new THREE.Group();
  [0xf6c4d0, 0xf8e49c, 0xc4dce8, 0xf2d8c4].forEach((c, i) => {
    const a = (i / 4) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 3), paperMat(c));
    bl.scale.set(1, 1, 0.25);
    bl.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.03);
    bl.rotation.z = a + 0.65;
    blades.add(bl);
  });
  pinwheel.add(blades);
  tower.add(pinwheel);
  root.add(tagInteractive(tower, 'house'));

  // 左右 6 支彩色螺旋棒棒糖花 + 2 只薄荷裱花奶油杯子蛋糕 + 包装糖果
  const sweets = new THREE.Group();
  [
    [-1.48, 0.34, -0.32, 0.24, 0xf4b6c6], [-1.92, 0.34, 0.08, 0.19, 0xcab6e4], [-1.05, 0.12, -0.45, 0.14, 0xf6de84],
    [1.48, 0.34, -0.32, 0.24, 0xf4b6c6], [1.92, 0.34, 0.08, 0.19, 0xb0d6e8], [1.05, 0.12, -0.45, 0.14, 0xf6de84]
  ].forEach(([lx, ly, lz, r, col]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 5), paperMat(0x9ac8a8));
    st.position.set(lx, ly + 0.21, lz);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 12), paperMat(col));
    hd.rotation.x = Math.PI / 2;
    hd.position.set(lx, ly + 0.46, lz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, 0.022, 5, 12), paperMat(0xfffdf8));
    ring.position.set(lx, ly + 0.46, lz + 0.032);
    sweets.add(st, hd, ring);
  });
  // 两只薄荷奶油杯子蛋糕
  [-1.48, 1.48].forEach(cx => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.26, 8), paperMat(0xe8d098));
    cup.position.set(cx, 0.24, 0.58);
    const frost = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), paperMat(0xaad6c8));
    frost.scale.set(1.05, 0.72, 1.05);
    frost.position.set(cx, 0.38, 0.58);
    const swirl = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 7), paperMat(0xfffdf8));
    swirl.position.set(cx, 0.62, 0.58);
    sweets.add(cup, frost, swirl);
  });
  root.add(tagInteractive(sweets, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        blades.rotation.z = -t * 0.95;
      }
    }
  };
}

// ============================================================
// 46 · 考拉尤加利树冠屋 (koala_eucalyptus · 对标 cover-book-46.jpg)
// ============================================================
function makeSculptedKoala(scale = 1, lounging = false) {
  const g = new THREE.Group();
  const grey = paperMat(0xb6bcc2);
  const cream = paperMat(0xf8f6f2);
  const noseMat = paperMat(0x6e625a);

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 0), grey);
  body.scale.set(0.92, lounging ? 0.85 : 1.18, lounging ? 1.38 : 0.92);
  body.position.y = 0.20 * scale;
  g.add(body);
  const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 * scale, 0), cream);
  belly.position.set(0, 0.18 * scale, 0.10 * scale);
  g.add(belly);

  const head = new THREE.Group();
  head.position.set(0, lounging ? 0.32 * scale : 0.44 * scale, lounging ? 0.20 * scale : 0.04 * scale);
  const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 * scale, 0), grey);
  head.add(skull);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.052 * scale, 0), noseMat);
  nose.scale.set(0.75, 1.32, 0.78);
  nose.position.set(0, -0.01 * scale, 0.16 * scale);
  head.add(nose);
  [-0.065, 0.065].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.018 * scale, 0), noseMat);
    eye.position.set(ex * scale, 0.03 * scale, 0.14 * scale);
    head.add(eye);
  });
  [-0.16, 0.16].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * scale, 0.095 * scale, 0.05 * scale, 8), grey);
    ear.rotation.x = Math.PI / 2;
    ear.position.set(ex * scale, 0.06 * scale, 0);
    const earIn = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 0.06 * scale, 8), cream);
    earIn.rotation.x = Math.PI / 2;
    earIn.position.set(ex * scale, 0.06 * scale, 0.008 * scale);
    head.add(ear, earIn);
  });
  g.add(head);

  // 四肢抱树干/挂树枝
  [[-0.14, 0.28, 0.12], [0.14, 0.28, 0.12], [-0.13, 0.08, 0.10], [0.13, 0.08, 0.10]].forEach(([ax, ay, az]) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * scale, 0.036 * scale, 0.20 * scale, 5), grey);
    limb.rotation.x = Math.PI / 2;
    limb.position.set(ax * scale, ay * scale, az * scale);
    g.add(limb);
  });
  return g;
}

export function buildKoalaEucalyptusDiorama() {
  const root = new THREE.Group();

  // 三层有机波浪剪纸青苔草坪小丘（彻底告别四方平板！1:1 对标 cover-book-46.jpg）
  const meadow = buildOrganicPapercraftBase(2.44, 1.36, 0xa8c694, {
    layers: 3, layerH: 0.042, lobeAmp: 0.115, seed: 4.6, segments: 26,
    stepColors: [0xa2c28e, 0xb8d4a2, 0xcbe2b6], layerShrink: 0.13
  });
  root.add(meadow);
  // 树根周围青苔小石与草丛
  [[-1.12, 0.16, 0.28, 0.16], [0.22, 0.16, -0.32, 0.14], [-0.08, 0.16, 0.34, 0.12]].forEach(([rx, ry, rz, rr]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), paperMat(0x98bc86));
    m.scale.set(1.3, 0.58, 1.0); m.position.set(rx, ry, rz); root.add(m);
  });

  // 多枝干银绿尤加利大树（宽板根 + 主干 + 3 根分叉枝干 + 9 朵银绿折纸树冠球 + 编织吊床）
  const tree = new THREE.Group();
  const bark = paperMat(0xcaa884);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 1.38, 7), bark);
  trunk.position.set(-0.48, 0.72, -0.10);
  trunk.rotation.z = -0.08;
  tree.add(trunk);
  // 分叉左右主树枝
  const brL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.15, 6), bark);
  brL.position.set(-1.02, 1.16, -0.06);
  brL.rotation.z = 0.82;
  const brR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 1.56, 6), bark);
  brR.position.set(0.32, 1.12, -0.06);
  brR.rotation.z = -1.12;
  const brTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.92, 6), bark);
  brTop.position.set(-0.28, 1.62, -0.10);
  brTop.rotation.z = -0.18;
  tree.add(brL, brR, brTop);

  // 9 团层次银绿多面体尤加利叶冠
  const crownSpecs = [
    [-0.32, 2.28, -0.10, 0.46, 0xa8c8b6], [-0.88, 2.02, -0.08, 0.38, 0x98bcac],
    [0.32, 1.98, -0.12, 0.38, 0xa8c8b6], [0.76, 1.84, -0.06, 0.28, 0x98bcac],
    [-1.56, 1.48, -0.02, 0.36, 0x98bcac], [-1.22, 1.56, -0.14, 0.32, 0xb2d0be],
    [1.18, 1.54, -0.04, 0.34, 0xa8c8b6], [1.46, 1.32, 0.04, 0.24, 0x98bcac]
  ];
  crownSpecs.forEach(([x, y, z, r, col]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), paperMat(col));
    puff.position.set(x, y, z);
    tree.add(puff);
  });

  // 树枝间悬吊的奶油编织小吊床（含两侧双缆绳与完整连贯编织网面）
  const hammock = new THREE.Group();
  const ropeMat = paperMat(0xe8d8b8);
  const hPts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const x = THREE.MathUtils.lerp(-0.24, 1.06, t);
    const y = THREE.MathUtils.lerp(0.96, 1.14, t) - Math.sin(t * Math.PI) * 0.44;
    hPts.push(new THREE.Vector3(x, y, 0.05));
    if (i > 0 && i < 8) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.025, 0.44), ropeMat);
      slat.position.set(x, y, 0.05);
      slat.rotation.z = (t - 0.5) * 0.72;
      hammock.add(slat);
    }
  }
  [-0.20, 0.20].forEach(rz => {
    const rCurve = new THREE.CatmullRomCurve3(hPts.map(p => new THREE.Vector3(p.x, p.y, p.z + rz)));
    hammock.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.014, 4, false), ropeMat));
  });
  tree.add(hammock);
  root.add(tagInteractive(tree, 'house'));

  // 两只圆耳小考拉（一只紧抱主干、一只悠闲趴在右枝上）+ 3 只飞翔纸折小鸟 + 16 朵马卡龙野花
  const life = new THREE.Group();
  const k1 = makeSculptedKoala(1.06, false);
  k1.position.set(-0.56, 1.10, 0.14);
  k1.rotation.y = 0.55;
  const k2 = makeSculptedKoala(1.02, true);
  k2.position.set(0.32, 1.18, 0.08);
  k2.rotation.y = 1.05;
  life.add(k1, k2);

  // 3 只飞舞折纸小鸟
  const birds = [];
  [[-1.38, 1.92, 0.15, 0xf2c6ae], [1.08, 2.08, 0.12, 0xf6d6a6], [1.46, 1.82, 0.22, 0xf4c4d0]].forEach(([bx, by, bz, col], idx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);
    const bd = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), paperMat(col));
    const wL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 3), paperMat(col));
    wL.position.set(-0.07, 0.04, 0); wL.rotation.z = 0.9;
    const wR = wL.clone(); wR.position.x = 0.07; wR.rotation.z = -0.9;
    bg.add(bd, wL, wR);
    life.add(bg);
    birds.push({ grp: bg, baseY: by, phase: idx * 1.6 });
  });

  // 繁花草地（14 朵粉/黄/紫波斯菊野花）
  const flCols = [0xf8da78, 0xf4b2bc, 0xcab6e4, 0xf6c2a2];
  [
    [-1.78, 0.09, 0.55], [-1.52, 0.09, 0.85], [-1.18, 0.09, 0.62], [-0.95, 0.09, 0.92],
    [-1.88, 0.09, 0.15], [-1.32, 0.09, 0.22], [0.58, 0.09, 0.78], [0.92, 0.09, 0.88],
    [1.26, 0.09, 0.62], [1.56, 0.09, 0.78], [1.85, 0.09, 0.45], [1.45, 0.09, 0.22],
    [0.24, 0.09, 0.95], [1.72, 0.09, 0.92]
  ].forEach(([fx, fy, fz], i) => {
    const fl = buildWildflower(0.32 + (i % 3) * 0.10, flCols[i % 4], 0xf8dc72, 0x7cb076);
    fl.position.set(fx, fy, fz);
    life.add(fl);
  });
  root.add(tagInteractive(life, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        k1.rotation.z = Math.sin(t * 1.4) * 0.04;
        k2.rotation.z = Math.cos(t * 1.5) * 0.05;
        hammock.rotation.x = Math.sin(t * 1.3) * 0.06;
        birds.forEach(b => { b.grp.position.y = b.baseY + Math.sin(t * 2.4 + b.phase) * 0.08; });
      }
    }
  };
}

// ============================================================
// 47 · 温泉雪猴竹石汤池 (hot_spring_monkey · 对标 cover-book-47.jpg)
// ============================================================
export function buildHotSpringMonkeyDiorama() {
  const root = new THREE.Group();

  // 碧蓝暖温泉水池 + 16 块浅棕奶油多面体温泉大卵石环圈
  const poolGrp = new THREE.Group();
  const waterBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.46, 0.18, 16),
    paperMat(0x52a4b6, { roughness: 0.3 })
  );
  waterBase.scale.set(1.16, 1.0, 0.86);
  waterBase.position.set(0, 0.12, 0.12);
  const hotFlow = createFlowingWaterMesh(3.26, 2.42, {
    shape: 'organic', seed: 4.7,
    deepColor: 0x76cad4,
    shallowColor: 0xbcf0f4,
    foamColor: 0xf7feff,
    amp: 0.009,
    flowX: 0.45,
    flowZ: 0.35
  });
  hotFlow.mesh.position.set(0, 0.22, 0.12);
  poolGrp.add(waterBase, hotFlow.mesh);

  const stoneCols = [0xdfd2be, 0xd2c0a8, 0xe8decb];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.04, 0), paperMat(stoneCols[i % 3]));
    st.scale.set(1.15, 0.68, 0.95);
    st.position.set(Math.cos(a) * 1.58, 0.20, 0.12 + Math.sin(a) * 1.14);
    poolGrp.add(st);
  }

  // 后方三折日式编织竹篱笆（24 根细竹片 + 4 根粗竹柱 + 横竹杆 + 顶部积雪）
  const bamMat = paperMat(0xdec088);
  const bamDark = paperMat(0xc4a064);
  const panels = [
    { x: -1.16, z: -0.78, ry: 0.42 },
    { x: 0.0,   z: -1.04, ry: 0.0 },
    { x: 1.16,  z: -0.78, ry: -0.42 }
  ];
  panels.forEach(p => {
    const pg = new THREE.Group();
    pg.position.set(p.x, 0.08, p.z);
    pg.rotation.y = p.ry;
    for (let i = -4; i <= 4; i++) {
      const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.92, 5), i % 2 ? bamMat : bamDark);
      slat.position.set(i * 0.12, 0.46, 0);
      pg.add(slat);
    }
    [0.24, 0.72].forEach(ry => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.10), bamDark);
      rail.position.y = ry;
      pg.add(rail);
    });
    [-0.56, 0.56].forEach(px => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.04, 6), bamDark);
      post.position.set(px, 0.52, 0);
      pg.add(post);
    });
    poolGrp.add(pg);
  });

  // 左右 6 棵覆雪苍翠冷杉 + 雪坡底座
  [
    [-2.08, 0.14, 0.18, 1.02], [-1.72, 0.14, -0.58, 0.92], [-1.18, 0.14, -0.96, 0.78],
    [2.08, 0.14, 0.18, 1.02], [1.72, 0.14, -0.58, 0.92], [1.18, 0.14, -0.96, 0.78]
  ].forEach(([tx, ty, tz, s]) => {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 * s, 0), paperMat(0xf4f8fc));
    mound.scale.set(1.2, 0.45, 1.1);
    mound.position.set(tx, 0.08, tz);
    const pn = buildLayeredPine(s, 0x74a478, 0xfffefd, 3);
    pn.position.set(tx, ty, tz);
    poolGrp.add(mound, pn);
  });
  root.add(tagInteractive(poolGrp, 'house'));

  // 两只眯眼微笑、头顶折叠小白毛巾泡汤的可爱小雪猴 + 4 条纸艺卷曲温泉蒸汽
  const monkeys = new THREE.Group();
  const fur = paperMat(0xba885e);
  const faceMat = paperMat(0xf5cbb8);
  const browMat = paperMat(0x6e4a36);
  const towelMat = paperMat(0xfffdf8);
  const mList = [];

  [[-0.52, 0.34, 0.20, 1.08, 0.18], [0.56, 0.32, 0.24, 1.02, -0.18]].forEach(([mx, my, mz, s, ry], idx) => {
    const m = new THREE.Group();
    m.position.set(mx, my, mz);
    m.rotation.y = ry;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.24 * s, 0.28 * s, 7), fur);
    torso.position.y = -0.02 * s;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 * s, 0), fur);
    head.position.y = 0.24 * s;
    const face = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * s, 0), faceMat);
    face.scale.set(1.05, 0.92, 0.68);
    face.position.set(0, 0.22 * s, 0.12 * s);
    // 眯眼笑弧 + 微笑小嘴
    [-0.075, 0.075].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.TorusGeometry(0.032 * s, 0.010 * s, 4, 8, Math.PI), browMat);
      eye.position.set(ex * s, 0.25 * s, 0.23 * s);
      m.add(eye);
    });
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.048 * s, 0.010 * s, 4, 8, Math.PI), browMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.16 * s, 0.23 * s);
    [-0.25, 0.25].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 * s, 0), faceMat);
      ear.position.set(ex * s, 0.25 * s, 0);
      m.add(ear);
    });
    // 头顶折叠白毛巾
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.065 * s, 0.20 * s), towelMat);
    tw.position.y = 0.47 * s;
    m.add(torso, head, face, smile, tw);
    monkeys.add(m);
    mList.push({ grp: m, baseY: my, phase: idx * 1.6 });
  });
  root.add(tagInteractive(monkeys, 'garden'));

  const steams = [];
  [[-0.78, 0.62, -0.25, 0.85], [-0.22, 0.72, -0.35, 1.05], [0.35, 0.68, -0.30, 0.95], [0.82, 0.58, -0.20, 0.80]].forEach(([sx, sy, sz, h], i) => {
    const st = buildSteamRibbon(h, 0xfffdf8);
    st.material.emissive.setHex(0xfff5e4);
    st.material.emissiveIntensity = 0.28;
    st.position.set(sx, sy, sz);
    root.add(st);
    steams.push({ mesh: st, baseY: sy, phase: i * 1.2 });
  });
  // 竹篱笆脚下柔白雪堆（对标封面 47 温泉雪沿）
  [[-0.95, 0.16, -0.68, 0.42], [0.0, 0.16, -0.82, 0.48], [0.95, 0.16, -0.68, 0.42]].forEach(([sx, sy, sz, sr]) => {
    const bank = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), paperMat(0xf6fafe));
    bank.scale.set(1.45, 0.42, 0.85);
    bank.position.set(sx, sy, sz);
    poolGrp.add(bank);
  });

  return {
    root,
    animRefs: {
      onTick(t) {
        hotFlow.update(t);
        mList.forEach(m => { m.grp.position.y = m.baseY + Math.sin(t * 1.7 + m.phase) * 0.03; });
        steams.forEach(s => {
          s.mesh.position.y = s.baseY + Math.sin(t * 1.6 + s.phase) * 0.06;
          s.mesh.rotation.y = Math.sin(t * 1.2 + s.phase) * 0.28;
        });
      }
    }
  };
}

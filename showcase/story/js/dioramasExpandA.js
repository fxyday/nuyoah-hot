// ============================================================
// DIORAMAS EXPAND A v2 · C.R.A.F.T. 1:1 封面级高密度纸艺 3D 立体绘本 (31–36 册)
//   31 · strawberry_picnic    草莓小火车野餐园（对标 cover-book-31.jpg）
//   32 · cloud_rainbow_swing  云端彩虹秋千园（对标 cover-book-32.jpg · 0–1岁零黑色）
//   33 · fox_mushroom_tea     小狐狸蘑菇茶会（对标 cover-book-33.jpg）
//   34 · gingerbread_cocoa    热可可姜饼糖果屋（对标 cover-book-34.jpg）
//   35 · mermaid_shell        珍珠贝壳海底屋（对标 cover-book-35.jpg）
//   36 · starlight_camp       星空露营帐篷谷（对标 cover-book-36.jpg）
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  paperMat, tagInteractive, buildFoldedTerrain, buildStar5, buildOrigamiWave,
  buildGablePrism, buildFacetedArch, buildScallopShell, buildOrigamiSeahorse, buildOrigamiFish,
  buildLayeredPine, buildFernFrond, buildWildflower, buildSpokedWheel,
  buildSteamRibbon, buildFairyLightString, buildOrigamiCloud, buildDetailWindow,
  buildCrescentMoon
} from './papercraftHelpers.js';
import { createFluidFlameCluster, buildOrganicPapercraftBase } from './craftShaders.js';

function makeSculptedStrawberry(scale = 1) {
  const g = new THREE.Group();
  const berry = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 * scale, 0), paperMat(0xe6565c, { roughness: 0.56 }));
  berry.scale.set(0.95, 1.25, 0.95);
  berry.position.y = 0.16 * scale;
  g.add(berry);
  // 5 瓣星形绿色果蒂
  const leafMat = paperMat(0x5fa25a);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sep = new THREE.Mesh(new THREE.ConeGeometry(0.042 * scale, 0.13 * scale, 3), leafMat);
    sep.position.set(Math.cos(a) * 0.06 * scale, 0.31 * scale, Math.sin(a) * 0.06 * scale);
    sep.rotation.z = -Math.cos(a) * 1.1;
    sep.rotation.x = Math.sin(a) * 1.1;
    g.add(sep);
  }
  return g;
}

// ============================================================
// 31 · 草莓小火车野餐园 (strawberry_picnic · 对标 cover-book-31.jpg)
// ============================================================
export function buildStrawberryPicnicDiorama() {
  const root = new THREE.Group();

  // 有机多层奶油暖纸地形底盘（告别四方平板！）
  const base = buildOrganicPapercraftBase(2.56, 1.40, 0xf3e8d2, {
    layers: 2, layerH: 0.045, lobeAmp: 0.085, seed: 3.1,
    stepColors: [0xeadcc2, 0xf7efe0]
  });
  root.add(base);

  // 右后方精致白色木栅栏（13 根尖顶木桩 + 双横木）
  const fence = new THREE.Group();
  const fenceMat = paperMat(0xfbf8f2);
  for (let i = 0; i < 13; i++) {
    const u = i / 12;
    const x = 0.25 + u * 2.15;
    const z = -1.16 + Math.pow(u, 1.7) * 0.65;
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.035), fenceMat);
    picket.position.set(x, 0.36, z);
    picket.rotation.y = -u * 0.45;
    fence.add(picket);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.09, 4), fenceMat);
    tip.position.set(x, 0.68, z);
    tip.rotation.y = Math.PI / 4 - u * 0.45;
    fence.add(tip);
  }
  [0.24, 0.48].forEach(ry => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.045, 0.025), fenceMat);
    rail.position.set(1.32, ry, -0.92);
    rail.rotation.y = -0.26;
    fence.add(rail);
  });
  root.add(fence);

  // 左侧樱粉奶油草莓推车（波浪遮阳棚 + 4 辐条木轮 + 推车扶手 + 2 满载草莓木箱）
  const cart = new THREE.Group();
  cart.position.set(-1.38, 0.09, -0.18);
  cart.rotation.y = 0.42;
  const pinkMat = paperMat(0xf3b8c6);
  const woodMat = paperMat(0xdcb886);
  const creamMat = paperMat(0xfffaf0);

  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.72), pinkMat);
  boxBody.position.y = 0.44;
  cart.add(boxBody);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.78), creamMat);
  topTrim.position.y = 0.66;
  cart.add(topTrim);
  // 推车双侧木扶手
  [-0.24, 0.24].forEach(hz => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.045), pinkMat);
    arm.position.set(-0.74, 0.56, hz);
    arm.rotation.z = 0.32;
    cart.add(arm);
  });
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 6), woodMat);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(-0.92, 0.63, 0);
  cart.add(handleBar);
  // 四根奶油立柱 + 人字粉色遮阳顶 + 波浪前帘
  [[-0.52, -0.30], [0.52, -0.30], [-0.52, 0.30], [0.52, 0.30]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.78, 6), creamMat);
    post.position.set(px, 1.06, pz);
    cart.add(post);
  });
  [-1, 1].forEach(s => {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.045, 0.56), pinkMat);
    slope.position.set(0, 1.56, s * 0.22);
    slope.rotation.x = s * 0.48;
    cart.add(slope);
    for (let i = 0; i < 6; i++) {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 6), s > 0 ? creamMat : pinkMat);
      sc.rotation.x = Math.PI / 2;
      sc.position.set(-0.50 + i * 0.20, 1.38, s * 0.43);
      cart.add(sc);
    }
  });
  // 4 只精致辐条木轮
  [[-0.36, 0.39], [0.36, 0.39], [-0.36, -0.39], [0.36, -0.39]].forEach(([wx, wz]) => {
    const w = buildSpokedWheel(0.22, 0.05, 6, 0xd8b27c);
    w.position.set(wx, 0.22, wz);
    cart.add(w);
  });
  // 车上两只装满小红草莓的木箱
  [-0.28, 0.28].forEach(cx => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.42), woodMat);
    crate.position.set(cx, 0.77, 0);
    cart.add(crate);
    for (let i = 0; i < 4; i++) {
      const sb = makeSculptedStrawberry(0.54);
      sb.position.set(cx + (i % 2 ? 0.09 : -0.09), 0.82, i < 2 ? 0.08 : -0.08);
      cart.add(sb);
    }
  });
  root.add(tagInteractive(cart, 'house'));

  // 中央偏后巨型手工编织草莓大花篮（多层交叉竹编纹 + 拱形提手 + 7 颗大红草莓）
  const basketGrp = new THREE.Group();
  basketGrp.position.set(-0.08, 0.09, -0.66);
  const wLight = paperMat(0xe2be88);
  const wDark = paperMat(0xc99f66);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.48, 0.62, 12), wDark);
  core.position.y = 0.31;
  basketGrp.add(core);
  // 5 圈立体编织藤条 + 12 道竖向编织筋
  for (let r = 0; r < 5; r++) {
    const t = r / 4;
    const rad = 0.50 + t * 0.16;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.036, 5, 16), r % 2 ? wLight : wDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.10 + t * 0.50;
    basketGrp.add(ring);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.04), wLight);
    rib.position.set(Math.cos(a) * 0.58, 0.32, Math.sin(a) * 0.58);
    rib.rotation.y = -a;
    basketGrp.add(rib);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.048, 6, 16, Math.PI), wLight);
  handle.position.y = 0.62;
  basketGrp.add(handle);
  // 堆成小山的 7 颗大草莓
  [
    [0, 0.66, 0, 1.48], [-0.28, 0.60, 0.16, 1.32], [0.28, 0.60, 0.14, 1.34],
    [-0.22, 0.62, -0.22, 1.28], [0.24, 0.62, -0.20, 1.30], [0, 0.56, 0.30, 1.22], [0, 0.72, -0.08, 1.24]
  ].forEach(([sx, sy, sz, sc]) => {
    const st = makeSculptedStrawberry(sc);
    st.position.set(sx, sy, sz);
    st.rotation.set((sx) * 0.4, sz * 2, -sx * 0.35);
    basketGrp.add(st);
  });
  root.add(tagInteractive(basketGrp, 'house'));

  // 右侧 3 阶草莓苗圃田（12 丛饱满多面体绿叶草莓株 + 垂挂红草莓）+ 粉白野餐布 + 木路牌
  const garden = new THREE.Group();
  const bushMatA = paperMat(0x88bc78);
  const bushMatB = paperMat(0x74aa66);
  for (let row = 0; row < 3; row++) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.15 - row * 0.12, 0.09, 0.38), paperMat(0xeae0c8));
    bed.position.set(1.22, 0.13, -0.45 + row * 0.54);
    bed.rotation.y = 0.14;
    garden.add(bed);
    const count = row === 2 ? 3 : 4;
    for (let i = 0; i < count; i++) {
      const bx = 0.45 + i * 0.50 + row * 0.16;
      const bz = -0.48 + row * 0.54 - i * 0.06;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), (row + i) % 2 ? bushMatA : bushMatB);
      bush.scale.set(1.12, 0.86, 1.04);
      bush.position.set(bx, 0.34, bz);
      garden.add(bush);
      // 垂挂在灌木两侧的小红草莓
      [-0.16, 0.15].forEach((ox, idx) => {
        const b = makeSculptedStrawberry(0.45);
        b.position.set(bx + ox, 0.22 + idx * 0.04, bz + 0.18);
        garden.add(b);
      });
    }
  }

  // 粉白格子野餐垫（6×5 棋盘斜铺）
  const cloth = new THREE.Group();
  cloth.position.set(-0.75, 0.115, 0.72);
  cloth.rotation.y = 0.36;
  for (let ix = 0; ix < 6; ix++) {
    for (let iz = 0; iz < 5; iz++) {
      const sq = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.016, 0.18),
        paperMat((ix + iz) % 2 ? 0xf4b6c2 : 0xfffcf6)
      );
      sq.position.set((ix - 2.5) * 0.18, 0, (iz - 2) * 0.18);
      cloth.add(sq);
    }
  }
  garden.add(cloth);

  // 两块田园小木指示牌 + 白色草莓花丛
  [[-2.05, 0.09, 0.52, 0.35], [1.18, 0.09, 0.92, -0.25]].forEach(([px, py, pz, ry]) => {
    const sign = new THREE.Group();
    sign.position.set(px, py, pz);
    sign.rotation.y = ry;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.04), woodMat);
    pole.position.y = 0.21;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.045), woodMat);
    board.position.y = 0.36;
    sign.add(pole, board);
    garden.add(sign);
  });
  [[-2.15, 0.09, 0.85], [-1.72, 0.09, 0.96], [0.15, 0.09, 0.95], [-0.25, 0.09, 0.15]].forEach(([fx, fy, fz]) => {
    const fl = buildWildflower(0.28, 0xfffdf8, 0xf8d868, 0x6ea864);
    fl.position.set(fx, fy, fz);
    garden.add(fl);
  });
  root.add(tagInteractive(garden, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        cart.position.y = 0.09 + Math.sin(t * 1.6) * 0.014;
        basketGrp.rotation.y = Math.sin(t * 0.7) * 0.03;
      }
    }
  };
}

// ============================================================
// 32 · 云端彩虹秋千园 (cloud_rainbow_swing · 对标 cover-book-32.jpg · 0–1岁零黑色)
// ============================================================
export function buildCloudRainbowSwingDiorama() {
  const root = new THREE.Group();

  // 左右两侧多层折纸云朵群（保留书页中央温馨留白）
  const clouds = new THREE.Group();
  [
    [-1.78, 0.05, 0.25, 1.38], [-1.96, 0.04, 0.76, 1.05], [-1.52, 0.06, -0.42, 1.15],
    [1.78, 0.05, 0.25, 1.38], [1.96, 0.04, 0.76, 1.05], [1.52, 0.06, -0.42, 1.15]
  ].forEach(([x, y, z, s], idx) => {
    const cl = buildOrigamiCloud(s, idx % 3 === 2 ? 0xfcf2ec : 0xfffdf8);
    cl.position.set(x, y, z);
    clouds.add(cl);
  });
  root.add(tagInteractive(clouds, 'garden'));

  // 6 道多面体扁平拱形彩虹带（低多边形折纸棱柱段拼接，对标封面扁平彩虹拱）
  const rainbowGrp = new THREE.Group();
  rainbowGrp.position.set(0, 0.12, -0.18);
  const bandCols = [0xf2a4b4, 0xf6c298, 0xf6de8e, 0xa8d4b8, 0x9ec4e2, 0xc4b0dc];
  const segs = 16;
  bandCols.forEach((col, bi) => {
    const r = 1.92 - bi * 0.145;
    const mat = paperMat(col, { roughness: 0.80 });
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI;
      const a1 = ((i + 1) / segs) * Math.PI;
      const mid = (a0 + a1) * 0.5;
      const arcLen = r * (a1 - a0) * 1.06;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.148, arcLen, 0.34 - bi * 0.025), mat);
      blk.position.set(Math.cos(mid) * r, Math.sin(mid) * r, 0);
      blk.rotation.z = mid;
      rainbowGrp.add(blk);
    }
  });

  // 6 颗立体棱面暖金五角星（通过细纸柄从彩虹外沿探出）
  const stars = [];
  const starSpecs = [
    [-1.98, 1.12, 0.18], [-1.72, 1.72, 0.30], [-1.18, 2.26, 0.18],
    [1.12, 2.34, 0.20], [1.74, 1.84, 0.32], [2.04, 1.24, 0.18]
  ];
  starSpecs.forEach(([sx, sy, sr], idx) => {
    const st = buildStar5(sr, sr * 0.44, sr * 0.32, 0xf5cc62, { emissive: 0xffb830, emissiveIntensity: 0.25 });
    st.position.set(sx, sy, 0.06);
    rainbowGrp.add(st);
    // 连接纸条支撑柄
    const ang = Math.atan2(sy, sx);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.03), paperMat(0xf8f0e2));
    tab.position.set(sx - Math.cos(ang) * 0.22, sy - Math.sin(ang) * 0.22, 0.02);
    tab.rotation.z = ang;
    rainbowGrp.add(tab);
    stars.push({ mesh: st, baseY: sy, phase: idx * 1.1 });
  });

  // 中央花藤悬垂枫木秋千（双麻绳 + 粉/黄/蓝小花叶片缠绕 + 温润厚木坐板）
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 1.18, 0.02);
  const ropeMat = paperMat(0xdec090);
  const flowerCols = [0xf6dc7e, 0xf4a4b4, 0x9ecce8];
  [-0.38, 0.38].forEach((rx, sIdx) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.96, 6), ropeMat);
    rope.position.set(rx, -0.48, 0);
    swingPivot.add(rope);
    // 绳索上两朵折纸小花与绿叶
    [-0.36, -0.66].forEach((fy, fIdx) => {
      const fl = buildWildflower(0.08, flowerCols[(sIdx + fIdx) % 3], 0xfff4b8, 0x7cb684);
      fl.position.set(rx, fy, 0.03);
      fl.rotation.x = Math.PI / 2;
      swingPivot.add(fl);
    });
  });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.075, 0.34), paperMat(0xdfb882));
  seat.position.y = -0.96;
  swingPivot.add(seat);
  const seatRim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.024, 0.36), paperMat(0xcfa46e));
  seatRim.position.y = -0.92;
  swingPivot.add(seatRim);
  rainbowGrp.add(swingPivot);

  root.add(tagInteractive(rainbowGrp, 'house'));

  return {
    root,
    animRefs: {
      onTick(t) {
        swingPivot.rotation.x = Math.sin(t * 1.5) * 0.22;
        stars.forEach(s => {
          s.mesh.position.y = s.baseY + Math.sin(t * 1.8 + s.phase) * 0.05;
          s.mesh.rotation.z = Math.sin(t * 1.1 + s.phase) * 0.12;
        });
      }
    }
  };
}

// ============================================================
// 33 · 小狐狸蘑菇茶会 (fox_mushroom_tea · 对标 cover-book-33.jpg)
// ============================================================
function makeSeatedOrigamiFox(facingRight = true) {
  const g = new THREE.Group();
  const fur = paperMat(0xe8864c);
  const cream = paperMat(0xfff7ea);
  const darkTip = paperMat(0x6e4f3e);
  const dir = facingRight ? 1 : -1;

  // 坐姿身躯 + 奶油白胸毛
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), fur);
  body.scale.set(0.92, 1.24, 0.96);
  body.position.set(0, 0.36, 0);
  g.add(body);
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), cream);
  chest.scale.set(0.9, 1.15, 0.72);
  chest.position.set(dir * 0.09, 0.38, 0.08);
  g.add(chest);

  // 向前伸出的双小爪（轻扶茶杯）
  [-0.08, 0.08].forEach(pz => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 5), fur);
    arm.rotation.z = -dir * 1.25;
    arm.position.set(dir * 0.20, 0.44, pz + 0.06);
    g.add(arm);
  });
  // 坐姿双后腿
  [-0.10, 0.10].forEach(lz => {
    const leg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), fur);
    leg.scale.set(1.3, 0.72, 0.85);
    leg.position.set(dir * 0.12, 0.16, lz);
    g.add(leg);
  });

  // 多面体狐狸头 + 奶油双颊 + 尖吻 + 棕鼻豆 + 大尖耳（带深棕耳尖）
  const head = new THREE.Group();
  head.position.set(dir * 0.04, 0.72, 0.04);
  head.rotation.y = dir * 0.45;
  const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), fur);
  skull.scale.set(1.12, 0.96, 1.05);
  head.add(skull);
  [-0.12, 0.12].forEach(cx => {
    const cheek = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), cream);
    cheek.position.set(cx, -0.06, 0.12);
    head.add(cheek);
  });
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.19, 4), cream);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.05, 0.23);
  head.add(snout);
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026, 0), darkTip);
  nose.position.set(0, -0.04, 0.33);
  head.add(nose);
  [-0.085, 0.085].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.024, 0), darkTip);
    eye.position.set(ex, 0.02, 0.20);
    head.add(eye);
  });
  [-0.14, 0.14].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), fur);
    ear.position.set(ex, 0.24, -0.02);
    ear.rotation.z = ex > 0 ? -0.18 : 0.18;
    head.add(ear);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 4), darkTip);
    tip.position.set(ex * 1.12, 0.34, -0.02);
    tip.rotation.z = ex > 0 ? -0.18 : 0.18;
    head.add(tip);
  });
  g.add(head);

  // 蓬松大卷尾（橙身 + 奶油尾尖）
  const tail = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), fur);
  tail.scale.set(1.45, 0.95, 0.92);
  tail.position.set(-dir * 0.30, 0.28, -0.14);
  tail.rotation.z = -dir * 0.45;
  g.add(tail);
  const tTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 5), cream);
  tTip.position.set(-dir * 0.48, 0.42, -0.18);
  tTip.rotation.z = dir * 0.65;
  g.add(tTip);

  // 四腿圆木小凳
  const stoolMat = paperMat(0xc49464);
  const sTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.055, 8), stoolMat);
  sTop.position.y = 0.14;
  g.add(sTop);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.16, 5), stoolMat);
    lg.position.set(Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14);
    g.add(lg);
  }
  return g;
}

export function buildFoxMushroomTeaDiorama() {
  const root = new THREE.Group();

  // 居中偏后的巨型珊瑚红波点蘑菇亭（高挑菌柄 + 18 道底部菌褶 + 精确贴面 11 颗奶油白波点！）
  const mush = new THREE.Group();
  mush.position.set(0, 0.04, -0.45);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.52, 9), paperMat(0xf7ecd8));
  stalk.position.y = 0.76;
  mush.add(stalk);
  // 菌柄荷叶裙摆
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.36, 8), paperMat(0xf2e3c8));
  skirt.position.y = 1.04;
  mush.add(skirt);
  // 菌盖红伞（半球多面体 + 底部辐射褶皱菌褶）
  const capY = 1.38;
  const rx = 1.32, ry = 0.92, rz = 1.24;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.50),
    paperMat(0xe26e5c, { roughness: 0.78 })
  );
  cap.scale.set(rx / 1.18, ry / 1.18, rz / 1.18);
  cap.position.y = capY;
  mush.add(cap);
  const gillMat = paperMat(0xf5e5cc);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const gill = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.03), gillMat);
    gill.position.set(Math.cos(a) * 0.54, capY, Math.sin(a) * 0.50);
    gill.rotation.y = -a;
    mush.add(gill);
  }
  // 精确球面贴合的 11 颗奶油白折纸波点（彻底杜绝埋入菌盖内部！）
  const dotCoords = [
    [0.12, 0.0, 0.16],
    [0.52, 0.3, 0.15], [0.54, 1.5, 0.14], [0.52, 2.7, 0.15], [0.54, 4.0, 0.14], [0.52, 5.2, 0.15],
    [0.98, 0.0, 0.13], [1.02, 1.15, 0.12], [0.98, 2.3, 0.13], [1.00, 3.6, 0.12], [0.98, 4.9, 0.13]
  ];
  const upVec = new THREE.Vector3(0, 1, 0);
  dotCoords.forEach(([phi, theta, rad]) => {
    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    const px = nx * (rx + 0.025);
    const py = capY + ny * (ry + 0.025);
    const pz = nz * (rz + 0.025);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.06, 0.045, 7), paperMat(0xfffaf0));
    dot.position.set(px, py, pz);
    const surfN = new THREE.Vector3(nx / rx, ny / ry, nz / rz).normalize();
    dot.quaternion.setFromUnitVectors(upVec, surfN);
    mush.add(dot);
  });
  root.add(tagInteractive(mush, 'house'));

  // 中央多面体橡果茶桌 + 粉色小茶壶 + 3 只碟托茶杯 + 左右对坐两只小狐狸
  const teaGrp = new THREE.Group();
  const acornBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), paperMat(0xdca86c));
  acornBase.scale.set(1.12, 0.92, 1.05);
  acornBase.position.set(0, 0.34, 0.34);
  teaGrp.add(acornBase);
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.12, 10), paperMat(0xc08a54));
  tableTop.position.set(0, 0.64, 0.34);
  teaGrp.add(tableTop);

  // 陶瓷粉色小茶壶
  const potMat = paperMat(0xf4b6be, { roughness: 0.55 });
  const potBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), potMat);
  potBody.position.set(0.02, 0.79, 0.22);
  teaGrp.add(potBody);
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 4), potMat);
  spout.rotation.z = 1.1;
  spout.position.set(-0.09, 0.80, 0.22);
  teaGrp.add(spout);
  const pHandle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 5, 10), potMat);
  pHandle.position.set(0.12, 0.80, 0.22);
  teaGrp.add(pHandle);

  // 3 套白瓷杯碟
  [[-0.32, 0.72, 0.36], [0.32, 0.72, 0.36], [0.0, 0.72, 0.54]].forEach(([cx, cy, cz]) => {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.016, 8), paperMat(0xfffdf8));
    saucer.position.set(cx, cy, cz);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.075, 8), paperMat(0xfbe8ea));
    cup.position.set(cx, cy + 0.042, cz);
    teaGrp.add(saucer, cup);
  });

  const foxL = makeSeatedOrigamiFox(true);
  foxL.position.set(-0.78, 0.04, 0.30);
  const foxR = makeSeatedOrigamiFox(false);
  foxR.position.set(0.78, 0.04, 0.30);
  teaGrp.add(foxL, foxR);

  // 环绕繁茂折纸蕨叶 + 紫薰衣草 + 郁金香野花 + 鹅卵石
  const floraSpecs = [
    [-1.42, 0.04, -0.32, 1.12, 0.35], [-1.62, 0.04, 0.12, 0.92, 0.55],
    [1.42, 0.04, -0.32, 1.12, -0.35], [1.62, 0.04, 0.12, 0.92, -0.55],
    [-1.12, 0.04, -0.68, 1.05, 0.18], [1.12, 0.04, -0.68, 1.05, -0.18]
  ];
  floraSpecs.forEach(([x, y, z, s, rz]) => {
    const frond = buildFernFrond(0.95 * s, 6, 0x82b47c);
    frond.position.set(x, y, z);
    frond.rotation.z = rz;
    teaGrp.add(frond);
  });
  [
    [-1.65, 0.04, 0.55, 0xf8dc72], [-1.36, 0.04, 0.82, 0xf4a8b8],
    [1.56, 0.04, 0.52, 0xb89ee0], [1.38, 0.04, 0.82, 0xb89ee0],
    [-1.78, 0.04, 0.32, 0xf6b4a0], [1.74, 0.04, 0.25, 0xf8dc72]
  ].forEach(([fx, fy, fz, col]) => {
    const fl = buildWildflower(0.46, col, 0xfff2a8, 0x76aa70);
    fl.position.set(fx, fy, fz);
    teaGrp.add(fl);
  });
  [[-1.08, 0.08, 0.94, 0.12], [1.08, 0.08, 0.92, 0.11]].forEach(([rx, ry, rz, rr]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), paperMat(0xcac0b4));
    rock.scale.set(1.2, 0.65, 1.0);
    rock.position.set(rx, ry, rz);
    teaGrp.add(rock);
  });
  root.add(tagInteractive(teaGrp, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        foxL.rotation.z = Math.sin(t * 1.8) * 0.04;
        foxR.rotation.z = Math.cos(t * 1.8) * 0.04;
      }
    }
  };
}

// ============================================================
// 34 · 热可可姜饼糖果屋 (gingerbread_cocoa · 对标 cover-book-34.jpg)
// ============================================================
export function buildGingerbreadCocoaDiorama() {
  const root = new THREE.Group();

  // 波浪边有机剪纸奶油糖霜雪地底盘
  const icing = buildOrganicPapercraftBase(2.58, 1.42, 0xfffaf2, {
    layers: 2, layerH: 0.042, lobeAmp: 0.09, seed: 3.4,
    stepColors: [0xf7efe2, 0xfffdf8]
  });
  root.add(icing);

  // 左侧精雕姜饼屋（鱼鳞糖饼瓦片屋顶 + 老虎天窗 + 糖霜屋檐花边 + 多格糖果窗 + 拱门）
  const house = new THREE.Group();
  house.position.set(-1.12, 0.08, -0.36);
  house.rotation.y = 0.42;
  const cookie = paperMat(0xc89262, { roughness: 0.85 });
  const cookieL = paperMat(0xd6a476, { roughness: 0.85 });
  const cream = paperMat(0xfffdf8, { roughness: 0.74 });

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.98, 1.24), cookie);
  wall.position.y = 0.49;
  house.add(wall);
  // 精确零歪斜三角山墙（与墙体 100% 严丝合缝）
  const gablePrism = buildGablePrism(1.44, 0.68, 1.24, 0xc89262);
  gablePrism.position.y = 0.98;
  house.add(gablePrism);
  // 四角奶油糖霜立柱线 + 前檐锯齿糖霜珠
  [[-0.72, -0.62], [0.72, -0.62], [-0.72, 0.62], [0.72, 0.62]].forEach(([cx, cz]) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.98, 0.068), cream);
    trim.position.set(cx, 0.49, cz);
    house.add(trim);
  });
  // 双坡屋顶 + 鱼鳞层叠饼干瓦片 + 屋脊糖霜 + 前山墙白糖霜人字边
  [-1, 1].forEach(side => {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 1.48), cookieL);
    roof.position.set(side * 0.45, 1.32, 0);
    roof.rotation.z = -side * 0.74;
    house.add(roof);
    const eaveIcing = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.07, 0.08), cream);
    eaveIcing.position.set(side * 0.46, 1.35, 0.72);
    eaveIcing.rotation.z = -side * 0.74;
    house.add(eaveIcing);
    // 3 排糖霜鱼鳞波浪瓦
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.032, 6), row === 0 ? cream : cookieL);
        sh.position.set(side * (0.20 + row * 0.25), 1.54 - row * 0.21, -0.55 + i * 0.22);
        sh.rotation.z = -side * 0.74;
        house.add(sh);
      }
    }
  });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.52, 6), cream);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.y = 1.69;
  house.add(ridge);

  // 左侧屋顶老虎小天窗
  const dormer = new THREE.Group();
  dormer.position.set(-0.50, 1.36, -0.10);
  const dBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.38), cookie);
  dormer.add(dBox);
  const dRoof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.24, 4), cream);
  dRoof.rotation.y = Math.PI / 4;
  dRoof.position.y = 0.28;
  dormer.add(dRoof);
  const dWin = buildDetailWindow(0.18, 0.18, { frameCol: 0xfffdf8, glassCol: 0xffe59c });
  dWin.rotation.y = -Math.PI / 2;
  dWin.position.set(-0.22, 0, 0);
  dormer.add(dWin);
  house.add(dormer);

  // 正面拱形门（零 z-fighting）+ 3 扇发光格子窗 + 糖豆彩饰
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.05), cream);
  doorFrame.position.set(0, 0.29, 0.625);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.52, 0.06), paperMat(0xb67646));
  door.position.set(0, 0.27, 0.64);
  house.add(doorFrame, door);
  [[-0.44, 0.44, 0.635], [0.44, 0.44, 0.635], [0, 1.20, 0.635]].forEach(([wx, wy, wz]) => {
    const w = buildDetailWindow(0.28, 0.28, { frameCol: 0xfffdf8, glassCol: 0xffe49c, glow: 0.65 });
    w.position.set(wx, wy, wz);
    house.add(w);
  });
  [-0.32, 0.24].forEach(wz => {
    const sw = buildDetailWindow(0.28, 0.30, { frameCol: 0xfffdf8, glassCol: 0xffe49c, glow: 0.6 });
    sw.rotation.y = -Math.PI / 2;
    sw.position.set(-0.735, 0.46, wz);
    house.add(sw);
  });
  root.add(tagInteractive(house, 'house'));

  // 右侧超大奶油多面体热可可杯（清晰露出浓醇可可液面 + 5 颗粉白棉花糖 + 3 条纸艺飘逸蒸汽）
  const mug = new THREE.Group();
  mug.position.set(1.22, 0.08, -0.04);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.50, 0.86, 10), paperMat(0xf8f0df));
  cup.position.y = 0.43;
  mug.add(cup);
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.052, 6, 10), paperMat(0xfffdf8));
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 0.89;
  mug.add(cupRim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 5, 7, Math.PI), paperMat(0xf8f0df));
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.60, 0.48, 0);
  mug.add(handle);
  // 浓醇可可液面高于杯顶面 0.015，彻底消除遮盖！
  const cocoa = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.04, 10), paperMat(0x88563a, { roughness: 0.32 }));
  cocoa.position.y = 0.88;
  mug.add(cocoa);
  // 5 颗粉白双色漂浮棉花糖
  [[-0.24, 0.94, 0.14, 0xfffdf8], [0.18, 0.95, 0.22, 0xf8d2dc], [0.24, 0.94, -0.14, 0xfffdf8], [-0.14, 0.95, -0.22, 0xf8d2dc], [0.02, 0.96, 0.02, 0xfffdf8]].forEach(([mx, my, mz, col], i) => {
    const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.14, 7), paperMat(col));
    mm.position.set(mx, my, mz);
    mm.rotation.set(0.18 * (i % 2 ? 1 : -1), i, 0.16);
    mug.add(mm);
  });
  const steams = [];
  [[-0.18, 0.98, 0], [0.04, 1.02, -0.05], [0.24, 0.98, 0.04]].forEach(([sx, sy, sz], i) => {
    const st = buildSteamRibbon(0.76 - i * 0.06, 0xfff5e4);
    st.position.set(sx, sy, sz);
    mug.add(st);
    steams.push({ mesh: st, baseY: sy, phase: i * 1.4 });
  });
  root.add(tagInteractive(mug, 'garden'));

  // 前方马卡龙鹅卵石糖果小径 + 两座粉薄荷条纹拐杖糖拱门 + 霜糖小松树 + 软糖粒
  const candy = new THREE.Group();
  const tileCols = [0xf7c4d0, 0xbadec8, 0xfbe298, 0xc2daf0];
  for (let r = 0; r < 6; r++) {
    for (let c = -1; c <= 1; c++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.028, 0.16), paperMat(tileCols[(r + c + 4) % 4]));
      st.position.set(-0.36 + r * 0.14 + c * 0.22, 0.095, 0.22 + r * 0.20);
      candy.add(st);
    }
  }
  // 两座粉绿白条纹糖果拱门
  [[-0.12, 0.08, 0.42], [0.22, 0.08, 0.88]].forEach(([ax, ay, az]) => {
    const arch = buildFacetedArch(0.42, 0.095, 0.095, 11, [0xf6b0c0, 0xfffdf8, 0xa8dcc4]);
    arch.position.set(ax, ay + 0.24, az);
    arch.rotation.y = 0.42;
    [-0.42, 0.42].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.28, 6), paperMat(0xf6b0c0));
      leg.position.set(lx, -0.14, 0);
      arch.add(leg);
    });
    candy.add(arch);
  });
  // 3 棵覆糖薄荷/樱粉低多边形松树
  [[-2.24, 0.08, 0.28, 0.92, 0x9ec8b8], [-1.72, 0.08, 0.88, 0.72, 0xf2b4c2], [0.24, 0.08, -0.78, 0.82, 0xf2b4c2]].forEach(([tx, ty, tz, s, col]) => {
    const pine = buildLayeredPine(s, col, 0xfffdf8, 3);
    pine.position.set(tx, ty, tz);
    candy.add(pine);
  });
  // 散落的果冻软糖与薄荷糖片
  [[-1.95, 0.16, 0.56, 0xf498aa], [-1.22, 0.15, 0.96, 0xf8dc7c], [1.75, 0.16, 0.78, 0x9ad8b8], [2.04, 0.16, 0.62, 0xf498aa], [0.85, 0.15, 0.96, 0xa8d4ec]].forEach(([gx, gy, gz, col]) => {
    const gum = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.18, 7), paperMat(col));
    gum.position.set(gx, gy, gz);
    candy.add(gum);
  });
  root.add(tagInteractive(candy, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        steams.forEach(s => {
          s.mesh.position.y = s.baseY + Math.sin(t * 2.0 + s.phase) * 0.06;
          s.mesh.rotation.y = Math.sin(t * 1.4 + s.phase) * 0.25;
        });
      }
    }
  };
}

// ============================================================
// 35 · 珍珠贝壳海底屋 (mermaid_shell · 1:1 精雕对标 cover-book-35.jpg)
// ============================================================
export function buildMermaidShellDiorama() {
  const root = new THREE.Group();

  // 有机多面体暖沙海底轮廓底盘
  const sand = buildOrganicPapercraftBase(2.58, 1.40, 0xeedcb8, {
    layers: 2, layerH: 0.048, lobeAmp: 0.09, seed: 3.5,
    stepColors: [0xe6d2aa, 0xf4e4c4]
  });
  root.add(sand);

  // 前景连续无断层折纸锯齿海浪带（左右翻卷浪花衔接紧密，零空洞零生硬方条！）
  const waves = new THREE.Group();
  const waveBase = new THREE.Mesh(new THREE.BoxGeometry(5.28, 0.14, 0.36), paperMat(0x98d4d2, { roughness: 0.60 }));
  waveBase.position.set(0, 0.07, 1.24);
  waves.add(waveBase);
  for (let i = 0; i < 11; i++) {
    const wx = -2.35 + i * 0.47;
    const h = 0.28 + (i % 2) * 0.12 + (Math.abs(i - 5) >= 3 ? 0.14 : 0);
    const facet = new THREE.Mesh(new THREE.ConeGeometry(0.42, h, 4), paperMat(i % 2 ? 0x9cd8d6 : 0xb8e6e2, { roughness: 0.56 }));
    facet.scale.set(1.35, 1.0, 0.78);
    facet.rotation.y = Math.PI / 4;
    facet.position.set(wx, h * 0.5 + 0.06, 1.22 + (i % 2 ? 0.04 : -0.04));
    waves.add(facet);
  }
  // 左右卷曲主浪花（对称翻卷）
  [
    [-2.06, 0.08, 0.84, 1.10, 1, 0.26],
    [-1.44, 0.08, 1.06, 0.84, 1, 0.14],
    [2.06, 0.08, 0.84, 1.10, -1, -0.26],
    [1.44, 0.08, 1.06, 0.84, -1, -0.14]
  ].forEach(([wx, wy, wz, sc, flip, ry]) => {
    const w = buildOrigamiWave(sc, 0x9cd6d4, 0xe8faf8);
    w.position.set(wx, wy, wz);
    w.scale.x *= flip;
    w.rotation.y = ry;
    waves.add(w);
  });
  root.add(tagInteractive(waves, 'garden'));

  // 中央主角：9 道放射褶皱珠光粉立体大扇贝（上下弧面贝壳 + 莲花粉托垫 + 发光珍珠）
  const shellGrp = new THREE.Group();
  shellGrp.position.set(0, 0.12, -0.05);
  const pPink = paperMat(0xf4bccb, { roughness: 0.54, metalness: 0.08 });
  const pCream = paperMat(0xfce2e9, { roughness: 0.48, metalness: 0.10 });

  // 下半扇贝凹碗（9 瓣褶皱放射展开）
  const lowerShell = buildScallopShell(9, 0.98, false, pPink, pCream);
  lowerShell.position.set(0, 0.02, -0.45);
  shellGrp.add(lowerShell);

  // 内层粉色多面体莲花珍珠托垫
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.18, 10), paperMat(0xf7cbd7, { roughness: 0.52 }));
  cushion.position.set(0, 0.24, 0.06);
  shellGrp.add(cushion);
  const cushionInner = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.12, 10), pCream);
  cushionInner.position.set(0, 0.34, 0.06);
  shellGrp.add(cushionInner);

  // 上半扇贝弧形竖立贝盖（随呼吸微合微开）
  const upperPivot = new THREE.Group();
  upperPivot.position.set(0, 0.18, -0.44);
  const upperShell = buildScallopShell(9, 1.06, true, pPink, pCream);
  upperPivot.add(upperShell);
  shellGrp.add(upperPivot);

  // 中央柔光大珍珠（微浮+暖琥珀微光）
  const pearl = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.30, 2),
    paperMat(0xfff9ee, { emissive: 0xffd596, emissiveIntensity: 0.48, roughness: 0.18, metalness: 0.16, flatShading: false })
  );
  pearl.position.set(0, 0.62, 0.06);
  shellGrp.add(pearl);
  root.add(tagInteractive(shellGrp, 'house'));

  // 左右两座粉橘色多面体珊瑚岩拱门 + 海底珊瑚礁生态
  const reef = new THREE.Group();
  const archL = buildFacetedArch(0.72, 0.26, 0.30, 9, [0xf6b8ac, 0xf2a596]);
  archL.position.set(-1.38, 0.12, -0.42);
  archL.rotation.y = 0.32;
  reef.add(archL);

  const archR = buildFacetedArch(0.72, 0.26, 0.30, 9, [0xf6b8ac, 0xf2a596]);
  archR.position.set(1.38, 0.12, -0.42);
  archR.rotation.y = -0.32;
  reef.add(archR);

  // 右侧折纸粉色海马（1:1 还原封面！）
  const seahorse = buildOrigamiSeahorse(1.08, 0xf29ab0, 0xfbc6d4);
  seahorse.position.set(1.24, 0.12, 0.28);
  seahorse.rotation.y = -0.35;
  reef.add(seahorse);

  // 两尾灵动黄色折纸热带鱼
  const fish1 = buildOrigamiFish(1.05, 0xf6d468, 0xf2a46c);
  fish1.position.set(-1.34, 0.78, -0.18);
  const fish2 = buildOrigamiFish(0.95, 0xf6d468, 0xf2a46c);
  fish2.position.set(1.92, 1.24, -0.38);
  fish2.rotation.y = Math.PI;
  reef.add(fish1, fish2);

  // 两颗立体五角海星（左珊瑚粉、右奶油黄）
  const starL = buildStar5(0.28, 0.11, 0.075, 0xf4a08e);
  starL.rotation.x = Math.PI / 2;
  starL.position.set(-0.92, 0.14, 0.72);
  starL.rotation.z = 0.4;
  const starR = buildStar5(0.24, 0.10, 0.068, 0xf7d882);
  starR.rotation.x = Math.PI / 2;
  starR.position.set(0.74, 0.14, 0.76);
  starR.rotation.z = -0.3;
  reef.add(starL, starR);

  // 粉珊瑚枝簇 + 海绵管簇 + 绿海草叶
  const coralSpots = [
    [-2.24, 0.12, -0.12, 0xf29ea2, 0.95], [2.18, 0.12, 0.18, 0xf2969c, 1.05],
    [0.68, 0.12, -0.82, 0xf4a4a8, 1.08], [-1.96, 0.12, -0.62, 0xe88c96, 0.88]
  ];
  coralSpots.forEach(([cx, cy, cz, col, s]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const mat = paperMat(col);
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * s, 0.055 * s, (0.55 + (b % 2) * 0.25) * s, 5), mat);
      br.position.set(Math.cos(a) * 0.12 * s, 0.30 * s, Math.sin(a) * 0.10 * s);
      br.rotation.z = Math.cos(a) * 0.42;
      br.rotation.x = Math.sin(a) * 0.32;
      cg.add(br);
    }
    reef.add(cg);
  });
  // 粉色小管状海绵簇（左前方）
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.18 + (i % 2) * 0.08, 6), paperMat(0xf4a8b4));
    tube.position.set(-1.35 + Math.cos(a) * 0.09, 0.20, 0.44 + Math.sin(a) * 0.08);
    tube.rotation.z = Math.cos(a) * 0.25;
    reef.add(tube);
  }
  // 翠青折纸海带蕨叶
  [[-0.78, 0.12, -0.88, 0.92], [2.15, 0.12, -0.32, 0.85]].forEach(([kx, ky, kz, s]) => {
    const kelp = buildFernFrond(1.05 * s, 5, 0x88bc9e);
    kelp.position.set(kx, ky, kz);
    reef.add(kelp);
  });

  // 8 颗漂浮多面体淡蓝气泡
  const bubbles = [];
  const bubMat = paperMat(0xcceef4, { transparent: true, opacity: 0.78, roughness: 0.22 });
  [
    [-1.88, 1.38, -0.32, 0.08], [-1.72, 1.68, -0.22, 0.06], [-1.96, 1.05, 0.12, 0.09],
    [1.08, 1.56, -0.58, 0.065], [1.62, 1.18, -0.18, 0.075], [-0.92, 1.32, -0.45, 0.06],
    [0.82, 1.24, -0.35, 0.055], [2.12, 1.48, -0.28, 0.065]
  ].forEach(([bx, by, bz, br], idx) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br, 0), bubMat);
    b.position.set(bx, by, bz);
    b.userData.noShadow = true;
    reef.add(b);
    bubbles.push({ mesh: b, baseY: by, phase: idx * 0.9 });
  });
  root.add(tagInteractive(reef, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        pearl.position.y = 0.62 + Math.sin(t * 2.0) * 0.06;
        upperPivot.rotation.x = Math.sin(t * 0.85) * 0.055;
        seahorse.position.y = 0.12 + Math.sin(t * 1.9) * 0.04;
        fish1.position.x = -1.34 + Math.sin(t * 1.4) * 0.16;
        fish1.position.y = 0.78 + Math.cos(t * 2.1) * 0.05;
        fish2.position.x = 1.92 + Math.cos(t * 1.2) * 0.14;
        fish2.position.y = 1.24 + Math.sin(t * 1.9) * 0.05;
        bubbles.forEach(b => {
          b.mesh.position.y = b.baseY + Math.sin(t * 1.6 + b.phase) * 0.08;
        });
      }
    }
  };
}

// ============================================================
// 36 · 星空露营帐篷谷 (starlight_camp · 对标 cover-book-36.jpg)
// ============================================================
export function buildStarlightCampDiorama() {
  const root = new THREE.Group();

  // 三层有机梯级剪纸青草山谷地形（彻底告别四方平板与营地越界！1:1 对标 cover-book-36.jpg）
  const valley = buildOrganicPapercraftBase(2.60, 1.44, 0xa8cca2, {
    layers: 3, layerH: 0.044, lobeAmp: 0.09, seed: 3.6, segments: 24,
    stepColors: [0xa0c69a, 0xb6d6ad, 0xc8e2bc], layerShrink: 0.09
  });
  root.add(valley);
  // 左侧 3 层自然折纸阶梯缓坡（严密收束在底盘以内！）
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.68 - s * 0.14, 0.74 - s * 0.14, 0.06, 7), paperMat(s % 2 ? 0xa5cca0 : 0xc4e0b8));
    step.scale.set(1.25, 1, 0.82);
    step.position.set(-1.58 - s * 0.08, 0.14 + s * 0.055, 0.18 - s * 0.10);
    root.add(step);
  }
  // 浅暖草坪营地圆坪（精准收缩至底盘中央安全区，100% 零超出草地边缘！）
  const clearing = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.14, 0.036, 16), paperMat(0xdce6c0));
  clearing.scale.set(1.18, 1, 0.84);
  clearing.position.set(0.12, 0.142, 0.08);
  root.add(clearing);

  // 中央奶油橘红条纹印第安尖顶帐篷（100% 稳座草坪圆坪内部！）
  const camp = new THREE.Group();
  camp.position.set(-0.28, 0.155, -0.06);
  camp.rotation.y = 0.22;
  camp.scale.setScalar(0.92);
  const tent = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.34, 8), paperMat(0xf8eedc));
  tent.position.y = 0.67;
  camp.add(tent);
  const botBand = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.87, 0.22, 8), paperMat(0xd88868));
  botBand.position.y = 0.11;
  camp.add(botBand);
  const topBand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.26, 8), paperMat(0xd88868));
  topBand.position.y = 1.02;
  camp.add(topBand);
  // 掀开双门帘 + 内部暖光
  const glowDoor = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 3), paperMat(0xffdf8e, { emissive: 0xffa838, emissiveIntensity: 0.72 }));
  glowDoor.position.set(0, 0.31, 0.64);
  camp.add(glowDoor);
  [-1, 1].forEach(side => {
    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 3), paperMat(0xeaa482));
    flap.position.set(side * 0.26, 0.32, 0.66);
    flap.rotation.z = side * 0.35;
    camp.add(flap);
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.72, 5), paperMat(0x9e744e));
    pole.position.set(Math.cos(a) * 0.14, 0.84, Math.sin(a) * 0.14);
    pole.rotation.set(Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
    camp.add(pole);
  }
  root.add(tagInteractive(camp, 'house'));

  // 5 棵多层折纸青松 + 树梢串联暖光小串灯 + 悬空金色大月牙
  const forest = new THREE.Group();
  const pineSpecs = [
    [-2.08, 0.12, -0.05, 1.15, 0x86b888], [-1.42, 0.12, -0.78, 1.38, 0x76aa7a],
    [0.52, 0.12, -0.92, 1.05, 0x86b888], [1.22, 0.12, -0.76, 1.42, 0x76aa7a],
    [1.92, 0.12, -0.18, 1.18, 0x86b888]
  ];
  pineSpecs.forEach(([px, py, pz, s, col]) => {
    const p = buildLayeredPine(s, col, null, 4);
    p.position.set(px, py, pz);
    forest.add(p);
  });
  // 树间发光彩灯串 + 悬吊金色弯月
  forest.add(buildFairyLightString([-1.42, 1.72, -0.78], [1.22, 1.76, -0.76], 0.34, 0, 0xc8a468));
  forest.add(buildFairyLightString([-1.85, 1.12, -0.10], [-0.42, 1.18, -0.18], 0.24, 6));
  forest.add(buildFairyLightString([0.52, 1.24, -0.78], [1.88, 1.12, -0.18], 0.22, 6));

  const moon = buildCrescentMoon(0.46, 0.09, 0xf8dc72);
  moon.position.set(-0.14, 1.92, -0.76);
  moon.scale.x = -1;
  moon.rotation.z = 0.25;
  forest.add(moon);

  // 右前方卵石篝火堆（10 块小石 + 交叉柴火 + 5 片叠层红橘黄火苗 + 两根柴木）
  const fire = new THREE.Group();
  fire.position.set(0.86, 0.14, 0.42);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), paperMat(i % 2 ? 0xd8cbb8 : 0xc6b8a4));
    st.scale.set(1.15, 0.72, 0.95);
    st.position.set(Math.cos(a) * 0.34, 0.05, Math.sin(a) * 0.34);
    fire.add(st);
  }
  [-0.5, 0.5, 1.5].forEach(ry => {
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.44, 6), paperMat(0x9a6b42));
    wood.rotation.z = Math.PI / 2;
    wood.rotation.y = ry;
    wood.position.y = 0.08;
    fire.add(wood);
  });
  const campFlame = createFluidFlameCluster({ scale: 0.72, sparkCount: 10, withLight: true });
  campFlame.group.position.set(0, 0.08, 0);
  fire.add(campFlame.group);
  forest.add(fire);

  // 两根营地大原木座 + 铺路石 + 彩色小花（全部内收于草坪底盘边界之内！）
  [[0.26, 0.21, 0.68, 0.6], [1.28, 0.21, 0.22, -0.8]].forEach(([lx, ly, lz, ry]) => {
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.52, 7), paperMat(0xa8784e));
    lg.rotation.z = Math.PI / 2;
    lg.rotation.y = ry;
    lg.position.set(lx, ly, lz);
    forest.add(lg);
  });
  [[-0.24, 0.15, 0.66], [-0.36, 0.15, 0.88], [1.46, 0.15, 0.68], [1.68, 0.15, 0.44]].forEach(([fx, fy, fz], i) => {
    if (i < 2) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 6), paperMat(0xdfd2bc));
      pad.position.set(fx, fy, fz);
      forest.add(pad);
    } else {
      const fl = buildWildflower(0.32, i % 2 ? 0xf6a8b4 : 0xf8dc72, 0xfff4b0, 0x74aa70);
      fl.position.set(fx, fy, fz);
      forest.add(fl);
    }
  });
  root.add(tagInteractive(forest, 'garden'));

  return {
    root,
    animRefs: {
      onTick(t) {
        campFlame.update(t);
        moon.rotation.z = -0.35 + Math.sin(t * 0.9) * 0.08;
      }
    }
  };
}

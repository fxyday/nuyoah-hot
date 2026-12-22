// ============================================================
// CAKES BUILDER B (No.18 – No.34) · 1:1 真实烘焙级 3D 蛋糕精雕模块
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  createButtercreamMaterial,
  createLayeredSideMaterial,
  createCrepeStackMaterials,
  createBasqueMaterials,
  createFruitCutTexture
} from './bakeryTextures.js';
import {
  sMat,
  addPipedRosette,
  addPipedRosetteRing,
  addShellBorder,
  addGanacheDripSkirt,
  addStrawberryWhole,
  addStrawberryHalf,
  addCherry,
  addMangoCube,
  addMangoSlice,
  addShineMuscatHalf,
  addBlueberry,
  addRaspberry,
  addFigWedge,
  addCitrusSlice,
  addChocolateCurl,
  addCrumbleRim,
  addMochiBall,
  addHazelnut,
  addFerreroPraline,
  addLambethSwags,
  addLongevityPeach,
  addEdibleRose,
  addMintLeaf,
  addRosemarySprig,
  addGoldLeafFlake,
  addPaperMountingTabs
} from './bakeryGarnishes.js';

function makeCylinderCake(grp, r, h, sideMat, topMat, botMat = null) {
  const geo = new THREE.CylinderGeometry(r, r * 1.008, h, 48);
  const m = new THREE.Mesh(geo, [sideMat, topMat, botMat || topMat]);
  m.position.y = h * 0.5;
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  addPaperMountingTabs(grp, r);
  return m;
}

function buildBasqueFlavor(grp, R, H, flavor) {
  const { topMat, parchmentMat, bodyMat } = createBasqueMaterials(flavor);
  const bR = R * 0.90;
  const bH = H * 0.88;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(bR * 0.96, bR * 0.94, bH, 42), [bodyMat, topMat, bodyMat]);
  body.position.y = bH * 0.5;
  body.castShadow = true;
  grp.add(body);

  const geo = new THREE.CylinderGeometry(bR * 1.07, bR * 1.00, bH + 0.14, 56, 6, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const a = Math.atan2(vz, vx);
    const hNorm = (vy + (bH + 0.14) / 2) / (bH + 0.14);
    const pleat = Math.sin(a * 16) * 0.036 * (0.4 + hNorm * 0.9) + Math.cos(a * 9) * 0.018 * hNorm;
    const rCur = Math.hypot(vx, vz) + pleat;
    pos.setX(i, Math.cos(a) * rCur);
    pos.setZ(i, Math.sin(a) * rCur);
    if (hNorm > 0.92) pos.setY(i, vy + Math.sin(a * 11) * 0.022);
  }
  geo.computeVertexNormals();
  const wrap = new THREE.Mesh(geo, parchmentMat);
  wrap.position.y = (bH + 0.14) * 0.5;
  wrap.castShadow = true;
  grp.add(wrap);
  addPaperMountingTabs(grp, bR * 1.02);
  return bH;
}

export function buildCakeB(id) {
  const g = new THREE.Group();
  const R = 0.84;
  const H = 0.68;

  switch (id) {
    // 18. 复古韩式奶油樱桃裱花蛋糕（女生生日预订王）
    case 'c18_korean_lambeth': {
      const side = createButtercreamMaterial('#FAF3E6', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FAF3E6', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFAF3E6, 0.72);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFAF3E6, 1.05);
      addLambethSwags(g, R, H, 8, 0xFAF3E6, 0xE7B0BE);
      // 8 bright glossy maraschino stemmed cherries on top rosettes + tiny pearl sugar beads
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addCherry(g, Math.cos(a) * R * 0.62, H + 0.01, Math.sin(a) * R * 0.62, 1.15, false);
      }
      const pearlMat = sMat(0xFFFDF8, { roughness: 0.16, metalness: 0.18 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), pearlMat);
        p.position.set(Math.cos(a) * R * 0.42, H + 0.016, Math.sin(a) * R * 0.42);
        g.add(p);
      }
      return g;
    }

    // 19. 经典杨枝甘露西柚芒果蛋糕
    case 'c19_mango_pomelo': {
      const side = createButtercreamMaterial('#FAF0C8', { roughness: 0.48 });
      const top = createButtercreamMaterial('#FAF0C8', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      // Overlapping thin fresh golden mango slices ringing lower half
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        addMangoSlice(g, Math.cos(a) * (R + 0.018), 0.19, Math.sin(a) * (R + 0.018), 1.15, -a + Math.PI / 2);
      }
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF6, 1.02);
      // Mango cubes, ruby pomelo wedges, coconut jelly cubes & glistening sago pearls
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.38, H + 0.065, Math.sin(a) * 0.38, 0.17, 0.1, a, 0.08);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        addCitrusSlice(g, Math.cos(a) * 0.38, H + 0.05, Math.sin(a) * 0.38, 1.12, a, true);
      }
      const cocoMat = sMat(0xFFFFFF, { roughness: 0.16, transparent: true, opacity: 0.92 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.9;
        const cb = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.095, 0.105), cocoMat);
        cb.position.set(Math.cos(a) * 0.18, H + 0.06, Math.sin(a) * 0.18);
        cb.rotation.y = a;
        g.add(cb);
      }
      const sagoMat = sMat(0xFFF6DC, { roughness: 0.10, transparent: true, opacity: 0.72 });
      for (let i = 0; i < 28; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 28) * 0.45;
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), sagoMat);
        s.position.set(Math.cos(a) * d, H + 0.042, Math.sin(a) * d);
        g.add(s);
      }
      addMintLeaf(g, -0.04, H + 0.14, -0.06, 1.1, 0.4);
      return g;
    }

    // 20. 新中式鲜果寿桃低糖蛋糕（送长辈必点销冠）
    case 'c20_longevity_peach': {
      const side = createButtercreamMaterial('#FFFBF2', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FFFBF2', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFFFBF2, 0.72);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFBF2, 1.02);
      // 3 sculpted soft blush-pink longevity peaches in center (bold & auspicious!)
      addLongevityPeach(g, -0.22, H, 0.06, 1.26, 0.35);
      addLongevityPeach(g, 0.22, H, 0.10, 1.26, -0.45);
      addLongevityPeach(g, 0.0, H + 0.01, -0.22, 1.32, 0.08);
      // Fresh strawberries, Shine Muscat grapes, orange slices & gold leaf
      addStrawberryHalf(g, -0.02, H, 0.40, 1.26, 0.1);
      addStrawberryHalf(g, -0.46, H, -0.18, 1.18, 1.2);
      addStrawberryHalf(g, 0.44, H, -0.12, 1.18, -1.1);
      addShineMuscatHalf(g, -0.36, H + 0.06, 0.26, 1.22, 0.5);
      addShineMuscatHalf(g, 0.36, H + 0.06, 0.24, 1.22, -0.5);
      addCitrusSlice(g, -0.36, H + 0.05, -0.32, 0.95, 0.8, false);
      addCitrusSlice(g, 0.36, H + 0.05, -0.30, 0.95, -0.8, false);
      addGoldLeafFlake(g, 0.14, H + 0.14, 0.24, 1.15);
      return g;
    }

    // 21. 宇治抹茶千层蛋糕（Lady M / 山姆同款）
    case 'c21_matcha_crepe': {
      const { sideMat } = createCrepeStackMaterials('#7FA256', '#EBF2D8', '#52732E', 18);
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.78 });
      makeCylinderCake(g, R, H * 0.94, sideMat, top);
      addPipedRosetteRing(g, R * 0.80, H * 0.94, 12, 0xEFF5DF, 0.86);
      addMintLeaf(g, 0.06, H * 0.94 + 0.02, 0.02, 1.0, 0.6);
      addMintLeaf(g, -0.06, H * 0.94 + 0.02, -0.03, 0.92, 2.8);
      return g;
    }

    // 22. 红颜草莓千层蛋糕
    case 'c22_berry_crepe': {
      const { sideMat, topMat } = createCrepeStackMaterials('#F0D8A6', '#FFF4F2', '#C98F54', 15);
      makeCylinderCake(g, R, H * 0.96, sideMat, topMat);
      const yT = H * 0.96;
      addPipedRosetteRing(g, R * 0.82, yT, 14, 0xFFFDF8, 1.02);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addStrawberryHalf(g, Math.cos(a) * 0.46, yT, Math.sin(a) * 0.46, 1.32, -a + Math.PI / 2);
      }
      addStrawberryWhole(g, 0, yT, 0.06, 1.36, 0.05, 0.4);
      addMintLeaf(g, 0.16, yT + 0.05, 0.14, 1.1, 0.6);
      return g;
    }

    // 23. 法式歌剧院巧克力方砖（Opera Cake）
    case 'c23_opera_square': {
      const w = 1.44, d = 1.18, h = 0.56;
      const side = createLayeredSideMaterial({ spongeHex: '#DFBA82', creamHex: '#4C2819', fruitType: 'none', layers: 4, nakedAmount: 0 });
      const glaze = sMat(0x3B1D12, { roughness: 0.08, metalness: 0.16 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, glaze, side, side, side]);
      box.position.y = h * 0.5;
      box.castShadow = true;
      box.receiveShadow = true;
      g.add(box);
      addPaperMountingTabs(g, 0.82);
      // Delicate golden pastry filigree lines & edible gold leaf centerpiece
      const goldMat = sMat(0xE8C262, { roughness: 0.22, metalness: 0.82 });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.006, 0.016), goldMat);
      frame.position.set(0, h + 0.005, d * 0.36);
      const frame2 = frame.clone();
      frame2.position.z = -d * 0.36;
      g.add(frame, frame2);
      addGoldLeafFlake(g, 0, h + 0.012, 0, 2.2);
      addGoldLeafFlake(g, 0.18, h + 0.012, 0.08, 1.3);
      addGoldLeafFlake(g, -0.18, h + 0.012, -0.07, 1.1);
      return g;
    }

    // 24. 玫瑰荔枝树莓奶油蛋糕（Ispahan）
    case 'c24_ispahan_rose': {
      const side = createButtercreamMaterial('#FCE4EA', { style: 'ombre', topHex: '#F9D6E0', accentHex: '#FFF6F8', roughness: 0.46 });
      const top = createButtercreamMaterial('#FCE6EC', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.82, H, 16, 0xFCE8EE, 1.0);
      // Sculpted pink edible roses + ruby raspberries + translucent white lychee spheres
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.3;
        addEdibleRose(g, Math.cos(a) * 0.38, H + 0.02, Math.sin(a) * 0.38, 0xEC829E, 1.48);
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addRaspberry(g, Math.cos(a) * 0.56, H, Math.sin(a) * 0.56, 1.24);
      }
      const lycheeMat = sMat(0xFFFDF8, { roughness: 0.16, transparent: true, opacity: 0.90 });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const ly = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), lycheeMat);
        ly.position.set(Math.cos(a) * 0.18, H + 0.075, Math.sin(a) * 0.18);
        g.add(ly);
      }
      return g;
    }

    // 25. 白桃乌龙鲜果奶油蛋糕
    case 'c25_white_peach': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D8B4', creamHex: '#FDF0EE', fruitType: 'peach', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FDECEB', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFF7F5, 1.0);
      // Fresh rosy-white sliced peach wedges arranged in a bloom
      const peachMat = sMat(0xF9C6C2, { roughness: 0.24 });
      const skinMat = sMat(0xEE8494, { roughness: 0.28 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const sl = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10, 0, Math.PI), i % 2 === 0 ? peachMat : skinMat);
        sl.scale.set(1.25, 0.72, 0.35);
        sl.position.set(Math.cos(a) * 0.38, H + 0.06, Math.sin(a) * 0.38);
        sl.rotation.set(0.35, -a + Math.PI / 2, 0.2);
        sl.castShadow = true;
        g.add(sl);
      }
      // Amber oolong tea jelly cubes in center
      const teaMat = sMat(0xC97E34, { roughness: 0.10, transparent: true, opacity: 0.82 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const j = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.082, 0.088), teaMat);
        j.position.set(Math.cos(a) * 0.16, H + 0.05, Math.sin(a) * 0.16);
        j.rotation.y = a;
        g.add(j);
      }
      addMintLeaf(g, 0, H + 0.10, 0, 1.1, 0.4);
      return g;
    }

    // 26. 海盐焦糖饼干奶油蛋糕（Lotus Biscoff）
    case 'c26_biscoff_lotus': {
      const side = createButtercreamMaterial('#EED8BA', { style: 'flecked', accentHex: '#9C5B24', roughness: 0.50 });
      const top = createButtercreamMaterial('#C27430', { roughness: 0.22 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.20, [0xB66C2C, 0xCE8844, 0x8F4E1C], 150);
      addGanacheDripSkirt(g, R, H, 0.32, 0xB86624, { roughness: 0.16, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 14, 0xF5E5CC, 1.0);
      // 7 crisp rectangular caramelized cinnamon biscuits tucked around top
      const bisMat = sMat(0xB5682A, { roughness: 0.62 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.13, 0.024), bisMat);
        b.position.set(Math.cos(a) * 0.54, H + 0.11, Math.sin(a) * 0.54);
        b.rotation.set(0.24, -a + Math.PI / 2, 0.12);
        b.castShadow = true;
        g.add(b);
      }
      return g;
    }

    // 27. 费列罗黑巧榛子脆皮蛋糕（全新替换爆款！）
    case 'c27_ferrero_hazelnut': {
      const side = createButtercreamMaterial('#6D402C', { roughness: 0.44 });
      const top = createButtercreamMaterial('#5A3120', { roughness: 0.24 });
      makeCylinderCake(g, R, H, side, top);
      // Crunchy chopped roasted hazelnut & golden feuilletine lower shell
      addCrumbleRim(g, R, 0.02, 0.26, [0xC99654, 0x9C6534, 0xE2BA78, 0x5E341E], 210);
      // Warm milk-dark chocolate ganache drip skirt
      addGanacheDripSkirt(g, R, H, 0.36, 0x4B2616, { roughness: 0.12, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xB88B68, 1.04);
      // 7 Ferrero Rocher crunchy hazelnut praline truffles in gold cups + roasted hazelnuts + 24k gold leaf
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addFerreroPraline(g, Math.cos(a) * 0.48, H + 0.02, Math.sin(a) * 0.48, 1.08);
        const a2 = a + Math.PI / 6;
        addHazelnut(g, Math.cos(a2) * 0.56, H + 0.04, Math.sin(a2) * 0.56, 1.2, true);
      }
      addFerreroPraline(g, 0, H + 0.03, 0.10, 1.15);
      addGoldLeafFlake(g, 0.02, H + 0.24, 0.12, 1.35);
      addGoldLeafFlake(g, -0.38, H + 0.18, 0.28, 1.05);
      return g;
    }

    // 28. 草莓拿破仑千层酥蛋糕
    case 'c28_napoleon': {
      const w = 1.46, d = 1.18;
      const puffMat = createButtercreamMaterial('#D9A050', { style: 'flecked', accentHex: '#9A6020', roughness: 0.68 });
      const custMat = createButtercreamMaterial('#FFF6D8', { roughness: 0.42 });
      // 3 crisp golden puff-pastry slabs sandwiching 2 thick vanilla custard & strawberry layers
      [0.08, 0.32, 0.56].forEach(yy => {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.085, d), puffMat);
        slab.position.y = yy;
        slab.castShadow = true;
        g.add(slab);
      });
      [0.20, 0.44].forEach(yy => {
        const fill = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.15, d * 0.94), custMat);
        fill.position.y = yy;
        g.add(fill);
        // Piped cream bulbs along sides
        for (let i = -3; i <= 3; i++) {
          addPipedRosette(g, i * 0.20, yy - 0.05, d * 0.48, 0xFFF8E2, 0.72);
          addPipedRosette(g, i * 0.20, yy - 0.05, -d * 0.48, 0xFFF8E2, 0.72);
        }
      });
      addPaperMountingTabs(g, 0.80);
      // Top powdered sugar + piped custard swirls + fresh strawberries
      for (let ix = -2; ix <= 2; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          if ((ix + iz) % 2 === 0) addStrawberryHalf(g, ix * 0.24, 0.60, iz * 0.30, 1.1, ix * 0.4);
          else addPipedRosette(g, ix * 0.24, 0.60, iz * 0.30, 0xFFFBF0, 0.92);
        }
      }
      return g;
    }

    // 29. 炙烤柠檬蛋白霜蛋糕
    case 'c29_lemon_meringue': {
      const side = createButtercreamMaterial('#F8ECAE', { roughness: 0.46 });
      const top = createButtercreamMaterial('#F6DA52', { roughness: 0.24 });
      makeCylinderCake(g, R, H, side, top);
      addGanacheDripSkirt(g, R, H, 0.26, 0xF5D242, { roughness: 0.18, count: 18 });
      // Torched meringue peaks (white base with warm toasted golden tips!)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        addPipedRosette(g, Math.cos(a) * R * 0.74, H + 0.02, Math.sin(a) * R * 0.74, 0xFFFDF8, 1.25);
        // Toasted caramel-kissed tip cap
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), sMat(0xCE8E3E, { roughness: 0.45 }));
        tip.position.set(Math.cos(a) * R * 0.74, H + 0.18, Math.sin(a) * R * 0.74);
        g.add(tip);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        addCitrusSlice(g, Math.cos(a) * 0.32, H + 0.06, Math.sin(a) * 0.32, 1.05, a, false);
      }
      addMintLeaf(g, 0.04, H + 0.06, 0.06, 1.15, 0.5);
      return g;
    }

    // 30. 纽约蓝莓重乳酪芝士蛋糕
    case 'c30_blueberry_chz': {
      const side = createButtercreamMaterial('#FAF0D6', { biscuitBaseHex: '#C28E4E', roughness: 0.44 });
      const top = createButtercreamMaterial('#4D2B6E', { roughness: 0.14 });
      makeCylinderCake(g, R, H * 0.90, side, top);
      const yT = H * 0.90;
      addGanacheDripSkirt(g, R, yT, 0.22, 0x4E2A70, { roughness: 0.12, count: 18 });
      addPipedRosetteRing(g, R * 0.80, yT + 0.02, 14, 0xFFFDF7, 0.92);
      for (let i = 0; i < 14; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 14) * 0.50;
        addBlueberry(g, Math.cos(a) * d, yT + 0.025, Math.sin(a) * d, 1.22);
      }
      addMintLeaf(g, 0, yT + 0.10, 0, 1.1, 0.7);
      return g;
    }

    // 31. 宇治抹茶草莓雪媚娘（全新替换爆款！）
    case 'c31_matcha_daifuku': {
      const side = createLayeredSideMaterial({ spongeHex: '#7A9F4E', creamHex: '#F7FBF0', fruitType: 'strawberry', layers: 3, nakedAmount: 0.52 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.72 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF8, 1.04);
      // Alternating plump glossy red strawberries & powdery white Japanese mochi daifuku balls!
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i % 2 === 0) addStrawberryWhole(g, Math.cos(a) * 0.46, H, Math.sin(a) * 0.46, 1.28, 0.22, -a);
        else addStrawberryHalf(g, Math.cos(a) * 0.46, H, Math.sin(a) * 0.46, 1.26, -a + Math.PI / 2, 0.24);
        const a2 = a + Math.PI / 6;
        addMochiBall(g, Math.cos(a2) * 0.46, H, Math.sin(a2) * 0.46, 0.118, 0xFDFBF5);
      }
      addStrawberryWhole(g, 0, H + 0.02, 0.10, 1.32, 0.12, 0.3);
      addMintLeaf(g, 0.18, H + 0.06, 0.16, 1.15, 0.5);
      addMintLeaf(g, -0.18, H + 0.06, 0.08, 1.08, 2.6);
      return g;
    }

    // 32. 浓巧流心巴斯克芝士
    case 'c32_choco_basque': {
      const bH = buildBasqueFlavor(g, R, H, 'choco');
      addPipedRosette(g, 0, bH, 0, 0x9C7560, 2.0);
      addCherry(g, 0.08, bH + 0.10, 0.06, 1.15, true);
      addChocolateCurl(g, -0.12, bH + 0.12, -0.04, 0.72, 0.5, 0.6, 0.3);
      addGoldLeafFlake(g, 0, bH + 0.22, 0, 1.2);
      return g;
    }

    // 33. 伯爵红茶无花果奶油蛋糕
    case 'c33_earlgrey_fig': {
      const side = createButtercreamMaterial('#EFE2D2', { style: 'earlgrey', accentHex: '#6E523A', roughness: 0.50 });
      const top = createButtercreamMaterial('#EFE2D2', { style: 'earlgrey', accentHex: '#6E523A', roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xF5EAE0, 0.96);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addFigWedge(g, Math.cos(a) * 0.38, H, Math.sin(a) * 0.38, 1.22, -a + Math.PI / 2);
      }
      addFigWedge(g, 0, H + 0.02, 0, 1.28, 0.4);
      addRosemarySprig(g, 0.24, H + 0.04, -0.22, 1.05, 0.8);
      addGoldLeafFlake(g, -0.14, H + 0.15, 0.12, 1.1);
      return g;
    }

    // 34. 香橙黑巧慕斯蛋糕
    case 'c34_orange_choco': {
      const side = createButtercreamMaterial('#4E2A1C', { roughness: 0.24 });
      const top = createButtercreamMaterial('#3E1F14', { roughness: 0.14 });
      makeCylinderCake(g, R, H * 0.94, side, top);
      const yT = H * 0.94;
      addGanacheDripSkirt(g, R, yT, 0.30, 0x35190F, { roughness: 0.10, count: 18 });
      // Candied bright orange slices arranged elegantly on top
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addCitrusSlice(g, Math.cos(a) * 0.44, yT + 0.05, Math.sin(a) * 0.44, 1.24, a, false);
      }
      addPipedRosetteRing(g, R * 0.78, yT + 0.02, 12, 0x6D3E2B, 0.98);
      addChocolateCurl(g, 0, yT + 0.09, 0.08, 1.0, 0.3, 0.8, 0.2, 0x5A3222);
      addRosemarySprig(g, -0.15, yT + 0.05, 0.14, 0.95, 1.5);
      return g;
    }

    default:
      return null;
  }
}

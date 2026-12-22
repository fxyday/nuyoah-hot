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
  makeArtisanCakeBody,
  addPipedRosette,
  addPipedRosetteRing,
  addTorchedMeringuePeak,
  addShellBorder,
  addGanacheDripSkirt,
  addStrawberryWhole,
  addStrawberryHalf,
  addStrawberrySideSlice,
  addCherry,
  addMangoCube,
  addMangoSlice,
  addMangoPetalSkirt,
  addPomeloPulpCluster,
  addSagoPearls,
  addShineMuscatHalf,
  addShineMuscatWhole,
  addBlueberry,
  addRaspberry,
  addFigWedge,
  addPeachSlice,
  addCaramelBiscuit,
  addCitrusSlice,
  addChocolateCurl,
  addCrumbleRim,
  addMochiBall,
  addHazelnut,
  addFerreroPraline,
  addLambethSwags,
  addLongevityPeach,
  addEdibleRose,
  addPeeledLychee,
  addMintLeaf,
  addRosemarySprig,
  addGoldLeafFlake,
  addPaperMountingTabs
} from './bakeryGarnishes.js';

function makeCylinderCake(grp, r, h, sideMat, topMat, opts = {}) {
  return makeArtisanCakeBody(grp, r, h, sideMat, topMat, opts);
}

function buildBasqueFlavor(grp, R, H, flavor) {
  const { topMat, parchmentMat, bodyMat } = createBasqueMaterials(flavor);
  const bR = R * 0.90;
  const bH = H * 0.90;
  // Slightly concave caramelized baked Basque cheesecake top dome!
  const bodyGeo = new THREE.CylinderGeometry(bR * 0.96, bR * 0.94, bH, 48, 8);
  const bPos = bodyGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const vx = bPos.getX(i), vy = bPos.getY(i), vz = bPos.getZ(i);
    if (vy > bH * 0.45) {
      const rr = Math.hypot(vx, vz) / (bR * 0.96);
      // Soft risen toasted rim + slight sunken molten center
      const dip = -0.05 * (1 - rr * rr) + 0.015 * Math.sin(Math.atan2(vz, vx) * 5) * rr;
      bPos.setY(i, vy + dip);
    }
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, [bodyMat, topMat, bodyMat]);
  body.position.y = bH * 0.5;
  body.castShadow = true;
  grp.add(body);

  // Lower, organically crumpled parchment collar so the rich caramelized Basque top shines clearly!
  const wrapH = bH + 0.06;
  const geo = new THREE.CylinderGeometry(bR * 1.05, bR * 0.99, wrapH, 60, 8, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const a = Math.atan2(vz, vx);
    const hNorm = (vy + wrapH / 2) / wrapH;
    const pleat = Math.sin(a * 14) * 0.032 * (0.35 + hNorm * 0.85) + Math.cos(a * 9) * 0.018 * hNorm;
    const rCur = Math.hypot(vx, vz) + pleat;
    pos.setX(i, Math.cos(a) * rCur);
    pos.setZ(i, Math.sin(a) * rCur);
    if (hNorm > 0.88) pos.setY(i, vy + Math.sin(a * 11) * 0.025 + Math.cos(a * 5) * 0.014);
  }
  geo.computeVertexNormals();
  const wrap = new THREE.Mesh(geo, parchmentMat);
  wrap.position.y = wrapH * 0.5;
  wrap.castShadow = true;
  grp.add(wrap);
  addPaperMountingTabs(grp, bR * 1.02);
  return bH - 0.02;
}

export function buildCakeB(id) {
  const g = new THREE.Group();
  const R = 0.84;
  const H = 0.68;

  switch (id) {
    // 18. 复古韩式奶油樱桃裱花蛋糕（饱满立体底部花边 + 珍珠串花环 + 垂坠花结 + 亮红车厘子！）
    case 'c18_korean_lambeth': {
      const side = createButtercreamMaterial('#FAF3E6', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FAF3E6', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted', waveAmp: 0.005 });
      addShellBorder(g, R, 0.02, 28, 0xFAF3E6, 0.88);
      addPipedRosetteRing(g, R * 0.84, H, 18, 0xFAF3E6, 1.04);
      addLambethSwags(g, R, H, 8, 0xFAF3E6, 0xE7B0BE);
      // 8 bright glossy maraschino stemmed cherries perched proudly on top rosettes + tiny pearl sugar beads
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addCherry(g, Math.cos(a) * R * 0.62, H + 0.02, Math.sin(a) * R * 0.62, 1.24, false);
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

    // 19. 经典杨枝甘露西柚芒果蛋糕（重叠莲瓣芒果裙边 + 真实红柚粒 + 晶莹西米 + 手切鲜芒！）
    case 'c19_mango_pomelo': {
      const side = createButtercreamMaterial('#FAF0C8', { roughness: 0.48 });
      const top = createButtercreamMaterial('#FAF0C8', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted', waveAmp: 0.007 });
      // 28 tightly overlapping solid notch-free curved golden mango petals wrapping smoothly around entire foot!
      addMangoPetalSkirt(g, R, 0.21, 28);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF6, 1.04);
      // 16 irregular knife-cut fibrous golden mango chunks piled naturally
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.42, H + 0.055, Math.sin(a) * 0.42, 0.152, 0.14, a, 0.10);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.35;
        addMangoCube(g, Math.cos(a) * 0.20, H + 0.115, Math.sin(a) * 0.20, 0.145, -0.12, a, 0.12);
      }
      // 6 juicy translucent ruby-pink pomelo citrus pulp sac clusters (ZERO flat printed semi-circles!)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.28;
        addPomeloPulpCluster(g, Math.cos(a) * 0.34, H + 0.08, Math.sin(a) * 0.34, 1.25);
      }
      // Glistening translucent tapioca sago pearls (ZERO sharp white Lego cubes!)
      addSagoPearls(g, H + 0.03, 0.48, 48);
      addMintLeaf(g, -0.04, H + 0.16, -0.04, 1.15, 0.4);
      addMintLeaf(g, 0.08, H + 0.15, 0.06, 1.05, 2.6);
      return g;
    }

    // 20. 新中式鲜果寿桃低糖蛋糕（饱满立体底部花边 + 3颗粉红寿桃 + 丰盛鲜橙青提草莓环！）
    case 'c20_longevity_peach': {
      const side = createButtercreamMaterial('#FFFBF2', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FFFBF2', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted', waveAmp: 0.006 });
      addShellBorder(g, R, 0.02, 28, 0xFFFBF2, 0.88);
      addPipedRosetteRing(g, R * 0.83, H, 18, 0xFFFBF2, 1.04);
      addLongevityPeach(g, -0.22, H, 0.08, 1.28, 0.35);
      addLongevityPeach(g, 0.22, H, 0.10, 1.28, -0.45);
      addLongevityPeach(g, 0.0, H + 0.02, -0.22, 1.34, 0.08);
      // Abundant festive fruit medley encircling the 3 longevity peaches (matches Image 6 Left 1:1!)
      addStrawberryWhole(g, -0.02, H, 0.44, 1.22, 0.32, 0.1);
      addStrawberryWhole(g, -0.46, H, -0.16, 1.18, 0.35, 1.2);
      addStrawberryWhole(g, 0.46, H, -0.14, 1.18, 0.34, -1.1);
      addCitrusSlice(g, -0.34, H + 0.07, -0.34, 1.08, 0.8, false);
      addCitrusSlice(g, 0.36, H + 0.07, -0.32, 1.08, -0.8, false);
      addShineMuscatWhole(g, -0.32, H + 0.01, 0.32, 1.18, 0.5);
      addShineMuscatWhole(g, 0.32, H + 0.01, 0.30, 1.18, -0.5);
      addShineMuscatWhole(g, -0.48, H + 0.01, 0.12, 1.14, 0.8);
      addShineMuscatWhole(g, 0.48, H + 0.01, 0.12, 1.14, -0.8);
      addGoldLeafFlake(g, 0.14, H + 0.16, 0.24, 1.2);
      return g;
    }

    // 21. 宇治抹茶千层蛋糕（真实 16 层 3D 波浪褶皱抹茶班戟皮！）
    case 'c21_matcha_crepe': {
      const { sideMat } = createCrepeStackMaterials('#7FA256', '#EBF2D8', '#52732E', 16);
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.82 });
      makeCylinderCake(g, R, H * 0.94, sideMat, top, { kind: 'crepe', layers: 16, crepeCol: 0x7A9B52, creamCol: 0xE6EED0 });
      addPipedRosetteRing(g, R * 0.80, H * 0.94, 14, 0xEFF5DF, 0.96);
      addMintLeaf(g, 0.06, H * 0.94 + 0.03, 0.02, 1.08, 0.6);
      addMintLeaf(g, -0.06, H * 0.94 + 0.03, -0.03, 0.96, 2.8);
      return g;
    }

    // 22. 红颜草莓千层蛋糕（真实 16 层 3D 波浪褶皱千层皮 + 全整颗饱满草莓簇拥！）
    case 'c22_berry_crepe': {
      const { sideMat, topMat } = createCrepeStackMaterials('#F0D8A6', '#FFF4F2', '#C98F54', 16);
      makeCylinderCake(g, R, H * 0.96, sideMat, topMat, { kind: 'crepe', layers: 16, crepeCol: 0xECD29C, creamCol: 0xFFF2EE });
      const yT = H * 0.96;
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFFDF8, 1.04);
      // Natural clustered dome of 15 WHOLE plump Hongyan strawberries (ZERO awkward half-berries!)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.46, yT, Math.sin(a) * 0.46, 1.22, 0.34 + (i % 2) * 0.10, -a);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.21, yT + 0.05, Math.sin(a) * 0.21, 1.18, 0.20, -a);
      }
      addStrawberryWhole(g, 0, yT + 0.09, 0.04, 1.26, 0.06, 0.4);
      addMintLeaf(g, 0.16, yT + 0.11, 0.16, 1.12, 0.6);
      addMintLeaf(g, -0.18, yT + 0.10, -0.10, 1.05, 2.6);
      return g;
    }

    // 23. 法式歌剧院巧克力方砖
    case 'c23_opera_square': {
      const w = 1.44, d = 1.18, h = 0.56;
      const side = createLayeredSideMaterial({ spongeHex: '#DFBA82', creamHex: '#5B3422', fruitType: 'none', layers: 4, nakedAmount: 0.04 });
      const glaze = sMat(0x4C2819, { roughness: 0.10, metalness: 0.10, clearcoat: 0.85 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, glaze, side, side, side]);
      box.position.y = h * 0.5;
      box.castShadow = true;
      box.receiveShadow = true;
      g.add(box);
      addPaperMountingTabs(g, 0.82);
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

    // 24. 玫瑰荔枝树莓奶油蛋糕（高立体多瓣花园玫瑰簇 + 晶莹去壳荔枝 + 丝绒树莓！）
    case 'c24_ispahan_rose': {
      const side = createButtercreamMaterial('#FCE4EA', { style: 'ombre', topHex: '#F9D6E0', accentHex: '#FFF6F8', roughness: 0.46 });
      const top = createButtercreamMaterial('#FCE6EC', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R, 0.02, 28, 0xFCE8EE, 0.86);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFCE8EE, 1.02);
      // Center bouquet of 4 cleanly separated lush multi-petal botanical French garden roses (ZERO tangling — matches cake-v2-24.jpg!)
      addEdibleRose(g, -0.18, H + 0.015, 0.19, 0xE67294, 1.34);
      addEdibleRose(g, 0.21, H + 0.015, 0.15, 0xEF8EA8, 1.28);
      addEdibleRose(g, -0.17, H + 0.015, -0.17, 0xF29BB2, 1.26);
      addEdibleRose(g, 0.18, H + 0.015, -0.18, 0xE26A8D, 1.22);
      // Outer garland alternating plump velvety ruby raspberries & dewy translucent peeled lychees!
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.15;
        addRaspberry(g, Math.cos(a) * 0.52, H, Math.sin(a) * 0.52, 1.28);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.68;
        addPeeledLychee(g, Math.cos(a) * 0.46, H, Math.sin(a) * 0.46, 1.16);
      }
      return g;
    }

    // 25. 白桃乌龙鲜果奶油蛋糕（丰盈粉晕白桃扇形叠瓣 + 晶莹琥珀乌龙茶冻！）
    case 'c25_white_peach': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D8B4', creamHex: '#FDF0EE', fruitType: 'peach', layers: 3, nakedAmount: 0.66 });
      const top = createButtercreamMaterial('#FDECEB', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFF7F5, 1.04);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addPeachSlice(g, Math.cos(a) * 0.45, H + 0.06, Math.sin(a) * 0.45, 1.38, -a + Math.PI / 2, 0.30);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.35;
        addPeachSlice(g, Math.cos(a) * 0.23, H + 0.11, Math.sin(a) * 0.23, 1.24, -a + Math.PI / 2, 0.24);
      }
      const teaMat = sMat(0xC97E34, { roughness: 0.12, clearcoat: 0.92, transparent: true, opacity: 0.82 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        const j = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), teaMat);
        j.scale.set(1.18, 0.70, 1.02);
        j.position.set(Math.cos(a) * 0.16, H + 0.10, Math.sin(a) * 0.16);
        g.add(j);
      }
      addMintLeaf(g, 0.05, H + 0.155, 0.06, 1.18, 0.4);
      addMintLeaf(g, -0.06, H + 0.15, -0.04, 1.08, 2.8);
      return g;
    }

    // 26. 海盐肉桂焦糖饼干奶油蛋糕
    case 'c26_biscoff_lotus': {
      const side = createButtercreamMaterial('#EED8BA', { style: 'flecked', accentHex: '#9C5B24', roughness: 0.50 });
      const top = createButtercreamMaterial('#C47934', { roughness: 0.22 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.24, [0xB66C2C, 0xCE8844, 0x8F4E1C], 185);
      addGanacheDripSkirt(g, R, H, 0.32, 0xC07228, { roughness: 0.15, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 14, 0xF5E5CC, 1.04);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addCaramelBiscuit(g, Math.cos(a) * 0.54, H + 0.115, Math.sin(a) * 0.54, 1.08, -a + Math.PI / 2, -0.24);
      }
      return g;
    }

    // 27. 黑巧榛子脆皮金球蛋糕
    case 'c27_ferrero_hazelnut': {
      const side = createButtercreamMaterial('#6D402C', { roughness: 0.46 });
      const top = createButtercreamMaterial('#5C3422', { roughness: 0.24 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.28, [0xC99654, 0x9C6534, 0xE2BA78, 0x5E341E], 220);
      addGanacheDripSkirt(g, R, H, 0.34, 0x4E2918, { roughness: 0.14, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xB88B68, 1.04);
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

    // 28. 草莓拿破仑千层酥蛋糕（有机波浪起酥焦糖酥皮 + 全整颗饱满草莓 + 卡仕达泡芙！）
    case 'c28_napoleon': {
      const w = 1.44, d = 1.16;
      const puffMat1 = createButtercreamMaterial('#D9A04E', { style: 'flecked', accentHex: '#94581C', roughness: 0.68 });
      const puffMat2 = createButtercreamMaterial('#E6B56A', { style: 'flecked', accentHex: '#A66828', roughness: 0.64 });
      const custMat = createButtercreamMaterial('#FFF6D6', { roughness: 0.40 });
      // 3 organically blistered undulating laminated flaky puff-pastry tiers!
      [0.06, 0.30, 0.54].forEach((yy, ti) => {
        for (let lf = 0; lf < 3; lf++) {
          const fw = w * (1.0 - (lf === 1 ? 0.015 : 0)) + (lf === 2 ? 0.024 : 0);
          const fd = d * (1.0 - (lf === 1 ? 0.015 : 0)) + (lf === 2 ? 0.024 : 0);
          const fGeo = new THREE.BoxGeometry(fw, 0.028, fd, 16, 1, 14);
          const fPos = fGeo.attributes.position;
          for (let i = 0; i < fPos.count; i++) {
            const vx = fPos.getX(i), vy = fPos.getY(i), vz = fPos.getZ(i);
            const blister = Math.sin(vx * 11 + ti * 2 + lf) * 0.008 + Math.cos(vz * 13 - lf * 1.7) * 0.007;
            fPos.setY(i, vy + blister);
          }
          fGeo.computeVertexNormals();
          const flake = new THREE.Mesh(fGeo, lf % 2 === 0 ? puffMat1 : puffMat2);
          flake.position.set((lf - 1) * 0.008, yy + (lf - 1) * 0.026, (lf % 2 ? 0.006 : -0.006));
          flake.castShadow = true;
          flake.receiveShadow = true;
          g.add(flake);
        }
        if (ti === 2) {
          const sugar = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.94, 0.006, d * 0.94),
            sMat(0xFFFDF8, { roughness: 0.92, transparent: true, opacity: 0.44 })
          );
          sugar.position.y = yy + 0.048;
          g.add(sugar);
        }
      });
      // 2 lush vanilla diplomat custard layers + piped cream bulbs + nestled side strawberry peeks
      [0.18, 0.42].forEach(yy => {
        const fill = new THREE.Mesh(new THREE.BoxGeometry(w * 0.91, 0.145, d * 0.91), custMat);
        fill.position.y = yy;
        g.add(fill);
        for (let i = -3; i <= 3; i++) {
          const px = i * 0.20;
          if (Math.abs(i) % 2 === 1) {
            addStrawberrySideSlice(g, px, yy + 0.005, d * 0.47, 0, 0.72);
            addStrawberrySideSlice(g, px, yy + 0.005, -d * 0.47, Math.PI, 0.72);
          } else {
            addPipedRosette(g, px, yy - 0.055, d * 0.46, 0xFFF8E2, 0.84);
            addPipedRosette(g, px, yy - 0.055, -d * 0.46, 0xFFF8E2, 0.84);
          }
        }
        for (let i = -2; i <= 2; i++) {
          const pz = i * 0.22;
          if (Math.abs(i) % 2 === 1) {
            addStrawberrySideSlice(g, w * 0.47, yy + 0.005, pz, Math.PI / 2, 0.72);
            addStrawberrySideSlice(g, -w * 0.47, yy + 0.005, pz, -Math.PI / 2, 0.72);
          } else {
            addPipedRosette(g, w * 0.46, yy - 0.055, pz, 0xFFF8E2, 0.84);
            addPipedRosette(g, -w * 0.46, yy - 0.055, pz, 0xFFF8E2, 0.84);
          }
        }
      });
      addPaperMountingTabs(g, 0.80);
      // Generous top garnish: swirled vanilla custard rosettes + ALL WHOLE plump strawberries (ZERO awkward halves!)
      const yTop = 0.592;
      const topCoords = [
        [-0.48, -0.32], [-0.18, -0.30], [0.16, -0.32], [0.46, -0.28],
        [-0.46, 0.02], [-0.16, 0.04], [0.18, -0.02], [0.46, 0.04],
        [-0.44, 0.32], [-0.14, 0.30], [0.18, 0.32], [0.46, 0.30]
      ];
      topCoords.forEach(([tx, tz], idx) => {
        if (idx % 3 !== 1) addStrawberryWhole(g, tx, yTop, tz, 1.12, 0.24 + (idx % 3) * 0.08, idx * 0.9);
        else addPipedRosette(g, tx, yTop, tz, 0xFFFBF0, 1.04);
      });
      addMintLeaf(g, 0.14, yTop + 0.06, 0.16, 1.10, 0.5);
      addMintLeaf(g, -0.18, yTop + 0.06, 0.14, 1.04, 2.4);
      return g;
    }

    // 29. 炙烤柠檬蛋白霜蛋糕（高耸焦糖炙烤蛋白霜云冠 + 亮黄柠檬凝乳淋面 + 鲜柠檬片！）
    case 'c29_lemon_meringue': {
      const side = createButtercreamMaterial('#F8ECAE', { roughness: 0.46 });
      const top = createButtercreamMaterial('#F6DA52', { roughness: 0.18 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addGanacheDripSkirt(g, R, H, 0.28, 0xF5D242, { roughness: 0.14, count: 20 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        addTorchedMeringuePeak(g, Math.cos(a) * R * 0.78, H + 0.02, Math.sin(a) * R * 0.78, 1.32);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        addTorchedMeringuePeak(g, Math.cos(a) * 0.28, H + 0.03, Math.sin(a) * 0.28, 1.18);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addCitrusSlice(g, Math.cos(a) * 0.46, H + 0.09, Math.sin(a) * 0.46, 1.18, a, false);
      }
      addMintLeaf(g, 0.04, H + 0.12, 0.14, 1.22, 0.5);
      return g;
    }

    // 30. 纽约蓝莓重乳酪芝士蛋糕（深浆果蓝莓酱 + 真实消化饼干碎底 + 丰盈蓝莓堆！）
    case 'c30_blueberry_chz': {
      const side = createButtercreamMaterial('#FAF0D6', { biscuitBaseHex: '#C28E4E', wavy: false, roughness: 0.42 });
      const top = createButtercreamMaterial('#38224C', { wavy: false, roughness: 0.16 });
      makeCylinderCake(g, R, H * 0.90, side, top, { kind: 'smooth', biscuitBase: 0xC28E4E });
      const yT = H * 0.90;
      addGanacheDripSkirt(g, R, yT, 0.22, 0x3A234E, { roughness: 0.14, count: 18 });
      addPipedRosetteRing(g, R * 0.80, yT + 0.02, 14, 0xFFFDF7, 0.94);
      const bRings = [{ r: 0.52, n: 14, y: 0.02 }, { r: 0.31, n: 10, y: 0.065 }, { r: 0.14, n: 6, y: 0.10 }];
      bRings.forEach(rg => {
        for (let i = 0; i < rg.n; i++) {
          const a = (i / rg.n) * Math.PI * 2 + rg.r * 3;
          addBlueberry(g, Math.cos(a) * rg.r, yT + rg.y, Math.sin(a) * rg.r, 1.28);
        }
      });
      addBlueberry(g, 0, yT + 0.13, 0, 1.32);
      addMintLeaf(g, 0.14, yT + 0.14, 0.10, 1.12, 0.7);
      return g;
    }

    // 31. 宇治抹茶草莓雪媚娘（有机半裸抹茶 + 整颗饱满草莓与雪媚娘交替！）
    case 'c31_matcha_daifuku': {
      const side = createLayeredSideMaterial({ spongeHex: '#78984C', creamHex: '#F7FBF0', fruitType: 'strawberry', layers: 3, nakedAmount: 0.58 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.78 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF8, 1.04);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.46, H, Math.sin(a) * 0.46, 1.22, 0.28, -a);
        const a2 = a + Math.PI / 6;
        addMochiBall(g, Math.cos(a2) * 0.46, H, Math.sin(a2) * 0.46, 0.118, 0xFDFBF5);
      }
      addStrawberryWhole(g, 0, H + 0.02, 0.10, 1.26, 0.14, 0.3);
      addStrawberryWhole(g, -0.16, H + 0.01, -0.14, 1.18, 0.24, 1.8);
      addMintLeaf(g, 0.18, H + 0.06, 0.16, 1.15, 0.5);
      addMintLeaf(g, -0.18, H + 0.06, 0.08, 1.08, 2.6);
      return g;
    }

    // 32. 浓巧流心巴斯克芝士
    case 'c32_choco_basque': {
      const bH = buildBasqueFlavor(g, R, H, 'choco');
      addPipedRosette(g, 0, bH + 0.01, 0, 0x9C7560, 1.85);
      addCherry(g, 0.08, bH + 0.11, 0.06, 1.18, true);
      addChocolateCurl(g, -0.14, bH + 0.10, -0.04, 0.82, 0.5, 0.6, 0.3, 0x522D1E);
      addChocolateCurl(g, 0.16, bH + 0.08, -0.10, 0.72, 0.4, 2.1, -0.2, 0x623726);
      addGoldLeafFlake(g, 0, bH + 0.22, 0, 1.2);
      return g;
    }

    // 33. 伯爵红茶无花果奶油蛋糕（1:1 复刻设计图：细茶末伯爵奶茶抹面 + 同色茶奶油裱花 + 7瓣大块四分切红籽无花果正对镜头！）
    case 'c33_earlgrey_fig': {
      const side = createButtercreamMaterial('#DFD0BE', { style: 'earlgrey', accentHex: '#6A4E36', wavy: false, roughness: 0.54 });
      const top = createButtercreamMaterial('#DFD0BE', { style: 'earlgrey', accentHex: '#6A4E36', wavy: false, roughness: 0.50 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted', waveAmp: 0.0015 });
      // Matching warm Earl Grey milk-tea star-tip rosettes (18 tight plump rosettes — matches Image 2 Left!)
      addPipedRosetteRing(g, R * 0.83, H, 18, 0xDFCEBA, 1.02);
      // 7 generous dramatic overlapping fresh quartered ruby-seeded fig wedges angled so EVERY broad ruby cut face gleams toward camera (matches Image 2 Left 1:1!)
      const figLayout = [
        [-0.32,  0.16, 1.32, 2.55, 0.44],
        [-0.04,  0.34, 1.38, 3.12, 0.46],
        [ 0.30,  0.18, 1.34, 3.72, 0.44],
        [ 0.28, -0.18, 1.28, 4.35, 0.48],
        [-0.10, -0.26, 1.28, 3.20, 0.42],
        [-0.34, -0.10, 1.26, 2.15, 0.48],
        [ 0.04,  0.04, 1.38, 3.40, 0.36]
      ];
      figLayout.forEach(([fx, fz, sc, ry, lean], idx) => {
        addFigWedge(g, fx, H + (idx === 6 ? 0.042 : 0.004), fz, sc, ry, lean);
      });
      addRosemarySprig(g, 0.20, H + 0.09, 0.04, 1.32, 0.55);
      addRosemarySprig(g, -0.16, H + 0.08, -0.06, 1.15, 2.45);
      addGoldLeafFlake(g, 0.06, H + 0.20, 0.14, 1.2);
      return g;
    }

    // 34. 香橙黑巧慕斯蛋糕（丰盈重叠糖渍香橙片冠 + 黑巧卷花 + 迷迭香！）
    case 'c34_orange_choco': {
      const side = createButtercreamMaterial('#5A3322', { wavy: false, roughness: 0.26 });
      const top = createButtercreamMaterial('#492618', { wavy: false, roughness: 0.15 });
      makeCylinderCake(g, R, H * 0.94, side, top, { kind: 'smooth' });
      const yT = H * 0.94;
      addGanacheDripSkirt(g, R, yT, 0.30, 0x432114, { roughness: 0.12, count: 20 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addCitrusSlice(g, Math.cos(a) * 0.42, yT + 0.055, Math.sin(a) * 0.42, 1.32, a, false);
      }
      addPipedRosetteRing(g, R * 0.80, yT + 0.02, 14, 0x764632, 0.98);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.3;
        addChocolateCurl(g, Math.cos(a) * 0.18, yT + 0.09, Math.sin(a) * 0.18, 0.88, 0.35, a + 0.6, 0.2, 0x643826);
      }
      addRosemarySprig(g, -0.14, yT + 0.06, 0.14, 1.08, 1.5);
      return g;
    }

    default:
      return null;
  }
}

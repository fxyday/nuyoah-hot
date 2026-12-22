// ============================================================
// CAKES BUILDER A (No.01 – No.17) · 1:1 真实烘焙级 3D 蛋糕精雕模块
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
  addStrawberrySideSlice,
  addCherry,
  addMangoCube,
  addShineMuscatHalf,
  addShineMuscatWhole,
  addBlueberry,
  addRaspberry,
  addFigWedge,
  addChocolateCurl,
  addSandwichCookie,
  addLadyfingerRing,
  addCrumbleRim,
  addMochiBall,
  addTaroRibbons,
  addMontBlancStrands,
  addCandiedChestnut,
  addMintLeaf,
  addRosemarySprig,
  addJasmineFlower,
  addHazelnut,
  addCoffeeBean,
  addToastedCoconutChip,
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

export function buildCakeA(id) {
  const g = new THREE.Group();
  const R = 0.84;
  const H = 0.68;

  switch (id) {
    // 01. 经典黑森林樱桃巧克力蛋糕（1:1 复刻原 18 号标杆！）
    case 'c01_black_forest': {
      const side = createLayeredSideMaterial({ spongeHex: '#5A3323', creamHex: '#FFFBF2', fruitType: 'none', layers: 3, nakedAmount: 0.08 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cocoa_top'), roughness: 0.68 });
      const whiteCap = createButtercreamMaterial('#FFFBF2', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, whiteCap);
      // Center cocoa powder dusting disc
      const cocoaDisc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.56, R * 0.56, 0.008, 36), top);
      cocoaDisc.position.y = H + 0.004;
      g.add(cocoaDisc);
      // 16 fluted white whipped cream rosettes around top rim
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF7, 1.08);
      // 10 plump glossy dark stemmed cherries nestled inside rosette ring
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.15;
        addCherry(g, Math.cos(a) * R * 0.58, H, Math.sin(a) * R * 0.58, 1.24, true);
      }
      // 32 organic curved warm-cocoa chocolate shavings stuck around cake wall & center
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + (i % 2) * 0.05;
        const yy = 0.13 + ((i * 0.37) % 1) * (H - 0.22);
        addChocolateCurl(g, Math.cos(a) * (R + 0.025), yy, Math.sin(a) * (R + 0.025), 0.96 + (i % 3) * 0.15, (i % 3 - 1) * 0.45, -a + Math.PI / 2, (i % 2 ? 0.32 : -0.28), 0x522D1E);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addChocolateCurl(g, Math.cos(a) * 0.24, H + 0.028, Math.sin(a) * 0.24, 0.62, Math.PI / 2, a, 0.2, 0x563020);
      }
      return g;
    }

    // 02. 鲜草莓动物奶油蛋糕（鲜果奶油 · 人气款）
    case 'c02_strawberry': {
      const side = createLayeredSideMaterial({ spongeHex: '#ECCE8E', creamHex: '#FFFDF8', fruitType: 'none', layers: 3, nakedAmount: 0.45 });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top);
      // Real 3D protruding strawberry cross-section slices embedded in middle cream band!
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addStrawberrySideSlice(g, Math.cos(a) * (R + 0.008), H * 0.50, Math.sin(a) * (R + 0.008), -a + Math.PI / 2, 0.88);
      }
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF8, 1.06);
      // Lush abundant crown of whole & halved glossy red strawberries
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rx = Math.cos(a) * R * 0.50;
        const rz = Math.sin(a) * R * 0.50;
        if (i % 2 === 0) addStrawberryWhole(g, rx, H, rz, 1.32, 0.24, -a);
        else addStrawberryHalf(g, rx, H, rz, 1.28, -a + Math.PI / 2, 0.26);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.21, H + 0.03, Math.sin(a) * 0.21, 1.26, 0.14, -a);
      }
      addStrawberryWhole(g, 0, H + 0.06, 0.04, 1.34, 0.06, 0.4);
      addMintLeaf(g, 0.18, H + 0.08, 0.20, 1.15, 0.5);
      addMintLeaf(g, -0.20, H + 0.08, -0.10, 1.05, 2.4);
      return g;
    }

    // 03. 鲜芒果动物奶油蛋糕（台农鲜芒 · 经典款）
    case 'c03_mango': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D48C', creamHex: '#FFF9EC', fruitType: 'mango', layers: 3, nakedAmount: 0.48 });
      const top = createButtercreamMaterial('#FFF9EC', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, top);
      // Real 3D beveled mango dice peeking along the side cream layer!
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * (R - 0.025), H * 0.50, Math.sin(a) * (R - 0.025), 0.105, 0.05, -a, 0.08);
      }
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFBF0, 1.05);
      // Abundant glistening golden mound of freshly hand-diced ripe mango chunks (23 pieces!)
      const ring1 = 12, ring2 = 8;
      for (let i = 0; i < ring1; i++) {
        const a = (i / ring1) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.45, H + 0.06, Math.sin(a) * 0.45, 0.175, 0.18, a, 0.12);
      }
      for (let i = 0; i < ring2; i++) {
        const a = (i / ring2) * Math.PI * 2 + 0.25;
        addMangoCube(g, Math.cos(a) * 0.25, H + 0.145, Math.sin(a) * 0.25, 0.168, -0.14, a, 0.18);
      }
      addMangoCube(g, -0.06, H + 0.215, 0.06, 0.165, 0.12, 0.6, -0.08);
      addMangoCube(g, 0.08, H + 0.21, -0.04, 0.16, -0.08, 1.4, 0.1);
      addMangoCube(g, 0.0, H + 0.27, 0.02, 0.155, 0.06, 0.9, -0.04);
      addMintLeaf(g, 0.16, H + 0.29, 0.14, 1.2, 0.6);
      addMintLeaf(g, -0.17, H + 0.26, -0.10, 1.1, 2.8);
      return g;
    }

    // 04. 满杯车厘子黑巧流心蛋糕
    case 'c04_cherry_drip': {
      const side = createButtercreamMaterial('#5C3526', { roughness: 0.50 });
      const top = createButtercreamMaterial('#4D2A1D', { roughness: 0.30 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.14, [0x3E2016, 0x522D1F, 0x6A3D2C], 130);
      addGanacheDripSkirt(g, R, H, 0.36, 0x3C1D12, { roughness: 0.12, count: 22 });
      addPipedRosetteRing(g, R * 0.83, H + 0.02, 16, 0xB6907A, 1.05);
      // Densely piled glossy burgundy cherries
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addCherry(g, Math.cos(a) * 0.44, H + 0.02, Math.sin(a) * 0.44, 1.22, true);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        addCherry(g, Math.cos(a) * 0.19, H + 0.08, Math.sin(a) * 0.19, 1.2, true);
      }
      addCherry(g, 0, H + 0.13, 0, 1.24, true);
      addGoldLeafFlake(g, 0.32, H + 0.14, 0.25, 1.1);
      addGoldLeafFlake(g, -0.28, H + 0.15, -0.20, 0.9);
      return g;
    }

    // 05. 猫山王榴莲千层蛋糕（山姆复购王）
    case 'c05_durian_crepe': {
      const { sideMat, topMat } = createCrepeStackMaterials('#E8CF92', '#F8E8AA', '#B87A34', 15);
      makeCylinderCake(g, R, H * 0.96, sideMat, topMat);
      const yT = H * 0.96;
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFF9E6, 1.02);
      // Luscious golden Musang King durian flesh dome in center
      const durMat = createButtercreamMaterial('#F5DA6E', { style: 'smooth', roughness: 0.42, bumpScale: 0.032 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(R * 0.56, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), durMat);
      dome.scale.set(1, 0.48, 1);
      dome.position.y = yT - 0.02;
      dome.castShadow = true;
      g.add(dome);
      addMintLeaf(g, 0.06, yT + 0.12, 0.04, 1.15, 0.4);
      addMintLeaf(g, -0.07, yT + 0.12, -0.02, 1.05, 2.7);
      return g;
    }

    // 06. 海盐黑巧饼干咸奶油蛋糕
    case 'c06_oreo_seasalt': {
      const side = createButtercreamMaterial('#F6F1E7', { style: 'flecked', accentHex: '#2E201C', roughness: 0.50 });
      const top = createButtercreamMaterial('#F6F1E7', { style: 'flecked', accentHex: '#2E201C', roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.18, [0x3A2922, 0x4E3930, 0x2D201B], 150);
      addGanacheDripSkirt(g, R, H, 0.34, 0x3C2016, { roughness: 0.13, count: 22 });
      // Crisp bright sea-salt cream dome inside the dark drip edge so embossed cookies pop clearly!
      const creamBed = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.78, R * 0.80, 0.032, 40),
        createButtercreamMaterial('#FAF6EE', { style: 'flecked', accentHex: '#3B2822', roughness: 0.44 })
      );
      creamBed.position.y = H + 0.028;
      creamBed.receiveShadow = true;
      g.add(creamBed);
      addPipedRosetteRing(g, R * 0.79, H + 0.03, 16, 0xFFFDF8, 1.06);
      // 8 bold embossed dark-cocoa sandwich cookies with crisp white creme filling tucked around top
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSandwichCookie(g, Math.cos(a) * R * 0.58, H + 0.155, Math.sin(a) * R * 0.58, 1.18, -a + Math.PI / 2, -0.26);
      }
      // Fine cocoa cookie crumble sprinkle cluster in center
      for (let i = 0; i < 42; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 42) * 0.32;
        const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.020 + (i % 3) * 0.007, 0), sMat(0x36241E, { roughness: 0.78 }));
        c.position.set(Math.cos(a) * d, H + 0.048, Math.sin(a) * d);
        g.add(c);
      }
      return g;
    }

    // 07. 芋泥肉松麻薯奶油蛋糕
    case 'c07_taro_mochi': {
      const side = createButtercreamMaterial('#CBB2CF', { roughness: 0.54 });
      const top = createButtercreamMaterial('#D3BCD6', { roughness: 0.50 });
      makeCylinderCake(g, R, H, side, top);
      // Rich fluffy golden pork floss + roasted sesame & nori lower wrap
      addCrumbleRim(g, R, 0.02, 0.34, [0xD69A4C, 0xBC7E34, 0xE6B468, 0x324B2C], 240);
      // Wavy taro paste ribbons in center
      addTaroRibbons(g, H, 0.48, 0xB892C4);
      // Alternating plump white mochi balls & ivory cream rosettes
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addMochiBall(g, Math.cos(a) * R * 0.64, H, Math.sin(a) * R * 0.64, 0.125, 0xFAF6EE);
        const a2 = a + Math.PI / 8;
        addPipedRosette(g, Math.cos(a2) * R * 0.78, H, Math.sin(a2) * R * 0.78, 0xFFFBF0, 0.96);
      }
      return g;
    }

    // 08. 生椰拿铁厚乳可可蛋糕（全新替换爆款！）
    case 'c08_coconut_latte': {
      const side = createButtercreamMaterial('#E5D2BC', { roughness: 0.48 });
      const top = createButtercreamMaterial('#E8D7C3', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      // Crispy golden toasted coconut flake lower rim
      addCrumbleRim(g, R, 0.02, 0.22, [0xF6E8D0, 0xD69E58, 0xB87A38, 0xFFFBF2], 185);
      // Glossy warm espresso chocolate ganache drip skirt
      addGanacheDripSkirt(g, R, H, 0.34, 0x4A2616, { roughness: 0.14, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xFFFBF2, 1.04);
      // Curved golden toasted coconut chips tucked around top
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addToastedCoconutChip(g, Math.cos(a) * 0.50, H + 0.10, Math.sin(a) * 0.50, 1.12, -a + Math.PI / 2, 0.28);
      }
      // Translucent coconut milk jelly cubes & glossy roasted espresso beans in center
      const cocoMat = sMat(0xFFFDF8, { roughness: 0.14, clearcoat: 0.9, transparent: true, opacity: 0.92 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.2;
        const cb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), cocoMat);
        cb.position.set(Math.cos(a) * 0.22, H + 0.06, Math.sin(a) * 0.22);
        cb.rotation.y = a;
        cb.castShadow = true;
        g.add(cb);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        addCoffeeBean(g, Math.cos(a) * 0.36, H + 0.05, Math.sin(a) * 0.36, 1.25, a);
      }
      return g;
    }

    // 09. 意式经典手指饼干提拉米苏
    case 'c09_tiramisu': {
      const side = createButtercreamMaterial('#F6EEDB', { roughness: 0.5 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cocoa_top'), roughness: 0.82 });
      const tR = R * 0.88;
      const tH = H * 0.90;
      makeCylinderCake(g, tR, tH, side, top);
      addLadyfingerRing(g, tR, tH + 0.05, 24, 0xE9DAC2);
      addPipedRosetteRing(g, tR * 0.78, tH, 16, 0xFFFBF0, 0.98);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.25;
        addCoffeeBean(g, Math.cos(a) * tR * 0.76, tH + 0.12, Math.sin(a) * tR * 0.76, 1.15, a);
      }
      return g;
    }

    // 10. 宇治抹茶红豆白玉蛋糕
    case 'c10_matcha_bean': {
      const side = createLayeredSideMaterial({ spongeHex: '#7A9952', creamHex: '#9BB874', fruitType: 'redbean', layers: 3, nakedAmount: 0.68 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.78 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.80, H, 14, 0xFFFBF0, 0.98);
      // Alternating shiratama white mochi pearls & glossy red azuki beans
      const beanMat = sMat(0x6D222B, { roughness: 0.24 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addMochiBall(g, Math.cos(a) * R * 0.62, H, Math.sin(a) * R * 0.62, 0.078, 0xFAF6EE);
        const a2 = a + Math.PI / 7;
        for (let b = 0; b < 3; b++) {
          const bm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), beanMat);
          bm.scale.set(1.25, 0.85, 0.9);
          bm.position.set(Math.cos(a2) * R * 0.64 + (b - 1) * 0.04, H + 0.034, Math.sin(a2) * R * 0.64 + (b % 2) * 0.03);
          g.add(bm);
        }
      }
      addMintLeaf(g, 0.05, H + 0.02, 0.02, 1.0, 0.4);
      addMintLeaf(g, -0.06, H + 0.02, -0.02, 0.95, 2.9);
      return g;
    }

    // 11. 开心果树莓奶油蛋糕
    case 'c11_pistachio': {
      const side = createButtercreamMaterial('#B5C690', { roughness: 0.50 });
      const top = createButtercreamMaterial('#BCCB99', { roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top);
      // Chopped vibrant green roasted pistachio kernel rim
      addCrumbleRim(g, R, 0.02, 0.22, [0x7EA444, 0xA8C662, 0x628032, 0xC8A86B], 190);
      addPipedRosetteRing(g, R * 0.82, H, 16, 0xC9D7A8, 1.05);
      // Abundant crown of plump ruby raspberries + pistachio drizzle
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addRaspberry(g, Math.cos(a) * R * 0.52, H, Math.sin(a) * R * 0.52, 1.28);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.35;
        addRaspberry(g, Math.cos(a) * 0.20, H + 0.02, Math.sin(a) * 0.20, 1.22);
      }
      // Subtle center pistachio paste zigzag lines
      const pMat = sMat(0x88A84C, { roughness: 0.25 });
      for (let z = -3; z <= 3; z++) {
        const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.44 - Math.abs(z) * 0.06, 4, 8), pMat);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0, H + 0.012, z * 0.06);
        g.add(bar);
      }
      addMintLeaf(g, 0.22, H + 0.04, -0.22, 1.0, 0.8);
      addMintLeaf(g, -0.24, H + 0.04, 0.18, 1.0, 2.5);
      return g;
    }

    // 12. 经典红丝绒奶油芝士蛋糕
    case 'c12_red_velvet': {
      const side = createLayeredSideMaterial({ spongeHex: '#8E1A24', creamHex: '#FFFDF8', fruitType: 'none', layers: 3, nakedAmount: 0.52, crumbHex: '#7D141E' });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.14, [0x7E131D, 0x9E202B, 0x640D15], 130);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF8, 1.04);
      // Crimson red velvet crumb bed in center
      for (let i = 0; i < 60; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 60) * 0.54;
        const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.022 + (i % 3) * 0.006, 0), sMat(0x8C1822, { roughness: 0.85 }));
        c.position.set(Math.cos(a) * d, H + 0.014, Math.sin(a) * d);
        g.add(c);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.35;
        addStrawberryHalf(g, Math.cos(a) * 0.34, H + 0.01, Math.sin(a) * 0.34, 1.25, -a + Math.PI / 2, 0.32);
      }
      return g;
    }

    // 13. 法式栗子泥蒙布朗奶油蛋糕
    case 'c13_mont_blanc': {
      const base = createButtercreamMaterial('#9E7254', { biscuitBaseHex: '#CE9F58', roughness: 0.58 });
      const mbR = R * 0.88;
      const mbH = H * 0.88;
      makeCylinderCake(g, mbR * 0.94, mbH, base, base);
      // Dense 68-strand woven chestnut puree vermicelli draping over the dome (zero pale gaps!)
      addMontBlancStrands(g, mbR * 1.01, mbH + 0.05, 0xAA7E5E);
      // 5 glossy caramelized candied chestnuts + chantilly tufts
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addCandiedChestnut(g, Math.cos(a) * 0.44, mbH + 0.01, Math.sin(a) * 0.44, 1.22);
        addPipedRosette(g, Math.cos(a + Math.PI / 4) * 0.42, mbH + 0.02, Math.sin(a + Math.PI / 4) * 0.42, 0xFFFDF7, 1.0);
      }
      addCandiedChestnut(g, 0, mbH + 0.05, 0.06, 1.32);
      addGoldLeafFlake(g, 0, mbH + 0.24, 0.06, 1.25);
      return g;
    }

    // 14. 鲜果什锦动物奶油裸蛋糕
    case 'c14_assorted_fruit': {
      const side = createLayeredSideMaterial({ spongeHex: '#EBC982', creamHex: '#FFFDF7', fruitType: 'none', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF7, 1.06);
      // Rich overflowing fresh fruit medley: figs, strawberries, mango cubes, Shine Muscat, blueberries, rosemary
      addFigWedge(g, -0.24, H, -0.18, 1.32, 0.6);
      addFigWedge(g, 0.26, H, 0.18, 1.32, -2.1);
      addStrawberryHalf(g, -0.36, H, 0.20, 1.28, 0.4);
      addStrawberryHalf(g, 0.36, H, -0.18, 1.28, -1.2);
      addStrawberryWhole(g, 0.04, H, -0.36, 1.26, 0.2, 0.2);
      addStrawberryWhole(g, 0.02, H, 0.34, 1.24, -0.2, 2.8);
      addMangoCube(g, -0.07, H + 0.07, 0.08, 0.165, 0.1, 0.4, 0.1);
      addMangoCube(g, 0.11, H + 0.07, -0.05, 0.16, -0.1, 0.9, 0.05);
      addShineMuscatHalf(g, -0.18, H + 0.07, 0.32, 1.25, 0.2, 0.35);
      addShineMuscatHalf(g, 0.34, H + 0.07, 0.04, 1.22, -0.8, 0.35);
      addBlueberry(g, 0.16, H + 0.02, 0.34, 1.22);
      addBlueberry(g, -0.34, H + 0.02, -0.04, 1.20);
      addBlueberry(g, 0.20, H + 0.02, -0.30, 1.20);
      addBlueberry(g, -0.14, H + 0.02, -0.34, 1.18);
      addRosemarySprig(g, 0.18, H + 0.03, -0.30, 1.15, 0.5);
      return g;
    }

    // 15. 晴王青提茉莉清茶奶油蛋糕（饱满透亮双层晴王青提宝石穹顶！）
    case 'c15_shine_muscat': {
      const side = createButtercreamMaterial('#FFFDF7', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.98, 0.03, 24, 0xFFFBF0, 0.76);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFBF0, 1.06);
      // Lush brimming jewel dome of 24 overlapping halved & whole translucent Shine Muscat grapes!
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        if (i % 3 === 0) addShineMuscatWhole(g, Math.cos(a) * 0.52, H + 0.01, Math.sin(a) * 0.52, 1.15, a);
        else addShineMuscatHalf(g, Math.cos(a) * 0.50, H + 0.065, Math.sin(a) * 0.50, 1.32, -a + Math.PI / 2, -0.72);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        if (i % 2 === 0) addShineMuscatHalf(g, Math.cos(a) * 0.29, H + 0.115, Math.sin(a) * 0.29, 1.28, -a + Math.PI / 2, -0.88);
        else addShineMuscatWhole(g, Math.cos(a) * 0.28, H + 0.045, Math.sin(a) * 0.28, 1.12, a);
      }
      addShineMuscatWhole(g, -0.07, H + 0.08, 0.08, 1.15, 0.5);
      addShineMuscatHalf(g, 0.08, H + 0.14, 0.04, 1.24, 0.2, -1.05);
      addJasmineFlower(g, 0.26, H + 0.17, 0.22, 1.32);
      addJasmineFlower(g, -0.28, H + 0.17, -0.08, 1.26);
      addJasmineFlower(g, 0.04, H + 0.18, -0.28, 1.24);
      addMintLeaf(g, -0.32, H + 0.14, 0.16, 1.05, 1.2);
      addMintLeaf(g, 0.30, H + 0.14, -0.14, 1.05, 4.1);
      return g;
    }

    // 16. 焦糖海盐脆脆坚果奶油蛋糕
    case 'c16_caramel_nut': {
      const side = createButtercreamMaterial('#E2CCA8', { roughness: 0.48 });
      const top = createButtercreamMaterial('#DFC6A0', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.18, [0xE5C694, 0xB87E40, 0x8F5A26], 150);
      // Glossy amber salted caramel drip skirt
      addGanacheDripSkirt(g, R, H, 0.34, 0xB85E18, { roughness: 0.10, metalness: 0.05, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 16, 0xEFE0C6, 0.98);
      // Caramelized whole roasted hazelnuts & dark cocoa pearl crisps
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addHazelnut(g, Math.cos(a) * 0.56, H + 0.03, Math.sin(a) * 0.56, 1.15, true);
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), sMat(0x361E14, { roughness: 0.24 }));
        const a2 = a + Math.PI / 8;
        p.position.set(Math.cos(a2) * 0.46, H + 0.045, Math.sin(a2) * 0.46);
        g.add(p);
      }
      return g;
    }

    // 17. 蓝莓酸奶慕斯鲜果蛋糕
    case 'c17_blueberry_yog': {
      const side = createButtercreamMaterial('#DCD0E4', {
        style: 'ombre',
        topHex: '#BD9EC8',
        accentHex: '#F8F2E6',
        biscuitBaseHex: '#BA8B50',
        roughness: 0.44
      });
      const top = createButtercreamMaterial('#C2A3CE', { roughness: 0.38 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.84, H, 20, 0xFFFDF8, 0.78);
      // Generous dome of bloom-frosted indigo blueberries
      const rings = [{ r: 0.54, n: 14, y: 0 }, { r: 0.32, n: 10, y: 0.055 }, { r: 0.13, n: 5, y: 0.095 }];
      rings.forEach(rg => {
        for (let i = 0; i < rg.n; i++) {
          const a = (i / rg.n) * Math.PI * 2 + rg.r * 2;
          addBlueberry(g, Math.cos(a) * rg.r, H + rg.y, Math.sin(a) * rg.r, 1.36);
        }
      });
      addBlueberry(g, 0, H + 0.125, 0.02, 1.40);
      addMintLeaf(g, -0.22, H + 0.14, -0.20, 1.15, 2.2);
      addMintLeaf(g, 0.22, H + 0.14, -0.18, 1.1, 0.7);
      return g;
    }

    default:
      return null;
  }
}

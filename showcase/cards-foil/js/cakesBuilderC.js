// ============================================================
// CAKES BUILDER C (No.35 – No.50) · 1:1 真实烘焙级 3D 蛋糕精雕模块
// ============================================================

import * as THREE from '../../vendor/three.module.js';
import {
  createButtercreamMaterial,
  createLayeredSideMaterial,
  createCrepeStackMaterials,
  createFruitCutTexture
} from './bakeryTextures.js';
import {
  sMat,
  makeArtisanCakeBody,
  addPipedRosette,
  addPipedRosetteRing,
  addShellBorder,
  addGanacheDripSkirt,
  addStrawberryWhole,
  addStrawberryHalf,
  addStrawberrySideSlice,
  addMangoCube,
  addBlueberry,
  addRaspberry,
  addCitrusSlice,
  addMelonBall,
  addSatinBalletBow,
  addLadyfingerRing,
  addCrumbleRim,
  addMochiBall,
  addMacaron,
  addSculptedCreamBear,
  addEdibleRose,
  addMintLeaf,
  addRosemarySprig,
  addHazelnut,
  addWalnutHalf,
  addCoffeeBean,
  addGoldLeafFlake,
  addPaperMountingTabs
} from './bakeryGarnishes.js';

function makeCylinderCake(grp, r, h, sideMat, topMat, opts = {}) {
  return makeArtisanCakeBody(grp, r, h, sideMat, topMat, opts);
}

export function buildCakeC(id) {
  const g = new THREE.Group();
  const R = 0.84;
  const H = 0.68;

  switch (id) {
    // 35. 法式草莓夏洛特手指饼干蛋糕
    case 'c35_charlotte': {
      const tR = R * 0.88;
      const tH = H * 0.92;
      const side = createButtercreamMaterial('#FFF4F4', { roughness: 0.45 });
      makeCylinderCake(g, tR, tH, side, side, { kind: 'smooth' });
      addLadyfingerRing(g, tR, tH + 0.06, 22, 0xDF768B);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.46, tH, Math.sin(a) * 0.46, 1.15, 0.30, -a);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        addRaspberry(g, Math.cos(a) * 0.24, tH + 0.05, Math.sin(a) * 0.24, 1.16);
      }
      addStrawberryWhole(g, 0, tH + 0.07, 0.02, 1.22, 0.08, 0.2);
      addMintLeaf(g, 0.14, tH + 0.12, 0.14, 1.08, 0.4);
      return g;
    }

    // 36. 椰子斑斓鲜奶蛋糕（软糯椰肉条替代方块积木 + 浓密烤椰片围边！）
    case 'c36_pandan_coco': {
      const side = createLayeredSideMaterial({ spongeHex: '#6EAD58', creamHex: '#FAFDF6', fruitType: 'none', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FAFDF6', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addCrumbleRim(g, R, 0.02, 0.24, [0xFAF4E6, 0xE6C994, 0xFFFDF8], 200);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xEBF6E2, 1.04);
      // Softly rounded translucent fresh coconut jelly pillows & curved coconut curls (ZERO sharp Lego cubes!)
      const cocoMat = sMat(0xFFFDF8, { roughness: 0.18, clearcoat: 0.78, transparent: true, opacity: 0.92 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), cocoMat);
        c.scale.set(1.25, 0.62, 0.90);
        c.position.set(Math.cos(a) * 0.36, H + 0.045, Math.sin(a) * 0.36);
        c.rotation.y = a;
        g.add(c);
      }
      addMintLeaf(g, 0.08, H + 0.06, 0.06, 1.2, 0.5);
      addMintLeaf(g, -0.09, H + 0.06, -0.04, 1.1, 2.7);
      return g;
    }

    // 37. 黑芝麻豆乳麻薯蛋糕
    case 'c37_black_sesame': {
      const side = createButtercreamMaterial('#B4B0AC', { style: 'sesame', accentHex: '#2E2C2C', roughness: 0.54 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('sesame_top'), roughness: 0.72 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.14, [0x464444, 0x625F5E, 0x2F2E2E], 150);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xF6EFE0, 1.02);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addMochiBall(g, Math.cos(a) * 0.44, H, Math.sin(a) * 0.44, 0.108, 0xEFE2C2);
      }
      addMochiBall(g, 0, H + 0.02, 0, 0.118, 0xF5EAD2);
      addGoldLeafFlake(g, 0, H + 0.19, 0, 1.2);
      return g;
    }

    // 38. 桂花酒酿米乳奶油蛋糕
    case 'c38_osmanthus_rice': {
      const side = createButtercreamMaterial('#FFFBF0', { roughness: 0.46 });
      const top = createButtercreamMaterial('#F6DA86', { roughness: 0.16 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R * 0.99, 0.02, 32, 0xFFFBF0, 0.70);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.04);
      const gel = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.74, R * 0.74, 0.04, 36),
        sMat(0xF2C248, { roughness: 0.10, clearcoat: 0.90, transparent: true, opacity: 0.76 })
      );
      gel.position.y = H + 0.022;
      g.add(gel);
      const petMat = sMat(0xE89C1E, { roughness: 0.45 });
      const riceMat = sMat(0xFFFDF5, { roughness: 0.25, transparent: true, opacity: 0.85 });
      for (let i = 0; i < 55; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 55) * 0.58;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), i % 4 === 0 ? riceMat : petMat);
        p.scale.set(1.3, 0.38, 0.85);
        p.position.set(Math.cos(a) * d, H + 0.044, Math.sin(a) * d);
        g.add(p);
      }
      addMintLeaf(g, 0.08, H + 0.06, 0.04, 1.08, 0.4);
      return g;
    }

    // 39. 双色鲜蜜瓜哈密瓜奶油（满满 24 颗晶莹双色鲜瓜球，移除生硬方块！）
    case 'c39_melon_cream': {
      const side = createButtercreamMaterial('#FFFDF8', { roughness: 0.44 });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.42 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R * 0.99, 0.02, 32, 0xFFFDF7, 0.72);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF8, 1.06);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addMelonBall(g, Math.cos(a) * 0.50, H, Math.sin(a) * 0.50, 0.118, i % 2 === 0);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        addMelonBall(g, Math.cos(a) * 0.28, H + 0.085, Math.sin(a) * 0.28, 0.114, i % 2 === 1);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        addMelonBall(g, Math.cos(a) * 0.11, H + 0.145, Math.sin(a) * 0.11, 0.110, i % 2 === 0);
      }
      addMelonBall(g, 0, H + 0.185, 0.02, 0.115, true);
      addRosemarySprig(g, 0.16, H + 0.18, 0.18, 1.12, 0.6);
      addMintLeaf(g, -0.18, H + 0.18, 0.14, 1.12, 2.3);
      return g;
    }

    // 40. 百香果芒果镜面慕斯蛋糕
    case 'c40_passion_mousse': {
      const side = createButtercreamMaterial('#FDE48E', { style: 'ombre', topHex: '#F7C22E', accentHex: '#FFF6D4', biscuitBaseHex: '#C89854', wavy: false, roughness: 0.24 });
      const top = sMat(0xF4B418, { roughness: 0.08, clearcoat: 0.92, metalness: 0.04 });
      makeCylinderCake(g, R, H * 0.92, side, top, { kind: 'smooth', biscuitBase: 0xC89854 });
      const yT = H * 0.92;
      const seedMat = sMat(0x2E1A0E, { roughness: 0.18 });
      for (let i = 0; i < 28; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 28) * 0.58;
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), seedMat);
        s.scale.set(1.25, 0.42, 0.82);
        s.position.set(Math.cos(a) * d, yT + 0.012, Math.sin(a) * d);
        g.add(s);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.36, yT + 0.05, Math.sin(a) * 0.36, 0.135, 0.12, a, 0.08);
      }
      addMintLeaf(g, 0, yT + 0.06, 0, 1.15, 0.5);
      return g;
    }

    // 41. 胡萝卜核桃奶油芝士蛋糕
    case 'c41_carrot_walnut': {
      const side = createLayeredSideMaterial({ spongeHex: '#B26B32', creamHex: '#FFF9EE', fruitType: 'none', layers: 3, nakedAmount: 0.66 });
      const top = createButtercreamMaterial('#FFF9EE', { roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addCrumbleRim(g, R, 0.02, 0.22, [0x9C6838, 0xB8824C, 0x7A4E28], 185);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xFFFBF2, 1.05);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addWalnutHalf(g, Math.cos(a) * 0.58, H + 0.04, Math.sin(a) * 0.58, 1.25, -a + Math.PI / 2);
      }
      addRosemarySprig(g, 0, H + 0.02, 0.08, 1.12, 0.6);
      return g;
    }

    // 42. 摩卡咖啡核桃奶油蛋糕
    case 'c42_mocha_walnut': {
      const side = createButtercreamMaterial('#C6A282', { roughness: 0.48 });
      const top = createButtercreamMaterial('#BE9876', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.20, [0x7E4E2E, 0x9C6B46, 0x52301C], 175);
      addGanacheDripSkirt(g, R, H, 0.30, 0x4C2A1A, { roughness: 0.14, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 14, 0xD8BC9E, 1.04);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addWalnutHalf(g, Math.cos(a) * 0.56, H + 0.05, Math.sin(a) * 0.56, 1.22, -a + Math.PI / 2);
        addCoffeeBean(g, Math.cos(a + 0.45) * 0.38, H + 0.03, Math.sin(a + 0.45) * 0.38, 1.18, a);
      }
      return g;
    }

    // 43. 法式杏仁草莓芙蕾杰（柔和嵌入慕斯林草莓围边 + 全整颗饱满草莓顶饰！）
    case 'c43_fraisier': {
      const side = createLayeredSideMaterial({ spongeHex: '#EDD08E', creamHex: '#FCF0CA', fruitType: 'none', layers: 2, nakedAmount: 0.12 });
      const top = createButtercreamMaterial('#F6C6CE', { roughness: 0.38 });
      makeCylinderCake(g, R, H * 0.92, side, top, { kind: 'smooth' });
      const yT = H * 0.92;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const sl = addStrawberrySideSlice(g, Math.cos(a) * (R + 0.006), yT * 0.49, Math.sin(a) * (R + 0.006), -a + Math.PI / 2, 1.18);
        sl.scale.y *= 1.08;
      }
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFFBF2, 1.04);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.46, yT, Math.sin(a) * 0.46, 1.22, 0.30, -a);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        addStrawberryWhole(g, Math.cos(a) * 0.19, yT + 0.04, Math.sin(a) * 0.19, 1.18, 0.18, -a);
      }
      addStrawberryWhole(g, 0, yT + 0.07, 0.04, 1.24, 0.06, 0.3);
      addMintLeaf(g, 0.16, yT + 0.09, 0.18, 1.12, 0.6);
      addMintLeaf(g, -0.18, yT + 0.08, 0.14, 1.05, 2.5);
      return g;
    }

    // 44. 草莓芭蕾丝带蝴蝶结
    case 'c44_strawberry_ribbon': {
      const side = createButtercreamMaterial('#FFFDF9', { roughness: 0.44 });
      const top = createButtercreamMaterial('#FFFDF9', { roughness: 0.42 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R * 0.99, 0.02, 32, 0xFFFBF5, 0.72);
      addPipedRosetteRing(g, R * 0.83, H, 18, 0xFFFDF9, 1.04);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addSatinBalletBow(g, Math.cos(a) * (R + 0.022), H * 0.62, Math.sin(a) * (R + 0.022), -a + Math.PI / 2, 0xEA8FA6, 1.34);
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 1.24, 0.30, -a);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.21, H + 0.05, Math.sin(a) * 0.21, 1.18, 0.16, -a);
      }
      const pearlMat = sMat(0xFFFDF6, { roughness: 0.12, metalness: 0.25, clearcoat: 1.0 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), pearlMat);
        p.position.set(Math.cos(a) * 0.66, H + 0.03, Math.sin(a) * 0.66);
        g.add(p);
      }
      addMintLeaf(g, 0.14, H + 0.10, 0.18, 1.1, 0.6);
      return g;
    }

    // 45. 蓝莓薰衣草渐变奶油蛋糕
    case 'c45_lavender_berry': {
      const side = createButtercreamMaterial('#D6C2E6', { style: 'ombre', topHex: '#B696D2', accentHex: '#FAF6FC', roughness: 0.48 });
      const top = createButtercreamMaterial('#C2A8DA', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xEDE2F6, 1.04);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        addBlueberry(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 1.24);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        addBlueberry(g, Math.cos(a) * 0.28, H + 0.03, Math.sin(a) * 0.28, 1.20);
      }
      addEdibleRose(g, -0.14, H + 0.02, 0.08, 0xC8A8E0, 1.28);
      addEdibleRose(g, 0.16, H + 0.02, -0.08, 0xE6D6F4, 1.18);
      addRosemarySprig(g, 0.18, H + 0.04, 0.18, 0.98, 1.1);
      return g;
    }

    // 46. 俄式蜂蜜千层蛋糕（真实 14 层 3D 波浪蜂蜜千层饼！）
    case 'c46_medovik_honey': {
      const { sideMat } = createCrepeStackMaterials('#B67632', '#FAF0D6', '#8C521C', 14);
      const top = createButtercreamMaterial('#C98A42', { style: 'flecked', accentHex: '#8C521C', roughness: 0.72 });
      makeCylinderCake(g, R, H, sideMat, top, { kind: 'crepe', layers: 14, crepeCol: 0xBA7A34, creamCol: 0xFAF0D6 });
      addCrumbleRim(g, R, 0.02, 0.18, [0xC68840, 0x9C5E22, 0xE2AE68], 165);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xFFF8E8, 0.98);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        addRaspberry(g, Math.cos(a) * 0.44, H, Math.sin(a) * 0.44, 1.18);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addRaspberry(g, Math.cos(a) * 0.18, H + 0.03, Math.sin(a) * 0.18, 1.14);
      }
      addGoldLeafFlake(g, 0, H + 0.04, 0, 1.4);
      return g;
    }

    // 47. 柑橘西柚清新奶油裸蛋糕
    case 'c47_citrus_naked': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D48C', creamHex: '#FFFDF6', fruitType: 'none', layers: 3, nakedAmount: 0.68 });
      const top = createButtercreamMaterial('#FFFDF6', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.02);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addCitrusSlice(g, Math.cos(a) * 0.40, H + 0.055, Math.sin(a) * 0.40, 1.18, a, i % 2 === 0);
      }
      addRosemarySprig(g, 0.08, H + 0.04, -0.06, 1.15, 0.4);
      addMintLeaf(g, -0.10, H + 0.05, 0.10, 1.1, 2.5);
      return g;
    }

    // 48. 巧克力草莓瀑布淋面蛋糕（暖醇黑巧淋面 + 全整颗草莓瀑布穹顶！）
    case 'c48_choco_berry': {
      const side = createButtercreamMaterial('#F6ECE2', { roughness: 0.46 });
      const top = createButtercreamMaterial('#4D291C', { roughness: 0.16 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addGanacheDripSkirt(g, R, H, 0.38, 0x462316, { roughness: 0.14, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xFFFBF2, 1.04);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.46, H + 0.02, Math.sin(a) * 0.46, 1.24, 0.30, -a);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.21, H + 0.08, Math.sin(a) * 0.21, 1.20, 0.16, -a);
      }
      addMintLeaf(g, 0, H + 0.18, 0.06, 1.2, 0.5);
      return g;
    }

    // 49. 芒果草莓双拼鲜果奶油（有机半裸抹面 + 左半手切纤维鲜芒 + 右半全整颗饱满草莓！）
    case 'c49_mango_berry_duo': {
      const side = createLayeredSideMaterial({ spongeHex: '#EED08E', creamHex: '#FFFDF7', fruitType: 'mango', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF7, 1.06);
      for (let z = -3; z <= 3; z++) {
        addPipedRosette(g, 0, H, z * 0.16, 0xFFFDF8, 0.96);
      }
      // Left half (-X): 14 irregular knife-cut fibrous golden mango chunks piled lushly!
      const mangoSpots = [
        [-0.22, 0.05, 0.32], [-0.42, 0.05, 0.22], [-0.50, 0.05, 0.02],
        [-0.44, 0.05, -0.20], [-0.26, 0.05, -0.36], [-0.24, 0.05, 0.06],
        [-0.22, 0.05, -0.14], [-0.36, 0.12, 0.12], [-0.34, 0.12, -0.12],
        [-0.20, 0.12, 0.20], [-0.20, 0.12, -0.22], [-0.28, 0.18, 0.0]
      ];
      mangoSpots.forEach(([mx, my, mz], i) => {
        addMangoCube(g, mx, H + my, mz, 0.148, 0.14 * (i % 2 ? 1 : -1), i * 0.85, 0.10);
      });
      // Right half (+X): 10 WHOLE plump Hongyan strawberries nestled naturally (ZERO awkward halves!)
      const berrySpots = [
        [0.24, 0.0, 0.32], [0.46, 0.0, 0.20], [0.50, 0.0, -0.02],
        [0.42, 0.0, -0.24], [0.24, 0.0, -0.36], [0.24, 0.0, 0.08],
        [0.24, 0.0, -0.14], [0.34, 0.06, 0.12], [0.32, 0.06, -0.12], [0.28, 0.09, 0.0]
      ];
      berrySpots.forEach(([bx, by, bz], i) => {
        addStrawberryWhole(g, bx, H + by, bz, 1.18, 0.26 + (i % 3) * 0.07, -i * 0.7);
      });
      addBlueberry(g, -0.08, H + 0.09, 0.22, 1.22);
      addBlueberry(g, 0.08, H + 0.09, 0.14, 1.20);
      addBlueberry(g, -0.06, H + 0.09, -0.18, 1.18);
      addMintLeaf(g, 0, H + 0.14, 0.06, 1.15, 0.5);
      addMintLeaf(g, -0.04, H + 0.14, -0.08, 1.05, 2.7);
      return g;
    }

    // 50. 法式马卡龙鲜花奶油蛋糕
    case 'c50_macaron_floral': {
      const side = createButtercreamMaterial('#FCEEF2', { style: 'ombre', topHex: '#F9DCE5', accentHex: '#FFF9FA', roughness: 0.46 });
      const top = createButtercreamMaterial('#FCEEF2', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R * 0.99, 0.02, 32, 0xFFF7F9, 0.72);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFF7F9, 1.04);
      const macCols = [0xF5B5C6, 0xF8E098, 0xB8DFD0, 0xD8C2E8, 0xF7C6A8, 0xF5B5C6];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addMacaron(g, Math.cos(a) * 0.52, H + 0.10, Math.sin(a) * 0.52, macCols[i], 1.28, 0.22, -a + Math.PI / 2);
      }
      addEdibleRose(g, -0.19, H + 0.01, 0.17, 0xEC8EA6, 1.26);
      addEdibleRose(g, 0.20, H + 0.01, 0.11, 0xF6C6D2, 1.24);
      addEdibleRose(g, -0.02, H + 0.01, -0.21, 0xFFF5EC, 1.22);
      addEdibleRose(g, 0.02, H + 0.025, 0.01, 0xF2A4B8, 1.14);
      addGoldLeafFlake(g, 0.04, H + 0.15, 0.16, 1.25);
      return g;
    }

    default:
      return null;
  }
}

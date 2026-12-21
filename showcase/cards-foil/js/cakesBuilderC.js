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
  addPipedRosette,
  addPipedRosetteRing,
  addShellBorder,
  addGanacheDripSkirt,
  addStrawberryWhole,
  addStrawberryHalf,
  addMangoCube,
  addBlueberry,
  addRaspberry,
  addCitrusSlice,
  addLadyfingerRing,
  addCrumbleRim,
  addMochiBall,
  addMacaron,
  addSculptedCreamBear,
  addEdibleRose,
  addMintLeaf,
  addRosemarySprig,
  addHazelnut,
  addCoffeeBean,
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
      makeCylinderCake(g, tR, tH, side, side);
      addLadyfingerRing(g, tR, tH + 0.06, 24, 0xDF768B);
      // Generous mound of fresh strawberries & raspberries inside biscuit fence
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addStrawberryWhole(g, Math.cos(a) * 0.44, tH, Math.sin(a) * 0.44, 1.15, 0.24, -a);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        addRaspberry(g, Math.cos(a) * 0.22, tH + 0.04, Math.sin(a) * 0.22, 1.12);
      }
      addStrawberryWhole(g, 0, tH + 0.05, 0, 1.22, 0.05, 0.2);
      addMintLeaf(g, 0.14, tH + 0.10, 0.14, 1.05, 0.4);
      return g;
    }

    // 36. 椰子斑斓鲜奶蛋糕
    case 'c36_pandan_coco': {
      const side = createLayeredSideMaterial({ spongeHex: '#6AB054', creamHex: '#FAFDF6', fruitType: 'none', layers: 3, nakedAmount: 0.56 });
      const top = createButtercreamMaterial('#FAFDF6', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      // Toasted crispy coconut flakes rim
      addCrumbleRim(g, R, 0.02, 0.20, [0xFAF4E6, 0xE6C994, 0xFFFDF8], 160);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xEBF6E2, 1.0);
      // Fresh coconut jelly cubes & pandan-green cream swirls
      const cocoMat = sMat(0xFFFFFF, { roughness: 0.18, transparent: true, opacity: 0.92 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), cocoMat);
        c.position.set(Math.cos(a) * 0.34, H + 0.05, Math.sin(a) * 0.34);
        c.rotation.y = a;
        g.add(c);
      }
      addMintLeaf(g, 0.06, H + 0.06, 0.04, 1.2, 0.5);
      addMintLeaf(g, -0.08, H + 0.06, -0.04, 1.1, 2.7);
      return g;
    }

    // 37. 黑芝麻豆乳麻薯蛋糕
    case 'c37_black_sesame': {
      const side = createButtercreamMaterial('#B4B0AC', { style: 'sesame', accentHex: '#2E2C2C', roughness: 0.54 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('sesame_top'), roughness: 0.68 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xF6EFE0, 1.0);
      // Plump soy-dusted mochi balls + black sesame cream pearls
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addMochiBall(g, Math.cos(a) * 0.44, H, Math.sin(a) * 0.44, 0.105, 0xEFE2C2);
      }
      addMochiBall(g, 0, H + 0.02, 0, 0.115, 0xF5EAD2);
      addGoldLeafFlake(g, 0, H + 0.19, 0, 1.2);
      return g;
    }

    // 38. 桂花酒酿米乳奶油蛋糕
    case 'c38_osmanthus_rice': {
      const side = createButtercreamMaterial('#FFFBF0', { roughness: 0.46 });
      const top = createButtercreamMaterial('#F6DA86', { roughness: 0.16 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFFFBF0, 0.70);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.0);
      // Translucent golden osmanthus jelly top disc with tiny golden osmanthus petals
      const gel = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.74, R * 0.74, 0.04, 36),
        sMat(0xF2C248, { roughness: 0.10, transparent: true, opacity: 0.78 })
      );
      gel.position.y = H + 0.022;
      g.add(gel);
      const petMat = sMat(0xE89C1E, { roughness: 0.45 });
      for (let i = 0; i < 45; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 45) * 0.58;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), petMat);
        p.scale.set(1.2, 0.4, 0.8);
        p.position.set(Math.cos(a) * d, H + 0.044, Math.sin(a) * d);
        g.add(p);
      }
      addMintLeaf(g, 0.08, H + 0.06, 0.04, 1.05, 0.4);
      return g;
    }

    // 39. 焦糖布蕾烤奶冻蛋糕（Crème Brûlée）
    case 'c39_creme_brulee': {
      const side = createButtercreamMaterial('#FFF4DC', { roughness: 0.48 });
      const top = createButtercreamMaterial('#B86218', { roughness: 0.10, metalness: 0.12 });
      makeCylinderCake(g, R, H * 0.94, side, top);
      const yT = H * 0.94;
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFF7E4, 0.96);
      // Glossy caramelized sugar crust disc
      const crust = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.72, R * 0.72, 0.022, 36),
        sMat(0xAA5210, { roughness: 0.08, metalness: 0.14 })
      );
      crust.position.y = yT + 0.012;
      g.add(crust);
      addStrawberryHalf(g, -0.14, yT + 0.02, 0.10, 1.15, 0.5);
      addBlueberry(g, 0.12, yT + 0.02, 0.08, 1.18);
      addBlueberry(g, 0.04, yT + 0.02, -0.10, 1.15);
      addMintLeaf(g, -0.02, yT + 0.04, -0.16, 1.05, 2.2);
      return g;
    }

    // 40. 百香果芒果镜面慕斯蛋糕
    case 'c40_passion_mousse': {
      const side = createButtercreamMaterial('#FDE48E', { style: 'ombre', topHex: '#F7C22E', accentHex: '#FFF6D4', biscuitBaseHex: '#C89854', roughness: 0.24 });
      const top = sMat(0xF4B418, { roughness: 0.08, metalness: 0.08 });
      makeCylinderCake(g, R, H * 0.92, side, top);
      const yT = H * 0.92;
      // Tropical passionfruit seeds scattered in glossy glaze + mango cubes
      const seedMat = sMat(0x2E1A0E, { roughness: 0.18 });
      for (let i = 0; i < 24; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 24) * 0.56;
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), seedMat);
        s.scale.set(1.2, 0.45, 0.8);
        s.position.set(Math.cos(a) * d, yT + 0.012, Math.sin(a) * d);
        g.add(s);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.34, yT + 0.055, Math.sin(a) * 0.34, 0.14, 0.12, a, 0.08);
      }
      addMintLeaf(g, 0, yT + 0.06, 0, 1.15, 0.5);
      return g;
    }

    // 41. 胡萝卜核桃奶油芝士蛋糕
    case 'c41_carrot_walnut': {
      const side = createLayeredSideMaterial({ spongeHex: '#B26B32', creamHex: '#FFF9EE', fruitType: 'none', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FFF9EE', { roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.20, [0x9C6838, 0xB8824C, 0x7A4E28], 150);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xFFFBF2, 1.05);
      // Roasted walnut halves perched on rosettes + cinnamon dusting
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addHazelnut(g, Math.cos(a) * 0.58, H + 0.02, Math.sin(a) * 0.58, 1.25, false);
      }
      addRosemarySprig(g, 0, H + 0.02, 0, 1.05, 0.6);
      return g;
    }

    // 42. 摩卡咖啡核桃奶油蛋糕
    case 'c42_mocha_walnut': {
      const side = createButtercreamMaterial('#C6A282', { roughness: 0.48 });
      const top = createButtercreamMaterial('#BE9876', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addCrumbleRim(g, R, 0.02, 0.18, [0x7E4E2E, 0x9C6B46, 0x52301C], 140);
      addGanacheDripSkirt(g, R, H, 0.30, 0x3D2114, { roughness: 0.14, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 14, 0xD8BC9E, 1.02);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addHazelnut(g, Math.cos(a) * 0.54, H + 0.03, Math.sin(a) * 0.54, 1.22, true);
        addCoffeeBean(g, Math.cos(a + 0.45) * 0.38, H + 0.03, Math.sin(a + 0.45) * 0.38, 1.15, a);
      }
      return g;
    }

    // 43. 法式杏仁草莓芙蕾杰（Fraisier）
    case 'c43_fraisier': {
      const side = createLayeredSideMaterial({ spongeHex: '#EDD08E', creamHex: '#FCF0CA', fruitType: 'fraisier', layers: 2, nakedAmount: 0.05 });
      const top = createButtercreamMaterial('#F6C6CE', { roughness: 0.38 });
      makeCylinderCake(g, R, H * 0.92, side, top);
      const yT = H * 0.92;
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFFBF2, 0.98);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addStrawberryHalf(g, Math.cos(a) * 0.45, yT, Math.sin(a) * 0.45, 1.32, -a + Math.PI / 2);
      }
      addStrawberryWhole(g, 0, yT, 0.06, 1.34, 0.05, 0.3);
      addMintLeaf(g, 0.16, yT + 0.05, 0.12, 1.08, 0.7);
      return g;
    }

    // 44. 树莓红宝石镜面慕斯蛋糕
    case 'c44_ruby_mirror': {
      const mirror = sMat(0xBE1A34, { roughness: 0.07, metalness: 0.12 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.98, H * 0.90, 48), mirror);
      body.position.y = H * 0.45;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);
      // Rounded dome bevel top + delicate ivory pearl base trim
      const bevel = new THREE.Mesh(new THREE.TorusGeometry(R * 0.88, 0.08, 14, 48), mirror);
      bevel.rotation.x = Math.PI / 2;
      bevel.position.y = H * 0.88;
      g.add(bevel);
      addShellBorder(g, R * 0.99, 0.03, 28, 0xFFF7F8, 0.65);
      addPaperMountingTabs(g, R * 0.98);
      const yT = H * 0.94;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addRaspberry(g, Math.cos(a) * 0.44, yT, Math.sin(a) * 0.44, 1.28);
      }
      addEdibleRose(g, 0, yT, 0.06, 0xEC5A78, 1.38);
      addGoldLeafFlake(g, 0.24, yT + 0.04, 0.20, 1.35);
      addGoldLeafFlake(g, -0.22, yT + 0.04, -0.18, 1.15);
      return g;
    }

    // 45. 蓝莓薰衣草渐变奶油蛋糕
    case 'c45_lavender_berry': {
      const side = createButtercreamMaterial('#D6C2E6', { style: 'ombre', topHex: '#B696D2', accentHex: '#FAF6FC', roughness: 0.48 });
      const top = createButtercreamMaterial('#C2A8DA', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xEDE2F6, 1.02);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addBlueberry(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 1.18);
      }
      addEdibleRose(g, -0.14, H, 0.06, 0xC8A8E0, 1.15);
      addEdibleRose(g, 0.16, H, -0.08, 0xE6D6F4, 1.05);
      addRosemarySprig(g, 0.18, H + 0.04, 0.18, 0.95, 1.1);
      return g;
    }

    // 46. 俄式蜂蜜千层蛋糕（Medovik）
    case 'c46_medovik_honey': {
      const { sideMat } = createCrepeStackMaterials('#B67632', '#FAF0D6', '#8C521C', 11);
      const top = createButtercreamMaterial('#C98A42', { style: 'flecked', accentHex: '#8C521C', roughness: 0.72 });
      makeCylinderCake(g, R, H, sideMat, top);
      addCrumbleRim(g, R, 0.02, 0.16, [0xC68840, 0x9C5E22, 0xE2AE68], 130);
      addPipedRosetteRing(g, R * 0.82, H, 14, 0xFFF8E8, 0.96);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addRaspberry(g, Math.cos(a) * 0.44, H, Math.sin(a) * 0.44, 1.08);
      }
      addGoldLeafFlake(g, 0, H + 0.02, 0, 1.4);
      return g;
    }

    // 47. 柑橘西柚清新奶油裸蛋糕
    case 'c47_citrus_naked': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D48C', creamHex: '#FFFDF6', fruitType: 'none', layers: 3, nakedAmount: 0.65 });
      const top = createButtercreamMaterial('#FFFDF6', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addCitrusSlice(g, Math.cos(a) * 0.40, H + 0.05, Math.sin(a) * 0.40, 1.1, a, i % 2 === 0);
      }
      addRosemarySprig(g, 0.08, H + 0.04, -0.06, 1.15, 0.4);
      addMintLeaf(g, -0.10, H + 0.05, 0.10, 1.1, 2.5);
      return g;
    }

    // 48. 巧克力草莓瀑布淋面蛋糕
    case 'c48_choco_berry': {
      const side = createButtercreamMaterial('#F6ECE2', { roughness: 0.46 });
      const top = createButtercreamMaterial('#48261A', { roughness: 0.16 });
      makeCylinderCake(g, R, H, side, top);
      addGanacheDripSkirt(g, R, H, 0.40, 0x3D1E13, { roughness: 0.12, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xFFFBF2, 1.02);
      // Lush waterfall mound of whole & halved strawberries
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        if (i % 2 === 0) addStrawberryWhole(g, Math.cos(a) * 0.46, H + 0.02, Math.sin(a) * 0.46, 1.32, 0.25, -a);
        else addStrawberryHalf(g, Math.cos(a) * 0.46, H + 0.02, Math.sin(a) * 0.46, 1.28, -a + Math.PI / 2);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.20, H + 0.08, Math.sin(a) * 0.20, 1.26, 0.15, -a);
      }
      addMintLeaf(g, 0, H + 0.20, 0.06, 1.2, 0.5);
      return g;
    }

    // 49. 韩式奶油小熊生日蛋糕
    case 'c49_korean_bear': {
      const side = createButtercreamMaterial('#FFF7EB', { roughness: 0.48 });
      const top = createButtercreamMaterial('#FFF7EB', { roughness: 0.46 });
      makeCylinderCake(g, R, H * 0.92, side, top);
      const yT = H * 0.92;
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFFF5E6, 0.74);
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xF8DFC6, 1.04);
      // Plump sculpted Korean buttercream bear sitting happily slightly forward (clear of rear candles!)
      addSculptedCreamBear(g, 0, yT, 0.14, 1.22);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        addStrawberryHalf(g, Math.cos(a) * 0.54, yT, Math.sin(a) * 0.54, 0.98, -a + Math.PI / 2);
      }
      return g;
    }

    // 50. 法式马卡龙鲜花奶油蛋糕
    case 'c50_macaron_floral': {
      const side = createButtercreamMaterial('#FCEEF2', { style: 'ombre', topHex: '#F9DCE5', accentHex: '#FFF9FA', roughness: 0.46 });
      const top = createButtercreamMaterial('#FCEEF2', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFFF7F9, 0.74);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFF7F9, 1.02);
      // Pastel French macarons + sculpted pink & ivory roses
      const macCols = [0xF5B5C6, 0xF8E098, 0xB8DFD0, 0xD8C2E8, 0xF7C6A8, 0xF5B5C6];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addMacaron(g, Math.cos(a) * 0.52, H + 0.10, Math.sin(a) * 0.52, macCols[i], 1.28, 0.22, -a + Math.PI / 2);
      }
      addEdibleRose(g, -0.16, H + 0.01, 0.12, 0xEC8EA6, 1.44);
      addEdibleRose(g, 0.18, H + 0.01, 0.04, 0xF6C6D2, 1.38);
      addEdibleRose(g, 0.02, H + 0.01, -0.22, 0xFFF5EC, 1.32);
      addGoldLeafFlake(g, 0.04, H + 0.15, 0.16, 1.25);
      return g;
    }

    default:
      return null;
  }
}

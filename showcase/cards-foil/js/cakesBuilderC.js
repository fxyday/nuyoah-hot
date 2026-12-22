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

    // 39. 双色鲜蜜瓜哈密瓜奶油（全新替换爆款！）
    case 'c39_melon_cream': {
      const side = createButtercreamMaterial('#FFFDF8', { roughness: 0.44 });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.42 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 24, 0xFFFDF7, 0.74);
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF8, 1.06);
      // Generous glistening dome of alternating emerald honeydew & amber cantaloupe scooped melon balls!
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addMelonBall(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 0.122, i % 2 === 0);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        addMelonBall(g, Math.cos(a) * 0.24, H + 0.09, Math.sin(a) * 0.24, 0.118, i % 2 === 1);
      }
      addMelonBall(g, 0, H + 0.15, 0.06, 0.124, true);
      // Translucent pale-green melon jelly cubes & rosemary sprig
      const jelMat = sMat(0xDCF2B8, { roughness: 0.10, clearcoat: 0.95, transparent: true, opacity: 0.80 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        const jb = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.085), jelMat);
        jb.position.set(Math.cos(a) * 0.36, H + 0.13, Math.sin(a) * 0.36);
        jb.rotation.y = a;
        g.add(jb);
      }
      addRosemarySprig(g, 0.14, H + 0.16, 0.18, 1.12, 0.6);
      addMintLeaf(g, -0.16, H + 0.16, 0.14, 1.1, 2.3);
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
      // Authentic butterfly twin-lobed roasted walnut halves perched on rosettes!
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addWalnutHalf(g, Math.cos(a) * 0.58, H + 0.04, Math.sin(a) * 0.58, 1.25, -a + Math.PI / 2);
      }
      addRosemarySprig(g, 0, H + 0.02, 0.08, 1.08, 0.6);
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
        addWalnutHalf(g, Math.cos(a) * 0.56, H + 0.05, Math.sin(a) * 0.56, 1.22, -a + Math.PI / 2);
        addCoffeeBean(g, Math.cos(a + 0.45) * 0.38, H + 0.03, Math.sin(a + 0.45) * 0.38, 1.18, a);
      }
      return g;
    }

    // 43. 法式杏仁草莓芙蕾杰（Fraisier — 整圈真实 3D 立体草莓切片贴壁围边！）
    case 'c43_fraisier': {
      const side = createLayeredSideMaterial({ spongeHex: '#EDD08E', creamHex: '#FCF0CA', fruitType: 'none', layers: 2, nakedAmount: 0.05 });
      const top = createButtercreamMaterial('#F6C6CE', { roughness: 0.36 });
      makeCylinderCake(g, R, H * 0.92, side, top);
      const yT = H * 0.92;
      // 18 unmistakable tightly aligned sculpted 3D heart-shaped strawberry slices lining the entire mousseline wall!
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const sl = addStrawberrySideSlice(g, Math.cos(a) * (R + 0.010), yT * 0.49, Math.sin(a) * (R + 0.010), -a + Math.PI / 2, 1.24);
        sl.scale.y *= 1.12;
      }
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFFBF2, 1.02);
      // Lush crown of watertight halved & whole glossy strawberries + sculpted mint leaves
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        if (i % 2 === 0) addStrawberryHalf(g, Math.cos(a) * 0.46, yT, Math.sin(a) * 0.46, 1.28, -a + Math.PI / 2, 0.22);
        else addStrawberryWhole(g, Math.cos(a) * 0.46, yT, Math.sin(a) * 0.46, 1.24, 0.18, -a);
      }
      addStrawberryWhole(g, 0, yT + 0.01, 0.10, 1.34, 0.08, 0.3);
      addMintLeaf(g, 0.16, yT + 0.06, 0.18, 1.12, 0.6);
      addMintLeaf(g, -0.18, yT + 0.06, 0.14, 1.05, 2.5);
      return g;
    }

    // 44. 草莓芭蕾丝带蝴蝶结（全新替换 2026 断货爆款！）
    case 'c44_strawberry_ribbon': {
      const side = createButtercreamMaterial('#FFFDF9', { roughness: 0.44 });
      const top = createButtercreamMaterial('#FFFDF9', { roughness: 0.42 });
      makeCylinderCake(g, R, H, side, top);
      addShellBorder(g, R * 0.99, 0.03, 28, 0xFFFBF5, 0.72);
      addPipedRosetteRing(g, R * 0.84, H, 18, 0xFFFDF9, 1.04);
      // 6 sculpted glossy blush-pink satin ballet ribbon bows spaced gracefully around cake sides!
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addSatinBalletBow(g, Math.cos(a) * (R + 0.022), H * 0.62, Math.sin(a) * (R + 0.022), -a + Math.PI / 2, 0xEA8FA6, 1.32);
      }
      // Lush crown of glossy red whole & halved strawberries + champagne pearl dragees
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        if (i % 2 === 0) addStrawberryWhole(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 1.30, 0.22, -a);
        else addStrawberryHalf(g, Math.cos(a) * 0.48, H, Math.sin(a) * 0.48, 1.28, -a + Math.PI / 2, 0.24);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addStrawberryWhole(g, Math.cos(a) * 0.19, H + 0.03, Math.sin(a) * 0.19, 1.24, 0.14, -a);
      }
      const pearlMat = sMat(0xFFFDF6, { roughness: 0.12, metalness: 0.25, clearcoat: 1.0 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), pearlMat);
        p.position.set(Math.cos(a) * 0.66, H + 0.03, Math.sin(a) * 0.66);
        g.add(p);
      }
      addMintLeaf(g, 0.14, H + 0.09, 0.18, 1.1, 0.6);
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

    // 49. 芒果草莓双拼鲜果奶油（左右半边分别嵌入真实 3D 芒果块与 3D 草莓切片！）
    case 'c49_mango_berry_duo': {
      const side = createLayeredSideMaterial({ spongeHex: '#EED08E', creamHex: '#FFFDF7', fruitType: 'none', layers: 3, nakedAmount: 0.48 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, top);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cx = Math.cos(a), cz = Math.sin(a);
        if (cx >= 0) addStrawberrySideSlice(g, cx * (R + 0.008), H * 0.50, cz * (R + 0.008), -a + Math.PI / 2, 0.88);
        else addMangoCube(g, cx * (R - 0.025), H * 0.50, cz * (R - 0.025), 0.105, 0.05, -a, 0.08);
      }
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF7, 1.06);
      // Center piped ivory cream divider splitting left (mango) & right (strawberry)
      for (let z = -3; z <= 3; z++) {
        addPipedRosette(g, 0, H, z * 0.16, 0xFFFDF8, 0.96);
      }
      // Left half (-X): abundant glistening beveled ripe golden mango chunks!
      const mangoSpots = [
        [-0.24, 0.06, 0.28], [-0.44, 0.06, 0.18], [-0.48, 0.06, -0.04],
        [-0.36, 0.06, -0.26], [-0.22, 0.06, -0.38], [-0.24, 0.06, 0.02],
        [-0.32, 0.14, 0.10], [-0.28, 0.14, -0.14], [-0.18, 0.12, 0.22]
      ];
      mangoSpots.forEach(([mx, my, mz], i) => {
        addMangoCube(g, mx, H + my, mz, 0.155, 0.12 * (i % 2 ? 1 : -1), i * 0.7, 0.09);
      });
      // Right half (+X): abundant plump glossy whole & halved fresh strawberries!
      const berrySpots = [
        [0.26, 0.30, true], [0.46, 0.16, false], [0.48, -0.06, true],
        [0.36, -0.28, false], [0.22, -0.40, true], [0.24, 0.04, false],
        [0.30, 0.16, true], [0.28, -0.14, true]
      ];
      berrySpots.forEach(([bx, bz, isWhole], i) => {
        if (isWhole) addStrawberryWhole(g, bx, H + (i >= 6 ? 0.04 : 0), bz, 1.24, 0.18, -i * 0.6);
        else addStrawberryHalf(g, bx, H, bz, 1.22, -i * 0.7 + 0.5, 0.25);
      });
      addBlueberry(g, -0.08, H + 0.10, 0.20, 1.22);
      addBlueberry(g, 0.08, H + 0.10, 0.14, 1.20);
      addMintLeaf(g, 0, H + 0.14, 0.06, 1.15, 0.5);
      addMintLeaf(g, -0.04, H + 0.14, -0.08, 1.05, 2.7);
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

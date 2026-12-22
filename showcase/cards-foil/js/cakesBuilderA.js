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
  makeArtisanCakeBody,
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
  addTaroMochiNest,
  addDurianFleshMound,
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

function makeCylinderCake(grp, r, h, sideMat, topMat, opts = {}) {
  return makeArtisanCakeBody(grp, r, h, sideMat, topMat, opts);
}

export function buildCakeA(id) {
  const g = new THREE.Group();
  const R = 0.84;
  const H = 0.68;

  switch (id) {
    // 01. 经典黑森林樱桃巧克力蛋糕
    case 'c01_black_forest': {
      const side = createLayeredSideMaterial({ spongeHex: '#5E3625', creamHex: '#FFFBF2', fruitType: 'none', layers: 3, nakedAmount: 0.16 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cocoa_top'), roughness: 0.72 });
      const whiteCap = createButtercreamMaterial('#FFFBF2', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, whiteCap, { kind: 'naked' });
      const cocoaDisc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.58, R * 0.58, 0.012, 36), top);
      cocoaDisc.position.y = H + 0.004;
      g.add(cocoaDisc);
      addCrumbleRim(g, R, 0.02, 0.16, [0x522D1E, 0x683B28, 0x422216], 150);
      addPipedRosetteRing(g, R * 0.82, H, 16, 0xFFFDF7, 1.08);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.12;
        addCherry(g, Math.cos(a) * R * 0.58, H, Math.sin(a) * R * 0.58, 1.22, true);
      }
      // Lush 54 overlapping warm-mahogany dark chocolate bark shavings wrapping the entire wall!
      for (let i = 0; i < 54; i++) {
        const a = (i / 54) * Math.PI * 2 + (i % 3) * 0.04;
        const yy = 0.11 + ((i * 0.37) % 1) * (H - 0.20);
        const col = i % 2 === 0 ? 0x5B3322 : 0x4A2719;
        addChocolateCurl(g, Math.cos(a) * (R + 0.022), yy, Math.sin(a) * (R + 0.022), 0.92 + (i % 3) * 0.16, (i % 3 - 1) * 0.42, -a + Math.PI / 2, (i % 2 ? 0.34 : -0.28), col);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addChocolateCurl(g, Math.cos(a) * 0.26, H + 0.028, Math.sin(a) * 0.26, 0.64, Math.PI / 2, a, 0.2, 0x5D3524);
      }
      return g;
    }

    // 02. 鲜草莓动物奶油蛋糕（有机手刮半裸抹面 + 全整颗饱满草莓簇拥穹顶！）
    case 'c02_strawberry': {
      const side = createLayeredSideMaterial({ spongeHex: '#ECCE8E', creamHex: '#FFFDF8', fruitType: 'strawberry', layers: 3, nakedAmount: 0.62 });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF8, 1.06);
      // Natural overlapping mound of 16 WHOLE plump Hongyan strawberries (ZERO awkward half-berries!)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rad = 0.47 + (i % 2) * 0.04;
        addStrawberryWhole(g, Math.cos(a) * rad, H, Math.sin(a) * rad, 1.24, 0.32 + (i % 3) * 0.08, -a);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.35;
        addStrawberryWhole(g, Math.cos(a) * 0.22, H + 0.05, Math.sin(a) * 0.22, 1.20, 0.20, -a);
      }
      addStrawberryWhole(g, 0, H + 0.09, 0.04, 1.28, 0.08, 0.4);
      addMintLeaf(g, 0.20, H + 0.11, 0.22, 1.12, 0.5);
      addMintLeaf(g, -0.22, H + 0.10, -0.10, 1.06, 2.4);
      return g;
    }

    // 03. 鲜芒果动物奶油蛋糕（有机半裸抹面 + 手切纤维感鲜芒果自然堆积塔！）
    case 'c03_mango': {
      const side = createLayeredSideMaterial({ spongeHex: '#F0D48C', creamHex: '#FFF9EC', fruitType: 'mango', layers: 3, nakedAmount: 0.60 });
      const top = createButtercreamMaterial('#FFF9EC', { roughness: 0.45 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.05);
      // Abundant natural overlapping pyramid of 28 irregular knife-cut fibrous golden mango chunks!
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * Math.PI * 2;
        addMangoCube(g, Math.cos(a) * 0.46, H + 0.055, Math.sin(a) * 0.46, 0.162, 0.18, a, 0.12);
      }
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.22;
        addMangoCube(g, Math.cos(a) * 0.27, H + 0.135, Math.sin(a) * 0.27, 0.155, -0.15, a, 0.18);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        addMangoCube(g, Math.cos(a) * 0.11, H + 0.205, Math.sin(a) * 0.11, 0.148, 0.14, a, -0.10);
      }
      addMangoCube(g, 0.0, H + 0.255, 0.02, 0.142, 0.08, 0.9, -0.05);
      addMintLeaf(g, 0.16, H + 0.27, 0.14, 1.18, 0.6);
      addMintLeaf(g, -0.17, H + 0.24, -0.10, 1.08, 2.8);
      return g;
    }

    // 04. 满杯车厘子黑巧流心蛋糕（暖红木醇可可波纹抹面 + 丰盛车厘子山！）
    case 'c04_cherry_drip': {
      const side = createButtercreamMaterial('#663C2B', { roughness: 0.50 });
      const top = createButtercreamMaterial('#563122', { roughness: 0.30 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.16, [0x4B281B, 0x623726, 0x764532], 150);
      addGanacheDripSkirt(g, R, H, 0.34, 0x4A2518, { roughness: 0.14, count: 22 });
      addPipedRosetteRing(g, R * 0.82, H + 0.02, 16, 0xB8927B, 1.05);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addCherry(g, Math.cos(a) * 0.46, H + 0.02, Math.sin(a) * 0.46, 1.22, true);
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        addCherry(g, Math.cos(a) * 0.23, H + 0.08, Math.sin(a) * 0.23, 1.18, true);
      }
      addCherry(g, 0, H + 0.14, 0.02, 1.24, true);
      addGoldLeafFlake(g, 0.32, H + 0.14, 0.25, 1.1);
      addGoldLeafFlake(g, -0.28, H + 0.15, -0.20, 0.9);
      return g;
    }

    // 05. 猫山王榴莲千层蛋糕（连续 3D 无缝波浪千层皮 + 均匀手抹猫山王榴莲肉抹面！）
    case 'c05_durian_crepe': {
      const { sideMat, topMat } = createCrepeStackMaterials('#E8CF92', '#F8E8AA', '#B87A34', 16);
      makeCylinderCake(g, R, H * 0.96, sideMat, topMat, { kind: 'crepe', layers: 16 });
      const yT = H * 0.96;
      addPipedRosetteRing(g, R * 0.82, yT, 16, 0xFFF9E6, 1.04);
      // Evenly hand-spread creamy wavy Musang King durian flesh frosting mound (matches cake-v2-05.jpg!)
      addDurianFleshMound(g, yT, 0.58);
      addMintLeaf(g, 0.04, yT + 0.135, 0.04, 1.18, 0.45);
      addMintLeaf(g, -0.05, yT + 0.132, -0.03, 1.05, 2.75);
      return g;
    }

    // 06. 海盐黑巧饼干咸奶油蛋糕
    case 'c06_oreo_seasalt': {
      const side = createButtercreamMaterial('#F6F1E7', { style: 'flecked', accentHex: '#3A2822', roughness: 0.50 });
      const top = createButtercreamMaterial('#F6F1E7', { style: 'flecked', accentHex: '#3A2822', roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.20, [0x423028, 0x574036, 0x32231D], 170);
      addGanacheDripSkirt(g, R, H, 0.32, 0x4A291D, { roughness: 0.14, count: 22 });
      const creamBed = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.78, R * 0.80, 0.032, 40),
        createButtercreamMaterial('#FAF6EE', { style: 'flecked', accentHex: '#3B2822', roughness: 0.44 })
      );
      creamBed.position.y = H + 0.028;
      creamBed.receiveShadow = true;
      g.add(creamBed);
      addPipedRosetteRing(g, R * 0.79, H + 0.03, 16, 0xFFFDF8, 1.06);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSandwichCookie(g, Math.cos(a) * R * 0.58, H + 0.155, Math.sin(a) * R * 0.58, 1.18, -a + Math.PI / 2, -0.26);
      }
      for (let i = 0; i < 48; i++) {
        const a = i * 2.399;
        const d = Math.sqrt(i / 48) * 0.34;
        const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.019 + (i % 3) * 0.006, 0), sMat(0x3D2A22, { roughness: 0.78 }));
        c.position.set(Math.cos(a) * d, H + 0.048, Math.sin(a) * d);
        g.add(c);
      }
      return g;
    }

    // 07. 芋泥肉松麻薯奶油蛋糕（极薄 7 折压纹芋泥丝带 + 细紫芋泥巢托举扑粉麻薯 + 浓密酥松海苔肉松围边！）
    case 'c07_taro_mochi': {
      const side = createButtercreamMaterial('#CBB2CF', { roughness: 0.54 });
      const top = createButtercreamMaterial('#D3BCD6', { roughness: 0.50 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted', waveAmp: 0.008 });
      addCrumbleRim(g, R, 0.02, 0.34, [0xD69A4C, 0xBC7E34, 0xE6B468, 0x2F492A], 290);
      // Ultra-delicate thin 7-fold silk-pleated purple taro ribbon across center (matches Image 5 Left 1:1!)
      addTaroRibbons(g, H, 0.45, 0xB890C6);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const mx = Math.cos(a) * R * 0.67;
        const mz = Math.sin(a) * R * 0.67;
        // Delicate thin fluted purple taro cradle under each snowy flour-dusted mochi cushion!
        addTaroMochiNest(g, mx, H, mz, 0xB890C6);
        addMochiBall(g, mx, H + 0.016, mz, 0.102, 0xFAF6EE);
        const a2 = a + Math.PI / 8;
        addPipedRosette(g, Math.cos(a2) * R * 0.80, H, Math.sin(a2) * R * 0.80, 0xFFFBF0, 1.04);
      }
      return g;
    }

    // 08. 生椰拿铁厚乳可可蛋糕（轻盈弯曲烤椰片堆叠 + 奶白晶莹椰果冻 + 雕刻咖啡豆！）
    case 'c08_coconut_latte': {
      const side = createButtercreamMaterial('#DFCAB2', { roughness: 0.48 });
      const top = createButtercreamMaterial('#E6D4BE', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.24, [0xF6E8D0, 0xD69E58, 0xB87A38, 0xFFFBF2], 210);
      addGanacheDripSkirt(g, R, H, 0.32, 0x522B1A, { roughness: 0.14, count: 22 });
      // Bright creamy coconut-latte foam swirl bed inside the drip rim (matches cake-v2-08.jpg!)
      const foamBed = new THREE.Mesh(
        new THREE.CylinderGeometry(R * 0.78, R * 0.80, 0.032, 42),
        createButtercreamMaterial('#F8EFE2', { roughness: 0.46 })
      );
      foamBed.position.y = H + 0.024;
      foamBed.receiveShadow = true;
      g.add(foamBed);
      addPipedRosetteRing(g, R * 0.81, H + 0.028, 16, 0xFFFBF2, 1.06);

      // Natural layered cluster of 14 thin curved golden-edged toasted coconut flakes in center!
      const chipSpots = [
        [0.0, 0.055, 0.02, 1.15, 0.2, 0.26],
        [0.14, 0.068, 0.08, 1.08, 1.1, 0.42],
        [-0.14, 0.062, 0.10, 1.10, -0.8, 0.36],
        [0.06, 0.088, -0.10, 1.05, 2.2, 0.52],
        [-0.12, 0.082, -0.12, 1.08, -2.1, 0.48],
        [0.24, 0.052, -0.04, 1.02, 0.7, 0.34],
        [-0.25, 0.052, -0.02, 1.04, 2.5, 0.32],
        [0.04, 0.105, 0.12, 0.98, 1.6, 0.58],
        [-0.04, 0.112, -0.02, 1.02, -0.4, 0.62],
        [0.18, 0.054, 0.22, 0.96, -1.2, 0.30],
        [-0.18, 0.054, 0.22, 0.98, 1.4, 0.28],
        [0.16, 0.054, -0.22, 0.96, 2.8, 0.34],
        [-0.16, 0.054, -0.22, 0.96, -2.7, 0.30],
        [0.0, 0.054, 0.28, 0.95, 0.5, 0.25]
      ];
      chipSpots.forEach(([cx, cy, cz, sc, ry, tl]) => {
        addToastedCoconutChip(g, cx, H + cy, cz, sc, ry, tl);
      });

      // 5 translucent milky-pearl soft-beveled nata-de-coco coconut jelly cubes (matches cake-v2-08.jpg!)
      const jShape = new THREE.Shape();
      const jw = 0.046;
      jShape.moveTo(-jw + 0.012, -jw);
      jShape.lineTo(jw - 0.012, -jw); jShape.quadraticCurveTo(jw, -jw, jw, -jw + 0.012);
      jShape.lineTo(jw, jw - 0.012); jShape.quadraticCurveTo(jw, jw, jw - 0.012, jw);
      jShape.lineTo(-jw + 0.012, jw); jShape.quadraticCurveTo(-jw, jw, -jw, jw - 0.012);
      jShape.lineTo(-jw, -jw + 0.012); jShape.quadraticCurveTo(-jw, -jw, -jw + 0.012, -jw);
      const jellyGeo = new THREE.ExtrudeGeometry(jShape, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 3 });
      jellyGeo.center();
      const jellyMat = sMat(0xF6F2EB, { roughness: 0.16, clearcoat: 0.72, clearcoatRoughness: 0.18, transparent: true, opacity: 0.80 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.35;
        const jb = new THREE.Mesh(jellyGeo, jellyMat);
        jb.position.set(Math.cos(a) * 0.36, H + 0.072, Math.sin(a) * 0.36);
        jb.rotation.set(0.08 * (i % 2 ? 1 : -1), a + 0.4, 0.06);
        jb.castShadow = true;
        g.add(jb);
      }
      // 5 authentic carved dark roasted espresso beans nestled around perimeter!
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.98;
        addCoffeeBean(g, Math.cos(a) * 0.44, H + 0.046, Math.sin(a) * 0.44, 1.32, a + 0.5);
      }
      return g;
    }

    // 09. 意式经典手指饼干提拉米苏（紧实肩并肩胖手指饼干围边 + 丝绒可可穹顶！）
    case 'c09_tiramisu': {
      const side = createButtercreamMaterial('#F6EEDB', { roughness: 0.5 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('cocoa_top'), roughness: 0.86 });
      const tR = R * 0.88;
      const tH = H * 0.90;
      makeCylinderCake(g, tR, tH, side, top, { kind: 'smooth' });
      // Gently convex velvety sifted cocoa powder mound on top!
      const cocoaDome = new THREE.Mesh(new THREE.SphereGeometry(tR * 0.86, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.28), top);
      cocoaDome.scale.set(1, 0.26, 1);
      cocoaDome.position.y = tH - 0.13;
      g.add(cocoaDome);
      addLadyfingerRing(g, tR, tH + 0.05, 22, 0xE9DAC2);
      addPipedRosetteRing(g, tR * 0.78, tH, 16, 0xFFFBF0, 0.98);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        addCoffeeBean(g, Math.cos(a) * tR * 0.76, tH + 0.11, Math.sin(a) * tR * 0.76, 1.18, a);
      }
      return g;
    }

    // 10. 宇治抹茶红豆白玉蛋糕
    case 'c10_matcha_bean': {
      const side = createLayeredSideMaterial({ spongeHex: '#7A9652', creamHex: '#9EB778', fruitType: 'redbean', layers: 3, nakedAmount: 0.70 });
      const top = new THREE.MeshStandardMaterial({ map: createFruitCutTexture('matcha_top'), roughness: 0.82 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.80, H, 14, 0xFFFBF0, 1.0);
      const beanMat = sMat(0x6D222B, { roughness: 0.26 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addMochiBall(g, Math.cos(a) * R * 0.62, H, Math.sin(a) * R * 0.62, 0.082, 0xFAF6EE);
        const a2 = a + Math.PI / 7;
        for (let b = 0; b < 4; b++) {
          const bm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), beanMat);
          bm.scale.set(1.25, 0.85, 0.9);
          bm.position.set(Math.cos(a2) * R * 0.62 + (b - 1.5) * 0.034, H + 0.032, Math.sin(a2) * R * 0.62 + (b % 2) * 0.028);
          g.add(bm);
        }
      }
      addMintLeaf(g, 0.05, H + 0.02, 0.02, 1.05, 0.4);
      addMintLeaf(g, -0.06, H + 0.02, -0.02, 0.98, 2.9);
      return g;
    }

    // 11. 开心果树莓奶油蛋糕（外圈单环 8 颗树莓 + 中央留空满铺烘焙开心果碎与开心果酱淋丝！）
    case 'c11_pistachio': {
      const side = createButtercreamMaterial('#B5C690', { roughness: 0.50 });
      const top = createButtercreamMaterial('#BCCB99', { roughness: 0.48 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.24, [0x7EA444, 0xA8C662, 0x628032, 0xC8A86B], 210);
      addPipedRosetteRing(g, R * 0.82, H, 16, 0xC9D7A8, 1.05);
      // Clean single outer ring of 8 plump velvety ruby raspberries (leaving center open per cake-v2-11.jpg & user feedback!)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.20;
        addRaspberry(g, Math.cos(a) * R * 0.60, H, Math.sin(a) * R * 0.60, 1.26);
      }
      // Open center: glossy roasted pistachio-paste zigzag drizzle + abundant chopped roasted pistachio nut fragments!
      const sauceMat = sMat(0x7FA338, { roughness: 0.20, clearcoat: 0.64 });
      const drizzlePts = [];
      for (let i = 0; i <= 44; i++) {
        const t = i / 44;
        const zz = -0.34 + t * 0.68;
        const env = Math.sqrt(Math.max(0.06, 1 - Math.pow((t - 0.5) * 1.88, 2)));
        const xx = Math.sin(t * Math.PI * 6.0) * 0.34 * env;
        drizzlePts.push(new THREE.Vector3(xx, H + 0.022, zz));
      }
      const dCurve = new THREE.CatmullRomCurve3(drizzlePts);
      const dMesh = new THREE.Mesh(new THREE.TubeGeometry(dCurve, 90, 0.015, 7, false), sauceMat);
      dMesh.scale.set(1, 0.52, 1);
      g.add(dMesh);

      const nutMats = [
        sMat(0x7FA83E, { roughness: 0.68 }),
        sMat(0x9EC258, { roughness: 0.64 }),
        sMat(0x5E7E2E, { roughness: 0.72 }),
        sMat(0xC9A86A, { roughness: 0.66 })
      ];
      const nutGeo = new THREE.DodecahedronGeometry(0.025, 0);
      for (let i = 0; i < 58; i++) {
        const a = i * 2.39996;
        const d = Math.sqrt((i + 0.5) / 58) * 0.38;
        const n = new THREE.Mesh(nutGeo, nutMats[i % nutMats.length]);
        n.scale.set(0.75 + (i % 4) * 0.24, 0.44 + (i % 3) * 0.16, 0.68 + ((i + 1) % 3) * 0.22);
        n.position.set(Math.cos(a) * d, H + 0.014, Math.sin(a) * d);
        n.rotation.set(i * 0.9, a, i * 1.3);
        n.castShadow = true;
        g.add(n);
      }
      addMintLeaf(g, 0.30, H + 0.04, -0.24, 1.12, 0.8);
      addMintLeaf(g, -0.32, H + 0.04, 0.22, 1.10, 2.5);
      return g;
    }

    // 12. 经典红丝绒奶油芝士蛋糕（浓密丝绒绯红蛋糕碎环 + 饱满红颜草莓冠！）
    case 'c12_red_velvet': {
      const side = createLayeredSideMaterial({ spongeHex: '#821B24', creamHex: '#FFFDF8', fruitType: 'none', layers: 3, nakedAmount: 0.66, crumbHex: '#7A161F' });
      const top = createButtercreamMaterial('#FFFDF8', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addCrumbleRim(g, R, 0.02, 0.20, [0x7E1720, 0x99242E, 0x631118], 200);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFDF8, 1.04);
      // Lush dense velvety crimson sponge-crumb ring bed across top!
      const cMats = [sMat(0x881A24, { roughness: 0.88 }), sMat(0x9E2430, { roughness: 0.86 }), sMat(0x6E121A, { roughness: 0.90 })];
      const cGeo = new THREE.DodecahedronGeometry(0.024, 0);
      for (let i = 0; i < 140; i++) {
        const a = i * 2.39996;
        const d = 0.14 + Math.sqrt((i + 0.5) / 140) * 0.44;
        const c = new THREE.Mesh(cGeo, cMats[i % 3]);
        c.scale.set(0.75 + (i % 4) * 0.22, 0.45 + (i % 3) * 0.18, 0.72 + ((i + 1) % 3) * 0.22);
        c.position.set(Math.cos(a) * d, H + 0.016, Math.sin(a) * d);
        c.rotation.set(i * 1.1, a, i * 0.7);
        g.add(c);
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.35;
        addStrawberryWhole(g, Math.cos(a) * 0.36, H + 0.015, Math.sin(a) * 0.36, 1.24, 0.30, -a);
      }
      addStrawberryWhole(g, 0, H + 0.03, 0.06, 1.28, 0.12, 0.3);
      return g;
    }

    // 13. 法式栗子泥蒙布朗奶油蛋糕
    case 'c13_mont_blanc': {
      const base = createButtercreamMaterial('#9B6E50', { biscuitBaseHex: '#CE9F58', roughness: 0.60 });
      const mbR = R * 0.88;
      const mbH = H * 0.88;
      makeCylinderCake(g, mbR * 0.94, mbH, base, base, { kind: 'smooth', biscuitBase: 0xC89852 });
      addMontBlancStrands(g, mbR * 1.01, mbH + 0.06, 0x9E7152);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        addCandiedChestnut(g, Math.cos(a) * 0.42, mbH + 0.02, Math.sin(a) * 0.42, 1.24);
        addPipedRosette(g, Math.cos(a + Math.PI / 4) * 0.42, mbH + 0.02, Math.sin(a + Math.PI / 4) * 0.42, 0xFFFDF7, 1.0);
      }
      addCandiedChestnut(g, 0, mbH + 0.06, 0.06, 1.34);
      addGoldLeafFlake(g, 0, mbH + 0.25, 0.06, 1.25);
      return g;
    }

    // 14. 鲜果什锦动物奶油裸蛋糕
    case 'c14_assorted_fruit': {
      const side = createLayeredSideMaterial({ spongeHex: '#EBC982', creamHex: '#FFFDF7', fruitType: 'none', layers: 3, nakedAmount: 0.66 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.46 });
      makeCylinderCake(g, R, H, side, top, { kind: 'naked' });
      addPipedRosetteRing(g, R * 0.84, H, 16, 0xFFFDF7, 1.06);
      // Abundant overflowing medley of WHOLE berries, blooming figs, fibrous mango & Shine Muscat!
      addFigWedge(g, -0.26, H, -0.18, 1.18, 0.6);
      addFigWedge(g, 0.28, H, 0.16, 1.18, -2.1);
      addStrawberryWhole(g, -0.36, H, 0.22, 1.22, 0.34, 0.4);
      addStrawberryWhole(g, 0.36, H, -0.20, 1.22, 0.32, -1.2);
      addStrawberryWhole(g, 0.04, H, -0.38, 1.20, 0.28, 0.2);
      addStrawberryWhole(g, 0.02, H, 0.36, 1.20, 0.30, 2.8);
      addMangoCube(g, -0.09, H + 0.07, 0.10, 0.155, 0.12, 0.4, 0.1);
      addMangoCube(g, 0.12, H + 0.07, -0.06, 0.150, -0.12, 0.9, 0.06);
      addMangoCube(g, -0.02, H + 0.14, 0.02, 0.145, 0.1, 1.5, -0.08);
      addShineMuscatWhole(g, -0.18, H + 0.02, 0.34, 1.18, 0.2);
      addShineMuscatWhole(g, 0.34, H + 0.02, 0.04, 1.16, -0.8);
      addShineMuscatWhole(g, -0.32, H + 0.02, -0.02, 1.14, 1.1);
      addBlueberry(g, 0.18, H + 0.02, 0.34, 1.24);
      addBlueberry(g, -0.34, H + 0.02, -0.10, 1.22);
      addBlueberry(g, 0.20, H + 0.02, -0.32, 1.22);
      addBlueberry(g, -0.14, H + 0.02, -0.34, 1.20);
      addRosemarySprig(g, 0.18, H + 0.03, -0.30, 1.15, 0.5);
      return g;
    }

    // 15. 晴王青提茉莉清茶奶油蛋糕（全整颗透亮晴王青提饱满堆积，零半颗！）
    case 'c15_shine_muscat': {
      const side = createButtercreamMaterial('#FFFDF7', { roughness: 0.46 });
      const top = createButtercreamMaterial('#FFFDF7', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addShellBorder(g, R, 0.02, 28, 0xFFFBF0, 0.86);
      addPipedRosetteRing(g, R * 0.83, H, 16, 0xFFFBF0, 1.06);
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * Math.PI * 2;
        addShineMuscatWhole(g, Math.cos(a) * 0.50, H + 0.01, Math.sin(a) * 0.50, 1.16, a);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        addShineMuscatWhole(g, Math.cos(a) * 0.29, H + 0.075, Math.sin(a) * 0.29, 1.14, a);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.5;
        addShineMuscatWhole(g, Math.cos(a) * 0.12, H + 0.125, Math.sin(a) * 0.12, 1.12, a);
      }
      addShineMuscatWhole(g, 0, H + 0.16, 0.02, 1.16, 0.4);
      addJasmineFlower(g, 0.26, H + 0.18, 0.22, 1.32);
      addJasmineFlower(g, -0.28, H + 0.18, -0.08, 1.26);
      addJasmineFlower(g, 0.04, H + 0.19, -0.28, 1.24);
      addMintLeaf(g, -0.32, H + 0.15, 0.16, 1.05, 1.2);
      addMintLeaf(g, 0.30, H + 0.15, -0.14, 1.05, 4.1);
      return g;
    }

    // 16. 焦糖海盐脆脆坚果奶油蛋糕
    case 'c16_caramel_nut': {
      const side = createButtercreamMaterial('#E2CCA8', { roughness: 0.48 });
      const top = createButtercreamMaterial('#DFC6A0', { roughness: 0.44 });
      makeCylinderCake(g, R, H, side, top, { kind: 'frosted' });
      addCrumbleRim(g, R, 0.02, 0.22, [0xE5C694, 0xB87E40, 0x8F5A26], 185);
      // Warm translucent amber salted caramel drip (not harsh orange!)
      addGanacheDripSkirt(g, R, H, 0.32, 0xC27428, { roughness: 0.12, metalness: 0.04, count: 20 });
      addPipedRosetteRing(g, R * 0.80, H + 0.02, 16, 0xEFE0C6, 1.0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addHazelnut(g, Math.cos(a) * 0.56, H + 0.03, Math.sin(a) * 0.56, 1.18, true);
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), sMat(0x4A291B, { roughness: 0.24 }));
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
        wavy: false,
        roughness: 0.42
      });
      const top = createButtercreamMaterial('#C2A3CE', { wavy: false, roughness: 0.36 });
      makeCylinderCake(g, R, H, side, top, { kind: 'smooth', biscuitBase: 0xBA8B50 });
      addPipedRosetteRing(g, R * 0.84, H, 20, 0xFFFDF8, 0.82);
      const rings = [{ r: 0.55, n: 16, y: 0 }, { r: 0.34, n: 12, y: 0.055 }, { r: 0.15, n: 6, y: 0.095 }];
      rings.forEach(rg => {
        for (let i = 0; i < rg.n; i++) {
          const a = (i / rg.n) * Math.PI * 2 + rg.r * 2;
          addBlueberry(g, Math.cos(a) * rg.r, H + rg.y, Math.sin(a) * rg.r, 1.34);
        }
      });
      addBlueberry(g, 0, H + 0.13, 0.02, 1.40);
      addMintLeaf(g, -0.22, H + 0.14, -0.20, 1.15, 2.2);
      addMintLeaf(g, 0.22, H + 0.14, -0.18, 1.1, 0.7);
      return g;
    }

    default:
      return null;
  }
}

// ============================================================
// CAKE CATALOG 20 · C.R.A.F.T. 20 款市面爆款高定 3D 生日蛋糕图鉴引擎
// 深度调研 2025–2026 小红书与精品法甜热销蛋糕款式，100% 独立造型与顶饰：
//   一、法式芭蕾与复古宫廷（01–04）：莓果三层 / 芭蕾丝带蝴蝶结 / Lambeth 复古心形 / 老钱皇冠天鹅
//   二、人气法甜与鲜果系列（05–09）：焦糖巴斯克 / 宇治抹茶提拉米苏 / 开心果树莓千层 / 日系白桃乌龙 / 无花果柑橘裸蛋糕
//   三、新中式东方美学系列（10–12）：折扇柿柿如意 / 青花瓷鎏金蝶 / 桂花米酿竹韵
//   四、童趣萌宠与梦境氛围（13–17）：奶油小熊立体 / 韩系郁金香便当 / 星海蓝莓镜面 / 珍珠贝壳人鱼 / 云朵彩虹棉花糖
//   五、醇香可可与华丽派对（18–20）：黑森林樱桃可可 / 巴黎马卡龙甜心塔 / 向日葵海盐柠檬塔
// ============================================================

import * as THREE from '../../vendor/three.module.js';

export const CAKE_CATEGORIES = [
  { key: 'all',        label: '全部 20 款蛋糕' },
  { key: 'ballet',     label: '法式芭蕾 · 复古 (4)' },
  { key: 'patisserie', label: '人气法甜 · 鲜果 (5)' },
  { key: 'chinese',    label: '新中式 · 东方 (3)' },
  { key: 'cute',       label: '萌宠 · 梦境 (5)' },
  { key: 'party',      label: '可可 · 派对 (3)' }
];

export const CAKE_CATALOG = [
  {
    id: 'cake_01_strawberry', no: '01', coverImg: '../curator/assets/covers/cover-cake-01.jpg', category: 'ballet', palette: 'jomalone',
    name: '三层莓果烛光蛋糕', en: 'TRIPLE BERRY CANDLE',
    swatch: ['#FFF8EE', '#F4B6C4', '#D94348'],
    defaultTitle: 'Happy Birthday',
    defaultBody: '愿你新的一岁，像三层奶油与莓果一样层次丰盈，被暖光与爱意温柔环抱。',
    craftNote: '三层阶梯奶油蛋糕胚 + 珍珠裱花裙边 + 6 颗立体红草莓 + 5 支摇曳彩烛 + 气球'
  },
  {
    id: 'cake_02_ballet_bow', no: '02', coverImg: '../curator/assets/covers/cover-cake-02.jpg', category: 'ballet', palette: 'rose',
    name: '芭蕾丝带蝴蝶结蛋糕', en: 'BALLETCORE RIBBON',
    swatch: ['#FCE9EE', '#D87C94', '#FFFDF8'],
    defaultTitle: 'Sweet Ballet Day',
    defaultBody: '送你一只系着丝绸蝴蝶结的芭蕾蛋糕，愿你永远轻盈优雅、做自己的公主。',
    craftNote: '柔粉双层奶油胚 + 4 只立体真丝缎带双耳蝴蝶结 + 珍珠垂链 + 顶冠丝带结'
  },
  {
    id: 'cake_03_lambeth', no: '03', coverImg: '../curator/assets/covers/cover-cake-03.jpg', category: 'ballet', palette: 'tiffany',
    name: '美式复古 Lambeth 奶油', en: 'VINTAGE LAMBETH HEART',
    swatch: ['#D6E6F2', '#FFF9F0', '#DFB668'],
    defaultTitle: 'Vintage Wishes',
    defaultBody: '把浪漫留在每一道复古奶油花边里，愿你的新岁自带电影胶片般的温柔滤镜。',
    craftNote: '复古雾霾蓝双瓣心形蛋糕体 + 宫廷贝壳挤花围边 + 巴洛克珍珠珠链 + 红樱桃与复古烛'
  },
  {
    id: 'cake_04_royal_crown', no: '04', coverImg: '../curator/assets/covers/cover-cake-04.jpg', category: 'ballet', palette: 'jomalone',
    name: '老钱高奢金皇冠蛋糕', en: 'OLD MONEY CROWN',
    swatch: ['#F5EFE2', '#D8B058', '#A84E66'],
    defaultTitle: 'Crown Your Year',
    defaultBody: '致耀眼夺目的你：不必迎合任何人，愿你永远手握热爱、戴稳自己的皇冠。',
    craftNote: '丝绒象牙双层柱体 + 8 尖镂空鎏金立体皇冠 + 珍珠垂坠颈链 + 丝绒红玫瑰花簇'
  },
  {
    id: 'cake_05_basque', no: '05', coverImg: '../curator/assets/covers/cover-cake-05.jpg', category: 'patisserie', palette: 'hermes',
    name: '焦糖巴斯克烤芝士', en: 'BURNT BASQUE CHEESE',
    swatch: ['#F5E4BE', '#96562E', '#FFFDF5'],
    defaultTitle: 'Warm Basque Day',
    defaultBody: '焦香微苦与丝滑芝士的绝配，愿你这一岁松弛自洽、把平凡日子过成高级甜点。',
    craftNote: '褶皱牛皮烘焙油纸围托 + 焦糖虎皮微凹顶面 + 蓬松淡奶油云顶 + 焦糖无花果瓣'
  },
  {
    id: 'cake_06_matcha', no: '06', coverImg: '../curator/assets/covers/cover-cake-06.jpg', category: 'patisserie', palette: 'jomalone',
    name: '宇治抹茶提拉米苏', en: 'UJI MATCHA TIRAMISU',
    swatch: ['#7BA668', '#F6EFE0', '#C9A258'],
    defaultTitle: 'Matcha Serenity',
    defaultBody: '一抹清苦回甘的宇治绿意，愿你的新岁内心丰盈平静、自带治愈山风。',
    craftNote: '日式方正提拉米苏胚 + 手指饼干围边 + 抹茶粉绒面 + 9 颗奶油球 + 金箔与小折扇'
  },
  {
    id: 'cake_07_pistachio', no: '07', coverImg: '../curator/assets/covers/cover-cake-07.jpg', category: 'patisserie', palette: 'tiffany',
    name: '开心果树莓法式千层', en: 'PISTACHIO RASPBERRY',
    swatch: ['#B6D096', '#D84E68', '#F8F2DF'],
    defaultTitle: 'Sweet Pistachio',
    defaultBody: '层层叠叠的开心果与鲜红树莓，愿你的每一天都如名字般开心满格、酸甜刚好。',
    craftNote: '6 层可见浅绿千层叠饼纹理 + 顶面满铺立体红树莓冠 + 翠绿开心果仁与薄荷嫩叶'
  },
  {
    id: 'cake_08_peach', no: '08', coverImg: '../curator/assets/covers/cover-cake-08.jpg', category: 'patisserie', palette: 'rose',
    name: '日系白桃乌龙慕斯', en: 'WHITE PEACH OOLONG',
    swatch: ['#FCDCE2', '#F49EA8', '#F5E4C2'],
    defaultTitle: 'Peachy Birthday',
    defaultBody: '清甜白桃遇见温润乌龙，愿你的新岁像初夏微风一样清爽甜蜜、好运连连。',
    craftNote: '圆润粉白渐层慕斯圆顶 + 立体大颗粉嫩水蜜桃 + 琥珀乌龙茶冻方块 + 白桃小花'
  },
  {
    id: 'cake_09_fig_naked', no: '09', coverImg: '../curator/assets/covers/cover-cake-09.jpg', category: 'patisserie', palette: 'hermes',
    name: '无花果柑橘法式裸蛋糕', en: 'FIG & CITRUS NAKED',
    swatch: ['#F4E8D2', '#8E4864', '#EE9442'],
    defaultTitle: 'Golden Harvest',
    defaultBody: '无需繁复修饰的法式田园裸蛋糕，愿你永远保有本真热烈与自然舒展的生命力。',
    craftNote: '双层半抹奶油海绵裸胚 + 切瓣紫红无花果 + 鲜橙柑橘切片 + 迷迭香绿枝与蜂蜜流心'
  },
  {
    id: 'cake_10_persimmon', no: '10', coverImg: '../curator/assets/covers/cover-cake-10.jpg', category: 'chinese', palette: 'hermes',
    name: '新中式折扇柿柿如意', en: 'PERSIMMON ORIENTAL',
    swatch: ['#FAF4E8', '#E66838', '#C8984C'],
    defaultTitle: '岁岁欢愉 · 柿柿如意',
    defaultBody: '朱红折扇配金柿，愿你新的一岁诸事顺遂、所念皆如愿，长安常乐。',
    craftNote: '宣纸白+暖杏双层新中式胚 + 9 骨立体朱红金边折扇 + 3 颗立体红柿子 + 金箔点缀'
  },
  {
    id: 'cake_11_porcelain', no: '11', coverImg: '../curator/assets/covers/cover-cake-11.jpg', category: 'chinese', palette: 'tiffany',
    name: '青花瓷鎏金蝶国风蛋糕', en: 'BLUE PORCELAIN',
    swatch: ['#F6F8FC', '#4872A8', '#D8B45A'],
    defaultTitle: '青花映月 · 芳华自在',
    defaultBody: '天青色等烟雨，清雅如瓷器般温润，愿你岁岁从容清欢、自有光芒万丈。',
    craftNote: '月白瓷釉双层蛋糕 + 霁蓝青花缠枝围环 + 双翼展翅鎏金折纸蝴蝶 + 玉珠串饰'
  },
  {
    id: 'cake_12_osmanthus', no: '12', coverImg: '../curator/assets/covers/cover-cake-12.jpg', category: 'chinese', palette: 'jomalone',
    name: '桂花米酿竹韵清欢', en: 'OSMANTHUS & BAMBOO',
    swatch: ['#D4E4D0', '#F4CA58', '#6B9668'],
    defaultTitle: '桂香盈袖 · 岁岁平安',
    defaultBody: '一缕秋桂暗香、几竿清风翠竹，愿你身旁常伴良友佳人，日子温热回甘。',
    craftNote: '青玉淡绿双层胚 + 撒落金黄桂花粒 + 立体翠绿竹枝竹叶 + 东方红蜡烛与暖玉牌'
  },
  {
    id: 'cake_13_teddy', no: '13', coverImg: '../curator/assets/covers/cover-cake-13.jpg', category: 'cute', palette: 'jomalone',
    name: '奶油小熊立体造型蛋糕', en: 'CREAM TEDDY BEAR',
    swatch: ['#C9986B', '#FFF6E8', '#E88A98'],
    defaultTitle: 'Bear Hugs to You',
    defaultBody: '派一只软乎乎的焦糖奶油小熊来抱抱你！愿你永远拥有天真烂漫和满满被爱。',
    craftNote: '焦糖奶咖大脸立体小熊造型 + 圆耳朵 + 奶油吻部 + 樱粉蝴蝶领结 + 环绕曲奇小饼干'
  },
  {
    id: 'cake_14_tulip_bento', no: '14', coverImg: '../curator/assets/covers/cover-cake-14.jpg', category: 'cute', palette: 'rose',
    name: '韩系手绘郁金香便当', en: 'KOREAN TULIP BENTO',
    swatch: ['#FFF8EE', '#F496AA', '#8CB87A'],
    defaultTitle: 'Tiny Tulip Joy',
    defaultBody: '小小一颗装满春天的郁金香便当蛋糕，愿你的每一岁都像初春一样明媚可爱。',
    craftNote: '方圆奶油环保便当盒托 + 奶油波浪裱花边 + 3 朵立体浮雕粉黄郁金香 + 细长马卡龙蜡烛'
  },
  {
    id: 'cake_15_starry', no: '15', coverImg: '../curator/assets/covers/cover-cake-15.jpg', category: 'cute', palette: 'tiffany',
    name: '星海蓝莓镜面星空', en: 'STARRY BLUEBERRY',
    swatch: ['#5C7CA8', '#98C4E4', '#F8DC76'],
    defaultTitle: 'Written in Stars',
    defaultBody: '把一整片温柔蓝调星海装进蛋糕里，愿你抬头有星光、脚下有远方。',
    craftNote: '雾蓝渐变光泽镜面淋面 + 立体金色弯月插牌 + 闪耀五角星群 + 新鲜蓝莓与银珠环'
  },
  {
    id: 'cake_16_mermaid', no: '16', coverImg: '../curator/assets/covers/cover-cake-16.jpg', category: 'cute', palette: 'tiffany',
    name: '珍珠贝壳人鱼公主', en: 'MERMAID PEARL SHELL',
    swatch: ['#A2DCD8', '#F6C2D2', '#FFF8EC'],
    defaultTitle: 'Ocean Fairy Day',
    defaultBody: '海风与贝壳藏着最珍贵的珍珠，愿你永远闪闪发光、拥有浪漫奇幻的新一岁。',
    craftNote: '海盐渐变双层浪纹胚 + 立体粉贝壳托发光大珍珠 + 立体人鱼尾插牌 + 五角小海星'
  },
  {
    id: 'cake_17_rainbow_cloud', no: '17', coverImg: '../curator/assets/covers/cover-cake-17.jpg', category: 'cute', palette: 'rose',
    name: '云朵彩虹棉花糖蛋糕', en: 'RAINBOW CLOUD POP',
    swatch: ['#FFFDF8', '#F6A8B8', '#9AD6EC'],
    defaultTitle: 'Over the Rainbow',
    defaultBody: '把彩虹和软绵绵的云朵送给你，愿坏情绪通通飘走，只留五彩斑斓的好心情！',
    craftNote: '奶油白蓬松云朵围边 + 顶部五色立体小彩虹拱 + 彩色糖粒 + 星星许愿蜡烛'
  },
  {
    id: 'cake_18_black_forest', no: '18', coverImg: '../curator/assets/covers/cover-cake-18.jpg', category: 'party', palette: 'jomalone',
    name: '黑森林樱桃可可蛋糕', en: 'BLACK FOREST CHERRY',
    swatch: ['#6A4434', '#FFF8EE', '#C83642'],
    defaultTitle: 'Rich Cocoa Joy',
    defaultBody: '浓醇可可遇上酸甜红樱桃，愿你新的一岁热忱不减、收获丰厚又甜蜜的惊喜。',
    craftNote: '暖可可双层海绵胚 + 巧克力甘纳许滴落淋面 + 8 朵白奶油挤花 + 带梗酒渍樱桃'
  },
  {
    id: 'cake_19_macaron_tower', no: '19', coverImg: '../curator/assets/covers/cover-cake-19.jpg', category: 'party', palette: 'rose',
    name: '巴黎马卡龙甜心塔', en: 'PARIS MACARON TOWER',
    swatch: ['#F8CED8', '#F8E08C', '#A6D8C8'],
    defaultTitle: 'Bonjour Birthday',
    defaultBody: '满满法式午后茶歇感的马卡龙甜心塔，愿你的生活永远像巴黎甜品店般明媚浪漫。',
    craftNote: '樱粉奶油圆底胚 + 环绕 8 颗多色立体带裙边马卡龙 + 顶层叠塔马卡龙 + 细金烛'
  },
  {
    id: 'cake_20_sunflower_tart', no: '20', coverImg: '../curator/assets/covers/cover-cake-20.jpg', category: 'party', palette: 'hermes',
    name: '向日葵海盐柠檬塔', en: 'SUNFLOWER LEMON TART',
    swatch: ['#DFB472', '#FCE076', '#E8963C'],
    defaultTitle: 'Sunny Side Up',
    defaultBody: '向着阳光盛开的向日葵海盐柠檬塔，愿你新岁活力满满、清爽明亮一整年！',
    craftNote: '金黄花边酥皮塔壳 + 柔嫩柠檬凝乳 + 12 瓣立体向日葵花盘 + 鲜黄柠檬切片'
  }
];

function cMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.04,
    flatShading: opts.flatShading ?? true,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function addGoldDoily(grp, r = 1.02, col = 0xe7c375) {
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.96, r * 1.00, 0.042, 20),
    cMat(col, { metalness: 0.28, roughness: 0.42 })
  );
  plate.position.y = 0.021;
  grp.add(plate);
  // 18 瓣雕花蕾丝裙边托垫（还原高定手工蛋糕垫纸）
  const laceMat = cMat(0xfffaf0, { roughness: 0.72 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const lobe = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.022, 6), laceMat);
    lobe.position.set(Math.cos(a) * (r * 0.98), 0.012, Math.sin(a) * (r * 0.98));
    grp.add(lobe);
  }
}

function addPearlSwag(grp, radius, yTop, sag = 0.14, swags = 6, col = 0xfffcf6, beadR = 0.028) {
  const mat = cMat(col, { roughness: 0.28, metalness: 0.14 });
  const perSwag = 7;
  for (let s = 0; s < swags; s++) {
    const a0 = (s / swags) * Math.PI * 2;
    const a1 = ((s + 1) / swags) * Math.PI * 2;
    for (let k = 0; k <= perSwag; k++) {
      const t = k / perSwag;
      const a = a0 + (a1 - a0) * t;
      const y = yTop - Math.sin(t * Math.PI) * sag;
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(beadR, 0), mat);
      b.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
      grp.add(b);
    }
  }
}

function addSculptedRose(grp, x, y, z, col = 0xb8465e, sc = 1) {
  const rg = new THREE.Group();
  rg.position.set(x, y, z);
  rg.scale.setScalar(sc);
  const m1 = cMat(col, { roughness: 0.68 });
  const m2 = cMat(col, { roughness: 0.58 });
  rg.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), m2));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.09, 4), m1);
    p.scale.set(1, 1, 0.35);
    p.position.set(Math.cos(a) * 0.068, 0.01, Math.sin(a) * 0.068);
    p.rotation.set(Math.sin(a) * 0.55, -a, -Math.cos(a) * 0.55);
    rg.add(p);
  }
  grp.add(rg);
}

function addSculptedStrawberry(grp, x, y, z, sc = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(sc);
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 6), cMat(0xd93e46, { roughness: 0.38 }));
  b.rotation.x = Math.PI; b.position.y = 0.07; g.add(b);
  const lfMat = cMat(0x568d4b);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.065, 3), lfMat);
    lf.position.set(Math.cos(a) * 0.032, 0.14, Math.sin(a) * 0.032);
    lf.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
    g.add(lf);
  }
  grp.add(g);
}

function addPipingRing(grp, radius, y, count, col, size = 0.055) {
  const mat = cMat(col);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), mat);
    p.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    grp.add(p);
  }
}

function addCandle(grp, anim, x, y, z, h = 0.30, col = 0xf4a4b4) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, h, 8), cMat(col));
  c.position.set(x, y + h / 2, z);
  grp.add(c);
  const fl = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.046, 0),
    cMat(0xffe07a, { emissive: 0xff9a28, emissiveIntensity: 0.96 })
  );
  fl.scale.set(0.76, 1.42, 0.76);
  fl.position.set(x, y + h + 0.058, z);
  grp.add(fl);
  anim.flames.push({ mesh: fl, phase: (x * 7 + z * 11) });
}

function addRibbonBow(col = 0xd8748e, scale = 1) {
  const g = new THREE.Group();
  const mat = cMat(col, { roughness: 0.52 });
  const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 * scale, 0), mat);
  g.add(knot);
  [-1, 1].forEach(s => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11 * scale, 0.028 * scale, 5, 10), mat);
    loop.scale.set(1.25, 0.72, 0.55);
    loop.position.set(s * 0.11 * scale, 0.02 * scale, 0);
    loop.rotation.z = -s * 0.25;
    g.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.042 * scale, 0.22 * scale, 0.015 * scale), mat);
    tail.position.set(s * 0.06 * scale, -0.12 * scale, 0.01 * scale);
    tail.rotation.z = s * 0.28;
    g.add(tail);
  });
  return g;
}

function addMiniMacaron(r, shellCol, fillCol = 0xfff8ec) {
  const g = new THREE.Group();
  const sm = cMat(shellCol);
  const fm = cMat(fillCol);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.85, r * 0.36, 9), sm);
  b.position.y = r * 0.18;
  const f = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, r * 0.24, 9), fm);
  f.position.y = r * 0.46;
  const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, r * 0.38, 9), sm);
  t.position.y = r * 0.74;
  g.add(b, f, t);
  return g;
}

function addStarTopper(r = 0.12, col = 0xf8dc72) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) shape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else shape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, bevelSegments: 1 });
  geo.center();
  return new THREE.Mesh(geo, cMat(col, { emissive: 0xffb830, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.32 }));
}

export function buildBirthdayCakeById(cakeId) {
  const grp = new THREE.Group();
  const anim = { flames: [], balloons: [] };

  switch (cakeId) {
    // 02 · 芭蕾丝带蝴蝶结蛋糕
    case 'cake_02_ballet_bow': {
      addGoldDoily(grp, 1.0, 0xf2e2c8);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.46, 18), cMat(0xfce9ee));
      t1.position.y = 0.27; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.42, 18), cMat(0xfff8fa));
      t2.position.y = 0.71; grp.add(t2);
      addPipingRing(grp, 0.84, 0.50, 18, 0xfffdf8, 0.045);
      addPipingRing(grp, 0.56, 0.92, 14, 0xf6c8d6, 0.042);
      // 4 只贴壁丝绸蝴蝶结 + 珍珠垂链
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const bow = addRibbonBow(0xdc7e98, 1.08);
        bow.position.set(Math.cos(a) * 0.85, 0.30, Math.sin(a) * 0.85);
        bow.rotation.y = -a + Math.PI / 2;
        grp.add(bow);
      }
      // 上下双层巴洛克珍珠垂链 + 上层 4 只小蝴蝶结（1:1 对齐 cover-cake-02.jpg）
      addPearlSwag(grp, 0.86, 0.38, 0.18, 4, 0xfffcf6, 0.028);
      addPearlSwag(grp, 0.59, 0.80, 0.13, 4, 0xfffcf6, 0.024);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const smBow = addRibbonBow(0xe0869e, 0.72);
        smBow.position.set(Math.cos(a) * 0.59, 0.76, Math.sin(a) * 0.59);
        smBow.rotation.y = -a + Math.PI / 2;
        grp.add(smBow);
      }
      // 顶冠大丝绸蝴蝶结 + 3 支象牙珍珠细烛
      const topBow = addRibbonBow(0xe28aa2, 1.35);
      topBow.position.set(0, 1.08, 0);
      grp.add(topBow);
      [[-0.22, 0.08], [0.22, 0.08], [0, -0.20]].forEach(([cx, cz]) => addCandle(grp, anim, cx, 0.92, cz, 0.30, 0xf4b6c6));
      break;
    }

    // 03 · 美式复古 Lambeth 心形奶油蛋糕
    case 'cake_03_lambeth': {
      addGoldDoily(grp, 1.02, 0xead4a2);
      // 立体心形蛋糕体
      const hs = new THREE.Shape();
      hs.moveTo(0, -0.58);
      hs.bezierCurveTo(-0.78, -0.18, -0.82, 0.54, -0.36, 0.64);
      hs.bezierCurveTo(-0.10, 0.70, 0, 0.44, 0, 0.38);
      hs.bezierCurveTo(0, 0.44, 0.10, 0.70, 0.36, 0.64);
      hs.bezierCurveTo(0.82, 0.54, 0.78, -0.18, 0, -0.58);
      const hGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.58, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
      hGeo.rotateX(-Math.PI / 2);
      const heart = new THREE.Mesh(hGeo, cMat(0xcce0ee, { roughness: 0.74 }));
      heart.position.set(0, 0.07, 0.06);
      grp.add(heart);
      // 顶面复古奶油蕾丝挤花环 + 红樱桃
      for (let i = 0; i < 16; i++) {
        const t = i / 16;
        const p = hs.getPoint(t);
        const pip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 0), cMat(0xfffaf0));
        pip.position.set(p.x * 0.92, 0.68, -p.y * 0.92 + 0.06);
        grp.add(pip);
        if (i % 2 === 0) {
          const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.052, 0), cMat(0xd94452, { roughness: 0.32 }));
          ch.position.set(p.x * 0.76, 0.74, -p.y * 0.76 + 0.06);
          grp.add(ch);
        }
      }
      addCandle(grp, anim, -0.16, 0.68, 0.04, 0.34, 0xfff5dc);
      addCandle(grp, anim, 0.16, 0.68, 0.04, 0.34, 0xf2b4c2);
      addCandle(grp, anim, 0, 0.68, -0.14, 0.40, 0xd8b464);
      break;
    }

    // 04 · 老钱高奢金皇冠蛋糕
    case 'cake_04_royal_crown': {
      addGoldDoily(grp, 1.04, 0xd8b058);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.48, 20), cMat(0xf5efe2, { roughness: 0.85 }));
      t1.position.y = 0.28; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.44, 20), cMat(0xfffaf2, { roughness: 0.85 }));
      t2.position.y = 0.74; grp.add(t2);
      // 金珠垂链装饰
      addPipingRing(grp, 0.83, 0.08, 22, 0xe4c274, 0.036);
      addPipingRing(grp, 0.57, 0.54, 18, 0xfffcf5, 0.035);
      // 顶部 8 尖镂空鎏金皇冠
      const crown = new THREE.Group();
      crown.position.y = 0.98;
      const gMat = cMat(0xe5bf5e, { metalness: 0.65, roughness: 0.25 });
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 16), gMat);
      baseRing.rotation.x = Math.PI / 2; crown.add(baseRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), gMat);
        spire.position.set(Math.cos(a) * 0.30, 0.14, Math.sin(a) * 0.30);
        crown.add(spire);
        const pearl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.034, 0), cMat(0xfffdf8, { roughness: 0.2 }));
        pearl.position.set(Math.cos(a) * 0.30, 0.29, Math.sin(a) * 0.30);
        crown.add(pearl);
      }
      grp.add(crown);
      // 双层垂坠珍珠花环 + 侧边立体酒红丝绒玫瑰花簇（1:1 对齐 cover-cake-04.jpg）
      addPearlSwag(grp, 0.85, 0.42, 0.18, 6, 0xfffcf4, 0.028);
      addPearlSwag(grp, 0.59, 0.86, 0.14, 6, 0xfffcf4, 0.024);
      [[0.66, 0.55, 0.22, 1.15], [0.56, 0.56, 0.42, 1.0], [0.72, 0.52, -0.02, 1.05], [-0.58, 0.54, 0.38, 0.95], [0.36, 0.98, 0.30, 0.88]].forEach(([rx, ry, rz, sc]) => {
        addSculptedRose(grp, rx, ry, rz, 0xa83a52, sc);
      });
      addCandle(grp, anim, 0, 0.96, 0, 0.38, 0xdfba68);
      break;
    }

    // 05 · 焦糖巴斯克烤芝士蛋糕
    case 'cake_05_basque': {
      addGoldDoily(grp, 1.0, 0xd8be94);
      // 褶皱牛皮烘焙纸托（16 瓣折扇外墙）
      const paperM = cMat(0xefe2ca, { roughness: 0.90 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.68 + (i % 2) * 0.08, 0.03), paperM);
        pleat.position.set(Math.cos(a) * 0.76, 0.38, Math.sin(a) * 0.76);
        pleat.rotation.y = -a + Math.PI / 2;
        pleat.rotation.x = -0.14;
        grp.add(pleat);
      }
      // 奶黄芝士蛋糕体 + 焦糖微烤虎皮顶面
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.66, 0.54, 16), cMat(0xf5e0a8));
      body.position.y = 0.32; grp.add(body);
      const burntTop = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.07, 16), cMat(0x8c4e2a, { roughness: 0.52 }));
      burntTop.position.y = 0.60; grp.add(burntTop);
      // 淡奶油蓬松云朵 + 无花果切瓣 + 迷迭香
      [[0, 0.72, 0, 0.24], [-0.18, 0.68, 0.14, 0.17], [0.18, 0.68, -0.12, 0.17]].forEach(([x, y, z, r]) => {
        const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), cMat(0xfffdf8));
        cr.scale.set(1.15, 0.72, 1.15); cr.position.set(x, y, z); grp.add(cr);
      });
      [[0.16, 0.76, 0.20], [-0.22, 0.74, -0.18]].forEach(([fx, fy, fz]) => {
        const fig = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 6), cMat(0x88425c));
        fig.position.set(fx, fy, fz); fig.rotation.z = 0.45; grp.add(fig);
      });
      addCandle(grp, anim, 0, 0.76, 0, 0.34, 0xd8a864);
      break;
    }

    // 06 · 宇治抹茶提拉米苏方砖
    case 'cake_06_matcha': {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 1.78), cMat(0xc89e6c));
      tray.position.y = 0.03; grp.add(tray);
      // 方正双层夹心砖体 + 抹茶绿粉绒面顶
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.52, 1.32), cMat(0xf8f0dc));
      base.position.y = 0.32; grp.add(base);
      const midBand = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 1.34), cMat(0x7ca666));
      midBand.position.y = 0.30; grp.add(midBand);
      const topPowder = new THREE.Mesh(new THREE.BoxGeometry(1.33, 0.08, 1.33), cMat(0x689654, { roughness: 0.92 }));
      topPowder.position.y = 0.61; grp.add(topPowder);
      // 24 根酥脆手指饼干围边 + 鼠尾草绿丝带蝴蝶结（1:1 对齐 cover-cake-06.jpg）
      const lfMat = cMat(0xe5c48c, { roughness: 0.86 });
      for (let side = 0; side < 4; side++) {
        for (let k = -3; k <= 3; k++) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.64, 7), lfMat);
          const off = k * 0.19;
          if (side === 0) b.position.set(off, 0.35, 0.72);
          else if (side === 1) b.position.set(off, 0.35, -0.72);
          else if (side === 2) b.position.set(0.72, 0.35, off);
          else b.position.set(-0.72, 0.35, off);
          grp.add(b);
        }
      }
      const ribBand = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 1.56), cMat(0x88ab82));
      ribBand.position.y = 0.34; grp.add(ribBand);
      const sageBow = addRibbonBow(0x7ea278, 1.08);
      sageBow.position.set(0, 0.36, 0.80); grp.add(sageBow);
      // 9 颗圆润抹茶奶油球方阵
      for (let ix = -1; ix <= 1; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 1), cMat((ix + iz) % 2 === 0 ? 0x82ae6c : 0xfaf4e6));
          ball.scale.set(1, 0.76, 1);
          ball.position.set(ix * 0.36, 0.72, iz * 0.36);
          grp.add(ball);
        }
      }
      // 日式金色小折扇插牌
      for (let i = -2; i <= 2; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.02), cMat(i % 2 ? 0xe5c064 : 0xf4e4b8));
        rib.position.set(0.32 + i * 0.055, 0.96, -0.32);
        rib.rotation.z = -i * 0.22;
        grp.add(rib);
      }
      addCandle(grp, anim, -0.36, 0.78, 0.36, 0.32, 0x98be82);
      addCandle(grp, anim, 0, 0.78, 0, 0.38, 0xf4e8c8);
      break;
    }

    // 07 · 开心果树莓法式千层
    case 'cake_07_pistachio': {
      addGoldDoily(grp, 1.0, 0xe8d094);
      // 6 层可见浅绿开心果千层饼叠层
      for (let i = 0; i < 6; i++) {
        const crepe = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.77, 0.06, 18), cMat(i % 2 ? 0xb4d092 : 0xf6eed4));
        crepe.position.y = 0.08 + i * 0.095; grp.add(crepe);
      }
      const topGlaze = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.76, 0.08, 18), cMat(0xa6c684));
      topGlaze.position.y = 0.66; grp.add(topGlaze);
      // 满铺 10 颗红树莓冠 + 开心果仁粒 + 薄荷嫩叶
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = i < 7 ? 0.44 : 0.16;
        const rasp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), cMat(0xd64262, { roughness: 0.55 }));
        rasp.scale.set(1, 1.2, 1);
        rasp.position.set(Math.cos(a) * r, 0.78, Math.sin(a) * r);
        grp.add(rasp);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.3;
        const nut = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), cMat(0x88b45c));
        nut.position.set(Math.cos(a) * 0.62, 0.72, Math.sin(a) * 0.62);
        grp.add(nut);
      }
      addCandle(grp, anim, 0, 0.78, 0, 0.36, 0x9ec47c);
      break;
    }

    // 08 · 日系白桃乌龙慕斯
    case 'cake_08_peach': {
      addGoldDoily(grp, 0.98, 0xf6dfcc);
      // 圆润粉白渐变慕斯圆顶
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.44, 20), cMat(0xfde6ea, { roughness: 0.48 }));
      base.position.y = 0.26; grp.add(base);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), cMat(0xfcd0da, { roughness: 0.42 }));
      dome.scale.set(1, 0.55, 1); dome.position.y = 0.46; grp.add(dome);
      // 顶心大颗立体白桃 + 绿叶 + 乌龙透明茶冻方块
      const peach = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), cMat(0xf8a4b2, { roughness: 0.45 }));
      peach.scale.set(1.06, 0.96, 1.0); peach.position.set(0, 0.96, 0); grp.add(peach);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 3), cMat(0x76b072));
      leaf.position.set(0.18, 1.06, 0); leaf.rotation.z = -0.85; grp.add(leaf);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const jelly = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), cMat(0xe8bc76, { transparent: true, opacity: 0.72, roughness: 0.18 }));
        jelly.position.set(Math.cos(a) * 0.44, 0.78, Math.sin(a) * 0.44);
        jelly.rotation.set(0.3, a, 0.2); grp.add(jelly);
      }
      addCandle(grp, anim, -0.32, 0.76, 0.20, 0.30, 0xf6b2c0);
      addCandle(grp, anim, 0.32, 0.76, 0.20, 0.30, 0xfff5e4);
      break;
    }

    // 09 · 无花果柑橘法式裸蛋糕
    case 'cake_09_fig_naked': {
      addGoldDoily(grp, 1.02, 0xd4ac78);
      // 双层半抹奶油海绵裸胚（交替海绵黄与奶油白）
      [
        [0.80, 0.20, 0.15, 0xdfba84], [0.81, 0.08, 0.29, 0xfff8ec], [0.80, 0.20, 0.43, 0xdfba84],
        [0.58, 0.18, 0.64, 0xdfba84], [0.59, 0.08, 0.77, 0xfff8ec], [0.58, 0.18, 0.90, 0xdfba84]
      ].forEach(([r, h, y, col]) => {
        const layer = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), cMat(col, { roughness: 0.85 }));
        layer.position.y = y; grp.add(layer);
      });
      const topCream = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.08, 16), cMat(0xfffaf0));
      topCream.position.y = 1.02; grp.add(topCream);
      // 鲜橙切片 + 紫红无花果 + 迷迭香绿枝
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const orange = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 10), cMat(0xf0963c));
        orange.rotation.x = 0.85; orange.rotation.y = a;
        orange.position.set(Math.cos(a) * 0.34, 1.12, Math.sin(a) * 0.34);
        grp.add(orange);
        const fig = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 6), cMat(0x88425e));
        fig.position.set(Math.cos(a + 0.75) * 0.66, 0.62, Math.sin(a + 0.75) * 0.66);
        grp.add(fig);
      }
      addCandle(grp, anim, 0, 1.06, 0, 0.32, 0xf2b468);
      break;
    }

    // 10 · 新中式折扇柿柿如意蛋糕
    case 'cake_10_persimmon': {
      addGoldDoily(grp, 1.02, 0x9c6d42);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.44, 18), cMat(0xf8f2e4));
      t1.position.y = 0.26; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.38, 18), cMat(0xeee8d8));
      t2.position.y = 0.67; grp.add(t2);
      // 朱红 13 骨大折扇 + 鎏金银杏叶 + 朱红流苏坠（1:1 对齐 cover-cake-10.jpg）
      addPipingRing(grp, 0.83, 0.08, 18, 0xdcb45c, 0.032);
      addPipingRing(grp, 0.57, 0.49, 14, 0xdcb45c, 0.028);
      const fanGrp = new THREE.Group();
      fanGrp.position.set(0, 0.86, -0.22);
      for (let i = -6; i <= 6; i++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.62, 0.024), cMat(i % 2 === 0 ? 0xc23830 : 0xd94d40));
        const ang = i * 0.17;
        rib.position.set(Math.sin(ang) * 0.34, Math.cos(ang) * 0.34, (i % 2) * 0.012);
        rib.rotation.z = -ang;
        fanGrp.add(rib);
      }
      // 右端悬垂红绳流苏
      const tasCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 4), cMat(0xc83830));
      tasCord.position.set(0.62, 0.14, 0.02); fanGrp.add(tasCord);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), cMat(0xc83830));
      tassel.position.set(0.62, -0.04, 0.02); fanGrp.add(tassel);
      grp.add(fanGrp);
      // 鎏金银杏叶点缀
      [[-0.36, 0.92, 0.12, 0.55], [0.38, 0.90, 0.10, -0.58], [0.48, 0.54, 0.44, -0.45]].forEach(([gx, gy, gz, rz]) => {
        const gk = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 4), cMat(0xe2bc58, { metalness: 0.42, roughness: 0.34 }));
        gk.scale.set(1.2, 1, 0.22); gk.position.set(gx, gy, gz); gk.rotation.z = rz; grp.add(gk);
      });
      // 3 颗圆润立体大红柿子（带绿蒂）
      [[-0.22, 0.96, 0.16], [0.22, 0.96, 0.16], [0, 0.98, 0.28]].forEach(([px, py, pz]) => {
        const per = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), cMat(0xe86c34, { roughness: 0.45 }));
        per.scale.set(1.12, 0.82, 1.12); per.position.set(px, py, pz);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.02, 0.04, 5), cMat(0x5d8852));
        cap.position.set(px, py + 0.11, pz);
        grp.add(per, cap);
      });
      addCandle(grp, anim, -0.34, 0.86, 0.02, 0.28, 0xd84c42);
      addCandle(grp, anim, 0.34, 0.86, 0.02, 0.28, 0xe2ba62);
      break;
    }

    // 11 · 青花瓷鎏金蝶国风蛋糕
    case 'cake_11_porcelain': {
      addGoldDoily(grp, 1.02, 0x4872a8);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.82, 0.46, 20), cMat(0xf6f8fc, { roughness: 0.35 }));
      t1.position.y = 0.27; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.40, 20), cMat(0xf8fafe, { roughness: 0.35 }));
      t2.position.y = 0.70; grp.add(t2);
      // 霁蓝青花缠枝圈纹 + 蓝玉珠边
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.032, 6, 22), cMat(0x4672aa));
      ring1.rotation.x = Math.PI / 2; ring1.position.y = 0.28; grp.add(ring1);
      addPipingRing(grp, 0.80, 0.50, 16, 0x5280b8, 0.04);
      addPipingRing(grp, 0.54, 0.90, 14, 0x4672aa, 0.035);
      // 3 只翩跹鎏金折纸蝴蝶
      const bGold = cMat(0xe6be5c, { metalness: 0.55, roughness: 0.28 });
      [[0, 1.18, 0, 1.15], [-0.46, 0.82, 0.42, 0.78], [0.46, 0.92, -0.32, 0.82]].forEach(([bx, by, bz, sc], i) => {
        const bf = new THREE.Group();
        bf.position.set(bx, by, bz); bf.scale.setScalar(sc);
        [-1, 1].forEach(s => {
          const w = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 3), bGold);
          w.scale.set(1, 1, 0.22); w.position.set(s * 0.10, 0.04, 0); w.rotation.z = -s * 0.95;
          bf.add(w);
        });
        grp.add(bf);
        anim.balloons.push({ grp: bf, baseY: by, phase: i * 1.6 });
      });
      addCandle(grp, anim, 0, 0.90, 0.22, 0.30, 0x5884bc);
      break;
    }

    // 12 · 桂花米酿竹韵清欢
    case 'cake_12_osmanthus': {
      addGoldDoily(grp, 1.0, 0xb89662);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.82, 0.44, 18), cMat(0xd6e6d0));
      t1.position.y = 0.26; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.38, 18), cMat(0xf6f4e8));
      t2.position.y = 0.67; grp.add(t2);
      // 金黄桂花粒散落两层表面
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const r = i % 2 ? 0.68 : 0.36;
        const y = i % 2 ? 0.50 : 0.88;
        const os = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), cMat(0xf4c848));
        os.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        grp.add(os);
      }
      // 后侧立体翠绿竹枝 + 竹叶
      const bamM = cMat(0x6c9a68);
      for (let s = 0; s < 3; s++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.32, 6), bamM);
        seg.position.set(-0.34 + s * 0.04, 0.88 + s * 0.28, -0.22);
        seg.rotation.z = -0.14; grp.add(seg);
      }
      [[-0.18, 1.38, -0.20, -0.8], [-0.46, 1.24, -0.22, 0.8], [-0.14, 1.12, -0.18, -0.9]].forEach(([lx, ly, lz, rz]) => {
        const lf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 3), cMat(0x7eb078));
        lf.scale.set(1, 1, 0.22); lf.position.set(lx, ly, lz); lf.rotation.z = rz; grp.add(lf);
      });
      addCandle(grp, anim, 0.16, 0.86, 0.12, 0.34, 0xd85c52);
      break;
    }

    // 13 · 奶油小熊立体造型蛋糕
    case 'cake_13_teddy': {
      addGoldDoily(grp, 1.0, 0xf2e2c6);
      const fur = cMat(0xc99668, { roughness: 0.82 });
      const snoutM = cMat(0xfaf0dc);
      const dark = cMat(0x5c3e2c);
      // 奶油底座 + 圆滚滚小熊立体头部蛋糕
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.32, 18), cMat(0xfff8ec));
      base.position.y = 0.20; grp.add(base);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 1), fur);
      head.scale.set(1.06, 0.92, 0.98); head.position.set(0, 0.72, 0); grp.add(head);
      [-0.44, 0.44].forEach(ex => {
        const ear = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), fur);
        ear.position.set(ex, 1.14, -0.04); grp.add(ear);
      });
      const muzzle = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), snoutM);
      muzzle.scale.set(1.1, 0.85, 0.72); muzzle.position.set(0, 0.66, 0.50); grp.add(muzzle);
      const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), dark);
      nose.position.set(0, 0.72, 0.64); grp.add(nose);
      [-0.20, 0.20].forEach(ex => {
        const eye = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), dark);
        eye.position.set(ex, 0.82, 0.50); grp.add(eye);
      });
      const bow = addRibbonBow(0xe67e92, 0.96);
      bow.position.set(0, 0.48, 0.60); grp.add(bow);
      addPipingRing(grp, 0.82, 0.38, 16, 0xf6c4ce, 0.05);
      addCandle(grp, anim, 0, 1.24, 0, 0.28, 0xf6d468);
      break;
    }

    // 14 · 韩系手绘郁金香便当蛋糕
    case 'cake_14_tulip_bento': {
      // 韩系翻盖纸浆便当盒（底盒 + 粉白格纹油纸垫 + 掀开盒盖 + 奶油鹅黄蛋糕体，1:1 对齐 cover-cake-14.jpg）
      const boxBase = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.88, 0.28, 8), cMat(0xf4ecdc));
      boxBase.rotation.y = Math.PI / 8; boxBase.position.y = 0.14; grp.add(boxBase);
      // 粉白格纹防油纸折角
      const liner = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.02, 1.28), cMat(0xf5c4cc));
      liner.position.y = 0.29; liner.rotation.y = Math.PI / 4; grp.add(liner);
      // 掀开的立体纸浆盒盖
      const lidGrp = new THREE.Group();
      lidGrp.position.set(0, 0.28, -0.84);
      lidGrp.rotation.x = -1.28;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.04, 0.26, 8), cMat(0xf0e6d2));
      lid.rotation.y = Math.PI / 8; lid.position.set(0, 0.13, 0.84); lidGrp.add(lid);
      grp.add(lidGrp);
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.36, 12), cMat(0xfbe5a4));
      cake.position.y = 0.46; grp.add(cake);
      addPipingRing(grp, 0.66, 0.58, 18, 0xf6d8a2, 0.048);
      addPipingRing(grp, 0.68, 0.24, 18, 0xf8c2ce, 0.045);
      // 顶面 3 朵韩系立体浮雕郁金香（茎+叶+花苞）
      [[-0.24, 0.60, 0.04, 0xf496aa], [0.0, 0.60, -0.06, 0xf8dc72], [0.24, 0.60, 0.04, 0xf4a8c0]].forEach(([tx, ty, tz, col]) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 5), cMat(0x7cb072));
        stem.position.set(tx, ty + 0.16, tz);
        const bud = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.055, 0.16, 6), cMat(col));
        bud.position.set(tx, ty + 0.36, tz);
        grp.add(stem, bud);
      });
      addCandle(grp, anim, 0, 0.58, 0.32, 0.34, 0x9ec8e2);
      break;
    }

    // 15 · 星海蓝莓镜面星空蛋糕
    case 'cake_15_starry': {
      addGoldDoily(grp, 1.0, 0xc8d8ea);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.44, 20), cMat(0x5e7fa8, { roughness: 0.22, metalness: 0.16 }));
      t1.position.y = 0.26; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.36, 20), cMat(0x88b4dc, { roughness: 0.20, metalness: 0.18 }));
      t2.position.y = 0.66; grp.add(t2);
      // 新鲜蓝莓星环
      addPipingRing(grp, 0.72, 0.50, 14, 0x425b86, 0.06);
      // 立体闪耀金星与弯月插牌
      [[0, 1.18, 0, 0.16], [-0.34, 1.06, 0.14, 0.10], [0.36, 1.04, -0.10, 0.11]].forEach(([sx, sy, sz, r], i) => {
        const st = addStarTopper(r, 0xf8dc72);
        st.position.set(sx, sy, sz);
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, sy - 0.80, 4), cMat(0xdfba62));
        stick.position.set(sx, (sy + 0.80) / 2, sz);
        grp.add(st, stick);
        anim.balloons.push({ grp: st, baseY: sy, phase: i * 1.4 });
      });
      addCandle(grp, anim, 0, 0.84, 0.24, 0.28, 0xf8dc72);
      break;
    }

    // 16 · 珍珠贝壳人鱼公主蛋糕
    case 'cake_16_mermaid': {
      addGoldDoily(grp, 1.02, 0xd8eef0);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.44, 18), cMat(0x98d6d4));
      t1.position.y = 0.26; grp.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.60, 0.38, 18), cMat(0xf8d4e0));
      t2.position.y = 0.67; grp.add(t2);
      addPipingRing(grp, 0.84, 0.48, 18, 0xfffaf2, 0.045);
      // 梦幻海浪波纹围边 + 7 肋张开粉色贝壳 + 荧光珍珠 + 立体珊瑚粉人鱼尾（1:1 对齐 cover-cake-16.jpg）
      addPearlSwag(grp, 0.86, 0.36, 0.16, 6, 0xeef9fa, 0.032);
      addPearlSwag(grp, 0.60, 0.78, 0.13, 6, 0xfdf4fa, 0.026);
      for (let i = -3; i <= 3; i++) {
        const rib = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 4), cMat(i % 2 ? 0xf2adc0 : 0xfce0e8));
        rib.position.set(0.16 + i * 0.055, 1.04, -0.02);
        rib.rotation.z = -i * 0.20; rib.rotation.x = 0.22;
        grp.add(rib);
      }
      const pearl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), cMat(0xfffaf0, { emissive: 0xffd89c, emissiveIntensity: 0.48, roughness: 0.14 }));
      pearl.position.set(0.16, 0.99, 0.14); grp.add(pearl);
      // 立体珊瑚粉人鱼尾插饰
      const tailMat = cMat(0xeb9298, { roughness: 0.56 });
      const tailStem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.14, 0.42, 7), tailMat);
      tailStem.position.set(-0.22, 1.04, -0.08); tailStem.rotation.z = 0.22; grp.add(tailStem);
      [-1, 1].forEach(s => {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), tailMat);
        fl.scale.set(1, 1, 0.28); fl.position.set(-0.26 + s * 0.13, 1.28, -0.08); fl.rotation.z = -s * 0.78;
        grp.add(fl);
      });
      const star = addStarTopper(0.11, 0xf6b888);
      star.position.set(0.66, 0.50, 0.34); star.rotation.x = Math.PI / 2; grp.add(star);
      addCandle(grp, anim, -0.30, 0.86, 0.18, 0.30, 0x9ad8dc);
      addCandle(grp, anim, 0.30, 0.86, 0.18, 0.30, 0xf4a8bc);
      break;
    }

    // 17 · 云朵彩虹棉花糖蛋糕
    case 'cake_17_rainbow_cloud': {
      addGoldDoily(grp, 1.0, 0xf8e4b8);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.82, 0.56, 18), cMat(0xfffdf8));
      body.position.y = 0.32; grp.add(body);
      // 蓬松奶油云朵围边
      addPipingRing(grp, 0.80, 0.12, 12, 0xf5f9fc, 0.11);
      addPipingRing(grp, 0.76, 0.62, 14, 0xfffdf8, 0.085);
      // 顶部五色立体小彩虹拱
      [0xf49aa8, 0xf8c688, 0xf8e284, 0xa2d8b4, 0x9ac8ea].forEach((col, i) => {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.54 - i * 0.055, 0.032, 6, 18, Math.PI), cMat(col));
        arc.position.set(0, 0.62, -0.06); grp.add(arc);
      });
      addCandle(grp, anim, -0.22, 0.62, 0.24, 0.28, 0xf6a4b6);
      addCandle(grp, anim, 0, 0.62, 0.28, 0.34, 0xf8dc76);
      addCandle(grp, anim, 0.22, 0.62, 0.24, 0.28, 0x9acae8);
      break;
    }

    // 18 · 黑森林樱桃可可蛋糕
    case 'cake_18_black_forest': {
      addGoldDoily(grp, 1.0, 0xd4a868);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.48, 18), cMat(0x6b4636, { roughness: 0.80 }));
      t1.position.y = 0.28; grp.add(t1);
      const dripTop = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.83, 0.10, 18), cMat(0x523428, { roughness: 0.34 }));
      dripTop.position.y = 0.52; grp.add(dripTop);
      // 12 道巧克力滴落流心
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dh = 0.14 + (i % 3) * 0.08;
        const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, dh, 6), cMat(0x523428, { roughness: 0.34 }));
        dr.position.set(Math.cos(a) * 0.83, 0.50 - dh / 2, Math.sin(a) * 0.83);
        grp.add(dr);
      }
      // 8 朵雪白奶油裱花 + 鲜红酒渍樱桃
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cr = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 7), cMat(0xfffdf8));
        cr.position.set(Math.cos(a) * 0.56, 0.64, Math.sin(a) * 0.56);
        const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.072, 1), cMat(0xc42e3c, { roughness: 0.25 }));
        ch.position.set(Math.cos(a) * 0.56, 0.76, Math.sin(a) * 0.56);
        grp.add(cr, ch);
      }
      addCandle(grp, anim, 0, 0.58, 0, 0.42, 0xfff5e0);
      addCandle(grp, anim, -0.18, 0.58, 0.12, 0.34, 0xd84c54);
      addCandle(grp, anim, 0.18, 0.58, 0.12, 0.34, 0xd84c54);
      break;
    }

    // 19 · 巴黎马卡龙甜心塔蛋糕
    case 'cake_19_macaron_tower': {
      addGoldDoily(grp, 1.02, 0xe8c474);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.86, 0.44, 18), cMat(0xf8ced8));
      base.position.y = 0.26; grp.add(base);
      const mCols = [0xf6b2c2, 0xf8e08a, 0xa8dac8, 0xa8cceb, 0xd0b6e4, 0xf6c298];
      // 环绕 8 颗彩色马卡龙 + 顶层 4 颗马卡龙塔
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const mac = addMiniMacaron(0.17, mCols[i % mCols.length]);
        mac.position.set(Math.cos(a) * 0.58, 0.48, Math.sin(a) * 0.58);
        mac.rotation.z = 0.15;
        grp.add(mac);
      }
      [[-0.18, 0.54, 0.10, 0], [0.18, 0.54, 0.10, 1], [0, 0.54, -0.18, 2], [0, 0.72, 0, 3]].forEach(([mx, my, mz, ci]) => {
        const mac = addMiniMacaron(0.20, mCols[ci]);
        mac.position.set(mx, my, mz); grp.add(mac);
      });
      addCandle(grp, anim, 0, 0.90, 0, 0.34, 0xe6be68);
      break;
    }

    // 20 · 向日葵海盐柠檬塔蛋糕
    case 'cake_20_sunflower_tart': {
      addGoldDoily(grp, 1.02, 0xf2e4c4);
      // 金黄花边酥皮塔壳 + 柠檬凝乳填芯
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.34, 16), cMat(0xdca862, { roughness: 0.86 }));
      shell.position.y = 0.21; grp.add(shell);
      addPipingRing(grp, 0.82, 0.36, 18, 0xd49c54, 0.055);
      const curd = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 18), cMat(0xfbe278, { roughness: 0.38 }));
      curd.position.y = 0.39; grp.add(curd);
      // 立体 12 瓣盛开向日葵花冠 + 可可花盘 + 柠檬切片
      const seed = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.10, 12), cMat(0x7c5032));
      seed.position.y = 0.48; grp.add(seed);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.34, 4), cMat(i % 2 ? 0xf8c838 : 0xf4b22c));
        pet.scale.set(1, 1, 0.32);
        pet.position.set(Math.cos(a) * 0.42, 0.48, Math.sin(a) * 0.42);
        pet.rotation.y = -a; pet.rotation.z = -Math.PI / 2 + 0.22;
        grp.add(pet);
      }
      addCandle(grp, anim, 0, 0.52, 0, 0.38, 0xfff8dc);
      addCandle(grp, anim, -0.22, 0.48, 0.20, 0.28, 0xf8d858);
      addCandle(grp, anim, 0.22, 0.48, 0.20, 0.28, 0xf8d858);
      break;
    }

    // 01 · 默认经典：三层莓果烛光蛋糕
    case 'cake_01_strawberry':
    case 'birthday_cake':
    default: {
      addGoldDoily(grp, 1.02, 0xe7c375);
      const tiers = [
        { r: 0.86, h: 0.40, y: 0.24, col: 0xfff8ee, drip: 0xf4b6c4 },
        { r: 0.64, h: 0.36, y: 0.62, col: 0xfbe5ea, drip: 0xfff9f2 },
        { r: 0.42, h: 0.32, y: 0.96, col: 0xfff8ee, drip: 0xf4b6c4 }
      ];
      tiers.forEach(tr => {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(tr.r, tr.r * 1.02, tr.h, 16), cMat(tr.col));
        body.position.y = tr.y; grp.add(body);
        addPipingRing(grp, tr.r - 0.02, tr.y + tr.h / 2, Math.max(8, Math.round(tr.r * 16)), tr.drip, 0.055);
      });
      addPearlSwag(grp, 0.87, 0.36, 0.14, 6, 0xf6c4d0, 0.025);
      addPearlSwag(grp, 0.65, 0.74, 0.11, 6, 0xfffcf6, 0.022);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addSculptedStrawberry(grp, Math.cos(a) * 0.30, 1.12, Math.sin(a) * 0.30, 1.05);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        addSculptedStrawberry(grp, Math.cos(a) * 0.72, 0.44, Math.sin(a) * 0.72, 0.88);
      }
      const candleCols = [0xf29cb0, 0x9ac9d8, 0xf4c96b, 0xc3a8de, 0xf29cb0];
      [[0, 0], [-0.15, 0.12], [0.15, 0.12], [-0.12, -0.15], [0.12, -0.15]].forEach(([cx, cz], idx) => {
        addCandle(grp, anim, cx, 1.12, cz, idx === 0 ? 0.34 : 0.26, candleCols[idx]);
      });
      const balCols = [0xf4a9b8, 0xf6d57a, 0xa2d4cf, 0xd4b8e8];
      [[-0.98, 1.24, -0.25], [-0.76, 1.46, -0.36], [0.96, 1.28, -0.26], [0.74, 1.48, -0.35]].forEach(([bx, by, bz], i) => {
        const bGrp = new THREE.Group();
        const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 1), cMat(balCols[i], { roughness: 0.45 }));
        orb.scale.set(0.95, 1.15, 0.95); bGrp.add(orb);
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, by - 0.10, 4), cMat(0xd4b26e));
        str.position.y = -(by - 0.10) / 2; bGrp.add(str);
        bGrp.position.set(bx, by, bz);
        grp.add(bGrp);
        anim.balloons.push({ grp: bGrp, baseY: by, phase: i * 1.3 });
      });
      break;
    }
  }

  return { grp, anim };
}

// ============================================================
// CAKES CATALOG 50 · 50 款真实外卖爆款 3D 生日蛋糕全目录
// 01-20：首期 20 款国民外卖爆款（01 保留原 18 号黑森林标杆，02-20 真实烘焙原图）
// 21-50：精选 30 款外卖/烘焙白底高销量蛋糕（千层/慕斯/巴斯克/国风/水果/法甜/小熊）
// 全部 50 款均配有 1:1 精雕 Three.js 真实烘焙 3D 模型与独立参考图
// ============================================================

export const CAKE_CATEGORIES_50 = [
  { key: 'all',      label: '全部 50 款' },
  { key: 'fruit',    label: '鲜果奶油 (15)' },
  { key: 'choco',    label: '黑巧可可 (10)' },
  { key: 'crepe',    label: '千层酥皮 (7)' },
  { key: 'cheese',   label: '乳酪芝士 (3)' },
  { key: 'oriental', label: '茶香国风 (9)' },
  { key: 'boutique', label: '复古高定 (6)' }
];

export const CAKES_50 = [
  // ---- 01–20 首期标杆与外卖销冠 ----
  { id: 'c01_black_forest',   no: '01', cat: 'choco',    name: '经典黑森林樱桃巧克力',   en: 'BLACK FOREST CHERRY',    tag: '经典标杆 · 销冠',    refImg: './v2-designs/cake-v2-01.jpg', sponge: 0x4A2B1D, cream: 0xFFFBF2, top: 0x5C3322, candleY: 0.72, msg: '愿你新的一岁浓郁丰盈，像黑森林的樱桃与可可一样恰到好处。' },
  { id: 'c02_strawberry',     no: '02', cat: 'fruit',    name: '鲜草莓动物奶油蛋糕',     en: 'FRESH STRAWBERRY CREAM', tag: '山姆/好利来 No.1',  refImg: './v2-designs/cake-v2-02.jpg', sponge: 0xEAD096, cream: 0xFFFDF8, top: 0xFFFDF8, candleY: 0.72, msg: '把当季最甜的红颜草莓送给你，愿你岁岁明媚、甜度刚好。' },
  { id: 'c03_mango',          no: '03', cat: 'fruit',    name: '鲜芒果动物奶油蛋糕',     en: 'FRESH MANGO CREAM',      tag: '21cake/美团销冠',   refImg: './v2-designs/cake-v2-03.jpg', sponge: 0xF0D794, cream: 0xFFF9EC, top: 0xFFF9EC, candleY: 0.74, msg: '满满大块台农芒果的阳光滋味，愿你新岁闪闪发光、好运常伴。' },
  { id: 'c04_cherry_drip',    no: '04', cat: 'choco',    name: '满杯车厘子黑巧流心',     en: 'CHERRY GANACHE DRIP',    tag: '秋冬高端销冠',       refImg: './v2-designs/cake-v2-04.jpg', sponge: 0x3D2118, cream: 0xA88470, top: 0x2F1710, candleY: 0.74, msg: '愿你被偏爱与好运满满盛放，像满顶车厘子一样耀眼热烈。' },
  { id: 'c05_durian_crepe',   no: '05', cat: 'crepe',    name: '猫山王榴莲千层蛋糕',     en: 'MUSANG KING CREPE',      tag: '山姆复购第 1 名',    refImg: './v2-designs/cake-v2-05.jpg', sponge: 0xE8CF92, cream: 0xF9E9AD, top: 0xF5DE8A, candleY: 0.72, msg: '层层真材实料的猫山王香甜，愿你新岁富足丰盛、万事顺心。' },
  { id: 'c06_oreo_seasalt',   no: '06', cat: 'choco',    name: '海盐奥利奥咸奶油',       en: 'SEA SALT OREO CREAM',    tag: 'Z世代点单王',        refImg: './v2-designs/cake-v2-06.jpg', sponge: 0x3B2822, cream: 0xF7F3EA, top: 0xF7F3EA, candleY: 0.72, msg: '咸甜不腻的松弛与快乐，愿你永远自在洒脱、越活越酷。' },
  { id: 'c07_taro_mochi',     no: '07', cat: 'oriental', name: '芋泥肉松麻薯奶油',       en: 'TARO FLOSS MOCHI',       tag: '软糯人气王',         refImg: './v2-designs/cake-v2-07.jpg', sponge: 0xE8D2A6, cream: 0xCBB1CE, top: 0xCBB1CE, candleY: 0.72, msg: '绵密芋泥配软糯麻薯，愿你的每一天都温柔治愈、踏实香甜。' },
  { id: 'c08_coconut_latte',  no: '08', cat: 'choco',    name: '生椰拿铁厚乳可可蛋糕',   en: 'ICED COCONUT LATTE',     tag: '现象级生椰爆款',     refImg: './v2-designs/cake-v2-08.jpg', sponge: 0xC69A6B, cream: 0xEFE0CC, top: 0x4A291A, candleY: 0.72, msg: '脆烤椰片遇上醇香现萃拿铁，愿你新岁清爽提神、自带松弛感。' },
  { id: 'c09_tiramisu',       no: '09', cat: 'choco',    name: '意式手指饼干提拉米苏',   en: 'CLASSIC TIRAMISU',       tag: '咖啡甜品销冠',       refImg: './v2-designs/cake-v2-09.jpg', sponge: 0xC89862, cream: 0xF7EFDC, top: 0x5C3220, candleY: 0.68, msg: '带我走（Tiramisu）的温柔寓意，愿爱与好梦常伴你左右。' },
  { id: 'c10_matcha_bean',    no: '10', cat: 'oriental', name: '宇治抹茶红豆白玉',       en: 'UJI MATCHA AZUKI',       tag: '低糖控糖爆款',       refImg: './v2-designs/cake-v2-10.jpg', sponge: 0x7E9C58, cream: 0x9CB874, top: 0x5E8538, candleY: 0.70, msg: '一抹清新回甘的宇治绿意，愿你内心平静丰盈、自带山风。' },
  { id: 'c11_pistachio',      no: '11', cat: 'fruit',    name: '开心果树莓奶油蛋糕',     en: 'PISTACHIO RASPBERRY',    tag: '2026 潮流顶流',      refImg: './v2-designs/cake-v2-11.jpg', sponge: 0xD2DC9C, cream: 0xB8C894, top: 0xB8C894, candleY: 0.72, msg: '如名字一样，愿你新岁开心满格、酸甜刚好、好运连连！' },
  { id: 'c12_red_velvet',     no: '12', cat: 'boutique', name: '经典红丝绒奶油芝士',     en: 'CLASSIC RED VELVET',     tag: '纪念日颜值王',       refImg: './v2-designs/cake-v2-12.jpg', sponge: 0x9A1E28, cream: 0xFFFDF8, top: 0xFFFDF8, candleY: 0.72, msg: '热烈丝绒遇上雪白芝士，愿你永远保有浪漫与赤诚之心。' },
  { id: 'c13_mont_blanc',     no: '13', cat: 'boutique', name: '法式栗子泥蒙布朗',       en: 'CHESTNUT MONT BLANC',    tag: '秋冬质感口碑王',     refImg: './v2-designs/cake-v2-13.jpg', sponge: 0xD9B57C, cream: 0xFFF8EC, top: 0xA47858, candleY: 0.70, msg: '细密甘甜的法式栗香，愿你岁岁温暖厚实、收获满满。' },
  { id: 'c14_assorted_fruit', no: '14', cat: 'fruit',    name: '鲜果什锦动物奶油裸蛋糕', en: 'ASSORTED FRUIT NAKED',   tag: '全家聚会百搭王',     refImg: './v2-designs/cake-v2-14.jpg', sponge: 0xECCF8E, cream: 0xFFFDF7, top: 0xFFFDF7, candleY: 0.74, msg: '草莓无花果青提齐聚一堂，愿你新岁五彩斑斓、万事皆甜。' },
  { id: 'c15_shine_muscat',   no: '15', cat: 'fruit',    name: '晴王青提茉莉清茶',       en: 'SHINE MUSCAT JASMINE',   tag: '春夏小清新销冠',     refImg: './v2-designs/cake-v2-15.jpg', sponge: 0xEFE2B4, cream: 0xFFFDF8, top: 0xFFFDF8, candleY: 0.72, msg: '清脆青提伴着淡淡茉莉茶香，愿你心境澄澈、夏日清欢。' },
  { id: 'c16_caramel_nut',    no: '16', cat: 'boutique', name: '焦糖海盐脆脆坚果',       en: 'SALTED CARAMEL NUT',     tag: '咸甜酥脆复购王',     refImg: './v2-designs/cake-v2-16.jpg', sponge: 0xD6A86E, cream: 0xDFC7A8, top: 0xB8621E, candleY: 0.72, msg: '焦糖琥珀与酥脆榛果的交响，愿你每一岁都有惊喜回甘。' },
  { id: 'c17_blueberry_yog',  no: '17', cat: 'fruit',    name: '蓝莓酸奶慕斯鲜果',       en: 'BLUEBERRY YOGURT',       tag: '轻甜不腻慕斯',       refImg: './v2-designs/cake-v2-17.jpg', sponge: 0xC69A64, cream: 0xD8C2DC, top: 0xC9AED1, candleY: 0.72, msg: '清新蓝莓遇上丝滑酸奶，愿你轻盈无忧、每天都有好心情。' },
  { id: 'c18_korean_lambeth', no: '18', cat: 'boutique', name: '复古韩式奶油樱桃裱花',   en: 'VINTAGE KOREAN PIPED',   tag: '女生生日预订王',     refImg: './v2-designs/cake-v2-18.jpg', sponge: 0xEFE0B8, cream: 0xFAF3E6, top: 0xFAF3E6, candleY: 0.72, msg: '精致复古的奶油花边与樱桃，愿你永远被世界温柔宠爱。' },
  { id: 'c19_mango_pomelo',   no: '19', cat: 'fruit',    name: '经典杨枝甘露西柚芒果',   en: 'MANGO POMELO SAGO',      tag: '新茶饮外卖爆款',     refImg: './v2-designs/cake-v2-19.jpg', sponge: 0xF5DD96, cream: 0xFAF0C8, top: 0xFAF0C8, candleY: 0.72, msg: '酸甜红柚、脆爽芒果与晶莹西米，愿你元气满满、活力全开！' },
  { id: 'c20_longevity_peach',no: '20', cat: 'oriental', name: '新中式鲜果寿桃低糖',     en: 'LONGEVITY PEACH CAKE',   tag: '送长辈必点销冠',     refImg: './v2-designs/cake-v2-20.jpg', sponge: 0xF0DCA8, cream: 0xFFFBF2, top: 0xFFFBF2, candleY: 0.74, msg: '福如东海、寿比南山，愿您健康平安、笑口常开、岁岁欢愉。' },

  // ---- 21–50 新增 30 款白底外卖/烘焙高销量实拍复刻 ----
  { id: 'c21_matcha_crepe',   no: '21', cat: 'crepe',    name: '宇治抹茶千层蛋糕',       en: 'MATCHA MILLE CREPE',     tag: 'Lady M/山姆同款',    refImg: './v2-designs/cake-v2-21.jpg', sponge: 0x8BA862, cream: 0xDCE6C2, top: 0x547A30, candleY: 0.70, msg: '十八层细腻抹茶班戟，愿你把日子折叠成最温柔的绿意。' },
  { id: 'c22_berry_crepe',    no: '22', cat: 'crepe',    name: '红颜草莓千层蛋糕',       en: 'STRAWBERRY CREPE',       tag: '春季千层人气王',     refImg: './v2-designs/cake-v2-22.jpg', sponge: 0xF2DDB2, cream: 0xFFF6F2, top: 0xF4DFC2, candleY: 0.72, msg: '层层草莓果肉与鲜奶交织，愿你的新岁步步生甜。' },
  { id: 'c23_opera_square',   no: '23', cat: 'choco',    name: '法式歌剧院巧克力方砖',   en: 'FRENCH OPERA CAKE',      tag: '21cake/精品法甜',    refImg: './v2-designs/cake-v2-23.jpg', sponge: 0xD2A872, cream: 0x8E5C38, top: 0x26120B, candleY: 0.62, msg: '七层咖啡、杏仁与黑巧交响，致品位出众、光芒自在的你。' },
  { id: 'c24_ispahan_rose',   no: '24', cat: 'boutique', name: '玫瑰荔枝树莓奶油',       en: 'ROSE LYCHEE ISPAHAN',    tag: '女神高颜值爆款',     refImg: './v2-designs/cake-v2-24.jpg', sponge: 0xF6D2D8, cream: 0xFCE6EC, top: 0xFCE6EC, candleY: 0.72, msg: '玫瑰暗香、清甜荔枝与红树莓，愿你永远浪漫优雅如诗。' },
  { id: 'c25_white_peach',    no: '25', cat: 'fruit',    name: '白桃乌龙鲜果奶油',       en: 'WHITE PEACH OOLONG',     tag: '春夏外卖爆款',       refImg: './v2-designs/cake-v2-25.jpg', sponge: 0xF2DAB8, cream: 0xFDEAE8, top: 0xFDEAE8, candleY: 0.72, msg: '软嫩水蜜桃碰上回甘乌龙茶，愿你新岁桃花好运双丰收。' },
  { id: 'c26_biscoff_lotus',  no: '26', cat: 'choco',    name: '海盐焦糖饼干奶油',       en: 'BISCOFF CARAMEL',        tag: '美团焦糖饼干爆款',   refImg: './v2-designs/cake-v2-26.jpg', sponge: 0xC68A4C, cream: 0xEED9BC, top: 0xB86A28, candleY: 0.72, msg: '肉桂焦糖饼干的温暖香气，愿你岁岁欢喜、永远被暖意包围。' },
  { id: 'c27_ferrero_hazelnut',no: '27', cat: 'choco',   name: '费列罗黑巧榛子脆皮蛋糕', en: 'FERRERO HAZELNUT CAKE',  tag: '高端榛巧销冠',       refImg: './v2-designs/cake-v2-27.jpg', sponge: 0x623926, cream: 0xB88B68, top: 0x4B2818, candleY: 0.74, msg: '酥脆榛子碎包裹丝滑臻巧，愿你的新岁如金箔般耀眼丰盛。' },
  { id: 'c28_napoleon',       no: '28', cat: 'crepe',    name: '草莓拿破仑千层酥',       en: 'STRAWBERRY NAPOLEON',    tag: '酥皮爆款名品',       refImg: './v2-designs/cake-v2-28.jpg', sponge: 0xD8A252, cream: 0xFFF5D8, top: 0xE2AE5E, candleY: 0.66, msg: '酥脆焦糖千层夹着香草卡仕达与草莓，愿你每一步都脆爽明快！' },
  { id: 'c29_lemon_meringue', no: '29', cat: 'fruit',    name: '炙烤柠檬蛋白霜蛋糕',     en: 'LEMON MERINGUE',         tag: '清爽酸甜人气款',     refImg: './v2-designs/cake-v2-29.jpg', sponge: 0xF4DF8E, cream: 0xFFFDF5, top: 0xF8E26A, candleY: 0.72, msg: '清新黄柠檬配微焦云朵蛋白霜，愿你的新岁清爽明亮无烦恼。' },
  { id: 'c30_blueberry_chz',  no: '30', cat: 'cheese',   name: '纽约蓝莓重乳酪芝士',     en: 'BLUEBERRY CHEESECAKE',   tag: '经典重乳酪销冠',     refImg: './v2-designs/cake-v2-30.jpg', sponge: 0xC89658, cream: 0xFAF2DC, top: 0x523474, candleY: 0.68, msg: '醇厚细腻的芝士遇上果香蓝莓酱，愿你生活扎实圆满。' },
  { id: 'c31_matcha_daifuku', no: '31', cat: 'oriental', name: '宇治抹茶草莓雪媚娘',     en: 'MATCHA STRAWBERRY MOCHI',tag: '日式清新爆款',       refImg: './v2-designs/cake-v2-31.jpg', sponge: 0x82A656, cream: 0xF7FBF0, top: 0x658B3B, candleY: 0.72, msg: '微苦宇治茶香遇上爆汁草莓与软糯雪媚娘，愿你新岁清甜温柔。' },
  { id: 'c32_choco_basque',   no: '32', cat: 'cheese',   name: '浓巧流心巴斯克芝士',     en: 'CHOCO BASQUE CHEESE',    tag: '可可芝士人气王',     refImg: './v2-designs/cake-v2-32.jpg', sponge: 0x543022, cream: 0xD2B49E, top: 0x2A120A, candleY: 0.68, msg: '半熟流心黑巧乳酪，愿你所有小确幸都浓得化不开。' },
  { id: 'c33_earlgrey_fig',   no: '33', cat: 'oriental', name: '伯爵红茶无花果奶油',     en: 'EARL GREY & FIG',        tag: '轻奢私房人气款',     refImg: './v2-designs/cake-v2-33.jpg', sponge: 0xD4B692, cream: 0xEFE2D2, top: 0xEFE2D2, candleY: 0.72, msg: '茶香点点与饱满紫无花果，愿你优雅沉静、自带高级感。' },
  { id: 'c34_orange_choco',   no: '34', cat: 'choco',    name: '香橙黑巧慕斯蛋糕',       en: 'ORANGE CHOCO MOUSSE',    tag: '法甜经典撞味',       refImg: './v2-designs/cake-v2-34.jpg', sponge: 0x3F2216, cream: 0xF29A34, top: 0x2C150C, candleY: 0.70, msg: '明亮甜橙点亮醇黑可可，愿你新岁心想事“橙”、光芒四射！' },
  { id: 'c35_charlotte',      no: '35', cat: 'fruit',    name: '法式草莓夏洛特蛋糕',     en: 'STRAWBERRY CHARLOTTE',   tag: '法式丝带围边经典',   refImg: './v2-designs/cake-v2-35.jpg', sponge: 0xE8C48C, cream: 0xFFF4F4, top: 0xFFF4F4, candleY: 0.72, msg: '像法式丝带包裹的春日花篮，愿你被满屏鲜甜温柔簇拥。' },
  { id: 'c36_pandan_coco',    no: '36', cat: 'oriental', name: '椰子斑斓鲜奶蛋糕',       en: 'PANDAN COCONUT CREAM',   tag: '东南亚清爽爆款',     refImg: './v2-designs/cake-v2-36.jpg', sponge: 0x7AB862, cream: 0xFAFDF6, top: 0xFAFDF6, candleY: 0.70, msg: '天然斑斓叶清香配脆烤椰片，愿你新岁如海岛微风般自在。' },
  { id: 'c37_black_sesame',   no: '37', cat: 'oriental', name: '黑芝麻豆乳麻薯蛋糕',     en: 'BLACK SESAME SOY',       tag: '国风养生爆款',       refImg: './v2-designs/cake-v2-37.jpg', sponge: 0x626060, cream: 0xEAE4D8, top: 0x9C9896, candleY: 0.70, msg: '醇香现磨黑芝麻配温润豆乳，愿你乌发浓密、元气满满！' },
  { id: 'c38_osmanthus_rice', no: '38', cat: 'oriental', name: '桂花酒酿米乳奶油',       en: 'OSMANTHUS RICE MILK',    tag: '秋日国风清爽款',     refImg: './v2-designs/cake-v2-38.jpg', sponge: 0xF2E2B8, cream: 0xFFFBF0, top: 0xF6D986, candleY: 0.72, msg: '一缕金秋桂花香与微醺酒酿，愿你折桂如意、岁岁清欢。' },
  { id: 'c39_melon_cream',    no: '39', cat: 'fruit',    name: '双色鲜蜜瓜哈密瓜奶油',   en: 'DOUBLE MELON CREAM',     tag: '清爽爆汁水果王',     refImg: './v2-designs/cake-v2-39.jpg', sponge: 0xF2E2B2, cream: 0xFFFDF8, top: 0xC8E698, candleY: 0.74, msg: '翠绿网纹瓜配橙甜哈密瓜球，愿你新岁清爽多汁、甜度满分。' },
  { id: 'c40_passion_mousse', no: '40', cat: 'fruit',    name: '百香果芒果镜面慕斯',     en: 'PASSIONFRUIT MANGO',     tag: '热带亮黄镜面款',     refImg: './v2-designs/cake-v2-40.jpg', sponge: 0xF2D27C, cream: 0xFDEAA4, top: 0xF5B61C, candleY: 0.70, msg: '像热带暖阳一样的明朗亮黄，愿你永远热爱、奔赴山海。' },
  { id: 'c41_carrot_walnut',  no: '41', cat: 'cheese',   name: '胡萝卜核桃奶油芝士',     en: 'CARROT WALNUT CHEESE',   tag: '精品烘焙经典款',     refImg: './v2-designs/cake-v2-41.jpg', sponge: 0xBA7236, cream: 0xFFF9EE, top: 0xFFF9EE, candleY: 0.72, msg: '肉桂香与烤核桃的暖心质感，愿你平安喜乐、常怀暖意。' },
  { id: 'c42_mocha_walnut',   no: '42', cat: 'choco',    name: '摩卡咖啡核桃奶油',       en: 'MOCHA COFFEE WALNUT',    tag: '咖啡控/送男生优选',  refImg: './v2-designs/cake-v2-42.jpg', sponge: 0x7A4E32, cream: 0xC9A888, top: 0xB89270, candleY: 0.72, msg: '醇香现萃摩卡配酥脆核桃，愿你清醒热烈、步步高升。' },
  { id: 'c43_fraisier',       no: '43', cat: 'crepe',    name: '法式杏仁草莓芙蕾杰',     en: 'FRENCH FRAISIER',        tag: '切面整圈草莓法甜',   refImg: './v2-designs/cake-v2-43.jpg', sponge: 0xECCF8C, cream: 0xFCF0C8, top: 0xF6C8CE, candleY: 0.70, msg: '绕圈排布的新鲜草莓切面与香草慕斯林，致精致闪耀的你。' },
  { id: 'c44_strawberry_ribbon',no:'44',cat:'boutique',  name: '草莓芭蕾丝带蝴蝶结',     en: 'BALLET RIBBON BERRY',    tag: '2026 女生断货王',    refImg: './v2-designs/cake-v2-44.jpg', sponge: 0xF2DDB2, cream: 0xFFFDF9, top: 0xFFFDF9, candleY: 0.74, msg: '浪漫粉色缎面蝴蝶结配饱满红颜草莓，愿你永远被温柔偏爱。' },
  { id: 'c45_lavender_berry', no: '45', cat: 'oriental', name: '蓝莓薰衣草渐变奶油',     en: 'LAVENDER OMBRÉ CREAM',   tag: '唯美淡紫抹面',       refImg: './v2-designs/cake-v2-45.jpg', sponge: 0xEFE2BE, cream: 0xD6C4E6, top: 0xC4ACD8, candleY: 0.72, msg: '普罗旺斯般的温柔渐变紫，愿你所有美梦都如期盛开。' },
  { id: 'c46_medovik_honey',  no: '46', cat: 'crepe',    name: '俄式蜂蜜千层蛋糕',       en: 'RUSSIAN MEDOVIK HONEY',  tag: '山姆/俄式爆款',      refImg: './v2-designs/cake-v2-46.jpg', sponge: 0xBA7A34, cream: 0xFAF0D8, top: 0xC88A44, candleY: 0.72, msg: '十层焦糖蜂蜜饼夹酸奶油，愿你的新岁甜如蜜糖、绵长悠远。' },
  { id: 'c47_citrus_naked',   no: '47', cat: 'fruit',    name: '柑橘西柚清新裸蛋糕',     en: 'CITRUS GRAPEFRUIT',      tag: '维C鲜果清新款',      refImg: './v2-designs/cake-v2-47.jpg', sponge: 0xF2D892, cream: 0xFFFDF6, top: 0xFFFDF6, candleY: 0.72, msg: '酸甜西柚与多汁甜橙，愿你每天都像晴朗清晨一样元气满满！' },
  { id: 'c48_choco_berry',    no: '48', cat: 'choco',    name: '巧克力草莓瀑布淋面',     en: 'CHOCO STRAWBERRY DRIP',  tag: '情侣生日热销王',     refImg: './v2-designs/cake-v2-48.jpg', sponge: 0x42241A, cream: 0xF5EAE0, top: 0x2E160E, candleY: 0.74, msg: '黑巧丝滑瀑布碰上爆汁红草莓，愿你被热烈的爱意紧紧包围。' },
  { id: 'c49_mango_berry_duo',no: '49', cat: 'fruit',    name: '芒果草莓双拼鲜果奶油',   en: 'MANGO & BERRY DUO',      tag: '聚会必点双拼销冠',   refImg: './v2-designs/cake-v2-49.jpg', sponge: 0xF0D796, cream: 0xFFFDF7, top: 0xFFFDF7, candleY: 0.74, msg: '一半阳光鲜芒果、一半甜蜜红颜草莓，双倍好运全都送给你！' },
  { id: 'c50_macaron_floral', no: '50', cat: 'boutique', name: '法式马卡龙鲜花奶油',     en: 'MACARON FLORAL CAKE',    tag: '女生高阶预订王',     refImg: './v2-designs/cake-v2-50.jpg', sponge: 0xF4DFC4, cream: 0xFCEEF0, top: 0xFCEEF0, candleY: 0.74, msg: '少女心马卡龙与温柔玫瑰齐放，愿你新岁一路生花、万事胜意。' }
];

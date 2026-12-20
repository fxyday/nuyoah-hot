// ============================================================
// STORY SERIES DATA · 30 套儿童学习型 3D 立体多语种记忆力绘本全集
// 涵盖 6 大启蒙主题 × 5 册 = 30 套独立 3D 低多边形微缩世界
// 支持 4 语种（中文 / English / 日本語 / Français）真人音频朗读 + 记忆力寻宝
// ============================================================

export const LANG_META = {
  zh: { code: 'zh-CN', youdaoLe: 'zh',  label: '中文',      voiceHints: ['Xiaoxiao', 'Yunxi', 'Tingting', 'Meijia', 'Google 普通话'] },
  en: { code: 'en-US', youdaoLe: 'en',  label: 'English',  voiceHints: ['Aria', 'Jenny', 'Samantha', 'Google US English'] },
  ja: { code: 'ja-JP', youdaoLe: 'jap', label: '日本語',    voiceHints: ['Nanami', 'Kyoko', 'Haruka', 'Google 日本語'] },
  fr: { code: 'fr-FR', youdaoLe: 'fr',  label: 'Français', voiceHints: ['Denise', 'Amelie', 'Audrey', 'Google français'] }
};

export const STORY_CATEGORIES = [
  { key: 'all',     label: '全部 30 册' },
  { key: 'nature',  label: '自然与四季 (5)' },
  { key: 'world',   label: '建筑与世界 (5)' },
  { key: 'life',    label: '生活与职业 (5)' },
  { key: 'science', label: '天文与探索 (5)' },
  { key: 'animal',  label: '动物与栖息 (5)' },
  { key: 'art',     label: '艺术与音乐 (5)' }
];

// 工厂函数：构建标准 4 语种温暖通顺儿童绘本条目
function makeBook(idx, id, category, zhName, enName, jaName, frName, goal, zhS, enS, jaS, frS, objMain, objSide, objGarden) {
  const no = String(idx).padStart(2, '0');
  return {
    id,
    category,
    free: true,
    seriesNo: `BOOK ${no} / 30`,
    goal,
    pageText: {
      leftPlate: `BOOK ${no} · LEARNING`,
      leftTitle: enName,
      leftSub: goal,
      rightPlate: `EDITION · ${no}`,
      rightTitle: zhName,
      rightSub: '四语种温暖朗读'
    },
    meta: {
      zh: { name: `${no} · ${zhName}`, tag: goal },
      en: { name: `${no} · ${enName}`, tag: goal },
      ja: { name: `${no} · ${jaName}`, tag: goal },
      fr: { name: `${no} · ${frName}`, tag: goal }
    },
    sentences: { zh: zhS, en: enS, ja: jaS, fr: frS },
    objects: {
      house:  objMain,
      tree:   objSide,
      garden: objGarden,
      // 兼容前 4 套专用场景点击 ID
      cottage: objMain, glasshouse: objMain, lighthouse: objMain, bakery: objMain,
      bird: objSide, boat: objSide, sakura: objSide, flowers: objGarden,
      barrel: objGarden, rock: objGarden, cake: objGarden, bear: objSide, lamp: objGarden, props: objGarden
    }
  };
}

export const STORY_SERIES = [
  // ==================== 1. 自然与四季 (01–05) ====================
  makeBook(1, 'cottage', 'nature', '红瓦纸上花园', 'The Paper Garden', '紙の赤い屋根の庭', 'Le Jardin de Papier', '家园词汇 · 观察力',
    ['翻开深绿精装书页，红瓦片小木屋正沐浴在暖暖的午后阳光里。', '屋脊上停着爱唱歌的小青鸟，左边大橡树投下温柔的长影。', '木屋格子窗亮着琥珀灯光，小菜园长满了甜甜的胡萝卜。'],
    ['Open the forest-green book, and a red-tiled cottage glows in afternoon light.', 'A little bluebird sings on the roof beside the tall shady oak tree.', 'Warm amber windows shine next to a cozy carrot garden.'],
    ['深い緑の絵本を開くと、赤い瓦の小屋がやさしい光に包まれています。', '屋根の青い鳥が大きな樫の木に向かって歌っています。', 'あたたかい窓のとなりに甘いニンジン菜園があります。'],
    ['Ouvre le livre vert forêt : un petit cottage brille au soleil.', 'Un oiseau bleu chante sur le toit près du grand chêne.', 'Des fenêtres dorées éclairent le joli potager de carottes.'],
    { zh:{word:'红瓦小木屋',tip:'有着暖黄格子窗与砌砖烟囱的温馨家园。'}, en:{word:'Red-Tiled Cottage',tip:'A warm timber home with glowing windows.'}, ja:{word:'赤い屋根の小屋',tip:'あたたかい灯りの窓があるおうち。'}, fr:{word:'Le Cottage',tip:'Une maison douce aux tuiles rouges.'} },
    { zh:{word:'大橡树与小青鸟',tip:'层层叠叠的绿叶树冠和爱唱歌的小鸟。'}, en:{word:'Oak Tree & Bird',tip:'Layered green leaves and a singing bluebird.'}, ja:{word:'樫の木と青い鳥',tip:'やさしい木陰をつくる大きな木。'}, fr:{word:'Chêne et Oiseau',tip:'Le grand chêne et son petit oiseau.'} },
    { zh:{word:'胡萝卜小菜园',tip:'石阶旁种满新鲜胡萝卜与小花的花圃。'}, en:{word:'Carrot Garden',tip:'Fresh orange carrots growing by the stone path.'}, ja:{word:'ニンジン菜園',tip:'小道のそばで育つニンジンとお花。'}, fr:{word:'Le Potager',tip:'Des carottes et fleurs le long du chemin.'} }
  ),
  makeBook(2, 'glasshouse', 'nature', '繁花玻璃花房', 'Floral Glasshouse', '花いっぱいの温室', 'La Serre Fleurie', '植物颜色 · 美育感知',
    ['透明的香槟金玻璃花房里，暖黄吊灯照亮了满室盛开的玫瑰。', '樱花粉、黎明金与柿橘色的重瓣花朵沿着拱形玻璃廊盛放。', '青碧色的藤蔓悄悄爬上窗格，推开双开门就能闻见花香。'],
    ['Inside the champagne-gold glasshouse, a warm lantern lights blooming roses.', 'Sakura pink, dawn gold, and persimmon flowers fill the arched wings.', 'Emerald vines climb the glass mullions around the open double doors.'],
    ['シャンパンゴールドのガラス温室で、あたたかいランプがバラを照らします。', '桜ピンクと朝焼け色の花々がアーチいっぱいに咲いています。', 'みどりのつるが窓辺を登り、やさしい香りが広がります。'],
    ['Dans la serre dorée, une lanterne éclaire les roses en fleurs.', 'Des fleurs rose cerise et dorées remplissent les ailes vitrées.', 'Des vignes émeraude grimpent le long des fenêtres ouvertes.'],
    { zh:{word:'三翼玻璃花房',tip:'由中央八角穹顶与左右玻璃花廊组成的花亭。'}, en:{word:'Three-Wing Glasshouse',tip:'An octagonal glass dome with arched floral wings.'}, ja:{word:'ガラスの花の温室',tip:'八角形のドームと両翼のガラス廊下。'}, fr:{word:'La Serre Vitrée',tip:'Un dôme octogonal baigné de lumière dorée.'} },
    { zh:{word:'攀援青碧藤蔓',tip:'顺着香槟金窗格轻轻向上生长的绿叶。'}, en:{word:'Climbing Vines',tip:'Emerald leaves winding up the golden glass frames.'}, ja:{word:'つるの葉っぱ',tip:'金の窓枠を登るみずみずしい葉っぱ。'}, fr:{word:'Les Vignes',tip:'Des feuilles vertes grimpant sur les vitres.'} },
    { zh:{word:'重瓣玫瑰花丛',tip:'盛开在门廊石阶旁的樱粉与暖金玫瑰。'}, en:{word:'Blooming Roses',tip:'Soft layered sakura-pink and honey-gold roses.'}, ja:{word:'バラの花だん',tip:'ピンクと黄金色のふっくらしたバラ。'}, fr:{word:'Les Roses',tip:'Des roses douces devant les marches.'} }
  ),
  makeBook(3, 'b03', 'nature', '纸上冬日雪屋', 'Winter Snow Cabin', '冬の雪の小屋', 'Le Chalet d’Hiver', '四季气候 · 冰与雪',
    ['厚厚的白雪像棉花糖一样，轻轻盖在了冬日小木屋的坡屋顶上。', '窗玻璃透出暖烘烘的蜂蜜灯光，窗外的松树挂着晶莹冰青雪花。', '在寒冷的冬天里，温暖的家是最安心的避风港。'],
    ['Soft white snow blankets the steep wooden roof like marshmallow.', 'Honey-gold light glows inside while pine trees shimmer in winter frost.', 'On snowy evenings, a cozy cabin keeps every dream warm.'],
    ['ふわふわの白い雪が、木の屋根をやさしく包んでいます。', '窓からはちみつ色の明かりがもれ、松の木に雪がきらめきます。', '寒い冬でも、あたたかいおうちはほっと安心できます。'],
    ['Une neige douce recouvre le toit du petit chalet de bois.', 'Une lumière miel brille aux fenêtres près des sapins enneigés.', 'En hiver, le chalet garde tous nos rêves bien au chaud.'],
    { zh:{word:'落雪小木屋',tip:'厚雪覆盖屋顶、窗户透出暖光的冬日小屋。'}, en:{word:'Snowy Cabin',tip:'A timber cabin wearing a thick cap of winter snow.'}, ja:{word:'雪の木造小屋',tip:'白い雪をのせたあたたかい冬のおうち。'}, fr:{word:'Le Chalet',tip:'Un chalet de bois coiffé de neige blanche.'} },
    { zh:{word:'覆雪松树',tip:'冬天依然保持翠绿与冰青色泽的常青树。'}, en:{word:'Frosted Pines',tip:'Evergreen pine trees dusted with cool glacier snow.'}, ja:{word:'雪の松の木',tip:'冬でも元気な常緑の松の木だよ。'}, fr:{word:'Les Sapins',tip:'Des sapins couverts de givre bleu.'} },
    { zh:{word:'冬日雪地花簇',tip:'在雪边悄悄绽放的冰青与暖黄冬花。'}, en:{word:'Winter Blooms',tip:'Delicate frost-blue and gold winter blossoms.'}, ja:{word:'冬の花々',tip:'雪のそばで咲くきれいな花。'}, fr:{word:'Fleurs d’Hiver',tip:'De jolies fleurs d’hiver près de la neige.'} }
  ),
  makeBook(4, 'b04', 'nature', '秋日枫叶树屋', 'Autumn Maple Treehouse', '秋の紅葉ツリーハウス', 'La Cabane d’Automne', '秋天色泽 · 树屋结构',
    ['在一棵高大的老枫树树干上，藏着一座小小的木头树屋。', '秋风一吹，柿橘色与金黄色的枫叶像蝴蝶一样飘落在屋顶。', '顺着树干爬进树屋，可以数一数秋天有多少种温暖的颜色。'],
    ['High upon an old maple trunk rests a secret wooden treehouse.', 'Autumn breeze sends persimmon and golden leaves fluttering past the roof.', 'Climb up to count all the warm colors of autumn!'],
    ['大きな紅葉の幹の上に、ひみつのツリーハウスがあります。', '秋風が吹くと、柿色と金色の葉がひらひら舞います。', '秋のあたたかい色をみんなで数えてみよう。'],
    ['Tout en haut d’un grand érable se cache une cabane en bois.', 'Le vent d’automne fait danser les feuilles orange et dorées.', 'Viens compter toutes les couleurs chaudes de l’automne !'],
    { zh:{word:'枫树小木屋',tip:'搭在粗壮树干之上的秘密树屋。'}, en:{word:'Maple Treehouse',tip:'A cozy hideaway built among autumn branches.'}, ja:{word:'ツリーハウス',tip:'木の枝の上に作られたひみつの部屋。'}, fr:{word:'La Cabane',tip:'Une cabane secrète dans les branches.'} },
    { zh:{word:'红枫树冠',tip:'秋日里由金黄渐变成炽橘色的枫叶林。'}, en:{word:'Autumn Maples',tip:'Maple trees glowing in gold and persimmon.'}, ja:{word:'もみじの木',tip:'金色と柿色に色づいたもみじ。'}, fr:{word:'Les Érables',tip:'Des érables dorés et orange.'} },
    { zh:{word:'落叶小花坛',tip:'铺满温暖落叶与秋日浆果的林间草地。'}, en:{word:'Autumn Meadow',tip:'Soft grass scattered with fallen autumn leaves.'}, ja:{word:'落ち葉の原っぱ',tip:'落ち葉がいっぱいの森の地面。'}, fr:{word:'Le Tapis d’Automne',tip:'Une clairière pleine de feuilles dorées.'} }
  ),
  makeBook(5, 'b05', 'nature', '樱花溪畔茶亭', 'Sakura Stream Bridge', '桜の小川と茶亭', 'Le Pont des Cerisiers', '春天流水 · 桥梁认知',
    ['春天来了，清澈的薄荷色小溪从粉红色的拱桥下叮咚流过。', '岸边的樱花树开满云朵般的花瓣，风一吹就飘在水面上。', '在溪畔小亭里喝一杯花茶，听流水唱起春天的歌。'],
    ['Spring arrives as a clear mint stream flows beneath the pink arched bridge.', 'Cherry trees bloom like clouds and drift petals onto the shimmering water.', 'Listen to the spring stream singing softly by the pavilion.'],
    ['春が来て、透き通った小川がピンクの橋の下を流れます。', '桜の花びらが水面にひらひらと浮かんでいます。', '小川のせせらぎを聞きながら春を楽しもう。'],
    ['Au printemps, un ruisseau menthe coule sous le pont rose.', 'Les cerisiers en fleurs déposent leurs pétales sur l’eau.', 'Écoute la douce chanson de l’eau au bord du pavillon.'],
    { zh:{word:'樱花拱桥与茶亭',tip:'跨越清澈小溪的温柔弧形木桥与河畔小屋。'}, en:{word:'Sakura Bridge',tip:'An arched bridge spanning a clear turquoise stream.'}, ja:{word:'桜の太鼓橋',tip:'きれいな小川にかかるアーチ型の橋。'}, fr:{word:'Le Pont Fleuri',tip:'Un joli pont au-dessus du ruisseau.'} },
    { zh:{word:'满树樱花',tip:'像粉色云朵一样盛开的春日樱树。'}, en:{word:'Cherry Blossoms',tip:'Soft blush-pink sakura trees in full bloom.'}, ja:{word:'満開の桜',tip:'ピンクの雲みたいに咲いた桜の木。'}, fr:{word:'Les Cerisiers',tip:'Des cerisiers couverts de fleurs roses.'} },
    { zh:{word:'溪畔春花',tip:'沿着水边开放的柔和粉白花朵。'}, en:{word:'Stream Flowers',tip:'Spring flowers blooming along the gentle water bank.'}, ja:{word:'川辺のお花',tip:'水辺に咲くかわいい春の花。'}, fr:{word:'Fleurs du Ruisseau',tip:'Des fleurs douces au bord de l’eau.'} }
  ),

  // ==================== 2. 建筑与世界 (06–10) ====================
  makeBook(6, 'lighthouse', 'world', '海风条纹灯塔', 'Harbor Lighthouse', '海風の灯台', 'Le Phare Marin', '海洋方向 · 几何条纹',
    ['蓝白相间的海岸灯塔立在礁石上，屋顶暖光为夜航小船指路。', '海浪轻轻拍打着岸边，白色的纸帆船在蔚蓝水面上安静漂浮。', '灯塔教会我们：有方向的光，总能带人安全回家。'],
    ['A striped coastal lighthouse stands on the cliff guiding ships at dusk.', 'Gentle waves lap the shore while a little white sailboat drifts nearby.', 'A steady light always helps travelers find their way home.'],
    ['しま模様の灯台が岩の上に立ち、船に道を教えています。', '青い海に白いヨットがゆらゆら浮かんでいます。', 'やさしい光はいつもおうちへの道しるべだよ。'],
    ['Le phare rayé veille sur la falaise et guide les bateaux.', 'Un petit voilier blanc glisse doucement sur la mer bleue.', 'Une lumière douce ramène toujours chacun à la maison.'],
    { zh:{word:'条纹海岸灯塔',tip:'高高伫立在海崖上、闪耀暖光的指引灯塔。'}, en:{word:'Striped Lighthouse',tip:'A tall coastal beacon shining warmly over the sea.'}, ja:{word:'海辺の灯台',tip:'海を照らすしま模様の灯台。'}, fr:{word:'Le Phare',tip:'Un grand phare qui éclaire la mer.'} },
    { zh:{word:'白色小帆船',tip:'乘着海风在波浪上轻轻前行的小船。'}, en:{word:'Little Sailboat',tip:'A tiny white sailboat riding the ocean breeze.'}, ja:{word:'白いヨット',tip:'海風を受けて進む小さなヨット。'}, fr:{word:'Le Voilier',tip:'Un petit bateau blanc sur les vagues.'} },
    { zh:{word:'海岸礁石与花',tip:'灯塔脚下坚固的岩石与耐风海滨小花。'}, en:{word:'Coastal Rocks',tip:'Sturdy seaside rocks welcoming the gentle tide.'}, ja:{word:'海辺の岩',tip:'波を受けとめるしっかりした岩場。'}, fr:{word:'Les Rochers',tip:'Les rochers solides au bord des flots.'} }
  ),
  makeBook(7, 'b07', 'world', '阿尔卑斯雪山驿站', 'Alpine Chalet', 'アルプスの山小屋', 'Le Refuge Alpin', '山地地理 · 交通认知',
    ['高高的阿尔卑斯雪山坡上，坐落着一座红屋顶的木质山间驿站。', '厚厚的积雪和翠绿松林环绕四周，阳光把雪面照得闪闪发亮。', '小朋友来认识高山气候与温暖的坡屋顶建筑吧！'],
    ['High on the snowy Alpine slopes sits a cozy red-roofed wooden chalet.', 'Deep evergreen pines surround the sparkling snow under golden sun.', 'Discover why mountain roofs are built steep to shed heavy snow!'],
    ['雪のアルプスの斜面に赤い屋根の山小屋が建っています。', '緑の松林と白い雪が太陽の光にきらめきます。', '雪がすべり落ちるように急な屋根になっているんだよ。'],
    ['Sur les pentes enneigées des Alpes repose un chalet au toit rouge.', 'Les sapins verts entourent la neige brillante au soleil.', 'Découvre pourquoi les toits de montagne sont si pentus !'],
    { zh:{word:'雪山红顶木屋',tip:'斜坡屋顶能防止厚雪压塌的高山建筑智慧。'}, en:{word:'Alpine Chalet',tip:'A steep-roofed mountain lodge built for winter snow.'}, ja:{word:'アルプス山小屋',tip:'雪に強い急勾配の屋根をもつ木造小屋。'}, fr:{word:'Le Refuge',tip:'Un chalet conçu pour la neige des sommets.'} },
    { zh:{word:'高山云杉林',tip:'高海拔地区挺拔生长的翠绿针叶林。'}, en:{word:'Mountain Spruces',tip:'Tall evergreen spruce trees thriving in crisp air.'}, ja:{word:'高山のモミの木',tip:'冷たい空気の中で育つ針葉樹。'}, fr:{word:'Les Épicéas',tip:'De grands sapins des montagnes.'} },
    { zh:{word:'雪岭高山花',tip:'点缀在雪坡石块间的小巧雪绒花。'}, en:{word:'Alpine Blossoms',tip:'Bright tiny flowers blooming along mountain rocks.'}, ja:{word:'高山のお花',tip:'岩かげに咲く可憐な花。'}, fr:{word:'Fleurs Alpines',tip:'De petites fleurs des hauteurs.'} }
  ),
  makeBook(8, 'b08', 'world', '威尼斯彩虹水桥', 'Venice Canal Bridge', 'ヴェネツィアの橋', 'Le Pont de Venise', '世界城市 · 水上交通',
    ['在没有汽车的水上城市威尼斯，家家户户门前都是蔚蓝的运河。', '圆弧形的石拱桥把两排彩色的陶土小屋温柔地连接在一起。', '小船顺着水波轻轻划过桥洞，把两岸的笑声串成一条河。'],
    ['In the water city of Venice, cerulean canals flow right past colorful homes.', 'A graceful stone arch bridge connects terracotta houses across the water.', 'Little boats glide beneath the arch carrying songs down the canal.'],
    ['水の都ヴェネツィアでは、青い運河がカラフルな家の前を流れます。', '丸いアーチ橋が両岸のおうちをやさしくつないでいます。', '小舟が橋の下をすいすい進んでいきます。'],
    ['À Venise, des canaux bleus passent devant les maisons colorées.', 'Un pont de pierre relie les maisons couleur terre cuite.', 'Les petits bateaux glissent doucement sous l’arche.'],
    { zh:{word:'水城拱桥与彩屋',tip:'拱形桥洞正好方便水上小船自由穿梭。'}, en:{word:'Canal Arch Bridge',tip:'A curved bridge letting boats pass freely below.'}, ja:{word:'運河のアーチ橋',tip:'舟が通れるように丸く作られた橋。'}, fr:{word:'Le Pont Vénitien',tip:'Un pont en arche au-dessus du canal.'} },
    { zh:{word:'河岸绿树',tip:'倒映在蔚蓝运河水波里的夏日树影。'}, en:{word:'Canal Trees',tip:'Lush green trees mirrored in the blue canal.'}, ja:{word:'運河の並木',tip:'青い水にうつる緑の木々。'}, fr:{word:'Arbres du Canal',tip:'Des arbres reflétés dans l’eau bleue.'} },
    { zh:{word:'水岸阳台花簇',tip:'装饰在威尼斯窗台与桥头的热烈鲜花。'}, en:{word:'Balcony Blooms',tip:'Cheerful flowers brightening every canal corner.'}, ja:{word:'窓辺の花かご',tip:'街角を彩るカラフルな花々。'}, fr:{word:'Fleurs des Balcons',tip:'Des fleurs joyeuses au bord de l’eau.'} }
  ),
  makeBook(9, 'b09', 'world', '托斯卡纳向日葵风车', 'Sunflower Windmill', 'ひまわり風車', 'Le Moulin aux Tournesols', '风能科学 · 农田知识',
    ['金灿灿的向日葵田中央，一座奶白色的石头风车正迎着风转动。', '四片大木叶借助大自然温柔的风力，把麦粒磨成香甜的面粉。', '风虽然看不见，但它转动叶片的样子多么充满力量！'],
    ['In the middle of golden sunflowers, a stone windmill turns in the breeze.', 'Four wooden sails harness invisible wind to grind sweet grain into flour.', 'We cannot see the wind, yet we can watch it spin the sails!'],
    ['ひまわり畑のまんなかで、白い石の風車が風に回っています。', '見えない風の力で大きな羽根がくるくる動きます。', '自然のエネルギーって不思議ですごいね。'],
    ['Au milieu des tournesols dorés, un moulin tourne dans le vent.', 'Quatre grandes ailes utilisent le vent pour moudre le blé.', 'Le vent est invisible, mais il fait danser le moulin !'],
    { zh:{word:'四叶大风车',tip:'靠风吹动叶片产生动力的古老绿色智慧。'}, en:{word:'Stone Windmill',tip:'Four tall sails turning wind into gentle energy.'}, ja:{word:'石づくりの風車',tip:'風の力で回る大きな羽根の風車。'}, fr:{word:'Le Grand Moulin',tip:'Un moulin animé par le souffle du vent.'} },
    { zh:{word:'田野柏树',tip:'守护着阳光农田的挺拔绿色小树。'}, en:{word:'Meadow Cypresses',tip:'Slender green trees framing the sunlit field.'}, ja:{word:'野原の糸杉',tip:'日当たりのよい畑を見守る木。'}, fr:{word:'Les Cyprès',tip:'Des arbres élancés dans les champs.'} },
    { zh:{word:'金色向日葵花田',tip:'总是面向太阳微笑的明黄色向日葵。'}, en:{word:'Sunflower Field',tip:'Bright golden sunflowers turning toward the sun.'}, ja:{word:'ひまわり畑',tip:'太陽に向かって咲く元気な花。'}, fr:{word:'Champ de Tournesols',tip:'Des tournesols dorés face au soleil.'} }
  ),
  makeBook(10, 'b10', 'world', '巴黎街角书报亭', 'Paris Book Kiosk', 'パリの街角の本屋さん', 'Le Kiosque Parisien', '阅读启蒙 · 城市文化',
    ['深绿色的雕花亭子立在巴黎林荫道旁，像一座装满故事的小城堡。', '架子上摆着绘本、明信片和画册，路过的孩子总忍不住停下脚步。', '每一本翻开的纸书，都是一扇通往远方世界的魔法窗。'],
    ['An emerald Parisian kiosk stands along the boulevard like a tiny castle of stories.', 'Picture books and postcards invite curious children to pause and wonder.', 'Every open paper book is a magic window to another world.'],
    ['深緑のすてきなキオスクには、たくさんの絵本が並んでいます。', '通りすがりの子どもたちも思わず足を止めてながめます。', '一冊の絵本は、広い世界へのまほうの窓だよ。'],
    ['Un kiosque vert émeraude veille sur le boulevard plein d’histoires.', 'Des livres illustrés invitent les enfants à rêver.', 'Chaque livre ouvert est une fenêtre magique sur le monde.'],
    { zh:{word:'墨绿书报亭',tip:'充满复古韵味与纸香气的城市阅读小站。'}, en:{word:'Emerald Book Kiosk',tip:'A charming green street kiosk filled with books.'}, ja:{word:'街角のブック亭',tip:'本とポストカードが並ぶ小さな亭。'}, fr:{word:'Le Kiosque',tip:'Un charmant kiosque rempli de livres.'} },
    { zh:{word:'林荫梧桐树',tip:'为读书人撑起清凉树荫的街道大树。'}, en:{word:'Boulevard Trees',tip:'Shady trees lining the quiet reading corner.'}, ja:{word:'並木道の木',tip:'涼しい木陰をつくる街路樹。'}, fr:{word:'Les Platanes',tip:'Des arbres qui ombragent les lecteurs.'} },
    { zh:{word:'街角鲜花篮',tip:'摆在书亭台阶旁点缀晨光的粉金花簇。'}, en:{word:'Street Flower Baskets',tip:'Soft blossoms greeting every morning reader.'}, ja:{word:'街角の花かご',tip:'朝の読書を迎えるかわいい花。'}, fr:{word:'Paniers Fleuris',tip:'Des fleurs douces près du kiosque.'} }
  ),

  // ==================== 3. 生活与职业 (11–15) ====================
  makeBook(11, 'bakery', 'life', '月光蛋糕烘焙屋', 'Moonlight Bakery', '月あかりのケーキ屋', 'La Pâtisserie Lunaire', '食物分享 · 烘焙职业',
    ['粉顶烘焙屋飘出热乎乎的黄油香气，小熊面包师刚烤好草莓蛋糕。', '点亮蛋糕顶上摇曳的小蜡烛，樱花树下响起轻快的生日歌。', '把最甜的一块分享给好朋友，快乐就会变成双倍！'],
    ['Warm butter aroma drifts from the bakery as Bear Baker finishes a strawberry cake.', 'A golden candle twinkles beneath the pink cherry tree.', 'Sharing the sweetest slice makes happiness double!'],
    ['あまいバターの香りのケーキ屋さんで、くまさんがケーキを焼きました。', '桜の木の下でろうそくがきらきら揺れています。', 'お友だちと分け合うと、うれしさは二倍になるよ。'],
    ['Une douce odeur de gâteau s’échappe de la pâtisserie.', 'Une bougie dorée scintille sous le cerisier rose.', 'Partager un gâteau double toujours le bonheur !'],
    { zh:{word:'月光烘焙小屋',tip:'每天烤出蓬松面包与草莓蛋糕的甜蜜小店。'}, en:{word:'Moonlight Bakery',tip:'A warm pastry shop baking fluffy cakes every day.'}, ja:{word:'月あかりのパン屋',tip:'ふわふわのケーキを焼くすてきなお店。'}, fr:{word:'La Pâtisserie',tip:'Une boutique pleine de gâteaux dorés.'} },
    { zh:{word:'小熊面包师与樱花',tip:'戴着厨师帽认真准备甜点的小熊和粉色樱树。'}, en:{word:'Bear Baker & Sakura',tip:'A gentle bear chef welcoming friends under blossoms.'}, ja:{word:'くまさんと桜',tip:'コック帽をかぶったやさしいくまさん。'}, fr:{word:'Ours et Cerisier',tip:'L’ours boulanger sous les fleurs roses.'} },
    { zh:{word:'草莓生日蛋糕',tip:'点着小小暖金蜡烛的节日纪念蛋糕。'}, en:{word:'Birthday Cake',tip:'A festive strawberry cake with a glowing candle.'}, ja:{word:'いちごケーキ',tip:'ろうそくのついたお祝いケーキ。'}, fr:{word:'Le Gâteau',tip:'Un gâteau festif à la fraise.'} }
  ),
  makeBook(12, 'b12', 'life', '深夜温暖纸上壁炉', 'The Paper Fireplace', '紙のあたたかい暖炉', 'La Cheminée de Papier', '情绪安抚 · 睡前仪式',
    ['一块块红陶砖砌成圆圆的壁炉拱门，炉膛里跳动着暖橘色的火苗。', '壁炉台左边垂着绿油油的常春藤，右边放着一杯热乎乎的牛奶。', '夜深了，听着木柴轻轻噼啪响，把白天的小烦恼都放下吧。'],
    ['Terracotta bricks arch around a crackling hearth of warm amber flames.', 'Green ivy cascades down the left mantel beside a cozy mug of warm milk.', 'As night falls, gentle firelight helps every little worry melt away.'],
    ['赤レンガのアーチの中で、あたたかい炎がゆらゆら揺れています。', '棚にはみどりのツタとあたたかいミルクのカップが置かれています。', 'パチパチという火の音で、ぐっすり眠れるよ。'],
    ['Des briques rouges entourent une flamme douce et chaleureuse.', 'Du lierre vert descend près d’une tasse de lait chaud.', 'La lumière du feu apaise toutes les petites inquiétudes.'],
    { zh:{word:'红砖拱门纸上壁炉',tip:'逐砖砌筑、带垂吊绿萝与奶油陶杯的暖心壁炉。'}, en:{word:'Brick Paper Fireplace',tip:'An arched brick hearth with trailing ivy and warm mug.'}, ja:{word:'赤レンガの暖炉',tip:'ツタとマグカップのあるあたたかい暖炉。'}, fr:{word:'La Cheminée',tip:'Une cheminée en briques pleine de chaleur.'} },
    { zh:{word:'垂吊常春藤绿植',tip:'顺着壁炉台自然垂落的生机绿叶。'}, en:{word:'Trailing Ivy',tip:'Fresh green ivy leaves draping over the mantel.'}, ja:{word:'垂れ下がるツタ',tip:'暖炉の角から伸びる元気な葉っぱ。'}, fr:{word:'Le Lierre Vert',tip:'Des feuilles vertes tombant du manteau.'} },
    { zh:{word:'书页旁劈柴木堆',tip:'整齐码在奶油书页上的温暖小木柴。'}, en:{word:'Stacked Firewood',tip:'Neat miniature firewood logs resting on the page.'}, ja:{word:'まきの束',tip:'ページの上にきれいに積まれた薪。'}, fr:{word:'Les Bûches',tip:'De petites bûches prêtes pour le feu.'} }
  ),
  makeBook(13, 'b13', 'life', '晨光花艺小铺', 'Morning Flower Shop', '朝焼けのお花屋さん', 'La Boutique de Fleurs', '职业体验 · 礼貌表达',
    ['太阳刚刚升起，花艺师已经把沾着露水的鲜花摆到了门前。', '粉红、金黄、淡蓝的花束排成彩虹，迎接着每一位早起的客人。', '学会说一句“早安，谢谢你”，就像送给别人一朵会微笑的花。'],
    ['At sunrise, the florist arranges dewy blooms right outside the shop.', 'Pink, gold, and sky-blue bouquets greet every early morning visitor.', 'Saying a warm thank-you is like gifting someone a smiling flower.'],
    ['朝日がのぼると、お花屋さんがみずみずしい花を並べます。', 'ピンクや黄色のお花が虹のように並んでいます。', '「ありがとう」の一言はお花のように心を明るくするよ。'],
    ['Au lever du soleil, le fleuriste dispose ses bouquets frais.', 'Des fleurs roses, dorées et bleues accueillent les passants.', 'Dire merci avec le sourire, c’est offrir une fleur.'],
    { zh:{word:'粉顶花艺小铺',tip:'每天清晨用鲜花点亮街角的温馨小店。'}, en:{word:'Morning Flower Shop',tip:'A bright pastel shop brimming with fresh blooms.'}, ja:{word:'朝のお花屋さん',tip:'朝露の花が並ぶ明るいお店。'}, fr:{word:'Le Fleuriste',tip:'Une jolie boutique pleine de fleurs.'} },
    { zh:{word:'门前庭院绿树',tip:'替娇嫩花朵遮挡正午烈日的小树。'}, en:{word:'Shade Trees',tip:'Gentle green trees sheltering delicate petals.'}, ja:{word:'木陰の木',tip:'お花をやさしい影で守る木。'}, fr:{word:'Les Arbres',tip:'Des arbres protégeant les fleurs.'} },
    { zh:{word:'彩虹花束花车',tip:'装满樱粉、向日葵与绣球花的展示花坛。'}, en:{word:'Bouquet Display',tip:'Colorful fresh bouquets arranged by the entrance.'}, ja:{word:'カラフルな花束',tip:'色とりどりの季節の花束。'}, fr:{word:'Les Bouquets',tip:'Des bouquets colorés devant la porte.'} }
  ),
  makeBook(14, 'b14', 'life', '复古蒸汽火车站', 'Vintage Steam Station', 'レトロな蒸気機関車', 'La Gare à Vapeur', '交通工具 · 时间观念',
    ['呜——汽笛响起啦！红色的蒸汽小火车准时停靠在红砖站台旁。', '圆圆的烟囱冒出白白的小云朵，带我们穿过绿色的田野去旅行。', '认识站台上的出发时间，学会守时也是成长的小勋章！'],
    ['Toot-toot! The crimson steam engine arrives right on time at the station.', 'Little clouds puff from its chimney as it glides past green meadows.', 'Learning to read departure time helps us travel with confidence!'],
    ['ポッポー！赤い蒸気機関車が時間どおりに駅に着きました。', 'えんとつから白い雲みたいなけむりが出ています。', '時間を守って出発するのはかっこいいよね。'],
    ['Tchou-tchou ! La locomotive rouge arrive à l’heure à la gare.', 'De petits nuages blancs sortent de sa cheminée.', 'Apprendre l’heure aide à voyager comme un grand !'],
    { zh:{word:'蒸汽小火车与站台',tip:'由烟囱、锅炉和车厢组成的经典火车造型。'}, en:{word:'Steam Locomotive',tip:'A classic crimson steam train parked at the platform.'}, ja:{word:'蒸気機関車と駅',tip:'えんとつと客車のある赤い機関車。'}, fr:{word:'La Locomotive',tip:'Un joli train à vapeur devant le quai.'} },
    { zh:{word:'铁道旁绿树',tip:'随着列车窗外飞速后退的田园小树。'}, en:{word:'Trackside Trees',tip:'Green trees waving goodbye beside the railway.'}, ja:{word:'線路わきの木',tip:'窓の外を通りすぎていく木々。'}, fr:{word:'Arbres de la Voie',tip:'Des arbres le long du chemin de fer.'} },
    { zh:{word:'站台迎客花圃',tip:'开在车站草坪边迎接旅人的明艳花丛。'}, en:{word:'Station Flowers',tip:'Cheerful blooms welcoming travelers home.'}, ja:{word:'駅の花だん',tip:'旅人を迎える明るいお花。'}, fr:{word:'Fleurs de la Gare',tip:'Des fleurs joyeuses sur le quai.'} }
  ),
  makeBook(15, 'b15', 'life', '木匠爷爷的玩具工坊', 'Toymaker Workshop', '木工おじいさんの工房', 'L’Atelier du Menuisier', '动手创造 · 耐心专注',
    ['蓝屋顶的小工坊里，木匠爷爷正把一块普通木头雕成会摇晃的小木马。', '只要有耐心、一步步打磨，每一件亲手做的东西都会有温度。', '你今天也想用自己的双手创造一件什么小宝贝呢？'],
    ['Inside the teal-roofed workshop, Grandpa carves wood into a rocking horse.', 'With patience and care, every handmade toy carries warm magic.', 'What wonderful little treasure would you love to craft today?'],
    ['青い屋根の工房で、おじいさんが木馬をていねいに作っています。', '少しずつ心をこめて作ると、おもちゃにぬくもりが宿ります。', 'きみも今日は何を作ってみたいかな？'],
    ['Dans son atelier au toit bleu, grand-père sculpte un cheval de bois.', 'Avec de la patience, chaque jouet fait main devient magique.', 'Quel petit trésor aimerais-tu fabriquer aujourd’hui ?'],
    { zh:{word:'木匠玩具工坊',tip:'充满木屑清香与奇思妙想的手作小屋。'}, en:{word:'Craft Workshop',tip:'A cozy wooden studio filled with handmade toys.'}, ja:{word:'おもちゃ工房',tip:'木の香りとアイデアがいっぱいの小屋。'}, fr:{word:'L’Atelier',tip:'Un atelier chaleureux plein de jouets.'} },
    { zh:{word:'工坊后院大树',tip:'提供大自然馈赠木材的翠绿树木。'}, en:{word:'Workshop Trees',tip:'Tall trees shading the toymaker’s yard.'}, ja:{word:'裏庭の大きな木',tip:'工房を見守る緑の大きな木。'}, fr:{word:'Les Grands Arbres',tip:'Des arbres autour de l’atelier.'} },
    { zh:{word:'窗前小花簇',tip:'给木匠爷爷带来灵感颜色的彩色花朵。'}, en:{word:'Garden Colors',tip:'Bright flowers inspiring every painted toy.'}, ja:{word:'庭のカラフルな花',tip:'色ぬりのヒントをくれるお花。'}, fr:{word:'Fleurs du Jardin',tip:'Des couleurs vives pour inspirer les jouets.'} }
  ),

  // ==================== 4. 天文与探索 (16–20) ====================
  makeBook(16, 'b16', 'science', '山顶星空天文台', 'Starry Observatory', '山頂の星空天文台', 'L’Observatoire Étoilé', '天文启蒙 · 宇宙好奇',
    ['深蓝色的圆顶天文台建在山顶，黄铜望远镜正悄悄望向银河。', '金色星环在夜空缓缓转动，每一颗眨眼的星星都有自己的名字。', '保持对宇宙的好奇心，夜空就会永远对你闪闪发光。'],
    ['A midnight-blue dome observatory sits on the peak with a brass telescope.', 'A golden star ring shimmers above as distant constellations twinkle.', 'Stay curious about the universe, and the night sky will always sparkle.'],
    ['深い青色のドーム天文台から、望遠鏡が天の川をのぞいています。', '金色の星たちが夜空できらきら光っています。', '宇宙へのふしぎな気持ちを大切にしようね。'],
    ['Un observatoire bleu nuit regarde la Voie lactée avec son télescope.', 'Un anneau d’étoiles dorées brille doucement dans le ciel.', 'Garde ta curiosité et les étoiles brilleront toujours pour toi.'],
    { zh:{word:'圆顶星空天文台',tip:'装有黄铜天文望远镜与金色星环的观星站。'}, en:{word:'Star Observatory',tip:'A domed hilltop station with a brass telescope.'}, ja:{word:'星空天文台',tip:'望遠鏡で星を見る丸いドームの建物。'}, fr:{word:'L’Observatoire',tip:'Un dôme bleu équipé d’un télescope doré.'} },
    { zh:{word:'夜色山林松树',tip:'静静守候在山顶星空下的蓝绿色松林。'}, en:{word:'Night Pines',tip:'Quiet blue-green pines under the starry peak.'}, ja:{word:'夜空の松林',tip:'星空の下に立つ静かな松の木。'}, fr:{word:'Pins de la Nuit',tip:'Des sapins calmes sous les étoiles.'} },
    { zh:{word:'星光夜花',tip:'在山顶微风中点缀草坪的星光色花簇。'}, en:{word:'Starlight Blooms',tip:'Luminous gold and blue blooms on the hilltop.'}, ja:{word:'星あかりの花',tip:'山頂に咲く星のような花。'}, fr:{word:'Fleurs Étoilées',tip:'Des fleurs lumineuses sur le sommet.'} }
  ),
  makeBook(17, 'b17', 'science', '森林萤火虫露营地', 'Firefly Forest Camp', 'ホタルの森キャンプ', 'Le Camp des Lucioles', '户外自然 · 昆虫发光',
    ['米白色的三角帆布帐篷搭在青碧森林里，营火正噼啪冒着暖光。', '夏夜的萤火虫提着小小的灯笼飞过草丛，和大树玩捉迷藏。', '原来小昆虫也能自己发光，大自然藏着数不清的奇妙科学！'],
    ['A cream canvas tent rests in the twilight forest beside a glowing campfire.', 'Summer fireflies carry tiny golden lanterns playing hide-and-seek.', 'Even tiny insects can make their own gentle light in nature!'],
    ['森の中に白いテントが立ち、キャンプファイヤーが明るく燃えています。', 'ホタルが小さなちょうちんみたいに光りながら飛んでいます。', '自然の中には不思議な科学がいっぱいだね。'],
    ['Une tente crème repose dans la forêt près d’un feu de camp.', 'Les lucioles portent de petites lanternes dorées dans l’herbe.', 'La nature cache mille merveilles lumineuses !'],
    { zh:{word:'森林露营帐篷与篝火',tip:'夜晚温暖安全的帆布小帐篷与营地篝火。'}, en:{word:'Camp Tent & Fire',tip:'A cozy A-frame canvas tent next to a warm campfire.'}, ja:{word:'テントと焚き火',tip:'森の夜をあたためる三角テントと焚き火。'}, fr:{word:'La Tente et le Feu',tip:'Une tente douce près du feu crépitant.'} },
    { zh:{word:'幽绿森林松树',tip:'夏夜萤火虫最爱栖息的清凉森林。'}, en:{word:'Forest Pines',tip:'Deep turquoise-green pines sheltering fireflies.'}, ja:{word:'深い森の木々',tip:'ホタルたちが暮らす涼しい森。'}, fr:{word:'La Forêt',tip:'Une forêt fraîche habitée par les lucioles.'} },
    { zh:{word:'林间萤光花草',tip:'映着篝火与萤火微光的野花草丛。'}, en:{word:'Campground Wildflowers',tip:'Wildflowers glowing softly near the firelight.'}, ja:{word:'森の野花',tip:'光に照らされたかわいい野花。'}, fr:{word:'Fleurs Sauvages',tip:'Des fleurs sauvages près du camp.'} }
  ),
  makeBook(18, 'b18', 'science', '极光冰屋科考站', 'Aurora Igloo Lab', 'オーロラの氷の家', 'L’Igloo des Aurores', '极地科普 · 光学现象',
    ['在北极洁白的雪原上，圆滚滚的冰砖小屋正安静地守望天空。', '薄荷青与樱粉色的极光丝带在头顶轻轻舞动，像天空挂起的彩纱。', '太阳风遇见地球磁场，就会为勇敢的小探险家画出神奇的极光！'],
    ['On the snowy Arctic plain, a glowing snow igloo watches the night sky.', 'Mint-turquoise and sakura-pink aurora ribbons dance overhead like silk.', 'When solar wind meets Earth’s sky, magical auroras paint the night!'],
    ['北極の白い雪原に、丸い氷のおうちイグルーが建っています。', '空にはミント色とピンクのオーロラがゆらゆら踊っています。', '地球の空が描くふしぎな光のカーテンだよ。'],
    ['Sur la plaine polaire, un igloo observe le grand ciel de nuit.', 'Des rubans d’aurore menthe et rose dansent au-dessus.', 'Le vent solaire peint une magie lumineuse dans le ciel !'],
    { zh:{word:'极光圆顶冰屋',tip:'抵御极地寒风、头顶舞动薄荷青极光的冰屋。'}, en:{word:'Aurora Snow Igloo',tip:'A faceted snow dome beneath glowing aurora ribbons.'}, ja:{word:'オーロラのイグルー',tip:'オーロラの下に建つ雪のドームハウス。'}, fr:{word:'L’Igloo Polaire',tip:'Un igloo sous des aurores lumineuses.'} },
    { zh:{word:'极地冰晶杉树',tip:'挂满霜花与清冷微光的北方林木。'}, en:{word:'Arctic Spruces',tip:'Frost-covered northern trees sparkling in aurora light.'}, ja:{word:'北国の木々',tip:'霜のついたきらきらした木。'}, fr:{word:'Sapins Polaires',tip:'Des sapins givrés sous l’aurore.'} },
    { zh:{word:'极地冰晶花簇',tip:'折射极光青粉色泽的雪地晶石与苔花。'}, en:{word:'Polar Crystals',tip:'Glowing ice crystals reflecting turquoise auroras.'}, ja:{word:'氷の結晶',tip:'オーロラの色をうつす氷の結晶。'}, fr:{word:'Cristaux de Glace',tip:'Des cristaux reflétant les aurores.'} }
  ),
  makeBook(19, 'b19', 'science', '云端热气球驿站', 'Cloud Balloon Post', '雲の気球ステーション', 'La Poste en Montgolfière', '空气浮力 · 气象认知',
    ['红金条纹的大热气球轻轻升起，带着小朋友的梦想飞上松软云端。', '热空气比冷空气更轻，所以气球才能载着藤篮慢慢飘向蓝天！', '云朵在脚下像棉花岛，风会把我们的信送到遥远的山谷。'],
    ['A striped red-and-gold hot-air balloon lifts off above fluffy white clouds.', 'Warm air is lighter than cool air, helping the basket float smoothly upward!', 'Clouds drift below like soft cotton islands across the sky.'],
    ['赤と金の熱気球が、ふわふわの雲の上へゆっくり浮かび上がります。', 'あたたかい空気は軽いから、空高く飛べるんだよ。', '雲の島をこえて手紙を届けに行こう！'],
    ['Une montgolfière rouge et or s’élève au-dessus des nuages blancs.', 'L’air chaud est plus léger que l’air froid et fait voler le ballon !', 'Les nuages ressemblent à de douces îles de coton.'],
    { zh:{word:'云端热气球',tip:'利用热空气上升原理翱翔蓝天的彩色气球。'}, en:{word:'Hot-Air Balloon',tip:'A colorful balloon lifted gently by warm air.'}, ja:{word:'熱気球',tip:'あたたかい空気の力で空を飛ぶ気球。'}, fr:{word:'La Montgolfière',tip:'Un grand ballon porté par l’air chaud.'} },
    { zh:{word:'高空云杉岗',tip:'建在云端驿站两侧迎风摆动的晴空树。'}, en:{word:'Skyline Trees',tip:'Breezy trees standing beside the sky dock.'}, ja:{word:'空の駅の木',tip:'雲の駅に並ぶさわやかな木。'}, fr:{word:'Arbres des Nuages',tip:'Des arbres près du quai céleste.'} },
    { zh:{word:'云朵彩花平台',tip:'点缀在起飞木台周围的明丽鲜花。'}, en:{word:'Sky Dock Blooms',tip:'Cheerful flowers blooming on the launch deck.'}, ja:{word:'空の駅のお花',tip:'出発をお祝いするお花たち。'}, fr:{word:'Fleurs du Quai',tip:'Des fleurs joyeuses sur le ponton.'} }
  ),
  makeBook(20, 'b20', 'science', '深海珊瑚潜艇舱', 'Coral Reef Submarine', 'サンゴ海の潜水艦', 'Le Sous-Marin Corail', '海洋生态 · 潜艇科学',
    ['明黄色的小潜艇潜入透亮的青碧海底，去拜访五彩斑斓的珊瑚花园。', '珊瑚其实不是石头，而是成千上万只爱搭房子的小珊瑚虫！', '保护清澈的海洋，小鱼和珊瑚就能一直快快乐乐地住在一起。'],
    ['A bright yellow submarine dives into turquoise water to visit the coral reef.', 'Coral reefs are not rocks—they are living homes built by tiny sea creatures!', 'Keeping oceans clean helps every fish and coral thrive happily.'],
    ['黄色い潜水艦が、きらきらした青い海のサンゴ畑にもぐります。', 'サンゴは石じゃなくて、小さな生き物がつくったおうちなんだよ。', 'きれいな海をみんなで守っていこうね。'],
    ['Un sous-marin jaune plonge dans l’eau turquoise vers le récif de corail.', 'Les coraux sont de vraies maisons vivantes sous la mer !', 'Protéger l’océan garde tous les poissons heureux.'],
    { zh:{word:'深海黄色潜艇',tip:'带着探照灯探索海底秘密的科学小潜艇。'}, en:{word:'Yellow Submarine',tip:'A curious little explorer diving into the reef.'}, ja:{word:'黄色い潜水艦',tip:'海のひみつを探すかわいい潜水艦。'}, fr:{word:'Le Sous-Marin',tip:'Un petit explorateur jaune des fonds marins.'} },
    { zh:{word:'发光海底珊瑚枝',tip:'为小鱼提供安全家园的青碧色珊瑚林。'}, en:{word:'Turquoise Corals',tip:'Glowing coral branches sheltering little fish.'}, ja:{word:'青いサンゴの林',tip:'お魚たちのかくれ家になるサンゴ。'}, fr:{word:'Les Coraux',tip:'Des branches de corail pleines de vie.'} },
    { zh:{word:'珊瑚礁彩花',tip:'像海底花朵一样摇曳的海葵与红珊瑚。'}, en:{word:'Sea Anemones',tip:'Colorful anemones swaying like underwater flowers.'}, ja:{word:'イソギンチャク',tip:'海のお花みたいにゆれる生き物。'}, fr:{word:'Anémones de Mer',tip:'Des fleurs colorées au fond de l’eau.'} }
  ),

  // ==================== 5. 动物与栖息地 (21–25) ====================
  makeBook(21, 'b21', 'animal', '企鹅南极冰山岛', 'Penguin Iceberg Isle', 'ペンギンの氷山島', 'L’Île des Pingouins', '极地动物 · 互助精神',
    ['在冰晶透亮的南极冰山岛上，小企鹅们正排着队摇摇摆摆地散步。', '虽然翅膀不能飞上天，但跳进海里它们可是最棒的游泳冠军！', '寒风来的时候，企鹅大家庭会紧紧抱在一起分享彼此的体温。'],
    ['On the sparkling Antarctic iceberg, little penguins waddle happily in a row.', 'Their flippers cannot fly in air, yet they swim like champions underwater!', 'When icy winds blow, penguins huddle close to keep each other warm.'],
    ['南極の氷の島で、ペンギンたちがよちよちお散歩しています。', '空は飛べないけれど、海の中では泳ぎのチャンピオンだよ。', '寒いときはみんなでぎゅっと寄り添って温め合います。'],
    ['Sur l’iceberg brillant, les petits pingouins se promènent ensemble.', 'Ils ne volent pas, mais ce sont des champions de natation !', 'Quand le vent souffle, ils se serrent pour rester au chaud.'],
    { zh:{word:'南极水晶冰山',tip:'漂浮在湛蓝南极海面上的多面体冰川岛。'}, en:{word:'Glacier Iceberg',tip:'A faceted icy island floating in cerulean water.'}, ja:{word:'南極の氷山',tip:'透き通った青い海に浮かぶ氷の島。'}, fr:{word:'L’Iceberg',tip:'Une île de glace étincelante.'} },
    { zh:{word:'冰凌雪柱',tip:'折射冰青微光的南极晶莹冰峰。'}, en:{word:'Ice Spires',tip:'Shimmering glacier peaks sparkling in polar light.'}, ja:{word:'氷の峰',tip:'きらきら輝く氷の柱。'}, fr:{word:'Pics de Glace',tip:'Des sommets glacés étincelants.'} },
    { zh:{word:'冰岛星光点缀',tip:'在冰山边缘映照阳光的暖金与冰青光斑。'}, en:{word:'Polar Sparkles',tip:'Sunlit glacier crystals along the icy shore.'}, ja:{word:'氷のきらめき',tip:'太陽に光る氷のかけら。'}, fr:{word:'Éclats Polaires',tip:'Des cristaux brillants au soleil.'} }
  ),
  makeBook(22, 'b22', 'animal', '熊猫竹林小院', 'Panda Bamboo Yard', 'パンダの竹林の庭', 'Le Jardin des Pandas', '国宝动物 · 竹子科普',
    ['翠绿挺拔的竹林深处，有一座白墙青瓦的安静小院子。', '圆滚滚的大熊猫最爱嚼清脆的嫩竹笋，吃饱了就在草坪上打个盹。', '竹子长得飞快，是大自然送给大熊猫最清甜的礼物！'],
    ['Deep inside an emerald bamboo grove rests a peaceful courtyard house.', 'Chubby pandas love munching crisp bamboo shoots before a sunny nap.', 'Fast-growing bamboo is nature’s sweetest gift to gentle pandas!'],
    ['緑の竹林の奥に、白壁の静かなお庭があります。', 'パンダはシャキシャキのたけのこが大好きでお昼寝も上手だよ。', 'すくすく育つ竹は自然からのすてきな贈り物だね。'],
    ['Au cœur des bambous verts se cache une cour paisible.', 'Les pandas adorent croquer les jeunes pousses avant la sieste.', 'Le bambou est le plus doux cadeau de la nature !'],
    { zh:{word:'白墙青瓦竹院',tip:'掩映在翠绿竹林之间的中式安静小庭院。'}, en:{word:'Bamboo Courtyard',tip:'A serene courtyard nestled inside emerald bamboo.'}, ja:{word:'竹林の中庭',tip:'竹に囲まれた静かな白壁のおうち。'}, fr:{word:'La Cour aux Bambous',tip:'Une cour calme entourée de bambous.'} },
    { zh:{word:'翠绿竹林',tip:'节节拔高、随风沙沙作响的东方翠竹。'}, en:{word:'Emerald Bamboo',tip:'Tall green bamboo swaying gently in the breeze.'}, ja:{word:'みどりの竹林',tip:'さらさら風に揺れる元気な竹。'}, fr:{word:'Les Bambous',tip:'De grands bambous verts qui chantent au vent.'} },
    { zh:{word:'庭院春花',tip:'点缀在青瓦小院门前的淡雅花簇。'}, en:{word:'Courtyard Blossoms',tip:'Delicate blossoms welcoming friends to the yard.'}, ja:{word:'庭先のお花',tip:'門の前に咲くやさしい花。'}, fr:{word:'Fleurs de la Cour',tip:'Des fleurs délicates devant le jardin.'} }
  ),
  makeBook(23, 'b23', 'animal', '沙漠绿洲骆驼帐篷', 'Desert Oasis Tent', '砂漠のオアシス', 'L’Oasis du Désert', '地理地貌 · 节水意识',
    ['金色沙丘中间，居然藏着一汪像蓝宝石一样清澈的沙漠绿洲！', '高高的椰枣树围在水边，骆驼驼峰里存着满满能量，能走很远的路。', '在干旱的沙漠里，每一滴清甜的水都像珍贵的星星一样宝贵。'],
    ['Amid golden sand dunes hides a sapphire-blue desert oasis!', 'Tall palms shade the pool while camels travel far with steady strength.', 'In the sunny desert, every single drop of clean water is a treasure.'],
    ['金色の砂漠のまんなかに、青い宝石みたいなオアシスがあります。', 'ラクダは元気いっぱいに長い砂漠を旅できるんだよ。', '砂漠では一滴のお水もとっても大切な宝物だね。'],
    ['Au milieu des dunes dorées se cache une oasis bleu saphir !', 'Les palmiers protègent l’eau où les chameaux se reposent.', 'Dans le désert, chaque goutte d’eau est un trésor précieux.'],
    { zh:{word:'彩纹绿洲帐篷',tip:'为沙漠旅人与小动物遮挡烈日的暖橘帐篷。'}, en:{word:'Oasis Nomad Tent',tip:'A warm terracotta tent shading desert travelers.'}, ja:{word:'オアシスのテント',tip:'強い日差しをよけるあたたかい色のテント。'}, fr:{word:'La Tente de l’Oasis',tip:'Une tente colorée près de l’eau fraîche.'} },
    { zh:{word:'绿洲椰枣树',tip:'紧紧守护着沙漠水源的耐旱绿树。'}, en:{word:'Oasis Palms',tip:'Hardy green trees thriving beside the desert spring.'}, ja:{word:'オアシスの木',tip:'水辺に育つたくましい木々。'}, fr:{word:'Palmiers de l’Oasis',tip:'Des arbres verts près de la source.'} },
    { zh:{word:'沙洲金花',tip:'在绿洲边汲取清水盛开的暖金野花。'}, en:{word:'Desert Blooms',tip:'Bright golden blooms nourished by the oasis pool.'}, ja:{word:'砂漠のお花',tip:'オアシスの水で咲く元気な花。'}, fr:{word:'Fleurs du Désert',tip:'Des fleurs dorées au bord de l’oasis.'} }
  ),
  makeBook(24, 'b24', 'animal', '松鼠松果树洞屋', 'Squirrel Hollow Oak', 'リスのどんぐりハウス', 'Le Chêne de l’Écureuil', '森林动物 · 储蓄习惯',
    ['大橡树圆圆的树洞里，住着一只最爱整理房间的小松鼠。', '秋天里它把圆滚滚的橡果和松果一颗颗收好，准备过温暖的冬天。', '学会像小松鼠一样提前规划和收纳，生活就会井井有条！'],
    ['Inside the cozy hollow oak lives a tidy little squirrel.', 'All autumn it gathers shiny acorns and pinecones for winter days.', 'Planning ahead and keeping things neat makes every season cozy!'],
    ['大きな樫の木のうろに、お片づけ上手なリスが住んでいます。', '秋にどんぐりを集めて、冬の準備をするんだよ。', '計画して整理整頓すると毎日が楽しくなるね。'],
    ['Dans le creux du grand chêne habite un petit écureuil ordonné.', 'Tout l’automne, il range ses glands pour passer un bon hiver.', 'Savoir ranger et prévoir rend chaque saison douce !'],
    { zh:{word:'松鼠树洞小屋',tip:'藏在老橡树干里的温暖小圆门树洞家。'}, en:{word:'Squirrel Hollow Home',tip:'A warm tree-trunk home tucked inside an ancient oak.'}, ja:{word:'リスの木の家',tip:'木の幹の中にあるあたたかいおうち。'}, fr:{word:'La Maison Écureuil',tip:'Un foyer douillet dans le vieux chêne.'} },
    { zh:{word:'橡果森林树冠',tip:'结满香甜橡果与金红秋叶的大树。'}, en:{word:'Acorn Oak Canopy',tip:'Lush autumn branches full of shiny acorns.'}, ja:{word:'どんぐりの木',tip:'どんぐりが実る大きな森の木。'}, fr:{word:'Les Chênes',tip:'De grands chênes remplis de glands.'} },
    { zh:{word:'树下松果花丛',tip:'点缀在树根草坪旁的小花与坚果宝藏。'}, en:{word:'Forest Treasures',tip:'Little woodland blooms nestled by the oak roots.'}, ja:{word:'森のたからもの',tip:'木の根元に咲く野花と木の実。'}, fr:{word:'Trésors des Bois',tip:'Des fleurs et noisettes près des racines.'} }
  ),
  makeBook(25, 'b25', 'animal', '白猫的暮色码头', 'Twilight Cat Pier', '白ねこの夕暮れ桟橋', 'Le Quai du Chat Blanc', '色彩感知 · 安静专注',
    ['夕阳把深靛蓝的湖水染成一片闪烁的柿橘色，木码头亮起温柔灯火。', '一只发光般雪白的小猫安静坐在桥头，看着自己的倒影随波晃动。', '安静地观察世界的变化，也能听见内心最温柔的声音。'],
    ['Sunset paints the indigo lake in glowing persimmon as pier lanterns flicker.', 'A snow-white cat sits peacefully watching ripples shimmer on the water.', 'Pausing quietly lets us notice the gentlest magic around us.'],
    ['夕焼けが青い湖を柿色に染め、桟橋に明かりがともります。', '白いねこが静かに水面のゆらめきを眺めています。', 'そっと立ち止まると、きれいな世界に気づけるよ。'],
    ['Le coucher du soleil teinte le lac indigo d’orange doré.', 'Un chat blanc regarde calmement les reflets sur l’eau.', 'Prendre un moment calme révèle la magie du soir.'],
    { zh:{word:'暮色木码头与拱桥',tip:'映照着橘紫夕阳水光的诗意湖畔木桥。'}, en:{word:'Twilight Lake Pier',tip:'A wooden bridge glowing with warm sunset reflections.'}, ja:{word:'夕暮れの桟橋',tip:'夕焼けがうつる静かな木の橋。'}, fr:{word:'Le Quai du Soir',tip:'Un pont de bois baigné de lumière orange.'} },
    { zh:{word:'暮色芦苇与树影',tip:'在黄昏晚风里轻轻摇曳的靛蓝岸边树影。'}, en:{word:'Twilight Trees',tip:'Deep indigo silhouettes swaying in the evening breeze.'}, ja:{word:'夕暮れの木陰',tip:'夕風にゆれる深い青色の木々。'}, fr:{word:'Arbres du Crépuscule',tip:'Des silhouettes indigo dans la brise.'} },
    { zh:{word:'湖畔暮光花簇',tip:'泛着柿橘与樱粉余晖的水岸小花。'}, en:{word:'Dusk Blossoms',tip:'Warm persimmon and sakura blooms by the lake.'}, ja:{word:'湖畔の夕花',tip:'夕焼け色に染まった水辺の花。'}, fr:{word:'Fleurs du Lac',tip:'Des fleurs teintées par le crépuscule.'} }
  ),

  // ==================== 6. 艺术与音乐 (26–30) ====================
  makeBook(26, 'b26', 'art', '八音盒旋转木马', 'Music-Box Carousel', 'オルゴール木馬', 'Le Carrousel Musical', '音乐节拍 · 圆周运动',
    ['轻轻拧动发条，粉白相间的八音盒旋转木马伴着叮咚琴声转了起来。', '六匹温柔的小木马踩着三拍子圆舞曲，一上一下欢快起舞。', '闭上眼睛跟着节拍数一二三，感受音乐里的轻盈节奏吧！'],
    ['Wind the golden key and the pastel carousel spins to a tinkling lullaby.', 'Six gentle wooden ponies rise and fall in a cheerful waltz rhythm.', 'Count one-two-three with the melody and feel the playful beat!'],
    ['ねじを巻くと、オルゴールのメリーゴーラウンドが回り出します。', 'かわいい木馬たちがワルツのリズムで上下に踊るよ。', 'いち、に、さんと音楽の拍子を数えてみよう！'],
    ['Remonte la clé dorée : le carrousel tourne au son d’une berceuse.', 'Six petits chevaux dansent doucement sur un air de valse.', 'Compte un-deux-trois en rythme avec la musique !'],
    { zh:{word:'八音盒旋转木马',tip:'随着清脆乐声优雅旋转的粉顶木马亭。'}, en:{word:'Music Carousel',tip:'A pastel striped canopy with six dancing ponies.'}, ja:{word:'メリーゴーラウンド',tip:'音楽に合わせて回る木馬の亭。'}, fr:{word:'Le Carrousel',tip:'Un manège pastel aux six chevaux de bois.'} },
    { zh:{word:'游园绿树',tip:'环绕在八音盒广场周围的童话树丛。'}, en:{word:'Park Trees',tip:'Storybook green trees surrounding the carousel.'}, ja:{word:'広場の木々',tip:'広場を囲むやさしい緑の木。'}, fr:{word:'Arbres du Parc',tip:'Des arbres de conte autour du manège.'} },
    { zh:{word:'游园彩花',tip:'开在木马圆台边缘的樱粉与鹅黄鲜花。'}, en:{word:'Carousel Blooms',tip:'Pastel pink and butter-gold flowers around the deck.'}, ja:{word:'広場の花だん',tip:'ピンクと黄色の明るい花々。'}, fr:{word:'Fleurs du Manège',tip:'Des fleurs pastel autour du manège.'} }
  ),
  makeBook(27, 'b27', 'art', '湖畔露天提琴舞台', 'Lakeside Violin Stage', '湖畔のバイオリン舞台', 'La Scène du Lac', '乐器启蒙 · 声学常识',
    ['蔚蓝湖心建着一座像贝壳一样的金色拱顶露天音乐舞台。', '弧形穹顶就像一只温柔的大耳朵，把清脆的小提琴声传到湖对岸。', '音乐不需要翻译，全世界的小朋友都能听懂快乐的旋律！'],
    ['Over the cerulean lake stands a golden shell-shaped outdoor concert stage.', 'Its curved dome bounces crisp violin notes cleanly across the water.', 'Music needs no translation—every child understands a joyful melody!'],
    ['青い湖の上に、貝殻みたいな金色の音楽ステージがあります。', '丸い屋根がバイオリンのきれいな音色を遠くまで運んでくれます。', '音楽は世界中の子どもたちをつなぐ言葉だよ。'],
    ['Sur le lac bleu s’élève une scène dorée en forme de coquillage.', 'Son dôme envoie les notes de violon jusqu’à l’autre rive.', 'La musique est un langage que tous les enfants comprennent !'],
    { zh:{word:'贝壳穹顶音乐台',tip:'利用弧形反射把悠扬琴声传得更远的露天舞台。'}, en:{word:'Acoustic Shell Stage',tip:'A curved golden pavilion carrying violin melodies.'}, ja:{word:'湖畔の音楽ステージ',tip:'音を遠くまで届ける丸い屋根の舞台。'}, fr:{word:'La Scène Musicale',tip:'Un pavillon doré qui porte la musique.'} },
    { zh:{word:'湖畔听风林',tip:'随着小提琴节拍微微摇晃的青碧水岸树。'}, en:{word:'Lakeside Trees',tip:'Teal-green trees swaying softly to the music.'}, ja:{word:'湖畔の木々',tip:'音楽に合わせてゆれる水辺の木。'}, fr:{word:'Arbres du Rivage',tip:'Des arbres bercés par le violon.'} },
    { zh:{word:'水岸音符花丛',tip:'盛开在音乐会观众席旁的明黄与粉红花朵。'}, en:{word:'Concert Flowers',tip:'Bright blooms framing the lakeside concert lawn.'}, ja:{word:'演奏会のお花',tip:'音楽会を彩る華やかなお花。'}, fr:{word:'Fleurs du Concert',tip:'Des fleurs lumineuses au bord du lac.'} }
  ),
  makeBook(28, 'b28', 'art', '陶艺窑炉拉坯屋', 'Pottery Kiln Studio', '陶芸のかまど工房', 'L’Atelier de Poterie', '传统手作 · 泥土魔法',
    ['红陶屋顶的手作小屋里，一团柔软的湿泥土在转盘上慢慢变成了小花瓶。', '经过暖烘烘的窑火烧制，泥巴就会穿上亮晶晶的彩釉变成艺术品。', '泥土、清水与火焰一起合作，就能变出陪伴我们很久的漂亮器皿！'],
    ['Inside the terracotta studio, soft wet clay spins into a graceful little vase.', 'Warm kiln fire turns humble earth into gleaming glazed pottery.', 'Earth, water, and warmth work together to craft timeless art!'],
    ['赤レンガ屋根の工房で、やわらかい粘土がかわいい花瓶になります。', 'あたたかい窯で焼くと、つやつやの素敵な焼き物になるんだよ。', '土と水と火の力で、すてきな宝物が生まれます。'],
    ['Dans l’atelier de terre cuite, l’argile tourne et devient un joli vase.', 'La chaleur du four transforme la terre en céramique brillante.', 'La terre, l’eau et le feu créent ensemble des trésors !'],
    { zh:{word:'红陶手作窑屋',tip:'烧制温润陶杯与花瓶的传统艺术工坊。'}, en:{word:'Pottery Studio',tip:'A warm terracotta workshop crafting ceramic vases.'}, ja:{word:'陶芸の工房',tip:'粘土から器をつくるあたたかい小屋。'}, fr:{word:'L’Atelier Céramique',tip:'Un atelier où naissent de jolis vases.'} },
    { zh:{word:'庭院橄榄树',tip:'伴随陶艺师在院子里晾晒素坯的绿树。'}, en:{word:'Yard Olive Trees',tip:'Green trees shading drying clay pottery outdoors.'}, ja:{word:'中庭の木々',tip:'器を乾かす庭を見守る木。'}, fr:{word:'Arbres de la Cour',tip:'Des arbres ombrageant les poteries.'} },
    { zh:{word:'陶土花圃',tip:'种满暖橘与奶油色鲜花的窑炉前院。'}, en:{word:'Terracotta Blooms',tip:'Warm ember and cream blossoms by the kiln.'}, ja:{word:'工房の前庭の花',tip:'あたたかい色の花々。'}, fr:{word:'Fleurs de l’Atelier',tip:'Des fleurs chaudes devant le four.'} }
  ),
  makeBook(29, 'b29', 'art', '水彩画室阁楼', 'Watercolor Attic', '水彩画のアトリエ', 'L’Atelier d’Aquarelle', '色彩混合 · 绘画想象',
    ['高高的阁楼大窗洒进破晓般的金黄阳光，画架上铺着洁白的水彩纸。', '把蓝色和黄色轻轻混在一起，纸上就会魔法般长出一片清新的绿！', '拿起画笔大胆涂色吧，你的想象力就是最棒的颜料盒。'],
    ['Dawn-gold sunlight streams through the attic window onto crisp watercolor paper.', 'Mix sky blue and honey yellow together, and fresh green blooms like magic!', 'Pick up your brush—your imagination is the richest palette of all.'],
    ['屋根裏の大きな窓から金色の朝日が画用紙に差し込みます。', '青と黄色を混ぜると、まほうみたいにきれいな緑になるよ。', '自由に描く想像力がいちばんの絵の具だね。'],
    ['La lumière dorée du matin éclaire la feuille blanche de l’atelier.', 'Mélange le bleu et le jaune, et un vert frais apparaît par magie !', 'Ton imagination est la plus belle boîte de couleurs.'],
    { zh:{word:'阳光水彩阁楼',tip:'透出破晓金光、摆满画架与画本的艺术阁楼。'}, en:{word:'Watercolor Attic',tip:'A sunlit loft filled with brushes and sketchbooks.'}, ja:{word:'水彩アトリエ',tip:'光あふれる絵かきの屋根裏部屋。'}, fr:{word:'L’Atelier Peinture',tip:'Un grenier lumineux plein d’aquarelles.'} },
    { zh:{word:'窗外风景树',tip:'小画家每天抬头写生观察的四季大树。'}, en:{word:'Window View Trees',tip:'Scenic trees inspiring every morning painting.'}, ja:{word:'窓の外の風景樹',tip:'スケッチのモデルになるきれいな木。'}, fr:{word:'Arbres de la Fenêtre',tip:'Des arbres qui inspirent chaque tableau.'} },
    { zh:{word:'调色盘花丛',tip:'像颜料盘一样绽放三原色的阁楼小花园。'}, en:{word:'Palette Garden',tip:'Primary-colored blooms echoing a painter’s palette.'}, ja:{word:'パレット花だん',tip:'絵の具みたいに色鮮やかな花。'}, fr:{word:'Jardin Palette',tip:'Des fleurs vives comme une palette.'} }
  ),
  makeBook(30, 'b30', 'art', '纸船灯笼水灯节', 'Lantern Boat Festival', '紙ぶねの灯籠まつり', 'La Fête des Lanternes', '东方节日 · 心愿表达',
    ['繁星点点的夜晚，大家把折好的小纸船和暖黄荷花灯轻轻放进湖里。', '成百上千盏灯火倒映在深蓝水面上，像把天上的银河搬进了湖心。', '对着缓缓漂远的小纸船许下一个善良的心愿，祝世界永远温柔。'],
    ['Under starry skies, children float folded paper boats and glowing lotus lanterns.', 'Warm golden lights mirror in the midnight lake like a second Milky Way.', 'Whisper a kind wish to your drifting paper boat tonight.'],
    ['星いっぱいの夜、折り紙の舟とあたたかい灯籠を湖に浮かべます。', '金色の明かりが水面にうつって、天の川みたいにきらめくよ。', 'やさしい願いごとを小舟にのせて届けようね。'],
    ['Sous les étoiles, les enfants posent leurs bateaux de papier lumineux.', 'Les lanternes dorées reflètent la Voie lactée sur le lac bleu.', 'Confie un doux vœu à ton petit bateau ce soir.'],
    { zh:{word:'水灯节拱桥',tip:'挂满暖金与樱粉纸灯笼的节日湖心桥。'}, en:{word:'Lantern Festival Bridge',tip:'An arched bridge glowing with festive paper lanterns.'}, ja:{word:'灯籠まつりの橋',tip:'あたたかい提灯が並ぶお祭りの橋。'}, fr:{word:'Le Pont des Lanternes',tip:'Un pont illuminé de lanternes dorées.'} },
    { zh:{word:'夜湖垂柳林',tip:'在节日灯火映照下闪着青碧微光的岸边树。'}, en:{word:'Festival Shore Trees',tip:'Shimmery night trees framing the glowing pond.'}, ja:{word:'夜の水辺の木',tip:'灯籠の光に照らされた木々。'}, fr:{word:'Arbres du Rivage',tip:'Des arbres illuminés au bord du lac.'} },
    { zh:{word:'荷花水灯与纸船',tip:'载着孩子心愿顺水漂流的一盏盏发光莲灯。'}, en:{word:'Floating Lanterns',tip:'Glowing golden lotus lanterns drifting across the water.'}, ja:{word:'水に浮かぶ灯籠',tip:'願いをのせて流れる金色の灯籠。'}, fr:{word:'Lanternes Flottantes',tip:'Des lanternes dorées glissant sur l’eau.'} }
  )
];

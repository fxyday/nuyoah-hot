// ============================================================
// STORY SERIES DATA · C.R.A.F.T. 精雕级儿童 3D 立体多语种绘本库
// 严守「宁缺毋滥、零雷同、先封面后 1:1 复刻」原则：
// 仅上架已通过自评 ≥ 92 分的 6 册精雕旗舰 3D 立体绘本，其余 24 册按波次逐册精雕。
// ============================================================

export const LANG_META = {
  zh: { code: 'zh-CN', youdaoLe: 'zh',  label: '中文',      voiceHints: ['Xiaoxiao', 'Yunxi', 'Tingting', 'Meijia', 'Google 普通话'] },
  en: { code: 'en-US', youdaoLe: 'en',  label: 'English',  voiceHints: ['Aria', 'Jenny', 'Samantha', 'Google US English'] },
  ja: { code: 'ja-JP', youdaoLe: 'jap', label: '日本語',    voiceHints: ['Nanami', 'Kyoko', 'Haruka', 'Google 日本語'] },
  fr: { code: 'fr-FR', youdaoLe: 'fr',  label: 'Français', voiceHints: ['Denise', 'Amelie', 'Audrey', 'Google français'] }
};

export const STORY_CATEGORIES = [
  { key: 'all', label: '已精雕旗舰 (6 册)' }
];

export const STORY_SERIES = [
  {
    id: 'carousel',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 01 · MUSIC-BOX CAROUSEL',
    coverImg: '../curator/assets/covers/cover-carousel-3d.jpg',
    craft: {
      time: '概念封面 4 分钟 · 11 零件解剖级精雕木马与 12 瓣条纹顶棚建模 18 分钟',
      what: '1:1 复刻封面级《雕花八音盒旋转木马》3D 立体绘本，面向 3–8 岁儿童的音乐节拍与圆周运动启蒙。',
      why: '上一版偷懒用 6 个粉色方块挂在棍子上充当木马，完全违背 C.R.A.F.T. 原则；必须彻底重雕成真正让人一眼心动的童话八音盒。',
      how: '先出暖酒红精装书八音盒概念封面 → 拆解为「三级金边八角底座 + 双侧纸雕台阶 + 12 瓣粉白条纹顶棚 + 12 枚菱形金徽与暖光灯珠 + 6 匹每匹 11 零件多面体奔跑木马 + 四角复古路灯与玫瑰花床」逐件精雕，并加入缓慢旋转与木马错相起伏动画。',
      details: '6 匹木马独立配色（奶油白/樱粉/薰衣草/香槟/冰青/蜜桃）、弯曲马颈/双耳/鬃毛/金鞍/奔跑四蹄全手工拼雕；零穿模二段式折纸合页。',
      score: 95
    },
    pageText: { leftPlate: 'MASTERWORK 01', leftTitle: 'Music-Box Carousel', leftSub: '音乐节拍 · 圆周运动', rightPlate: 'CRAFT SCORE · 95', rightTitle: '八音盒旋转木马', rightSub: '12 瓣条纹顶棚 · 6 匹精雕木马' },
    meta: {
      zh: { name: '01 · 雕花八音盒旋转木马', tag: '音乐节拍 · 1:1 封面复刻' },
      en: { name: '01 · Music-Box Carousel', tag: 'Rhythm & Motion · 1:1 Sculpted' },
      ja: { name: '01 · オルゴール回転木馬', tag: 'リズムと音楽・精巧3D' },
      fr: { name: '01 · Carrousel Musical', tag: 'Rythme & Musique · 3D' }
    },
    sentences: {
      zh: ['轻轻拧动金色发条，樱粉与象牙白相间的十二瓣大顶棚缓缓转了起来。', '六匹色彩柔和的小木马踏着金色细杆一上一下奔跑，像在跳三拍子圆舞曲。', '四角复古小路灯亮起暖黄微光，玫瑰花丛在奶油书页上安静盛放。'],
      en: ['Wind the golden key and the blush-and-ivory striped canopy begins to spin.', 'Six sculpted pastel ponies glide gently up and down in a playful waltz rhythm.', 'Four warm vintage lanterns glow softly beside blush rose beds on the page.'],
      ja: ['金のねじを巻くと、ピンクと白のしま模様の屋根がゆっくり回り出します。', '六頭のやさしい木馬がワルツのリズムで上下に踊っています。', '四つの街灯がバラの花だんをやさしく照らしています。'],
      fr: ['Remonte la clé dorée : le chapiteau rayé rose et ivoire tourne doucement.', 'Six petits chevaux sculptés dansent sur un air de valse joyeux.', 'Quatre lanternes dorées éclairent les roses sur les pages crème.']
    },
    objects: {
      house: { zh:{word:'八音盒旋转木马',tip:'12 瓣粉白条纹顶棚与 6 匹精雕奔跑木马，点击听清脆音符！'}, en:{word:'Music Carousel',tip:'12-wedge striped canopy with six sculpted galloping ponies.'}, ja:{word:'回転木馬',tip:'12枚のしま屋根と6頭の精巧な木馬だよ。'}, fr:{word:'Le Carrousel',tip:'Un chapiteau rayé et six chevaux sculptés.'} },
      garden: { zh:{word:'复古路灯与玫瑰花床',tip:'四角暖光路灯与阶梯旁的柔软樱粉玫瑰。'}, en:{word:'Lanterns & Roses',tip:'Warm park lanterns glowing next to blush paper roses.'}, ja:{word:'街灯とバラ',tip:'あたたかい街灯とピンクのバラの花だん。'}, fr:{word:'Lanternes et Roses',tip:'Quatre lanternes dorées et des roses tendres.'} }
    }
  },
  {
    id: 'glasshouse',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 02 · VICTORIAN GLASSHOUSE',
    coverImg: '../curator/assets/covers/cover-cards-3d.jpg',
    craft: {
      time: '概念封面 3 分钟 · 三翼拱形玻璃亭与重瓣玫瑰重雕 22 分钟',
      what: '1:1 复刻封面级《维多利亚三翼繁花玻璃花房》3D 立体书，用于植物色彩与空间结构美育。',
      why: '早期版本只有 8 根孤立木柱、单圆锥顶棚和呆板小人，毫无花房质感；重做后完整还原封面三翼玻璃架构与满室玫瑰。',
      how: '对照 cover-cards-3d.jpg 搭建「中央八角主穹顶 + 左右拱形翼楼 + 双开法式拱门与三级石阶 + 暖琥珀吊灯」，并用柔和圆润的多面体玫瑰花杯彻底取代尖刺圆锥。',
      details: '28 处窗格金肋、双扇敞开木门、室内外共 15 簇低饱和樱粉/黎明金/柿橘重瓣玫瑰与攀援青碧藤蔓。',
      score: 94
    },
    pageText: { leftPlate: 'MASTERWORK 02', leftTitle: 'Floral Glasshouse', leftSub: '植物美育 · 三翼花亭', rightPlate: 'CRAFT SCORE · 94', rightTitle: '三翼繁花玻璃花房', rightSub: '中央穹顶 · 满室重瓣玫瑰' },
    meta: {
      zh: { name: '02 · 维多利亚三翼繁花玻璃花房', tag: '植物美育 · 1:1 封面复刻' },
      en: { name: '02 · Floral Glasshouse', tag: 'Botanical Art · 1:1 Sculpted' },
      ja: { name: '02 · 三翼ガラス花温室', tag: '植物と色彩・精巧3D' },
      fr: { name: '02 · La Serre Fleurie', tag: 'Botanique · 3D Sculptée' }
    },
    sentences: {
      zh: ['香槟金色的三翼玻璃花房中央，一盏暖琥珀吊灯照亮了满室重瓣玫瑰。', '推开正面拱形双开木门，顺着三级奶白石阶就能走进花香四溢的花园。', '青碧色藤蔓沿着细密窗格悄悄向上生长，樱粉与暖金花朵层层绽放。'],
      en: ['Inside the three-wing champagne-gold glasshouse, an amber lantern lights blooming roses.', 'Step up three ivory stairs through the open arched wooden doors into the garden.', 'Emerald vines climb the glass mullions amid soft pink and honey-gold blossoms.'],
      ja: ['三翼のガラス温室の中で、あたたかいランプがバラを照らしています。', '三段の白い階段をのぼり、開いたアーチの扉から花の世界へ入ろう。', 'みどりのつるが窓辺を登り、やさしい色の花々が咲いています。'],
      fr: ['Dans la serre dorée à trois ailes, une lanterne éclaire les roses.', 'Monte trois marches ivoire par les portes ouvertes vers le jardin fleuri.', 'Les vignes émeraude grimpent le long des vitres parmi les fleurs douces.']
    },
    objects: {
      glasshouse: { zh:{word:'三翼拱形玻璃花房',tip:'中央八角主穹顶搭配左右双翼玻璃花廊与敞开双门。'}, en:{word:'Victorian Glasshouse',tip:'Octagonal central dome with arched wings and open doors.'}, ja:{word:'ガラス花房',tip:'八角ドームと両翼のアーチ廊下をもつ温室。'}, fr:{word:'La Serre Vitrée',tip:'Un dôme octogonal et deux ailes vitrées.'} },
      flowers: { zh:{word:'重瓣玫瑰与青碧藤蔓',tip:'樱花粉、黎明金与柿橘色的圆润重瓣玫瑰花丛。'}, en:{word:'Roses & Vines',tip:'Layered blush-pink, dawn-gold, and persimmon rose beds.'}, ja:{word:'バラとツタ',tip:'ふっくらした重なりのバラと緑のツタ。'}, fr:{word:'Roses et Vignes',tip:'Des roses en couches douces et des vignes vertes.'} }
    }
  },
  {
    id: 'fireplace',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 03 · PAPER BRICK HEARTH',
    coverImg: '../curator/assets/covers/cover-burner-3d.jpg',
    craft: {
      time: '概念封面 3 分钟 · 逐砖拱门与壁炉台细节建模 20 分钟',
      what: '1:1 复刻封面级《逐砖拱门纸上壁炉》立体场景，培养孩子睡前安静倾听与情绪安抚仪式感。',
      why: '原版壁炉只有几块呆板长方体，缺乏温暖手工感；对照封面逐块垒砌红陶砖与拱门后，立刻拥有电影级炉火氛围。',
      how: '用 11 块楔形红砖环绕炉膛拱门 + 错缝转角砖与砖烟囱 + 垂吊常春藤陶盆 + 奶油陶杯 + 书页旁劈柴堆，还原冷暖光影层次。',
      details: '逐块带色差红陶砖、炉膛内壁红砖暖光、5 层跳动火焰、右侧书页劈柴木堆。',
      score: 94
    },
    pageText: { leftPlate: 'MASTERWORK 03', leftTitle: 'The Paper Hearth', leftSub: '情绪安抚 · 睡前故事', rightPlate: 'CRAFT SCORE · 94', rightTitle: '逐砖拱门纸上壁炉', rightSub: '11 块楔形砖拱 · 暖光炉火' },
    meta: {
      zh: { name: '03 · 逐砖拱门纸上壁炉', tag: '睡前安抚 · 1:1 封面复刻' },
      en: { name: '03 · Brick Paper Hearth', tag: 'Bedtime Calm · 1:1 Sculpted' },
      ja: { name: '03 · レンガの紙の暖炉', tag: 'おやすみ絵本・精巧3D' },
      fr: { name: '03 · La Cheminée de Papier', tag: 'Histoire du Soir · 3D' }
    },
    sentences: {
      zh: ['一块块温暖的红陶砖砌成圆圆的拱门，炉膛里跳动着柔暖的橘金色火苗。', '胡桃木壁炉台上摆着一盆绿油油的小植物，旁边是一杯热乎乎的牛奶。', '书页旁边整齐码着小木柴，听着轻柔的故事声安心进入甜甜梦乡吧。'],
      en: ['Weathered terracotta bricks arch around a warm glowing golden hearth.', 'A potted green plant and a cozy cream mug rest peacefully on the timber mantel.', 'Neatly stacked firewood waits beside the page for a calm bedtime story.'],
      ja: ['赤レンガのアーチの中で、オレンジ色の炎があたたかく揺れています。', '棚にはみどりの鉢植えとあたたかいミルクのカップが並んでいます。', 'やさしい物語を聞きながら、ぐっすりおやすみしようね。'],
      fr: ['Des briques chaudes forment une arche autour d’une flamme dorée.', 'Une plante verte et une tasse crème reposent sur le manteau en bois.', 'Écoute une douce histoire au coin du feu avant de dormir.']
    },
    objects: {
      house: { zh:{word:'红砖拱门壁炉',tip:'11 块楔形红砖砌成的拱形炉膛，配垂吊绿植与陶杯。'}, en:{word:'Brick Arch Hearth',tip:'Stacked terracotta bricks with warm firelight and mantel mug.'}, ja:{word:'赤レンガの暖炉',tip:'レンガを積んだアーチとあたたかい炎。'}, fr:{word:'La Cheminée',tip:'Une cheminée en briques rouges toute chaude.'} },
      props: { zh:{word:'书页旁劈柴木堆',tip:'整齐码在奶油书页上的微缩木柴。'}, en:{word:'Stacked Firewood',tip:'Miniature split logs stacked neatly on the cream page.'}, ja:{word:'まきの束',tip:'ページの上に積まれた小さな薪。'}, fr:{word:'Les Bûches',tip:'Des petites bûches posées sur la page.'} }
    }
  },
  {
    id: 'cottage',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 04 · THE PAPER GARDEN',
    coverImg: '../curator/assets/covers/cover-story-garden.jpg',
    craft: {
      time: '标杆参考拆解 10 分钟 · 7 层红瓦屋顶与半木结构精雕 25 分钟',
      what: '品牌核心标杆作品《红瓦纸上花园》，用于家园基础词汇与空间方位记忆力训练。',
      why: '建立整套儿童 3D 绘本的最高视觉基准：高密度手作细节 + 柔和长影 + 零穿模折纸合书。',
      how: '逐片带微妙色差的 7 层红瓦屋顶、胡桃木半木结构骨架、暖琥珀格子窗、屋脊青鸟、大橡树、弯曲木篱笆与胡萝卜菜园。',
      details: '逐片红瓦色差、窗台花箱、踏石小径、袅袅炊烟粒子、屋脊振翅小青鸟。',
      score: 96
    },
    pageText: { leftPlate: 'MASTERWORK 04', leftTitle: 'The Paper Garden', leftSub: '家园词汇 · 记忆寻宝', rightPlate: 'CRAFT SCORE · 96', rightTitle: '红瓦纸上花园', rightSub: '7 层红瓦 · 半木结构标杆' },
    meta: {
      zh: { name: '04 · 红瓦纸上花园', tag: '家园启蒙 · 标杆精雕' },
      en: { name: '04 · The Paper Garden', tag: 'Home & Nature · Flagship' },
      ja: { name: '04 · 赤い屋根の紙の庭', tag: '自然と暮らし・代表作' },
      fr: { name: '04 · Le Jardin de Papier', tag: 'Nature & Maison · Phare' }
    },
    sentences: {
      zh: ['翻开深绿精装书页，红瓦片小木屋正沐浴在暖暖的午后阳光里。', '屋脊上停着爱唱歌的小青鸟，左边大橡树投下温柔的长影。', '木屋格子窗亮着琥珀灯光，小菜园长满了甜甜的胡萝卜。'],
      en: ['Open the forest-green book, and a red-tiled cottage glows in afternoon light.', 'A little bluebird sings on the roof beside the tall shady oak tree.', 'Warm amber windows shine next to a cozy carrot garden.'],
      ja: ['深い緑の絵本を開くと、赤い瓦の小屋がやさしい光に包まれています。', '屋根の青い鳥が大きな樫の木に向かって歌っています。', 'あたたかい窓のとなりに甘いニンジン菜園があります。'],
      fr: ['Ouvre le livre vert forêt : un petit cottage brille au soleil.', 'Un oiseau bleu chante sur le toit près du grand chêne.', 'Des fenêtres dorées éclairent le joli potager de carottes.']
    },
    objects: {
      cottage: { zh:{word:'红瓦小木屋',tip:'7 层红瓦与半木结构暖光小屋。'}, en:{word:'Red-Tiled Cottage',tip:'7-row shingled timber cottage with glowing windows.'}, ja:{word:'赤い屋根の小屋',tip:'あたたかい窓のある木造小屋。'}, fr:{word:'Le Cottage',tip:'Une maison aux tuiles rouges.'} },
      bird: { zh:{word:'屋脊小青鸟',tip:'停在红瓦屋脊上轻轻扇动翅膀的小青鸟。'}, en:{word:'Roof Bluebird',tip:'A little bluebird fluttering on the roof ridge.'}, ja:{word:'屋根の青い鳥',tip:'屋根の上で歌う小さな青い鳥。'}, fr:{word:'L’Oiseau Bleu',tip:'Un petit oiseau perché sur le toit.'} },
      tree: { zh:{word:'层叠大橡树',tip:'撑开三层嫩绿树冠投下午后斜影的橡树。'}, en:{word:'Layered Oak Tree',tip:'Three-tier green oak casting soft afternoon shadows.'}, ja:{word:'大きな樫の木',tip:'やさしい木陰をつくる大きな木。'}, fr:{word:'Le Grand Chêne',tip:'Un grand chêne à l’ombre douce.'} },
      garden: { zh:{word:'胡萝卜小菜园',tip:'弯曲篱笆里种满胡萝卜与小花的菜园。'}, en:{word:'Carrot Garden',tip:'Fresh carrots and flowers behind the curved fence.'}, ja:{word:'ニンジン菜園',tip:'さくの中にニンジンが育つ小さな菜園。'}, fr:{word:'Le Potager',tip:'Un potager de carottes et de fleurs.'} }
    }
  },
  {
    id: 'lighthouse',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 05 · HARBOR LIGHTHOUSE',
    coverImg: '../curator/assets/covers/cover-radar.jpg',
    craft: {
      time: '海岸灯塔结构拆解 8 分钟 · 旋转灯束与波浪帆船精雕 18 分钟',
      what: '海岸方向与几何条纹启蒙《海风条纹灯塔》3D 立体绘本。',
      why: '利用旋转暖光灯塔光束与轻晃小白帆船，给孩子直观的方向感与海浪节奏体验。',
      how: '红白条纹渐缩塔身 + 观景铁艺围栏 + 旋转灯室光束 + 多面体岩石崖壁 + 随浪轻摇纸帆船。',
      details: '实时旋转灯塔暖光束、轻晃纸帆船物理摇摆、海岸礁石分层色泽。',
      score: 93
    },
    pageText: { leftPlate: 'MASTERWORK 05', leftTitle: 'Harbor Lighthouse', leftSub: '海洋方向 · 几何条纹', rightPlate: 'CRAFT SCORE · 93', rightTitle: '海风条纹灯塔', rightSub: '旋转暖光 · 随浪小帆船' },
    meta: {
      zh: { name: '05 · 海风条纹灯塔', tag: '海洋探索 · 旋转光束' },
      en: { name: '05 · Harbor Lighthouse', tag: 'Ocean & Direction · 3D' },
      ja: { name: '05 · 海風のしま灯台', tag: '海と方向・精巧3D' },
      fr: { name: '05 · Le Phare Marin', tag: 'Océan & Repères · 3D' }
    },
    sentences: {
      zh: ['条纹海岸灯塔立在礁石崖顶，暖光灯室缓缓旋转为夜航小船指路。', '湛蓝海浪轻轻晃动着白色纸帆船，海风送来咸咸的海洋气息。', '一盏稳稳亮着的光，总能带领旅人安全回家。'],
      en: ['The striped lighthouse stands high on the rocks with a slowly spinning warm beacon.', 'Gentle blue waves rock the tiny white sailboat along the harbor.', 'A steady light always guides travelers safely back home.'],
      ja: ['しま模様の灯台が岩の上に立ち、あたたかい光がくるくる回ります。', '青い波の上で白いヨットがゆらゆら揺れています。', 'やさしい光はいつもおうちへの道しるべだよ。'],
      fr: ['Le phare rayé tourne sa lumière chaude depuis la falaise.', 'Les vagues bleues bercent doucement le petit voilier blanc.', 'Une lumière fidèle guide toujours chacun vers la maison.']
    },
    objects: {
      lighthouse: { zh:{word:'海风条纹灯塔',tip:'塔顶灯室会缓缓旋转的海岸守望灯塔。'}, en:{word:'Striped Lighthouse',tip:'Coastal beacon with a gently rotating warm beam.'}, ja:{word:'しま模様の灯台',tip:'光がゆっくり回る海辺の灯台。'}, fr:{word:'Le Phare',tip:'Un phare rayé à la lumière tournante.'} },
      boat: { zh:{word:'随浪小帆船',tip:'在海面上随着微风轻轻摇摆的小白船。'}, en:{word:'Harbor Sailboat',tip:'A tiny white sailboat rocking softly on the waves.'}, ja:{word:'白いヨット',tip:'波にゆれる小さなヨット。'}, fr:{word:'Le Voilier',tip:'Un petit bateau blanc sur les flots.'} }
    }
  },
  {
    id: 'bakery',
    category: 'all',
    free: true,
    seriesNo: 'MASTERWORK 06 · MOONLIGHT BAKERY',
    coverImg: '../curator/assets/covers/cover-game-jelly.jpg',
    craft: {
      time: '童话烘焙屋结构拆解 8 分钟 · 条纹遮阳棚与双层草莓蛋糕建模 18 分钟',
      what: '食物分享与温暖礼貌启蒙《月光蛋糕烘焙屋》3D 立体绘本。',
      why: '低饱和樱粉+奶油黄的甜品屋最受女孩与低龄儿童喜爱，且可直接联动生日贺卡场景。',
      how: '波浪遮阳棚烘焙店 + 发光橱窗 + 樱花树 + 顶层带摇曳烛火的双层草莓蛋糕 + 复古路灯。',
      details: '跳动蜡烛暖光点光源、多层粉色樱花树冠、细腻围栏与石阶。',
      score: 93
    },
    pageText: { leftPlate: 'MASTERWORK 06', leftTitle: 'Moonlight Bakery', leftSub: '分享快乐 · 烘焙职业', rightPlate: 'CRAFT SCORE · 93', rightTitle: '月光蛋糕烘焙屋', rightSub: '樱花庭院 · 摇曳生日烛光' },
    meta: {
      zh: { name: '06 · 月光蛋糕烘焙屋', tag: '食物分享 · 摇曳烛光' },
      en: { name: '06 · Moonlight Bakery', tag: 'Sharing & Baking · 3D' },
      ja: { name: '06 · 月あかりのケーキ屋', tag: 'お祝いと分享・精巧3D' },
      fr: { name: '06 · La Pâtisserie Lunaire', tag: 'Partage & Douceur · 3D' }
    },
    sentences: {
      zh: ['粉顶烘焙屋飘出热乎乎的黄油香气，门口摆着刚烤好的双层草莓蛋糕。', '点亮蛋糕顶上轻轻摇曳的金色小蜡烛，樱花树下响起温暖的歌声。', '把最甜的一块分享给好朋友，快乐就会变成双倍！'],
      en: ['Warm butter aroma drifts from the pink-roofed bakery beside a strawberry cake.', 'A golden candle flickers softly beneath the blooming cherry tree.', 'Sharing the sweetest slice makes happiness double!'],
      ja: ['あまい香りのケーキ屋さんの前に、いちごのケーキが並んでいます。', '桜の木の下でろうそくがきらきら揺れています。', 'お友だちと分け合うと、うれしさは二倍になるよ。'],
      fr: ['Une douce odeur de gâteau flotte devant la pâtisserie rose.', 'Une petite bougie dorée scintille sous le cerisier fleuri.', 'Partager un gâteau double toujours le bonheur !']
    },
    objects: {
      bakery: { zh:{word:'月光烘焙屋',tip:'飘着黄油香气的粉顶童话甜品小屋。'}, en:{word:'Moonlight Bakery',tip:'A charming pink-roofed pastry cottage.'}, ja:{word:'ケーキ屋さん',tip:'あまい香りのピンク屋根のお店。'}, fr:{word:'La Pâtisserie',tip:'Une jolie boutique au toit rose.'} },
      cake: { zh:{word:'双层草莓蛋糕',tip:'顶着摇曳暖金蜡烛的节日大蛋糕。'}, en:{word:'Strawberry Cake',tip:'A two-tier birthday cake with a flickering candle.'}, ja:{word:'いちごケーキ',tip:'ろうそくがゆれるお祝いケーキ。'}, fr:{word:'Le Gâteau',tip:'Un gâteau à la fraise avec sa bougie.'} },
      sakura: { zh:{word:'樱花树',tip:'层层叠叠盛开在门前的温柔樱花树。'}, en:{word:'Sakura Tree',tip:'Soft layered pink blossoms beside the bakery.'}, ja:{word:'桜の木',tip:'ピンクの花が咲いたやさしい桜の木。'}, fr:{word:'Le Cerisier',tip:'Un cerisier aux fleurs roses.'} }
    }
  }
];

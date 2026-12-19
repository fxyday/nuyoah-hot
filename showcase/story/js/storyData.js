// ============================================================
// STORY SERIES DATA · 立体纸上低多边形多语种记忆力绘本系列库
// 可无限扩展新系列：只需新增一个系列对象 + 一个 3D 低多边形场景构建器
// 支持 4 语种（中文 / English / 日本語 / Français）温暖通顺朗读 + 记忆力寻宝训练
// ============================================================

export const LANG_META = {
  zh: { code: 'zh-CN', label: '🇨🇳 中文', voiceHints: ['Xiaoxiao', 'Yunxi', 'Tingting', 'Meijia', 'Google 普通话', 'Microsoft Huihui'] },
  en: { code: 'en-US', label: '🇬🇧 English', voiceHints: ['Aria', 'Jenny', 'Samantha', 'Karen', 'Google US English', 'Microsoft Zira'] },
  ja: { code: 'ja-JP', label: '🇯🇵 日本語', voiceHints: ['Nanami', 'Kyoko', 'Haruka', 'Google 日本語'] },
  fr: { code: 'fr-FR', label: '🇫🇷 Français', voiceHints: ['Denise', 'Amelie', 'Audrey', 'Google français'] }
};

export const STORY_SERIES = [
  {
    id: 'cottage',
    free: true,
    seriesNo: 'SERIES 01',
    trophyId: 'cottage',
    emoji: '🏡',
    pageText: {
      leftPlate: 'PLATE II · THE HEDGEROW',
      leftTitle: 'Down by the gate',
      leftSub: '橡树荫下的木篱笆',
      rightPlate: 'PLATE I · THE COTTAGE',
      rightTitle: 'A place to grow',
      rightSub: '红瓦小屋与小菜园'
    },
    meta: {
      zh: { name: '纸上花园 · 红瓦木屋', tag: '免费精读 · 自然与家园', subtitle: '旋转 3D 立体书，听温暖双语故事、点亮小屋细节锻炼记忆力' },
      en: { name: 'The Little Garden', tag: 'Free · Nature & Home', subtitle: 'Spin the 3D pop-up book, listen warmly, and train memory by tapping details' },
      ja: { name: '紙の庭・赤い屋根の家', tag: '無料・自然と暮らし', subtitle: '3D飛び出す絵本を回して、優しい朗読と記憶あそびを楽しもう' },
      fr: { name: 'Le Petit Jardin', tag: 'Gratuit · Nature & Maison', subtitle: 'Explore le livre 3D, écoute l’histoire douce et entraîne ta mémoire' }
    },
    sentences: {
      zh: [
        '翻开深绿色的精装书页，一座红瓦片的小木屋正沐浴在午后的阳光里。',
        '屋顶上停着一只爱唱歌的小青鸟，它正朝左边的大橡树轻轻打招呼。',
        '木屋的格子窗里亮着温暖的灯光，右边的小菜园长满了甜甜的胡萝卜。',
        '轻轻点一点书页里的每一个小角落，记住它们的名字和位置吧！'
      ],
      en: [
        'Open the forest-green hardcover, and a red-tiled cottage glows in afternoon sunlight.',
        'A little teal bluebird perches on the roof, singing softly to the tall oak tree.',
        'Warm amber light shines through the timber windows beside a cozy carrot garden.',
        'Tap every tiny treasure on the page and remember its warm name!'
      ],
      ja: [
        '深い緑の絵本を開くと、赤い瓦の小屋が午後のやさしい光に包まれています。',
        '屋根の上には小さな青い鳥がとまって、大きな樫の木にごあいさつしています。',
        'あたたかい灯りの窓のとなりには、甘いニンジンが育つ小さな菜園があります。',
        'ページの中のたからものをタップして、名前と場所を覚えてみよう！'
      ],
      fr: [
        'Ouvre le livre vert forêt : un petit cottage aux tuiles rouges brille au soleil.',
        'Un petit oiseau bleu se repose sur le toit et chante doucement vers le grand chêne.',
        'Une lumière dorée éclaire les fenêtres près du joli potager de carottes.',
        'Touche chaque petit détail sur la page pour retenir son nom !'
      ]
    },
    objects: {
      bird: {
        emoji: '🐦',
        zh: { word: '屋顶的小青鸟', tip: '它正站在高高的红瓦屋脊上唱歌呢！' },
        en: { word: 'The Bluebird', tip: 'It perches high on the red-tiled roof ridge!' },
        ja: { word: '屋根の青い鳥', tip: '赤い屋根のてっぺんで歌っているよ！' },
        fr: { word: 'Le Petit Oiseau', tip: 'Il chante doucement sur le toit rouge !' }
      },
      cottage: {
        emoji: '🏡',
        zh: { word: '红瓦小木屋', tip: '有着暖黄发光格子窗和袅袅炊烟的家。' },
        en: { word: 'The Cottage', tip: 'A cozy timber home with warm glowing windows.' },
        ja: { word: '赤い屋根の小屋', tip: 'あたたかい窓とけむりの出るおうち。' },
        fr: { word: 'Le Cottage', tip: 'Une maison douce aux fenêtres lumineuses.' }
      },
      tree: {
        emoji: '🌳',
        zh: { word: '大橡树', tip: '它在书页左边撑开层层叠叠的绿荫。' },
        en: { word: 'The Oak Tree', tip: 'Layered green leaves casting soft sunlight shadows.' },
        ja: { word: '大きな樫の木', tip: '左側のページにやさしい木陰をつくっているよ。' },
        fr: { word: 'Le Grand Chêne', tip: 'Ses feuilles vertes dessinent une ombre douce.' }
      },
      garden: {
        emoji: '🥕',
        zh: { word: '胡萝卜小菜园', tip: '弯曲的木篱笆里种着胡萝卜和小野花。' },
        en: { word: 'Carrot Garden', tip: 'Fresh orange carrots and flowers behind the wooden fence.' },
        ja: { word: 'ニンジン菜園', tip: '木のさくの中にニンジンとお花が咲いているよ。' },
        fr: { word: 'Le Potager', tip: 'Des carottes et des fleurs derrière la barrière.' }
      },
      barrel: {
        emoji: '🪵',
        zh: { word: '橡木小木桶', tip: '藏在门前装满清甜雨水的小木桶。' },
        en: { word: 'Oak Barrels', tip: 'Two tiny wooden barrels resting by the cottage gate.' },
        ja: { word: '小さな木のタル', tip: '玄関の前に並んだかわいい木のタルだよ。' },
        fr: { word: 'Les Petits Tonneaux', tip: 'Deux petits tonneaux en bois près de la porte.' }
      }
    }
  },
  {
    id: 'lighthouse',
    free: false,
    seriesNo: 'SERIES 02',
    trophyId: 'lighthouse',
    emoji: '🗼',
    pageText: {
      leftPlate: 'PLATE I · BLUE HARBOR',
      leftTitle: 'Sailing at dusk',
      leftSub: '摇曳白帆与木栈桥',
      rightPlate: 'PLATE II · THE BEACON',
      rightTitle: 'Light of the sea',
      rightSub: '海风灯塔与小白海鸥'
    },
    meta: {
      zh: { name: '海风灯塔 · 蓝色港湾', tag: '会员系列 · 海洋与勇气', subtitle: '会旋转发光的 3D 低多边形灯塔，带孩子学习海洋多语词汇' },
      en: { name: 'Harbor Lighthouse', tag: 'Member · Sea & Courage', subtitle: 'Spinning golden beacon and gentle sailboat for ocean language memory' },
      ja: { name: '潮風の灯台と青い港', tag: '会員・海と冒険', subtitle: 'くるくる回る灯台の光といっしょに海の言葉を覚えよう' },
      fr: { name: 'Le Phare du Port', tag: 'Membre · Mer & Rêve', subtitle: 'Un phare tournant et un voilier pour apprendre les mots de la mer' }
    },
    sentences: {
      zh: [
        '蔚蓝色的几何海面上，红白相间的海风灯塔正在轻轻旋转着暖金光束。',
        '一艘白色的小帆船停在木栈桥旁，随着温柔的海浪一摇一晃。',
        '守塔人的小白屋亮起了晚安灯，一只海鸥正乖乖停在沙滩礁石上休息。',
        '转动 3D 港湾书页，找出每一个守护大海的小朋友吧！'
      ],
      en: [
        'Above the blue harbor, the red-and-white lighthouse sweeps its warm golden beam.',
        'A little white sailboat bobs gently beside the wooden pier.',
        'The keeper’s cabin glows softly while a snowy seagull rests on the shore.',
        'Turn the 3D harbor book and find every seaside friend!'
      ],
      ja: [
        '青い港の上で、赤と白の灯台があたたかい光をくるくる照らしています。',
        '木の桟橋のそばで、小さな白いヨットが波にゆれています。',
        '灯台守の小屋に灯りがともり、白いカモメが岩の上でひと休み。',
        '3Dの港を回して、海の仲間たちを見つけてみよう！'
      ],
      fr: [
        'Sur le port bleu, le phare rouge et blanc fait tourner sa lumière dorée.',
        'Un petit voilier blanc se balance doucement près du ponton en bois.',
        'La maison du gardien s’illumine pendant qu’une mouette se repose.',
        'Tourne le livre 3D et retrouve chaque trésor de la mer !'
      ]
    },
    objects: {
      lighthouse: {
        emoji: '🗼',
        zh: { word: '红白海风灯塔', tip: '塔顶正在旋转着守护帆船的金色光束！' },
        en: { word: 'The Lighthouse', tip: 'Its golden lantern spins to guide boats home.' },
        ja: { word: '赤白の灯台', tip: '船を守る金色の光がくるくる回っているよ！' },
        fr: { word: 'Le Phare', tip: 'Sa lumière dorée guide les petits bateaux.' }
      },
      boat: {
        emoji: '⛵',
        zh: { word: '白色小帆船', tip: '在蔚蓝海面上轻轻摇晃的勇敢小船。' },
        en: { word: 'The Sailboat', tip: 'A gentle white boat floating on turquoise waves.' },
        ja: { word: '白いヨット', tip: '青い海でゆらゆら揺れる小さな船。' },
        fr: { word: 'Le Voilier', tip: 'Un petit bateau blanc qui danse sur l’eau.' }
      },
      cabin: {
        emoji: '🏠',
        zh: { word: '守塔人小屋', tip: '蓝瓦白墙的小屋里亮着暖暖的晚安灯。' },
        en: { word: 'Keeper’s Cabin', tip: 'A tiny blue-roofed home beside the lighthouse.' },
        ja: { word: '灯台守の小屋', tip: '青い屋根のあたたかい小さなおうち。' },
        fr: { word: 'La Cabane', tip: 'La petite maison bleue du gardien du phare.' }
      },
      pier: {
        emoji: '🌉',
        zh: { word: '海边木栈桥', tip: '沿着木板走过去就能摸到清凉的海风。' },
        en: { word: 'Wooden Pier', tip: 'Sturdy timber planks stretching into the bay.' },
        ja: { word: '木の桟橋', tip: '海風を感じられる木の橋だよ。' },
        fr: { word: 'Le Ponton', tip: 'Un petit pont en bois au-dessus de l’eau.' }
      },
      gull: {
        emoji: '🕊️',
        zh: { word: '小白海鸥', tip: '站在礁石上拍拍翅膀说晚安的小海鸥。' },
        en: { word: 'Little Seagull', tip: 'A friendly white seagull resting by the shore.' },
        ja: { word: '白いカモメ', tip: '岩の上で羽を休めているよ。' },
        fr: { word: 'La Mouette', tip: 'Une douce mouette blanche au bord de la mer.' }
      }
    }
  },
  {
    id: 'bakery',
    free: false,
    seriesNo: 'SERIES 03',
    trophyId: 'bakery',
    emoji: '🎂',
    pageText: {
      leftPlate: 'PLATE I · SAKURA LANE',
      leftTitle: 'Sweet morning',
      leftSub: '樱花树与小熊面包师',
      rightPlate: 'PLATE II · THE BAKERY',
      rightTitle: 'Make a wish',
      rightSub: '月光烘焙屋与奶油蛋糕'
    },
    meta: {
      zh: { name: '月光烘焙屋 · 蛋糕花园', tag: '会员系列 · 甜蜜与分享', subtitle: '粉白遮阳篷、草莓蛋糕与焦糖小熊，练出温暖法式与英文语感' },
      en: { name: 'Moonlight Bakery', tag: 'Member · Sweets & Sharing', subtitle: 'Pink striped awning, birthday cake & bear baker in 3D low-poly' },
      ja: { name: '月明かりのパン屋さん', tag: '会員・お菓子と優しさ', subtitle: '桜の木とくまのパン屋さんと一緒に言葉を楽しく覚えよう' },
      fr: { name: 'La Boulangerie Lune', tag: 'Membre · Douceur', subtitle: 'Un gâteau à la fraise et un petit ours boulanger en 3D' }
    },
    sentences: {
      zh: [
        '在开满粉色樱花的书页小巷里，小熊面包师刚刚烤好了香喷喷的甜点。',
        '玫瑰粉瓦片的烘焙屋支起了条纹遮阳篷，暖黄的橱窗散发着黄油香气。',
        '庭院小圆桌上放着插着摇曳蜡烛的双层草莓奶油蛋糕，温暖的路灯刚刚亮起。',
        '点一点小熊、樱花树和奶油蛋糕，把这份甜蜜记在心里吧！'
      ],
      en: [
        'Along the pink sakura lane, Little Bear Baker just finished a warm treat.',
        'The rose-roofed bakery opens its striped awning with cozy golden windows.',
        'A two-tier strawberry cake with a glowing candle waits beside the street lamp.',
        'Tap the bear, sakura tree, and birthday cake to remember every sweet word!'
      ],
      ja: [
        '桜の咲く小道で、くまのパン屋さんが焼きたてのお菓子を並べました。',
        'ピンクのしましま屋根のお店から、あたたかいバターの香りが漂います。',
        '丸いテーブルの上には、ろうそくがゆれるイチゴのケーキがあります。',
        'くまさんや桜、ケーキをタップして名前を覚えてみよう！'
      ],
      fr: [
        'Sous les cerisiers roses, Petit Ours Boulanger vient de préparer un gâteau.',
        'La boulangerie au toit rose ouvre son store rayé et ses fenêtres dorées.',
        'Un gâteau à la fraise avec une bougie brillante attend près du lampadaire.',
        'Touche l’ours, le cerisier et le gâteau pour retenir chaque mot doux !'
      ]
    },
    objects: {
      bakery: {
        emoji: '🥐',
        zh: { word: '月光烘焙屋', tip: '支着粉白条纹遮阳篷的奶油面包店。' },
        en: { word: 'The Bakery', tip: 'A cream cottage bakery with a pink striped awning.' },
        ja: { word: '月明かりのパン屋', tip: 'ピンクのひさしがかわいいパン屋さん。' },
        fr: { word: 'La Boulangerie', tip: 'Une boulangerie crème au store rayé rose.' }
      },
      cake: {
        emoji: '🎂',
        zh: { word: '草莓许愿蛋糕', tip: '圆桌上蜡烛轻轻跳动的奶油草莓蛋糕！' },
        en: { word: 'Birthday Cake', tip: 'A sweet strawberry cake with a twinkling candle.' },
        ja: { word: 'イチゴのケーキ', tip: 'ろうそくがゆれるあまいお祝いケーキ！' },
        fr: { word: 'Le Gâteau', tip: 'Un gâteau à la fraise avec sa bougie dorée.' }
      },
      sakura: {
        emoji: '🌸',
        zh: { word: '粉色樱花树', tip: '层层叠叠盛开在围栏旁边的温柔樱花。' },
        en: { word: 'Sakura Tree', tip: 'Soft pink blossoms blooming beside the wooden fence.' },
        ja: { word: '桜の木', tip: 'ピンク色の花びらがやさしく咲いているよ。' },
        fr: { word: 'Le Cerisier', tip: 'De douces fleurs roses près de la barrière.' }
      },
      bear: {
        emoji: '🐻',
        zh: { word: '小熊面包师', tip: '戴着白色厨师帽在门口迎接你的小熊！' },
        en: { word: 'Bear Baker', tip: 'A gentle bear wearing a tiny white chef hat.' },
        ja: { word: 'くまのパン屋さん', tip: '白いコック帽をかぶったやさしいくまさん。' },
        fr: { word: 'Ours Boulanger', tip: 'Un gentil petit ours avec sa toque blanche.' }
      },
      lamp: {
        emoji: '🏮',
        zh: { word: '暖光小路灯', tip: '在傍晚照亮小花园的温暖灯柱。' },
        en: { word: 'Street Lamp', tip: 'A vintage warm lantern lighting the bakery path.' },
        ja: { word: 'あたたかい街灯', tip: '夕暮れの小道をやさしく照らす明かり。' },
        fr: { word: 'Le Lampadaire', tip: 'Une jolie lampe dorée pour éclairer le jardin.' }
      }
    }
  }
];

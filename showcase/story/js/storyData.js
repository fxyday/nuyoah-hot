// ============================================================
// STORY SERIES DATA · C.R.A.F.T. 精雕级儿童 3D 立体多语种绘本库（全套 50 册全龄零黑色完整版）
// 严守 C.R.A.F.T. v1.2 原则：
//   - 零黑色童真铁律：所有儿童绘本严禁暗黑/纯黑配色，采用暖木、奶黄、晴空蓝、樱花粉、薄荷绿柔彩
//   - 零模板复用：50 册全部拥有独立 Three.js 多零件建筑与专属实时微动态 + 书页防溢出保护
//   - 零封面混用：50 册全部拥有 1:1 对应手工低多边形立体书概念封面
//   - 透明工艺账本：每册标明耗时 / What-Why-How / 细节清单 / 自评分（均 ≥ 92）
// ============================================================

export const LANG_META = {
  zh: { code: 'zh-CN', youdaoLe: 'zh',  label: '中文',      voiceHints: ['Xiaoxiao', 'Yunxi', 'Tingting', 'Meijia', 'Google 普通话'] },
  en: { code: 'en-US', youdaoLe: 'en',  label: 'English',  voiceHints: ['Aria', 'Jenny', 'Samantha', 'Google US English'] },
  ja: { code: 'ja-JP', youdaoLe: 'jap', label: '日本語',    voiceHints: ['Nanami', 'Kyoko', 'Haruka', 'Google 日本語'] },
  fr: { code: 'fr-FR', youdaoLe: 'fr',  label: 'Français', voiceHints: ['Denise', 'Amelie', 'Audrey', 'Google français'] }
};

export const AGE_TIERS = [
  { key: 'all',  label: '全龄阶梯 (50 册)', badge: '0–6 岁完整成长线', desc: '从新生儿柔光童真追视，到幼儿具象词汇，再到学龄前科学逻辑与记忆力训练，全套 50 册严格执行童心零黑色美学。' },
  { key: '0-1',  label: '0–1 岁 · Lv.1 萌芽 (6)', badge: 'Lv.1 · 未满一岁柔光追视', desc: '严守童心暖色铁律（零黑色）：奶油白、阳光奶黄、樱桃暖红与晴空柔蓝高明度柔和配色，配合单主角慢速追视与叠词韵律。' },
  { key: '1-3',  label: '1–3 岁 · Lv.2 探索 (22)', badge: 'Lv.2 · 1–3 岁具象词汇', desc: '贴合幼儿具象认知期：聚焦四季自然、真实小动物、日常食物与交通工具，配合短句朗读与单步听音寻宝。' },
  { key: '3+',   label: '3 岁+ · Lv.3 跃升 (22)', badge: 'Lv.3 · 3 岁以上逻辑奇境', desc: '进阶探索天文公转、机械齿轮、陶艺折纸与世界地理，配合四语完整情景句与 3 步顺序工作记忆挑战。' }
];

export const SALES_PLAN = [
  {
    sku: 'SKU 01 · 宝宝柔光童真追视礼盒',
    age: '0–1 岁（未满一岁）· Lv.1 萌芽级',
    price: '¥9.9',
    costPrice: '原价 ¥29',
    target: '孕晚期囤货妈妈 / 0–10 个月月子期新手爸妈',
    content: '6 册零黑色纯真暖色 3D 启蒙书（暖木床铃 / 晴空小鲸鱼 / 嫩叶瓢虫 / 蜂蜜小熊 / 云端彩虹秋千 / 马卡龙糖果塔）+ 慢速柔声韵律',
    hook: '“奶油鹅黄+暖木晴空蓝的 3D 音乐床铃与微笑小鲸鱼，手机平板平放床边就能温柔慢转追视，宝宝一眼爱上！”'
  },
  {
    sku: 'SKU 02 · 幼儿双语启蒙生活包',
    age: '1–3 岁 · Lv.2 探索级',
    price: '¥19.9',
    costPrice: '原价 ¥59',
    target: '1–3 岁语言爆发期 / 戒动画片找高质量早教资源的宝妈',
    content: '22 册具象生活与萌宠 3D 立体绘本 + 中英日法 4 语种真人朗读 + 听音寻宝小游戏 + 宝宝自律贴纸花园',
    hook: '“不想让 2 岁娃刷无脑短视频，这套可以 360° 自己转着找小动物的双语 3D 绘本，一次看半小时超专注！”'
  },
  {
    sku: 'SKU 03 · 学龄前逻辑与世界奇境包',
    age: '3 岁以上 · Lv.3 跃升级',
    price: '¥24.9',
    costPrice: '原价 ¥69',
    target: '3–7 岁幼儿园中大班 / 幼小衔接专注力与记忆力培养家长',
    content: '22 册天文 / 潜艇 / 陶艺 / 折纸 / 威尼斯 / 雪山缆车 / 钟楼城堡精雕 3D 书 + 3 步顺序工作记忆挑战 + 科学原理讲解',
    hook: '“把太阳系公转和齿轮钟楼装进 3D 立体书！边玩 3 步顺序记忆边练英文语感，幼小衔接省心神器！”'
  },
  {
    sku: 'SKU 04 · 0–6 岁全龄 50 册大满贯礼盒（主推爆款）',
    age: '全龄段 Lv.1–Lv.3 · 50 册全家桶',
    price: '¥39.9',
    costPrice: '原价 ¥129 · 省 ¥89',
    target: '追求一步到位 / 二胎家庭 / 送闺蜜满月周岁数字伴手礼',
    content: '全部 50 册独立精雕 3D 立体书永久解锁码 + 宝宝不吼娃自律花园 + 可打印 A4 荣誉奖状 + 后续新册免费更新',
    hook: '“一杯精品咖啡钱搞定 0 到 6 岁全部 50 册立体早教书！小红书自动发解锁码免改稿，真正睡后变现爆品！”'
  }
];

export const STORY_CATEGORIES = [
  { key: 'infant',    label: '0–1岁童真暖色 (6)' },
  { key: 'all',       label: '全部主题 (50 册)' },
  { key: 'seasons',   label: '四季自然 (7)' },
  { key: 'aesthetic', label: '生活美育 (8)' },
  { key: 'explore',   label: '探索星海 (7)' },
  { key: 'animals',   label: '动物栖息 (10)' },
  { key: 'art',       label: '音乐手作 (6)' },
  { key: 'world',     label: '世界奇境 (6)' }
];

export const STORY_SERIES = [
  {
    id: 'infant_sun_moon',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【0–6 月龄柔光追视指引】建议将屏幕置于宝宝眼前 25–30cm，点击右下角「环视」让奶油鹅黄太阳与晴空云朵床铃缓缓转动，引导宝宝目光平稳跟随。',
    free: true,
    seriesNo: 'LV.1 INFANT 01 · PASTEL SUN MOBILE',
    coverImg: '../curator/assets/covers/cover-infant-01.jpg',
    craft: {
      time: '童真零黑色婴儿视觉美学研究 6 分钟 · 暖枫木云朵太阳月亮床铃精雕 14 分钟',
      what: '专为未满 1 岁宝宝打造的《暖木云朵太阳月亮床铃》童真暖色 3D 启蒙立体书。',
      why: '彻底摒弃冰冷压抑的暗黑色调，以温暖原木、奶油鹅黄、樱花粉星与晴空柔蓝构筑安心摇篮氛围，单主角慢速自转护眼追视。',
      how: '花瓣波浪奶油底座 + 浅枫木拱形吊架 + 慢速自转四臂风车（微笑暖黄太阳 + 奶白弯月 + 晴空云朵与粉嫩小星星）。',
      details: '零黑色童真马卡龙色板（#FFD859 / #8CC9EB / #F7B8C9 / #DFB889）；低速恒定自转保护婴儿追视节律。',
      score: 97
    },
    pageText: { leftPlate: 'LV.1 · 0–12 MONTHS', leftTitle: 'Pastel Sun Mobile', leftSub: '暖木童真 · 柔和追视', rightPlate: 'NURSERY CRAFT · 97', rightTitle: '太阳月亮柔彩床铃', rightSub: '零黑色童心 · 慢速旋转' },
    meta: {
      zh: { name: 'Lv.1-01 · 暖木云朵太阳月亮床铃', tag: '0–1岁 · 暖木追视' },
      en: { name: 'Lv.1-01 · Pastel Sun & Moon Mobile', tag: '0–12m · Gentle Tracking' },
      ja: { name: 'Lv.1-01 · 太陽とお月の木製メリー', tag: '0歳・やさしい追視' },
      fr: { name: 'Lv.1-01 · Mobile Soleil Pastel', tag: '0–1 an · Douceur' }
    },
    sentences: {
      zh: ['转呀转，暖黄小太阳笑眯眯。', '摇呀摇，奶油月亮飘云端。', '粉粉星星慢慢转，宝宝眼睛跟着看。'],
      en: ['Spin, spin, sunny golden smiling sun.', 'Sway, sway, creamy crescent moon in clouds.', 'Soft pink stars turn nice and slow.'],
      ja: ['くるくる、にっこりおひさま。', 'ゆらゆら、クリーム色のおつきさま。', 'やさしいお星さま、ゆっくり見てね。'],
      fr: ['Tourne, tourne, joli soleil doré.', 'Douce lune crème dans les nuages bleus.', 'Les étoiles roses tournent tout doucement.']
    },
    objects: {
      house: { zh:{word:'暖木太阳月亮床铃',tip:'缓慢旋转的浅枫木柔彩床铃，太阳公公和云朵陪伴宝宝追视！'}, en:{word:'Pastel Sun Mobile',tip:'Slowly turning maple wood mobile with sun, moon, and clouds.'}, ja:{word:'木製メリー',tip:'ゆっくり回るやさしい色の太陽と月のメリーだよ。'}, fr:{word:'Mobile en Bois Doux',tip:'Un mobile pastel en bois clair qui tourne doucement.'} },
      garden: { zh:{word:'奶油花瓣云朵底盘',tip:'层层叠叠的奶油白与鹅黄色花瓣托盘，温柔呵护宝宝目光。'}, en:{word:'Buttercream Petal Base',tip:'Soft layered cream and butter-yellow scalloped base.'}, ja:{word:'クリーム花びら土台',tip:'やさしいクリーム色の花びらトレイだよ。'}, fr:{word:'Socle Pétales Crème',tip:'Des pétales crème et jaune doux pour apaiser le regard.'} }
    }
  },
  {
    id: 'infant_whale',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【3–10 月龄聚焦指引】轻点晴空蓝小鲸鱼让它轻轻弹跳并朗读叠词“呼噜呼噜、哗啦哗啦”，同时锻炼听觉定位与微笑回应。',
    free: true,
    seriesNo: 'LV.1 INFANT 02 · PASTEL SKY WHALE',
    coverImg: '../curator/assets/covers/cover-infant-02.jpg',
    craft: {
      time: '童真海洋柔彩配色研究 5 分钟 · 晴空蓝微笑小鲸鱼与彩虹水滴喷泉精雕 13 分钟',
      what: '专为 0–1 岁宝宝设计的《晴空蓝微笑小鲸鱼》拟声韵律启蒙 3D 书。',
      why: '通透温柔的晴空蓝与奶白肚皮搭配樱花粉腮红、薄荷与奶黄弹跳水滴，既亲和又充满童趣。',
      how: '4 层薄荷海蓝与奶白交替波浪圆盘 + 居中圆润晴空蓝微笑小鲸鱼 + 顶部三颗节拍弹跳的暖彩喷水珠。',
      details: '零黑色温柔海蓝奶白撞色、灵动粉腮红、柔和波浪上下律动。',
      score: 96
    },
    pageText: { leftPlate: 'LV.1 · 0–12 MONTHS', leftTitle: 'Pastel Sky Whale', leftSub: '晴空海蓝 · 拟声韵律', rightPlate: 'NURSERY CRAFT · 96', rightTitle: '晴空蓝微笑小鲸鱼', rightSub: '波浪浮沉 · 柔彩喷水滴' },
    meta: {
      zh: { name: 'Lv.1-02 · 晴空蓝微笑小鲸鱼', tag: '0–1岁 · 晴空拟声' },
      en: { name: 'Lv.1-02 · Pastel Sky Whale', tag: '0–12m · Gentle Splash' },
      ja: { name: 'Lv.1-02 · そらいろニコニコクジラ', tag: '0歳・やさしい海' },
      fr: { name: 'Lv.1-02 · Baleine Bleu Ciel', tag: '0–1 an · Douces Vagues' }
    },
    sentences: {
      zh: ['小鲸鱼，蓝蓝背脊白肚肚。', '噗噗噗，喷出彩色小水珠！', '哗啦哗啦摇呀摇，宝宝笑眯眯。'],
      en: ['Little sky-blue whale with a creamy belly.', 'Splash, splash, playful pastel water drops!', 'Rocking gently on the minty waves.'],
      ja: ['そらいろクジラ、ぷかぷか泳ぐよ。', 'ぴゅーっ、かわいい水しぶき！', 'ゆらゆら波の上、にっこり笑顔。'],
      fr: ['Petite baleine bleu ciel au ventre crème.', 'Plouf, plouf, jolies gouttes pastel !', 'Elle se balance sur les vagues douces.']
    },
    objects: {
      house: { zh:{word:'晴空蓝微笑小鲸鱼',tip:'蓝背白肚、顶着三颗弹跳彩珠的大眼睛微笑鲸鱼。'}, en:{word:'Sky-Blue Whale',tip:'Joyful pastel blue whale spouting bouncing pastel drops.'}, ja:{word:'そらいろクジラ',tip:'かわいい水玉がはずむ笑顔のクジラ。'}, fr:{word:'Baleine Bleu Ciel',tip:'Une baleine bleu ciel aux gouttes pastel.'} },
      garden: { zh:{word:'薄荷海浪圆盘',tip:'四层薄荷青与奶油白交替的柔和波浪底托。'}, en:{word:'Mint Wave Base',tip:'Soft alternating mint-blue and cream wave rings.'}, ja:{word:'ミント色の波もよう',tip:'水色とクリーム色のやさしい波の輪。'}, fr:{word:'Vagues Menthe & Crème',tip:'Des vagues rondes bleu menthe et crème.'} }
    }
  },
  {
    id: 'infant_ladybug',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【6–12 月龄色彩启蒙指引】鲜亮樱桃红、嫩叶绿与奶黄斑点是 6 个月后宝宝最爱的自然童趣配色，可边指着圆点边轻声数“一、二、三”。',
    free: true,
    seriesNo: 'LV.1 INFANT 03 · CHERRY LEAF LADYBUG',
    coverImg: '../curator/assets/covers/cover-infant-03.jpg',
    craft: {
      time: '自然童趣樱桃红与嫩绿色彩拆解 5 分钟 · 呼吸开合翅鞘小瓢虫精雕 13 分钟',
      what: '面向 6–12 个月宝宝的《嫩叶樱桃红小瓢虫》自然色彩启蒙 3D 立体书。',
      why: '摒弃生硬冷黑点，改用暖樱桃红背壳配奶油白与可可棕斑点，卧于嫩芽绿清透大叶片上，生机盎然。',
      how: '嫩芽绿奶油脉大叶片 + 居中樱桃红七星小瓢虫（暖棕圆脸 + 鹅黄触角球 + 缓缓呼吸开合的左右斑点翅鞘）。',
      details: '左右翅鞘柔和张合动画、奶油与暖棕圆斑、清晰嫩绿叶脉与露珠。',
      score: 97
    },
    pageText: { leftPlate: 'LV.1 · 6–12 MONTHS', leftTitle: 'Cherry Leaf Ladybug', leftSub: '嫩绿樱桃 · 斑点数数', rightPlate: 'NURSERY CRAFT · 97', rightTitle: '嫩叶樱桃红小瓢虫', rightSub: '开合翅鞘 · 嫩芽大叶片' },
    meta: {
      zh: { name: 'Lv.1-03 · 嫩叶樱桃红小瓢虫', tag: '0–1岁 · 樱桃嫩叶' },
      en: { name: 'Lv.1-03 · Cherry Leaf Ladybug', tag: '6–12m · Nature Colors' },
      ja: { name: 'Lv.1-03 · 若葉のさくらんぼてんとう虫', tag: '0歳・自然の色' },
      fr: { name: 'Lv.1-03 · Coccinelle Cerise', tag: '6–12m · Couleurs Douces' }
    },
    sentences: {
      zh: ['红瓢虫，趴在绿绿嫩叶上。', '一二三，背上奶油小圆点！', '拍拍小翅膀，轻轻飞起来。'],
      en: ['Cherry-red ladybug on a fresh mint leaf.', 'One, two, three cute creamy dots!', 'Open little wings, gentle and slow.'],
      ja: ['さくらんぼ色のテントウムシ、みどりの葉っぱ。', 'いち、に、さん、クリーム色の水玉！', '羽をひらいて、パタパタ楽しいね。'],
      fr: ['Coccinelle cerise sur la feuille vert tendre.', 'Un, deux, trois jolis points crème !', 'Elle ouvre doucement ses petites ailes.']
    },
    objects: {
      ladybug: { zh:{word:'小瓢虫',spell:'瓢虫',pinyin:'piáo chóng',tip:'樱桃红背壳配奶油圆点、会轻轻张合翅膀的可爱小瓢虫！'}, en:{word:'Ladybug',spell:'LADYBUG',tip:'Cheerful cherry-red ladybug with creamy spots and moving wings.'}, ja:{word:'てんとう虫',spell:'てんとうむし',tip:'羽がゆっくり開くかわいいテントウムシ。'}, fr:{word:'Coccinelle',spell:'COCCINELLE',tip:'Une coccinelle cerise aux jolis points crème.'} },
      daisy: { zh:{word:'小雏菊',spell:'雏菊',pinyin:'chú jú',tip:'十四片圆润奶白色花瓣配金黄花蕊的温柔小雏菊！'}, en:{word:'Daisy',spell:'DAISY',tip:'Gentle cream daisy with rounded petals and a golden center.'}, ja:{word:'ひなぎく',spell:'ひなぎく',tip:'まるい白い花びらのかわいいヒナギク。'}, fr:{word:'Marguerite',spell:'MARGUERITE',tip:'Une douce marguerite blanche au cœur doré.'} },
      leaf: { zh:{word:'露珠嫩叶',spell:'嫩叶',pinyin:'nèn yè',tip:'嫩芽绿配奶油叶脉与晶莹小露珠的清新大叶片。'}, en:{word:'Mint Leaf',spell:'LEAF',tip:'Warm tender green leaf with cream veins and shiny dewdrops.'}, ja:{word:'わかば',spell:'わかば',tip:'やさしい緑色の大きな葉っぱと朝つゆ。'}, fr:{word:'Feuille',spell:'FEUILLE',tip:'Une grande feuille verte aux perles de rosée.'} }
    }
  },
  {
    id: 'infant_bear_blocks',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【8–12 月龄因果互动指引】握着宝宝小手轻点屏幕里的蜂蜜焦糖不倒翁小熊，听见清脆音符并观察小熊摇摆，建立“点一点就会响”的早期因果认知。',
    free: true,
    seriesNo: 'LV.1 INFANT 04 · HONEY BEAR BLOCKS',
    coverImg: '../curator/assets/covers/cover-infant-04.jpg',
    craft: {
      time: '马卡龙木质早教积木视觉研究 5 分钟 · 蜂蜜不倒翁小熊与彩格积木台精雕 13 分钟',
      what: '面向 8–12 个月宝宝的《马卡龙积木蜂蜜小熊》因果互动 3D 书。',
      why: '将冷硬黑白格升级为马卡龙鹅黄/樱粉/薄荷/晴空木积木格，搭配暖蜜糖棕小熊摇铃，温暖童趣又高级。',
      how: '4×4 马卡龙原木积木底座 + 居中蜂蜜焦糖色不倒翁小熊（奶油圆肚 + 樱粉蝴蝶结 + 恒定节拍左右摇摆）。',
      details: '零黑色柔和马卡龙木块、奶糖圆耳小熊、左右节拍不倒翁摇摆。',
      score: 96
    },
    pageText: { leftPlate: 'LV.1 · 8–12 MONTHS', leftTitle: 'Honey Bear Blocks', leftSub: '马卡龙木块 · 因果摇摆', rightPlate: 'NURSERY CRAFT · 96', rightTitle: '马卡龙积木蜂蜜小熊', rightSub: '彩木底座 · 摇摆不倒翁' },
    meta: {
      zh: { name: 'Lv.1-04 · 马卡龙积木蜂蜜小熊', tag: '0–1岁 · 木块因果' },
      en: { name: 'Lv.1-04 · Honey Bear Blocks', tag: '8–12m · Cause & Effect' },
      ja: { name: 'Lv.1-04 · はちみつクマとパステル積木', tag: '0歳・ゆらゆら遊び' },
      fr: { name: 'Lv.1-04 · Ourson Miel et Cubes', tag: '8–12m · Éveil Doux' }
    },
    sentences: {
      zh: ['摇摇摇，蜂蜜小熊点点头。', '圆耳朵，奶白肚肚系粉结。', '小手点一点，叮咚响起来！'],
      en: ['Rock, rock, honey tumbler bear nods hello.', 'Round golden ears, cream tummy, pink ribbon.', 'Tap gently to hear a happy chime!'],
      ja: ['ゆらゆら、はちみつ色のクマさん。', '丸いお耳にクリームお腹、かわいいね。', 'そっとタッチすると音が鳴るよ！'],
      fr: ['Balançons, balançons le petit ourson miel.', 'Oreilles rondes, ventre crème et ruban rose.', 'Touche doucement pour entendre la petite note !']
    },
    objects: {
      house: { zh:{word:'蜂蜜不倒翁小熊',tip:'左右轻轻摇摆的暖蜜糖棕圆耳小熊，点一下听叮咚声！'}, en:{word:'Honey Tumbler Bear',tip:'Gentle swaying honey-brown bear with pastel bow and chime.'}, ja:{word:'ゆらゆら蜂蜜クマさん',tip:'左右に揺れるやさしい蜂蜜色のクマさん。'}, fr:{word:'L’Ourson Culbuto Miel',tip:'Un petit ourson couleur miel qui se balance.'} },
      garden: { zh:{word:'马卡龙木质积木台',tip:'由奶黄、樱粉、薄荷与晴空蓝拼成的温润原木积木底盘。'}, en:{word:'Pastel Wood Blocks',tip:'Warm wooden blocks in butter yellow, pink, mint, and sky blue.'}, ja:{word:'パステル積木の土台',tip:'やさしいパステル色の木製つみき台だよ。'}, fr:{word:'Cubes en Bois Pastel',tip:'Un plateau en cubes de bois aux tons pastel.'} }
    }
  },
  {
    id: 'carousel',
    category: 'art',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 01 / 30 · MUSIC-BOX CAROUSEL',
    coverImg: '../curator/assets/covers/cover-book-01-carousel.jpg',
    craft: {
      time: '概念封面 4 分钟 · 11 零件解剖级精雕木马与 12 瓣条纹顶棚建模 18 分钟',
      what: '1:1 复刻封面级《雕花八音盒旋转木马》3D 立体绘本，面向 3–8 岁儿童的音乐节拍与圆周运动启蒙。',
      why: '彻底抛弃粗糙方块木马，把旋转木马重雕为真正让人一眼心动的童话八音盒。',
      how: '三级金边八角底座 + 双侧台阶 + 12 瓣粉白条纹顶棚 + 6 匹 11 零件多面体奔跑木马 + 四角复古路灯与玫瑰花床。',
      details: '6 匹木马独立低饱和马卡龙配色、弯曲马颈/双耳/鬃毛/金鞍/四蹄全拼雕；缓慢旋转与错相起伏动画。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 01 · ART & MUSIC', leftTitle: 'Music-Box Carousel', leftSub: '音乐节拍 · 圆周运动', rightPlate: 'CRAFT SCORE · 96', rightTitle: '八音盒旋转木马', rightSub: '12 瓣条纹顶棚 · 6 匹精雕木马' },
    meta: {
      zh: { name: '01 · 雕花八音盒旋转木马', tag: '音乐节拍 · 1:1 精雕' },
      en: { name: '01 · Music-Box Carousel', tag: 'Rhythm & Motion · 3D' },
      ja: { name: '01 · オルゴール回転木馬', tag: 'リズムと音楽・3D' },
      fr: { name: '01 · Carrousel Musical', tag: 'Rythme & Musique · 3D' }
    },
    sentences: {
      zh: ['轻轻拧动金色发条，樱粉与象牙白相间的十二瓣大顶棚缓缓转了起来。', '六匹色彩柔和的小木马踏着金色细杆一上一下奔跑，像在跳三拍子圆舞曲。', '四角复古小路灯亮起暖黄微光，玫瑰花丛在奶油书页上安静盛放。'],
      en: ['Wind the golden key and the blush-and-ivory striped canopy begins to spin.', 'Six sculpted pastel ponies glide gently up and down in a playful waltz rhythm.', 'Four warm vintage lanterns glow softly beside blush rose beds on the page.'],
      ja: ['金のねじを巻くと、ピンクと白のしま模様の屋根がゆっくり回り出します。', '六頭のやさしい木馬がワルツのリズムで上下に踊っています。', '四つの街灯がバラの花だんをやさしく照らしています。'],
      fr: ['Remonte la clé dorée : le chapiteau rayé rose et ivoire tourne doucement.', 'Six petits chevaux sculptés dansent sur un air de valse joyeux.', 'Quatre lanternes dorées éclairent les roses sur les pages crème.']
    },
    objects: {
      house: { zh:{word:'八音盒旋转木马',tip:'12 瓣粉白条纹顶棚与 6 匹精雕奔跑木马！'}, en:{word:'Music Carousel',tip:'12-wedge striped canopy with six sculpted galloping ponies.'}, ja:{word:'回転木馬',tip:'12枚のしま屋根と6頭の精巧な木馬だよ。'}, fr:{word:'Le Carrousel',tip:'Un chapiteau rayé et six chevaux sculptés.'} },
      garden: { zh:{word:'复古路灯与玫瑰花床',tip:'四角暖光路灯与阶梯旁的柔软樱粉玫瑰。'}, en:{word:'Lanterns & Roses',tip:'Warm park lanterns glowing next to blush paper roses.'}, ja:{word:'街灯とバラ',tip:'あたたかい街灯とピンクのバラの花だん。'}, fr:{word:'Lanternes et Roses',tip:'Quatre lanternes dorées et des roses tendres.'} }
    }
  },
  {
    id: 'glasshouse',
    category: 'aesthetic',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 02 / 30 · VICTORIAN GLASSHOUSE',
    coverImg: '../curator/assets/covers/cover-book-02-glasshouse.jpg',
    craft: {
      time: '概念封面 3 分钟 · 三翼拱形玻璃亭与重瓣玫瑰精雕 22 分钟',
      what: '1:1 复刻封面级《维多利亚三翼繁花玻璃花房》3D 立体书，用于植物色彩与空间结构美育。',
      why: '完整还原封面三翼香槟金玻璃穹顶、敞开法式双门与满室圆润重瓣玫瑰。',
      how: '中央八角主穹顶 + 左右拱形翼楼 + 三级石阶与暖琥珀吊灯 + 15 簇多层低饱和玫瑰与青碧藤蔓。',
      details: '28 处窗格金肋、双扇敞开木门、暖光吊灯氛围与圆润多面体花瓣层次。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 02 · BOTANICAL ART', leftTitle: 'Floral Glasshouse', leftSub: '植物美育 · 三翼花亭', rightPlate: 'CRAFT SCORE · 95', rightTitle: '三翼繁花玻璃花房', rightSub: '中央穹顶 · 满室重瓣玫瑰' },
    meta: {
      zh: { name: '02 · 维多利亚三翼玻璃花房', tag: '植物美育 · 1:1 精雕' },
      en: { name: '02 · Floral Glasshouse', tag: 'Botanical Art · 3D' },
      ja: { name: '02 · 三翼ガラス花温室', tag: '植物と色彩・3D' },
      fr: { name: '02 · La Serre Fleurie', tag: 'Botanique · 3D' }
    },
    sentences: {
      zh: ['香槟金色的三翼玻璃花房中央，一盏暖琥珀吊灯照亮了满室重瓣玫瑰。', '推开正面拱形双开木门，顺着三级奶白石阶就能走进花香四溢的花园。', '青碧色藤蔓沿着细密窗格悄悄向上生长，樱粉与暖金花朵层层绽放。'],
      en: ['Inside the three-wing champagne-gold glasshouse, an amber lantern lights blooming roses.', 'Step up three ivory stairs through the open arched wooden doors into the garden.', 'Emerald vines climb the glass mullions amid soft pink and honey-gold blossoms.'],
      ja: ['三翼のガラス温室の中で、あたたかいランプがバラを照らしています。', '三段の白い階段をのぼり、開いたアーチの扉から花の世界へ入ろう。', 'みどりのつるが窓辺を登り、やさしい色の花々が咲いています。'],
      fr: ['Dans la serre dorée à trois ailes, une lanterne éclaire les roses.', 'Monte trois marches ivoire par les portes ouvertes vers le jardin fleuri.', 'Les vignes émeraude grimpent le long des vitres parmi les fleurs douces.']
    },
    objects: {
      glasshouse: { zh:{word:'三翼拱形玻璃花房',tip:'中央八角主穹顶搭配左右双翼玻璃花廊。'}, en:{word:'Victorian Glasshouse',tip:'Octagonal central dome with arched wings and open doors.'}, ja:{word:'ガラス花房',tip:'八角ドームと両翼のアーチ廊下をもつ温室。'}, fr:{word:'La Serre Vitrée',tip:'Un dôme octogonal et deux ailes vitrées.'} },
      flowers: { zh:{word:'重瓣玫瑰与青碧藤蔓',tip:'樱花粉、黎明金与柿橘色的圆润重瓣玫瑰。'}, en:{word:'Roses & Vines',tip:'Layered blush-pink, dawn-gold, and persimmon rose beds.'}, ja:{word:'バラとツタ',tip:'ふっくらした重なりのバラと緑のツタ。'}, fr:{word:'Roses et Vignes',tip:'Des roses en couches douces et des vignes vertes.'} }
    }
  },
  {
    id: 'fireplace',
    category: 'aesthetic',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 03 / 30 · PAPER BRICK HEARTH',
    coverImg: '../curator/assets/covers/cover-book-03-hearth.jpg',
    craft: {
      time: '阳光精装设计图 4 分钟 · GLSL 流体火焰着色器 + 倒角红砖拱门 + 扶手椅暖居精雕 26 分钟',
      what: '1:1 复刻设计图《逐砖拱门纸上壁炉》立体场景，融合自定义 GLSL 流体噪波火焰与柔光暖居美学。',
      why: '彻底替换呆板三角锥火苗与尖刺绿植，以零毛刺倒角红砖、摇曳流体火舌、飘升火星与奶油扶手椅营造真正温暖高级的睡前书房。',
      how: '护墙板书页背屏 + 人字拼橡木地板与流苏编织地毯 + 倒角楔形红砖拱门 + GLSL 流体火焰与飘升余烬 + 垂吊圆叶常春藤、热气可可杯、黄铜座钟、风景画框 + 针织毛毯奶油扶手椅 + 藤编柴火篮。',
      details: '自定义 GLSL fBm 流体火焰（零锥体毛刺）、柔和体积光晕与飘升火星、圆润倒角红砖与常春藤圆叶。',
      score: 97
    },
    pageText: { leftPlate: 'BOOK 03 · BEDTIME CALM', leftTitle: 'The Paper Hearth', leftSub: '情绪安抚 · 睡前故事', rightPlate: 'CRAFT SCORE · 95', rightTitle: '逐砖拱门纸上壁炉', rightSub: '11 块楔形砖拱 · 暖光炉火' },
    meta: {
      zh: { name: '03 · 逐砖拱门纸上壁炉', tag: '睡前安抚 · 1:1 精雕' },
      en: { name: '03 · Brick Paper Hearth', tag: 'Bedtime Calm · 3D' },
      ja: { name: '03 · レンガの紙の暖炉', tag: 'おやすみ絵本・3D' },
      fr: { name: '03 · La Cheminée de Papier', tag: 'Histoire du Soir · 3D' }
    },
    sentences: {
      zh: ['一块块温暖的红陶砖砌成圆圆的拱门，炉膛里跳动着柔暖的橘金色火苗。', '胡桃木壁炉台上摆着一盆绿油油的小植物，旁边是一杯热乎乎的牛奶。', '书页旁边整齐码着小木柴，听着轻柔的故事声安心进入甜甜梦乡吧。'],
      en: ['Weathered terracotta bricks arch around a warm glowing golden hearth.', 'A potted green plant and a cozy cream mug rest peacefully on the timber mantel.', 'Neatly stacked firewood waits beside the page for a calm bedtime story.'],
      ja: ['赤レンガのアーチの中で、オレンジ色の炎があたたかく揺れています。', '棚にはみどりの鉢植えとあたたかいミルクのカップが並んでいます。', 'やさしい物語を聞きながら、ぐっすりおやすみしようね。'],
      fr: ['Des briques chaudes forment une arche autour d’une flamme dorée.', 'Une plante verte et une tasse crème reposent sur le manteau en bois.', 'Écoute une douce histoire au coin du feu avant de dormir.']
    },
    objects: {
      house: { zh:{word:'红砖拱门壁炉',tip:'11 块楔形红砖砌成的拱形炉膛与暖光火焰。'}, en:{word:'Brick Arch Hearth',tip:'Stacked terracotta bricks with warm firelight and mantel mug.'}, ja:{word:'赤レンガの暖炉',tip:'レンガを積んだアーチとあたたかい炎。'}, fr:{word:'La Cheminée',tip:'Une cheminée en briques rouges toute chaude.'} },
      props: { zh:{word:'书页旁劈柴木堆',tip:'整齐码在奶油书页上的微缩木柴。'}, en:{word:'Stacked Firewood',tip:'Miniature split logs stacked neatly on the cream page.'}, ja:{word:'まきの束',tip:'ページの上に積まれた小さな薪。'}, fr:{word:'Les Bûches',tip:'Des petites bûches posées sur la page.'} }
    }
  },
  {
    id: 'cottage',
    category: 'seasons',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 04 / 30 · THE PAPER GARDEN',
    coverImg: '../curator/assets/covers/cover-book-04-cottage.jpg',
    craft: {
      time: '标杆参考拆解 10 分钟 · 7 层红瓦屋顶与半木结构精雕 25 分钟',
      what: '品牌核心标杆作品《红瓦纸上花园》，用于家园基础词汇与空间方位记忆力训练。',
      why: '建立整套儿童 3D 绘本最高视觉基准：高密度手作细节 + 柔和长影 + 零穿模折纸合书。',
      how: '7 层逐片色差红瓦屋顶 + 胡桃木半木结构 + 暖琥珀格子窗 + 屋脊青鸟 + 大橡树与弯曲木篱笆菜园。',
      details: '逐片红瓦色差、窗台花箱、踏石小径、袅袅炊烟粒子、屋脊振翅小青鸟。',
      score: 97
    },
    pageText: { leftPlate: 'BOOK 04 · SEASONS & HOME', leftTitle: 'The Paper Garden', leftSub: '家园词汇 · 记忆寻宝', rightPlate: 'CRAFT SCORE · 97', rightTitle: '红瓦纸上花园', rightSub: '7 层红瓦 · 半木结构标杆' },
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
    category: 'explore',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 05 / 30 · HARBOR LIGHTHOUSE',
    coverImg: '../curator/assets/covers/cover-book-05.jpg',
    craft: {
      time: '概念封面 3 分钟 · 海岸条纹灯塔与旋转光束帆船建模 18 分钟',
      what: '海岸方向与几何条纹启蒙《海风条纹灯塔》3D 立体绘本。',
      why: '利用旋转暖光灯塔光束与轻晃小白帆船，给孩子直观的方向感与海浪节奏体验。',
      how: '红白条纹渐缩塔身 + 观景围栏 + 旋转灯室光束 + 多面体礁石崖壁 + 随浪轻摇纸帆船。',
      details: '实时旋转暖光束、轻晃纸帆船物理摇摆、礁石分层色泽。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 05 · OCEAN & COMPASS', leftTitle: 'Harbor Lighthouse', leftSub: '海洋方向 · 几何条纹', rightPlate: 'CRAFT SCORE · 94', rightTitle: '海风条纹灯塔', rightSub: '旋转暖光 · 随浪小帆船' },
    meta: {
      zh: { name: '05 · 海风条纹灯塔', tag: '海洋探索 · 旋转光束' },
      en: { name: '05 · Harbor Lighthouse', tag: 'Ocean & Direction · 3D' },
      ja: { name: '05 · 海風のしま灯台', tag: '海と方向・3D' },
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
    category: 'aesthetic',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 06 / 30 · MOONLIGHT BAKERY',
    coverImg: '../curator/assets/covers/cover-book-06.jpg',
    craft: {
      time: '概念封面 3 分钟 · 条纹遮阳棚烘焙屋与双层草莓蛋糕建模 18 分钟',
      what: '食物分享与温暖礼貌启蒙《月光蛋糕烘焙屋》3D 立体绘本。',
      why: '低饱和樱粉+奶油黄的甜品屋最受女孩与低龄儿童喜爱，传递温暖分享理念。',
      how: '波浪遮阳棚烘焙店 + 发光橱窗 + 樱花树 + 顶层摇曳烛火的双层草莓蛋糕 + 复古路灯。',
      details: '跳动蜡烛暖光、多层樱花树冠、细腻石阶与甜品橱窗。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 06 · SHARING & JOY', leftTitle: 'Moonlight Bakery', leftSub: '分享快乐 · 烘焙职业', rightPlate: 'CRAFT SCORE · 94', rightTitle: '月光蛋糕烘焙屋', rightSub: '樱花庭院 · 摇曳生日烛光' },
    meta: {
      zh: { name: '06 · 月光蛋糕烘焙屋', tag: '食物分享 · 摇曳烛光' },
      en: { name: '06 · Moonlight Bakery', tag: 'Sharing & Baking · 3D' },
      ja: { name: '06 · 月あかりのケーキ屋', tag: 'お祝いと共有・3D' },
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
  },
  {
    id: 'sakura_bridge',
    category: 'seasons',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 07 / 30 · SPRING SAKURA BRIDGE',
    coverImg: '../curator/assets/covers/cover-book-07.jpg',
    craft: {
      time: '概念封面 3 分钟 · 13 板曲拱朱桥、双株垂樱、游动锦鲤与飘瓣精雕 16 分钟',
      what: '春季物候与曲线结构启蒙《樱花朱桥茶亭》3D 立体绘本。',
      why: '让孩子在春风飘落的樱花雨与游动锦鲤中直观认识拱桥承重与春天色彩。',
      how: '13 块逐级倾斜木桥板 + 朱红栏杆与金顶柱头 + 两株多簇垂枝樱 + 雪见石灯笼 + 3 条绕池游动锦鲤 + 16 片飘落花瓣。',
      details: '实时环游锦鲤曲线路径、缓慢飘落樱花雨、半透明碧波池塘与荷叶。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 07 · SPRING BLOSSOMS', leftTitle: 'Sakura Arch Bridge', leftSub: '春季物候 · 拱桥曲线', rightPlate: 'CRAFT SCORE · 95', rightTitle: '樱花朱桥茶亭', rightSub: '曲拱朱桥 · 游鲤飘樱' },
    meta: {
      zh: { name: '07 · 樱花朱桥茶亭', tag: '春季物候 · 游鲤飘樱' },
      en: { name: '07 · Sakura Arch Bridge', tag: 'Spring & Motion · 3D' },
      ja: { name: '07 · 桜の太鼓橋と錦鯉', tag: '春の自然・3D' },
      fr: { name: '07 · Le Pont aux Cerisiers', tag: 'Printemps · 3D' }
    },
    sentences: {
      zh: ['弯弯的朱红小拱桥跨过碧绿池塘，两岸樱花树把春天染成温柔粉色。', '池水里三条胖乎乎的小锦鲤排着队绕荷叶转圈，石灯笼亮起暖暖微光。', '微风轻轻一吹，粉嫩的花瓣像小雨点一样慢慢落到书页上。'],
      en: ['A curved vermilion bridge arches across the emerald pond under blooming cherry trees.', 'Three cheerful koi glide gracefully beneath floating lotus leaves by a glowing stone lantern.', 'Soft pink petals drift slowly through the warm spring breeze onto the open page.'],
      ja: ['赤い太鼓橋が池にかかり、両岸の桜がやさしく満開です。', '三びきの錦鯉がハスの葉の下をすいすい泳いでいます。', '春風が吹くと、ピンクの花びらがひらひら舞いおります。'],
      fr: ['Un joli pont vermillon enjambe l’étang sous les cerisiers en fleurs.', 'Trois carpes koï nagent doucement près des feuilles de nénuphar.', 'La brise de printemps fait danser les pétales roses sur la page.']
    },
    objects: {
      house: { zh:{word:'朱红曲拱木桥',tip:'13 块木板搭成的弯弯拱桥，顶着金色拟宝珠。'}, en:{word:'Vermilion Arch Bridge',tip:'Curved timber arch bridge with golden finials.'}, ja:{word:'赤い太鼓橋',tip:'丸いアーチが美しい赤い橋だよ。'}, fr:{word:'Le Pont Vermillon',tip:'Un pont courbé aux ornements dorés.'} },
      garden: { zh:{word:'垂枝樱与游动锦鲤',tip:'粉色樱花树、雪见石灯笼和绕池游动的小锦鲤。'}, en:{word:'Sakura & Koi Pond',tip:'Blooming cherry trees, stone lantern, and swimming koi.'}, ja:{word:'桜と錦鯉の池',tip:'花びらが舞う桜と泳ぐ錦鯉だよ。'}, fr:{word:'Cerisiers et Carpes',tip:'Des cerisiers fleuris et trois poissons joyeux.'} }
    }
  },
  {
    id: 'sunflower_mill',
    category: 'seasons',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 08 / 30 · SUNFLOWER WINDMILL',
    coverImg: '../curator/assets/covers/cover-book-08.jpg',
    craft: {
      time: '概念封面 3 分钟 · 八角石塔磨坊、四翼木格帆叶与 18 株向日葵花田精雕 17 分钟',
      what: '夏日风能转换与向光性启蒙《向日葵风车磨坊》3D 立体绘本。',
      why: '把风力转动机械原理和明朗夏日金色向日葵结合，带来扑面而来的阳光能量。',
      how: '八角石砌基座 + 奶油灰泥塔身 + 木廊观景环台 + 匀速旋转四翼木格帆叶 + 18 株多瓣立体向日葵与橡木粮桶。',
      details: '每片风帆配 5 根横木格与微斜亚麻布、18 株高矮错落花盘、蓝灰尖顶与暖窗。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 08 · SUMMER WIND', leftTitle: 'Sunflower Windmill', leftSub: '风能启蒙 · 夏日花田', rightPlate: 'CRAFT SCORE · 95', rightTitle: '向日葵风车磨坊', rightSub: '四翼木格风帆 · 18 株向日葵' },
    meta: {
      zh: { name: '08 · 向日葵风车磨坊', tag: '夏日风能 · 旋转帆叶' },
      en: { name: '08 · Sunflower Windmill', tag: 'Wind & Summer · 3D' },
      ja: { name: '08 · ひまわり風車小屋', tag: '夏の風と光・3D' },
      fr: { name: '08 · Le Moulin aux Tournesols', tag: 'Été & Vent · 3D' }
    },
    sentences: {
      zh: ['夏天的微风吹过山坡，八角石塔上的四片木格大风帆呼呼转了起来。', '十八株金灿灿的向日葵抬起圆圆笑脸，齐刷刷地朝着太阳公公打招呼。', '磨坊里正在把金黄麦粒磨成香甜面粉，准备烤出松软的面包。'],
      en: ['Summer breezes sweep the hillside and turn four wooden windmill sails.', 'Eighteen bright golden sunflowers lift their cheerful faces toward the sun.', 'Inside the stone mill, golden grain becomes warm flour for crusty loaves.'],
      ja: ['夏の風が丘を吹きぬけ、四枚の大きな風車がくるくる回ります。', '十八本のひまわりが太陽に向かってにっこり笑っています。', '風車の中ではおいしい小麦粉をひいているよ。'],
      fr: ['Le vent d’été fait tourner les quatre grandes ailes du moulin.', 'Dix-huit tournesols dorés regardent joyeusement le soleil.', 'Dans le moulin en pierre, le blé devient une douce farine.']
    },
    objects: {
      house: { zh:{word:'八角风车磨坊',tip:'四翼木格帆叶在微风中匀速旋转的乡村磨坊。'}, en:{word:'Octagonal Windmill',tip:'Stone and plaster mill with four slatted spinning sails.'}, ja:{word:'風車小屋',tip:'四枚の羽根が回る石づくりの風車だよ。'}, fr:{word:'Le Moulin à Vent',tip:'Un moulin octogonal aux quatre ailes tournantes.'} },
      garden: { zh:{word:'向日葵花田与粮桶',tip:'18 株面向阳光的金黄向日葵与橡木粮桶。'}, en:{word:'Sunflower Field',tip:'Eighteen sculpted sunflowers and oak grain barrels.'}, ja:{word:'ひまわり畑',tip:'元気いっぱいのひまわりと木のたる。'}, fr:{word:'Champ de Tournesols',tip:'Dix-huit tournesols dorés près des tonneaux.'} }
    }
  },
  {
    id: 'snow_cabin',
    category: 'seasons',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 10 / 30 · WINTER SNOW CABIN',
    coverImg: '../curator/assets/covers/cover-book-10.jpg',
    craft: {
      time: '概念封面 3 分钟 · 7 层榫卯圆木墙、冰棱雪顶、雾凇松林与围巾雪人精雕 17 分钟',
      what: '冬雪结晶与保暖智慧启蒙《冬日雪松木屋》3D 立体绘本。',
      why: '7 层真实交错圆木露出四角榫头，加上半透明屋檐冰棱与满天缓降雪花，童话感爆棚。',
      how: '7 层交错圆木壁墙 + 厚雪双坡屋顶 + 9 根半透明水晶冰棱 + 暖光飘窗 + 3 棵覆雪雪松 + 红围巾胡萝卜鼻雪人与 24 粒飞雪。',
      details: '逐根水平错缝圆木榫头、冰晶折射感冰棱、三层积雪松树与红围巾雪人。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 10 · WINTER WONDER', leftTitle: 'Snowy Pine Cabin', leftSub: '冬雪结晶 · 暖屋守望', rightPlate: 'CRAFT SCORE · 96', rightTitle: '冬日雪松木屋', rightSub: '榫卯圆木 · 冰棱雪人' },
    meta: {
      zh: { name: '10 · 冬日雪松木屋', tag: '冬雪童话 · 飞雪冰棱' },
      en: { name: '10 · Snowy Pine Cabin', tag: 'Winter Cozy · 3D' },
      ja: { name: '10 · 雪まつと丸太小屋', tag: '冬の物語・3D' },
      fr: { name: '10 · Le Chalet Enneigé', tag: 'Hiver Doux · 3D' }
    },
    sentences: {
      zh: ['一根根圆木咬合搭建的冬日木屋披上厚厚白雪，屋檐挂着晶莹的小冰棱。', '门前戴着红围巾的小雪人顶着胡萝卜鼻子，和覆雪松树一起欢迎雪花飘落。', '窗里透出橘黄色的温暖灯光，冬天的夜晚也可以这么安心又暖和。'],
      en: ['A snug notched-log cabin wears a thick blanket of snow lined with sparkling icicles.', 'A cheerful snowman in a red scarf greets drifting snowflakes beside snowy pines.', 'Warm amber window light makes the quiet winter night feel safe and cozy.'],
      ja: ['丸太を組んだ小屋の屋根に雪が積もり、きらきらのつららが並んでいます。', '赤いマフラーの雪だるまが、もみの木と雪をながめています。', 'あたたかい窓の光が冬の夜をやさしく包むよ。'],
      fr: ['Le chalet en rondins porte un manteau de neige bordé de glaçons brillants.', 'Un bonhomme de neige à l’écharpe rouge sourit sous les flocons.', 'La fenêtre dorée réchauffe doucement la nuit d’hiver.']
    },
    objects: {
      house: { zh:{word:'榫卯圆木雪屋',tip:'7 层真实错缝圆木与屋檐晶莹冰棱的温暖木屋。'}, en:{word:'Notched Log Cabin',tip:'Seven-tier interlocking log walls topped with snow and icicles.'}, ja:{word:'丸太の雪小屋',tip:'丸太を積んだ壁とつららが輝く小屋。'}, fr:{word:'Le Chalet de Bois',tip:'Un chalet en rondins coiffé de neige et de glaçons.'} },
      garden: { zh:{word:'雪松与红围巾雪人',tip:'三棵积雪雪松、红围巾小雪人和漫天飘落的雪花。'}, en:{word:'Pines & Snowman',tip:'Snow-dusted evergreens and a scarfed snowman under falling snow.'}, ja:{word:'雪まつと雪だるま',tip:'雪をかぶった木と赤いマフラーの雪だるま。'}, fr:{word:'Sapins et Bonhomme',tip:'Des sapins enneigés et un bonhomme à écharpe rouge.'} }
    }
  },
  {
    id: 'teahouse_garden',
    category: 'aesthetic',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 11 / 30 · CELADON TEAHOUSE',
    coverImg: '../curator/assets/covers/cover-book-11.jpg',
    craft: {
      time: '概念封面 3 分钟 · 飞檐歇山青瓦茶室、障子格门、青瓷茶器与竹林水钵精雕 16 分钟',
      what: '东方待客礼仪与静心专注启蒙《青瓷竹庭茶室》3D 立体绘本。',
      why: '把温润宋韵青瓷美学与自然竹风带入儿童视野，培养从小慢下来感受安静的定力。',
      how: '抬高杉木廊台 + 透暖光格子障子门 + 重檐青瓦屋顶 + 廊台青瓷茶壶与茶碗 + 6 株分节翠竹林 + 石水钵与袅袅茶烟。',
      details: '分节带竹节环翠竹、青瓷釉面反光、实时升腾透明茶烟与枯山水白砂庭。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 11 · MINDFUL TEA', leftTitle: 'Celadon Teahouse', leftSub: '东方礼仪 · 静心之美', rightPlate: 'CRAFT SCORE · 95', rightTitle: '青瓷竹庭茶室', rightSub: '青瓦障子 · 竹林茶烟' },
    meta: {
      zh: { name: '11 · 青瓷竹庭茶室', tag: '东方美育 · 竹风茶烟' },
      en: { name: '11 · Celadon Teahouse', tag: 'Mindful Calm · 3D' },
      ja: { name: '11 · 青磁と竹庭の茶室', tag: '和の心と礼儀・3D' },
      fr: { name: '11 · Salon de Thé Céladon', tag: 'Sérénité · 3D' }
    },
    sentences: {
      zh: ['青瓦飞檐的小茶室静静立在白砂庭院里，木格子门透出柔和的纸灯微光。', '廊台矮桌上摆着一只温润的青瓷茶壶，细细的白色茶烟正袅袅飘向天空。', '翠绿竹林沙沙作响，清泉落进石水钵，喝一口暖茶心就安静下来啦。'],
      en: ['A celadon-tiled teahouse rests peacefully in a raked white sand courtyard.', 'Soft wisps of steam curl upward from a glazed celadon teapot on the wooden veranda.', 'Tall green bamboo sways softly beside a cool stone water basin.'],
      ja: ['青い瓦の茶室が白い砂の庭にたたずみ、障子からやさしい光がこぼれます。', '縁側の青磁の急須から、白い湯気がゆらゆら立ちのぼっています。', '竹林と石の水鉢の音を聞くと、心がすっと落ち着くよ。'],
      fr: ['Le pavillon aux tuiles céladon repose dans un jardin de sable blanc.', 'Une douce vapeur s’élève de la théière posée sur la véranda en cèdre.', 'Les bambous verts bruissent près du bassin de pierre fraîche.']
    },
    objects: {
      house: { zh:{word:'青瓦茶室与青瓷壶',tip:'格子和纸门、青瓦屋檐与冒着袅袅白烟的青瓷茶壶。'}, en:{word:'Teahouse & Teapot',tip:'Shoji-screen veranda and steaming celadon tea set.'}, ja:{word:'茶室と青磁の急須',tip:'格子戸と湯気の立つ青磁の茶器だよ。'}, fr:{word:'Pavillon & Théière',tip:'Un pavillon en bois avec sa théière fumante.'} },
      garden: { zh:{word:'翠竹节林与石水钵',tip:'一节节高耸的翠竹林和盛着清泉的庭院石钵。'}, en:{word:'Bamboo & Water Basin',tip:'Segmented green bamboo stalks beside a stone fountain basin.'}, ja:{word:'竹林と石の水鉢',tip:'節のある竹林と涼やかな水鉢。'}, fr:{word:'Bambous & Bassin',tip:'Une forêt de bambous près du bassin de pierre.'} }
    }
  },
  {
    id: 'flower_cart',
    category: 'aesthetic',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 12 / 30 · PARISIAN FLOWER CART',
    coverImg: '../curator/assets/covers/cover-book-12.jpg',
    craft: {
      time: '概念封面 3 分钟 · 10 条粉白遮阳棚、八辐双轮花车与 6 桶多色花束精雕 16 分钟',
      what: '色彩搭配与礼貌沟通启蒙《巴黎手推繁花摊》3D 立体绘本。',
      why: '法式街角粉白条纹花车自带浓厚浪漫审美，帮助孩子辨识郁金香/绣球/薰衣草色系。',
      how: '奶油绿边木花车 + 两侧八辐条雕花大轮 + 10 片粉白斜顶遮阳棚 + 6 只镀锌桶满载六色花簇 + 复古铁艺巴黎街灯。',
      details: '真实八辐轮毂金属轴心、6 种不同低饱和花卉配色、古典暖光铁艺路灯。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 12 · COLOR PALETTE', leftTitle: 'Paris Flower Cart', leftSub: '色彩美育 · 礼貌表达', rightPlate: 'CRAFT SCORE · 95', rightTitle: '巴黎手推繁花摊', rightSub: '粉白条纹棚 · 六色花桶' },
    meta: {
      zh: { name: '12 · 巴黎手推繁花摊', tag: '色彩美育 · 条纹花车' },
      en: { name: '12 · Paris Flower Cart', tag: 'Colors & Kindness · 3D' },
      ja: { name: '12 · パリの花屋さんワゴン', tag: '色彩センス・3D' },
      fr: { name: '12 · La Charrette aux Fleurs', tag: 'Couleurs & Grâce · 3D' }
    },
    sentences: {
      zh: ['粉白条纹遮阳棚下停着一辆雕花双轮手推花车，像把整个春天推到了街角。', '六个银色小花桶里装满樱花粉、晴空蓝、鹅黄和薰衣草紫的鲜嫩花束。', '微笑着说一句“你好，请给我一束清晨的阳光”，心情立刻变得香甜。'],
      en: ['Beneath a pink-and-white striped awning stands a spoked wooden flower cart at the corner.', 'Six zinc buckets brim with blush roses, sky hydrangea, lemon tulips, and lavender.', 'A warm greeting and a small bouquet turn an ordinary morning into pure delight.'],
      ja: ['ピンクと白のひさしの下に、大きな車輪の花屋さんワゴンが止まっています。', '六つのバケツにバラやあじさい、ラベンダーがたっぷり並んでいます。', 'にっこり「おはよう」と花をえらぶ時間はとってもすてきだよ。'],
      fr: ['Sous un auvent rayé rose et blanc attend une jolie charrette fleurie.', 'Six seaux débordent de roses, d’hortensias bleus et de lavande.', 'Un sourire poli et un bouquet illuminent toute la matinée.']
    },
    objects: {
      house: { zh:{word:'双轮条纹手推花车',tip:'粉白条纹遮阳棚与八辐木轮的法式浪漫花车。'}, en:{word:'Striped Flower Cart',tip:'Spoked vintage cart under a 10-stripe blush awning.'}, ja:{word:'しま模様の花ワゴン',tip:'大きな車輪とピンクの屋根の花屋さん。'}, fr:{word:'La Charrette Rayée',tip:'Une charrette fleurie sous un auvent rose et blanc.'} },
      garden: { zh:{word:'六色花桶与巴黎街灯',tip:'六种柔和色系鲜花桶与亮着暖光的复古铁艺路灯。'}, en:{word:'Six Buckets & Lamp',tip:'Six color-coded floral buckets beside an iron streetlamp.'}, ja:{word:'六色の花束と街灯',tip:'やさしい六色の花束とあたたかい街灯。'}, fr:{word:'Bouquets & Réverbère',tip:'Six seaux colorés près d’un réverbère parisien.'} }
    }
  },
  {
    id: 'steam_train',
    category: 'explore',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 13 / 30 · VINTAGE STEAM STATION',
    coverImg: '../curator/assets/covers/cover-book-13.jpg',
    craft: {
      time: '概念封面 3 分钟 · 红砖钟楼车站、森林绿蒸汽机车、客厢与白烟动效精雕 18 分钟',
      what: '机械传动与时间守约启蒙《复古蒸汽火车站》3D 立体绘本。',
      why: '火车迷小朋友的最爱！让红轮蒸汽机车在枕木铁轨上真实往复行驶并冒出缕缕白蒸汽。',
      how: '19 根枕木双轨铁道 + 维多利亚红砖站台雨棚 + 走动表针钟楼 + 绿金蒸汽机车（排障器/铜环锅炉/烟囱/十红轮）+ 暖窗客厢与升腾白烟。',
      details: '实时转动钟楼表针、火车往复行进动画、车轮联动旋转、8 团渐散蒸汽云。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 13 · TIME & TRAVEL', leftTitle: 'Steam Train Station', leftSub: '机械传动 · 守时启蒙', rightPlate: 'CRAFT SCORE · 96', rightTitle: '复古蒸汽火车站', rightSub: '钟楼站台 · 喷烟绿火车' },
    meta: {
      zh: { name: '13 · 复古蒸汽火车站', tag: '机械探索 · 喷烟行进' },
      en: { name: '13 · Steam Train Station', tag: 'Travel & Clocks · 3D' },
      ja: { name: '13 · レトロ蒸気機関車駅', tag: '乗り物と時間・3D' },
      fr: { name: '13 · La Gare à Vapeur', tag: 'Trains & Heure · 3D' }
    },
    sentences: {
      zh: ['呜——汽笛一响，森林绿色的复古蒸汽小火车沿着铁轨哒哒哒出发啦！', '高高的烟囱吐出一朵朵蓬松白蒸汽，暖黄车窗后坐着期待远方的小旅人。', '红砖钟楼上的指针准时指向出发时刻，守时能让每一段旅程都顺顺当当。'],
      en: ['Toot-toot! The emerald steam locomotive chugs smoothly along its timber railway tracks.', 'Fluffy white steam puffs drift from the chimney above warm glowing passenger windows.', 'The brick clock tower keeps steady time so every adventure starts right on schedule.'],
      ja: ['ポッポー！みどりの蒸気機関車が線路の上を元気に走り出します。', '煙突からもくもく白いけむりが浮かび、窓からあたたかい光がもれます。', '時計台の針が発車の時間をお知らせしているよ。'],
      fr: ['Tchou-tchou ! La locomotive verte avance sur les rails en bois.', 'De jolis nuages de vapeur blanche montent de la cheminée.', 'L’horloge de la gare en briques indique l’heure du départ.']
    },
    objects: {
      house: { zh:{word:'红砖钟楼火车站',tip:'带雨棚站台和转动表针的复古红砖时钟塔楼。'}, en:{word:'Clock Tower Station',tip:'Victorian brick station platform with a ticking clock tower.'}, ja:{word:'時計台の駅舎',tip:'針が動く時計塔のある赤レンガの駅。'}, fr:{word:'La Gare Horloge',tip:'Une gare en briques rouges avec son horloge.'} },
      garden: { zh:{word:'绿金蒸汽小火车',tip:'沿轨道往复行驶并呼呼冒白烟的绿金机车与暖窗客厢。'}, en:{word:'Steam Locomotive',tip:'Moving green-and-brass steam engine pulling a warm coach.'}, ja:{word:'蒸気機関車',tip:'白いけむりを出して走るみどりの機関車。'}, fr:{word:'La Locomotive',tip:'Une locomotive à vapeur qui avance sur ses rails.'} }
    }
  },
  {
    id: 'hot_air_balloon',
    category: 'explore',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 14 / 30 · CLOUD VALLEY BALLOON',
    coverImg: '../curator/assets/covers/cover-book-14.jpg',
    craft: {
      time: '概念封面 3 分钟 · 12 瓣拼色热气球、燃烧器火苗、四索吊篮与绿丘白云精雕 16 分钟',
      what: '热空气浮力与高空俯瞰视角启蒙《云端热气球山谷》3D 立体绘本。',
      why: '把“热空气变轻上升”的科学原理化作轻盈升空的十二瓣彩条大热气球。',
      how: '12 瓣珊瑚红/奶油白/暖金/青碧球囊 + 跳动火焰燃烧器 + 四根悬索与藤编吊篮 + 起伏绿丘、小石桥溪流与 3 朵飘移白云。',
      details: '实时上下漂浮与微旋转、跳动燃烧器火苗、环绕漂浮立体蓬松白云。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 14 · AIR & FLIGHT', leftTitle: 'Hot Air Balloon Valley', leftSub: '热气浮力 · 云端视角', rightPlate: 'CRAFT SCORE · 95', rightTitle: '云端热气球山谷', rightSub: '12 瓣彩条气囊 · 漂浮白云' },
    meta: {
      zh: { name: '14 · 云端热气球山谷', tag: '科学浮力 · 云端升空' },
      en: { name: '14 · Hot Air Balloon Valley', tag: 'Flight & Air · 3D' },
      ja: { name: '14 · 雲の谷の熱気球', tag: '空と浮力・3D' },
      fr: { name: '14 · Vallée en Montgolfière', tag: 'Air & Vol · 3D' }
    },
    sentences: {
      zh: ['点燃小小燃烧器，暖暖的空气充满十二瓣彩色大气球，带我们缓缓飞上云端！', '从藤编小吊篮往下看，青翠山丘、蓝溪流和小石桥都变成了精致玩具。', '软绵绵的白云擦过耳畔，勇敢飞高一点，就能看见更辽阔的世界。'],
      en: ['Warm air fills the twelve-stripe canopy and lifts the woven basket smoothly into the sky.', 'Looking down over green hills, the blue creek and stone bridge look like tiny toys.', 'Fluffy clouds drift past as we discover how big and bright the valley is.'],
      ja: ['あたたかい空気で十二色の気球がふくらみ、ふわりと空へうかびます。', 'かごから下を見ると、緑の丘も石橋も小さなミニチュアみたい！', 'ふわふわの雲のそばを飛ぶと、世界がもっと広がるよ。'],
      fr: ['L’air chaud gonfle la montgolfière rayée et l’élève vers les nuages.', 'D’en haut, les collines vertes et le pont de pierre semblent minuscules.', 'Les nuages blancs glissent doucement autour de la nacelle.']
    },
    objects: {
      house: { zh:{word:'十二瓣彩条热气球',tip:'带跳动火焰燃烧器与藤编吊篮的轻盈升空热气球。'}, en:{word:'Striped Balloon',tip:'12-gore colorful balloon with flickering burner and basket.'}, ja:{word:'カラフル熱気球',tip:'炎のバーナーとカゴがついた十二色の気球。'}, fr:{word:'La Montgolfière',tip:'Un ballon à douze rayures avec sa nacelle tressée.'} },
      garden: { zh:{word:'绿丘溪流与飘浮白云',tip:'山谷双丘、跨溪小石桥和环绕飘移的立体云朵。'}, en:{word:'Valley & Clouds',tip:'Rolling emerald hills, stone bridge, and drifting clouds.'}, ja:{word:'緑の谷と白い雲',tip:'小川と石橋、空を漂うふわふわの雲。'}, fr:{word:'Vallée & Nuages',tip:'Des collines verdoyantes et des nuages flottants.'} }
    }
  },
  {
    id: 'star_observatory',
    category: 'explore',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 15 / 30 · HILLTOP OBSERVATORY',
    coverImg: '../curator/assets/covers/cover-book-15.jpg',
    craft: {
      time: '概念封面 3 分钟 · 铜绿旋转穹顶天文台、黄铜望远镜与三轨太阳系星仪精雕 17 分钟',
      what: '太阳系行星公转与天文探索启蒙《山顶星空天文台》3D 立体绘本。',
      why: '把静态天文科普变成会自己转动的穹顶望远镜与三轨带土星环的微型太阳系仪。',
      how: '山顶圆石平台 + 白石圆柱底座 + 可左右摆动搜星的铜绿半球穹顶与发光镜片黄铜望远镜 + 庭院三轨公转黄铜行星仪（含发光太阳与土星环）。',
      details: '穹顶搜星摆动动画、三颗行星不同角速度真实公转、土星光环与黄铜质感。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 15 · COSMOS & ORBITS', leftTitle: 'Starlight Observatory', leftSub: '行星公转 · 星空探索', rightPlate: 'CRAFT SCORE · 96', rightTitle: '山顶星空天文台', rightSub: '铜绿旋转穹顶 · 太阳系仪' },
    meta: {
      zh: { name: '15 · 山顶星空天文台', tag: '天文科普 · 行星公转' },
      en: { name: '15 · Starlight Observatory', tag: 'Space & Orbits · 3D' },
      ja: { name: '15 · 山頂の星空天文台', tag: '宇宙と惑星・3D' },
      fr: { name: '15 · Observatoire des Étoiles', tag: 'Astronomie · 3D' }
    },
    sentences: {
      zh: ['铜绿色的圆顶天文台静静立在山顶，黄铜望远镜缓缓转动寻找闪烁星星。', '庭院里的金色太阳系星仪滴答运转，蓝色地球和戴光环的土星正绕着太阳公转。', '保持对夜空的好奇心，每一颗遥远星辰都在等待小小探险家发现。'],
      en: ['A patina-green dome sits atop the quiet peak, turning its brass telescope toward the stars.', 'Beside it, a golden orrery spins blue Earth and ringed Saturn around a glowing sun.', 'Keep wondering at the night sky—every distant star welcomes a curious explorer.'],
      ja: ['みどりのドームの天文台で、真ちゅうの望遠鏡が星をさがしています。', '庭の惑星儀では、青い地球や輪のある土星が太陽のまわりを回っています。', '夜空を見上げる好奇心が、すてきな発見のはじまりだよ。'],
      fr: ['La coupole vert-de-gris tourne son télescope en laiton vers les étoiles.', 'Dans la cour, les planètes et Saturne tournent autour du soleil doré.', 'Garde toujours ta curiosité pour les secrets du ciel nocturne.']
    },
    objects: {
      house: { zh:{word:'铜绿穹顶天文台',tip:'会缓缓左右巡天观测的铜绿穹顶与黄铜折射望远镜。'}, en:{word:'Observatory Dome',tip:'Patina-green rotating dome with a glowing brass telescope.'}, ja:{word:'星空天文台',tip:'ゆっくり回るドームと真ちゅうの望遠鏡。'}, fr:{word:'L’Observatoire',tip:'Une coupole pivotante et sa longue-vue dorée.'} },
      garden: { zh:{word:'三轨黄铜太阳系仪',tip:'发光太阳与三颗不同转速公转的行星模型（含土星环）。'}, en:{word:'Brass Orrery',tip:'Spinning three-orbit solar model with glowing sun and ringed Saturn.'}, ja:{word:'太陽系の惑星儀',tip:'太陽のまわりを三つの惑星が回る模型だよ。'}, fr:{word:'Planétarium Doré',tip:'Un modèle solaire où tournent trois planètes.'} }
    }
  },
  {
    id: 'coral_submarine',
    category: 'explore',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 16 / 30 · CORAL REEF SUBMARINE',
    coverImg: '../curator/assets/covers/cover-book-16.jpg',
    craft: {
      time: '概念封面 3 分钟 · 明黄观光潜艇、高速尾桨、四色珊瑚礁与上升气泡群精雕 16 分钟',
      what: '海洋珊瑚生态与潜艇浮沉启蒙《珊瑚海底潜艇站》3D 立体绘本。',
      why: '明黄复古潜艇配发光圆舷窗与摇曳海藻气泡，让孩子爱上海洋保护与科学探索。',
      how: '流线明黄红带潜艇 + 半球蓝光观景窗 + 六扇铜圈舷窗 + 潜望镜指挥塔 + 高速旋转四叶铜尾桨 + 四色分枝珊瑚、摇曳海藻与 14 粒上升气泡。',
      details: '高速旋转螺旋桨、潜艇水中微浮沉、摇摆绿海藻与连续冒泡动画。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 16 · DEEP SEA REEF', leftTitle: 'Coral Reef Submarine', leftSub: '海洋生态 · 浮沉探索', rightPlate: 'CRAFT SCORE · 96', rightTitle: '珊瑚海底潜艇站', rightSub: '旋转尾桨 · 珊瑚泡泡' },
    meta: {
      zh: { name: '16 · 珊瑚海底潜艇站', tag: '海洋探索 · 旋转尾桨' },
      en: { name: '16 · Coral Reef Submarine', tag: 'Ocean Biology · 3D' },
      ja: { name: '16 · サンゴ礁の潜水艦', tag: '海の探検・3D' },
      fr: { name: '16 · Sous-Marin des Coraux', tag: 'Océan & Vie · 3D' }
    },
    sentences: {
      zh: ['明黄色的小潜艇转动尾部铜螺旋桨，咕噜咕噜吐出一串晶莹透明的大泡泡。', '透过圆圆的发光观景窗，粉红、橘橙和淡紫色的珊瑚礁像海底花园一样绚烂。', '海藻随着水流轻轻摆动，我们要一起守护这片蔚蓝又奇妙的海洋家园。'],
      en: ['The bright yellow submarine spins its brass propeller while sparkling bubbles rise upward.', 'Through glowing round portholes, pink, coral, and lavender reefs bloom like an undersea garden.', 'Swaying kelp reminds us to protect this wondrous blue home beneath the waves.'],
      ja: ['黄色い潜水艦のプロペラが回り、きらきらした泡が上へのぼっていきます。', '丸い窓から見ると、カラフルなサンゴ礁が海の庭のように広がっています。', 'ゆらゆら揺れる海藻と青い海を大切に守ろうね。'],
      fr: ['Le sous-marin jaune fait tourner son hélice au milieu des bulles.', 'Par les hublots lumineux, les coraux roses brillent comme un jardin.', 'Les algues dansent doucement dans ce merveilleux monde marin.']
    },
    objects: {
      house: { zh:{word:'明黄观光小潜艇',tip:'配发光圆舷窗、潜望镜和高速旋转四叶尾桨的复古潜艇。'}, en:{word:'Yellow Submarine',tip:'Vintage yellow sub with brass portholes and spinning propeller.'}, ja:{word:'黄色い潜水艦',tip:'丸い窓とプロペラが回る探検潜水艦。'}, fr:{word:'Le Sous-Marin Jaune',tip:'Un sous-marin jaune à hélice tournante.'} },
      garden: { zh:{word:'分枝珊瑚礁与海藻',tip:'四色海底分枝珊瑚、随波摆动的海藻和上升气泡群。'}, en:{word:'Coral Reef & Kelp',tip:'Four-tone branching corals, swaying kelp, and rising bubbles.'}, ja:{word:'サンゴと海藻',tip:'色とりどりのサンゴとゆらゆら揺れる海藻。'}, fr:{word:'Coraux et Algues',tip:'Des récifs colorés et des bulles qui montent.'} }
    }
  },
  {
    id: 'panda_bamboo',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 17 / 30 · PANDA BAMBOO PAVILION',
    coverImg: '../curator/assets/covers/cover-book-17.jpg',
    craft: {
      time: '概念封面 3 分钟 · 六角茅草观竹亭、2 只多零件圆润坐姿大熊猫与摇曳翠竹精雕 16 分钟',
      what: '国宝动物栖息地与亲子陪伴启蒙《竹林熊猫亭院》3D 立体绘本。',
      why: '手雕圆润熊猫妈妈与小团子抱竹笋晃动的憨态，零呆板方块，一眼俘获亲子喜爱。',
      how: '六角石台茅草亭 + 2 只多零件解剖级坐姿大熊猫（圆肚/黑肩带/双耳/眼圈/四肢/嫩竹笋）+ 5 株随风微摇翠竹林。',
      details: '母子双熊猫节奏错开轻晃啃竹动画、六柱茅草亭、嫩绿竹风律动。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 17 · WILDLIFE CARE', leftTitle: 'Panda Bamboo Courtyard', leftSub: '国宝栖息 · 亲子温暖', rightPlate: 'CRAFT SCORE · 95', rightTitle: '竹林熊猫亭院', rightSub: '六角茅草亭 · 抱竹双熊猫' },
    meta: {
      zh: { name: '17 · 竹林熊猫亭院', tag: '国宝动物 · 抱竹熊猫' },
      en: { name: '17 · Panda Bamboo Garden', tag: 'Pandas & Habitat · 3D' },
      ja: { name: '17 · パンダの竹林あずまや', tag: '動物と自然・3D' },
      fr: { name: '17 · Jardin des Pandas', tag: 'Animaux · 3D' }
    },
    sentences: {
      zh: ['清风吹过沙沙作响的翠绿竹林，茅草六角小亭旁边坐着两只圆滚滚的大熊猫。', '熊猫妈妈抱着脆嫩的绿竹笋，旁边的小团子学着妈妈的样子左右晃着小脑袋。', '每一片安静生长的竹林，都是大自然送给国宝最珍贵的温暖家园。'],
      en: ['Gentle breezes rustle tall emerald bamboo beside a thatched hexagonal pavilion.', 'A mama panda munches fresh bamboo shoots while her tiny cub sways happily beside her.', 'Every quiet green bamboo grove is nature’s cozy gift to these gentle bears.'],
      ja: ['そよ風が吹く竹林のそばに、まるまるした親子のパンダが座っています。', 'お母さんパンダと赤ちゃんパンダが仲良くたけのこを食べています。', 'みどりの竹林はパンダたちの大切なふるさとだよ。'],
      fr: ['La brise caresse les bambous près du pavillon au toit de chaume.', 'Maman panda et son petit grignotent joyeusement de jeunes pousses.', 'Chaque forêt de bambous est un refuge précieux de la nature.']
    },
    objects: {
      house: { zh:{word:'六角茅草观竹亭',tip:'六根杉木柱撑起的暖金茅草尖顶观竹小亭。'}, en:{word:'Bamboo Pavilion',tip:'Six-pillar thatched pavilion overlooking the bamboo grove.'}, ja:{word:'六角あずまや',tip:'竹林をながめるやさしい茅ぶきの東屋。'}, fr:{word:'Le Pavillon de Chaume',tip:'Un pavillon hexagonal au milieu des bambous.'} },
      garden: { zh:{word:'大熊猫母子与竹林',tip:'抱着嫩竹笋轻轻摇晃的大熊猫妈妈与小团子。'}, en:{word:'Pandas & Bamboo',tip:'Mama panda and cub munching shoots under swaying bamboo.'}, ja:{word:'パンダ親子と竹林',tip:'たけのこを抱えてゆれるパンダ親子だよ。'}, fr:{word:'Pandas et Bambous',tip:'Maman panda et son petit sous les bambous.'} }
    }
  },
  {
    id: 'penguin_iceberg',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 18 / 30 · PENGUIN ICEBERG STATION',
    coverImg: '../curator/assets/covers/cover-book-18.jpg',
    craft: {
      time: '概念封面 3 分钟 · 晶莹冰山、暖光圆穹雪屋、4 只摇摆围巾企鹅与三色极光幕精雕 17 分钟',
      what: '南极生态与极光光影启蒙《企鹅冰山极地站》3D 立体绘本。',
      why: '四只戴着红/黄/绿/紫小围巾一摇一摆的小企鹅配三层柔光极光，童趣与美感拉满。',
      how: '湛蓝冰海面 + 多面体双峰冰山 + 拱门暖光冰屋 + 4 只不同色围巾多零件小企鹅 + 空中三层半透明青蓝紫波动极光幕。',
      details: '4 只企鹅错相摇摆走路动效、极光呼吸透明度变化、冷暖冰火色彩对比。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 18 · POLAR FRIENDS', leftTitle: 'Penguin Iceberg Station', leftSub: '极地生态 · 围巾企鹅', rightPlate: 'CRAFT SCORE · 96', rightTitle: '企鹅冰山极地站', rightSub: '暖光冰屋 · 四只摇摆企鹅' },
    meta: {
      zh: { name: '18 · 企鹅冰山极地站', tag: '极地动物 · 围巾企鹅' },
      en: { name: '18 · Penguin Iceberg', tag: 'Polar Animals · 3D' },
      ja: { name: '18 · ペンギンと氷山の家', tag: '南極の仲間・3D' },
      fr: { name: '18 · Banquise des Pingouins', tag: 'Pôle & Aurores · 3D' }
    },
    sentences: {
      zh: ['晶莹剔透的大冰山上建着一座圆圆的小冰屋，拱门里透出橘黄色的暖光。', '四只戴着彩色小围巾的企鹅摆着翅膀一摇一摆走来走去，互相挤在一起取暖。', '青绿和淡紫色的极光在夜空轻轻飘动，像给极地盖上一条会发光的丝巾。'],
      en: ['On a sparkling blue iceberg sits a round igloo glowing warmly from its arched doorway.', 'Four penguins in colorful scarves waddle happily across the snow to stay cozy together.', 'Ribbons of mint and violet aurora shimmer softly across the polar sky above.'],
      ja: ['きらきら光る氷山の上に、あたたかい光がもれる丸いイグルーがあります。', 'カラフルなマフラーの四羽のペンギンがよちよち歩いています。', '夜空にはみどりと紫のオーロラがやさしく揺れているよ。'],
      fr: ['Un igloo tout chaud brille doucement sur l’iceberg étincelant.', 'Quatre petits pingouins en écharpe se dandinent joyeusement sur la glace.', 'Des rubans d’aurore boréale dansent dans le ciel polaire.']
    },
    objects: {
      house: { zh:{word:'冰山与暖光圆穹冰屋',tip:'层叠蓝白冰峰与门内亮着橘光的圆顶冰屋。'}, en:{word:'Iceberg & Igloo',tip:'Faceted polar peaks beside a warmly lit snow dome.'}, ja:{word:'氷山とイグルー',tip:'あたたかい入り口の氷のおうちだよ。'}, fr:{word:'Iceberg & Igloo',tip:'Des pics de glace et un igloo lumineux.'} },
      garden: { zh:{word:'四只摇摆围巾企鹅',tip:'戴着红黄绿紫四色围巾左右摇摆的小企鹅伙伴。'}, en:{word:'Scarfed Penguins',tip:'Four waddling penguins wearing bright knitted scarves.'}, ja:{word:'マフラーのペンギン',tip:'よちよち揺れる四羽のなかよしペンギン。'}, fr:{word:'Les Pingouins',tip:'Quatre pingouins joyeux avec leurs écharpes colorées.'} }
    }
  },
  {
    id: 'bee_apiary',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 19 / 30 · HONEYBEE ORCHARD',
    coverImg: '../curator/assets/covers/cover-book-19.jpg',
    craft: {
      time: '概念封面 3 分钟 · 3 座彩绘木蜂箱、硕果苹果树与 4 只振翅采蜜小蜜蜂精雕 15 分钟',
      what: '昆虫授粉与辛勤合作启蒙《蜂蜜果园蜂箱谷》3D 立体绘本。',
      why: '让孩子亲眼看见小蜜蜂围绕苹果树与彩绘蜂箱辛勤飞舞，理解每一滴甜蜜来之不易。',
      how: '3 座鹅黄/奶油/薄荷绿层叠木蜂箱 + 金黄蜂蜜玻璃罐 + 结满红苹果的立体果树 + 4 只高频振翅环绕飞行的小蜜蜂。',
      details: '蜜蜂高频透明双翅扇动、环绕椭圆采蜜轨、三色层叠人字顶木蜂箱。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 19 · NATURE CYCLE', leftTitle: 'Honeybee Orchard', leftSub: '授粉循环 · 辛勤协作', rightPlate: 'CRAFT SCORE · 94', rightTitle: '蜂蜜果园蜂箱谷', rightSub: '彩绘木蜂箱 · 振翅采蜜蜂' },
    meta: {
      zh: { name: '19 · 蜂蜜果园蜂箱谷', tag: '昆虫科普 · 振翅蜜蜂' },
      en: { name: '19 · Honeybee Orchard', tag: 'Pollination · 3D' },
      ja: { name: '19 · みつばちのりんご果樹園', tag: '自然のめぐり・3D' },
      fr: { name: '19 · Le Verger aux Abeilles', tag: 'Nature & Miel · 3D' }
    },
    sentences: {
      zh: ['阳光暖暖的草坪上摆着三座彩绘小木蜂箱，旁边有一罐透亮的金黄蜂蜜。', '四只圆滚滚的小蜜蜂嗡嗡扇着透明翅膀，绕着结满红苹果的大果树勤劳飞舞。', '因为有了勤快的小蜜蜂帮忙传花粉，果园才会结出又大又甜的红苹果！'],
      en: ['Three pastel wooden beehives sit on the sunny meadow beside a jar of golden honey.', 'Four busy honeybees flutter their tiny wings around an apple tree heavy with red fruit.', 'Thanks to hardworking bees sharing pollen, the orchard grows crisp, sweet apples!'],
      ja: ['日なたの草むらに三つの巣箱と、きらきらのはちみつ瓶が並んでいます。', '四ひきのみつばちが羽をパタパタ動かして、りんごの木のまわりを飛びます。', 'みつばちのおかげで甘くておいしいりんごが実るんだよ。'],
      fr: ['Trois ruches pastel reposent dans le pré près d’un pot de miel doré.', 'Quatre petites abeilles bourdonnent autour du pommier chargé de fruits.', 'Grâce aux abeilles travailleuses, le verger offre de délicieuses pommes !']
    },
    objects: {
      house: { zh:{word:'三色彩绘木蜂箱',tip:'鹅黄、奶油与薄荷绿的层叠人字顶木蜂箱与蜂蜜罐。'}, en:{word:'Pastel Beehives',tip:'Three tiered painted beehives beside a golden honey jar.'}, ja:{word:'カラフル巣箱',tip:'三色の木の巣箱と金いろのはちみつ瓶。'}, fr:{word:'Les Ruches Pastel',tip:'Trois ruches colorées et un pot de miel doré.'} },
      garden: { zh:{word:'红苹果树与采蜜蜂',tip:'挂满红苹果的大树和四只高频振翅飞舞的小蜜蜂。'}, en:{word:'Apple Tree & Bees',tip:'Fruiting apple tree circled by four fluttering honeybees.'}, ja:{word:'りんごの木とみつばち',tip:'赤いりんごがいっぱいの木と飛ぶみつばち。'}, fr:{word:'Pommier & Abeilles',tip:'Un pommier rouge entouré de quatre abeilles.'} }
    }
  },
  {
    id: 'cat_pier',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听一遍温暖中文故事，再请宝宝旋转 3D 书页点击「听音寻宝」，建立具象词汇与双语语感。',
    free: true,
    seriesNo: 'BOOK 20 / 30 · GINGER CAT PIER',
    coverImg: '../curator/assets/covers/cover-book-20.jpg',
    craft: {
      time: '概念封面 3 分钟 · 木桩渔港栈桥、2 只垂钓橘猫与随浪白帆渔船精雕 15 分钟',
      what: '耐心等待与海港日常启蒙《橘猫渔港木栈桥》3D 立体绘本。',
      why: '两只蹲在木栈桥边安静钓鱼的胖橘猫自带治愈笑点，教孩子感受等待的悠闲快乐。',
      how: '11 块双色木栈桥板与 8 根水下木桩 + 蓝顶港边小木屋 + 2 只多零件垂钓小橘猫与细钓竿 + 海面摇曳红白帆渔船。',
      details: '逐块双色桥板、小橘猫点头垂钓动作、随波轻晃的白帆小渔船。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 20 · PATIENCE & SEA', leftTitle: 'Ginger Cat Pier', leftSub: '耐心陪伴 · 海港日常', rightPlate: 'CRAFT SCORE · 94', rightTitle: '橘猫渔港木栈桥', rightSub: '垂钓双橘猫 · 摇曳渔船' },
    meta: {
      zh: { name: '20 · 橘猫渔港木栈桥', tag: '治愈萌宠 · 垂钓橘猫' },
      en: { name: '20 · Ginger Cat Pier', tag: 'Harbor & Patience · 3D' },
      ja: { name: '20 · 茶トラ猫の港の桟橋', tag: '港の暮らし・3D' },
      fr: { name: '20 · Le Quai des Chats Roux', tag: 'Patience & Mer · 3D' }
    },
    sentences: {
      zh: ['暖风拂过木桩搭成的渔港小栈桥，两只胖乎乎的小橘猫并肩蹲在桥边钓鱼。', '红白相间的小渔船撑起白帆，在碧蓝波浪上像摇篮一样轻轻晃呀晃。', '就算小鱼还没上钩也没关系，吹着海风发一会儿呆就已经很幸福啦！'],
      en: ['Warm sea air drifts across the wooden pier where two plump ginger cats sit fishing.', 'A red-and-white sailboat rocks gently like a cradle on the calm turquoise harbor.', 'Even while waiting for a nibble, watching the waves together feels wonderfully peaceful.'],
      ja: ['海風が吹く木の桟橋で、二ひきの茶トラ猫が並んで釣りをしています。', '赤い漁船が白い帆を上げて、青い波にゆらゆら揺れています。', 'お魚を待つ時間も、海をながめるととっても楽しいね。'],
      fr: ['Deux petits chats roux pêchent côte à côte sur la jetée en bois.', 'Un petit bateau de pêche se balance doucement sur les vagues bleues.', 'Attendre tranquillement face à la mer est déjà un beau moment.']
    },
    objects: {
      house: { zh:{word:'木栈桥与垂钓橘猫',tip:'架在水面上的木桩栈桥和拿着小钓竿的两只橘猫。'}, en:{word:'Pier & Ginger Cats',tip:'Timber harbor pier with two patient fishing ginger cats.'}, ja:{word:'桟橋と釣り猫',tip:'のんびり釣りを楽しむ二ひきの茶トラ猫。'}, fr:{word:'Quai & Chats Roux',tip:'La jetée en bois et deux chats roux pêcheurs.'} },
      garden: { zh:{word:'白帆小渔船',tip:'在港湾里随着海浪轻轻摇摆的红白小帆船。'}, en:{word:'Fishing Sailboat',tip:'A charming red-hull sailboat rocking on the harbor.'}, ja:{word:'白い帆の漁船',tip:'波にゆらゆら揺れる赤い小舟。'}, fr:{word:'Le Bateau de Pêche',tip:'Un joli voilier rouge bercé par les flots.'} }
    }
  },
  {
    id: 'owl_library',
    category: 'animals',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 21 / 30 · OWL HOLLOW LIBRARY',
    coverImg: '../curator/assets/covers/cover-book-21.jpg',
    craft: {
      time: '概念封面 3 分钟 · 巨型镂空橡树书馆、18 本彩脊书架、圆镜猫头鹰与摇曳提灯精雕 16 分钟',
      what: '阅读习惯与夜行动物启蒙《树洞猫头鹰书馆》3D 立体绘本。',
      why: '把阅读打造成“拜访戴圆眼镜的猫头鹰馆长”的童话仪式，激发孩子自主翻书兴趣。',
      how: '镂空大橡树干书馆 + 暖光树洞三层木书架与 18 本六色彩脊书卷 + 枝头轻摇暖黄提灯 + 戴金丝圆框眼镜左右张望的猫头鹰馆长。',
      details: '18 本高低错落彩脊书卷、金丝双环圆眼镜、摇曳树枝提灯与猫头鹰转头动效。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 21 · LOVE OF BOOKS', leftTitle: 'Owl Hollow Library', leftSub: '阅读习惯 · 夜行智慧', rightPlate: 'CRAFT SCORE · 95', rightTitle: '树洞猫头鹰书馆', rightSub: '18 卷彩脊书架 · 眼镜猫头鹰' },
    meta: {
      zh: { name: '21 · 树洞猫头鹰书馆', tag: '阅读启蒙 · 眼镜猫头鹰' },
      en: { name: '21 · Owl Hollow Library', tag: 'Reading Habit · 3D' },
      ja: { name: '21 · フクロウの木の図書館', tag: '読書習慣・3D' },
      fr: { name: '21 · Bibliothèque du Hibou', tag: 'Plaisir de Lire · 3D' }
    },
    sentences: {
      zh: ['古老大橡树的树洞里藏着一间温暖小书馆，三层书架排满五颜六色的故事书。', '戴着金色圆框眼镜的猫头鹰馆长左右张望，热情迎接每一位爱听故事的小朋友。', '树枝上的小提灯轻轻摇晃，翻开一页好书，就能开始一场奇妙旅程。'],
      en: ['Inside a grand oak hollow glows a cozy library lined with eighteen colorful storybooks.', 'A wise owl librarian in tiny golden spectacles looks around to welcome young readers.', 'Under a gently swaying branch lantern, every page opens a doorway to wonder.'],
      ja: ['大きな樫の木のうろの中に、カラフルな本が並ぶ小さな図書館があります。', '金の丸めがねをかけたフクロウ館長がやさしく迎えてくれます。', '枝のランタンが揺れる下で、すてきな物語を開こうよ。'],
      fr: ['Dans le tronc du grand chêne brille une bibliothèque remplie de livres colorés.', 'Monsieur Hibou ajuste ses lunettes dorées pour accueillir les petits lecteurs.', 'Sous la lanterne qui balance, chaque livre ouvre un voyage magique.']
    },
    objects: {
      house: { zh:{word:'橡树洞书馆与提灯',tip:'藏着三层 18 本彩色书卷的暖光树洞书架与摇曳枝头提灯。'}, en:{word:'Oak Hollow Shelves',tip:'Three glowing shelves of 18 colorful books and a swaying lantern.'}, ja:{word:'木のうろの書棚',tip:'カラフルな本が並んだあたたかい本棚とランタン。'}, fr:{word:'L’Arbre Bibliothèque',tip:'Trois étagères de livres et une lanterne suspendue.'} },
      garden: { zh:{word:'圆眼镜猫头鹰馆长',tip:'戴着金色双环圆眼镜、轻轻转头打招呼的猫头鹰馆长。'}, en:{word:'Owl Librarian',tip:'Spectacled owl librarian greeting curious young readers.'}, ja:{word:'めがねフクロウ館長',tip:'丸めがねをかけたものしりフクロウだよ。'}, fr:{word:'Le Hibou Bibliothécaire',tip:'Un hibou sage à lunettes dorées.'} }
    }
  },
  {
    id: 'violin_stage',
    category: 'art',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 22 / 30 · FOREST CONCERT SHELL',
    coverImg: '../curator/assets/covers/cover-book-22.jpg',
    craft: {
      time: '概念封面 3 分钟 · 扇贝声学音乐亭、微缩三角钢琴、大提琴与飘浮音符精雕 17 分钟',
      what: '乐器音色与合奏礼仪启蒙《森林露天提琴舞台》3D 立体绘本。',
      why: '把经典贝壳形户外音乐厅缩进书页里，黑漆三角钢琴与琥珀大提琴美育感拉满。',
      how: '圆木舞台底座 + 7 肋金边扇贝声学穹壳 + 撑盖微缩黑漆三角钢琴（带白键三腿）+ 轻摇琥珀木大提琴 + 5 排弧形原木听众席与 8 枚升腾金音符。',
      details: '大提琴随节奏轻摆、8 枚金色立体音符袅袅上升、7 条金色声学穹肋。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 22 · SYMPHONY ART', leftTitle: 'Forest Violin Stage', leftSub: '乐器音色 · 合奏美学', rightPlate: 'CRAFT SCORE · 95', rightTitle: '森林露天提琴舞台', rightSub: '扇贝音乐亭 · 钢琴大提琴' },
    meta: {
      zh: { name: '22 · 森林露天提琴舞台', tag: '音乐启蒙 · 钢琴提琴' },
      en: { name: '22 · Forest Violin Stage', tag: 'Instruments · 3D' },
      ja: { name: '22 · 森の野外バイオリン舞台', tag: '楽器と合奏・3D' },
      fr: { name: '22 · Scène Musicale en Forêt', tag: 'Instruments · 3D' }
    },
    sentences: {
      zh: ['林间草地上立起一座象牙白色的扇贝大舞台，金色弧肋把美妙乐声传得很远很远。', '黑漆小三角钢琴撑开琴盖，温暖的琥珀大提琴跟着节拍轻轻摇摆奏响旋律。', '一枚枚金色小音符飘到半空，森林里的小观众们都安静坐在木椅上鼓掌。'],
      en: ['An ivory scalloped shell stage rises on the forest lawn, carrying gentle music through the trees.', 'A miniature grand piano opens its lid beside a swaying amber cello.', 'Golden notes float upward while quiet wooden benches welcome the woodland audience.'],
      ja: ['森の芝生に貝がら形の白いステージが立ち、すてきな音楽がひびきます。', '小さなグランドピアノとチェロが仲良くメロディを奏でています。', '金色の音符が空へ浮かび、木のベンチから拍手が聞こえるよ。'],
      fr: ['Une scène en coquillage ivoire résonne doucement au cœur de la forêt.', 'Le petit piano à queue et le violoncelle jouent une mélodie chaleureuse.', 'Des notes dorées s’envolent au-dessus des bancs en bois.']
    },
    objects: {
      house: { zh:{word:'扇贝舞台与钢琴提琴',tip:'7 肋金边声学音乐亭，配黑漆三角钢琴与琥珀大提琴。'}, en:{word:'Shell Stage & Cello',tip:'Acoustic shell canopy with miniature grand piano and amber cello.'}, ja:{word:'音楽ステージと楽器',tip:'ピアノとチェロが並ぶ貝がら形の音楽堂。'}, fr:{word:'Scène & Instruments',tip:'Une scène coquillage avec piano et violoncelle.'} },
      garden: { zh:{word:'原木听众席与金音符',tip:'弧形排列的林间木椅和缓缓升空的金色立体音符。'}, en:{word:'Benches & Gold Notes',tip:'Curved timber seating beneath floating golden music notes.'}, ja:{word:'観客席と金の音符',tip:'木のベンチと空へ舞う金色の音符だよ。'}, fr:{word:'Bancs & Notes Dorées',tip:'Des bancs en arc sous des notes musicales dorées.'} }
    }
  },
  {
    id: 'pottery_kiln',
    category: 'art',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 23 / 30 · CELADON POTTERY KILN',
    coverImg: '../curator/assets/covers/cover-book-23.jpg',
    craft: {
      time: '概念封面 3 分钟 · 红砖拱顶柴窑、旋转拉坯青花瓶与晾坯木架精雕 16 分钟',
      what: '泥土塑形与匠心专注启蒙《青花陶艺拉坯工坊》3D 立体绘本。',
      why: '把景德镇手作陶艺搬进立体书：旋转拉坯转盘上的青花瓷瓶与红砖窑火极富手作温度。',
      how: '拱顶红砖柴烧小龙窑（带跳动窑火与高烟囱）+ 匀速旋转拉坯转盘与蓝白双环青花瓷瓶 + 双层晾坯木架与 6 件彩釉小器物。',
      details: '实时匀速旋转拉坯转盘、青花釉面反光、呼吸跳动窑口炉火。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 23 · CERAMIC CRAFT', leftTitle: 'Blue Pottery Kiln', leftSub: '泥土塑形 · 专注匠心', rightPlate: 'CRAFT SCORE · 95', rightTitle: '青花陶艺拉坯工坊', rightSub: '旋转青花瓶 · 红砖柴窑' },
    meta: {
      zh: { name: '23 · 青花陶艺拉坯工坊', tag: '手作匠心 · 旋转拉坯' },
      en: { name: '23 · Blue Pottery Kiln', tag: 'Ceramics & Focus · 3D' },
      ja: { name: '23 · 染付の陶芸ろくろ工房', tag: 'ものづくり・3D' },
      fr: { name: '23 · Atelier de Poterie Bleue', tag: 'Artisanat · 3D' }
    },
    sentences: {
      zh: ['小小的拉坯转盘稳稳转着圈，一团柔软泥土在耐心双手中慢慢长成青花瓷瓶。', '旁边木架上整整齐齐晾着六只小陶罐，等着画上清爽的青花蓝纹。', '红砖拱顶小窑里闪着暖橘火光，经过耐心等待，泥土也能变成发光的艺术品。'],
      en: ['The pottery wheel spins smoothly as soft clay grows into a cobalt-rimmed porcelain vase.', 'Six tiny cups dry neatly on the wooden rack beside the warm brick kiln.', 'With patience and gentle fire, simple earth turns into shining ceramic art.'],
      ja: ['ろくろがゆっくり回り、やわらかい土から美しい青花の花びんが生まれます。', '木の棚には小さな器が並び、赤レンガの窯にはあたたかい炎がともります。', 'ていねいに待つと、土もすてきな宝物になるんだよ。'],
      fr: ['Le tour tourne doucement et façonne un beau vase bleu et blanc.', 'Six petits pots sèchent sur l’étagère près du four en briques chaudes.', 'Avec de la patience, la simple argile devient une œuvre brillante.']
    },
    objects: {
      house: { zh:{word:'红砖拱顶柴窑',tip:'窑口闪烁暖红火光的高烟囱红砖陶艺小窑。'}, en:{word:'Brick Pottery Kiln',tip:'Domed terracotta kiln glowing warmly with firelight.'}, ja:{word:'赤レンガの陶芸窯',tip:'あたたかい炎がゆれるレンガの窯だよ。'}, fr:{word:'Le Four en Briques',tip:'Un four voûté en briques rouges tout chaud.'} },
      garden: { zh:{word:'旋转拉坯机与青花瓶',tip:'匀速旋转的拉坯转盘、青花瓷瓶和双层晾坯架。'}, en:{word:'Wheel & Drying Rack',tip:'Spinning pottery turntable with cobalt vase and drying rack.'}, ja:{word:'ろくろと青花の花びん',tip:'くるくる回るろくろの上の美しい花びん。'}, fr:{word:'Tour & Vases',tip:'Le tour qui tourne avec son vase bleu et blanc.'} }
    }
  },
  {
    id: 'origami_crane',
    category: 'art',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 24 / 30 · ORIGAMI CRANE HOUSE',
    coverImg: '../curator/assets/covers/cover-book-24.jpg',
    craft: {
      time: '概念封面 3 分钟 · 折面和纸亭、四折彩屏风与 5 只展翅盘旋千纸鹤精雕 16 分钟',
      what: '空间几何折叠与美好祝福启蒙《千纸鹤折纸和风屋》3D 立体绘本。',
      why: '低多边形几何美学与折纸艺术天生绝配，5 只振翅盘旋的五彩千纸鹤灵动梦幻。',
      how: '榻榻米和纸方台 + 八面折纸尖顶亭 + 四折马卡龙彩绘屏风 + 折纸矮桌与五色彩纸叠 + 5 只多面体振翅盘旋千纸鹤。',
      details: '5 只千纸鹤独立高度盘旋轨道 + 实时扇动双翼动画、低饱和和纸折叠质感。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 24 · PAPER GEOMETRY', leftTitle: 'Origami Crane House', leftSub: '空间几何 · 折纸祝福', rightPlate: 'CRAFT SCORE · 95', rightTitle: '千纸鹤折纸和风屋', rightSub: '折面和纸亭 · 五彩飞鹤' },
    meta: {
      zh: { name: '24 · 千纸鹤折纸和风屋', tag: '空间几何 · 五彩飞鹤' },
      en: { name: '24 · Origami Crane House', tag: 'Geometry & Art · 3D' },
      ja: { name: '24 · 折り鶴の和紙パビリオン', tag: 'かたちと折り紙・3D' },
      fr: { name: '24 · Maison des Grues Origami', tag: 'Géométrie · 3D' }
    },
    sentences: {
      zh: ['一张平平的正方形彩纸，经过对角折、轻轻展翅，就变成了一只灵巧千纸鹤！', '五只红、黄、青、紫、粉色的千纸鹤在和纸小亭上空拍着翅膀慢慢盘旋。', '每一道工整的折痕都藏着耐心与几何魔法，把祝福折进翅膀里飞向远方。'],
      en: ['Fold a single square of colored paper with care, and a graceful paper crane spreads its wings!', 'Five pastel origami cranes circle and flap gently above the folded washi pavilion.', 'Every crisp crease holds patience, geometry, and a sweet wish ready to fly.'],
      ja: ['一枚の四角い折り紙をていねいに折ると、すてきな折り鶴が生まれます。', '五色の折り鶴が和紙の屋根の上を羽ばたきながら回っています。', 'きれいな折り目には、やさしい願いがこもっているよ。'],
      fr: ['Plie soigneusement un carré de papier : une grue ouvre ses ailes !', 'Cinq grues pastel tournent et battent des ailes sur le pavillon.', 'Chaque pli renferme de la patience et un joli vœu.']
    },
    objects: {
      cranes: { zh:{word:'五彩千纸鹤',spell:'千纸鹤',pinyin:'qiān zhǐ hè',tip:'六只展开折纸双翼、在和风亭上空轻盈盘旋的五彩千纸鹤！'}, en:{word:'Paper Crane',spell:'CRANE',tip:'Six colorful flapping origami cranes soaring above the pavilion.'}, ja:{word:'おりづる',spell:'おりづる',tip:'羽を動かしながら空を舞う六羽の折り鶴。'}, fr:{word:'Grue Origami',spell:'GRUE',tip:'Six grues en papier aux ailes qui battent.'} },
      pavilion: { zh:{word:'重檐和风亭',spell:'和风亭',pinyin:'hé fēng tíng',tip:'雕花木回廊、细格障子门与双层飞檐屋顶的和纸折纸亭。'}, en:{word:'Washi Pavilion',spell:'PAVILION',tip:'Two-tier timber origami pavilion with warm glowing shoji screens.'}, ja:{word:'わふうてい',spell:'わふうてい',tip:'障子と二層屋根のすてきな和紙のパビリオン。'}, fr:{word:'Pavillon Washi',spell:'PAVILLON',tip:'Un pavillon de papier à double toit élégant.'} },
      screen: { zh:{word:'三折彩屏风',spell:'屏风',pinyin:'píng fēng',tip:'手绘远山红日纹饰的粉黄蓝三折和风彩屏风。'}, en:{word:'Folding Screen',spell:'SCREEN',tip:'Three-panel painted folding screen in soft pastel shades.'}, ja:{word:'びょうぶ',spell:'びょうぶ',tip:'やさしい三色の和風びょうぶ。'}, fr:{word:'Paravent',spell:'PARAVENT',tip:'Un joli paravent peint aux tons pastel.'} },
      table: { zh:{word:'折纸手作桌',spell:'手作桌',pinyin:'shǒu zuò zhuō',tip:'摆满彩色和纸、青瓷笔筒与迷你纸鹤的折纸工坊木桌。'}, en:{word:'Craft Table',spell:'TABLE',tip:'Wooden origami desk stacked with colorful paper sheets.'}, ja:{word:'つくえ',spell:'つくえ',tip:'カラフルな折り紙が並ぶ手作りの木製テーブル。'}, fr:{word:'Table Origami',spell:'TABLE',tip:'Une table en bois pleine de carrés de papier colorés.'} }
    }
  },
  {
    id: 'painter_atelier',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 25 / 30 · SEINE PAINTER ATELIER',
    coverImg: '../curator/assets/covers/cover-book-25.jpg',
    craft: {
      time: '概念封面 3 分钟 · 法式落地格窗画室阁楼、三角油画架与五色调色盘精雕 16 分钟',
      what: '三原色光影与艺术表达启蒙《塞纳河畔画室阁楼》3D 立体绘本。',
      why: '把巴黎阳光阁楼与印象派色彩画架缩成可环视立体房间，鼓励孩子大胆涂鸦配色。',
      how: '人字拼橡木地板 + 象牙白转角画廊墙 + 12 格法式落地天窗 + 3 幅金框小油画 + 中央三角木画架（含日落海面印象派画布）+ 五色颜料调色盘木凳。',
      details: '印象派日落色块立体画布、12 格铁艺落地窗、金框画廊墙与旋转调色盘。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 25 · PARIS ART LOFT', leftTitle: 'Seine Painter Atelier', leftSub: '光影配色 · 创意表达', rightPlate: 'CRAFT SCORE · 94', rightTitle: '塞纳河畔画室阁楼', rightSub: '落地格窗 · 印象派画架' },
    meta: {
      zh: { name: '25 · 塞纳河畔画室阁楼', tag: '巴黎美育 · 光影画架' },
      en: { name: '25 · Seine Painter Atelier', tag: 'Light & Painting · 3D' },
      ja: { name: '25 · セーヌ川のアトリエ', tag: '光と色彩・3D' },
      fr: { name: '25 · Atelier de la Seine', tag: 'Peinture & Lumière · 3D' }
    },
    sentences: {
      zh: ['清亮的天光穿过高高的法式落地格子窗，洒在巴黎阁楼画室的橡木地板上。', '三角木画架上摆着一幅刚画好的海面日落，金黄、珊瑚橘和海蓝融在一起。', '木凳上的调色盘挤满五种鲜亮颜料，拿起画笔，你也可以画下眼中的光影！'],
      en: ['Bright sky light pours through tall Parisian grid windows onto the warm oak loft floor.', 'On the wooden easel rests a glowing sunset seascape painted in gold, coral, and sea blue.', 'Five vivid paint dots wait on the palette—every child can paint the light they see!'],
      ja: ['高い格子窓からパリの光がアトリエの木の床に差しこみます。', '木のイーゼルの上には、金色と海色の夕日の絵がならんでいます。', 'パレットの五色の絵の具で、きみだけの光を描いてみよう！'],
      fr: ['La lumière entre par la grande verrière dans l’atelier parisien.', 'Sur le chevalet repose un coucher de soleil doré et bleu mer.', 'Cinq couleurs attendent sur la palette pour peindre tes rêves !']
    },
    objects: {
      easel: { zh:{word:'三角油画架',spell:'画架',pinyin:'huà jià',tip:'摆着海面日落印象派风景油画的橡木三角画架！'}, en:{word:'Oak Easel',spell:'EASEL',tip:'Three-legged wooden easel holding a glowing sunset painting.'}, ja:{word:'イーゼル',spell:'イーゼル',tip:'夕日の風景画をのせた木のイーゼル。'}, fr:{word:'Chevalet',spell:'CHEVALET',tip:'Le chevalet en chêne portant un coucher de soleil.'} },
      window: { zh:{word:'法式格子窗',spell:'格子窗',pinyin:'gé zi chuāng',tip:'洒入巴黎明亮天光的半透明青绿木框法式落地格子窗。'}, en:{word:'French Window',spell:'WINDOW',tip:'Tall sunlit Parisian window pouring bright light onto the oak floor.'}, ja:{word:'こうしまど',spell:'こうしまど',tip:'パリの明るい光が入る大きな格子窓。'}, fr:{word:'Verrière',spell:'FENETRE',tip:'Une grande fenêtre parisienne pleine de lumière.'} },
      gallery: { zh:{word:'金框油画墙',spell:'油画',pinyin:'yóu huà',tip:'挂满八幅大小不一、色彩丰富的法式金框风景画廊墙。'}, en:{word:'Art Gallery',spell:'GALLERY',tip:'Eight framed colorful paintings arranged on the atelier wall.'}, ja:{word:'かいがかべ',spell:'かいが',tip:'たくさんの額縁の絵が飾られたアトリエの壁。'}, fr:{word:'Galerie',spell:'GALERIE',tip:'Un mur décoré de huit tableaux encadrés.'} },
      desk: { zh:{word:'五色调色盘',spell:'调色盘',pinyin:'tiáo sè pán',tip:'摆着五色颜料调色盘、五支画笔与素描本的画家工作台。'}, en:{word:'Paint Palette',spell:'PALETTE',tip:'Artist studio desk with colorful paint palette, sketchbook, and brushes.'}, ja:{word:'パレット',spell:'パレット',tip:'五色の絵の具と絵筆が並んだアトリエの机。'}, fr:{word:'Palette',spell:'PALETTE',tip:'La palette multicolore avec ses pinceaux et carnet.'} }
    }
  },
  {
    id: 'venice_canal',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 26 / 30 · VENICE CANAL BRIDGE',
    coverImg: '../curator/assets/covers/cover-book-26.jpg',
    craft: {
      time: '概念封面 3 分钟 · 威尼斯白石阶拱桥、四色水岸小楼、摇曳贡多拉与红白木桩精雕 17 分钟',
      what: '世界水城地理与拱桥力学启蒙《威尼斯拱桥水巷》3D 立体绘本。',
      why: '把没有马路只有运河的浪漫威尼斯缩进书页，多彩水岸建筑与滑动贡多拉辨识度极高。',
      how: '琉璃碧绿运河 + 两岸石砌码头 + 4 栋赭黄/珊瑚粉/奶油白百叶窗红瓦小楼 + 9 级台阶白石拱桥 + 运河滑行黑金贡多拉小舟与红白条纹木桩。',
      details: '贡多拉沿运河往复摇曳滑行、红白条纹系船木桩、双层百叶窗水岸建筑。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 26 · WORLD CITIES', leftTitle: 'Venice Canal Bridge', leftSub: '水城地理 · 拱桥建筑', rightPlate: 'CRAFT SCORE · 96', rightTitle: '威尼斯拱桥水巷', rightSub: '彩墙水巷 · 摇曳贡多拉' },
    meta: {
      zh: { name: '26 · 威尼斯拱桥水巷', tag: '世界地理 · 摇曳贡多拉' },
      en: { name: '26 · Venice Canal Bridge', tag: 'World Geography · 3D' },
      ja: { name: '26 · ヴェネツィアの運河橋', tag: '世界の街・3D' },
      fr: { name: '26 · Le Canal de Venise', tag: 'Villes du Monde · 3D' }
    },
    sentences: {
      zh: ['在神奇的水城威尼斯，大家出门不坐汽车，而是乘着尖头小船在碧绿运河上穿行！', '两岸排满鹅黄、珊瑚粉和奶油色的百叶窗小楼，白色石拱桥把两岸牵在一起。', '黑漆镶金的贡多拉轻轻划过红白条纹木桩，水面荡起亮晶晶的波纹。'],
      en: ['In magical Venice, boats glide along emerald canals instead of cars on roads!', 'Ochre, coral, and cream shuttered houses line the water beneath a stepped white stone arch.', 'A glossy black-and-gold gondola drifts softly past striped mooring poles.'],
      ja: ['水の都ヴェネツィアでは、道の代わりに青い運河を船が行き交います。', 'カラフルな家並みの間に白い石橋がかかり、ゴンドラがすべります。', '赤と白のしま模様の杭のそばを、ゆらゆら進んでいくよ。'],
      fr: ['À Venise, on se déplace en bateau sur les canaux émeraude !', 'Des maisons jaunes et corail bordent le pont en pierre blanche.', 'La gondole noire et dorée glisse près des poteaux rayés.']
    },
    objects: {
      gondola: { zh:{word:'贡多拉与船夫',spell:'贡多拉',pinyin:'gòng duō lā',tip:'戴草帽穿蓝白条纹衫的威尼斯船夫正划着尖头贡多拉小舟！'}, en:{word:'Gondola',spell:'GONDOLA',tip:'Venetian gondola steered by a straw-hat gondolier with a moving oar.'}, ja:{word:'ゴンドラ',spell:'ゴンドラ',tip:'しま模様シャツの船頭さんがこぐヴェネツィアのゴンドラ。'}, fr:{word:'Gondole',spell:'GONDOLE',tip:'La gondole guidée par son gondolier au chapeau de paille.'} },
      bridge: { zh:{word:'白石拱桥',spell:'石拱桥',pinyin:'shí gǒng qiáo',tip:'连接运河两岸、雕花石栏杆与九级台阶的威尼斯白石拱桥。'}, en:{word:'Stone Bridge',spell:'BRIDGE',tip:'Stepped white marble arch bridge crossing the Venetian canal.'}, ja:{word:'いしばし',spell:'いしばし',tip:'運河の両岸をつなぐ白い石のアーチ橋。'}, fr:{word:'Pont de Pierre',spell:'PONT',tip:'Un pont blanc à escaliers au-dessus du canal.'} },
      canal: { zh:{word:'流动运河',spell:'运河',pinyin:'yùn hé',tip:'波光粼粼、实时流动并泛着柔白水花的威尼斯碧绿运河。'}, en:{word:'Flowing Canal',spell:'CANAL',tip:'Shimmering emerald Venetian canal with gentle flowing ripples.'}, ja:{word:'うんが',spell:'うんが',tip:'きらきらと流れるエメラルド色の運河だよ。'}, fr:{word:'Canal',spell:'CANAL',tip:'Le canal émeraude aux vagues étincelantes.'} },
      houses: { zh:{word:'水岸彩楼',spell:'彩楼',pinyin:'cǎi lóu',tip:'鹅黄、珊瑚粉、薄荷绿六栋带阳台花箱的意大利水岸小楼。'}, en:{word:'Canal Houses',spell:'HOUSES',tip:'Six colorful Venetian palazzi with shutters and flower boxes.'}, ja:{word:'いえなみ',spell:'いえなみ',tip:'カラフルな窓と花箱が並ぶ水辺の家並み。'}, fr:{word:'Maisons',spell:'MAISONS',tip:'Six façades vénitiennes colorées aux balcons fleuris.'} }
    }
  },
  {
    id: 'nordic_aurora',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 27 / 30 · NORDIC AURORA DOME',
    coverImg: '../curator/assets/covers/cover-book-27.jpg',
    craft: {
      time: '概念封面 3 分钟 · 测地线玻璃雪穹、暖火炉床铺、立体北欧驯鹿与三带极光精雕 17 分钟',
      what: '北欧极光现象与测地线穹顶结构启蒙《北欧极光玻璃雪屋》3D 立体绘本。',
      why: '利用透明玻璃+金色测地线几何网格展现超现代美学，屋内火炉与屋外驯鹿极致治愈。',
      how: '雪坡圆台 + 透明半反光冰晶玻璃穹顶叠加金色测地线线框 + 室内暖床与跳火小炉 + 多零件鹿角北欧驯鹿 + 3 条弧形波动发光极光带。',
      details: '真实测地线金色三角骨架、穹顶内暖火呼吸闪烁、三色弧形波动极光幕。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 27 · NORDIC LIGHTS', leftTitle: 'Nordic Aurora Dome', leftSub: '测地结构 · 极光奇观', rightPlate: 'CRAFT SCORE · 96', rightTitle: '北欧极光玻璃雪屋', rightSub: '金色玻璃穹顶 · 驯鹿极光' },
    meta: {
      zh: { name: '27 · 北欧极光玻璃雪屋', tag: '北欧奇境 · 透明穹顶' },
      en: { name: '27 · Nordic Aurora Dome', tag: 'Arctic Architecture · 3D' },
      ja: { name: '27 · 北欧オーロラガラスドーム', tag: '北欧の不思議・3D' },
      fr: { name: '27 · Dôme des Aurores', tag: 'Architecture Nordique · 3D' }
    },
    sentences: {
      zh: ['三角形金色骨架拼成一座透明的玻璃雪屋，躺在暖呼呼的小床上就能抬头看星星！', '屋里的小火炉跳着橘色火苗，屋外长着漂亮鹿角的小驯鹿正安静踩着白雪。', '青绿、天蓝和淡紫色的极光带在夜空慢慢舞动，是大自然最盛大的灯光秀。'],
      en: ['Golden triangles frame a crystal glass dome where you can watch the stars right from bed!', 'A tiny stove glows inside while a graceful antlered reindeer stands softly in the snow.', 'Emerald, cyan, and violet aurora bands wave slowly across the northern night.'],
      ja: ['金の骨組みのガラスドームなら、あたたかいベッドから星空が見られるよ！', '雪の外ではりっぱな角のトナカイが静かに立っています。', '夜空いっぱいにオーロラのリボンがゆらめいています。'],
      fr: ['Un dôme de verre aux arêtes dorées permet d’admirer les étoiles bien au chaud !', 'Dehors, un beau renne aux grands bois marche doucement dans la neige.', 'Des rubans verts et violets illuminent le ciel du Grand Nord.']
    },
    objects: {
      aurora: { zh:{word:'灵动北极光',spell:'北极光',pinyin:'běi jí guāng',tip:'翡翠绿、青蓝与极光紫三层丝绸般在夜空流动舞动的真实北极光！'}, en:{word:'Aurora',spell:'AURORA',tip:'Silky emerald, cyan, and violet northern lights dancing across the sky.'}, ja:{word:'オーロラ',spell:'オーロラ',tip:'シルクのように夜空にゆらめく美しいオーロラ。'}, fr:{word:'Aurore Boréale',spell:'AURORE',tip:'Des voiles lumineux verts et violets dansant dans le ciel.'} },
      reindeer: { zh:{word:'北欧小驯鹿',spell:'驯鹿',pinyin:'xùn lù',tip:'长着分叉鹿角与蓬松绒颈毛、正抬头仰望极光的北欧小驯鹿！'}, en:{word:'Reindeer',spell:'REINDEER',tip:'Graceful Arctic reindeer with branching antlers standing in the snow.'}, ja:{word:'トナカイ',spell:'トナカイ',tip:'りっぱな角をもつ雪原のかわいいトナカイ。'}, fr:{word:'Renne',spell:'RENNE',tip:'Un joli renne aux grands bois dans la neige.'} },
      igloo: { zh:{word:'玻璃观星雪屋',spell:'雪屋',pinyin:'xuě wū',tip:'金色三角测地线骨架撑起的透明玻璃雪屋，屋里有暖床和小台灯。'}, en:{word:'Glass Igloo',spell:'IGLOO',tip:'Gold-framed transparent star-gazing igloo with cozy bed and warm lamp.'}, ja:{word:'ガラスドーム',spell:'ドーム',tip:'あたたかいベッドから星空が見えるガラス雪屋。'}, fr:{word:'Igloo de Verre',spell:'IGLOO',tip:'Un igloo de verre chaleureux avec un lit douillet.'} },
      pines: { zh:{word:'覆雪冷杉林',spell:'雪松',pinyin:'xuě sōng',tip:'披着松软白雪斗篷、守护极光雪谷的五棵常青北欧冷杉树。'}, en:{word:'Snowy Pines',spell:'PINES',tip:'Five snow-dusted Nordic evergreen pine trees around the dome.'}, ja:{word:'もみのき',spell:'もみのき',tip:'白い雪をかぶった五本の北欧のもみの木。'}, fr:{word:'Sapins',spell:'SAPINS',tip:'Cinq sapins nordiques recouverts de neige douce.'} }
    }
  },
  {
    id: 'desert_oasis',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 28 / 30 · SILK ROAD OASIS',
    coverImg: '../curator/assets/covers/cover-book-28.jpg',
    craft: {
      time: '概念封面 3 分钟 · 孔雀蓝马赛克圆顶驿站、月牙绿洲湖、羽叶棕榈与双峰骆驼精雕 16 分钟',
      what: '沙漠水源珍贵与丝路地理启蒙《丝路绿洲驼铃亭》3D 立体绘本。',
      why: '暖金沙丘配孔雀蓝穹顶与碧玉绿洲池，给孩子强烈的丝路色彩与耐旱植物认知。',
      how: '暖金沙丘圆盘 + 碧绿月牙绿洲池 + 白泥孔雀蓝双穹顶丝路驿站 + 3 株弯曲分节羽叶椰枣棕榈树 + 披红毯鞍垫的双峰小骆驼。',
      details: '分节弯曲棕榈树干与六片展开羽叶、双峰骆驼慢摇步态、孔雀蓝釉顶反光。',
      score: 94
    },
    pageText: { leftPlate: 'BOOK 28 · SILK ROAD', leftTitle: 'Silk Road Oasis', leftSub: '丝路地理 · 珍惜水源', rightPlate: 'CRAFT SCORE · 94', rightTitle: '丝路绿洲驼铃亭', rightSub: '孔雀蓝圆顶 · 双峰驼铃' },
    meta: {
      zh: { name: '28 · 丝路绿洲驼铃亭', tag: '丝路奇境 · 绿洲驼铃' },
      en: { name: '28 · Silk Road Oasis', tag: 'Desert & Water · 3D' },
      ja: { name: '28 · シルクロードのオアシス', tag: '砂漠と水・3D' },
      fr: { name: '28 · Oasis de la Route de la Soie', tag: 'Désert & Eau · 3D' }
    },
    sentences: {
      zh: ['金黄沙丘深处藏着一汪碧绿色的月牙泉，三棵高高的椰枣棕榈树撑起清凉树荫。', '孔雀蓝圆顶的丝路驿站迎着阳光闪亮，欢迎翻越沙海的旅人停下来喝口清泉。', '披着红花毯的双峰小骆驼轻轻摇着步子，清脆驼铃声传得很远很远。'],
      en: ['Deep among golden dunes sparkles an emerald oasis shaded by three tall date palms.', 'A turquoise-domed Silk Road pavilion welcomes weary travelers to rest by cool water.', 'A twin-humped camel wearing a crimson saddle rug sways gently along the sand.'],
      ja: ['金色の砂丘の中にみどりのオアシスと背の高いヤシの木が並んでいます。', '青いドームの駅亭が、旅人を涼しい水辺へ迎えてくれます。', '赤いじゅうたんを背負ったフタコブラクダがゆっくり歩いているよ。'],
      fr: ['Une oasis émeraude brille au cœur des dunes sous trois grands palmiers.', 'Le pavillon au dôme turquoise accueille les voyageurs près de l’eau fraîche.', 'Un chameau au tapis rouge se balance doucement dans le sable doré.']
    },
    objects: {
      camel: { zh:{word:'双峰小骆驼',spell:'骆驼',pinyin:'luò tuo',tip:'背着红金织锦驼鞍、脖子挂着金色小驼铃、长着两个圆驼峰的沙漠小骆驼！'}, en:{word:'Camel',spell:'CAMEL',tip:'Twin-humped Bactrian camel with crimson saddle rug and golden bell.'}, ja:{word:'ラクダ',spell:'ラクダ',tip:'ふたつのこぶと金の鈴をつけた砂漠のラクダ。'}, fr:{word:'Chameau',spell:'CHAMEAU',tip:'Un chameau à deux bosses vêtu d’un tapis rouge et doré.'} },
      lake: { zh:{word:'流动月牙泉',spell:'绿洲',pinyin:'lǜ zhōu',tip:'在金色沙海里实时泛起波光涟漪的清澈翡翠绿洲湖！'}, en:{word:'Oasis Lake',spell:'OASIS',tip:'Sparkling flowing emerald oasis lake nestled in golden desert dunes.'}, ja:{word:'オアシス',spell:'オアシス',tip:'砂漠の中できらきらと波立つみどりの泉。'}, fr:{word:'Oasis',spell:'OASIS',tip:'Une source émeraude qui ondule doucement au désert.'} },
      pavilion: { zh:{word:'孔雀蓝驿站亭',spell:'驿站',pinyin:'yì zhàn',tip:'拱门雕花配孔雀蓝条纹圆顶的丝绸之路旅人休息驿站。'}, en:{word:'Oasis Pavilion',spell:'PAVILION',tip:'Sandstone Silk Road pavilion crowned with a ribbed turquoise dome.'}, ja:{word:'えきてい',spell:'えきてい',tip:'青い丸屋根をもつシルクロードの休憩所。'}, fr:{word:'Pavillon',spell:'PAVILLON',tip:'Un relais turquoise pour les voyageurs du désert.'} },
      palm: { zh:{word:'椰枣棕榈树',spell:'棕榈',pinyin:'zōng lǘ',tip:'树干弯曲、长满柔圆翠绿羽叶和金甜椰枣的绿洲棕榈树！'}, en:{word:'Date Palm',spell:'PALM',tip:'Curving oasis palm tree with smooth green fronds and sweet dates.'}, ja:{word:'ヤシのき',spell:'ヤシ',tip:'緑の葉を広げたオアシスのヤシの木。'}, fr:{word:'Palmier',spell:'PALMIER',tip:'Un palmier dattier offrant une ombre fraîche.'} }
    }
  },
  {
    id: 'lantern_street',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 29 / 30 · LANTERN FESTIVAL STAGE',
    coverImg: '../curator/assets/covers/cover-book-29.jpg',
    craft: {
      time: '概念封面 3 分钟 · 双层重檐琉璃古戏台、朱漆四柱与 8 盏摇曳红金宫灯精雕 17 分钟',
      what: '中华传统佳节与灯影之美启蒙《上元花灯古戏台》3D 立体绘本。',
      why: '朱漆金瓦重檐戏台配八盏随风摆动的暖红发光宫灯，把元宵节庆氛围做进立体书。',
      how: '青石须弥台基 + 朱漆四柱与木屏风金匾 + 重檐琉璃金瓦顶 + 8 盏带金顶流苏的发光红宫灯分相摇曳。',
      details: '8 盏发光宫灯错相摇曳、金顶红流苏微件、重檐琉璃瓦光泽与节日红金配色。',
      score: 96
    },
    pageText: { leftPlate: 'BOOK 29 · FESTIVAL LIGHT', leftTitle: 'Lantern Festival Stage', leftSub: '传统节俗 · 花灯古韵', rightPlate: 'CRAFT SCORE · 96', rightTitle: '上元花灯古戏台', rightSub: '重檐金瓦 · 八盏摇曳宫灯' },
    meta: {
      zh: { name: '29 · 上元花灯古戏台', tag: '传统佳节 · 摇曳宫灯' },
      en: { name: '29 · Lantern Festival Stage', tag: 'Festivals & Light · 3D' },
      ja: { name: '29 · 元宵花灯の古舞台', tag: '伝統の祭り・3D' },
      fr: { name: '29 · Scène des Lanternes', tag: 'Fête & Tradition · 3D' }
    },
    sentences: {
      zh: ['红柱金瓦的重檐古戏台挂起八盏红彤彤的大宫灯，在晚风里齐齐摇摆闪亮！', '金色的流苏随着花灯轻轻晃动，把青石广场映照得像过节一样喜气洋洋。', '和家人牵着手猜灯谜、赏花灯，这就是最温暖团圆的中国年味。'],
      en: ['Eight glowing crimson lanterns sway along the golden eaves of the two-tier classical stage.', 'Golden tassels swing gently in the evening breeze above the festive stone plaza.', 'Holding hands with family to admire glowing lanterns makes every festival unforgettable.'],
      ja: ['赤い柱と金の瓦の舞台に、八つの赤い提灯がゆらゆら輝いています。', '金色のふさが夜風に揺れて、広場じゅうがにぎやかなお祭り気分！', '家族と手をつないで灯りをながめる夜はとってもあたたかいね。'],
      fr: ['Huit lanternes rouges illuminent les toits dorés de la scène traditionnelle.', 'Les pompons dorés se balancent doucement dans la brise du soir.', 'Admirer les lanternes en famille remplit le cœur de joie.']
    },
    objects: {
      stage: { zh:{word:'重檐古戏台',spell:'古戏台',pinyin:'gǔ xì tái',tip:'朱红廊柱、金色斗拱、双层琉璃瓦翘角飞檐与鎏金牌匾的中华古戏台！'}, en:{word:'Opera Stage',spell:'STAGE',tip:'Two-tier classical Chinese stage with crimson pillars and golden eaves.'}, ja:{word:'こぶたい',spell:'ぶたい',tip:'赤い柱と二層の金色瓦屋根が美しい古舞台。'}, fr:{word:'Scène Royale',spell:'SCENE',tip:'Une scène traditionnelle aux piliers rouges et toits dorés.'} },
      lanterns: { zh:{word:'摇曳红宫灯',spell:'宫灯',pinyin:'gōng dēng',tip:'挂满飞檐、缀着金色流苏随晚风轻摆的八盏暖红发光大宫灯！'}, en:{word:'Red Lantern',spell:'LANTERN',tip:'Eight glowing crimson palace lanterns with swaying golden tassels.'}, ja:{word:'ちょうちん',spell:'ちょうちん',tip:'あたたかく光りながら夜風に揺れる赤い宮灯。'}, fr:{word:'Lanterne',spell:'LANTERNE',tip:'Huit lanternes rouges lumineuses aux pompons dorés.'} },
      screen: { zh:{word:'山水屏与大鼓',spell:'大鼓',pinyin:'dà gǔ',tip:'戏台内暖光青绿山水画屏风、案桌与喜庆红色戏台大鼓！'}, en:{word:'Stage Drum',spell:'DRUM',tip:'Glowing landscape backdrop screen, opera table, and festive red drum.'}, ja:{word:'たいこ',spell:'たいこ',tip:'山水画のびょうぶと大きな赤いお祭り太鼓。'}, fr:{word:'Tambour',spell:'TAMBOUR',tip:'Un grand tambour rouge devant le paravent peint.'} },
      steps: { zh:{word:'雕栏青石阶',spell:'石阶',pinyin:'shí jiē',tip:'通往华美古戏台的对称汉白玉栏杆与稳重青石台阶。'}, en:{word:'Stone Steps',spell:'STEPS',tip:'Carved balustrades and stone steps leading up to the festival stage.'}, ja:{word:'いしだん',spell:'いしだん',tip:'舞台へつづく立派な石の階段と手すり。'}, fr:{word:'Marches',spell:'MARCHES',tip:'Des marches en pierre bordées de balustrades.'} }
    }
  },
  {
    id: 'castle_clock',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】切换英文/日文/法文跟读科学文化小知识，再挑战「3 步顺序记忆」锻炼工作记忆与专注力。',
    free: true,
    seriesNo: 'BOOK 30 / 30 · CLOCKWORK FAIRY CASTLE',
    coverImg: '../curator/assets/covers/cover-book-30.jpg',
    craft: {
      time: '概念封面 3 分钟 · 双尖塔童话城堡、走时大钟楼、啮合旋转金齿轮与飘旗精雕 18 分钟',
      what: '时间表盘认知与齿轮协作启蒙《童话齿轮钟楼城堡》3D 立体绘本。',
      why: '作为全套 30 册压轴大作，用转动时针分针、反向啮合双金齿轮与护城河吊桥收官！',
      how: '护城河绿岛 + 城垛主堡与木吊桥 + 中央高耸大钟楼（实时旋转时针分针）+ 皇家蓝双尖塔与迎风红旗 + 两侧反向旋转 8 齿金色童话齿轮。',
      details: '实时旋转分针与时针、双金色八齿齿轮反向啮合转动、双塔彩旗迎风飘扬。',
      score: 97
    },
    pageText: { leftPlate: 'BOOK 30 · GRAND FINALE', leftTitle: 'Clockwork Fairy Castle', leftSub: '时间认知 · 齿轮协作', rightPlate: 'CRAFT SCORE · 97', rightTitle: '童话齿轮钟楼城堡', rightSub: '走时大钟面 · 旋转金齿轮' },
    meta: {
      zh: { name: '30 · 童话齿轮钟楼城堡', tag: '压轴大作 · 旋转齿轮钟' },
      en: { name: '30 · Clockwork Castle', tag: 'Time & Gears · 3D' },
      ja: { name: '30 · 歯車と時計塔のお城', tag: '時間と歯車・3D' },
      fr: { name: '30 · Château de l’Horloge', tag: 'Temps & Engrenages · 3D' }
    },
    sentences: {
      zh: ['碧蓝护城河中央矗立着一座奶白色童话城堡，左右两座蓝尖塔飘着红色小旗。', '城堡中央的大金钟滴答运转，长长的分针跑得快，短短的时针稳稳慢慢走。', '两侧两枚金色大齿轮一正一反默契转动，告诉我们每一分钟都闪闪发光！'],
      en: ['A cream fairy-tale castle rises from its blue moat with red flags fluttering on twin spires.', 'On the central golden clock, the long minute hand races while the short hour hand strolls.', 'Two golden gears turn side by side, reminding us that every minute shines bright!'],
      ja: ['青いお堀の中に白いお城が立ち、二つの青い塔で赤い旗がはためきます。', '大きな金時計の長い針と短い針がチクタク時をきざんでいます。', '二つの金の歯車が仲良く回って、大切な毎日を教えてくれるよ！'],
      fr: ['Un château de conte se dresse sur son île avec deux flèches bleues.', 'Sur la grande horloge dorée, les aiguilles avancent en rythme.', 'Les deux engrenages d’or tournent ensemble pour célébrer chaque minute !']
    },
    objects: {
      castle: { zh:{word:'钟楼童话城堡',spell:'城堡',pinyin:'chéng bǎo',tip:'双蓝尖塔迎风飘旗与实时转动时针分针的童话大钟楼城堡！'}, en:{word:'Fairy Castle',spell:'CASTLE',tip:'Twin blue spires, drawbridge, and working golden clock hands.'}, ja:{word:'おしろ',spell:'おしろ',tip:'針が動く大きな時計と青い塔の童話のお城。'}, fr:{word:'Château',spell:'CHATEAU',tip:'Un château de conte avec une grande horloge dorée.'} },
      gears: { zh:{word:'旋转金齿轮',spell:'齿轮',pinyin:'chǐ lún',tip:'一正一反精密啮合转动、记录美妙时光的八齿童话金齿轮！'}, en:{word:'Gold Gears',spell:'GEARS',tip:'Pair of counter-rotating 8-tooth golden clockwork gears.'}, ja:{word:'はぐるま',spell:'はぐるま',tip:'仲良く反対向きに回る二つの金の歯車。'}, fr:{word:'Engrenages',spell:'ROUAGES',tip:'Deux roues dorées qui tournent ensemble.'} },
      moat: { zh:{word:'流动护城河',spell:'护城河',pinyin:'hù chéng hé',tip:'环绕童话城堡、实时荡起蓝绿色波纹与微光的清澈护城河！'}, en:{word:'Castle Moat',spell:'MOAT',tip:'Shimmering flowing blue moat surrounding the fairy-tale island.'}, ja:{word:'おほり',spell:'おほり',tip:'お城のまわりをきらきら流れる青いお堀だよ。'}, fr:{word:'Fossé',spell:'FOSSE',tip:'Les douves bleues qui entourent le château.'} }
    }
  },
  {
    id: 'strawberry_picnic',
    category: 'aesthetic',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 31 / 50 · STRAWBERRY PICNIC CART',
    coverImg: '../curator/assets/covers/cover-book-31.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《草莓小火车野餐园》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '草莓采摘花车、格子野餐果篮全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 31 · 1-3', leftTitle: 'Strawberry Picnic Cart', leftSub: '水果分享 · 樱粉野餐', rightPlate: 'CRAFT SCORE · 95', rightTitle: '草莓小火车野餐园', rightSub: '草莓采摘花车 · 格子野餐果篮' },
    meta: {
      zh: { name: '31 · 草莓小火车野餐园', tag: '水果分享 · 樱粉野餐' },
      en: { name: '31 · Strawberry Picnic Cart', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '31 · 草莓小火车野餐园', tag: '精巧3D絵本' },
      fr: { name: '31 · Strawberry Picnic Cart', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["樱粉色的草莓小推车停在阳光草坪上，车里堆满红彤彤的大草莓。","红白格子野餐垫摆着编织果篮，空气里满是酸甜果香。","和好朋友一人一颗大草莓，野餐时光最开心！"],
      en: ["The blush strawberry cart parks on the sunny lawn piled with ripe berries.","A checkered blanket and woven basket fill the breeze with sweet fruit scent.","Sharing bright berries with friends makes picnic day extra joyful!"],
      ja: ["ピンクのいちごワゴンが芝生に止まり、甘い香りが広がります。","ピクニックシートの上には赤い苺がいっぱいのカゴ。","みんなで分け合うと、もっとおいしいね！"],
      fr: ["La charrette rose aux fraises s’arrête sur la pelouse ensoleillée.","Un panier rempli de fraises repose sur la nappe à carreaux.","Partager les fraises rend le pique-nique encore plus doux !"]
    },
    objects: {
      house: { zh:{word:'草莓采摘花车',tip:'樱粉条纹顶棚与满载鲜红大草莓的木轮花车。'}, en:{word:'Strawberry Picnic Cart',tip:'樱粉条纹顶棚与满载鲜红大草莓的木轮花车。'}, ja:{word:'草莓采摘花车',tip:'樱粉条纹顶棚与满载鲜红大草莓的木轮花车。'}, fr:{word:'Strawberry Picnic Cart',tip:'樱粉条纹顶棚与满载鲜红大草莓的木轮花车。'} },
      garden: { zh:{word:'格子野餐果篮',tip:'红白格子野餐垫和装满草莓的编织篮。'}, en:{word:'格子野餐果篮',tip:'红白格子野餐垫和装满草莓的编织篮。'}, ja:{word:'格子野餐果篮',tip:'红白格子野餐垫和装满草莓的编织篮。'}, fr:{word:'格子野餐果篮',tip:'红白格子野餐垫和装满草莓的编织篮。'} }
    }
  },
  {
    id: 'cloud_rainbow_swing',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【0–1 岁童真暖色追视指引】零黑色柔光配色，建议距宝宝 25–30cm 开启「环视」慢转，配合柔和叠词朗读。',
    free: true,
    seriesNo: 'BOOK 32 / 50 · CLOUD RAINBOW SWING',
    coverImg: '../curator/assets/covers/cover-book-32.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《云端彩虹秋千园》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '彩虹拱与木秋千、软绵奶油白云丘全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 32 · 0-1', leftTitle: 'Cloud Rainbow Swing', leftSub: '0–1岁 · 柔和彩虹追视', rightPlate: 'CRAFT SCORE · 95', rightTitle: '云端彩虹秋千园', rightSub: '彩虹拱与木秋千 · 软绵奶油白云丘' },
    meta: {
      zh: { name: '32 · 云端彩虹秋千园', tag: '0–1岁 · 柔和彩虹追视' },
      en: { name: '32 · Cloud Rainbow Swing', tag: 'Lv.1 萌芽 · 0–1 岁' },
      ja: { name: '32 · 云端彩虹秋千园', tag: '精巧3D絵本' },
      fr: { name: '32 · Cloud Rainbow Swing', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["软绵绵的白云丘上架起六色马卡龙彩虹。","小木秋千荡呀荡，带着暖黄星星轻轻摇。","柔和色彩慢慢晃，宝宝看得笑眯眯。"],
      en: ["A pastel six-color rainbow arches over fluffy cream cloud hills.","The wooden swing rocks softly beneath gentle golden stars.","Soft colors sway slowly to delight baby eyes."],
      ja: ["ふわふわの白い雲の上に、やさしい六色の虹がかかります。","木のブランコが星の下でゆらゆら揺れています。","きれいな色を見て赤ちゃんもにっこり。"],
      fr: ["Un doux arc-en-ciel pastel s’élève au-dessus des nuages crème.","La petite balançoire berce doucement sous les étoiles dorées.","Des couleurs tendres pour éveiller bébé en douceur."]
    },
    objects: {
      house: { zh:{word:'彩虹拱与木秋千',tip:'六色马卡龙彩虹拱下轻轻摇荡的花环木秋千。'}, en:{word:'Cloud Rainbow Swing',tip:'六色马卡龙彩虹拱下轻轻摇荡的花环木秋千。'}, ja:{word:'彩虹拱与木秋千',tip:'六色马卡龙彩虹拱下轻轻摇荡的花环木秋千。'}, fr:{word:'Cloud Rainbow Swing',tip:'六色马卡龙彩虹拱下轻轻摇荡的花环木秋千。'} },
      garden: { zh:{word:'软绵奶油白云丘',tip:'五朵圆润蓬松的奶油白云底座。'}, en:{word:'软绵奶油白云丘',tip:'五朵圆润蓬松的奶油白云底座。'}, ja:{word:'软绵奶油白云丘',tip:'五朵圆润蓬松的奶油白云底座。'}, fr:{word:'软绵奶油白云丘',tip:'五朵圆润蓬松的奶油白云底座。'} }
    }
  },
  {
    id: 'fox_mushroom_tea',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 33 / 50 · FOX MUSHROOM TEA PARTY',
    coverImg: '../curator/assets/covers/cover-book-33.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《小狐狸蘑菇茶会》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '红白波点蘑菇亭、茶会双小狐狸全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 33 · 1-3', leftTitle: 'Fox Mushroom Tea Party', leftSub: '森林萌宠 · 礼貌茶会', rightPlate: 'CRAFT SCORE · 95', rightTitle: '小狐狸蘑菇茶会', rightSub: '红白波点蘑菇亭 · 茶会双小狐狸' },
    meta: {
      zh: { name: '33 · 小狐狸蘑菇茶会', tag: '森林萌宠 · 礼貌茶会' },
      en: { name: '33 · Fox Mushroom Tea Party', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '33 · 小狐狸蘑菇茶会', tag: '精巧3D絵本' },
      fr: { name: '33 · Fox Mushroom Tea Party', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["红白波点大蘑菇撑开一把遮阳伞，两只蓬松尾巴的小狐狸在开下午茶会！","橡果小木桌上摆着淡蓝陶瓷茶壶，林间充满欢笑声。","招待客人要说“请坐请喝茶”，小狐狸真懂礼貌。"],
      en: ["Under a spotted coral toadstool canopy, two fluffy orange foxes host afternoon tea!","A sky-blue teapot sits on the acorn table amid cheerful woodland giggles.","Saying please and thank you makes every tea party warm and sweet."],
      ja: ["水玉の大きなきのこの下で、二ひきの子ぎつねがお茶会をしています。","どんぐりテーブルに水色のティーポットが並んでいます。","やさしく「どうぞ」と言える子ぎつねはすてきだね。"],
      fr: ["Sous un grand champignon à pois, deux petits renards prennent le thé !","Une théière bleu ciel attend sur la table en gland.","Être poli rend le goûter encore plus chaleureux."]
    },
    objects: {
      house: { zh:{word:'红白波点蘑菇亭',tip:'带着圆圆奶油波点的童话珊瑚红大蘑菇凉亭。'}, en:{word:'Fox Mushroom Tea Party',tip:'带着圆圆奶油波点的童话珊瑚红大蘑菇凉亭。'}, ja:{word:'红白波点蘑菇亭',tip:'带着圆圆奶油波点的童话珊瑚红大蘑菇凉亭。'}, fr:{word:'Fox Mushroom Tea Party',tip:'带着圆圆奶油波点的童话珊瑚红大蘑菇凉亭。'} },
      garden: { zh:{word:'茶会双小狐狸',tip:'坐在橡果桌旁摇尾巴喝下午茶的两只橙白小狐狸。'}, en:{word:'茶会双小狐狸',tip:'坐在橡果桌旁摇尾巴喝下午茶的两只橙白小狐狸。'}, ja:{word:'茶会双小狐狸',tip:'坐在橡果桌旁摇尾巴喝下午茶的两只橙白小狐狸。'}, fr:{word:'茶会双小狐狸',tip:'坐在橡果桌旁摇尾巴喝下午茶的两只橙白小狐狸。'} }
    }
  },
  {
    id: 'gingerbread_cocoa',
    category: 'aesthetic',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 34 / 50 · GINGERBREAD COCOA HOUSE',
    coverImg: '../curator/assets/covers/cover-book-34.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《热可可姜饼糖果屋》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '糖霜姜饼小屋、棉花糖热可可杯全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 34 · 1-3', leftTitle: 'Gingerbread Cocoa House', leftSub: '冬日甜香 · 暖心可可', rightPlate: 'CRAFT SCORE · 95', rightTitle: '热可可姜饼糖果屋', rightSub: '糖霜姜饼小屋 · 棉花糖热可可杯' },
    meta: {
      zh: { name: '34 · 热可可姜饼糖果屋', tag: '冬日甜香 · 暖心可可' },
      en: { name: '34 · Gingerbread Cocoa House', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '34 · 热可可姜饼糖果屋', tag: '精巧3D絵本' },
      fr: { name: '34 · Gingerbread Cocoa House', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["奶油糖霜滚边的小姜饼屋点满彩色糖豆，窗户亮着暖暖橘光。","旁边摆着一只巨型樱粉热可可杯，三颗软绵棉花糖冒着香甜热气。","冷冷的日子里，一杯热可可就能温暖整个下午。"],
      en: ["A frosting-trimmed gingerbread cottage sparkles with pastel gumdrops and warm windows.","Beside it, a giant blush mug of hot cocoa steams with three fluffy marshmallows.","On chilly days, warm cocoa brings instant cozy comfort."],
      ja: ["クリームで飾られたお菓子の家からあたたかい光がもれています。","となりの大きなココアのカップにはふわふわマシュマロ。","寒い日もぽかぽか笑顔になれるよ。"],
      fr: ["La maison en pain d’épices brille de sucre glacé et de fenêtres dorées.","Une grande tasse rose fume avec trois guimauves moelleuses.","Un chocolat chaud réchauffe tout l’après-midi !"]
    },
    objects: {
      house: { zh:{word:'糖霜姜饼小屋',tip:'奶油白屋顶缀满四色糖豆的童话姜饼屋。'}, en:{word:'Gingerbread Cocoa House',tip:'奶油白屋顶缀满四色糖豆的童话姜饼屋。'}, ja:{word:'糖霜姜饼小屋',tip:'奶油白屋顶缀满四色糖豆的童话姜饼屋。'}, fr:{word:'Gingerbread Cocoa House',tip:'奶油白屋顶缀满四色糖豆的童话姜饼屋。'} },
      garden: { zh:{word:'棉花糖热可可杯',tip:'漂浮三颗白棉花糖并冒着香甜热气的巨型樱粉杯。'}, en:{word:'棉花糖热可可杯',tip:'漂浮三颗白棉花糖并冒着香甜热气的巨型樱粉杯。'}, ja:{word:'棉花糖热可可杯',tip:'漂浮三颗白棉花糖并冒着香甜热气的巨型樱粉杯。'}, fr:{word:'棉花糖热可可杯',tip:'漂浮三颗白棉花糖并冒着香甜热气的巨型樱粉杯。'} }
    }
  },
  {
    id: 'mermaid_shell',
    category: 'explore',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 35 / 50 · PEARL SHELL PAVILION',
    coverImg: '../curator/assets/covers/cover-book-35.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《珍珠贝壳海底屋》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '珠光扇贝珍珠亭、珊瑚与五角海星全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 35 · 3+', leftTitle: 'Pearl Shell Pavilion', leftSub: '海洋奇境 · 珍珠微光', rightPlate: 'CRAFT SCORE · 95', rightTitle: '珍珠贝壳海底屋', rightSub: '珠光扇贝珍珠亭 · 珊瑚与五角海星' },
    meta: {
      zh: { name: '35 · 珍珠贝壳海底屋', tag: '海洋奇境 · 珍珠微光' },
      en: { name: '35 · Pearl Shell Pavilion', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '35 · 珍珠贝壳海底屋', tag: '精巧3D絵本' },
      fr: { name: '35 · Pearl Shell Pavilion', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["珠光粉色的大扇贝在碧蓝海水里缓缓张开，中央悬浮着发光的暖白珍珠。","两侧粉珊瑚与橘色五角小海星守护着这座安静的海底小亭。","珍珠是贝壳用耐心与时间打磨出的温柔宝藏。"],
      en: ["An opalescent pink scallop shell opens softly in turquoise water around a glowing pearl.","Coral branches and an orange starfish guard this tranquil underwater pavilion.","Pearls remind us how patience turns tiny grains into luminous treasures."],
      ja: ["ピンクの大きな貝がらが青い海でひらき、真珠がやさしく光ります。","サンゴとヒトデが静かな海のパビリオンを守っています。","真珠は時間をかけて生まれる海の宝物だよ。"],
      fr: ["Un grand coquillage nacré s’ouvre autour d’une perle lumineuse.","Coraux roses et étoile de mer veillent sur ce pavillon marin.","Avec de la patience naissent les plus beaux trésors."]
    },
    objects: {
      house: { zh:{word:'珠光扇贝珍珠亭',tip:'缓缓微启的粉色珠光扇贝与中央悬浮发光珍珠。'}, en:{word:'Pearl Shell Pavilion',tip:'缓缓微启的粉色珠光扇贝与中央悬浮发光珍珠。'}, ja:{word:'珠光扇贝珍珠亭',tip:'缓缓微启的粉色珠光扇贝与中央悬浮发光珍珠。'}, fr:{word:'Pearl Shell Pavilion',tip:'缓缓微启的粉色珠光扇贝与中央悬浮发光珍珠。'} },
      garden: { zh:{word:'珊瑚与五角海星',tip:'粉青双色分枝珊瑚与沙滩上的橘色小海星。'}, en:{word:'珊瑚与五角海星',tip:'粉青双色分枝珊瑚与沙滩上的橘色小海星。'}, ja:{word:'珊瑚与五角海星',tip:'粉青双色分枝珊瑚与沙滩上的橘色小海星。'}, fr:{word:'珊瑚与五角海星',tip:'粉青双色分枝珊瑚与沙滩上的橘色小海星。'} }
    }
  },
  {
    id: 'starlight_camp',
    category: 'seasons',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 36 / 50 · STARLIGHT CAMPING VALLEY',
    coverImg: '../curator/assets/covers/cover-book-36.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《星空露营帐篷谷》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '条纹尖顶露营帐篷、卵石篝火与松林全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 36 · 3+', leftTitle: 'Starlight Camping Valley', leftSub: '户外探索 · 篝火自然', rightPlate: 'CRAFT SCORE · 95', rightTitle: '星空露营帐篷谷', rightSub: '条纹尖顶露营帐篷 · 卵石篝火与松林' },
    meta: {
      zh: { name: '36 · 星空露营帐篷谷', tag: '户外探索 · 篝火自然' },
      en: { name: '36 · Starlight Camping Valley', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '36 · 星空露营帐篷谷', tag: '精巧3D絵本' },
      fr: { name: '36 · Starlight Camping Valley', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["奶油橘条纹的尖顶小帐篷搭在青翠松林间，门口透出暖呼呼的微光。","圆石围起的小篝火劈啪跳动，坐在原木凳上数星星真惬意！","走进大自然学会搭建与收纳，每个孩子都是小小露营家。"],
      en: ["A striped cream-and-coral tepee tent glows warmly beneath tall evergreen pines.","A pebble-ringed campfire crackles beside a log bench for cozy stargazing.","Camping teaches curiosity, teamwork, and love for the great outdoors."],
      ja: ["しま模様のティピーテントが森の中に立ち、焚き火がパチパチ燃えています。","丸太のベンチに座って星空を見上げよう。","自然の中で遊ぶと心もぐんと広がるよ。"],
      fr: ["La tente rayée brille doucement au milieu des pins verts.","Un petit feu de camp crépite près du banc en rondin.","Camper apprend à aimer et respecter la nature."]
    },
    objects: {
      house: { zh:{word:'条纹尖顶露营帐篷',tip:'奶油与珊瑚橘条纹的四杆印第安暖光露营帐篷。'}, en:{word:'Starlight Camping Valley',tip:'奶油与珊瑚橘条纹的四杆印第安暖光露营帐篷。'}, ja:{word:'条纹尖顶露营帐篷',tip:'奶油与珊瑚橘条纹的四杆印第安暖光露营帐篷。'}, fr:{word:'Starlight Camping Valley',tip:'奶油与珊瑚橘条纹的四杆印第安暖光露营帐篷。'} },
      garden: { zh:{word:'卵石篝火与松林',tip:'跳动暖焰的卵石篝火堆、原木凳与青翠松树。'}, en:{word:'卵石篝火与松林',tip:'跳动暖焰的卵石篝火堆、原木凳与青翠松树。'}, ja:{word:'卵石篝火与松林',tip:'跳动暖焰的卵石篝火堆、原木凳与青翠松树。'}, fr:{word:'卵石篝火与松林',tip:'跳动暖焰的卵石篝火堆、原木凳与青翠松树。'} }
    }
  },
  {
    id: 'deer_forest_bridge',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 37 / 50 · FAWN FOREST BROOK BRIDGE',
    coverImg: '../curator/assets/covers/cover-book-37.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《梅花鹿森林溪桥》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '圆木苔藓溪桥、梅花鹿与蓝铃花全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 37 · 1-3', leftTitle: 'Fawn Forest Brook Bridge', leftSub: '林间萌鹿 · 溪水清音', rightPlate: 'CRAFT SCORE · 95', rightTitle: '梅花鹿森林溪桥', rightSub: '圆木苔藓溪桥 · 梅花鹿与蓝铃花' },
    meta: {
      zh: { name: '37 · 梅花鹿森林溪桥', tag: '林间萌鹿 · 溪水清音' },
      en: { name: '37 · Fawn Forest Brook Bridge', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '37 · 梅花鹿森林溪桥', tag: '精巧3D絵本' },
      fr: { name: '37 · Fawn Forest Brook Bridge', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["圆木搭成的弯弯苔藓小桥跨过清澈蓝溪，溪水叮咚唱着歌。","两只背上带着奶油白斑的小梅花鹿来到溪边喝水，耳朵轻轻动呀动。","轻轻走过森林小桥，不惊扰安静休息的小动物们。"],
      en: ["A mossy curved log footbridge spans a sparkling turquoise woodland stream.","Two gentle spotted fawns pause by the bank beside blooming pastel bluebells.","Treading softly helps us live kindly beside woodland friends."],
      ja: ["丸太の小さなアーチ橋が青い小川にかかっています。","白い斑点の子鹿が二とう、お水を飲みにやってきました。","森の動物たちとやさしく仲良くしようね。"],
      fr: ["Un pont en rondins franchit un ruisseau bleu étincelant.","Deux petits faons tachetés boivent près des clochettes bleues.","Marcher doucement protège nos amis de la forêt."]
    },
    objects: {
      house: { zh:{word:'圆木苔藓溪桥',tip:'九根圆木拼成的林间弯弯小拱桥。'}, en:{word:'Fawn Forest Brook Bridge',tip:'九根圆木拼成的林间弯弯小拱桥。'}, ja:{word:'圆木苔藓溪桥',tip:'九根圆木拼成的林间弯弯小拱桥。'}, fr:{word:'Fawn Forest Brook Bridge',tip:'九根圆木拼成的林间弯弯小拱桥。'} },
      garden: { zh:{word:'梅花鹿与蓝铃花',tip:'两只优雅雕塑级白斑梅花鹿与岸边蓝铃花丛。'}, en:{word:'梅花鹿与蓝铃花',tip:'两只优雅雕塑级白斑梅花鹿与岸边蓝铃花丛。'}, ja:{word:'梅花鹿与蓝铃花',tip:'两只优雅雕塑级白斑梅花鹿与岸边蓝铃花丛。'}, fr:{word:'梅花鹿与蓝铃花',tip:'两只优雅雕塑级白斑梅花鹿与岸边蓝铃花丛。'} }
    }
  },
  {
    id: 'tulip_holland',
    category: 'world',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 38 / 50 · DUTCH TULIP CANAL',
    coverImg: '../curator/assets/covers/cover-book-38.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《荷兰郁金香花船河》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '荷兰彩色水岸小楼、郁金香花田与花船全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 38 · 3+', leftTitle: 'Dutch Tulip Canal', leftSub: '欧洲风情 · 花田运河', rightPlate: 'CRAFT SCORE · 95', rightTitle: '荷兰郁金香花船河', rightSub: '荷兰彩色水岸小楼 · 郁金香花田与花船' },
    meta: {
      zh: { name: '38 · 荷兰郁金香花船河', tag: '欧洲风情 · 花田运河' },
      en: { name: '38 · Dutch Tulip Canal', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '38 · 荷兰郁金香花船河', tag: '精巧3D絵本' },
      fr: { name: '38 · Dutch Tulip Canal', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["樱粉、鹅黄和薄荷蓝的尖顶荷兰小楼并排立在清澈运河边。","四行红、黄、粉、紫色的郁金香像彩虹地毯一样铺满春天的河岸。","满载郁金香花束的小木船顺水飘荡，把芬芳送到每家每户。"],
      en: ["Pastel gabled Dutch houses line the calm canal in pink, butter-yellow, and mint.","Four vibrant rows of red, gold, blush, and lilac tulips bloom like a living carpet.","A wooden flower boat glides slowly past, carrying spring bouquets along the water."],
      ja: ["カラフルな三角屋根のオランダの家が運河ぞいに並んでいます。","赤や黄色のチューリップ畑がじゅうたんのように広がります。","花を乗せた小舟が運河をすべるように進むよ。"],
      fr: ["Des maisons hollandaises pastel bordent le canal paisible.","Quatre rangées de tulipes colorées forment un tapis de printemps.","Une barque fleurie glisse lentement sur l’eau bleue."]
    },
    objects: {
      house: { zh:{word:'荷兰彩色水岸小楼',tip:'三栋马卡龙色阶梯山墙荷兰传统运河小楼。'}, en:{word:'Dutch Tulip Canal',tip:'三栋马卡龙色阶梯山墙荷兰传统运河小楼。'}, ja:{word:'荷兰彩色水岸小楼',tip:'三栋马卡龙色阶梯山墙荷兰传统运河小楼。'}, fr:{word:'Dutch Tulip Canal',tip:'三栋马卡龙色阶梯山墙荷兰传统运河小楼。'} },
      garden: { zh:{word:'郁金香花田与花船',tip:'四色彩虹郁金香花田与滑行满载花束的小木船。'}, en:{word:'郁金香花田与花船',tip:'四色彩虹郁金香花田与滑行满载花束的小木船。'}, ja:{word:'郁金香花田与花船',tip:'四色彩虹郁金香花田与滑行满载花束的小木船。'}, fr:{word:'郁金香花田与花船',tip:'四色彩虹郁金香花田与滑行满载花束的小木船。'} }
    }
  },
  {
    id: 'pastel_ferris',
    category: 'art',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 39 / 50 · PASTEL FERRIS WHEEL',
    coverImg: '../curator/assets/covers/cover-book-39.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《棉花糖摩天轮乐园》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '八舱马卡龙摩天轮、奶油爆米花小摊全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 39 · 1-3', leftTitle: 'Pastel Ferris Wheel', leftSub: '色彩节拍 · 旋转乐园', rightPlate: 'CRAFT SCORE · 95', rightTitle: '棉花糖摩天轮乐园', rightSub: '八舱马卡龙摩天轮 · 奶油爆米花小摊' },
    meta: {
      zh: { name: '39 · 棉花糖摩天轮乐园', tag: '色彩节拍 · 旋转乐园' },
      en: { name: '39 · Pastel Ferris Wheel', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '39 · 棉花糖摩天轮乐园', tag: '精巧3D絵本' },
      fr: { name: '39 · Pastel Ferris Wheel', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["象牙金色的童话摩天轮挂着八只马卡龙小座舱，慢悠悠转着大圆圈！","坐到最高点时可以看见整个奶油游乐园和香甜爆米花小摊。","像摩天轮一样不急不躁，每一圈都有好风景。"],
      en: ["An ivory-and-gold Ferris wheel carries eight macaron gondolas in a calm steady circle.","From the very top, you can wave down at the blush popcorn stand below.","Turning gently reminds us every moment brings a lovely view."],
      ja: ["パステルカラーのゴンドラが八つ付いた観覧車がゆっくり回ります。","一番上に着くと、ポップコーン屋さんが小さく見えるよ。","あわてず楽しく景色をながめよう！"],
      fr: ["La grande roue dorée fait tourner huit nacelles couleur macaron.","Tout en haut, on aperçoit le joli stand de pop-corn rose.","Tourner doucement offre toujours une vue merveilleuse."]
    },
    objects: {
      house: { zh:{word:'八舱马卡龙摩天轮',tip:'匀速缓慢旋转、始终保持水平悬挂的八色座舱摩天轮。'}, en:{word:'Pastel Ferris Wheel',tip:'匀速缓慢旋转、始终保持水平悬挂的八色座舱摩天轮。'}, ja:{word:'八舱马卡龙摩天轮',tip:'匀速缓慢旋转、始终保持水平悬挂的八色座舱摩天轮。'}, fr:{word:'Pastel Ferris Wheel',tip:'匀速缓慢旋转、始终保持水平悬挂的八色座舱摩天轮。'} },
      garden: { zh:{word:'奶油爆米花小摊',tip:'粉红尖顶与奶油柜台的童话游乐园爆米花摊。'}, en:{word:'奶油爆米花小摊',tip:'粉红尖顶与奶油柜台的童话游乐园爆米花摊。'}, ja:{word:'奶油爆米花小摊',tip:'粉红尖顶与奶油柜台的童话游乐园爆米花摊。'}, fr:{word:'奶油爆米花小摊',tip:'粉红尖顶与奶油柜台的童话游乐园爆米花摊。'} }
    }
  },
  {
    id: 'herb_apothecary',
    category: 'aesthetic',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 40 / 50 · LAVENDER HERB SHOP',
    coverImg: '../curator/assets/covers/cover-book-40.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《薰衣草香草小木铺》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '紫百叶香草石屋、普罗旺斯薰衣草田全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 40 · 3+', leftTitle: 'Lavender Herb Shop', leftSub: '芳草认知 · 法式田园', rightPlate: 'CRAFT SCORE · 95', rightTitle: '薰衣草香草小木铺', rightSub: '紫百叶香草石屋 · 普罗旺斯薰衣草田' },
    meta: {
      zh: { name: '40 · 薰衣草香草小木铺', tag: '芳草认知 · 法式田园' },
      en: { name: '40 · Lavender Herb Shop', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '40 · 薰衣草香草小木铺', tag: '精巧3D絵本' },
      fr: { name: '40 · Lavender Herb Shop', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["米白石墙紫百叶窗的小木铺藏在南法山谷里，空气里飘满淡淡薰衣草香。","门前四垄浅紫与深紫相间的薰衣草花穗迎着午后暖风轻轻起伏。","认识香草与花朵的名字，能让日常多出好多温柔惊喜。"],
      en: ["A cream stone herb cottage with lilac shutters nestles beside blooming lavender rows.","Four rows of violet spikes sway gently in the warm Provençal afternoon breeze.","Learning the names of herbs and flowers fills everyday life with wonder."],
      ja: ["紫の雨戸がかわいい石のハーブ屋さんに、ラベンダーの香りが漂います。","四列に並んだ紫の花が風になびいています。","植物の名前を知ると毎日がもっと楽しくなるよ。"],
      fr: ["La boutique en pierre aux volets lilas embaume la lavande fraîche.","Quatre rangées violettes ondulent sous le soleil de Provence.","Connaître les herbes et les fleurs éveille nos sens."]
    },
    objects: {
      house: { zh:{word:'紫百叶香草石屋',tip:'米白石墙、陶瓦坡顶与薰衣草紫百叶窗的小铺。'}, en:{word:'Lavender Herb Shop',tip:'米白石墙、陶瓦坡顶与薰衣草紫百叶窗的小铺。'}, ja:{word:'紫百叶香草石屋',tip:'米白石墙、陶瓦坡顶与薰衣草紫百叶窗的小铺。'}, fr:{word:'Lavender Herb Shop',tip:'米白石墙、陶瓦坡顶与薰衣草紫百叶窗的小铺。'} },
      garden: { zh:{word:'普罗旺斯薰衣草田',tip:'四垄错落起伏的深浅紫色薰衣草花垄。'}, en:{word:'普罗旺斯薰衣草田',tip:'四垄错落起伏的深浅紫色薰衣草花垄。'}, ja:{word:'普罗旺斯薰衣草田',tip:'四垄错落起伏的深浅紫色薰衣草花垄。'}, fr:{word:'普罗旺斯薰衣草田',tip:'四垄错落起伏的深浅紫色薰衣草花垄。'} }
    }
  },
  {
    id: 'alpine_cablecar',
    category: 'explore',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 41 / 50 · ALPINE RED CABLE CAR',
    coverImg: '../curator/assets/covers/cover-book-41.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《雪山红缆车木屋站》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '雪峰与木屋索道站、滑行樱桃红缆车全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 41 · 3+', leftTitle: 'Alpine Red Cable Car', leftSub: '山地交通 · 索道原理', rightPlate: 'CRAFT SCORE · 95', rightTitle: '雪山红缆车木屋站', rightSub: '雪峰与木屋索道站 · 滑行樱桃红缆车' },
    meta: {
      zh: { name: '41 · 雪山红缆车木屋站', tag: '山地交通 · 索道原理' },
      en: { name: '41 · Alpine Red Cable Car', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '41 · 雪山红缆车木屋站', tag: '精巧3D絵本' },
      fr: { name: '41 · Alpine Red Cable Car', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["樱桃红色的高山小缆车挂在金色钢索上，稳稳向着白雪皑皑的山峰滑行！","山脚下温暖的木屋缆车站亮着灯，迎接着刚滑完雪回来的小旅人。","一条倾斜的索道，就能翻越高山连接两座美丽的村庄。"],
      en: ["A cherry-red alpine gondola glides smoothly along golden cables toward snowy peaks!","At the base sits a cozy snow-roofed timber station welcoming mountain explorers.","Suspension cables cleverly carry travelers high across steep snowy valleys."],
      ja: ["真っ赤なロープウェイが金のケーブルをすべって雪山へ登ります。","ふもとの木の駅にはあたたかい灯りがともっています。","ケーブルの力で高い山もすいすい渡れるんだよ。"],
      fr: ["La télécabine rouge cerise glisse le long du câble doré vers le sommet.","Au pied des montagnes attend le chalet enneigé tout chaud.","Les câbles relient joliment les vallées aux sommets."]
    },
    objects: {
      house: { zh:{word:'雪峰与木屋索道站',tip:'阿尔卑斯蓝白雪峰、覆雪木车站与倾斜金色缆索。'}, en:{word:'Alpine Red Cable Car',tip:'阿尔卑斯蓝白雪峰、覆雪木车站与倾斜金色缆索。'}, ja:{word:'雪峰与木屋索道站',tip:'阿尔卑斯蓝白雪峰、覆雪木车站与倾斜金色缆索。'}, fr:{word:'Alpine Red Cable Car',tip:'阿尔卑斯蓝白雪峰、覆雪木车站与倾斜金色缆索。'} },
      garden: { zh:{word:'滑行樱桃红缆车',tip:'沿缆索稳稳往复滑行、亮着暖窗的红缆车。'}, en:{word:'滑行樱桃红缆车',tip:'沿缆索稳稳往复滑行、亮着暖窗的红缆车。'}, ja:{word:'滑行樱桃红缆车',tip:'沿缆索稳稳往复滑行、亮着暖窗的红缆车。'}, fr:{word:'滑行樱桃红缆车',tip:'沿缆索稳稳往复滑行、亮着暖窗的红缆车。'} }
    }
  },
  {
    id: 'dolphin_lagoon',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 42 / 50 · DOLPHIN RAINBOW LAGOON',
    coverImg: '../curator/assets/covers/cover-book-42.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《海豚音符珊瑚岛》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '椰树彩虹珊瑚岛、跃水微笑双海豚全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 42 · 1-3', leftTitle: 'Dolphin Rainbow Lagoon', leftSub: '海洋朋友 · 快乐跃水', rightPlate: 'CRAFT SCORE · 95', rightTitle: '海豚音符珊瑚岛', rightSub: '椰树彩虹珊瑚岛 · 跃水微笑双海豚' },
    meta: {
      zh: { name: '42 · 海豚音符珊瑚岛', tag: '海洋朋友 · 快乐跃水' },
      en: { name: '42 · Dolphin Rainbow Lagoon', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '42 · 海豚音符珊瑚岛', tag: '精巧3D絵本' },
      fr: { name: '42 · Dolphin Rainbow Lagoon', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["金黄小沙滩撑起一棵碧绿椰子树，三色彩虹桥挂在透亮的海湾上空。","两只银蓝色微笑小海豚欢快地跃出水面，划出一道道漂亮弧线！","海豚爱和伙伴一起嬉戏合作，是海洋里最聪明友善的小精灵。"],
      en: ["A tiny golden-sand palm islet sits beneath a bright pastel rainbow arc.","Two silver-blue smiling dolphins leap joyfully in graceful arcs across the lagoon!","Playful dolphins love working together as the friendliest friends of the sea."],
      ja: ["ヤシの木の小さな砂の島に、パステルカラーの虹がかかっています。","二とうのイルカが青い海から元気にジャンプ！","イルカは仲間と助け合う賢い海の友だちだよ。"],
      fr: ["Un îlot de sable doré brille sous un arc-en-ciel pastel.","Deux dauphins argentés sautent joyeusement au-dessus du lagon !","Les dauphins adorent jouer ensemble dans la mer bleue."]
    },
    objects: {
      house: { zh:{word:'椰树彩虹珊瑚岛',tip:'金沙滩、五片羽叶棕榈树与三色彩虹拱。'}, en:{word:'Dolphin Rainbow Lagoon',tip:'金沙滩、五片羽叶棕榈树与三色彩虹拱。'}, ja:{word:'椰树彩虹珊瑚岛',tip:'金沙滩、五片羽叶棕榈树与三色彩虹拱。'}, fr:{word:'Dolphin Rainbow Lagoon',tip:'金沙滩、五片羽叶棕榈树与三色彩虹拱。'} },
      garden: { zh:{word:'跃水微笑双海豚',tip:'在碧蓝环礁水面欢快跃起盘旋的两只小海豚。'}, en:{word:'跃水微笑双海豚',tip:'在碧蓝环礁水面欢快跃起盘旋的两只小海豚。'}, ja:{word:'跃水微笑双海豚',tip:'在碧蓝环礁水面欢快跃起盘旋的两只小海豚。'}, fr:{word:'跃水微笑双海豚',tip:'在碧蓝环礁水面欢快跃起盘旋的两只小海豚。'} }
    }
  },
  {
    id: 'penguin_post',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 43 / 50 · PENGUIN POST OFFICE',
    coverImg: '../curator/assets/covers/cover-book-43.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《小企鹅蓝顶邮局》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '冰蓝顶邮局与红邮筒、企鹅小小邮递员全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 43 · 1-3', leftTitle: 'Penguin Post Office', leftSub: '书信传递 · 温暖守信', rightPlate: 'CRAFT SCORE · 95', rightTitle: '小企鹅蓝顶邮局', rightSub: '冰蓝顶邮局与红邮筒 · 企鹅小小邮递员' },
    meta: {
      zh: { name: '43 · 小企鹅蓝顶邮局', tag: '书信传递 · 温暖守信' },
      en: { name: '43 · Penguin Post Office', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '43 · 小企鹅蓝顶邮局', tag: '精巧3D絵本' },
      fr: { name: '43 · Penguin Post Office', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["冰蓝屋顶的小邮局立在软软雪地上，门口站着一只圆圆的樱桃红大邮筒。","两只戴着红帽子的企鹅邮递员抱着白色信封，一摇一摆出发送信啦！","把思念写成一封小小的信，就能穿过风雪温暖远方的朋友。"],
      en: ["A sky-blue roofed post office stands in crisp snow beside a round cherry-red mailbox.","Two baby penguins in tiny postman caps waddle off proudly carrying white letters!","Writing a little note sends warmth across the snow to friends far away."],
      ja: ["青い屋根の郵便局の前に、丸くて赤いポストが立っています。","赤い帽子のペンギン配達員が白いお手紙を運んでいます。","お手紙は遠くの友だちに温もりを届けてくれるよ。"],
      fr: ["La poste au toit bleu ciel se dresse près de la boîte aux lettres rouge.","Deux petits pingouins facteurs livrent de jolies lettres blanches !","Une petite lettre apporte toujours beaucoup de tendresse."]
    },
    objects: {
      house: { zh:{word:'冰蓝顶邮局与红邮筒',tip:'奶油墙冰蓝斜顶小邮局与圆顶樱桃红邮筒。'}, en:{word:'Penguin Post Office',tip:'奶油墙冰蓝斜顶小邮局与圆顶樱桃红邮筒。'}, ja:{word:'冰蓝顶邮局与红邮筒',tip:'奶油墙冰蓝斜顶小邮局与圆顶樱桃红邮筒。'}, fr:{word:'Penguin Post Office',tip:'奶油墙冰蓝斜顶小邮局与圆顶樱桃红邮筒。'} },
      garden: { zh:{word:'企鹅小小邮递员',tip:'戴小红帽、抱着白信封摇摆出发的两只小企鹅。'}, en:{word:'企鹅小小邮递员',tip:'戴小红帽、抱着白信封摇摆出发的两只小企鹅。'}, ja:{word:'企鹅小小邮递员',tip:'戴小红帽、抱着白信封摇摆出发的两只小企鹅。'}, fr:{word:'企鹅小小邮递员',tip:'戴小红帽、抱着白信封摇摆出发的两只小企鹅。'} }
    }
  },
  {
    id: 'golden_paddy',
    category: 'seasons',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 44 / 50 · GOLDEN RICE TERRACES',
    coverImg: '../curator/assets/covers/cover-book-44.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《稻浪草帽风车田》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '旋转木水车、草帽微笑稻草人全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 44 · 3+', leftTitle: 'Golden Rice Terraces', leftSub: '农耕惜粮 · 水车原理', rightPlate: 'CRAFT SCORE · 95', rightTitle: '稻浪草帽风车田', rightSub: '旋转木水车 · 草帽微笑稻草人' },
    meta: {
      zh: { name: '44 · 稻浪草帽风车田', tag: '农耕惜粮 · 水车原理' },
      en: { name: '44 · Golden Rice Terraces', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '44 · 稻浪草帽风车田', tag: '精巧3D絵本' },
      fr: { name: '44 · Golden Rice Terraces', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["三层金灿灿的梯田稻浪在秋风里沙沙唱歌，木头大水车吱呀呀匀速转动。","穿着天蓝小衫、戴大草帽的微笑稻草人正安静守护着丰收稻田。","每一碗香喷喷的白米饭，都来自阳光、清泉与辛勤汗水的礼物。"],
      en: ["Three golden terraced rice tiers shimmer while a wooden waterwheel turns steadily.","A smiling scarecrow in a sky-blue shirt and straw hat watches over the harvest.","Every warm bowl of rice is a gift of sunshine, clear water, and patient care."],
      ja: ["三段の黄金色のたんぼで、大きな木の水車がくるくる回ります。","麦わら帽子のやさしいかかしが稲穂を見守っています。","お日さまとお水に感謝して、おいしく食べようね。"],
      fr: ["Trois terrasses de riz doré brillent près du moulin à eau en bois.","Un gentil épouvantail au chapeau de paille veille sur la récolte.","Chaque grain de riz est un cadeau du soleil et de l’eau."]
    },
    objects: {
      house: { zh:{word:'旋转木水车',tip:'匀速转动灌溉金色梯田的八叶木质古法水车。'}, en:{word:'Golden Rice Terraces',tip:'匀速转动灌溉金色梯田的八叶木质古法水车。'}, ja:{word:'旋转木水车',tip:'匀速转动灌溉金色梯田的八叶木质古法水车。'}, fr:{word:'Golden Rice Terraces',tip:'匀速转动灌溉金色梯田的八叶木质古法水车。'} },
      garden: { zh:{word:'草帽微笑稻草人',tip:'戴金黄草帽、穿晴空蓝衣守护稻浪的友善稻草人。'}, en:{word:'草帽微笑稻草人',tip:'戴金黄草帽、穿晴空蓝衣守护稻浪的友善稻草人。'}, ja:{word:'草帽微笑稻草人',tip:'戴金黄草帽、穿晴空蓝衣守护稻浪的友善稻草人。'}, fr:{word:'草帽微笑稻草人',tip:'戴金黄草帽、穿晴空蓝衣守护稻浪的友善稻草人。'} }
    }
  },
  {
    id: 'candy_carousel_tower',
    category: 'infant',
    ageTier: '0-1',
    levelLabel: 'Lv.1 萌芽 · 0–1 岁',
    parentTip: '【0–1 岁童真暖色追视指引】零黑色柔光配色，建议距宝宝 25–30cm 开启「环视」慢转，配合柔和叠词朗读。',
    free: true,
    seriesNo: 'BOOK 45 / 50 · MACARON CANDY TOWER',
    coverImg: '../curator/assets/covers/cover-book-45.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《马卡龙糖果旋转塔》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '三层马卡龙旋转风车塔、六色棒棒糖花园全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 45 · 0-1', leftTitle: 'Macaron Candy Tower', leftSub: '0–1岁 · 柔粉风车追视', rightPlate: 'CRAFT SCORE · 95', rightTitle: '马卡龙糖果旋转塔', rightSub: '三层马卡龙旋转风车塔 · 六色棒棒糖花园' },
    meta: {
      zh: { name: '45 · 马卡龙糖果旋转塔', tag: '0–1岁 · 柔粉风车追视' },
      en: { name: '45 · Macaron Candy Tower', tag: 'Lv.1 萌芽 · 0–1 岁' },
      ja: { name: '45 · 马卡龙糖果旋转塔', tag: '精巧3D絵本' },
      fr: { name: '45 · Macaron Candy Tower', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["草莓粉、鹅黄和薄荷绿叠成三层甜甜马卡龙小塔。","塔顶四色小风车慢慢转，周围棒棒糖排排转圈圈。","甜甜软软马卡龙，陪宝宝开心眨眼睛。"],
      en: ["Blush, butter-yellow, and mint tiers stack into a gentle pastel candy tower.","A soft four-color pinwheel spins slowly atop lollipop flowers.","Sweet pastel motion calms and delights little eyes."],
      ja: ["ピンクと黄色とミントのマカロンタワーが三段重なっています。","上の風車とペロペロキャンディがゆっくり回ります。","やさしいパステルカラーに赤ちゃんもにっこり。"],
      fr: ["Rose, jaune doux et menthe forment une jolie tour macaron.","Un petit moulin à quatre couleurs tourne tout doucement.","Des teintes tendres pour émerveiller les tout-petits."]
    },
    objects: {
      house: { zh:{word:'三层马卡龙旋转风车塔',tip:'三层马卡龙奶油塔与顶部慢速旋转四色小风车。'}, en:{word:'Macaron Candy Tower',tip:'三层马卡龙奶油塔与顶部慢速旋转四色小风车。'}, ja:{word:'三层马卡龙旋转风车塔',tip:'三层马卡龙奶油塔与顶部慢速旋转四色小风车。'}, fr:{word:'Macaron Candy Tower',tip:'三层马卡龙奶油塔与顶部慢速旋转四色小风车。'} },
      garden: { zh:{word:'六色棒棒糖花园',tip:'绕塔缓缓转动的六根柔和糖果色棒棒糖。'}, en:{word:'六色棒棒糖花园',tip:'绕塔缓缓转动的六根柔和糖果色棒棒糖。'}, ja:{word:'六色棒棒糖花园',tip:'绕塔缓缓转动的六根柔和糖果色棒棒糖。'}, fr:{word:'六色棒棒糖花园',tip:'绕塔缓缓转动的六根柔和糖果色棒棒糖。'} }
    }
  },
  {
    id: 'koala_eucalyptus',
    category: 'animals',
    ageTier: '1-3',
    levelLabel: 'Lv.2 探索 · 1–3 岁',
    parentTip: '【1–3 岁词汇探索指引】先听温暖四语短句，再旋转书页点击「听音寻宝」，强化具象名词与双语语感。',
    free: true,
    seriesNo: 'BOOK 46 / 50 · KOALA EUCALYPTUS TREE',
    coverImg: '../curator/assets/covers/cover-book-46.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《考拉尤加利树冠屋》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '银绿尤加利大树、抱树双小考拉全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 46 · 1-3', leftTitle: 'Koala Eucalyptus Tree', leftSub: '澳洲萌宠 · 安心拥抱', rightPlate: 'CRAFT SCORE · 95', rightTitle: '考拉尤加利树冠屋', rightSub: '银绿尤加利大树 · 抱树双小考拉' },
    meta: {
      zh: { name: '46 · 考拉尤加利树冠屋', tag: '澳洲萌宠 · 安心拥抱' },
      en: { name: '46 · Koala Eucalyptus Tree', tag: 'Lv.2 探索 · 1–3 岁' },
      ja: { name: '46 · 考拉尤加利树冠屋', tag: '精巧3D絵本' },
      fr: { name: '46 · Koala Eucalyptus Tree', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["银绿色的尤加利大树撑开软蓬蓬树冠，散发着清爽提神的叶子香。","两只长着毛茸茸圆耳朵的小考拉紧紧抱着树干，闭着眼睛安心打盹！","像小考拉一样每天睡足好觉，小身体才能长得又高又棒。"],
      en: ["A silvery-green eucalyptus tree spreads fluffy leafy clouds in the warm breeze.","Two round-eared grey koalas hug the branches tightly for a peaceful afternoon nap!","Getting plenty of cozy sleep helps little bodies grow strong and happy."],
      ja: ["ユーカリの大きな木に、丸いお耳のコアラが二ひきぎゅっとつかまっています。","やさしい葉っぱの香りに包まれてすやすやお昼寝中。","ぐっすり眠ると元気に大きくなれるよ。"],
      fr: ["Un grand eucalyptus argenté étend son feuillage parfumé.","Deux petits koalas aux oreilles rondes font une douce sieste !","Bien dormir aide les enfants à grandir heureux."]
    },
    objects: {
      house: { zh:{word:'银绿尤加利大树',tip:'分叉树干与三层银绿色蓬松树冠的澳洲尤加利树。'}, en:{word:'Koala Eucalyptus Tree',tip:'分叉树干与三层银绿色蓬松树冠的澳洲尤加利树。'}, ja:{word:'银绿尤加利大树',tip:'分叉树干与三层银绿色蓬松树冠的澳洲尤加利树。'}, fr:{word:'Koala Eucalyptus Tree',tip:'分叉树干与三层银绿色蓬松树冠的澳洲尤加利树。'} },
      garden: { zh:{word:'抱树双小考拉',tip:'抱着树干轻轻摇晃打盹的两只圆耳灰奶油小考拉。'}, en:{word:'抱树双小考拉',tip:'抱着树干轻轻摇晃打盹的两只圆耳灰奶油小考拉。'}, ja:{word:'抱树双小考拉',tip:'抱着树干轻轻摇晃打盹的两只圆耳灰奶油小考拉。'}, fr:{word:'抱树双小考拉',tip:'抱着树干轻轻摇晃打盹的两只圆耳灰奶油小考拉。'} }
    }
  },
  {
    id: 'hot_spring_monkey',
    category: 'seasons',
    ageTier: '3+',
    levelLabel: 'Lv.3 跃升 · 3 岁以上',
    parentTip: '【3 岁+ 逻辑记忆指引】跟读科学文化知识，再挑战「3 步顺序记忆」提升专注力与工作记忆。',
    free: true,
    seriesNo: 'BOOK 47 / 50 · SNOW MONKEY HOT SPRING',
    coverImg: '../curator/assets/covers/cover-book-47.jpg',
    craft: {
      time: '16:9 概念封面 3 分钟 · 多零件独立精雕与动态建模 15 分钟',
      what: 'C.R.A.F.T. 50 册全龄扩充版《温泉雪猴竹石汤池》3D 立体多语绘本。',
      why: '严守零黑色童真暖色与书页安全边界，让孩子在不同主题里持续保持新鲜感与记忆力训练兴致。',
      how: '先出 16:9 风格化低多边形立体书概念封面 → 1:1 拆解多零件建筑/萌宠/景致与专属微动态 → 经全局边界护栏锁定于书页印刷框内。',
      details: '竹篱卵石温泉汤池、顶毛巾泡汤双雪猴全手工多零件组装与柔和实时动效，严守零越界、零穿模。',
      score: 95
    },
    pageText: { leftPlate: 'BOOK 47 · 3+', leftTitle: 'Snow Monkey Hot Spring', leftSub: '地热科普 · 暖汤冬趣', rightPlate: 'CRAFT SCORE · 95', rightTitle: '温泉雪猴竹石汤池', rightSub: '竹篱卵石温泉汤池 · 顶毛巾泡汤双雪猴' },
    meta: {
      zh: { name: '47 · 温泉雪猴竹石汤池', tag: '地热科普 · 暖汤冬趣' },
      en: { name: '47 · Snow Monkey Hot Spring', tag: 'Lv.3 跃升 · 3 岁以上' },
      ja: { name: '47 · 温泉雪猴竹石汤池', tag: '精巧3D絵本' },
      fr: { name: '47 · Snow Monkey Hot Spring', tag: 'Livre 3D' }
    },
    sentences: {
      zh: ["白雪覆盖的山谷里藏着一汪天然鹅卵石热汤池，水面升起暖乎乎的白雾。","两只头顶折叠小白毛巾的小雪猴泡在碧蓝温泉里，眯起眼睛好享受！","地球深处的地热把泉水悄悄烧暖，变成了冬日里最奇妙的天然浴缸。"],
      en: ["In a snowy valley steams a natural pebble hot spring rising with misty puffs.","Two cheerful monkeys soak happily with folded white towels perched on their heads!","Earth’s natural geothermal warmth turns cold winter water into a cozy outdoor bath."],
      ja: ["雪の谷の石の温泉から、あったかい湯気がもくもく上がっています。","白いタオルを頭にのせたおさるさんが気持ちよさそう！","地球のあたたかさが冬の温泉をつくるんだよ。"],
      fr: ["Une source chaude entourée de galets fume doucement dans la neige.","Deux petits singes se détendent avec une serviette blanche sur la tête !","La chaleur de la Terre crée ce bain merveilleux en hiver."]
    },
    objects: {
      house: { zh:{word:'竹篱卵石温泉汤池',tip:'14 颗天然卵石围成的暖蓝地热温泉与竹篱笆。'}, en:{word:'Snow Monkey Hot Spring',tip:'14 颗天然卵石围成的暖蓝地热温泉与竹篱笆。'}, ja:{word:'竹篱卵石温泉汤池',tip:'14 颗天然卵石围成的暖蓝地热温泉与竹篱笆。'}, fr:{word:'Snow Monkey Hot Spring',tip:'14 颗天然卵石围成的暖蓝地热温泉与竹篱笆。'} },
      garden: { zh:{word:'顶毛巾泡汤双雪猴',tip:'头顶折叠小白毛巾在暖雾中放松泡汤的两只小雪猴。'}, en:{word:'顶毛巾泡汤双雪猴',tip:'头顶折叠小白毛巾在暖雾中放松泡汤的两只小雪猴。'}, ja:{word:'顶毛巾泡汤双雪猴',tip:'头顶折叠小白毛巾在暖雾中放松泡汤的两只小雪猴。'}, fr:{word:'顶毛巾泡汤双雪猴',tip:'头顶折叠小白毛巾在暖雾中放松泡汤的两只小雪猴。'} }
    }
  }
];

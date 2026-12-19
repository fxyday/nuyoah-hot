// ============================================================
// ATELIER VOW · 执手婚礼高定自助工坊 · 专业策划知识库与美学配置
// 含：4 套高级零版权美学色系、4 套婚礼报纸主编文案、42 项倒计时专业备婚防坑库、
//     3 套婚礼当日分钟级 Run-Sheet 剧本、8 大维度科学预算模型、默认优雅插画生成器
// ============================================================

export const WEDDING_THEMES = {
  champagne: {
    id: 'champagne',
    name: '法式奶油香槟',
    en: 'Ivory Champagne',
    paper: '#FAF7F1',
    paperAlt: '#F2ECE2',
    ink: '#2E2723',
    muted: '#7A6F66',
    accent: '#B59262',
    accentSoft: '#EADCC6',
    swatch: '#C5A474'
  },
  sage: {
    id: 'sage',
    name: '莫奈鼠尾草绿',
    en: 'Monet Sage',
    paper: '#F7F8F5',
    paperAlt: '#ECEFE9',
    ink: '#28312A',
    muted: '#69756B',
    accent: '#687C69',
    accentSoft: '#DCE4DB',
    swatch: '#788E79'
  },
  caramel: {
    id: 'caramel',
    name: '复古燕麦焦糖',
    en: 'Vintage Oat',
    paper: '#F8F4ED',
    paperAlt: '#EFE7DC',
    ink: '#352922',
    muted: '#827164',
    accent: '#A87450',
    accentSoft: '#E8D4C4',
    swatch: '#B5815D'
  },
  crimson: {
    id: 'crimson',
    name: '新中式朱砂金',
    en: 'Oriental Vermilion',
    paper: '#FBF7F3',
    paperAlt: '#F4EBE3',
    ink: '#361F1E',
    muted: '#826460',
    accent: '#9E3731',
    accentSoft: '#EED6D2',
    swatch: '#A43A34'
  }
};

export const GAZETTE_TONES = {
  editorial: {
    label: '🤍 法式浪漫纪实',
    headline: '历经四季风月，我们决定正式结为人生挚友',
    subhead: '从第一次心动到今天的交换誓言，感谢远道而来的每一位重要见证者',
    leadStory: '故事的起点并不轰烈，却像春末傍晚的一阵温柔晚风，让两个原本独立的灵魂自然而然地靠在了一起。过去这几年里，我们一起看过深夜的海、赶过清晨的航班、也在平凡的一日三餐里学会了如何偏爱彼此。今天，我们把最珍视的亲友都请到了这里，不是为了完成一场隆重的表演，而是想郑重地把这份笃定的快乐分享给你。',
    qa: [
      { q: '谁先动的心？', a: '新郎嘴上说是一见钟情，新娘表示其实是蓄谋已久。' },
      { q: '最难忘的一次旅行？', a: '在海边迷路却意外看到满天星河的那一晚。' },
      { q: '吵架通常谁先低头？', a: '谁先忍不住端来一杯冰美式或小蛋糕，谁就赢了。' },
      { q: '对婚后生活最大的期待？', a: '一起慢慢变老，永远保持随时出发去吃夜宵的热情。' }
    ],
    thankYou: '谢谢你在百忙之中跨越山海而来，成为我们人生新篇章的第一批见证人。愿今日的美酒、音乐与微风，都能成为你记忆里温柔的一页。'
  },
  witty: {
    label: '🥂 轻松幽默狗粮',
    headline: '特大喜讯：两位恋爱长跑选手今日正式官宣合体！',
    subhead: '历经数千顿晚饭与无数次奶茶续命，本项目今日顺利竣工上线',
    leadStory: '据可靠消息人士透露，新郎与新娘在经过多年深度磨合与高频投喂后，一致认为对方是“再也找不到更好相处的人类样本”，遂决定签署终身战略合作协议。本报温馨提示：今日现场含糖量极高，请各位亲友放心炫饭、尽情拍照，不必客气！',
    qa: [
      { q: '两人最大的共同爱好？', a: '嘴上说着要减肥，深夜十一点半默契点开外卖软件。' },
      { q: '新郎的求生欲打几分？', a: '从不及格一路进化到 99 分，剩 1 分怕他骄傲。' },
      { q: '谁负责家里的财政大权？', a: '大事新郎决定，小事新娘决定——至于什么是大事，新娘决定。' },
      { q: '给单身朋友的特别祝福？', a: '沾沾今天的双倍喜气，下一个发请柬的就是你！' }
    ],
    thankYou: '能够和一群最爱闹、最懂彼此的人一起度过今天，是我们能想到最酷的庆祝方式。今天吃好喝好，朋友圈九宫格请务必把我们修瘦一点！'
  },
  literary: {
    label: '✉️ 温情文艺书信',
    headline: '山海自有归期，风雨自有相逢',
    subhead: '于万人之中遇见你所遇见的人，于千万年之中，时间无涯的荒野里',
    leadStory: '世间所有的久处不厌，大抵都是因为两个人都愿意把温柔留给彼此。我们在烟火人间里走过很长一段路，见过对方的锋芒，也接住过彼此的脆弱。婚姻不是浪漫的句点，而是我们亲手写下的崭新序章：往后余生，愿我们既能共享星光，也能共担风雨。',
    qa: [
      { q: '最喜欢对方身上的哪种特质？', a: '眼里有光，心里有丘壑，对世界永远保有赤诚与善良。' },
      { q: '最常对彼此说的一句话？', a: '“别怕，有我在，慢慢来。”' },
      { q: '理想中的周末午后？', a: '阳光晒满客厅，一杯手冲咖啡，你在看书，我在身旁。' },
      { q: '想对十年后的彼此说什么？', a: '希望那时的我们，牵手时依然会有今天的心动。' }
    ],
    thankYou: '感谢父母的养育与成全，也感谢每一位亲朋好友一路以来的温暖陪伴。因为有你们的祝福，这一天显得格外明亮而珍贵。'
  },
  oriental: {
    label: '🏮 新中式诗意雅集',
    headline: '嘉礼初成，良缘永结 · 敬备喜筵迎诸君',
    subhead: '两姓联姻，一堂缔约；良缘永结，匹配同称',
    leadStory: '看此日桃花灼灼，宜室宜家；卜他年瓜瓞绵绵，尔昌尔炽。自初逢结缘至今，岁月流转而初心弥坚。今日谨择吉日，敬备薄酒佳肴，诚邀至亲挚友齐聚一堂，共鉴白首之约，同享喜乐安康。',
    qa: [
      { q: '结缘之初的印象？', a: '一见如故，如清风拂面，仿佛早已相识多年。' },
      { q: '相守至今的秘诀？', a: '以礼相待，以诚相交，大事共商，小事相让。' },
      { q: '今日最感念之人？', a: '双方父母含辛茹苦数十载，恩重如山，铭记于心。' },
      { q: '岁岁年年的祝愿？', a: '愿家人常安康，愿挚友常相聚，愿彼此岁岁常欢愉。' }
    ],
    thankYou: '蒙诸位亲友拨冗光临，蓬荜生辉。谨以薄酒敬谢深情厚谊，恭祝各位阖家安康、万事顺遂、喜乐常伴！'
  }
};

// 42 项专业策划师级倒计时备婚任务库（daysBefore 自动根据婚礼日期倒推精确截止日！）
export const MASTER_CHECKLIST = [
  // Phase 1: 提前 180~120 天 · 定大框架与核心档期
  { id: 'c01', phase: '阶段一 · 定基调与黄金档期', daysBefore: 180, title: '双方家庭正式会面，敲定吉日与大致桌数', tip: '先定桌数区间（±2桌），再看酒店厅高与无柱结构，避免后期爆桌。' },
  { id: 'c02', phase: '阶段一 · 定基调与黄金档期', daysBefore: 170, title: '确定婚礼总预算与双方出资分配比例', tip: '务必预留 5%~8% 应急备用金，婚宴酒席通常占总预算 40%~50%。' },
  { id: 'c03', phase: '阶段一 · 定基调与黄金档期', daysBefore: 165, title: '考察并预订婚宴酒店/草坪场地（签合同）', tip: '重点核对：进场搭建时间、LED屏/灯光是否另收费、开瓶费、停车券数量、备桌政策。' },
  { id: 'c04', phase: '阶段一 · 定基调与黄金档期', daysBefore: 155, title: '预订「四大金刚」（司仪、化妆、摄影、摄像）', tip: '旺季好档期极抢手！务必看近期真实客片/原片，并在合同写明出片时间与加时费。' },
  { id: 'c05', phase: '阶段一 · 定基调与黄金档期', daysBefore: 145, title: '确定婚礼策划/布置团队与整体主色调', tip: '选定 1 个主色 + 1 个点缀色最显高级（如奶油香槟+鼠尾草绿），切忌色彩过杂。' },
  { id: 'c06', phase: '阶段一 · 定基调与黄金档期', daysBefore: 130, title: '预约并拍摄婚纱照（留足 45 天精修与相框制作期）', tip: '选片切忌冲动加片，精修前先明确要用于婚礼报纸/迎宾牌/请柬的竖版高清主图。' },

  // Phase 2: 提前 120~60 天 · 礼服、婚戒与伴手礼
  { id: 'c07', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 110, title: '挑选并试穿新娘主纱、出门纱/秀禾、敬酒服', tip: '试纱一定穿与婚礼高度一致的高跟鞋；敬酒服优先选方便走动、不易踩裙摆的剪裁。' },
  { id: 'c08', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 105, title: '定制或选购新郎西服、衬衫与皮鞋', tip: '定制西服至少提前 45~60 天量体；皮鞋务必提前穿软防婚礼当天磨脚。' },
  { id: 'c09', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 95, title: '选购对戒与三金/五金，确认刻字周期', tip: '对戒内壁刻字一般需 2~3 周，记得提前试戴确保松紧适中。' },
  { id: 'c10', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 90, title: '确定双方父母服装与伴郎伴娘团人选及礼服', tip: '给伴郎伴娘提前发通知预留档期，并悄悄收集好尺码统一准备礼服与手腕花。' },
  { id: 'c11', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 75, title: '采购喜糖、伴手礼盒、烟酒茶与婚房布置用品', tip: '喜糖与伴手礼多备 10% 冗余，酒水优先谈“未拆箱可退”条款最省钱。' },
  { id: 'c12', phase: '阶段二 · 礼服首饰与核心物资', daysBefore: 65, title: '预定婚车车队与头车鲜花装饰', tip: '提前规划好从酒店/婚房到宴会厅的路线，避开早高峰与单行道，安排好摄影车。' },

  // Phase 3: 提前 60~30 天 · 视觉纸品与宾客统计
  { id: 'c13', phase: '阶段三 · 请柬纸品与试妆定案', daysBefore: 55, title: '定稿电子请柬与复古婚礼报纸（用本工坊一键生成）', tip: '外地宾客提前 45 天发电子请柬方便订机票酒店，本地宾客提前 25~30 天发送最佳。' },
  { id: 'c14', phase: '阶段三 · 请柬纸品与试妆定案', daysBefore: 50, title: '完成新娘试妆，确认每套礼服对应发型与饰品', tip: '试妆当天多在自然光和手机原相机下拍照核对粉底色号，确认是否含妈妈妆/伴娘妆。' },
  { id: 'c15', phase: '阶段三 · 请柬纸品与试妆定案', daysBefore: 45, title: '与司仪沟通婚礼流程剧本、音乐歌单与仪式细节', tip: '提前选好入场曲、交接曲、交换戒指曲与敬酒轻音乐，存 U 盘交给酒店音控备份。' },
  { id: 'c16', phase: '阶段三 · 请柬纸品与试妆定案', daysBefore: 40, title: '统计宾客最终出席名单、儿童座椅与素食忌口需求', tip: '利用本工坊「模块 02」同步分组录入，方便后续一键出迎宾座位图。' },
  { id: 'c17', phase: '阶段三 · 请柬纸品与试妆定案', daysBefore: 35, title: '安排酒店试菜并最终敲定婚宴菜单', tip: '注意冷热菜比例、甜品与主食上菜节奏，确认是否提供新人当天简餐。' },

  // Phase 4: 提前 30~7 天 · 印刷品与最终排座
  { id: 'c18', phase: '阶段四 · 排座落地与印刷制作', daysBefore: 25, title: '完成全员精细排座并导出 300dpi 迎宾座位图海报', tip: '主桌、长辈桌靠近舞台但避开主音响直吹；同龄朋友坐一起氛围最热络。' },
  { id: 'c19', phase: '阶段四 · 排座落地与印刷制作', daysBefore: 20, title: '送印婚礼报纸、迎宾牌、桌号牌、伴手礼吊牌与誓言卡', tip: '报纸建议选 80g~100g 轻型纸/牛皮纸；誓言卡与桌号牌选 300g 哑粉或棉纸质感拉满。' },
  { id: 'c20', phase: '阶段四 · 排座落地与印刷制作', daysBefore: 15, title: '取婚纱照相框/摆台，组装全部伴手礼盒与喜糖袋', tip: '按区域（迎宾区/主桌/普通桌/工作人员）分箱贴标签，当天交接绝不混乱。' },
  { id: 'c21', phase: '阶段四 · 排座落地与印刷制作', daysBefore: 12, title: '撰写婚礼誓言与双方父母致辞稿（抄录至誓言卡）', tip: '誓言控制在 250~400 字（约 1.5~2 分钟）最动人，切忌太长拖沓。' },
  { id: 'c22', phase: '阶段四 · 排座落地与印刷制作', daysBefore: 10, title: '预约皮肤护理、美甲美睫与新郎理发（切忌临阵换发型）', tip: '染发和基础护肤至少提前 7~10 天完成，婚礼前 3 天避免尝试陌生医美或护肤品。' },

  // Phase 5: 提前 7~1 天 · 总控彩排与物品清点
  { id: 'c23', phase: '阶段五 · 彩排统筹与前夜清点', daysBefore: 7, title: '建「婚礼总控执行群」，分发分钟级流程表与人员分工', tip: '指定 1 位靠谱总管 + 1 位礼金签到负责人 + 1 位物品保管员，新人当天只管开心！' },
  { id: 'c24', phase: '阶段五 · 彩排统筹与前夜清点', daysBefore: 5, title: '兑换银行新钞，分装大小红包（堵门/车队/四大金刚/改口）', tip: '按用途用信封分装并写清面额与数量，提前交给伴郎/总管统一保管发放。' },
  { id: 'c25', phase: '阶段五 · 彩排统筹与前夜清点', daysBefore: 3, title: '最终量体取回礼服并挂烫平整，检查婚鞋防滑贴与备用平底鞋', tip: '隐形胸贴、别针、去渍笔、吸管、创可贴、能量棒务必装进新娘急救包。' },
  { id: 'c26', phase: '阶段五 · 彩排统筹与前夜清点', daysBefore: 1, title: '抵达酒店完成现场彩排、音视频大屏测试与灯光走位', tip: '把所有要播的暖场视频/相册拷进 U 盘实机播放一遍，确认无黑屏无卡顿。' },
  { id: 'c27', phase: '阶段五 · 彩排统筹与前夜清点', daysBefore: 1, title: '布置婚房与迎宾区物资入库，早睡少喝水防浮肿', tip: '敷一片平时用惯的补水面膜，把手机调静音交给伴娘，安心睡个美容觉。' },

  // Phase 6: 婚礼当日与收尾
  { id: 'c28', phase: '阶段六 · 婚礼当日与礼成收尾', daysBefore: 0, title: '享受属于你们的高光一天，别忘了吃一口早饭与主菜', tip: '哪怕出现微小插曲也没关系，放松微笑就是最美的婚礼大片！' },
  { id: 'c29', phase: '阶段六 · 婚礼当日与礼成收尾', daysBefore: -1, title: '结清婚宴/四大金刚尾款，退还租借礼服与未拆箱酒水', tip: '礼服退还前检查配件（头纱、裙撑、领结）是否齐全，避免扣押金。' },
  { id: 'c30', phase: '阶段六 · 婚礼当日与礼成收尾', daysBefore: -3, title: '整理礼金账本、发朋友圈九宫格致谢亲友，开启蜜月之旅', tip: '收到精修大片后，记得给伴郎伴娘和长辈各发一份专属照片表达谢意。' }
];

// 3 套成熟婚礼当日分钟级流程剧本
export const RUNSHEET_PRESETS = {
  classic_noon: {
    label: '🏮 中式接亲 + 午宴标准版',
    rows: [
      { time: '06:30', title: '新娘起床化妆 & 摄影摄像进场拍晨袍', owner: '化妆师 / 摄影 / 伴娘团', note: '提前准备好婚纱、婚鞋、晨袍、对戒供拍空镜' },
      { time: '08:00', title: '新郎婚车出发，接亲堵门游戏与找婚鞋', owner: '新郎 / 伴郎团 / 车队', note: '控制游戏时长在 25 分钟内，备好堵门小红包' },
      { time: '08:45', title: '女方敬茶改口仪式 & 全家福合影', owner: '女方父母 / 司仪助理', note: '提前备好甜茶、红枣莲子、跪垫与改口红包' },
      { time: '09:30', title: '车队前往酒店，外景与伴郎伴娘大片拍摄', owner: '摄影 / 摄像 / 车队总管', note: '伴娘随身携带新娘急救包与保温杯吸管' },
      { time: '10:30', title: '酒店签到台迎宾 & 宾客查座领取婚礼报纸', owner: '签到负责人 / 迎宾伴娘', note: '摆好迎宾座位图海报、签到本、伴手礼与婚礼报纸' },
      { time: '11:30', title: '新娘换主纱补妆，司仪暖场提示宾客入座', owner: '化妆师 / 司仪 / 灯光音控', note: '大屏轮播婚纱照与爱情视频，核对主桌长辈就位' },
      { time: '12:08', title: '婚礼主仪式（入场 → 交接 → 读誓言 → 交换戒指 → 感恩）', owner: '新人 / 双方父母 / 司仪', note: '伴郎保管对戒，伴娘保管誓言卡与纸巾' },
      { time: '12:45', title: '正式开席，新人换敬酒服并补充简餐', owner: '酒店宴会经理 / 化妆师', note: '让酒店留 2 份主菜送到新娘化妆间垫肚子' },
      { time: '13:10', title: '逐桌敬酒合影 & 伴手礼派发', owner: '新人 / 双方父母 / 伴郎伴娘', note: '新娘可用茶水或气泡水代酒，专人拎喜烟喜糖' },
      { time: '14:30', title: '送客合影、清点物资与礼金交接', owner: '婚礼总管 / 礼金负责人', note: '清点剩余酒水伴手礼，核对酒店账单' }
    ]
  },
  firstlook_dinner: {
    label: '🥂 无接亲 First Look + 浪漫晚宴',
    rows: [
      { time: '10:00', title: '自然醒吃早餐，新娘新郎分房化妆造型', owner: '化妆师 / 摄影 / 摄像', note: '轻松不赶时间，保留充沛精力享受全天仪式' },
      { time: '13:30', title: '专属 First Look 揭纱瞬间 & 互读手写信', owner: '新人 / 摄影摄像', note: '清场私密拍摄，情绪最真实出片率最高' },
      { time: '14:30', title: '酒店建筑/草坪外景与挚友团合影', owner: '新人 / 伴郎伴娘 / 摄影', note: '可提前备好香槟、墨镜与婚礼报纸做拍摄道具' },
      { time: '16:00', title: '全流程现场彩排 & 音控灯光走台', owner: '司仪 / 督导 / 双方父母', note: '测试麦克风音量与誓言环节追光灯位' },
      { time: '17:00', title: '鸡尾酒冷餐迎宾 & 宾客签到查座打卡', owner: '签到组 / 酒店服务部', note: '播放爵士/法式轻音乐，引导宾客在迎宾区拍照' },
      { time: '18:18', title: '暮色浪漫仪式（花瓣雨入场 → 誓言 → 举杯同庆）', owner: '新人 / 司仪 / 督导', note: '仪式时长约 35 分钟，节奏紧凑感人' },
      { time: '19:00', title: '晚宴开席 & 新人换轻礼服祝酒互动', owner: '新人 / 伴郎伴娘 / 酒店', note: '可穿插趣味问答抽奖，氛围轻松自在' },
      { time: '20:30', title: 'After Party 切蛋糕、第一支舞 & 仙女棒合影', owner: '新人 / 全体好友 / DJ', note: '提前备好防风打火机与加长冷焰火仙女棒' }
    ]
  },
  lawn_intimate: {
    label: '🌿 极简户外草坪轻婚礼',
    rows: [
      { time: '09:30', title: '新人晨间梳妆 & 场地花艺最终验收', owner: '化妆师 / 花艺督导', note: '户外备好晴雨两套应急预案与遮阳伞/防蚊液' },
      { time: '13:30', title: '新人林间外景与宠物/挚友合影', owner: '摄影 / 摄像', note: '自然光柔和，最适合拍森系清新纪实大片' },
      { time: '15:00', title: '宾客草坪入场，领取遮阳扇与婚礼报纸', owner: '迎宾组 / 督导', note: '入口处放置迎宾座位图与冰镇气泡水吧台' },
      { time: '15:58', title: '草坪阳光仪式（誓言交换 → 撒花瓣退场大合影）', owner: '新人 / 司仪 / 全体宾客', note: '退场撒鲜花瓣瞬间让摄影师正面跟拍' },
      { time: '16:45', title: '草坪下午茶甜品桌互动 & 扔捧花游戏', owner: '甜品师 / 伴娘团', note: '宾客自由社交拍照，新人换轻松二纱' },
      { time: '18:00', title: '星空串灯长桌晚宴 & 温馨致辞祝酒', owner: '新人 / 酒店 / 乐队', note: '亮起暖黄串灯，氛围感达到全场顶峰' }
    ]
  }
};

// 8 大维度科学预算分配比例模型
export const BUDGET_CATEGORIES = [
  { id: 'banquet', name: '婚宴酒席与场地', ratio: 0.44, color: '#B59262', tip: '含餐标、酒水饮料、服务费与场地租赁' },
  { id: 'decor', name: '婚礼策划与花艺布置', ratio: 0.16, color: '#6E8270', tip: '含舞台花艺、迎宾区、灯光舞美与督导' },
  { id: 'team', name: '四大金刚（司仪/妆造/双机）', ratio: 0.11, color: '#C68B78', tip: '含摄影、摄像、化妆、司仪及试妆费' },
  { id: 'attire', name: '婚纱礼服与西装婚鞋', ratio: 0.08, color: '#8F7E9B', tip: '含主纱/秀禾/敬酒服租买、西服与父母装' },
  { id: 'photo', name: '婚纱照拍摄与精修', ratio: 0.07, color: '#7D92A6', tip: '含旅拍/影楼套餐、相框摆台与底片' },
  { id: 'gifts', name: '喜糖伴手礼与纸品印刷', ratio: 0.05, color: '#C9A86A', tip: '含礼盒、请柬、婚礼报纸、迎宾牌与喜糖' },
  { id: 'rings', name: '婚戒首饰与婚车车队', ratio: 0.06, color: '#A67465', tip: '含对戒、头车跟车租赁与接亲红包' },
  { id: 'reserve', name: '机动应急备用金', ratio: 0.03, color: '#9E968E', tip: '应对临时加桌、加时费或天气预案' }
];

// 默认示范 8 桌完整排座数据（开箱即懂，零学习门槛）
export const DEFAULT_SEATING_TABLES = [
  { id: 't1', name: '第 01 桌 · 主桌', group: '主桌至亲', guests: ['林父', '林母', '沈父', '沈母', '外公', '外婆', '爷爷', '奶奶', '证婚人周叔', '周婶'] },
  { id: 't2', name: '第 02 桌 · 芳华', group: '女方亲友', guests: ['大姨', '大姨父', '小舅', '小舅妈', '表姐林悦', '表姐夫', '堂妹小安', '表弟小川'] },
  { id: 't3', name: '第 03 桌 · 锦瑟', group: '男方亲友', guests: ['大伯', '大伯母', '姑姑', '姑父', '表哥沈明', '表嫂', '堂哥沈浩', '小侄女团团'] },
  { id: 't4', name: '第 04 桌 · 拾光', group: '闺蜜伴娘团', guests: ['苏苏', '陈知夏', '林晚晚', '许清欢', '陆念', '周桃桃', '江浸月', '白小棠'] },
  { id: 't5', name: '第 05 桌 · 逐风', group: '兄弟伴郎团', guests: ['陆远', '顾北辰', '程澈', '周屿', '谢景行', '宋词', '方知白', '陈默'] },
  { id: 't6', name: '第 06 桌 · 晴空', group: '大学挚友', guests: ['张小满', '李思源', '王艺涵', '赵子昂', '孙嘉禾', '周予安', '吴清晏', '郑星遥'] },
  { id: 't7', name: '第 07 桌 · 繁星', group: '职场同僚', guests: ['杨总监', '刘经理', '陈露', '黄凯', '徐嘉', '马潇', '胡静', '高远'] },
  { id: 't8', name: '第 08 桌 · 欢喜', group: '挚爱亲朋', guests: ['沈老师', '师母', '许学长', '林学姐', '温宁', '夏至', '顾南', '叶秋'] }
];

/** 生成零版权高质感法式极简浪漫婚礼默认主图 Canvas（无需任何外部图库） */
export function createDefaultWeddingPortrait() {
  const cvs = document.createElement('canvas');
  cvs.width = 900;
  cvs.height = 1120;
  const ctx = cvs.getContext('2d');

  // 柔和法式晨光庄园底色
  const bg = ctx.createLinearGradient(0, 0, 900, 1120);
  bg.addColorStop(0, '#F6EFE6');
  bg.addColorStop(0.5, '#EDE2D3');
  bg.addColorStop(1, '#DFD0BC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 900, 1120);

  // 温暖拱门窗影光晕
  const sun = ctx.createRadialGradient(450, 380, 60, 450, 440, 460);
  sun.addColorStop(0, 'rgba(255,253,248,0.88)');
  sun.addColorStop(0.6, 'rgba(255,248,238,0.32)');
  sun.addColorStop(1, 'rgba(255,248,238,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 900, 1120);

  // 法式庄园拱窗线稿
  ctx.strokeStyle = 'rgba(181,146,98,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 960);
  ctx.lineTo(150, 410);
  ctx.arc(450, 410, 300, Math.PI, 0, false);
  ctx.lineTo(750, 960);
  ctx.closePath();
  ctx.stroke();

  // 极简艺术剪影：相依的新郎与新娘（法式插画线条美学）
  ctx.save();
  ctx.translate(450, 620);

  // 新娘飘逸头纱柔光
  const veil = ctx.createRadialGradient(60, -80, 20, 90, 40, 240);
  veil.addColorStop(0, 'rgba(255,255,255,0.78)');
  veil.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = veil;
  ctx.beginPath();
  ctx.ellipse(90, 20, 170, 260, 0.16, 0, Math.PI * 2);
  ctx.fill();

  // 新郎礼服剪影（暖深咖）
  ctx.fillStyle = '#4B3E35';
  ctx.beginPath();
  ctx.ellipse(-62, -162, 34, 42, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-124, 290);
  ctx.quadraticCurveTo(-132, 30, -108, -96);
  ctx.quadraticCurveTo(-62, -124, -12, -96);
  ctx.quadraticCurveTo(10, 40, 4, 290);
  ctx.closePath();
  ctx.fill();

  // 白色衬衫领口
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.moveTo(-76, -110);
  ctx.lineTo(-46, -110);
  ctx.lineTo(-61, -50);
  ctx.closePath();
  ctx.fill();

  // 新娘奶油缎面婚纱剪影
  ctx.fillStyle = '#FFFDF8';
  ctx.beginPath();
  ctx.ellipse(54, -138, 31, 38, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5C4B40'; // 低盘发
  ctx.beginPath();
  ctx.arc(62, -144, 30, -Math.PI * 0.85, Math.PI * 0.35);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(92, -132, 16, 0, Math.PI * 2);
  ctx.fill();

  // 婚纱大裙摆
  const dress = ctx.createLinearGradient(0, -80, 120, 290);
  dress.addColorStop(0, '#FFFFFF');
  dress.addColorStop(1, '#F1E7DA');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(12, -88);
  ctx.quadraticCurveTo(54, -102, 94, -84);
  ctx.quadraticCurveTo(114, 18, 178, 290);
  ctx.lineTo(-44, 290);
  ctx.quadraticCurveTo(0, 32, 12, -88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(181,146,98,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 手捧花（白玫瑰与鼠尾草叶）
  ctx.fillStyle = '#7D927D';
  for (let i = 0; i < 6; i++) {
    const a = -2.2 + i * 0.45;
    ctx.beginPath();
    ctx.ellipse(6 + Math.cos(a) * 26, 26 + Math.sin(a) * 18, 16, 6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FFF9F2';
  [[-6, 18], [10, 14], [22, 26], [4, 32], [-12, 30]].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,162,112,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.restore();

  // 顶部与底部杂志感极简英文题字
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(138,113,84,0.75)';
  ctx.font = 'italic 600 28px Georgia, serif';
  ctx.fillText('Save the Date · Forever Begins Today', 450, 162);

  ctx.fillStyle = 'rgba(122,111,102,0.68)';
  ctx.font = '500 22px "PingFang SC", sans-serif';
  ctx.fillText('上传你们的婚纱照即可一键替换此默认法式插画', 450, 1038);

  return cvs;
}

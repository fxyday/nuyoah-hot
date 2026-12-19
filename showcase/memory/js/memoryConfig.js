// ============================================================
// OUR ARCHIVE · 拾光双人电子回忆馆 · 配置、主题与双轨卡密引擎
// 支持：情侣恋爱 / 挚友闺蜜 / 生日惊喜 3 套开箱剧本 + 4 套高定配色 + 自动发货卡密 (MR9-/MR1-)
// ============================================================

export const MEMORY_THEMES = {
  cream: {
    id: 'cream',
    name: '奶油胶片白',
    bg: '#FAF7F2',
    surface: '#FFFFFF',
    soft: '#F3ECE2',
    line: '#E6DBC9',
    ink: '#2D2621',
    muted: '#7E7166',
    accent: '#B99262',
    accentSoft: 'rgba(185,146,98,0.14)',
    swatch: '#C5A070'
  },
  peach: {
    id: 'peach',
    name: '蜜桃拿铁粉',
    bg: '#FBF6F5',
    surface: '#FFFFFF',
    soft: '#F6EAE8',
    line: '#EAD6D3',
    ink: '#332626',
    muted: '#856F6E',
    accent: '#C48482',
    accentSoft: 'rgba(196,132,130,0.14)',
    swatch: '#D49492'
  },
  sage: {
    id: 'sage',
    name: '莫奈鼠尾草',
    bg: '#F6F8F5',
    surface: '#FFFFFF',
    soft: '#EBF0E9',
    line: '#D8E1D6',
    ink: '#263029',
    muted: '#69776C',
    accent: '#68806B',
    accentSoft: 'rgba(104,128,107,0.14)',
    swatch: '#758E78'
  },
  midnight: {
    id: 'midnight',
    name: '微醺星夜蓝',
    bg: '#101828',
    surface: '#172338',
    soft: '#1E2C45',
    line: 'rgba(214,182,138,0.24)',
    ink: '#F8F6F1',
    muted: '#A8B3C5',
    accent: '#D6B68A',
    accentSoft: 'rgba(214,182,138,0.15)',
    swatch: '#273854'
  }
};

/** 生成零版权高颜值手绘感拍立得默认插画（支持 4 种不同温柔画面） */
export function createMemoryDemoPhoto(variant = 0) {
  const palettes = [
    { a: '#F7EDE1', b: '#E5D1BA', c: '#C79F70', title: 'SUNSET COAST', icon: '🌅' },
    { a: '#F5EAE8', b: '#E6CFD0', c: '#B87E7D', title: 'COFFEE & RAIN', icon: '☕' },
    { a: '#EDF2EC', b: '#D4E0D3', c: '#6B826D', title: 'SPRING WALK', icon: '🌿' },
    { a: '#F6EFE6', b: '#E3D7C7', c: '#9E7D54', title: 'HAPPY BIRTHDAY', icon: '🎂' }
  ];
  const p = palettes[variant % palettes.length];
  const cvs = document.createElement('canvas');
  cvs.width = 640;
  cvs.height = 640;
  const ctx = cvs.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 640, 640);
  g.addColorStop(0, p.a);
  g.addColorStop(1, p.b);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 640);

  // 柔和法式光晕
  const sun = ctx.createRadialGradient(320, 250, 20, 320, 260, 260);
  sun.addColorStop(0, 'rgba(255,253,248,0.85)');
  sun.addColorStop(1, 'rgba(255,253,248,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 640, 640);

  // 优雅线条拱框
  ctx.strokeStyle = p.c;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(110, 540);
  ctx.lineTo(110, 260);
  ctx.arc(320, 260, 210, Math.PI, 0, false);
  ctx.lineTo(530, 540);
  ctx.closePath();
  ctx.stroke();

  // 中央极简艺术双圆交叠
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(286, 292, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(354, 292, 72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = p.c;
  ctx.font = 'italic 700 32px Georgia, serif';
  ctx.fillText(p.title, 320, 444);

  ctx.fillStyle = 'rgba(85,72,60,0.65)';
  ctx.font = '500 20px "PingFang SC", sans-serif';
  ctx.fillText('在右侧/工作台上传你们的真实照片替换', 320, 492);

  return cvs.toDataURL('image/jpeg', 0.85);
}

export const MEMORY_PRESETS = {
  couple_bday: {
    label: '🎂 情侣生日专属回忆馆',
    sceneTag: 'BIRTHDAY & LOVE ARCHIVE',
    themeId: 'cream',
    archiveNo: 'ARC-2026-0520',
    toName: '阿屿',
    fromName: '林晚',
    heroTitle: '阿屿，生日快乐 🎂',
    heroSubtitle: '偷偷把我们一起走过的日子，做成了一座只属于你我的电子回忆馆',
    startDate: '2023-05-20',
    timerPrefix: '我们已经一起走过',
    nextEventName: '下一个恋爱纪念日',
    nextEventDate: '2027-05-20',
    lockEnabled: false,
    lockCode: '0520',
    lockHint: '提示：我们在一起的那一天（四位数字，如 0520）',
    songId: 'birthday',
    songTitle: '温柔八音盒 · Happy Birthday',
    endingMode: 'candle',
    endingQuestion: '新的一岁，也要继续当彼此最偏爱的人，好吗？',
    endingYesText: '当然啦，拉钩！',
    endingNoText: '拒绝长大',
    letterTitle: '写给 24 岁的你',
    letterBody: '亲爱的阿屿：\n\n想到今年要送你什么礼物时，我突然觉得买来的东西总有用旧的一天，但我们一起看过的晚霞、一起赶过的末班车、还有你在我难过时悄悄递过来的那杯热奶茶，值得被认真收藏起来。\n\n于是我亲手把我们的回忆做成了这个小网页。以后每过一个生日、每多去一座城市，我都会继续往这里面添新的拍立得和新的篇章。\n\n愿新的一岁，你永远睡得安稳、笑得自在、眼里有光，而我一直都在你身旁。',
    polaroids: [
      { id: 'p1', date: '2023.05.20', place: '海滨栈道', caption: '第一次并肩看日落', backNote: '那天风特别大，你把外套披在我肩上的那一秒，我其实就已经悄悄心动了。', photo: '' },
      { id: 'p2', date: '2023.11.08', place: '街角咖啡馆', caption: '下大雨的周六午后', backNote: '窗外下着暴雨，我们窝在角落分享一块提拉米苏，觉得世界再吵都与我们无关。', photo: '' },
      { id: 'p3', date: '2024.04.15', place: '春风公园', caption: '被你抓拍到的大笑', backNote: '你总说我笑起来最好看，其实是因为镜头后面站着的是你呀。', photo: '' },
      { id: 'p4', date: '2026.12.12', place: '此刻今夜', caption: '祝我最爱的人生日快乐', backNote: '这一页永远为你留白，等着装进我们未来无数个闪闪发光的新瞬间！', photo: '' }
    ],
    timeline: [
      { date: '2023.05', title: '故事的序章 · 初次相遇', desc: '本来只是普通的一天，因为遇见你，后来变成每年都要庆祝的节日。' },
      { date: '2023.10', title: '第一次双人远行', desc: '一起迷路、一起吃路边摊、一起在凌晨看海，确认了你是最合拍的旅伴。' },
      { date: '2025.02', title: '熬过忙碌却更笃定', desc: '哪怕偶尔各自加班到深夜，一句“我来接你”就能瞬间把所有疲惫清零。' },
      { date: '2026.12', title: '此刻 · 你的专属生日馆上线', desc: '未来的第 5 年、第 10 年，这份电子回忆馆都会陪着我们一直更新下去。' }
    ],
    secrets: [
      { label: '秘密纸条 01', text: '其实我偷偷记下了你所有爱吃和不爱吃的东西，点外卖永远记得备注不要香菜！' },
      { label: '秘密纸条 02', text: '每次你认真做事微微皱眉的时候，我都觉得你帅得有点犯规。' },
      { label: '专属特权券 03', text: '凭本纸条可随时无条件兑换：一顿你想吃的任意大餐 + 24 小时不许生气的哄人服务！' },
      { label: '未来约定 04', text: '明年一定要一起再去一次海边，把这座电子回忆馆的第 2 卷拍立得填满！' }
    ]
  },

  bestie_memory: {
    label: '👯‍♀️ 闺蜜/挚友电子纪念册',
    sceneTag: 'BESTIE FOREVER ARCHIVE',
    themeId: 'peach',
    archiveNo: 'ARC-2026-0818',
    toName: '苏苏',
    fromName: '晚晚',
    heroTitle: '致我最铁的姐妹 · 苏苏 ✨',
    heroSubtitle: '谢谢你陪我熬过所有崩盘的深夜，也共享了每一个放声大笑的瞬间',
    startDate: '2019-09-01',
    timerPrefix: '我们已经当了神仙姐妹',
    nextEventName: '约定好的下一趟闺蜜旅行',
    nextEventDate: '2027-05-01',
    lockEnabled: false,
    lockCode: '0818',
    lockHint: '提示：你的生日四位数字（如 0818）',
    songId: 'starlight',
    songTitle: '星光八音盒 · Bestie Melody',
    endingMode: 'dodge',
    endingQuestion: '就算以后八十岁了，也要一起喝奶茶吐槽八卦，拉钩吗？',
    endingYesText: '必须一辈子姐妹！',
    endingNoText: '才不陪你变老',
    letterTitle: '给全世界最懂我的你',
    letterBody: '亲爱的苏苏：\n\n世界有时候真的很吵、很卷，但我觉得自己超级幸运，因为不管发生什么事，手机里永远有一个可以随时发 60 秒语音吐槽、不用顾忌形象的秘密基地。\n\n把我们这些年的合照和傻事整理进这个小网页时，我一边做一边笑出声。愿我们永远自在明媚、钱包鼓鼓、烦恼通通退散，永远做彼此的头号夸夸官！',
    polaroids: [
      { id: 'p1', date: '2019.09.10', place: '大学操场', caption: '刚认识就聊到宿管阿姨锁门', backNote: '没想到那天随口分享的一包薯片，开启了我们整整七年的神仙友情。', photo: '' },
      { id: 'p2', date: '2022.06.20', place: '毕业晚风', caption: '穿着学士服的疯狂连拍', backNote: '那天我们约定好，不管以后去哪座城市，每年至少一起看一次海。', photo: '' },
      { id: 'p3', date: '2024.10.03', place: '海边民宿', caption: '凌晨两点还在吃烧烤大笑', backNote: '和你在一起最舒服的就是什么都可以说，连沉默都不会尴尬。', photo: '' },
      { id: 'p4', date: '2026.12.12', place: '此刻', caption: '祝我们永远热烈自由', backNote: '未来还有很多趟旅行等着我们解锁，这份回忆册永不完结！', photo: '' }
    ],
    timeline: [
      { date: '2019.09', title: '初次同频 · 一见如故', desc: '从第一句吐槽开始，就知道你是我这辈子要认定的好朋友。' },
      { date: '2022.06', title: '毕业奔赴各自山海', desc: '虽然不在同一间宿舍了，但微信置顶的位置永远为你留着。' },
      { date: '2024.10', title: '第一次双人海岛放空', desc: '关掉工作群整整四天，把一年的不开心全都丢进了海风里。' },
      { date: '2026.12', title: '专属闺蜜回忆馆正式落成', desc: '以后每一次见面拍照，我都继续更新进我们的电子纪念馆！' }
    ],
    secrets: [
      { label: '夸夸纸条 01', text: '你其实比你自己以为的还要闪闪发光，别再深夜自我怀疑啦！' },
      { label: '闺蜜黑历史 02', text: '我手机里还存着你当年笑到模糊的 18 张表情包，绝不外泄哈哈！' },
      { label: '永久兑换券 03', text: '凭此页随时召唤我：深夜陪聊电话 1 通 + 任意品牌大杯奶茶 1 杯！' },
      { label: '下一次约定 04', text: '明年一定要一起去趟大理或厦门，拍满九宫格刷爆朋友圈！' }
    ]
  },

  anniversary: {
    label: '🥂 恋爱周年/异地恋时光馆',
    sceneTag: 'OUR ANNIVERSARY CHRONICLE',
    themeId: 'midnight',
    archiveNo: 'ARC-2026-1001',
    toName: '知远',
    fromName: '初夏',
    heroTitle: '致我们相爱的第 1000 天 ✨',
    heroSubtitle: '时间走得很快，但和你在一起的每一件小事，我都想替你留档',
    startDate: '2024-03-18',
    timerPrefix: '我们的故事已经续写了',
    nextEventName: '下一次拥抱倒计时',
    nextEventDate: '2027-03-18',
    lockEnabled: true,
    lockCode: '0318',
    lockHint: '提示：我们在一起的纪念日四位数字（体验可直接输 0318）',
    songId: 'canon',
    songTitle: '星夜琴韵 · Canon in Memory',
    endingMode: 'dodge',
    endingQuestion: '往后余生，也继续把你的手交给我牵着好不好？',
    endingYesText: '一直牵紧不松开',
    endingNoText: '我想再考虑一秒',
    letterTitle: '给一路同行的你',
    letterBody: '亲爱的知远：\n\n翻看这些年存下来的照片和车票，才发现原来我们已经一起跨过了这么多城市和季节。哪怕偶尔相隔两地，只要想到屏幕那头有一个永远站在我这边的人，心里就会瞬间踏实下来。\n\n这座电子回忆馆没有终点，它像一本永远可以加页的日记本。谢谢你的温柔、耐心和坚定偏爱，未来的每一页，我们一起慢慢写。',
    polaroids: [
      { id: 'p1', date: '2024.03.18', place: '晚风江边', caption: '正式在一起的那个晚上', backNote: '心跳快到听不清旁边的车声，只记得你牵住我手时掌心好暖。', photo: '' },
      { id: 'p2', date: '2024.08.10', place: '高铁站台', caption: '攒下来的第 12 张车票', backNote: '每次奔向你的路上，连窗外飞驰的电线杆都觉得格外浪漫。', photo: '' },
      { id: 'p3', date: '2025.10.01', place: '山顶星空', caption: '一起等到的清晨第一缕光', backNote: '那一刻我在心里偷偷许愿：希望往后的很多个日出，身边都是你。', photo: '' },
      { id: 'p4', date: '2026.12.12', place: '此刻', caption: '我们的故事未完待续', backNote: '点开这座回忆馆时，别忘了我正在此刻无比想念你。', photo: '' }
    ],
    timeline: [
      { date: '2024.03', title: '心动落定 · 确认彼此', desc: '从两个平行世界，正式合并成“我们”。' },
      { date: '2024.08', title: '跨越距离的双向奔赴', desc: '哪怕偶尔异地，每一次见面奔跑着拥抱的瞬间都胜过千言万语。' },
      { date: '2025.10', title: '一起解锁第 5 座城市', desc: '地图上被我们一起点亮的坐标越来越多。' },
      { date: '2026.12', title: '专属双人电子回忆馆 V1.0', desc: '以后每个纪念日，都继续往里面追加属于我们的新章节。' }
    ],
    secrets: [
      { label: '想念暗号 01', text: '每次抬头看到好看的云，我第一反应永远是拍下来发给你看。' },
      { label: '心动瞬间 02', text: '你过马路时自然把我护在内侧的习惯，我其实每次都悄悄心动。' },
      { label: '免死金牌 03', text: '凭本纸条可随时兑换：立刻视频连线 + 下次见面大拥抱十秒钟！' },
      { label: '周年愿望 04', text: '早日结束奔波，把每一顿平淡的晚饭都一起吃出烟火气。' }
    ]
  }
};

// ==================== 独立防伪卡密系统（双轨变现：MR9-自助畅享 / MR1-单次导出 / 店主直出 8888） ====================
const LIC_KEY = 'our_archive_license_v1';
const LIC_SECRET = 'OUR_ARCHIVE_MEMORY_2026_VIBE';
export const MEMORY_SHOP = {
  demoCode: 'MEM888',
  adminPin: '8888',
  shopAccount: '小红书搜：拾光双人回忆馆',
  guideText: '预览与编辑完全免费；一键导出【纯净无后台单文件回忆录 .html】（发给对象/传免费网址永久打开）或生成二维码海报，请输入自动发货激活码（演示体验码：MEM888；店主代做可底部进后台免密直出）。'
};

function fnv1a(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36).toUpperCase().padStart(6, '0').slice(0, 4);
}

export function generateMemoryCode(type = 'PASS') {
  const prefix = type === 'ONCE' ? 'MR1' : 'MR9';
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let body = '';
  for (let i = 0; i < 6; i++) body += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${body}-${fnv1a(`${prefix}|${body}|${LIC_SECRET}`)}`;
}

export function generateMemoryBatch(count = 50, type = 'PASS') {
  const set = new Set();
  let guard = 0;
  while (set.size < count && guard < count * 8) {
    set.add(generateMemoryCode(type));
    guard++;
  }
  return Array.from(set);
}

export function verifyMemoryCode(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (!code) return { valid: false, message: '请输入激活码（体验可填 MEM888）' };
  if (code === MEMORY_SHOP.demoCode) {
    return { valid: true, type: 'PASS', remaining: 999, code, message: '✨ 体验码激活成功！已开启纯净单文件回忆录导出权限' };
  }
  const m = code.match(/^(MR9|MR1)-([A-Z0-9]{6})-([A-Z0-9]{4})$/);
  if (!m) return { valid: false, message: '卡密格式有误，正确格式如 MR9-XXXXXX-XXXX' };
  const [, prefix, body, sig] = m;
  if (fnv1a(`${prefix}|${body}|${LIC_SECRET}`) !== sig) {
    return { valid: false, message: '卡密防伪校验未通过，请核对自动发货消息' };
  }
  return prefix === 'MR1'
    ? { valid: true, type: 'ONCE', remaining: 3, code, message: '🎫 单次定制卡激活成功（含 3 次纯净单文件导出容错）' }
    : { valid: true, type: 'PASS', remaining: 999, code, message: '💝 永久畅享卡激活成功！支持无限次追加回忆与纯净导出' };
}

export function getMemoryUnlock() {
  try {
    const raw = localStorage.getItem(LIC_KEY);
    if (!raw) return { unlocked: false, type: 'NONE', remaining: 0 };
    const st = JSON.parse(raw);
    if (st.type === 'ONCE' && (!st.remaining || st.remaining <= 0)) return { unlocked: false, type: 'EXPIRED', remaining: 0 };
    return { unlocked: true, ...st };
  } catch {
    return { unlocked: false, type: 'NONE', remaining: 0 };
  }
}

export function activateMemoryLicense(raw) {
  const res = verifyMemoryCode(raw);
  if (res.valid) {
    localStorage.setItem(LIC_KEY, JSON.stringify({ code: res.code, type: res.type, remaining: res.remaining, ts: Date.now() }));
  }
  return res;
}

export function activateMemoryAdmin(pin) {
  if (String(pin || '').trim() === MEMORY_SHOP.adminPin) {
    localStorage.setItem(LIC_KEY, JSON.stringify({ code: 'ADMIN-DIRECT', type: 'ADMIN', remaining: 9999, ts: Date.now() }));
    return true;
  }
  return false;
}

export function consumeMemoryCredit() {
  const st = getMemoryUnlock();
  if (!st.unlocked || st.type !== 'ONCE') return;
  const next = Math.max(0, (st.remaining || 1) - 1);
  if (next <= 0) localStorage.removeItem(LIC_KEY);
  else localStorage.setItem(LIC_KEY, JSON.stringify({ ...st, remaining: next }));
}

export function clearMemoryUnlock() {
  localStorage.removeItem(LIC_KEY);
}

// ============================================================
// V10.4 SCROLL THEMES · 8 大高定背景配色（暗调 4 色主推 + 极简浅调 4 色，无午夜蓝、无花草）
// + 5 款高定 Happy Birthday 标题排版样式 + 12 星座真实星官坐标库
// ============================================================

export const SCROLL_THEMES = {
  obsidian: {
    key: 'obsidian',
    group: 'dark',
    name: '黑曜丝绒金',
    en: 'OBSIDIAN NOIR',
    isDark: true,
    swatch: '#131110',
    bgTop: '#161311',
    bgBottom: '#090808',
    surface: 'rgba(255, 248, 236, 0.055)',
    surfaceBorder: 'rgba(228, 191, 118, 0.24)',
    text: '#F6F0E6',
    muted: '#ADA295',
    accent: '#E4BF76',
    accentSoft: 'rgba(228, 191, 118, 0.22)',
    cakeGlow: 'rgba(232, 178, 86, 0.30)',
    nebulaA: '#64487C',
    nebulaB: '#B88449',
    scratchA: '#2B241C',
    scratchB: '#3D3226',
    btnBg: 'rgba(228, 191, 118, 0.16)',
    btnText: '#F9EBC8',
    posterBg: '#12100E'
  },
  burgundy: {
    key: 'burgundy',
    group: 'dark',
    name: '勃艮第酒红金',
    en: 'BURGUNDY VELVET',
    isDark: true,
    swatch: '#291016',
    bgTop: '#2D1118',
    bgBottom: '#13070A',
    surface: 'rgba(255, 236, 238, 0.06)',
    surfaceBorder: 'rgba(235, 200, 136, 0.26)',
    text: '#FBF2EE',
    muted: '#C8A8AE',
    accent: '#EBC888',
    accentSoft: 'rgba(235, 200, 136, 0.22)',
    cakeGlow: 'rgba(228, 152, 126, 0.28)',
    nebulaA: '#7F324D',
    nebulaB: '#C78E54',
    scratchA: '#33171E',
    scratchB: '#49222C',
    btnBg: 'rgba(235, 200, 136, 0.18)',
    btnText: '#FFF0D8',
    posterBg: '#1E0B10'
  },
  emerald: {
    key: 'emerald',
    group: 'dark',
    name: '祖母绿丝绒金',
    en: 'EMERALD VELVET',
    isDark: true,
    swatch: '#10261F',
    bgTop: '#132D24',
    bgBottom: '#081410',
    surface: 'rgba(235, 255, 245, 0.055)',
    surfaceBorder: 'rgba(226, 195, 126, 0.26)',
    text: '#F1F6F2',
    muted: '#9FB8AE',
    accent: '#E2C37E',
    accentSoft: 'rgba(226, 195, 126, 0.22)',
    cakeGlow: 'rgba(130, 204, 162, 0.24)',
    nebulaA: '#236652',
    nebulaB: '#B89652',
    scratchA: '#172E26',
    scratchB: '#234237',
    btnBg: 'rgba(226, 195, 126, 0.18)',
    btnText: '#FAF0D6',
    posterBg: '#0C1C17'
  },
  espresso: {
    key: 'espresso',
    group: 'dark',
    name: '松露可可金',
    en: 'ESPRESSO TRUFFLE',
    isDark: true,
    swatch: '#251913',
    bgTop: '#2B1D16',
    bgBottom: '#130C09',
    surface: 'rgba(255, 242, 228, 0.06)',
    surfaceBorder: 'rgba(229, 190, 130, 0.26)',
    text: '#FAF2E8',
    muted: '#C0AD9C',
    accent: '#E5BE82',
    accentSoft: 'rgba(229, 190, 130, 0.22)',
    cakeGlow: 'rgba(226, 170, 104, 0.28)',
    nebulaA: '#6E4636',
    nebulaB: '#C79350',
    scratchA: '#31221A',
    scratchB: '#463125',
    btnBg: 'rgba(229, 190, 130, 0.18)',
    btnText: '#FCF1DE',
    posterBg: '#1B120E'
  },
  alabaster: {
    key: 'alabaster',
    group: 'light',
    name: '晨雾象牙白',
    en: 'MINIMALIST ALABASTER',
    isDark: false,
    swatch: '#FAF7F1',
    bgTop: '#FAF8F3',
    bgBottom: '#EFEAE0',
    surface: 'rgba(255, 255, 255, 0.68)',
    surfaceBorder: 'rgba(158, 120, 64, 0.24)',
    text: '#26201A',
    muted: '#73685B',
    accent: '#9E7840',
    accentSoft: 'rgba(158, 120, 64, 0.14)',
    cakeGlow: 'rgba(224, 188, 124, 0.22)',
    nebulaA: '#BBA382',
    nebulaB: '#A68860',
    scratchA: '#DDD3C3',
    scratchB: '#C9BCA7',
    btnBg: '#26201A',
    btnText: '#FAF7F1',
    posterBg: '#F6F2E9'
  },
  oat: {
    key: 'oat',
    group: 'light',
    name: '香槟燕麦奶',
    en: 'CHAMPAGNE OAT',
    isDark: false,
    swatch: '#EFE6D7',
    bgTop: '#F4EDE2',
    bgBottom: '#E7DCC9',
    surface: 'rgba(255, 252, 246, 0.64)',
    surfaceBorder: 'rgba(150, 110, 59, 0.24)',
    text: '#2C231B',
    muted: '#746453',
    accent: '#966E3B',
    accentSoft: 'rgba(150, 110, 59, 0.14)',
    cakeGlow: 'rgba(218, 176, 112, 0.22)',
    nebulaA: '#B8976F',
    nebulaB: '#A37E52',
    scratchA: '#D5C7B2',
    scratchB: '#C2B198',
    btnBg: '#2C231B',
    btnText: '#F8F2E8',
    posterBg: '#EFE7DA'
  },
  sage: {
    key: 'sage',
    group: 'light',
    name: '极简鼠尾草灰绿',
    en: 'MINIMALIST SAGE',
    isDark: false,
    swatch: '#E3EAE3',
    bgTop: '#E9F0E9',
    bgBottom: '#DAE3DA',
    surface: 'rgba(255, 255, 255, 0.62)',
    surfaceBorder: 'rgba(110, 99, 72, 0.24)',
    text: '#222B24',
    muted: '#5D6A5F',
    accent: '#6F6346',
    accentSoft: 'rgba(111, 99, 70, 0.14)',
    cakeGlow: 'rgba(255, 248, 232, 0.36)',
    nebulaA: '#7F9684',
    nebulaB: '#9E8D6E',
    scratchA: '#CBD5CB',
    scratchB: '#B8C4B8',
    btnBg: '#263329',
    btnText: '#F4F8F4',
    posterBg: '#E3EBE3'
  },
  rose: {
    key: 'rose',
    group: 'light',
    name: '暮色烟粉',
    en: 'DUSTY ROSE',
    isDark: false,
    swatch: '#EFE2E6',
    bgTop: '#F4E9EC',
    bgBottom: '#E7D7DC',
    surface: 'rgba(255, 252, 253, 0.64)',
    surfaceBorder: 'rgba(148, 99, 109, 0.24)',
    text: '#322227',
    muted: '#795F66',
    accent: '#94636D',
    accentSoft: 'rgba(148, 99, 109, 0.14)',
    cakeGlow: 'rgba(236, 188, 198, 0.28)',
    nebulaA: '#AF838F',
    nebulaB: '#B8947C',
    scratchA: '#D9C5CB',
    scratchB: '#C7AFB6',
    btnBg: '#362329',
    btnText: '#FAF2F4',
    posterBg: '#F0E4E8'
  }
};

export function getScrollTheme(key) {
  return SCROLL_THEMES[key] || SCROLL_THEMES.obsidian;
}

export const TITLE_STYLES = [
  { key: 'vogue',    name: '01 高定杂志细衬线', desc: 'Vogue 极简大字 + 宽字距期号' },
  { key: 'script',   name: '02 巴黎情书轻手写', desc: '现代钢笔连笔流金签名' },
  { key: 'gallery',  name: '03 美术馆错位叠印', desc: '镂空大字叠压斜体艺术字' },
  { key: 'oriental', name: '04 新中式静奢留白', desc: '生辰喜乐细宋体 + 精致英文' },
  { key: 'cinema',   name: '05 暗调电影极宽字距', desc: '纤细无衬线微光宽银幕字距' }
];

export function renderTitleStyleHtml(styleKey, titleText = 'Happy Birthday', age = '24') {
  const safe = String(titleText || 'Happy Birthday').replace(/[<>&"]/g, s => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[s]));
  const ag = String(age || '24').replace(/[^\d]/g, '').slice(0, 2) || '24';
  if (styleKey === 'script') {
    return `
      <div class="hb-hero hb-script">
        <div class="hb-script-text">${safe}</div>
        <div class="hb-rule"></div>
      </div>`;
  }
  if (styleKey === 'gallery') {
    const words = safe.split(/\s+/);
    const w1 = (words[0] || 'HAPPY').toUpperCase();
    const w2 = words.slice(1).join(' ') || 'Birthday to You';
    return `
      <div class="hb-hero hb-gallery">
        <span class="hb-gal-bg">${w1}</span>
        <span class="hb-gal-fg">${w2}</span>
      </div>`;
  }
  if (styleKey === 'oriental') {
    return `
      <div class="hb-hero hb-oriental">
        <div class="hb-ori-cn">生辰喜乐</div>
        <div class="hb-ori-en">${safe.toUpperCase()} · N°${ag}</div>
      </div>`;
  }
  if (styleKey === 'cinema') {
    return `
      <div class="hb-hero hb-cinema">
        <div class="hb-cin-line">${safe.toUpperCase()}</div>
        <div class="hb-cin-sub">PRIVATE EDITION · CHAPTER ${ag}</div>
      </div>`;
  }
  // Default: 01 vogue
  return `
    <div class="hb-hero hb-vogue">
      <div class="hb-vogue-main">${safe.toUpperCase()}</div>
      <div class="hb-vogue-sub">— EDITION N°${ag} —</div>
    </div>`;
}

// Accurate 12 Western Zodiac constellations with real normalized star patterns & edges (0..1 space, boundless canvas scales freely!)
const ZODIAC_DATA = [
  { key: 'capricorn', cn: '摩羯座', latin: 'CAPRICORNUS', start: [12, 22], end: [1, 19], poem: '冬至后的清朗星河，静静为你点亮笃定与光芒。',
    stars: [[0.14,0.34,4.2],[0.30,0.44,3.4],[0.50,0.46,3.2],[0.72,0.36,4.0],[0.86,0.28,4.6],[0.76,0.56,3.5],[0.58,0.72,4.4],[0.38,0.68,3.6],[0.24,0.56,3.2]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0]] },
  { key: 'aquarius', cn: '水瓶座', latin: 'AQUARIUS', start: [1, 20], end: [2, 18], poem: '星光如自由流淌的银河，愿你永远忠于热爱的灵魂。',
    stars: [[0.18,0.38,3.6],[0.34,0.28,4.4],[0.48,0.36,4.2],[0.62,0.26,3.8],[0.78,0.38,3.4],[0.64,0.54,4.0],[0.46,0.64,3.6],[0.30,0.72,4.2],[0.76,0.68,3.5]],
    edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[5,8]] },
  { key: 'pisces', cn: '双鱼座', latin: 'PISCES', start: [2, 19], end: [3, 20], poem: '双星轻牵的温柔天穹，盛放着你最浪漫的梦境。',
    stars: [[0.16,0.34,3.6],[0.28,0.28,3.4],[0.34,0.40,3.8],[0.46,0.54,4.2],[0.56,0.72,4.6],[0.68,0.58,3.6],[0.78,0.42,4.0],[0.84,0.30,3.5],[0.72,0.28,3.3]],
    edges: [[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,6]] },
  { key: 'aries', cn: '白羊座', latin: 'ARIES', start: [3, 21], end: [4, 19], poem: '春分初绽的炽热星轨，愿你永远明朗无畏、向光而行。',
    stars: [[0.20,0.36,4.6],[0.46,0.42,4.2],[0.68,0.52,3.6],[0.80,0.66,3.2],[0.34,0.28,3.0]],
    edges: [[4,0],[0,1],[1,2],[2,3]] },
  { key: 'taurus', cn: '金牛座', latin: 'TAURUS', start: [4, 20], end: [5, 20], poem: '毕宿五如暖金烛火闪烁，愿你岁岁丰盈、踏实而热烈。',
    stars: [[0.18,0.26,4.0],[0.36,0.42,3.4],[0.48,0.50,4.8],[0.62,0.44,3.6],[0.80,0.32,4.2],[0.38,0.64,3.5],[0.24,0.74,3.2],[0.68,0.64,3.4]],
    edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[3,7]] },
  { key: 'gemini', cn: '双子座', latin: 'GEMINI', start: [5, 21], end: [6, 21], poem: '双星并肩闪耀的初夏之夜，把灵动与奇遇都送给你。',
    stars: [[0.32,0.22,4.6],[0.64,0.24,4.8],[0.36,0.44,3.6],[0.62,0.46,3.8],[0.24,0.66,3.5],[0.44,0.68,3.6],[0.60,0.70,4.0],[0.76,0.66,3.4]],
    edges: [[0,1],[0,2],[2,4],[2,5],[1,3],[3,6],[3,7],[2,3]] },
  { key: 'cancer', cn: '巨蟹座', latin: 'CANCER', start: [6, 22], end: [7, 22], poem: '仲夏柔和的月光星雾，愿你永远被温柔与偏爱轻轻环抱。',
    stars: [[0.48,0.22,4.0],[0.48,0.44,4.4],[0.46,0.58,4.6],[0.24,0.72,3.8],[0.74,0.68,4.0]],
    edges: [[0,1],[1,2],[2,3],[2,4]] },
  { key: 'leo', cn: '狮子座', latin: 'LEO', start: [7, 23], end: [8, 22], poem: '轩辕十四光芒璀璨，你本就是人群中自带光芒的主角。',
    stars: [[0.28,0.24,3.6],[0.20,0.36,4.0],[0.32,0.46,3.8],[0.38,0.62,4.8],[0.62,0.60,3.8],[0.82,0.54,4.6],[0.66,0.40,4.0],[0.42,0.36,3.5]],
    edges: [[0,1],[1,2],[2,7],[7,3],[3,4],[4,5],[5,6],[6,7]] },
  { key: 'virgo', cn: '处女座', latin: 'VIRGO', start: [8, 23], end: [9, 22], poem: '角宿一如清澈白钻悬于夜空，愿你的细致与优雅总被看见。',
    stars: [[0.18,0.34,3.6],[0.34,0.42,4.0],[0.48,0.36,3.6],[0.62,0.46,4.2],[0.78,0.38,3.8],[0.52,0.66,4.8],[0.32,0.64,3.5],[0.74,0.64,3.6]],
    edges: [[0,1],[1,2],[2,3],[3,4],[1,6],[6,5],[5,3],[3,7]] },
  { key: 'libra', cn: '天秤座', latin: 'LIBRA', start: [9, 23], end: [10, 23], poem: '秋夜匀称静谧的星辰天平，愿你的生活优雅平衡、顺遂从容。',
    stars: [[0.50,0.24,4.6],[0.26,0.48,4.4],[0.74,0.46,4.2],[0.36,0.72,3.6],[0.68,0.70,3.8]],
    edges: [[0,1],[0,2],[1,2],[1,3],[2,4]] },
  { key: 'scorpio', cn: '天蝎座', latin: 'SCORPIUS', start: [10, 24], end: [11, 22], poem: '心宿二如赤金星火燃烧，愿你永远炙热深情、光芒万丈。',
    stars: [[0.20,0.26,3.8],[0.26,0.38,4.0],[0.24,0.50,3.6],[0.42,0.42,4.8],[0.56,0.54,3.8],[0.64,0.70,3.6],[0.76,0.74,4.0],[0.84,0.64,4.4],[0.78,0.54,3.5]],
    edges: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8]] },
  { key: 'sagittarius', cn: '射手座', latin: 'SAGITTARIUS', start: [11, 23], end: [12, 21], poem: '银河最辽阔的中心为你闪耀，愿你心有旷野、自由奔赴山海。',
    stars: [[0.24,0.48,4.2],[0.42,0.36,4.4],[0.56,0.26,4.0],[0.64,0.44,4.6],[0.78,0.38,3.6],[0.76,0.64,4.0],[0.54,0.68,4.4],[0.36,0.62,3.8]],
    edges: [[0,1],[1,2],[2,3],[3,4],[3,5],[5,6],[6,7],[7,0],[1,3],[3,6]] }
];

export function getZodiacFromDate(dateStr) {
  let m = 12, d = 23;
  const mt = String(dateStr || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (mt) { m = Number(mt[2]); d = Number(mt[3]); }
  for (const z of ZODIAC_DATA) {
    const [sm, sd] = z.start;
    const [em, ed] = z.end;
    if (sm <= em) {
      if ((m === sm && d >= sd) || (m === em && d <= ed) || (m > sm && m < em)) return z;
    } else {
      if ((m === sm && d >= sd) || (m === em && d <= ed) || m > sm || m < em) return z;
    }
  }
  return ZODIAC_DATA[0];
}

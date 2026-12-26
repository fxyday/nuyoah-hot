// ============================================================
// V135 SCROLL THEMES · 9 大精选高定背景配色（暗调 2 色 + 清透浅调 7 色）
// + 同色系联动复古相机 & 拍立得相框配方 + 3 款标题样式 + 12 星座库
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
    posterBg: '#12100E',
    camera: {
      top: ['#3E3730', '#615446', '#473E35', '#756552', '#342E28'],
      body: ['#26211E', '#171412', '#221D19'],
      rim: ['#F7DFAC', '#C89F58', '#8A6932', '#EBD094'],
      flash: ['#FFF7E2', '#E8D3A4', '#AD8D56'],
      brand: '#EBD094', sub: '#B5A48B', label: '#A99679'
    },
    polaroid: {
      paperA: '#F6EFE1', paperB: '#E4D8C1',
      backA: '#F6EFE2', backB: '#ECE1CE',
      tape: 'rgba(218, 194, 148, 0.56)',
      ink: '#5C4934', tip: '#8B6A42',
      filter: 'contrast(1.07) sepia(0.22) saturate(0.86) brightness(0.95)'
    }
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
    posterBg: '#1B120E',
    camera: {
      top: ['#4A3528', '#6F523E', '#533C2E', '#7E5E47', '#3D2A20'],
      body: ['#33231A', '#221610', '#2E1E16'],
      rim: ['#F8E2B4', '#CF9F5B', '#8E6730', '#EED198'],
      flash: ['#FFF7E4', '#EBD4A8', '#B59056'],
      brand: '#F2D8A2', sub: '#C7B096', label: '#BCA489'
    },
    polaroid: {
      paperA: '#F7EFE2', paperB: '#E7D8C2',
      backA: '#F7EFE3', backB: '#ECE0CE',
      tape: 'rgba(218, 184, 136, 0.56)',
      ink: '#5E4632', tip: '#8E6841',
      filter: 'contrast(1.06) sepia(0.24) saturate(0.88) brightness(0.96)'
    }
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
    surface: 'rgba(255, 255, 255, 0.72)',
    surfaceBorder: 'rgba(158, 120, 64, 0.24)',
    text: '#26201A',
    muted: '#73685B',
    accent: '#9E7840',
    accentSoft: 'rgba(158, 120, 64, 0.14)',
    cakeGlow: 'rgba(224, 188, 124, 0.0)',
    nebulaA: '#BBA382',
    nebulaB: '#A68860',
    scratchA: '#DDD3C3',
    scratchB: '#C9BCA7',
    btnBg: '#26201A',
    btnText: '#FAF7F1',
    posterBg: '#F6F2E9',
    camera: {
      top: ['#F7F2E9', '#FFFFFF', '#ECE4D6', '#FFFFFF', '#E2D8C8'],
      body: ['#E5DACA', '#D6C7B2', '#DFD3C1'],
      rim: ['#F6E6C4', '#C6A368', '#8F713F', '#E7CE9B'],
      flash: ['#FFFDF6', '#EFE4CC', '#C7B38B'],
      brand: '#3A3026', sub: '#8F7143', label: '#6D5B45'
    },
    polaroid: {
      paperA: '#FFFDF9', paperB: '#F3ECE0',
      backA: '#FFFDF9', backB: '#F3ECE0',
      tape: 'rgba(204, 178, 134, 0.44)',
      ink: '#5E4E3B', tip: '#8F7043',
      filter: 'contrast(1.03) sepia(0.08) saturate(0.95) brightness(1.02)'
    }
  },
  sakura: {
    key: 'sakura',
    group: 'light',
    name: '樱雪粉雾',
    en: 'SAKURA SILK',
    isDark: false,
    swatch: '#FCEEF3',
    bgTop: '#FFF8FA',
    bgBottom: '#FCEBF1',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(184, 107, 130, 0.22)',
    text: '#352028',
    muted: '#866873',
    accent: '#B86B82',
    accentSoft: 'rgba(184, 107, 130, 0.13)',
    cakeGlow: 'rgba(235, 186, 202, 0.0)',
    nebulaA: '#D9A7B8',
    nebulaB: '#C28598',
    scratchA: '#F2DCE4',
    scratchB: '#E4C6D1',
    btnBg: '#3A232B',
    btnText: '#FFF8FA',
    posterBg: '#FDF2F6',
    camera: {
      top: ['#F9EEF2', '#FFFFFF', '#F2DCE4', '#FFFFFF', '#E6CCD5'],
      body: ['#E8C2CE', '#D9A7B7', '#E3B7C5'],
      rim: ['#F8E1E6', '#CFA1AE', '#9E6E7C', '#F2D0D9'],
      flash: ['#FFF9FB', '#F3DDE5', '#CFA7B5'],
      brand: '#3D242C', sub: '#9E5E72', label: '#784A58'
    },
    polaroid: {
      paperA: '#FFF9FB', paperB: '#F8E9EE',
      backA: '#FFF9FB', backB: '#F8E9EE',
      tape: 'rgba(218, 152, 172, 0.44)',
      ink: '#7D4E5D', tip: '#A86278',
      filter: 'contrast(1.03) saturate(0.95) brightness(1.03) hue-rotate(-3deg)'
    }
  },
  glacier: {
    key: 'glacier',
    group: 'light',
    name: '晴雪天青',
    en: 'CELADON MIST',
    isDark: false,
    swatch: '#EBF4FA',
    bgTop: '#F7FBFE',
    bgBottom: '#E6F1F8',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(82, 122, 156, 0.22)',
    text: '#1A2733',
    muted: '#5F7588',
    accent: '#4B7FA8',
    accentSoft: 'rgba(75, 127, 168, 0.13)',
    cakeGlow: 'rgba(180, 214, 240, 0.0)',
    nebulaA: '#8EB3CE',
    nebulaB: '#6E98B8',
    scratchA: '#DCEAF4',
    scratchB: '#C7DCEA',
    btnBg: '#1A2733',
    btnText: '#F7FBFE',
    posterBg: '#F1F7FB',
    camera: {
      top: ['#EDF4FA', '#FFFFFF', '#DCE9F4', '#FFFFFF', '#CDDDE9'],
      body: ['#B8CFE0', '#9BB8CE', '#ABC5D9'],
      rim: ['#EEF6FC', '#A5BFCF', '#6F8FA6', '#DCEBF5'],
      flash: ['#F7FBFF', '#DCEAF4', '#A2BDCE'],
      brand: '#1E2D3B', sub: '#487496', label: '#3D5F7C'
    },
    polaroid: {
      paperA: '#F9FCFF', paperB: '#EAF2F8',
      backA: '#F9FCFF', backB: '#EAF2F8',
      tape: 'rgba(128, 170, 204, 0.42)',
      ink: '#426480', tip: '#4B7FA8',
      filter: 'contrast(1.04) saturate(0.91) brightness(1.02) hue-rotate(3deg)'
    }
  },
  matcha: {
    key: 'matcha',
    group: 'light',
    name: '抹茶青岚',
    en: 'MATCHA MIST',
    isDark: false,
    swatch: '#EBF5EE',
    bgTop: '#F6FBF7',
    bgBottom: '#E6F2E9',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(86, 133, 103, 0.22)',
    text: '#1E2E24',
    muted: '#5D7566',
    accent: '#568567',
    accentSoft: 'rgba(86, 133, 103, 0.13)',
    cakeGlow: 'rgba(176, 214, 188, 0.0)',
    nebulaA: '#9BBFA7',
    nebulaB: '#7BA589',
    scratchA: '#DCECE1',
    scratchB: '#C7DEC9',
    btnBg: '#1E2E24',
    btnText: '#F6FBF7',
    posterBg: '#EFF7F1',
    camera: {
      top: ['#EEF6F0', '#FFFFFF', '#DCECE0', '#FFFFFF', '#CCE0D2'],
      body: ['#B5CEBD', '#99B8A3', '#A8C5B1'],
      rim: ['#F2E8D2', '#C5B48C', '#8C7E5C', '#E4D8BC'],
      flash: ['#F8FCF9', '#DCECE1', '#A4C0AC'],
      brand: '#213328', sub: '#4E7A5D', label: '#3E634B'
    },
    polaroid: {
      paperA: '#F9FCF9', paperB: '#EAF3EC',
      backA: '#F9FCF9', backB: '#EAF3EC',
      tape: 'rgba(132, 178, 146, 0.42)',
      ink: '#42664F', tip: '#568567',
      filter: 'contrast(1.03) saturate(0.93) brightness(1.02)'
    }
  },
  seafoam: {
    key: 'seafoam',
    group: 'light',
    name: '碧波海盐',
    en: 'SEAFOAM JADE',
    isDark: false,
    swatch: '#E4F5F1',
    bgTop: '#F3FBF9',
    bgBottom: '#DFF3EE',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(63, 142, 132, 0.22)',
    text: '#182E2B',
    muted: '#567874',
    accent: '#3F8E84',
    accentSoft: 'rgba(63, 142, 132, 0.13)',
    cakeGlow: 'rgba(162, 220, 210, 0.0)',
    nebulaA: '#8EC6BD',
    nebulaB: '#6BAFA5',
    scratchA: '#D5EEE8',
    scratchB: '#BEE1D9',
    btnBg: '#182E2B',
    btnText: '#F3FBF9',
    posterBg: '#ECF8F5',
    camera: {
      top: ['#E9F7F4', '#FFFFFF', '#D5ECE7', '#FFFFFF', '#C4E2DC'],
      body: ['#A6D2CA', '#88BEB4', '#98C9C0'],
      rim: ['#EAF8F5', '#9BC5BE', '#62938B', '#D6EEE9'],
      flash: ['#F5FCFA', '#D6EFEA', '#97C4BC'],
      brand: '#1A3330', sub: '#3B7E75', label: '#336962'
    },
    polaroid: {
      paperA: '#F7FCFB', paperB: '#E6F5F1',
      backA: '#F7FCFB', backB: '#E6F5F1',
      tape: 'rgba(104, 182, 170, 0.40)',
      ink: '#366E66', tip: '#3F8E84',
      filter: 'contrast(1.04) saturate(0.92) brightness(1.03)'
    }
  },
  lilac: {
    key: 'lilac',
    group: 'light',
    name: '丁香雾紫',
    en: 'LILAC HAZE',
    isDark: false,
    swatch: '#F2EEF9',
    bgTop: '#FAF8FD',
    bgBottom: '#EEE9F8',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(126, 107, 168, 0.22)',
    text: '#292136',
    muted: '#6E6385',
    accent: '#7E6BA8',
    accentSoft: 'rgba(126, 107, 168, 0.13)',
    cakeGlow: 'rgba(196, 182, 228, 0.0)',
    nebulaA: '#B5A5D6',
    nebulaB: '#9A87C2',
    scratchA: '#E5DFF3',
    scratchB: '#D4CBE8',
    btnBg: '#292136',
    btnText: '#FAF8FD',
    posterBg: '#F4F1FA',
    camera: {
      top: ['#F4F0FA', '#FFFFFF', '#E6DFF2', '#FFFFFF', '#D9D0EA'],
      body: ['#C8BCDD', '#B0A0CC', '#BDB0D5'],
      rim: ['#F2EEFA', '#B7AACF', '#83759E', '#E3DCF2'],
      flash: ['#FAF8FE', '#E7E0F4', '#B7A9D1'],
      brand: '#2E253D', sub: '#6F5D96', label: '#5B4C7D'
    },
    polaroid: {
      paperA: '#FCFAFF', paperB: '#F1ECF9',
      backA: '#FCFAFF', backB: '#F1ECF9',
      tape: 'rgba(164, 146, 204, 0.40)',
      ink: '#5F4E82', tip: '#7E6BA8',
      filter: 'contrast(1.03) saturate(0.93) brightness(1.03)'
    }
  },
  peach: {
    key: 'peach',
    group: 'light',
    name: '白桃乌龙',
    en: 'WHITE PEACH',
    isDark: false,
    swatch: '#FDF0E7',
    bgTop: '#FFF9F5',
    bgBottom: '#FCECE2',
    surface: 'rgba(255, 255, 255, 0.78)',
    surfaceBorder: 'rgba(196, 123, 91, 0.22)',
    text: '#36231C',
    muted: '#85695E',
    accent: '#C47B5B',
    accentSoft: 'rgba(196, 123, 91, 0.13)',
    cakeGlow: 'rgba(238, 192, 168, 0.0)',
    nebulaA: '#DFB099',
    nebulaB: '#CB9277',
    scratchA: '#F4E1D6',
    scratchB: '#E7CCC0',
    btnBg: '#36231C',
    btnText: '#FFF9F5',
    posterBg: '#FDF3EC',
    camera: {
      top: ['#FCF1EA', '#FFFFFF', '#F5E2D6', '#FFFFFF', '#EBD3C4'],
      body: ['#EBC4B0', '#DDAD95', '#E5B9A3'],
      rim: ['#FAECE0', '#D4A88B', '#9E7358', '#F2DAC9'],
      flash: ['#FFF9F5', '#F5E2D5', '#D4B09A'],
      brand: '#3B261E', sub: '#A8674A', label: '#82523D'
    },
    polaroid: {
      paperA: '#FFFBF8', paperB: '#F9ECE3',
      backA: '#FFFBF8', backB: '#F9ECE3',
      tape: 'rgba(222, 162, 132, 0.42)',
      ink: '#8C5840', tip: '#B86E4E',
      filter: 'contrast(1.04) sepia(0.08) saturate(0.96) brightness(1.03)'
    }
  }
};

export function getScrollTheme(key) {
  if (key === 'oat') return SCROLL_THEMES.glacier;
  return SCROLL_THEMES[key] || SCROLL_THEMES.obsidian;
}

export const TITLE_STYLES = [
  { key: 'vogue',    name: '01 高定杂志细衬线', desc: 'Vogue 极简大字 + 宽字距期号' },
  { key: 'script',   name: '02 巴黎情书轻手写', desc: '现代钢笔连笔流金签名' },
  { key: 'oriental', name: '03 新中式静奢留白', desc: '生辰喜乐细宋体 + 精致英文' }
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
  if (styleKey === 'oriental') {
    return `
      <div class="hb-hero hb-oriental">
        <div class="hb-ori-cn">生辰喜乐</div>
        <div class="hb-ori-en">${safe.toUpperCase()} · N°${ag}</div>
      </div>`;
  }
  // Default: 01 vogue
  return `
    <div class="hb-hero hb-vogue">
      <div class="hb-vogue-main">${safe.toUpperCase()}</div>
      <div class="hb-vogue-sub">— EDITION N°${ag} —</div>
    </div>`;
}

// Accurate 12 Western Zodiac constellations (Standard Public Solar Calendar Ranges · 阳历十二星座标准区间)
const ZODIAC_DATA = [
  { key: 'capricorn', cn: '摩羯座', latin: 'CAPRICORNUS', range: '12.22–1.19', start: [12, 22], end: [1, 19], poem: '冬至后的清朗星河，静静为你点亮笃定与光芒。',
    stars: [[0.14,0.34,4.2],[0.30,0.44,3.4],[0.50,0.46,3.2],[0.72,0.36,4.0],[0.86,0.28,4.6],[0.76,0.56,3.5],[0.58,0.72,4.4],[0.38,0.68,3.6],[0.24,0.56,3.2]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0]] },
  { key: 'aquarius', cn: '水瓶座', latin: 'AQUARIUS', range: '1.20–2.18', start: [1, 20], end: [2, 18], poem: '星光如自由流淌的银河，愿你永远忠于热爱的灵魂。',
    stars: [[0.18,0.38,3.6],[0.34,0.28,4.4],[0.48,0.36,4.2],[0.62,0.26,3.8],[0.78,0.38,3.4],[0.64,0.54,4.0],[0.46,0.64,3.6],[0.30,0.72,4.2],[0.76,0.68,3.5]],
    edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[5,8]] },
  { key: 'pisces', cn: '双鱼座', latin: 'PISCES', range: '2.19–3.20', start: [2, 19], end: [3, 20], poem: '双星轻牵的温柔天穹，盛放着你最浪漫的梦境。',
    stars: [[0.16,0.34,3.6],[0.28,0.28,3.4],[0.34,0.40,3.8],[0.46,0.54,4.2],[0.56,0.72,4.6],[0.68,0.58,3.6],[0.78,0.42,4.0],[0.84,0.30,3.5],[0.72,0.28,3.3]],
    edges: [[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,6]] },
  { key: 'aries', cn: '白羊座', latin: 'ARIES', range: '3.21–4.19', start: [3, 21], end: [4, 19], poem: '春分初绽的炽热星轨，愿你永远明朗无畏、向光而行。',
    stars: [[0.20,0.36,4.6],[0.46,0.42,4.2],[0.68,0.52,3.6],[0.80,0.66,3.2],[0.34,0.28,3.0]],
    edges: [[4,0],[0,1],[1,2],[2,3]] },
  { key: 'taurus', cn: '金牛座', latin: 'TAURUS', range: '4.20–5.20', start: [4, 20], end: [5, 20], poem: '毕宿五如暖金烛火闪烁，愿你岁岁丰盈、踏实而热烈。',
    stars: [[0.18,0.26,4.0],[0.36,0.42,3.4],[0.48,0.50,4.8],[0.62,0.44,3.6],[0.80,0.32,4.2],[0.38,0.64,3.5],[0.24,0.74,3.2],[0.68,0.64,3.4]],
    edges: [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[3,7]] },
  { key: 'gemini', cn: '双子座', latin: 'GEMINI', range: '5.21–6.21', start: [5, 21], end: [6, 21], poem: '双星并肩闪耀的初夏之夜，把灵动与奇遇都送给你。',
    stars: [[0.32,0.22,4.6],[0.64,0.24,4.8],[0.36,0.44,3.6],[0.62,0.46,3.8],[0.24,0.66,3.5],[0.44,0.68,3.6],[0.60,0.70,4.0],[0.76,0.66,3.4]],
    edges: [[0,1],[0,2],[2,4],[2,5],[1,3],[3,6],[3,7],[2,3]] },
  { key: 'cancer', cn: '巨蟹座', latin: 'CANCER', range: '6.22–7.22', start: [6, 22], end: [7, 22], poem: '仲夏柔和的月光星雾，愿你永远被温柔与偏爱轻轻环抱。',
    stars: [[0.48,0.22,4.0],[0.48,0.44,4.4],[0.46,0.58,4.6],[0.24,0.72,3.8],[0.74,0.68,4.0]],
    edges: [[0,1],[1,2],[2,3],[2,4]] },
  { key: 'leo', cn: '狮子座', latin: 'LEO', range: '7.23–8.22', start: [7, 23], end: [8, 22], poem: '轩辕十四光芒璀璨，你本就是人群中自带光芒的主角。',
    stars: [[0.28,0.24,3.6],[0.20,0.36,4.0],[0.32,0.46,3.8],[0.38,0.62,4.8],[0.62,0.60,3.8],[0.82,0.54,4.6],[0.66,0.40,4.0],[0.42,0.36,3.5]],
    edges: [[0,1],[1,2],[2,7],[7,3],[3,4],[4,5],[5,6],[6,7]] },
  { key: 'virgo', cn: '处女座', latin: 'VIRGO', range: '8.23–9.22', start: [8, 23], end: [9, 22], poem: '角宿一如清澈白钻悬于夜空，愿你的细致与优雅总被看见。',
    stars: [[0.18,0.34,3.6],[0.34,0.42,4.0],[0.48,0.36,3.6],[0.62,0.46,4.2],[0.78,0.38,3.8],[0.52,0.66,4.8],[0.32,0.64,3.5],[0.74,0.64,3.6]],
    edges: [[0,1],[1,2],[2,3],[3,4],[1,6],[6,5],[5,3],[3,7]] },
  { key: 'libra', cn: '天秤座', latin: 'LIBRA', range: '9.23–10.23', start: [9, 23], end: [10, 23], poem: '秋夜匀称静谧的星辰天平，愿你的生活优雅平衡、顺遂从容。',
    stars: [[0.50,0.24,4.6],[0.26,0.48,4.4],[0.74,0.46,4.2],[0.36,0.72,3.6],[0.68,0.70,3.8]],
    edges: [[0,1],[0,2],[1,2],[1,3],[2,4]] },
  { key: 'scorpio', cn: '天蝎座', latin: 'SCORPIUS', range: '10.24–11.22', start: [10, 24], end: [11, 22], poem: '心宿二如赤金星火燃烧，愿你永远炙热深情、光芒万丈。',
    stars: [[0.20,0.26,3.8],[0.26,0.38,4.0],[0.24,0.50,3.6],[0.42,0.42,4.8],[0.56,0.54,3.8],[0.64,0.70,3.6],[0.76,0.74,4.0],[0.84,0.64,4.4],[0.78,0.54,3.5]],
    edges: [[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8]] },
  { key: 'sagittarius', cn: '射手座', latin: 'SAGITTARIUS', range: '11.23–12.21', start: [11, 23], end: [12, 21], poem: '银河最辽阔的中心为你闪耀，愿你心有旷野、自由奔赴山海。',
    stars: [[0.24,0.48,4.2],[0.42,0.36,4.4],[0.56,0.26,4.0],[0.64,0.44,4.6],[0.78,0.38,3.6],[0.76,0.64,4.0],[0.54,0.68,4.4],[0.36,0.62,3.8]],
    edges: [[0,1],[1,2],[2,3],[3,4],[3,5],[5,6],[6,7],[7,0],[1,3],[3,6]] }
];

const ZODIAC_ORDER = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
];

export const ZODIAC_OPTIONS = ZODIAC_ORDER.map(k => {
  const z = ZODIAC_DATA.find(item => item.key === k);
  return { key: z.key, cn: z.cn, latin: z.latin, range: z.range, label: `${z.cn} · ${z.latin}（阳历 ${z.range}）` };
});

export function getZodiacByKey(key) {
  if (!key) return null;
  return ZODIAC_DATA.find(z => z.key === key) || null;
}

export function getZodiacFromDate(dateStr) {
  let m = 12, d = 15;
  const raw = String(dateStr || '').trim();
  const fullMt = raw.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  const shortMt = !fullMt && raw.match(/^(\d{1,2})[-/.](\d{1,2})$/);
  if (fullMt) {
    m = Number(fullMt[2]);
    d = Number(fullMt[3]);
  } else if (shortMt) {
    m = Number(shortMt[1]);
    d = Number(shortMt[2]);
  }
  const md = m * 100 + d;
  for (const z of ZODIAC_DATA) {
    const startMd = z.start[0] * 100 + z.start[1];
    const endMd = z.end[0] * 100 + z.end[1];
    if (startMd <= endMd) {
      if (md >= startMd && md <= endMd) return z;
    } else {
      if (md >= startMd || md <= endMd) return z;
    }
  }
  return ZODIAC_DATA[0];
}

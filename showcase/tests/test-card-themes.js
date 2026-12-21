// ============================================================
// TEST CARD THEMES · C.R.A.F.T. 13 套心理测试原创纯白结果卡架构引擎
// 核心原则：
//   - 纯白棉纸主画布（#FFFFFF），高呼吸感留白，极简克制点缀色
//   - 13 套测评 = 13 种完全不同的 MBTI 级原创卡片架构 + 13 个无性别极简卡通 IP
//   - 同一副测试题内部统一同一套卡片语言与卡通种族，13 副测试题之间绝不雷同
// ============================================================

(function () {
  const THEMES = {
    '01-witch-test.html': {
      id: 'guild-badge',
      seriesLabel: 'ARCANE GUILD · NO.01',
      mascotName: '魔法奶猫精灵',
      cardTitle: '魔法学院徽章卡',
      accent: '#7A5B9A',
      accentSoft: '#F5F0FA',
      accentInk: '#533A70',
      bipolar: ['感性直觉', '秩序掌控'],
      codes: ['HRTH', 'TIDE', 'ARCH', 'WIND', 'MOSS', 'DEWD'],
      meters: [78, 86, 92, 84, 76, 88],
      stampText: 'WITCH GUILD'
    },
    '02-houhui-test.html': {
      id: 'boarding-pass',
      seriesLabel: 'REUNION AIR · GATE 02',
      mascotName: '麻薯小狗团子',
      cardTitle: '老友重逢登机牌',
      accent: '#C96A36',
      accentSoft: '#FDF3EC',
      accentInk: '#8E441D',
      bipolar: ['慢热兜底', '热场气氛'],
      codes: ['SEAT 01A', 'SEAT 02B', 'SEAT 03C', 'SEAT 04D', 'SEAT 05E', 'SEAT 06F'],
      meters: [88, 95, 82, 74, 90, 86],
      stampText: 'BOARDING'
    },
    '03-scl90-test.html': {
      id: 'weather-sheet',
      seriesLabel: 'SKY LOG · METEO 03',
      mascotName: '天气小云朵宝宝',
      cardTitle: '情绪气象观测单',
      accent: '#3A7EA6',
      accentSoft: '#EEF6FB',
      accentInk: '#255878',
      bipolar: ['需要休整', '晴朗充盈'],
      codes: ['SUNNY 01', 'BREEZE 02', 'CLOUDY 03', 'SHELTER 04'],
      meters: [92, 68, 42, 24],
      stampText: 'SKY REPORT'
    },
    '04-history-test.html': {
      id: 'museum-seal',
      seriesLabel: 'ARCHIVE SEAL · NO.04',
      mascotName: '墨线圆滚小熊猫',
      cardTitle: '博物馆藏品签章卡',
      accent: '#B34336',
      accentSoft: '#FCF1EF',
      accentInk: '#7E2B22',
      bipolar: ['隐逸松弛', '入世破局'],
      codes: ['盛唐·壹', '宋韵·贰', '东坡·叁', '明心·肆', '魏晋·伍', '远航·陆'],
      meters: [94, 72, 62, 85, 48, 90],
      stampText: '典藏'
    },
    '05-lovebrain-test.html': {
      id: 'heart-lab',
      seriesLabel: 'HEART LAB · SPEC 05',
      mascotName: '果冻小兔甜心',
      cardTitle: '心动浓度实验报告',
      accent: '#D45A7A',
      accentSoft: '#FDF0F4',
      accentInk: '#93324D',
      bipolar: ['理智清醒', '纯爱上头'],
      codes: ['PURE 96%', 'SOFT 68%', 'COOL 36%', 'BOSS 12%'],
      meters: [96, 68, 36, 12],
      stampText: 'LAB VERIFIED'
    },
    '06-city-test.html': {
      id: 'city-passport',
      seriesLabel: 'SOUL PASSPORT · VISA 06',
      mascotName: '旅行小企鹅',
      cardTitle: '灵魂城市签证页',
      accent: '#2B7A6E',
      accentSoft: '#EDF7F5',
      accentInk: '#1D574E',
      bipolar: ['慢火松弛', '摩登秩序'],
      codes: ['SHA · 31°N', 'CTU · 30°N', 'XMN · 24°N', 'DLI · 25°N', 'HGH · 30°N', 'JDZ · 29°N'],
      meters: [92, 34, 46, 28, 66, 38],
      stampText: 'VISA 2026'
    },
    '07-crush-test.html': {
      id: 'signal-radar',
      seriesLabel: 'SPARK FM · CH.07',
      mascotName: '双子小星星精灵',
      cardTitle: '心动电波频率卡',
      accent: '#DE7E34',
      accentSoft: '#FEF4EC',
      accentInk: '#964E18',
      bipolar: ['单向微光', '双向满格'],
      codes: ['FM 99.8', 'FM 86.4', 'FM 62.0', 'FM 40.4'],
      meters: [95, 74, 46, 22],
      stampText: 'SIGNAL ON'
    },
    '09-burnout-test.html': {
      id: 'battery-diag',
      seriesLabel: 'ENERGY DIAG · CELL 08',
      mascotName: '圆角小电池宝宝',
      cardTitle: '精神电量诊断卡',
      accent: '#4C7A5B',
      accentSoft: '#EFF6F1',
      accentInk: '#2E523A',
      bipolar: ['低电急充', '高效续航'],
      codes: ['CELL 18%', 'CELL 26%', 'CELL 22%', 'CELL 15%', 'CELL 12%', 'CELL 20%'],
      meters: [18, 26, 22, 15, 12, 20],
      stampText: 'LOW POWER'
    },
    '10-wealth-test.html': {
      id: 'wealth-spec',
      seriesLabel: 'CREATOR DNA · NO.09',
      mascotName: '招财小狐狸',
      cardTitle: '天赋造富档案卡',
      accent: '#A67A30',
      accentSoft: '#FAF4E7',
      accentInk: '#6E4F1B',
      bipolar: ['感性共鸣', '系统杠杆'],
      codes: ['CURA-A', 'HEAL-E', 'ARCH-S', 'IPST-M', 'BOUT-F', 'VIRL-V'],
      meters: [86, 78, 95, 82, 91, 88],
      stampText: 'WEALTH IP'
    },
    '11-attachment-test.html': {
      id: 'quadrant-map',
      seriesLabel: 'BOND SPECTRUM · NO.10',
      mascotName: '毛绒小刺猬',
      cardTitle: '亲密安全距离卡',
      accent: '#546A99',
      accentSoft: '#EFF3FA',
      accentInk: '#35476D',
      bipolar: ['保持距离', '渴望靠近'],
      codes: ['SEC · Q1', 'ANX · Q2', 'AVD · Q3', 'FER · Q4'],
      meters: [82, 94, 24, 52],
      quadCoords: [[26, 74], [76, 78], [26, 24], [74, 26]],
      stampText: 'SAFE BOND'
    },
    '12-boundary-test.html': {
      id: 'shield-pass',
      seriesLabel: 'BOUNDARY ID · NO.11',
      mascotName: '软萌小绵羊',
      cardTitle: '情绪边界通行证',
      accent: '#3B6F68',
      accentSoft: '#EDF6F4',
      accentInk: '#244A45',
      bipolar: ['柔和退让', '钢铁边界'],
      codes: ['SHIELD LV.1', 'SHIELD LV.2', 'SHIELD LV.3', 'SHIELD LV.4'],
      meters: [20, 44, 78, 96],
      stampText: 'ID PASS'
    },
    '13-couple-match-test.html': {
      id: 'duo-polaroid',
      seriesLabel: 'DUO ARCHIVE · NO.12',
      mascotName: '麻薯熊兔双子',
      cardTitle: '双人合盘拍立得票根',
      accent: '#C85E78',
      accentSoft: '#FDF0F3',
      accentInk: '#8C344A',
      bipolar: ['独立星轨', '同频黏合'],
      codes: ['MATCH 98%', 'MATCH 93%', 'MATCH 95%', 'MATCH 91%'],
      meters: [92, 76, 86, 62],
      stampText: 'DUO SYNC'
    },
    'reunion-test.html': {
      id: 'thermal-gauge',
      seriesLabel: 'THERMAL LOG · NO.13',
      mascotName: '纸船灯笼小精灵',
      cardTitle: '关系回温温度计卡',
      accent: '#B6633F',
      accentSoft: '#FCF2EC',
      accentInk: '#7C3E22',
      bipolar: ['果断翻篇', '余温可续'],
      codes: ['36.8°C 余温', '26.0°C 慢火', '14.5°C 怀旧', '0.0°C 新生'],
      meters: [84, 58, 30, 12],
      stampText: 'THERMAL'
    }
  };

  function resolveFileKey(fileOrUrl) {
    const s = String(fileOrUrl || (typeof location !== 'undefined' ? location.pathname : '') || '');
    for (const k of Object.keys(THEMES)) {
      if (s.includes(k)) return k;
    }
    return '01-witch-test.html';
  }

  function getTheme(fileOrUrl) {
    return THEMES[resolveFileKey(fileOrUrl)] || THEMES['01-witch-test.html'];
  }

  function getOutcomeMeta(fileOrUrl, idx) {
    const t = getTheme(fileOrUrl);
    const i = Math.max(0, Number(idx) || 0);
    return {
      theme: t,
      code: t.codes[i % t.codes.length] || `TYPE-0${i + 1}`,
      meter: t.meters[i % t.meters.length] ?? 75,
      quad: t.quadCoords ? t.quadCoords[i % t.quadCoords.length] : null
    };
  }

  // 构建 13 套彼此迥异的纯白 MBTI 风格微组件（卡片顶部装饰条/状态区）
  function renderCardHeaderDecoration(theme, code, meter, quad) {
    switch (theme.id) {
      case 'boarding-pass':
        return `<div class="mtc-bp-strip"><span>${theme.seriesLabel}</span><span class="mtc-code-pill" style="background:${theme.accentSoft};color:${theme.accentInk};">${code}</span></div>`;
      case 'museum-seal':
        return `<div class="mtc-seal-top"><span>${theme.seriesLabel}</span><span class="mtc-chop" style="border-color:${theme.accent};color:${theme.accent};">${theme.stampText}</span></div>`;
      case 'city-passport':
        return `<div class="mtc-visa-top"><span>${theme.seriesLabel}</span><span class="mtc-visa-ring" style="border-color:${theme.accent};color:${theme.accentInk};">${code}</span></div>`;
      case 'signal-radar': {
        const bars = meter >= 85 ? 4 : (meter >= 65 ? 3 : (meter >= 40 ? 2 : 1));
        const bHtml = [1, 2, 3, 4].map(n => `<i style="height:${4 + n * 3}px;background:${n <= bars ? theme.accent : '#E7E2DA'};"></i>`).join('');
        return `<div class="mtc-sig-top"><span>${code}</span><span class="mtc-sig-bars">${bHtml}</span></div>`;
      }
      case 'battery-diag': {
        const cells = Math.max(1, Math.round(meter / 20));
        const cHtml = [1, 2, 3, 4, 5].map(n => `<i style="background:${n <= cells ? theme.accent : '#ECEAE4'};"></i>`).join('');
        return `<div class="mtc-bat-top"><span>${code}</span><span class="mtc-bat-box" style="border-color:${theme.accent};">${cHtml}</span></div>`;
      }
      case 'shield-pass':
        return `<div class="mtc-lanyard-slot"></div><div class="mtc-bp-strip"><span>${theme.seriesLabel}</span><span class="mtc-code-pill" style="background:${theme.accent};color:#FFFFFF;">${code}</span></div>`;
      case 'thermal-gauge':
        return `<div class="mtc-bp-strip"><span>${theme.seriesLabel}</span><span class="mtc-code-pill" style="background:${theme.accentSoft};color:${theme.accentInk};">${code}</span></div>`;
      default:
        return `<div class="mtc-bp-strip"><span>${theme.seriesLabel}</span><span class="mtc-code-pill" style="background:${theme.accentSoft};color:${theme.accentInk};">${code}</span></div>`;
    }
  }

  // 构建 13 套彼此迥异的底部数据条（MBTI 双极滑块 / 四象限 / 温度计 / 电量条）
  function renderCardMetricWidget(theme, meter, quad) {
    if (theme.id === 'quadrant-map' && quad) {
      return `
        <div class="mtc-quad-wrap">
          <div class="mtc-quad-box" style="border-color:${theme.accent}33;">
            <span class="mtc-q-h"></span><span class="mtc-q-v"></span>
            <i class="mtc-q-dot" style="left:${quad[0]}%;top:${100 - quad[1]}%;background:${theme.accent};box-shadow:0 0 0 4px ${theme.accentSoft};"></i>
          </div>
          <div class="mtc-quad-legend">
            <strong>亲密安全坐标</strong>
            <span>${theme.bipolar[0]} ↔ ${theme.bipolar[1]} · ${meter}%</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="mtc-slider-wrap">
        <div class="mtc-slider-labels">
          <span>${theme.bipolar[0]}</span>
          <strong style="color:${theme.accentInk};">${meter}%</strong>
          <span>${theme.bipolar[1]}</span>
        </div>
        <div class="mtc-slider-track" style="background:${theme.accentSoft};">
          <div class="mtc-slider-fill" style="width:${meter}%;background:${theme.accent};"></div>
          <i class="mtc-slider-knob" style="left:${meter}%;border-color:${theme.accent};"></i>
        </div>
      </div>
    `;
  }

  const SHARED_CSS = `
    /* 13 套独立纯白结果卡差异化架构样式 */
    .mtc-card {
      background: #FFFFFF; color: #221C17; position: relative; overflow: hidden;
      display: flex; flex-direction: column;
      box-shadow: 0 0 0 1px rgba(34,28,23,0.065), 0 4px 14px -2px rgba(34,28,23,0.045), 0 16px 34px rgba(34,28,23,0.05);
    }
    .mtc-layout-guild-badge   { border-radius: 24px; border-top: 4px solid var(--mtc-accent); }
    .mtc-layout-boarding-pass { border-radius: 16px; border-left: 4px solid var(--mtc-accent); }
    .mtc-layout-weather-sheet { border-radius: 22px; border: 1.5px solid color-mix(in srgb, var(--mtc-accent) 24%, #FFFFFF); }
    .mtc-layout-museum-seal   { border-radius: 8px; outline: 1px solid rgba(179,67,54,0.22); outline-offset: -7px; }
    .mtc-layout-heart-lab     { border-radius: 20px; border-bottom: 4px solid var(--mtc-accent); }
    .mtc-layout-city-passport { border-radius: 14px; border: 1.5px dashed color-mix(in srgb, var(--mtc-accent) 36%, #FFFFFF); }
    .mtc-layout-signal-radar  { border-radius: 18px; border-top: 3px dashed var(--mtc-accent); }
    .mtc-layout-battery-diag  { border-radius: 16px; border: 1.5px solid rgba(76,122,91,0.26); }
    .mtc-layout-wealth-spec   { border-radius: 14px; border-top: 5px solid var(--mtc-accent); }
    .mtc-layout-quadrant-map  { border-radius: 20px; border-left: 3px solid var(--mtc-accent); border-right: 3px solid var(--mtc-accent); }
    .mtc-layout-shield-pass   { border-radius: 22px; padding-top: 8px; border: 1.5px solid color-mix(in srgb, var(--mtc-accent) 30%, #FFFFFF); }
    .mtc-layout-duo-polaroid  { border-radius: 10px; padding: 10px 10px 6px; background: #FFFFFF; border: 1px solid rgba(200,94,120,0.22); }
    .mtc-layout-thermal-gauge { border-radius: 20px; border-right: 4px solid var(--mtc-accent); }

    .mtc-lanyard-slot { width: 46px; height: 7px; border-radius: 999px; background: #EFECE6; margin: 2px auto 6px; box-shadow: inset 0 1px 2px rgba(0,0,0,0.08); }
    .mtc-bp-strip, .mtc-seal-top, .mtc-visa-top, .mtc-sig-top, .mtc-bat-top {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 11px 14px 6px; font-family: Georgia, serif; font-size: 10px; letter-spacing: 1.4px; color: #8A7E72; font-weight: 700;
    }
    .mtc-code-pill {
      font-family: ui-monospace, SFMono-Regular, Georgia, monospace;
      font-size: 10px; padding: 2px 8px; border-radius: 999px; letter-spacing: 0.9px; font-weight: 700;
    }
    .mtc-chop {
      font-family: "Songti SC", Georgia, serif; font-size: 11px; padding: 1px 6px;
      border: 1.5px solid; border-radius: 4px; letter-spacing: 1px; line-height: 1.3;
    }
    .mtc-visa-ring {
      font-family: Georgia, monospace; font-size: 9.5px; padding: 2px 8px;
      border: 1.2px dashed; border-radius: 999px; font-weight: 700;
    }
    .mtc-sig-bars { display: inline-flex; align-items: flex-end; gap: 3px; height: 16px; }
    .mtc-sig-bars i { width: 4px; border-radius: 2px; display: block; }
    .mtc-bat-box {
      display: inline-flex; gap: 2px; padding: 2px 3px; border: 1.5px solid; border-radius: 4px; position: relative;
    }
    .mtc-bat-box::after { content: ""; position: absolute; right: -4px; top: 4px; width: 2.5px; height: 6px; background: currentColor; border-radius: 0 2px 2px 0; opacity: 0.45; }
    .mtc-bat-box i { width: 7px; height: 10px; border-radius: 1.5px; display: block; }

    /* 纯白卡通画框：零遮罩、完整保留纯白背景呼吸感 */
    .mtc-art-stage {
      width: 100%; aspect-ratio: 4 / 3; background: #FFFFFF;
      display: flex; align-items: center; justify-content: center;
      padding: 6px 12px; overflow: hidden;
    }
    .mtc-art-stage img {
      width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF;
    }
    .mtc-layout-duo-polaroid .mtc-art-stage {
      border: 1px solid #F2EDE6; border-radius: 6px; padding: 6px;
    }

    /* MBTI 双极特质滑块条 & 四象限图 */
    .mtc-slider-wrap { margin: 8px 0 4px; }
    .mtc-slider-labels {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; color: #8A7E72; margin-bottom: 5px; font-weight: 600;
    }
    .mtc-slider-track { height: 6px; border-radius: 999px; position: relative; }
    .mtc-slider-fill { height: 100%; border-radius: 999px; }
    .mtc-slider-knob {
      position: absolute; top: 50%; width: 12px; height: 12px; border-radius: 50%;
      background: #FFFFFF; border: 2.5px solid; transform: translate(-50%, -50%);
    }
    .mtc-quad-wrap { display: flex; align-items: center; gap: 10px; margin: 8px 0 4px; padding: 7px 10px; border-radius: 10px; background: #FAF9F6; }
    .mtc-quad-box { width: 42px; height: 42px; border: 1px solid; border-radius: 6px; background: #FFFFFF; position: relative; flex-shrink: 0; }
    .mtc-q-h { position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(34,28,23,0.12); }
    .mtc-q-v { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: rgba(34,28,23,0.12); }
    .mtc-q-dot { position: absolute; width: 8px; height: 8px; border-radius: 50%; transform: translate(-50%, -50%); }
    .mtc-quad-legend { font-size: 10.5px; color: #6E6257; display: flex; flex-direction: column; gap: 2px; }
    .mtc-quad-legend strong { color: #221C17; font-size: 11px; }

    .mtc-tear-line {
      border-top: 1.5px dashed rgba(34,28,23,0.14); margin: 8px 12px 0; position: relative;
    }
  `;

  window.MUSE_TEST_THEMES = {
    THEMES,
    SHARED_CSS,
    resolveFileKey,
    getTheme,
    getOutcomeMeta,
    renderCardHeaderDecoration,
    renderCardMetricWidget
  };
})();

// ============================================================
// SPELLING LAB · 蒙台梭利多语言点读 + 互动拼写记忆实验室
// 适用于全套 50 册 3D 立体绘本中的每一个独立人物与物件：
//   - 点击 3D 场景中的任意独立角色/物件（或快捷对象标签）即可点读
//   - 卡片内直接切换 中文 / English / 日本語 / Français 四语种，支持正常语速 & 慢速跟读
//   - 蒙台梭利可移动字卡（点击磁贴 + 键盘输入 + 删一格 + 小提示 + 重来）
//   - 拼写正确：播放欢快赞美和弦 + 3D 物件弹跳撒金星 + 语音夸奖「太棒啦！」
//   - 拼写错误：温和抖动提醒 + 暖心语音鼓励「继续加油！」
// ============================================================

const LANG_PILLS = [
  { key: 'zh', label: '中文' },
  { key: 'en', label: 'English' },
  { key: 'ja', label: '日本語' },
  { key: 'fr', label: 'Français' }
];

const PRAISE_POOL = {
  zh: [
    w => `太棒啦！你成功拼出「${w}」，记忆力真厉害！`,
    w => `太棒啦！完全正确，你记住「${w}」啦！`,
    w => `好厉害呀，太棒啦！「${w}」一下子就拼对啦！`
  ],
  en: [
    w => `太棒啦！Awesome! You spelled "${w}" perfectly!`,
    w => `太棒啦！Great job! You remembered "${w}"!`
  ],
  ja: [
    w => `太棒啦！すごいね！「${w}」せいかいだよ！`,
    w => `太棒啦！よくできました！「${w}」をおぼえたね！`
  ],
  fr: [
    w => `太棒啦！Bravo ! Tu as très bien écrit « ${w} » !`,
    w => `太棒啦！Super ! Tu as retenu « ${w} » !`
  ]
};

const ENCOURAGE_POOL = {
  zh: [
    '继续加油哦！差一点点就拼对啦，再听一遍发音试试看～',
    '没关系，继续加油！点一下「小提示」或再听一次朗读吧～'
  ],
  en: [
    '继续加油！Keep going, you are so close! Tap Listen and try again!',
    '继续加油！Nice try! Listen slowly and give it another go!'
  ],
  ja: [
    '继续加油！おしいね！もういちど聞いてチャレンジしよう！',
    '继续加油！だいじょうぶ！ヒントを見てやってみよう！'
  ],
  fr: [
    '继续加油！Presque ! Écoute encore une fois et réessaie !',
    '继续加油！Continue, tu vas y arriver !'
  ]
};

const DISTRACTOR_ZH = ['小', '花', '树', '星', '光', '月', '水', '桥', '屋', '风', '云', '鱼', '鸟', '山', '灯', '船', '书', '梦', '叶', '雪'];
const DISTRACTOR_EN = 'AEIOURSTLNMCPBGHDFKWY'.split('');
const DISTRACTOR_JA = ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'さ', 'し', 'た', 'な', 'の', 'は', 'ま', 'ら', 'る', 'ん'];
const DISTRACTOR_FR = 'AEIOURSTLNMCBPGDFH'.split('');

function stripAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * 从任意一册的 objects[id][lang] 中提取最适合儿童拼写记忆的精简目标词
 */
export function deriveSpellTarget(entry, lang) {
  if (!entry) return '';
  if (entry.spell && String(entry.spell).trim()) {
    const raw = String(entry.spell).trim();
    return (lang === 'en' || lang === 'fr') ? stripAccents(raw).toUpperCase().replace(/[^A-Z]/g, '') : raw;
  }
  const word = String(entry.word || '').trim();
  if (!word) return '';
  if (lang === 'zh') {
    const clean = word.replace(/[·・\s与和的之，。！]/g, '');
    return clean.length <= 4 ? clean : clean.slice(-3);
  }
  if (lang === 'en' || lang === 'fr') {
    const stop = new Set(['THE', 'A', 'AN', 'AND', 'OF', 'IN', 'LE', 'LA', 'LES', 'UN', 'UNE', 'DES', 'DU', 'DE', 'ET', 'L', 'D']);
    const words = stripAccents(word).toUpperCase().replace(/[^A-Z\s]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !stop.has(w));
    const pick = words[words.length - 1] || words[0] || 'STAR';
    return pick.slice(0, 10);
  }
  if (lang === 'ja') {
    const clean = word.replace(/[・\sと]/g, '');
    return clean.length <= 6 ? clean : clean.slice(0, 5);
  }
  return word;
}

function buildTilePool(targetChars, lang) {
  const pool = targetChars.map((ch, idx) => ({ id: `t_${idx}_${ch}`, ch, used: false }));
  const src = lang === 'zh' ? DISTRACTOR_ZH : (lang === 'ja' ? DISTRACTOR_JA : (lang === 'fr' ? DISTRACTOR_FR : DISTRACTOR_EN));
  const usedSet = new Set(targetChars);
  let added = 0;
  for (let tries = 0; tries < 40 && added < 2; tries++) {
    const pick = src[Math.floor(Math.random() * src.length)];
    if (!usedSet.has(pick)) {
      usedSet.add(pick);
      pool.push({ id: `d_${added}_${pick}`, ch: pick, used: false });
      added++;
    }
  }
  // Fisher-Yates 洗牌
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function createSpellingLab({
  mountEl,
  speak,
  playTone,
  onMastered,
  onSelectObject,
  onLangChange
}) {
  const state = {
    series: null,
    objId: null,
    lang: 'zh',
    target: '',
    targetChars: [],
    tiles: [],
    slots: [], // array of tile ids or null
    feedback: null, // { type: 'ok' | 'err' | 'hint', text: string }
    mastered: new Set(), // `${seriesId}:${objId}:${lang}`
    praiseIdx: 0
  };

  function getObjList(series) {
    if (!series || !series.objects) return [];
    return Object.entries(series.objects);
  }

  function isMastered(seriesId, objId, lang = state.lang) {
    return state.mastered.has(`${seriesId}:${objId}:${lang}`);
  }

  function playVictoryChime() {
    if (!playTone) return;
    [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => setTimeout(() => playTone(f), i * 90));
  }

  function playGentleNudge() {
    if (!playTone) return;
    playTone(330);
    setTimeout(() => playTone(293.7), 120);
  }

  function setupRound(objId, { autoSpeak = false } = {}) {
    if (!state.series) return;
    const entries = getObjList(state.series);
    if (!entries.length) return;
    const picked = state.series.objects[objId] ? objId : entries[0][0];
    state.objId = picked;
    const entry = state.series.objects[picked]?.[state.lang] || state.series.objects[picked]?.zh;
    state.target = deriveSpellTarget(entry, state.lang);
    state.targetChars = Array.from(state.target);
    state.tiles = buildTilePool(state.targetChars, state.lang);
    state.slots = state.targetChars.map(() => null);
    state.feedback = null;
    render();
    if (autoSpeak && entry) {
      speak?.(entry.word, state.lang, { slow: false });
    }
  }

  function loadSeries(series, lang = state.lang) {
    state.series = series;
    state.lang = lang;
    const entries = getObjList(series);
    setupRound(entries[0]?.[0] || null, { autoSpeak: false });
  }

  function selectObject(objId, { autoSpeak = true } = {}) {
    if (!state.series || !state.series.objects?.[objId]) return;
    setupRound(objId, { autoSpeak });
  }

  function setLang(lang, { autoSpeak = true, notifyParent = true } = {}) {
    state.lang = lang;
    if (state.series) {
      setupRound(state.objId, { autoSpeak });
    }
    if (notifyParent) onLangChange?.(lang);
  }

  function checkAnswer() {
    const filled = state.slots.map(tid => state.tiles.find(t => t.id === tid)?.ch || '').join('');
    if (filled.length < state.targetChars.length) {
      const msg = ENCOURAGE_POOL[state.lang][0];
      state.feedback = { type: 'err', text: msg };
      playGentleNudge();
      render();
      return false;
    }
    if (filled === state.target) {
      const pool = PRAISE_POOL[state.lang] || PRAISE_POOL.zh;
      const msg = pool[state.praiseIdx++ % pool.length](state.target);
      state.feedback = { type: 'ok', text: msg };
      const key = `${state.series.id}:${state.objId}:${state.lang}`;
      const isNew = !state.mastered.has(key);
      state.mastered.add(key);
      playVictoryChime();
      render();
      const spokenPraise = state.lang === 'zh' ? `太棒啦！${state.target}！`
        : (state.lang === 'en' ? `Awesome! ${state.target}!`
        : (state.lang === 'ja' ? `すごいね！${state.target}！` : `Bravo ! ${state.target} !`));
      speak?.(spokenPraise, state.lang, { slow: false });
      onMastered?.({ seriesId: state.series.id, objId: state.objId, lang: state.lang, target: state.target, isNew });
      return true;
    } else {
      const pool = ENCOURAGE_POOL[state.lang] || ENCOURAGE_POOL.zh;
      const msg = pool[state.praiseIdx++ % pool.length];
      state.feedback = { type: 'err', text: msg };
      playGentleNudge();
      render();
      const spokenCoach = state.lang === 'zh' ? '继续加油哦，再试一次吧！'
        : (state.lang === 'en' ? 'Keep going! Try again!'
        : (state.lang === 'ja' ? 'おしいね、もういちど！' : 'Continue, essaie encore !'));
      speak?.(spokenCoach, state.lang, { slow: false });
      return false;
    }
  }

  function tapTile(tileId) {
    const tile = state.tiles.find(t => t.id === tileId);
    if (!tile || tile.used) return;
    const emptyIdx = state.slots.findIndex(s => s === null);
    if (emptyIdx === -1) return;
    tile.used = true;
    state.slots[emptyIdx] = tile.id;
    state.feedback = null;
    playTone?.(540 + emptyIdx * 45);
    render();
    if (state.slots.every(s => s !== null)) {
      setTimeout(() => checkAnswer(), 180);
    }
  }

  function tapSlot(slotIdx) {
    const tid = state.slots[slotIdx];
    if (!tid) return;
    const tile = state.tiles.find(t => t.id === tid);
    if (tile) tile.used = false;
    state.slots[slotIdx] = null;
    state.feedback = null;
    playTone?.(420);
    render();
  }

  function backspace() {
    for (let i = state.slots.length - 1; i >= 0; i--) {
      if (state.slots[i] !== null) {
        tapSlot(i);
        return;
      }
    }
  }

  function resetTiles() {
    state.tiles.forEach(t => { t.used = false; });
    state.slots = state.targetChars.map(() => null);
    state.feedback = null;
    playTone?.(460);
    render();
  }

  function giveHint() {
    // 找到第一个空位或填错的位置，帮孩子放入正确字块
    let idx = state.slots.findIndex((tid, i) => {
      if (!tid) return true;
      const t = state.tiles.find(x => x.id === tid);
      return !t || t.ch !== state.targetChars[i];
    });
    if (idx === -1) return;
    if (state.slots[idx]) {
      const old = state.tiles.find(x => x.id === state.slots[idx]);
      if (old) old.used = false;
      state.slots[idx] = null;
    }
    const want = state.targetChars[idx];
    let match = state.tiles.find(t => !t.used && t.ch === want);
    if (!match) {
      // 如果正确的字块错放在后面格子里，先释放出来
      const wrongSlot = state.slots.findIndex((tid, i) => i > idx && state.tiles.find(x => x.id === tid)?.ch === want);
      if (wrongSlot >= 0) {
        const reclaimed = state.tiles.find(x => x.id === state.slots[wrongSlot]);
        state.slots[wrongSlot] = null;
        if (reclaimed) { reclaimed.used = false; match = reclaimed; }
      }
    }
    if (match) {
      match.used = true;
      state.slots[idx] = match.id;
      playTone?.(680);
      const entry = state.series?.objects?.[state.objId]?.[state.lang];
      state.feedback = {
        type: 'hint',
        text: `小提示：第 ${idx + 1} 格是「${want}」，跟着发音继续拼吧！`
      };
      render();
      if (entry) speak?.(entry.word, state.lang, { slow: true });
      if (state.slots.every(s => s !== null)) {
        setTimeout(() => checkAnswer(), 240);
      }
    }
  }

  // 支持实体键盘拼写英/法单词（非输入框聚焦时生效）
  function onKeyDown(e) {
    if (!state.series || !state.objId) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'Backspace') {
      if (state.slots.some(s => s !== null)) { e.preventDefault(); backspace(); }
      return;
    }
    if (e.key === 'Enter' && state.slots.every(s => s !== null)) {
      e.preventDefault();
      checkAnswer();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const ch = (state.lang === 'en' || state.lang === 'fr') ? stripAccents(e.key).toUpperCase() : e.key;
      const avail = state.tiles.find(t => !t.used && t.ch === ch);
      if (avail) tapTile(avail.id);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function render() {
    if (!mountEl || !state.series) return;
    const entries = getObjList(state.series);
    const curObj = state.series.objects[state.objId];
    const copy = curObj?.[state.lang] || curObj?.zh || { word: '点击 3D 物件', tip: '' };
    const nextEmptyIdx = state.slots.findIndex(s => s === null);
    const masteredHere = isMastered(state.series.id, state.objId, state.lang);

    mountEl.innerHTML = `
      <div class="spell-kicker-row">
        <span class="spell-kicker">INTERACTIVE DISCOVERY · 3D 物件点读与拼写记忆</span>
        <span class="spell-hint-badge">点击 3D 角色或下方标签</span>
      </div>

      <div class="spell-obj-pills" id="spellObjPills">
        ${entries.map(([id, o]) => {
          const w = (o[state.lang] || o.zh)?.word || id;
          const active = id === state.objId;
          const done = isMastered(state.series.id, id, state.lang);
          return `<button type="button" class="spell-obj-pill${active ? ' active' : ''}${done ? ' mastered' : ''}" data-obj-id="${id}">${done ? '✓ ' : ''}${w}</button>`;
        }).join('')}
      </div>

      <div class="spell-focus-head">
        <div class="spell-word-wrap">
          <div class="spell-word-line">
            <strong id="vocabTitle" class="spell-word-title">${copy.word}</strong>
            ${copy.pinyin && state.lang === 'zh' ? `<span class="spell-pinyin">${copy.pinyin}</span>` : ''}
            ${masteredHere ? '<span class="spell-master-tag">已掌握</span>' : ''}
          </div>
          <small id="vocabDesc" class="spell-word-desc">${copy.tip}</small>
        </div>

        <div class="spell-audio-bar">
          <div class="spell-lang-switch" role="tablist" aria-label="物件朗读语种">
            ${LANG_PILLS.map(lp => `<button type="button" class="spell-lang-btn${lp.key === state.lang ? ' active' : ''}" data-spell-lang="${lp.key}">${lp.label}</button>`).join('')}
          </div>
          <div class="spell-speak-btns">
            <button type="button" class="spell-audio-btn primary" data-action="speak-normal">朗读发音</button>
            <button type="button" class="spell-audio-btn" data-action="speak-slow">慢速跟读</button>
          </div>
        </div>
      </div>

      <div class="spell-pad">
        <div class="spell-pad-head">
          <span>动手拼一拼（记住「${state.target}」）</span>
          <span class="spell-pad-sub">${state.lang === 'en' || state.lang === 'fr' ? '点字母卡或键盘输入' : '按顺序点击下方字卡'}</span>
        </div>

        <div class="spell-slots${state.feedback?.type === 'err' ? ' shake' : ''}${state.feedback?.type === 'ok' ? ' ok' : ''}">
          ${state.slots.map((tid, idx) => {
            const ch = tid ? (state.tiles.find(t => t.id === tid)?.ch || '') : '';
            const isCur = idx === nextEmptyIdx;
            return `<button type="button" class="spell-slot${ch ? ' filled' : ''}${isCur ? ' cursor' : ''}" data-slot-idx="${idx}" aria-label="第${idx + 1}格">${ch || ''}</button>`;
          }).join('')}
        </div>

        <div class="spell-bank">
          ${state.tiles.map(t => `<button type="button" class="spell-tile${t.used ? ' used' : ''}" data-tile-id="${t.id}" ${t.used ? 'disabled' : ''}>${t.ch}</button>`).join('')}
        </div>

        <div class="spell-tools">
          <button type="button" class="spell-tool-btn" data-action="backspace">删一格</button>
          <button type="button" class="spell-tool-btn" data-action="hint">小提示</button>
          <button type="button" class="spell-tool-btn" data-action="reset">重来</button>
          <button type="button" class="spell-tool-btn check" data-action="check">检查拼写</button>
        </div>

        ${state.feedback ? `<div class="spell-feedback ${state.feedback.type}" id="spellFeedback">${state.feedback.text}</div>` : ''}
      </div>
    `;

    mountEl.querySelectorAll('[data-obj-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.objId;
        selectObject(id, { autoSpeak: true });
        onSelectObject?.(id);
      });
    });

    mountEl.querySelectorAll('[data-spell-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.spellLang, { autoSpeak: true, notifyParent: true });
      });
    });

    mountEl.querySelector('[data-action="speak-normal"]')?.addEventListener('click', () => {
      speak?.(copy.word, state.lang, { slow: false });
    });
    mountEl.querySelector('[data-action="speak-slow"]')?.addEventListener('click', () => {
      speak?.(copy.word, state.lang, { slow: true });
    });

    mountEl.querySelectorAll('[data-tile-id]').forEach(btn => {
      btn.addEventListener('click', () => tapTile(btn.dataset.tileId));
    });
    mountEl.querySelectorAll('[data-slot-idx]').forEach(btn => {
      btn.addEventListener('click', () => tapSlot(Number(btn.dataset.slotIdx)));
    });
    mountEl.querySelector('[data-action="backspace"]')?.addEventListener('click', backspace);
    mountEl.querySelector('[data-action="hint"]')?.addEventListener('click', giveHint);
    mountEl.querySelector('[data-action="reset"]')?.addEventListener('click', resetTiles);
    mountEl.querySelector('[data-action="check"]')?.addEventListener('click', checkAnswer);
  }

  return {
    loadSeries,
    selectObject,
    setLang,
    getState: () => ({ ...state }),
    destroy: () => window.removeEventListener('keydown', onKeyDown)
  };
}

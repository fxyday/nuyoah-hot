// ============================================================
// SPELLING LAB v2 · 蒙台梭利中英双语点读 + 完整拼写记忆实验室
// 适用于全套 50 册 3D 立体绘本中的每一个独立人物与物件：
//   - 仅保留 中文 / English 双语切换，点击即清晰朗读（支持正常语速 & 慢速跟读）
//   - 完整词拼写：100% 对应完整物件名称（绝不截断、绝不缺词），英文多词清晰分词
//   - 支持点击字卡填格 + 实体键盘输入 + 删一格 + 小提示 + 重来
//   - 拼写正确：上行和弦 + 3D 物件弹跳撒金星 + 语音夸奖「太棒啦！」
//   - 拼写错误：温和轻晃 + 暖心鼓励「继续加油！」
// ============================================================

const LANG_PILLS = [
  { key: 'zh', label: '中文' },
  { key: 'en', label: 'English' }
];

const PRAISE_POOL = {
  zh: [
    w => `太棒啦！你完整拼出了「${w}」，记忆力真厉害！`,
    w => `太棒啦！完全正确，你记住「${w}」啦！`,
    w => `好厉害呀，太棒啦！「${w}」一下子就拼对啦！`
  ],
  en: [
    w => `太棒啦！Awesome! You spelled "${w}" perfectly!`,
    w => `太棒啦！Great job! You remembered "${w}"!`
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
  ]
};

const DISTRACTOR_ZH = ['小', '花', '树', '星', '光', '月', '水', '桥', '屋', '风', '云', '鱼', '鸟', '山', '灯', '船', '书', '梦', '叶', '雪', '暖', '青'];
const DISTRACTOR_EN = 'AEIOURSTLNMCPBGHDFKWY'.split('');

function stripAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * 100% 完整提取当前物件的中/英文拼写目标（绝不截断、绝不缺字！）
 * 返回 { displayText, words: string[][], flatChars: string[] }
 */
export function deriveSpellSpec(entry, lang) {
  const rawWord = String(entry?.word || '').trim();
  if (!rawWord) return { displayText: '', words: [], flatChars: [] };

  if (lang === 'en') {
    const words = stripAccents(rawWord)
      .toUpperCase()
      .replace(/[&/+-]/g, ' ')
      .replace(/[^A-Z\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map(w => Array.from(w));
    const flatChars = words.flat();
    const displayText = words.map(w => w.join('')).join(' ');
    return { displayText, words, flatChars };
  }

  // 中文：保留物件名称里的全部完整汉字（仅去掉标点与空格，绝不截断！）
  const clean = rawWord.replace(/[\s·・•\-—_,，。！!？?()（）【】&/+]/g, '');
  const chars = Array.from(clean);
  return {
    displayText: clean,
    words: chars.length ? [chars] : [],
    flatChars: chars
  };
}

function buildTilePool(flatChars, lang) {
  const pool = flatChars.map((ch, idx) => ({ id: `t_${idx}_${ch}`, ch, used: false }));
  const src = lang === 'en' ? DISTRACTOR_EN : DISTRACTOR_ZH;
  const usedSet = new Set(flatChars);
  let added = 0;
  for (let tries = 0; tries < 50 && added < 2; tries++) {
    const pick = src[Math.floor(Math.random() * src.length)];
    if (!usedSet.has(pick)) {
      usedSet.add(pick);
      pool.push({ id: `d_${added}_${pick}`, ch: pick, used: false });
      added++;
    }
  }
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
    displayText: '',
    wordGroups: [], // string[][]
    targetChars: [], // string[]
    tiles: [],
    slots: [], // (tileId | null)[]
    feedback: null,
    mastered: new Set(),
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
    const langKey = state.lang === 'en' ? 'en' : 'zh';
    state.lang = langKey;
    const entry = state.series.objects[picked]?.[langKey] || state.series.objects[picked]?.zh;
    const spec = deriveSpellSpec(entry, langKey);
    state.displayText = spec.displayText;
    state.wordGroups = spec.words;
    state.targetChars = spec.flatChars;
    state.tiles = buildTilePool(state.targetChars, langKey);
    state.slots = state.targetChars.map(() => null);
    state.feedback = null;
    render();
    if (autoSpeak && entry) {
      speak?.(entry.word, langKey, { slow: false });
    }
  }

  function loadSeries(series, lang = state.lang) {
    state.series = series;
    state.lang = lang === 'en' ? 'en' : 'zh';
    const entries = getObjList(series);
    setupRound(entries[0]?.[0] || null, { autoSpeak: false });
  }

  function selectObject(objId, { autoSpeak = true } = {}) {
    if (!state.series || !state.series.objects?.[objId]) return;
    setupRound(objId, { autoSpeak });
  }

  function setLang(lang, { autoSpeak = true, notifyParent = true } = {}) {
    state.lang = lang === 'en' ? 'en' : 'zh';
    if (state.series) {
      setupRound(state.objId, { autoSpeak });
    }
    if (notifyParent) onLangChange?.(state.lang);
  }

  function checkAnswer() {
    const filled = state.slots.map(tid => state.tiles.find(t => t.id === tid)?.ch || '').join('');
    const expected = state.targetChars.join('');
    if (filled.length < state.targetChars.length) {
      const msg = (ENCOURAGE_POOL[state.lang] || ENCOURAGE_POOL.zh)[0];
      state.feedback = { type: 'err', text: msg };
      playGentleNudge();
      render();
      return false;
    }
    if (filled === expected) {
      const pool = PRAISE_POOL[state.lang] || PRAISE_POOL.zh;
      const msg = pool[state.praiseIdx++ % pool.length](state.displayText);
      state.feedback = { type: 'ok', text: msg };
      const key = `${state.series.id}:${state.objId}:${state.lang}`;
      const isNew = !state.mastered.has(key);
      state.mastered.add(key);
      playVictoryChime();
      render();
      const spokenPraise = state.lang === 'zh'
        ? `太棒啦！${state.displayText}！`
        : `Awesome! ${state.displayText}!`;
      speak?.(spokenPraise, state.lang, { slow: false });
      onMastered?.({ seriesId: state.series.id, objId: state.objId, lang: state.lang, target: state.displayText, isNew });
      return true;
    } else {
      const pool = ENCOURAGE_POOL[state.lang] || ENCOURAGE_POOL.zh;
      const msg = pool[state.praiseIdx++ % pool.length];
      state.feedback = { type: 'err', text: msg };
      playGentleNudge();
      render();
      const spokenCoach = state.lang === 'zh' ? '继续加油哦，再试一次吧！' : 'Keep going! Try again!';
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
    playTone?.(540 + (emptyIdx % 6) * 45);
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
      const ch = state.lang === 'en' ? stripAccents(e.key).toUpperCase() : e.key;
      const avail = state.tiles.find(t => !t.used && t.ch === ch);
      if (avail) tapTile(avail.id);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  function renderSlotsHtml(nextEmptyIdx) {
    let flatIdx = 0;
    return state.wordGroups.map((chars, wi) => {
      const groupHtml = chars.map(() => {
        const idx = flatIdx++;
        const tid = state.slots[idx];
        const ch = tid ? (state.tiles.find(t => t.id === tid)?.ch || '') : '';
        const isCur = idx === nextEmptyIdx;
        return `<button type="button" class="spell-slot${ch ? ' filled' : ''}${isCur ? ' cursor' : ''}" data-slot-idx="${idx}" aria-label="第${idx + 1}格">${ch || ''}</button>`;
      }).join('');
      const sep = wi < state.wordGroups.length - 1 ? '<span class="spell-word-gap" aria-hidden="true"></span>' : '';
      return `<span class="spell-word-group">${groupHtml}</span>${sep}`;
    }).join('');
  }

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
        <span class="spell-hint-badge">轻点 3D 角色或标签即朗读</span>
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
          <div class="spell-lang-switch" role="tablist" aria-label="中英双语切换">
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
          <span>动手拼一拼（完整记住「${state.displayText}」）</span>
          <span class="spell-pad-sub">${state.lang === 'en' ? '按顺序点字母或键盘输入' : '按顺序点击下方字卡'}</span>
        </div>

        <div class="spell-slots${state.feedback?.type === 'err' ? ' shake' : ''}${state.feedback?.type === 'ok' ? ' ok' : ''}">
          ${renderSlotsHtml(nextEmptyIdx)}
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

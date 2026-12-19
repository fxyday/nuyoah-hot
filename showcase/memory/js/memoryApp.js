// ============================================================
// OUR ARCHIVE · 拾光双人电子回忆馆 主控制器
// 实时同步真机 iframe 预览 + 无限追加拍立得照片压缩 + .json 续费更新存档 + 纯净单文件 .html 交付
// ============================================================

import {
  MEMORY_THEMES,
  MEMORY_PRESETS,
  MEMORY_SHOP,
  createMemoryDemoPhoto,
  getMemoryUnlock,
  activateMemoryLicense,
  activateMemoryAdmin,
  consumeMemoryCredit,
  generateMemoryBatch,
  clearMemoryUnlock
} from './memoryConfig.js';
import { buildStandaloneMemoryHtml } from './memoryExport.js';
import { triggerDownload } from '../../js/utils/exporter.js';
import { renderPhysicalHangTagCanvas } from '../../js/utils/edition.js';
import { initSpatialBackdrop, initTilt3D } from '../../js/spatial3d.js';

const memSpatial = initSpatialBackdrop({
  palette: 'memory',
  shapes: ['heart', 'torus', 'lotus', 'helix', 'wave'],
  particleCount: 135,
  autoMorphMs: 9000,
  connectDist: 86,
  showSwitcher: true
});
initTilt3D('.ctrl-card', 4.2);

const DRAFT_KEY = 'our_archive_draft_v1';
const demoPhotos = [0, 1, 2, 3].map(i => createMemoryDemoPhoto(i));

function clonePreset(key) {
  const p = MEMORY_PRESETS[key] || MEMORY_PRESETS.couple_bday;
  return {
    presetKey: key,
    ...p,
    customAudioUrl: '',
    polaroids: p.polaroids.map((item, i) => ({ ...item, photo: item.photo || demoPhotos[i % demoPhotos.length] })),
    timeline: p.timeline.map(x => ({ ...x })),
    secrets: p.secrets.map(x => ({ ...x }))
  };
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return clonePreset('couple_bday');
    const saved = JSON.parse(raw);
    const base = clonePreset(saved.presetKey || 'couple_bday');
    return { ...base, ...saved };
  } catch {
    return clonePreset('couple_bday');
  }
}

let state = loadDraft();
let pendingAction = null;
let previewTimer = null;

function persistDraft() {
  try {
    // 避免超大音频塞爆 localStorage
    const light = { ...state, customAudioUrl: state.customAudioUrl?.length > 400000 ? '' : state.customAudioUrl };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(light));
  } catch { /* ignore quota */ }
}

function showToast(msg) {
  const el = document.getElementById('memToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__mt);
  window.__mt = setTimeout(() => el.classList.add('hidden'), 2600);
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function refreshUnlockPill() {
  const btn = document.getElementById('memUnlockBtn');
  if (!btn) return;
  const st = getMemoryUnlock();
  if (st.unlocked) {
    btn.classList.add('unlocked');
    btn.classList.remove('accent');
    btn.textContent = st.type === 'ADMIN' ? '👑 店主直出' : (st.type === 'ONCE' ? `🎫 剩余${st.remaining}次` : '💝 永久已激活');
  } else {
    btn.classList.remove('unlocked');
    btn.classList.add('accent');
    btn.textContent = '🔑 输入激活码';
  }
}

function runProtected(fn) {
  const st = getMemoryUnlock();
  if (st.unlocked) {
    consumeMemoryCredit();
    refreshUnlockPill();
    fn();
  } else {
    pendingAction = fn;
    openModal('memUnlockModal');
  }
}

/** 压缩上传照片至 780px 清晰轻量化 JPEG，保证导出的单文件 HTML 发微信秒开 */
function compressPhotoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const maxDim = 780;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cvs = document.createElement('canvas');
        cvs.width = Math.max(120, Math.round(img.width * scale));
        cvs.height = Math.max(120, Math.round(img.height * scale));
        cvs.getContext('2d').drawImage(img, 0, 0, cvs.width, cvs.height);
        resolve(cvs.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function schedulePreviewRender(immediate = false) {
  clearTimeout(previewTimer);
  const run = () => {
    const frame = document.getElementById('memoryLiveFrame');
    if (frame) frame.srcdoc = buildStandaloneMemoryHtml(state);
    persistDraft();
  };
  if (immediate) run();
  else previewTimer = setTimeout(run, 260);
}

function renderPolaroidEditors() {
  const list = document.getElementById('polaroidEditList');
  if (!list) return;
  list.innerHTML = '';

  state.polaroids.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = 'pol-edit-item';
    row.innerHTML = `
      <div class="pol-thumb-box">
        <img src="${p.photo || demoPhotos[idx % demoPhotos.length]}" alt="拍立得" />
        <label class="mini-upload">📷 换图<input type="file" accept="image/*" hidden /></label>
        <button type="button" class="btn-ghost del-pol" style="padding:2px 6px;font-size:11px;width:100%;">删除</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div class="row-2">
          <input type="text" class="p-date" value="${p.date}" placeholder="日期如 2025.05.20" style="padding:6px 8px;border:1px solid var(--line-s);border-radius:8px;font-size:12px;" />
          <input type="text" class="p-place" value="${p.place}" placeholder="地点" style="padding:6px 8px;border:1px solid var(--line-s);border-radius:8px;font-size:12px;" />
        </div>
        <input type="text" class="p-cap" value="${p.caption}" placeholder="拍立得正面短标题" style="padding:6px 8px;border:1px solid var(--line-s);border-radius:8px;font-size:12px;" />
        <textarea class="p-back" rows="2" placeholder="翻转拍立得背面看到的悄悄话日记" style="padding:6px 8px;border:1px solid var(--line-s);border-radius:8px;font-size:12px;">${p.backNote}</textarea>
      </div>
    `;

    row.querySelector('input[type="file"]').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        p.photo = await compressPhotoFile(f);
        row.querySelector('img').src = p.photo;
        schedulePreviewRender(true);
        showToast('📷 拍立得照片已智能压缩并嵌入！');
      } catch {
        showToast('❌ 图片读取失败，请换一张 JPG/PNG');
      }
    });

    row.querySelector('.del-pol').addEventListener('click', () => {
      if (state.polaroids.length <= 1) return showToast('至少保留 1 张拍立得照片哦');
      state.polaroids.splice(idx, 1);
      renderPolaroidEditors();
      schedulePreviewRender(true);
    });

    row.querySelector('.p-date').addEventListener('input', (e) => { p.date = e.target.value; schedulePreviewRender(); });
    row.querySelector('.p-place').addEventListener('input', (e) => { p.place = e.target.value; schedulePreviewRender(); });
    row.querySelector('.p-cap').addEventListener('input', (e) => { p.caption = e.target.value; schedulePreviewRender(); });
    row.querySelector('.p-back').addEventListener('input', (e) => { p.backNote = e.target.value; schedulePreviewRender(); });

    list.appendChild(row);
  });
}

function syncAllInputs() {
  document.getElementById('memToInput').value = state.toName || '';
  document.getElementById('memFromInput').value = state.fromName || '';
  document.getElementById('memHeroTitleInput').value = state.heroTitle || '';
  document.getElementById('memHeroSubInput').value = state.heroSubtitle || '';
  document.getElementById('memStartDateInput').value = state.startDate || '';
  document.getElementById('memNextDateInput').value = state.nextEventDate || '';
  document.getElementById('memTimerPrefixInput').value = state.timerPrefix || '';
  document.getElementById('memArchiveNoInput').value = state.archiveNo || '';
  document.getElementById('memSongSelect').value = state.songId || 'birthday';
  document.getElementById('memLockToggle').checked = !!state.lockEnabled;
  document.getElementById('memLockFields').classList.toggle('hidden', !state.lockEnabled);
  document.getElementById('memLockCodeInput').value = state.lockCode || '0520';
  document.getElementById('memLockHintInput').value = state.lockHint || '';
  document.getElementById('memTimelineInput').value = (state.timeline || []).map(t => `${t.date} | ${t.title} | ${t.desc}`).join('\n');
  document.getElementById('memLetterTitleInput').value = state.letterTitle || '';
  document.getElementById('memLetterBodyInput').value = state.letterBody || '';
  document.getElementById('memSecretsInput').value = (state.secrets || []).map(s => `${s.label} | ${s.text}`).join('\n');
  document.getElementById('memEndingModeSelect').value = state.endingMode || 'candle';
  document.getElementById('memEndingQInput').value = state.endingQuestion || '';

  document.querySelectorAll('#memThemeRow .chip').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === state.themeId);
  });
  renderPolaroidEditors();
}

function initStudio() {
  document.getElementById('memUnlockGuide').textContent = MEMORY_SHOP.guideText;
  refreshUnlockPill();

  // 场景剧本
  const presetRow = document.getElementById('memPresetRow');
  Object.entries(MEMORY_PRESETS).forEach(([k, cfg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip ${k === state.presetKey ? 'active' : ''}`;
    b.textContent = cfg.label;
    b.addEventListener('click', () => {
      state = clonePreset(k);
      presetRow.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === b));
      syncAllInputs();
      schedulePreviewRender(true);
      showToast(`✨ 已切换至「${cfg.label}」`);
    });
    presetRow.appendChild(b);
  });

  // 4 套高定色系
  const themeRow = document.getElementById('memThemeRow');
  Object.values(MEMORY_THEMES).forEach(th => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.theme = th.id;
    b.className = `chip ${th.id === state.themeId ? 'active' : ''}`;
    b.innerHTML = `<span class="dot" style="background:${th.swatch};"></span>${th.name}`;
    b.addEventListener('click', () => {
      state.themeId = th.id;
      themeRow.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === b));
      schedulePreviewRender(true);
    });
    themeRow.appendChild(b);
  });

  // 纯净录屏模式开关（拍抖音/小红书爆款演示视频专用）
  const exitBtn = document.getElementById('exitRecordModeBtn');
  document.getElementById('enterRecordModeBtn').addEventListener('click', () => {
    document.body.classList.add('record-mode');
    exitBtn.classList.remove('hidden');
  });
  exitBtn.addEventListener('click', () => {
    document.body.classList.remove('record-mode');
    exitBtn.classList.add('hidden');
  });

  document.getElementById('refreshPreviewBtn').addEventListener('click', () => schedulePreviewRender(true));

  // 基础字段双向绑定
  [
    ['memToInput', 'toName'],
    ['memFromInput', 'fromName'],
    ['memHeroTitleInput', 'heroTitle'],
    ['memHeroSubInput', 'heroSubtitle'],
    ['memStartDateInput', 'startDate'],
    ['memNextDateInput', 'nextEventDate'],
    ['memTimerPrefixInput', 'timerPrefix'],
    ['memArchiveNoInput', 'archiveNo'],
    ['memLockCodeInput', 'lockCode'],
    ['memLockHintInput', 'lockHint'],
    ['memLetterTitleInput', 'letterTitle'],
    ['memLetterBodyInput', 'letterBody'],
    ['memEndingQInput', 'endingQuestion']
  ].forEach(([id, key]) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state[key] = e.target.value;
      schedulePreviewRender();
    });
  });

  document.getElementById('memSongSelect').addEventListener('change', (e) => {
    state.songId = e.target.value;
    const map = { birthday: '温柔八音盒 · 生日快乐', starlight: '星光八音盒 · 治愈系', canon: '星夜琴韵 · 经典浪漫' };
    state.songTitle = map[state.songId] || '温柔八音盒';
    state.customAudioUrl = '';
    document.getElementById('customAudioLabel').textContent = '上传客户指定音频 (<3MB)';
    schedulePreviewRender(true);
  });

  document.getElementById('memAudioUpload').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 3.5 * 1024 * 1024) return showToast('⚠️ 音频建议小于 3MB，避免导出的单文件过大导致微信加载慢');
    const r = new FileReader();
    r.onload = () => {
      state.customAudioUrl = r.result;
      state.songTitle = `专属BGM · ${f.name.replace(/\.[^.]+$/, '').slice(0, 14)}`;
      document.getElementById('customAudioLabel').textContent = `已嵌入：${f.name.slice(0, 12)}`;
      schedulePreviewRender(true);
      showToast('🎵 客户专属音乐已内嵌进单文件回忆录！');
    };
    r.readAsDataURL(f);
  });

  document.getElementById('memLockToggle').addEventListener('change', (e) => {
    state.lockEnabled = e.target.checked;
    document.getElementById('memLockFields').classList.toggle('hidden', !state.lockEnabled);
    schedulePreviewRender(true);
  });

  document.getElementById('memEndingModeSelect').addEventListener('change', (e) => {
    state.endingMode = e.target.value;
    schedulePreviewRender(true);
  });

  document.getElementById('addPolaroidBtn').addEventListener('click', () => {
    const n = state.polaroids.length + 1;
    state.polaroids.push({
      id: `p_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      place: '新的心动坐标',
      caption: `第 ${n} 张专属回忆`,
      backNote: '写下这一刻藏在心底的小秘密吧～',
      photo: demoPhotos[n % demoPhotos.length]
    });
    renderPolaroidEditors();
    schedulePreviewRender(true);
    showToast(`📸 已追加第 ${n} 张拍立得，快上传新照片吧！`);
  });

  document.getElementById('memTimelineInput').addEventListener('input', (e) => {
    state.timeline = e.target.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
      const [date, title, ...rest] = l.split(/[|｜]/).map(s => s.trim());
      return { date: date || '', title: title || '珍贵节点', desc: rest.join(' ') || '' };
    });
    schedulePreviewRender();
  });

  document.getElementById('memSecretsInput').addEventListener('input', (e) => {
    state.secrets = e.target.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map((l, i) => {
      const [label, ...rest] = l.split(/[|｜]/).map(s => s.trim());
      return { label: label || `秘密纸条 0${i + 1}`, text: rest.join(' ') || label };
    });
    schedulePreviewRender();
  });

  // 交付导出：纯净单文件 .html（零编辑器、零后台！）
  document.getElementById('exportCleanHtmlBtn').addEventListener('click', () => {
    runProtected(() => {
      const html = buildStandaloneMemoryHtml(state);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      triggerDownload(blob, `专属双人电子回忆馆_${state.toName || 'TA'}_${state.archiveNo}.html`);
      showToast('🎁 纯净单文件回忆录 (.html) 已导出！可直接发微信或 10 秒传 EdgeOne 免费变网址！');
    });
  });

  // 持续更新：导出 / 导入 JSON 记忆存档
  document.getElementById('exportBackupJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    triggerDownload(blob, `回忆馆续更存档_${state.toName || 'TA'}_${state.archiveNo}.json`);
    showToast('💾 记忆存档 (.json) 已保存！以后每个生日/周年导入即可继续追加新回忆');
  });

  document.getElementById('importBackupJsonInput').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        state = { ...clonePreset(parsed.presetKey || 'couple_bday'), ...parsed };
        syncAllInputs();
        schedulePreviewRender(true);
        showToast('📂 旧回忆存档已导入！现在可以继续追加新拍立得与新章节了');
      } catch {
        showToast('❌ 存档文件格式有误');
      }
    };
    r.readAsText(f);
  });

  // 导出 300dpi 奶油香槟实体礼盒吊牌
  document.getElementById('exportHangTagBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderPhysicalHangTagCanvas({
        title: state.heroTitle || 'OUR ARCHIVE',
        subtitle: 'PRIVATE MEMORY ARCHIVE',
        toName: state.toName || '最珍贵的你',
        fromName: state.fromName || '一直都在的我',
        serialNo: state.archiveNo || 'ARC-2026-0520',
        url: ''
      });
      triggerDownload(cvs.toDataURL('image/png'), `双人回忆馆实体礼盒吊牌_${state.archiveNo}.png`);
      showToast('🏷 300dpi 奶油香槟实体礼盒吊牌已保存！');
    });
  });

  // 弹窗与卡密后台
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));
  document.getElementById('memUnlockBtn').addEventListener('click', () => openModal('memUnlockModal'));
  document.getElementById('memVerifyBtn').addEventListener('click', () => {
    const res = activateMemoryLicense(document.getElementById('memLicenseInput').value);
    const fb = document.getElementById('memLicenseFb');
    fb.textContent = res.message;
    fb.style.color = res.valid ? '#356142' : '#B4433B';
    if (res.valid) {
      refreshUnlockPill();
      showToast(res.message);
      setTimeout(() => {
        closeModal('memUnlockModal');
        if (pendingAction) { const fn = pendingAction; pendingAction = null; consumeMemoryCredit(); refreshUnlockPill(); fn(); }
      }, 360);
    }
  });

  document.getElementById('openMemAdminBtn').addEventListener('click', () => openModal('memAdminModal'));
  document.getElementById('memAdminLoginBtn').addEventListener('click', () => {
    if (activateMemoryAdmin(document.getElementById('memAdminPin').value)) {
      document.getElementById('memAdminLogin').classList.add('hidden');
      document.getElementById('memAdminDash').classList.remove('hidden');
      refreshUnlockPill();
      showToast('👑 店主免密直出与卡密后台已开启');
    } else showToast('❌ 口令不正确（默认 8888）');
  });
  document.getElementById('memResetBuyerBtn').addEventListener('click', () => { clearMemoryUnlock(); refreshUnlockPill(); showToast('🔒 已切回买家视角'); });
  document.getElementById('memGenCodesBtn').addEventListener('click', () => {
    const codes = generateMemoryBatch(Number(document.getElementById('memCodeCountSel').value) || 50, document.getElementById('memCodeTypeSel').value);
    document.getElementById('memCodesOut').value = codes.join('\n');
    showToast(`⚡ 已生成 ${codes.length} 张双人回忆馆防伪卡密`);
  });
  document.getElementById('memCopyCodesBtn').addEventListener('click', () => {
    const t = document.getElementById('memCodesOut').value;
    if (t) navigator.clipboard.writeText(t).then(() => showToast('📋 已复制全部卡密'));
  });
  document.getElementById('memDownloadCodesBtn').addEventListener('click', () => {
    const t = document.getElementById('memCodesOut').value;
    if (t) triggerDownload(new Blob([t], { type: 'text/plain;charset=utf-8' }), `双人回忆馆自动发货卡密_${Date.now()}.txt`);
  });

  syncAllInputs();
  schedulePreviewRender(true);
}

initStudio();

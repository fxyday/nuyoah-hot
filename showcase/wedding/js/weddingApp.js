// ============================================================
// ATELIER VOW · 执手婚礼高定自助工坊 主控制器
// 统一新人信息主档 -> 5 大婚庆模块实时联动 -> localStorage 持久化 -> 300dpi 直出打印 & 自动发货卡密
// ============================================================

import {
  WEDDING_THEMES,
  GAZETTE_TONES,
  MASTER_CHECKLIST,
  RUNSHEET_PRESETS,
  BUDGET_CATEGORIES,
  DEFAULT_SEATING_TABLES,
  createDefaultWeddingPortrait
} from './weddingConfig.js';
import {
  WEDDING_SHOP,
  getWeddingUnlockState,
  activateWeddingLicense,
  activateWeddingAdmin,
  consumeWeddingCredit,
  generateWeddingBatchCodes,
  clearWeddingUnlock
} from './weddingLicense.js';
import { renderWeddingGazetteCanvas } from './gazette.js';
import { analyzeSeatingTables, parseBulkSeatingText, renderSeatingChartPoster } from './seating.js';
import { computeWeddingCountdown, formatDueDate, renderBudgetDonutCanvas, renderRunSheetPrintCanvas } from './planner.js';
import { STATIONERY_TYPES, renderStationeryCanvas } from './stationery.js';
import { mountWeddingInvitation, buildStandaloneInvitationHtml } from './invitation.js';
import {
  PAPER_SPECS,
  canvasTo300DpiPdfBlob,
  triggerDownload,
  encodeCardPayload,
  decodeCardPayload,
  compressStickerForUrl,
  renderSharePosterCanvas
} from '../../js/utils/exporter.js';
import { startBGM, toggleMute, getMuted } from '../../js/utils/audio.js';
import { loadImageElement } from '../../js/utils/sticker.js';
import { initSpatialBackdrop, initTilt3D } from '../../js/spatial3d.js';

const vowSpatial = initSpatialBackdrop({
  palette: 'wedding',
  shapes: ['lotus', 'torus', 'heart', 'wave', 'sphere'],
  particleCount: 138,
  autoMorphMs: 9500,
  connectDist: 88,
  showSwitcher: true
});
initTilt3D('.canvas-preview-shell, .ctrl-box', 4.6);

document.querySelectorAll('.vow-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const map = { gazette: 'wave', seating: 'sphere', planner: 'torus', invite: 'heart', stationery: 'lotus' };
    const m = map[btn.dataset.tab];
    if (m) vowSpatial?.morphTo?.(m);
  });
});

const STATE_STORAGE_KEY = 'atelier_vow_state_v1';
const defaultPortraitCanvas = createDefaultWeddingPortrait();

function buildDefaultState() {
  const tone = GAZETTE_TONES.editorial;
  const futureDate = new Date(Date.now() + 92 * 86400000);
  const yyyy = futureDate.getFullYear();
  const mm = String(futureDate.getMonth() + 1).padStart(2, '0');
  const dd = String(futureDate.getDate()).padStart(2, '0');

  return {
    themeId: 'champagne',
    groomName: '沈知远',
    brideName: '林初夏',
    weddingDate: `${yyyy}-${mm}-${dd}`,
    venueName: '悦榕庄海景宴会厅',
    venueAddress: '滨海大道 88 号三楼 · 晨曦宴会厅',
    totalBudget: 160000,
    photoFilter: 'bw',
    gazetteTone: 'editorial',
    gazetteHeadline: tone.headline,
    gazetteSubhead: tone.subhead,
    gazetteStory: tone.leadStory,
    gazetteThankYou: tone.thankYou,
    milestones: [
      { year: '2021.05', text: '初次相遇，人群中一眼记住彼此' },
      { year: '2021.09', text: '正式在一起，开启浪漫同频生活' },
      { year: '2025.10', text: '海边夕阳下求婚，她说“我愿意”' },
      { year: `${yyyy}.${mm}`, text: '今日礼成，携手步入人生新章' }
    ],
    gazetteQA: tone.qa.map(x => ({ ...x })),
    tables: DEFAULT_SEATING_TABLES.map(t => ({ ...t, guests: [...t.guests] })),
    seatingStyle: 'arch',
    checklistDone: {},
    runsheetPreset: 'classic_noon',
    runsheet: RUNSHEET_PRESETS.classic_noon.rows.map(r => ({ ...r })),
    budgetActuals: {},
    inviteGreeting: '我们决定把余生交托给彼此，诚挚邀请最重要的你，共同见证这场温柔的相聚。',
    stationeryType: 'welcome',
    stationeryTableStart: 1,
    heroPhoto: defaultPortraitCanvas
  };
}

function loadState() {
  const base = buildDefaultState();
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return { ...base, ...saved, heroPhoto: defaultPortraitCanvas };
  } catch {
    return base;
  }
}

const state = loadState();
let pendingAction = null;
let lastShareUrl = '';
let lastPosterCvs = null;

function persistState() {
  try {
    const toSave = { ...state, heroPhoto: undefined };
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(toSave));
  } catch { /* ignore quota */ }
}

// ==================== Toast、弹窗与卡密鉴权 ====================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('vowToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function refreshUnlockBadge() {
  const btn = document.getElementById('vowUnlockBtn');
  if (!btn) return;
  const st = getWeddingUnlockState();
  if (st.unlocked) {
    btn.classList.add('is-unlocked');
    btn.classList.remove('is-accent');
    btn.textContent = st.type === 'ADMIN' ? '👑 店主直出' : (st.type === 'ONCE' ? `🎫 剩余 ${st.remaining} 次导出` : '💍 全案永久已激活');
  } else {
    btn.classList.remove('is-unlocked');
    btn.classList.add('is-accent');
    btn.textContent = '🔑 输入激活码';
  }
}

function runProtected(fn) {
  const st = getWeddingUnlockState();
  if (st.unlocked) {
    consumeWeddingCredit();
    refreshUnlockBadge();
    fn();
  } else {
    pendingAction = fn;
    openModal('vowUnlockModal');
  }
}

// ==================== 受邀宾客独立请柬路由 (#invite=...) ====================
async function checkGuestInviteRoute() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#invite=')) return false;
  const data = decodeCardPayload(hash.slice(8));
  if (!data) return false;

  document.getElementById('weddingStudioApp').classList.add('hidden');
  document.getElementById('guestInviteView').classList.remove('hidden');
  document.getElementById('guestHeaderBadge').textContent = `💍 ${data.groomName || ''} & ${data.brideName || ''} · 婚礼请柬`;

  if (!data.photoUrl) {
    data.heroPhoto = defaultPortraitCanvas;
  }
  mountWeddingInvitation(document.getElementById('guestInviteMount'), data, {
    startSealed: true,
    onCopyAddress: () => showToast('📍 酒店地址已复制，可直接粘贴到高德/百度地图导航')
  });

  document.getElementById('guestMusicBtn').addEventListener('click', (e) => {
    const muted = toggleMute();
    if (!muted) startBGM('starlight');
    e.currentTarget.textContent = muted ? '🔇 已静音' : '🎵 旋律播放中';
  });
  return true;
}

// ==================== 顶部新人主档联动 ====================
function refreshProfileSummary() {
  document.getElementById('profileSummaryNames').textContent = `${state.groomName || '沈知远'} & ${state.brideName || '林初夏'}`;
  document.getElementById('profileSummaryMeta').textContent = `${state.weddingDate} · ${state.venueName}`;
  const cd = computeWeddingCountdown(state.weddingDate);
  document.getElementById('profileCountdownBadge').textContent =
    cd.daysLeft > 0 ? `距婚礼还有 ${cd.daysLeft} 天` : (cd.daysLeft === 0 ? '今天是我们的婚礼日 💍' : '已礼成 · 百年好合');

  document.getElementById('profilePhotoThumb').src =
    state.heroPhoto instanceof HTMLCanvasElement
      ? state.heroPhoto.toDataURL('image/jpeg', 0.85)
      : state.heroPhoto.src;
}

function refreshAllVisiblePanels() {
  refreshProfileSummary();
  renderGazettePreview();
  renderSeatingPreview();
  renderChecklistView();
  renderBudgetView();
  renderInvitePreview();
  renderStationeryPreview();
  persistState();
}

function initGlobalProfileAndChrome() {
  document.getElementById('vowUnlockGuideText').textContent = WEDDING_SHOP.unlockGuideText;
  document.getElementById('vowShopAccountTip').textContent = `${WEDDING_SHOP.xiaohongshuAccount} · 拍下 24h 自动发激活码`;
  refreshUnlockBadge();

  // 主 5 馆 Tab 切换
  const tabs = document.querySelectorAll('.vow-tab');
  const panels = {
    gazette: document.getElementById('panelGazette'),
    seating: document.getElementById('panelSeating'),
    planner: document.getElementById('panelPlanner'),
    invite: document.getElementById('panelInvite'),
    stationery: document.getElementById('panelStationery')
  };
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tab;
      tabs.forEach(b => b.classList.toggle('active', b === btn));
      Object.entries(panels).forEach(([pk, el]) => el?.classList.toggle('active', pk === k));
      if (k === 'gazette') renderGazettePreview();
      if (k === 'seating') renderSeatingPreview();
      if (k === 'planner') { renderChecklistView(); renderBudgetView(); }
      if (k === 'invite') renderInvitePreview();
      if (k === 'stationery') renderStationeryPreview();
    });
  });

  // 4 套高级色系切换按钮
  const themeBar = document.getElementById('globalThemeBar');
  Object.values(WEDDING_THEMES).forEach(th => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `theme-swatch-btn ${th.id === state.themeId ? 'active' : ''}`;
    b.innerHTML = `<span class="dot" style="background:${th.swatch};"></span>${th.name}`;
    b.addEventListener('click', () => {
      state.themeId = th.id;
      themeBar.querySelectorAll('.theme-swatch-btn').forEach(x => x.classList.toggle('active', x === b));
      refreshAllVisiblePanels();
      showToast(`🎨 全馆 5 大模块已切换为「${th.name}」美学色系`);
    });
    themeBar.appendChild(b);
  });

  // 展开/收起新人主档
  const drawer = document.getElementById('profileDrawer');
  document.getElementById('toggleProfileDrawerBtn').addEventListener('click', () => drawer.classList.toggle('hidden'));
  document.getElementById('closeProfileDrawerBtn').addEventListener('click', () => drawer.classList.add('hidden'));

  // 绑定主档 6 个核心字段
  const profPairs = [
    ['profGroomInput', 'groomName'],
    ['profBrideInput', 'brideName'],
    ['profDateInput', 'weddingDate'],
    ['profVenueInput', 'venueName'],
    ['profAddressInput', 'venueAddress'],
    ['profBudgetInput', 'totalBudget']
  ];
  profPairs.forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = state[key];
    el.addEventListener('input', (e) => {
      state[key] = key === 'totalBudget' ? (Number(e.target.value) || 0) : e.target.value;
      if (key === 'totalBudget') {
        const bInp = document.getElementById('budgetTotalInput');
        if (bInp) bInp.value = state.totalBudget;
      }
      refreshAllVisiblePanels();
    });
  });

  // 上传新人主婚纱照（全馆联动）
  document.getElementById('globalHeroPhotoInput').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      try {
        state.heroPhoto = await loadImageElement(r.result);
        refreshAllVisiblePanels();
        showToast('📷 婚纱照已同步更新至婚礼报纸、迎宾牌与火漆电子请柬！');
      } catch {
        showToast('❌ 图片读取失败，请尝试 JPG 或 PNG 格式');
      }
    };
    r.readAsDataURL(f);
  });

  // 弹窗通用关闭
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));

  // 卡密解锁
  document.getElementById('vowUnlockBtn').addEventListener('click', () => openModal('vowUnlockModal'));
  document.getElementById('vowVerifyBtn').addEventListener('click', () => {
    const res = activateWeddingLicense(document.getElementById('vowLicenseInput').value);
    const fb = document.getElementById('vowLicenseFeedback');
    fb.textContent = res.message;
    fb.style.color = res.valid ? '#2E5B38' : '#B4433B';
    if (res.valid) {
      refreshUnlockBadge();
      showToast(res.message);
      setTimeout(() => {
        closeModal('vowUnlockModal');
        if (pendingAction) {
          const fn = pendingAction;
          pendingAction = null;
          consumeWeddingCredit();
          refreshUnlockBadge();
          fn();
        }
      }, 380);
    }
  });

  // 店主卡密后台
  document.getElementById('openVowAdminBtn').addEventListener('click', () => openModal('vowAdminModal'));
  document.getElementById('vowAdminLoginBtn').addEventListener('click', () => {
    if (activateWeddingAdmin(document.getElementById('vowAdminPinInput').value)) {
      document.getElementById('vowAdminLoginBox').classList.add('hidden');
      document.getElementById('vowAdminDashBox').classList.remove('hidden');
      refreshUnlockBadge();
      showToast('👑 店主自动发货卡密后台已开启');
    } else {
      showToast('❌ 口令不正确（默认 8888）');
    }
  });
  document.getElementById('vowResetBuyerBtn').addEventListener('click', () => {
    clearWeddingUnlock();
    refreshUnlockBadge();
    showToast('🔒 已切回买家未解锁测试视角');
  });
  document.getElementById('vowGenCodesBtn').addEventListener('click', () => {
    const count = Number(document.getElementById('vowCodeCountSel').value) || 50;
    const type = document.getElementById('vowCodeTypeSel').value;
    const codes = generateWeddingBatchCodes(count, type);
    document.getElementById('vowCodesOutput').value = codes.join('\n');
    showToast(`⚡ 已生成 ${codes.length} 张执手婚庆防伪卡密`);
  });
  document.getElementById('vowCopyCodesBtn').addEventListener('click', () => {
    const v = document.getElementById('vowCodesOutput').value;
    if (v) navigator.clipboard.writeText(v).then(() => showToast('📋 已复制全部卡密'));
  });
  document.getElementById('vowDownloadCodesBtn').addEventListener('click', () => {
    const v = document.getElementById('vowCodesOutput').value;
    if (v) triggerDownload(new Blob([v], { type: 'text/plain;charset=utf-8' }), `执手婚礼自动发货卡密_${Date.now()}.txt`);
  });

  // 分享弹窗按钮
  document.getElementById('vowCopyUrlBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(lastShareUrl).then(() => showToast('✅ 电子请柬链接已复制，发微信群即可拆火漆！'));
  });
  document.getElementById('vowOpenUrlBtn').addEventListener('click', () => window.open(lastShareUrl, '_blank'));
  document.getElementById('vowDownloadPosterBtn').addEventListener('click', () => {
    if (lastPosterCvs) triggerDownload(lastPosterCvs.toDataURL('image/png'), `婚礼请柬二维码海报_${state.groomName}_${state.brideName}.png`);
  });
  document.getElementById('vowModalOfflineBtn').addEventListener('click', () => exportOfflineInvite());
}

// ==================== 01 复古婚礼报纸模块 ====================
function drawPreviewTo(targetCanvasId, hiResCanvas) {
  const dst = document.getElementById(targetCanvasId);
  if (!dst || !hiResCanvas) return;
  const ctx = dst.getContext('2d');
  ctx.clearRect(0, 0, dst.width, dst.height);
  ctx.drawImage(hiResCanvas, 0, 0, dst.width, dst.height);
}

function renderGazettePreview() {
  const hi = renderWeddingGazetteCanvas(state, { watermark: false });
  drawPreviewTo('gazettePreviewCanvas', hi);
}

function syncGazetteInputs() {
  document.getElementById('gazHeadlineInput').value = state.gazetteHeadline;
  document.getElementById('gazSubheadInput').value = state.gazetteSubhead;
  document.getElementById('gazStoryInput').value = state.gazetteStory;
  document.getElementById('gazThankInput').value = state.gazetteThankYou;
  document.getElementById('gazTimelineInput').value = state.milestones.map(m => `${m.year} | ${m.text}`).join('\n');
  document.getElementById('gazQaInput').value = state.gazetteQA.map(q => `${q.q} | ${q.a}`).join('\n');
}

function initGazetteModule() {
  // 4 套文案风格一键切换
  const toneRow = document.getElementById('gazetteToneRow');
  Object.entries(GAZETTE_TONES).forEach(([k, cfg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip ${k === state.gazetteTone ? 'active' : ''}`;
    b.textContent = cfg.label;
    b.addEventListener('click', () => {
      state.gazetteTone = k;
      state.gazetteHeadline = cfg.headline;
      state.gazetteSubhead = cfg.subhead;
      state.gazetteStory = cfg.leadStory;
      state.gazetteThankYou = cfg.thankYou;
      state.gazetteQA = cfg.qa.map(x => ({ ...x }));
      toneRow.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === b));
      syncGazetteInputs();
      renderGazettePreview();
      persistState();
    });
    toneRow.appendChild(b);
  });

  // 照片胶片滤镜切换
  document.querySelectorAll('#gazetteFilterBar .chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === state.photoFilter);
    btn.addEventListener('click', () => {
      state.photoFilter = btn.dataset.filter;
      document.querySelectorAll('#gazetteFilterBar .chip').forEach(x => x.classList.toggle('active', x === btn));
      renderGazettePreview();
      persistState();
    });
  });

  syncGazetteInputs();

  [
    ['gazHeadlineInput', 'gazetteHeadline'],
    ['gazSubheadInput', 'gazetteSubhead'],
    ['gazStoryInput', 'gazetteStory'],
    ['gazThankInput', 'gazetteThankYou']
  ].forEach(([id, key]) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state[key] = e.target.value;
      renderGazettePreview();
      persistState();
    });
  });

  document.getElementById('gazTimelineInput').addEventListener('input', (e) => {
    const lines = e.target.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    state.milestones = lines.slice(0, 4).map(l => {
      const [y, ...rest] = l.split(/[|｜]/);
      return { year: (y || '').trim(), text: rest.join('|').trim() };
    });
    renderGazettePreview();
    persistState();
  });

  document.getElementById('gazQaInput').addEventListener('input', (e) => {
    const lines = e.target.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    state.gazetteQA = lines.slice(0, 4).map(l => {
      const [q, ...rest] = l.split(/[|｜]/);
      return { q: (q || '').trim(), a: rest.join('|').trim() };
    });
    renderGazettePreview();
    persistState();
  });

  document.getElementById('exportGazetteA3Btn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderWeddingGazetteCanvas(state, { watermark: false });
      triggerDownload(canvasTo300DpiPdfBlob(cvs, PAPER_SPECS.A3, 0.95), `婚礼晨袍报纸_A3印刷版_${state.groomName}_${state.brideName}.pdf`);
      showToast('🖨️ 300dpi A3 复古婚礼报纸 PDF 已导出，发打印店印轻型纸即可！');
    });
  });

  document.getElementById('exportGazetteA4Btn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderWeddingGazetteCanvas(state, { watermark: false });
      triggerDownload(canvasTo300DpiPdfBlob(cvs, PAPER_SPECS.A4, 0.95), `婚礼晨袍报纸_A4印刷版_${state.groomName}_${state.brideName}.pdf`);
      showToast('📄 300dpi A4 婚礼报纸 PDF 已导出！');
    });
  });

  document.getElementById('exportGazettePngBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderWeddingGazetteCanvas(state, { watermark: false });
      triggerDownload(cvs.toDataURL('image/png'), `婚礼晨袍报纸高清图_${state.groomName}_${state.brideName}.png`);
      showToast('🖼️ 高清婚礼报纸原图已保存！');
    });
  });

  document.getElementById('exportGazetteSampleBtn').addEventListener('click', () => {
    const cvs = renderWeddingGazetteCanvas(state, { watermark: true });
    triggerDownload(cvs.toDataURL('image/png'), `婚礼报纸预览样张_${state.groomName}.png`);
    showToast('💧 水印预览样张已下载！');
  });
}

// ==================== 02 智能排座与迎宾座位图模块 ====================
function renderSeatingPreview() {
  const stats = analyzeSeatingTables(state.tables, 10);
  const bar = document.getElementById('seatingStatsBar');
  if (bar) {
    bar.innerHTML = `
      <div class="stat-tile"><span>总桌数</span><strong>${stats.tableCount}</strong></div>
      <div class="stat-tile"><span>总宾客</span><strong>${stats.totalGuests}</strong></div>
      <div class="stat-tile"><span>平均每桌</span><strong>${stats.tableCount ? (stats.totalGuests / stats.tableCount).toFixed(1) : 0}</strong></div>
      <div class="stat-tile ${stats.overloaded.length ? 'is-warn' : ''}"><span>超载预警(&gt;10人)</span><strong>${stats.overloaded.length} 桌</strong></div>
    `;
  }

  const hi = renderSeatingChartPoster(state, { style: state.seatingStyle, watermark: false });
  drawPreviewTo('seatingPreviewCanvas', hi);
}

function renderTableEditors() {
  const list = document.getElementById('tableEditorList');
  if (!list) return;
  list.innerHTML = '';

  state.tables.forEach((tb, idx) => {
    const count = (tb.guests || []).filter(Boolean).length;
    const isOver = count > 10;
    const item = document.createElement('div');
    item.className = `table-item-card ${isOver ? 'is-over' : ''}`;
    item.innerHTML = `
      <div class="table-item-top">
        <input type="text" class="tb-name" value="${tb.name}" placeholder="桌号名" style="flex:1.2;" />
        <input type="text" class="tb-group" value="${tb.group}" placeholder="分类" style="flex:0.8;" />
        <span class="table-count-tag">${count} 人${isOver ? ' ⚠超载' : ''}</span>
        <button type="button" class="btn-ghost tb-del" style="padding:4px 8px;">✕</button>
      </div>
      <input type="text" class="tb-guests" value="${(tb.guests || []).join(' ')}" placeholder="输入宾客姓名，空格或顿号隔开" style="width:100%;padding:7px 9px;font-size:12.5px;border:1px solid var(--line-strong);border-radius:8px;background:#fff;" />
    `;

    item.querySelector('.tb-name').addEventListener('input', (e) => {
      tb.name = e.target.value;
      renderSeatingPreview();
      persistState();
    });
    item.querySelector('.tb-group').addEventListener('input', (e) => {
      tb.group = e.target.value;
      renderSeatingPreview();
      persistState();
    });
    item.querySelector('.tb-guests').addEventListener('input', (e) => {
      tb.guests = e.target.value.split(/[\s,，、;；]+/).map(s => s.trim()).filter(Boolean);
      const cnt = tb.guests.length;
      const over = cnt > 10;
      item.classList.toggle('is-over', over);
      item.querySelector('.table-count-tag').textContent = `${cnt} 人${over ? ' ⚠超载' : ''}`;
      renderSeatingPreview();
      renderInvitePreview();
      persistState();
    });
    item.querySelector('.tb-del').addEventListener('click', () => {
      if (state.tables.length <= 1) return showToast('至少保留 1 桌席位');
      state.tables.splice(idx, 1);
      renderTableEditors();
      renderSeatingPreview();
      persistState();
    });
    list.appendChild(item);
  });
}

function initSeatingModule() {
  renderTableEditors();

  document.querySelectorAll('#seatingStyleBar .chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.style === state.seatingStyle);
    btn.addEventListener('click', () => {
      state.seatingStyle = btn.dataset.style;
      document.querySelectorAll('#seatingStyleBar .chip').forEach(x => x.classList.toggle('active', x === btn));
      renderSeatingPreview();
      persistState();
    });
  });

  document.getElementById('addSeatTableBtn').addEventListener('click', () => {
    const nextNo = String(state.tables.length + 1).padStart(2, '0');
    state.tables.push({ id: `t_${Date.now()}`, name: `第 ${nextNo} 桌 · 良缘`, group: '亲友贵宾', guests: ['贵宾A', '贵宾B'] });
    renderTableEditors();
    renderSeatingPreview();
    persistState();
  });

  document.getElementById('seatingQuickFindInput').addEventListener('input', (e) => {
    const q = e.target.value.trim();
    const resEl = document.getElementById('seatingQuickFindRes');
    if (!q) { resEl.textContent = ''; return; }
    const stats = analyzeSeatingTables(state.tables, 10);
    const hit = stats.guestIndex.find(x => x.guest.includes(q));
    resEl.textContent = hit ? `📍 ${hit.guest} → ${hit.tableName}` : '未查到该宾客';
  });

  const bulkBox = document.getElementById('bulkSeatBox');
  document.getElementById('toggleBulkSeatBtn').addEventListener('click', () => {
    bulkBox.classList.toggle('hidden');
    if (!bulkBox.classList.contains('hidden')) {
      document.getElementById('bulkSeatTextarea').value =
        state.tables.map(t => `${t.name} | ${t.group} | ${(t.guests || []).join(' ')}`).join('\n');
    }
  });

  document.getElementById('applyBulkSeatBtn').addEventListener('click', () => {
    const parsed = parseBulkSeatingText(document.getElementById('bulkSeatTextarea').value);
    if (!parsed.length) return showToast('请至少输入一行有效的排座信息');
    state.tables = parsed;
    bulkBox.classList.add('hidden');
    renderTableEditors();
    renderSeatingPreview();
    renderInvitePreview();
    persistState();
    showToast(`✅ 已成功导入 ${parsed.length} 桌宾客名单并同步迎宾图！`);
  });

  document.getElementById('exportSeatingPdfBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderSeatingChartPoster(state, { style: state.seatingStyle, watermark: false });
      triggerDownload(canvasTo300DpiPdfBlob(cvs, PAPER_SPECS.A3, 0.95), `婚礼迎宾座位图_300dpi_${state.groomName}_${state.brideName}.pdf`);
      showToast('🖨️ 300dpi 迎宾座位图展板 PDF 已导出！');
    });
  });

  document.getElementById('exportSeatingPngBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderSeatingChartPoster(state, { style: state.seatingStyle, watermark: false });
      triggerDownload(cvs.toDataURL('image/png'), `婚礼迎宾座位图高清版_${state.groomName}.png`);
      showToast('🖼️ 高清迎宾座位图 PNG 已保存！');
    });
  });

  document.getElementById('exportSeatingSampleBtn').addEventListener('click', () => {
    const cvs = renderSeatingChartPoster(state, { style: state.seatingStyle, watermark: true });
    triggerDownload(cvs.toDataURL('image/png'), `迎宾座位图预览样张.png`);
    showToast('💧 水印预览样张已下载！');
  });
}

// ==================== 03 备婚倒计时清单 + 分钟级流程表 + 科学预算雷达 ====================
function renderChecklistView() {
  const root = document.getElementById('checklistPhasesRoot');
  if (!root) return;

  const doneCount = MASTER_CHECKLIST.filter(t => state.checklistDone[t.id]).length;
  const pct = Math.round((doneCount / MASTER_CHECKLIST.length) * 100);
  document.getElementById('checklistProgressFill').style.width = `${pct}%`;
  document.getElementById('checklistPercentLabel').textContent = `${pct}%`;
  document.getElementById('checklistCountLabel').textContent = `已完成 ${doneCount} / ${MASTER_CHECKLIST.length} 项核心备婚节点`;

  // 按阶段分组渲染
  const groups = {};
  MASTER_CHECKLIST.forEach(item => {
    if (!groups[item.phase]) groups[item.phase] = [];
    groups[item.phase].push(item);
  });

  root.innerHTML = '';
  Object.entries(groups).forEach(([phaseName, tasks]) => {
    const box = document.createElement('div');
    box.className = 'phase-group';
    box.innerHTML = `<div class="phase-title">${phaseName}</div>`;

    tasks.forEach(task => {
      const checked = !!state.checklistDone[task.id];
      const dueStr = formatDueDate(state.weddingDate, task.daysBefore);
      const row = document.createElement('label');
      row.className = `check-row ${checked ? 'is-done' : ''}`;
      row.innerHTML = `
        <input type="checkbox" ${checked ? 'checked' : ''} />
        <span class="check-due">${dueStr}</span>
        <div class="check-main">
          <strong>${task.title}</strong>
          <span>💡 防坑锦囊：${task.tip}</span>
        </div>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        state.checklistDone[task.id] = e.target.checked;
        persistState();
        renderChecklistView();
      });
      box.appendChild(row);
    });
    root.appendChild(box);
  });
}

function renderRunsheetEditor() {
  const tbody = document.getElementById('runsheetTbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.runsheet.forEach((row, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="rs-time" value="${row.time}" /></td>
      <td><input type="text" class="rs-title" value="${row.title}" /></td>
      <td><input type="text" class="rs-owner" value="${row.owner}" /></td>
      <td><input type="text" class="rs-note" value="${row.note}" /></td>
      <td><button type="button" class="btn-ghost rs-del" style="padding:5px 9px;">✕</button></td>
    `;
    ['time', 'title', 'owner', 'note'].forEach(k => {
      tr.querySelector(`.rs-${k}`).addEventListener('input', (e) => {
        row[k] = e.target.value;
        renderGazettePreview();
        renderInvitePreview();
        persistState();
      });
    });
    tr.querySelector('.rs-del').addEventListener('click', () => {
      state.runsheet.splice(idx, 1);
      renderRunsheetEditor();
      persistState();
    });
    tbody.appendChild(tr);
  });
}

function renderBudgetView() {
  const bInp = document.getElementById('budgetTotalInput');
  if (bInp) bInp.value = state.totalBudget;

  renderBudgetDonutCanvas(document.getElementById('budgetDonutCanvas'), state.totalBudget, state.budgetActuals);

  const root = document.getElementById('budgetRowsRoot');
  if (!root) return;
  root.innerHTML = '';
  BUDGET_CATEGORIES.forEach(cat => {
    const recAmt = Math.round(state.totalBudget * cat.ratio);
    const actAmt = Number(state.budgetActuals[cat.id]) || '';
    const row = document.createElement('div');
    row.className = 'budget-item-row';
    row.innerHTML = `
      <span class="budget-dot" style="background:${cat.color};"></span>
      <div class="budget-name">
        <strong>${cat.name}（${Math.round(cat.ratio * 100)}%）</strong>
        <span>${cat.tip}</span>
      </div>
      <div class="budget-rec">建议 ¥${recAmt.toLocaleString()}</div>
      <input type="number" min="0" step="500" value="${actAmt}" placeholder="录入实付(元)" style="padding:7px 9px;border:1px solid var(--line-strong);border-radius:9px;font-size:12.5px;" />
    `;
    row.querySelector('input').addEventListener('input', (e) => {
      state.budgetActuals[cat.id] = Number(e.target.value) || 0;
      renderBudgetDonutCanvas(document.getElementById('budgetDonutCanvas'), state.totalBudget, state.budgetActuals);
      persistState();
    });
    root.appendChild(row);
  });
}

function initPlannerModule() {
  // 3 子模块切换
  const subMap = {
    checklist: document.getElementById('subChecklist'),
    runsheet: document.getElementById('subRunsheet'),
    budget: document.getElementById('subBudget')
  };
  document.querySelectorAll('#plannerSubtabs .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = btn.dataset.sub;
      document.querySelectorAll('#plannerSubtabs .chip').forEach(x => x.classList.toggle('active', x === btn));
      Object.entries(subMap).forEach(([k, el]) => el?.classList.toggle('hidden', k !== s));
      if (s === 'budget') renderBudgetView();
    });
  });

  // 3 套流程剧本按钮
  const presetRow = document.getElementById('runsheetPresetRow');
  Object.entries(RUNSHEET_PRESETS).forEach(([k, cfg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip ${k === state.runsheetPreset ? 'active' : ''}`;
    b.textContent = cfg.label;
    b.addEventListener('click', () => {
      state.runsheetPreset = k;
      state.runsheet = cfg.rows.map(r => ({ ...r }));
      presetRow.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === b));
      renderRunsheetEditor();
      renderGazettePreview();
      renderInvitePreview();
      persistState();
      showToast(`⏱️ 已切换至「${cfg.label}」`);
    });
    presetRow.appendChild(b);
  });

  document.getElementById('addRunsheetRowBtn').addEventListener('click', () => {
    state.runsheet.push({ time: '15:00', title: '新增婚礼环节', owner: '婚礼总管', note: '填写关键注意事项' });
    renderRunsheetEditor();
    persistState();
  });

  document.getElementById('exportRunsheetPdfBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderRunSheetPrintCanvas(state, { watermark: false });
      triggerDownload(canvasTo300DpiPdfBlob(cvs, PAPER_SPECS.A4, 0.95), `婚礼当日总控执行表_A4_${state.groomName}_${state.brideName}.pdf`);
      showToast('🖨️ 300dpi A4 婚礼当日总控表 PDF 已导出！');
    });
  });

  document.getElementById('exportRunsheetPngBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderRunSheetPrintCanvas(state, { watermark: false });
      triggerDownload(cvs.toDataURL('image/png'), `婚礼当日总控表长图_${state.groomName}.png`);
      showToast('🖼️ 总控表高清长图已保存，直接发微信总控群！');
    });
  });

  document.getElementById('budgetTotalInput').addEventListener('input', (e) => {
    state.totalBudget = Number(e.target.value) || 0;
    const pInp = document.getElementById('profBudgetInput');
    if (pInp) pInp.value = state.totalBudget;
    renderBudgetView();
    persistState();
  });

  renderChecklistView();
  renderRunsheetEditor();
  renderBudgetView();
}

// ==================== 04 仪式感火漆电子请柬模块 ====================
function renderInvitePreview() {
  mountWeddingInvitation(document.getElementById('inviteEditorMount'), state, {
    startSealed: true,
    onCopyAddress: () => showToast('📍 酒店地址已复制！')
  });
}

function buildCompactInvitePayload() {
  return {
    themeId: state.themeId,
    groomName: state.groomName,
    brideName: state.brideName,
    weddingDate: state.weddingDate,
    venueName: state.venueName,
    venueAddress: state.venueAddress,
    inviteGreeting: state.inviteGreeting,
    schedule: state.runsheet.slice(0, 5).map(r => ({ time: r.time, title: r.title })),
    tables: state.tables.map(t => ({ name: t.name, group: t.group, guests: t.guests })),
    photoUrl: compressStickerForUrl(state.heroPhoto, 140)
  };
}

function exportOfflineInvite() {
  const payload = buildCompactInvitePayload();
  const fullPhoto = state.heroPhoto instanceof HTMLCanvasElement
    ? state.heroPhoto.toDataURL('image/jpeg', 0.88)
    : state.heroPhoto?.src || payload.photoUrl;
  const html = buildStandaloneInvitationHtml({ ...state, photoUrl: fullPhoto });
  triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), `婚礼电子请柬_${state.groomName}_${state.brideName}.html`);
  showToast('💌 离线永久单文件请柬 (.html) 已导出！');
}

function initInviteModule() {
  const gInp = document.getElementById('invGreetingInput');
  gInp.value = state.inviteGreeting;
  gInp.addEventListener('input', (e) => {
    state.inviteGreeting = e.target.value;
    renderInvitePreview();
    persistState();
  });

  document.getElementById('generateInviteShareBtn').addEventListener('click', () => {
    runProtected(() => {
      const payload = buildCompactInvitePayload();
      const baseUrl = window.location.origin + window.location.pathname;
      const token = encodeCardPayload(payload);
      lastShareUrl = `${baseUrl}#invite=${token}`;

      let qrUrl = lastShareUrl;
      if (new TextEncoder().encode(qrUrl).length > 820) {
        const lite = { ...payload, photoUrl: '', tables: payload.tables.slice(0, 4) };
        const liteUrl = `${baseUrl}#invite=${encodeCardPayload(lite)}`;
        if (new TextEncoder().encode(liteUrl).length <= 820) qrUrl = liteUrl;
      }

      lastPosterCvs = renderSharePosterCanvas({
        url: qrUrl,
        toName: '至亲挚友',
        fromName: `${state.groomName} & ${state.brideName}`,
        templateTitle: '婚礼火漆电子请柬 · 扫码查座'
      });

      const prev = document.getElementById('vowSharePosterCvs');
      const pctx = prev.getContext('2d');
      pctx.clearRect(0, 0, prev.width, prev.height);
      pctx.drawImage(lastPosterCvs, 0, 0, prev.width, prev.height);

      document.getElementById('vowShareUrlInput').value = lastShareUrl;
      openModal('vowShareModal');
    });
  });

  document.getElementById('downloadOfflineInviteBtn').addEventListener('click', () => {
    runProtected(() => exportOfflineInvite());
  });
}

// ==================== 05 全套实体纸品套印模块 ====================
function renderStationeryPreview() {
  const hi = renderStationeryCanvas(state, state.stationeryType, {
    tableStartNo: state.stationeryTableStart,
    watermark: false
  });
  drawPreviewTo('stationeryPreviewCanvas', hi);
}

function initStationeryModule() {
  const grid = document.getElementById('stationeryTypeGrid');
  const tableBox = document.getElementById('tableNoPickerBox');

  STATIONERY_TYPES.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stat-pick-card ${item.id === state.stationeryType ? 'active' : ''}`;
    btn.innerHTML = `<span class="ic">${item.icon}</span><div><strong>${item.name}</strong><span>${item.sub}</span></div>`;
    btn.addEventListener('click', () => {
      state.stationeryType = item.id;
      grid.querySelectorAll('.stat-pick-card').forEach(x => x.classList.toggle('active', x === btn));
      tableBox.classList.toggle('hidden', item.id !== 'table');
      renderStationeryPreview();
      persistState();
    });
    grid.appendChild(btn);
  });

  const sel = document.getElementById('stationeryTableStartSel');
  sel.value = String(state.stationeryTableStart);
  sel.addEventListener('change', (e) => {
    state.stationeryTableStart = Number(e.target.value) || 1;
    renderStationeryPreview();
    persistState();
  });

  document.getElementById('exportStationeryPdfBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderStationeryCanvas(state, state.stationeryType, {
        tableStartNo: state.stationeryTableStart,
        watermark: false
      });
      const spec = state.stationeryType === 'welcome' ? PAPER_SPECS.A3 : PAPER_SPECS.A4;
      const meta = STATIONERY_TYPES.find(x => x.id === state.stationeryType);
      triggerDownload(canvasTo300DpiPdfBlob(cvs, spec, 0.95), `婚礼纸品_${meta?.name || '套印'}_${state.groomName}.pdf`);
      showToast(`🖨️ 300dpi「${meta?.name}」印刷级 PDF 已导出！`);
    });
  });

  document.getElementById('exportStationeryPngBtn').addEventListener('click', () => {
    runProtected(() => {
      const cvs = renderStationeryCanvas(state, state.stationeryType, {
        tableStartNo: state.stationeryTableStart,
        watermark: false
      });
      triggerDownload(cvs.toDataURL('image/png'), `婚礼纸品高清图_${state.stationeryType}_${state.groomName}.png`);
      showToast('🖼️ 高清纸品原图已保存！');
    });
  });

  document.getElementById('exportStationerySampleBtn').addEventListener('click', () => {
    const cvs = renderStationeryCanvas(state, state.stationeryType, {
      tableStartNo: state.stationeryTableStart,
      watermark: true
    });
    triggerDownload(cvs.toDataURL('image/png'), `婚礼纸品预览样张_${state.stationeryType}.png`);
    showToast('💧 水印预览样张已下载！');
  });
}

// ==================== 启动入口 ====================
async function boot() {
  if (await checkGuestInviteRoute()) return;
  initGlobalProfileAndChrome();
  initGazetteModule();
  initSeatingModule();
  initPlannerModule();
  initInviteModule();
  initStationeryModule();
  refreshAllVisiblePanels();
}

boot();

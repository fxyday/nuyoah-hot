// ============================================================
// MUSE BOX · 拾光奶油盲盒屋 主控制器
// 串联：6款物理光影女生私物盲盒 + 奶油丝带开箱剧场 + 互动贺卡 + 3D包装纸 + 特权兑换券 + 卡密系统
// ============================================================

import { SHOP_CONFIG, COPYWRITING_PRESETS, RANDOM_QUOTES } from './config.js';
import { initLivingBackdrop } from './backdrop.js';
import { allocateEditionSerial, renderPhysicalHangTagCanvas } from './utils/edition.js';
import {
  getUnlockState,
  activateLicense,
  activateAdminMode,
  consumeExportCredit,
  generateBatchCodes,
  clearUnlockState
} from './utils/license.js';
import { SONGS, startBGM, toggleMute, getMuted, playCelebrationChord } from './utils/audio.js';
import {
  PAPER_SPECS,
  canvasTo300DpiPdfBlob,
  triggerDownload,
  drawPreviewWatermark,
  encodeCardPayload,
  decodeCardPayload,
  compressStickerForUrl,
  renderSharePosterCanvas
} from './utils/exporter.js';
import {
  HAT_STYLES,
  STICKER_SHAPES,
  createDefaultCatAvatar,
  createDefaultGirlAvatar,
  loadImageElement,
  buildPortraitSticker
} from './utils/sticker.js';
import {
  MUSE_ARTIFACTS,
  MUSE_PRESETS,
  mountCreamBlindBoxUnboxing,
  renderMusePrintPoster
} from './musebox.js';
import { mountMuse3DStage, MATERIAL_PRESETS } from './muse3d.js';
import {
  getAlbumItems,
  getAlbumStats,
  removeAlbumItem,
  formatAlbumDate,
  RARITY_META
} from './utils/album.js';
import { renderStandaloneBadgeBlueprint } from './enamelpin.js';
import { CARD_TEMPLATES, CARD_THEMES, mountInteractiveCard, burstStageConfetti } from './cards.js';
import { WRAPPING_PATTERNS, renderPatternThumbnail, renderWrappingPaperSheet } from './patterns.js';
import { BOX_SHAPES, RIBBON_THEMES, createGiftBox3DController } from './box3d.js';
import { COUPON_PACKS, renderCouponSheetCanvas } from './coupons.js';

// ==================== 全局状态 ====================
const demoCatCanvas = createDefaultCatAvatar();
const demoGirlCanvas = createDefaultGirlAvatar();

const museState = {
  artifactId: 'pearlcard',
  presetKey: 'travel',
  ...MUSE_PRESETS.travel,
  serialNo: allocateEditionSerial('MB'),
  rawSource: demoGirlCanvas,
  materials: { ...MATERIAL_PRESETS.pearl }
};

const cardState = {
  sceneKey: 'birthday',
  templateId: 'card3d',
  themeId: 'pink',
  songId: 'birthday',
  to: '亲爱的你',
  from: '在乎你的人',
  age: '20',
  shortTag: 'Happy Birthday',
  photoCaption: 'To 闪闪发光的你',
  endingLine: '许的愿，星星都记下了 ✨',
  longMessage: '愿你不止今天快乐，往后的每一天都睡到自然醒，笑得温柔又自在！',
  wishesList: ['吃不胖、睡得香，烦恼清零', '喜欢的东西都能轻松拥有', '每天都有微小的温柔发生'],
  autoCutout: true,
  hatId: 'polka',
  shapeId: 'auto',
  serialNo: allocateEditionSerial('CD'),
  rawSource: demoGirlCanvas,
  rawPhotoUrl: demoGirlCanvas.toDataURL('image/jpeg', 0.86),
  cutoutCanvas: null,
  cutoutPhotoUrl: ''
};

const paperState = {
  viewMode: 'box',
  patternId: 'mint_bow',
  photoCount: 2,
  density: 'normal',
  shapeId: 'auto',
  whiteBorder: true,
  hatId: 'polka',
  sideText: 'Happy Birthday',
  paperSize: 'A4',
  boxShapeId: 'classic',
  ribbonId: 'gold',
  rawSources: [demoCatCanvas, demoGirlCanvas, demoCatCanvas],
  stickerCanvases: []
};

const couponState = {
  packKey: 'couple',
  sheetTitle: '专属心意特权兑换券',
  toName: '全世界最可爱的你',
  fromName: '永远宠你的我',
  accentColor: COUPON_PACKS.couple.color,
  softBg: COUPON_PACKS.couple.bg,
  items: COUPON_PACKS.couple.items.map((it, i) => ({ ...it, no: i + 1 }))
};

let muse3dHandle = null;
let receiver3dHandle = null;
let cleanupEditorCard = null;
let cleanupReceiverCard = null;
let currentAlbumFilter = 'ALL';
let box3DCtrl = null;
let pendingProtectedAction = null;
let lastPosterCanvas = null;
let lastShareUrl = '';
let lastShareMeta = { title: '', toName: '', fromName: '', serialNo: '', mode: 'muse' };
let lastReceiverPayload = null;
let lastReceiverMode = 'muse';
let isLocalReceiverPreview = false;

// ==================== Toast & 弹窗 ====================
let toastTimer = null;
function showToast(msg) {
  const bar = document.getElementById('toastBar');
  if (!bar) return;
  bar.textContent = msg;
  bar.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => bar.classList.add('hidden'), 2800);
}

function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function runWithLicenseGate(actionFn) {
  const st = getUnlockState();
  if (st.unlocked) {
    consumeExportCredit();
    refreshUnlockPill();
    actionFn();
  } else {
    pendingProtectedAction = actionFn;
    openModal('unlockModal');
  }
}

function refreshUnlockPill() {
  const btn = document.getElementById('unlockStatusBtn');
  if (!btn) return;
  const st = getUnlockState();
  if (st.unlocked) {
    btn.classList.add('is-unlocked');
    btn.textContent = st.type === 'ADMIN' ? '👑 店主直出' : (st.type === 'ONCE' ? `🎀 剩余${st.remaining}次` : '🎀 尊享已解锁');
  } else {
    btn.classList.remove('is-unlocked');
    btn.textContent = '🔑 输入解锁码';
  }
}

// ==================== 收礼人奶油盲盒开箱路由 ====================
function checkReceiverRoute() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#muse=')) {
    const data = decodeCardPayload(hash.slice(6));
    if (data) {
      enterReceiverView(data, false, 'muse', true);
      return true;
    }
  } else if (hash.startsWith('#card=')) {
    const data = decodeCardPayload(hash.slice(6));
    if (data) {
      enterReceiverView(data, false, 'card', true);
      return true;
    }
  }
  return false;
}

function triggerCreamUnboxing(payload, mode, onReady) {
  const root = document.getElementById('unboxingRoot');
  mountCreamBlindBoxUnboxing(root, {
    serialNo: payload.serialNo || 'MB-2026-0142',
    toName: payload.toName || payload.to || '亲爱的你',
    fromName: payload.fromName || payload.from || '在乎你的人',
    boxLabel: mode === 'card' ? 'PRIVATE LETTER BOX' : 'MUSE PRIVATE BOX',
    onOpened: () => { if (onReady) onReady(); }
  });
}

async function enterReceiverView(payload, isPreviewFromEditor = false, mode = 'muse', withUnboxing = true) {
  isLocalReceiverPreview = isPreviewFromEditor;
  lastReceiverPayload = payload;
  lastReceiverMode = mode;

  document.getElementById('studioApp').classList.add('hidden');
  document.getElementById('receiverView').classList.remove('hidden');

  const serialTag = payload.serialNo ? ` · NO.${payload.serialNo}` : '';
  document.getElementById('receiverBadge').textContent = mode === 'muse'
    ? `🎀 专属私物盲盒 · ${payload.title || 'LITTLE MEMORY'}${serialTag}`
    : `✉️ 来自 ${payload.from || '在乎你的人'} 的互动心意${serialTag}`;

  const makeOwn = document.getElementById('receiverMakeOwnLink');
  if (isPreviewFromEditor) {
    makeOwn.textContent = '← 返回奶油盲盒屋继续调整';
    makeOwn.href = '#back';
  } else {
    makeOwn.textContent = '✨ 我也想亲手装一只奶油私物盲盒送给重要的人 →';
    makeOwn.href = window.location.pathname;
  }

  let hydratedPayload = { ...payload };
  if (mode === 'muse' && !hydratedPayload.rawSource) {
    if (hydratedPayload.photoUrl) {
      try { hydratedPayload.rawSource = await loadImageElement(hydratedPayload.photoUrl); }
      catch { hydratedPayload.rawSource = demoGirlCanvas; }
    } else {
      hydratedPayload.rawSource = demoGirlCanvas;
    }
  }

  const mountStage = () => {
    const mount = document.getElementById('receiverCardMount');
    if (cleanupReceiverCard) { cleanupReceiverCard(); cleanupReceiverCard = null; }
    if (receiver3dHandle) { receiver3dHandle.cleanup(); receiver3dHandle = null; }
    if (mode === 'muse') {
      receiver3dHandle = mountMuse3DStage(mount, hydratedPayload, {
        startInPackMode: withUnboxing,
        onAlbumChanged: () => refreshAlbumBadge(),
        onOpenAlbum: () => openAlbumModal()
      });
    } else {
      cleanupReceiverCard = mountInteractiveCard(mount, hydratedPayload);
    }
    if (!getMuted()) startBGM(hydratedPayload.songId || 'starlight');
  };

  if (mode === 'muse') {
    mountStage();
  } else if (withUnboxing) {
    triggerCreamUnboxing(hydratedPayload, mode, mountStage);
  } else {
    mountStage();
  }
}

function exitReceiverPreview() {
  if (cleanupReceiverCard) { cleanupReceiverCard(); cleanupReceiverCard = null; }
  if (receiver3dHandle) { receiver3dHandle.cleanup(); receiver3dHandle = null; }
  document.getElementById('receiverView').classList.add('hidden');
  document.getElementById('studioApp').classList.remove('hidden');
  if (window.location.hash === '#back') history.replaceState(null, '', window.location.pathname + window.location.search);
}

// ==================== 全局导航、弹窗与店主后台 ====================
function initGlobalChrome() {
  initLivingBackdrop('ambientBackdrop');
  document.getElementById('unlockGuideDesc').textContent = SHOP_CONFIG.unlockGuideText;
  document.getElementById('unlockShopAccount').textContent = SHOP_CONFIG.xiaohongshuAccount;
  refreshUnlockPill();

  const tabs = document.querySelectorAll('.main-tab');
  const panels = {
    muse: document.getElementById('panelMuse'),
    card: document.getElementById('panelCard'),
    paper: document.getElementById('panelPaper'),
    coupon: document.getElementById('panelCoupon')
  };
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tab;
      tabs.forEach(b => b.classList.toggle('active', b === btn));
      Object.entries(panels).forEach(([pk, el]) => el?.classList.toggle('active', pk === k));
      if (k === 'muse') refreshMuseStage();
      if (k === 'card') renderEditorCard();
      if (k === 'paper') refreshWrappingPaperAll();
      if (k === 'coupon') refreshCouponPreview();
    });
  });

  const focusBtn = document.getElementById('galleryFocusBtn');
  focusBtn.addEventListener('click', () => {
    const on = document.body.classList.toggle('gallery-focus');
    focusBtn.classList.toggle('active', on);
    focusBtn.textContent = on ? '⚙ 展开定制栏' : '👁 纯净展台';
    setTimeout(() => { if (document.getElementById('panelMuse').classList.contains('active')) refreshMuseStage(); }, 50);
  });

  const musicBtn = document.getElementById('globalMusicBtn');
  musicBtn.addEventListener('click', () => {
    const muted = toggleMute();
    if (!muted) startBGM(cardState.songId);
    musicBtn.textContent = muted ? '🔇' : '🎵';
  });

  document.getElementById('receiverReUnboxBtn').addEventListener('click', () => {
    if (lastReceiverMode === 'muse' && receiver3dHandle) {
      receiver3dHandle.enterPackMode();
    } else if (lastReceiverPayload) {
      triggerCreamUnboxing(lastReceiverPayload, lastReceiverMode);
    }
  });
  document.getElementById('receiverMusicBtn').addEventListener('click', (e) => {
    const muted = toggleMute();
    e.currentTarget.textContent = muted ? '🔇 已静音' : '🎵 八音盒';
  });
  document.getElementById('receiverFireworkBtn').addEventListener('click', () => {
    const st = document.querySelector('#receiverCardMount .icard-stage, #receiverCardMount .muse3d-shell, #receiverCardMount .muse-canvas-wrap');
    playCelebrationChord();
    if (st) burstStageConfetti(st, 'gentle');
  });
  document.getElementById('receiverMakeOwnLink').addEventListener('click', (e) => {
    if (isLocalReceiverPreview) { e.preventDefault(); exitReceiverPreview(); }
  });

  document.getElementById('openAlbumModalBtn')?.addEventListener('click', () => openAlbumModal());
  document.getElementById('openPromptKitBtn')?.addEventListener('click', () => openPromptKitModal());
  document.getElementById('unlockStatusBtn').addEventListener('click', () => openModal('unlockModal'));
  refreshAlbumBadge();
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));

  document.getElementById('verifyLicenseBtn').addEventListener('click', () => {
    const res = activateLicense(document.getElementById('licenseCodeInput').value);
    const fb = document.getElementById('licenseFeedback');
    fb.textContent = res.message;
    fb.style.color = res.valid ? '#345E3E' : '#B91C1C';
    if (res.valid) {
      refreshUnlockPill();
      showToast(res.message);
      setTimeout(() => {
        closeModal('unlockModal');
        if (pendingProtectedAction) {
          const fn = pendingProtectedAction;
          pendingProtectedAction = null;
          consumeExportCredit();
          refreshUnlockPill();
          fn();
        }
      }, 400);
    }
  });

  document.getElementById('copyShareUrlBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(lastShareUrl).then(() => showToast('✅ 奶油盲盒交付链接已复制！'));
  });
  document.getElementById('openShareUrlBtn').addEventListener('click', () => window.open(lastShareUrl, '_blank'));
  document.getElementById('downloadPosterBtn').addEventListener('click', () => {
    if (lastPosterCanvas) triggerDownload(lastPosterCanvas.toDataURL('image/png'), `奶油盲盒分享海报_${lastShareMeta.toName || 'TA'}.png`);
  });
  document.getElementById('downloadPhysicalTagBtn').addEventListener('click', () => {
    const tagCvs = renderPhysicalHangTagCanvas({
      title: lastShareMeta.title || 'LITTLE MEMORY',
      subtitle: 'MUSE PRIVATE BLIND BOX',
      toName: lastShareMeta.toName || '亲爱的你',
      fromName: lastShareMeta.fromName || '在乎你的人',
      serialNo: lastShareMeta.serialNo || allocateEditionSerial('MB'),
      url: lastShareUrl.length <= 820 ? lastShareUrl : ''
    });
    triggerDownload(tagCvs.toDataURL('image/png'), `奶油香槟实体礼盒吊牌_${lastShareMeta.serialNo}.png`);
    showToast('🏷 300dpi 奶油香槟实体吊牌已保存！');
  });
  document.getElementById('downloadStandaloneCardBtn').addEventListener('click', () => exportStandaloneCardHtml());

  // 店主后台
  document.getElementById('openAdminModalBtn').addEventListener('click', () => openModal('adminModal'));
  document.getElementById('adminLoginBtn').addEventListener('click', () => {
    if (activateAdminMode(document.getElementById('adminPinInput').value)) {
      document.getElementById('adminLoginBox').classList.add('hidden');
      document.getElementById('adminDashboardBox').classList.remove('hidden');
      refreshUnlockPill();
      showToast('👑 已开启店主免密直出与卡密批量生成后台');
    } else showToast('❌ 口令不正确（默认 8888）');
  });
  document.getElementById('resetClientLockBtn').addEventListener('click', () => { clearUnlockState(); refreshUnlockPill(); showToast('🔒 已切回买家未解锁测试视角'); });
  document.getElementById('adminGenerateBtn').addEventListener('click', () => {
    const codes = generateBatchCodes(Number(document.getElementById('adminCodeCount').value) || 50, document.getElementById('adminCodeType').value);
    document.getElementById('adminCodesOutput').value = codes.join('\n');
    showToast(`⚡ 已生成 ${codes.length} 张防伪签名卡密`);
  });
  document.getElementById('adminCopyCodesBtn').addEventListener('click', () => {
    const t = document.getElementById('adminCodesOutput').value;
    if (t) navigator.clipboard.writeText(t).then(() => showToast('📋 已复制全部卡密'));
  });
  document.getElementById('adminDownloadTxtBtn').addEventListener('click', () => {
    const t = document.getElementById('adminCodesOutput').value;
    if (t) triggerDownload(new Blob([t], { type: 'text/plain;charset=utf-8' }), `小红书自动发货卡密_${Date.now()}.txt`);
  });
}

function openUnifiedShareModal({ hashPrefix, payload, toName, fromName, templateTitle, serialNo, showStandalone = false }) {
  const baseUrl = window.location.origin + window.location.pathname;
  const token = encodeCardPayload(payload);
  lastShareUrl = `${baseUrl}#${hashPrefix}=${token}`;
  lastShareMeta = { title: templateTitle, toName, fromName, serialNo, mode: hashPrefix };

  let qrUrl = lastShareUrl;
  if (new TextEncoder().encode(qrUrl).length > 820) {
    const lite = { ...payload, photoUrl: '', cutoutPhotoUrl: '', rawPhotoUrl: '' };
    const liteUrl = `${baseUrl}#${hashPrefix}=${encodeCardPayload(lite)}`;
    if (new TextEncoder().encode(liteUrl).length <= 820) qrUrl = liteUrl;
  }

  lastPosterCanvas = renderSharePosterCanvas({ url: qrUrl, toName, fromName, templateTitle });
  const prevCvs = document.getElementById('sharePosterPreview');
  const pctx = prevCvs.getContext('2d');
  pctx.clearRect(0, 0, prevCvs.width, prevCvs.height);
  pctx.drawImage(lastPosterCanvas, 0, 0, prevCvs.width, prevCvs.height);

  document.getElementById('generatedShareUrl').value = lastShareUrl;
  document.getElementById('standaloneCardBox').classList.toggle('hidden', !showStandalone);
  openModal('shareModal');
}

// ==================== 01 真 3D Three.js 奶油私物盲盒与卡册 ====================
function refreshAlbumBadge() {
  const stats = getAlbumStats();
  const el = document.getElementById('topbarAlbumCount');
  if (el) el.textContent = String(stats.total);
}

function renderAlbumModalBody() {
  const stats = getAlbumStats();
  const statsRow = document.getElementById('albumStatsRow');
  if (statsRow) {
    statsRow.innerHTML = `
      <span class="album-stat-tag">总计 ${stats.total} 件</span>
      <span class="album-stat-tag">SSR ${stats.ssr}</span>
      <span class="album-stat-tag">SR ${stats.sr}</span>
      <span class="album-stat-tag">R ${stats.r}</span>
      <span class="album-stat-tag">已解锁 ${stats.uniqueTypes}/6 款工艺</span>
    `;
  }

  const grid = document.getElementById('albumGrid');
  if (!grid) return;
  const items = getAlbumItems().filter(it => currentAlbumFilter === 'ALL' || it.rarity === currentAlbumFilter);

  if (items.length === 0) {
    grid.innerHTML = `<div class="album-empty">🎀 卡册里还没有该类别的私物藏品<br/>点击 3D 展台下方「🎁 撕开盲盒抽卡 (5连)」或「🤍 收入卡册」，即可自动编号入库！</div>`;
    return;
  }

  grid.innerHTML = '';
  items.forEach(item => {
    const rMeta = RARITY_META[item.rarity] || RARITY_META.SSR;
    const artMeta = MUSE_ARTIFACTS.find(a => a.id === item.artifactId) || MUSE_ARTIFACTS[0];
    const card = document.createElement('div');
    card.className = 'album-card';
    card.innerHTML = `
      <div class="album-card-thumb">
        <img src="${item.photoThumb || demoGirlCanvas.toDataURL('image/jpeg', 0.8)}" alt="${item.title}" />
        <span class="album-rarity-badge" style="color:${rMeta.color};background:${rMeta.bg};border-color:${rMeta.border};">${item.rarity}</span>
      </div>
      <div class="album-card-body">
        <div class="album-card-title">${artMeta.icon} ${item.title}</div>
        <div class="album-card-meta">NO.${item.serialNo}</div>
        <div class="album-card-meta">${artMeta.name} · ${formatAlbumDate(item.createdAt)}</div>
        <div class="album-card-actions">
          <button type="button" class="album-load-btn">✨ 3D 展台检视</button>
          <button type="button" class="album-del-btn" title="移出卡册">✕</button>
        </div>
      </div>
    `;

    card.querySelector('.album-load-btn').addEventListener('click', async () => {
      museState.artifactId = item.artifactId;
      museState.title = item.title;
      museState.subtitle = item.subtitle;
      museState.serialNo = item.serialNo;
      museState.toName = item.toName;
      museState.fromName = item.fromName;
      museState.scentNotes = item.scentNotes;
      museState.noteText = item.noteText;
      if (item.materials) museState.materials = { ...museState.materials, ...item.materials };
      if (item.photoThumb) {
        try { museState.rawSource = await loadImageElement(item.photoThumb); } catch { /* keep */ }
      }
      document.querySelectorAll('#museArtifactGrid .artifact-pick-card').forEach((el, idx) => {
        el.classList.toggle('active', MUSE_ARTIFACTS[idx]?.id === museState.artifactId);
      });
      syncMuseInputs();
      syncMaterialSliders();
      closeModal('albumModal');
      refreshMuseStage();
      showToast(`✨ 已从卡册召唤藏品 NO.${item.serialNo} 到 3D 展台！`);
    });

    card.querySelector('.album-del-btn').addEventListener('click', () => {
      removeAlbumItem(item.id);
      refreshAlbumBadge();
      renderAlbumModalBody();
      showToast('已移出私人藏品卡册');
    });
    grid.appendChild(card);
  });
}

function openAlbumModal() {
  renderAlbumModalBody();
  openModal('albumModal');
}

const PROMPT_KIT_ITEMS = [
  {
    tag: 'AI 分层立绘 · 珍珠贝母典藏卡',
    title: '① 将客人照片转化为高定奶油珍珠贝母立绘（适合豆包 / 即梦 / Midjourney）',
    text: 'Keep the exact facial features and hairstyle of the person/pet in the reference photo. Transform into a luxury Parisian cream-ivory studio collectible portrait, soft sunlit pearlescent lighting, subtle champagne-gold botanical border motifs, dreamy milk-tea beige background, ultra-refined porcelain skin glow, editorial magazine illustration style, clean composition with generous headroom for layered holographic card framing, 3:4 aspect ratio, high detail, no text, no watermark.'
  },
  {
    tag: 'AI 照片变私物 · 纸上微缩立体模型',
    title: '② 把风景/打卡照变成「掌心纸雕微缩沙盘模型」',
    text: 'Transform this photo into an exquisite handcrafted miniature paper-cut diorama inside a warm cream-ivory wooden shadow box, 4 distinct layered paper depth planes, soft afternoon sunlit shadows casting between layers, delicate botanical paper clouds and cream arch frame, warm beige and milk-white palette, tactile cotton paper fiber texture, studio macro photography, soft bokeh, 3:4 vertical.'
  },
  {
    tag: 'AI 照片变私物 · 24K 景泰蓝珐琅胸针',
    title: '③ 把宠物/情侣照变成「可定做实物的流金珐琅徽章」',
    text: 'Turn the subject from the reference photo into a luxury 24K champagne-gold cloisonné enamel pin badge, smooth glazed pastel cream and blush enamel fill, raised polished metallic gold outlines, centered flat-lay on pure warm ivory linen fabric, studio softbox specular reflection on gold edges, clean isolated silhouette suitable for physical enamel pin manufacturing, ultra crisp, 1:1.'
  },
  {
    tag: 'AI 照片变私物 · 手绘水彩棉纸明信片',
    title: '④ 把旅行/合影照变成「法式温柔水彩明信片插画」',
    text: 'Convert this photo into a delicate French watercolor illustration painted on 300gsm textured warm cream cotton paper, soft bleeding pastel washes of milk-tea beige, dusty rose, sage green and warm sunlit gold, dreamy airy white margins, romantic healing aesthetic, hand-painted brushwork, no text.'
  },
  {
    tag: 'AI 演示视频 · 小红书首图/爆款开箱短片',
    title: '⑤ 生成小红书爆款「奶油盲盒撕包流光 + 3D 扇形翻牌」演示视频（可灵 / 即梦 / Veo / Sora）',
    text: 'Macro tabletop cinematography in a sunlit Parisian cream-ivory boutique studio. A tactile pearlescent beige foil blind-box booster pack embossed with champagne-gold filigree floats gently over a linen desk. A glowing warm-gold light streak slices smoothly across the top crimped seam; the foil strip tears away as shimmering golden stardust and soft blush petals burst upward in slow motion. Five thick beveled 3D pearl-mother-of-pearl collector cards fan out gracefully in mid-air and flip in 3D to reveal dreamy portraits catching realistic iridescent softbox reflections. Silky 60fps camera orbit, warm cream aesthetic, ultra-luxury healing mood, 9:16 vertical.'
  },
  {
    tag: 'AI 演示视频 · 3D 拆层与实体化种草片',
    title: '⑥ 生成「虚拟私物 3D 拆层 → 实体礼盒吊牌」高转化带货短片',
    text: 'Close-up aesthetic product video in bright warm milk-white morning window light. A luxury 3D layered pearlescent collectible card rotates slowly in mid-air, smoothly separating into 5 translucent glass, gold-bevel, portrait, holographic shimmer and embossed nameplate layers along the Z-axis, then snapping back together as a hand ties a matching champagne-gold QR paper hang-tag onto a bouquet of white roses. Clean feminine Xiaohongshu lifestyle reel aesthetic, warm cream tones, 9:16 vertical.'
  }
];

function openPromptKitModal() {
  const list = document.getElementById('promptKitList');
  if (list && !list.dataset.built) {
    list.dataset.built = '1';
    PROMPT_KIT_ITEMS.forEach(p => {
      const card = document.createElement('div');
      card.className = 'prompt-kit-card';
      card.innerHTML = `
        <div class="prompt-kit-head">
          <div><span class="prompt-kit-tag">${p.tag}</span> <strong>${p.title}</strong></div>
          <button type="button" class="secondary-btn">📋 复制提示词</button>
        </div>
        <div class="prompt-kit-text">${p.text}</div>
      `;
      card.querySelector('button').addEventListener('click', () => {
        navigator.clipboard.writeText(p.text).then(() => showToast('✅ 提示词已复制！直接粘贴到豆包/即梦/可灵即可使用'));
      });
      list.appendChild(card);
    });
  }
  openModal('promptKitModal');
}

function syncMaterialSliders() {
  const m = museState.materials;
  const pairs = [
    ['matIridescenceRange', 'matValIridescence', m.iridescence],
    ['matClearcoatRange', 'matValClearcoat', m.clearcoat],
    ['matMetalnessRange', 'matValMetalness', m.metalness],
    ['matParticlesRange', 'matValParticles', m.particles],
    ['matExplodeRange', 'matValExplode', m.explode]
  ];
  pairs.forEach(([rId, vId, val]) => {
    const pct = Math.round((val ?? 0) * 100);
    const r = document.getElementById(rId);
    const v = document.getElementById(vId);
    if (r) r.value = String(pct);
    if (v) v.textContent = `${pct}%`;
  });
}

function refreshMuseStage(startInPackMode = false) {
  const mount = document.getElementById('museStageMount');
  if (muse3dHandle) { muse3dHandle.cleanup(); muse3dHandle = null; }
  muse3dHandle = mountMuse3DStage(mount, museState, {
    startInPackMode,
    onMaterialSync: (nextMat) => {
      museState.materials = { ...museState.materials, ...nextMat };
      syncMaterialSliders();
    },
    onAlbumChanged: (saved, manualToast) => {
      refreshAlbumBadge();
      if (manualToast && saved) showToast(`📖 已收入私人卡册！编号 NO.${saved.serialNo}`);
    },
    onOpenAlbum: () => openAlbumModal(),
    onSelectPulledCard: (cardData) => {
      museState.artifactId = cardData.artifactId;
      museState.serialNo = cardData.serialNo;
      document.querySelectorAll('#museArtifactGrid .artifact-pick-card').forEach((el, idx) => {
        el.classList.toggle('active', MUSE_ARTIFACTS[idx]?.id === cardData.artifactId);
      });
      syncMuseInputs();
      showToast(`✨ 已展开 ${cardData.rarity} 藏品至 3D 精赏与拆层台`);
    }
  });
  document.getElementById('musePhotoThumb').src =
    museState.rawSource instanceof HTMLCanvasElement
      ? museState.rawSource.toDataURL('image/jpeg', 0.88)
      : museState.rawSource.src;
}

function syncMuseInputs() {
  document.getElementById('museTitleInput').value = museState.title;
  document.getElementById('museSerialInput').value = museState.serialNo;
  document.getElementById('museSubtitleInput').value = museState.subtitle;
  document.getElementById('museToInput').value = museState.toName;
  document.getElementById('museFromInput').value = museState.fromName;
  document.getElementById('museScentInput').value = museState.scentNotes;
  document.getElementById('museNoteInput').value = museState.noteText;
}

function initMuseWorkshop() {
  const artGrid = document.getElementById('museArtifactGrid');
  MUSE_ARTIFACTS.forEach(art => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `artifact-pick-card ${art.id === museState.artifactId ? 'active' : ''}`;
    card.innerHTML = `<span class="ap-icon">${art.icon}</span><div class="ap-info"><strong>${art.name}</strong><span>${art.sub}</span></div>`;
    card.addEventListener('click', () => {
      museState.artifactId = art.id;
      artGrid.querySelectorAll('.artifact-pick-card').forEach(x => x.classList.toggle('active', x === card));
      refreshMuseStage();
    });
    artGrid.appendChild(card);
  });

  const presetRow = document.getElementById('musePresetRow');
  Object.entries(MUSE_PRESETS).forEach(([key, cfg]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip-btn ${key === museState.presetKey ? 'active' : ''}`;
    b.textContent = cfg.label;
    b.addEventListener('click', () => {
      museState.presetKey = key;
      Object.assign(museState, cfg);
      presetRow.querySelectorAll('.chip-btn').forEach(x => x.classList.toggle('active', x === b));
      syncMuseInputs();
      refreshMuseStage();
    });
    presetRow.appendChild(b);
  });

  // 实时 PBR 材质预设按钮与 5 条滑杆绑定（60fps 无损刷新）
  const matPresetRow = document.getElementById('museMatPresetRow');
  Object.values(MATERIAL_PRESETS).forEach((preset, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip-btn ${idx === 0 ? 'active' : ''}`;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      matPresetRow.querySelectorAll('.chip-btn').forEach(x => x.classList.toggle('active', x === btn));
      museState.materials = {
        iridescence: preset.iridescence,
        clearcoat: preset.clearcoat,
        metalness: preset.metalness,
        particles: preset.particles,
        explode: preset.explode
      };
      syncMaterialSliders();
      muse3dHandle?.updateMaterials(museState.materials);
    });
    matPresetRow.appendChild(btn);
  });

  [
    ['matIridescenceRange', 'matValIridescence', 'iridescence'],
    ['matClearcoatRange', 'matValClearcoat', 'clearcoat'],
    ['matMetalnessRange', 'matValMetalness', 'metalness'],
    ['matParticlesRange', 'matValParticles', 'particles'],
    ['matExplodeRange', 'matValExplode', 'explode']
  ].forEach(([rId, vId, key]) => {
    const el = document.getElementById(rId);
    el?.addEventListener('input', (e) => {
      const pct = Number(e.target.value) || 0;
      const vEl = document.getElementById(vId);
      if (vEl) vEl.textContent = `${pct}%`;
      museState.materials[key] = pct / 100;
      muse3dHandle?.updateMaterials({ [key]: pct / 100 });
    });
  });

  // 卡册筛选按钮
  document.querySelectorAll('#albumFilterRow .chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentAlbumFilter = btn.dataset.rarity || 'ALL';
      document.querySelectorAll('#albumFilterRow .chip-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderAlbumModalBody();
    });
  });

  document.getElementById('museNewSerialBtn').addEventListener('click', () => {
    museState.serialNo = allocateEditionSerial('MB');
    document.getElementById('museSerialInput').value = museState.serialNo;
    refreshMuseStage();
    showToast(`🏷 已铸造新唯一编号：${museState.serialNo}`);
  });

  document.getElementById('musePhotoInput').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      museState.rawSource = await loadImageElement(r.result);
      refreshMuseStage();
      showToast('📷 照片已放入你的专属 3D 奶油私物里！');
    };
    r.readAsDataURL(f);
  });
  document.getElementById('museDemoGirlBtn').addEventListener('click', () => { museState.rawSource = demoGirlCanvas; refreshMuseStage(); });
  document.getElementById('museDemoCatBtn').addEventListener('click', () => { museState.rawSource = demoCatCanvas; refreshMuseStage(); });

  syncMuseInputs();
  syncMaterialSliders();
  [['museTitleInput', 'title'], ['museSerialInput', 'serialNo'], ['museSubtitleInput', 'subtitle'],
   ['museToInput', 'toName'], ['museFromInput', 'fromName'], ['museScentInput', 'scentNotes'], ['museNoteInput', 'noteText']
  ].forEach(([id, k]) => {
    document.getElementById(id).addEventListener('input', (e) => { museState[k] = e.target.value; refreshMuseStage(); });
  });

  document.getElementById('shareMuseBoxBtn').addEventListener('click', () => {
    runWithLicenseGate(() => {
      const compactImg = compressStickerForUrl(museState.rawSource, 140);
      openUnifiedShareModal({
        hashPrefix: 'muse',
        payload: { ...museState, rawSource: undefined, photoUrl: compactImg },
        toName: museState.toName,
        fromName: museState.fromName,
        templateTitle: MUSE_ARTIFACTS.find(a => a.id === museState.artifactId)?.name || '奶油私物盲盒',
        serialNo: museState.serialNo
      });
    });
  });

  document.getElementById('downloadMusePosterBtn').addEventListener('click', () => {
    runWithLicenseGate(() => {
      const glCvs = document.querySelector('#m3dCanvasHost canvas');
      const poster = renderMusePrintPoster(museState, glCvs);
      triggerDownload(poster.toDataURL('image/png'), `MUSE奶油私物画报_${museState.serialNo}.png`);
      showToast('🖼️ 3:4 奶油画廊海报已保存！');
    });
  });

  document.getElementById('downloadMusePdfBtn').addEventListener('click', () => {
    runWithLicenseGate(() => {
      const glCvs = document.querySelector('#m3dCanvasHost canvas');
      const poster = renderMusePrintPoster(museState, glCvs);
      triggerDownload(canvasTo300DpiPdfBlob(poster, PAPER_SPECS.A4, 0.95), `MUSE私物装裱画_${museState.serialNo}.pdf`);
      showToast('🖨️ 300dpi 装裱艺术画 PDF 已导出！');
    });
  });

  document.getElementById('downloadMuseBadgeBtn').addEventListener('click', () => {
    runWithLicenseGate(() => {
      const bp = renderStandaloneBadgeBlueprint({ mainTitle: museState.title, ribbonText: museState.toName }, museState.rawSource);
      triggerDownload(bp.toDataURL('image/png'), `实体金属徽章冰箱贴定做图纸_${museState.serialNo}.png`);
      showToast('🏅 透明底定做图纸已导出，发淘宝烤漆徽章/冰箱贴店铺即可定制实物！');
    });
  });

  refreshMuseStage(false);
}

// ==================== 02 互动动态贺卡 ====================
function rebuildCardSticker() {
  if (!cardState.rawSource) return;
  const stk = buildPortraitSticker(cardState.rawSource, {
    shape: cardState.autoCutout ? cardState.shapeId : 'squircle',
    hat: cardState.hatId,
    whiteBorder: cardState.autoCutout
  });
  cardState.cutoutCanvas = stk;
  cardState.cutoutPhotoUrl = stk.toDataURL('image/png');
  document.getElementById('cardPhotoThumb').src = cardState.cutoutPhotoUrl;
}

function renderEditorCard() {
  const mount = document.getElementById('editorCardMount');
  if (cleanupEditorCard) cleanupEditorCard();
  cleanupEditorCard = mountInteractiveCard(mount, {
    ...cardState,
    cutoutPhotoUrl: cardState.autoCutout ? cardState.cutoutPhotoUrl : cardState.rawPhotoUrl
  });
  const tpl = CARD_TEMPLATES.find(t => t.id === cardState.templateId) || CARD_TEMPLATES[0];
  document.getElementById('cardPlayHint').textContent = tpl.hint;
  document.getElementById('cardPhotoGroup').classList.toggle('hidden', !tpl.fields.includes('photo'));
  document.getElementById('cardCutoutOptions').classList.toggle('hidden', !tpl.fields.includes('cutout'));
  document.querySelectorAll('#panelCard .form-field[data-field]').forEach(el => {
    el.classList.toggle('hidden', !tpl.fields.includes(el.dataset.field));
  });
}

function syncCardInputsFromState() {
  document.getElementById('cardToInput').value = cardState.to;
  document.getElementById('cardAgeInput').value = cardState.age;
  document.getElementById('cardShortTagInput').value = cardState.shortTag;
  document.getElementById('cardPhotoCapInput').value = cardState.photoCaption;
  document.getElementById('cardEndingInput').value = cardState.endingLine;
  document.getElementById('cardLongMsgInput').value = cardState.longMessage;
  document.getElementById('cardWishesInput').value = cardState.wishesList.join('\n');
  document.getElementById('cardFromInput').value = cardState.from;
}

function initCardWorkshop() {
  const sceneRow = document.getElementById('scenePresetRow');
  Object.entries(COPYWRITING_PRESETS).forEach(([key, cfg]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `chip-btn ${key === cardState.sceneKey ? 'active' : ''}`; b.textContent = cfg.label;
    b.addEventListener('click', () => {
      sceneRow.querySelectorAll('.chip-btn').forEach(x => x.classList.toggle('active', x === b));
      Object.assign(cardState, { sceneKey: key, to: cfg.to, shortTag: cfg.shortTag, photoCaption: cfg.photoCaption, endingLine: cfg.endingLine, longMessage: cfg.longMessage, wishesList: [...cfg.wishesList] });
      syncCardInputsFromState(); renderEditorCard();
    });
    sceneRow.appendChild(b);
  });

  document.getElementById('randomQuoteBtn').addEventListener('click', () => {
    const q = RANDOM_QUOTES[Math.floor(Math.random() * RANDOM_QUOTES.length)];
    cardState.longMessage = q; cardState.endingLine = q.slice(0, 26);
    syncCardInputsFromState(); renderEditorCard();
  });

  const tplRow = document.getElementById('cardTemplatePills');
  CARD_TEMPLATES.forEach(tpl => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `tpl-pill ${tpl.id === cardState.templateId ? 'active' : ''}`; b.textContent = tpl.name;
    b.addEventListener('click', () => { cardState.templateId = tpl.id; tplRow.querySelectorAll('.tpl-pill').forEach(x => x.classList.toggle('active', x === b)); renderEditorCard(); });
    tplRow.appendChild(b);
  });

  const hatSel = document.getElementById('cardHatSelect');
  HAT_STYLES.forEach(h => { const o = document.createElement('option'); o.value = h.id; o.textContent = `${h.icon} ${h.name}`; if (h.id === cardState.hatId) o.selected = true; hatSel.appendChild(o); });
  hatSel.addEventListener('change', () => { cardState.hatId = hatSel.value; rebuildCardSticker(); renderEditorCard(); });

  const shapeSel = document.getElementById('cardShapeSelect');
  STICKER_SHAPES.forEach(s => { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; shapeSel.appendChild(o); });
  shapeSel.addEventListener('change', () => { cardState.shapeId = shapeSel.value; rebuildCardSticker(); renderEditorCard(); });
  document.getElementById('cardAutoCutoutChk').addEventListener('change', (e) => { cardState.autoCutout = e.target.checked; rebuildCardSticker(); renderEditorCard(); });

  document.getElementById('cardPhotoInput').addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      const img = await loadImageElement(r.result);
      cardState.rawSource = img;
      const c = document.createElement('canvas'); c.width = 360; c.height = 360;
      const m = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 360, 360);
      cardState.rawPhotoUrl = c.toDataURL('image/jpeg', 0.86);
      rebuildCardSticker(); renderEditorCard();
    };
    r.readAsDataURL(f);
  });
  document.getElementById('cardUseDemoGirlBtn').addEventListener('click', () => { cardState.rawSource = demoGirlCanvas; cardState.rawPhotoUrl = demoGirlCanvas.toDataURL('image/jpeg', 0.86); rebuildCardSticker(); renderEditorCard(); });
  document.getElementById('cardUseDemoCatBtn').addEventListener('click', () => { cardState.rawSource = demoCatCanvas; cardState.rawPhotoUrl = demoCatCanvas.toDataURL('image/jpeg', 0.86); rebuildCardSticker(); renderEditorCard(); });

  const songSel = document.getElementById('cardSongSelect');
  Object.entries(SONGS).forEach(([id, s]) => { const o = document.createElement('option'); o.value = id; o.textContent = s.name; if (id === cardState.songId) o.selected = true; songSel.appendChild(o); });
  songSel.addEventListener('change', () => { cardState.songId = songSel.value; if (!getMuted()) startBGM(cardState.songId); });

  const dotsWrap = document.getElementById('cardThemeDots');
  CARD_THEMES.forEach(th => {
    const d = document.createElement('button');
    d.type = 'button'; d.className = `theme-dot ${th.id === cardState.themeId ? 'active' : ''}`; d.style.background = th.primary;
    d.addEventListener('click', () => { cardState.themeId = th.id; dotsWrap.querySelectorAll('.theme-dot').forEach(x => x.classList.toggle('active', x === d)); renderEditorCard(); });
    dotsWrap.appendChild(d);
  });

  syncCardInputsFromState();
  [['cardToInput', 'to'], ['cardAgeInput', 'age'], ['cardShortTagInput', 'shortTag'],
   ['cardPhotoCapInput', 'photoCaption'], ['cardEndingInput', 'endingLine'],
   ['cardLongMsgInput', 'longMessage'], ['cardFromInput', 'from']
  ].forEach(([id, k]) => document.getElementById(id).addEventListener('input', (e) => { cardState[k] = e.target.value; renderEditorCard(); }));
  document.getElementById('cardWishesInput').addEventListener('input', (e) => { cardState.wishesList = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); renderEditorCard(); });

  document.getElementById('cardPreviewReceiverBtn').addEventListener('click', () => {
    enterReceiverView({ ...cardState, cutoutPhotoUrl: cardState.autoCutout ? cardState.cutoutPhotoUrl : cardState.rawPhotoUrl }, true, 'card', true);
  });

  document.getElementById('generateCardLinkBtn').addEventListener('click', () => {
    runWithLicenseGate(() => {
      const tpl = CARD_TEMPLATES.find(t => t.id === cardState.templateId) || CARD_TEMPLATES[0];
      const img = tpl.fields.includes('photo') ? compressStickerForUrl(cardState.autoCutout ? cardState.cutoutCanvas : cardState.rawSource, 132) : '';
      openUnifiedShareModal({
        hashPrefix: 'card',
        payload: { ...cardState, rawSource: undefined, cutoutCanvas: undefined, cutoutPhotoUrl: img, rawPhotoUrl: img },
        toName: cardState.to, fromName: cardState.from, templateTitle: tpl.name, serialNo: cardState.serialNo, showStandalone: true
      });
    });
  });

  rebuildCardSticker();
}

async function exportStandaloneCardHtml() {
  try {
    const [cssResp, cardsResp, audioResp] = await Promise.all([fetch('./css/style.css'), fetch('./js/cards.js'), fetch('./js/utils/audio.js')]);
    const cssText = await cssResp.text();
    let audioJs = (await audioResp.text()).replace(/export\s+/g, '');
    let cardsJs = (await cardsResp.text()).replace(/import\s+\{[^}]+\}\s+from\s+['"][^'"]+['"];?/g, '').replace(/export\s+/g, '');
    const hdPayload = { ...cardState, rawSource: undefined, cutoutCanvas: undefined, cutoutPhotoUrl: cardState.autoCutout ? cardState.cutoutPhotoUrl : cardState.rawPhotoUrl };
    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>送给 ${cardState.to} 的奶油心意贺卡</title><style>${cssText}</style></head><body><section class="receiver-view"><div class="receiver-topbar"><div class="receiver-badge">🎀 NO.${cardState.serialNo} · 来自 ${cardState.from}</div></div><div class="receiver-stage-shell"><div id="mount" class="receiver-card-mount"></div></div></section><script>${audioJs}\n${cardsJs}\nconst P=${JSON.stringify(hdPayload)};mountInteractiveCard(document.getElementById('mount'),P);window.addEventListener('pointerdown',function o(){startBGM(P.songId||'birthday');window.removeEventListener('pointerdown',o);});<\/script></body></html>`;
    triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), `互动贺卡_${cardState.to}.html`);
  } catch { showToast('请在本地服务下导出独立文件'); }
}

// ==================== 03 3D 定制礼物包装纸 ====================
function rebuildPaperStickers() {
  paperState.stickerCanvases = paperState.rawSources.map(src =>
    buildPortraitSticker(src, { shape: paperState.shapeId, hat: paperState.hatId, whiteBorder: paperState.whiteBorder })
  );
  renderPaperAvatarSlots();
}

function renderPaperAvatarSlots() {
  const wrap = document.getElementById('paperAvatarSlots');
  document.getElementById('paperUploadGroup').classList.toggle('hidden', paperState.photoCount === 0);
  if (paperState.photoCount === 0) return;
  wrap.innerHTML = '';
  for (let i = 0; i < paperState.photoCount; i++) {
    const stk = paperState.stickerCanvases[i];
    const slot = document.createElement('div');
    slot.className = 'avatar-slot';
    slot.innerHTML = `<div class="avatar-slot-circle"><img src="${stk ? stk.toDataURL('image/png') : ''}" /></div><label>换一张<input type="file" accept="image/*" hidden /></label>`;
    slot.querySelector('input').addEventListener('change', (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = async () => { paperState.rawSources[i] = await loadImageElement(r.result); rebuildPaperStickers(); refreshWrappingPaperAll(); };
      r.readAsDataURL(f);
    });
    wrap.appendChild(slot);
  }
}

function refreshWrappingPaperAll() {
  const prev = document.getElementById('paperPreviewCanvas');
  const spec = PAPER_SPECS[paperState.paperSize] || PAPER_SPECS.A4;
  prev.width = 744; prev.height = Math.round(744 * (spec.heightMm / spec.widthMm));
  renderWrappingPaperSheet(prev, { patternId: paperState.patternId, photoCount: paperState.photoCount, stickers: paperState.stickerCanvases, sideText: paperState.sideText, density: paperState.density });
  document.getElementById('sheetDimLabel').textContent = `按 ${spec.name} · ${spec.widthMm / 10} × ${spec.heightMm / 10} cm 真实比例预览`;
  if (box3DCtrl) box3DCtrl.updateTexture(prev, paperState.photoCount > 0 ? paperState.stickerCanvases[0] : null);
}

function exportHighResWrappingPaper({ format = 'pdf', withWatermark = false }) {
  const spec = PAPER_SPECS[paperState.paperSize] || PAPER_SPECS.A4;
  showToast(`⏳ 正在渲染 300dpi 高清包装纸…`);
  setTimeout(() => {
    const hd = document.createElement('canvas');
    hd.width = spec.pxWidth; hd.height = spec.pxHeight;
    renderWrappingPaperSheet(hd, { patternId: paperState.patternId, photoCount: paperState.photoCount, stickers: paperState.stickerCanvases, sideText: paperState.sideText, density: paperState.density });
    if (withWatermark) drawPreviewWatermark(hd.getContext('2d'), hd.width, hd.height);
    const pat = WRAPPING_PATTERNS.find(p => p.id === paperState.patternId) || WRAPPING_PATTERNS[0];
    if (format === 'pdf') triggerDownload(canvasTo300DpiPdfBlob(hd, spec, 0.94), `定制包装纸_${pat.name}_${spec.id}.pdf`);
    else hd.toBlob(b => b && triggerDownload(b, `定制包装纸_${pat.name}_${spec.id}.png`), 'image/png');
    showToast('🖨️ 300dpi 包装纸导出完成！');
  }, 50);
}

function initPaperWorkshop() {
  box3DCtrl = createGiftBox3DController(document.getElementById('paperBox3DMount'));
  box3DCtrl.setRibbonTheme(paperState.ribbonId, null);

  document.querySelectorAll('#paperViewSwitch .view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      paperState.viewMode = btn.dataset.view;
      document.querySelectorAll('#paperViewSwitch .view-btn').forEach(b => b.classList.toggle('active', b === btn));
      const isBox = paperState.viewMode === 'box';
      document.getElementById('paperBox3DMount').classList.toggle('hidden', !isBox);
      document.getElementById('boxQuickBar').classList.toggle('hidden', !isBox);
      document.getElementById('paperSheetMount').classList.toggle('hidden', isBox);
    });
  });

  const shapeBtns = document.getElementById('boxShapeBtns');
  BOX_SHAPES.forEach(sh => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `mini-pill ${sh.id === paperState.boxShapeId ? 'active' : ''}`; b.textContent = sh.name;
    b.addEventListener('click', () => { paperState.boxShapeId = sh.id; shapeBtns.querySelectorAll('.mini-pill').forEach(x => x.classList.toggle('active', x === b)); box3DCtrl.setBoxShape(sh.id); });
    shapeBtns.appendChild(b);
  });

  const ribBtns = document.getElementById('boxRibbonBtns');
  RIBBON_THEMES.forEach(rb => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `mini-pill ${rb.id === paperState.ribbonId ? 'active' : ''}`; b.textContent = rb.name;
    b.addEventListener('click', () => { paperState.ribbonId = rb.id; ribBtns.querySelectorAll('.mini-pill').forEach(x => x.classList.toggle('active', x === b)); box3DCtrl.setRibbonTheme(rb.id, paperState.photoCount > 0 ? paperState.stickerCanvases[0] : null); });
    ribBtns.appendChild(b);
  });

  const patGrid = document.getElementById('patternGrid');
  WRAPPING_PATTERNS.forEach(pat => {
    const item = document.createElement('button'); item.type = 'button'; item.className = `pattern-item ${pat.id === paperState.patternId ? 'active' : ''}`;
    item.innerHTML = `<img src="${renderPatternThumbnail(pat.id)}" alt="${pat.name}" /><span>${pat.code} ${pat.name}</span>`;
    item.addEventListener('click', () => { paperState.patternId = pat.id; patGrid.querySelectorAll('.pattern-item').forEach(x => x.classList.toggle('active', x === item)); refreshWrappingPaperAll(); });
    patGrid.appendChild(item);
  });

  document.querySelectorAll('#paperPhotoCountBar button').forEach(btn => btn.addEventListener('click', () => {
    paperState.photoCount = Number(btn.dataset.count);
    document.querySelectorAll('#paperPhotoCountBar button').forEach(b => b.classList.toggle('active', b === btn));
    renderPaperAvatarSlots(); refreshWrappingPaperAll();
  }));
  document.getElementById('paperDensitySelect').addEventListener('change', (e) => { paperState.density = e.target.value; refreshWrappingPaperAll(); });
  const pShapeSel = document.getElementById('paperShapeSelect');
  STICKER_SHAPES.forEach(s => { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; pShapeSel.appendChild(o); });
  pShapeSel.addEventListener('change', () => { paperState.shapeId = pShapeSel.value; rebuildPaperStickers(); refreshWrappingPaperAll(); });
  document.getElementById('paperWhiteBorderChk').addEventListener('change', (e) => { paperState.whiteBorder = e.target.checked; rebuildPaperStickers(); refreshWrappingPaperAll(); });

  const hatGrid = document.getElementById('paperHatGrid');
  HAT_STYLES.forEach(h => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `hat-btn ${h.id === paperState.hatId ? 'active' : ''}`;
    b.innerHTML = `<em>${h.icon}</em><span>${h.name}</span>`;
    b.addEventListener('click', () => { paperState.hatId = h.id; hatGrid.querySelectorAll('.hat-btn').forEach(x => x.classList.toggle('active', x === b)); rebuildPaperStickers(); refreshWrappingPaperAll(); });
    hatGrid.appendChild(b);
  });

  document.getElementById('paperTextInput').addEventListener('input', (e) => {
    paperState.sideText = e.target.value;
    document.getElementById('paperTextCount').textContent = `${e.target.value.length}/24`;
    refreshWrappingPaperAll();
  });
  document.querySelectorAll('#paperSizeCards .size-card').forEach(c => c.addEventListener('click', () => {
    paperState.paperSize = c.dataset.size;
    document.querySelectorAll('#paperSizeCards .size-card').forEach(x => x.classList.toggle('active', x === c));
    refreshWrappingPaperAll();
  }));

  document.getElementById('downloadPaperPdfBtn').addEventListener('click', () => runWithLicenseGate(() => exportHighResWrappingPaper({ format: 'pdf' })));
  document.getElementById('downloadPaperPngBtn').addEventListener('click', () => runWithLicenseGate(() => exportHighResWrappingPaper({ format: 'png' })));
  document.getElementById('downloadPaperSampleBtn').addEventListener('click', () => exportHighResWrappingPaper({ format: 'pdf', withWatermark: true }));
  rebuildPaperStickers();
}

// ==================== 04 心意特权兑换券 ====================
function refreshCouponPreview() {
  const prev = document.getElementById('couponPreviewCanvas');
  prev.getContext('2d').drawImage(renderCouponSheetCanvas(couponState, 868, 1228), 0, 0);
}

function renderCouponItemsEditor() {
  const box = document.getElementById('couponItemsEditor');
  box.innerHTML = '';
  couponState.items.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'coupon-edit-card';
    row.innerHTML = `<div class="coupon-edit-top"><input type="text" value="${item.icon}" data-k="icon" /><input type="text" value="${item.title}" data-k="title" /><input type="text" value="${item.tag}" data-k="tag" /></div><input type="text" value="${item.desc}" data-k="desc" />`;
    row.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => { couponState.items[idx][inp.dataset.k] = inp.value; refreshCouponPreview(); }));
    box.appendChild(row);
  });
}

function initCouponWorkshop() {
  const cpRow = document.getElementById('couponPackRow');
  Object.entries(COUPON_PACKS).forEach(([k, pack]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `chip-btn ${k === couponState.packKey ? 'active' : ''}`; b.textContent = pack.name;
    b.addEventListener('click', () => {
      couponState.packKey = k; couponState.accentColor = pack.color; couponState.softBg = pack.bg;
      couponState.items = pack.items.map((it, i) => ({ ...it, no: i + 1 }));
      cpRow.querySelectorAll('.chip-btn').forEach(x => x.classList.toggle('active', x === b));
      renderCouponItemsEditor(); refreshCouponPreview();
    });
    cpRow.appendChild(b);
  });
  document.getElementById('couponTitleInput').addEventListener('input', (e) => { couponState.sheetTitle = e.target.value; refreshCouponPreview(); });
  document.getElementById('couponToInput').addEventListener('input', (e) => { couponState.toName = e.target.value; refreshCouponPreview(); });
  document.getElementById('couponFromInput').addEventListener('input', (e) => { couponState.fromName = e.target.value; refreshCouponPreview(); });

  const exportCoupons = (fmt, wm) => {
    const hd = renderCouponSheetCanvas(couponState, PAPER_SPECS.A4.pxWidth, PAPER_SPECS.A4.pxHeight);
    if (wm) drawPreviewWatermark(hd.getContext('2d'), hd.width, hd.height);
    if (fmt === 'pdf') triggerDownload(canvasTo300DpiPdfBlob(hd, PAPER_SPECS.A4, 0.94), `心意特权兑换券_${couponState.toName}.pdf`);
    else hd.toBlob(b => b && triggerDownload(b, `心意特权兑换券_${couponState.toName}.png`), 'image/png');
    showToast('🎟️ 心意特权兑换券已导出！');
  };
  document.getElementById('downloadCouponPdfBtn').addEventListener('click', () => runWithLicenseGate(() => exportCoupons('pdf', false)));
  document.getElementById('downloadCouponPngBtn').addEventListener('click', () => runWithLicenseGate(() => exportCoupons('png', false)));
  document.getElementById('downloadCouponSampleBtn').addEventListener('click', () => exportCoupons('pdf', true));
  renderCouponItemsEditor();
}

// ==================== 启动 ====================
window.addEventListener('DOMContentLoaded', () => {
  initGlobalChrome();
  initMuseWorkshop();
  initCardWorkshop();
  initPaperWorkshop();
  initCouponWorkshop();
  checkReceiverRoute();
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash || '';
  if (h.startsWith('#muse=') || h.startsWith('#card=')) checkReceiverRoute();
});

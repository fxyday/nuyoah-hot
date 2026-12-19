// ============================================================
// 《会动的生日/心意贺卡》6款深度交互模板渲染与物理引擎
// 100% 复刻原片 5 款核心模板 + 加赠爆款「星光刮刮乐盲盒卡」
// 支持在编辑器预览区 & 收礼人链接页面直接亲手玩耍！
// ============================================================

import { playChime, playCelebrationChord, playChargeTick } from './utils/audio.js';

export const CARD_TEMPLATES = [
  {
    id: 'card3d',
    name: '3D 贺卡',
    badge: '原片同款',
    hint: '预览里可直接玩：点卡片立体弹动，点气球或头像放满屏礼花 ✨',
    fields: ['photo', 'cutout', 'age', 'shortTag', 'from']
  },
  {
    id: 'starwish',
    name: '星星许愿',
    badge: '超火互动',
    hint: '预览里可直接玩：长按小人帽尖的星星许愿，再亲手把夜空星星连成星座 ⭐',
    fields: ['to', 'endingLine', 'from']
  },
  {
    id: 'puppy',
    name: '小狗送礼物',
    badge: '治愈萌宠',
    hint: '预览里可直接玩：轻轻点击或往上推卡片，展开小狗藏着的心意信 🐶',
    fields: ['to', 'longMessage', 'from']
  },
  {
    id: 'confetti',
    name: '星星彩带',
    badge: '满屏惊喜',
    hint: '预览里可直接玩：点卡片推开两扇小门，瞬间从中间洒出满屏星星彩带 🎀',
    fields: ['photo', 'to', 'shortTag', 'longMessage', 'photoCaption', 'wishesList', 'from']
  },
  {
    id: 'starbook',
    name: '星空手账书',
    badge: '拨星风铃',
    hint: '预览里可直接玩：点书册翻开拍立得手账，手指划过能亲手拨动风铃星星 📖',
    fields: ['photo', 'photoCaption', 'longMessage', 'shortTag', 'from']
  },
  {
    id: 'scratch',
    name: '惊喜刮刮乐',
    badge: '小红书爆款',
    hint: '预览里可直接玩：按住鼠标或手指亲自刮开银色星光涂层，揭晓隐藏大奖 🎰',
    fields: ['to', 'endingLine', 'longMessage', 'from']
  }
];

export const CARD_THEMES = [
  { id: 'blue', name: '清爽海盐蓝', primary: '#4D7CFE', soft: '#E8F0FE', accent: '#74C0FC', cardBg: '#DCEBFA' },
  { id: 'pink', name: '甜心樱花粉', primary: '#FF6B8B', soft: '#FFF0F5', accent: '#FFA8C2', cardBg: '#FFE3EC' },
  { id: 'mint', name: '奶油薄荷绿', primary: '#38B28B', soft: '#EBFBEE', accent: '#7CE0C3', cardBg: '#D8F5E8' },
  { id: 'gold', name: '暖阳香槟金', primary: '#E68A2E', soft: '#FFF9EB', accent: '#FFD166', cardBg: '#FCECC9' }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 舞台级粒子礼花喷射器（挂载在卡片舞台 overlay canvas 上）
 */
export function burstStageConfetti(stageEl, mode = 'stars') {
  if (!stageEl) return;
  let cvs = stageEl.querySelector('.card-fx-canvas');
  if (!cvs) {
    cvs = document.createElement('canvas');
    cvs.className = 'card-fx-canvas';
    stageEl.appendChild(cvs);
  }
  const rect = stageEl.getBoundingClientRect();
  cvs.width = Math.max(320, rect.width);
  cvs.height = Math.max(320, rect.height);
  const ctx = cvs.getContext('2d');

  const colors = ['#FF6B8B', '#FFD166', '#74C0FC', '#7CE0C3', '#C084FC', '#FFA8A8', '#FFE066'];
  const particles = [];
  const count = mode === 'gentle' ? 45 : 88;
  for (let i = 0; i < count; i++) {
    const angle = (Math.random() * Math.PI * 2);
    const speed = 3 + Math.random() * 9;
    particles.push({
      x: cvs.width * 0.5 + (Math.random() - 0.5) * 40,
      y: cvs.height * 0.5 + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: 6 + Math.random() * 9,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[i % colors.length],
      isStar: i % 2 === 0,
      alpha: 1
    });
  }

  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    let alive = 0;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.rot += p.vrot;
      if (frame > 42) p.alpha -= 0.024;
      if (p.alpha <= 0) continue;
      alive++;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isStar) {
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? p.size : p.size * 0.45;
          const a = (k * Math.PI) / 5;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
      }
      ctx.restore();
    }
    if (alive > 0 && frame < 120) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
    }
  }
  requestAnimationFrame(tick);
}

/**
 * 渲染当前选中的动态贺卡到指定容器，并绑定全部真实交互事件
 * @param {HTMLElement} container
 * @param {Object} state 贺卡数据状态
 * @returns {Function} cleanup 销毁定时器与事件的函数
 */
export function mountInteractiveCard(container, state) {
  if (!container) return () => {};
  container.innerHTML = '';

  const theme = CARD_THEMES.find(t => t.id === state.themeId) || CARD_THEMES[0];
  const stage = document.createElement('div');
  stage.className = `icard-stage icard-tpl-${state.templateId}`;
  stage.style.setProperty('--c-primary', theme.primary);
  stage.style.setProperty('--c-soft', theme.soft);
  stage.style.setProperty('--c-accent', theme.accent);
  stage.style.setProperty('--c-card-bg', theme.cardBg);
  container.appendChild(stage);

  let cleanupFn = () => {};

  if (state.templateId === 'card3d') {
    cleanupFn = render3DBirthdayCard(stage, state, theme);
  } else if (state.templateId === 'starwish') {
    cleanupFn = renderStarWishCard(stage, state);
  } else if (state.templateId === 'puppy') {
    cleanupFn = renderPuppyGiftCard(stage, state);
  } else if (state.templateId === 'confetti') {
    cleanupFn = renderConfettiDoorsCard(stage, state);
  } else if (state.templateId === 'starbook') {
    cleanupFn = renderStarryBookCard(stage, state);
  } else if (state.templateId === 'scratch') {
    cleanupFn = renderScratchSurpriseCard(stage, state);
  }

  return cleanupFn;
}

// ============================================================================
// 模板 1：3D 立体贺卡（格纹折纸立体框 + 立体大年龄数字 + 白边人像贴纸 + 气球小狗 + 字母剪贴）
// ============================================================================
function render3DBirthdayCard(stage, state) {
  const ageStr = String(state.age || '20').slice(0, 4);
  const tagWords = (state.shortTag || 'HAPPY BIRTHDAY').toUpperCase().trim().split(/\s+/);
  const row1 = (tagWords[0] || 'HAPPY').slice(0, 8).split('');
  const row2 = (tagWords.slice(1).join('') || 'BIRTHDAY').slice(0, 10).split('');

  const photoSrc = state.cutoutPhotoUrl || state.rawPhotoUrl || '';

  stage.innerHTML = `
    <div class="c3d-scene" title="点击卡片弹跳庆祝！">
      <div class="c3d-card" id="c3dCardBox">
        <div class="c3d-gingham-bg"></div>
        <div class="c3d-inner-shadow"></div>

        <!-- 银蓝气球小狗装饰 -->
        <div class="c3d-balloon-dog c3d-dog-top" data-pop="1">🐩</div>
        <div class="c3d-sparkle c3d-sp-1">✦</div>
        <div class="c3d-sparkle c3d-sp-2">✦</div>
        <div class="c3d-sparkle c3d-sp-3">★</div>

        <!-- 立体超大数字 + 居中抠图白边人像贴纸 -->
        <div class="c3d-hero-wrap">
          <div class="c3d-big-age" data-age="${esc(ageStr)}">${esc(ageStr)}</div>
          <div class="c3d-portrait-wrap" data-pop="1">
            ${photoSrc ? `<img src="${photoSrc}" class="c3d-portrait-img" alt="主角贴纸" />` : ''}
          </div>
        </div>

        <!-- 底部剪贴报立体字母块 -->
        <div class="c3d-ransom-wrap">
          <div class="c3d-ransom-row">
            ${row1.map((ch, idx) => `<span class="c3d-letter" style="--rot:${(idx % 2 === 0 ? -5 : 5)}deg">${esc(ch)}</span>`).join('')}
          </div>
          <div class="c3d-ransom-row">
            ${row2.map((ch, idx) => `<span class="c3d-letter c3d-letter-alt" style="--rot:${(idx % 2 === 0 ? 4 : -4)}deg">${esc(ch)}</span>`).join('')}
          </div>
          <div class="c3d-from-tag">from ${esc(state.from || 'xiaoma')}</div>
        </div>
      </div>
      <div class="icard-play-tip">✨ 点击卡片或头像触发立体弹跳与礼花</div>
    </div>
  `;

  const cardEl = stage.querySelector('#c3dCardBox');
  const onMove = (e) => {
    const rect = stage.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
    cardEl.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 11}deg) translateZ(8px)`;
  };
  const onLeave = () => {
    cardEl.style.transform = 'rotateY(-6deg) rotateX(4deg)';
  };
  const onClick = () => {
    cardEl.classList.remove('c3d-pop-anim');
    void cardEl.offsetWidth;
    cardEl.classList.add('c3d-pop-anim');
    playCelebrationChord();
    burstStageConfetti(stage, 'stars');
  };

  stage.addEventListener('mousemove', onMove);
  stage.addEventListener('mouseleave', onLeave);
  stage.addEventListener('click', onClick);

  return () => {
    stage.removeEventListener('mousemove', onMove);
    stage.removeEventListener('mouseleave', onLeave);
    stage.removeEventListener('click', onClick);
  };
}

// ============================================================================
// 模板 2：星星许愿（原片同款：长按蓝帽小人帽尖星星蓄力 -> 夜空连线 7 颗星 -> 愿望成真）
// ============================================================================
function renderStarWishCard(stage, state) {
  stage.innerHTML = `
    <div class="sw-wrapper sw-phase-day" id="swWrap">
      <canvas class="sw-sky-canvas" id="swCanvas"></canvas>

      <div class="sw-header">
        <div class="sw-to">给 ${esc(state.to || 'xiaoma')}</div>
        <div class="sw-title" id="swTitle">按住她帽尖的星星，许个愿</div>
        <div class="sw-sub" id="swSub">按住，别急着松手</div>
      </div>

      <!-- 最终浮现的定制愿望金句 -->
      <div class="sw-finale" id="swFinale">
        <div class="sw-finale-quote">“${esc(state.endingLine || '许的愿，星星都记下了')}”</div>
        <div class="sw-finale-from">—— ${esc(state.from || 'xiaoma')}</div>
        <button type="button" class="sw-replay-btn" id="swReplayBtn">✨ 再许一次愿</button>
      </div>

      <!-- 右下角治愈系蓝帽小人 SVG -->
      <div class="sw-character">
        <svg viewBox="0 0 180 210" class="sw-elf-svg">
          <!-- 蓝色巫师尖顶披风帽 -->
          <path d="M35 196 C32 125, 58 64, 118 32 C108 62, 128 96, 138 196 Z" fill="#1D4ED8"/>
          <!-- 小脸蛋 -->
          <circle cx="84" cy="136" r="26" fill="#FFFFFF"/>
          <!-- 眼睛与粉腮红 -->
          <ellipse cx="75" cy="135" rx="2.6" ry="4.2" fill="#1E293B"/>
          <ellipse cx="94" cy="135" rx="2.6" ry="4.2" fill="#1E293B"/>
          <circle cx="67" cy="143" r="5" fill="#FDA4AF" opacity="0.7"/>
          <circle cx="101" cy="143" r="5" fill="#FDA4AF" opacity="0.7"/>
          <!-- 帽尖可长按的发光星星靶点 -->
          <g class="sw-hat-star-group" id="swHatStar" style="cursor:pointer">
            <circle cx="121" cy="30" r="24" fill="rgba(255,224,102,0.22)" class="sw-pulse-ring"/>
            <polygon points="121,11 126,23 139,24 129,33 132,46 121,39 110,46 113,33 103,24 116,23"
              fill="#FFFDF7" stroke="#2563EB" stroke-width="2.5" stroke-linejoin="round"/>
          </g>
        </svg>
        <!-- 长按蓄力光环 -->
        <div class="sw-charge-bar" id="swChargeBar"><div class="sw-charge-fill" id="swChargeFill"></div></div>
      </div>

      <svg class="sw-ground" viewBox="0 0 400 28" preserveAspectRatio="none">
        <path d="M0 16 Q 90 8, 200 15 T 400 13 L 400 28 L 0 28 Z" fill="rgba(120,165,220,0.28)"/>
      </svg>
    </div>
  `;

  const wrap = stage.querySelector('#swWrap');
  const titleEl = stage.querySelector('#swTitle');
  const subEl = stage.querySelector('#swSub');
  const hatStar = stage.querySelector('#swHatStar');
  const chargeBar = stage.querySelector('#swChargeBar');
  const chargeFill = stage.querySelector('#swChargeFill');
  const finaleEl = stage.querySelector('#swFinale');
  const replayBtn = stage.querySelector('#swReplayBtn');
  const cvs = stage.querySelector('#swCanvas');
  const ctx = cvs.getContext('2d');

  let phase = 'hold'; // 'hold' | 'connect' | 'done'
  let holding = false;
  let holdProgress = 0; // 0..1
  let holdTimer = null;
  let animId = null;
  let draggingConnect = false;

  // 星座 7 颗星归一化坐标 (组成漂亮的心形许愿星座)
  const starNodes = [
    { nx: 0.50, ny: 0.34 },
    { nx: 0.37, ny: 0.27 },
    { nx: 0.28, ny: 0.38 },
    { nx: 0.36, ny: 0.52 },
    { nx: 0.50, ny: 0.63 },
    { nx: 0.64, ny: 0.52 },
    { nx: 0.72, ny: 0.38 },
    { nx: 0.63, ny: 0.27 }
  ];
  let connectedCount = 0;

  // 背景闪烁微星
  const bgTwinkles = Array.from({ length: 36 }, (_, i) => ({
    nx: ((i * 73) % 96 + 2) / 100,
    ny: ((i * 41) % 76 + 4) / 100,
    r: (i % 3) * 0.7 + 1,
    spd: 0.02 + (i % 5) * 0.01,
    ph: i
  }));

  function resizeCvs() {
    const r = wrap.getBoundingClientRect();
    cvs.width = Math.max(300, r.width);
    cvs.height = Math.max(300, r.height);
  }
  resizeCvs();

  function enterConnectPhase() {
    phase = 'connect';
    holding = false;
    chargeBar.classList.remove('visible');
    wrap.classList.remove('sw-phase-day');
    wrap.classList.add('sw-phase-night');
    connectedCount = 1; // 第一颗星已点亮作为起点
    titleEl.textContent = '顺着最亮的那颗，把星星连起来';
    subEl.textContent = '点一下下一颗星，或者一路划过去 ✨';
    playChime(2);
  }

  function enterDonePhase() {
    phase = 'done';
    titleEl.textContent = '星光已为你点亮 ✨';
    subEl.textContent = '';
    finaleEl.classList.add('visible');
    playCelebrationChord();
    burstStageConfetti(stage, 'stars');
  }

  function resetAll() {
    phase = 'hold';
    holding = false;
    holdProgress = 0;
    connectedCount = 0;
    chargeFill.style.width = '0%';
    chargeBar.classList.remove('visible');
    finaleEl.classList.remove('visible');
    wrap.classList.add('sw-phase-day');
    wrap.classList.remove('sw-phase-night');
    titleEl.textContent = '按住她帽尖的星星，许个愿';
    subEl.textContent = '按住，别急着松手';
  }

  const startHold = (e) => {
    if (phase !== 'hold') return;
    e.preventDefault();
    holding = true;
    chargeBar.classList.add('visible');
    titleEl.textContent = '想好愿望了吗……';
    subEl.textContent = '别松手，星光正在汇聚';
    if (holdTimer) clearInterval(holdTimer);
    let tickCount = 0;
    holdTimer = setInterval(() => {
      if (!holding) return;
      holdProgress = Math.min(1, holdProgress + 0.06);
      chargeFill.style.width = `${Math.round(holdProgress * 100)}%`;
      tickCount++;
      if (tickCount % 3 === 0) playChargeTick(holdProgress);
      if (holdProgress >= 1) {
        clearInterval(holdTimer);
        enterConnectPhase();
      }
    }, 85);
  };

  const endHold = () => {
    if (phase !== 'hold' || !holding) return;
    holding = false;
    if (holdTimer) clearInterval(holdTimer);
    if (holdProgress < 1) {
      holdProgress = Math.max(0, holdProgress - 0.25);
      chargeFill.style.width = `${Math.round(holdProgress * 100)}%`;
      titleEl.textContent = '按住她帽尖的星星，许个愿';
      subEl.textContent = '再按久一点点就成功啦～';
    }
  };

  const checkStarHit = (clientX, clientY) => {
    if (phase !== 'connect') return;
    const rect = cvs.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const nextIdx = connectedCount;
    if (nextIdx >= starNodes.length) return;
    const target = starNodes[nextIdx];
    const tx = target.nx * cvs.width;
    const ty = target.ny * cvs.height;
    const dist = Math.hypot(x - tx, y - ty);
    if (dist < 36) {
      connectedCount++;
      playChime(connectedCount);
      if (connectedCount >= starNodes.length) {
        setTimeout(enterDonePhase, 260);
      }
    }
  };

  const onPointerDown = (e) => {
    if (phase === 'connect') {
      draggingConnect = true;
      const pt = e.touches ? e.touches[0] : e;
      checkStarHit(pt.clientX, pt.clientY);
    }
  };
  const onPointerMove = (e) => {
    if (phase === 'connect' && (draggingConnect || e.touches)) {
      const pt = e.touches ? e.touches[0] : e;
      checkStarHit(pt.clientX, pt.clientY);
    }
  };
  const onPointerUp = () => {
    draggingConnect = false;
    endHold();
  };

  hatStar.addEventListener('mousedown', startHold);
  hatStar.addEventListener('touchstart', startHold, { passive: false });
  window.addEventListener('mouseup', onPointerUp);
  window.addEventListener('touchend', onPointerUp);

  cvs.addEventListener('mousedown', onPointerDown);
  cvs.addEventListener('mousemove', onPointerMove);
  cvs.addEventListener('touchstart', onPointerDown, { passive: true });
  cvs.addEventListener('touchmove', onPointerMove, { passive: true });
  replayBtn.addEventListener('click', resetAll);

  let t = 0;
  function drawLoop() {
    t += 0.04;
    if (cvs.width !== wrap.clientWidth && wrap.clientWidth > 0) resizeCvs();
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    if (phase === 'connect' || phase === 'done') {
      // 夜空背景繁星闪烁
      for (const b of bgTwinkles) {
        const a = 0.25 + 0.55 * Math.abs(Math.sin(t * b.spd * 20 + b.ph));
        ctx.fillStyle = `rgba(255, 250, 220, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(b.nx * cvs.width, b.ny * cvs.height, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 已连成的发光星座线
      if (connectedCount > 1) {
        ctx.save();
        ctx.strokeStyle = '#FFF3B0';
        ctx.shadowColor = '#FFD166';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < connectedCount; i++) {
          const px = starNodes[i].nx * cvs.width;
          const py = starNodes[i].ny * cvs.height;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        if (phase === 'done') {
          ctx.lineTo(starNodes[0].nx * cvs.width, starNodes[0].ny * cvs.height);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 绘制星座节点星
      starNodes.forEach((node, idx) => {
        const px = node.nx * cvs.width;
        const py = node.ny * cvs.height;
        const isLit = idx < connectedCount;
        const isNext = idx === connectedCount && phase === 'connect';

        if (isNext) {
          // 下一颗引导呼吸光环
          const pulseR = 16 + Math.sin(t * 2.4) * 5;
          ctx.strokeStyle = 'rgba(255, 243, 176, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, pulseR, 0, Math.PI * 2);
          ctx.stroke();
        }

        drawCanvasStar(
          ctx,
          px,
          py,
          isLit ? 12 : (isNext ? 13 : 8),
          isLit ? '#FFE066' : (isNext ? '#FFFFFF' : 'rgba(255,255,255,0.38)')
        );
      });
    }

    animId = requestAnimationFrame(drawLoop);
  }
  animId = requestAnimationFrame(drawLoop);

  return () => {
    if (holdTimer) clearInterval(holdTimer);
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('mouseup', onPointerUp);
    window.removeEventListener('touchend', onPointerUp);
  };
}

function drawCanvasStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// 模板 3：小狗送礼物（原片同款：戴派对帽可爱垂耳小狗趴在双折卡上，点击/上推展开信纸）
// ============================================================================
function renderPuppyGiftCard(stage, state) {
  stage.innerHTML = `
    <div class="pup-scene" id="pupScene">
      <div class="pup-hearts" id="pupHearts"></div>

      <!-- 戴条纹派对帽的史努比风可爱小狗 SVG -->
      <div class="pup-dog-wrap">
        <svg viewBox="0 0 220 140" class="pup-svg">
          <!-- 彩色条纹派对帽 -->
          <polygon points="74,10 56,58 98,50" fill="#FFE066" stroke="#3A3335" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M65 34 L91 29 M60 47 L95 41" stroke="#FF8FAB" stroke-width="5"/>
          <!-- 小狗头部与黑色垂耳 -->
          <path d="M66 64 C64 38, 128 32, 156 58 C174 64, 178 90, 150 96 C132 100, 118 118, 80 112 Z"
            fill="#FFFDF9" stroke="#3A3335" stroke-width="2.6"/>
          <!-- 黑垂耳 -->
          <ellipse cx="74" cy="84" rx="15" ry="26" transform="rotate(14 74 84)" fill="#2F2D2E"/>
          <!-- 眯眯笑眼、黑鼻头与粉舌头 -->
          <path d="M116 64 Q122 57 128 64" fill="none" stroke="#2F2D2E" stroke-width="2.8" stroke-linecap="round"/>
          <ellipse cx="166" cy="72" rx="7" ry="5.5" fill="#2F2D2E"/>
          <path d="M134 94 Q142 108 148 95 Z" fill="#FF8FAB" stroke="#3A3335" stroke-width="1.8"/>
        </svg>
      </div>

      <!-- 双折卡片本体 -->
      <div class="pup-card" id="pupCard">
        <!-- 扒在卡片边缘的两只小狗爪 -->
        <div class="pup-paws">
          <span class="pup-paw">🐾</span>
          <span class="pup-paw">🐾</span>
        </div>

        <div class="pup-card-upper">
          <div class="pup-to-line">To ${esc(state.to || 'xiaoma')} 💌</div>
          <div class="pup-open-hint" id="pupHint">轻轻点一下或往上推，拆开小狗的信 ▲</div>
        </div>

        <!-- 展开后露出的内页走心祝福语 -->
        <div class="pup-card-inside" id="pupInside">
          <div class="pup-msg-text">${esc(state.longMessage || '祝你天天开心，万事胜意！')}</div>
          <div class="pup-from-line">—— ${esc(state.from || 'xiaoma')}</div>
        </div>

        <!-- 下折封面：三只手绘气球 -->
        <div class="pup-card-lower">
          <svg viewBox="0 0 140 96" class="pup-balloons-svg">
            <line x1="42" y1="48" x2="68" y2="88" stroke="#555" stroke-width="1.5"/>
            <line x1="70" y1="42" x2="70" y2="88" stroke="#555" stroke-width="1.5"/>
            <line x1="98" y1="48" x2="72" y2="88" stroke="#555" stroke-width="1.5"/>
            <ellipse cx="42" cy="34" rx="15" ry="18" fill="#FF8FAB" stroke="#444" stroke-width="1.6"/>
            <ellipse cx="70" cy="26" rx="15" ry="18" fill="#FFE066" stroke="#444" stroke-width="1.6"/>
            <ellipse cx="98" cy="34" rx="15" ry="18" fill="#74C0FC" stroke="#444" stroke-width="1.6"/>
          </svg>
        </div>
      </div>
    </div>
  `;

  const card = stage.querySelector('#pupCard');
  const hint = stage.querySelector('#pupHint');
  const scene = stage.querySelector('#pupScene');
  let opened = false;
  let startY = null;

  const toggleCard = () => {
    opened = !opened;
    card.classList.toggle('is-open', opened);
    scene.classList.toggle('dog-happy', opened);
    hint.textContent = opened ? '点一下可以合上信纸 ▼' : '轻轻点一下或往上推，拆开小狗的信 ▲';
    if (opened) {
      playCelebrationChord();
      burstStageConfetti(stage, 'gentle');
    } else {
      playChime(0);
    }
  };

  card.addEventListener('click', toggleCard);
  card.addEventListener('touchstart', (e) => { startY = e.touches[0].clientY; }, { passive: true });
  card.addEventListener('touchend', (e) => {
    if (startY !== null) {
      const dy = e.changedTouches[0].clientY - startY;
      if (dy < -25 && !opened) toggleCard();
      else if (dy > 25 && opened) toggleCard();
      startY = null;
    }
  });

  return () => {};
}

// ============================================================================
// 模板 4：星星彩带三折卡（原片同款：粉色手账三折对开门，点击开门满屏喷洒星星彩带）
// ============================================================================
function renderConfettiDoorsCard(stage, state) {
  const wishes = Array.isArray(state.wishesList) && state.wishesList.length >= 3
    ? state.wishesList
    : ['吃不胖、睡得香，烦恼清零', '喜欢的东西都能轻松拥有', '每天都有微小的快乐发生'];
  const photoSrc = state.rawPhotoUrl || state.cutoutPhotoUrl || '';

  stage.innerHTML = `
    <div class="cf-scene">
      <div class="cf-trifold" id="cfTrifold">
        <!-- 中间主折页（门打开后展示） -->
        <div class="cf-center-page">
          <div class="cf-scallop-top"></div>
          <div class="cf-dear">Dear ${esc(state.to || 'xiaoma')},</div>
          <div class="cf-big-star-wrap">
            <svg viewBox="0 0 180 175" class="cf-star-svg">
              <polygon points="90,8 114,60 170,66 128,104 139,160 90,132 41,160 52,104 10,66 66,60"
                fill="#FFD6E4" stroke="#FF8FAB" stroke-width="3.5" stroke-dasharray="6 3" stroke-linejoin="round"/>
            </svg>
            <div class="cf-star-label">${esc(state.shortTag || 'Happy Birthday')}</div>
          </div>
          <div class="cf-center-msg">${esc(state.longMessage || 'Happy birthday, happy every day!')}</div>
          <div class="cf-center-from">— ${esc(state.from || 'xiaoma')}</div>
          <div class="cf-scallop-bottom"></div>
        </div>

        <!-- 左折门：外侧信封封皮 / 内侧 make a wish 清单 + 纪念入场券 -->
        <div class="cf-wing cf-wing-left">
          <div class="cf-wing-front">
            <div class="cf-door-seal">🎀 点我开门</div>
          </div>
          <div class="cf-wing-inner">
            <div class="cf-wish-head">make a wish</div>
            <div class="cf-wish-sub">✦ 许个愿吧 ✦</div>
            <ol class="cf-wish-list">
              <li><span>1</span> ${esc(wishes[0])}</li>
              <li><span>2</span> ${esc(wishes[1])}</li>
              <li><span>3</span> ${esc(wishes[2])}</li>
            </ol>
            <div class="cf-ticket">
              <div class="cf-ticket-small">✦ ADMIT ONE ✦</div>
              <div class="cf-ticket-main">奔赴崭新又快乐的一年</div>
            </div>
          </div>
        </div>

        <!-- 右折门：外侧封皮 / 内侧三角彩旗 + 拍立得照片贴纸 -->
        <div class="cf-wing cf-wing-right">
          <div class="cf-wing-front">
            <div class="cf-door-pattern">✦ ✦ ✦</div>
          </div>
          <div class="cf-wing-inner">
            <div class="cf-bunting">🚩🎏🚩🎏🚩</div>
            <div class="cf-note-tiny">P.S. cake first,<br/>wishes second ✦</div>
            <div class="cf-polaroid">
              <div class="cf-tape"></div>
              <div class="cf-polaroid-img-box">
                ${photoSrc ? `<img src="${photoSrc}" alt="拍立得" />` : '<div class="cf-ph">📸</div>'}
              </div>
              <div class="cf-polaroid-cap">${esc(state.photoCaption || 'Best friend')}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="icard-play-tip" id="cfTip">🎀 点击卡片推开两扇小门，洒出满屏星星彩带</div>
    </div>
  `;

  const trifold = stage.querySelector('#cfTrifold');
  const tip = stage.querySelector('#cfTip');
  // 编辑器里默认1秒后自动优雅打开一次方便看排版，点击可随时合上/再开门喷彩带！
  let isOpen = true;
  trifold.classList.add('is-open');

  const toggleDoors = () => {
    isOpen = !isOpen;
    trifold.classList.toggle('is-open', isOpen);
    if (isOpen) {
      playCelebrationChord();
      burstStageConfetti(stage, 'stars');
      tip.textContent = '✨ 已打开！再次点击可合上重新体验开门喷彩带';
    } else {
      playChime(1);
      tip.textContent = '🎀 点击推开两扇门，准备迎接星星彩带雨！';
    }
  };

  trifold.addEventListener('click', toggleDoors);
  return () => trifold.removeEventListener('click', toggleDoors);
}

// ============================================================================
// 模板 5：星空拍立得手账书（原片同款：翻页书册 + 拍立得 + 手指划过拨动风铃小星星）
// ============================================================================
function renderStarryBookCard(stage, state) {
  const photoSrc = state.rawPhotoUrl || state.cutoutPhotoUrl || '';
  const lines = String(state.longMessage || 'Happy birthday\nHappy every day')
    .split(/\n/)
    .filter(Boolean);

  // 8 颗悬挂在书页上的可拨动风铃星星
  const hangingStars = [
    { page: 'left', left: '14%', top: '12%', len: 36 },
    { page: 'left', left: '80%', top: '10%', len: 48 },
    { page: 'left', left: '18%', top: '76%', len: 24 },
    { page: 'left', left: '78%', top: '78%', len: 28 },
    { page: 'right', left: '15%', top: '12%', len: 44 },
    { page: 'right', left: '82%', top: '14%', len: 52 },
    { page: 'right', left: '20%', top: '76%', len: 26 },
    { page: 'right', left: '84%', top: '74%', len: 30 }
  ];

  stage.innerHTML = `
    <div class="sb-scene">
      <div class="sb-book is-open" id="sbBook">
        <!-- 合上时的星空封面 -->
        <div class="sb-cover" id="sbCover">
          <div class="sb-cover-stars">✦ ★ ✦</div>
          <div class="sb-cover-title">${esc(state.shortTag || 'STARRY BOOK')}</div>
          <div class="sb-cover-sub">点此翻开专属星空手账 📖</div>
        </div>

        <!-- 左书页：HAPPY 吊牌 + 拍立得照片 + 照片下一句寄语 -->
        <div class="sb-page sb-page-left">
          <div class="sb-garland">
            ${'HAPPY'.split('').map(c => `<span>${c}</span>`).join('')}
          </div>
          <div class="sb-polaroid">
            <div class="sb-tape"></div>
            <div class="sb-photo-frame">
              ${photoSrc ? `<img src="${photoSrc}" alt="纪念照片" />` : ''}
            </div>
            <div class="sb-photo-caption">${esc(state.photoCaption || 'To 小明，十八岁快乐')}</div>
          </div>
          ${hangingStars.filter(s => s.page === 'left').map((s, idx) => `
            <div class="sb-pendulum" data-star="${idx}" style="left:${s.left};top:${s.top};--line-h:${s.len}px">
              <div class="sb-thread"></div>
              <div class="sb-star">★</div>
            </div>
          `).join('')}
        </div>

        <!-- 右书页：BIRTHDAY 吊牌 + 多行祝福诗 + 署名 -->
        <div class="sb-page sb-page-right">
          <div class="sb-garland">
            ${'BIRTHDAY'.split('').map(c => `<span>${c}</span>`).join('')}
          </div>
          <div class="sb-poem">
            ${lines.map(l => `<p>${esc(l)}</p>`).join('')}
            <div class="sb-sign">— ${esc(state.from || 'xiaoma')}</div>
          </div>
          ${hangingStars.filter(s => s.page === 'right').map((s, idx) => `
            <div class="sb-pendulum" data-star="${idx + 4}" style="left:${s.left};top:${s.top};--line-h:${s.len}px">
              <div class="sb-thread"></div>
              <div class="sb-star">★</div>
            </div>
          `).join('')}
        </div>

        <div class="sb-ribbon"></div>
      </div>

      <button type="button" class="sb-toggle-btn" id="sbToggleBtn">合上手账</button>
      <div class="icard-play-tip">✨ 点按钮可翻开/合上，手指或鼠标划过小星星能拨出风铃声</div>
    </div>
  `;

  const book = stage.querySelector('#sbBook');
  const cover = stage.querySelector('#sbCover');
  const toggleBtn = stage.querySelector('#sbToggleBtn');
  const pendulums = Array.from(stage.querySelectorAll('.sb-pendulum'));

  let isOpen = true;
  const setOpen = (val) => {
    isOpen = val;
    book.classList.toggle('is-open', isOpen);
    toggleBtn.textContent = isOpen ? '合上手账' : '翻开手账 📖';
    playChime(isOpen ? 4 : 1);
  };

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });
  cover.addEventListener('click', () => {
    if (!isOpen) setOpen(true);
  });

  // 真实单摆物理模拟拨动星星
  const swingStates = pendulums.map(() => ({ angle: 0, vel: 0, cooldown: 0 }));
  const triggerSwing = (idx, dir = 1) => {
    const st = swingStates[idx];
    if (!st || Date.now() - st.cooldown < 180) return;
    st.cooldown = Date.now();
    st.vel += dir * (8 + Math.random() * 5);
    playChime(idx);
  };

  pendulums.forEach((el, idx) => {
    el.addEventListener('mouseenter', () => triggerSwing(idx, Math.random() > 0.5 ? 1 : -1));
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSwing(idx, 1.3);
    });
  });

  const onTouchMove = (e) => {
    const t = e.touches[0];
    if (!t) return;
    pendulums.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (Math.hypot(t.clientX - cx, t.clientY - cy) < 34) {
        triggerSwing(idx, t.clientX >= cx ? -1 : 1);
      }
    });
  };
  stage.addEventListener('touchmove', onTouchMove, { passive: true });

  let rafId = null;
  function physicsStep() {
    swingStates.forEach((st, idx) => {
      if (Math.abs(st.angle) > 0.05 || Math.abs(st.vel) > 0.05) {
        // 单摆回复力 -k * sin(theta) + 阻尼
        const acc = -0.085 * st.angle;
        st.vel = (st.vel + acc) * 0.94;
        st.angle += st.vel;
        pendulums[idx].style.transform = `rotate(${st.angle.toFixed(2)}deg)`;
      }
    });
    rafId = requestAnimationFrame(physicsStep);
  }
  rafId = requestAnimationFrame(physicsStep);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    stage.removeEventListener('touchmove', onTouchMove);
  };
}

// ============================================================================
// 模板 6（加赠爆款）：惊喜刮刮乐特权盲盒卡（手指刮开银色星光涂层揭晓大奖）
// ============================================================================
function renderScratchSurpriseCard(stage, state) {
  stage.innerHTML = `
    <div class="sc-scene">
      <div class="sc-card">
        <div class="sc-badge">🎁 专属幸运刮刮乐</div>
        <div class="sc-title">To ${esc(state.to || '我最在乎的人')}</div>
        <div class="sc-desc">用手指或鼠标刮开下方星光涂层，领取你的专属特权 ✨</div>

        <div class="sc-prize-box" id="scPrizeBox">
          <div class="sc-prize-inner">
            <div class="sc-prize-headline">🎉 ${esc(state.endingLine || '恭喜解锁：心愿无条件兑现一次！')}</div>
            <div class="sc-prize-detail">${esc(state.longMessage || '截图发给我即可随时兑换，永久有效！')}</div>
          </div>
          <canvas class="sc-foil-canvas" id="scFoilCanvas"></canvas>
        </div>

        <div class="sc-footer">
          <span>发卡人：${esc(state.from || 'xiaoma')}</span>
          <button type="button" class="sc-reset-btn" id="scResetBtn">🔄 重新盖上涂层</button>
        </div>
      </div>
    </div>
  `;

  const box = stage.querySelector('#scPrizeBox');
  const cvs = stage.querySelector('#scFoilCanvas');
  const resetBtn = stage.querySelector('#scResetBtn');
  const ctx = cvs.getContext('2d', { willReadFrequently: true });

  let drawing = false;
  let revealed = false;

  function fillFoil() {
    revealed = false;
    cvs.style.opacity = '1';
    cvs.style.pointerEvents = 'auto';
    const r = box.getBoundingClientRect();
    cvs.width = Math.max(260, Math.round(r.width || 320));
    cvs.height = Math.max(150, Math.round(r.height || 175));

    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, cvs.width, cvs.height);
    g.addColorStop(0, '#D8DEE9');
    g.addColorStop(0.5, '#BCC6D6');
    g.addColorStop(1, '#E5E9F0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    // 闪粉颗粒与提示文字
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc((i * 67) % cvs.width, (i * 43) % cvs.height, (i % 3) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4C566A';
    ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ 按住这里左右刮一刮 ✨', cvs.width / 2, cvs.height / 2 + 6);
  }

  setTimeout(fillFoil, 30);

  function scratchAt(clientX, clientY) {
    if (revealed) return;
    const r = cvs.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  function checkClearedRatio() {
    if (revealed) return;
    const data = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
    let clear = 0;
    const total = data.length / 16;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 128) clear++;
    }
    if (clear / total > 0.45) {
      revealed = true;
      cvs.style.transition = 'opacity 0.45s ease';
      cvs.style.opacity = '0';
      cvs.style.pointerEvents = 'none';
      playCelebrationChord();
      burstStageConfetti(stage, 'stars');
    }
  }

  const onDown = (e) => {
    drawing = true;
    const pt = e.touches ? e.touches[0] : e;
    scratchAt(pt.clientX, pt.clientY);
  };
  const onMove = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const pt = e.touches ? e.touches[0] : e;
    scratchAt(pt.clientX, pt.clientY);
  };
  const onUp = () => {
    if (!drawing) return;
    drawing = false;
    checkClearedRatio();
  };

  cvs.addEventListener('mousedown', onDown);
  cvs.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  cvs.addEventListener('touchstart', onDown, { passive: false });
  cvs.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onUp);
  resetBtn.addEventListener('click', fillFoil);

  return () => {
    window.removeEventListener('mouseup', onUp);
    window.removeEventListener('touchend', onUp);
  };
}

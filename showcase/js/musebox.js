// ============================================================
// MUSE BOX · 拾光奶油盲盒屋
// 真实 60fps 弹簧阻尼物理 + 动态桌面投影 + 真实高光材质渲染引擎
// 6 款女生最爱的私人纪念物品 + 奶油丝带盲盒三段式开箱剧场 + 300dpi 实体图纸导出
// ============================================================

import { playCelebrationChord, playChime } from './utils/audio.js';

export const MUSE_ARTIFACTS = [
  { id: 'snowglobe', icon: '🔮', name: '掌心星光水晶球', sub: '摇晃飘雪 · 音乐盒底座', actionLabel: '✨ 摇一摇水晶球' },
  { id: 'diorama', icon: '🏛️', name: '纸上微缩立体模型', sub: '3层纸雕景深 · 橡木展台', actionLabel: '🌤 切换午后暖光' },
  { id: 'candle', icon: '🕯️', name: '私藏定制香薰蜡烛', sub: '专属香调 · 吹烛火许愿', actionLabel: '💨 吹灭烛火 / 点燃' },
  { id: 'postcard', icon: '✉️', name: '手绘水彩明信片', sub: '棉纸肌理 · 3D翻面手写信', actionLabel: '🔄 翻转看背面手写信' },
  { id: 'enamel', icon: '🏅', name: '24K 流金珐琅胸针', sub: '立体金属厚边 · 可定做实物', actionLabel: '✨ 流动金属光检视' },
  { id: 'pearlcard', icon: '🤍', name: '珍珠贝母浮雕典藏卡', sub: '真厚边立体 · 温柔贝母光', actionLabel: '🔄 翻转看编号卡背' }
];

export const MUSE_PRESETS = {
  travel: {
    label: '🌿 旅途温柔纪念',
    title: 'SYDNEY AUTUMN',
    subtitle: '把那一阵晚风装进盲盒',
    toName: '亲爱的你',
    fromName: '一起看海的人',
    noteText: '那天傍晚的风特别温柔，我悄悄把这一瞬间做成了一件可以一直放在桌面上的小私物，希望每次看到都能让你弯起嘴角。',
    scentNotes: '前调：白桃晨露  ·  中调：晚风白茶  ·  后调：暖木雪松',
    coords: '33.86°S · 151.20°E'
  },
  pet: {
    label: '🐾 毛孩子珍藏盲盒',
    title: 'LITTLE CLOUD',
    subtitle: '家里最软的一团小云朵',
    toName: '我的宝贝毛孩子',
    fromName: '永远爱你的铲屎官',
    noteText: '谢谢你毛茸茸地闯进我的生活，把每一个平凡下班的夜晚都变得超级治愈。祝我的小宝贝永远健康黏人、罐头管够！',
    scentNotes: '前调：奶香曲奇  ·  中调：晒暖棉被  ·  后调：呼噜安神木',
    coords: 'HOME · SWEET HOME'
  },
  love: {
    label: '💐 恋爱纪念日私物',
    title: 'OUR 365 DAYS',
    subtitle: '限量一号 · 仅限一人珍藏',
    toName: '全世界最可爱的你',
    fromName: '永远偏爱你的我',
    noteText: '时间走得很快，但和你在一起的每一件小事我都舍不得忘记。拆开这只奶油盲盒，里面的每一缕光都在说：遇见你真好。',
    scentNotes: '前调：初见柑橘  ·  中调：大马士革玫瑰  ·  后调：琥珀拥抱',
    coords: 'LOVE · NO.0520'
  },
  bestie: {
    label: '☕ 闺蜜下午茶留念',
    title: 'DEAREST MUSE',
    subtitle: '永远热烈的女孩子万岁',
    toName: '我最铁的姐妹',
    fromName: '你的首席夸夸官',
    noteText: '不管世界多吵，我们永远有彼此可以躲进去喝奶茶吐槽的秘密基地。愿我们永远自在明媚、钱包鼓鼓、烦恼通通退散！',
    scentNotes: '前调：冰摇蜜桃  ·  中调：奶油茉莉  ·  后调：焦糖拿铁',
    coords: 'BFF · FOREVER'
  }
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ============================================================================
// 1. 核心 60fps 物理光影私物展台挂载器
// ============================================================================
export function mountMuseBoxStage(container, state, callbacks = {}) {
  if (!container) return () => {};
  const artMeta = MUSE_ARTIFACTS.find(a => a.id === state.artifactId) || MUSE_ARTIFACTS[0];

  container.innerHTML = `
    <div class="muse-canvas-wrap" id="museCanvasWrap">
      <div class="muse-hud-top">
        <div class="muse-editorial-tag">
          <span class="muse-kicker">MUSE PRIVATE COLLECTION</span>
          <span class="muse-piece-name">${esc(state.title || 'LITTLE MEMORY')}</span>
        </div>
        <span class="muse-serial-chip">NO. ${esc(state.serialNo || 'MB-2026-0142')}</span>
      </div>

      <canvas class="muse-live-canvas" id="museLiveCanvas"></canvas>

      <div class="muse-hud-bottom">
        <button type="button" class="muse-action-pill" id="museSpecialBtn">${artMeta.actionLabel}</button>
        <button type="button" class="muse-action-pill muse-action-primary" id="museUnboxTestBtn">🎀 装盒体验盲盒开箱</button>
        <span class="muse-tip-text">轻轻移动鼠标感受真实光影与景深</span>
      </div>
    </div>
  `;

  const wrap = container.querySelector('#museCanvasWrap');
  const cvs = container.querySelector('#museLiveCanvas');
  const ctx = cvs.getContext('2d');

  let W = 680, H = 560, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(320, r.width);
    H = Math.max(340, r.height);
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
  }
  resize();

  // 真实弹簧阻尼物理变量（丝滑有分量，绝不生硬抖动！）
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  let velX = 0, velY = 0;
  let hovering = false;
  let t = 0;

  // 各私物专属互动状态
  let flippedTarget = 0, flippedCur = 0; // 明信片 / 贝母卡翻面角度 0..1
  let candleLit = true;
  let smokePuffs = [];
  let warmSunset = false;
  let globeEnergy = 0.25;

  // 水晶球内 85 颗物理飘雪与金箔微粒
  const snowFlakes = Array.from({ length: 85 }, (_, i) => ({
    angle: Math.random() * Math.PI * 2,
    rad: Math.sqrt(Math.random()) * 0.88,
    y: (Math.random() - 0.5) * 1.5,
    vy: 0.002 + Math.random() * 0.003,
    vAng: (Math.random() - 0.5) * 0.015,
    size: 1.2 + Math.random() * 2.5,
    gold: i % 4 === 0
  }));

  const onMove = (e) => {
    const r = cvs.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    hovering = true;
    targetX = Math.max(-1, Math.min(1, ((pt.clientX - r.left) / r.width - 0.5) * 2));
    targetY = Math.max(-1, Math.min(1, ((pt.clientY - r.top) / r.height - 0.5) * 2));
    if (state.artifactId === 'snowglobe') {
      globeEnergy = Math.min(1.5, globeEnergy + 0.035);
    }
  };
  const onLeave = () => {
    hovering = false;
    targetX = 0;
    targetY = 0;
  };

  cvs.addEventListener('mousemove', onMove);
  cvs.addEventListener('mouseleave', onLeave);
  cvs.addEventListener('touchmove', onMove, { passive: true });
  cvs.addEventListener('touchend', onLeave);

  function triggerSpecialAction() {
    if (state.artifactId === 'snowglobe') {
      globeEnergy = 2.6;
      snowFlakes.forEach(f => {
        f.y = (Math.random() - 0.5) * 1.65;
        f.vAng = (Math.random() > 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.04);
      });
      playCelebrationChord();
    } else if (state.artifactId === 'candle') {
      candleLit = !candleLit;
      if (!candleLit) {
        for (let i = 0; i < 14; i++) {
          smokePuffs.push({ x: 0, y: 0, vx: (Math.random() - 0.5) * 0.7, vy: -1.1 - Math.random() * 0.8, r: 5 + Math.random() * 6, life: 1 });
        }
        playCelebrationChord();
      } else {
        playChime(3);
      }
    } else if (state.artifactId === 'postcard' || state.artifactId === 'pearlcard') {
      flippedTarget = flippedTarget === 0 ? 1 : 0;
      playChime(flippedTarget ? 4 : 1);
    } else if (state.artifactId === 'diorama') {
      warmSunset = !warmSunset;
      playChime(2);
    } else if (state.artifactId === 'enamel') {
      velX += 0.24;
      playChime(5);
    }
  }

  cvs.addEventListener('click', triggerSpecialAction);
  container.querySelector('#museSpecialBtn').addEventListener('click', triggerSpecialAction);
  container.querySelector('#museUnboxTestBtn').addEventListener('click', () => {
    if (callbacks.onRequestUnbox) callbacks.onRequestUnbox();
  });

  let rafId = null;
  function loop() {
    t += 0.018;
    if (!hovering) {
      // 极轻柔的呼吸微动（模拟真实放在阳光桌面上的灵动感，绝不浮夸乱转）
      targetX = Math.sin(t * 0.75) * 0.28;
      targetY = Math.cos(t * 0.55) * 0.16;
    }

    // 二阶弹簧阻尼积分
    velX = (velX + (targetX - curX) * 0.09) * 0.80;
    velY = (velY + (targetY - curY) * 0.09) * 0.80;
    curX += velX;
    curY += velY;

    flippedCur += (flippedTarget - flippedCur) * 0.12;
    globeEnergy = Math.max(0.18, globeEnergy * 0.985);

    ctx.save();
    ctx.scale(dpr, dpr);

    // 绘制柔和奶油展台与窗格光斑
    drawCreamStudioTable(ctx, W, H, curX, curY, warmSunset);

    const cx = W * 0.5;
    const cy = H * 0.51;
    const photo = state.rawSource;

    if (state.artifactId === 'snowglobe') {
      drawSnowglobeArtifact(ctx, cx, cy, photo, state, curX, curY, t, snowFlakes, globeEnergy);
    } else if (state.artifactId === 'diorama') {
      drawPapercraftDiorama(ctx, cx, cy, photo, state, curX, curY, t, warmSunset);
    } else if (state.artifactId === 'candle') {
      drawScentedCandleArtifact(ctx, cx, cy, photo, state, curX, curY, t, candleLit, smokePuffs);
    } else if (state.artifactId === 'postcard') {
      drawWatercolorPostcardArtifact(ctx, cx, cy, photo, state, curX, curY, flippedCur);
    } else if (state.artifactId === 'enamel') {
      drawSculpturalEnamelPin(ctx, cx, cy, photo, state, curX, curY);
    } else {
      drawPearlFoilCard(ctx, cx, cy, photo, state, curX, curY, flippedCur);
    }

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}

// ---------- 柔和日光奶油展台背景 ----------
function drawCreamStudioTable(ctx, W, H, nx, ny, warmSunset) {
  const bg = ctx.createRadialGradient(W * (0.36 - nx * 0.06), H * (0.22 - ny * 0.05), 30, W * 0.5, H * 0.55, Math.max(W, H) * 0.85);
  if (warmSunset) {
    bg.addColorStop(0, '#FFF9F0');
    bg.addColorStop(0.55, '#F5E7D8');
    bg.addColorStop(1, '#E8D5C2');
  } else {
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.55, '#F7F1E8');
    bg.addColorStop(1, '#ECE2D5');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 淡淡的百叶窗斜射光影（高级韩系静物摄影的灵魂！）
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(-0.32);
  ctx.fillStyle = warmSunset ? 'rgba(255, 224, 185, 0.22)' : 'rgba(255, 255, 255, 0.34)';
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(-W, i * 110 + nx * 12, W * 2, 34);
  }
  ctx.restore();

  // 奶油亚麻桌面远景分界线
  const tableY = H * 0.72;
  const tg = ctx.createLinearGradient(0, tableY, 0, H);
  tg.addColorStop(0, 'rgba(218, 204, 186, 0.28)');
  tg.addColorStop(1, 'rgba(210, 194, 174, 0.08)');
  ctx.fillStyle = tg;
  ctx.fillRect(0, tableY, W, H - tableY);
}

// ---------- 私物 1：掌心星光水晶球 ----------
function drawSnowglobeArtifact(ctx, cx, cy, photo, state, nx, ny, t, flakes, energy) {
  const R = 136;
  const domeY = cy - 22;

  // 1. 真实桌面柔和投射阴影
  ctx.save();
  const shG = ctx.createRadialGradient(cx + nx * 16, domeY + R + 58, 12, cx + nx * 16, domeY + R + 58, 145);
  shG.addColorStop(0, 'rgba(110, 90, 70, 0.24)');
  shG.addColorStop(0.55, 'rgba(110, 90, 70, 0.09)');
  shG.addColorStop(1, 'rgba(110, 90, 70, 0)');
  ctx.fillStyle = shG;
  ctx.beginPath();
  ctx.ellipse(cx + nx * 16, domeY + R + 58, 142, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. 玻璃球内景（剪裁在圆球内）
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, domeY, R, 0, Math.PI * 2);
  ctx.clip();

  // 球内柔和珍珠天空渐变
  const innerSky = ctx.createLinearGradient(cx, domeY - R, cx, domeY + R);
  innerSky.addColorStop(0, '#FDF8F2');
  innerSky.addColorStop(0.58, '#F4E8DD');
  innerSky.addColorStop(1, '#E6D6C7');
  ctx.fillStyle = innerSky;
  ctx.fillRect(cx - R, domeY - R, R * 2, R * 2);

  // 球内底座小雪丘
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(cx, domeY + R * 0.72, R * 0.92, R * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // 球内立体拍立得微缩立牌（随鼠标柔和视差位移）
  const px = cx - nx * 14;
  const py = domeY + 8 - ny * 8;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(nx * 0.06);
  ctx.shadowColor = 'rgba(100, 82, 65, 0.22)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFDF9';
  roundRect(ctx, -64, -76, 128, 148, 8);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (photo) {
    ctx.save();
    roundRect(ctx, -56, -68, 112, 112, 4);
    ctx.clip();
    drawCoverImg(ctx, photo, -56, -68, 112, 112);
    ctx.restore();
  }
  ctx.fillStyle = '#7D7066';
  ctx.font = 'italic 11px Georgia, "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.fillText((state.title || 'MEMORY').slice(0, 14), 0, 61);
  ctx.restore();

  // 球内物理飘雪与香槟金箔粒子
  for (const f of flakes) {
    f.angle += f.vAng * (0.4 + energy * 1.4);
    f.y += f.vy * (0.6 + energy * 0.8);
    if (f.y > 0.85) {
      f.y = -0.88;
      f.rad = Math.sqrt(Math.random()) * 0.85;
    }
    const fx = cx + Math.cos(f.angle) * f.rad * R * 0.92 + nx * 10;
    const fy = domeY + f.y * R * 0.85;
    ctx.fillStyle = f.gold ? 'rgba(218, 178, 108, 0.85)' : 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 真实玻璃球曲面折射边缘阴影（Fresnel 立体感！）
  const rimG = ctx.createRadialGradient(cx - R * 0.12, domeY - R * 0.14, R * 0.68, cx, domeY, R);
  rimG.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rimG.addColorStop(0.84, 'rgba(185, 165, 145, 0.14)');
  rimG.addColorStop(1, 'rgba(130, 110, 90, 0.28)');
  ctx.fillStyle = rimG;
  ctx.fillRect(cx - R, domeY - R, R * 2, R * 2);

  // 左上角真实玻璃窗户反光高光弧
  ctx.save();
  ctx.translate(cx - R * 0.44 + nx * 8, domeY - R * 0.44 + ny * 6);
  ctx.rotate(-0.68);
  const specG = ctx.createLinearGradient(0, -24, 0, 24);
  specG.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  specG.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
  ctx.fillStyle = specG;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 右下微弱环境反光月牙
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, domeY, R - 7, 0.25, 1.15);
  ctx.stroke();

  ctx.restore(); // 结束球体裁剪

  // 玻璃外缘极细高光线
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, domeY, R, 0, Math.PI * 2);
  ctx.stroke();

  // 3. 奶油陶瓷 + 香槟金镶边音乐盒底座
  const baseTop = domeY + R - 26;
  const baseG = ctx.createLinearGradient(cx - 110, baseTop, cx + 110, baseTop);
  baseG.addColorStop(0, '#E7DDD0');
  baseG.addColorStop(0.28, '#FFFFFF');
  baseG.addColorStop(0.68, '#F5EFE6');
  baseG.addColorStop(1, '#D7C8B6');

  ctx.save();
  ctx.fillStyle = baseG;
  ctx.beginPath();
  ctx.moveTo(cx - 88, baseTop);
  ctx.lineTo(cx + 88, baseTop);
  ctx.quadraticCurveTo(cx + 104, baseTop + 42, cx + 112, baseTop + 78);
  ctx.quadraticCurveTo(cx, baseTop + 98, cx - 112, baseTop + 78);
  ctx.quadraticCurveTo(cx - 104, baseTop + 42, cx - 88, baseTop);
  ctx.closePath();
  ctx.fill();

  // 香槟金颈圈环
  const goldBand = ctx.createLinearGradient(cx - 90, baseTop, cx + 90, baseTop);
  goldBand.addColorStop(0, '#B9945E');
  goldBand.addColorStop(0.35, '#F5DFB6');
  goldBand.addColorStop(0.7, '#C6A069');
  goldBand.addColorStop(1, '#9E7944');
  ctx.strokeStyle = goldBand;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 86, baseTop + 4);
  ctx.quadraticCurveTo(cx, baseTop + 18, cx + 86, baseTop + 4);
  ctx.stroke();

  // 底座金属铭牌
  ctx.fillStyle = '#FAF5EC';
  ctx.strokeStyle = '#C9A878';
  ctx.lineWidth = 1.4;
  roundRect(ctx, cx - 64, baseTop + 28, 128, 36, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4A3E35';
  ctx.font = 'bold 12px Georgia, "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.fillText((state.toName || 'DEAREST').slice(0, 12), cx, baseTop + 45);
  ctx.fillStyle = '#9A7D56';
  ctx.font = '9.5px Consolas, monospace';
  ctx.fillText(state.serialNo || 'MB-2026-0142', cx, baseTop + 58);
  ctx.restore();
}

// ---------- 私物 2：纸上微缩立体模型（3层真实纸雕景深） ----------
function drawPapercraftDiorama(ctx, cx, cy, photo, state, nx, ny, t, warmSunset) {
  const bw = 276, bh = 296;
  const topY = cy - 165;

  // 桌面柔和投影
  ctx.save();
  const sh = ctx.createRadialGradient(cx + nx * 18, cy + 168, 20, cx + nx * 18, cy + 168, 195);
  sh.addColorStop(0, 'rgba(105, 86, 68, 0.24)');
  sh.addColorStop(1, 'rgba(105, 86, 68, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(cx + nx * 18, cy + 168, 185, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 橡木奶油双层展示底座
  const plinthY = cy + 114;
  const oakG = ctx.createLinearGradient(cx - 165, plinthY, cx + 165, plinthY);
  oakG.addColorStop(0, '#DFCEB8');
  oakG.addColorStop(0.35, '#F5ECE0');
  oakG.addColorStop(0.75, '#E8D9C5');
  oakG.addColorStop(1, '#CDB89F');
  ctx.fillStyle = oakG;
  roundRect(ctx, cx - 164, plinthY, 328, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#FAF5EE';
  roundRect(ctx, cx - 160, plinthY - 8, 320, 16, 8);
  ctx.fill();

  // 立体奶油纸艺剧场盒体（带真实侧边厚度偏移）
  const boxX = cx - bw / 2;
  const sideDepth = -nx * 14;
  ctx.save();
  ctx.fillStyle = '#E6DDD1';
  roundRect(ctx, boxX + sideDepth, topY + 4, bw, bh, 18);
  ctx.fill();

  // 盒内 3 层纸雕视差世界（剪裁在拱门橱窗内）
  ctx.save();
  roundRect(ctx, boxX + 16, topY + 16, bw - 32, bh - 32, 130);
  ctx.clip();

  // 第 1 层（最深背景）：柔光天空与纸艺小云朵
  const skyG = ctx.createLinearGradient(cx, topY, cx, topY + bh);
  if (warmSunset) {
    skyG.addColorStop(0, '#FDECD8');
    skyG.addColorStop(1, '#F5D5BE');
  } else {
    skyG.addColorStop(0, '#EEF5FA');
    skyG.addColorStop(1, '#F8EFE6');
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(boxX, topY, bw, bh);

  // 远景纸雕山丘与云朵（视差位移 0.3x）
  ctx.fillStyle = '#FFFDF9';
  ctx.shadowColor = 'rgba(110, 90, 70, 0.14)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(cx - 55 + nx * 6, topY + 78 + ny * 4, 34, 0, Math.PI * 2);
  ctx.arc(cx - 24 + nx * 6, topY + 70 + ny * 4, 28, 0, Math.PI * 2);
  ctx.arc(cx + 68 + nx * 6, topY + 95 + ny * 4, 26, 0, Math.PI * 2);
  ctx.fill();

  // 纸雕奶油地台丘陵
  ctx.fillStyle = '#F6EFE6';
  ctx.beginPath();
  ctx.ellipse(cx + nx * 8, topY + bh - 12, 160, 66, 0, 0, Math.PI * 2);
  ctx.fill();

  // 第 2 层（核心中景）：照片立体厚卡纸插片（视差位移 1.0x + 真实卡纸白边与投影！）
  const midX = cx - nx * 16;
  const midY = topY + 148 - ny * 8;
  ctx.save();
  ctx.translate(midX, midY);
  ctx.shadowColor = 'rgba(92, 74, 58, 0.24)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = nx * 8 + 4;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, -78, -86, 156, 162, 78);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (photo) {
    ctx.save();
    roundRect(ctx, -68, -76, 136, 142, 68);
    ctx.clip();
    drawCoverImg(ctx, photo, -68, -76, 136, 142);
    ctx.restore();
  }
  ctx.restore();

  // 第 3 层（前景纸艺树叶与星星挂饰，视差位移 1.8x）
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(92, 74, 58, 0.16)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(boxX + 34 - nx * 24, topY + bh - 28, 48, 34, -0.3, 0, Math.PI * 2);
  ctx.ellipse(boxX + bw - 34 - nx * 24, topY + bh - 22, 52, 36, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // 顶部悬挂暖金纸艺小星星
  ctx.strokeStyle = 'rgba(196, 162, 115, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx + 42 - nx * 20, topY);
  ctx.lineTo(cx + 42 - nx * 20, topY + 58 + Math.sin(t * 2) * 3);
  ctx.stroke();
  ctx.fillStyle = '#DFBA77';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', cx + 42 - nx * 20, topY + 68 + Math.sin(t * 2) * 3);

  ctx.restore(); // 结束拱门剪裁

  // 前景纯白厚纸外框（带微阴影营造真纸雕层次）
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 16;
  roundRect(ctx, boxX + 8, topY + 8, bw - 16, bh - 16, 138);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(196, 162, 115, 0.38)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, boxX, topY, bw, bh, 142);
  ctx.stroke();
  ctx.restore();

  // 橡木底座黄铜铭牌
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#C8A777';
  ctx.lineWidth = 1.2;
  roundRect(ctx, cx - 86, plinthY + 12, 172, 26, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4A3F35';
  ctx.font = 'bold 11px Georgia, "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${(state.title || 'PAPER DIORAMA').slice(0, 14)} · ${state.serialNo?.slice(-4) || '0142'}`, cx, plinthY + 29);
}

// ---------- 私物 3：私藏定制香薰蜡烛（真实摇曳烛火 + 吹灭烟雾） ----------
function drawScentedCandleArtifact(ctx, cx, cy, photo, state, nx, ny, t, lit, smokePuffs) {
  const cw = 216, ch = 224;
  const topY = cy - 68;

  // 桌面柔和投影（点燃时带淡淡暖橘反光！）
  ctx.save();
  const sh = ctx.createRadialGradient(cx + nx * 14, topY + ch + 18, 18, cx + nx * 14, topY + ch + 18, 155);
  sh.addColorStop(0, lit ? 'rgba(180, 125, 75, 0.25)' : 'rgba(105, 86, 68, 0.22)');
  sh.addColorStop(1, 'rgba(105, 86, 68, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(cx + nx * 14, topY + ch + 18, 146, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 点燃时的温柔烛光环境光晕
  if (lit) {
    const glowR = 135 + Math.sin(t * 7) * 8;
    const g = ctx.createRadialGradient(cx, topY - 46, 8, cx, topY - 46, glowR);
    g.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
    g.addColorStop(0.5, 'rgba(255, 198, 118, 0.16)');
    g.addColorStop(1, 'rgba(255, 198, 118, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, topY - 46, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 奶油磨砂圆柱蜡烛杯体（真实圆柱明暗渐变）
  const cupG = ctx.createLinearGradient(cx - cw / 2, topY, cx + cw / 2, topY);
  cupG.addColorStop(0, '#E3D8CA');
  cupG.addColorStop(0.24, '#FFFFFF');
  cupG.addColorStop(0.52, '#FAF5EE');
  cupG.addColorStop(0.84, '#EAE0D3');
  cupG.addColorStop(1, '#D4C5B3');

  ctx.save();
  ctx.fillStyle = cupG;
  roundRect(ctx, cx - cw / 2, topY, cw, ch, 24);
  ctx.fill();

  // 烛火穿透奶油磨砂杯体的温柔次表面暖光
  if (lit) {
    const subG = ctx.createRadialGradient(cx, topY + 26, 8, cx, topY + 34, 118);
    subG.addColorStop(0, 'rgba(255, 214, 138, 0.42)');
    subG.addColorStop(1, 'rgba(255, 214, 138, 0)');
    ctx.fillStyle = subG;
    roundRect(ctx, cx - cw / 2, topY, cw, ch, 24);
    ctx.fill();
  }

  // 杯口椭圆形蜡池
  ctx.fillStyle = '#F6EFE6';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, topY + 14, cw / 2 - 4, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = lit ? '#FFF4DB' : '#EFE7DC';
  ctx.beginPath();
  ctx.ellipse(cx, topY + 16, cw / 2 - 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // 棉质烛芯
  ctx.strokeStyle = '#4A3F35';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx, topY + 14);
  ctx.lineTo(cx, topY - 6);
  ctx.stroke();

  // 实时物理摇曳烛火（响应鼠标微风轻摆！）
  if (lit) {
    const sway = Math.sin(t * 6.5) * 3.5 + nx * 10;
    ctx.save();
    ctx.translate(cx, topY - 8);
    const flG = ctx.createLinearGradient(0, 0, sway, -48);
    flG.addColorStop(0, '#FF9E44');
    flG.addColorStop(0.55, '#FFD97D');
    flG.addColorStop(1, '#FFFDF5');
    ctx.fillStyle = flG;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(-15, -12, -10 + sway * 0.5, -34, sway, -50);
    ctx.bezierCurveTo(10 + sway * 0.5, -34, 15, -12, 0, 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(sway * 0.2, -14, 4.5, 11, sway * 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // 吹灭后升腾的细腻青烟
    for (let i = smokePuffs.length - 1; i >= 0; i--) {
      const p = smokePuffs[i];
      p.x += p.vx + Math.sin(t * 3 + i) * 0.35;
      p.y += p.vy;
      p.r += 0.25;
      p.life -= 0.015;
      if (p.life <= 0) { smokePuffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(180, 172, 165, ${(p.life * 0.32).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx + p.x, topY - 12 + p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 杯身极简法式棉纸香薰标签（类似 Diptyque / Tamburins 高级排版！）
  const lx = cx - 78 + nx * 4, ly = topY + 54, lw = 156, lh = 138;
  ctx.fillStyle = '#FFFEFC';
  ctx.strokeStyle = 'rgba(196, 162, 115, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.shadowColor = 'rgba(92, 74, 58, 0.10)';
  ctx.shadowBlur = 10;
  roundRect(ctx, lx, ly, lw, lh, 6);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 标签顶部微缩照片窗
  if (photo) {
    ctx.save();
    roundRect(ctx, lx + 12, ly + 10, lw - 24, 56, 4);
    ctx.clip();
    drawCoverImg(ctx, photo, lx + 12, ly + 10, lw - 24, 56);
    ctx.restore();
  }

  ctx.fillStyle = '#3B322C';
  ctx.font = 'bold 12.5px Georgia, "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.fillText((state.title || 'MUSE SCENT').slice(0, 15), lx + lw / 2, ly + 84);

  ctx.fillStyle = '#8C7B6E';
  ctx.font = '9.5px "Microsoft YaHei", sans-serif';
  wrapCanvasLines(ctx, state.scentNotes || '前调：白桃晨露 · 后调：温柔雪松', lx + lw / 2, ly + 102, lw - 18, 13, 2);

  ctx.fillStyle = '#B09063';
  ctx.font = '8.5px Consolas, monospace';
  ctx.fillText(`NET 200G · ${state.serialNo || 'MB-0142'}`, lx + lw / 2, ly + lh - 8);
  ctx.restore();
}

// ---------- 私物 4：手绘水彩复古明信片（支持真实 3D 翻面读手写信！） ----------
function drawWatercolorPostcardArtifact(ctx, cx, cy, photo, state, nx, ny, flip01) {
  const w = 390, h = 266;
  const angle = flip01 * Math.PI;
  const scaleX = Math.cos(angle);
  const showBack = Math.abs(angle) > Math.PI / 2;

  // 真实桌面软阴影
  ctx.save();
  ctx.fillStyle = 'rgba(98, 82, 66, 0.16)';
  ctx.filter = 'blur(16px)';
  ctx.beginPath();
  ctx.ellipse(cx + nx * 16, cy + h / 2 + 22, Math.max(30, Math.abs(scaleX) * (w * 0.48)), 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();

  ctx.save();
  ctx.translate(cx + nx * 8, cy + ny * 6);
  ctx.rotate(nx * 0.035);
  ctx.scale(Math.max(0.03, Math.abs(scaleX)), 1);

  // 厚卡纸侧边立体厚度
  ctx.fillStyle = '#DDD2C4';
  roundRect(ctx, -w / 2 - nx * 6, -h / 2 + 4, w, h, 8);
  ctx.fill();

  // 冷压棉纸正面/背面主体
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#E5DACB';
  ctx.lineWidth = 1.5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  if (!showBack) {
    // 正面：柔和透明水彩晕染照片 + 底部手写留白
    const pPad = 18;
    const pW = w - pPad * 2, pH = 182;
    ctx.save();
    roundRect(ctx, -w / 2 + pPad, -h / 2 + pPad, pW, pH, 5);
    ctx.clip();
    if (photo) {
      ctx.filter = 'saturate(1.18) brightness(1.06) contrast(0.92)';
      drawCoverImg(ctx, photo, -w / 2 + pPad, -h / 2 + pPad, pW, pH);
      ctx.filter = 'none';
    }
    // 水彩四周温柔淡出晕染边
    const wash = ctx.createRadialGradient(0, -24, pH * 0.35, 0, -24, pW * 0.62);
    wash.addColorStop(0, 'rgba(255,253,249,0)');
    wash.addColorStop(1, 'rgba(255,253,249,0.52)');
    ctx.fillStyle = wash;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();

    ctx.fillStyle = '#4A3F35';
    ctx.font = 'italic bold 16px Georgia, "Microsoft YaHei", serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.title || 'WATERCOLOR MEMORY', -w / 2 + 22, h / 2 - 28);

    ctx.fillStyle = '#9A8B7C';
    ctx.font = '11px "Microsoft YaHei", sans-serif';
    ctx.fillText(state.subtitle || '点击卡片翻转阅读背面手写信 ✉️', -w / 2 + 22, h / 2 - 11);

    ctx.textAlign = 'right';
    ctx.font = '10px Consolas, monospace';
    ctx.fillStyle = '#B59B78';
    ctx.fillText(state.coords || '33.86°S · 151.20°E', w / 2 - 22, h / 2 - 18);
  } else {
    // 背面：复古航空明信片排版 + 手写祝福长信 + 邮票与邮戳
    ctx.strokeStyle = 'rgba(180, 165, 145, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(18, -h / 2 + 24);
    ctx.lineTo(18, h / 2 - 24);
    ctx.stroke();

    // 左半：手写信正文
    ctx.fillStyle = '#3E352E';
    ctx.font = 'bold 13px Georgia, "Microsoft YaHei", serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Dear ${state.toName || '你'}：`, -w / 2 + 24, -h / 2 + 44);

    ctx.fillStyle = '#5D5248';
    ctx.font = '12.5px "Microsoft YaHei", sans-serif';
    wrapCanvasLinesLeft(ctx, state.noteText || '', -w / 2 + 24, -h / 2 + 74, 178, 22, 7);

    ctx.fillStyle = '#9A794C';
    ctx.font = 'italic 12px Georgia, "Microsoft YaHei", serif';
    ctx.fillText(`—— ${state.fromName || '在乎你的人'}`, -w / 2 + 24, h / 2 - 24);

    // 右上角复古邮票与波浪邮戳
    ctx.strokeStyle = '#C9B59C';
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(w / 2 - 76, -h / 2 + 22, 54, 66);
    ctx.setLineDash([]);
    ctx.fillStyle = '#F7EFE6';
    ctx.fillRect(w / 2 - 72, -h / 2 + 26, 46, 58);
    ctx.fillStyle = '#A68356';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUSE', w / 2 - 49, -h / 2 + 52);
    ctx.fillText('2026', w / 2 - 49, -h / 2 + 68);

    // 右下收件地址横线
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(36, 12 + i * 34);
      ctx.lineTo(w / 2 - 24, 12 + i * 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#7D7066';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`TO: ${state.toName || 'YOU'}`, 38, 6);
    ctx.fillText(`NO: ${state.serialNo || 'MB-0142'}`, 38, 40);
    ctx.fillText('PRIVATE EDITION', 38, 74);
  }
  ctx.restore();
}

// ---------- 私物 5：24K 流金珐琅胸针（棉纸背卡 + 真实金属厚边高光） ----------
function drawSculpturalEnamelPin(ctx, cx, cy, photo, state, nx, ny) {
  const cw = 266, ch = 336;

  // 1. 象牙棉纸背卡与自然桌面投影
  ctx.save();
  ctx.translate(cx + nx * 6, cy + ny * 5);
  ctx.rotate(nx * 0.03);
  ctx.shadowColor = 'rgba(95, 78, 60, 0.16)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = nx * 14 + 4;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFDF9';
  roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 14);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = '#E5DACB';
  ctx.lineWidth = 1.2;
  roundRect(ctx, -cw / 2 + 10, -ch / 2 + 10, cw - 20, ch - 20, 9);
  ctx.stroke();

  ctx.fillStyle = '#A6875B';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUSE ATELIER · ENAMEL PIN', 0, -ch / 2 + 34);

  // 2. 多层 3D 金属厚边挤出（真正跟着倾斜角度露出香槟金侧面厚度！）
  const r = 84;
  const pinY = -12;
  for (let layer = 7; layer >= 1; layer--) {
    ctx.fillStyle = layer % 2 === 0 ? '#A8824B' : '#C9A46E';
    ctx.beginPath();
    ctx.arc(-nx * layer * 1.4, pinY - ny * layer * 1.1 + layer * 0.6, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 正面 24K 抛光香槟金环（动态镜面高光跟随倾角滑动）
  const goldG = ctx.createLinearGradient(-r + nx * 65, pinY - r + ny * 45, r + nx * 65, pinY + r + ny * 45);
  goldG.addColorStop(0, '#FFF7DE');
  goldG.addColorStop(0.28, '#DFBA78');
  goldG.addColorStop(0.5, '#FFFFFF');
  goldG.addColorStop(0.74, '#BA9152');
  goldG.addColorStop(1, '#F3D8A0');
  ctx.fillStyle = goldG;
  ctx.beginPath();
  ctx.arc(0, pinY, r, 0, Math.PI * 2);
  ctx.fill();

  // 内层奶油釉面与照片珐琅穹顶
  ctx.fillStyle = '#F6EFE6';
  ctx.beginPath();
  ctx.arc(0, pinY, r * 0.87, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, pinY, r * 0.78, 0, Math.PI * 2);
  ctx.clip();
  if (photo) {
    ctx.filter = 'contrast(1.12) saturate(1.18)';
    drawCoverImg(ctx, photo, -r * 0.8, pinY - r * 0.8, r * 1.6, r * 1.6);
    ctx.filter = 'none';
  }
  // 烤漆釉面流动镜面扫光
  const sweepX = nx * r * 1.4;
  const spec = ctx.createLinearGradient(sweepX - 45, pinY - r, sweepX + 45, pinY + r);
  spec.addColorStop(0, 'rgba(255,255,255,0)');
  spec.addColorStop(0.5, 'rgba(255,255,255,0.44)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fillRect(-r, pinY - r, r * 2, r * 2);
  ctx.restore();

  // 底部立体香槟金卷轴丝带铭牌
  ctx.fillStyle = goldG;
  roundRect(ctx, -74, pinY + 52, 148, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#3B322C';
  roundRect(ctx, -70, pinY + 55, 140, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#FAF3E6';
  ctx.font = 'bold 11px Georgia, "Microsoft YaHei", serif';
  ctx.fillText((state.title || 'MEMORY').slice(0, 14), 0, pinY + 71);

  // 棉纸背卡底部压印编号
  ctx.fillStyle = '#4A3F35';
  ctx.font = 'bold 13px "Microsoft YaHei", serif';
  ctx.fillText(state.subtitle || '可导出图纸定做真金属徽章', 0, ch / 2 - 44);
  ctx.fillStyle = '#A69A8E';
  ctx.font = '10px Consolas, monospace';
  ctx.fillText(`EDITION NO. ${state.serialNo || 'MB-2026-0142'}`, 0, ch / 2 - 22);
  ctx.restore();
}

// ---------- 私物 6：珍珠贝母浮雕典藏卡（真正厚边立体感 + 温柔贝母流光，绝不假！） ----------
function drawPearlFoilCard(ctx, cx, cy, photo, state, nx, ny, flip01) {
  const w = 264, h = 386;
  const angle = flip01 * Math.PI;
  const scaleX = Math.cos(angle);
  const showBack = Math.abs(angle) > Math.PI / 2;

  // 真实动态桌面软投影
  ctx.save();
  ctx.fillStyle = 'rgba(98, 82, 66, 0.18)';
  ctx.filter = 'blur(20px)';
  ctx.beginPath();
  ctx.ellipse(cx + nx * 24, cy + h / 2 + 18, Math.max(24, Math.abs(scaleX) * 124), 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();

  ctx.save();
  ctx.translate(cx + nx * 10, cy + ny * 8);
  ctx.rotate(nx * 0.05);
  ctx.scale(Math.max(0.04, Math.abs(scaleX)), 1);

  // 10层真实金属香槟厚边挤出（侧边立体厚度随倾斜角自然显现！）
  for (let i = 9; i >= 1; i--) {
    ctx.fillStyle = i % 2 === 0 ? '#C9AE82' : '#E7D7BC';
    roundRect(ctx, -w / 2 - nx * i * 1.6, -h / 2 - ny * i * 1.2 + i * 0.4, w, h, 20);
    ctx.fill();
  }

  // 正面珍珠贝母温润底板（柔白 → 淡粉珍珠 → 香槟米杏）
  const pearlG = ctx.createLinearGradient(-w / 2 + nx * 90, -h / 2 + ny * 80, w / 2 + nx * 90, h / 2 + ny * 80);
  pearlG.addColorStop(0, '#FFFFFF');
  pearlG.addColorStop(0.28, '#FAF1ED');
  pearlG.addColorStop(0.55, '#F5EFE5');
  pearlG.addColorStop(0.78, '#EEF2F6');
  pearlG.addColorStop(1, '#FFFDF9');
  ctx.fillStyle = pearlG;
  roundRect(ctx, -w / 2, -h / 2, w, h, 20);
  ctx.fill();

  // 双层鎏金压纹内框
  ctx.strokeStyle = '#D1B383';
  ctx.lineWidth = 2;
  roundRect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 14);
  ctx.stroke();

  if (!showBack) {
    ctx.fillStyle = '#A6865A';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`MUSE PEARL EDITION  ·  ${state.serialNo || 'NO.0142'}`, 0, -h / 2 + 34);

    // 拱门形珍藏照片窗
    ctx.save();
    roundRect(ctx, -w / 2 + 24, -h / 2 + 48, w - 48, 224, 108);
    ctx.clip();
    if (photo) drawCoverImg(ctx, photo, -w / 2 + 24, -h / 2 + 48, w - 48, 224);
    ctx.restore();

    ctx.strokeStyle = 'rgba(209, 179, 131, 0.75)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, -w / 2 + 24, -h / 2 + 48, w - 48, 224, 108);
    ctx.stroke();

    // 底部柔和浮雕铭牌
    ctx.fillStyle = '#3B322C';
    ctx.font = 'bold 17px Georgia, "Microsoft YaHei", serif';
    ctx.fillText((state.title || 'LITTLE MUSE').slice(0, 16), 0, h / 2 - 74);

    ctx.fillStyle = '#8A7C70';
    ctx.font = '11.5px "Microsoft YaHei", sans-serif';
    ctx.fillText((state.subtitle || '愿这一刻被温柔收藏').slice(0, 18), 0, h / 2 - 50);

    ctx.fillStyle = '#B89768';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText(`For ${state.toName || 'Dearest'}`, 0, h / 2 - 26);
  } else {
    // 背面：奶油烫金收藏证书卡背
    ctx.fillStyle = '#B89768';
    ctx.font = '26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 0, -90);

    ctx.fillStyle = '#3B322C';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('PRIVATE KEEPSAKE', 0, -50);

    ctx.fillStyle = '#7D7066';
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    wrapCanvasLines(ctx, state.noteText || '', 0, -8, w - 64, 21, 5);

    ctx.fillStyle = '#A6865A';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText(`EDITION NO. ${state.serialNo || 'MB-2026-0142'}`, 0, h / 2 - 42);
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`FROM ${state.fromName || 'MUSE BOX'}`, 0, h / 2 - 22);
  }

  // 极其柔和自然的珍珠斜向扫光（低饱和不刺眼！）
  ctx.save();
  roundRect(ctx, -w / 2, -h / 2, w, h, 20);
  ctx.clip();
  const shineX = nx * w * 1.1;
  const sg = ctx.createLinearGradient(shineX - 60, -h / 2, shineX + 60, h / 2);
  sg.addColorStop(0, 'rgba(255,255,255,0)');
  sg.addColorStop(0.5, 'rgba(255,252,245,0.42)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// 2. 奶油丝带礼盒盲盒开箱剧场（真实柔和布光 + 丝带解开 + 盒盖缓升 + 花瓣星尘）
// ============================================================================
export function mountCreamBlindBoxUnboxing(container, opts = {}) {
  const {
    serialNo = 'MB-2026-0142',
    toName = '亲爱的你',
    fromName = '在乎你的人',
    boxLabel = 'PRIVATE BLIND BOX',
    onOpened = () => {}
  } = opts;

  container.innerHTML = `
    <div class="cream-unbox-overlay" id="creamUnboxOverlay">
      <div class="cub-header">
        <div class="cub-kicker">MUSE BOX · PRIVATE DELIVERY</div>
        <div class="cub-title">寄给 ${esc(toName)} 的一只奶油私物盲盒</div>
        <span class="cub-serial">EDITION NO. ${esc(serialNo)}  ·  FROM ${esc(fromName)}</span>
      </div>

      <div class="cub-canvas-box">
        <canvas class="cub-canvas" id="cubCanvas"></canvas>
      </div>

      <div class="cub-controls">
        <button type="button" class="cub-open-btn" id="cubOpenBtn">🎀 轻点解开丝带 · 开启我的专属盲盒</button>
        <span class="cub-hint">轻触礼盒或点击按钮，看看里面藏了哪一件私物</span>
      </div>
    </div>
  `;

  const overlay = container.querySelector('#creamUnboxOverlay');
  const cvs = container.querySelector('#cubCanvas');
  const openBtn = container.querySelector('#cubOpenBtn');
  const ctx = cvs.getContext('2d');

  let W = 480, H = 380, dpr = Math.min(2, window.devicePixelRatio || 1);
  function resize() {
    const r = cvs.parentElement.getBoundingClientRect();
    W = Math.max(300, r.width);
    H = Math.max(280, r.height);
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
  }
  resize();

  let phase = 'idle'; // 'idle' | 'opening' | 'done'
  let prog = 0; // 0..1
  let t = 0;
  let rafId = null;

  const petals = Array.from({ length: 34 }, (_, i) => ({
    x: 0, y: 0,
    vx: (Math.random() - 0.5) * 4.5,
    vy: -3.2 - Math.random() * 4.8,
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.14,
    size: 5 + Math.random() * 6,
    col: i % 3 === 0 ? '#E8C5C5' : (i % 3 === 1 ? '#E6CFA8' : '#FFFFFF')
  }));

  function triggerOpen() {
    if (phase !== 'idle') return;
    phase = 'opening';
    openBtn.textContent = '✨ 正在缓缓打开礼盒…';
    playCelebrationChord();
  }

  openBtn.addEventListener('click', triggerOpen);
  cvs.addEventListener('click', triggerOpen);

  function render() {
    t += 0.025;
    if (phase === 'opening') {
      prog = Math.min(1, prog + 0.022);
      if (prog >= 1) {
        phase = 'done';
        overlay.classList.add('is-fading');
        setTimeout(() => {
          if (rafId) cancelAnimationFrame(rafId);
          overlay.remove();
          onOpened();
        }, 420);
        return;
      }
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H * 0.56 + Math.sin(t * 1.4) * (phase === 'idle' ? 3 : 0);

    // 1. 柔和地面阴影
    const sh = ctx.createRadialGradient(cx, cy + 106, 16, cx, cy + 106, 155);
    sh.addColorStop(0, 'rgba(110, 90, 70, 0.22)');
    sh.addColorStop(1, 'rgba(110, 90, 70, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 106, 148, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 奶油礼盒主体（等距立体双面：左侧柔和受光奶白 + 右侧温润浅杏阴影）
    const bw = 112, bh = 104, tilt = 42;
    // 左正面
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh / 2 + tilt);
    ctx.lineTo(cx - bw, cy - bh / 2);
    ctx.lineTo(cx - bw, cy + bh / 2);
    ctx.lineTo(cx, cy + bh / 2 + tilt);
    ctx.closePath();
    ctx.fill();

    // 右侧面
    ctx.fillStyle = '#EFE6DA';
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh / 2 + tilt);
    ctx.lineTo(cx + bw, cy - bh / 2);
    ctx.lineTo(cx + bw, cy + bh / 2);
    ctx.lineTo(cx, cy + bh / 2 + tilt);
    ctx.closePath();
    ctx.fill();

    // 盒内温柔晨光溢出（打开阶段渐强！）
    if (prog > 0.12) {
      const glowA = Math.min(1, (prog - 0.12) * 1.5);
      const innerGlow = ctx.createRadialGradient(cx, cy - 30, 10, cx, cy - 45, 160);
      innerGlow.addColorStop(0, `rgba(255, 248, 224, ${(glowA * 0.95).toFixed(2)})`);
      innerGlow.addColorStop(0.55, `rgba(235, 205, 165, ${(glowA * 0.42).toFixed(2)})`);
      innerGlow.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = innerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy - 45, 160, 0, Math.PI * 2);
      ctx.fill();

      // 飘散出的温柔花瓣与金粉
      for (const p of petals) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(cx + p.x, cy - 20 + p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.globalAlpha = Math.max(0, 1 - prog * 0.7);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 盒身竖向香槟丝带（打开前）
    const ribAlpha = Math.max(0, 1 - prog * 2.4);
    if (ribAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = ribAlpha;
      ctx.fillStyle = '#D5B88E';
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.42, cy - bh / 2 + tilt * 0.58);
      ctx.lineTo(cx - bw * 0.60, cy - bh / 2 + tilt * 0.40);
      ctx.lineTo(cx - bw * 0.60, cy + bh / 2 + tilt * 0.40);
      ctx.lineTo(cx - bw * 0.42, cy + bh / 2 + tilt * 0.58);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#C4A273';
      ctx.beginPath();
      ctx.moveTo(cx + bw * 0.42, cy - bh / 2 + tilt * 0.58);
      ctx.lineTo(cx + bw * 0.60, cy - bh / 2 + tilt * 0.40);
      ctx.lineTo(cx + bw * 0.60, cy + bh / 2 + tilt * 0.40);
      ctx.lineTo(cx + bw * 0.42, cy + bh / 2 + tilt * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. 奶油礼盒盖（带重力缓动缓缓升起漂浮！）
    const lidLift = Math.pow(prog, 1.5) * 145;
    const lidAlpha = Math.max(0, 1 - Math.max(0, prog - 0.55) * 2.2);
    const ly = cy - bh / 2 - lidLift;
    const lw = bw + 8;

    ctx.save();
    ctx.globalAlpha = lidAlpha;
    // 盒盖顶面菱形
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E5DACB';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, ly - tilt);
    ctx.lineTo(cx + lw, ly);
    ctx.lineTo(cx, ly + tilt);
    ctx.lineTo(cx - lw, ly);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 盒盖左侧厚度边
    ctx.fillStyle = '#F7F1E8';
    ctx.beginPath();
    ctx.moveTo(cx - lw, ly);
    ctx.lineTo(cx, ly + tilt);
    ctx.lineTo(cx, ly + tilt + 24);
    ctx.lineTo(cx - lw, ly + 24);
    ctx.closePath();
    ctx.fill();

    // 盒盖右侧厚度边
    ctx.fillStyle = '#E6DACB';
    ctx.beginPath();
    ctx.moveTo(cx + lw, ly);
    ctx.lineTo(cx, ly + tilt);
    ctx.lineTo(cx, ly + tilt + 24);
    ctx.lineTo(cx + lw, ly + 24);
    ctx.closePath();
    ctx.fill();

    // 盒盖十字香槟缎面丝带 + 立体蝴蝶结
    ctx.strokeStyle = '#CFAF82';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx - lw * 0.5, ly - tilt * 0.5);
    ctx.lineTo(cx + lw * 0.5, ly + tilt * 0.5);
    ctx.moveTo(cx + lw * 0.5, ly - tilt * 0.5);
    ctx.lineTo(cx - lw * 0.5, ly + tilt * 0.5);
    ctx.stroke();

    // 立体双耳蝴蝶结
    ctx.fillStyle = '#DFC39B';
    ctx.strokeStyle = '#B89564';
    ctx.lineWidth = 1.5;
    [-1, 1].forEach(dir => {
      ctx.beginPath();
      ctx.ellipse(cx + dir * 26, ly - 12, 26, 13, dir * -0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = '#C9A777';
    ctx.beginPath();
    ctx.arc(cx, ly - 6, 9, 0, Math.PI * 2);
    ctx.fill();

    // 盒盖铭文
    ctx.fillStyle = '#8C7B6E';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(boxLabel, cx, ly + tilt + 16);
    ctx.restore();

    ctx.restore();
    rafId = requestAnimationFrame(render);
  }
  rafId = requestAnimationFrame(render);
}

// ============================================================================
// 3. 300dpi 高清奶油画报 & 实体定制图纸导出器
// ============================================================================
export function renderMusePrintPoster(state, sourceStageCanvas) {
  const W = 1620, H = 2160; // 3:4 小红书/美术馆装裱黄金比例
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#DFD3C3';
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  ctx.fillStyle = '#9A794C';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUSE BOX  //  PRIVATE KEEPSAKE ARCHIVE', W / 2, 152);

  if (sourceStageCanvas) {
    const pad = 115;
    const drawW = W - pad * 2;
    const drawH = Math.min(1380, Math.round(drawW * (sourceStageCanvas.height / sourceStageCanvas.width)));
    ctx.save();
    roundRect(ctx, pad, 198, drawW, drawH, 28);
    ctx.clip();
    ctx.drawImage(sourceStageCanvas, pad, 198, drawW, drawH);
    ctx.restore();
  }

  ctx.fillStyle = '#3B322C';
  ctx.font = 'bold 62px Georgia, "Microsoft YaHei", serif';
  ctx.fillText(state.title || 'LITTLE MEMORY', W / 2, 1730);

  ctx.fillStyle = '#7D7066';
  ctx.font = '30px "Microsoft YaHei", sans-serif';
  ctx.fillText(`“ ${state.subtitle || '把最温柔的一刻装进私人盲盒'} ”`, W / 2, 1806);

  ctx.fillStyle = '#9A794C';
  ctx.font = '24px Consolas, monospace';
  ctx.fillText(`FOR ${state.toName || 'YOU'}  ·  EDITION NO. ${state.serialNo || 'MB-2026-0142'}  ·  ${state.coords || ''}`, W / 2, 1965);

  return c;
}

// ---------- 内部绘图辅助函数 ----------
function drawCoverImg(ctx, img, x, y, w, h) {
  const sw = img.width || 320, sh = img.height || 320;
  const r = Math.max(w / sw, h / sh);
  ctx.drawImage(img, x + (w - sw * r) / 2, y + (h - sh * r) / 2, sw * r, sh * r);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapCanvasLines(ctx, text, cx, y, maxW, lineH, maxLines) {
  let line = '', row = 0;
  for (const ch of Array.from(text)) {
    if (ctx.measureText(line + ch).width > maxW) {
      ctx.fillText(line, cx, y + row * lineH);
      line = ch; row++;
      if (row >= maxLines) return;
    } else line += ch;
  }
  if (line && row < maxLines) ctx.fillText(line, cx, y + row * lineH);
}

function wrapCanvasLinesLeft(ctx, text, x, y, maxW, lineH, maxLines) {
  let line = '', row = 0;
  for (const ch of Array.from(text)) {
    if (ctx.measureText(line + ch).width > maxW) {
      ctx.fillText(line, x, y + row * lineH);
      line = ch; row++;
      if (row >= maxLines) return;
    } else line += ch;
  }
  if (line && row < maxLines) ctx.fillText(line, x, y + row * lineH);
}

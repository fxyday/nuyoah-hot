// ============================================================
// 360° 可旋转 3D 立体丝带花结礼盒渲染引擎（复刻原片「包在盒子上」）
// 支持：鼠标/触屏按住任意角度旋转、3种礼盒比例、5款丝带色、花结中心同步印上定制头像
// ============================================================

export const BOX_SHAPES = [
  { id: 'classic', name: '经典礼盒', w: 280, h: 132, d: 205 },
  { id: 'cube', name: '正方香水盒', w: 215, h: 185, d: 215 },
  { id: 'flat', name: '画册扁礼盒', w: 300, h: 86, d: 225 }
];

export const RIBBON_THEMES = [
  { id: 'blue', name: '海盐冰蓝', band: '#7FA9E8', light: '#BFD7FF', rosette: ['#8BB4F0', '#BBD6FF', '#DCE9FF'] },
  { id: 'pink', name: '甜心樱粉', band: '#F58EB0', light: '#FFC8DA', rosette: ['#F58EB0', '#FFB8CE', '#FFE0EA'] },
  { id: 'multi', name: '马卡龙彩虹', band: '#F7A8C4', light: '#FFE3EE', rosette: ['#FF9BB8', '#FFE07D', '#8FD3F4', '#B5E8C3'] },
  { id: 'red', name: '圣诞丝绒红', band: '#D93848', light: '#FF8A96', rosette: ['#D93848', '#F26B78', '#FFD166'] },
  { id: 'gold', name: '香槟流金', band: '#E3B04B', light: '#FFE6A3', rosette: ['#E3B04B', '#F8D57E', '#FFF3CD'] }
];

export function createGiftBox3DController(container) {
  let rotX = -24;
  let rotY = -28;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  let currentShape = BOX_SHAPES[0];
  let currentRibbon = RIBBON_THEMES[0];
  let paperDataUrl = '';
  let badgeDataUrl = '';

  container.innerHTML = `
    <div class="box3d-viewport" id="box3dViewport">
      <div class="box3d-floor-shadow" id="box3dShadow"></div>
      <div class="box3d-pivot" id="box3dPivot">
        <div class="box3d-face box3d-front">
          <div class="box3d-ribbon-v"></div>
        </div>
        <div class="box3d-face box3d-back">
          <div class="box3d-ribbon-v"></div>
        </div>
        <div class="box3d-face box3d-right">
          <div class="box3d-ribbon-v"></div>
        </div>
        <div class="box3d-face box3d-left">
          <div class="box3d-ribbon-v"></div>
        </div>
        <div class="box3d-face box3d-bottom"></div>
        <div class="box3d-face box3d-top">
          <div class="box3d-ribbon-cross-x"></div>
          <div class="box3d-ribbon-cross-y"></div>
          <!-- 顶部立体褶皱花结与中心头像徽章（原片同款） -->
          <div class="box3d-rosette" id="box3dRosette">
            <canvas class="box3d-rosette-cvs" id="box3dRosetteCvs" width="210" height="240"></canvas>
          </div>
        </div>
      </div>
      <div class="box3d-drag-tip">🖐️ 按住拖动礼盒可以 360° 转着看包裹效果</div>
    </div>
  `;

  const viewport = container.querySelector('#box3dViewport');
  const pivot = container.querySelector('#box3dPivot');
  const rosetteCvs = container.querySelector('#box3dRosetteCvs');
  const faces = Array.from(container.querySelectorAll('.box3d-face'));

  function applyTransform() {
    pivot.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }

  function applyGeometry() {
    const { w, h, d } = currentShape;
    pivot.style.setProperty('--bw', `${w}px`);
    pivot.style.setProperty('--bh', `${h}px`);
    pivot.style.setProperty('--bd', `${d}px`);
    pivot.style.setProperty('--rib-main', currentRibbon.band);
    pivot.style.setProperty('--rib-light', currentRibbon.light);
    applyTransform();
  }

  function drawRosetteBow(avatarImg) {
    const ctx = rosetteCvs.getContext('2d');
    const W = rosetteCvs.width;
    const H = rosetteCvs.height;
    ctx.clearRect(0, 0, W, H);

    const cx = 105;
    const cy = 88;
    const palette = currentRibbon.rosette;

    // 1. 垂落的多条彩色波点丝带尾巴
    const tails = [
      { ang: 0.42, len: 122, w: 22, c: palette[0] },
      { ang: 0.16, len: 132, w: 24, c: palette[1 % palette.length] },
      { ang: -0.14, len: 128, w: 24, c: palette[2 % palette.length] },
      { ang: -0.40, len: 118, w: 22, c: palette[3 % palette.length] }
    ];
    tails.forEach(t => {
      ctx.save();
      ctx.translate(cx, cy + 12);
      ctx.rotate(t.ang);
      ctx.shadowColor = 'rgba(30,40,70,0.16)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.moveTo(-t.w / 2, 0);
      ctx.lineTo(t.w / 2, 0);
      ctx.lineTo(t.w * 0.62, t.len);
      ctx.lineTo(0, t.len - 12);
      ctx.lineTo(-t.w * 0.62, t.len);
      ctx.closePath();
      ctx.fill();

      // 丝带白色细波点装饰
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let py = 24; py < t.len - 16; py += 16) {
        ctx.beginPath();
        ctx.arc(-4, py, 2, 0, Math.PI * 2);
        ctx.arc(5, py + 7, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 2. 外圈立体百褶花瓣环
    const petals = 16;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = palette[i % palette.length];
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -40, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. 内圈白色蕾丝衬底 + 中心定制头像圆章（复刻原片花结中央印头像设计！）
    ctx.save();
    ctx.shadowColor = 'rgba(25,35,65,0.22)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = currentRibbon.band;
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (avatarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 27, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(cx - 27, cy - 27, 54, 54);
      ctx.drawImage(avatarImg, cx - 28, cy - 28, 56, 56);
      ctx.restore();
    } else {
      ctx.fillStyle = currentRibbon.band;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎁', cx, cy + 1);
    }
  }

  // 鼠标与触屏 360° 拖拽交互
  const onDown = (e) => {
    dragging = true;
    const pt = e.touches ? e.touches[0] : e;
    lastX = pt.clientX;
    lastY = pt.clientY;
  };
  const onMove = (e) => {
    if (!dragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - lastX;
    const dy = pt.clientY - lastY;
    lastX = pt.clientX;
    lastY = pt.clientY;
    rotY += dx * 0.55;
    rotX = Math.max(-78, Math.min(25, rotX - dy * 0.45));
    applyTransform();
  };
  const onUp = () => { dragging = false; };

  viewport.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  viewport.addEventListener('touchstart', onDown, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('touchend', onUp);

  applyGeometry();
  drawRosetteBow(null);

  return {
    updateTexture(sheetCanvas, primaryStickerCanvas) {
      paperDataUrl = sheetCanvas.toDataURL('image/jpeg', 0.88);
      faces.forEach(f => {
        f.style.backgroundImage = `url(${paperDataUrl})`;
      });
      drawRosetteBow(primaryStickerCanvas || null);
    },
    setBoxShape(shapeId) {
      currentShape = BOX_SHAPES.find(s => s.id === shapeId) || BOX_SHAPES[0];
      applyGeometry();
    },
    setRibbonTheme(ribbonId, primaryStickerCanvas) {
      currentRibbon = RIBBON_THEMES.find(r => r.id === ribbonId) || RIBBON_THEMES[0];
      applyGeometry();
      drawRosetteBow(primaryStickerCanvas || null);
    },
    resetView() {
      rotX = -24;
      rotY = -28;
      applyTransform();
    }
  };
}

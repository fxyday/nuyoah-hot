// ============================================================
// 展馆 03：《流金珐琅旅拍勋章 × 刷爆朋友圈 3:4 艺术双联卡》
// 灵感直接源自 才貌双全王老思 8.8万赞爆款结构：
// - 3:4 美术馆双联分屏海报：上半部分高清原图旅拍/宠物/情侣照 + 下半部分温暖棉纸上的立体雕塑感【24K流金珐琅徽章】
// - 4 种爆款艺术工艺一键切换：流金珐琅勋章 / 透明水彩明信片 / 蓝图数字线框 / 复古压纹藏书票
// - 虚拟转实体闭环：支持导出「3:4 朋友圈海报」「300dpi 装裱画 PDF」「透明底实体烤漆徽章/冰箱贴定做图纸 PNG」！
// ============================================================

export const ENAMEL_STYLES = [
  { id: 'enamel', name: '🏅 流金珐琅勋章', desc: '24K 立体金丝隔断 + 烤漆釉面反光' },
  { id: 'watercolor', name: '🎨 透明水彩明信片', desc: '手绘水彩晕染 + 复古邮戳明信片' },
  { id: 'blueprint', name: '📐 蓝图数字线框', desc: '赛博测绘蓝图等高线 + 经纬标尺' },
  { id: 'exlibris', name: '📜 复古压纹藏书票', desc: '欧洲版画藏书印 + 私人典藏编号' }
];

export const ENAMEL_PRESETS = {
  lisbon: {
    label: '🚃 城市漫游纪念章',
    mainTitle: 'SHANGHAI',
    subTitle: 'AUTUMN WALK · 2026',
    quote: '在梧桐落叶的街角，收藏这一瞬温柔的晚风',
    coords: '31.23°N · 121.47°E',
    ribbonText: 'MEMORY 2026'
  },
  pet: {
    label: '🐾 毛孩子荣誉勋章',
    mainTitle: 'MEOW KING',
    subTitle: 'CHIEF HAPPINESS OFFICER',
    quote: '谢谢你来到我的世界，成为我每天回家最软的期待',
    coords: 'HOME · FOREVER',
    ribbonText: 'BEST PET EVER'
  },
  love: {
    label: '💘 恋爱纪念日胸针',
    mainTitle: 'OUR STORY',
    subTitle: 'ANNIVERSARY EDITION',
    quote: '把我们的第 365 天铸进一枚永不褪色的流金徽章',
    coords: 'LOVE · NO.0520',
    ribbonText: 'ONLY FOR YOU'
  }
};

/**
 * 从上传照片自动提取 3 个高级宝石色（用于珐琅釉面与水彩配色，保证原图与徽章高度和谐）
 */
function sampleDominantColors(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 24, 24);
    const d = ctx.getImageData(0, 0, 24, 24).data;

    const getHex = (px, py) => {
      const idx = (py * 24 + px) * 4;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      return `rgb(${r},${g},${b})`;
    };
    return [getHex(6, 6), getHex(12, 12), getHex(17, 17)];
  } catch {
    return ['#2B5B84', '#D97757', '#3D6B5E'];
  }
}

/**
 * 渲染 3:4 朋友圈刷屏级双联艺术海报 Canvas（上半原图 + 下半高定实体工艺品）
 */
export function renderEnamelPosterCanvas(state, photoImg, targetW = 1080, targetH = 1440) {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  const sc = targetW / 1080;

  ctx.save();
  ctx.scale(sc, sc);
  const W = 1080, H = 1440;
  const colors = photoImg ? sampleDominantColors(photoImg) : ['#2A4B7C', '#C96F53', '#3E6B5E'];

  // 暖象牙美术馆棉纸背景
  ctx.fillStyle = state.styleId === 'blueprint' ? '#0C2340' : '#F6F2EA';
  ctx.fillRect(0, 0, W, H);

  // 细微纸张颗粒肌理
  ctx.fillStyle = state.styleId === 'blueprint' ? 'rgba(255,255,255,0.03)' : 'rgba(120,100,80,0.025)';
  for (let i = 0; i < 180; i++) {
    ctx.fillRect((i * 197) % W, (i * 311) % H, 3, 3);
  }

  // ===== 上半部分：3:4 极简画廊原图画幅 =====
  const pX = 64, pY = 64, pW = W - 128, pH = 590;
  ctx.save();
  ctx.shadowColor = 'rgba(25, 20, 15, 0.14)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(pX - 10, pY - 10, pW + 20, pH + 20);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(pX, pY, pW, pH);
  ctx.clip();
  if (photoImg) {
    const sw = photoImg.width || 320, sh = photoImg.height || 320;
    const ratio = Math.max(pW / sw, pH / sh);
    ctx.drawImage(photoImg, pX + (pW - sw * ratio) / 2, pY + (pH - sh * ratio) / 2, sw * ratio, sh * ratio);
  }
  ctx.restore();

  // 原图下方极简编辑标尺栏
  const metaY = pY + pH + 44;
  const inkMain = state.styleId === 'blueprint' ? '#E2F1FF' : '#26231F';
  const inkSub = state.styleId === 'blueprint' ? '#7DD3FC' : '#7C7368';

  ctx.fillStyle = inkSub;
  ctx.font = 'bold 19px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coords || '31.23°N · 121.47°E'}`, pX, metaY);

  ctx.textAlign = 'right';
  ctx.fillText(`ARCHIVE NO. ${state.serialNo || 'EN-2026-0418'}`, W - pX, metaY);

  // 细分割线
  ctx.strokeStyle = state.styleId === 'blueprint' ? 'rgba(125,211,252,0.28)' : 'rgba(120,105,90,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pX, metaY + 18);
  ctx.lineTo(W - pX, metaY + 18);
  ctx.stroke();

  // ===== 下半部分：根据所选艺术工艺渲染高定实体藏品 =====
  const cx = W / 2;
  const cy = 1018;

  if (state.styleId === 'watercolor') {
    drawWatercolorPostcard(ctx, cx, cy, photoImg, state, colors);
  } else if (state.styleId === 'blueprint') {
    drawBlueprintContour(ctx, cx, cy, photoImg, state);
  } else if (state.styleId === 'exlibris') {
    drawExLibrisPlate(ctx, cx, cy, photoImg, state, colors);
  } else {
    drawCloisonneEnamelPin(ctx, cx, cy, 220, photoImg, state, colors);
  }

  // 底部诗意寄语与品牌微雕签
  ctx.fillStyle = inkMain;
  ctx.font = 'italic 26px Georgia, "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`“ ${state.quote || '把最闪耀的一瞬，铸成可以握在手心的私物'} ”`, W / 2, 1345);

  ctx.fillStyle = inkSub;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`ATELIER NO.01  ·  ${state.mainTitle || 'MEMORY'}  ·  PRIVATE EDITION`, W / 2, 1396);

  ctx.restore();
  return canvas;
}

/**
 * 独立透明底 24K 流金珐琅勋章图纸导出（可直接发给淘宝烤漆徽章/冰箱贴工厂 15 元定做实物！）
 */
export function renderStandaloneBadgeBlueprint(state, photoImg) {
  const size = 1200;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const colors = photoImg ? sampleDominantColors(photoImg) : ['#2A4B7C', '#C96F53', '#3E6B5E'];
  drawCloisonneEnamelPin(ctx, size / 2, size / 2, 430, photoImg, state, colors);
  return c;
}

/**
 * 绘制立体 24K 金丝景泰蓝流金珐琅勋章（带凸起金属倒角高光、烤漆微釉层、雕花丝带铭牌）
 */
function drawCloisonneEnamelPin(ctx, cx, cy, r, photoImg, state, colors) {
  ctx.save();
  // 真实桌面环境光遮蔽软阴影
  ctx.shadowColor = 'rgba(42, 32, 22, 0.28)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 10;
  ctx.shadowOffsetY = 22;

  // 外圈 24K 烫金立体浮雕金属边（齿轮/盾徽圆章）
  const goldG = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  goldG.addColorStop(0, '#FFF4C4');
  goldG.addColorStop(0.28, '#E0B84C');
  goldG.addColorStop(0.55, '#9A7218');
  goldG.addColorStop(0.82, '#F7DC80');
  goldG.addColorStop(1, '#B38720');

  ctx.fillStyle = goldG;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 内层深色釉面外环（刻城市名/主题名）
  ctx.fillStyle = '#1E2A3B';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.90, 0, Math.PI * 2);
  ctx.fill();

  // 金属细内圈分隔丝（景泰蓝掐丝工艺感）
  ctx.strokeStyle = goldG;
  ctx.lineWidth = r * 0.032;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // 中心艺术化珐琅烤漆主画幅（原图经柔和釉面提亮 + 掐丝网格感）
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.70, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = colors[0];
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (photoImg) {
    ctx.filter = 'contrast(1.18) saturate(1.32)';
    const sw = photoImg.width || 320, sh = photoImg.height || 320;
    const minS = Math.min(sw, sh);
    ctx.drawImage(photoImg, (sw - minS) / 2, (sh - minS) / 2, minS, minS, cx - r * 0.72, cy - r * 0.72, r * 1.44, r * 1.44);
    ctx.filter = 'none';
  }
  // 釉面玻璃穹顶斜向高光
  const domeG = ctx.createLinearGradient(cx - r * 0.7, cy - r * 0.7, cx + r * 0.5, cy + r * 0.5);
  domeG.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
  domeG.addColorStop(0.32, 'rgba(255, 255, 255, 0.06)');
  domeG.addColorStop(0.65, 'rgba(0, 0, 0, 0.04)');
  domeG.addColorStop(1, 'rgba(255, 240, 190, 0.22)');
  ctx.fillStyle = domeG;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  // 顶部圆弧金色标题字
  ctx.save();
  ctx.fillStyle = '#FCE69B';
  ctx.font = `bold ${Math.round(r * 0.12)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawArcText(ctx, (state.mainTitle || 'SHANGHAI').toUpperCase().slice(0, 14), cx, cy, r * 0.81, -Math.PI / 2, 0.14);
  ctx.restore();

  // 底部立体金属卷轴丝带铭牌
  const bw = r * 1.56, bh = r * 0.30;
  const by = cy + r * 0.62;
  ctx.save();
  ctx.shadowColor = 'rgba(30,22,12,0.32)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  // 金色金属飘带底框
  ctx.fillStyle = goldG;
  roundRect(ctx, cx - bw / 2, by - bh / 2, bw, bh, bh * 0.36);
  ctx.fill();
  ctx.restore();

  // 内层烤漆深蓝底 + 金字
  ctx.fillStyle = '#182232';
  roundRect(ctx, cx - bw / 2 + 8, by - bh / 2 + 8, bw - 16, bh - 16, bh * 0.26);
  ctx.fill();

  ctx.fillStyle = '#FFF0B8';
  ctx.font = `bold ${Math.round(r * 0.135)}px Georgia, "Microsoft YaHei", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((state.ribbonText || 'MEMORY 2026').slice(0, 18), cx, by + 1);

  // 徽章左右两颗 24K 星星铆钉
  ctx.fillStyle = '#FFF3BF';
  ctx.font = `${Math.round(r * 0.10)}px sans-serif`;
  ctx.fillText('★', cx - r * 0.81, cy);
  ctx.fillText('★', cx + r * 0.81, cy);
}

function drawArcText(ctx, str, cx, cy, radius, centerAngle, stepRad) {
  const chars = Array.from(str);
  const total = (chars.length - 1) * stepRad;
  chars.forEach((ch, idx) => {
    const a = centerAngle - total / 2 + idx * stepRad;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
}

function drawWatercolorPostcard(ctx, cx, cy, photoImg, state, colors) {
  const w = 820, h = 470;
  const x = cx - w / 2, y = cy - h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(60, 50, 40, 0.15)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFDF8';
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // 水彩柔雾晕染圆斑
  colors.forEach((col, i) => {
    const g = ctx.createRadialGradient(x + 180 + i * 210, y + 210, 20, x + 180 + i * 210, y + 210, 210);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  });

  // 左侧透明水彩质感照片
  if (photoImg) {
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x + 36, y + 40, 390, 390, 14);
    ctx.clip();
    ctx.filter = 'saturate(1.25) contrast(0.92) brightness(1.06)';
    const sw = photoImg.width || 320, sh = photoImg.height || 320;
    const minS = Math.min(sw, sh);
    ctx.drawImage(photoImg, (sw - minS) / 2, (sh - minS) / 2, minS, minS, x + 36, y + 40, 390, 390);
    ctx.filter = 'none';
    ctx.restore();
  }

  // 右侧复古明信片邮票与手写栏
  ctx.strokeStyle = 'rgba(130, 115, 100, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 680, y + 40, 96, 116);
  ctx.fillStyle = '#8C7A6B';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('POST', x + 728, y + 92);
  ctx.fillText('2026', x + 728, y + 116);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2B2621';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(state.mainTitle || 'POSTCARD', x + 462, y + 215);
  ctx.fillStyle = '#6E6359';
  ctx.font = '21px "Microsoft YaHei", sans-serif';
  ctx.fillText(state.subTitle || 'WATERCOLOR EDITION', x + 462, y + 258);

  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 462, y + 315 + i * 44);
    ctx.lineTo(x + 776, y + 315 + i * 44);
    ctx.stroke();
  }
}

function drawBlueprintContour(ctx, cx, cy, photoImg, state) {
  const w = 840, h = 470;
  const x = cx - w / 2, y = cy - h / 2;

  // 精密测绘蓝图网格
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  ctx.lineWidth = 1;
  for (let gx = x; gx <= x + w; gx += 35) {
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }
  for (let gy = y; gy <= y + h; gy += 35) {
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, w, h);

  // 同心拓扑线框圆与青色滤镜影像
  if (photoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 250, cy, 175, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'grayscale(1) contrast(1.45) brightness(1.05)';
    const sw = photoImg.width || 320, sh = photoImg.height || 320;
    const minS = Math.min(sw, sh);
    ctx.drawImage(photoImg, (sw - minS) / 2, (sh - minS) / 2, minS, minS, x + 75, cy - 175, 350, 350);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 75, cy - 175, 350, 350);
    ctx.restore();
  }

  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 250, cy, 188, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.arc(x + 250, cy, 206, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#E0F2FE';
  ctx.font = 'bold 38px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.mainTitle || 'BLUEPRINT', x + 485, cy - 70);
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '22px Consolas, monospace';
  ctx.fillText(`REF // ${state.subTitle || 'WIREFRAME'}`, x + 485, cy - 22);
  ctx.fillText(`TAG // ${state.ribbonText || '2026'}`, x + 485, cy + 20);
  ctx.fillText(`COORD // ${state.coords || '31.23°N'}`, x + 485, cy + 62);
  ctx.fillText(`ID // ${state.serialNo || 'BP-0001'}`, x + 485, cy + 104);
}

function drawExLibrisPlate(ctx, cx, cy, photoImg, state, colors) {
  const w = 680, h = 480;
  const x = cx - w / 2, y = cy - h / 2;
  ctx.fillStyle = '#FAF5EC';
  ctx.strokeStyle = '#4A3528';
  ctx.lineWidth = 4;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);

  ctx.fillStyle = '#4A3528';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EX LIBRIS  //  私 人 藏 书 票', cx, y + 60);

  if (photoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, 128, 148, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'sepia(0.55) contrast(1.12)';
    const sw = photoImg.width || 320, sh = photoImg.height || 320;
    const minS = Math.min(sw, sh);
    ctx.drawImage(photoImg, (sw - minS) / 2, (sh - minS) / 2, minS, minS, cx - 148, cy - 156, 296, 296);
    ctx.filter = 'none';
    ctx.restore();
    ctx.strokeStyle = '#8A6748';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, 134, 154, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#3C2A20';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${state.mainTitle || 'COLLECTION'} · ${state.ribbonText || '2026'}`, cx, y + h - 42);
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

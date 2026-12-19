// ============================================================
// MUSE BOX · 真 3D WebGL 奶油私物盲盒与分层抽卡引擎
// 技术栈：Three.js (PBR 物理材质 + 程序化暖光摄影棚环境贴图) + GSAP (编排时间轴动画) + WebGL 粒子系统
// 核心能力：
//   1. 3D 奶油香槟盲盒卡包撕裂流光 + WebGL 花瓣金粉爆发 + 5 张真 3D 立体卡牌扇形弹出 & 翻面
//   2. 6 款女生私物真 3D 实体建模（分层贝母卡 / 星光水晶球 / 纸上微缩模型 / 香薰蜡烛 / 水彩明信片 / 24K珐琅胸针）
//   3. 360° 丝滑阻尼 3D 旋转 + Z 轴分层拆解（拆层）+ 实时 PBR 材质参数滑杆调节
//   4. 自动存入 localStorage 本地私人藏品卡册，零版权风险，纯本地加载不依赖外网 CDN
// ============================================================

import * as THREE from '../vendor/three.module.js';
import { playCelebrationChord, playChime } from './utils/audio.js';
import { allocateEditionSerial } from './utils/edition.js';
import { saveAlbumItem, compressSourceForAlbum, RARITY_META } from './utils/album.js';
import { MUSE_ARTIFACTS } from './musebox.js';

export const MATERIAL_PRESETS = {
  pearl: {
    id: 'pearl',
    label: '🤍 珍珠贝母',
    iridescence: 0.85,
    clearcoat: 0.92,
    metalness: 0.42,
    particles: 0.65,
    explode: 0
  },
  champagne: {
    id: 'champagne',
    label: '✨ 香槟流金',
    iridescence: 0.48,
    clearcoat: 0.82,
    metalness: 0.88,
    particles: 0.78,
    explode: 0
  },
  matte: {
    id: 'matte',
    label: '🥐 奶油磨砂',
    iridescence: 0.16,
    clearcoat: 0.22,
    metalness: 0.18,
    particles: 0.35,
    explode: 0
  },
  prism: {
    id: 'prism',
    label: '💎 碎钻流麻',
    iridescence: 1.0,
    clearcoat: 1.0,
    metalness: 0.72,
    particles: 1.0,
    explode: 0.55
  }
};

function getGsap() {
  return window.gsap || null;
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function drawCoverImage(ctx, src, x, y, w, h) {
  if (!src) return;
  const sw = src.naturalWidth || src.width || 1;
  const sh = src.naturalHeight || src.height || 1;
  const sr = sw / sh;
  const dr = w / h;
  let sx = 0, sy = 0, cw = sw, ch = sh;
  if (sr > dr) {
    cw = sh * dr;
    sx = (sw - cw) / 2;
  } else {
    ch = sw / dr;
    sy = (sh - ch) / 2;
  }
  ctx.drawImage(src, sx, sy, cw, ch, x, y, w, h);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxW, maxLines = 6) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    if (ctx.measureText(line + ch).width > maxW && line) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line += ch;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function makeCanvasTexture(cvs, srgb = true) {
  const tex = new THREE.CanvasTexture(cvs);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 程序化暖奶油法式摄影棚环境贴图（让 3D 金属/贝母/清漆/玻璃产生真实柔和窗光反射）
// ============================================================================
function createWarmStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf8f3eb);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xf7f1e7, side: THREE.BackSide })
  );
  envScene.add(dome);

  const addPanel = (color, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  // 顶部柔和天光柔光箱
  addPanel(0xffffff, 14, 10, [0, 9, 2], [Math.PI / 2, 0, 0]);
  // 左侧香槟暖阳反光板
  addPanel(0xffe7c7, 11, 9, [-9, 3, 4], [0, Math.PI / 2.4, 0]);
  // 右侧玫瑰珍珠冷暖平衡补光板
  addPanel(0xfce6eb, 10, 9, [9, 2, 4], [0, -Math.PI / 2.4, 0]);
  // 背后轮廓柔光带（赋予 3D 卡片厚边流金高光）
  addPanel(0xfff6e5, 16, 4, [0, 3, -9], [0, 0, 0]);
  // 底部暖米色桌面漫反射
  addPanel(0xeadfd1, 20, 20, [0, -8, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  return rt;
}

// ============================================================================
// 高质感程序化纹理生成器（零外部图片依赖，随用户照片与文案实时重绘）
// ============================================================================
function createSoftSparkleSpriteTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 96;
  cvs.height = 96;
  const ctx = cvs.getContext('2d');
  const cx = 48, cy = 48;

  // 柔和发光核心
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 44);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,248,236,0.85)');
  g.addColorStop(0.62, 'rgba(244,218,178,0.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);

  // 细微星芒十字
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 12); ctx.lineTo(cx, 84);
  ctx.moveTo(12, cy); ctx.lineTo(84, cy);
  ctx.stroke();

  return makeCanvasTexture(cvs, true);
}

/** 盲盒 3D 卡包封面纹理（奶油缎面 + 香槟烫金压纹） */
function createPackBodyTexture(state) {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');

  // 奶油珍珠缎面底
  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.45, '#F8F0E5');
  bg.addColorStop(0.75, '#F2E5D5');
  bg.addColorStop(1, '#EFE1CE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // 柔和珍珠斜向丝绸折光
  const sheen = ctx.createLinearGradient(0, 120, 768, 860);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.45)');
  sheen.addColorStop(0.54, 'rgba(247,225,228,0.26)');
  sheen.addColorStop(0.72, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 768, 1024);

  // 顶部虚线撕口提示区
  ctx.fillStyle = 'rgba(196,162,115,0.09)';
  ctx.fillRect(0, 0, 768, 90);
  ctx.strokeStyle = '#C4A273';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(32, 92);
  ctx.lineTo(736, 92);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#9C7B4F';
  ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('沿此处开启', 384, 66);

  // 双层香槟烫金法式边框
  drawRoundedRect(ctx, 42, 152, 684, 824, 34);
  ctx.strokeStyle = '#C6A270';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(ctx, 58, 168, 652, 792, 26);
  ctx.strokeStyle = 'rgba(198,162,112,0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 中央圆形珍珠浮雕徽章
  const cx = 384, cy = 472;
  const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 210);
  halo.addColorStop(0, 'rgba(255,255,255,0.92)');
  halo.addColorStop(0.65, 'rgba(245,232,216,0.45)');
  halo.addColorStop(1, 'rgba(245,232,216,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#C6A270';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 156, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(198,162,112,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 138, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#a57a4845';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 48; i++) {
    ctx.rotate(Math.PI / 24);
    ctx.beginPath();
    ctx.moveTo(0, 145);
    ctx.lineTo(0, i % 4 === 0 ? 153 : 149);
    ctx.stroke();
  }
  ctx.restore();

  // 名章字标
  ctx.fillStyle = '#946b3d';
  ctx.font = 'italic 700 84px Georgia, serif';
  ctx.fillText('M', cx, cy + 16);

  ctx.fillStyle = '#8F7047';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('MUSE BOX · ATELIER', cx, cy + 70);

  ctx.fillStyle = '#3B322C';
  ctx.font = '700 44px Georgia, "PingFang SC", serif';
  ctx.fillText('拾光奶油盲盒', cx, 710);

  ctx.fillStyle = '#8C7B6E';
  ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('内含五张藏卡 · 必含一张定制 SSR', cx, 760);

  // 底部封签编号卡槽
  ctx.beginPath();
  ctx.moveTo(260, 825);
  ctx.lineTo(508, 825);
  ctx.strokeStyle = 'rgba(151,112,52,0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#9E7D52';
  ctx.font = '700 22px Georgia, monospace';
  ctx.fillText(`EDITION NO. ${state.serialNo || 'MB-2026-0142'}`, cx, 858);

  ctx.fillStyle = '#7D7066';
  ctx.font = '500 20px "PingFang SC", sans-serif';
  ctx.fillText(`TO ${state.toName || '亲爱的你'}  ·  FROM ${state.fromName || '在乎你的人'}`, cx, 894);

  return makeCanvasTexture(cvs, true);
}

/** 盲盒卡包顶部压纹锯齿铝箔条纹理 */
function createCrimpFoilTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 96;
  const ctx = cvs.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, '#E3CCA8');
  g.addColorStop(0.25, '#F7EBD7');
  g.addColorStop(0.5, '#D7B786');
  g.addColorStop(0.75, '#FAF1E2');
  g.addColorStop(1, '#DFC49B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 96);

  // 压纹竖条
  for (let x = 0; x < 512; x += 12) {
    ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(145,112,68,0.16)';
    ctx.fillRect(x, 0, 5, 96);
  }
  return makeCanvasTexture(cvs, true);
}

/** 立体卡牌背面纹理（珍珠象牙白 + 烫金花纹 + 唯一编号 + 手写信） */
function createCardBackTexture(cardData) {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 1080;
  const ctx = cvs.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 768, 1080);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.5, '#F6EFE6');
  bg.addColorStop(1, cardData.rarity === 'SSR' ? '#e9d6be' : '#efe3d6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1080);

  // 细密菱格珍珠暗纹
  ctx.strokeStyle = 'rgba(165,124,72,0.17)';
  ctx.lineWidth = 1.5;
  for (let i = -1080; i < 1200; i += 44) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 1080, 1080); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + 1080, 0); ctx.lineTo(i, 1080); ctx.stroke();
  }

  // 外圈金边
  drawRoundedRect(ctx, 36, 36, 696, 1008, 36);
  ctx.strokeStyle = '#C7A371';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(ctx, 54, 54, 660, 972, 26);
  ctx.strokeStyle = 'rgba(163,122,71,0.59)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 顶部收藏证书标题
  ctx.textAlign = 'center';
  ctx.fillStyle = '#A68354';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('CERTIFICAT DE COLLECTION', 384, 134);

  // 中央星芒纹章
  ctx.strokeStyle = '#C7A371';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(384, 300, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();

  ctx.fillStyle = '#B8915B';
  ctx.font = 'italic 700 72px Georgia, serif';
  ctx.fillText('M', 384, 324);

  // 背面手写长信纸卡区
  drawRoundedRect(ctx, 92, 446, 584, 384, 24);
  ctx.fillStyle = 'rgba(255,253,247,0.70)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(199,163,113,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 淡雅信纸横线
  ctx.strokeStyle = 'rgba(196,162,115,0.16)';
  ctx.lineWidth = 1.5;
  for (let ly = 532; ly <= 758; ly += 46) {
    ctx.beginPath(); ctx.moveTo(126, ly); ctx.lineTo(642, ly); ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9E7D52';
  ctx.font = '700 24px "PingFang SC", sans-serif';
  ctx.fillText(`Dear ${cardData.toName || '亲爱的你'}：`, 128, 502);

  ctx.fillStyle = '#4B4038';
  ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  const lines = wrapTextLines(ctx, cardData.noteText || '愿这件小小的奶油私物，替我陪在你身边的每一个温柔瞬间。', 510, 5);
  lines.forEach((ln, i) => ctx.fillText(ln, 128, 566 + i * 46));

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8C7B6E';
  ctx.font = 'italic 600 24px Georgia, "PingFang SC", serif';
  ctx.fillText(`—— ${cardData.fromName || '在乎你的人'}`, 638, 796);

  // 底部唯一编号与防伪印记
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9E7D52';
  ctx.font = '700 24px Georgia, monospace';
  ctx.fillText(`NO. ${cardData.serialNo || 'MB-2026-0142'}`, 384, 916);

  ctx.fillStyle = '#A69A8E';
  ctx.font = '500 18px Georgia, serif';
  ctx.fillText('MUSE BOX · ATELIER', 384, 962);

  return makeCanvasTexture(cvs, true);
}

/** 立体卡牌核心画作层纹理（支持不同私物主题风格 + 用户照片） */
function createCardArtworkTexture(cardData, rawSource) {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 1080;
  const ctx = cvs.getContext('2d');

  const rarity = RARITY_META[cardData.rarity] || RARITY_META.SSR;

  // 暖象牙画廊卡底
  const bg = ctx.createLinearGradient(0, 0, 768, 1080);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.55, '#F9F3EA');
  bg.addColorStop(1, '#F1E6D8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1080);

  // 顶部稀有度胶囊 & 私物分类
  drawRoundedRect(ctx, 48, 44, 240, 48, 24);
  ctx.fillStyle = rarity.bg;
  ctx.fill();
  ctx.strokeStyle = rarity.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = rarity.color;
  ctx.font = '700 22px Georgia, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(rarity.label, 168, 76);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#796451';
  ctx.font = '600 20px Georgia, monospace';
  ctx.fillText(`NO. ${cardData.serialNo || 'MB-2026-0142'}`, 718, 76);

  // 中央大拱门画框（装入用户纪念照片 + 对应工艺滤镜氛围）
  const fx = 56, fy = 116, fw = 656, fh = 696;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(fx, fy + fh);
  ctx.lineTo(fx, fy + 160);
  ctx.quadraticCurveTo(fx, fy, fx + fw / 2, fy);
  ctx.quadraticCurveTo(fx + fw, fy, fx + fw, fy + 160);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.closePath();
  ctx.clip();

  if (rawSource) {
    drawCoverImage(ctx, rawSource, fx, fy, fw, fh);
  } else {
    const ph = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
    ph.addColorStop(0, '#F5E8DC');
    ph.addColorStop(1, '#E8D6C3');
    ctx.fillStyle = ph;
    ctx.fillRect(fx, fy, fw, fh);
  }

  // 根据不同私物风格叠加专属艺术光感
  if (cardData.artifactId === 'snowglobe') {
    const g = ctx.createRadialGradient(fx + fw * 0.5, fy + fh * 0.46, 80, fx + fw * 0.5, fy + fh * 0.5, 420);
    g.addColorStop(0, 'rgba(255,252,246,0.06)');
    g.addColorStop(0.7, 'rgba(255,244,228,0.18)');
    g.addColorStop(1, 'rgba(222,196,162,0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, fy, fw, fh);
    // 细碎雪光点
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    for (let i = 0; i < 42; i++) {
      const px = fx + ((i * 173) % fw);
      const py = fy + ((i * 251) % fh);
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cardData.artifactId === 'postcard') {
    // 水彩棉纸温柔暖白晕边
    const g = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, 160, fx + fw / 2, fy + fh / 2, 430);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(250,244,234,0.68)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, fy, fw, fh);
  } else if (cardData.artifactId === 'enamel') {
    // 24K 鎏金微光斜扫
    const g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
    g.addColorStop(0, 'rgba(255,244,214,0.22)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(196,154,96,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, fy, fw, fh);
  } else {
    // 奶油珍珠轻滤镜（保留人物/宠物面部通透感）
    const g = ctx.createLinearGradient(fx, fy, fx, fy + fh);
    g.addColorStop(0, 'rgba(255,252,245,0.14)');
    g.addColorStop(0.75, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(65,50,38,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, fy, fw, fh);
  }
  ctx.restore();

  // 拱门内缘纤细烫金描边
  ctx.beginPath();
  ctx.moveTo(fx, fy + fh);
  ctx.lineTo(fx, fy + 160);
  ctx.quadraticCurveTo(fx, fy, fx + fw / 2, fy);
  ctx.quadraticCurveTo(fx + fw, fy, fx + fw, fy + 160);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.closePath();
  ctx.strokeStyle = '#C9A776';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 底部杂志感文案区
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3B322C';
  ctx.font = '700 44px Georgia, "PingFang SC", serif';
  ctx.fillText(cardData.title || 'LITTLE MEMORY', 384, 886);

  ctx.fillStyle = '#695443';
  ctx.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(cardData.subtitle || '把这一刻装进温柔奶油盲盒', 384, 932);

  // 底部香槟分割线与坐标/署名
  ctx.strokeStyle = 'rgba(196,162,115,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 964);
  ctx.lineTo(628, 964);
  ctx.stroke();

  const artMeta = MUSE_ARTIFACTS.find(a => a.id === cardData.artifactId);
  ctx.fillStyle = '#866737';
  ctx.font = '600 20px Georgia, "PingFang SC", sans-serif';
  ctx.fillText(`${artMeta ? artMeta.name : '珍珠贝母典藏卡'}  ·  TO ${cardData.toName || '亲爱的你'}`, 384, 1006);

  return makeCanvasTexture(cvs, true);
}

/** 分层卡牌的浮雕烫金角饰 & 底部铭牌透明前景层（3D 拆层时独立悬浮在前！） */
function createCardOverlayFrameTexture(cardData) {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 1080;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 768, 1080);

  // 四角法式浮雕金边护角
  ctx.strokeStyle = '#D4AF7A';
  ctx.lineWidth = 7;
  const cornerLen = 84;
  const pad = 28;
  const drawCorner = (x, y, dx, dy) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * cornerLen, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * cornerLen);
    ctx.stroke();
    ctx.fillStyle = '#E8CCA0';
    ctx.beginPath();
    ctx.arc(x + dx * 16, y + dy * 16, 6, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCorner(pad, pad, 1, 1);
  drawCorner(768 - pad, pad, -1, 1);
  drawCorner(pad, 1080 - pad, 1, -1);
  drawCorner(768 - pad, 1080 - pad, -1, -1);

  // 精致四角星芒浮雕
  const drawStar = (sx, sy, r) => {
    ctx.fillStyle = 'rgba(232, 204, 158, 0.92)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.quadraticCurveTo(sx, sy, sx + r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + r);
    ctx.quadraticCurveTo(sx, sy, sx - r, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - r);
    ctx.fill();
  };
  drawStar(112, 168, 18);
  drawStar(656, 168, 14);
  drawStar(648, 760, 18);
  drawStar(124, 772, 12);

  // 底部浮雕香槟金属铭牌条
  drawRoundedRect(ctx, 184, 804, 400, 44, 22);
  const g = ctx.createLinearGradient(184, 804, 584, 848);
  g.addColorStop(0, '#E8D3B0');
  g.addColorStop(0.5, '#FFF8EC');
  g.addColorStop(1, '#D3AF7A');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#B89057';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#5F492E';
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✦  MUSE PRIVATE · ${cardData.rarity || 'SSR'}  ✦`, 384, 833);

  return makeCanvasTexture(cvs, true);
}

/** 珍珠贝母虹彩流麻镀膜透明层（给 3D 拆层与反光带来真实微光） */
function createPearlMaterial(clock, strength, map = null) {
  return new THREE.ShaderMaterial({
    defines: map ? { PEARL_ART: 1 } : {},
    transparent: !map,
    depthWrite: Boolean(map),
    uniforms: { clock, strength: { value: strength }, art: { value: map } },
    vertexShader: `
      varying vec2 surfaceUv;
      varying vec3 surfaceNormal;
      varying vec3 eye;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        surfaceUv = uv;
        eye = -view.xyz;
        surfaceNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      uniform float clock;
      uniform float strength;
      uniform sampler2D art;
      varying vec2 surfaceUv;
      varying vec3 surfaceNormal;
      varying vec3 eye;

      float grain(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec3 N = normalize(surfaceNormal);
        vec3 V = normalize(eye);
        float angle = 1.0 - abs(dot(N, V));
        vec2 uv = surfaceUv;
        float lamina = sin(uv.y * 15.0 + sin(uv.x * 9.0) * 1.2) * 0.10;
        float wave = uv.x * 0.78 + uv.y * 0.42 + N.x * 0.86 + N.y * 0.44
          + lamina - clock * 0.057;
        float band = pow(0.5 + 0.5 * cos(wave * 6.2832), 7.0);
        vec3 prism = 0.73 + 0.25 * cos(6.2832 * (wave + angle * 1.12 + vec3(0.04, 0.39, 0.70)));
        prism = mix(vec3(1.0, 0.89, 0.75), prism, 0.79);
        vec2 grid = uv * vec2(102.0, 147.0);
        vec2 cell = floor(grid);
        float seed = grain(cell);
        vec2 offset = vec2(grain(cell + 19.0), grain(cell + 42.0)) * 0.45 + 0.275;
        float facet = (1.0 - smoothstep(0.06, 0.34, length(fract(grid) - offset))) * step(0.953, seed);
        float flash = facet * pow(0.5 + 0.5 * cos(seed * 63.0 + clock * 2.1 + N.x * 12.0), 5.0);
        float windowLight = pow(max(0.0, dot(reflect(-V, N), normalize(vec3(-0.39, 0.30, 1.0)))), 22.0);
        float lobe = band * (0.28 + angle * 0.46) + flash * 0.94;
        #ifdef PEARL_ART
          vec3 paper = texture2D(art, uv).rgb;
          float key = 0.82 + 0.18 * max(0.0, dot(N, normalize(vec3(-0.3, 0.55, 1.0))));
          float protection = smoothstep(0.04, 0.76, dot(paper, vec3(0.2126, 0.7152, 0.0722)));
          float glaze = min(0.34, lobe * strength * mix(0.42, 0.98, protection));
          vec3 glint = vec3(1.0, 0.91, 0.79) * (flash * 0.18 + windowLight * band * 0.10);
          gl_FragColor = vec4(mix(paper * key, prism, glaze) + glint * strength, 1.0);
        #else
          float inset = min(min(uv.x, 1.0-uv.x), min(uv.y, 1.0-uv.y));
          float rim = 1.0 - smoothstep(0.026, 0.052, inset);
          float alpha = (0.018 + lobe * 0.83 + rim * 0.23 + windowLight * band * 0.12) * strength;
          gl_FragColor = vec4(prism, min(alpha, 0.68));
        #endif
        #include <colorspace_fragment>
      }
    `
  });
}

function createBokehMaterial(geometry, clock, viewportHeight, size, opacity) {
  const count = geometry.attributes.position.count;
  const seed = Float32Array.from({ length: count }, () => Math.random());
  geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  geometry.setAttribute('particleAlpha', new THREE.BufferAttribute(new Float32Array(count).fill(1), 1));
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms: { clock, viewportHeight, size: { value: size }, opacity: { value: opacity } },
    vertexShader: `
      attribute float seed;
      attribute float particleAlpha;
      uniform float clock;
      uniform float viewportHeight;
      uniform float size;
      uniform float opacity;
      varying vec3 tint;
      varying float glow;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        float focus = smoothstep(0.25, 4.4, abs(view.z + 7.5));
        float pulse = 0.72 + 0.28 * sin(clock * (1.2 + seed) + seed * 55.0);
        gl_PointSize = clamp(size * viewportHeight / -view.z * (0.40 + seed * 0.78 + focus * 0.54), 1.0, 28.0);
        gl_Position = projectionMatrix * view;
        glow = particleAlpha * opacity * pulse * mix(1.0, 0.64, focus) * mix(0.21, 1.0, seed);
        tint = color;
      }
    `,
    fragmentShader: `
      varying vec3 tint;
      varying float glow;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float disk = (1.0 - smoothstep(0.32, 1.0, r)) * 0.61;
        float center = exp(-r * r * 8.6) * 0.39;
        gl_FragColor = vec4(tint, (disk + center) * glow);
        #include <colorspace_fragment>
      }
    `
  });
}

/** 水彩明信片正面纹理（横版棉纸水彩） */
function createPostcardFrontTexture(state, rawSource) {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 680;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = '#FCF9F3';
  ctx.fillRect(0, 0, 1024, 680);

  // 纸纹微粒
  ctx.fillStyle = 'rgba(180,160,135,0.06)';
  for (let i = 0; i < 600; i++) {
    ctx.fillRect((i * 73) % 1024, (i * 131) % 680, 3, 2);
  }

  ctx.save();
  drawRoundedRect(ctx, 46, 44, 932, 486, 12);
  ctx.clip();
  drawCoverImage(ctx, rawSource, 46, 44, 932, 486);
  const vg = ctx.createRadialGradient(512, 286, 220, 512, 286, 540);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(1, 'rgba(252,248,240,0.56)');
  ctx.fillStyle = vg;
  ctx.fillRect(46, 44, 932, 486);
  ctx.restore();

  ctx.strokeStyle = 'rgba(196,162,115,0.5)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 46, 44, 932, 486, 12);
  ctx.stroke();

  ctx.fillStyle = '#3B322C';
  ctx.font = 'italic 700 38px Georgia, "PingFang SC", serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.title || 'SYDNEY AUTUMN', 52, 594);

  ctx.fillStyle = '#8C7B6E';
  ctx.font = '500 22px "PingFang SC", sans-serif';
  ctx.fillText(state.subtitle || '寄给最重要的人', 52, 634);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#A68354';
  ctx.font = '600 20px Georgia, monospace';
  ctx.fillText(`POSTCARD · NO.${state.serialNo || 'MB-2026-0142'}`, 972, 616);

  return makeCanvasTexture(cvs, true);
}

/** 水彩明信片背面纹理（邮票 + 邮戳 + 手写长信） */
function createPostcardBackTexture(state) {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 680;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, 1024, 680);

  // 中央竖分割线
  ctx.strokeStyle = 'rgba(196,162,115,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(560, 56);
  ctx.lineTo(560, 624);
  ctx.stroke();

  // 左侧手写信区
  ctx.fillStyle = '#9E7D52';
  ctx.font = '700 26px "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`To ${state.toName || '亲爱的你'}：`, 64, 114);

  ctx.fillStyle = '#4B4038';
  ctx.font = '500 25px "PingFang SC", "Microsoft YaHei", sans-serif';
  const lines = wrapTextLines(ctx, state.noteText || '把这一瞬间做成明信片寄给你。', 460, 7);
  lines.forEach((ln, i) => ctx.fillText(ln, 64, 178 + i * 54));

  ctx.fillStyle = '#8A7868';
  ctx.font = 'italic 600 24px Georgia, "PingFang SC", serif';
  ctx.fillText(`From ${state.fromName || '在乎你的人'}`, 64, 594);

  // 右上角齿孔邮票
  drawRoundedRect(ctx, 816, 62, 136, 166, 6);
  ctx.fillStyle = '#F5E7DD';
  ctx.fill();
  ctx.strokeStyle = '#C4A273';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#B08755';
  ctx.font = 'italic 700 50px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('M', 884, 152);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('AIR MAIL', 884, 198);

  // 圆形邮戳
  ctx.strokeStyle = 'rgba(180,140,104,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(766, 196, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(155,118,80,0.75)';
  ctx.font = '700 15px Georgia, monospace';
  ctx.fillText('MUSE POST', 766, 192);
  ctx.fillText('2026', 766, 214);

  // 右下地址栏横线
  ctx.strokeStyle = 'rgba(196,162,115,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 340 + i * 68;
    ctx.beginPath(); ctx.moveTo(616, y); ctx.lineTo(954, y); ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7D7066';
  ctx.font = '600 22px Georgia, "PingFang SC", serif';
  ctx.fillText(state.title || 'LITTLE MEMORY', 624, 326);
  ctx.fillText(state.coords || 'MUSE PRIVATE EDITION', 624, 394);
  ctx.fillText(`EDITION NO. ${state.serialNo || 'MB-2026-0142'}`, 624, 462);

  return makeCanvasTexture(cvs, true);
}

/** 香薰蜡烛瓶身定制标签纹理 */
function createCandleLabelTexture(state, rawSource) {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 512;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = '#F7F1E7';
  ctx.fillRect(0, 0, 1024, 512);

  // 中央法式香氛标签纸区域（居中环绕瓶身正面）
  const lx = 262, ly = 44, lw = 500, lh = 424;
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(lx, ly, lw, lh);
  ctx.strokeStyle = '#C9A776';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx + 12, ly + 12, lw - 24, lh - 24);

  // 顶部小圆形照片徽章
  ctx.save();
  ctx.beginPath();
  ctx.arc(512, 162, 74, 0, Math.PI * 2);
  ctx.clip();
  drawCoverImage(ctx, rawSource, 438, 88, 148, 148);
  ctx.restore();
  ctx.strokeStyle = '#C9A776';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 162, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3B322C';
  ctx.font = '700 32px Georgia, "PingFang SC", serif';
  ctx.fillText(state.title || 'SYDNEY AUTUMN', 512, 286);

  ctx.fillStyle = '#9E7D52';
  ctx.font = '600 18px Georgia, monospace';
  ctx.fillText(`PRIVATE SCENTED CANDLE · NO.${state.serialNo || '0142'}`, 512, 322);

  ctx.fillStyle = '#6E6056';
  ctx.font = '500 18px "PingFang SC", sans-serif';
  const noteLines = wrapTextLines(ctx, state.scentNotes || '前调：白桃晨露 · 中调：晚风白茶 · 后调：暖木雪松', 420, 2);
  noteLines.forEach((ln, i) => ctx.fillText(ln, 512, 366 + i * 28));

  ctx.fillStyle = '#A69A8E';
  ctx.font = 'italic 500 17px Georgia, serif';
  ctx.fillText(`Hand-poured for ${state.toName || 'You'} · 220g / 7.7 oz`, 512, 438);

  return makeCanvasTexture(cvs, true);
}

/** 纸上微缩模型：前景拱门镂空遮罩纹理 */
function createDioramaArchTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 768;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 768, 768);

  // 外框奶油雕塑纸雕拱门
  ctx.fillStyle = '#FAF5EC';
  drawRoundedRect(ctx, 20, 20, 728, 728, 36);
  ctx.fill();

  // 镂空中间浪漫圆拱窗
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.moveTo(116, 650);
  ctx.lineTo(116, 290);
  ctx.arc(384, 290, 268, Math.PI, 0, false);
  ctx.lineTo(652, 650);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = '#C8A472';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(116, 650);
  ctx.lineTo(116, 290);
  ctx.arc(384, 290, 268, Math.PI, 0, false);
  ctx.lineTo(652, 650);
  ctx.closePath();
  ctx.stroke();

  // 底部浮雕铭文字
  ctx.fillStyle = '#8F7047';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MUSE PAPER DIORAMA · HANDCRAFTED DEPTH', 384, 706);

  return makeCanvasTexture(cvs, true);
}

/** 纸上微缩模型：中景云朵枝叶剪影层 */
function createDioramaMidTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 768;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, 768, 768);

  // 柔和奶油云朵（顶部左右角）
  ctx.fillStyle = 'rgba(255,253,249,0.92)';
  const cloud = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x, y, 42 * s, 0, Math.PI * 2);
    ctx.arc(x + 36 * s, y - 10 * s, 34 * s, 0, Math.PI * 2);
    ctx.arc(x - 36 * s, y + 4 * s, 30 * s, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(190, 170, 1.15);
  cloud(586, 210, 0.95);

  // 底部微缩花瓣草坡纸雕
  const g = ctx.createLinearGradient(0, 560, 0, 740);
  g.addColorStop(0, '#EFE4D6');
  g.addColorStop(1, '#E2D2BF');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(60, 740);
  ctx.quadraticCurveTo(230, 580, 400, 645);
  ctx.quadraticCurveTo(560, 575, 708, 740);
  ctx.closePath();
  ctx.fill();

  return makeCanvasTexture(cvs, true);
}

/** 24K 珐琅胸针圆形艺术表面纹理 */
function createEnamelFaceTexture(state, rawSource) {
  const cvs = document.createElement('canvas');
  cvs.width = 768;
  cvs.height = 768;
  const ctx = cvs.getContext('2d');
  const cx = 384, cy = 384;

  ctx.fillStyle = '#F7EFE4';
  ctx.fillRect(0, 0, 768, 768);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 332, 0, Math.PI * 2);
  ctx.clip();
  drawCoverImage(ctx, rawSource, 52, 52, 664, 664);

  // 景泰蓝温润釉面暖光
  const g = ctx.createRadialGradient(cx - 90, cy - 110, 40, cx, cy, 340);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(0.7, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(130,96,52,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 768);
  ctx.restore();

  // 双层鎏金丝线描边
  ctx.strokeStyle = '#D5B076';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 336, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FFF7E8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 314, 0, Math.PI * 2);
  ctx.stroke();

  // 底部弧形香槟铭牌
  drawRoundedRect(ctx, 184, 594, 400, 68, 34);
  ctx.fillStyle = 'rgba(255,252,246,0.92)';
  ctx.fill();
  ctx.strokeStyle = '#C9A26B';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#534131';
  ctx.font = '700 28px Georgia, "PingFang SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.title || 'MUSE PIN', cx, 638);

  return makeCanvasTexture(cvs, true);
}

// ============================================================================
// 生成单次撕包抽卡的 5 张私物盲盒卡组（中央第 3 张永远是用户定制 SSR 主卡！）
// ============================================================================
function buildBlindBoxDeck(state) {
  const mainId = state.artifactId || 'pearlcard';
  const others = MUSE_ARTIFACTS.filter(a => a.id !== mainId).slice(0, 4);
  const subTitles = [
    { rarity: 'R',  title: 'MORNING DEW',   subtitle: '晨露温柔切片 · 奶油盲盒伴手礼' },
    { rarity: 'SR', title: 'GOLDEN HOUR',   subtitle: '日落香槟限定 · 流金收藏版' },
    { rarity: 'SR', title: 'PEARL WHISPER', subtitle: '珍珠贝母私藏 · 柔光特别版' },
    { rarity: 'R',  title: 'SWEET BREEZE',  subtitle: '晚风轻拂瞬间 · 温柔日常版' }
  ];

  const makeCompanion = (art, idx) => ({
    artifactId: art.id,
    rarity: subTitles[idx].rarity,
    title: `${state.title || 'MUSE'} · ${art.name.slice(0, 4)}`,
    subtitle: subTitles[idx].subtitle,
    serialNo: allocateEditionSerial('MB'),
    toName: state.toName,
    fromName: state.fromName,
    scentNotes: state.scentNotes,
    noteText: state.noteText,
    coords: state.coords
  });

  const hero = {
    artifactId: mainId,
    rarity: 'SSR',
    title: state.title || 'LITTLE MEMORY',
    subtitle: state.subtitle || '限量专属私物盲盒',
    serialNo: state.serialNo || allocateEditionSerial('MB'),
    toName: state.toName,
    fromName: state.fromName,
    scentNotes: state.scentNotes,
    noteText: state.noteText,
    coords: state.coords,
    isHero: true
  };

  return [
    makeCompanion(others[0], 0),
    makeCompanion(others[1], 1),
    hero,
    makeCompanion(others[2], 2),
    makeCompanion(others[3], 3)
  ];
}

// ============================================================================
// 核心 3D Three.js + GSAP 展台挂载器
// ============================================================================
export function mountMuse3DStage(container, state, options = {}) {
  if (!container) return () => {};
  const gsap = getGsap();

  const initialMode = options.startInPackMode ? 'pack' : 'inspect';
  const matState = {
    iridescence: state.materials?.iridescence ?? 0.85,
    clearcoat: state.materials?.clearcoat ?? 0.92,
    metalness: state.materials?.metalness ?? 0.48,
    particles: state.materials?.particles ?? 0.68,
    explode: state.materials?.explode ?? 0
  };

  const artMeta = MUSE_ARTIFACTS.find(a => a.id === state.artifactId) || MUSE_ARTIFACTS[0];

  container.innerHTML = `
    <div class="muse3d-shell" id="muse3dShell">
      <div class="muse3d-hud-top">
        <div class="muse-editorial-tag">
          <span class="muse-kicker">MUSE BOX ATELIER</span>
          <span class="muse-piece-name" id="m3dPieceTitle">${esc(state.title || 'LITTLE MEMORY')}</span>
        </div>
        <div class="muse3d-top-pills">
          <span class="muse-serial-chip" id="m3dSerialChip">NO. ${esc(state.serialNo || 'MB-2026-0142')}</span>
          <button type="button" class="muse3d-mini-btn" id="m3dAlbumOpenBtn">卡册</button>
        </div>
      </div>

      <div class="muse3d-canvas-host" id="m3dCanvasHost"></div>

      <!-- 撕包模式底部引导条 -->
      <div class="muse3d-pack-hud ${initialMode === 'pack' ? '' : 'hidden'}" id="m3dPackHud">
        <button type="button" class="muse-action-pill muse-action-primary" id="m3dTearNowBtn">撕开卡包</button>
        <button type="button" class="muse-action-pill hidden" id="m3dFlipAllBtn">翻开 5 张卡</button>
        <button type="button" class="muse-action-pill" id="m3dBackInspectBtn">返回精赏</button>
        <span class="muse-tip-text" id="m3dPackTip">沿封口滑动，或点击撕开</span>
      </div>

      <!-- 3D 精赏模式底部工具条 -->
      <div class="muse3d-hud-bottom ${initialMode === 'inspect' ? '' : 'hidden'}" id="m3dInspectHud">
        <button type="button" class="muse-action-pill muse-action-primary" id="m3dEnterPackBtn">开启五张藏卡</button>
        <button type="button" class="muse-action-pill" id="m3dMorphBtn" title="切换 3D 粒子星阵形态">切换星尘</button>
        <button type="button" class="muse-action-pill" id="m3dExplodeBtn">拆层</button>
        <button type="button" class="muse-action-pill" id="m3dFlipBtn">翻面</button>
        <button type="button" class="muse-action-pill" id="m3dSpecialBtn">${artMeta.id === 'pearlcard' ? '证书' : artMeta.actionLabel}</button>
        <button type="button" class="muse-action-pill" id="m3dSaveAlbumBtn">收入卡册</button>
      </div>
    </div>
  `;

  const host = container.querySelector('#m3dCanvasHost');
  const packHud = container.querySelector('#m3dPackHud');
  const inspectHud = container.querySelector('#m3dInspectHud');
  const tearNowBtn = container.querySelector('#m3dTearNowBtn');
  const flipAllBtn = container.querySelector('#m3dFlipAllBtn');
  const packTip = container.querySelector('#m3dPackTip');
  const explodeBtn = container.querySelector('#m3dExplodeBtn');

  // ==================== Three.js 场景与暖奶油摄影棚 ====================
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 0.35, 7.7);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    host.innerHTML = `<div style="padding:40px;text-align:center;color:#7D7066;">当前浏览器暂不支持 WebGL 3D 渲染（${esc(err?.message || '')}）</div>`;
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.cursor = 'grab';
  host.appendChild(renderer.domElement);

  const envRT = createWarmStudioEnvMap(renderer);
  scene.environment = envRT.texture;

  // 柔和法式自然窗光系统
  const hemiLight = new THREE.HemisphereLight(0xfffdf9, 0xe8dccb, 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.35);
  keyLight.position.set(3.4, 5.2, 4.6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xfce6e8, 0.65);
  rimLight.position.set(-4.0, 2.2, -3.5);
  scene.add(rimLight);

  // 动态巡航流光点光源（让 3D 贝母、清漆与香槟金属随时间自然流转高光）
  const orbitLightA = new THREE.PointLight(0xffdfb0, 1.35, 11);
  orbitLightA.position.set(2.8, 1.6, 2.6);
  scene.add(orbitLightA);
  const orbitLightB = new THREE.PointLight(0xf9d8e4, 0.95, 11);
  orbitLightB.position.set(-2.6, -1.0, 2.2);
  scene.add(orbitLightB);

  // 背景 3D 悬浮虹彩光环与折光棱晶（赋予强三维空间层次，告别呆板背景）
  const auraStageGroup = new THREE.Group();
  auraStageGroup.position.set(0, 0.05, -1.65);
  scene.add(auraStageGroup);

  const haloMatA = new THREE.MeshPhysicalMaterial({
    color: 0xe6c896,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 1.0,
    iridescence: 0.9,
    transparent: true,
    opacity: 0.20
  });
  const haloRingA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.008, 10, 96), haloMatA);
  haloRingA.rotation.set(0.45, 0.25, 0);
  auraStageGroup.add(haloRingA);

  const haloMatB = new THREE.MeshPhysicalMaterial({
    color: 0xf7dce4,
    roughness: 0.12,
    metalness: 0.52,
    clearcoat: 1.0,
    iridescence: 1.0,
    transparent: true,
    opacity: 0.14
  });
  const haloRingB = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.006, 10, 96), haloMatB);
  haloRingB.rotation.set(-0.55, -0.35, 0.4);
  auraStageGroup.add(haloRingB);

  const crystalPrisms = [];
  const crystalGeo = new THREE.OctahedronGeometry(0.051, 0);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8ee,
    roughness: 0.05,
    metalness: 0.12,
    clearcoat: 1.0,
    iridescence: 1.0,
    iridescenceIOR: 1.45,
    transparent: true,
    opacity: 0.76
  });
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(crystalGeo, crystalMat);
    const ang = (i / 5) * Math.PI * 2;
    const rad = 2.15 + (i % 2) * 0.62;
    m.position.set(Math.cos(ang) * rad, Math.sin(ang) * 1.45, (i % 3 - 1) * 0.55);
    m.scale.setScalar(0.68 + (i % 3) * 0.32);
    auraStageGroup.add(m);
    crystalPrisms.push({ mesh: m, ang, rad, spd: 0.22 + (i % 4) * 0.09, yAmp: 1.15 + (i % 2) * 0.45 });
  }

  // 柔和桌面接影平面
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 floorUv;
        void main() {
          floorUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 floorUv;
        void main() {
          vec2 p = (floorUv - 0.5) * 2.0;
          float fade = 1.0 - smoothstep(0.15, 1.0, length(p));
          float shadow = exp(-dot(p, p) * 3.0) * fade * 0.14;
          gl_FragColor = vec4(0.24, 0.15, 0.10, shadow);
          #include <colorspace_fragment>
        }
      `
    })
  );
  shadowFloor.rotation.x = -Math.PI / 2 + 0.09;
  shadowFloor.position.set(0.12, -1.91, 0.15);
  scene.add(shadowFloor);

  // 追踪需要释放的纹理与几何体
  const dynamicDisposables = [];
  const trackTex = (t) => { dynamicDisposables.push(t); return t; };

  const sparkleTex = createSoftSparkleSpriteTexture();
  const shaderClock = { value: 0 };
  const viewportHeight = { value: 1 };

  // ==================== 1. WebGL 3D 动态粒子星阵变幻系统（420 颗真 3D 粒子形态流转变幻） ====================
  const AMBIENT_COUNT = 420;
  const ambientGeo = new THREE.BufferGeometry();
  const ambientPos = new Float32Array(AMBIENT_COUNT * 3);
  const ambientCol = new Float32Array(AMBIENT_COUNT * 3);
  const ambientTargets = new Float32Array(AMBIENT_COUNT * 3);
  const ambientVel = Array.from({ length: AMBIENT_COUNT }, () => ({ vx: 0, vy: 0, vz: 0 }));
  const ambientSeeds = [];
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xd4b280),
    new THREE.Color(0xe8c4b9),
    new THREE.Color(0xe9dac5),
    new THREE.Color(0xf4dcab)
  ];
  const MORPH_SHAPES = ['halo', 'lotus', 'heart', 'galaxy'];
  const MORPH_NAMES = {
    halo: '香槟星环',
    lotus: '玫瑰花冠',
    heart: '立体星心',
    galaxy: '黄金银河'
  };
  let morphIdx = 0;

  function fillMorphTargets(shapeName) {
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const u = i / AMBIENT_COUNT;
      let tx = 0, ty = 0, tz = 0;
      if (shapeName === 'halo') {
        const ring = i % 2;
        const a = u * Math.PI * 2 * (ring === 0 ? 4 : 6);
        const R = ring === 0 ? 2.55 : 3.25;
        const tube = (Math.sin(i * 1.7) * 0.28);
        tx = Math.cos(a) * (R + tube);
        ty = Math.sin(a) * (R * 0.66) + Math.cos(i * 2.3) * 0.25;
        tz = -1.15 + Math.sin(a * 2) * 0.78 + (ring === 0 ? 0.35 : -0.45);
      } else if (shapeName === 'lotus') {
        const layer = i % 3;
        const petals = layer === 0 ? 6 : (layer === 1 ? 8 : 10);
        const a = u * Math.PI * 2 * 3;
        const rad = 1.65 + layer * 0.62 + 0.56 * Math.sin(petals * a);
        tx = Math.cos(a) * rad;
        ty = Math.sin(a) * rad * 0.82;
        tz = -1.25 + Math.cos(petals * a) * 0.58 + (layer - 1) * 0.35;
      } else if (shapeName === 'heart') {
        const a = u * Math.PI * 2;
        const depthLayer = ((i % 7) - 3) / 3;
        const sc = 0.165 * (1 - Math.abs(depthLayer) * 0.22);
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        tx = hx * sc;
        ty = hy * sc + 0.12;
        tz = -1.05 + depthLayer * 0.85;
      } else {
        const arm = i % 3;
        const r = 0.95 + u * 2.85;
        const a = u * Math.PI * 6.5 + (arm * Math.PI * 2) / 3;
        tx = Math.cos(a) * r;
        ty = Math.sin(a) * r * 0.76;
        tz = -1.3 + Math.sin(r * 2.1 + arm) * 0.72;
      }
      if (i % 9 === 0) {
        tx *= 1.38;
        ty *= 1.32;
        tz -= 0.4;
      }
      ambientTargets[i * 3] = tx;
      ambientTargets[i * 3 + 1] = ty;
      ambientTargets[i * 3 + 2] = tz;
    }
  }
  fillMorphTargets(MORPH_SHAPES[0]);

  for (let i = 0; i < AMBIENT_COUNT; i++) {
    ambientPos[i * 3] = ambientTargets[i * 3] + (Math.random() - 0.5) * 1.6;
    ambientPos[i * 3 + 1] = ambientTargets[i * 3 + 1] + (Math.random() - 0.5) * 1.6;
    ambientPos[i * 3 + 2] = ambientTargets[i * 3 + 2] + (Math.random() - 0.5) * 1.2;
    const c = palette[i % palette.length];
    ambientCol[i * 3] = c.r;
    ambientCol[i * 3 + 1] = c.g;
    ambientCol[i * 3 + 2] = c.b;
    ambientSeeds.push({
      speed: 0.35 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2
    });
  }
  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPos, 3));
  ambientGeo.setAttribute('color', new THREE.BufferAttribute(ambientCol, 3));
  const ambientMat = createBokehMaterial(ambientGeo, shaderClock, viewportHeight, 0.085, 0.55);
  const ambientParticles = new THREE.Points(ambientGeo, ambientMat);
  scene.add(ambientParticles);

  const morphBtn = container.querySelector('#m3dMorphBtn');
  function cycleWebGLMorph(withChime = false) {
    morphIdx = (morphIdx + 1) % MORPH_SHAPES.length;
    const shapeName = MORPH_SHAPES[morphIdx];
    fillMorphTargets(shapeName);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const ang = (i / AMBIENT_COUNT) * Math.PI * 2;
      ambientVel[i].vx += Math.cos(ang) * 0.14;
      ambientVel[i].vy += (Math.random() - 0.5) * 0.12;
      ambientVel[i].vz += Math.sin(ang) * 0.14;
    }
    if (morphBtn) morphBtn.textContent = MORPH_NAMES[shapeName];
    if (withChime) {
      playChime(740 + morphIdx * 55, 0.14);
      triggerParticleBurst(0, 0.25, -0.4, 0.55);
    }
  }
  morphBtn?.addEventListener('click', () => cycleWebGLMorph(true));
  const morphAutoTimer = setInterval(() => {
    if (!document.hidden) cycleWebGLMorph(false);
  }, 8500);

  // ==================== 2. 撕包流光爆发 WebGL 粒子池 ====================
  const BURST_COUNT = 220;
  const burstGeo = new THREE.BufferGeometry();
  const burstPos = new Float32Array(BURST_COUNT * 3);
  const burstCol = new Float32Array(BURST_COUNT * 3);
  const burstVel = [];
  for (let i = 0; i < BURST_COUNT; i++) {
    burstPos[i * 3 + 1] = -99;
    const c = palette[i % palette.length];
    burstCol[i * 3] = c.r;
    burstCol[i * 3 + 1] = c.g;
    burstCol[i * 3 + 2] = c.b;
    burstVel.push({ vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1 });
  }
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));
  const burstMat = createBokehMaterial(burstGeo, shaderClock, viewportHeight, 0.14, 0);
  const burstParticles = new THREE.Points(burstGeo, burstMat);
  burstParticles.frustumCulled = false;
  scene.add(burstParticles);

  function triggerParticleBurst(originX = 0, originY = 0.65, originZ = 0.2, power = 1) {
    for (let i = 0; i < BURST_COUNT; i++) {
      burstPos[i * 3] = originX + (Math.random() - 0.5) * 1.4;
      burstPos[i * 3 + 1] = originY + (Math.random() - 0.5) * 0.25;
      burstPos[i * 3 + 2] = originZ + (Math.random() - 0.5) * 0.4;
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.9 + Math.random() * 2.8) * power;
      burstVel[i] = {
        vx: Math.cos(angle) * spd * 1.15,
        vy: (0.8 + Math.random() * 2.6) * power,
        vz: Math.sin(angle) * spd * 0.75,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.9
      };
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstMat.uniforms.opacity.value = 0.95;
  }

  // ==================== 3. 3D 精赏对象组（支持 6 款真 3D 私物 + 分层拆解 + 实时材质） ====================
  const inspectRoot = new THREE.Group();
  scene.add(inspectRoot);

  let inspectMeshes = {
    physicalMats: [],
    metalMats: [],
    layers: [],       // [{ obj, baseZ, explodeZ, baseY, explodeY }]
    snowPoints: null,
    snowData: [],
    globeEnergy: 0.25,
    flameMesh: null,
    flameLight: null,
    candleLit: true,
    warmSunset: false
  };

  function clearGroup(grp) {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      child.traverse?.((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach(m => m.dispose());
          else node.material.dispose();
        }
      });
    }
  }

  function applyLiveMaterials() {
    inspectMeshes.physicalMats.forEach(m => {
      if ('iridescence' in m) m.iridescence = matState.iridescence;
      if ('clearcoat' in m) m.clearcoat = matState.clearcoat;
      if ('clearcoatRoughness' in m) m.clearcoatRoughness = 0.06 + (1 - matState.clearcoat) * 0.35;
      if (m.isShaderMaterial) m.uniforms.strength.value = matState.iridescence;
    });
    inspectMeshes.metalMats.forEach(m => {
      if ('metalness' in m) m.metalness = 0.25 + matState.metalness * 0.72;
      if ('roughness' in m) m.roughness = 0.48 - matState.metalness * 0.34;
    });
    inspectMeshes.layers.forEach(item => {
      item.obj.position.z = item.baseZ + (item.explodeZ - item.baseZ) * matState.explode;
      if (typeof item.explodeY === 'number') {
        item.obj.position.y = item.baseY + (item.explodeY - item.baseY) * matState.explode;
      }
    });
    ambientMat.uniforms.opacity.value = matState.particles * 0.72;
    ambientMat.uniforms.size.value = 0.04 + matState.particles * 0.073;
  }

  /** 构建 6 款真 3D 私物几何体与分层结构 */
  function buildInspectArtifact(artifactId, customData = null) {
    clearGroup(inspectRoot);
    inspectMeshes = {
      physicalMats: [],
      metalMats: [],
      layers: [],
      snowPoints: null,
      snowData: [],
      globeEnergy: 0.28,
      flameMesh: null,
      flameLight: null,
      candleLit: true,
      warmSunset: false
    };

    const data = customData || state;
    const raw = data.rawSource || state.rawSource;

    const goldBevelMat = new THREE.MeshPhysicalMaterial({
      color: 0xb7915b,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.85,
      iridescence: 0.35
    });
    inspectMeshes.metalMats.push(goldBevelMat);
    inspectMeshes.physicalMats.push(goldBevelMat);

    if (artifactId === 'pearlcard') {
      // === 5 层真 3D 珍珠贝母浮雕典藏卡（支持 Z 轴真拆层！） ===
      const W = 2.48, H = 3.48;

      // Layer 1: 背面证书编号底板
      const backTex = trackTex(createCardBackTexture(data));
      const backMat = new THREE.MeshPhysicalMaterial({
        map: backTex,
        roughness: 0.36,
        metalness: 0.08,
        clearcoat: 0.5,
        iridescence: 0.35
      });
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.04), [
        goldBevelMat, goldBevelMat, goldBevelMat, goldBevelMat,
        backMat, backMat
      ]);
      backPlate.castShadow = true;
      inspectRoot.add(backPlate);
      inspectMeshes.physicalMats.push(backMat);
      inspectMeshes.layers.push({ obj: backPlate, baseZ: -0.04, explodeZ: -0.92 });

      // Layer 2: Mirror-polished champagne frame with an open center.
      const outline = new THREE.Shape([
        new THREE.Vector2(-W / 2, -H / 2), new THREE.Vector2(W / 2, -H / 2),
        new THREE.Vector2(W / 2, H / 2), new THREE.Vector2(-W / 2, H / 2)
      ]);
      const innerW = W / 2 - 0.025, innerH = H / 2 - 0.025;
      outline.holes.push(new THREE.Path([
        new THREE.Vector2(-innerW, -innerH), new THREE.Vector2(-innerW, innerH),
        new THREE.Vector2(innerW, innerH), new THREE.Vector2(innerW, -innerH)
      ]));
      const coreGeo = new THREE.ExtrudeGeometry(outline, {
        depth: 0.032, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2
      });
      coreGeo.translate(0, 0, -0.016);
      const coreMesh = new THREE.Mesh(coreGeo, goldBevelMat);
      coreMesh.castShadow = true;
      inspectRoot.add(coreMesh);
      inspectMeshes.layers.push({ obj: coreMesh, baseZ: 0, explodeZ: -0.32 });

      // Layer 3: 主艺术画作层（带用户纪念照片与稀有度）
      const frontTex = trackTex(createCardArtworkTexture({ ...data, rarity: data.rarity || 'SSR' }, raw));
      const artMat = new THREE.MeshPhysicalMaterial({
        map: frontTex,
        roughness: 0.22,
        metalness: 0.06,
        clearcoat: 0.88,
        iridescence: 0.65,
        iridescenceIOR: 1.38
      });
      const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), artMat);
      artPlane.castShadow = true;
      inspectRoot.add(artPlane);
      inspectMeshes.physicalMats.push(artMat);
      inspectMeshes.layers.push({ obj: artPlane, baseZ: 0.032, explodeZ: 0.24 });

      // Layer 4: 珍珠贝母虹彩流麻镀膜层
      const foilMat = createPearlMaterial(shaderClock, matState.iridescence);
      const foilPlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.98, H * 0.98), foilMat);
      inspectRoot.add(foilPlane);
      inspectMeshes.physicalMats.push(foilMat);
      inspectMeshes.layers.push({ obj: foilPlane, baseZ: 0.048, explodeZ: 0.66 });

      // Layer 5: 立体鎏金护角与铭牌前景浮雕层
      const frameTex = trackTex(createCardOverlayFrameTexture({ ...data, rarity: data.rarity || 'SSR' }));
      const frameMat = new THREE.MeshPhysicalMaterial({
        map: frameTex,
        transparent: true,
        roughness: 0.18,
        metalness: 0.65,
        clearcoat: 0.9,
        depthWrite: false
      });
      const framePlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.01, H * 1.01), frameMat);
      inspectRoot.add(framePlane);
      inspectMeshes.metalMats.push(frameMat);
      inspectMeshes.physicalMats.push(frameMat);
      inspectMeshes.layers.push({ obj: framePlane, baseZ: 0.066, explodeZ: 1.08 });

    } else if (artifactId === 'snowglobe') {
      // === 掌心星光水晶球（真 3D 物理玻璃球罩 + 音乐盒底座 + 120 颗 3D 飘雪金箔） ===
      // 奶油陶瓷音乐盒底座
      const baseMat = new THREE.MeshPhysicalMaterial({
        color: 0xf4ece0,
        roughness: 0.28,
        metalness: 0.05,
        clearcoat: 0.72
      });
      inspectMeshes.physicalMats.push(baseMat);

      const baseBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 0.76, 48), baseMat);
      baseBody.position.y = -1.24;
      baseBody.castShadow = true;
      inspectRoot.add(baseBody);
      inspectMeshes.layers.push({ obj: baseBody, baseZ: 0, explodeZ: 0, baseY: -1.24, explodeY: -1.68 });

      const goldRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.055, 20, 64), goldBevelMat);
      goldRing.rotation.x = Math.PI / 2;
      goldRing.position.y = -0.86;
      inspectRoot.add(goldRing);
      inspectMeshes.layers.push({ obj: goldRing, baseZ: 0, explodeZ: 0, baseY: -0.86, explodeY: -1.12 });

      // 球内微缩纪念立牌（双面照片）
      const standTex = trackTex(createCardArtworkTexture({ ...data, rarity: 'SSR' }, raw));
      const standMat = new THREE.MeshPhysicalMaterial({
        map: standTex,
        roughness: 0.26,
        clearcoat: 0.6,
        side: THREE.DoubleSide
      });
      const standee = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.76, 0.06), [
        goldBevelMat, goldBevelMat, goldBevelMat, goldBevelMat,
        standMat, standMat
      ]);
      standee.position.y = 0.2;
      standee.castShadow = true;
      inspectRoot.add(standee);
      inspectMeshes.physicalMats.push(standMat);
      inspectMeshes.layers.push({ obj: standee, baseZ: 0, explodeZ: 0.18, baseY: 0.2, explodeY: 0.22 });

      // 球内 120 颗真 3D 旋转飘雪与金箔微粒
      const S_CNT = 120;
      const sGeo = new THREE.BufferGeometry();
      const sPos = new Float32Array(S_CNT * 3);
      const sCol = new Float32Array(S_CNT * 3);
      for (let i = 0; i < S_CNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const rad = 0.25 + Math.random() * 1.02;
        const y = -0.55 + Math.random() * 1.75;
        sPos[i * 3] = Math.cos(theta) * rad;
        sPos[i * 3 + 1] = y;
        sPos[i * 3 + 2] = Math.sin(theta) * rad;
        const isGold = i % 3 === 0;
        sCol[i * 3] = isGold ? 0.94 : 1.0;
        sCol[i * 3 + 1] = isGold ? 0.80 : 0.98;
        sCol[i * 3 + 2] = isGold ? 0.56 : 0.95;
        inspectMeshes.snowData.push({ theta, rad, y, speed: 0.4 + Math.random() * 0.9, fall: 0.14 + Math.random() * 0.22 });
      }
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
      const snowPts = new THREE.Points(sGeo, new THREE.PointsMaterial({
        size: 0.11,
        map: sparkleTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      inspectRoot.add(snowPts);
      inspectMeshes.snowPoints = snowPts;

      // 外层真实玻璃球罩（低粗糙度 + 清漆 + 虹彩折射反光）
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.26,
        roughness: 0.04,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        iridescence: 0.9,
        iridescenceIOR: 1.35,
        depthWrite: false
      });
      const domeMesh = new THREE.Mesh(new THREE.SphereGeometry(1.48, 48, 36), domeMat);
      domeMesh.position.y = 0.34;
      inspectRoot.add(domeMesh);
      inspectMeshes.physicalMats.push(domeMat);
      inspectMeshes.layers.push({ obj: domeMesh, baseZ: 0, explodeZ: 0, baseY: 0.34, explodeY: 0.95 });

    } else if (artifactId === 'diorama') {
      // === 纸上微缩立体模型（4 层真 Z 轴纸雕景深 + 橡木底座） ===
      const oakMat = new THREE.MeshPhysicalMaterial({ color: 0xdcc7ae, roughness: 0.52, clearcoat: 0.28 });
      const ped = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 1.8), oakMat);
      ped.position.y = -1.52;
      ped.castShadow = true;
      inspectRoot.add(ped);
      inspectMeshes.layers.push({ obj: ped, baseZ: 0, explodeZ: 0, baseY: -1.52, explodeY: -1.82 });

      // Layer 1: 暖阳天空背景板
      const skyCvs = document.createElement('canvas');
      skyCvs.width = 512; skyCvs.height = 512;
      const sctx = skyCvs.getContext('2d');
      const sg = sctx.createLinearGradient(0, 0, 0, 512);
      sg.addColorStop(0, '#F6E7D7');
      sg.addColorStop(0.55, '#FBF3EA');
      sg.addColorStop(1, '#EFE0CE');
      sctx.fillStyle = sg; sctx.fillRect(0, 0, 512, 512);
      const skyLayer = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 2.7, 0.05),
        new THREE.MeshPhysicalMaterial({ map: trackTex(makeCanvasTexture(skyCvs)), roughness: 0.65 })
      );
      skyLayer.position.y = 0;
      skyLayer.castShadow = true;
      inspectRoot.add(skyLayer);
      inspectMeshes.layers.push({ obj: skyLayer, baseZ: -0.45, explodeZ: -1.08 });

      // Layer 2: 用户照片主景立牌
      const photoTex = trackTex(createCardArtworkTexture({ ...data, rarity: 'SSR' }, raw));
      const photoMat = new THREE.MeshPhysicalMaterial({ map: photoTex, roughness: 0.28, clearcoat: 0.55, iridescence: 0.35 });
      const photoLayer = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.42, 0.05), [
        goldBevelMat, goldBevelMat, goldBevelMat, goldBevelMat, photoMat, photoMat
      ]);
      photoLayer.position.y = -0.05;
      photoLayer.castShadow = true;
      inspectRoot.add(photoLayer);
      inspectMeshes.physicalMats.push(photoMat);
      inspectMeshes.layers.push({ obj: photoLayer, baseZ: -0.06, explodeZ: -0.15 });

      // Layer 3: 中景奶油云朵与草坡纸雕层
      const midTex = trackTex(createDioramaMidTexture());
      const midLayer = new THREE.Mesh(
        new THREE.PlaneGeometry(2.68, 2.68),
        new THREE.MeshPhysicalMaterial({ map: midTex, transparent: true, alphaTest: 0.15, roughness: 0.55, side: THREE.DoubleSide })
      );
      inspectRoot.add(midLayer);
      inspectMeshes.layers.push({ obj: midLayer, baseZ: 0.24, explodeZ: 0.55 });

      // Layer 4: 前景镂空拱门纸雕框
      const archTex = trackTex(createDioramaArchTexture());
      const archMat = new THREE.MeshPhysicalMaterial({
        map: archTex,
        transparent: true,
        alphaTest: 0.15,
        roughness: 0.42,
        clearcoat: 0.32,
        side: THREE.DoubleSide
      });
      const archLayer = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 2.86), archMat);
      archLayer.castShadow = true;
      inspectRoot.add(archLayer);
      inspectMeshes.physicalMats.push(archMat);
      inspectMeshes.layers.push({ obj: archLayer, baseZ: 0.56, explodeZ: 1.18 });

    } else if (artifactId === 'candle') {
      // === 私藏定制香薰蜡烛（磨砂陶瓷瓶 + 定制摄影标签 + 真实摇曳 3D 烛火） ===
      const labelTex = trackTex(createCandleLabelTexture(data, raw));
      const jarMat = new THREE.MeshPhysicalMaterial({
        map: labelTex,
        roughness: 0.34,
        metalness: 0.04,
        clearcoat: 0.55,
        iridescence: 0.22
      });
      inspectMeshes.physicalMats.push(jarMat);

      const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.12, 2.28, 56, 1, false), jarMat);
      jar.position.y = -0.35;
      jar.rotation.y = -Math.PI / 2; // 正面标签朝向镜头
      jar.castShadow = true;
      inspectRoot.add(jar);

      // 顶部香槟金口环
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 18, 64), goldBevelMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.78;
      inspectRoot.add(rim);
      inspectMeshes.layers.push({ obj: rim, baseZ: 0, explodeZ: 0, baseY: 0.78, explodeY: 1.25 });

      // 奶油大豆蜡液面
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(1.08, 1.08, 0.12, 42),
        new THREE.MeshPhysicalMaterial({ color: 0xfbf4e8, roughness: 0.24, clearcoat: 0.65 })
      );
      wax.position.y = 0.72;
      inspectRoot.add(wax);

      // 烛芯
      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.032, 0.24, 12),
        new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.9 })
      );
      wick.position.y = 0.88;
      inspectRoot.add(wick);

      // 3D 温暖烛火水滴模型 + 点光源
      const flameGeo = new THREE.SphereGeometry(0.14, 24, 24);
      flameGeo.scale(0.68, 1.75, 0.68);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27d, transparent: true, opacity: 0.94 });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 1.15;
      inspectRoot.add(flame);
      inspectMeshes.flameMesh = flame;

      const fLight = new THREE.PointLight(0xffcb77, 1.4, 6);
      fLight.position.set(0, 1.35, 0.35);
      inspectRoot.add(fLight);
      inspectMeshes.flameLight = fLight;

    } else if (artifactId === 'postcard') {
      // === 手绘水彩棉纸明信片（真厚边 3D 双面，支持 180° 翻面阅读背面手写信） ===
      const W = 3.56, H = 2.38;
      const frontTex = trackTex(createPostcardFrontTexture(data, raw));
      const backTex = trackTex(createPostcardBackTexture(data));

      const fMat = new THREE.MeshPhysicalMaterial({ map: frontTex, roughness: 0.42, clearcoat: 0.35, iridescence: 0.25 });
      const bMat = new THREE.MeshPhysicalMaterial({ map: backTex, roughness: 0.48, clearcoat: 0.25 });
      inspectMeshes.physicalMats.push(fMat, bMat);

      const cardSlab = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), [
        goldBevelMat, goldBevelMat, goldBevelMat, goldBevelMat, fMat, bMat
      ]);
      cardSlab.castShadow = true;
      inspectRoot.add(cardSlab);
      inspectMeshes.layers.push({ obj: cardSlab, baseZ: 0, explodeZ: -0.22 });

      // 前景微浮雕水彩流光玻璃罩层（拆层可见）
      const glossMat = new THREE.MeshPhysicalMaterial({
        map: trackTex(createPearlFoilOverlayTexture()),
        transparent: true,
        opacity: 0.25,
        clearcoat: 1.0,
        iridescence: 0.85,
        depthWrite: false
      });
      glossMat.userData = { isFoilFilm: true };
      const glossPlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, H * 0.96), glossMat);
      inspectRoot.add(glossPlane);
      inspectMeshes.physicalMats.push(glossMat);
      inspectMeshes.layers.push({ obj: glossPlane, baseZ: 0.042, explodeZ: 0.65 });

    } else {
      // === 24K 流金珐琅胸针（真 3D 鎏金厚边徽章 + 景泰蓝釉面圆章 + 吊环） ===
      const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.54, 0.22, 64), goldBevelMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.castShadow = true;
      inspectRoot.add(rimMesh);
      inspectMeshes.layers.push({ obj: rimMesh, baseZ: -0.04, explodeZ: -0.45 });

      const faceTex = trackTex(createEnamelFaceTexture(data, raw));
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: faceTex,
        roughness: 0.14,
        metalness: 0.18,
        clearcoat: 1.0,
        iridescence: 0.72
      });
      inspectMeshes.physicalMats.push(faceMat);

      const faceDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.08, 64), [
        goldBevelMat, faceMat, goldBevelMat
      ]);
      faceDisk.rotation.x = Math.PI / 2;
      inspectRoot.add(faceDisk);
      inspectMeshes.layers.push({ obj: faceDisk, baseZ: 0.09, explodeZ: 0.42 });

      // 外圈滚珠浮雕金环
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.075, 22, 72), goldBevelMat);
      inspectRoot.add(outerRing);
      inspectMeshes.layers.push({ obj: outerRing, baseZ: 0.11, explodeZ: 0.88 });

      // 顶部挂坠小圆环
      const loopRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.048, 16, 40), goldBevelMat);
      loopRing.position.y = 1.66;
      inspectRoot.add(loopRing);
    }

    applyLiveMaterials();
  }

  // ==================== 4. 3D 盲盒卡包撕裂 + 5 张立体卡牌扇形弹出剧场 ====================
  const packStageRoot = new THREE.Group();
  scene.add(packStageRoot);

  let packBodyGroup = null;
  let packTopStrip = null;
  let lightStreakMesh = null;
  let stripBase = null;
  let tearTimeline = null;
  let packEntry = null;
  const shot = { push: 0, shake: 0, fan: 0 };
  const trailCount = 20;
  const trailGeo = new THREE.BufferGeometry();
  const trailPositions = new Float32Array(5 * trailCount * 3);
  const trailColors = new Float32Array(trailPositions.length);
  for (let i = 0; i < trailPositions.length; i += 3) {
    trailColors.set([0.75 + Math.random() * 0.24, 0.48 + Math.random() * 0.27, 0.24 + Math.random() * 0.29], i);
  }
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
  const trailMat = createBokehMaterial(trailGeo, shaderClock, viewportHeight, 0.068, 0.93);
  const cardTrail = new THREE.Points(trailGeo, trailMat);
  cardTrail.frustumCulled = false;
  cardTrail.visible = false;
  scene.add(cardTrail);

  let fanCards = []; // [{ group, data, flipped, basePos, baseRot, hovered }]
  let packPhase = 'idle'; // 'ready' | 'tearing' | 'fanned' | 'idle'

  function buildPackAndFanStage() {
    clearGroup(packStageRoot);
    fanCards = [];
    packPhase = 'ready';
    tearNowBtn.classList.remove('hidden');
    flipAllBtn.classList.add('hidden');
    packTip.textContent = '沿封口滑动，或点击撕开';

    packBodyGroup = new THREE.Group();
    packStageRoot.add(packBodyGroup);

    const crimpTex = trackTex(createCrimpFoilTexture());
    const crimpMat = new THREE.MeshPhysicalMaterial({
      map: crimpTex,
      metalness: 0.65,
      roughness: 0.25,
      clearcoat: 0.72,
      iridescence: 0.45
    });

    const bodyTex = trackTex(createPackBodyTexture(state));
    const bodyMat = createPearlMaterial(shaderClock, 0.89, bodyTex);

    // 卡包主体（微鼓立体枕形感）
    const mainGeo = new THREE.BoxGeometry(2.58, 3.36, 0.16, 20, 20, 2);
    const posAttr = mainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const nx = x / 1.29;
      const ny = y / 1.68;
      const bulge = Math.max(0, 1 - nx * nx) * Math.max(0, 1 - ny * ny) * 0.18;
      const fold = Math.sin(nx * 18 + ny * 3) * 0.012 * Math.pow(Math.abs(ny), 4);
      posAttr.setZ(i, z + Math.sign(z || 1) * (bulge + fold));
    }
    mainGeo.computeVertexNormals();

    const mainMesh = new THREE.Mesh(mainGeo, [
      crimpMat, crimpMat, crimpMat, crimpMat, bodyMat, bodyMat
    ]);
    mainMesh.position.y = -0.14;
    mainMesh.castShadow = true;
    packBodyGroup.add(mainMesh);

    // 底部压纹铝箔边
    const botStrip = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.24, 0.08), crimpMat);
    botStrip.position.y = -1.83;
    packBodyGroup.add(botStrip);

    const stripGeo = new THREE.BoxGeometry(2.62, 0.34, 0.07, 48, 5, 1);
    const vertices = stripGeo.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i);
      const y = vertices.getY(i);
      const split = 0.011 * Math.sin(x * 34) + 0.007 * Math.sin(x * 72);
      vertices.setY(i, y + split * (0.5 - y / 0.34));
    }
    stripGeo.computeVertexNormals();
    stripBase = vertices.array.slice();
    packTopStrip = new THREE.Mesh(stripGeo, crimpMat);
    packTopStrip.position.y = 1.68;
    packTopStrip.castShadow = true;
    packBodyGroup.add(packTopStrip);

    const streakMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { head: { value: 0 }, alpha: { value: 0 } },
      vertexShader: `
        varying vec2 cut;
        void main() {
          cut = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 cut;
        uniform float head;
        uniform float alpha;
        void main() {
          float seam = abs(cut.y - 0.5 + sin(cut.x * 57.0) * 0.035);
          float edge = head - cut.x;
          float wake = smoothstep(-0.035, 0.012, edge) * exp(-max(edge, 0.0) * 4.4);
          float core = exp(-seam * 64.0);
          float bloom = exp(-seam * 9.0) * wake;
          float tip = exp(-pow(edge * 30.0, 2.0) - pow(seam * 8.0, 2.0));
          gl_FragColor = vec4(mix(vec3(0.85, 0.54, 0.21), vec3(1.0, 0.99, 0.92), max(core, tip)),
            alpha * min(1.0, core * wake + bloom * 0.48 + tip * 0.85));
          #include <colorspace_fragment>
        }
      `
    });
    lightStreakMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.56), streakMat);
    lightStreakMesh.position.set(0, 1.51, 0.24);
    packBodyGroup.add(lightStreakMesh);

    if (gsap) {
      packBodyGroup.scale.setScalar(0.86);
      packBodyGroup.position.y = -0.16;
      packEntry = gsap.timeline()
        .to(packBodyGroup.scale, { x: 1, y: 1, z: 1, duration: 0.64, ease: 'power3.out' }, 0)
        .to(packBodyGroup.position, { y: 0.05, duration: 0.64, ease: 'power3.out' }, 0);
    }
  }

  function curveFoil(progress) {
    const geometry = packTopStrip.geometry;
    const prop = geometry.attributes.position;
    for (let i = 0; i < prop.count; i++) {
      const x = stripBase[i * 3], y = stripBase[i * 3 + 1], z = stripBase[i * 3 + 2];
      const span = 0.5 - x / 2.62;
      const peeled = THREE.MathUtils.smoothstep(progress + span - 1, -0.03, 0.48);
      const angle = peeled * 2.18;
      const tuck = span * peeled;
      prop.setXYZ(i, x + tuck * 0.35, y * Math.cos(angle) + tuck * 0.41,
        z + span * Math.sin(angle) * 0.54 - y * Math.sin(angle));
    }
    prop.needsUpdate = true;
    geometry.computeVertexNormals();

  }

  /** 执行卡包撕裂流光 + WebGL 爆发 + 5 卡扇形弹出动画 */
  function playTearAndFanOut() {
    if (packPhase !== 'ready') return;
    packPhase = 'tearing';
    packEntry?.kill();
    tearNowBtn.classList.add('hidden');
    packTip.textContent = '卡包开启中';
    playCelebrationChord();

    const deck = buildBlindBoxDeck(state);
    const goldEdgeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9b882,
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.85
    });

    // 预先构建 5 张真 3D 双面立体卡牌（隐藏在卡包内部）
    const compact = camera.aspect < 0.85;
    const fanAngles = [-0.45, -0.23, 0, 0.23, 0.45];
    const fanXs = compact ? [-1.13, -0.66, 0, 0.66, 1.13] : [-2.03, -1.13, 0, 1.13, 2.03];
    const fanYs = [-0.57, -0.025, 0.49, -0.025, -0.57];
    const fanZs = [-0.52, -0.22, 0.21, -0.22, -0.52];

    deck.forEach((cardData, idx) => {
      const grp = new THREE.Group();
      const frontTex = trackTex(createCardArtworkTexture(cardData, state.rawSource));
      const backTex = trackTex(createCardBackTexture(cardData));
      const fMat = createPearlMaterial(shaderClock, cardData.rarity === 'SSR' ? 0.98 : 0.67, frontTex);
      const bMat = createPearlMaterial(shaderClock, 0.74, backTex);

      const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.22, 0.045), [
        goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, fMat, bMat
      ]);
      cardMesh.castShadow = true;
      cardMesh.userData = { fanIndex: idx };
      grp.add(cardMesh);

      // 初始背面朝向镜头（rotation.y = Math.PI），等待玩家点击翻面
      grp.position.set(0, -0.2, -0.15);
      grp.rotation.set(0, Math.PI, 0);
      grp.scale.set(0.22, 0.22, 0.22);
      grp.visible = false;
      packStageRoot.add(grp);

      fanCards.push({
        group: grp,
        mesh: cardMesh,
        data: cardData,
        flipped: false,
        basePos: new THREE.Vector3(fanXs[idx], fanYs[idx], fanZs[idx]),
        baseRotZ: -fanAngles[idx],
        baseScale: (compact ? 0.91 : 1.03) - Math.abs(idx - 2) * 0.027,
        hovered: false
      });
    });

    if (gsap) {
      const tl = tearTimeline = gsap.timeline();
      const cut = lightStreakMesh.material.uniforms;
      const curl = { progress: 0 };
      tl.to(shot, { push: 0.42, shake: 0.055, duration: 0.27, ease: 'power2.inOut' }, 0);
      tl.to(shot, { push: 0, shake: 0, duration: 0.84, ease: 'power3.out' }, 0.32);
      tl.to(shot, { fan: 1, duration: 0.92, ease: 'power2.inOut' }, 0.62);
      tl.to(packBodyGroup.rotation, { z: 0.08, y: -0.14, duration: 0.58, ease: 'power2.inOut' }, 0);
      tl.to(cut.alpha, { value: 1, duration: 0.16 }, 0.02);
      tl.to(cut.head, { value: 1.10, duration: 0.54, ease: 'power2.inOut' }, 0.06);
      tl.to(curl, { progress: 1.33, duration: 0.63, ease: 'power2.inOut', onUpdate: () => curveFoil(curl.progress) }, 0.04);
      tl.to(cut.alpha, { value: 0, duration: 0.34 }, 0.40);
      tl.add(() => triggerParticleBurst(0.14, 1.49, 0.39, 0.73), 0.29);
      tl.to(packTopStrip.position, { x: 1.22, y: 2.42, z: 0.7, duration: 0.61, ease: 'power2.out' }, 0.39);
      tl.to(packTopStrip.rotation, { z: -0.64, x: 0.84, y: -0.41, duration: 0.61, ease: 'power2.out' }, 0.39);
      tl.to(packBodyGroup.position, { y: -3.7, z: -0.45, duration: 0.76, ease: 'power3.in' }, 0.64);
      tl.add(() => { packBodyGroup.visible = false; }, 1.40);

      const trail = trailGeo.attributes.particleAlpha;
      trail.array.fill(0);
      trail.needsUpdate = true;
      cardTrail.visible = true;
      fanCards.forEach((fc, idx) => {
        const delay = 0.61 + idx * 0.105;
        const spread = idx - 2;
        const arc = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0.06, -0.28),
          new THREE.Vector3(fc.basePos.x * 0.52 + spread * 0.06, 1.88 + (2 - Math.abs(spread)) * 0.16, 0.92),
          fc.basePos
        );
        const progress = { value: 0 };
        const point = new THREE.Vector3();
        const scale = fc.baseScale;
        tl.add(() => { fc.group.visible = true; }, delay);
        tl.to(progress, {
          value: 1, duration: 0.98, ease: 'power2.out',
          onUpdate: () => {
            const value = progress.value;
            arc.getPoint(value, fc.group.position);
            fc.group.scale.setScalar(scale * (0.34 + value * 0.66));
            fc.group.rotation.z = fc.baseRotZ * value + spread * Math.sin(value * Math.PI) * 0.08;
            fc.group.rotation.y = Math.PI + spread * Math.sin(value * Math.PI) * 0.14;
            for (let i = 0; i < trailCount; i++) {
              const index = idx * trailCount + i;
              const previous = value - i * 0.017;
              arc.getPoint(Math.max(0, previous), point);
              trailGeo.attributes.position.setXYZ(index, point.x + 0.075 * Math.sin(i * 6.7), point.y - 0.36 - i * 0.017, point.z - 0.08);
              trail.setX(index, previous > 0 ? Math.sin(value * Math.PI) * (1 - i / trailCount) : 0);
            }
            trailGeo.attributes.position.needsUpdate = true;
            trail.needsUpdate = true;
          }
        }, delay);
      });

      tl.add(() => {
        cardTrail.visible = false;
        packPhase = 'fanned';
        flipAllBtn.classList.remove('hidden');
        packTip.textContent = '点卡牌翻面，再点一次即可精赏';
      }, 2.02);
    } else {
      packBodyGroup.visible = false;
      shot.fan = 1;
      fanCards.forEach(fc => {
        fc.group.visible = true;
        fc.group.scale.setScalar(fc.baseScale);
        fc.group.position.copy(fc.basePos);
        fc.group.rotation.z = fc.baseRotZ;
      });
      packPhase = 'fanned';
      flipAllBtn.classList.remove('hidden');
    }
  }

  function flipFanCard(idx) {
    const fc = fanCards[idx];
    if (!fc) return;
    if (!fc.flipped) {
      fc.flipped = true;
      playChime(fc.data.rarity === 'SSR' ? 880 : 660, 0.24);
      triggerParticleBurst(fc.basePos.x, fc.basePos.y + 0.2, fc.basePos.z + 0.25, fc.data.rarity === 'SSR' ? 0.95 : 0.55);
      if (gsap) {
        gsap.to(fc.group.rotation, { y: 0, duration: 0.78, ease: 'back.out(1.25)' });
        gsap.to(fc.group.position, { y: fc.basePos.y + (fc.data.rarity === 'SSR' ? 0.22 : 0.08), duration: 0.5, ease: 'power2.out' });
      } else {
        fc.group.rotation.y = 0;
      }

      // 自动录入 localStorage 私人藏品卡册
      const saved = saveAlbumItem({
        ...fc.data,
        photoThumb: compressSourceForAlbum(state.rawSource),
        materials: { ...matState }
      });
      if (options.onAlbumChanged) options.onAlbumChanged(saved);
      if (fc.data.rarity === 'SSR') {
        packTip.textContent = `专属 ${fc.data.rarity}「${fc.data.title}」已收入卡册 · 点卡片精赏`;
      }
    } else {
      // 点击已翻开的卡牌 → 召唤到 3D 精赏与拆层台！
      if (options.onSelectPulledCard) options.onSelectPulledCard(fc.data);
      switchMode('inspect', fc.data);
    }
  }

  // ==================== 5. 模式切换与 3D 旋转/拖拽/点击射线检测 ====================
  let currentMode = initialMode;
  let rotTargetX = 0.06, rotTargetY = -0.21;
  let rotCurX = 0.06, rotCurY = -0.21;
  let isDragging = false;
  let dragStartX = 0, dragStartY = 0;
  let dragDeltaTotal = 0;
  let swipePackAccum = 0;
  let isFlippedInspect = false;

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  function switchMode(mode, customData = null) {
    tearTimeline?.kill();
    packEntry?.kill();
    cardTrail.visible = false;
    shot.push = 0;
    shot.shake = 0;
    shot.fan = 0;
    currentMode = mode;
    if (mode === 'pack') {
      inspectRoot.visible = false;
      packStageRoot.visible = true;
      packHud.classList.remove('hidden');
      inspectHud.classList.add('hidden');
      buildPackAndFanStage();
    } else {
      packStageRoot.visible = false;
      inspectRoot.visible = true;
      packHud.classList.add('hidden');
      inspectHud.classList.remove('hidden');
      isFlippedInspect = false;
      rotTargetX = 0.08;
      rotTargetY = -0.21;
      const targetArtifactId = customData?.artifactId || state.artifactId;
      buildInspectArtifact(targetArtifactId, customData || state);
      const meta = MUSE_ARTIFACTS.find(a => a.id === targetArtifactId) || artMeta;
      const spBtn = container.querySelector('#m3dSpecialBtn');
      if (spBtn) spBtn.textContent = meta.id === 'pearlcard' ? '证书' : meta.actionLabel;
      const titleEl = container.querySelector('#m3dPieceTitle');
      if (titleEl) titleEl.textContent = customData?.title || state.title || 'LITTLE MEMORY';
      const serialEl = container.querySelector('#m3dSerialChip');
      if (serialEl) serialEl.textContent = `NO. ${customData?.serialNo || state.serialNo || 'MB-2026-0142'}`;

      if (gsap) {
        inspectRoot.scale.set(0.72, 0.72, 0.72);
        gsap.to(inspectRoot.scale, { x: 1, y: 1, z: 1, duration: 0.72, ease: 'back.out(1.38)' });
      }
    }
  }

  if (initialMode === 'pack') {
    inspectRoot.visible = false;
    packStageRoot.visible = true;
    buildPackAndFanStage();
  } else {
    packStageRoot.visible = false;
    inspectRoot.visible = true;
    buildInspectArtifact(state.artifactId, state);
  }

  function updatePointerNDC(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    pointerNDC.x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
  }

  const onPointerDown = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    isDragging = true;
    dragStartX = pt.clientX;
    dragStartY = pt.clientY;
    dragDeltaTotal = 0;
    swipePackAccum = 0;
    renderer.domElement.style.cursor = 'grabbing';
  };

  const onPointerMove = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    updatePointerNDC(e);

    if (currentMode === 'inspect') {
      if (isDragging) {
        const dx = pt.clientX - dragStartX;
        const dy = pt.clientY - dragStartY;
        dragStartX = pt.clientX;
        dragStartY = pt.clientY;
        dragDeltaTotal += Math.hypot(dx, dy);
        rotTargetY += dx * 0.011;
        rotTargetX = Math.max(-0.9, Math.min(0.9, rotTargetX + dy * 0.008));
        if (state.artifactId === 'snowglobe') {
          inspectMeshes.globeEnergy = Math.min(2.2, inspectMeshes.globeEnergy + 0.06);
        }
      } else {
        // 柔和悬停视差追光
        rotTargetX = 0.06 - pointerNDC.y * 0.16;
      }
    } else if (currentMode === 'pack') {
      if (packPhase === 'ready' && isDragging) {
        const dx = pt.clientX - dragStartX;
        dragStartX = pt.clientX;
        swipePackAccum += Math.abs(dx);
        dragDeltaTotal += Math.abs(dx);
        if (lightStreakMesh) {
          const cut = lightStreakMesh.material.uniforms;
          cut.alpha.value = Math.min(0.78, swipePackAccum / 110);
          cut.head.value = Math.min(0.63, swipePackAccum / 140);
        }
        if (swipePackAccum > 85) {
          isDragging = false;
          playTearAndFanOut();
        }
      } else if (packPhase === 'fanned' && !isDragging) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(fanCards.map(f => f.mesh), false);
        const hitIdx = hits.length > 0 ? hits[0].object.userData.fanIndex : -1;
        renderer.domElement.style.cursor = hitIdx >= 0 ? 'pointer' : 'default';
        fanCards.forEach((fc, i) => {
          const isHov = i === hitIdx;
          if (isHov !== fc.hovered) {
            fc.hovered = isHov;
            if (gsap) {
              gsap.to(fc.group.position, {
                y: fc.basePos.y + (isHov ? 0.34 : (fc.flipped && fc.data.rarity === 'SSR' ? 0.22 : 0)),
                z: fc.basePos.z + (isHov ? 0.38 : 0),
                duration: 0.32,
                ease: 'power2.out'
              });
            }
          }
        });
      }
    }
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    const wasClick = dragDeltaTotal < 12;
    isDragging = false;
    renderer.domElement.style.cursor = currentMode === 'inspect' ? 'grab' : 'pointer';

    if (!wasClick) return;
    if (e.changedTouches && e.changedTouches[0]) {
      const rect = renderer.domElement.getBoundingClientRect();
      const pt = e.changedTouches[0];
      pointerNDC.x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
    }

    if (currentMode === 'pack') {
      if (packPhase === 'ready') {
        playTearAndFanOut();
      } else if (packPhase === 'fanned') {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(fanCards.map(f => f.mesh), false);
        if (hits.length > 0) {
          flipFanCard(hits[0].object.userData.fanIndex);
        }
      }
    }
  };

  const domEl = renderer.domElement;
  domEl.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  domEl.addEventListener('touchstart', onPointerDown, { passive: true });
  domEl.addEventListener('touchmove', onPointerMove, { passive: true });
  domEl.addEventListener('touchend', onPointerUp);

  // ==================== 6. HUD 按钮绑定 ====================
  tearNowBtn?.addEventListener('click', () => playTearAndFanOut());

  flipAllBtn?.addEventListener('click', () => {
    if (packPhase !== 'fanned') return;
    fanCards.forEach((fc, i) => {
      if (!fc.flipped) setTimeout(() => flipFanCard(i), i * 130);
    });
  });

  container.querySelector('#m3dBackInspectBtn')?.addEventListener('click', () => switchMode('inspect'));
  container.querySelector('#m3dEnterPackBtn')?.addEventListener('click', () => switchMode('pack'));
  container.querySelector('#m3dAlbumOpenBtn')?.addEventListener('click', () => options.onOpenAlbum?.());

  container.querySelector('#m3dFlipBtn')?.addEventListener('click', () => {
    isFlippedInspect = !isFlippedInspect;
    playChime(isFlippedInspect ? 659 : 523, 0.16);
    const targetY = isFlippedInspect ? Math.PI - 0.21 : -0.21;
    if (gsap) {
      const proxy = { y: rotTargetY };
      gsap.to(proxy, {
        y: targetY,
        duration: 0.82,
        ease: 'power3.inOut',
        onUpdate: () => { rotTargetY = proxy.y; }
      });
    } else {
      rotTargetY = targetY;
    }
  });

  explodeBtn?.addEventListener('click', () => {
    const nextVal = matState.explode > 0.35 ? 0 : 0.88;
    playChime(nextVal > 0 ? 784 : 587, 0.16);
    explodeBtn.classList.toggle('is-active', nextVal > 0);
    if (gsap) {
      gsap.to(matState, {
        explode: nextVal,
        duration: 0.88,
        ease: nextVal > 0 ? 'back.out(1.25)' : 'power3.inOut',
        onUpdate: () => {
          applyLiveMaterials();
          options.onMaterialSync?.({ ...matState });
        }
      });
    } else {
      matState.explode = nextVal;
      applyLiveMaterials();
      options.onMaterialSync?.({ ...matState });
    }
  });

  container.querySelector('#m3dSpecialBtn')?.addEventListener('click', () => {
    const aid = state.artifactId;
    if (aid === 'snowglobe') {
      inspectMeshes.globeEnergy = 2.4;
      triggerParticleBurst(0, 0.3, 0, 0.55);
      playCelebrationChord();
    } else if (aid === 'candle') {
      inspectMeshes.candleLit = !inspectMeshes.candleLit;
      playChime(inspectMeshes.candleLit ? 784 : 440, 0.2);
      if (inspectMeshes.flameMesh && gsap) {
        gsap.to(inspectMeshes.flameMesh.scale, {
          x: inspectMeshes.candleLit ? 1 : 0.01,
          y: inspectMeshes.candleLit ? 1 : 0.01,
          z: inspectMeshes.candleLit ? 1 : 0.01,
          duration: 0.38
        });
      }
      if (inspectMeshes.flameLight) inspectMeshes.flameLight.intensity = inspectMeshes.candleLit ? 1.4 : 0;
      if (!inspectMeshes.candleLit) triggerParticleBurst(0, 1.2, 0, 0.38);
    } else if (aid === 'diorama') {
      inspectMeshes.warmSunset = !inspectMeshes.warmSunset;
      keyLight.color.setHex(inspectMeshes.warmSunset ? 0xffd2a6 : 0xfff6e8);
      keyLight.intensity = inspectMeshes.warmSunset ? 1.65 : 1.35;
      playChime(inspectMeshes.warmSunset ? 660 : 523, 0.16);
    } else if (aid === 'postcard' || aid === 'pearlcard') {
      container.querySelector('#m3dFlipBtn')?.click();
    } else {
      // 珐琅胸针 360° 炫光旋转展示
      playChime(880, 0.2);
      if (gsap) {
        const proxy = { y: rotTargetY };
        gsap.to(proxy, { y: rotTargetY + Math.PI * 2, duration: 1.25, ease: 'power2.inOut', onUpdate: () => { rotTargetY = proxy.y; } });
      }
    }
  });

  container.querySelector('#m3dSaveAlbumBtn')?.addEventListener('click', () => {
    const saved = saveAlbumItem({
      ...state,
      rarity: 'SSR',
      photoThumb: compressSourceForAlbum(state.rawSource),
      materials: { ...matState }
    });
    triggerParticleBurst(0, 0.3, 0.3, 0.6);
    playChime(880, 0.22);
    options.onAlbumChanged?.(saved, true);
  });

  // ==================== 7. 响应容器尺寸 + 60fps 主循环 ====================
  function resize() {
    const w = Math.max(1, host.clientWidth || 640);
    const h = Math.max(1, host.clientHeight || 500);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    viewportHeight.value = renderer.domElement.height;
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(host);

  let rafId = 0;
  let lastTs = performance.now();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now * 0.001;
    shaderClock.value = t;

    // 精赏对象阻尼插值旋转 + 轻微呼吸悬浮
    if (currentMode === 'inspect') {
      rotCurX += (rotTargetX - rotCurX) * 0.09;
      rotCurY += (rotTargetY - rotCurY) * 0.09;
      inspectRoot.rotation.x = rotCurX;
      const layerAngle = isFlippedInspect ? 1.10 : -0.71;
      inspectRoot.rotation.y = rotCurY + (isDragging ? 0 : Math.sin(t * 0.65) * 0.085)
        + matState.explode * layerAngle;
      inspectRoot.position.y = Math.sin(t * 1.45) * 0.055;

      // 水晶球飘雪粒子更新
      if (inspectMeshes.snowPoints) {
        inspectMeshes.globeEnergy = Math.max(0.24, inspectMeshes.globeEnergy * 0.985);
        const sp = inspectMeshes.snowPoints.geometry.attributes.position;
        for (let i = 0; i < inspectMeshes.snowData.length; i++) {
          const sd = inspectMeshes.snowData[i];
          sd.theta += dt * sd.speed * inspectMeshes.globeEnergy;
          sd.y -= dt * sd.fall * (0.6 + inspectMeshes.globeEnergy * 0.65);
          if (sd.y < -0.58) sd.y = 1.18;
          const r = Math.min(1.22, sd.rad * (1 + matState.explode * 0.16));
          sp.setXYZ(i, Math.cos(sd.theta) * r, sd.y, Math.sin(sd.theta) * r);
        }
        sp.needsUpdate = true;
      }

      // 蜡烛火苗自然摇曳
      if (inspectMeshes.flameMesh && inspectMeshes.candleLit) {
        inspectMeshes.flameMesh.scale.set(
          0.95 + Math.sin(t * 11) * 0.06,
          0.96 + Math.cos(t * 9) * 0.09,
          0.95 + Math.sin(t * 13) * 0.06
        );
        inspectMeshes.flameMesh.rotation.z = Math.sin(t * 6.5) * 0.08;
      }
    } else if (currentMode === 'pack' && packPhase === 'ready' && packBodyGroup) {
      packBodyGroup.rotation.y = Math.sin(t * 1.1) * 0.16 + pointerNDC.x * 0.22;
      packBodyGroup.rotation.x = -pointerNDC.y * 0.12;
      packBodyGroup.position.y = 0.05 + Math.sin(t * 1.8) * 0.06;
    }

    // 动态巡航流光点光源 + 悬浮虹彩光环与折光棱晶 3D 立体旋转
    orbitLightA.position.set(Math.cos(t * 0.72) * 3.1, 1.3 + Math.sin(t * 0.95) * 0.8, 2.4 + Math.sin(t * 0.72) * 1.1);
    orbitLightB.position.set(Math.sin(t * 0.58) * 3.0, -0.9 + Math.cos(t * 0.85) * 0.9, 2.0 + Math.cos(t * 0.58) * 1.0);

    haloRingA.rotation.z = t * 0.24;
    haloRingA.rotation.x = 0.45 + Math.sin(t * 0.42) * 0.22 + pointerNDC.y * 0.16;
    haloRingA.rotation.y = 0.25 + pointerNDC.x * 0.24;
    haloRingB.rotation.z = -t * 0.19;
    haloRingB.rotation.y = -0.35 + Math.cos(t * 0.36) * 0.25 - pointerNDC.x * 0.18;
    crystalPrisms.forEach((cp, idx) => {
      const a = cp.ang + t * cp.spd;
      cp.mesh.position.x = Math.cos(a) * cp.rad;
      cp.mesh.position.y = Math.sin(a * 0.85 + idx) * cp.yAmp;
      cp.mesh.rotation.x = t * 0.9 + idx;
      cp.mesh.rotation.y = t * 1.25 + idx * 0.7;
    });

    // 柔和 3D 镜头视差（鼠标移动时带来强烈空间景深层次）
    const targetCamX = pointerNDC.x * 0.26;
    const targetCamY = 0.35 + pointerNDC.y * 0.19;
    camera.position.x += (targetCamX - camera.position.x) * 0.075;
    camera.position.y += (targetCamY - camera.position.y) * 0.075;
    const shakeX = Math.sin(t * 66) * shot.shake;
    const shakeY = Math.cos(t * 53) * shot.shake;
    const stageWidth = 2 * Math.tan(Math.PI / 10) * camera.aspect;
    const fit = Math.max(7.6, 3.26 / stageWidth);
    const fanFit = currentMode === 'pack' && packPhase !== 'ready' && camera.aspect < 0.85
      ? Math.max(0, 4.23 / stageWidth - fit) : 0;
    const layerFit = currentMode === 'inspect' ? matState.explode * 0.78 : 0;
    camera.position.z += (fit + fanFit * shot.fan + layerFit - shot.push - camera.position.z) * 0.13;
    camera.lookAt(shakeX, 0.045 + shakeY, 0);

    // WebGL 3D 粒子星阵弹簧插值变幻 + 缓慢 3D 公转
    ambientParticles.rotation.y = Math.sin(t * 0.32) * 0.32 + pointerNDC.x * 0.26;
    ambientParticles.rotation.x = Math.cos(t * 0.25) * 0.14 - pointerNDC.y * 0.18;
    const aPos = ambientGeo.attributes.position;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const sd = ambientSeeds[i];
      const av = ambientVel[i];
      const tx = ambientTargets[i * 3] + Math.sin(t * sd.speed + sd.phase) * 0.11;
      const ty = ambientTargets[i * 3 + 1] + Math.cos(t * sd.speed * 0.85 + sd.phase) * 0.11;
      const tz = ambientTargets[i * 3 + 2] + Math.sin(t * sd.speed * 0.65 + sd.phase) * 0.12;
      const cx = aPos.getX(i), cy = aPos.getY(i), cz = aPos.getZ(i);
      av.vx = (av.vx + (tx - cx) * 0.036) * 0.84;
      av.vy = (av.vy + (ty - cy) * 0.036) * 0.84;
      av.vz = (av.vz + (tz - cz) * 0.036) * 0.84;
      aPos.setXYZ(i, cx + av.vx, cy + av.vy, cz + av.vz);
    }
    aPos.needsUpdate = true;

    // 撕包爆发粒子物理更新
    if (burstMat.uniforms.opacity.value > 0.005) {
      let alive = 0;
      for (let i = 0; i < BURST_COUNT; i++) {
        const bv = burstVel[i];
        if (bv.life < bv.maxLife) {
          bv.life += dt;
          bv.vy -= 2.4 * dt; // 轻盈重力
          burstPos[i * 3] += bv.vx * dt;
          burstPos[i * 3 + 1] += bv.vy * dt;
          burstPos[i * 3 + 2] += bv.vz * dt;
          alive++;
        }
      }
      burstGeo.attributes.position.needsUpdate = true;
      if (alive === 0) burstMat.uniforms.opacity.value = 0;
      else burstMat.uniforms.opacity.value = Math.max(0, burstMat.uniforms.opacity.value - dt * 0.52);
    }

    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  // ==================== 8. 暴露给外部控制面板的实时调参句柄 ====================
  return {
    updateMaterials(partial) {
      Object.assign(matState, partial);
      applyLiveMaterials();
      explodeBtn?.classList.toggle('is-active', matState.explode > 0.35);
    },
    enterPackMode() {
      switchMode('pack');
    },
    enterInspectMode(customData) {
      switchMode('inspect', customData);
    },
    cleanup() {
      cancelAnimationFrame(rafId);
      tearTimeline?.kill();
      packEntry?.kill();
      trailGeo.dispose();
      trailMat.dispose();
      clearInterval(morphAutoTimer);
      ro?.disconnect();
      domEl.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      domEl.removeEventListener('touchstart', onPointerDown);
      domEl.removeEventListener('touchmove', onPointerMove);
      domEl.removeEventListener('touchend', onPointerUp);
      clearGroup(inspectRoot);
      clearGroup(packStageRoot);
      clearGroup(auraStageGroup);
      shadowFloor.geometry.dispose();
      shadowFloor.material.dispose();
      ambientGeo.dispose();
      ambientMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
      sparkleTex.dispose();
      dynamicDisposables.forEach(d => d?.dispose?.());
      envRT.dispose();
      renderer.dispose();
    }
  };
}

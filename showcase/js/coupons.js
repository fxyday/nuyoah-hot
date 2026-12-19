// ============================================================
// 加赠爆款工坊三：《心意特权兑换券套卡》（小红书情绪价值另一大高销量单品！）
// 支持一键切换情侣/闺蜜/亲子/搞笑整活预设，支持自由编辑6张券面，导出 300dpi A4 可裁剪打印套卡 & 手机保存长图
// ============================================================

export const COUPON_PACKS = {
  couple: {
    name: '💘 情侣心动特权券',
    color: '#FF6B8B',
    bg: '#FFF2F6',
    items: [
      { icon: '🧋', title: '秋天的第一杯奶茶券', desc: '凭此券召唤专属外卖员立刻投喂热奶茶+小蛋糕', tag: '随时兑现 · 零借口' },
      { icon: '🍽️', title: '家务洗碗全免特权券', desc: '今日一切刷碗拖地擦桌子统统由对方笑眯眯承包', tag: '限用1次 · 绝不黑脸' },
      { icon: '💆', title: '五星级捏肩按摩 30 分钟', desc: '专属技师上线，力道随叫随调，附赠彩虹屁夸夸服务', tag: '舒缓疲惫 · VIP专享' },
      { icon: '🏳️', title: '无条件停止冷战和好券', desc: '不管谁对谁错，亮出此券立刻抱抱台阶下，翻篇不翻旧账', tag: '爱情保鲜 · 王炸特权' },
      { icon: '🛒', title: '心愿清单实现一次券', desc: '任选购物车收藏夹里一件心仪好物，由本发卡人买单', tag: '惊喜专属 · 快乐加倍' },
      { icon: '✈️', title: '说走就走周末微旅行券', desc: '攻略我做、行李我拎、照片我拍，你只负责漂亮和开心', tag: '浪漫出逃 · 有效期永久' }
    ]
  },
  bestie: {
    name: '🌸 闺蜜快乐万岁券',
    color: '#9B5DE5',
    bg: '#F8F2FF',
    items: [
      { icon: '🍲', title: '深夜火锅烧烤召唤券', desc: '无论几点心情不好，一个电话立刻陪吃陪喝陪吐槽两小时', tag: '姐妹第一 · 随叫随到' },
      { icon: '📸', title: '出片神级摄影师包场券', desc: '蹲地仰拍连拍 300 张绝不嫌烦，包修图到你满意发圈为止', tag: '美貌营业 · 专属机位' },
      { icon: '🎤', title: 'KTV 麦霸伴唱气氛组券', desc: '全程鼓掌欢呼递水摇荧光棒，绝不抢你拿手金曲', tag: '情绪价值 · 拉满全场' },
      { icon: '🛍️', title: '逛街试衣军师参谋券', desc: '陪逛一整天，真话假话精准切换，帮你拦住冲动消费', tag: '贴心军师 · 绝不敷衍' },
      { icon: '🍰', title: '甜品下午茶请客券', desc: '今日份小蛋糕与漂亮冰美式由本富婆姐妹全额买单', tag: '甜甜糯糯 · 开心万岁' },
      { icon: '🛡️', title: '无条件站你这边撑腰券', desc: '不管发生什么事，我永远无脑护短站在你这一边！', tag: '终身有效 · 铁瓷认证' }
    ]
  },
  family: {
    name: '🌻 爸妈/萌娃温馨奖励券',
    color: '#F59F00',
    bg: '#FFFBEB',
    items: [
      { icon: '🎡', title: '周末游乐园畅玩一日券', desc: '放下工作和手机，全心全意陪伴开心疯玩一整天', tag: '快乐童年 · 说到做到' },
      { icon: '🍦', title: '零食冰淇淋解禁一次券', desc: '经过官方特批，今天可以光明正大享用美味冰淇淋一份', tag: '甜蜜奖励 · 限量特批' },
      { icon: '⏰', title: '赖床自然醒免催促券', desc: '本周末早上享有睡到自然醒特权，绝不掀被子催起床', tag: '美梦成真 · 周末限定' },
      { icon: '🍲', title: '今天吃啥你说了算点菜券', desc: '今晚家庭餐桌菜单由持券人钦点，大厨全力安排上桌', tag: '御膳钦点 · 美味加倍' },
      { icon: '🎬', title: '家庭电影夜爆米花包场券', desc: '关灯拉窗帘，选一部最想看的电影配满桶爆米花', tag: '温馨时光 · 全家共享' },
      { icon: '🎁', title: '神秘小礼物盲盒兑换券', desc: '集满好心情即可兑换一份精心准备的神秘惊喜礼物', tag: '努力嘉奖 · 闪闪发光' }
    ]
  }
};

/**
 * 渲染整套 6 张高颜值带锯齿虚线裁剪线的兑换券排版 Canvas (支持 300dpi A4 导出)
 */
export function renderCouponSheetCanvas(state, targetWidth = 2480, targetHeight = 3508) {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  const scale = targetWidth / 1240;

  ctx.save();
  ctx.scale(scale, scale);
  const W = 1240;
  const H = 1754;

  // 奶油纸张背景
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, W, H);

  // 顶部标题栏
  ctx.fillStyle = state.accentColor || '#FF6B8B';
  ctx.font = 'bold 48px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✨ ${state.sheetTitle || '专属心意特权兑换券'} ✨`, W / 2, 110);

  ctx.fillStyle = '#6C728C';
  ctx.font = '24px "Microsoft YaHei", sans-serif';
  ctx.fillText(`持券人：${state.toName || '最特别的你'}   |   发券人：${state.fromName || '永远爱你的人'}   |   ✂️ 可沿虚线裁剪成单张实体小卡片使用`, W / 2, 162);

  // 2列 x 3行 票券排版
  const marginX = 72;
  const startY = 220;
  const gapX = 48;
  const gapY = 46;
  const cardW = (W - marginX * 2 - gapX) / 2;
  const cardH = 445;

  (state.items || []).slice(0, 6).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = marginX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    drawSingleCouponTicket(ctx, x, y, cardW, cardH, item, state);
  });

  ctx.fillStyle = '#A0A6BE';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💖 每一张小券都是一份郑重的偏爱 · 截图或打印剪裁均可随时兑现 💖', W / 2, 1705);

  ctx.restore();
  return canvas;
}

function drawSingleCouponTicket(ctx, x, y, w, h, item, state) {
  const accent = state.accentColor || '#FF6B8B';
  const softBg = state.softBg || '#FFF2F6';

  ctx.save();
  // 外围裁剪虚线框
  ctx.strokeStyle = 'rgba(150, 155, 175, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(x - 10, y - 10, w + 20, h + 20);
  ctx.setLineDash([]);

  // 票根主体卡片
  ctx.fillStyle = softBg;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  roundTicketPath(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.stroke();

  // 顶部彩色横幅条
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x + 20, y + 20, w - 40, 56, 14) : ctx.fillRect(x + 20, y + 20, w - 40, 56);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`NO.0${(item.no || 1)} · VIP PRIVILEGE COUPON`, x + 38, y + 56);

  // 图标圆章与主标题
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(x + 76, y + 148, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '44px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.icon || '🎁', x + 76, y + 163);

  ctx.fillStyle = '#252738';
  ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText((item.title || '').slice(0, 13), x + 136, y + 158);

  // 多行描述文字
  ctx.fillStyle = '#555B75';
  ctx.font = '23px "Microsoft YaHei", sans-serif';
  wrapCanvasText(ctx, item.desc || '', x + 38, y + 236, w - 76, 36, 3);

  // 撕票锯齿虚线
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(x + 26, y + h - 84);
  ctx.lineTo(x + w - 26, y + h - 84);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // 底部编号与盖章
  ctx.fillStyle = accent;
  ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
  ctx.fillText(`✦ ${item.tag || '永久有效 · 凭券兑现'}`, x + 36, y + h - 38);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#7A8099';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.fillText(`签发：${state.fromName || '爱你的人'}`, x + w - 36, y + h - 38);

  ctx.restore();
}

function roundTicketPath(ctx, x, y, w, h, r) {
  const notchY = y + h - 84;
  const nr = 14;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, notchY - nr);
  ctx.arc(x + w, notchY, nr, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, notchY + nr);
  ctx.arc(x, notchY, nr, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(ctx, text, x, y, maxW, lineH, maxLines) {
  const chars = Array.from(text);
  let line = '';
  let row = 0;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxW && line.length > 0) {
      ctx.fillText(line, x, y + row * lineH);
      line = chars[i];
      row++;
      if (row >= maxLines - 1) {
        // 截断剩余行
        const rest = chars.slice(i).join('');
        ctx.fillText(rest.slice(0, 18), x, y + row * lineH);
        return;
      }
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lineH);
}

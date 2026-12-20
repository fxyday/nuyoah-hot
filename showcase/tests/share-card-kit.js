// ============================================================
// SHARE CARD KIT · C.R.A.F.T. 爆款微信/社交转发名片与动态结果链接引擎
// 灵感融合 2025–2026 微信/小红书现象级心理测试转发样式：
//   1. 美术馆票根卡（Exhibition Pass · 虚线撕口 + 编号条码 + 「我是 xxx 型」）
//   2. 复古拍立得卡（Polaroid Archive · 宽棉纸白框 + 手写签章 + 金句摘录）
//   3. 杂志封面名片（Editorial Cover · Kinfolk 纯白画册排版 + 特质标签）
// 支持动态分享链接 ?shared=1&type=...&nick=... 打开直接展示好友「我是 xxx 型」名片页！
// ============================================================

(function () {
  if (window.__MUSE_SHARE_KIT_LOADED__) return;
  window.__MUSE_SHARE_KIT_LOADED__ = true;
  const ORIGINAL_TEST_NAME = (document.title.split('·')[0] || '拾光心理自测馆').trim();

  const STYLE_ID = 'muse-share-kit-styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .msk-panel {
        margin: 18px 0 14px;
        background: #FFFFFF;
        border-radius: 20px;
        padding: 18px 16px;
        box-shadow: 0 0 0 1px rgba(34,28,23,0.065), 0 10px 28px rgba(48,36,24,0.06);
        text-align: left;
      }
      .msk-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 10px; }
      .msk-kicker { font-family: Georgia, serif; font-size: 10px; letter-spacing: 2px; color: #B88B4A; font-weight: 700; }
      .msk-title { font-family: Georgia, "Songti SC", serif; font-size: 16px; font-weight: 700; color: #221C17; margin-top: 2px; }
      .msk-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0 12px; }
      .msk-tab {
        border: 1px solid rgba(184,139,74,0.28); background: #FAF8F4; color: #6B5F54;
        padding: 7px 6px; border-radius: 10px; font-size: 11.5px; font-weight: 600; cursor: pointer;
        transition: all .18s cubic-bezier(.16,1,.3,1);
      }
      .msk-tab.active { background: #221C17; color: #FAF7F2; border-color: #221C17; }

      /* 实时预览转发外表卡片 */
      .msk-preview-wrap {
        background: #F4EFE6; border-radius: 16px; padding: 14px; display: flex; justify-content: center;
      }
      .msk-card {
        width: 100%; max-width: 310px; background: #FFFFFF; color: #221C17;
        border-radius: 16px; overflow: hidden; position: relative;
        box-shadow: 0 12px 30px rgba(34,28,23,0.10), 0 0 0 1px rgba(34,28,23,0.06);
      }
      .msk-card.style-ticket { border-radius: 14px; }
      .msk-card.style-ticket .msk-tear {
        position: relative; border-top: 1.5px dashed rgba(184,139,74,0.45); margin: 10px 14px;
      }
      .msk-card.style-ticket .msk-tear::before,
      .msk-card.style-ticket .msk-tear::after {
        content: ""; position: absolute; top: -8px; width: 16px; height: 16px; border-radius: 50%;
        background: #F4EFE6;
      }
      .msk-card.style-ticket .msk-tear::before { left: -22px; }
      .msk-card.style-ticket .msk-tear::after { right: -22px; }
      .msk-card.style-polaroid { padding: 12px 12px 16px; background: #FFFDF9; border-radius: 8px; }
      .msk-card.style-polaroid .msk-art { border-radius: 4px; aspect-ratio: 1 / 1; }
      .msk-card.style-editorial { border-top: 4px solid #221C17; }

      .msk-top-strip {
        display: flex; justify-content: space-between; align-items: center;
        padding: 10px 14px 6px; font-family: Georgia, serif; font-size: 9.5px; letter-spacing: 1.5px; color: #B88B4A; font-weight: 700;
      }
      .msk-art { width: 100%; aspect-ratio: 4 / 3; overflow: hidden; background: #FFFFFF; position: relative; }
      .msk-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .msk-art-fade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,0) 70%, #FFFFFF 100%); pointer-events: none; }
      .msk-body { padding: 10px 16px 14px; text-align: center; }
      .msk-iam-prefix { font-size: 11px; color: #8A7A6B; letter-spacing: 1.4px; margin-bottom: 3px; }
      .msk-iam-main {
        font-family: Georgia, "Songti SC", "Noto Serif SC", serif;
        font-size: 20px; font-weight: 700; color: #221C17; line-height: 1.32;
      }
      .msk-iam-main span { color: #9E6E38; }
      .msk-tags { display: flex; justify-content: center; flex-wrap: wrap; gap: 5px; margin: 8px 0; }
      .msk-tag { font-size: 10px; color: #6E6154; background: #F5EFE5; padding: 2px 8px; border-radius: 999px; }
      .msk-quote { font-size: 11.5px; color: #52473D; line-height: 1.55; margin-top: 6px; }
      .msk-foot {
        padding: 8px 14px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        font-size: 10px; color: #8A7C6E;
      }
      .msk-barcode {
        height: 18px; width: 72px;
        background: repeating-linear-gradient(90deg, #221C17 0 2px, transparent 2px 4px, #221C17 4px 5px, transparent 5px 8px);
        opacity: 0.65;
      }

      /* 微信转发链接预览气泡 */
      .msk-wx-preview {
        margin-top: 12px; background: #F7F6F2; border: 1px solid rgba(34,28,23,0.07);
        border-radius: 12px; padding: 10px 12px; display: flex; align-items: center; gap: 10px;
      }
      .msk-wx-txt { flex: 1; min-width: 0; }
      .msk-wx-k { font-size: 10px; color: #8C7C6D; margin-bottom: 2px; }
      .msk-wx-t { font-size: 13px; font-weight: 700; color: #221C17; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .msk-wx-d { font-size: 11px; color: #76695D; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .msk-wx-thumb { width: 46px; height: 46px; border-radius: 8px; object-fit: cover; flex-shrink: 0; border: 1px solid rgba(0,0,0,0.06); }

      .msk-nick-row { display: flex; gap: 8px; margin-top: 11px; }
      .msk-nick-input {
        flex: 1; border: 1px solid rgba(184,139,74,0.34); background: #FCFBF8; color: #221C17;
        border-radius: 11px; padding: 9px 12px; font-size: 12.5px; outline: none;
      }
      .msk-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
      .msk-btn-dark {
        border: none; background: #221C17; color: #FAF7F2; padding: 11px 10px; border-radius: 12px;
        font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      .msk-btn-gold {
        border: 1px solid #B88B4A; background: #FFF9EE; color: #7A5424; padding: 11px 10px; border-radius: 12px;
        font-size: 12.5px; font-weight: 700; cursor: pointer;
      }

      /* 好友打开转发链接时的专属名片落地层 */
      .msk-landing {
        position: fixed; inset: 0; z-index: 999; background: rgba(250,247,242,0.97);
        backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; padding: 18px;
        overflow-y: auto;
      }
      .msk-landing-box { width: 100%; max-width: 390px; text-align: center; }
      .msk-landing-cta {
        margin-top: 16px; width: 100%; border: none; background: #221C17; color: #FAF7F2;
        padding: 14px 18px; border-radius: 14px; font-size: 15px; font-weight: 700; cursor: pointer;
        box-shadow: 0 12px 28px rgba(34,28,23,0.16);
      }
      .msk-toast {
        position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 1200;
        background: #221C17; color: #FAF7F2; padding: 9px 18px; border-radius: 999px;
        font-size: 12.5px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,0.18);
      }
    `;
    document.head.appendChild(st);
  }

  function showKitToast(msg) {
    let el = document.getElementById('mskToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mskToast';
      el.className = 'msk-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(window.__mskT);
    window.__mskT = setTimeout(() => { el.style.display = 'none'; }, 2600);
  }

  function setMeta(prop, val) {
    let m = document.querySelector(`meta[property="${prop}"]`);
    if (!m) { m = document.createElement('meta'); m.setAttribute('property', prop); document.head.appendChild(m); }
    m.setAttribute('content', val);
  }

  function cleanTypeName(raw) {
    let s = String(raw || '').trim();
    s = s.replace(/^你是[：:]?\s*/, '').replace(/^我是[：:]?\s*/, '').replace(/[「」【】]/g, '');
    return s || '温柔清醒型';
  }

  function formatIamTitle(typeName, nick) {
    const clean = cleanTypeName(typeName);
    const hasXing = /型$/.test(clean);
    const core = hasXing ? clean : `${clean}型`;
    return nick ? `${nick} · 我是「${core}」` : `我是「${core}」`;
  }

  function extractResultInfo(resEl) {
    const titleEl = resEl.querySelector('h1, h2, .res-title, .result-title');
    const typeName = cleanTypeName(titleEl ? titleEl.textContent : '');
    const imgEl = resEl.querySelector('.mbti-art-frame img, img');
    const imgSrc = imgEl ? imgEl.getAttribute('src') : './art/witch-01-hearth.jpg';
    const tags = Array.from(resEl.querySelectorAll('.tag, .res-tag, .chip-tag')).map(x => x.textContent.replace(/^#/, '').trim()).filter(Boolean).slice(0, 3);
    const rxEl = resEl.querySelector('.mbti-rich-card p');
    const quoteEl = resEl.querySelector('.quote-text, .share-quote, .res-sub, .result-sub, p');
    const quote = (rxEl?.textContent || quoteEl?.textContent || '一分钟照见心里没说出口的温柔答案').trim().slice(0, 56);
    const testName = ORIGINAL_TEST_NAME || '拾光心理自测馆';
    return { typeName, imgSrc, tags: tags.length ? tags : ['专属人格档案', '拾光自测'], quote, testName };
  }

  function buildShareUrl(info, nick, style) {
    const u = new URL(location.href);
    u.search = '';
    u.searchParams.set('shared', '1');
    u.searchParams.set('type', info.typeName);
    u.searchParams.set('img', info.imgSrc);
    u.searchParams.set('style', style);
    if (nick) u.searchParams.set('nick', nick);
    if (info.tags.length) u.searchParams.set('tags', info.tags.join('|'));
    if (info.quote) u.searchParams.set('q', info.quote.slice(0, 44));
    return u.toString();
  }

  function renderCardHtml(info, nick, style) {
    const core = /型$/.test(info.typeName) ? info.typeName : `${info.typeName}型`;
    const prefix = nick ? `${nick} 的测试结果` : 'MY ARCHETYPE CARD';
    const tagsHtml = info.tags.map(t => `<span class="msk-tag">#${t}</span>`).join('');
    const styleLabel = style === 'ticket' ? 'EXHIBITION PASS · NO.2026' : (style === 'polaroid' ? 'POLAROID ARCHIVE' : 'EDITORIAL ISSUE · 01');
    return `
      <div class="msk-card style-${style}">
        <div class="msk-top-strip"><span>${styleLabel}</span><span>${info.testName}</span></div>
        <div class="msk-art">
          <img src="${info.imgSrc}" alt="${info.typeName}" />
          ${style === 'polaroid' ? '' : '<div class="msk-art-fade"></div>'}
        </div>
        <div class="msk-body">
          <div class="msk-iam-prefix">${prefix}</div>
          <div class="msk-iam-main">我是<span>「${core}」</span></div>
          <div class="msk-tags">${tagsHtml}</div>
          <div class="msk-quote">“${info.quote}”</div>
        </div>
        ${style === 'ticket' ? '<div class="msk-tear"></div>' : ''}
        <div class="msk-foot">
          <span>拾光心理自测馆 · 测测你是哪一型</span>
          <div class="msk-barcode" aria-hidden="true"></div>
        </div>
      </div>
    `;
  }

  // 绘制 1080×1620 高清微信/朋友圈/小红书转发卡片 PNG（含实绘插画 + 装饰二维码区）
  function drawShareCardPng(info, nick, style) {
    const W = 1080, H = 1620;
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = H;
    const ctx = cvs.getContext('2d');

    const core = /型$/.test(info.typeName) ? info.typeName : `${info.typeName}型`;
    const bgCol = style === 'polaroid' ? '#F3EDE2' : '#F6F2E9';
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, W, H);

    // 主卡片投影底板
    ctx.save();
    ctx.shadowColor = 'rgba(34,28,23,0.12)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#FFFFFF';
    const mx = 72, my = 86, cw = W - 144, ch = H - 172;
    ctx.beginPath();
    ctx.roundRect(mx, my, cw, ch, style === 'polaroid' ? 18 : 34);
    ctx.fill();
    ctx.restore();

    if (style === 'editorial') {
      ctx.fillStyle = '#221C17';
      ctx.fillRect(mx, my, cw, 16);
    }

    // 顶栏期号
    ctx.fillStyle = '#B88B4A';
    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(style === 'ticket' ? 'EXHIBITION PASS · 2026' : (style === 'polaroid' ? 'POLAROID ARCHIVE' : 'KINFOLK PERSONALITY ISSUE'), mx + 52, my + 74);
    ctx.textAlign = 'right';
    ctx.fillText(info.testName, mx + cw - 52, my + 74);

    // 加载水彩插画并绘制
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const finishDraw = (loadedImg) => {
      const artX = style === 'polaroid' ? mx + 52 : mx + 36;
      const artY = my + 106;
      const artW = style === 'polaroid' ? cw - 104 : cw - 72;
      const artH = style === 'polaroid' ? 760 : 620;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(artX, artY, artW, artH, style === 'polaroid' ? 10 : 22);
      ctx.clip();
      if (loadedImg) {
        const scale = Math.max(artW / loadedImg.width, artH / loadedImg.height);
        const dw = loadedImg.width * scale, dh = loadedImg.height * scale;
        ctx.drawImage(loadedImg, artX + (artW - dw) / 2, artY + (artH - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#F7F3EA';
        ctx.fillRect(artX, artY, artW, artH);
      }
      ctx.restore();

      const textStart = artY + artH + 74;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8C7B6A';
      ctx.font = '600 28px "PingFang SC", sans-serif';
      ctx.fillText(nick ? `${nick} 的专属测评结果` : '拾光心理自测馆 · 专属人格印记', W / 2, textStart);

      ctx.fillStyle = '#221C17';
      ctx.font = '700 66px Georgia, "Songti SC", serif';
      ctx.fillText(`我是「${core}」`, W / 2, textStart + 86, cw - 96);

      // 标签胶囊
      ctx.fillStyle = '#9E6E38';
      ctx.font = '600 28px "PingFang SC", sans-serif';
      ctx.fillText(info.tags.map(t => `#${t}`).join('    '), W / 2, textStart + 150, cw - 100);

      // 金句折行
      ctx.fillStyle = '#4A3F35';
      ctx.font = '400 30px "PingFang SC", sans-serif';
      const chars = Array.from(`“${info.quote}”`);
      let ln = '', yy = textStart + 218, lines = 0;
      for (const ch of chars) {
        if (ctx.measureText(ln + ch).width > cw - 150 && ln) {
          ctx.fillText(ln, W / 2, yy); yy += 46; lines++; ln = ch;
          if (lines >= 2) break;
        } else ln += ch;
      }
      if (ln && lines < 2) ctx.fillText(ln, W / 2, yy);

      // 票根虚线与半圆撕口
      const tearY = my + ch - 196;
      ctx.strokeStyle = 'rgba(184,139,74,0.45)';
      ctx.setLineDash([12, 10]);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mx + 42, tearY); ctx.lineTo(mx + cw - 42, tearY); ctx.stroke();
      ctx.setLineDash([]);
      if (style === 'ticket') {
        ctx.fillStyle = bgCol;
        ctx.beginPath(); ctx.arc(mx, tearY, 26, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx + cw, tearY, 26, 0, Math.PI * 2); ctx.fill();
      }

      // 底部左侧提示 + 右侧确定性编码矩阵图章
      ctx.textAlign = 'left';
      ctx.fillStyle = '#221C17';
      ctx.font = '700 28px Georgia, "Songti SC", serif';
      ctx.fillText('拾光心理自测馆 · 测测你是哪一型', mx + 52, tearY + 78);
      ctx.fillStyle = '#8C7C6D';
      ctx.font = '400 23px "PingFang SC", sans-serif';
      ctx.fillText('13 套原创高审美测试 · 纯本地运算不存隐私', mx + 52, tearY + 122);

      // 精致矩阵视觉编码块（配合转发链接使用）
      const qx = mx + cw - 158, qy = tearY + 34, qSize = 112;
      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(qx - 8, qy - 8, qSize + 16, qSize + 16);
      ctx.fillStyle = '#221C17';
      const cells = 9, cell = qSize / cells;
      let seed = 7;
      for (const ch of core) seed = (seed * 31 + ch.charCodeAt(0)) % 99991;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const isCorner = (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
          const bit = isCorner ? (r === 1 && c === 1 || r === 1 && c === cells - 2 || r === cells - 2 && c === 1 || r === 0 || c === 0 || r === 2 || c === 2 || r === cells - 1 || c === cells - 1 || r === cells - 3 || c === cells - 3) : (((seed + r * 17 + c * 29) % 3) === 0);
          if (bit) ctx.fillRect(qx + c * cell, qy + r * cell, cell - 1, cell - 1);
        }
      }

      const a = document.createElement('a');
      a.download = `我是${core}_${info.testName}.png`;
      a.href = cvs.toDataURL('image/png');
      a.click();
      showKitToast(`已保存高清转发卡片：我是「${core}」`);
    };
    img.onload = () => finishDraw(img);
    img.onerror = () => finishDraw(null);
    img.src = info.imgSrc;
  }

  // 1) 若当前链接是好友发来的 ?shared=1&type=... 名片链接，先弹出高审美「好友测评名片」落地卡！
  const qs = new URLSearchParams(location.search);
  if (qs.get('shared') === '1' && qs.get('type')) {
    const sharedInfo = {
      typeName: cleanTypeName(qs.get('type')),
      imgSrc: qs.get('img') || './art/witch-01-hearth.jpg',
      tags: (qs.get('tags') || '专属人格档案|拾光心理自测').split('|').filter(Boolean),
      quote: qs.get('q') || '一分钟照见心里没说出口的温柔答案',
      testName: document.title.split('·')[0].trim() || '拾光心理自测馆'
    };
    const nick = (qs.get('nick') || '').trim();
    const style = qs.get('style') || 'ticket';
    const headline = formatIamTitle(sharedInfo.typeName, nick);
    document.title = `${headline} · ${sharedInfo.testName}`;
    setMeta('og:title', headline);
    setMeta('og:description', `“${sharedInfo.quote}” — 点击测测你是哪一型`);

    window.addEventListener('DOMContentLoaded', () => {
      const ov = document.createElement('div');
      ov.className = 'msk-landing';
      ov.innerHTML = `
        <div class="msk-landing-box">
          <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:2.4px;color:#B88B4A;font-weight:700;margin-bottom:10px;">FRIEND'S ARCHETYPE INVITATION</div>
          <div style="display:flex;justify-content:center;">${renderCardHtml(sharedInfo, nick, style)}</div>
          <button type="button" class="msk-landing-cta" id="mskStartMyTest">我也要测 · 看看我是哪一型 →</button>
          <div style="margin-top:10px;font-size:12px;color:#8A7C6E;">纯本地趣味测评 · 1 分钟生成你的专属「我是 xxx 型」卡片</div>
        </div>
      `;
      document.body.appendChild(ov);
      ov.querySelector('#mskStartMyTest').addEventListener('click', () => {
        ov.remove();
        const startBtn = document.getElementById('startBtn');
        if (startBtn) startBtn.click();
      });
    });
  }

  // 2) 监听结果页出现，自动注入「我是 xxx 型」转发外表卡片与微信转发链接面板
  let activeStyle = 'ticket';
  function mountShareKitOnResult() {
    const res = document.getElementById('result') || document.getElementById('resultView') || document.querySelector('.result-view');
    if (!res || res.classList.contains('hidden')) return;
    const info = extractResultInfo(res);
    if (!info.typeName) return;

    // 实时同步浏览器标题与 OG 标签，微信/浏览器转发链接卡片直接显示「我是 xxx 型」！
    const shareTitle = formatIamTitle(info.typeName, '');
    document.title = `${shareTitle} · ${info.testName}`;
    setMeta('og:title', shareTitle);
    setMeta('og:description', `“${info.quote}” · 测测你是哪一型`);

    let panel = res.querySelector('.msk-panel');
    if (panel && panel.dataset.typeKey === info.typeName) return;
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'msk-panel';
      // 放在按钮组上方，自然融入结果画册
      const btnAnchor = res.querySelector('#saveCardBtn, .result-actions, .actions, .btn-row');
      if (btnAnchor && btnAnchor.parentNode) btnAnchor.parentNode.insertBefore(panel, btnAnchor);
      else res.appendChild(panel);
    }
    panel.dataset.typeKey = info.typeName;

    const renderPanel = (nick = '') => {
      const headline = formatIamTitle(info.typeName, nick);
      panel.innerHTML = `
        <div class="msk-head">
          <div>
            <div class="msk-kicker">VIRAL SHARE CARD · 微信与社交转发卡片</div>
            <div class="msk-title">生成我的「我是 ${/型$/.test(info.typeName) ? info.typeName : info.typeName + '型'}」转发名片</div>
          </div>
        </div>
        <div class="msk-tabs">
          <button type="button" class="msk-tab ${activeStyle === 'ticket' ? 'active' : ''}" data-st="ticket">美术馆票根卡</button>
          <button type="button" class="msk-tab ${activeStyle === 'polaroid' ? 'active' : ''}" data-st="polaroid">复古拍立得卡</button>
          <button type="button" class="msk-tab ${activeStyle === 'editorial' ? 'active' : ''}" data-st="editorial">杂志封面名片</button>
        </div>
        <div class="msk-preview-wrap" id="mskPreviewHost">${renderCardHtml(info, nick, activeStyle)}</div>
        <div class="msk-wx-preview">
          <div class="msk-wx-txt">
            <div class="msk-wx-k">微信转发链接外表预览</div>
            <div class="msk-wx-t" id="mskWxTitle">${headline}</div>
            <div class="msk-wx-d">${info.quote} · 点击测测你是哪一型</div>
          </div>
          <img class="msk-wx-thumb" src="${info.imgSrc}" alt="" />
        </div>
        <div class="msk-nick-row">
          <input type="text" class="msk-nick-input" id="mskNickInput" maxlength="10" placeholder="可选：输入你的昵称（如：鹿鹿）" value="${nick}" />
        </div>
        <div class="msk-actions">
          <button type="button" class="msk-btn-dark" id="mskCopyWxLink">复制微信转发链接</button>
          <button type="button" class="msk-btn-gold" id="mskSaveViralPng">保存高清转发卡 PNG</button>
        </div>
      `;

      panel.querySelectorAll('.msk-tab').forEach(tb => {
        tb.addEventListener('click', () => {
          activeStyle = tb.dataset.st;
          renderPanel(panel.querySelector('#mskNickInput').value.trim());
        });
      });

      const nickInput = panel.querySelector('#mskNickInput');
      nickInput.addEventListener('input', () => {
        const nv = nickInput.value.trim();
        panel.querySelector('#mskPreviewHost').innerHTML = renderCardHtml(info, nv, activeStyle);
        const h = formatIamTitle(info.typeName, nv);
        panel.querySelector('#mskWxTitle').textContent = h;
        document.title = `${h} · ${info.testName}`;
        setMeta('og:title', h);
      });

      panel.querySelector('#mskCopyWxLink').addEventListener('click', () => {
        const nv = nickInput.value.trim();
        const url = buildShareUrl(info, nv, activeStyle);
        const h = formatIamTitle(info.typeName, nv);
        const copyText = `【${h}】\n“${info.quote}”\n测测你是哪一型：${url}`;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(copyText).then(() => showKitToast('已复制「我是 xxx 型」微信转发文案与专属链接！'));
        } else {
          prompt('长按复制下方转发文案与链接：', copyText);
        }
      });

      panel.querySelector('#mskSaveViralPng').addEventListener('click', () => {
        drawShareCardPng(info, nickInput.value.trim(), activeStyle);
      });
    };

    renderPanel('');
  }

  const obs = new MutationObserver(() => setTimeout(mountShareKitOnResult, 110));
  window.addEventListener('DOMContentLoaded', () => {
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    setTimeout(mountShareKitOnResult, 350);
  });
})();

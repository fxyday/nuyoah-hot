// ============================================================
// SHARE CARD KIT v2 · C.R.A.F.T. 13 套独立原创纯白结果卡与微信转发引擎
// 核心升级：
//   1. 每套测试自动启用本套专属的 MBTI 级纯白原创卡片版式（13 套互不雷同：学院徽章 / 登机牌 / 气象单 / 博物馆签章 / 心动实验报告 / 城市护照签证 / 电波频率 / 精神电量 / 造富档案 / 依恋四象限 / 边界通行证 / 双人合盘拍立得 / 回温温度计）
//   2. 纯白背景 (#FFFFFF) + 无性别极简卡通形象完整居中展示（contain 防裁切）
//   3. 仍支持切换「专属原创卡 / 复古拍立得 / 杂志封面」+ 一键保存 1080×1620 纯白高清 PNG + 微信转发链接 ?shared=1&type=... 好友名片落地页
// ============================================================

(function () {
  if (window.__MUSE_SHARE_KIT_LOADED__) return;
  window.__MUSE_SHARE_KIT_LOADED__ = true;
  const ORIGINAL_TEST_NAME = (document.title.split('·')[0] || '拾光心理自测馆').trim();

  function getMT() { return window.MUSE_TEST_THEMES || null; }

  function injectStyles() {
    const STYLE_ID = 'muse-share-kit-styles';
    if (!document.getElementById(STYLE_ID)) {
      const st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent = `
        ${getMT()?.SHARED_CSS || ''}
        .msk-panel {
          margin: 18px 0 14px; background: #FFFFFF; border-radius: 20px; padding: 18px 16px;
          box-shadow: 0 0 0 1px rgba(34,28,23,0.065), 0 10px 28px rgba(48,36,24,0.06);
          text-align: left;
        }
        .msk-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 10px; }
        .msk-kicker { font-family: Georgia, serif; font-size: 10px; letter-spacing: 2px; color: #B88B4A; font-weight: 700; }
        .msk-title { font-family: Georgia, "Songti SC", serif; font-size: 16px; font-weight: 700; color: #221C17; margin-top: 2px; }
        .msk-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0 12px; }
        .msk-tab {
          border: 1px solid rgba(34,28,23,0.12); background: #FFFFFF; color: #6B5F54;
          padding: 7px 6px; border-radius: 10px; font-size: 11.5px; font-weight: 600; cursor: pointer;
          transition: all .18s cubic-bezier(.16,1,.3,1);
        }
        .msk-tab.active { background: #221C17; color: #FFFFFF; border-color: #221C17; }

        .msk-preview-wrap {
          background: #F7F6F2; border-radius: 16px; padding: 16px 14px; display: flex; justify-content: center;
        }
        .msk-card-box { width: 100%; max-width: 318px; }
        .msk-card-box.style-polaroid .mtc-card {
          border-radius: 10px !important; padding: 12px 12px 14px; border: 1px solid rgba(34,28,23,0.10) !important;
          outline: none !important;
        }
        .msk-card-box.style-editorial .mtc-card {
          border-radius: 4px !important; border: none !important; border-top: 5px solid #221C17 !important;
          outline: none !important;
        }

        .msk-body { padding: 8px 16px 12px; text-align: center; }
        .msk-iam-prefix { font-size: 10.5px; color: #8A7E72; letter-spacing: 1.4px; margin-bottom: 3px; }
        .msk-iam-main {
          font-family: Georgia, "Songti SC", "Noto Serif SC", serif;
          font-size: 20px; font-weight: 700; color: #221C17; line-height: 1.32;
        }
        .msk-tags { display: flex; justify-content: center; flex-wrap: wrap; gap: 5px; margin: 8px 0 4px; }
        .msk-tag { font-size: 10px; padding: 2px 8px; border-radius: 999px; font-weight: 600; }
        .msk-quote { font-size: 11.5px; color: #52473D; line-height: 1.55; margin-top: 6px; }
        .msk-foot {
          padding: 8px 14px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
          font-size: 10px; color: #8A7C6E;
        }
        .msk-barcode {
          height: 16px; width: 68px;
          background: repeating-linear-gradient(90deg, #221C17 0 2px, transparent 2px 4px, #221C17 4px 5px, transparent 5px 8px);
          opacity: 0.6;
        }

        .msk-wx-preview {
          margin-top: 12px; background: #FAF9F6; border: 1px solid rgba(34,28,23,0.07);
          border-radius: 12px; padding: 10px 12px; display: flex; align-items: center; gap: 10px;
        }
        .msk-wx-txt { flex: 1; min-width: 0; }
        .msk-wx-k { font-size: 10px; color: #8C7C6D; margin-bottom: 2px; }
        .msk-wx-t { font-size: 13px; font-weight: 700; color: #221C17; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .msk-wx-d { font-size: 11px; color: #76695D; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .msk-wx-thumb { width: 46px; height: 46px; border-radius: 8px; object-fit: contain; background: #FFFFFF; flex-shrink: 0; border: 1px solid rgba(0,0,0,0.06); padding: 2px; }

        .msk-nick-row { display: flex; gap: 8px; margin-top: 11px; }
        .msk-nick-input {
          flex: 1; border: 1px solid rgba(34,28,23,0.14); background: #FFFFFF; color: #221C17;
          border-radius: 11px; padding: 9px 12px; font-size: 12.5px; outline: none;
        }
        .msk-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
        .msk-btn-dark {
          border: none; background: #221C17; color: #FFFFFF; padding: 11px 10px; border-radius: 12px;
          font-size: 12.5px; font-weight: 700; cursor: pointer;
        }
        .msk-btn-accent {
          border: none; color: #FFFFFF; padding: 11px 10px; border-radius: 12px;
          font-size: 12.5px; font-weight: 700; cursor: pointer;
        }

        .msk-landing {
          position: fixed; inset: 0; z-index: 999; background: rgba(255,255,255,0.97);
          backdrop-filter: blur(12px); display: flex; align-items: center; justify-content: center; padding: 18px;
          overflow-y: auto;
        }
        .msk-landing-box { width: 100%; max-width: 390px; text-align: center; }
        .msk-landing-cta {
          margin-top: 16px; width: 100%; border: none; background: #221C17; color: #FFFFFF;
          padding: 14px 18px; border-radius: 14px; font-size: 15px; font-weight: 700; cursor: pointer;
          box-shadow: 0 12px 28px rgba(34,28,23,0.14);
        }
        .msk-toast {
          position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 1200;
          background: #221C17; color: #FFFFFF; padding: 9px 18px; border-radius: 999px;
          font-size: 12.5px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,0.18);
        }
        /* 确保原页面结果插画框也使用纯白底+完整显示无裁切 */
        .mbti-art-frame, .res-art, .result-art { background: #FFFFFF !important; }
        .mbti-art-frame img, .res-art img, .result-art img { object-fit: contain !important; background: #FFFFFF !important; }
      `;
      document.head.appendChild(st);
    }
  }
  injectStyles();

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

  function inferOutcomeIdx(imgSrc) {
    const m = String(imgSrc || '').match(/-0?(\d)-/);
    if (m) return Math.max(0, Number(m[1]) - 1);
    if (/playful/i.test(imgSrc)) return 1;
    if (/cozy/i.test(imgSrc)) return 2;
    if (/orbit/i.test(imgSrc)) return 3;
    return 0;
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
    const idx = inferOutcomeIdx(imgSrc);
    return { typeName, imgSrc, idx, tags: tags.length ? tags : ['专属卡通档案', '拾光自测'], quote, testName };
  }

  function buildShareUrl(info, nick, style) {
    const u = new URL(location.href);
    u.search = '';
    u.searchParams.set('shared', '1');
    u.searchParams.set('type', info.typeName);
    u.searchParams.set('img', info.imgSrc);
    u.searchParams.set('idx', String(info.idx || 0));
    u.searchParams.set('style', style);
    if (nick) u.searchParams.set('nick', nick);
    if (info.tags.length) u.searchParams.set('tags', info.tags.join('|'));
    if (info.quote) u.searchParams.set('q', info.quote.slice(0, 44));
    return u.toString();
  }

  function renderCardHtml(info, nick, style) {
    const MT = getMT();
    const om = MT ? MT.getOutcomeMeta(location.pathname, info.idx || 0) : {
      theme: { id: 'guild-badge', seriesLabel: 'ARCHETYPE · 2026', cardTitle: '纯白专属卡', accent: '#B88B4A', accentSoft: '#FAF4E7', accentInk: '#7A5424', bipolar: ['感性', '理性'] },
      code: 'TYPE-01', meter: 78, quad: null
    };
    const { theme, code, meter, quad } = om;
    const core = /型$/.test(info.typeName) ? info.typeName : `${info.typeName}型`;
    const prefix = nick ? `${nick} 的专属测评结果` : `${theme.cardTitle} · MY TYPE`;
    const tagsHtml = info.tags.map(t => `<span class="msk-tag" style="background:${theme.accentSoft};color:${theme.accentInk};">#${t}</span>`).join('');
    const headHtml = MT ? MT.renderCardHeaderDecoration(theme, code, meter, quad) : `<div class="mtc-bp-strip"><span>${theme.seriesLabel}</span><span>${code}</span></div>`;
    const metricHtml = MT ? MT.renderCardMetricWidget(theme, meter, quad) : '';
    const hasTear = style === 'signature' && (theme.id === 'boarding-pass' || theme.id === 'thermal-gauge' || theme.id === 'city-passport');

    return `
      <div class="msk-card-box style-${style}">
        <div class="mtc-card mtc-layout-${theme.id}" style="--mtc-accent:${theme.accent};">
          ${headHtml}
          <div class="mtc-art-stage">
            <img src="${info.imgSrc}" alt="${info.typeName}" />
          </div>
          ${hasTear ? '<div class="mtc-tear-line"></div>' : ''}
          <div class="msk-body">
            <div class="msk-iam-prefix">${prefix}</div>
            <div class="msk-iam-main">我是<span style="color:${theme.accent};">「${core}」</span></div>
            <div class="msk-tags">${tagsHtml}</div>
            ${metricHtml}
            <div class="msk-quote">“${info.quote}”</div>
          </div>
          <div class="mtc-tear-line"></div>
          <div class="msk-foot">
            <span>${info.testName} · 测测你是哪一型</span>
            <div class="msk-barcode" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    `;
  }

  // 绘制 1080×1620 纯白高清微信/小红书转发卡 PNG（融入每套测试专属主题色、编号印章与 MBTI 双极刻度条）
  function drawShareCardPng(info, nick, style) {
    const MT = getMT();
    const om = MT ? MT.getOutcomeMeta(location.pathname, info.idx || 0) : {
      theme: { id: 'guild-badge', seriesLabel: 'ARCHETYPE · 2026', cardTitle: '专属原创卡', accent: '#B88B4A', accentSoft: '#FAF4E7', accentInk: '#7A5424', bipolar: ['感性', '理性'] },
      code: 'TYPE-01', meter: 78
    };
    const { theme, code, meter } = om;
    const W = 1080, H = 1620;
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = H;
    const ctx = cvs.getContext('2d');

    const core = /型$/.test(info.typeName) ? info.typeName : `${info.typeName}型`;
    ctx.fillStyle = '#F7F6F2';
    ctx.fillRect(0, 0, W, H);

    // 纯白卡片底板 + 细微阴影
    ctx.save();
    ctx.shadowColor = 'rgba(34,28,23,0.10)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#FFFFFF';
    const mx = 68, my = 78, cw = W - 136, ch = H - 156;
    ctx.beginPath();
    ctx.roundRect(mx, my, cw, ch, style === 'editorial' ? 10 : 34);
    ctx.fill();
    ctx.restore();

    // 专属卡片边框/顶饰（按不同测试主题区分）
    ctx.save();
    if (theme.id === 'boarding-pass') {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(mx, my + 24, 14, ch - 48);
    } else if (theme.id === 'museum-seal') {
      ctx.strokeStyle = theme.accent + '55';
      ctx.lineWidth = 4;
      ctx.strokeRect(mx + 22, my + 22, cw - 44, ch - 44);
    } else if (theme.id === 'city-passport') {
      ctx.strokeStyle = theme.accent + '66';
      ctx.setLineDash([12, 10]);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(mx + 14, my + 14, cw - 28, ch - 28, 26); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = style === 'editorial' ? '#221C17' : theme.accent;
      ctx.beginPath(); ctx.roundRect(mx, my, cw, 16, [34, 34, 0, 0]); ctx.fill();
    }
    ctx.restore();

    // 顶栏期号 + 原创 MBTI 编号胶囊
    ctx.fillStyle = '#8A7E72';
    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(theme.seriesLabel, mx + 52, my + 78);

    ctx.fillStyle = theme.accentSoft;
    ctx.beginPath(); ctx.roundRect(mx + cw - 230, my + 44, 178, 48, 24); ctx.fill();
    ctx.fillStyle = theme.accentInk;
    ctx.font = '700 24px Georgia, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(code, mx + cw - 141, my + 77);

    // 加载纯白底卡通图并完整居中绘制（contain，绝不裁切耳朵/帽子！）
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const finishDraw = (loadedImg) => {
      const artX = mx + 52, artY = my + 116, artW = cw - 104, artH = 610;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(artX, artY, artW, artH);
      if (loadedImg) {
        const scale = Math.min(artW / loadedImg.width, artH / loadedImg.height);
        const dw = loadedImg.width * scale, dh = loadedImg.height * scale;
        ctx.drawImage(loadedImg, artX + (artW - dw) / 2, artY + (artH - dh) / 2, dw, dh);
      }

      const textStart = artY + artH + 54;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8A7E72';
      ctx.font = '600 26px "PingFang SC", sans-serif';
      ctx.fillText(nick ? `${nick} 的专属测评结果` : `${theme.cardTitle} · ${theme.mascotName}`, W / 2, textStart);

      ctx.fillStyle = '#221C17';
      ctx.font = '700 62px Georgia, "Songti SC", serif';
      ctx.fillText(`我是「${core}」`, W / 2, textStart + 82, cw - 96);

      // MBTI 双极滑块刻度条
      const barX = mx + 96, barY = textStart + 148, barW = cw - 192;
      ctx.fillStyle = '#8A7E72';
      ctx.font = '600 24px "PingFang SC", sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(theme.bipolar[0], barX, barY - 16);
      ctx.textAlign = 'right'; ctx.fillText(theme.bipolar[1], barX + barW, barY - 16);
      ctx.textAlign = 'center'; ctx.fillStyle = theme.accentInk; ctx.fillText(`${meter}%`, W / 2, barY - 16);

      ctx.fillStyle = theme.accentSoft;
      ctx.beginPath(); ctx.roundRect(barX, barY, barW, 18, 9); ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.roundRect(barX, barY, barW * (meter / 100), 18, 9); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(barX + barW * (meter / 100), barY + 9, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // 标签 + 金句
      ctx.textAlign = 'center';
      ctx.fillStyle = theme.accentInk;
      ctx.font = '600 27px "PingFang SC", sans-serif';
      ctx.fillText(info.tags.map(t => `#${t}`).join('    '), W / 2, barY + 76, cw - 100);

      ctx.fillStyle = '#4A3F35';
      ctx.font = '400 29px "PingFang SC", sans-serif';
      const chars = Array.from(`“${info.quote}”`);
      let ln = '', yy = barY + 138, lines = 0;
      for (const ch of chars) {
        if (ctx.measureText(ln + ch).width > cw - 150 && ln) {
          ctx.fillText(ln, W / 2, yy); yy += 44; lines++; ln = ch;
          if (lines >= 2) break;
        } else ln += ch;
      }
      if (ln && lines < 2) ctx.fillText(ln, W / 2, yy);

      // 底部票根虚线
      const tearY = my + ch - 186;
      ctx.strokeStyle = 'rgba(34,28,23,0.16)';
      ctx.setLineDash([12, 10]);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mx + 42, tearY); ctx.lineTo(mx + cw - 42, tearY); ctx.stroke();
      ctx.setLineDash([]);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#221C17';
      ctx.font = '700 28px Georgia, "Songti SC", serif';
      ctx.fillText(`${info.testName} · 测测你是哪一型`, mx + 52, tearY + 74);
      ctx.fillStyle = '#8C7C6D';
      ctx.font = '400 23px "PingFang SC", sans-serif';
      ctx.fillText('13 套原创无性别卡通心理测试 · 纯本地运算不存隐私', mx + 52, tearY + 118);

      // 装饰矩阵码
      const qx = mx + cw - 152, qy = tearY + 32, qSize = 104;
      ctx.fillStyle = theme.accentSoft;
      ctx.fillRect(qx - 8, qy - 8, qSize + 16, qSize + 16);
      ctx.fillStyle = '#221C17';
      const cells = 9, cell = qSize / cells;
      let seed = 11;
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
      showKitToast(`已保存纯白高清转发卡片：我是「${core}」`);
    };
    img.onload = () => finishDraw(img);
    img.onerror = () => finishDraw(null);
    img.src = info.imgSrc;
  }

  // 1) 好友打开 ?shared=1&type=... 名片链接时展示本套专属纯白卡通结果卡
  const qs = new URLSearchParams(location.search);
  if (qs.get('shared') === '1' && qs.get('type')) {
    const sharedInfo = {
      typeName: cleanTypeName(qs.get('type')),
      imgSrc: qs.get('img') || './art/witch-01-hearth.jpg',
      idx: Number(qs.get('idx') || inferOutcomeIdx(qs.get('img'))),
      tags: (qs.get('tags') || '专属卡通人格|拾光心理自测').split('|').filter(Boolean),
      quote: qs.get('q') || '一分钟照见心里没说出口的温柔答案',
      testName: document.title.split('·')[0].trim() || '拾光心理自测馆'
    };
    const nick = (qs.get('nick') || '').trim();
    const style = qs.get('style') || 'signature';
    const headline = formatIamTitle(sharedInfo.typeName, nick);
    document.title = `${headline} · ${sharedInfo.testName}`;
    setMeta('og:title', headline);
    setMeta('og:description', `“${sharedInfo.quote}” — 点击测测你是哪一型`);

    window.addEventListener('DOMContentLoaded', () => {
      const ov = document.createElement('div');
      ov.className = 'msk-landing';
      ov.innerHTML = `
        <div class="msk-landing-box">
          <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:2.4px;color:#8A7E72;font-weight:700;margin-bottom:10px;">FRIEND'S CARTOON ARCHETYPE CARD</div>
          <div style="display:flex;justify-content:center;">${renderCardHtml(sharedInfo, nick, style)}</div>
          <button type="button" class="msk-landing-cta" id="mskStartMyTest">我也要测 · 生成我的卡通结果卡 →</button>
          <div style="margin-top:10px;font-size:12px;color:#8A7C6E;">纯本地趣味测评 · 1 分钟解锁你的专属纯白卡通结果卡</div>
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

  // 2) 结果页自动挂载本套专属纯白原创结果卡面板
  let activeStyle = 'signature';
  function mountShareKitOnResult() {
    const res = document.getElementById('result') || document.getElementById('resultView') || document.querySelector('.result-view');
    if (!res || res.classList.contains('hidden')) return;
    const info = extractResultInfo(res);
    if (!info.typeName) return;

    const MT = getMT();
    const theme = MT ? MT.getTheme(location.pathname) : { cardTitle: '本套专属卡', accent: '#B88B4A' };
    const shareTitle = formatIamTitle(info.typeName, '');
    document.title = `${shareTitle} · ${info.testName}`;
    setMeta('og:title', shareTitle);
    setMeta('og:description', `“${info.quote}” · 测测你是哪一型`);

    let panel = res.querySelector('.msk-panel');
    if (panel && panel.dataset.typeKey === info.typeName) return;
    if (!panel) {
      panel = document.createElement('section');
      panel.className = 'msk-panel';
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
            <div class="msk-kicker">ORIGINAL PURE-WHITE CARD · 本套专属版式</div>
            <div class="msk-title">生成我的「我是 ${/型$/.test(info.typeName) ? info.typeName : info.typeName + '型'}」卡通名片</div>
          </div>
        </div>
        <div class="msk-tabs">
          <button type="button" class="msk-tab ${activeStyle === 'signature' ? 'active' : ''}" data-st="signature">${theme.cardTitle}</button>
          <button type="button" class="msk-tab ${activeStyle === 'polaroid' ? 'active' : ''}" data-st="polaroid">纯白拍立得</button>
          <button type="button" class="msk-tab ${activeStyle === 'editorial' ? 'active' : ''}" data-st="editorial">杂志封面卡</button>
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
          <button type="button" class="msk-btn-accent" style="background:${theme.accent};" id="mskSaveViralPng">保存纯白高清 PNG</button>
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

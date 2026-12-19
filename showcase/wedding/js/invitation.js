// ============================================================
// 模块 04 · 仪式感法式火漆信封电子请柬 & 宾客实时查座交互组件
// 支持链接交付 (#invite=...) 与 100% 离线单文件 .html 打包
// ============================================================

import { WEDDING_THEMES } from './weddingConfig.js';
import { computeWeddingCountdown } from './planner.js';
import { playCelebrationChord, playChime } from '../../js/utils/audio.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * 挂载高定火漆信封交互电子请柬（编辑器实时预览 & 受邀宾客端共用）
 */
export function mountWeddingInvitation(container, data, { startSealed = true, onCopyAddress } = {}) {
  if (!container) return () => {};

  const theme = WEDDING_THEMES[data.themeId] || WEDDING_THEMES.champagne;
  const cd = computeWeddingCountdown(data.weddingDate);
  const groom = data.groomName || '沈知远';
  const bride = data.brideName || '林初夏';
  const initials = `${groom.slice(0, 1)} & ${bride.slice(0, 1)}`;
  const photoUrl = data.photoUrl || (data.heroPhoto instanceof HTMLCanvasElement ? data.heroPhoto.toDataURL('image/jpeg', 0.86) : data.heroPhoto?.src || '');
  const schedule = (data.schedule || data.runsheet || []).slice(0, 5);
  const tables = data.tables || [];

  const cdBadge = cd.daysLeft > 0
    ? `距婚礼仪式还有 ${cd.daysLeft} 天`
    : (cd.daysLeft === 0 ? '今天就是我们的婚礼日 ✨' : '已礼成 · 感恩每一次美好相聚');

  container.innerHTML = `
    <div class="inv-stage" style="--inv-paper:${theme.paper};--inv-alt:${theme.paperAlt};--inv-ink:${theme.ink};--inv-muted:${theme.muted};--inv-accent:${theme.accent};--inv-soft:${theme.accentSoft};">
      <!-- 未拆封：法式棉纸火漆信封 -->
      <div class="inv-envelope-wrap ${startSealed ? '' : 'is-opened'}" id="invEnvelopeWrap">
        <div class="inv-envelope-card" id="invEnvelopeCard" role="button" tabindex="0">
          <div class="inv-env-flap"></div>
          <div class="inv-env-body">
            <div class="inv-env-kicker">WEDDING INVITATION</div>
            <div class="inv-env-names">${esc(groom)} &amp; ${esc(bride)}</div>
            <div class="inv-env-date">${esc(data.weddingDate || '2026-10-01')} · ${esc(data.venueName || '悦榕庄海景宴会厅')}</div>
          </div>
          <div class="inv-wax-seal" title="轻点开启火漆请柬">
            <span>${esc(initials)}</span>
          </div>
          <div class="inv-tap-hint">轻点香槟火漆印章 · 拆开婚礼请柬</div>
        </div>
      </div>

      <!-- 已拆封：杂志感高定电子请柬内页 -->
      <div class="inv-letter-card ${startSealed ? 'hidden' : 'is-visible'}" id="invLetterCard">
        <div class="inv-letter-inner">
          <div class="inv-top-meta">
            <span>THE WEDDING OF</span>
            <span class="inv-cd-pill">${esc(cdBadge)}</span>
          </div>

          <h2 class="inv-couple-title">${esc(groom)} <span class="inv-amp">&amp;</span> ${esc(bride)}</h2>
          <p class="inv-quote">${esc(data.inviteGreeting || '我们决定把余生交托给彼此，诚挚邀请最重要的你，共同见证这场温柔的相聚。')}</p>

          ${photoUrl ? `<div class="inv-arch-photo"><img src="${photoUrl}" alt="新人婚纱照" /></div>` : ''}

          <div class="inv-info-grid">
            <div class="inv-info-box">
              <span class="inv-info-label">DATE · 婚礼日期</span>
              <strong>${esc(data.weddingDate || '2026-10-01')}</strong>
            </div>
            <div class="inv-info-box">
              <span class="inv-info-label">VENUE · 婚宴场地</span>
              <strong>${esc(data.venueName || '悦榕庄海景宴会厅')}</strong>
            </div>
          </div>

          <div class="inv-address-bar">
            <span>📍 ${esc(data.venueAddress || '海滨大道 88 号三楼宴会厅')}</span>
            <button type="button" class="inv-copy-btn" id="invCopyAddrBtn">复制地址</button>
          </div>

          ${schedule.length ? `
          <div class="inv-section-block">
            <div class="inv-sec-title">ORDER OF THE DAY · 婚礼日程</div>
            <div class="inv-sched-list">
              ${schedule.map(r => `
                <div class="inv-sched-row">
                  <span class="inv-sched-time">${esc(r.time)}</span>
                  <span class="inv-sched-name">${esc(r.title)}</span>
                </div>
              `).join('')}
            </div>
          </div>` : ''}

          <!-- 宾客自助查座微组件（联动模块 02 排座表） -->
          <div class="inv-section-block inv-seat-lookup">
            <div class="inv-sec-title">FIND YOUR SEAT · 宾客快速查座</div>
            <div class="inv-lookup-row">
              <input type="text" id="invGuestSearchInput" placeholder="输入您的姓名（如：苏苏、大姨、陆远）" />
              <button type="button" class="inv-lookup-btn" id="invGuestSearchBtn">查桌号</button>
            </div>
            <div class="inv-lookup-result" id="invGuestSearchResult">输入姓名即可查询您的专属席位，到场更从容</div>
          </div>

          <div class="inv-bottom-bar">
            <button type="button" class="inv-reseal-btn" id="invResealBtn">✉️ 重新合上火漆信封</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const envWrap = container.querySelector('#invEnvelopeWrap');
  const envCard = container.querySelector('#invEnvelopeCard');
  const letterCard = container.querySelector('#invLetterCard');

  const openEnvelope = () => {
    if (envWrap.classList.contains('is-opened')) return;
    playCelebrationChord();
    envWrap.classList.add('is-opening');
    setTimeout(() => {
      envWrap.classList.add('is-opened');
      letterCard.classList.remove('hidden');
      requestAnimationFrame(() => letterCard.classList.add('is-visible'));
    }, 520);
  };

  envCard?.addEventListener('click', openEnvelope);

  container.querySelector('#invResealBtn')?.addEventListener('click', () => {
    playChime(523, 0.16);
    letterCard.classList.remove('is-visible');
    letterCard.classList.add('hidden');
    envWrap.classList.remove('is-opening', 'is-opened');
  });

  container.querySelector('#invCopyAddrBtn')?.addEventListener('click', () => {
    const addr = `${data.venueName || ''} ${data.venueAddress || ''}`.trim();
    navigator.clipboard?.writeText(addr).catch(() => {});
    onCopyAddress?.(addr);
    const btn = container.querySelector('#invCopyAddrBtn');
    if (btn) {
      btn.textContent = '已复制 ✓';
      setTimeout(() => { btn.textContent = '复制地址'; }, 1800);
    }
  });

  // 实时宾客查座
  const searchInput = container.querySelector('#invGuestSearchInput');
  const searchRes = container.querySelector('#invGuestSearchResult');
  const doLookup = () => {
    const q = (searchInput?.value || '').trim();
    if (!q) {
      searchRes.textContent = '请输入您的姓名进行查询';
      searchRes.className = 'inv-lookup-result';
      return;
    }
    const matches = [];
    tables.forEach((tb, idx) => {
      (tb.guests || []).forEach(g => {
        if (String(g).includes(q)) {
          matches.push({ guest: g, table: tb.name || `第 ${idx + 1} 桌`, group: tb.group || '贵宾席' });
        }
      });
    });
    if (matches.length > 0) {
      playChime(784, 0.16);
      searchRes.className = 'inv-lookup-result is-found';
      searchRes.innerHTML = matches.slice(0, 3).map(m =>
        `🎉 欢迎 <strong>${esc(m.guest)}</strong>！您的席位在：<strong>${esc(m.table)}</strong>（${esc(m.group)}）`
      ).join('<br/>');
    } else {
      searchRes.className = 'inv-lookup-result is-miss';
      searchRes.textContent = `未找到“${q}”的席位记录，可尝试输入全名或联系现场签到台迎宾引导`;
    }
  };
  container.querySelector('#invGuestSearchBtn')?.addEventListener('click', doLookup);
  searchInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') doLookup(); });

  return () => {};
}

/** 打包 100% 离线可永久收藏的单文件婚礼请柬 HTML（无需任何服务器） */
export function buildStandaloneInvitationHtml(data) {
  const theme = WEDDING_THEMES[data.themeId] || WEDDING_THEMES.champagne;
  const groom = esc(data.groomName || '沈知远');
  const bride = esc(data.brideName || '林初夏');
  const dateStr = esc(data.weddingDate || '2026-10-01');
  const venue = esc(data.venueName || '悦榕庄海景宴会厅');
  const addr = esc(data.venueAddress || '');
  const greeting = esc(data.inviteGreeting || '诚挚邀请您见证我们的幸福时刻。');
  const photoUrl = data.photoUrl || '';
  const schedule = (data.runsheet || []).slice(0, 5);
  const tablesJson = JSON.stringify((data.tables || []).map(t => ({ name: t.name, group: t.group, guests: t.guests })));

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${groom} &amp; ${bride} · 婚礼请柬</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:${theme.paper};color:${theme.ink};min-height:100vh;display:flex;justify-content:center;padding:24px 14px;line-height:1.6}
  .card{width:100%;max-width:460px;background:#fff;border:1px solid ${theme.accentSoft};border-radius:24px;padding:30px 24px;box-shadow:0 20px 56px rgba(60,45,30,.08);text-align:center}
  .kicker{font-family:Georgia,serif;font-size:11px;letter-spacing:2.4px;color:${theme.accent};font-weight:700}
  h1{font-family:Georgia,"Songti SC",serif;font-size:30px;margin:10px 0 8px}
  .quote{font-size:13.5px;color:${theme.muted};margin-bottom:20px}
  .photo{width:100%;aspect-ratio:4/5;border-radius:200px 200px 14px 14px;overflow:hidden;border:2px solid ${theme.accentSoft};margin-bottom:20px}
  .photo img{width:100%;height:100%;object-fit:cover;display:block}
  .box{background:${theme.paper};border:1px solid ${theme.accentSoft};border-radius:14px;padding:14px;margin-bottom:14px;text-align:left}
  .box h3{font-size:12px;letter-spacing:1.4px;color:${theme.accent};margin-bottom:8px;font-family:Georgia,serif}
  .row{display:flex;justify-content:space-between;font-size:13px;padding:4px 0;border-bottom:1px dashed ${theme.accentSoft}}
  .row:last-child{border-bottom:none}
  .lookup{display:flex;gap:8px;margin-top:6px}
  .lookup input{flex:1;padding:9px 12px;border:1px solid ${theme.accentSoft};border-radius:10px;font-size:13px}
  .lookup button{background:${theme.ink};color:#fff;border:none;padding:9px 14px;border-radius:10px;font-size:13px;cursor:pointer}
  #res{margin-top:8px;font-size:12.5px;color:${theme.accent};font-weight:600}
</style>
</head>
<body>
  <div class="card">
    <div class="kicker">WEDDING INVITATION · 诚挚敬邀</div>
    <h1>${groom} &amp; ${bride}</h1>
    <p class="quote">${greeting}</p>
    ${photoUrl ? `<div class="photo"><img src="${photoUrl}" alt="婚纱照" /></div>` : ''}
    <div class="box">
      <h3>DATE &amp; VENUE · 仪式时间与地点</h3>
      <div class="row"><span>婚礼日期</span><strong>${dateStr}</strong></div>
      <div class="row"><span>婚宴场地</span><strong>${venue}</strong></div>
      <div class="row"><span>详细地址</span><span>${addr}</span></div>
    </div>
    <div class="box">
      <h3>ORDER OF THE DAY · 婚礼日程</h3>
      ${schedule.map(r => `<div class="row"><strong>${esc(r.time)}</strong><span>${esc(r.title)}</span></div>`).join('')}
    </div>
    <div class="box">
      <h3>FIND YOUR SEAT · 宾客快捷查座</h3>
      <div class="lookup">
        <input id="q" placeholder="输入您的姓名查询桌号" />
        <button onclick="findSeat()">查询</button>
      </div>
      <div id="res"></div>
    </div>
  </div>
<script>
  const TABLES = ${tablesJson};
  function findSeat(){
    const k = document.getElementById('q').value.trim();
    const out = document.getElementById('res');
    if(!k){ out.textContent='请输入姓名'; return; }
    const hits = [];
    TABLES.forEach((t,i)=> (t.guests||[]).forEach(g=>{ if(String(g).includes(k)) hits.push(g+' → '+t.name+' ('+t.group+')'); }));
    out.textContent = hits.length ? '🎉 ' + hits.join('；') : '未查到记录，请现场联系签到台引导';
  }
</script>
</body>
</html>`;
}

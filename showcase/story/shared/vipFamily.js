// ============================================================
// VIP FAMILY ENGINE · 方屿造物社「零卡密 · 永久会员 + 3位家人共享」云端系统
// 设计要点：
//   1. 购买用户首次进入 vip-garden.html，只需填昵称即可注册开通永久会员（零卡密、零手机号）
//   2. 云端自动分配内部编号（FY-0001，仅主理人 boss.html 可见，绝不展示给用户！）与唯一专属家庭邀请码（FAM-XXXXXX）
//   3. 仅主账号本人（持有 ownerToken）可修改昵称、查看并分享专属家庭邀请码与已绑定家人名单
//   4. 最多支持 3 位家人输入邀请码免费绑定加入，家人端可无限畅玩全 50 册，但不可修改主账号昵称
// ============================================================

const VIP_STORE_KEY = 'fangyu_vip_member_v1';
const DEVICE_KEY = 'paper_atelier_did_v1';
const API_ORIGIN = (typeof location !== 'undefined' && location.hostname.endsWith('.github.io'))
  ? 'https://book.fangyuart.top'
  : '';
const PUBLIC_BASE = 'https://book.fangyuart.top';

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
}

function getDeviceId() {
  let did = localStorage.getItem(DEVICE_KEY);
  if (!did) {
    did = 'D' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    localStorage.setItem(DEVICE_KEY, did);
  }
  return did;
}

function detectDeviceType() {
  const ua = navigator.userAgent || '';
  if (/iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iPad 平板';
  if (/iPhone/i.test(ua)) return 'iPhone 手机';
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? '安卓手机' : '安卓平板';
  return '电脑浏览器';
}

export function getSavedVipSession() {
  try {
    const raw = localStorage.getItem(VIP_STORE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && s.role && s.inviteCode && s.profile) return s;
  } catch {}
  return null;
}

function saveVipSession(session) {
  localStorage.setItem(VIP_STORE_KEY, JSON.stringify(session));
}

async function copyText(txt) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(txt);
      return true;
    }
  } catch {}
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.focus(); ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  return ok;
}

async function callMembersApi(payload) {
  const r = await fetch(`${API_ORIGIN}/api/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return r.json();
}

export async function refreshVipSession() {
  const s = getSavedVipSession();
  if (!s) return null;
  try {
    const d = await callMembersApi({
      action: 'get_profile',
      inviteCode: s.inviteCode,
      ownerToken: s.ownerToken || ''
    });
    if (d.ok && d.profile) {
      s.profile = d.profile;
      saveVipSession(s);
    }
  } catch {}
  return s;
}

export function formatVipBadgeText(session) {
  if (!session || !session.profile) return '👑 开通永久会员';
  if (session.role === 'owner') {
    return `👑 ${session.profile.nickname} · 永久会员`;
  }
  return `👑 ${session.memberName || '家人'} · 家庭共享会员`;
}

// ============================================================
// 1. 免费体验站（index.html）零卡密引导弹窗（一口价 ¥19.9 + 绑定 3 位家人）
// ============================================================
export function openFreeTrialGuideModal({ itemLabel = '' } = {}) {
  const old = document.getElementById('paGuideModal');
  if (old) old.remove();
  const bg = document.createElement('div');
  bg.id = 'paGuideModal';
  bg.style.cssText = 'position:fixed;inset:0;background:rgba(28,22,17,.58);backdrop-filter:blur(8px);z-index:9996;display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,"PingFang SC",sans-serif;';
  bg.innerHTML = `
    <div style="background:#FFFDF9;border:1px solid #E3D8C6;border-radius:24px;max-width:430px;width:100%;padding:24px 20px;box-shadow:0 24px 64px rgba(0,0,0,.22);position:relative;color:#2E251E;">
      <button type="button" id="paGuideClose" style="position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;border:1px solid #DDD1BE;background:#FAF6EE;color:#5D5348;cursor:pointer;font-size:16px;font-weight:700;">×</button>
      <div style="font-size:11px;letter-spacing:1.6px;color:#B88B4A;font-weight:800;font-family:Georgia,serif;">FANGYU ATELIER · 永久家庭版</div>
      <h3 style="font-size:19px;color:#1D4536;margin:6px 0 6px;font-family:Georgia,'Songti SC',serif;">解锁全部 50 册 3D 立体双语绘本</h3>
      ${itemLabel ? `<p style="font-size:12.5px;color:#7C6E60;margin-bottom:12px;">「${escHtml(itemLabel)}」为永久会员典藏册（前 3 册永久免费畅玩）</p>` : ''}

      <div style="background:linear-gradient(135deg,#F1F8F3,#FFFBF2);border:1.5px solid #B7D3BE;border-radius:16px;padding:14px 15px;margin:10px 0 14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">
          <strong style="font-size:15px;color:#1D4536;">👑 永久家庭会员 · 一口价</strong>
          <strong style="font-size:22px;color:#B83A2D;">¥19.9</strong>
        </div>
        <div style="font-size:12.5px;color:#4B4035;line-height:1.75;">
          ✓ 一次买断畅读 <b>全部 50 册</b> 3D 立体双语绘本<br/>
          ✓ 后续所有新增绘本主题 <b>永久免费同步</b><br/>
          ✓ 赠送专属家庭邀请码，<b>免费绑定 3 位家人</b>共同畅玩<br/>
          ✓ 免输卡密、手机/平板免下载直开、零广告弹窗
        </div>
      </div>

      <div style="background:#FAF6EE;border:1px solid #E6DAC6;border-radius:13px;padding:11px 13px;font-size:12.5px;color:#5A4D41;line-height:1.6;margin-bottom:14px;">
        📌 <b>获取方式</b>：前往小红书或闲鱼搜索「<b>方屿造物社</b>」，拍下 ¥19.9 永久家庭版后平台自动发货直达入口！
      </div>

      <a href="./vip-garden.html" style="display:block;width:100%;text-align:center;background:#1D4536;color:#FFFDF8;text-decoration:none;padding:11px 14px;border-radius:13px;font-size:13.5px;font-weight:800;">已购买 / 已有家人邀请码？进入永久会员通道 →</a>
    </div>
  `;
  document.body.appendChild(bg);
  bg.querySelector('#paGuideClose').addEventListener('click', () => bg.remove());
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
}

// ============================================================
// 2. VIP 正式站（vip-garden.html）首次注册 / 家人绑码弹窗
// ============================================================
export function openVipOnboardingModal({ prefillInvite = '', onReady } = {}) {
  const old = document.getElementById('paVipOnboardModal');
  if (old) old.remove();
  const startTab = prefillInvite ? 'family' : 'owner';

  const bg = document.createElement('div');
  bg.id = 'paVipOnboardModal';
  bg.style.cssText = 'position:fixed;inset:0;background:rgba(28,22,17,.64);backdrop-filter:blur(10px);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,"PingFang SC",sans-serif;';
  bg.innerHTML = `
    <div style="background:#FFFDF9;border:1px solid #E3D8C6;border-radius:24px;max-width:430px;width:100%;padding:24px 20px;box-shadow:0 24px 64px rgba(0,0,0,.26);color:#2E251E;">
      <div style="font-size:11px;letter-spacing:1.6px;color:#B88B4A;font-weight:800;font-family:Georgia,serif;">FANGYU VIP · 纸上花园永久会员</div>
      <h3 style="font-size:20px;color:#1D4536;margin:6px 0 4px;font-family:Georgia,'Songti SC',serif;">欢迎来到 50 册永久会员馆</h3>
      <p style="font-size:12.5px;color:#7C6E60;margin-bottom:14px;">无需手机号与繁琐卡密，设置昵称即可永久畅玩全套 50 册，还可免费邀请 3 位家人共享～</p>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:14px;">
        <button type="button" id="vipTabOwner" style="padding:9px 6px;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;border:1.5px solid #1D4536;background:${startTab === 'owner' ? '#1D4536' : '#FFFDF9'};color:${startTab === 'owner' ? '#FFFDF8' : '#4B4035'};">👑 我是已购用户</button>
        <button type="button" id="vipTabFamily" style="padding:9px 6px;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;border:1.5px solid #1D4536;background:${startTab === 'family' ? '#1D4536' : '#FFFDF9'};color:${startTab === 'family' ? '#FFFDF8' : '#4B4035'};">👨‍👩‍👧‍👦 我有家人邀请码</button>
      </div>

      <div id="vipPaneOwner" style="display:${startTab === 'owner' ? 'block' : 'none'};">
        <label style="display:block;font-size:12px;font-weight:700;color:#4B4035;margin-bottom:5px;">设置您的专属昵称 / 宝宝小名（仅您本人后续可修改）</label>
        <input type="text" id="vipOwnerNick" maxlength="20" placeholder="例如：小核桃妈妈 / 乐乐宝贝" style="width:100%;padding:11px 13px;border:1.5px solid #D3C4AE;border-radius:12px;font-size:14.5px;background:#FFF;margin-bottom:12px;" />
        <button type="button" id="vipOwnerSubmit" style="width:100%;border:none;border-radius:13px;padding:12px;background:#1D4536;color:#FFFDF8;font-size:14.5px;font-weight:800;cursor:pointer;">立即开通永久会员（解锁全部 50 册）</button>
      </div>

      <div id="vipPaneFamily" style="display:${startTab === 'family' ? 'block' : 'none'};">
        <label style="display:block;font-size:12px;font-weight:700;color:#4B4035;margin-bottom:5px;">家人专属邀请码（由主账号在会员中心复制）</label>
        <input type="text" id="vipFamCode" value="${escHtml(prefillInvite)}" maxlength="16" placeholder="例如：FAM-7K9Q2M" style="width:100%;padding:10px 13px;border:1.5px solid #D3C4AE;border-radius:12px;font-size:14.5px;font-family:Consolas,monospace;text-transform:uppercase;background:#FFF;margin-bottom:10px;" />
        <label style="display:block;font-size:12px;font-weight:700;color:#4B4035;margin-bottom:5px;">您的称呼（方便家人互相识别）</label>
        <input type="text" id="vipFamName" maxlength="16" placeholder="例如：爸爸 / 奶奶 / 外婆" style="width:100%;padding:10px 13px;border:1.5px solid #D3C4AE;border-radius:12px;font-size:14.5px;background:#FFF;margin-bottom:12px;" />
        <button type="button" id="vipFamSubmit" style="width:100%;border:none;border-radius:13px;padding:12px;background:#1D4536;color:#FFFDF8;font-size:14.5px;font-weight:800;cursor:pointer;">绑定加入家庭 · 免费畅玩 50 册</button>
      </div>

      <div id="vipOnboardMsg" style="font-size:12.5px;color:#B83A2D;font-weight:700;margin-top:10px;min-height:18px;text-align:center;"></div>
    </div>
  `;
  document.body.appendChild(bg);

  const tabO = bg.querySelector('#vipTabOwner');
  const tabF = bg.querySelector('#vipTabFamily');
  const paneO = bg.querySelector('#vipPaneOwner');
  const paneF = bg.querySelector('#vipPaneFamily');
  const msgEl = bg.querySelector('#vipOnboardMsg');

  function setTab(t) {
    const isO = t === 'owner';
    tabO.style.background = isO ? '#1D4536' : '#FFFDF9';
    tabO.style.color = isO ? '#FFFDF8' : '#4B4035';
    tabF.style.background = !isO ? '#1D4536' : '#FFFDF9';
    tabF.style.color = !isO ? '#FFFDF8' : '#4B4035';
    paneO.style.display = isO ? 'block' : 'none';
    paneF.style.display = !isO ? 'block' : 'none';
    msgEl.textContent = '';
  }
  tabO.addEventListener('click', () => setTab('owner'));
  tabF.addEventListener('click', () => setTab('family'));

  bg.querySelector('#vipOwnerSubmit').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    const nickname = bg.querySelector('#vipOwnerNick').value.trim();
    if (!nickname) { msgEl.textContent = '请先输入您的昵称或宝宝小名哦～'; return; }
    btn.disabled = true; btn.textContent = '正在开通永久会员…'; msgEl.textContent = '';
    try {
      const d = await callMembersApi({
        action: 'register_owner',
        nickname,
        deviceId: getDeviceId(),
        deviceType: detectDeviceType()
      });
      if (!d.ok) { msgEl.textContent = d.message || '开通失败，请重试'; btn.disabled = false; btn.textContent = '立即开通永久会员（解锁全部 50 册）'; return; }
      const session = {
        role: 'owner',
        ownerToken: d.ownerToken,
        inviteCode: d.profile.inviteCode,
        profile: d.profile
      };
      saveVipSession(session);
      bg.remove();
      onReady?.(session);
    } catch {
      msgEl.textContent = '网络连接异常，请稍后重试';
      btn.disabled = false; btn.textContent = '立即开通永久会员（解锁全部 50 册）';
    }
  });

  bg.querySelector('#vipFamSubmit').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    const inviteCode = bg.querySelector('#vipFamCode').value.trim().toUpperCase();
    const memberName = bg.querySelector('#vipFamName').value.trim();
    if (!inviteCode) { msgEl.textContent = '请输入家人分享的专属邀请码'; return; }
    if (!memberName) { msgEl.textContent = '请输入您的称呼（如 爸爸 / 奶奶）'; return; }
    btn.disabled = true; btn.textContent = '正在验证邀请码…'; msgEl.textContent = '';
    try {
      const d = await callMembersApi({
        action: 'join_family',
        inviteCode,
        memberName,
        deviceId: getDeviceId(),
        deviceType: detectDeviceType()
      });
      if (!d.ok) { msgEl.textContent = d.message || '绑定失败，请核对邀请码'; btn.disabled = false; btn.textContent = '绑定加入家庭 · 免费畅玩 50 册'; return; }
      const session = {
        role: 'family',
        memberName: d.memberName,
        inviteCode: d.inviteCode,
        profile: d.profile
      };
      saveVipSession(session);
      bg.remove();
      onReady?.(session);
    } catch {
      msgEl.textContent = '网络连接异常，请稍后重试';
      btn.disabled = false; btn.textContent = '绑定加入家庭 · 免费畅玩 50 册';
    }
  });
}

// ============================================================
// 3. 会员中心弹窗（主账号：改昵称 + 复制家庭邀请码 + 看家人名单；家人端：只读卡片，不可改昵称！）
// ============================================================
export async function openVipMemberCenterModal({ onUpdated, onToast } = {}) {
  const session = await refreshVipSession();
  if (!session) {
    openVipOnboardingModal({ onReady: onUpdated });
    return;
  }
  const old = document.getElementById('paVipCenterModal');
  if (old) old.remove();

  const isOwner = session.role === 'owner' && Boolean(session.ownerToken);
  const p = session.profile || {};
  const famList = Array.isArray(p.family) ? p.family : [];
  const inviteLink = `${PUBLIC_BASE}/vip-garden.html?invite=${encodeURIComponent(session.inviteCode)}`;

  const bg = document.createElement('div');
  bg.id = 'paVipCenterModal';
  bg.style.cssText = 'position:fixed;inset:0;background:rgba(28,22,17,.58);backdrop-filter:blur(8px);z-index:9997;display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,"PingFang SC",sans-serif;';
  bg.innerHTML = `
    <div style="background:#FFFDF9;border:1px solid #E3D8C6;border-radius:24px;max-width:440px;width:100%;max-height:88vh;overflow-y:auto;padding:22px 19px;box-shadow:0 24px 64px rgba(0,0,0,.22);position:relative;color:#2E251E;">
      <button type="button" id="vcClose" style="position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;border:1px solid #DDD1BE;background:#FAF6EE;color:#5D5348;cursor:pointer;font-size:16px;font-weight:700;">×</button>
      <div style="font-size:11px;letter-spacing:1.6px;color:#B88B4A;font-weight:800;font-family:Georgia,serif;">FANGYU VIP · 永久会员中心</div>
      <h3 style="font-size:19px;color:#1D4536;margin:5px 0 12px;font-family:Georgia,'Songti SC',serif;">
        ${isOwner ? `👑 ${escHtml(p.nickname)} · 永久会员` : `👑 ${escHtml(session.memberName)} · 家庭共享会员`}
      </h3>

      <div style="background:linear-gradient(135deg,#EDF7F0,#FFFBF0);border:1.5px solid #B7D3BE;border-radius:16px;padding:13px 14px;margin-bottom:14px;font-size:12.5px;color:#354C3E;line-height:1.7;">
        ${isOwner
          ? '✅ 您是本家庭<b>永久会员主账号</b>，已畅享全部 50 册及后续全部上新。<br/>✅ 可随时修改昵称，并免费邀请最多 <b>3 位家人</b>共同畅玩！'
          : `✅ 您已绑定加入「<b>${escHtml(p.nickname)}</b>」的永久会员家庭，可无限畅读全部 50 册及后续全部上新！<br/>💡 家庭共享账号为只读权益，仅主账号本人可修改家庭昵称与管理邀请名额。`
        }
      </div>

      ${isOwner ? `
        <div style="background:#FAF6EE;border:1px solid #E6DAC6;border-radius:15px;padding:13px;margin-bottom:13px;">
          <div style="font-size:12px;font-weight:800;color:#1D4536;margin-bottom:6px;">✏️ 修改我的昵称（仅主账号本人可修改）</div>
          <div style="display:flex;gap:7px;">
            <input type="text" id="vcNickInput" value="${escHtml(p.nickname)}" maxlength="20" style="flex:1;min-width:0;padding:8px 10px;border:1px solid #D2C3AC;border-radius:10px;font-size:13.5px;background:#FFF;" />
            <button type="button" id="vcSaveNick" style="border:none;background:#1D4536;color:#FFFDF8;border-radius:10px;padding:0 14px;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap;">保存昵称</button>
          </div>
        </div>

        <div style="background:#FAF6EE;border:1px solid #E6DAC6;border-radius:15px;padding:13px;margin-bottom:13px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:12px;font-weight:800;color:#1D4536;">👨‍👩‍👧‍👦 我的专属家庭邀请码（免费共享给 3 位家人）</span>
            <span style="font-size:11.5px;font-weight:800;color:#B88B4A;">已绑定 ${famList.length} / ${p.maxFamily || 3} 位</span>
          </div>
          <div style="background:#FFF;border:1.5px dashed #B88B4A;border-radius:11px;padding:10px;text-align:center;font-family:Consolas,monospace;font-size:19px;font-weight:900;letter-spacing:1.4px;color:#1D4536;margin-bottom:9px;">
            ${escHtml(session.inviteCode)}
          </div>
          <button type="button" id="vcCopyInvite" style="width:100%;border:none;background:#1D4536;color:#FFFDF8;border-radius:11px;padding:10px;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:10px;">一键复制「发给家人的邀请消息」</button>
          <div style="font-size:12px;color:#6E6256;">
            ${famList.length
              ? famList.map((f, i) => `<div style="display:flex;justify-content:space-between;padding:5px 8px;background:#FFF;border-radius:8px;margin-top:5px;"><span>家人 ${i + 1}：<b>${escHtml(f.name)}</b></span><span style="color:#8D8175;font-size:11px;">${escHtml(f.joinedAt)}</span></div>`).join('')
              : '<div style="text-align:center;padding:4px 0;color:#8D8175;">暂未绑定家人，点上方按钮把邀请码发给爸爸/奶奶吧～</div>'
            }
          </div>
        </div>
      ` : ''}

      <div style="background:#FFF8EC;border:1px solid #E8D5B0;border-radius:14px;padding:12px;text-align:center;">
        <div style="font-size:12px;color:#6E5734;margin-bottom:8px;">觉得好用想推荐给朋友圈闺蜜或宝妈群？</div>
        <button type="button" id="vcShareTrial" style="width:100%;border:1px solid #C89B54;background:#FFFDF9;color:#8A5D1F;border-radius:10px;padding:9px;font-size:12.5px;font-weight:800;cursor:pointer;">🎁 复制「3 册免费试玩版」链接分享给好友</button>
      </div>
    </div>
  `;
  document.body.appendChild(bg);

  bg.querySelector('#vcClose').addEventListener('click', () => bg.remove());
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });

  if (isOwner) {
    bg.querySelector('#vcSaveNick').addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      const newNick = bg.querySelector('#vcNickInput').value.trim();
      if (!newNick) { onToast?.('昵称不能为空哦～'); return; }
      btn.disabled = true; btn.textContent = '保存中…';
      try {
        const d = await callMembersApi({
          action: 'update_nickname',
          inviteCode: session.inviteCode,
          ownerToken: session.ownerToken,
          nickname: newNick
        });
        if (d.ok && d.profile) {
          session.profile = d.profile;
          saveVipSession(session);
          onUpdated?.(session);
          onToast?.('昵称修改成功，已同步云端！');
          bg.remove();
        } else {
          onToast?.(d.message || '修改失败');
          btn.disabled = false; btn.textContent = '保存昵称';
        }
      } catch {
        onToast?.('网络异常，请重试');
        btn.disabled = false; btn.textContent = '保存昵称';
      }
    });

    bg.querySelector('#vcCopyInvite').addEventListener('click', async () => {
      const msg = `我开通了【方屿造物社 · 50册3D立体双语绘本】永久家庭会员，邀你一起免费陪娃玩！点开网址：${inviteLink} ，输入我的专属家庭邀请码：${session.inviteCode} 填上你的称呼就能免费绑定畅玩全部50册啦～`;
      await copyText(msg);
      onToast?.('已复制家庭邀请消息，直接发到微信给家人即可！');
    });
  }

  bg.querySelector('#vcShareTrial').addEventListener('click', async () => {
    const msg = `发现一套超治愈的 3D 立体双语绘本，手机/平板免下载打开就能 360° 旋转和中英点读拼词！前 3 册永久免费试玩：${PUBLIC_BASE}/`;
    await copyText(msg);
    onToast?.('已复制 3 册免费试玩分享语，快发给好友一起玩吧！');
  });
}

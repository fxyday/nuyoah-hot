/* global echarts */

const THEME_PALETTES = {
  slate: { primary: '#5B7890', secondary: '#8DA6BA', ok: '#5E8473', warn: '#A8845B', danger: '#A66565', area: 'rgba(91,120,144,0.12)' },
  sage: { primary: '#5C7F71', secondary: '#92AFA3', ok: '#537A68', warn: '#A6865E', danger: '#A36868', area: 'rgba(92,127,113,0.12)' },
  clay: { primary: '#9C7567', secondary: '#C2A498', ok: '#648272', warn: '#A88358', danger: '#A66060', area: 'rgba(156,117,103,0.12)' },
  mauve: { primary: '#7B6D8E', secondary: '#A99EB8', ok: '#5E8376', warn: '#A68660', danger: '#A66570', area: 'rgba(123,109,142,0.12)' },
  graphite: { primary: '#535D68', secondary: '#8C95A0', ok: '#5E7F72', warn: '#9E825E', danger: '#9E6565', area: 'rgba(83,93,104,0.12)' },
};

const state = {
  accounts: [],
  currentAccountId: 1,
  dashboard: null,
  charts: {},
  currentView: 'overview',
  theme: localStorage.getItem('ks_studio_theme') || 'slate',
  historyExpanded: false,
  allHistCache: [],
  dateFilters: {
    nightly: { mode: 'last7', exact: '' },
    tasks: { mode: 'last7', exact: '' },
    hist: { mode: 'last7', exact: '' },
    learn: { mode: 'last7', exact: '' },
    radar: { mode: 'last7', exact: '' },
    catalog: { mode: 'all', exact: '' },
    vel: { mode: 'last7', exact: '' },
    logs: { mode: 'last3', exact: '' },
  },
  isCloudHosted: !(location.hostname === 'localhost' || location.hostname === '127.0.0.1' || String(location.port) === '3789'),
  localApiBase: 'http://127.0.0.1:3789',
  pcBackendOnline: !(location.hostname !== 'localhost' && location.hostname !== '127.0.0.1' && String(location.port) !== '3789'),
  cloudSnapshot: null,
};

const GH_CLOUD_OWNER = 'fxyday';
const GH_CLOUD_REPO = 'nuyoah-hot';
const GH_RAW_BASE = `https://raw.githubusercontent.com/${GH_CLOUD_OWNER}/${GH_CLOUD_REPO}/main/`;
const GH_API_BASE = `https://api.github.com/repos/${GH_CLOUD_OWNER}/${GH_CLOUD_REPO}/contents/`;
const GH_TOKEN_STORAGE_KEY = 'TOUTIAO_GH_SYNC_TOKEN_V1';

function sanitizeCloudToken(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const m = s.match(/(?:github_pat_[A-Za-z0-9_]+|gh[pousr]_[A-Za-z0-9_]+)/);
  const cleaned = m ? m[0] : s.replace(/[^\x21-\x7E]/g, '');
  return cleaned.length >= 15 ? cleaned : '';
}

function saveCloudToken(raw) {
  const cleaned = sanitizeCloudToken(raw);
  if (!cleaned) return '';
  try {
    localStorage.setItem(GH_TOKEN_STORAGE_KEY, cleaned);
    localStorage.setItem('ks_drama_gh_token_v1', cleaned);
  } catch {}
  return cleaned;
}

function getSavedCloudToken() {
  try {
    const raw1 = localStorage.getItem(GH_TOKEN_STORAGE_KEY) || '';
    const raw2 = localStorage.getItem('ks_drama_gh_token_v1') || '';
    const cleaned = sanitizeCloudToken(raw1) || sanitizeCloudToken(raw2);
    if (cleaned && (cleaned !== raw1 || cleaned !== raw2)) {
      saveCloudToken(cleaned);
    }
    return cleaned;
  } catch { return ''; }
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 2000) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tm = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    return await fetch(url, ctrl ? { ...opts, signal: ctrl.signal } : opts);
  } finally {
    if (tm) clearTimeout(tm);
  }
}

function isMobileBrowser() {
  try { return /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|MicroMessenger/i.test(navigator.userAgent || ''); } catch { return false; }
}

async function probeLocalPcBackend() {
  if (!state.isCloudHosted) {
    state.pcBackendOnline = true;
    return true;
  }
  // On a mobile phone visiting GitHub Pages over 4G/Wi-Fi, localhost:3789 will ALWAYS fail — skip the 4.4s hang!
  if (isMobileBrowser()) {
    state.pcBackendOnline = false;
    return false;
  }
  const bases = ['http://127.0.0.1:3789', 'http://localhost:3789'];
  for (const base of bases) {
    try {
      const r = await fetchWithTimeout(`${base}/api/accounts?t=${Date.now()}`, { cache: 'no-store' }, 1800);
      if (r.ok) {
        state.localApiBase = base;
        state.pcBackendOnline = true;
        return true;
      }
    } catch {}
  }
  state.pcBackendOnline = false;
  return false;
}

async function fetchCloudSnapshotJson() {
  const ts = Date.now();
  const tok = getSavedCloudToken();
  if (tok) {
    try {
      const r = await fetch(`${GH_API_BASE}kuaishou-drama.json?ref=main&t=${ts}`, {
        cache: 'no-store',
        headers: { Accept: 'application/vnd.github.raw+json', Authorization: `Bearer ${tok}` },
      });
      if (r.ok) return await r.json();
    } catch {}
  }
  try {
    const r = await fetch(`${GH_RAW_BASE}kuaishou-drama.json?t=${ts}`, { cache: 'no-store' });
    if (r.ok) return await r.json();
  } catch {}
  const r2 = await fetch(`./kuaishou-drama.json?t=${ts}`, { cache: 'no-store' });
  if (!r2.ok) throw new Error('无法拉取云端数据');
  return await r2.json();
}

async function sendDedicatedMobileCmd(cmdType, accountId, extra = {}) {
  const tok = getSavedCloudToken();
  if (!tok) {
    throw new Error('手机 4G 外网远程操作需先在下方粘贴一次新仓库 fxyday/nuyoah-hot 的 GitHub Token');
  }
  const apiUrl = `${GH_API_BASE}mobile-cmd.json`;
  const headers = {
    Authorization: `Bearer ${tok}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
  const cmdId = `mc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const cmdObj = {
    cmdId,
    type: cmdType,
    accountId: Number(accountId || 1),
    requestedAt: new Date().toISOString(),
    source: 'mobile_workbench',
    ...(extra || {}),
  };

  let lastErr = null;
  for (let tryNum = 1; tryNum <= 3; tryNum++) {
    try {
      let meta = null;
      const r = await fetchWithTimeout(`${apiUrl}?ref=main&t=${Date.now()}_${tryNum}`, { cache: 'no-store', headers }, 14000);
      if (r.status === 401 || r.status === 403) {
        throw new Error(`Token 无效或无新仓库 fxyday/nuyoah-hot 写入权限 (HTTP ${r.status})，请在下方重新粘贴新仓库 Token`);
      }
      if (r.ok) meta = await r.json();
      else if (r.status !== 404) throw new Error(`读取指令专道失败 (HTTP ${r.status})`);

      let existingCmds = [];
      if (meta && meta.content) {
        try {
          const parsed = JSON.parse(decodeURIComponent(escape(atob(String(meta.content).replace(/\s+/g, '')))));
          if (parsed && Array.isArray(parsed.commands)) existingCmds = parsed.commands.slice(-10);
        } catch {}
      }
      existingCmds.push(cmdObj);
      const bodyObj = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        lastCmdId: cmdId,
        commands: existingCmds.slice(-12),
      };
      const payload = {
        message: `chore(mobile-cmd): ${cmdType} acc#${cmdObj.accountId} (${cmdId})`,
        content: btoa(unescape(encodeURIComponent(JSON.stringify(bodyObj, null, 2)))),
        branch: 'main',
      };
      if (meta && meta.sha) payload.sha = meta.sha;

      const putRes = await fetchWithTimeout(apiUrl, { method: 'PUT', headers, body: JSON.stringify(payload) }, 14000);
      if (putRes.status === 401 || putRes.status === 403 || putRes.status === 404) {
        throw new Error(`Token 无权写入新仓库 fxyday/nuyoah-hot (HTTP ${putRes.status})，可能是旧账号 Token，请在下方粘贴新仓库 Token`);
      }
      if ((putRes.status === 409 || putRes.status === 422 || putRes.status >= 500) && tryNum < 3) {
        await new Promise((res) => setTimeout(res, 650 * tryNum));
        continue;
      }
      if (!putRes.ok) throw new Error(`云端专道写入失败 (HTTP ${putRes.status})`);
      return { ok: true, cloudDispatched: true, cmdId };
    } catch (e) {
      const em = e && e.name === 'AbortError' ? '连接 GitHub 云端超时（14秒），请检查手机网络后重试' : String((e && e.message) || e);
      lastErr = new Error(em);
      if (/Token|401|403|404|无权写入/.test(em) || tryNum >= 3) throw lastErr;
      await new Promise((res) => setTimeout(res, 800 * tryNum));
    }
  }
  throw lastErr || new Error('手机云端专道下发失败');
}

async function sendMobileCloudCommand(extraCmd) {
  const tok = getSavedCloudToken();
  if (!tok) {
    throw new Error('手机 4G 外网远程操作需先在下方或头条短剧主站粘贴一次新仓库 GitHub Token（数据浏览完全免 Token）');
  }
  const apiUrl = `${GH_API_BASE}drama-reviews.json`;
  const headers = {
    Authorization: `Bearer ${tok}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
  let lastErr = null;
  for (let tryNum = 1; tryNum <= 3; tryNum++) {
    try {
      let meta = null;
      const r = await fetchWithTimeout(`${apiUrl}?ref=main&t=${Date.now()}_${tryNum}`, { cache: 'no-store', headers }, 14000);
      if (r.status === 401 || r.status === 403) {
        throw new Error(`Token 无效或无写入权限 (HTTP ${r.status})，请重新粘贴新仓库 Token`);
      }
      if (r.ok) meta = await r.json();
      let existing = { reviews: {} };
      if (meta && meta.content) {
        try { existing = JSON.parse(decodeURIComponent(escape(atob(String(meta.content).replace(/\s+/g, ''))))); } catch {}
      }
      const existingManuals = Array.isArray(existing.manualSubmissions) ? existing.manualSubmissions.slice() : [];
      const existingHandled = Array.isArray(existing.handledManualIds) ? existing.handledManualIds.slice() : [];
      const cleanExtra = { ...(extraCmd || {}) };
      if (cleanExtra.appendManualSubmission) {
        existingManuals.push(cleanExtra.appendManualSubmission);
        delete cleanExtra.appendManualSubmission;
      }
      const bodyObj = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        writtenBy: 'mobile_workbench',
        reviews: existing.reviews || {},
        handledManualIds: existingHandled,
        manualSubmissions: existingManuals,
        ...cleanExtra,
      };
      const payload = {
        message: 'chore(mobile-workbench): remote command from responsive workbench',
        content: btoa(unescape(encodeURIComponent(JSON.stringify(bodyObj, null, 2)))),
        branch: 'main',
      };
      if (meta && meta.sha) payload.sha = meta.sha;
      const putRes = await fetchWithTimeout(apiUrl, { method: 'PUT', headers, body: JSON.stringify(payload) }, 14000);
      if (putRes.status === 401 || putRes.status === 403 || putRes.status === 404) {
        throw new Error(`Token 无权写入新仓库 (HTTP ${putRes.status})，请粘贴新仓库 Token`);
      }
      if ((putRes.status === 409 || putRes.status === 422 || putRes.status >= 500) && tryNum < 3) {
        await new Promise((res) => setTimeout(res, 700 * tryNum));
        continue;
      }
      if (!putRes.ok) throw new Error(`云端指令下发失败 (HTTP ${putRes.status})`);
      return { ok: true, cloudDispatched: true };
    } catch (e) {
      const em = e && e.name === 'AbortError' ? '云端指令写入超时（14秒），请检查手机网络后重试' : String((e && e.message) || e);
      lastErr = new Error(em);
      if (/Token|401|403|404|无权写入/.test(em) || tryNum >= 3) throw lastErr;
      await new Promise((res) => setTimeout(res, 800 * tryNum));
    }
  }
  throw lastErr || new Error('云端指令下发失败');
}

function buildDashboardFromCloudSnapshot(snap, accountId) {
  const bundles = (snap && snap.accounts) || [];
  const bundle = bundles.find((b) => b.account && b.account.id === accountId) || bundles[0];
  if (!bundle) throw new Error('云端暂无账号数据');
  const acc = bundle.account;
  return {
    ok: true,
    cloudMode: true,
    serverInfo: {
      lanBaseUrl: snap.lanStudioUrl || '云端手机/电脑自适应模式',
      updatedAt: snap.updatedAt,
    },
    preReviewAndLearning: {
      account: acc,
      organicStats: bundle.organicStats || {},
      summaryText: `${bundle.summaryText || ''}（☁️ 当前为手机/云端同步模式 · 最新更新时间：${snap.updatedAt || '--'}）`,
      viewsTrendSeries: bundle.viewsTrendSeries || [],
      recentOrganicWorks: bundle.recentOrganicWorks || [],
      paidWorks: bundle.paidWorks || [],
      genreWeights: bundle.genreWeights || [],
      recommendedKeywords: bundle.recommendedKeywords || [],
      blacklistedGenres: bundle.blacklistedGenres || [],
      hourWeights: bundle.hourWeights || [],
      recommendedExtraSlot: bundle.recommendedExtraSlot || acc.optional_slot || '19:00',
      durationInsights: bundle.durationInsights || {},
      bottleneckScores: bundle.bottleneckScores || {},
      actionRecommendations: bundle.actionRecommendations || [],
    },
    trafficGate: bundle.trafficGate || {},
    velocitySnapshots: bundle.velocitySnapshots || [],
    todaySlots: bundle.todaySlots || [],
    tasks: bundle.tasks || [],
    allWorks: bundle.allWorks || [],
    radarCandidates: bundle.radarCandidates || [],
    promoCatalog: snap.promoCatalog || [],
    learningHistory: bundle.learningHistory || [],
    nightlyReviews: bundle.nightlyReviews || [],
    logs: bundle.logs || [],
    forcePublishJob: bundle.forcePublishJob || null,
    topReadyCandidate: bundle.topReadyCandidate || null,
    rawMediaFiles: [],
  };
}

function getLocalYmdOffset(offsetDays = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + Number(offsetDays || 0));
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fmtDayLabel(ymd) {
  if (!ymd) return '未知日期';
  if (ymd === getLocalYmdOffset(0)) return `${ymd}（今天）`;
  if (ymd === getLocalYmdOffset(-1)) return `${ymd}（昨天）`;
  if (ymd === getLocalYmdOffset(-2)) return `${ymd}（前天）`;
  return ymd;
}

function matchesDateFilter(ymd, filterObj) {
  const mode = (filterObj && filterObj.mode) || 'all';
  if (mode === 'all') return true;
  const d = String(ymd || '').slice(0, 10);
  if (!d) return false;
  if (mode === 'today') return d === getLocalYmdOffset(0);
  if (mode === 'yesterday') return d === getLocalYmdOffset(-1);
  if (mode === 'daybefore') return d === getLocalYmdOffset(-2);
  if (mode === 'last3') return d >= getLocalYmdOffset(-2);
  if (mode === 'last7') return d >= getLocalYmdOffset(-6);
  if (mode === 'last30') return d >= getLocalYmdOffset(-29);
  if (mode === 'exact') return !filterObj.exact || d === filterObj.exact;
  return true;
}

function dateModeLabel(filterObj) {
  const mode = (filterObj && filterObj.mode) || 'all';
  if (mode === 'today') return `今天 (${getLocalYmdOffset(0).slice(5)})`;
  if (mode === 'yesterday') return `昨天 (${getLocalYmdOffset(-1).slice(5)})`;
  if (mode === 'daybefore') return `前天 (${getLocalYmdOffset(-2).slice(5)})`;
  if (mode === 'last3') return '近3天';
  if (mode === 'last7') return '近7天';
  if (mode === 'last30') return '近30天';
  if (mode === 'exact') return filterObj.exact ? fmtDayLabel(filterObj.exact) : '指定日期';
  return '全部时间';
}

function renderDateQueryBar(containerId, filterKey, dayEntries, kpiBoxes, onChangeFn) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;
  const f = state.dateFilters[filterKey] || { mode: 'all', exact: '' };
  const presets = [
    ['today', '今天'],
    ['yesterday', '昨天'],
    ['daybefore', '前天'],
    ['last3', '近3天'],
    ['last7', '近7天'],
    ['last30', '近30天'],
    ['all', '全部'],
  ];
  const pillsHtml = presets
    .map(([k, lbl]) => `<button type="button" class="date-pill ${f.mode === k ? 'active' : ''}" data-dmode="${k}">${lbl}</button>`)
    .join('');

  const optsHtml =
    `<option value="">📅 按有记录的日期直达（共 ${dayEntries.length} 天）...</option>` +
    dayEntries
      .map(
        (de) =>
          `<option value="${esc(de.date)}" ${f.mode === 'exact' && f.exact === de.date ? 'selected' : ''}>${esc(
            `${fmtDayLabel(de.date)} · ${de.summary}`
          )}</option>`
      )
      .join('');

  const kpiHtml = (kpiBoxes || [])
    .map(
      (b) =>
        `<div class="period-kpi-box"><div class="period-kpi-lbl">${esc(b.label)}</div><div class="period-kpi-val" style="${
          b.accent ? 'color:var(--m-primary);' : ''
        }">${b.valueHtml}</div></div>`
    )
    .join('');

  wrap.innerHTML = `
    <div class="date-query-wrap">
      <div class="date-pill-row">${pillsHtml}</div>
      <div class="date-pick-row">
        <select class="dq-exact-sel">${optsHtml}</select>
        <input type="date" class="dq-custom-date" value="${esc(f.mode === 'exact' ? f.exact : '')}" title="选择任意单天查看当天具体数据" />
      </div>
      ${kpiHtml ? `<div class="period-kpi-strip">${kpiHtml}</div>` : ''}
    </div>
  `;

  wrap.querySelectorAll('.date-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dateFilters[filterKey] = { mode: btn.dataset.dmode, exact: '' };
      onChangeFn();
    });
  });
  const sel = wrap.querySelector('.dq-exact-sel');
  if (sel) {
    sel.addEventListener('change', () => {
      state.dateFilters[filterKey] = sel.value ? { mode: 'exact', exact: sel.value } : { mode: 'last7', exact: '' };
      onChangeFn();
    });
  }
  const dt = wrap.querySelector('.dq-custom-date');
  if (dt) {
    dt.addEventListener('change', () => {
      state.dateFilters[filterKey] = dt.value ? { mode: 'exact', exact: dt.value } : { mode: 'last7', exact: '' };
      onChangeFn();
    });
  }
}

function getPal() {
  return THEME_PALETTES[state.theme] || THEME_PALETTES.slate;
}

function applyTheme(name, rerender = true) {
  if (!THEME_PALETTES[name]) name = 'slate';
  state.theme = name;
  document.documentElement.setAttribute('data-theme', name);
  try { localStorage.setItem('ks_studio_theme', name); } catch {}
  document.querySelectorAll('.theme-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.setTheme === name);
  });
  if (rerender && state.dashboard) renderAll();
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('zh-CN');
}

function fmtDur(sec) {
  const s = Number(sec || 0);
  if (!s) return '-';
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function toast(msg, type = 'info') {
  const box = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

async function api(url, opts = {}) {
  const fullUrl = state.isCloudHosted && state.pcBackendOnline && url.startsWith('/api')
    ? `${state.localApiBase}${url}`
    : url;

  // On Mobile 4G when PC localhost is unreachable, translate key remote actions into cloud commands!
  if (state.isCloudHosted && !state.pcBackendOnline && url.startsWith('/api')) {
    if (url.includes('/browser/sync') || url.includes('/accounts/sync-all')) {
      await sendMobileCloudCommand({ requestSyncViewsOnly: true, syncViewsRequestedAt: new Date().toISOString() });
      return { ok: true, updatedCount: 0, insertedCount: 0, totalViewsDelta: 0, message: '☁️ 已通过云端通知家里电脑立即拉取双号最新播放量与流速（约20秒自动更新）' };
    }
    if (url.includes('/accounts/publish-all-due')) {
      await sendMobileCloudCommand({ requestPublishAllDue: true, publishAllRequestedAt: new Date().toISOString() });
      return { ok: true, results: [], message: '☁️ 已通知家里电脑执行多号独立沙箱并行发布' };
    }
    if (url.includes('/radar/search') || url.includes('/refresh-all')) {
      await sendMobileCloudCommand({ requestRefreshRadar: true, refreshRequestedAt: new Date().toISOString(), refreshAccountId: state.currentAccountId });
      return { ok: true, matchedCount: 0, message: '☁️ 已通知家里电脑执行7天高赞多词搜剧并同步上线' };
    }
    throw new Error('当前为手机 4G 远程模式，该桌面操作需在家里电脑或同 Wi-Fi 下执行（刷新播放、并行发布、搜新剧均支持 4G 远程触发）');
  }

  const res = await fetch(fullUrl, {
    headers: opts.body instanceof FormData ? {} : { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body && !(opts.body instanceof FormData) ? JSON.stringify(opts.body) : opts.body,
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || data.message || `请求失败 (${res.status})`);
  }
  return data;
}

function switchView(viewName) {
  state.currentView = viewName;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
  setTimeout(() => {
    Object.values(state.charts).forEach((ch) => ch && ch.resize());
  }, 60);
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

window.closeModal = function closeModal(id) {
  document.getElementById(id).classList.remove('open');
};

function getChart(id) {
  const dom = document.getElementById(id);
  if (!dom || typeof echarts === 'undefined') return null;
  if (!state.charts[id]) {
    state.charts[id] = echarts.init(dom);
  }
  return state.charts[id];
}

function renderStatusBadge(status) {
  const map = {
    DRAFT: ['badge-gray', '草稿'],
    SCHEDULED: ['badge-blue', '⏳ 已排期等待'],
    PAUSED_VELOCITY: ['badge-amber', '🟠 流量避让/顺延'],
    READY_TO_PUBLISH: ['badge-accent', '🚀 就绪待发布'],
    READY_FOR_MANUAL: ['badge-green', '🎬 成片已备好 · 待下载手发'],
    PUBLISHING: ['badge-blue', '⏫ 后台静默发布中'],
    PUBLISHED: ['badge-green', '✅ 发布成功'],
    FAILED: ['badge-amber', '♻️ 待下轮按分再发'],
    CANCELLED: ['badge-gray', '已取消'],
  };
  const [cls, label] = map[status] || ['badge-gray', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

function getManualDownloadBase() {
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || String(location.port) === '3789') {
    return location.origin;
  }
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth <= 900;
  const lanUrl = (state.cloudSnapshot && state.cloudSnapshot.lanStudioUrl) || '';
  if (isMobile && lanUrl) return lanUrl;
  return state.localApiBase || 'http://127.0.0.1:3789';
}

window.setRadarCandidateStatus = async function setRadarCandidateStatus(candId, newStatus, dramaName) {
  if (newStatus === 'rejected') {
    if (!confirm(`确定淘汰「${dramaName || '#' + candId}」吗？\n\n淘汰后将永久拉黑该短剧，自动清除未发任务，以后绝不再选发！`)) {
      return;
    }
  }
  try {
    await api(`/api/radar/${candId}/status`, {
      method: 'PATCH',
      body: { status: newStatus },
    });
    toast(
      newStatus === 'rejected'
        ? `🚫 已永久淘汰「${dramaName || '#' + candId}」，绝不再选发！`
        : `✅ 「${dramaName || '#' + candId}」已审片通过，允许选发！`,
      'success'
    );
    await loadDashboard();
  } catch (err) {
    toast(`更新审片状态失败：${err.message}`, 'error');
  }
};

window.quickMarkManualPublished = async function quickMarkManualPublished(taskId, dramaName) {
  if (!confirm(`确认「${dramaName}」（任务 #${taskId}）已经在手机快手手动发布完成吗？\n\n确认后后台将立即标记为已发布，并按规律持续监测播放量与增速，达标后自动为你备好下一条高分成片！`)) {
    return;
  }
  try {
    await api(`/api/tasks/${taskId}/mark-published`, {
      method: 'POST',
      body: { manual_mount_confirmed: true },
    });
    toast(`✅ 已记录「${dramaName}」手动发布成功！后台已开始实时监测播放与增速`, 'success');
    await loadDashboard();
  } catch (err) {
    toast(err.message, 'error');
  }
};

function renderConsistencyBadge(status) {
  if (status === 'PASSED') return '<span class="badge badge-green">✅ 三重一致通过</span>';
  if (status === 'FAILED') return '<span class="badge badge-red">❌ 校验拦截</span>';
  return '<span class="badge badge-amber">⏳ 待校验</span>';
}

async function loadAccounts() {
  if (state.isCloudHosted) {
    await probeLocalPcBackend();
  }
  if (!state.isCloudHosted || state.pcBackendOnline) {
    const res = await api('/api/accounts');
    state.accounts = res.accounts || [];
  } else {
    const snap = await fetchCloudSnapshotJson();
    state.cloudSnapshot = snap;
    state.accounts = (snap.accounts || []).map((b) => ({
      ...b.account,
      mandatory_slots_json: JSON.stringify(b.account.mandatory_slots || ['11:00', '22:30']),
    }));
  }
  const sel = document.getElementById('accountSelect');
  sel.innerHTML = state.accounts
    .map(
      (a) =>
        `<option value="${a.id}" ${a.id === state.currentAccountId ? 'selected' : ''}>${esc(a.nickname)} (${fmtNum(a.followers)}粉 · ${
          a.can_promote_drama ? '可推广' : '起号期'
        })</option>`
    )
    .join('');
  if (!state.accounts.some((a) => a.id === state.currentAccountId) && state.accounts.length) {
    state.currentAccountId = state.accounts[0].id;
  }
}

async function loadDashboard() {
  await loadAccounts();
  if (!state.isCloudHosted || state.pcBackendOnline) {
    const data = await api(`/api/accounts/${state.currentAccountId}/dashboard`);
    state.dashboard = data;
  } else {
    const snap = state.cloudSnapshot || (await fetchCloudSnapshotJson());
    state.cloudSnapshot = snap;
    state.dashboard = buildDashboardFromCloudSnapshot(snap, state.currentAccountId);
  }
  renderAll();
}

function renderAll() {
  const d = state.dashboard;
  if (!d) return;

  const { preReviewAndLearning: lr, trafficGate: gate, serverInfo } = d;
  const acc = lr.account;
  const stats = lr.organicStats;

  // Topbar & Sidebar
  document.getElementById('lanAddressBox').textContent = serverInfo.lanBaseUrl;
  const profLink = document.getElementById('accountProfileLink');
  if (acc.profile_url) {
    profLink.href = acc.profile_url;
    profLink.style.display = 'inline-flex';
  } else {
    profLink.style.display = 'none';
  }
  document.getElementById('accountBadgeWrap').innerHTML = acc.can_promote_drama
    ? `<span class="badge badge-green">已开通短剧推广</span>`
    : `<span class="badge badge-amber">未满1000粉 · 起号冲粉</span>`;

  // Pre-Review Banner
  document.getElementById('preReviewSummaryText').textContent = lr.summaryText;

  // KPIs
  document.getElementById('kpiMaxViews').textContent = fmtNum(stats.organicMaxViews);
  document.getElementById('kpiGapTo10k').textContent =
    stats.gapTo10k > 0
      ? `距单条破万还差 ${fmtNum(stats.gapTo10k)}（已破万 ${stats.over10kCount} 条）`
      : `🎉 已成功破万！累计破万作品 ${stats.over10kCount} 条`;

  document.getElementById('kpiRecentAvg').textContent = fmtNum(stats.recent5AvgViews);
  document.getElementById('kpiPaidExcludedTag').textContent = `已剥离 ${stats.paidExcludedCount} 条投流`;
  document.getElementById('kpiLikeCommentMeta').textContent = `近5条点赞率 ${stats.currentLikeRate}% ｜ 均评 ${stats.currentAvgComments} ｜ 标题均分 ${stats.currentTitleScore}`;

  const gateBadge = document.getElementById('kpiGateBadge');
  const capBadgeText = gate.maxDailyPosts ? ` · 今日 ${gate.todayPublishedCount || 0}/${gate.maxDailyPosts}条` : '';
  gateBadge.textContent = `${gate.statusLabel}${capBadgeText}`;
  gateBadge.className = `badge ${gate.allow ? 'badge-green' : 'badge-amber'}`;
  const gain30mText = gate.gain30m != null ? `近30分 +${fmtNum(gate.gain30m)}播` : `${fmtNum(gate.latestVelocityVph || 0)} 播/时`;
  const vphExtra = gate.latestWorkViews != null ? ` · 上条 ${fmtNum(gate.latestWorkViews)}/100播` : '';
  document.getElementById('kpiCurrentVph').textContent = `${gain30mText}${vphExtra}`;
  document.getElementById('kpiGateReason').textContent = `${gate.reason}${gate.latestSnapshotAt ? `（最近监测：${String(gate.latestSnapshotAt).slice(5, 16)} · 定时监测账号动态）` : ''}`;

  const pubCount = d.tasks.filter((t) => t.status === 'PUBLISHED').length;
  const pausedCount = d.tasks.filter((t) => t.status === 'PAUSED_VELOCITY').length;
  const readyCount = d.tasks.filter((t) => t.status === 'READY_TO_PUBLISH' || t.status === 'READY_FOR_MANUAL').length;
  document.getElementById('kpiFollowersTag').textContent = `粉丝 ${fmtNum(acc.followers)}`;
  document.getElementById('kpiTaskCount').textContent = `${d.tasks.length} 条任务`;
  document.getElementById('kpiTaskBreakdown').textContent = `成功 ${pubCount} ｜ 就绪 ${readyCount} ｜ 避让暂停 ${pausedCount}`;

  // Charts
  renderViewsTrendChart(lr.viewsTrendSeries);
  renderVelocityChart(d.velocitySnapshots, gate);
  renderGenreWeightsChart(lr.genreWeights);
  renderHourWeightsChart(lr.hourWeights, acc.mandatory_slots, lr.recommendedExtraSlot);

  // Tables & Panels
  renderNightlyReviews(d.nightlyReviews || []);
  renderTasksTable(d.tasks);
  renderHistoryWorksTable(d.allWorks || [...(lr.recentOrganicWorks || []), ...(lr.paidWorks || [])]);
  renderLearningPanel(lr, d.learningHistory);
  renderRadarAndCatalog(d.radarCandidates, d.promoCatalog);
  renderStudioSelectors(d.promoCatalog, d.rawMediaFiles, d.todaySlots);
  renderSchedulerView(d.todaySlots, d.velocitySnapshots, acc);
  renderAccountsAndLogs(state.accounts, d.logs);
}

function renderNightlyReviews(reviews) {
  if (reviews) state.allNightlyReviewsCache = reviews;
  const list = state.allNightlyReviewsCache || [];
  const f = state.dateFilters.nightly;

  const dayMap = new Map();
  for (const r of list) {
    const dk = String(r.targetDate || r.created_at || '').slice(0, 10);
    if (!dk) continue;
    const m = r.metrics || {};
    dayMap.set(dk, `${r.trendLabel || r.trend} · 总播 ${fmtNum(m.dayTotalViews || 0)}`);
  }
  const dayEntries = [...dayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, summary]) => ({ date, summary }));

  const filtered = list.filter((r) => matchesDateFilter(r.targetDate || r.created_at, f));
  const growCnt = filtered.filter((r) => r.trend === 'GROWING').length;
  const fixCnt = filtered.filter((r) => r.trend === 'DECLINING' || r.trend === 'MIXED').length;
  const latest = filtered[0] || list[0] || null;

  renderDateQueryBar(
    'localNightlyDateBar',
    'nightly',
    dayEntries,
    [
      { label: '复盘时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '复盘次数', valueHtml: `${filtered.length} 次` },
      { label: '增长 / 需优化', valueHtml: `<span style="color:var(--m-ok);">${growCnt} 增</span> / <span style="color:var(--m-danger);">${fixCnt} 调</span>` },
      {
        label: '最近一次趋势',
        valueHtml: latest ? esc(String(latest.trendLabel || '').slice(0, 10)) : '待首晚生成',
        accent: true,
      },
    ],
    () => renderNightlyReviews()
  );

  const wrap = document.getElementById('localNightlyReviewList');
  if (!wrap) return;
  if (!filtered.length) {
    wrap.innerHTML = `<div class="muted" style="padding:14px;text-align:center;border:1px dashed var(--m-border-strong);border-radius:8px;">该时段暂无夜间复盘报告。系统每晚 23:45 与凌晨 01:30 自动核查当日播放趋势；你也可以点右上角「🌙 立即跑趋势复盘」马上生成。</div>`;
    return;
  }

  wrap.innerHTML = filtered
    .slice(0, 10)
    .map((r) => {
      const m = r.metrics || {};
      const cls = r.trend === 'GROWING' ? 'growing' : r.trend === 'DECLINING' ? 'declining' : r.trend === 'MIXED' ? 'mixed' : '';
      const badgeCls = r.trend === 'GROWING' ? 'badge-green' : r.trend === 'DECLINING' ? 'badge-red' : r.trend === 'MIXED' ? 'badge-amber' : 'badge-gray';
      const winsHtml = (r.winningLessons || []).length
        ? `<div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--m-ok);">✅ 沉淀优势（自动学习固化）：</div><ul class="nightly-list">${r.winningLessons
            .map((x) => `<li>${esc(x)}</li>`)
            .join('')}</ul>`
        : '';
      const causesHtml = (r.rootCauses || []).length
        ? `<div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--m-danger);">🔍 原因排查（未增长/低播归因）：</div><ul class="nightly-list">${r.rootCauses
            .map((x) => `<li>${esc(x)}</li>`)
            .join('')}</ul>`
        : '';
      const actsHtml = (r.nextActions || []).length
        ? `<div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--m-primary);">🚀 次日自动完善动作：</div><ul class="nightly-list">${r.nextActions
            .map((x) => `<li>${esc(x)}</li>`)
            .join('')}</ul>`
        : '';
      return `
        <div class="nightly-card ${cls}">
          <div class="flex-row" style="justify-content:space-between;">
            <div style="font-weight:800;font-size:13.5px;">📅 ${esc(fmtDayLabel(r.targetDate))} <span class="badge ${badgeCls}">${esc(r.trendLabel || r.trend)}</span></div>
            <span class="muted">复盘时间：${esc(r.evaluatedAt || r.created_at || '')}</span>
          </div>
          <div style="font-size:12.5px;margin-top:6px;">
            当日发 <b>${m.dayCount || 0}</b> 条 · 总播放 <b style="color:var(--m-primary);">${fmtNum(m.dayTotalViews || 0)}</b> · 均播 <b>${fmtNum(
        m.dayAvgViews || 0
      )}</b>（历史基线 ${fmtNum(m.baseAvgViews || 0)}，变化 <b>${(m.growthPct || 0) >= 0 ? '+' : ''}${m.growthPct || 0}%</b>）· 单条最高 <b>${fmtNum(
        m.dayMaxViews || 0
      )}</b> · ${m.dayLikes || 0}赞 / ${m.dayComments || 0}评
          </div>
          ${winsHtml}
          ${causesHtml}
          ${actsHtml}
        </div>
      `;
    })
    .join('');
}

function renderViewsTrendChart(series) {
  const ch = getChart('chartViewsTrend');
  if (!ch) return;
  const pal = getPal();
  const isMobile = window.innerWidth <= 768;
  const startPct = isMobile && series.length > 10 ? Math.max(0, Math.round(((series.length - 10) / series.length) * 100)) : 0;
  ch.setOption({
    tooltip: {
      trigger: 'axis',
      confine: true,
      formatter: (params) => {
        const idx = params[0].dataIndex;
        const item = series[idx];
        return `<b>${esc(item.drama_name)}</b><br/>时间：${item.date}<br/>题材：${esc(item.genre)}<br/>纯自然流播放：<b>${fmtNum(item.views)}</b><br/>点赞：${item.likes} ｜ 评论：${item.comments}${
          item.is_duplicate ? `<br/><span style="color:${pal.danger}">⚠️ 重复素材查重低播</span>` : ''
        }`;
      },
    },
    grid: { left: isMobile ? 44 : 52, right: isMobile ? 14 : 20, top: 32, bottom: isMobile ? 54 : 40 },
    dataZoom: isMobile && series.length > 8
      ? [
          { type: 'inside', start: startPct, end: 100 },
          { type: 'slider', height: 16, bottom: 4, start: startPct, end: 100, borderColor: '#e2e8f0' },
        ]
      : [],
    xAxis: {
      type: 'category',
      data: series.map((s) => s.date),
      axisLabel: { fontSize: isMobile ? 11.5 : 11, rotate: isMobile ? 25 : 20, color: '#475569' },
      axisLine: { lineStyle: { color: '#CBD5E1' } },
    },
    yAxis: {
      type: 'value',
      name: '播放量',
      min: 0,
      max: (val) => Math.max(11000, Math.ceil(val.max * 1.15)),
      axisLabel: {
        fontSize: isMobile ? 11 : 11,
        formatter: (v) => (v >= 10000 ? `${v / 10000}万` : v >= 1000 ? `${v / 1000}k` : v),
      },
      splitLine: { lineStyle: { color: '#F1F4F7', type: 'dashed' } },
    },
    series: [
      {
        name: '纯自然流播放量',
        type: 'line',
        smooth: 0.3,
        symbol: 'circle',
        symbolSize: isMobile ? 9 : 8,
        label: {
          show: isMobile,
          position: 'top',
          fontSize: 10.5,
          fontWeight: 700,
          color: '#1e3a5f',
          formatter: (p) => (p.value >= 300 ? fmtNum(p.value) : ''),
        },
        data: series.map((s) => ({
          value: s.views,
          itemStyle: { color: s.is_duplicate ? '#B0B8C1' : s.views >= 10000 ? pal.ok : pal.primary, borderColor: '#fff', borderWidth: 2 },
        })),
        areaStyle: { color: pal.area },
        lineStyle: { width: isMobile ? 2.8 : 2.5, color: pal.primary },
        markLine: {
          silent: true,
          symbol: 'none',
          data: [
            {
              yAxis: 10000,
              lineStyle: { color: '#DC2626', type: 'dashed', width: 2 },
              label: {
                formatter: '破万目标线 10,000',
                position: 'insideEndTop',
                color: '#B91C1C',
                fontWeight: 800,
                fontSize: isMobile ? 11.5 : 11,
                backgroundColor: '#FEF2F2',
                padding: [2, 6],
                borderRadius: 4,
              },
            },
          ],
        },
      },
    ],
  });
}

function renderVelocityChart(snaps, gate) {
  const ch = getChart('chartVelocity');
  if (!ch) return;
  const pal = getPal();
  const list = snaps.slice(-20);
  ch.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 54, right: 24, top: 28, bottom: 38 },
    xAxis: {
      type: 'category',
      data: list.map((s) => s.recorded_at.slice(5, 16)),
      axisLabel: { fontSize: 11, rotate: 20, color: '#646F7C' },
      axisLine: { lineStyle: { color: '#E4EAF0' } },
    },
    yAxis: { type: 'value', name: '播放/小时', splitLine: { lineStyle: { color: '#F1F4F7', type: 'dashed' } } },
    series: [
      {
        name: '实时流速(播放/小时)',
        type: 'bar',
        barMaxWidth: 24,
        data: list.map((s) => ({
          value: Number(s.views_per_hour || 0),
          itemStyle: {
            color: s.status_decision === 'SURGING_PAUSE' ? pal.warn : pal.primary,
            borderRadius: [6, 6, 0, 0],
          },
        })),
        markLine: {
          silent: true,
          symbol: 'none',
          data: [
            {
              yAxis: gate.pauseThresholdVph || 500,
              lineStyle: { color: pal.danger, type: 'dashed', width: 1.6 },
              label: { formatter: `暂停避让线 ${gate.pauseThresholdVph || 500}/时`, color: pal.danger },
            },
            {
              yAxis: gate.resumeThresholdVph || 300,
              lineStyle: { color: pal.ok, type: 'dashed', width: 1.4 },
              label: { formatter: `平稳放行线 ${gate.resumeThresholdVph || 300}/时`, color: pal.ok },
            },
          ],
        },
      },
    ],
  });
}

function renderGenreWeightsChart(genres) {
  const ch = getChart('chartGenreWeights');
  if (!ch) return;
  const pal = getPal();
  ch.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 108, right: 24, top: 18, bottom: 26 },
    xAxis: { type: 'value', max: 100, name: '胜率分', splitLine: { lineStyle: { color: '#F1F4F7', type: 'dashed' } } },
    yAxis: { type: 'category', inverse: true, data: genres.map((g) => g.genre), axisLine: { lineStyle: { color: '#E4EAF0' } } },
    series: [
      {
        type: 'bar',
        barMaxWidth: 20,
        data: genres.map((g) => ({
          value: g.score,
          itemStyle: {
            color: g.tier === 'CORE_WINNING' ? pal.primary : g.tier === 'AVOID_BLACKLIST' ? '#C7CED6' : pal.secondary,
            borderRadius: [0, 8, 8, 0],
          },
        })),
        label: { show: true, position: 'right', color: '#4B5563', formatter: (p) => `${p.value}分 (${genres[p.dataIndex].tierLabel})` },
      },
    ],
  });
}

function renderHourWeightsChart(hours, mandatorySlots, extraSlot) {
  const ch = getChart('chartHourWeights');
  if (!ch) return;
  const pal = getPal();
  const sorted = [...hours].sort((a, b) => a.hour - b.hour);
  const mandHours = (mandatorySlots || []).map((s) => Number(s.split(':')[0]));
  const extraHour = Number((extraSlot || '19:00').split(':')[0]);

  ch.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 54, right: 18, top: 24, bottom: 32 },
    xAxis: { type: 'category', data: sorted.map((h) => h.label), axisLine: { lineStyle: { color: '#E4EAF0' } } },
    yAxis: { type: 'value', name: '纯自然流均播', splitLine: { lineStyle: { color: '#F1F4F7', type: 'dashed' } } },
    series: [
      {
        type: 'bar',
        barMaxWidth: 26,
        data: sorted.map((h) => ({
          value: h.avgViews,
          itemStyle: {
            color: mandHours.includes(h.hour)
              ? pal.primary
              : h.hour === extraHour
                ? pal.ok
                : pal.secondary,
            borderRadius: [6, 6, 0, 0],
          },
        })),
        label: {
          show: true,
          position: 'top',
          fontSize: 10,
          color: '#4B5563',
          formatter: (p) => {
            const hr = sorted[p.dataIndex].hour;
            if (mandHours.includes(hr)) return '必发';
            if (hr === extraHour) return '推荐3档';
            return '';
          },
        },
      },
    ],
  });
}

function renderTasksTable(tasks) {
  if (tasks) state.allTasksCache = tasks;
  const list = state.allTasksCache || [];
  const f = state.dateFilters.tasks;
  const fStatus = document.getElementById('localTasksStatusFilter') ? document.getElementById('localTasksStatusFilter').value : 'ALL';

  const dayMap = new Map();
  for (const t of list) {
    const dk = String(t.actual_publish_time || t.scheduled_time || t.created_at || '').slice(0, 10);
    if (!dk) continue;
    const prev = dayMap.get(dk) || { total: 0, pub: 0, views: 0 };
    prev.total += 1;
    if (t.status === 'PUBLISHED') prev.pub += 1;
    if (t.live_views != null) prev.views += Number(t.live_views || 0);
    dayMap.set(dk, prev);
  }
  const dayEntries = [...dayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, v]) => ({ date, summary: `${v.total}条 (已发${v.pub} · ${fmtNum(v.views)}播)` }));

  const filtered = list.filter((t) => {
    const dk = String(t.actual_publish_time || t.scheduled_time || t.created_at || '').slice(0, 10);
    if (!matchesDateFilter(dk, f)) return false;
    if (fStatus === 'ALL') return true;
    if (fStatus === 'FAILED') return t.status === 'FAILED' || t.status === 'CANCELLED';
    return t.status === fStatus;
  });

  const pubCnt = filtered.filter((t) => t.status === 'PUBLISHED').length;
  const pendCnt = filtered.filter((t) => ['SCHEDULED', 'READY_TO_PUBLISH', 'READY_FOR_MANUAL', 'PAUSED_VELOCITY'].includes(t.status)).length;
  const liveRows = filtered.filter((t) => t.live_views != null);
  const sumViews = liveRows.reduce((s, t) => s + Number(t.live_views || 0), 0);
  const sumLikes = liveRows.reduce((s, t) => s + Number(t.live_likes || 0), 0);
  const sumCmts = liveRows.reduce((s, t) => s + Number(t.live_comments || 0), 0);
  const avgViews = liveRows.length ? Math.round(sumViews / liveRows.length) : 0;

  renderDateQueryBar(
    'localTasksDateBar',
    'tasks',
    dayEntries,
    [
      { label: '查询时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '任务 / 已发 / 待发', valueHtml: `${filtered.length} <span class="muted">(${pubCnt}发 / ${pendCnt}待)</span>` },
      { label: '已发作品总播放', valueHtml: fmtNum(sumViews), accent: true },
      { label: '均播 / 互动', valueHtml: `${fmtNum(avgViews)} <span class="muted">(${sumLikes}赞/${sumCmts}评)</span>` },
    ],
    () => renderTasksTable()
  );

  const tbody = document.getElementById('tasksTableBody');
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px;">${esc(dateModeLabel(f))} 暂无匹配的排期发布任务</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((t) => {
      const workLinkHtml = t.published_work_url
        ? `<a class="link-ext" href="${esc(t.published_work_url)}" target="_blank" rel="noopener">↗ 直达作品</a>`
        : `<span class="muted">发布后回填</span>`;
      const accLinkHtml = t.account_profile_url
        ? `<a class="link-ext" href="${esc(t.account_profile_url)}" target="_blank" rel="noopener">${esc(t.account_nickname)} ↗</a>`
        : esc(t.account_nickname);

      const liveHtml =
        t.live_views != null
          ? `<div style="margin-top:4px;font-size:12px;">👁 <b style="color:var(--m-primary);">${fmtNum(t.live_views)}</b> 播 · ${fmtNum(t.live_likes)}赞/${fmtNum(t.live_comments)}评</div>`
          : '';

      let extraNote = '';
      if (t.pause_reason && t.status !== 'PUBLISHED') {
        const isLoginBlock = /登录已过期|串号|重新扫码/.test(t.pause_reason);
        extraNote = `<div class="muted" style="color:${isLoginBlock ? '#dc2626' : '#b45309'};margin-top:3px;">${isLoginBlock ? '⚠️ 待恢复登录' : '顺延原因'}：${esc(t.pause_reason)}${t.pause_count ? `（已自动顺延 ${t.pause_count} 次）` : ''}${isLoginBlock ? ` <button class="btn btn-sm" style="margin-left:4px;padding:1px 6px;" onclick="loginAccountSandbox(${t.account_id})">🔑 独立扫码</button>` : ''}</div>`;
      } else if (t.status === 'FAILED') {
        extraNote = `<div class="muted" style="color:#b45309;margin-top:3px;"><span class="badge badge-blue" style="margin-right:4px;">♻️ 已自动回流下轮候选池 · 按最佳分竞争</span>${t.failure_reason ? `上次原因：${esc(t.failure_reason)}` : ''} <button class="btn btn-sm btn-green" style="margin-left:4px;padding:1px 7px;" onclick="recycleFailedTask(${t.id})">♻️ 立即重排</button> <button class="btn btn-sm btn-amber" style="margin-left:2px;padding:1px 6px;" onclick="correctAndRetryTask(${t.id}, '${esc(String(t.promo_drama_name || t.drama_name || '').replace(/[《》']/g, ''))}')">✏️ 纠错剧名</button></div>`;
      }

      const dlBase = getManualDownloadBase();
      const manualBtns =
        t.status === 'READY_FOR_MANUAL'
          ? `
              <a class="btn btn-sm btn-green" href="${dlBase}/api/tasks/${t.id}/download-video" target="_blank" download>⬇️ 下载成片MP4</a>
              <a class="btn btn-sm btn-amber" href="${dlBase}/api/tasks/${t.id}/download-cover" target="_blank" download>🖼️ 下载封面</a>
              <button class="btn btn-sm btn-primary" onclick="quickMarkManualPublished(${t.id}, '${esc(String(t.drama_name || '').replace(/[《》']/g, ''))}')">✅ 我已手动发完</button>
            `
          : `<button class="btn btn-sm btn-primary" onclick="pcPublishTask(${t.id})">🖥️ 电脑挂载发</button>`;

      return `
        <tr>
          <td><b>#${t.id}</b></td>
          <td style="max-width:260px;">
            <div style="font-weight:700;">${esc(String(t.drama_name || '').replace(/[《》]/g, ''))} <span class="badge badge-gray">${esc(t.genre)}</span></div>
            <div class="muted" style="margin-top:2px;">${esc(String(t.work_title || '').replace(/[《》]/g, ''))}</div>
          </td>
          <td>${accLinkHtml}</td>
          <td>
            <div>计划：<b>${esc(t.scheduled_time)}</b></div>
            <div class="muted">实际：${esc(t.actual_publish_time || '-')}</div>
          </td>
          <td>${renderStatusBadge(t.status)}${liveHtml}${extraNote}</td>
          <td>
            <div style="font-weight:600;color:#ff4906;">挂载：${esc(String(t.promo_drama_name || '').replace(/[《》]/g, ''))}</div>
            <div style="margin-top:3px;">${renderConsistencyBadge(t.consistency_status)}</div>
          </td>
          <td>${workLinkHtml}</td>
          <td>
            <div class="flex-row">
              ${manualBtns}
              <button class="btn btn-sm" onclick="auditTask(${t.id})">校验</button>
              ${
                t.status !== 'PUBLISHED' && t.status !== 'CANCELLED'
                  ? `<button class="btn btn-sm btn-amber" onclick="openCoverPicker(${t.id})">🎨 ${t.cover_approved ? '已选封面' : '3选1封面'}</button>`
                  : ''
              }
              ${
                t.status !== 'PUBLISHED' && t.status !== 'CANCELLED' && t.status !== 'READY_FOR_MANUAL'
                  ? `<button class="btn btn-sm" onclick="correctAndRetryTask(${t.id}, '${esc(String(t.promo_drama_name || t.drama_name || '').replace(/[《》']/g, ''))}')">✏️ 纠错剧名</button>`
                  : ''
              }
              <button class="btn btn-sm btn-blue" onclick="openHandoff(${t.id})">📱 核对包</button>
              ${
                t.status !== 'PUBLISHED' && t.status !== 'CANCELLED'
                  ? `<button class="btn btn-sm btn-danger" onclick="failTask(${t.id})">取消</button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function renderHistoryWorksTable(allWorksList) {
  if (allWorksList) {
    state.allHistCache = allWorksList;
    const gSel = document.getElementById('localHistGenre');
    if (gSel) {
      const prev = gSel.value || 'ALL';
      const genres = [...new Set(state.allHistCache.map((w) => w.genre || '未分类'))];
      gSel.innerHTML = `<option value="ALL">题材：全部</option>` + genres.map((g) => `<option value="${esc(g)}" ${prev === g ? 'selected' : ''}>${esc(g)}</option>`).join('');
    }
  }
  const list = state.allHistCache || [];
  const f = state.dateFilters.hist;
  const kw = (document.getElementById('localHistSearch')?.value || '').trim().toLowerCase();
  const fType = document.getElementById('localHistType')?.value || 'ALL';
  const fGenre = document.getElementById('localHistGenre')?.value || 'ALL';

  const dayMap = new Map();
  for (const w of list) {
    const dk = String(w.publish_time || '').slice(0, 10);
    if (!dk) continue;
    const prev = dayMap.get(dk) || { count: 0, views: 0 };
    prev.count += 1;
    prev.views += Number(w.views || 0);
    dayMap.set(dk, prev);
  }
  const dayEntries = [...dayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, v]) => ({ date, summary: `${v.count}条 · 共 ${fmtNum(v.views)} 播` }));

  const filtered = list.filter((w) => {
    if (!matchesDateFilter(w.publish_time, f)) return false;
    if (fType === 'organic' && w.is_paid_promo) return false;
    if (fType === 'paid' && !w.is_paid_promo) return false;
    if (fType === 'high' && Number(w.views || 0) < 1000) return false;
    if (fGenre !== 'ALL' && (w.genre || '未分类') !== fGenre) return false;
    if (kw && !`${w.drama_name || ''} ${w.title || ''} ${w.genre || ''} ${w.notes || ''}`.toLowerCase().includes(kw)) return false;
    return true;
  });

  const sumViews = filtered.reduce((s, w) => s + Number(w.views || 0), 0);
  const maxViews = filtered.length ? Math.max(...filtered.map((w) => Number(w.views || 0))) : 0;
  const avgViews = filtered.length ? Math.round(sumViews / filtered.length) : 0;
  const sumLikes = filtered.reduce((s, w) => s + Number(w.likes || 0), 0);
  const sumCmts = filtered.reduce((s, w) => s + Number(w.comments || 0), 0);

  const subHint = document.getElementById('localHistorySubHint');
  if (subHint) {
    subHint.textContent = `${dateModeLabel(f)} · 命中 ${filtered.length} / 全量 ${list.length} 条 · 总播放 ${fmtNum(sumViews)} · 均播 ${fmtNum(avgViews)}`;
  }
  const btn = document.getElementById('btnToggleLocalHistory');
  if (btn) btn.textContent = state.historyExpanded ? '收起明细 ▴' : `展开查询 (${filtered.length}条) ▾`;
  const foldWrap = document.getElementById('localHistoryFoldWrap');
  if (foldWrap) foldWrap.style.display = state.historyExpanded ? '' : 'none';

  renderDateQueryBar(
    'localHistDateBar',
    'hist',
    dayEntries,
    [
      { label: '查询时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '时段总播放', valueHtml: fmtNum(sumViews), accent: true },
      { label: '作品数 / 均播', valueHtml: `${filtered.length}条 · ${fmtNum(avgViews)}` },
      { label: '单条峰值 / 互动', valueHtml: `${fmtNum(maxViews)} <span class="muted">(${sumLikes}赞/${sumCmts}评)</span>` },
    ],
    () => {
      state.historyExpanded = true;
      renderHistoryWorksTable();
    }
  );

  const tbody = document.getElementById('historyWorksBody');
  tbody.innerHTML = filtered.length
    ? filtered
        .map((w) => {
          const typeBadge = w.is_paid_promo
            ? '<span class="badge badge-gray">投流(已剔除)</span>'
            : w.is_duplicate_flagged
              ? '<span class="badge badge-red">重复查重样本</span>'
              : '<span class="badge badge-green">纯自然流</span>';
          const deltaHtml = w.last_views_delta > 0 ? `<span style="color:var(--m-ok);font-weight:700;"> (+${fmtNum(w.last_views_delta)})</span>` : '';
          return `
            <tr>
              <td style="white-space:nowrap;">${esc(w.publish_time)}</td>
              <td style="max-width:240px;">
                <div style="font-weight:600;">${esc(String(w.drama_name || w.title || '').replace(/[《》]/g, ''))}</div>
                <div class="muted">${esc(w.notes || w.title)}</div>
              </td>
              <td><span class="badge badge-blue">${esc(w.genre)}</span></td>
              <td>${fmtDur(w.duration_sec)}</td>
              <td><b>${fmtNum(w.views)}</b>${deltaHtml}</td>
              <td>${fmtNum(w.likes)} / ${fmtNum(w.comments)}</td>
              <td>${w.completion_rate_pct != null ? `${w.completion_rate_pct}%` : '-'} / ${w.retention_5s_pct != null ? `${w.retention_5s_pct}%` : '-'}</td>
              <td>${w.clarity_score ?? '-'} / ${w.title_score ?? '-'}</td>
              <td>
                ${typeBadge}
                <button class="btn btn-sm" style="margin-left:4px;padding:1px 6px;font-size:11px;" onclick="togglePaidFlag(${w.id}, ${w.is_paid_promo ? 0 : 1})">切换</button>
              </td>
              <td>${w.work_url ? `<a class="link-ext" href="${esc(w.work_url)}" target="_blank">↗ 打开</a>` : '-'}</td>
            </tr>
          `;
        })
        .join('')
    : `<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:18px;">${esc(dateModeLabel(f))} 暂无匹配的历史作品</td></tr>`;
}

function renderLearningPanel(lr, history) {
  // Geometric SVG Radial Progress Rings for the 4 Breakthrough Bottlenecks
  const pal = getPal();
  const metersWrap = document.getElementById('bottleneckMeters');
  metersWrap.innerHTML = Object.values(lr.bottleneckScores)
    .map((b) => {
      const pct = Math.max(0, Math.min(100, Number(b.progressPct || 0)));
      const r = 34;
      const circ = 2 * Math.PI * r;
      const offset = circ * (1 - pct / 100);
      const stroke = b.status === 'critical' ? pal.danger : b.status === 'warning' ? pal.warn : pal.ok;
      return `
      <div class="ring-card">
        <svg width="88" height="88" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="var(--m-soft-2)" stroke-width="7"/>
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 44 44)"/>
          <text x="44" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="var(--text-main)">${pct}%</text>
        </svg>
        <div class="ring-title">${esc(b.name)}</div>
        <div class="ring-cur">${esc(b.current)}</div>
        <div class="ring-tgt">目标：${esc(b.target)}</div>
      </div>
    `;
    })
    .join('');

  // Keywords
  document.getElementById('learnedKeywordsWrap').innerHTML = `
    <div style="font-size:12.5px;">
      <b>自动锁定每日搜剧词：</b>
      ${lr.recommendedKeywords.map((k) => `<span class="badge badge-accent" style="margin:2px;">${esc(k)}</span>`).join('')}
    </div>
    <div style="font-size:12.5px;margin-top:6px;">
      <b>自动拉黑避坑题材：</b>
      ${
        lr.blacklistedGenres.length
          ? lr.blacklistedGenres.map((g) => `<span class="badge badge-gray" style="margin:2px;">✕ ${esc(g)}</span>`).join('')
          : '<span class="muted">无</span>'
      }
    </div>
  `;

  // Recommendations (filterable by priority dropdown)
  state.allRecsCache = lr.actionRecommendations || [];
  renderLocalRecommendations();

  // Learning History (filterable by trigger_source & limit, collapsed by default)
  state.allLearnHistoryCache = history || [];
  const srcSel = document.getElementById('localLearnSourceFilter');
  if (srcSel) {
    const prev = srcSel.value || 'ALL';
    const sources = [...new Set(state.allLearnHistoryCache.map((h) => h.trigger_source).filter(Boolean))];
    srcSel.innerHTML = `<option value="ALL">触发源：全部 (${state.allLearnHistoryCache.length})</option>`
      + sources.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    if (sources.includes(prev)) srcSel.value = prev;
  }
  renderLocalLearningHistory();
}

function renderLocalRecommendations() {
  const list = state.allRecsCache || [];
  const pFilter = document.getElementById('localRecPriorityFilter') ? document.getElementById('localRecPriorityFilter').value : 'ALL';
  const filtered = list.filter((r) => pFilter === 'ALL' || r.priority === pFilter);
  const el = document.getElementById('recommendationsList');
  if (!el) return;
  el.innerHTML = filtered.length
    ? filtered
        .map(
          (r) => `
      <div class="rec-item ${r.priority === 'P1' ? 'p1' : ''}">
        <h4><span class="badge ${r.priority === 'P0' ? 'badge-red' : 'badge-blue'}">${r.priority}</span> ${esc(r.title)} <span class="badge badge-gray">${esc(r.tag)}</span></h4>
        <p>${esc(r.detail)}</p>
      </div>
    `
        )
        .join('')
    : '<div class="muted" style="padding:10px;">无匹配优先级的指令</div>';
}

function renderLocalLearningHistory() {
  const list = state.allLearnHistoryCache || [];
  const f = state.dateFilters.learn;
  const src = document.getElementById('localLearnSourceFilter') ? document.getElementById('localLearnSourceFilter').value : 'ALL';
  const limit = Number(document.getElementById('localLearnLimitFilter') ? document.getElementById('localLearnLimitFilter').value : 10);

  const dayMap = new Map();
  for (const h of list) {
    const dk = String(h.created_at || '').slice(0, 10);
    if (!dk) continue;
    dayMap.set(dk, (dayMap.get(dk) || 0) + 1);
  }
  const dayEntries = [...dayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, c]) => ({ date, summary: `${c} 次自学习演进` }));

  const filtered = list.filter((h) => matchesDateFilter(h.created_at, f) && (src === 'ALL' || h.trigger_source === src));
  const shown = filtered.slice(0, limit);

  renderDateQueryBar(
    'localLearnDateBar',
    'learn',
    dayEntries,
    [
      { label: '查询时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '迭代记录数', valueHtml: `${filtered.length} 次`, accent: true },
      { label: '最新均播', valueHtml: filtered[0] ? fmtNum(filtered[0].organic_avg_views) : '-' },
      { label: '最新峰值', valueHtml: filtered[0] ? fmtNum(filtered[0].organic_max_views) : '-' },
    ],
    () => renderLocalLearningHistory()
  );

  const prevEl = document.getElementById('localLearnLogPreview');
  if (prevEl) {
    prevEl.textContent = list.length
      ? `${dateModeLabel(f)} 筛选 ${filtered.length} / 共 ${list.length} 条 · 最新：${list[0].created_at} [${list[0].trigger_source}]`
      : '暂无迭代日志';
  }
  const tbody = document.getElementById('learningHistoryBody');
  if (!tbody) return;
  tbody.innerHTML = shown.length
    ? shown
        .map(
          (h) => `
      <tr>
        <td style="white-space:nowrap;">${esc(h.created_at)}</td>
        <td><span class="badge badge-blue">${esc(h.trigger_source)}</span></td>
        <td>${h.organic_works_analyzed} 条</td>
        <td>均 ${fmtNum(h.organic_avg_views)} / 最高 <b>${fmtNum(h.organic_max_views)}</b></td>
        <td style="font-size:12px;">${esc(h.summary_text)}</td>
      </tr>
    `
        )
        .join('')
    : `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px;">${esc(dateModeLabel(f))} 无匹配学习迭代记录</td></tr>`;
}

function isPlaceholderDramaName(name) {
  const s = String(name || '').replace(/[《》]/g, '').trim();
  if (!s) return true;
  return /^(待手机核对剧名|待核对|未识别|未知|未命名|待补充)/i.test(s);
}

function classifyCandidateAuditState(c) {
  const cleanName = String(c.extracted_drama_name || '').replace(/[《》]/g, '').trim();
  const hasRealName = !isPlaceholderDramaName(cleanName);
  const pv = Number(c.promo_verified || 0);
  const isRejected = c.status === 'rejected';
  const isApproved = !isRejected && (c.status === 'approved' || c.status === 'scheduled' || pv === 2 || pv === -1);
  const isGreen = !isRejected && hasRealName && pv === 2;
  const isUncollected = !isRejected && hasRealName && pv === -1;
  const isUnchecked = !isRejected && hasRealName && pv !== 2 && pv !== -1;
  const isUnnamed = !isRejected && !hasRealName;
  const isPending = !isRejected && !isApproved;
  return { cleanName, hasRealName, pv, isRejected, isApproved, isGreen, isUncollected, isUnchecked, isUnnamed, isPending };
}

function getUncollectedDramasList(candidates) {
  const seen = new Set();
  const list = [];
  for (const c of candidates || []) {
    const st = classifyCandidateAuditState(c);
    if (!st.isUncollected || !st.cleanName) continue;
    const key = st.cleanName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({
      dramaName: st.cleanName,
      genre: c.genre || '',
      likes: Number(c.likes || 0),
      sourceUrl: c.source_url || '',
      author: c.source_author || '',
    });
  }
  return list;
}

let exportUncollectedMode = 'pure';

function renderUncollectedExportModalContent() {
  const items = getUncollectedDramasList(state.allRadarCache || []);
  const badge = document.getElementById('exportUncollectedCountBadge');
  const ta = document.getElementById('exportUncollectedTextarea');
  const btnPure = document.getElementById('btnExportModePure');
  const btnUrl = document.getElementById('btnExportModeWithUrl');
  if (badge) badge.textContent = `共 ${items.length} 部待收藏`;
  if (btnPure && btnUrl) {
    btnPure.className = exportUncollectedMode === 'pure' ? 'btn btn-sm btn-primary' : 'btn btn-sm';
    btnUrl.className = exportUncollectedMode === 'with_url' ? 'btn btn-sm btn-primary' : 'btn btn-sm';
  }
  if (!ta) return;
  if (!items.length) {
    ta.value = '🎉 当前没有未收藏的短剧！所有已审通过且填好剧名的短剧都已核验可挂载（或请先点「🔍 1.审后查可挂载」检测最新已审剧名）。';
    return;
  }
  if (exportUncollectedMode === 'with_url') {
    ta.value = items
      .map((it, idx) => `${idx + 1}. ${it.dramaName}${it.likes ? `（${fmtNum(it.likes)}赞）` : ''}\n   ${it.sourceUrl || '（无原视频链接，直接在快手App搜剧名收藏）'}`)
      .join('\n');
  } else {
    ta.value = items.map((it) => it.dramaName).join('\n');
  }
}

window.openUncollectedExportModal = function openUncollectedExportModal() {
  renderUncollectedExportModalContent();
  openModal('exportUncollectedModal');
};

window.setRadarQuickFilter = function setRadarQuickFilter(val) {
  const sel = document.getElementById('localRadVerifyFilter');
  if (sel) sel.value = val;
  renderRadarAndCatalog();
};

window.saveInlineRadarDramaName = async function saveInlineRadarDramaName(photoId, candId, genre) {
  const inp = document.getElementById(`radInlineName_${candId}`);
  const nm = inp ? String(inp.value || '').replace(/[《》]/g, '').trim() : '';
  if (!nm || isPlaceholderDramaName(nm)) {
    toast('请先输入真实短剧名称（不要留空或占位名）', 'warn');
    if (inp) inp.focus();
    return;
  }
  try {
    if (state.isCloudHosted && !state.pcBackendOnline) {
      toast('手机外网请在前端「短剧运营」页填写保存，或连回本地电脑工作台直接入库', 'warn');
      return;
    }
    await api(`/api/accounts/${state.currentAccountId}/reviews/save`, {
      method: 'POST',
      body: {
        reviews: [{ photoId: String(photoId || ''), decision: 'approved', dramaName: nm, genre: genre || '年代农村亲情' }],
        pushWeb: true,
      },
    });
    toast(`✅ 已保存剧名「${nm}」并审核通过（可点「🔍 1.审后查可挂载」立即检测）`, 'success');
    await loadDashboard();
  } catch (err) {
    toast(`保存剧名失败：${err.message}`, 'error');
  }
};

function renderRadarAndCatalog(candidates, catalog) {
  if (candidates) {
    state.allRadarCache = candidates;
    const gSel = document.getElementById('localRadGenreFilter');
    if (gSel) {
      const prev = gSel.value || 'ALL';
      const genres = [...new Set(candidates.map((c) => c.genre || '未分类'))];
      gSel.innerHTML = `<option value="ALL">题材：全部</option>` + genres.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
      if (genres.includes(prev)) gSel.value = prev;
    }
  }
  if (catalog) state.allCatalogCache = catalog;

  const rList = state.allRadarCache || [];
  const rf = state.dateFilters.radar;
  const kw = (document.getElementById('localRadSearch') ? document.getElementById('localRadSearch').value.trim().toLowerCase() : '');
  const fVer = document.getElementById('localRadVerifyFilter') ? document.getElementById('localRadVerifyFilter').value : 'ALL';
  const fGen = document.getElementById('localRadGenreFilter') ? document.getElementById('localRadGenreFilter').value : 'ALL';

  const rDayMap = new Map();
  for (const c of rList) {
    const dk = String(c.published_at || c.discovered_at || '').slice(0, 10);
    if (!dk) continue;
    const prev = rDayMap.get(dk) || { count: 0, maxLikes: 0 };
    prev.count += 1;
    prev.maxLikes = Math.max(prev.maxLikes, Number(c.likes || 0));
    rDayMap.set(dk, prev);
  }
  const rDayEntries = [...rDayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, v]) => ({ date, summary: `${v.count}条 · 最高 ${fmtNum(v.maxLikes)}赞` }));

  // Update export button count across ALL uncollected dramas (deduplicated)
  const totalUncollected = getUncollectedDramasList(rList).length;
  const expBtn = document.getElementById('btnExportUncollectedDramas');
  if (expBtn) {
    expBtn.textContent = `📋 导出未收藏剧名 (${totalUncollected})`;
  }

  // Date-scoped candidates for quick-filter pill counts
  const dateScopedRad = rList.filter((c) => {
    const dk = String(c.published_at || c.discovered_at || '').slice(0, 10);
    return matchesDateFilter(dk, rf);
  });
  const cnts = { ALL: dateScopedRad.length, unnamed: 0, unchecked: 0, uncollected: 0, green: 0, pending: 0, rejected: 0 };
  for (const c of dateScopedRad) {
    const st = classifyCandidateAuditState(c);
    if (st.isUnnamed) cnts.unnamed += 1;
    if (st.isUnchecked) cnts.unchecked += 1;
    if (st.isUncollected) cnts.uncollected += 1;
    if (st.isGreen) cnts.green += 1;
    if (st.isPending) cnts.pending += 1;
    if (st.isRejected) cnts.rejected += 1;
  }
  const pillBox = document.getElementById('localRadStatusPills');
  if (pillBox) {
    const pills = [
      { v: 'ALL', label: `全部 (${cnts.ALL})` },
      { v: 'unnamed', label: `✏️ 未填剧名 (${cnts.unnamed})` },
      { v: 'unchecked', label: `⏳ 未检查挂载 (${cnts.unchecked})` },
      { v: 'uncollected', label: `🟠 未收藏待添加 (${cnts.uncollected})` },
      { v: 'green', label: `🟢 可直接挂载 (${cnts.green})` },
      { v: 'pending', label: `🆕 未审核 (${cnts.pending})` },
      { v: 'rejected', label: `❌ 已淘汰 (${cnts.rejected})` },
    ];
    pillBox.innerHTML = pills
      .map((p) => {
        const active = fVer === p.v || (fVer === 'missing' && p.v === 'uncollected');
        const style = active
          ? 'background:#1e3a5f;color:#fff;border:1px solid #1e3a5f;font-weight:700;'
          : (p.v === 'uncollected' && cnts.uncollected > 0
              ? 'background:#fff7ed;color:#c2410c;border:1px solid #fdba74;font-weight:600;'
              : p.v === 'unnamed' && cnts.unnamed > 0
              ? 'background:#fefce8;color:#a16207;border:1px solid #fde047;font-weight:600;'
              : '');
        return `<button type="button" class="btn btn-sm" style="${style}" onclick="setRadarQuickFilter('${p.v}')">${p.label}</button>`;
      })
      .join('');
  }

  const filteredRad = dateScopedRad.filter((c) => {
    const st = classifyCandidateAuditState(c);
    if (fVer === 'unnamed' && !st.isUnnamed) return false;
    if (fVer === 'unchecked' && !st.isUnchecked) return false;
    if ((fVer === 'uncollected' || fVer === 'missing') && !st.isUncollected) return false;
    if (fVer === 'green' && !st.isGreen) return false;
    if (fVer === 'pending' && !st.isPending) return false;
    if ((fVer === 'approved' || fVer === 'verified') && !st.isApproved) return false;
    if (fVer === 'rejected' && !st.isRejected) return false;
    if (fGen !== 'ALL' && (c.genre || '未分类') !== fGen) return false;
    if (kw) {
      const hay = `${c.extracted_drama_name || ''} ${c.raw_title || ''} ${c.source_author || ''}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const radGreen = filteredRad.filter((c) => classifyCandidateAuditState(c).isGreen).length;
  const radUncol = filteredRad.filter((c) => classifyCandidateAuditState(c).isUncollected).length;
  const radUnnamed = filteredRad.filter((c) => classifyCandidateAuditState(c).isUnnamed).length;
  const radMaxL = filteredRad.length ? Math.max(...filteredRad.map((c) => Number(c.likes || 0))) : 0;
  renderDateQueryBar(
    'localRadDateBar',
    'radar',
    rDayEntries,
    [
      { label: '视频发布时段', valueHtml: esc(dateModeLabel(rf)) },
      { label: '当前命中', valueHtml: `${filteredRad.length} 条`, accent: true },
      { label: '可挂载 / 未收藏 / 未填名', valueHtml: `<span style="color:#15803d;">${radGreen}</span> / <span style="color:#c2410c;">${radUncol}</span> / <span style="color:#a16207;">${radUnnamed}</span>` },
      { label: '最高点赞', valueHtml: `${fmtNum(radMaxL)} 赞` },
    ],
    () => renderRadarAndCatalog()
  );

  const rBody = document.getElementById('radarTableBody');
  if (!filteredRad.length) {
    rBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:20px;">${esc(dateModeLabel(rf))} 暂无符合筛选条件的爆款候选</td></tr>`;
  } else {
    rBody.innerHTML = filteredRad
      .map((c) => {
        const st = classifyCandidateAuditState(c);
        const statusBadges = [];
        if (st.isRejected) {
          statusBadges.push(`<span class="badge badge-gray">❌ 已淘汰</span>`);
        } else if (st.isUnnamed) {
          statusBadges.push(`<span class="badge badge-amber">✏️ 未填剧名 · 待核对</span>`);
          if (st.isPending) statusBadges.push(`<span class="badge badge-gray" style="margin-left:4px;">🆕 未审核</span>`);
        } else if (st.isGreen) {
          statusBadges.push(`<span class="badge badge-green">🟢 已审通过 · 可直接挂载</span>`);
        } else if (st.isUncollected) {
          statusBadges.push(`<span class="badge badge-amber" style="background:#fff7ed;color:#c2410c;border:1px solid #fdba74;">🟠 未收藏 · 待手机收藏</span>`);
        } else if (st.isUnchecked) {
          statusBadges.push(`<span class="badge badge-blue">⏳ 已填名 · 未检查挂载</span>`);
          if (st.isPending) statusBadges.push(`<span class="badge badge-gray" style="margin-left:4px;">🆕 未审核</span>`);
        } else {
          statusBadges.push(`<span class="badge badge-gray">🆕 待审片核验</span>`);
        }
        if (c.source_author === '我的快手收藏') {
          statusBadges.push(`<span class="badge badge-accent" style="margin-left:4px;">⭐ 收藏夹</span>`);
        }
        return `
        <tr>
          <td style="max-width:280px;">
            <div style="font-weight:700;">${
              st.hasRealName
                ? esc(st.cleanName)
                : `<span style="color:#b45309;">✏️ 未填剧名</span> <span class="muted">(${esc(c.source_author || '快手作者')})</span>`
            } ${c.duplicate_warning ? '<span class="badge badge-red">⚠️ 历史发过防重</span>' : ''}</div>
            <div class="muted">${esc(c.raw_title)} ${
              c.source_url ? `<a class="link-ext" href="${esc(c.source_url)}" target="_blank">↗ 打开原视频</a>` : ''
            }</div>
            ${
              st.isUnnamed
                ? `<div class="flex-row" style="margin-top:6px;gap:4px;">
                    <input id="radInlineName_${c.id}" type="text" placeholder="输入真实剧名(无《》)..." style="flex:1;min-width:130px;padding:4px 8px;border:1px solid #f59e0b;border-radius:6px;font-size:12px;" />
                    <button class="btn btn-sm btn-green" onclick="saveInlineRadarDramaName('${esc(c.source_photo_id || '')}',${c.id},'${esc(c.genre || '')}')">✅ 保存剧名</button>
                   </div>`
                : ''
            }
          </td>
          <td><span class="badge badge-blue">${esc(c.genre)}</span></td>
          <td><b>${fmtNum(c.likes)} 赞</b><div class="muted">${esc(String(c.published_at || '').slice(5, 16))} (${c.age_days}天)</div></td>
          <td><span class="badge ${c.match_score >= 70 ? 'badge-accent' : 'badge-gray'}">${c.match_score} 分</span></td>
          <td>
            <div>${statusBadges.join('')}</div>
            <div class="muted" style="max-width:230px;margin-top:3px;">${esc(c.promo_verify_note)}</div>
          </td>
          <td>
            <div class="flex-row" style="flex-wrap:wrap;gap:4px;">
              ${
                c.source_url
                  ? `<a class="btn btn-sm btn-blue" href="${esc(c.source_url)}" target="_blank" rel="noopener">↗ 看原视频</a>`
                  : ''
              }
              ${
                c.status !== 'approved'
                  ? `<button class="btn btn-sm btn-green" onclick="setRadarCandidateStatus(${c.id},'approved','${esc(st.cleanName || '')}')">✅ 通过可发</button>`
                  : `<button class="btn btn-sm btn-primary" onclick="sendCandidateToStudio('${esc(st.cleanName)}','${esc(c.genre)}')">送去剪辑 →</button>`
              }
              ${
                c.status !== 'rejected'
                  ? `<button class="btn btn-sm btn-danger" onclick="setRadarCandidateStatus(${c.id},'rejected','${esc(st.cleanName || '')}')">❌ 淘汰不再发</button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
      })
      .join('');
  }

  const catList = state.allCatalogCache || [];
  const cf = state.dateFilters.catalog;
  const fCatStatus = document.getElementById('localCatStatusFilter') ? document.getElementById('localCatStatusFilter').value : 'ALL';

  const cDayMap = new Map();
  for (const item of catList) {
    const dk = String(item.verified_at || item.created_at || '').slice(0, 10);
    if (!dk) continue;
    cDayMap.set(dk, (cDayMap.get(dk) || 0) + 1);
  }
  const cDayEntries = [...cDayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, cnt]) => ({ date, summary: `${cnt} 部核验入库` }));

  const filteredCat = catList.filter(
    (item) => matchesDateFilter(item.verified_at || item.created_at, cf) && (fCatStatus === 'ALL' || item.status === fCatStatus)
  );
  const activeCatCnt = filteredCat.filter((i) => i.status === 'active').length;

  renderDateQueryBar(
    'localCatDateBar',
    'catalog',
    cDayEntries,
    [
      { label: '入库核验时段', valueHtml: esc(dateModeLabel(cf)) },
      { label: '在架可挂 / 总数', valueHtml: `${activeCatCnt} / ${filteredCat.length}`, accent: true },
      { label: '核心高爆题材', valueHtml: `${filteredCat.filter((i) => ['现实底层逆袭', '年代农村亲情'].includes(i.genre)).length} 部` },
      { label: '最近核验', valueHtml: filteredCat[0] ? esc(String(filteredCat[0].verified_at || '').slice(5, 16)) : '-' },
    ],
    () => renderRadarAndCatalog()
  );

  const cBody = document.getElementById('catalogTableBody');
  if (!filteredCat.length) {
    cBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:18px;">${esc(dateModeLabel(cf))} 暂无匹配的可推广剧目</td></tr>`;
  } else {
    cBody.innerHTML = filteredCat
      .map((item) => {
        let aliases = [];
        try {
          aliases = JSON.parse(item.aliases_json || '[]');
        } catch {}
        return `
          <tr>
            <td><b>${esc(String(item.drama_name || '').replace(/[《》]/g, ''))}</b><div class="muted">${esc(String(item.verified_at || '').slice(0, 16))}</div></td>
            <td><span class="badge badge-blue">${esc(item.genre)}</span></td>
            <td class="muted">${esc(aliases.join('、') || '-')}</td>
            <td class="muted">${esc(item.platform_channel)}</td>
            <td><span class="badge ${item.status === 'active' ? 'badge-green' : 'badge-red'}">${
              item.status === 'active' ? '在架可推广' : item.status
            }</span></td>
            <td>
              <div class="flex-row">
                <button class="btn btn-sm" onclick="toggleCatalogStatus(${item.id}, '${item.status === 'active' ? 'expired' : 'active'}')">${
                  item.status === 'active' ? '标为下架' : '恢复在架'
                }</button>
                <button class="btn btn-sm btn-primary" onclick="sendCandidateToStudio('${esc(item.drama_name)}','${esc(item.genre)}')">去剪辑</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }
}

function renderStudioSelectors(catalog, rawFiles, slots) {
  const dramaSel = document.getElementById('studioDramaSelect');
  const prevDrama = dramaSel.value;
  const activeCatalog = catalog.filter((c) => c.status === 'active');
  dramaSel.innerHTML = activeCatalog.length
    ? activeCatalog.map((c) => `<option value="${esc(c.drama_name)}" data-genre="${esc(c.genre)}">${esc(c.drama_name)}(${esc(c.genre)} · 可推广✅)</option>`).join('')
    : '<option value="">请先在「爆款雷达 & 可推广库」录入在架可推广短剧</option>';
  if (prevDrama && activeCatalog.some((c) => c.drama_name === prevDrama)) {
    dramaSel.value = prevDrama;
  }

  const rawSel = document.getElementById('studioRawSelect');
  const prevRaw = rawSel.value;
  rawSel.innerHTML = rawFiles.length
    ? rawFiles.map((f) => `<option value="${esc(f.fullPath)}">${esc(f.filename)} (${f.sizeMb} MB)</option>`).join('')
    : '<option value="">暂无原片，请右侧上传或将MP4放入 workspace_media/raw_dramas</option>';
  if (prevRaw && rawFiles.some((f) => f.fullPath === prevRaw)) {
    rawSel.value = prevRaw;
  }

  const slotSel = document.getElementById('taskSlotSelect');
  slotSel.innerHTML = slots
    .map(
      (s) =>
        `<option value="${esc(s.time)}" data-type="${esc(s.slot_type)}">${esc(s.label)} (${s.time.slice(11, 16)})${
          s.occupied ? ' [已占]' : ''
        }</option>`
    )
    .join('');

  const schedInput = document.getElementById('taskScheduledTime');
  if (!schedInput.value && slots.length) {
    const firstFree = slots.find((s) => !s.occupied) || slots[0];
    schedInput.value = firstFree.time;
  }
}

function renderSchedulerView(slots, snaps, acc) {
  document.getElementById('todaySlotsGrid').innerHTML = slots
    .map(
      (s) => `
      <div class="slot-card ${s.mandatory ? 'mandatory' : ''} ${s.occupied ? 'occupied' : ''}">
        <div class="flex-row" style="justify-content:space-between;">
          <b>${esc(s.label)}</b>
          <span class="badge ${s.mandatory ? 'badge-accent' : 'badge-blue'}">${s.mandatory ? '必发锁定' : '自学习推荐'}</span>
        </div>
        <div style="font-size:18px;font-weight:800;">${esc(s.time)}</div>
        <div class="muted">${
          s.occupied
            ? `已排期：#${s.occupiedBy.id}${esc(s.occupiedBy.drama_name)}(${s.occupiedBy.status})`
            : '空闲档位 · 满足 ≥ 2小时硬间隔'
        }</div>
      </div>
    `
    )
    .join('');

  state.allVelSnapsCache = snaps || [];
  renderLocalVelSnaps();
  // Fill config inputs
  const mSlots = acc.mandatory_slots || ['11:00', '22:30'];
  document.getElementById('cfgDailyCount').value = acc.daily_target_count;
  document.getElementById('cfgMinInterval').value = acc.min_interval_minutes;
  document.getElementById('cfgMand1').value = mSlots[0] || '11:00';
  document.getElementById('cfgMand2').value = mSlots[1] || '22:30';
  document.getElementById('cfgOptSlot').value = acc.optional_slot || '19:00';
  document.getElementById('cfgCalmChecks').value = acc.velocity_calm_checks;
  document.getElementById('cfgPauseGain').value = acc.velocity_pause_gain_30m;
  document.getElementById('cfgResumeGain').value = acc.velocity_resume_gain_30m;
}

function renderLocalVelSnaps() {
  const snaps = state.allVelSnapsCache || [];
  const f = state.dateFilters.vel;
  const fDec = document.getElementById('localVelDecisionFilter') ? document.getElementById('localVelDecisionFilter').value : 'ALL';

  const vDayMap = new Map();
  for (const s of snaps) {
    const dk = String(s.recorded_at || '').slice(0, 10);
    if (!dk) continue;
    vDayMap.set(dk, (vDayMap.get(dk) || 0) + 1);
  }
  const vDayEntries = [...vDayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, cnt]) => ({ date, summary: `${cnt} 次流速采样` }));

  const rev = [...snaps].reverse().filter((s) => matchesDateFilter(s.recorded_at, f) && (fDec === 'ALL' || s.status_decision === fDec));
  const maxVph = rev.length ? Math.max(...rev.map((s) => Number(s.views_per_hour || 0))) : 0;
  const pauseCnt = rev.filter((s) => s.status_decision === 'SURGING_PAUSE').length;
  renderDateQueryBar(
    'localVelDateBar',
    'vel',
    vDayEntries,
    [
      { label: '采样时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '采样次数', valueHtml: `${rev.length} 次` },
      { label: '峰值流速(/时)', valueHtml: fmtNum(maxVph), accent: true },
      { label: '触发避让次数', valueHtml: `${pauseCnt} 次` },
    ],
    () => renderLocalVelSnaps()
  );

  const sBody = document.getElementById('velocitySnapshotsBody');
  if (!sBody) return;
  sBody.innerHTML = rev.length
    ? rev
        .slice(0, 40)
        .map(
          (s) => `
      <tr>
        <td style="white-space:nowrap;">${esc(s.recorded_at)}</td>
        <td>${esc(s.work_title)}</td>
        <td><b>${fmtNum(s.views)}</b></td>
        <td>+${fmtNum(s.delta_views)} / ${s.delta_minutes}分</td>
        <td><b>${fmtNum(s.views_per_hour)}</b></td>
        <td><span class="badge ${
          s.status_decision === 'SURGING_PAUSE' ? 'badge-amber' : s.status_decision === 'CALM_ALLOW' ? 'badge-green' : 'badge-gray'
        }">${s.status_decision === 'SURGING_PAUSE' ? '🟠 爬坡避让' : s.status_decision === 'CALM_ALLOW' ? '🟢 平稳放行' : '基线'}</span></td>
      </tr>
    `
        )
        .join('')
    : `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:12px;">${esc(dateModeLabel(f))} 无匹配采样记录</td></tr>`;
}

function renderLocalSysLogs() {
  const logs = state.allSysLogsCache || [];
  const f = state.dateFilters.logs;
  const fCat = document.getElementById('localLogCatFilter') ? document.getElementById('localLogCatFilter').value : 'ALL';
  const fLvl = document.getElementById('localLogLvlFilter') ? document.getElementById('localLogLvlFilter').value : 'ALL';
  const limit = Number(document.getElementById('localLogLimitFilter') ? document.getElementById('localLogLimitFilter').value : 20);

  const lDayMap = new Map();
  for (const l of logs) {
    const dk = String(l.created_at || '').slice(0, 10);
    if (!dk) continue;
    lDayMap.set(dk, (lDayMap.get(dk) || 0) + 1);
  }
  const lDayEntries = [...lDayMap.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([date, cnt]) => ({ date, summary: `${cnt} 条日志` }));

  const filtered = logs.filter(
    (l) => matchesDateFilter(l.created_at, f) && (fCat === 'ALL' || l.category === fCat) && (fLvl === 'ALL' || l.level === fLvl)
  );
  renderDateQueryBar(
    'localLogsDateBar',
    'logs',
    lDayEntries,
    [
      { label: '日志时段', valueHtml: esc(dateModeLabel(f)) },
      { label: '匹配日志数', valueHtml: `${filtered.length} 条`, accent: true },
      { label: '警告数', valueHtml: `${filtered.filter((l) => l.level === 'warn').length} 条` },
      { label: '错误数', valueHtml: `${filtered.filter((l) => l.level === 'error').length} 条` },
    ],
    () => renderLocalSysLogs()
  );

  const shown = filtered.slice(0, limit);
  const prevEl = document.getElementById('localSysLogsPreview');
  if (prevEl) {
    prevEl.textContent = logs.length
      ? `${dateModeLabel(f)} 筛选 ${filtered.length} / 共 ${logs.length} 条 · 最新：${logs[0].created_at} [${logs[0].category}] ${String(logs[0].message || '').slice(0, 48)}`
      : '暂无系统日志';
  }
  const tbody = document.getElementById('logsTableBody');
  if (!tbody) return;
  tbody.innerHTML = shown.length
    ? shown
        .map(
          (l) => `
      <tr>
        <td style="white-space:nowrap;">${esc(l.created_at)}</td>
        <td><span class="badge badge-gray">${esc(l.category)}</span></td>
        <td><span class="badge ${l.level === 'warn' ? 'badge-amber' : l.level === 'error' ? 'badge-red' : 'badge-blue'}">${esc(l.level)}</span></td>
        <td>${esc(l.message)}</td>
      </tr>
    `
        )
        .join('')
    : `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:12px;">${esc(dateModeLabel(f))} 无匹配日志</td></tr>`;
}

function renderAccountsAndLogs(accounts, logs) {
  document.getElementById('accountsListBody').innerHTML = accounts
    .map((a) => {
      let ms = ['11:00', '22:30'];
      try {
        ms = JSON.parse(a.mandatory_slots_json || '["11:00","22:30"]');
      } catch {}
      const loginState = a.creator_login_state || 'UNKNOWN';
      const isBound = Boolean(a.uid && String(a.uid).trim());
      const loginBadge = isBound
        ? '<span class="badge badge-green">🟢 已永久绑定 · 自动保活</span>'
        : '<span class="badge badge-amber">⏳ 待首次扫码绑定</span>';
      return `
        <tr>
          <td>
            <b>${esc(a.nickname)}</b>
            <div class="muted" style="font-size:11px;">独立沙箱 <code>${esc(a.account_key || '')}</code></div>
          </td>
          <td>${a.uid || '-'} ${a.profile_url ? `<a class="link-ext" href="${esc(a.profile_url)}" target="_blank">↗ 主页</a>` : ''}</td>
          <td><b>${fmtNum(a.followers)}</b></td>
          <td>${
            a.can_promote_drama
              ? '<span class="badge badge-green">已开通短剧推广</span>'
              : `<span class="badge badge-amber">起号期(&lt;1000粉)</span> <button class="btn btn-sm btn-green" onclick="enablePromoForAccount(${a.id})">破千粉开启推广</button>`
          }</td>
          <td>${loginBadge}</td>
          <td>${ms.join(' / ')} + ${esc(a.optional_slot)}</td>
          <td class="muted">${esc(a.last_synced_at || '未同步')}</td>
          <td style="white-space:nowrap;">
            ${
              isBound
                ? `<button class="btn btn-sm" onclick="keepAliveAccountNow(${a.id})">🔄 无感保活</button>
                   <button class="btn btn-sm btn-green" onclick="publishSingleAccountDue(${a.id})">⚡ 静默发</button>`
                : `<button class="btn btn-sm" onclick="loginAccountSandbox(${a.id})">🔑 1.首次扫码</button>
                   <button class="btn btn-sm btn-primary" onclick="bindAccountPermanent(${a.id})">🔗 2.永久绑定</button>`
            }
            <button class="btn btn-sm btn-blue" onclick="switchToAccount(${a.id})">查看</button>
          </td>
        </tr>
      `;
    })
    .join('');

  state.allSysLogsCache = logs || [];
  const catSel = document.getElementById('localLogCatFilter');
  if (catSel) {
    const prev = catSel.value || 'ALL';
    const cats = [...new Set(state.allSysLogsCache.map((l) => l.category).filter(Boolean))];
    catSel.innerHTML = `<option value="ALL">模块：全部</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    if (cats.includes(prev)) catSel.value = prev;
  }
  renderLocalSysLogs();
}

// ==========================================
// Interactive Actions
// ==========================================
window.keepAliveAccountNow = async function keepAliveAccountNow(accId) {
  try {
    toast(`正在为账号 #${accId} 执行全域无感保活与 Cookie 续期（无需扫码）...`, 'info');
    const res = await api(`/api/accounts/${accId}/browser/keepalive`, { method: 'POST' });
    toast(res.message || '✅ 保活完成', 'success');
    await loadDashboard();
  } catch (e) {
    toast(`保活提醒：${e.message}`, 'warn');
  }
};

window.bindAccountPermanent = async function bindAccountPermanent(accId) {
  try {
    toast(`正在为账号 #${accId} 执行一次性永久绑定并备份持久化 Cookie（约 8 秒）...`, 'info');
    const res = await api(`/api/accounts/${accId}/browser/bind-now`, { method: 'POST' });
    toast(res.message || '✅ 永久绑定完成', 'success');
    await loadDashboard();
  } catch (e) {
    toast(`永久绑定失败：${e.message}`, 'error');
  }
};

let currentCoverPickerTaskId = null;

function renderCoverPickerCards(task) {
  const grid = document.getElementById('coverPickerGrid');
  const titleEl = document.getElementById('coverPickerTitle');
  const stEl = document.getElementById('coverPickerStatus');
  if (!grid || !task) return;
  if (titleEl) titleEl.textContent = `🎨 任务 #${task.id}「${String(task.drama_name || '').replace(/[《》]/g, '')}」· 3张正能量主体凸显封面三选一`;
  let covers = [];
  if (Array.isArray(task.cover_candidates) && task.cover_candidates.length) {
    covers = task.cover_candidates;
  } else if (task.cover_candidates_json) {
    try { covers = JSON.parse(task.cover_candidates_json || '[]'); } catch {}
  }
  if (!covers.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;border:1px dashed #cbd5e1;border-radius:10px;color:#64748b;">
      当前任务尚未生成 3 张正能量备选封面，请点击右上角 <b>「🔄 重新生成3张封面」</b>（约 5 秒完成）！
    </div>`;
    if (stEl) stEl.textContent = '';
    return;
  }
  const useCloudImg = state.isCloudHosted && !state.pcBackendOnline;
  const selIdx = Number(task.selected_cover_index || 0);
  grid.innerHTML = covers
    .map((c, idx) => {
      const imgUrl = useCloudImg
        ? (c.webUrl || `./kuaishou-studio/covers/${c.filename || ''}`)
        : (c.localUrl || `/api/media/covers/${c.filename || ''}`);
      const isSelected = task.cover_approved && selIdx === idx;
      return `
        <div style="border:${isSelected ? '2px solid #16a34a' : '1px solid #e2e8f0'};border-radius:10px;padding:10px;background:#fff;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <b style="font-size:12.5px;">${esc(c.styleLabel || `封面 ${c.code || idx + 1}`)}</b>
            ${isSelected ? '<span class="badge badge-green">已选定</span>' : ''}
          </div>
          <div style="width:100%;aspect-ratio:9/16;max-height:320px;overflow:hidden;border-radius:8px;background:#0f172a;display:flex;align-items:center;justify-content:center;">
            <img src="${esc(imgUrl)}?t=${Date.now()}" alt="封面预览" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div class="muted" style="font-size:11.5px;">主标：${esc(c.headline || '-')}</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button class="btn btn-sm" onclick="selectTaskCoverChoice(${task.id}, ${idx}, false)">✅ 仅选定此封面</button>
            <button class="btn btn-sm btn-primary" onclick="selectTaskCoverChoice(${task.id}, ${idx}, true)">🚀 选定此封面并立即发布</button>
          </div>
        </div>
      `;
    })
    .join('');
  if (stEl) stEl.textContent = task.cover_approved ? `✅ 当前已审核锁定封面 ${['A', 'B', 'C'][selIdx] || selIdx + 1}` : '请选择最满意的一张正能量主角凸显封面，点击即可锁定或直接静默发布';
}

window.openCoverPicker = async function openCoverPicker(taskId) {
  currentCoverPickerTaskId = taskId;
  const tasks = (state.dashboard && state.dashboard.tasks) || [];
  let task = tasks.find((x) => Number(x.id) === Number(taskId));
  if (!task) {
    toast('未找到该排期任务', 'warn');
    return;
  }
  openModal('coverPickerModal');
  renderCoverPickerCards(task);
  const hasCovers = (Array.isArray(task.cover_candidates) && task.cover_candidates.length > 0) ||
    (task.cover_candidates_json && task.cover_candidates_json !== '[]');
  if (!hasCovers && (!state.isCloudHosted || state.pcBackendOnline)) {
    await regenCoversForCurrentTask();
  }
};

async function regenCoversForCurrentTask() {
  if (!currentCoverPickerTaskId) return;
  const btn = document.getElementById('btnRegenThreeCovers');
  const stEl = document.getElementById('coverPickerStatus');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ 生成3张封面中...'; }
  if (stEl) stEl.textContent = '⏳ 正在优选 3 个高亮主角关键帧并合成正能量无遮挡封面...';
  try {
    const res = await api(`/api/accounts/${state.currentAccountId}/tasks/${currentCoverPickerTaskId}/generate-covers`, {
      method: 'POST',
      body: { pushWeb: true },
    });
    toast('🎨 已生成 3 张正能量主角凸显备选封面！', 'success');
    await loadDashboard();
    const updatedTask = ((state.dashboard && state.dashboard.tasks) || []).find((x) => Number(x.id) === Number(currentCoverPickerTaskId));
    if (updatedTask) renderCoverPickerCards(updatedTask);
  } catch (e) {
    if (stEl) stEl.textContent = `⚠️ 生成失败：${e.message}`;
    toast(e.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔄 重新生成3张封面'; }
  }
}

window.selectTaskCoverChoice = async function selectTaskCoverChoice(taskId, coverIndex, publishNow) {
  const stEl = document.getElementById('coverPickerStatus');
  if (stEl) stEl.textContent = publishNow ? '⏳ 正在锁定所选封面并静默发布到快手...' : '⏳ 正在锁定所选封面...';
  try {
    if (state.isCloudHosted && !state.pcBackendOnline) {
      await sendMobileCloudCommand({
        selectCoverCmd: {
          requestedAt: new Date().toISOString(),
          accountId: state.currentAccountId,
          taskId,
          coverIndex,
          publishNow: Boolean(publishNow),
        },
      });
      const msg = publishNow
        ? `☁️ 已选定封面 ${['A', 'B', 'C'][coverIndex]} 并下发立即发布指令！电脑 30 秒内用该封面静默发出`
        : `☁️ 已选定封面 ${['A', 'B', 'C'][coverIndex]}！电脑 30 秒内自动同步锁定`;
      if (stEl) stEl.textContent = msg;
      toast(msg, 'success');
      return;
    }
    const res = await api(`/api/accounts/${state.currentAccountId}/tasks/${taskId}/select-cover`, {
      method: 'POST',
      body: { coverIndex, publishNow: Boolean(publishNow), pushWeb: true },
    });
    if (stEl) stEl.textContent = res.message || '✅ 封面已锁定';
    toast(res.message || '✅ 封面已锁定', res.published || !publishNow ? 'success' : 'warn');
    await loadDashboard();
    const updatedTask = ((state.dashboard && state.dashboard.tasks) || []).find((x) => Number(x.id) === Number(taskId));
    if (updatedTask) renderCoverPickerCards(updatedTask);
  } catch (e) {
    if (stEl) stEl.textContent = `⚠️ 操作失败：${e.message}`;
    toast(e.message, 'error');
  }
};

window.auditTask = async function auditTask(taskId) {
  try {
    const res = await api(`/api/tasks/${taskId}/audit`, { method: 'POST' });
    toast(`任务 #${taskId} 一致性校验结果：${res.audit.status}`, res.audit.report.passed ? 'success' : 'warn');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.recycleFailedTask = async function recycleFailedTask(taskId) {
  try {
    if (state.isCloudHosted && !state.pcBackendOnline) {
      await probeLocalPcBackend();
    }
    if (state.isCloudHosted && !state.pcBackendOnline) {
      toast('请在电脑端工作台一键立即重排，或等待 20 分钟后系统自动按最佳分重新纳入候选池', 'warn');
      return;
    }
    await api(`/api/tasks/${taskId}/recycle`, { method: 'POST', body: {} });
    toast(`♻️ 任务 #${taskId} 已立即回流下轮候选池，将按最佳分择优发布！`, 'success');
    await loadDashboard();
  } catch (e) {
    toast(`回流失败：${e.message}`, 'error');
  }
};

window.failTask = async function failTask(taskId) {
  const reason = prompt('请输入取消或发布失败的原因（留空默认取消排期）：', '人工取消排期');
  if (reason === null) return;
  try {
    await api(`/api/tasks/${taskId}/mark-failed`, {
      method: 'POST',
      body: { cancel: reason.includes('取消'), failure_reason: reason },
    });
    toast('已更新任务状态', 'info');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.openHandoff = async function openHandoff(taskId) {
  try {
    const res = await api(`/api/tasks/${taskId}/mobile-handoff`);
    const t = res.task;
    let report = { checks: [] };
    try {
      report = JSON.parse(t.consistency_report_json || '{}');
    } catch {}

    const checksHtml = (report.checks || [])
      .map(
        (c) =>
          `<div style="font-size:12.5px;margin-bottom:4px;">${c.ok ? '✅' : '❌'} <b>${esc(c.label)}</b>：${esc(c.detail)}</div>`
      )
      .join('');

    document.getElementById('handoffModalBody').innerHTML = `
      <div class="mount-highlight-box">
        <div style="font-size:12px;font-weight:700;color:#9a3412;">⚠️ 手机发布页「添加通栏 → 短剧推广」唯一必须挂载的剧名：</div>
        <div class="big-drama">${esc(t.promo_drama_name)}</div>
        <div class="muted">视频与通栏必须 100% 一致，账号：<b>${esc(t.account_nickname)}</b></div>
      </div>

      <div class="grid-2" style="align-items:center;margin-bottom:12px;">
        <div style="text-align:center;">
          <img src="${res.qrDataUrl}" alt="手机扫码传片二维码" style="width:190px;border:1px solid #e2e8f0;border-radius:10px;padding:6px;" />
          <div class="muted" style="margin-top:4px;">手机连同一 Wi-Fi 扫码下载高画质成片与文案</div>
          <div style="margin-top:6px;">
            ${res.videoDownloadUrl ? `<a class="btn btn-sm btn-blue" href="${res.videoDownloadUrl}">⬇ 电脑下载成片</a>` : '<span class="badge badge-amber">尚未切片生成成片</span>'}
            <a class="btn btn-sm" href="${res.mobilePageUrl}" target="_blank">↗ 打开手机页预览</a>
          </div>
        </div>
        <div>
          <div style="font-weight:700;margin-bottom:6px;">三重一致性校验明细：</div>
          ${checksHtml || '<div class="muted">暂无校验记录</div>'}
          <div style="margin-top:10px;font-weight:700;">一键复制破万文案：</div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;font-size:12px;margin:4px 0;">${esc(t.work_title)}</div>
          <button class="btn btn-sm" onclick="copyText(${JSON.stringify(t.work_title)})">📋 复制发布标题</button>
          <button class="btn btn-sm" onclick="copyText(${JSON.stringify(t.pinned_comment)})">📋 复制开播置顶评论</button>
        </div>
      </div>

      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:12px;">
        <div style="font-weight:700;margin-bottom:8px;">发布完成后回填确认（立刻启动每15分钟流速防打断监控）：</div>
        <div class="form-grid-2" style="margin-bottom:8px;">
          <div class="field"><label>发布后快手作品链接（可选，供查阅台直达）</label><input id="confirmWorkUrl" placeholder="https://www.kuaishou.com/short-video/..." value="${esc(t.published_work_url || '')}" /></div>
          <div class="field"><label>作品 photoId（可选）</label><input id="confirmPhotoId" placeholder="如 3x4ijbhuvskumdk" value="${esc(t.published_photo_id || '')}" /></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#065f46;margin-bottom:10px;cursor:pointer;">
          <input type="checkbox" id="confirmMountConsistent" />
          我已核对确认：手机端「添加通栏 → 短剧推广」挂载的剧名与本视频${esc(t.promo_drama_name)}100% 一致
        </label>
        <button class="btn btn-green" style="width:100%;" onclick="confirmPublished(${t.id})">✅ 标记发布成功并开始追踪播放增速</button>
      </div>
    `;
    openModal('handoffModal');
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.copyText = function copyText(text) {
  navigator.clipboard.writeText(text).then(() => toast('已复制到剪贴板', 'success'));
};

window.confirmPublished = async function confirmPublished(taskId) {
  const confirmed = document.getElementById('confirmMountConsistent').checked;
  const workUrl = document.getElementById('confirmWorkUrl').value.trim();
  const photoId = document.getElementById('confirmPhotoId').value.trim();
  try {
    await api(`/api/tasks/${taskId}/mark-published`, {
      method: 'POST',
      body: {
        manual_mount_confirmed: confirmed,
        published_work_url: workUrl,
        published_photo_id: photoId,
      },
    });
    closeModal('handoffModal');
    toast('已记录发布成功，流速监控与自学习追踪已启动！', 'success');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.togglePaidFlag = async function togglePaidFlag(workId, isPaid) {
  try {
    const res = await api(`/api/works/${workId}/paid-flag`, { method: 'PATCH', body: { is_paid_promo: isPaid } });
    toast(`已更新流量标签并重新学习：${res.learningSummary}`, 'success');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.pcPublishTask = async function pcPublishTask(taskId) {
  try {
    toast('正在后台静默执行电脑端发布（挂载短剧变现任务 + 个人观点仅供参考，全程不弹窗）...', 'info');
    const res = await api(`/api/tasks/${taskId}/pc-publish`, { method: 'POST', body: { autoSubmit: true, silent: true } });
    toast((res.result && res.result.message) || '后台静默发布已完成并自动同步网站', res.ok ? 'success' : 'warn');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.correctAndRetryTask = async function correctAndRetryTask(taskId, currentDramaName) {
  const input = window.prompt(
    '请输入你在手机快手确认的正确短剧名称（不要带《》；修改后系统将自动执行 3 轮多词检索并尝试挂载发布）：',
    currentDramaName || ''
  );
  if (input === null) return;
  const cleanName = String(input).replace(/[《》]/g, '').trim();
  if (!cleanName) {
    toast('剧名不能为空', 'warn');
    return;
  }
  try {
    toast(`正在纠错为「${cleanName}」并重新 3 轮检索挂载发布...`, 'info');
    const res = await api(`/api/accounts/${state.currentAccountId}/tasks/${taskId}/correct-and-retry`, {
      method: 'POST',
      body: { drama_name: cleanName, promo_drama_name: cleanName, publishNow: true },
    });
    toast(res.message || '纠错重试完成', res.publishResult && res.publishResult.autoSubmitted ? 'success' : 'warn');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.quickAddCatalog = async function quickAddCatalog(dramaName, genre) {
  let finalName = dramaName;
  if (!finalName || finalName.includes('待手机核对剧名')) {
    const input = prompt('请填写确认左下角「观看全集」跳转后的精确短剧名称（需与电脑端「关联短剧变现任务」一致）：', '');
    if (!input || !input.trim()) return;
    finalName = input.trim();
  }
  try {
    await api('/api/promo-catalog', { method: 'POST', body: { drama_name: finalName, genre, status: 'active' } });
    toast(`已将${finalName}加入可推广有效库并重新核验全部候选！`, 'success');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.toggleCatalogStatus = async function toggleCatalogStatus(id, status) {
  try {
    await api(`/api/promo-catalog/${id}`, { method: 'PATCH', body: { status } });
    toast('剧目上架状态已更新', 'success');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

window.sendCandidateToStudio = function sendCandidateToStudio(dramaName, genre) {
  switchView('studio');
  const sel = document.getElementById('studioDramaSelect');
  sel.value = dramaName;
  document.getElementById('studioGenre').value = genre;
  document.getElementById('btnGenCopy').click();
  toast(`已载入可推广短剧${dramaName}到剪辑工坊`, 'info');
};

window.switchToAccount = async function switchToAccount(id) {
  state.currentAccountId = id;
  await loadDashboard();
  switchView('overview');
  toast('已切换账号并完成前置复盘加载', 'info');
};

window.loginAccountSandbox = async function loginAccountSandbox(id) {
  try {
    toast('正在弹出该账号独立 Chrome 沙箱窗口（不影响其他已登录账号）...', 'info');
    const res = await api(`/api/accounts/${id}/browser/login`, { method: 'POST' });
    toast(res.message || '已打开独立沙箱扫码窗口', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
};

window.publishSingleAccountDue = async function publishSingleAccountDue(id) {
  try {
    toast('正在该账号独立沙箱内静默核验流速并触发发布...', 'info');
    const res = await api('/api/accounts/publish-all-due', {
      method: 'POST',
      body: { accountIds: [id], pushWeb: true },
    });
    const r = (res.results && res.results[0]) || {};
    toast(
      r.published
        ? `🚀 ${r.nickname} 静默发布成功：${r.dramaName}`
        : `${r.nickname}：${r.message || r.gateLabel || '当前未到发片条件'}`,
      r.published ? 'success' : 'info'
    );
    await loadDashboard();
  } catch (err) {
    toast(err.message, 'error');
  }
};

window.enablePromoForAccount = async function enablePromoForAccount(id) {
  try {
    await api(`/api/accounts/${id}/settings`, { method: 'PATCH', body: { can_promote_drama: 1 } });
    toast('已升级为可推广短剧账号！', 'success');
    await loadDashboard();
  } catch (e) {
    toast(e.message, 'error');
  }
};

// ==========================================
// Event Listeners Binding
// ==========================================
function bindEvents() {
  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.addEventListener('click', () => applyTheme(dot.dataset.setTheme, true));
  });
  const toggleHistBtn = document.getElementById('btnToggleLocalHistory');
  if (toggleHistBtn) {
    toggleHistBtn.addEventListener('click', () => {
      state.historyExpanded = !state.historyExpanded;
      renderHistoryWorksTable();
    });
  }
  ['localHistSearch', 'localHistType', 'localHistGenre'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'localHistSearch' ? 'input' : 'change', () => renderHistoryWorksTable());
  });

  // Generic collapsible card fold toggles across all views
  document.querySelectorAll('[data-fold-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.foldTarget);
      if (!target) return;
      const isHidden = target.style.display === 'none';
      target.style.display = isHidden ? '' : 'none';
      btn.textContent = isHidden ? (btn.dataset.openLabel || '收起 ▴') : (btn.dataset.closeLabel || '展开 ▾');
    });
  });

  // Dropdown filter bindings for tasks, recommendations, learning logs, radar, catalog, velocity & system logs
  const bindCh = (id, fn, ev = 'change') => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  };
  bindCh('localTasksStatusFilter', () => renderTasksTable());
  bindCh('localRecPriorityFilter', () => renderLocalRecommendations());
  bindCh('localLearnSourceFilter', () => renderLocalLearningHistory());
  bindCh('localLearnLimitFilter', () => renderLocalLearningHistory());
  bindCh('localRadSearch', () => renderRadarAndCatalog(), 'input');
  bindCh('localRadVerifyFilter', () => renderRadarAndCatalog());
  bindCh('localRadGenreFilter', () => renderRadarAndCatalog());
  bindCh('localCatStatusFilter', () => renderRadarAndCatalog());
  bindCh('localVelDecisionFilter', () => renderLocalVelSnaps());
  bindCh('localLogCatFilter', () => renderLocalSysLogs());
  bindCh('localLogLvlFilter', () => renderLocalSysLogs());
  bindCh('localLogLimitFilter', () => renderLocalSysLogs());

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('accountSelect').addEventListener('change', async (e) => {
    state.currentAccountId = Number(e.target.value);
    await loadDashboard();
  });

  const nightlyBtn = document.getElementById('btnRunNightlyReviewNow');
  if (nightlyBtn) {
    nightlyBtn.addEventListener('click', async () => {
      nightlyBtn.disabled = true;
      nightlyBtn.textContent = '🌙 正在同步并深度复盘...';
      try {
        const res = await api(`/api/accounts/${state.currentAccountId}/review/nightly`, {
          method: 'POST',
          body: { syncFirst: true, pushWeb: true },
        });
        toast(`趋势复盘完成：${res.review.trendLabel}（已同步新网站）`, 'success');
        await loadDashboard();
      } catch (e) {
        toast(e.message, 'error');
      } finally {
        nightlyBtn.disabled = false;
        nightlyBtn.textContent = '🌙 立即跑趋势复盘';
      }
    });
  }

  document.getElementById('btnGoRadarFromBanner').addEventListener('click', () => switchView('radar'));

  let forcePubPollTimer = null;
  let cloudForcePubPollTimer = null;

  const getKsTopCandidateText = () => {
    const dash = state.dashboard || {};
    if (dash.topReadyCandidate && dash.topReadyCandidate.drama_name) {
      const tc = dash.topReadyCandidate;
      return `「${tc.drama_name}」(${tc.match_score || '-'}分 · ${tc.genre || '短剧'}${tc.promo_verified ? ' · 🟢可挂载' : ''})`;
    }
    const acc = state.accounts.find((a) => a.id === state.currentAccountId);
    const cands = (dash.radarCandidates || []).filter((c) => {
      if (c.status !== 'approved') return false;
      const dn = String(c.extracted_drama_name || '').replace(/[《》]/g, '').trim();
      if (!dn || dn.startsWith('待手机核对')) return false;
      if (acc && acc.can_promote_drama && !c.promo_verified) return false;
      return true;
    }).sort((a, b) => Number(b.match_score || 0) - Number(a.match_score || 0));
    if (!cands.length) return '暂无已绿灯可发候选（请先审片或同步可挂载链接）';
    const b = cands[0];
    return `「${String(b.extracted_drama_name || '').replace(/[《》]/g, '').trim()}」(${b.match_score || '-'}分 · ${b.genre || '短剧'})`;
  };

  const getKsLastTaskText = () => {
    const tasks = (state.dashboard && state.dashboard.tasks) || [];
    if (!tasks.length) return '暂无历史排期记录';
    const t = tasks[0];
    const stMap = { PUBLISHED: '✅ 已发布', PUBLISHING: '🎬 发布中', SCHEDULED: '⏳ 已排期', READY_TO_PUBLISH: '🚀 就绪待发', READY_FOR_MANUAL: '🎬 成片已备好待下载', PAUSED_VELOCITY: '🟠 门禁暂停', FAILED: '❌ 上次失败(已回流)', CANCELLED: '已取消' };
    const dn = String(t.drama_name || '').replace(/[《》]/g, '');
    const when = t.actual_publish_time || t.scheduled_time || t.updated_at || '';
    return `${stMap[t.status] || t.status} · 「${dn}」${when ? ` (${String(when).slice(5, 16)})` : ''}${t.live_views != null ? ` · ${fmtNum(t.live_views)}播` : ''}`;
  };

  const openKsPublishStatusModal = ({ stageText, badgeClass, message, showTokenInput } = {}) => {
    const acc = state.accounts.find((a) => a.id === state.currentAccountId);
    const accName = acc ? acc.nickname : `账号 #${state.currentAccountId}`;
    const gate = (state.dashboard && state.dashboard.trafficGate) || {};
    const todayPub = gate.todayPublishedCount != null ? gate.todayPublishedCount : 0;
    const maxDaily = gate.maxDailyPosts || 5;
    const lastViews = gate.latestWorkViews != null ? `${fmtNum(gate.latestWorkViews)}播` : '暂无';

    const titleEl = document.getElementById('ksPubModalTitle');
    const subEl = document.getElementById('ksPubModalSub');
    const stageEl = document.getElementById('ksPubModalStageBadge');
    const capEl = document.getElementById('ksPubModalCapBadge');
    const chEl = document.getElementById('ksPubModalChannelBadge');
    const msgEl = document.getElementById('ksPubModalMsg');
    const topEl = document.getElementById('ksPubModalTopDrama');
    const lastEl = document.getElementById('ksPubModalLastTask');
    const updEl = document.getElementById('ksPubModalUpdatedAt');
    const tokBox = document.getElementById('ksPubModalTokenBox');

    if (titleEl) titleEl.textContent = `🚀 ${accName} · 实时发布状态`;
    if (subEl) subEl.textContent = `上条作品播放：${lastViews} · 当前账号：${accName}`;
    if (capEl) capEl.textContent = `今日已发 ${todayPub}/${maxDaily} 条`;
    if (chEl) {
      chEl.textContent = (!state.isCloudHosted || state.pcBackendOnline)
        ? '🟢 电脑直连通道'
        : (getSavedCloudToken() ? '☁️ 手机4G云控通道' : '⚠️ 未配4G Token');
    }
    if (stageEl && stageText) {
      stageEl.textContent = stageText;
      stageEl.className = `badge ${badgeClass || 'badge-blue'}`;
    }
    if (msgEl && message) msgEl.textContent = message;
    if (topEl) topEl.textContent = `🎯 排名第1高分候选：${getKsTopCandidateText()}`;
    if (lastEl) lastEl.textContent = `📋 最近任务状态：${getKsLastTaskText()}`;
    if (updEl) {
      const snapTime = (state.dashboard && state.dashboard.serverInfo && state.dashboard.serverInfo.updatedAt) || new Date().toLocaleTimeString();
      updEl.textContent = `状态同步时间：${snapTime}（操作时间：${new Date().toLocaleTimeString()}）`;
    }
    if (tokBox) tokBox.style.display = showTokenInput ? 'block' : 'none';
    openModal('ksPublishStatusModal');
  };

  const renderKsCurrentStatusIntoModal = (overrideJob) => {
    const job = overrideJob || (state.dashboard && state.dashboard.forcePublishJob) || null;
    const gate = (state.dashboard && state.dashboard.trafficGate) || {};
    let stageText = '🛡️ 当前空闲 · 可随时手动放行';
    let badgeClass = 'badge-green';
    let message = gate.reason || '当前无正在进行的发布任务，点击「🚀 立即发排名第1视频」即可按高分适配顺序发片！';
    if (job && job.status === 'COUNTDOWN') {
      stageText = `⏳ 倒计时中 (${job.remainingSec}s)`;
      badgeClass = 'badge-amber';
      message = job.message || `⏳ 后台已接管（${job.remainingSec} 秒后开始自动发布，误触点「↩️ 退回撤销」可立即取消）`;
    } else if (job && job.status === 'RUNNING') {
      stageText = '🎬 后台正在剪辑上传中';
      badgeClass = 'badge-blue';
      message = job.message || '🎬 电脑后台正在静默选片、切片生成封面并上传快手，请稍候...';
    } else if (job && job.status === 'DONE') {
      stageText = '✅ 最近一次发布成功';
      badgeClass = 'badge-green';
      message = job.message || '✅ 刚刚已成功发布排名第1高分短剧！';
    } else if (job && job.status === 'FAILED') {
      stageText = '⚠️ 上次发布被拦截/失败';
      badgeClass = 'badge-red';
      message = job.message || '⚠️ 上次发布未成功，已自动回流候选池。';
    } else if (job && job.status === 'CANCELLED') {
      stageText = '↩️ 已退回撤销';
      badgeClass = 'badge-gray';
      message = job.message || '↩️ 上次发布指令已安全撤销。';
    } else if ((gate.todayPublishedCount || 0) >= (gate.maxDailyPosts || 5)) {
      stageText = '🛑 今日已满 5/5 条上限';
      badgeClass = 'badge-red';
    } else if (!gate.allow) {
      stageText = '🟠 动态门禁等待中';
      badgeClass = 'badge-amber';
    }
    const needTok = state.isCloudHosted && !state.pcBackendOnline && !getSavedCloudToken();
    openKsPublishStatusModal({ stageText, badgeClass, message, showTokenInput: needTok });
  };

  const renderForcePublishJobBox = (job, syncModal = false) => {
    const statusBox = document.getElementById('forcePublishTopStatus');
    const c1 = document.getElementById('btnCancelForcePublishTopNow');
    const c2 = document.getElementById('btnCancelForcePublishTopInGate');
    const c3 = document.getElementById('btnKsPubModalUndo');
    const active = Boolean(job && job.active);
    [c1, c2, c3].forEach((cb) => {
      if (!cb) return;
      cb.style.fontWeight = active ? '800' : '600';
      cb.style.background = active ? '#fee2e2' : '#fef2f2';
      cb.textContent = job && job.status === 'COUNTDOWN' ? `↩️ 退回(${job.remainingSec}s)` : (cb === c3 ? '↩️ 退回撤销' : '↩️ 退回');
    });
    if (statusBox && job && job.status !== 'IDLE') {
      statusBox.style.display = 'block';
      if (job.status === 'COUNTDOWN') {
        statusBox.textContent = `⏳ 后台已接管（${job.remainingSec} 秒后开始自动发布，现在关闭页面或切去干别的都会继续执行！如误触点右侧「↩️ 退回」立即撤销）`;
      } else {
        statusBox.textContent = job.message || '';
      }
    }
    const modalEl = document.getElementById('ksPublishStatusModal');
    if (syncModal || (modalEl && modalEl.classList.contains('show'))) {
      if (job && job.status && job.status !== 'IDLE') renderKsCurrentStatusIntoModal(job);
    }
  };

  const pollCloudKsForcePublish = (prevUpdatedAt, attemptsLeft, targetCmdId = '') => {
    if (cloudForcePubPollTimer) clearTimeout(cloudForcePubPollTimer);
    if (attemptsLeft <= 0) {
      openKsPublishStatusModal({
        stageText: '☁️ 电脑后台持续处理中',
        badgeClass: 'badge-blue',
        message: '☁️ 指令已成功送达专道！电脑后台正在完成剪辑与上传，稍后点「🔄 刷新状态」即可看到最终成片。',
      });
      return;
    }
    cloudForcePubPollTimer = setTimeout(async () => {
      try {
        const snap = await fetchCloudSnapshotJson();
        if (snap && snap.accounts) {
          state.cloudSnapshot = snap;
          state.dashboard = buildDashboardFromCloudSnapshot(snap, state.currentAccountId);
          renderAll();
          const job = state.dashboard.forcePublishJob;
          const rec = snap.lastMobileCmdReceipt;
          const recMatched = Boolean(rec && targetCmdId && rec.cmdId === targetCmdId);
          const changed = snap.updatedAt && snap.updatedAt !== prevUpdatedAt;
          if (job && (job.status === 'DONE' || job.status === 'FAILED' || job.status === 'CANCELLED')) {
            renderKsCurrentStatusIntoModal(job);
            toast(job.message || '后台发布状态已更新', job.status === 'DONE' ? 'success' : 'warn');
            return;
          }
          if (recMatched) {
            const stBadge = rec.status === 'BLOCKED' || rec.status === 'ERROR' ? '⚠️ 电脑拦截/提示' : (rec.status === 'CANCELLED' ? '↩️ 已退回撤销' : '✅ 电脑已接管执行中');
            const bCls = rec.status === 'BLOCKED' || rec.status === 'ERROR' ? 'badge-red' : (rec.status === 'CANCELLED' ? 'badge-gray' : 'badge-green');
            openKsPublishStatusModal({ stageText: stBadge, badgeClass: bCls, message: rec.message || '✅ 电脑已收到指令，正在后台静默发片...' });
            if (rec.status === 'BLOCKED' || rec.status === 'ERROR' || rec.status === 'CANCELLED' || rec.status === 'DONE') return;
          } else if (changed || (job && job.status && job.status !== 'IDLE')) {
            renderKsCurrentStatusIntoModal(job);
          } else {
            const modalEl = document.getElementById('ksPublishStatusModal');
            if (modalEl && modalEl.classList.contains('show')) {
              openKsPublishStatusModal({
                stageText: '☁️ 专道已送达 · 等待电脑接管',
                badgeClass: 'badge-blue',
                message: `☁️ 指令已无冲突送达专道（${targetCmdId || ''}）！家里电脑每 10 秒检查一次，即将接管并静默切片上传（自动追踪中，剩余 ${attemptsLeft - 1} 次；可随时点下方关闭，后台照常发布）。`,
              });
            }
          }
        }
      } catch {}
      pollCloudKsForcePublish(prevUpdatedAt, attemptsLeft - 1, targetCmdId);
    }, 6000);
  };

  const startForcePublishPolling = (accId, forceShowModal = false) => {
    if (forcePubPollTimer) clearInterval(forcePubPollTimer);
    const tick = async () => {
      if (state.isCloudHosted && !state.pcBackendOnline) return;
      try {
        const st = await api(`/api/accounts/${accId}/publish-top-status`);
        const job = st && st.job;
        if (accId === state.currentAccountId) renderForcePublishJobBox(job, forceShowModal);
        if (!job || !job.active) {
          clearInterval(forcePubPollTimer);
          forcePubPollTimer = null;
          if (job && (job.status === 'DONE' || job.status === 'CANCELLED' || job.status === 'FAILED')) {
            toast(job.message || '后台发布状态已更新', job.status === 'DONE' ? 'success' : (job.status === 'CANCELLED' ? 'warn' : 'error'));
            await loadDashboard();
          }
        }
      } catch {}
    };
    tick();
    forcePubPollTimer = setInterval(tick, 2000);
  };

  const handleForcePublishTop = async (btnEl) => {
    const acc = state.accounts.find((a) => a.id === state.currentAccountId);
    const accName = acc ? acc.nickname : `账号 #${state.currentAccountId}`;
    const targetAccId = state.currentAccountId;
    const prevUpdatedAt = (state.cloudSnapshot && state.cloudSnapshot.updatedAt) || '';
    const origText = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = '⏳ 提交中...';
    const statusBox = document.getElementById('forcePublishTopStatus');
    const startMsg = `📡 正在为「${accName}」提交高分适配短剧立即发布指令...`;
    if (statusBox) {
      statusBox.style.display = 'block';
      statusBox.textContent = startMsg;
    }
    // 0ms instant prominent status popup so phone NEVER feels unresponsive!
    openKsPublishStatusModal({ stageText: '📡 正在提交发布指令...', badgeClass: 'badge-blue', message: startMsg });

    try {
      if (state.isCloudHosted && !state.pcBackendOnline) {
        await probeLocalPcBackend();
      }
      const useMobileCloud = state.isCloudHosted && !state.pcBackendOnline;
      if (useMobileCloud) {
        if (!getSavedCloudToken()) {
          const nt = `⚠️ 手机 4G 远程发片尚未绑定 GitHub Token！请在下方粘贴一次 Token 点「💾 保存并发片」，以后手机随时一键触发无需重复填。`;
          if (statusBox) statusBox.textContent = nt;
          openKsPublishStatusModal({ stageText: '🔑 需先粘贴一次4G Token', badgeClass: 'badge-amber', message: nt, showTokenInput: true });
          return;
        }
        openKsPublishStatusModal({
          stageText: '☁️ 专道无冲突下发中...',
          badgeClass: 'badge-blue',
          message: `☁️ 正在通过无冲突指令专道向家里电脑下发「${accName}」高分短剧立即发布指令（失败自动重试3次）...`,
        });
        const cmdRes = await sendDedicatedMobileCmd('force_publish_top', targetAccId, { graceSeconds: 10 });
        const lanUrl = state.cloudSnapshot && state.cloudSnapshot.lanStudioUrl;
        const lanHint = lanUrl ? ` ｜ 📶 如在家同一Wi-Fi也可直开 ${lanUrl}` : '';
        const msg = `✅ 指令已送达无冲突专道（${cmdRes.cmdId}）！家里电脑 10 秒内自动接管为「${accName}」发布排名第1高分短剧（可关闭页面干别的事，误触点下方「↩️ 退回撤销」）。${lanHint}`;
        if (statusBox) statusBox.textContent = msg;
        openKsPublishStatusModal({ stageText: '☁️ 专道已送达 · 10秒内接管', badgeClass: 'badge-green', message: msg });
        toast(msg, 'success');
        pollCloudKsForcePublish(prevUpdatedAt, 22, cmdRes.cmdId);
      } else {
        const res = await api(`/api/accounts/${targetAccId}/publish-top-now`, {
          method: 'POST',
          body: { manualForceOverride: true, pushWeb: true, graceSeconds: 15 },
        });
        const msg = res.message || '⏳ 已提交后台异步发布队列，关闭页面也会继续执行！';
        if (res.job) renderForcePublishJobBox(res.job, true);
        else {
          if (statusBox) statusBox.textContent = msg;
          openKsPublishStatusModal({ stageText: '⏳ 已提交后台队列', badgeClass: 'badge-amber', message: msg });
        }
        toast(msg, 'success');
        startForcePublishPolling(targetAccId, true);
      }
    } catch (e) {
      const em = `⚠️ 触发失败：${e.message}`;
      if (statusBox) statusBox.textContent = em;
      openKsPublishStatusModal({
        stageText: '⚠️ 触发失败',
        badgeClass: 'badge-red',
        message: em,
        showTokenInput: /Token|401|403|404|无权写入/i.test(String(e.message || '')),
      });
      toast(e.message, 'error');
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = origText;
    }
  };

  const handleCancelForcePublishTop = async (btnEl) => {
    const acc = state.accounts.find((a) => a.id === state.currentAccountId);
    const accName = acc ? acc.nickname : `账号 #${state.currentAccountId}`;
    const targetAccId = state.currentAccountId;
    const statusBox = document.getElementById('forcePublishTopStatus');
    btnEl.disabled = true;
    openKsPublishStatusModal({ stageText: '↩️ 正在发送退回撤销...', badgeClass: 'badge-amber', message: `⏳ 正在撤回「${accName}」的本次发布指令...` });
    try {
      if (state.isCloudHosted && !state.pcBackendOnline) {
        await probeLocalPcBackend();
      }
      const useMobileCloud = state.isCloudHosted && !state.pcBackendOnline;
      if (useMobileCloud) {
        if (!getSavedCloudToken()) {
          openKsPublishStatusModal({ stageText: '🔑 需先粘贴4G Token', badgeClass: 'badge-amber', message: '⚠️ 手机 4G 退回需先在下方粘贴一次 GitHub Token。', showTokenInput: true });
          return;
        }
        await sendDedicatedMobileCmd('cancel_force_publish_top', targetAccId, {});
        const msg = '↩️ 已通过专道下发退回指令，电脑端 10 秒内立即中止本次发布！';
        if (statusBox) { statusBox.style.display = 'block'; statusBox.textContent = msg; }
        openKsPublishStatusModal({ stageText: '↩️ 云端退回已下发', badgeClass: 'badge-gray', message: msg });
        toast(msg, 'warn');
      } else {
        const res = await api(`/api/accounts/${targetAccId}/publish-top-cancel`, { method: 'POST', body: {} });
        if (res.job) renderForcePublishJobBox(res.job, true);
        const msg = res.message || '↩️ 已退回撤销本次发布！';
        if (statusBox) { statusBox.style.display = 'block'; statusBox.textContent = msg; }
        openKsPublishStatusModal({ stageText: '↩️ 已安全退回', badgeClass: 'badge-gray', message: msg });
        toast(msg, res.cancelled ? 'success' : 'warn');
        if (forcePubPollTimer && (!res.job || !res.job.active)) {
          clearInterval(forcePubPollTimer);
          forcePubPollTimer = null;
        }
      }
    } catch (e) {
      openKsPublishStatusModal({ stageText: '⚠️ 退回失败', badgeClass: 'badge-red', message: `退回失败：${e.message}` });
      toast(`退回失败：${e.message}`, 'error');
    } finally {
      btnEl.disabled = false;
    }
  };

  const btnForceTop1 = document.getElementById('btnForcePublishTopNow');
  const btnForceTop2 = document.getElementById('btnForcePublishTopInGate');
  const btnCancelTop1 = document.getElementById('btnCancelForcePublishTopNow');
  const btnCancelTop2 = document.getElementById('btnCancelForcePublishTopInGate');
  const btnShowSt1 = document.getElementById('btnShowPublishStatusModal');
  const btnShowSt2 = document.getElementById('btnShowPublishStatusInGate');
  const btnModalUndo = document.getElementById('btnKsPubModalUndo');
  const btnModalRefresh = document.getElementById('btnKsPubModalRefresh');
  const btnModalSaveTok = document.getElementById('btnKsPubModalSaveToken');
  if (btnForceTop1) btnForceTop1.addEventListener('click', () => handleForcePublishTop(btnForceTop1));
  if (btnForceTop2) btnForceTop2.addEventListener('click', () => handleForcePublishTop(btnForceTop2));
  if (btnCancelTop1) btnCancelTop1.addEventListener('click', () => handleCancelForcePublishTop(btnCancelTop1));
  if (btnCancelTop2) btnCancelTop2.addEventListener('click', () => handleCancelForcePublishTop(btnCancelTop2));
  if (btnModalUndo) btnModalUndo.addEventListener('click', () => handleCancelForcePublishTop(btnModalUndo));
  const showStatusHandler = async () => {
    renderKsCurrentStatusIntoModal();
    if (!state.isCloudHosted || state.pcBackendOnline) {
      startForcePublishPolling(state.currentAccountId, true);
    }
  };
  if (btnShowSt1) btnShowSt1.addEventListener('click', showStatusHandler);
  if (btnShowSt2) btnShowSt2.addEventListener('click', showStatusHandler);
  if (btnModalRefresh) {
    btnModalRefresh.addEventListener('click', async () => {
      openKsPublishStatusModal({ stageText: '🔄 正在拉取最新状态...', badgeClass: 'badge-blue', message: '正在同步最新实时发布状态...' });
      try {
        if (!state.isCloudHosted || state.pcBackendOnline) {
          const st = await api(`/api/accounts/${state.currentAccountId}/publish-top-status`);
          await loadDashboard();
          renderKsCurrentStatusIntoModal(st && st.job);
        } else {
          const snap = await fetchCloudSnapshotJson();
          state.cloudSnapshot = snap;
          state.dashboard = buildDashboardFromCloudSnapshot(snap, state.currentAccountId);
          renderAll();
          renderKsCurrentStatusIntoModal();
        }
        toast('✅ 已刷新最新实时发布状态', 'success');
      } catch (e) {
        openKsPublishStatusModal({ stageText: '⚠️ 刷新失败', badgeClass: 'badge-red', message: `刷新失败：${e.message}` });
      }
    });
  }
  if (btnModalSaveTok) {
    btnModalSaveTok.addEventListener('click', () => {
      const inp = document.getElementById('ksPubModalTokenInput');
      const v = saveCloudToken(inp ? inp.value : '');
      if (!v) {
        toast('请粘贴完整的 GitHub Token（以 github_pat_ 或 ghp_ 开头）', 'warn');
        return;
      }
      toast('✅ Token 已保存！正在立即触发发布...', 'success');
      handleForcePublishTop(btnForceTop1 || btnForceTop2 || btnModalSaveTok);
    });
  }
  // Restore active background job banner if user left & came back
  setTimeout(() => { if (!state.isCloudHosted || state.pcBackendOnline) startForcePublishPolling(state.currentAccountId, false); }, 1200);

  const btnRegenCov = document.getElementById('btnRegenThreeCovers');
  if (btnRegenCov) btnRegenCov.addEventListener('click', () => regenCoversForCurrentTask());

  const btnExpUncol = document.getElementById('btnExportUncollectedDramas');
  if (btnExpUncol) btnExpUncol.addEventListener('click', () => window.openUncollectedExportModal());
  const btnExpModePure = document.getElementById('btnExportModePure');
  if (btnExpModePure) {
    btnExpModePure.addEventListener('click', () => {
      exportUncollectedMode = 'pure';
      renderUncollectedExportModalContent();
    });
  }
  const btnExpModeUrl = document.getElementById('btnExportModeWithUrl');
  if (btnExpModeUrl) {
    btnExpModeUrl.addEventListener('click', () => {
      exportUncollectedMode = 'with_url';
      renderUncollectedExportModalContent();
    });
  }
  const btnCopyUncol = document.getElementById('btnCopyUncollectedText');
  if (btnCopyUncol) {
    btnCopyUncol.addEventListener('click', async () => {
      const items = getUncollectedDramasList(state.allRadarCache || []);
      if (!items.length) {
        toast('当前没有未收藏的剧名可复制', 'warn');
        return;
      }
      const ta = document.getElementById('exportUncollectedTextarea');
      const txt = ta ? ta.value : '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(txt);
        } else if (ta) {
          ta.select();
          document.execCommand('copy');
        }
        toast(`📋 已复制 ${items.length} 部未收藏剧名清单！去快手App逐个搜索收藏即可`, 'success');
      } catch {
        if (ta) {
          ta.select();
          document.execCommand('copy');
        }
        toast(`📋 已复制 ${items.length} 部未收藏剧名清单！`, 'success');
      }
    });
  }
  const btnDlUncol = document.getElementById('btnDownloadUncollectedTxt');
  if (btnDlUncol) {
    btnDlUncol.addEventListener('click', () => {
      const items = getUncollectedDramasList(state.allRadarCache || []);
      if (!items.length) {
        toast('当前没有未收藏的剧名可导出', 'warn');
        return;
      }
      const ta = document.getElementById('exportUncollectedTextarea');
      const txt = ta ? ta.value : items.map((x) => x.dramaName).join('\n');
      const ymd = new Date().toISOString().slice(0, 10);
      const blob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `未收藏待添加短剧名_${ymd}_${items.length}部.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast(`⬇️ 已导出 ${items.length} 部未收藏短剧名（.txt 文件）`, 'success');
    });
  }
  const btnExpVerifyAfter = document.getElementById('btnExportModalVerifyAfter');
  if (btnExpVerifyAfter) {
    btnExpVerifyAfter.addEventListener('click', () => {
      closeModal('exportUncollectedModal');
      const vBtn = document.getElementById('btnVerifyFavoritesAndPrune');
      if (vBtn) vBtn.click();
    });
  }

  const btnVerifyApp = document.getElementById('btnVerifyApprovedDramas');
  if (btnVerifyApp) {
    btnVerifyApp.addEventListener('click', async () => {
      const orig = btnVerifyApp.textContent;
      btnVerifyApp.disabled = true;
      btnVerifyApp.textContent = '⏳ 正在查可挂载...';
      try {
        if (state.isCloudHosted && !state.pcBackendOnline) {
          await sendMobileCloudCommand({
            requestVerifyApproved: true,
            verifyApprovedRequestedAt: new Date().toISOString(),
            verifyApprovedAccountId: 1,
            verifySyncFavorites: false,
            verifyPruneMissing: false,
          });
          toast('☁️ 已下发「审后查可挂载」指令！30秒内更新绿灯/待手机收藏清单', 'success');
          setTimeout(() => loadDashboard().catch(() => {}), 35000);
        } else {
          const res = await api('/api/accounts/1/radar/verify-approved', {
            method: 'POST',
            body: { pushWeb: true, syncFavorites: false, pruneMissing: false },
          });
          toast(`审后检测完成：🟢 可直接挂载 ${res.verifiedCount || 0} 部 ｜ 🟠 暂不可挂(请去手机收藏) ${res.missingCount || 0} 部`, 'success');
          await loadDashboard();
        }
      } catch (e) {
        toast(`检测失败：${e.message}`, 'error');
      } finally {
        btnVerifyApp.disabled = false;
        btnVerifyApp.textContent = orig;
      }
    });
  }

  const btnVerifyPrune = document.getElementById('btnVerifyFavoritesAndPrune');
  if (btnVerifyPrune) {
    btnVerifyPrune.addEventListener('click', async () => {
      const orig = btnVerifyPrune.textContent;
      btnVerifyPrune.disabled = true;
      btnVerifyPrune.textContent = '⏳ 查收藏挂载并清理中...';
      try {
        if (state.isCloudHosted && !state.pcBackendOnline) {
          await sendMobileCloudCommand({
            requestVerifyApproved: true,
            verifyApprovedRequestedAt: new Date().toISOString(),
            verifyApprovedAccountId: 1,
            verifySyncFavorites: true,
            verifyPruneMissing: true,
          });
          toast('☁️ 已下发「收藏后查挂载·删不可挂」指令！30秒内把可挂剧亮绿灯并清理不可挂短剧', 'success');
          setTimeout(() => loadDashboard().catch(() => {}), 35000);
        } else {
          const res = await api('/api/accounts/1/radar/verify-favorites-and-prune', {
            method: 'POST',
            body: { pushWeb: true, pruneMissing: true },
          });
          toast(`收藏复查完成：🟢 可直接挂载 ${res.verifiedCount || 0} 部 ｜ 🗑️ 已自动删除不可挂短剧 ${res.deletedCount || 0} 部`, 'success');
          await loadDashboard();
        }
      } catch (e) {
        toast(`收藏复查失败：${e.message}`, 'error');
      } finally {
        btnVerifyPrune.disabled = false;
        btnVerifyPrune.textContent = orig;
      }
    });
  }

  const runDoneCollectingSyncAll = async (btnEl) => {
    const orig = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = '⏳ 正在同步收藏与全量挂载链接...';
    try {
      if (state.isCloudHosted && !state.pcBackendOnline) {
        await probeLocalPcBackend();
      }
      if (state.isCloudHosted && !state.pcBackendOnline) {
        await sendMobileCloudCommand({
          requestVerifyApproved: true,
          verifyApprovedRequestedAt: new Date().toISOString(),
          verifyApprovedAccountId: 1,
          verifySyncFavorites: true,
          verifyPruneMissing: false,
        });
        toast('☁️ 已下发「已完成收藏 · 同步可挂载链接」指令！电脑 30 秒内完成收藏与 PC 通栏全量挂载匹配并刷新绿灯', 'success');
        setTimeout(() => loadDashboard().catch(() => {}), 35000);
      } else {
        const res = await api('/api/accounts/1/favorites/sync-and-verify', {
          method: 'POST',
          body: { pushWeb: true },
        });
        const msg = res.message || `✅ 已完成收藏同步！PC通栏可挂 ${res.pcMountableCount || 0} 部 ｜ 绿灯直挂 ${res.verifiedCount || 0} 部（新转绿灯 +${res.newlyVerifiedCount || 0} 部）`;
        toast(msg, 'success');
        await loadDashboard();
      }
    } catch (e) {
      toast(`同步可挂载链接失败：${e.message}`, 'error');
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = orig;
    }
  };
  const btnSyncFav = document.getElementById('btnSyncMyFavorites');
  const btnDoneColRadar = document.getElementById('btnDoneCollectingSyncAll');
  if (btnSyncFav) btnSyncFav.addEventListener('click', () => runDoneCollectingSyncAll(btnSyncFav));
  if (btnDoneColRadar) btnDoneColRadar.addEventListener('click', () => runDoneCollectingSyncAll(btnDoneColRadar));
  const btnPhoneClaim = document.getElementById('btnPhoneClaimPromo');
  if (btnPhoneClaim) {
    btnPhoneClaim.addEventListener('click', async () => {
      btnPhoneClaim.disabled = true;
      const orig = btnPhoneClaim.textContent;
      btnPhoneClaim.textContent = '📱 启动闲置机搜剧收藏中...';
      try {
        const res = await api('/api/phone-radar/claim-promo', {
          method: 'POST',
          body: { accountId: 1, limit: 35, verifyOnPc: true, pushWeb: true },
        });
        toast(res.message || '🌟 已启动闲置机「创作者中心→短剧推广」批量搜剧收藏！', 'success');
      } catch (e) {
        toast(`启动闲置机短剧推广收藏失败：${e.message}`, 'error');
      } finally {
        btnPhoneClaim.disabled = false;
        btnPhoneClaim.textContent = orig;
      }
    });
  }
  const btnQuickUp = document.getElementById('btnQuickManualUpload');
  if (btnQuickUp) {
    btnQuickUp.addEventListener('click', () => {
      switchView('radar');
      const formEl = document.getElementById('localManualRadarForm');
      if (formEl) formEl.style.display = 'block';
      const urlEl = document.getElementById('radUrl');
      if (urlEl) {
        urlEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => urlEl.focus(), 200);
      }
    });
  }
  document.getElementById('btnJumpVelocity').addEventListener('click', () => switchView('scheduler'));
  document.getElementById('btnJumpStudio').addEventListener('click', () => switchView('studio'));
  document.getElementById('btnQuickNewAccount').addEventListener('click', () => openModal('addAccountModal'));
  document.getElementById('btnOpenAddAccModal2').addEventListener('click', () => openModal('addAccountModal'));
  document.getElementById('btnOpenAddWorkModal').addEventListener('click', () => openModal('addWorkModal'));

  const btnCheckAllLogin = document.getElementById('btnCheckAllLoginStatus');
  if (btnCheckAllLogin) {
    btnCheckAllLogin.addEventListener('click', async () => {
      btnCheckAllLogin.disabled = true;
      btnCheckAllLogin.textContent = '⏳ 并行检测中...';
      try {
        const res = await api('/api/accounts/browser/status-all?pushWeb=1');
        const summary = (res.results || [])
          .map((r) => `${r.nickname}:${r.loginState === 'OK' ? '✅在线' : (r.loginState === 'MISMATCH' ? '🚫串号' : '⚠️过期')}`)
          .join(' / ');
        toast(`多账号沙箱检测完成：${summary}`, 'success');
        await loadDashboard();
      } catch (e) {
        toast(e.message, 'error');
      } finally {
        btnCheckAllLogin.disabled = false;
        btnCheckAllLogin.textContent = '🔍 全号并行测登录';
      }
    });
  }

  const btnLoginExpired = document.getElementById('btnLoginExpiredAccounts');
  if (btnLoginExpired) {
    btnLoginExpired.addEventListener('click', async () => {
      btnLoginExpired.disabled = true;
      try {
        const res = await api('/api/accounts/browser/login-expired', { method: 'POST' });
        toast(res.message || '已检查待登录账号', 'success');
      } catch (e) {
        toast(e.message, 'error');
      } finally {
        btnLoginExpired.disabled = false;
      }
    });
  }

  const btnPubAllDue = document.getElementById('btnPublishAllDueAccounts');
  if (btnPubAllDue) {
    btnPubAllDue.addEventListener('click', async () => {
      btnPubAllDue.disabled = true;
      btnPubAllDue.textContent = '⏳ 全号并行发布中...';
      try {
        const res = await api('/api/accounts/publish-all-due', { method: 'POST', body: { pushWeb: true } });
        const summary = (res.results || [])
          .map((r) => `${r.nickname}:${r.published ? ('🚀已发 ' + r.dramaName) : (r.message || r.gateLabel || '待机')}`)
          .join(' ｜ ');
        toast(`多账号并行检测完成：${summary}`, 'success');
        await loadDashboard();
      } catch (e) {
        toast(e.message, 'error');
      } finally {
        btnPubAllDue.disabled = false;
        btnPubAllDue.textContent = '⚡ 全号同时并行发布';
      }
    });
  }

  document.getElementById('btnOpenChromeLogin').addEventListener('click', async () => {
    try {
      const curAcc = (state.accounts || []).find((a) => Number(a.id) === Number(state.currentAccountId));
      const isAlreadyBound = Boolean(curAcc && curAcc.uid && String(curAcc.uid).trim());
      if (isAlreadyBound) {
        await window.keepAliveAccountNow(state.currentAccountId);
      } else {
        const res = await api(`/api/accounts/${state.currentAccountId}/browser/login`, { method: 'POST' });
        toast(res.message, 'success');
      }
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  document.getElementById('btnPushToutiaoWeb').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = '推送中...';
    try {
      const res = await api('/api/web-sync/push', { method: 'POST' });
      toast(res.message || '已同步推送至头条网站短剧栏目！', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '☁️ 同步到头条网站';
    }
  });

  document.getElementById('btnSyncLive').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = '同步中...';
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/browser/sync`, { method: 'POST', body: { pushWeb: true } });
      if (res.needsLogin && !res.ok) {
        toast(res.message, 'warn');
      } else if (res.creatorNeedsLogin) {
        toast(`已同步实时播放量（更新 ${res.updatedCount} 条、新增 +${res.totalViewsDelta || 0} 播放），后台正在无感刷新持久化 Cookie 保活`, 'success');
        await loadDashboard();
      } else {
        toast(`同步完成：更新 ${res.updatedCount} 条、新增 ${res.insertedCount} 条（+${res.totalViewsDelta || 0} 播放），已完成新一轮自学习并同步网站！`, 'success');
        await loadDashboard();
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '🔄 同步最新播放量 & 学习';
    }
  });

  const runLearningHandler = async () => {
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/learning/run`, {
        method: 'POST',
        body: { trigger: 'manual_prereview_optimization' },
      });
      toast(`新一轮自学习完成：${res.learning.summaryText}`, 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  document.getElementById('btnRunLearningNow').addEventListener('click', runLearningHandler);
  document.getElementById('btnTriggerLearningCycle').addEventListener('click', runLearningHandler);

  // Add account
  document.getElementById('btnSubmitNewAccount').addEventListener('click', async () => {
    try {
      const res = await api('/api/accounts', {
        method: 'POST',
        body: {
          nickname: document.getElementById('newAccNickname').value.trim(),
          profile_url: document.getElementById('newAccUrl').value.trim(),
          followers: Number(document.getElementById('newAccFans').value || 0),
          can_promote_drama: Number(document.getElementById('newAccCanPromo').value),
        },
      });
      closeModal('addAccountModal');
      state.currentAccountId = res.account.id;
      toast(`已添加账号「${res.account.nickname}」`, 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Add historical / new work data
  document.getElementById('btnSubmitNewWork').addEventListener('click', async () => {
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/works`, {
        method: 'POST',
        body: {
          drama_name: document.getElementById('wkDramaName').value.trim(),
          genre: document.getElementById('wkGenre').value,
          title: document.getElementById('wkTitle').value.trim(),
          views: Number(document.getElementById('wkViews').value || 0),
          likes: Number(document.getElementById('wkLikes').value || 0),
          comments: Number(document.getElementById('wkComments').value || 0),
          duration_sec: Number(document.getElementById('wkDuration').value || 0),
          completion_rate_pct: document.getElementById('wkCompletion').value,
          clarity_score: document.getElementById('wkClarity').value,
          work_url: document.getElementById('wkUrl').value.trim(),
          is_paid_promo: Number(document.getElementById('wkIsPaid').value),
        },
      });
      closeModal('addWorkModal');
      toast(`作品数据已入库并完成新一轮学习：${res.learningSummary}`, 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Radar live search
  document.getElementById('btnRunChromeRadar').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = '搜索中...';
    try {
      const kwRaw = document.getElementById('radarCustomKeywords').value.trim();
      const keywords = kwRaw ? kwRaw.split(/[,，\s]+/).filter(Boolean) : undefined;
      const res = await api(`/api/accounts/${state.currentAccountId}/radar/search`, {
        method: 'POST',
        body: { keywords, minLikes: 1000, maxAgeDays: 3 },
      });
      if (res.needsVerification) {
        toast(res.message, 'warn');
      } else {
        toast(`雷达扫描完成：扫到 ${res.totalScanned} 条，筛出近3天点赞≥1000爆款 ${res.matchedCount} 条`, 'success');
        await loadDashboard();
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '🔍 真实浏览器搜快手爆款';
    }
  });

  // Radar manual upload (works on BOTH PC localhost AND Phone 4G GitHub Pages cloud sync!)
  document.getElementById('btnAddManualRadar').addEventListener('click', async () => {
    const btn = document.getElementById('btnAddManualRadar');
    const resBox = document.getElementById('manualRadarResult');
    const url = (document.getElementById('radUrl').value || '').trim();
    const dramaName = (document.getElementById('radTitle').value || '').replace(/[《》]/g, '').trim();
    const genre = (document.getElementById('radGenre').value || '自动识别').trim();
    const targetAccount = (document.getElementById('radTargetAccount') ? document.getElementById('radTargetAccount').value : 'auto') || 'auto';
    const likes = Number(document.getElementById('radLikes').value || 2000);
    const notes = (document.getElementById('radNotes') ? document.getElementById('radNotes').value : '').trim();

    if (!dramaName && !url) {
      toast('请至少填写短剧名称或粘贴快手视频链接', 'warn');
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ 正在提交并 AI 筛选...';
    if (resBox) {
      resBox.style.display = 'block';
      resBox.innerHTML = '⏳ 正在解析短剧链接并评估双账号适配度...';
    }
    try {
      if (state.isCloudHosted && !state.pcBackendOnline) {
        await probeLocalPcBackend();
      }
      const useMobileCloud = state.isCloudHosted && !state.pcBackendOnline;
      if (useMobileCloud) {
        const subId = `msub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await sendMobileCloudCommand({
          appendManualSubmission: {
            id: subId,
            url,
            dramaName,
            genre,
            targetAccount,
            likes,
            notes,
            submittedAt: new Date().toISOString(),
          },
        });
        document.getElementById('radTitle').value = '';
        document.getElementById('radUrl').value = '';
        if (document.getElementById('radNotes')) document.getElementById('radNotes').value = '';
        if (resBox) {
          resBox.innerHTML = `✅ <strong>☁️ 手机上传成功！</strong>「${esc(dramaName || '自选短剧')}」已写入云端队列，家里电脑后台 <strong>30 秒内</strong> 将自动解析短链接、AI 评估双号适配度并加入已审片库（稍后自动刷新展示结果）。`;
        }
        toast('☁️ 已提交云端！电脑 30 秒内自动入库并筛选账号', 'success');
        setTimeout(() => loadDashboard().catch(() => {}), 35000);
      } else {
        const res = await api('/api/radar/manual-submit', {
          method: 'POST',
          body: { url, dramaName, genre, targetAccount, likes, notes, pushWeb: true },
        });
        document.getElementById('radTitle').value = '';
        document.getElementById('radUrl').value = '';
        if (document.getElementById('radNotes')) document.getElementById('radNotes').value = '';
        const ev = res.evaluation || {};
        const accHtml = (ev.perAccount || [])
          .map((a) => {
            const color = a.fitLevel === '强烈推荐' ? '#16a34a' : a.fitLevel === '适合发布' ? '#2563eb' : a.fitLevel === '不建议' ? '#dc2626' : '#d97706';
            return `<div style="margin-top:4px;">• <strong>${esc(a.nickname)}</strong>：<span style="color:${color};font-weight:700;">${esc(a.fitLevel)}（${a.score}分）</span> — ${esc((a.reasons || []).join('；'))}</div>`;
          })
          .join('');
        if (resBox) {
          resBox.innerHTML = `✅ <strong>已入库并自动审核通过：${esc(res.dramaName || res.sourcePhotoId)}</strong>（识别题材：${esc(res.genre)}，最佳推荐：<strong>${esc(ev.bestAccountName || '-')}</strong>）${accHtml}`;
        }
        toast(`✅ 已入库「${res.dramaName}」· 推荐 ${ev.bestAccountName}`, 'success');
        await loadDashboard();
      }
    } catch (e) {
      if (resBox) resBox.innerHTML = `<span style="color:#dc2626;">⚠️ 提交失败：${esc(e.message)}</span>`;
      toast(e.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '📤 上传入库并 AI 筛选适配账号';
    }
  });

  // Promo catalog add
  document.getElementById('btnAddCatalog').addEventListener('click', async () => {
    try {
      const res = await api('/api/promo-catalog', {
        method: 'POST',
        body: {
          drama_name: document.getElementById('catDramaName').value.trim(),
          aliases: document.getElementById('catAliases').value.trim(),
          genre: document.getElementById('catGenre').value,
          platform_channel: document.getElementById('catChannel').value.trim(),
          promo_link: document.getElementById('catPromoLink').value.trim(),
          status: 'active',
        },
      });
      document.getElementById('catDramaName').value = '';
      document.getElementById('catAliases').value = '';
      toast(`可推广短剧${res.item.drama_name}已入库，已自动重新校验全部热剧！`, 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Upload raw video
  document.getElementById('btnUploadRaw').addEventListener('click', async () => {
    const fileInput = document.getElementById('studioUploadInput');
    if (!fileInput.files.length) return toast('请先选择本地授权原片 MP4 文件', 'warn');
    const fd = new FormData();
    fd.append('video', fileInput.files[0]);
    try {
      const res = await api('/api/media/upload', { method: 'POST', body: fd });
      toast(`原片上传成功：${res.file.filename} (${res.file.sizeMb} MB)`, 'success');
      fileInput.value = '';
      await loadDashboard();
      document.getElementById('studioRawSelect').value = res.file.fullPath;
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Generate breakthrough titles & pinned comments
  document.getElementById('btnGenCopy').addEventListener('click', async () => {
    const dramaName = document.getElementById('studioDramaSelect').value;
    if (!dramaName) return toast('请先在「爆款雷达 & 可推广库」录入至少一部可推广短剧', 'warn');
    const genre = document.getElementById('studioGenre').value;
    try {
      const res = await api('/api/studio/generate-copy', {
        method: 'POST',
        body: { drama_name: dramaName, genre },
      });
      const copy = res.copy;
      document.getElementById('studioCoverL1').value = copy.coverLine1;
      document.getElementById('studioCoverL2').value = copy.coverLine2;
      document.getElementById('taskTitleInput').value = copy.titles[0];
      document.getElementById('taskPinnedCommentInput').value = copy.pinnedComments[0];
      document.getElementById('generatedCopyOptions').innerHTML = `
        <div class="muted" style="margin-bottom:6px;font-weight:700;">点击下方备选爆款标题一键切换（已内置情绪冲突+站队提问+剧名）：</div>
        ${copy.titles
          .map(
            (t, idx) =>
              `<div class="copy-option" onclick="document.getElementById('taskTitleInput').value=${JSON.stringify(t)};document.getElementById('taskPinnedCommentInput').value=${JSON.stringify(copy.pinnedComments[idx] || copy.pinnedComments[0])}"><b>方案 ${idx + 1}：</b>${esc(t)}</div>`
          )
          .join('')}
      `;
      toast('已生成 3 套高分争议标题 + 置顶评论破冰话术 + 封面双行大字', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Process video via FFmpeg
  document.getElementById('btnProcessVideo').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const dramaName = document.getElementById('studioDramaSelect').value;
    const rawPath = document.getElementById('studioRawSelect').value;
    if (!dramaName) return toast('请先选择已核验可推广的短剧', 'warn');
    if (!rawPath) return toast('请先上传或选择本地授权原片视频', 'warn');

    btn.disabled = true;
    btn.textContent = 'FFmpeg 正在无损高画质去重切片...';
    try {
      const res = await api('/api/studio/process-video', {
        method: 'POST',
        body: {
          account_id: state.currentAccountId,
          drama_name: dramaName,
          raw_video_path: rawPath,
          start_sec: Number(document.getElementById('studioStartSec').value || 2),
          duration_sec: Number(document.getElementById('studioDurationSec').value || 210),
          crf: Number(document.getElementById('studioCrf').value || 18),
          speed_factor: Number(document.getElementById('studioSpeed').value || 1.015),
          mirror: document.getElementById('studioMirror').value === 'true',
          add_top_banner: document.getElementById('studioTopBanner').value === 'true',
          cover_line1: document.getElementById('studioCoverL1').value.trim(),
          cover_line2: document.getElementById('studioCoverL2').value.trim(),
        },
      });
      const r = res.result;
      document.getElementById('taskRawVideoPath').value = rawPath;
      document.getElementById('taskProcessedVideoPath').value = r.outputVideoPath;
      document.getElementById('taskCoverImagePath').value = r.outputCoverPath;
      document.getElementById('taskDurationSec').value = r.durationSec;
      document.getElementById('taskFingerprint').value = r.fingerprint;

      const outBox = document.getElementById('studioOutputBox');
      outBox.style.display = 'block';
      outBox.innerHTML = `
        <div class="flex-row" style="align-items:flex-start;">
          <img class="cover-preview" src="${r.coverUrl}" alt="生成的封面图" />
          <div style="flex:1;font-size:12.5px;">
            <div style="font-weight:800;color:#065f46;margin-bottom:4px;">✅ 高画质去重成片 &amp; 封面图生成成功！</div>
            <div>输出成片：<b>${esc(r.outputVideoName)}</b></div>
            <div>规格参数：${r.width}×${r.height} ｜ 时长 ${r.durationSec}秒 ｜ 码率 ${r.bitRateKbps}kbps (${esc(r.clarityPreset)})</div>
            <div>元数据强绑定：<code>KS_DRAMA:${esc(dramaName)}</code></div>
            <div>防重指纹：<code>${esc(r.fingerprint)}</code></div>
            <div style="margin-top:8px;"><a class="btn btn-sm btn-blue" href="${r.videoUrl}" target="_blank">▶ 预览成片</a></div>
          </div>
        </div>
      `;
      toast('高画质去重成片生成成功！可直接点击右侧「创建排期任务」', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '⚡ 执行 FFmpeg 高画质去重切片';
    }
  });

  // Slot selector updates scheduled_time
  document.getElementById('taskSlotSelect').addEventListener('change', (e) => {
    document.getElementById('taskScheduledTime').value = e.target.value;
  });

  // Create scheduled publish task
  document.getElementById('btnCreateScheduledTask').addEventListener('click', async () => {
    const dramaName = document.getElementById('studioDramaSelect').value;
    if (!dramaName) return toast('请先选择可推广短剧', 'warn');
    const slotSel = document.getElementById('taskSlotSelect');
    const slotOpt = slotSel.options[slotSel.selectedIndex];
    try {
      const res = await api('/api/tasks', {
        method: 'POST',
        body: {
          account_id: state.currentAccountId,
          drama_name: dramaName,
          promo_drama_name: dramaName,
          genre: document.getElementById('studioGenre').value,
          work_title: document.getElementById('taskTitleInput').value.trim(),
          pinned_comment: document.getElementById('taskPinnedCommentInput').value.trim(),
          cover_hook_line1: document.getElementById('studioCoverL1').value.trim(),
          cover_hook_line2: document.getElementById('studioCoverL2').value.trim(),
          raw_video_path: document.getElementById('taskRawVideoPath').value,
          processed_video_path: document.getElementById('taskProcessedVideoPath').value,
          cover_image_path: document.getElementById('taskCoverImagePath').value,
          video_duration_sec: Number(document.getElementById('taskDurationSec').value || 0),
          content_fingerprint: document.getElementById('taskFingerprint').value,
          slot_type: (slotOpt && slotOpt.dataset.type) || 'MANUAL',
          scheduled_time: document.getElementById('taskScheduledTime').value.trim(),
        },
      });
      toast(`排期任务 #${res.task.id} 已创建！三重一致性校验：${res.audit.status}`, res.audit.report.passed ? 'success' : 'warn');
      await loadDashboard();
      switchView('overview');
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Scheduler & Velocity checks
  const tickHandler = async () => {
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/scheduler/tick`, { method: 'POST' });
      const actCount = (res.outcome.actions || []).length;
      toast(`门禁检查完成：${res.outcome.gate.statusLabel}（处理到期任务 ${actCount} 条）`, res.outcome.gate.allow ? 'success' : 'warn');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  document.getElementById('btnTickScheduler').addEventListener('click', tickHandler);
  document.getElementById('btnRunGateCheckNow').addEventListener('click', tickHandler);

  document.getElementById('btnSubmitVelocitySample').addEventListener('click', async () => {
    const views = Number(document.getElementById('velViewsInput').value);
    if (!views && views !== 0) return toast('请输入当前最新播放量', 'warn');
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/velocity/sample`, {
        method: 'POST',
        body: { views, likes: Number(document.getElementById('velLikesInput').value || 0) },
      });
      const r = res.result;
      toast(`流速 ${r.viewsPerHour} 播放/小时 → ${r.decision === 'SURGING_PAUSE' ? '🟠 流量爬坡，已触发暂停避让！' : '🟢 流速平稳，允许放行'}`, r.decision === 'SURGING_PAUSE' ? 'warn' : 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Simulation helpers so user can immediately verify pause/resume behavior
  document.getElementById('btnSimulateSurge').addEventListener('click', async () => {
    const snaps = (state.dashboard && state.dashboard.velocitySnapshots) || [];
    const last = snaps[snaps.length - 1];
    const baseViews = last ? Number(last.views) : 3626;
    const baseMs = last ? new Date(last.recorded_at.replace(' ', 'T')).getTime() : Date.now() - 30 * 60000;
    const nextMs = Math.max(Date.now(), baseMs + 30 * 60000);
    const pad = (n) => String(n).padStart(2, '0');
    const d = new Date(nextMs);
    const ts = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/velocity/sample`, {
        method: 'POST',
        body: { views: baseViews + 900, likes: 12, recorded_at: ts },
      });
      toast(`模拟起量成功：折合 ${res.result.viewsPerHour} 播放/小时 → 已自动触发流量避让暂停！`, 'warn');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  document.getElementById('btnSimulateCalm').addEventListener('click', async () => {
    const snaps = (state.dashboard && state.dashboard.velocitySnapshots) || [];
    const last = snaps[snaps.length - 1];
    const baseViews = last ? Number(last.views) : 3626;
    const baseMs = last ? new Date(last.recorded_at.replace(' ', 'T')).getTime() : Date.now() - 30 * 60000;
    const nextMs = Math.max(Date.now(), baseMs + 30 * 60000);
    const pad = (n) => String(n).padStart(2, '0');
    const d = new Date(nextMs);
    const ts = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    try {
      const res = await api(`/api/accounts/${state.currentAccountId}/velocity/sample`, {
        method: 'POST',
        body: { views: baseViews + 20, likes: 12, recorded_at: ts },
      });
      toast(`模拟平稳采样：折合 ${res.result.viewsPerHour} 播放/小时 → ${res.result.gateOutcome.gate.statusLabel}`, 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  // Save account strategy settings
  document.getElementById('btnSaveAccountConfig').addEventListener('click', async () => {
    try {
      await api(`/api/accounts/${state.currentAccountId}/settings`, {
        method: 'PATCH',
        body: {
          daily_target_count: Number(document.getElementById('cfgDailyCount').value),
          min_interval_minutes: Number(document.getElementById('cfgMinInterval').value),
          mandatory_slots: [
            document.getElementById('cfgMand1').value.trim(),
            document.getElementById('cfgMand2').value.trim(),
          ].filter(Boolean),
          optional_slot: document.getElementById('cfgOptSlot').value.trim(),
          velocity_calm_checks: Number(document.getElementById('cfgCalmChecks').value),
          velocity_pause_gain_30m: Number(document.getElementById('cfgPauseGain').value),
          velocity_resume_gain_30m: Number(document.getElementById('cfgResumeGain').value),
        },
      });
      toast('排期与流量防打断策略已保存生效！', 'success');
      await loadDashboard();
    } catch (e) {
      toast(e.message, 'error');
    }
  });

  window.addEventListener('resize', () => {
    Object.values(state.charts).forEach((ch) => ch && ch.resize());
  });
}

(async function init() {
  applyTheme(state.theme, false);
  bindEvents();
  try {
    await loadDashboard();
  } catch (e) {
    toast(`初始化失败：${e.message}`, 'error');
  }

  // Silent 60-second auto-refresh so live 5-min velocity & play counts always stay current automatically
  setInterval(() => {
    if (document.hidden) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('.modal-backdrop.open')) return;
    loadDashboard().catch(() => {});
  }, 60 * 1000);
})();

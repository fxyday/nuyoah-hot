// ============================================================
// FEEDBACK & POPULARITY STORE · 蛋糕喜欢计数 + 用户新品建议箱 + 管理员数据看板
// 1. 纯静态部署开箱即用（localStorage 持久化）
// 2. 支持管理员配置可选云端 Webhook / EdgeOne Function 同步全站访客点赞与建议
// 3. 支持管理员一键导出 CSV 爆款排行表与建议清单
// ============================================================

const LIKES_KEY = 'atelier_cake_likes_v1';
const USER_LIKED_KEY = 'atelier_cake_user_liked_v1';
const SUGGESTIONS_KEY = 'atelier_cake_suggestions_v1';
const ENDPOINT_KEY = 'atelier_feedback_webhook_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
}

export function getWebhookUrl() {
  try { return localStorage.getItem(ENDPOINT_KEY) || ''; } catch (_) { return ''; }
}

export function setWebhookUrl(url) {
  try { localStorage.setItem(ENDPOINT_KEY, String(url || '').trim()); } catch (_) {}
}

function isStaticHost() {
  const h = (typeof location !== 'undefined' && location.hostname) ? location.hostname.toLowerCase() : '';
  return !h || h === 'localhost' || h === '127.0.0.1' || h.endsWith('.github.io');
}

function pushCloudAnalytics(payload) {
  if (isStaticHost()) return;
  try {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  } catch (_) {}
}

function pushToWebhook(eventType, data) {
  const url = getWebhookUrl();
  if (!url || !/^https?:\/\//i.test(url)) return;
  try {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, ts: Date.now(), ...data })
    }).catch(() => {});
  } catch (_) {}
}

export function getLikesMap() {
  return readJson(LIKES_KEY, {});
}

export function getUserLikedSet() {
  return new Set(readJson(USER_LIKED_KEY, []));
}

export function getLikeCount(cakeId) {
  const m = getLikesMap();
  return Number(m[cakeId] || 0);
}

export function isLikedByMe(cakeId) {
  return getUserLikedSet().has(cakeId);
}

export function toggleCakeLike(cakeId, cakeName = '') {
  const map = getLikesMap();
  const likedSet = getUserLikedSet();
  let liked = false;
  if (likedSet.has(cakeId)) {
    likedSet.delete(cakeId);
    map[cakeId] = Math.max(0, Number(map[cakeId] || 1) - 1);
    liked = false;
  } else {
    likedSet.add(cakeId);
    map[cakeId] = Number(map[cakeId] || 0) + 1;
    liked = true;
    pushToWebhook('cake_like', { cakeId, cakeName, count: map[cakeId] });
  }
  writeJson(LIKES_KEY, map);
  writeJson(USER_LIKED_KEY, Array.from(likedSet));
  pushCloudAnalytics({ action: 'like', cakeId, liked });
  return { liked, count: map[cakeId] };
}

export function getLikeRankings(cakesList) {
  const map = getLikesMap();
  return cakesList
    .map(c => ({
      id: c.id,
      no: c.no,
      name: c.name,
      tag: c.tag,
      likes: Number(map[c.id] || 0)
    }))
    .sort((a, b) => b.likes - a.likes || Number(a.no) - Number(b.no));
}

export function getTotalLikes() {
  const map = getLikesMap();
  return Object.values(map).reduce((s, n) => s + Number(n || 0), 0);
}

export function getSuggestions() {
  return readJson(SUGGESTIONS_KEY, []);
}

export function addSuggestion({ category = '想新增蛋糕款', content = '', contact = '', currentCake = '', cakeName = '' }) {
  const txt = String(content || '').trim();
  if (!txt) return null;
  const refCake = String(cakeName || currentCake || '').slice(0, 48);
  const item = {
    id: 'sug_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    category: String(category || '其他建议').slice(0, 20),
    content: txt.slice(0, 300),
    contact: String(contact || '').trim().slice(0, 60),
    currentCake: refCake,
    cakeName: refCake,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false })
  };
  const list = getSuggestions();
  list.unshift(item);
  writeJson(SUGGESTIONS_KEY, list.slice(0, 200));
  pushToWebhook('user_suggestion', item);
  pushCloudAnalytics({ action: 'feedback', category: item.category, content: item.content, contact: item.contact, cakeName: refCake });
  return item;
}

export function deleteSuggestion(id) {
  const list = getSuggestions().filter(x => x.id !== id);
  writeJson(SUGGESTIONS_KEY, list);
  return list;
}

function downloadCsv(filename, rows) {
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

export function exportLikesCsv(cakesList) {
  const ranks = getLikeRankings(cakesList);
  const rows = [['排名', '编号', '蛋糕名称', '标签', '喜欢次数']];
  ranks.forEach((r, idx) => rows.push([idx + 1, `No.${r.no}`, r.name, r.tag, r.likes]));
  downloadCsv(`纸上蛋糕_爆款喜欢排行_${new Date().toISOString().slice(0, 10)}.csv`, rows);
}

export function exportSuggestionsCsv() {
  const list = getSuggestions();
  const rows = [['提交时间', '建议类型', '参考款式', '用户建议与新品许愿', '联系方式/昵称']];
  list.forEach(s => rows.push([s.createdAt, s.category, s.currentCake, s.content, s.contact]));
  downloadCsv(`纸上蛋糕_用户建议箱_${new Date().toISOString().slice(0, 10)}.csv`, rows);
}

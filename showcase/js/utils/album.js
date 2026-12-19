// ============================================================
// MUSE BOX · 本地私人藏品卡册（localStorage 持久化收藏引擎）
// 记录每一次撕包抽卡 / 亲手定制的带唯一编号私物，支持回看、重新召唤到 3D 展台、筛选与删除
// ============================================================

const ALBUM_STORAGE_KEY = 'musebox_private_album_v2';
const MAX_ALBUM_ITEMS = 48;

export const RARITY_META = {
  SSR: { code: 'SSR', label: 'SSR · 珍珠贝母典藏', color: '#B5894B', bg: '#FDF6EA', border: '#E4C796' },
  SR:  { code: 'SR',  label: 'SR · 晨曦流金限定',  color: '#A97070', bg: '#FCF2F2', border: '#E7C1C1' },
  R:   { code: 'R',   label: 'R · 温柔奶油私物',   color: '#6E7D6B', bg: '#F2F6F1', border: '#C7D6C4' }
};

function safeRead() {
  try {
    const raw = localStorage.getItem(ALBUM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(list) {
  try {
    localStorage.setItem(ALBUM_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_ALBUM_ITEMS)));
    return true;
  } catch {
    // 若配额超限，裁剪最旧记录后重试
    try {
      localStorage.setItem(ALBUM_STORAGE_KEY, JSON.stringify(list.slice(0, Math.max(8, Math.floor(list.length / 2)))));
      return true;
    } catch {
      return false;
    }
  }
}

/** 将 HTMLImageElement / HTMLCanvasElement 压缩为适合 localStorage 的 260px 缩略图 */
export function compressSourceForAlbum(source) {
  try {
    if (!source) return '';
    if (typeof source === 'string' && source.startsWith('data:image/')) {
      return source.length < 48000 ? source : source;
    }
    const sw = source.naturalWidth || source.width || 240;
    const sh = source.naturalHeight || source.height || 240;
    const maxDim = 260;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const cvs = document.createElement('canvas');
    cvs.width = Math.max(60, Math.round(sw * scale));
    cvs.height = Math.max(60, Math.round(sh * scale));
    const ctx = cvs.getContext('2d');
    ctx.drawImage(source, 0, 0, cvs.width, cvs.height);
    return cvs.toDataURL('image/jpeg', 0.78);
  } catch {
    return '';
  }
}

export function getAlbumItems() {
  return safeRead();
}

export function getAlbumStats() {
  const items = safeRead();
  const ssr = items.filter(i => i.rarity === 'SSR').length;
  const sr = items.filter(i => i.rarity === 'SR').length;
  const r = items.filter(i => i.rarity === 'R').length;
  const uniqueTypes = new Set(items.map(i => i.artifactId)).size;
  return { total: items.length, ssr, sr, r, uniqueTypes };
}

/** 存入一条新收藏（按 serialNo 去重更新） */
export function saveAlbumItem(entry) {
  const list = safeRead();
  const now = Date.now();
  const record = {
    id: entry.id || `item_${now}_${Math.random().toString(36).slice(2, 6)}`,
    serialNo: entry.serialNo || `MB-2026-${String(Math.floor(1000 + Math.random() * 9000))}`,
    artifactId: entry.artifactId || 'pearlcard',
    rarity: RARITY_META[entry.rarity] ? entry.rarity : 'SSR',
    title: entry.title || 'LITTLE MEMORY',
    subtitle: entry.subtitle || '限量私物盲盒',
    toName: entry.toName || '亲爱的你',
    fromName: entry.fromName || '在乎你的人',
    scentNotes: entry.scentNotes || '前调：白桃晨露 · 中调：晚风白茶 · 后调：暖木雪松',
    noteText: entry.noteText || '',
    coords: entry.coords || 'MUSE ATELIER',
    photoThumb: entry.photoThumb || compressSourceForAlbum(entry.rawSource),
    materials: entry.materials ? { ...entry.materials } : null,
    createdAt: entry.createdAt || now
  };

  const existIdx = list.findIndex(x => x.serialNo === record.serialNo && x.artifactId === record.artifactId);
  if (existIdx >= 0) {
    list[existIdx] = { ...list[existIdx], ...record };
  } else {
    list.unshift(record);
  }
  safeWrite(list);
  return record;
}

export function removeAlbumItem(id) {
  const list = safeRead().filter(x => x.id !== id);
  safeWrite(list);
  return list;
}

export function clearAlbumItems() {
  safeWrite([]);
  return [];
}

export function formatAlbumDate(ts) {
  const d = new Date(ts || Date.now());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${day} ${hh}:${mm}`;
}

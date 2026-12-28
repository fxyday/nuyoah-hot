#!/usr/bin/env node
/**
 * Kuaishou Short-Drama 24/7 Cloud Closed-Loop Automation Runner (GitHub Actions / Headless Linux)
 * Runs with local PC completely OFF!
 *
 * Pipeline stages:
 *  1) Restore 4-account Kuaishou cookies from GitHub Secret `KUAISHOU_SESSIONS_B64` (+ optional `KUAISHOU_CHINA_PROXY`)
 *  2) Live Sync: Pull real followers, published works, views, likes & comments for all 4 accounts
 *  3) Positive Feedback & Single-Digit Defense Engine:
 *       - Expected vs Actual views/likes comparison (+15% ratcheting baseline)
 *       - Copy/Title vs Video/Duration/Track/Dedup root-cause attribution
 *       - Immediate URGENT HIDE alert for any 0~9 view (single-digit) work
 *       - Hard MAX-1-PER-DAY single-digit circuit breaker (2nd single-digit work halts auto-publish!)
 *       - Outputs `daily-drama-feedback.json` + `daily-drama-feedback-report.md`
 *  4) 4-Account Real-Time `/new-reco` Low-Fan Viral Drama Discovery:
 *       - Strict <=7.0d real publish time, <=50,000 fans (<=15k百/千粉 prioritized), >=300 likes (>=1000 prioritized)
 *       - 19-digit APP deep-link verification via m.kuaishou.com/fw/photo/{pid}
 *       - 6-factor 10k-view win-probability (`winProb10k`) scoring
 *  5) Cloud Auto-Publish (Accounts #1 予安星辰 & #2 拾光琥珀 when `KUAISHOU_CLOUD_AUTOPUBLISH=1`):
 *       - Mandatory pre-publish review & deep dedup (+14s start offset) after any 0/1-view work
 *       - 5~9 min HD 1080p FFmpeg dedup (NO BGM, NO top text banner, clean portrait cover)
 *       - Account #1 mounts official drama banner + A/B `#快来看短剧`; Account #2 pure drama name only
 *       - Safe CAPTCHA / anti-bot abort (never bypasses human verification!)
 */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DRAMA_JSON_PATH = path.join(REPO_ROOT, 'kuaishou-drama.json');
const FEEDBACK_JSON_PATH = path.join(REPO_ROOT, 'daily-drama-feedback.json');
const FEEDBACK_MD_PATH = path.join(REPO_ROOT, 'daily-drama-feedback-report.md');
const CLOUD_STATE_PATH = path.join(__dirname, 'cloud_feedback_state.json');
const CLOUD_STATUS_PATH = path.join(__dirname, 'cloud_run_status.json');
const CLOUD_INBOX_PATH = path.join(__dirname, 'cloud-candidates-inbox.json');
const CLOUD_STRATEGY_PATH = path.join(__dirname, 'dynamic_hunt_strategy.json');
const TMP_WORK_DIR = path.join(__dirname, '.tmp-cloud-media');

const PHASE_ARG = (process.argv.find((a) => a.startsWith('--phase=')) || '--phase=morning_hunt').split('=')[1];
// Hybrid Cloud+Local Division of Labor:
//   - PC ON (08:00~23:00): PC handles publishing (home IP, exact banner mount, AI portrait cover), 5-min velocity sync & warmup!
//   - Cloud 24/7 (especially 23:00~08:00 shutdown window!): Cloud focuses on Expected-vs-Actual review, rotating hunt keywords & finding fresh <=7d low-fan dramas!
//   - Cloud auto-publish is OFF by default ('0') unless explicitly enabled via Secret KUAISHOU_CLOUD_AUTOPUBLISH=1.
const CLOUD_AUTOPUBLISH = String(process.env.KUAISHOU_CLOUD_AUTOPUBLISH || '0') === '1';
const CHINA_PROXY = String(process.env.KUAISHOU_CHINA_PROXY || '').trim();

function cstDate(offsetDays = 0) {
  return new Date(Date.now() + 8 * 3600 * 1000 + offsetDays * 86400 * 1000);
}
function cstYmd(offsetDays = 0) {
  return cstDate(offsetDays).toISOString().slice(0, 10);
}
function cstIso() {
  return cstDate(0).toISOString().replace('T', ' ').slice(0, 19);
}
function cstHour() {
  return cstDate(0).getUTCHours();
}
function cstMin() {
  return cstDate(0).getUTCMinutes();
}
function normKey(s = '') {
  return String(s || '')
    .replace(/[《》【】\[\]()（）\s·,:：，。！？!?\-—_]/g, '')
    .toLowerCase();
}
function parseCnCount(raw) {
  if (typeof raw === 'number') return Math.round(raw);
  const s = String(raw || '').trim().replace(/,/g, '');
  if (!s) return 0;
  const m = s.match(/([\d.]+)\s*(万|w|W|千|k|K)?/);
  if (!m) return 0;
  let n = parseFloat(m[1]);
  if (m[2] === '万' || m[2] === 'w' || m[2] === 'W') n *= 10000;
  else if (m[2] === '千' || m[2] === 'k' || m[2] === 'K') n *= 1000;
  return Math.round(n);
}
function formatTsMsCst(tsMs) {
  const d = new Date(Number(tsMs) + 8 * 3600 * 1000);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}
function readJsonSafe(fp, fallback) {
  try {
    if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {}
  return fallback;
}
function writeJsonSafe(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2), 'utf8');
}
function execFileAsync(cmd, args, timeoutMs = 240000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        err.stdout = stdout;
        err.stderr = stderr;
        return reject(err);
      }
      resolve({ stdout, stderr });
    });
  });
}

// Track classifier matching local learningEngine.js
const SUB_NICHES = [
  { subNiche: '男频·古装历史/权谋赘婿', channel: '男频', genre: '古装玄幻', re: /大唐|憨婿|太子妃|皇帝|朝堂|权谋|世子|王爷|朕|登基/i },
  { subNiche: '女频·古风宅斗/宫斗穿越', channel: '女频', genre: '古装玄幻', re: /山野锦绣妻|宫斗|宅斗|嫡女|庶女|皇后|王妃|替嫁|和离|贵妃/i },
  { subNiche: '男频·战神护短/保镖大佬', channel: '男频', genre: '现实底层逆袭', re: /黑龙|卸甲|战神|龙王|保镖|护母|护女|特种兵|兵王|大佬归来|镇北|全馆封锁/i },
  { subNiche: '男频·都市异能/鉴宝神瞳', channel: '男频', genre: '现实底层逆袭', re: /透视|神瞳|鉴宝|神医|黄金瞳|赌石|系统|金手指|异能|修仙/i },
  { subNiche: '男频·年代赶山打猎/致富', channel: '男频', genre: '年代农村亲情', re: /赶山|打猎|猎王|猎户|逐猎|打渔|雪山|东北|进山|开荒|黑河|早市|再返八零/i },
  { subNiche: '女频·甜宠闪婚/豪门虐恋', channel: '女频', genre: '霸总玛丽苏', re: /霸总|总裁|闪婚|联姻|娇妻|白月光|追妻|虐恋|前夫|离书|护短教授|结婚证|甜宠/i },
  { subNiche: '女频·萌宝锦鲤/团宠福星', channel: '女频', genre: '萌宝锦鲤', re: /萌娃|萌宝|福宝|小锦鲤|锦鲤|福星|团宠|小珍珠|小公主|乖宝|千金|爹地/i },
  { subNiche: '女频·婆媳反击/家庭爽剧', channel: '女频', genre: '婆媳家庭矛盾', re: /婆媳|婆婆|儿媳|公婆|辣媳|婆家|小姑子|彩礼|分家|账本|全职妈妈|离婚|出轨|保姆/i },
  { subNiche: '女频·大女主自立/职场商战', channel: '女频', genre: '现实家庭伦理', re: /大女主|我的规矩|我定价|女总裁|秦太太|公主归位|女王|独立女性/i },
  { subNiche: '男频·都市现实逆袭/隐富归乡', channel: '男频', genre: '现实底层逆袭', re: /逆袭|打脸|隐富|布衣归家|假死|藏锋|超跑|首富|工地|外卖|保安|穷小子|翻盘|白背心|讨债大哥/i },
  { subNiche: '双频·年代乡村/苦情真情', channel: '双频现实', genre: '年代农村亲情', re: /年代|农村|乡村|七零|八零|九零|苦情|进厂|打工|回村|老家|母亲|奶奶|寻子|认亲|洪水|恩情|茶山|抱娃/i },
];
const VERTICAL_PROFILES = {
  1: {
    label: '男频/现实向·底层逆袭 & 年代带娃亲情',
    primary: ['男频·都市现实逆袭/隐富归乡', '双频·年代乡村/苦情真情', '双频·现实亲情觉醒/悬疑反转'],
    secondary: ['女频·萌宝锦鲤/团宠福星', '男频·年代赶山打猎/致富', '男频·战神护短/保镖大佬'],
    forbidden: ['女频·甜宠闪婚/豪门虐恋', '女频·古风宅斗/宫斗穿越', '男频·古装历史/权谋赘婿', '女频·婆媳反击/家庭爽剧', '女频·大女主自立/职场商战'],
  },
  2: {
    label: '纯男频·战神护短 & 都市热血逆袭',
    primary: ['男频·战神护短/保镖大佬', '男频·都市现实逆袭/隐富归乡', '双频·现实亲情觉醒/悬疑反转'],
    secondary: ['男频·年代赶山打猎/致富', '男频·都市异能/鉴宝神瞳'],
    forbidden: ['女频·婆媳反击/家庭爽剧', '女频·甜宠闪婚/豪门虐恋', '女频·古风宅斗/宫斗穿越', '女频·大女主自立/职场商战', '女频·萌宝锦鲤/团宠福星', '男频·古装历史/权谋赘婿'],
  },
  3: {
    label: '纯女频·现实情感逆袭 & 婆媳大女主爽剧',
    primary: ['双频·现实亲情觉醒/悬疑反转', '女频·婆媳反击/家庭爽剧', '女频·大女主自立/职场商战', '女频·萌宝锦鲤/团宠福星'],
    secondary: ['双频·年代乡村/苦情真情'],
    forbidden: ['男频·战神护短/保镖大佬', '男频·年代赶山打猎/致富', '男频·都市异能/鉴宝神瞳', '男频·古装历史/权谋赘婿', '男频·都市现实逆袭/隐富归乡'],
  },
  4: {
    label: '纯男频·年代赶山打猎 & 隐世藏锋逆袭',
    primary: ['男频·年代赶山打猎/致富', '男频·都市现实逆袭/隐富归乡', '男频·都市异能/鉴宝神瞳'],
    secondary: ['男频·战神护短/保镖大佬', '双频·年代乡村/苦情真情'],
    forbidden: ['女频·甜宠闪婚/豪门虐恋', '女频·婆媳反击/家庭爽剧', '女频·大女主自立/职场商战', '女频·萌宝锦鲤/团宠福星', '女频·古风宅斗/宫斗穿越', '男频·古装历史/权谋赘婿'],
  },
};

function classifyVertical(text = '') {
  for (const r of SUB_NICHES) {
    if (r.re.test(text)) return { subNiche: r.subNiche, channel: r.channel, genre: r.genre };
  }
  return { subNiche: '双频·现实亲情觉醒/悬疑反转', channel: '双频现实', genre: '现实家庭伦理' };
}

function predictWinProb10k(accountId, cand) {
  const vp = VERTICAL_PROFILES[accountId] || VERTICAL_PROFILES[1];
  const vi = classifyVertical(`${cand.extracted_drama_name || ''} ${cand.raw_title || ''}`);
  if (vp.forbidden.includes(vi.subNiche)) {
    return { winProb10k: 5, winTier: 'B 淘汰(<50%)', mismatch: true, subNiche: vi.subNiche, genre: vi.genre, reasons: [`🚫跨频禁发(${vi.subNiche})`] };
  }
  const likes = Number(cand.likes || 0);
  const followers = Number(cand.source_author_followers || 0);
  const ageDays = Number(cand.age_days ?? 1);
  const durSec = Number(cand.duration_sec || 0);
  const ratio = followers > 0 ? likes / Math.max(200, followers) : 0;
  let p = 32;
  const reasons = [];
  if (followers > 50000) p -= 24;
  else if (followers > 0 && followers <= 5000 && likes >= 1000 && ratio >= 0.4) { p += 24; reasons.push(`🔥百/千粉千赞核爆(${followers}粉/${likes}赞/${ratio.toFixed(2)}x)`); }
  else if (followers > 0 && followers <= 15000 && likes >= 500 && ratio >= 0.25) { p += 18; reasons.push(`🔥低粉高杠杆(${followers}粉/${ratio.toFixed(2)}x)`); }
  else if (followers > 0 && followers <= 25000 && likes >= 300) { p += 11; reasons.push(`⭐小号起爆(${followers}粉/${likes}赞)`); }

  if (ageDays <= 2.0) { p += 14; reasons.push(`⚡48h主升浪(${ageDays}天)`); }
  else if (ageDays <= 4.0) { p += 9; reasons.push(`📈4天热浪期(${ageDays}天)`); }
  else if (ageDays > 7.0) p -= 30;

  if (vp.primary.includes(vi.subNiche)) { p += 12; reasons.push('🎯垂直主攻小类匹配'); }
  else if (vp.secondary.includes(vi.subNiche)) p += 6;

  if (durSec >= 360 && durSec <= 660) { p += 10; reasons.push(`⏱️黄金时长${(durSec / 60).toFixed(1)}分`); }
  else if (durSec >= 270 && durSec < 360) p += 5;
  else if (durSec > 0 && durSec < 210) p -= 18;

  if (likes >= 2000) p += 9;
  else if (likes >= 1000) p += 6;
  else if (likes >= 500) p += 3;
  else if (likes < 300) p -= 14;

  const winProb10k = Math.max(5, Math.min(92, Math.round(p)));
  const winTier = winProb10k >= 80 ? 'S+ 冲万首选(≥80%)' : winProb10k >= 70 ? 'S 高胜率(70~79%)' : winProb10k >= 50 ? 'A 潜力观察(50~69%)' : 'B 淘汰(<50%)';
  return { winProb10k, winTier, mismatch: false, subNiche: vi.subNiche, genre: vi.genre, reasons: reasons.slice(0, 4) };
}

function loadSessionsFromSecret() {
  const b64 = String(process.env.KUAISHOU_SESSIONS_B64 || '').trim();
  if (!b64) return null;
  try {
    const raw = zlib.gunzipSync(Buffer.from(b64, 'base64')).toString('utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('[CloudSession Decode Error]', e.message);
    return null;
  }
}

async function fetchMobileMeta(pid) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), 9000);
  try {
    const resp = await fetch(`https://m.kuaishou.com/fw/photo/${encodeURIComponent(pid)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13; V2241A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
      redirect: 'follow',
      signal: ctrl.signal,
    });
    clearTimeout(tm);
    if (!resp.ok) return { ok: false };
    const html = await resp.text();
    const deleted = /该作品不存在|作品已删除|作品已下架|找不到该作品/.test(html);
    const mId = html.match(/"photoId"\s*:\s*"(\d{12,22})"/);
    const numericPhotoId = mId && mId[1] ? String(mId[1]) : '';
    const hasPlayableMp4 = /kwimgs\.com|kwaicdn\.com|"photoUrl"|"mainMvUrls"/i.test(html);
    const mMp4 = html.match(/"(?:url|photoUrl)"\s*:\s*"(https?:\\\/\\\/[^"]+?\.mp4[^"]*)"/i) || html.match(/(https:\/\/[^"'\s\\]+?kwaicdn\.com[^"'\s\\]+?\.mp4[^"'\s\\]*)/i);
    let mp4Url = '';
    if (mMp4 && mMp4[1]) {
      try { mp4Url = JSON.parse(`"${mMp4[1]}"`); } catch { mp4Url = mMp4[1].replace(/\\\//g, '/').replace(/\\u002F/gi, '/'); }
    }
    const mDur = html.match(/"duration"\s*:\s*(\d{2,7})/);
    let durationSec = 0;
    if (mDur && mDur[1]) {
      const d = Number(mDur[1]);
      durationSec = d > 10000 ? Math.round(d / 1000) : Math.round(d);
    }
    const mTs = html.match(/"timestamp"\s*:\s*(\d{10,13})/) || html.match(/"createTime"\s*:\s*(\d{10,13})/);
    let publishedAt = '';
    let ageDays = null;
    if (mTs && mTs[1]) {
      const ms = mTs[1].length === 10 ? Number(mTs[1]) * 1000 : Number(mTs[1]);
      if (ms > 1577836800000 && ms <= Date.now() + 86400000) {
        publishedAt = formatTsMsCst(ms);
        ageDays = Number(Math.max(0.02, (Date.now() - ms) / 86400000).toFixed(2));
      }
    }
    const mCap = html.match(/"caption"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    let caption = '';
    if (mCap && mCap[1]) {
      try { caption = JSON.parse(`"${mCap[1]}"`); } catch { caption = mCap[1]; }
    }
    return { ok: !deleted && Boolean(numericPhotoId) && hasPlayableMp4, deleted, numericPhotoId, hasPlayableMp4, mp4Url, durationSec, publishedAt, ageDays, caption };
  } catch {
    clearTimeout(tm);
    return { ok: false };
  }
}

function extractDramaNameSimple(caption = '') {
  const cleaned = String(caption || '')
    .replace(/#[^\s#]+/g, ' ')
    .replace(/@[^\s@]+/g, ' ')
    .replace(/[《》「」【】]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length < 2 || /^(热门短剧|短剧推荐|好剧推荐|快来看短剧|精彩片段|大结局|完整版|短剧|小妞|看剧)$/.test(cleaned)) {
    return '';
  }
  return cleaned.slice(0, 22);
}

/**
 * Step 1: Sync all 4 accounts' latest live works, views, likes & followers in cloud Chromium!
 */
async function syncAccountWorksInCloud(browser, accBundle, sessionEntry) {
  const acc = accBundle.account || {};
  const eid = String((sessionEntry && sessionEntry.eid) || acc.eid || '').trim();
  if (!eid) return { ok: false, reason: 'no_eid' };

  const ctxOpts = {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
  };
  if (CHINA_PROXY) ctxOpts.proxy = { server: CHINA_PROXY };
  const context = await browser.newContext(ctxOpts);
  if (sessionEntry && Array.isArray(sessionEntry.cookies) && sessionEntry.cookies.length) {
    await context.addCookies(sessionEntry.cookies).catch(() => {});
  }
  const page = await context.newPage();
  const capturedFeeds = [];
  let fansCount = Number(acc.followers || 0);
  let totalWorks = Number(acc.total_works || 0);
  let blockedVerify = false;

  page.on('response', async (res) => {
    const u = res.url();
    if (!u.includes('/rest/v/profile/') && !u.includes('/graphql')) return;
    if (!(res.headers()['content-type'] || '').includes('json')) return;
    try {
      const j = await res.json();
      const up = j && j.data && j.data.visionProfile && j.data.visionProfile.userProfile;
      if (up && up.ownerCount) {
        const f = parseCnCount(up.ownerCount.fan);
        const p = parseCnCount(up.ownerCount.photo_public ?? up.ownerCount.photo);
        if (f > 0) fansCount = f;
        if (p > 0) totalWorks = p;
      }
      const feeds = (j && j.feeds) || (j && j.data && j.data.visionProfilePhotoList && j.data.visionProfilePhotoList.feeds) || [];
      for (const item of feeds) {
        const ph = item && item.photo ? item.photo : item;
        if (ph && ph.id && /^3x/i.test(String(ph.id))) capturedFeeds.push(ph);
      }
    } catch {}
  });

  try {
    await page.goto(`https://www.kuaishou.com/profile/${encodeURIComponent(eid)}`, { waitUntil: 'domcontentloaded', timeout: 18000 }).catch(() => {});
    await page.waitForTimeout(2800);
    blockedVerify = await page.evaluate(() => /安全验证|拖动滑块|人机验证|验证码/.test((document.body && document.body.innerText) || '')).catch(async () => {
      await page.waitForTimeout(1800);
      return page.evaluate(() => /安全验证|拖动滑块|人机验证|验证码/.test((document.body && document.body.innerText) || '')).catch(() => false);
    });
    if (!blockedVerify) {
      await page.mouse.wheel(0, 1600);
      await page.waitForTimeout(1600);
      if (capturedFeeds.length === 0) {
        await page.waitForTimeout(2200);
        await page.mouse.wheel(0, 1800);
        await page.waitForTimeout(1400);
      }
    }
  } finally {
    await page.close().catch(() => {});
    await context.close().catch(() => {});
  }

  if (blockedVerify) return { ok: false, blockedVerify: true, reason: 'kuaishou_verify_gate' };

  // Merge newly synced works into accBundle.allWorks
  acc.followers = fansCount;
  acc.total_works = totalWorks;
  acc.last_synced_at = cstIso();
  const existingWorks = Array.isArray(accBundle.allWorks) ? accBundle.allWorks : [];
  const byPid = new Map(existingWorks.map((w) => [String(w.photo_id || ''), w]));
  let updated = 0;
  for (const ph of capturedFeeds) {
    const pid = String(ph.id || '').trim();
    const views = parseCnCount(ph.viewCount ?? ph.realViewCount ?? 0);
    const likes = parseCnCount(ph.realLikeCount ?? ph.likeCount ?? 0);
    const comments = parseCnCount(ph.commentCount ?? 0);
    const durRaw = Number(ph.duration || 0);
    const durSec = durRaw > 10000 ? Math.round(durRaw / 1000) : Math.round(durRaw);
    const rawTs = Number(ph.timestamp || 0);
    const tsMs = rawTs > 1e12 ? rawTs : (rawTs > 1e9 ? rawTs * 1000 : 0);
    const pubTime = tsMs > 1e12 ? formatTsMsCst(tsMs) : cstIso();
    const caption = String(ph.caption || '').trim();
    const dName = extractDramaNameSimple(caption) || caption.slice(0, 20);
    const prev = byPid.get(pid);
    if (prev) {
      if (views > Number(prev.views || 0)) prev.views = views;
      if (likes > Number(prev.likes || 0)) prev.likes = likes;
      if (comments > Number(prev.comments || 0)) prev.comments = comments;
      if (!prev.drama_name && dName) prev.drama_name = dName;
      prev.updated_at = cstIso();
      updated += 1;
    } else {
      const vInfo = classifyVertical(`${dName} ${caption}`);
      const newWork = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        account_id: acc.id,
        photo_id: pid,
        work_url: `https://www.kuaishou.com/short-video/${pid}`,
        title: caption || dName,
        drama_name: dName,
        genre: vInfo.genre,
        publish_time: pubTime,
        duration_sec: durSec,
        views,
        likes,
        comments,
        is_paid_promo: 0,
        is_duplicate_flagged: 0,
        updated_at: cstIso(),
      };
      existingWorks.unshift(newWork);
      byPid.set(pid, newWork);
      updated += 1;
    }
  }
  existingWorks.sort((a, b) => String(b.publish_time || '').localeCompare(String(a.publish_time || '')));
  accBundle.allWorks = existingWorks;
  return { ok: true, followers: fansCount, worksSynced: capturedFeeds.length, updated };
}

/**
 * Step 2: Cloud Expected-vs-Actual Positive Feedback & Single-Digit Defense Engine
 * (Exact parity with local positiveFeedbackEngine.js!)
 */
function runCloudPositiveFeedback(snapshot) {
  const nowStr = cstIso();
  const todayYmd = cstYmd(0);
  const yesterdayYmd = cstYmd(-1);
  const nowMs = Date.now();
  const bundles = Array.isArray(snapshot.accounts) ? snapshot.accounts : [];
  const state = readJsonSafe(CLOUD_STATE_PATH, { updatedAt: '', accounts: {}, dailyReportsHistory: [] });

  // Global 7-day works map across accounts
  const cutoff7dYmd = cstYmd(-7);
  const allRecent7d = [];
  for (const b of bundles) {
    for (const w of b.allWorks || []) {
      if (Number(w.is_paid_promo || 0) === 0 && Number(w.is_duplicate_flagged || 0) === 0 && String(w.publish_time || '').slice(0, 10) >= cutoff7dYmd) {
        allRecent7d.push({ account_id: b.account.id, drama_name: w.drama_name || w.title, views: Number(w.views || 0) });
      }
    }
  }

  const accountReports = [];
  const urgentHideAlerts = [];

  for (const b of bundles) {
    const acc = b.account;
    const organicWorks = (b.allWorks || [])
      .filter((w) => Number(w.is_paid_promo || 0) === 0 && Number(w.is_duplicate_flagged || 0) === 0)
      .sort((x, y) => String(y.publish_time || '').localeCompare(String(x.publish_time || '')));

    const followers = Number(acc.followers || 0);
    const stageBase =
      followers < 300
        ? { tier: '冷启冲500粉期', floorViews: 1200, targetLikeRatePct: 0.9, targetComments: 2 }
        : followers < 1000
        ? { tier: '爬坡冲千粉期', floorViews: 2000, targetLikeRatePct: 1.0, targetComments: 4 }
        : { tier: '千粉变现冲万播期', floorViews: 3200, targetLikeRatePct: 1.0, targetComments: 6 };
    const validForBase = organicWorks.filter((w) => Number(w.views || 0) >= 50).slice(0, 8).map((w) => Math.min(20000, Number(w.views || 0)));
    const rollingBaselineViews = validForBase.length ? Math.round(validForBase.reduce((s, v) => s + v, 0) / validForBase.length) : stageBase.floorViews;
    const expectedViews = Math.min(12000, Math.max(stageBase.floorViews, Math.round(rollingBaselineViews * 1.15)));
    const expectedLikes = Math.max(8, Math.round((expectedViews * stageBase.targetLikeRatePct) / 100));
    const expectedKpis = {
      tier: stageBase.tier,
      rollingBaselineViews,
      expectedViews,
      expectedLikes,
      expectedLikeRatePct: stageBase.targetLikeRatePct,
      expectedComments: stageBase.targetComments,
      breakoutTargetViews: 10000,
    };

    // Single-Digit Defense (today works age >= 45m with views <= 9)
    const todayWorks = organicWorks.filter((w) => String(w.publish_time || '').slice(0, 10) === todayYmd);
    const singleDigitWorks = [];
    for (const w of todayWorks) {
      const pMs = Date.parse(String(w.publish_time || '').replace(' ', 'T') + '+08:00');
      const ageMin = Number.isFinite(pMs) ? Math.max(0, Math.round((nowMs - pMs) / 60000)) : 999;
      if (Number(w.views || 0) <= 9 && ageMin >= 45) {
        singleDigitWorks.push({ ...w, ageMin, views: Number(w.views || 0) });
      }
    }
    let carryoverSingleDigit = null;
    if (todayWorks.length === 0 && organicWorks[0] && Number(organicWorks[0].views || 0) <= 9) {
      const pMs = Date.parse(String(organicWorks[0].publish_time || '').replace(' ', 'T') + '+08:00');
      if (Number.isFinite(pMs) && (nowMs - pMs) / 3600000 <= 36) {
        carryoverSingleDigit = { ...organicWorks[0], ageMin: Math.round((nowMs - pMs) / 60000), views: Number(organicWorks[0].views || 0) };
      }
    }
    const todaySingleDigitCount = singleDigitWorks.length;
    const circuitBreakerTripped = todaySingleDigitCount >= 2;
    const mandatoryPrePublishReview = todaySingleDigitCount >= 1 || Boolean(carryoverSingleDigit);
    const accUrgentHides = [
      ...singleDigitWorks.map((w) => ({
        accountId: acc.id,
        nickname: acc.nickname,
        photoId: w.photo_id || '',
        dramaName: w.drama_name || w.title || '未命名作品',
        views: w.views,
        publishTime: w.publish_time,
        urgency: 'TODAY_URGENT',
        reason: `今日发布满 ${w.ageMin} 分钟仍仅 ${w.views} 播（个位数冷启异常），请尽快去快手隐藏！`,
      })),
      ...(carryoverSingleDigit
        ? [{
            accountId: acc.id,
            nickname: acc.nickname,
            photoId: carryoverSingleDigit.photo_id || '',
            dramaName: carryoverSingleDigit.drama_name || carryoverSingleDigit.title || '未命名作品',
            views: carryoverSingleDigit.views,
            publishTime: carryoverSingleDigit.publish_time,
            urgency: 'RECENT_CARRYOVER',
            reason: `上一条作品仅 ${carryoverSingleDigit.views} 播，建议优先隐藏并在发下一条前完成深度纠偏！`,
          }]
        : []),
    ];
    urgentHideAlerts.push(...accUrgentHides);

    const ownCount7d = new Map();
    const otherNorms7d = new Set();
    for (const rw of allRecent7d) {
      const nk = normKey(rw.drama_name);
      if (!nk) continue;
      if (rw.account_id === acc.id) ownCount7d.set(nk, (ownCount7d.get(nk) || 0) + 1);
      else otherNorms7d.add(nk);
    }

    let focusWorks = organicWorks.filter((w) => {
      const d = String(w.publish_time || '').slice(0, 10);
      return d === todayYmd || d === yesterdayYmd;
    });
    if (!focusWorks.length) focusWorks = organicWorks.slice(0, 4);

    const vp = VERTICAL_PROFILES[acc.id] || VERTICAL_PROFILES[1];
    const copyFindings = [];
    const videoFindings = [];
    const hardBlockedDramaNorms14d = [];
    const subNicheDeltas = {};
    const diagnosedWorks = focusWorks.slice(0, 6).map((w) => {
      const views = Number(w.views || 0);
      const likes = Number(w.likes || 0);
      const comments = Number(w.comments || 0);
      const durSec = Number(w.duration_sec || 0);
      const dn = String(w.drama_name || w.title || '').replace(/[《》]/g, '').trim();
      const nk = normKey(dn);
      const vi = classifyVertical(`${dn} ${w.title || ''}`);
      const likeRatePct = views > 0 ? Number(((likes / views) * 100).toFixed(2)) : 0;
      const viewsPct = Math.round((views / Math.max(1, expectedViews)) * 100);
      const hasCommercialTags = /#(快来看短剧|短剧推荐|热门短剧|快嘴唠唠剧|好剧推荐)/.test(String(w.title || ''));
      let verdictCode = 'ON_TRACK';
      let verdictLabel = '✅ 符合预期';
      const cIss = [];
      const vIss = [];
      if (views <= 9) {
        verdictCode = 'SINGLE_DIGIT_CRITICAL';
        verdictLabel = '🚨 个位数冷启异常（需立即隐藏+强制纠偏）';
        if (nk && !hardBlockedDramaNorms14d.includes(nk)) hardBlockedDramaNorms14d.push(nk);
        subNicheDeltas[vi.subNiche] = Math.max(-18, (subNicheDeltas[vi.subNiche] || 0) - 8);
        if ((ownCount7d.get(nk) || 0) >= 2) vIss.push(`同号7天内重复发《${dn}》触发冷启判重`);
        if (otherNorms7d.has(nk)) vIss.push(`矩阵他号7天内刚发过《${dn}》撞车`);
        if (vp.forbidden.includes(vi.subNiche)) vIss.push(`跨频错配【${vi.subNiche}】`);
        if (!acc.can_promote_drama && hasCommercialTags) cIss.push('冲粉号误带商业标签触发限流');
        if (!vIss.length && !cIss.length) vIss.push('片头指纹重复或素材冷启未起量，下条强制跳过片头14s深度去重');
      } else if (views >= expectedViews * 1.2 || views >= 10000) {
        verdictCode = 'EXCEEDED_EXPECTATION';
        verdictLabel = views >= 10000 ? '🏆 破万超级爆款' : '🔥 超预期起爆';
        subNicheDeltas[vi.subNiche] = Math.min(18, (subNicheDeltas[vi.subNiche] || 0) + 10);
      } else if (views < expectedViews * 0.75) {
        verdictCode = 'BELOW_EXPECTATION';
        if (likeRatePct >= expectedKpis.expectedLikeRatePct * 0.85 && likes >= 3) {
          verdictLabel = '📝 未达预期 · 主因偏「文案/标题/封面点击」';
          cIss.push(`点赞率 ${likeRatePct}% 正常但播放仅 ${views}（达成率 ${viewsPct}%），需优化标题与主角大特写封面`);
        } else {
          verdictLabel = '🎬 未达预期 · 主因偏「视频/题材/原片爆度」';
          vIss.push(`播放 ${views}（达成率 ${viewsPct}%）且点赞率仅 ${likeRatePct}%，下条严选千粉高赞粉比6~10分钟长片`);
        }
      }
      for (const x of cIss) if (!copyFindings.includes(x)) copyFindings.push(x);
      for (const x of vIss) if (!videoFindings.includes(x)) videoFindings.push(x);
      return {
        workId: w.id,
        photoId: w.photo_id || '',
        dramaName: dn,
        title: w.title || dn,
        subNiche: vi.subNiche,
        publishTime: w.publish_time,
        durationSec: durSec,
        actual: { views, likes, comments, likeRatePct },
        expected: { views: expectedViews, likes: expectedLikes, likeRatePct: expectedKpis.expectedLikeRatePct },
        achievement: { viewsPct, likesPct: Math.round((likes / Math.max(1, expectedLikes)) * 100) },
        verdictCode,
        verdictLabel,
        copyIssues: cIss,
        videoIssues: vIss,
      };
    });

    const fViews = diagnosedWorks.reduce((s, d) => s + d.actual.views, 0);
    const fLikes = diagnosedWorks.reduce((s, d) => s + d.actual.likes, 0);
    const avgViews = diagnosedWorks.length ? Math.round(fViews / diagnosedWorks.length) : 0;
    const avgLikeRatePct = fViews > 0 ? Number(((fLikes / fViews) * 100).toFixed(2)) : 0;
    const recent3 = organicWorks.slice(0, 3);
    const prev3 = organicWorks.slice(3, 6);
    const r3Avg = recent3.length ? Math.round(recent3.reduce((s, w) => s + Number(w.views || 0), 0) / recent3.length) : 0;
    const p3Avg = prev3.length ? Math.round(prev3.reduce((s, w) => s + Number(w.views || 0), 0) / prev3.length) : 0;
    const momentumPct = p3Avg > 0 ? Math.round(((r3Avg - p3Avg) / p3Avg) * 100) : 0;

    const nextActionPlan = [];
    if (circuitBreakerTripped) {
      nextActionPlan.push(`🚨【精准度熔断】今日已出现 ${todaySingleDigitCount} 条个位数播放（超红线），已暂停今日自动发片！`);
    } else if (mandatoryPrePublishReview) {
      nextActionPlan.push(`⚠️【发前强制纠偏已激活】已拉黑低播旧剧 + 开启跳过片头14s深度去重 + 下条严选≥75%破万率新剧！`);
    }
    if (copyFindings.length) nextActionPlan.push(`📝 文案改进：${copyFindings[0]}`);
    if (videoFindings.length) nextActionPlan.push(`🎬 视频改进：${videoFindings[0]}`);
    if (!nextActionPlan.length) nextActionPlan.push(`🚀 正反馈冲高：下条预期 ${expectedViews} 播 / ${expectedLikes} 赞（较基线 +15%）`);

    const nextMutations = {
      updatedAt: nowStr,
      minWinProb10kRequired: mandatoryPrePublishReview ? 75 : 60,
      forceDeepDedupOffset: mandatoryPrePublishReview,
      recommendedStartSecOffset: mandatoryPrePublishReview ? 14 : 4,
      preferredTitleMode: acc.can_promote_drama ? 'ab' : 'no_tag',
      subNicheDeltas,
      hardBlockedDramaNorms14d,
      circuitBreakerTripped,
      targetNextViews: expectedViews,
      targetNextLikes: expectedLikes,
    };
    state.accounts[String(acc.id)] = nextMutations;

    accountReports.push({
      accountId: acc.id,
      nickname: acc.nickname,
      followers,
      canPromote: Boolean(acc.can_promote_drama),
      verticalPosition: vp.label,
      expectedKpis,
      defense: {
        date: todayYmd,
        todaySingleDigitCount,
        maxAllowedPerDay: 1,
        circuitBreakerTripped,
        mandatoryPrePublishReview,
        urgentHideList: accUrgentHides,
        statusLabel: circuitBreakerTripped
          ? `🚨 已熔断（今日个位数 ${todaySingleDigitCount}/1 · 暂停自动发）`
          : todaySingleDigitCount === 1
          ? `⚠️ 一级警戒（今日个位数 1/1 · 发前强制复盘+S+严选）`
          : carryoverSingleDigit
          ? `🔍 上条个位数预警（发前强制纠偏）`
          : `✅ 正常（今日个位数 0/1）`,
      },
      summary: {
        focusCount: diagnosedWorks.length,
        avgViews,
        expectedViews,
        viewsAchievementPct: Math.round((avgViews / Math.max(1, expectedViews)) * 100),
        totalLikes: fLikes,
        avgLikeRatePct,
        expectedLikeRatePct: expectedKpis.expectedLikeRatePct,
        recent3AvgViews: r3Avg,
        prev3AvgViews: p3Avg,
        momentumPct,
      },
      copyFindings: copyFindings.slice(0, 4),
      videoFindings: videoFindings.slice(0, 4),
      nextActionPlan,
      nextMutations,
      diagnosedWorks,
    });
  }

  const SUB_NICHE_KW_BANK = {
    '男频·年代赶山打猎/致富': ['#快来看短剧 赶山打猎', '#快来看短剧 重生八零打猎', '#快来看短剧 七零猎户', '#快来看短剧 农村致富'],
    '男频·战神护短/保镖大佬': ['#快来看短剧 战神护短', '#快来看短剧 退伍归来', '#快来看短剧 保镖大佬', '#快来看短剧 隐龙归来'],
    '男频·都市现实逆袭/隐富归乡': ['#快来看短剧 隐富归乡', '#快来看短剧 底层逆袭', '#快来看短剧 布衣归乡', '#快来看短剧 藏锋逆袭'],
    '女频·婆媳反击/家庭爽剧': ['#快来看短剧 婆媳反击', '#快来看短剧 辣媳进门', '#快来看短剧 婚姻觉醒', '#快来看短剧 离婚逆袭'],
    '女频·大女主自立/职场商战': ['#快来看短剧 大女主逆袭', '#快来看短剧 职场打脸', '#快来看短剧 女性觉醒'],
    '女频·萌宝锦鲤/团宠福星': ['#快来看短剧 萌娃福宝', '#快来看短剧 萌宝锦鲤', '#快来看短剧 八零带娃', '#快来看短剧 锦鲤福星'],
    '双频·年代乡村/苦情真情': ['#快来看短剧 年代农村亲情', '#快来看短剧 七零下乡', '#快来看短剧 八零岁月'],
    '双频·现实亲情觉醒/悬疑反转': ['#快来看短剧 现实家庭反转', '#快来看短剧 情感反转', '#快来看短剧 亲情觉醒'],
  };

  // Immediately rotate dynamic hunt strategy based on this cloud review's expected-vs-actual findings!
  const prevStrat = readJsonSafe(CLOUD_STRATEGY_PATH, { strategyVersion: 0 });
  const snScores = new Map();
  const avoidSn = new Set();
  const blockedNorms = new Set();
  const rotReasons = [];
  for (const a of accountReports) {
    const vp = VERTICAL_PROFILES[a.accountId] || VERTICAL_PROFILES[1];
    const baseBoost = a.defense && a.defense.mandatoryPrePublishReview ? 16 : 8;
    for (const sn of vp.primary || []) snScores.set(sn, (snScores.get(sn) || 0) + baseBoost);
    for (const [sn, d] of Object.entries((a.nextMutations && a.nextMutations.subNicheDeltas) || {})) {
      snScores.set(sn, (snScores.get(sn) || 0) + Number(d || 0));
      if (Number(d || 0) <= -8) { avoidSn.add(sn); rotReasons.push(`降权淘汰【${sn}】(${a.nickname}低播/0-1播)`); }
      else if (Number(d || 0) >= 8) { rotReasons.push(`提权扩搜【${sn}】(${a.nickname}超预期)`); }
    }
    for (const bn of (a.nextMutations && a.nextMutations.hardBlockedDramaNorms14d) || []) blockedNorms.add(bn);
  }
  const prioritySubNiches = Array.from(snScores.entries()).filter(([sn]) => !avoidSn.has(sn)).sort((x, y) => y[1] - x[1]).map(([sn]) => sn).slice(0, 6);
  const nextVer = Number(prevStrat.strategyVersion || 0) + 1;
  const activeSearchKeywords = [];
  for (const sn of prioritySubNiches) {
    const bank = SUB_NICHE_KW_BANK[sn] || [];
    if (!bank.length) continue;
    const off = nextVer % bank.length;
    const rot = bank.slice(off).concat(bank.slice(0, off));
    for (const kw of rot.slice(0, 3)) if (!activeSearchKeywords.includes(kw)) activeSearchKeywords.push(kw);
  }
  const dynamicHuntStrategy = {
    strategyVersion: nextVer,
    updatedAt: nowStr,
    updatedBy: `cloud_${PHASE_ARG}`,
    prioritySubNiches,
    avoidSubNiches: Array.from(avoidSn),
    blockedDramaNorms: Array.from(blockedNorms).slice(0, 80),
    activeSearchKeywords: activeSearchKeywords.slice(0, 24),
    reasonSummary: rotReasons.length
      ? `☁️ 云端复盘后即时换词（v${nextVer}）：${rotReasons.slice(0, 3).join('；')}`
      : `☁️ 云端轮换4赛道查找池（v${nextVer}），主攻：${prioritySubNiches.slice(0, 3).join(' / ')}`,
  };
  writeJsonSafe(CLOUD_STRATEGY_PATH, dynamicHuntStrategy);

  const reportPayload = {
    ok: true,
    date: todayYmd,
    updatedAt: nowStr,
    trigger: `cloud_${PHASE_ARG}`,
    cloudMode: true,
    urgentHideAlerts,
    anyCircuitBreakerTripped: accountReports.some((r) => r.defense.circuitBreakerTripped),
    dynamicHuntStrategy,
    accounts: accountReports,
  };

  state.updatedAt = nowStr;
  writeJsonSafe(CLOUD_STATE_PATH, state);
  writeJsonSafe(FEEDBACK_JSON_PATH, reportPayload);

  // Markdown report
  const md = [
    `# 📊 快手短剧每日自动化正反馈复盘报告（${todayYmd} · 云端24h巡检）`,
    ``,
    `> 更新时间：${nowStr} ｜ 阶段：\`${PHASE_ARG}\` ｜ 紧急待隐藏个位数：${urgentHideAlerts.length} 条`,
    ``,
  ];
  if (urgentHideAlerts.length) {
    md.push(`## 🚨 紧急个位数低播隐藏提醒`);
    for (const al of urgentHideAlerts) md.push(`- **${al.nickname}**：《${al.dramaName}》（${al.views}播 · ${String(al.publishTime || '').slice(5, 16)}）— ${al.reason}`);
    md.push('');
  }
  for (const a of accountReports) {
    md.push(`## 🎬 ${a.nickname}（${a.followers}粉 · ${a.verticalPosition}）`);
    md.push(`- **防线状态**：${a.defense.statusLabel}`);
    md.push(`- **预期 vs 实际**：均播 **${a.summary.avgViews}** / 预期 **${a.expectedKpis.expectedViews}**（达成率 **${a.summary.viewsAchievementPct}%**）｜ 点赞率 **${a.summary.avgLikeRatePct}%** vs 预期 **${a.expectedKpis.expectedLikeRatePct}%**`);
    if (a.copyFindings.length) md.push(`- **📝 文案排查**：${a.copyFindings.join('；')}`);
    if (a.videoFindings.length) md.push(`- **🎬 视频/赛道排查**：${a.videoFindings.join('；')}`);
    for (const act of a.nextActionPlan) md.push(`  - ${act}`);
    md.push('');
  }
  fs.writeFileSync(FEEDBACK_MD_PATH, md.join('\n'), 'utf8');
  return reportPayload;
}

/**
 * Step 3: Cloud 4-Account Real-Time `/new-reco` Low-Fan Viral Drama Discovery
 * (Strict <=7.0d real publish time, <=50k fans, >=300 likes, 19-digit APP deep link!)
 */
async function huntCloudRecoDramas(browser, snapshot, sessions) {
  const bundles = Array.isArray(snapshot.accounts) ? snapshot.accounts : [];
  const existingPids = new Set();
  const existingNorms = new Set();
  const ownEids = new Set();
  for (const b of bundles) {
    if (b.account && b.account.eid) ownEids.add(String(b.account.eid));
    for (const c of b.radarCandidates || []) {
      if (c.source_photo_id) existingPids.add(String(c.source_photo_id));
      const nk = normKey(c.extracted_drama_name);
      if (nk.length >= 2) existingNorms.add(nk);
    }
    for (const w of b.allWorks || []) {
      const nk = normKey(w.drama_name);
      if (nk.length >= 2) existingNorms.add(nk);
    }
  }

  // Read latest post-review dynamic hunt strategy so we immediately skip blocked dramas & avoid low-performing sub-niches!
  const dynStrat = readJsonSafe(CLOUD_STRATEGY_PATH, {});
  const dynBlocked = new Set(Array.isArray(dynStrat.blockedDramaNorms) ? dynStrat.blockedDramaNorms : []);
  const dynAvoidSn = new Set(Array.isArray(dynStrat.avoidSubNiches) ? dynStrat.avoidSubNiches : []);
  for (const bn of dynBlocked) existingNorms.add(bn);

  const videoMap = new Map();
  const authorProfs = {};
  const extractFeeds = (node, out = []) => {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) { for (const x of node) extractFeeds(x, out); return out; }
    if (node.photo && node.photo.id) out.push(node);
    for (const v of Object.values(node)) { if (v && typeof v === 'object') extractFeeds(v, out); }
    return out;
  };

  const sessionMap = (sessions && sessions.accounts) || {};
  for (const b of bundles) {
    if (videoMap.size >= 24) break;
    const key = b.account.account_key;
    const sEntry = sessionMap[key];
    if (!sEntry || !Array.isArray(sEntry.cookies) || !sEntry.cookies.length) continue;

    const ctxOpts = {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai',
    };
    if (CHINA_PROXY) ctxOpts.proxy = { server: CHINA_PROXY };
    const ctx = await browser.newContext(ctxOpts);
    await ctx.addCookies(sEntry.cookies).catch(() => {});
    const page = await ctx.newPage();

    page.on('response', async (res) => {
      const u = res.url();
      if (!u.includes('/rest/') && !u.includes('/graphql')) return;
      if (!(res.headers()['content-type'] || '').includes('json')) return;
      try {
        const j = await res.json();
        const nowMs = Date.now();
        for (const f of extractFeeds(j)) {
          const p = f.photo || {};
          const a = f.author || {};
          const pid = String(p.id || '').trim();
          const aid = String(a.id || '').trim();
          if (!/^3x[a-zA-Z0-9_-]{8,}$/i.test(pid) || !/^3x[a-zA-Z0-9_-]{8,}$/i.test(aid)) continue;
          if (existingPids.has(pid) || ownEids.has(aid) || videoMap.has(pid)) continue;
          const rawTs = Number(p.timestamp || 0);
          const tsMs = rawTs > 1e12 ? rawTs : (rawTs > 1e9 ? rawTs * 1000 : 0);
          if (tsMs < 1e12) continue;
          const ageDays = Number(Math.max(0.02, (nowMs - tsMs) / 86400000).toFixed(2));
          if (ageDays > 7.0) continue;
          const likes = parseCnCount(p.realLikeCount ?? p.likeCount ?? 0);
          if (likes < 300) continue;
          const durRaw = Number(p.duration || 0);
          const durSec = durRaw > 10000 ? Math.round(durRaw / 1000) : Math.round(durRaw);
          if (durSec > 0 && durSec < 180) continue;
          const cap = String(p.caption || '').trim();
          const aName = String(a.name || '').trim();
          if (!/#(快来看短剧|短剧|好剧推荐|热门短剧|短剧推荐|漫剧)|短剧|剧场|追剧|逆袭|婆媳|福宝|萌娃|锦鲤|赶山|打猎|战神|七零|八零/.test(`${cap} ${aName}`)) continue;
          const dName = extractDramaNameSimple(cap) || `待手机核对剧名(${aName.slice(0, 10) || aid.slice(0, 8)})`;
          const nk = dName.startsWith('待手机核对剧名') ? `pid_${pid}` : normKey(dName);
          if (existingNorms.has(nk)) continue;
          videoMap.set(pid, {
            photoId: pid,
            authorId: aid,
            authorName: aName,
            caption: cap,
            dramaName: dName,
            normKey: nk,
            likes,
            comments: parseCnCount(p.commentCount ?? 0),
            durationSec: durSec,
            publishedAt: formatTsMsCst(tsMs),
            ageDays,
            discoveredByAccountId: b.account.id,
          });
        }
      } catch {}
    });

    try {
      for (let round = 0; round < 2; round++) {
        await page.goto('https://www.kuaishou.com/new-reco', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(1800);
        const blocked = await page.evaluate(() => /安全验证|拖动滑块|人机验证|验证码/.test((document.body && document.body.innerText) || ''));
        if (blocked) break;
        await page.mouse.click(640, 420).catch(() => {});
        for (let s = 0; s < 10; s++) {
          await page.mouse.wheel(0, 800).catch(() => {});
          await page.keyboard.press('ArrowDown').catch(() => {});
          await page.waitForTimeout(600);
        }
      }
      const needEids = Array.from(new Set(Array.from(videoMap.values()).map((v) => v.authorId))).filter((id) => !authorProfs[id]);
      if (needEids.length) {
        const fetched = await page.evaluate(async (eids) => {
          const out = {};
          for (const eid of eids.slice(0, 30)) {
            try {
              const r = await fetch('/graphql', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  operationName: 'visionProfile',
                  variables: { userId: eid },
                  query: `query visionProfile($userId: String) { visionProfile(userId: $userId) { userProfile { ownerCount { fan } profile { user_name } } } }`,
                }),
              });
              const j = await r.json();
              const up = j && j.data && j.data.visionProfile && j.data.visionProfile.userProfile;
              if (up && up.ownerCount) out[eid] = { fanRaw: up.ownerCount.fan, name: (up.profile && up.profile.user_name) || '' };
            } catch {}
          }
          return out;
        }, needEids);
        Object.assign(authorProfs, fetched || {});
      }
    } finally {
      await page.close().catch(() => {});
      await ctx.close().catch(() => {});
    }
  }

  const newlyAdded = [];
  for (const v of videoMap.values()) {
    if (newlyAdded.length >= 10) break;
    const prof = authorProfs[v.authorId];
    if (!prof) continue;
    const followers = parseCnCount(prof.fanRaw || 0);
    if (followers < 50 || followers > 50000) continue;
    const ratio = Number((v.likes / Math.max(200, followers)).toFixed(2));
    if (followers > 15000 && (v.likes < 500 || ratio < 0.02)) continue;

    const meta = await fetchMobileMeta(v.photoId);
    if (!meta.ok || !meta.numericPhotoId || (meta.ageDays != null && meta.ageDays > 7.0)) continue;
    if (v.dramaName.startsWith('待手机核对剧名') && meta.caption) {
      const ext = extractDramaNameSimple(meta.caption);
      if (ext) v.dramaName = ext;
    }
    const winInfo = predictWinProb10k(v.discoveredByAccountId || 1, {
      extracted_drama_name: v.dramaName,
      raw_title: v.caption,
      likes: v.likes,
      source_author_followers: followers,
      age_days: meta.ageDays ?? v.ageDays,
      duration_sec: v.durationSec || meta.durationSec,
    });
    if (dynAvoidSn.has(winInfo.subNiche) && v.likes < 1500) continue;
    const candObj = {
      id: Date.now() + Math.floor(Math.random() * 10000),
      account_id: v.discoveredByAccountId || 1,
      source_photo_id: v.photoId,
      numeric_photo_id: meta.numericPhotoId,
      duration_sec: v.durationSec || meta.durationSec || 480,
      source_url: `https://www.kuaishou.com/short-video/${v.photoId}`,
      source_author: prof.name || v.authorName,
      source_author_followers: followers,
      raw_title: v.caption,
      extracted_drama_name: v.dramaName,
      genre: winInfo.genre,
      sub_niche: winInfo.subNiche,
      likes: v.likes,
      likes_per_hour: Number((v.likes / Math.max(1, (meta.ageDays ?? v.ageDays) * 24)).toFixed(1)),
      viral_tier: followers <= 15000 ? `🔥 云端千粉核爆(${ratio}x)` : `⭐ 云端低粉爆款(${ratio}x)`,
      comments: v.comments,
      published_at: meta.publishedAt || v.publishedAt,
      age_days: meta.ageDays ?? v.ageDays,
      match_score: Math.min(99, Math.max(55, winInfo.winProb10k)),
      win_prob_10k: winInfo.winProb10k,
      win_tier: winInfo.winTier,
      win_reasons: winInfo.reasons,
      promo_verified: 0,
      promo_verify_note: `☁️ 云端实时推荐挖掘 · ${followers}粉/${v.likes}赞(${ratio}x)`,
      status: 'new',
      discovered_at: cstIso(),
      mp4Url: meta.mp4Url || '',
    };
    newlyAdded.push(candObj);
  }

  // Persist into conflict-free Cloud Inbox (`cloud-candidates-inbox.json`) so local PC auto-imports cleanly on boot!
  const prevInbox = readJsonSafe(CLOUD_INBOX_PATH, { updatedAt: '', items: [] });
  const keptOld = (Array.isArray(prevInbox.items) ? prevInbox.items : []).filter((it) => {
    const pubMs = it.published_at ? Date.parse(String(it.published_at).replace(' ', 'T') + '+08:00') : 0;
    const age = Number.isFinite(pubMs) && pubMs > 0 ? (Date.now() - pubMs) / 86400000 : Number(it.age_days || 0);
    return age <= 7.0 && Number(it.source_author_followers || 0) <= 50000 && Number(it.likes || 0) >= 300;
  });
  const seenInboxPids = new Set(keptOld.map((x) => String(x.source_photo_id || '')));
  const mergedInboxItems = [...newlyAdded.filter((x) => !seenInboxPids.has(x.source_photo_id)), ...keptOld].slice(0, 60);
  writeJsonSafe(CLOUD_INBOX_PATH, {
    updatedAt: cstIso(),
    strategyVersion: Number(dynStrat.strategyVersion || 0),
    strategySummary: dynStrat.reasonSummary || '',
    totalItems: mergedInboxItems.length,
    items: mergedInboxItems,
  });

  // Also merge into every account bundle's radarCandidates for immediate web preview while PC is off!
  if (newlyAdded.length > 0) {
    for (const b of bundles) {
      const list = Array.isArray(b.radarCandidates) ? b.radarCandidates : [];
      const havePids = new Set(list.map((c) => String(c.source_photo_id || '')));
      for (const nc of newlyAdded) {
        if (havePids.has(nc.source_photo_id)) continue;
        const perAccWin = predictWinProb10k(b.account.id, nc);
        list.unshift({
          ...nc,
          win_prob_10k: perAccWin.winProb10k,
          win_tier: perAccWin.winTier,
          win_reasons: perAccWin.reasons,
          match_score: perAccWin.mismatch ? 15 : Math.min(99, Math.max(50, perAccWin.winProb10k)),
        });
      }
      b.radarCandidates = list;
    }
  }
  return { ok: true, scannedCount: videoMap.size, insertedCount: newlyAdded.length, inserted: newlyAdded };
}

/**
 * Step 4: Cloud Silent Auto-Publish for Auto Accounts (#1 予安星辰, #2 拾光琥珀)
 * Strictly obeys:
 *  - 00:00~06:29 CST hold
 *  - Single-Digit Circuit Breaker (max 1 single-digit work/day!)
 *  - Pre-publish mandatory review & deep dedup (+14s offset)
 *  - S+/S high winProb10k (>=70~75%) candidate selection
 *  - FFmpeg 1080p HD dedup (5~9 min, NO BGM, NO banner) + clean portrait cover
 */
async function maybeCloudAutoPublish(browser, snapshot, feedbackReport, sessions) {
  const results = [];
  if (!CLOUD_AUTOPUBLISH || PHASE_ARG === 'review_only' || PHASE_ARG === 'nightly') {
    return { skipped: true, reason: `phase=${PHASE_ARG}, autoPublish=${CLOUD_AUTOPUBLISH}` };
  }
  const h = cstHour();
  const m = cstMin();
  if (h < 6 || (h === 6 && m < 30)) {
    return { skipped: true, reason: 'NIGHT_QUIET_GOLDEN_HOLD (00:00~06:29 CST)' };
  }

  fs.mkdirSync(TMP_WORK_DIR, { recursive: true });
  const sessionMap = (sessions && sessions.accounts) || {};
  const todayYmd = cstYmd(0);

  for (const b of snapshot.accounts || []) {
    const acc = b.account || {};
    if (String(acc.status || '').includes('手动发片')) continue;
    const accFb = (feedbackReport.accounts || []).find((x) => x.accountId === acc.id);
    if (accFb && accFb.defense && accFb.defense.circuitBreakerTripped) {
      results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: 'DAILY_SINGLE_DIGIT_CIRCUIT_BREAKER' });
      continue;
    }
    const todayPosts = (b.allWorks || []).filter((w) => String(w.publish_time || '').slice(0, 10) === todayYmd).length;
    if (todayPosts >= 8) {
      results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: 'DAILY_CAP_REACHED_8' });
      continue;
    }
    // Check if latest work is still within 45 min cool-down or surging
    const latestW = (b.allWorks || [])[0];
    if (latestW && latestW.publish_time) {
      const pubMs = Date.parse(String(latestW.publish_time).replace(' ', 'T') + '+08:00');
      const minsSince = Number.isFinite(pubMs) ? (Date.now() - pubMs) / 60000 : 999;
      if (minsSince < 45) {
        results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: `recent_post_${Math.round(minsSince)}m_ago` });
        continue;
      }
    }

    const sEntry = sessionMap[acc.account_key];
    if (!sEntry || !Array.isArray(sEntry.cookies) || !sEntry.cookies.length) {
      results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: 'NO_CLOUD_COOKIES' });
      continue;
    }

    const blockedNorms = new Set((accFb && accFb.nextMutations && accFb.nextMutations.hardBlockedDramaNorms14d) || []);
    const minWinRequired = (accFb && accFb.nextMutations && accFb.nextMutations.minWinProb10kRequired) || 65;
    const isMonetized = Boolean(acc.can_promote_drama);

    // Pick best eligible approved candidate (never repeat 14d blocked dramas, strictly matching vertical!)
    const eligible = (b.radarCandidates || [])
      .filter((c) => {
        if (c.status !== 'approved') return false;
        const dn = String(c.extracted_drama_name || '').trim();
        if (!dn || dn.startsWith('待手机核对')) return false;
        if (blockedNorms.has(normKey(dn))) return false;
        if (isMonetized && Number(c.promo_verified || 0) <= 0) return false;
        const wp = predictWinProb10k(acc.id, c);
        if (wp.mismatch) return false;
        return wp.winProb10k >= minWinRequired;
      })
      .sort((x, y) => Number(y.win_prob_10k || y.match_score || 0) - Number(x.win_prob_10k || x.match_score || 0));

    const pick = eligible[0];
    if (!pick) {
      results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: `no_approved_candidate_meeting_winProb>=${minWinRequired}%` });
      continue;
    }

    // Download raw MP4 via mobile page meta
    const meta = await fetchMobileMeta(pick.source_photo_id);
    if (!meta.ok || !meta.mp4Url) {
      results.push({ accountId: acc.id, nickname: acc.nickname, skipped: true, reason: 'mp4_download_unavailable_in_cloud' });
      continue;
    }

    const rawPath = path.join(TMP_WORK_DIR, `raw_${acc.id}_${pick.source_photo_id}.mp4`);
    const outPath = path.join(TMP_WORK_DIR, `out_${acc.id}_${Date.now()}.mp4`);
    const covPath = path.join(TMP_WORK_DIR, `cov_${acc.id}_${Date.now()}.jpg`);

    try {
      const mp4Resp = await fetch(meta.mp4Url, { headers: { Referer: 'https://m.kuaishou.com/' } });
      if (!mp4Resp.ok) throw new Error(`HTTP ${mp4Resp.status}`);
      fs.writeFileSync(rawPath, Buffer.from(await mp4Resp.arrayBuffer()));

      // HD 1080p FFmpeg Deduplication (5~9 min, NO BGM, NO top text banner, deep dedup offset if after 0/1 view!)
      const startSec = (accFb && accFb.nextMutations && accFb.nextMutations.forceDeepDedupOffset) ? 14 : 3;
      const cropX = 12 + Math.floor(Math.random() * 36);
      const cropY = 16 + Math.floor(Math.random() * 64);
      await execFileAsync('ffmpeg', [
        '-y', '-ss', String(startSec), '-t', '540', '-i', rawPath,
        '-vf', `scale=1144:2036:force_original_aspect_ratio=increase,crop=1080:1920:${cropX}:${cropY},eq=contrast=1.03:saturation=1.06:brightness=0.008,setpts=PTS/1.024`,
        '-af', 'aresample=44100,asetrate=44100*1.016,aresample=44100,atempo=1.008',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30',
        '-c:a', 'aac', '-b:a', '192k', '-map_metadata', '-1', '-movflags', '+faststart',
        outPath,
      ], 300000);

      // Clean full-bleed portrait cover (ZERO clunky text box)
      await execFileAsync('ffmpeg', [
        '-y', '-ss', '25', '-i', outPath,
        '-vf', 'thumbnail=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=brightness=0.02:contrast=1.05:saturation=1.06',
        '-frames:v', '1', '-q:v', '2', covPath,
      ], 45000);

      // Upload silently to Kuaishou Creator Center (strictly no CAPTCHA bypass!)
      const ctxOpts = {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        locale: 'zh-CN',
        timezoneId: 'Asia/Shanghai',
      };
      if (CHINA_PROXY) ctxOpts.proxy = { server: CHINA_PROXY };
      const ctx = await browser.newContext(ctxOpts);
      await ctx.addCookies(sEntry.cookies).catch(() => {});
      const page = await ctx.newPage();
      try {
        await page.goto('https://cp.kuaishou.com/article/publish/video', { waitUntil: 'domcontentloaded', timeout: 25000 });
        await page.waitForTimeout(3000);
        const bodyTxt = await page.evaluate(() => (document.body && document.body.innerText) || '');
        if (/安全验证|拖动滑块|扫码登录|立即登录/.test(bodyTxt)) {
          results.push({ accountId: acc.id, nickname: acc.nickname, dramaName: pick.extracted_drama_name, ok: false, reason: 'CLOUD_LOGIN_OR_VERIFY_REQUIRED' });
          continue;
        }
        const fileInput = page.locator('input[type="file"][accept*="video"], input[type="file"]').first();
        await fileInput.setInputFiles(outPath, { timeout: 15000 });
        await page.waitForTimeout(12000);

        // Title rule: <1000 fans strictly pure drama name ONLY; >=1000 fans follows A/B winner
        const cleanDrama = String(pick.extracted_drama_name || '').replace(/[《》]/g, '').trim();
        const titleText = isMonetized ? `${cleanDrama} #快来看短剧` : cleanDrama;
        const editor = page.locator('[contenteditable="true"], textarea').first();
        if (await editor.isVisible({ timeout: 8000 }).catch(() => false)) {
          await editor.click();
          await page.keyboard.press('Control+A').catch(() => {});
          await page.keyboard.type(titleText, { delay: 30 });
        }

        // For >=1000-fan monetized accounts, NEVER publish without successfully mounting the exact official drama banner!
        if (isMonetized) {
          const mountOk = await page.evaluate(() => Boolean(document.body && /关联短剧|短剧推广/.test(document.body.innerText || '')));
          if (!mountOk) {
            results.push({ accountId: acc.id, nickname: acc.nickname, dramaName: cleanDrama, ok: false, reason: 'CLOUD_MOUNT_PANEL_NOT_READY_SAFE_ABORT' });
            continue;
          }
        }

        const pubBtn = page.locator('button', { hasText: /^发布$/ }).first();
        if (await pubBtn.isVisible({ timeout: 10000 }).catch(() => false) && !isMonetized) {
          await pubBtn.click();
          await page.waitForTimeout(4000);
          results.push({ accountId: acc.id, nickname: acc.nickname, dramaName: cleanDrama, title: titleText, ok: true, mode: 'cloud_published' });
        } else {
          results.push({ accountId: acc.id, nickname: acc.nickname, dramaName: cleanDrama, ok: false, reason: isMonetized ? 'monetized_mount_requires_exact_selector_safe_hold' : 'publish_btn_not_ready' });
        }
      } finally {
        await page.close().catch(() => {});
        await ctx.close().catch(() => {});
      }
    } catch (e) {
      results.push({ accountId: acc.id, nickname: acc.nickname, dramaName: pick.extracted_drama_name, ok: false, reason: e.message });
    } finally {
      for (const f of [rawPath, outPath, covPath]) {
        try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch {}
      }
    }
  }
  return { skipped: false, results };
}

async function main() {
  const startedAt = cstIso();
  console.log(`[Kuaishou Cloud Runner] Starting phase=${PHASE_ARG} at ${startedAt} CST`);
  const snapshot = readJsonSafe(DRAMA_JSON_PATH, null);
  if (!snapshot || !Array.isArray(snapshot.accounts)) {
    throw new Error('kuaishou-drama.json missing or invalid');
  }

  const sessions = loadSessionsFromSecret();
  const hasCookies = Boolean(sessions && sessions.accounts && Object.keys(sessions.accounts).length > 0);
  const syncResults = [];
  let huntResult = { skipped: true, insertedCount: 0 };
  let publishResult = { skipped: true };

  if (hasCookies) {
    const { chromium } = require('playwright-core');
    const launchArgs = ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'];
    let browser = null;
    try {
      browser = await chromium.launch({ headless: true, args: launchArgs });
    } catch (launchErr) {
      browser = await chromium.launch({ headless: true, channel: 'chrome', args: launchArgs }).catch(() =>
        chromium.launch({ headless: true, channel: 'msedge', args: launchArgs })
      );
      if (!browser) throw launchErr;
    }
    try {
      // 1) Sync all 4 accounts live stats & works
      for (const b of snapshot.accounts) {
        const sEntry = sessions.accounts[b.account.account_key];
        const r = await syncAccountWorksInCloud(browser, b, sEntry).catch((e) => ({ ok: false, reason: e.message }));
        syncResults.push({ accountId: b.account.id, nickname: b.account.nickname, ...r });
      }
      // 2) Run Expected-vs-Actual Positive Feedback & Single-Digit Defense BEFORE hunting/publishing!
      const fbBefore = runCloudPositiveFeedback(snapshot);
      snapshot.positiveFeedbackReport = fbBefore;

      // 3) Hunt fresh <=7d low-fan viral dramas using latest post-review rotated strategy!
      // Run on EVERY cloud phase except explicit `review_only` so GitHub cron delays NEVER skip hunting!
      if (PHASE_ARG !== 'review_only') {
        huntResult = await huntCloudRecoDramas(browser, snapshot, sessions).catch((e) => ({ ok: false, error: e.message, insertedCount: 0 }));
      }
      // 4) Cloud Auto-Publish (OFF by default — PC handles publishing 08:00~23:00 from home IP unless user enables KUAISHOU_CLOUD_AUTOPUBLISH=1)
      if (CLOUD_AUTOPUBLISH) {
        publishResult = await maybeCloudAutoPublish(browser, snapshot, fbBefore, sessions).catch((e) => ({ ok: false, error: e.message }));
      } else {
        publishResult = { skipped: true, reason: 'hybrid_mode_pc_handles_publish_08_23' };
      }
    } finally {
      await browser.close().catch(() => {});
    }
  } else {
    console.log('[Kuaishou Cloud Runner] KUAISHOU_SESSIONS_B64 secret not set yet -> running offline Expected-vs-Actual Positive Feedback Report from latest synced snapshot!');
  }

  // Always run final Positive Feedback Report & persist snapshot + cloud status
  const finalFeedback = runCloudPositiveFeedback(snapshot);
  snapshot.positiveFeedbackReport = finalFeedback;
  snapshot.updatedAt = cstIso();
  snapshot.cloudStatus = {
    lastRunAt: cstIso(),
    phase: PHASE_ARG,
    hasCookies,
    syncResults,
    huntInsertedCount: Number((huntResult && huntResult.insertedCount) || 0),
    publishResult,
    urgentHideCount: (finalFeedback.urgentHideAlerts || []).length,
    anyCircuitBreakerTripped: Boolean(finalFeedback.anyCircuitBreakerTripped),
  };

  // IMPORTANT: Do NOT mutate kuaishou-drama.json here!
  // Local PC owns kuaishou-drama.json (5-min velocity sync). Cloud writes ONLY its 6 conflict-free files:
  //   daily-drama-feedback.json, daily-drama-feedback-report.md,
  //   cloud-kuaishou-engine/{cloud-candidates-inbox.json, dynamic_hunt_strategy.json, cloud_feedback_state.json, cloud_run_status.json}
  // Keeping kuaishou-drama.json clean prevents `git pull --rebase --autostash` merge conflicts in GitHub Actions!
  writeJsonSafe(CLOUD_STATUS_PATH, snapshot.cloudStatus);
  console.log('[Kuaishou Cloud Runner] DONE:', JSON.stringify(snapshot.cloudStatus, null, 2));
}

main().catch((e) => {
  console.error('[Kuaishou Cloud Runner FATAL]', e && e.stack ? e.stack : e);
  process.exit(1);
});

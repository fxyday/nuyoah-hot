import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const {
  evaluateArticleQualityGate,
  cleanBrokenChineseTypos,
  detectAigcSlop,
} = require('./toutiao-quality-gate.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const STATS_PATH = path.join(__dirname, 'account-stats.json');
const HEALTH_PATH = path.join(__dirname, 'toutiao-health.json');
const LEARNING_PROFILES_PATH = path.join(__dirname, 'account-learning-profiles.json');
const HARVEST_LEDGER_PATH = path.join(__dirname, 'harvest-ledger.json');
const WARMUP_LEDGER_PATH = path.join(__dirname, 'toutiao-warmup-ledger.json');
const ADMIN_STATE_PATH = path.join(__dirname, 'toutiao-admin-state.json');
const SELFCHECK_PATH = path.join(__dirname, 'daily-selfcheck-reports.json');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) out[a.slice(2, eq)] = a.slice(eq + 1);
      else out[a.slice(2)] = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
    }
  }
  return out;
}

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    dateStr: bj.toISOString().slice(0, 10),
    hm: bj.toISOString().slice(11, 16),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
    hour: parseInt(bj.toISOString().slice(11, 13), 10),
  };
}

function readJsonSafe(p, fb) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}
  return fb;
}

function writeJsonSafe(p, obj) {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, p);
}

function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

function readAccountLedger(accountId) {
  const p = (!accountId || accountId === 'acc_yisilu')
    ? path.join(__dirname, 'publish-ledger.json')
    : path.join(__dirname, `publish-ledger-${accountId}.json`);
  return readJsonSafe(p, { days: {}, publishedAllTime: [] });
}

// Compliance & quality validators (mirrors toutiaoAdminService.js + harvest-daily-viral.mjs hard red lines!)
const SENSITIVE_BLOCK_RE = /特朗普|拜登|普京|泽连斯基|美军|以军|俄乌|以色列|伊朗|台海|台湾省|南海|国防|导弹|航母|战机|核武|外交|制裁|关税|反腐|落马|被查|双开|市委书记|市长|县长|政治局|对华|出口管制|禁令|美方|中方|联合国|高市|明星|绯闻|离婚|出轨|塌房|谢霆锋|张雪峰下葬|下葬|身亡|坠亡|命案|凶手|杀人|强奸|性侵|嫖娼|涉黄|毒品|吸毒|诈骗|艾滋病|HIV|梅毒|阴道|肛门|性生活|避孕|堕胎|股票|A股|涨停|跌停|期货|加密货币|比特币|博彩|赌球|彩票/i;
const SPORTS_RE = /NBA|CBA|欧冠|英超|西甲|意甲|德甲|国王杯|皇马|巴萨|湖人|火箭|掘金|勇士|快船|森林狼|灰熊|76人|凯尔特人|开拓者|热火|男篮|女篮|男足|女足|国足|国乒|乒乓|羽毛球|网球|中超|亚冠|体育|比赛|赛事|晋级|夺冠|足球|篮球|排球|拳击|斯诺克|WTT|F1/i;
const CLICKBAIT_RE = /(?:CBA|NBA|重磅|突发|刚刚|大消息|消息|快讯)[！!]|官宣！|炸裂！|震惊！|太黑了|黑幕|篮球赛事观察|足球赛事观察|国乒赛事观察|排球赛事观察|体育赛事观察/;
const DANGLING_END_RE = /(?:的|了|着|在|将|把|被|与|和|及|或|但|而|却|并|因|为|对|向|从|到|给|让|使|令|成|成为|表示|认为|直言|强调|指出|注意|提醒|建议|警惕|关注|迎来|出现|开启|进入|持续|超过|达到|预计|可能|将会|或会|也会|都会|会|已经|正在|可以|需要|必须|应当|应该|开始|结束|发生|带来|导致|引发|造成|面临|陷入|遭遇|值得|了解|一文|最新|刚刚|突发|重磅|消息|跌至|低至|降至|升至|迎|降|达|仅|约|难|问|困|危|局|网友)$/;

const WEATHER_STRICT_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|降雨|降雪|大风|阵风|零下|℃|预警|气象|霜冻|湿冷|回暖|积雪|气温|晴冷|冷暖/;
const AUTO_STRICT_RE = /比亚迪|特斯拉|新能源车|电动车|电车|油车|燃油车|混动|油混|增程|油价|日系车|日系三强|丰田|本田|日产|奔驰|宝马|奥迪|大众|吉利|奇瑞|广汽|长安汽车|长城汽车|小米汽车|理想|蔚来|小鹏|问界|鸿蒙智行|固态电池|闪充|充电桩|续航|轮胎|油耗|智驾|自动驾驶|高速|自驾|开车|买车|养车|车型|车企|SUV|轿车/;
const TECH_STRICT_RE = /华为|小米手机|红米|苹果手机|苹果电脑|苹果系统|苹果销量|苹果降价|iPhone|iPad|MacBook|DELL|HP|512GB|鸿蒙|国产手机|手机|电脑|笔记本|显卡|芯片|半导体|光刻机|人工智能|AI|大模型|JEPA|机器人|宇树|航天|空间站|卫星|运载火箭|长征火箭|火箭发射|无人机|相机|路由器|数码|测评|评测|操作系统|算力|量子/i;
const LIFE_HOME_STRICT_RE = /退休|养老金|社保|医保|存款|定期存款|银行|电费|水费|燃气费|取暖|地暖|暖气|省电|省钱|物业|房子|买房|租房|装修|家电|空调|冰箱|洗衣机|羽绒服|超市|菜市场|买菜|物价|消费|避坑|年货|春节|春运|高铁|火车票|居家|收纳|生活常识|普通家庭|中老年|健康|养生|睡眠|体检|血压|血糖|门店|快递员|麦当劳|京东|茶叶|调理/;

function classifyStrictTitleVertical(title, fallbackMeta = '') {
  const t = String(title || '');
  if (SPORTS_RE.test(t)) return 'sports';
  if (WEATHER_STRICT_RE.test(t)) return 'weather';
  if (AUTO_STRICT_RE.test(t)) return 'auto';
  if (TECH_STRICT_RE.test(t)) return 'tech';
  if (LIFE_HOME_STRICT_RE.test(t)) return 'life_home';
  return fallbackMeta || 'other';
}

const KNOWN_PROVINCES = [
  '北京','天津','河北','山西','内蒙古','辽宁','吉林','黑龙江','上海','江苏','浙江','安徽','福建','江西','山东',
  '河南','湖北','湖南','广东','广西','海南','重庆','四川','贵州','云南','西藏','陕西','甘肃','青海','宁夏','新疆'
];

function extractProvince(text) {
  const s = String(text || '');
  for (const p of KNOWN_PROVINCES) if (s.includes(p)) return p;
  return '';
}

function cnNgramSet(str, n = 2) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa50-9a-zA-Z]/g, '');
  const set = new Set();
  if (clean.length < n) { if (clean) set.add(clean); return set; }
  for (let i = 0; i <= clean.length - n; i++) set.add(clean.slice(i, i + n));
  return set;
}

function jaccardSim(a, b, n = 2) {
  const sa = cnNgramSet(a, n);
  const sb = cnNgramSet(b, n);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / Math.max(1, sa.size + sb.size - inter);
}

function fileMd5Safe(absPath) {
  try {
    if (!fs.existsSync(absPath)) return '';
    return crypto.createHash('md5').update(fs.readFileSync(absPath)).digest('hex');
  } catch { return ''; }
}

function checkDraftCompliance(art, accCfgMap, recentTitlesByAcc = new Map()) {
  const ownerId = art.targetAccountId || art.exclusiveAccountId || '';
  const accCfg = ownerId ? accCfgMap.get(ownerId) : null;
  const recent48h = recentTitlesByAcc.get(ownerId) || [];
  const gate = evaluateArticleQualityGate(art, {
    accountCfg: accCfg,
    recentTitles48h: recent48h,
    repoDir: __dirname,
    minPassScore: 74,
  });
  art.qualityScore = gate.score;
  art.qualityGrade = gate.grade;
  art.qualityBreakdown = gate.breakdown;
  if (!gate.pass) {
    return gate.vetoes.length ? gate.vetoes.slice(0, 2).join('；') : `综合质量分不足(${gate.score}<74分)：${gate.warnings.slice(0, 2).join('；')}`;
  }
  return null;
}

function calcRealDayStats(dayObj) {
  const arts = (dayObj && Array.isArray(dayObj.articles)) ? dayObj.articles : [];
  const impFreq = new Map();
  let rawImpSum = 0;
  let totalReadsRaw = 0;
  let zeroImpCount = 0;
  for (const a of arts) {
    const imp = Number(a.impressions || 0);
    const r = Number(a.reads || 0);
    rawImpSum += imp;
    totalReadsRaw += r;
    if (imp === 0) zeroImpCount++;
    if (imp > 0 && r === 0) impFreq.set(imp, (impFreq.get(imp) || 0) + 1);
  }
  const ghostVals = new Set();
  for (const [val, cnt] of impFreq.entries()) {
    if (cnt >= 3 || (cnt >= 2 && val >= 50)) ghostVals.add(val);
  }
  // V4.0 Zero-Read Shadow Pool Detector:
  // If >=3 articles got >=300 total impressions with LITERALLY 0 reads (e.g. monotonic 310->272->263->255... 0 reads),
  // those are non-feed / shadow-throttled ghost impressions — NEVER count them as healthy natural traffic!
  const shadowPoolDetected = arts.length >= 3 && rawImpSum >= 300 && totalReadsRaw === 0;
  let realImp = 0;
  let reads = 0;
  let pushed100 = 0;
  let ge1k = 0;
  let ge10k = 0;
  let maxReads = 0;
  let firstPubCount = 0;
  for (const a of arts) {
    const imp = Number(a.impressions || 0);
    const r = Number(a.reads || 0);
    const isGhost = shadowPoolDetected || (r === 0 && ghostVals.has(imp));
    const effImp = isGhost ? 0 : imp;
    realImp += effImp;
    reads += r;
    if (effImp >= 100 || r > 0) pushed100++;
    if (r >= 1000) ge1k++;
    if (r >= 10000) ge10k++;
    if (r > maxReads) maxReads = r;
    if (a.firstPub) firstPubCount++;
  }
  const total = arts.length;
  return {
    total,
    reads,
    rawImp: rawImpSum,
    realImp,
    zeroImpCount,
    zeroImpRatePct: total ? round1((zeroImpCount / total) * 100) : 0,
    avgReads: total ? round1(reads / total) : 0,
    avgRealImp: total ? Math.round(realImp / total) : 0,
    ctr: realImp > 0 ? round2((reads / realImp) * 100) : 0,
    pushRatePct: total ? round1((pushed100 / total) * 100) : 0,
    ge1k,
    ge10k,
    maxReads,
    firstPubCount,
    ghostDetected: ghostVals.size > 0 || shadowPoolDetected,
    shadowPoolDetected,
  };
}

function runDailySelfCheck({ phase = 'scheduled', applyFix = true } = {}) {
  const now = getBeijingNow();
  const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [], globalRules: {} });
  const activeAccounts = (cfg.accounts || []).filter(a => a.status === 'active');
  const accCfgMap = new Map(activeAccounts.map(a => [a.id, a]));
  const health = readJsonSafe(HEALTH_PATH, { accounts: [], updatedAt: '' });
  const healthMap = new Map((health.accounts || []).map(h => [h.accountId || h.id, h]));
  const stats = readJsonSafe(STATS_PATH, { accounts: [], updatedAt: '' });
  const statsMap = new Map((stats.accounts || []).map(a => [a.id, a]));
  const learningDoc = readJsonSafe(LEARNING_PROFILES_PATH, { profiles: {}, updatedAt: '' });
  const profiles = learningDoc.profiles || {};
  const warmupLedger = readJsonSafe(WARMUP_LEDGER_PATH, { byAccountDaily: {} });
  const harvestLedger = readJsonSafe(HARVEST_LEDGER_PATH, { runs: [] });
  const adminState = readJsonSafe(ADMIN_STATE_PATH, {});
  const articlesDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
  const articles = articlesDoc.articles || [];

  const issuesFound = [];
  const autoFixesApplied = [];
  const nextOptimizationActions = [];
  let score = 100;

  // =========================================================================
  // LINK 1: Daemon, Login Health & Publish Job Watchdog
  // =========================================================================
  const offlineAccounts = [];
  const haltedJobs = [];
  for (const acc of activeAccounts) {
    const h = healthMap.get(acc.id);
    if (!h || h.loginOk === false) {
      offlineAccounts.push(acc.name);
      score -= 15;
      issuesFound.push({ link: 1, severity: 'HIGH', account: acc.name, detail: `登录态离线或体检缺失，需重新扫码激活` });
    }
  }
  for (const j of (adminState.activePublishJobs || [])) {
    if (j && (j.status === 'HALTED' || j.status === 'ERROR' || Number(j.failed || j.fail || 0) >= 2)) {
      const lastLog = Array.isArray(j.logs) && j.logs.length ? j.logs[j.logs.length - 1] : '';
      haltedJobs.push({ accountId: j.accountId, accountName: j.accountName || j.accountId, status: j.status, failed: j.failed || j.fail || 0, lastLog });
      score -= 8;
      issuesFound.push({ link: 1, severity: 'HIGH', account: j.accountName || j.accountId, detail: `发布任务异常（${j.status}，失败${j.failed || j.fail || 0}次）：${lastLog.slice(0, 90)}` });
    }
  }
  const link1 = {
    id: 'system_health',
    title: '① 系统与登录态',
    status: offlineAccounts.length ? 'FAIL' : (haltedJobs.length ? 'WARN' : 'OK'),
    onlineCount: activeAccounts.length - offlineAccounts.length,
    totalAccounts: activeAccounts.length,
    offlineAccounts,
    haltedJobsCount: haltedJobs.length,
    statsUpdatedAt: stats.updatedAt || '',
    healthUpdatedAt: health.updatedAt || '',
  };

  // =========================================================================
  // LINK 6 (RUN COMPLIANCE QUARANTINE BEFORE COUNTING READY SUPPLY!)
  // =========================================================================
  let articlesDirty = false;
  const quarantinedDrafts = [];
  const seenPendingTitleByAcc = new Map();
  const publishedIdSet = new Set();
  const recentTitlesByAcc = new Map();
  const yestStr = new Date(Date.now() + 8 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);
  for (const acc of activeAccounts) {
    const l = readAccountLedger(acc.id);
    for (const pid of (l.publishedAllTime || [])) publishedIdSet.add(pid);
    const rec48 = [
      ...((l.days?.[now.dateStr]?.records) || []),
      ...((l.days?.[yestStr]?.records) || []),
    ].map(r => r.title).filter(Boolean);
    recentTitlesByAcc.set(acc.id, rec48);
  }
  for (const art of articles) {
    if (publishedIdSet.has(art.id) || art.reviewStatus === 'rejected') continue;
    const createdDate = String(art.createdAt || '').slice(0, 10);
    if (createdDate && createdDate < yestStr) continue; // Audit today + yesterday active drafts!
    const ownerId = art.targetAccountId || art.exclusiveAccountId || 'shared';
    const title = String((art.titles && art.titles[0]) || art.title || '').trim();
    // Auto-scrub minor mechanical typos on pending drafts before grading
    if (applyFix && art.body) {
      const cleaned = cleanBrokenChineseTypos(art.body);
      if (cleaned !== art.body) {
        art.body = cleaned;
        art.wordCount = cleaned.replace(/\s+/g, '').length;
        articlesDirty = true;
      }
    }
    let badReason = checkDraftCompliance(art, accCfgMap, recentTitlesByAcc);
    if (!badReason) {
      const tKey = title.replace(/\s+/g, '').slice(0, 16);
      if (!seenPendingTitleByAcc.has(ownerId)) seenPendingTitleByAcc.set(ownerId, new Set());
      if (tKey && seenPendingTitleByAcc.get(ownerId).has(tKey)) {
        badReason = `同账号今日重复标题草稿`;
      } else if (tKey) {
        seenPendingTitleByAcc.get(ownerId).add(tKey);
      }
    }
    if (badReason) {
      quarantinedDrafts.push({ id: art.id, accountId: ownerId, title: title.slice(0, 32), reason: badReason });
      if (applyFix) {
        art.reviewStatus = 'rejected';
        art.autoQuarantineReason = badReason;
        art.autoQuarantinedAt = now.fullStr;
        articlesDirty = true;
      }
    } else {
      const arr = recentTitlesByAcc.get(ownerId) || [];
      arr.push(title);
      recentTitlesByAcc.set(ownerId, arr);
    }
  }
  // =========================================================================
  // CROSS-ACCOUNT 5-WAY ANTI-SIMILARITY GUARD (ZERO cross-account duplication!)
  // Checks BOTH today's pending drafts (auto-quarantine!) AND today's published articles across all 5 accounts:
  //   1) Same originUrl/storyGroupId  2) Title similarity >= 0.42 or same 4-char opener
  //   3) Body 6-gram similarity >= 0.25  4) Weather same-province same-day collision  5) Image MD5 hash collision
  // =========================================================================
  const crossPublishedCollisions = [];
  const crossDraftQuarantined = [];
  const publishedTodayList = [];
  for (const acc of activeAccounts) {
    const stAcc = statsMap.get(acc.id);
    const ledger = readAccountLedger(acc.id);
    const statArts = stAcc?.daily?.[now.dateStr]?.articles || [];
    const ledRecs = ledger.days?.[now.dateStr]?.records || [];
    const seenT = new Set();
    for (const a of [...statArts, ...ledRecs]) {
      const t = String(a.title || '').trim();
      if (!t || seenT.has(t)) continue;
      seenT.add(t);
      publishedTodayList.push({
        accountId: acc.id,
        accountName: acc.name,
        title: t,
        vertical: classifyStrictTitleVertical(t),
        province: extractProvince(t),
        opener4: t.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4),
      });
    }
  }
  for (let i = 0; i < publishedTodayList.length; i++) {
    for (let j = i + 1; j < publishedTodayList.length; j++) {
      const a = publishedTodayList[i], b = publishedTodayList[j];
      if (a.accountId === b.accountId) continue;
      const tSim = jaccardSim(a.title, b.title, 2);
      if (tSim >= 0.42 || (a.opener4.length >= 4 && a.opener4 === b.opener4)) {
        crossPublishedCollisions.push({
          type: 'TITLE_SIMILAR',
          accounts: `${a.accountName} ↔ ${b.accountName}`,
          detail: `跨号已发标题雷同(${Math.round(tSim * 100)}%)：「${a.title.slice(0, 18)}」vs「${b.title.slice(0, 18)}」`,
        });
      } else if (a.vertical === 'weather' && b.vertical === 'weather' && a.province && a.province === b.province) {
        crossPublishedCollisions.push({
          type: 'WEATHER_SAME_PROVINCE',
          accounts: `${a.accountName} ↔ ${b.accountName}`,
          detail: `跨号天气同日撞省【${a.province}】：「${a.title.slice(0, 16)}」vs「${b.title.slice(0, 16)}」`,
        });
      }
    }
  }

  // Also check ALL active today drafts across different accounts and auto-quarantine any cross-account duplicate BEFORE publish!
  const seenCrossOrigin = new Map();
  const seenCrossWeatherProv = new Map();
  const seenCrossImgHash = new Map();
  const seenCrossDrafts = [];
  // Seed weather provinces already published today so pending drafts on ANOTHER weather account NEVER collide with them!
  for (const p of publishedTodayList) {
    if (p.vertical === 'weather' && p.province && !seenCrossWeatherProv.has(p.province)) {
      seenCrossWeatherProv.set(p.province, p.accountName);
    }
  }
  for (const art of articles) {
    if (publishedIdSet.has(art.id) || art.reviewStatus === 'rejected') continue;
    if (!String(art.createdAt || '').startsWith(now.dateStr)) continue;
    const ownerId = art.targetAccountId || art.exclusiveAccountId || 'shared';
    const ownerName = accCfgMap.get(ownerId)?.name || ownerId;
    const title = String((art.titles && art.titles[0]) || art.title || '').trim();
    const opener4 = title.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
    const body = String(art.body || '');
    const vReal = classifyStrictTitleVertical(title);
    const prov = vReal === 'weather' ? extractProvince(title) : '';
    const originKey = String(art.storyGroupId || art.originId || art.originUrl || '').trim();
    let crossReason = '';

    if (originKey && seenCrossOrigin.has(originKey) && seenCrossOrigin.get(originKey) !== ownerId) {
      crossReason = `跨号同源原文撞车（已被另一号占用）`;
    }
    if (!crossReason && prov && seenCrossWeatherProv.has(prov) && seenCrossWeatherProv.get(prov) !== ownerName) {
      crossReason = `跨号天气同日撞省【${prov}】（${seenCrossWeatherProv.get(prov)}已占）`;
    }
    if (!crossReason) {
      for (const prev of seenCrossDrafts) {
        if (prev.ownerId === ownerId) continue;
        const ts = jaccardSim(title, prev.title, 2);
        if (ts >= 0.42 || (opener4.length >= 4 && opener4 === prev.opener4)) {
          crossReason = `跨号标题雷同(${Math.round(ts * 100)}%，撞${prev.ownerName})`;
          break;
        }
        if (body.length >= 100 && prev.body.length >= 100) {
          const bs = jaccardSim(body.slice(0, 800), prev.body.slice(0, 800), 6);
          if (bs >= 0.25) {
            crossReason = `跨号正文高度相似(${Math.round(bs * 100)}%，撞${prev.ownerName})`;
            break;
          }
        }
      }
    }
    if (!crossReason) {
      for (const rel of (art.images || []).slice(0, 3)) {
        const md5 = fileMd5Safe(path.join(__dirname, rel));
        if (md5 && seenCrossImgHash.has(md5) && seenCrossImgHash.get(md5) !== ownerId) {
          crossReason = `跨号底图完全撞图(MD5重复)`;
          break;
        }
      }
    }

    if (crossReason) {
      crossDraftQuarantined.push({ id: art.id, accountId: ownerId, title: title.slice(0, 32), reason: crossReason });
      quarantinedDrafts.push({ id: art.id, accountId: ownerId, title: title.slice(0, 32), reason: crossReason });
      if (applyFix) {
        art.reviewStatus = 'rejected';
        art.autoQuarantineReason = crossReason;
        art.autoQuarantinedAt = now.fullStr;
        articlesDirty = true;
      }
    } else {
      if (originKey) seenCrossOrigin.set(originKey, ownerId);
      if (prov) seenCrossWeatherProv.set(prov, ownerName);
      for (const rel of (art.images || []).slice(0, 3)) {
        const md5 = fileMd5Safe(path.join(__dirname, rel));
        if (md5) seenCrossImgHash.set(md5, ownerId);
      }
      seenCrossDrafts.push({ ownerId, ownerName, title, opener4, body });
    }
  }

  if (crossPublishedCollisions.length > 0) {
    score -= Math.min(18, crossPublishedCollisions.length * 6);
    for (const c of crossPublishedCollisions.slice(0, 3)) {
      issuesFound.push({ link: 6, severity: 'HIGH', account: c.accounts, detail: c.detail });
    }
    nextOptimizationActions.push(`🚨 发现 ${crossPublishedCollisions.length} 起跨号已发雷同/撞省，请严格保持北/中/南三区天气隔离与跨号标题去重！`);
  }

  if (articlesDirty) {
    articlesDoc.updatedAt = now.fullStr.slice(0, 16);
    writeJsonSafe(ARTICLES_PATH, articlesDoc);
    autoFixesApplied.push(`已自动隔离淘汰 ${quarantinedDrafts.length} 篇违规/跨赛道/跨号雷同草稿（其中跨号雷同拦截 ${crossDraftQuarantined.length} 篇）`);
  }

  // =========================================================================
  // LINK 2: Harvest Supply & High-Read Viral Quality Audit
  // =========================================================================
  const todayHarvestRuns = (harvestLedger.runs || []).filter(r => r && r.date === now.dateStr);
  const supplyByAccount = [];
  const needRefillAccounts = [];
  let totalDraftsToday = 0;
  let draftsGe10k = 0;
  let draftsGe20k = 0;
  let sumDraftReads = 0;

  for (const acc of activeAccounts) {
    const ledger = readAccountLedger(acc.id);
    const stAcc = statsMap.get(acc.id);
    const publishedToday = Math.max(
      Number(ledger.days?.[now.dateStr]?.publishedCount || 0),
      Number(stAcc?.daily?.[now.dateStr]?.total || 0)
    );
    const accDraftsToday = articles.filter(a => {
      const ownerId = a.targetAccountId || a.exclusiveAccountId || '';
      return ownerId === acc.id && String(a.createdAt || '').startsWith(now.dateStr) && a.reviewStatus !== 'rejected';
    });
    const readyDraftsToday = accDraftsToday.filter(a => !publishedIdSet.has(a.id)).length;
    for (const a of accDraftsToday) {
      const rc = Number(a.sourceReadCount || 0);
      totalDraftsToday++;
      sumDraftReads += rc;
      if (rc >= 10000) draftsGe10k++;
      if (rc >= 20000) draftsGe20k++;
    }
    const targetDaily = Number(acc.dailyLimit || 10);
    const totalAvailable = publishedToday + readyDraftsToday;
    const shortage = Math.max(0, targetDaily - totalAvailable);
    if (shortage > 0 && now.hour >= 10 && now.hour < 21) {
      needRefillAccounts.push({ accountId: acc.id, accountName: acc.name, publishedToday, readyDraftsToday, shortage });
    }
    supplyByAccount.push({
      accountId: acc.id,
      accountName: acc.name,
      targetDaily,
      publishedToday,
      readyDraftsToday,
      totalAvailable,
      shortage,
    });
  }
  if (needRefillAccounts.length > 0) {
    score -= Math.min(12, needRefillAccounts.length * 3);
    issuesFound.push({
      link: 2,
      severity: 'MEDIUM',
      account: needRefillAccounts.map(x => x.accountName).join('、'),
      detail: `今日总供给不足 10 篇/号（缺口：${needRefillAccounts.map(x => `${x.accountName}缺${x.shortage}`).join('，')}），已标记自动补抓`,
    });
    nextOptimizationActions.push(`立即补抓缺口账号（${needRefillAccounts.map(x => x.accountName).join('、')}），优先锁定 ≥2万读个人号爆文`);
  }
  const avgSourceReads = totalDraftsToday ? Math.round(sumDraftReads / totalDraftsToday) : 0;
  const ge10kPct = totalDraftsToday ? round1((draftsGe10k / totalDraftsToday) * 100) : 0;
  const ge20kPct = totalDraftsToday ? round1((draftsGe20k / totalDraftsToday) * 100) : 0;
  const link2 = {
    id: 'harvest_supply',
    title: '② 抓稿供给与源爆文热度',
    status: needRefillAccounts.length >= 3 ? 'WARN' : 'OK',
    harvestRunsToday: todayHarvestRuns.length,
    totalDraftsToday,
    avgSourceReads,
    ge10kPct,
    ge20kPct,
    needRefillAccounts,
    supplyByAccount,
  };

  // =========================================================================
  // LINK 3: Publish Execution & Warmup Rhythm
  // =========================================================================
  const publishByAccount = [];
  let totalPublishedToday = 0;
  let zeroPubAfterNoon = [];
  for (const acc of activeAccounts) {
    const row = supplyByAccount.find(x => x.accountId === acc.id);
    const pubCnt = row ? row.publishedToday : 0;
    totalPublishedToday += pubCnt;
    const wRow = warmupLedger.byAccountDaily?.[now.dateStr]?.[acc.id] || null;
    const warmupMin = wRow ? round1(Number(wRow.totalSec || 0) / 60) : 0;
    const job = (adminState.activePublishJobs || []).find(j => j.accountId === acc.id) || null;
    if (pubCnt === 0 && now.hour >= 13) {
      zeroPubAfterNoon.push(acc.name);
      score -= 8;
      issuesFound.push({ link: 3, severity: 'HIGH', account: acc.name, detail: `已过 13:00 今日发文仍为 0 篇，请检查排期/发稿日志` });
    }
    publishByAccount.push({
      accountId: acc.id,
      accountName: acc.name,
      publishedToday: pubCnt,
      dailyLimit: Number(acc.dailyLimit || 10),
      warmupMinutesToday: warmupMin,
      lastJobStatus: job ? job.status : 'IDLE',
      lastJobFailed: job ? Number(job.failed || job.fail || 0) : 0,
    });
  }
  const link3 = {
    id: 'publish_execution',
    title: '③ 发稿执行与养号互斥',
    status: zeroPubAfterNoon.length > 0 ? 'WARN' : 'OK',
    totalPublishedToday,
    matrixTargetToday: activeAccounts.reduce((s, a) => s + Number(a.dailyLimit || 10), 0),
    zeroPubAfterNoon,
    publishByAccount,
  };

  // =========================================================================
  // LINK 4: Read / Impression / CTR Positive Growth Audit (North Star: 数万播放!)
  // =========================================================================
  const dateSet = new Set();
  for (const acc of activeAccounts) {
    const st = statsMap.get(acc.id);
    for (const d of Object.keys(st?.daily || {})) dateSet.add(d);
  }
  const sortedDatesDesc = [...dateSet].sort().reverse();
  const recent7Dates = sortedDatesDesc.slice(0, 7);

  const dailyTrend7d = recent7Dates.map(dt => {
    let total = 0, reads = 0, realImp = 0, pushed = 0, ge1k = 0, ge10k = 0, maxReads = 0, ghostAccs = 0;
    for (const acc of activeAccounts) {
      const dObj = statsMap.get(acc.id)?.daily?.[dt];
      if (!dObj) continue;
      const s = calcRealDayStats(dObj);
      total += s.total;
      reads += s.reads;
      realImp += s.realImp;
      pushed += Math.round((s.pushRatePct / 100) * s.total);
      ge1k += s.ge1k;
      ge10k += s.ge10k;
      if (s.maxReads > maxReads) maxReads = s.maxReads;
      if (s.ghostDetected) ghostAccs++;
    }
    return {
      date: dt,
      total,
      reads,
      realImp,
      avgReads: total ? round1(reads / total) : 0,
      avgRealImp: total ? Math.round(realImp / total) : 0,
      ctr: realImp > 0 ? round2((reads / realImp) * 100) : 0,
      pushRatePct: total ? round1((pushed / total) * 100) : 0,
      ge1k,
      ge10k,
      maxReads,
      ghostAccs,
    };
  });

  const todayTrend = dailyTrend7d.find(d => d.date === now.dateStr) || { date: now.dateStr, total: 0, reads: 0, realImp: 0, avgReads: 0, avgRealImp: 0, ctr: 0, pushRatePct: 0, ge1k: 0, ge10k: 0, maxReads: 0, ghostAccs: 0 };
  const prevDays = dailyTrend7d.filter(d => d.date < now.dateStr && d.total >= 3);
  const latestCompleteDay = prevDays[0] || todayTrend;
  const baselinePrev = prevDays[1] || null;

  let growthStatus = 'RECOVERING_ICEBREAK';
  let growthLabel = '🟡 冷启动破冰爬坡中';
  let ctrGapTo5Pct = round2(Math.max(0, 5.0 - Number(latestCompleteDay.ctr || 0)));
  if (latestCompleteDay.ge10k > 0 || (latestCompleteDay.avgReads >= 500 && latestCompleteDay.ctr >= 5.0)) {
    growthStatus = 'POSITIVE_GROWTH';
    growthLabel = '🚀 正增长放量（已进入万读通道）';
  } else if (latestCompleteDay.avgRealImp >= 400 && latestCompleteDay.ctr < 4.5) {
    growthStatus = 'CTR_BOTTLENECK';
    growthLabel = `🎯 已获自然流但CTR卡点（当前${latestCompleteDay.ctr}% → 目标≥5%破万读）`;
    nextOptimizationActions.push(`破万读核心杠杆：当前单篇均展 ${latestCompleteDay.avgRealImp} 但CTR仅 ${latestCompleteDay.ctr}%（差 ${ctrGapTo5Pct}% 触发二级万级推流），已自动启用高CTR标题排序+≥2万读个人爆文优先！`);
  } else if (baselinePrev && latestCompleteDay.avgRealImp > baselinePrev.avgRealImp) {
    growthStatus = 'POSITIVE_GROWTH';
    growthLabel = `📈 展现正增长（单篇均展 ${baselinePrev.avgRealImp} → ${latestCompleteDay.avgRealImp}）`;
  } else if (latestCompleteDay.avgRealImp < 50 && latestCompleteDay.total >= 5) {
    growthStatus = 'COLD_STALL';
    growthLabel = '⚠️ 进池偏低（需强养号+换高热赛道）';
    score -= 10;
  }

  const link4 = {
    id: 'growth_loop',
    title: '④ 阅读量与万读正增长',
    status: growthStatus === 'POSITIVE_GROWTH' ? 'OK' : (growthStatus === 'COLD_STALL' ? 'WARN' : 'OK'),
    growthStatus,
    growthLabel,
    northStarTarget: '单篇CTR ≥ 5% → 触发10万+推荐瀑布 → 单篇数万阅读正增长',
    latestCompleteDay,
    todayLive: todayTrend,
    ctrGapTo5Pct,
    dailyTrend7d: dailyTrend7d.slice(0, 5),
  };

  // =========================================================================
  // LINK 5: Account Vertical-Fit & Self-Learning Feedback Loop
  // =========================================================================
  const accountPositioning = activeAccounts.map(acc => {
    const p = profiles[acc.id] || null;
    const strat = p?.searchStrategy || null;
    const matrix = Array.isArray(p?.verticalTestMatrix) ? p.verticalTestMatrix : [];
    const tested = matrix.filter(v => v.count > 0 && v.status !== 'BLOCKED');
    const topByCtr = [...tested].filter(v => v.impressions >= 30).sort((a, b) => (b.ctr * 10 + b.avgReads) - (a.ctr * 10 + a.avgReads))[0] || tested[0] || null;
    return {
      accountId: acc.id,
      accountName: acc.name,
      sprintDay: strat?.sprintDay || 1,
      sprintLabel: strat?.sprintLabel || '3天定位冲刺 Day1',
      exploitVerticals: strat?.exploitVerticals || [],
      exploreVerticals: strat?.exploreVerticals || [],
      topVertical: topByCtr ? {
        vertical: topByCtr.vertical,
        label: topByCtr.label,
        count: topByCtr.count,
        avgReads: topByCtr.avgReads,
        avgImpressions: topByCtr.avgImpressions,
        ctr: topByCtr.ctr,
        statusLabel: topByCtr.statusLabel,
      } : null,
      profileUpdatedToday: String(p?.updatedAt || '').startsWith(now.dateStr),
    };
  });
  const staleProfiles = accountPositioning.filter(a => !a.profileUpdatedToday).length;
  if (staleProfiles > 0) {
    score -= 5;
    issuesFound.push({ link: 5, severity: 'LOW', account: '学习引擎', detail: `${staleProfiles} 个账号学习画像尚未在今日更新` });
  }
  const link5 = {
    id: 'vertical_learning',
    title: '⑤ 账号赛道适配与闭环学习',
    status: staleProfiles > 0 ? 'WARN' : 'OK',
    learningUpdatedAt: learningDoc.updatedAt || '',
    accountPositioning,
  };

  // =========================================================================
  // LINK 6: Zero-Violation Compliance Gate Summary
  // =========================================================================
  const complianceAccounts = [];
  let firstPubViolations = 0;
  let adMissingAccounts = [];
  let newPenaltyAccounts = [];

  for (const acc of activeAccounts) {
    const h = healthMap.get(acc.id) || {};
    const st = statsMap.get(acc.id);
    const todaySt = calcRealDayStats(st?.daily?.[now.dateStr]);
    const creditScore = h.creditScore != null ? Number(h.creditScore) : null;
    const adEnabled = !!(h.articleMonetization || h.hasAdSwitch) && !h.rightsFrozen;
    if (todaySt.firstPubCount > 0) {
      firstPubViolations += todaySt.firstPubCount;
      score -= 15;
      issuesFound.push({ link: 6, severity: 'HIGH', account: acc.name, detail: `今日出现 ${todaySt.firstPubCount} 篇勾选首发（严禁红线！）` });
    }
    if (creditScore !== null && creditScore > 60 && !adEnabled) {
      adMissingAccounts.push(acc.name);
      score -= 6;
      issuesFound.push({ link: 6, severity: 'MEDIUM', account: acc.name, detail: `信用分 ${creditScore} 但未检测到 100% 挂广告权益` });
    }
    const recentPen = (h.penaltyNotices || []).filter(pn => String(pn?.snippet || pn?.time || '').includes(now.dateStr.slice(5)));
    if (recentPen.length > 0) {
      newPenaltyAccounts.push(acc.name);
      score -= 20;
      issuesFound.push({ link: 6, severity: 'HIGH', account: acc.name, detail: `今日出现新扣分通知，请立即核查` });
    }
    complianceAccounts.push({
      accountId: acc.id,
      accountName: acc.name,
      creditScore,
      adEnabled,
      firstPubToday: todaySt.firstPubCount,
      zeroViolationClean: todaySt.firstPubCount === 0 && recentPen.length === 0,
    });
  }
  const link6 = {
    id: 'compliance_guard',
    title: '⑥ 零违规与跨号防雷同',
    status: (firstPubViolations > 0 || newPenaltyAccounts.length > 0 || crossPublishedCollisions.length > 0) ? 'FAIL' : (quarantinedDrafts.length > 0 ? 'FIXED' : 'OK'),
    zeroFirstPublishOk: firstPubViolations === 0,
    firstPubViolations,
    adMissingAccounts,
    newPenaltyAccounts,
    crossAccountZeroSimilarityOk: crossPublishedCollisions.length === 0,
    crossPublishedCollisionCount: crossPublishedCollisions.length,
    crossPublishedCollisions: crossPublishedCollisions.slice(0, 6),
    crossDraftQuarantinedCount: crossDraftQuarantined.length,
    quarantinedCount: quarantinedDrafts.length,
    quarantinedSamples: quarantinedDrafts.slice(0, 8),
    complianceAccounts,
  };

  // =========================================================================
  // LINK 7: V3.0 10K-Read Breakout Funnel & Cold-Box Protection Diagnostics
  // =========================================================================
  const cutoff7d = new Date(Date.now() + 8 * 3600 * 1000 - 7 * 86400000).toISOString().slice(0, 10);
  const breakoutAccounts = [];
  for (const acc of activeAccounts) {
    const st = statsMap.get(acc.id);
    let n7 = 0, imp7 = 0, rd7 = 0, ge1kImp7 = 0, cm7 = 0, lk7 = 0, maxRd7 = 0;
    for (const [dt, dObj] of Object.entries(st?.daily || {})) {
      if (dt < cutoff7d) continue;
      for (const x of (dObj.articles || [])) {
        n7++;
        const imp = Number(x.impressions || 0);
        const rd = Number(x.reads || 0);
        imp7 += imp; rd7 += rd;
        if (imp >= 1000) ge1kImp7++;
        cm7 += Number(x.comments || 0);
        lk7 += Number(x.likes || 0);
        if (rd > maxRd7) maxRd7 = rd;
      }
    }
    const ctr7 = imp7 > 0 ? round2((rd7 / imp7) * 100) : 0;
    const poolEntryRate = n7 > 0 ? round1((ge1kImp7 / n7) * 100) : 0;
    const avgDailyReads7 = round1(rd7 / 7);
    const coldBoxProtected = n7 >= 15 && rd7 <= 5;
    const wRunsAcc = (warmupLedger.runs || []).filter(r => r.accountId === acc.id && r.date >= yestStr);
    const wWatched = wRunsAcc.reduce((s, r) => s + Number(r.watchedWeather || 0) + Number(r.watchedSports || 0), 0);
    const wMuted = wRunsAcc.reduce((s, r) => s + Number(r.mutedOffTopic || 0), 0);
    let bottleneck = 'OK';
    let prescription = '保持≥80分精品输出 + 结尾互动提问撬动5万+推荐池';
    if (coldBoxProtected) {
      bottleneck = 'COLD_BOX_PENALTY';
      prescription = '近7天0读限流保护期：自动降频至3篇/日精品探活，严禁涉外/敏感词，待扣分满10天(12-30)满分解封';
    } else if (poolEntryRate < 25) {
      bottleneck = 'STAGE1_POOL_BLOCK';
      prescription = '进池率偏低(<25%)：严禁模板/语病/乱序，优先抓≥1.5万读个人爆文+养号保证每轮真实看完3~5篇垂直内容';
    } else if (ctr7 < 5.0) {
      bottleneck = 'CTR_BELOW_5PCT';
      prescription = `CTR偏低(${ctr7}% < 5%)：标题必须保留核心实体+具体数字+反差/人群痛点，淘汰一切平淡模板句`;
    } else if (cm7 < Math.max(2, Math.round(n7 * 0.2))) {
      bottleneck = 'ZERO_INTERACTION';
      prescription = '评论互动偏低：所有文末强制追加贴合事实的争议/共鸣提问，拉高评论率突破5万~30万级大流量池';
    }
    breakoutAccounts.push({
      accountId: acc.id,
      accountName: acc.name,
      verticals: acc.verticals || [],
      articles7d: n7,
      reads7d: rd7,
      avgDailyReads7d: avgDailyReads7,
      dailyTargetReads: 10000,
      targetProgressPct: round1(Math.min(100, (avgDailyReads7 / 10000) * 100)),
      poolEntryRatePct: poolEntryRate,
      ctr7d: ctr7,
      comments7d: cm7,
      likes7d: lk7,
      maxReads7d: maxRd7,
      warmupWatched48h: wWatched,
      warmupMuted48h: wMuted,
      coldBoxProtected,
      bottleneck,
      prescription,
    });
  }
  const link7 = {
    id: 'breakout_10k_funnel',
    title: '⑦ 万读突破高级漏斗自检',
    status: breakoutAccounts.some(a => a.coldBoxProtected) ? 'WARN' : 'OK',
    northStarDailyPerAccount: 10000,
    minPrePublishQualityScore: 74,
    quarantinedLowQualityCount: quarantinedDrafts.length,
    breakoutAccounts,
  };

  // =========================================================================
  // LINK 8 (V4.0): Engine A/B Attribution, Anti-AIGC Audit & Dynamic Anti-Overpublish Quota Guard
  // Directly catches AI-slop zero-impression collapse, short-body stubs, and zero-read shadow pools!
  // =========================================================================
  const cutoff5d = new Date(Date.now() + 8 * 3600 * 1000 - 5 * 86400000).toISOString().slice(0, 10);
  const cutoff3d = new Date(Date.now() + 8 * 3600 * 1000 - 3 * 86400000).toISOString().slice(0, 10);
  const artByTitleMap = new Map();
  for (const a of articles) {
    if (!a) continue;
    for (const t of (a.titles || [])) {
      const k = String(t || '').trim();
      if (k && !artByTitleMap.has(k)) artByTitleMap.set(k, a);
    }
  }
  const engineBuckets = {};
  const dynamicQuotaPlan = [];
  let shadowPoolAccounts3d = 0;
  let totalPub3d = 0;
  let totalZeroImp3d = 0;
  let totalReads3d = 0;
  let cfgQuotaDirty = false;

  for (const acc of activeAccounts) {
    const st = statsMap.get(acc.id);
    let n3 = 0, rd3 = 0, imp3 = 0, zero3 = 0, maxRd3 = 0, maxImp2d = 0, dayImpToday = 0, shadowDays3 = 0;
    for (const [dt, dObj] of Object.entries(st?.daily || {})) {
      if (dt < cutoff5d) continue;
      const dStat = calcRealDayStats(dObj);
      if (dt >= cutoff3d && dStat.shadowPoolDetected) shadowDays3++;
      for (const x of (dObj.articles || [])) {
        const imp = Number(x.impressions || 0);
        const rd = Number(x.reads || 0);
        if (dt >= yestStr && imp > maxImp2d) maxImp2d = imp;
        if (dt === now.dateStr) dayImpToday += imp;
        if (dt >= cutoff3d) {
          n3++; rd3 += rd; imp3 += imp;
          if (imp === 0) zero3++;
          if (rd > maxRd3) maxRd3 = rd;
        }
        const matched = artByTitleMap.get(String(x.title || '').trim());
        const eng = matched ? (matched.rewrittenBy || 'legacy') : 'unknown';
        const b = engineBuckets[eng] || (engineBuckets[eng] = { engine: eng, count: 0, imp: 0, reads: 0, zeroImp: 0, wcSum: 0, wcCnt: 0, aigcHits: 0, truncated: 0 });
        b.count++;
        b.imp += imp;
        b.reads += rd;
        if (imp === 0) b.zeroImp++;
        if (matched && matched.body) {
          const bodyStr = String(matched.body).trim();
          b.wcSum += bodyStr.replace(/\s+/g, '').length;
          b.wcCnt++;
          if (detectAigcSlop(bodyStr).length >= 1) b.aigcHits++;
          if (bodyStr.length > 0 && !/[。！？?」”"》】）)]$/.test(bodyStr)) b.truncated++;
        }
      }
    }
    totalPub3d += n3;
    totalZeroImp3d += zero3;
    totalReads3d += rd3;
    const zeroRate3 = n3 > 0 ? round1((zero3 / n3) * 100) : 0;
    const visSum = st?.visibilitySummary || null;
    const latestLv = visSum && visSum.latestLevel != null ? Number(visSum.latestLevel) : null;
    const isSilentThrottledL15 = !!(visSum && Number(visSum.consecutiveL15 || 0) >= 3);
    const isLockedL20 = !!(visSum && !isSilentThrottledL15 && Number(visSum.consecutiveLow || 0) >= 6);
    const existingCoolUntil = String(acc.cooldownUntilDate || '').trim();
    const inActiveCooldown = !!(existingCoolUntil && now.dateStr <= existingCoolUntil && !(latestLv >= 40));
    const justFinishedCooldown = !!(existingCoolUntil && now.dateStr > existingCoolUntil && !(latestLv >= 40));
    const isBreakout = !inActiveCooldown && !isSilentThrottledL15 && !isLockedL20 && (maxImp2d >= 20000 || dayImpToday >= 25000 || maxRd3 >= 2000);
    const isShadow = inActiveCooldown || isSilentThrottledL15 || isLockedL20 || (!isBreakout && (shadowDays3 > 0 || (n3 >= 4 && rd3 <= 5) || (n3 >= 4 && zeroRate3 >= 50)));
    if (isShadow) shadowPoolAccounts3d++;

    const plusDaysDate = (days) => new Date(Date.now() + (8 * 3600 + days * 86400) * 1000).toISOString().slice(0, 10);
    let newCooldownUntil = existingCoolUntil;
    let tier = 'HEALTHY_SCALE';
    let recLimit = 4;
    let reason = `🟢 公域池健康（近3天 ${n3} 篇 / ${rd3} 读）：V5.0 稳控 4 篇/日 900~1450字深度高评论精品，每篇间隔≥2h 冲击万读`;

    if (acc.manualPublishMode === true) {
      newCooldownUntil = '';
      tier = acc.dynamicQuotaTier || 'MANUAL_MOBILE_10';
      recLimit = Number(acc.userManualDailyCap || acc.dailyLimit || 10);
      reason = `📱 手机/平板手动发稿模式（电脑已停自动发与养号）：每日按需供稿最多 ${recLimit} 篇三轮验过深度稿供用户手发`;
    } else if (latestLv >= 40 && !isSilentThrottledL15 && !isLockedL20) {
      newCooldownUntil = '';
      if (isBreakout) {
        tier = 'BREAKOUT_SCALE';
        recLimit = 6;
        reason = `🔥 公域池40+ 且出现强起爆信号（最高 ${maxImp2d.toLocaleString()} 展 / ${maxRd3} 读）：稳步提至 6 篇/日深度精品（严禁连发）冲十万读`;
      } else if (Number(acc.userManualDailyCap || 0) > 0) {
        tier = 'USER_MANUAL_CAP';
        recLimit = Math.min(6, Number(acc.userManualDailyCap));
        reason = `🟢 公域池40+ 健康态：按设定 ${recLimit} 篇/日深度精品稳步冲万读`;
      } else {
        tier = 'HEALTHY_L40_4';
        recLimit = 4;
        reason = `🟢 公域池40+ 健康态（进池率 ${visSum ? visSum.publicPoolPct : 0}%）：专注 4 篇/日 900~1450字深度高评论爆文，拉高RPM与评论率`;
      }
    } else if (inActiveCooldown) {
      tier = 'COOLDOWN_72H';
      recLimit = 0;
      reason = `🧊 V5.0 72h冷冻修复中（停发至 ${existingCoolUntil}）：0篇发文、每日仅30分钟垂直养号（屏蔽≤5分），防止续期L15/L20惩罚`;
      issuesFound.push({ link: 8, severity: 'HIGH', account: acc.name, detail: `处于 72h 停发冷冻修复期（至 ${existingCoolUntil}），严禁发文，专注养号洗标签` });
    } else if (justFinishedCooldown) {
      tier = 'PROBE_1';
      recLimit = 1;
      reason = `🔎 冷冻期满自动转入单篇探针态：今日仅发 1 篇 95+ 分深度S稿实测 visibility_level 是否重返 40+`;
    } else if (isSilentThrottledL15 || isLockedL20) {
      newCooldownUntil = plusDaysDate(3);
      tier = 'COOLDOWN_72H';
      recLimit = 0;
      const whyLbl = isSilentThrottledL15 ? `连续 ${visSum.consecutiveL15} 篇 L=15 静默限流` : `连续 ${visSum.consecutiveLow} 篇 L=20 弱池锁流`;
      reason = `🚨 触发 V5.0 自动冷冻熔断（${whyLbl}）：强制停发 72 小时至 ${newCooldownUntil}（每日只跑30分垂直养号），期满发1篇探针重测 L40`;
      issuesFound.push({ link: 8, severity: 'HIGH', account: acc.name, detail: `${whyLbl}，已自动触发 72h 停发冷冻至 ${newCooldownUntil}` });
    } else if (isShadow) {
      tier = 'SHADOW_PROBE_2';
      recLimit = 2;
      reason = `近3天 ${n3} 篇仅 ${rd3} 读：自动控频 2 篇/日深度精品探活`;
    }

    if (applyFix) {
      const cfgAcc = (cfg.accounts || []).find(a => a.id === acc.id);
      if (cfgAcc && (cfgAcc.dynamicDailyCap !== recLimit || cfgAcc.dynamicQuotaTier !== tier || String(cfgAcc.cooldownUntilDate || '') !== newCooldownUntil)) {
        cfgAcc.dynamicDailyCap = recLimit;
        cfgAcc.dynamicQuotaTier = tier;
        cfgAcc.dynamicQuotaReason = reason;
        cfgAcc.dynamicQuotaUpdatedAt = now.fullStr;
        if (newCooldownUntil) cfgAcc.cooldownUntilDate = newCooldownUntil;
        else delete cfgAcc.cooldownUntilDate;
        cfgQuotaDirty = true;
      }
    }
    dynamicQuotaPlan.push({
      accountId: acc.id,
      accountName: acc.name,
      visibilitySummary: visSum,
      pub3d: n3,
      reads3d: rd3,
      zeroImpRate3dPct: zeroRate3,
      shadowDays3d: shadowDays3,
      tier,
      recommendedDailyLimit: recLimit,
      reason,
    });
  }

  if (cfgQuotaDirty && applyFix) {
    cfg.updatedAt = now.fullStr.slice(0, 16);
    writeJsonSafe(ACCOUNTS_CFG_PATH, cfg);
    autoFixesApplied.push(`已根据近3天真实展现/阅读自动更新 5 账号防过量限频配额（${dynamicQuotaPlan.map(x => `${x.accountName}:${x.recommendedDailyLimit}篇`).join(' / ')}）`);
  }

  const engineAttribution = Object.values(engineBuckets)
    .filter(b => b.engine !== 'unknown')
    .map(b => ({
      engine: b.engine,
      count: b.count,
      avgImp: b.count ? Math.round(b.imp / b.count) : 0,
      avgReads: b.count ? round2(b.reads / b.count) : 0,
      ctr: b.imp > 0 ? round2((b.reads / b.imp) * 100) : 0,
      zeroImpRatePct: b.count ? round1((b.zeroImp / b.count) * 100) : 0,
      avgWordCount: b.wcCnt ? Math.round(b.wcSum / b.wcCnt) : 0,
      aigcSlopRatePct: b.wcCnt ? round1((b.aigcHits / b.wcCnt) * 100) : 0,
      truncatedCount: b.truncated,
    }))
    .sort((a, b) => b.avgReads - a.avgReads);

  const engineAlerts = [];
  for (const eb of engineAttribution) {
    if (eb.count >= 5 && (eb.avgReads < 1 || eb.zeroImpRatePct >= 40)) {
      const msg = `改写引擎「${eb.engine}」近5天发 ${eb.count} 篇仅均读 ${eb.avgReads} / 0展现率 ${eb.zeroImpRatePct}% / 均字数 ${eb.avgWordCount} / AI腔命中 ${eb.aigcSlopRatePct}%，已触发V4.0防AI降权熔断`;
      engineAlerts.push(msg);
      score -= 15;
      issuesFound.push({ link: 8, severity: 'HIGH', account: eb.engine, detail: msg });
      nextOptimizationActions.push(`🚨 ${msg}`);
    }
  }
  const matrixZeroImpRate3d = totalPub3d > 0 ? round1((totalZeroImp3d / totalPub3d) * 100) : 0;
  const matrixAvgReads3d = totalPub3d > 0 ? round1(totalReads3d / totalPub3d) : 0;
  if (shadowPoolAccounts3d >= 2) {
    score -= 18;
    issuesFound.push({
      link: 8,
      severity: 'HIGH',
      account: `${shadowPoolAccounts3d}个账号`,
      detail: `近3天有 ${shadowPoolAccounts3d} 个账号陷入「0读幽灵展现/高0展现死池」（矩阵3日均读 ${matrixAvgReads3d}、0展现率 ${matrixZeroImpRate3d}%），已自动触发防灌水限频保护`,
    });
  }

  const link8 = {
    id: 'engine_ab_and_quota_guard',
    title: '⑧ 引擎A/B归因、AI腔与动态限频熔断',
    status: (engineAlerts.length > 0 || shadowPoolAccounts3d >= 2) ? 'FAIL' : (shadowPoolAccounts3d > 0 ? 'WARN' : 'OK'),
    matrixAvgReads3d,
    matrixZeroImpRate3dPct: matrixZeroImpRate3d,
    shadowPoolAccounts3d,
    engineAttribution,
    engineAlerts,
    dynamicQuotaPlan,
  };

  // Honest Score Ceiling: NEVER report HEALTHY (>=85) while matrix is stuck in shadow pool or <15 avg reads!
  if (shadowPoolAccounts3d >= 2 || matrixZeroImpRate3d >= 35 || (totalPub3d >= 10 && matrixAvgReads3d < 15)) {
    score = Math.min(score, 60);
  }
  score = Math.max(0, Math.min(100, Math.round(score)));
  const overallStatus = score >= 85 ? 'HEALTHY' : (score >= 65 ? 'ATTN' : 'ALERT');
  const headline = overallStatus === 'HEALTHY'
    ? `V4.0 全链路 8 维自检健康（${score}分）· 3日均读 ${matrixAvgReads3d} · 隔离低质稿 ${quarantinedDrafts.length} 篇 · 0首发/0新违规`
    : `V4.0 8 维自检预警（${score}分 · ${shadowPoolAccounts3d}号死池限频中）· 3日均读 ${matrixAvgReads3d} / 0展现率 ${matrixZeroImpRate3d}% · 已隔离 ${quarantinedDrafts.length} 篇`;

  const report = {
    date: now.dateStr,
    checkedAt: now.fullStr,
    phase,
    score,
    overallStatus,
    headline,
    links: [link1, link2, link3, link4, link5, link6, link7, link8],
    issuesFound,
    autoFixesApplied,
    nextOptimizationActions,
  };

  // Persist into daily-selfcheck-reports.json (latest + 14-day history)
  const store = readJsonSafe(SELFCHECK_PATH, { updatedAt: '', latest: null, reports: [] });
  store.updatedAt = now.fullStr;
  store.latest = report;
  const filtered = (store.reports || []).filter(r => !(r.date === now.dateStr && r.phase === phase));
  store.reports = [report, ...filtered].slice(0, 42); // 3 runs/day * 14 days
  writeJsonSafe(SELFCHECK_PATH, store);

  return report;
}

const args = parseArgs(process.argv.slice(2));
const phase = args.phase || 'manual';
const applyFix = args.fix !== 'false';
const rep = runDailySelfCheck({ phase, applyFix });
console.log(JSON.stringify(rep, null, 2));

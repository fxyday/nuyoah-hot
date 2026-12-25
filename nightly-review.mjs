import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATS_PATH = path.join(__dirname, 'account-stats.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const STRATEGY_PATH = path.join(__dirname, 'account-strategy.json');
const REVIEWS_PATH = path.join(__dirname, 'nightly-reviews.json');
const LEARNING_PROFILES_PATH = path.join(__dirname, 'account-learning-profiles.json');
const HEALTH_PATH = path.join(__dirname, 'toutiao-health.json');
const WARMUP_LEDGER_PATH = path.join(__dirname, 'toutiao-warmup-ledger.json');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        out[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const k = a.slice(2);
        const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
        out[k] = v;
      }
    }
  }
  return out;
}

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    dateStr: bj.toISOString().slice(0, 10),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19)
  };
}

function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

function summarizeDay(dayObj, articlesIndex) {
  if (!dayObj || !dayObj.total) {
    return {
      total: 0, reads: 0, impressions: 0, avgReads: 0, avgImpressions: 0,
      ctr: 0, t10k: 0, t5k: 0, t1k: 0, t100: 0, tLow: 0,
      ge1kRate: 0, firstPubRate: 0, pushedRate: 0,
      titleNumRate: 0, tripleImgRate: null, articles: []
    };
  }
  const arts = dayObj.articles || [];
  const total = dayObj.total || arts.length || 0;
  const reads = dayObj.reads || 0;
  const impressions = dayObj.impressions || 0;
  const t10k = dayObj.t10k || 0;
  const t5k = dayObj.t5k || 0;
  const t1k = dayObj.t1k || 0;
  const t100 = dayObj.t100 || 0;
  const tLow = dayObj.tLow || 0;
  const ge1k = t10k + t5k + t1k;

  let fpCnt = 0, pushedCnt = 0, numTitleCnt = 0, matchedArtCnt = 0, tripleImgCnt = 0;
  for (const a of arts) {
    if (a.firstPub) fpCnt++;
    if (a.pushed) pushedCnt++;
    if (/\d/.test(a.title || '')) numTitleCnt++;
    const key = (a.title || '').trim();
    if (articlesIndex.has(key)) {
      matchedArtCnt++;
      const imgLen = articlesIndex.get(key);
      if (imgLen === 3) tripleImgCnt++;
    }
  }

  return {
    total,
    reads,
    impressions,
    avgReads: total > 0 ? Math.round(reads / total) : 0,
    avgImpressions: total > 0 ? Math.round(impressions / total) : 0,
    ctr: impressions > 0 ? round2((reads / impressions) * 100) : 0,
    t10k, t5k, t1k, t100, tLow,
    ge1k,
    ge1kRate: total > 0 ? round1((ge1k / total) * 100) : 0,
    firstPubRate: total > 0 ? round1((fpCnt / total) * 100) : 0,
    pushedRate: total > 0 ? round1((pushedCnt / total) * 100) : 0,
    titleNumRate: total > 0 ? round1((numTitleCnt / total) * 100) : 0,
    tripleImgRate: matchedArtCnt > 0 ? round1((tripleImgCnt / matchedArtCnt) * 100) : null,
    articles: arts
  };
}

function extractTitleFeatures(title) {
  const t = String(title || '');
  const feats = [];
  if (/-?\d+(?:\.\d+)?\s*[℃度]|零下\d+/.test(t)) feats.push('具体温度℃');
  if (/狂跌|暴跌|骤降|直降|狂降|偏低|偏冷|跌至|低至|跌破|降温\d+/.test(t)) feats.push('降温反差词');
  if (/\d+\s*(?:天|小时|轮|级|毫米|厘米|cm)|[123]?\d日|今夜|明晨|周末/.test(t)) feats.push('时间/量级量化');
  if (/[！!]/.test(t)) feats.push('感叹号切分');
  if (/[？?]/.test(t)) feats.push('疑问悬念钩子');
  if (/[：:]/.test(t)) feats.push('冒号速报结构');
  if (/先.+后|一边.+一边|为何|为什么|到底|反差|对比/.test(t)) feats.push('反差/拐点对比');
  if (/暴雪|大暴雪|冻雨|暴雨|结冰|暗冰|大风|寒潮|红警|橙警|预警/.test(t)) feats.push('强预警/相态词');
  if (/老人|孩子|穿衣|通勤|大棚|水管|出门|高速|防滑/.test(t)) feats.push('民生痛点提醒');
  if (/NBA|CBA|足球|篮球|国乒|欧冠|英超|西甲|网球|羽球|绝杀|逆转|爆冷|夺冠|晋级/i.test(t)) feats.push('高热体育赛事');
  return feats;
}

const TEMPLATE_TITLE_PENALTY_RE = /刚翻完|翻完.{1,6}预报|身边在.{1,6}的朋友留神|冷暖切换很快|早做准备$|气温明显走低|少受罪$|别大意$/;

const VERTICAL_DEFS = {
  weather: {
    label: '天气实况',
    queries: ['今天 天气预报 降温', '强冷空气 降温 雨雪 天气'],
  },
  sports: {
    label: '体育赛事',
    queries: ['NBA 常规赛 战报', 'CBA 常规赛 战报', '国乒 孙颖莎 王楚钦 比赛'],
  },
  auto: {
    label: '汽车出行',
    queries: ['比亚迪 特斯拉 新能源 实测', '油车 电车 对比 养车 轮胎', '高速 自驾 高铁 春运 出行'],
  },
  tech: {
    label: '数码科技',
    queries: ['华为 小米 苹果 手机 实测', '人工智能 机器人 家电 测评', '航天 空间站 科技 新突破'],
  },
  travel_food: {
    label: '文旅美食',
    queries: ['冬季 旅游 景区 城市 攻略', '冬天 家常菜 炖汤 美食 做法', '古镇 滑雪 公园 打卡 体验'],
  },
  life_home: {
    label: '居家生活',
    queries: ['冬天 取暖 省电 家电 技巧', '生活常识 省钱 居家 收纳', '买菜 超市 实用 避坑 经验'],
  },
  health_well: {
    label: '健康科普',
    queries: ['冬天 养生 洗澡 睡眠 科普', '中老年 散步 锻炼 饮食 习惯', '冬季 保暖 泡脚 健康 提醒'],
  },
  culture_rural: {
    label: '人文三农',
    queries: ['农村 老家 生猪 农产品 变化', '历史 考古 文物 趣味 故事', '自然 地理 动物 科普 冷知识'],
  },
};

const ALL_VERTICAL_KEYS = Object.keys(VERTICAL_DEFS);

function classifyArticleVertical(title) {
  const t = String(title || '');
  if (/NBA|CBA|篮球|足球|中超|英超|欧冠|西甲|国足|国乒|乒乓|全锦赛|WTT|女排|男篮|羽毛球|网球|斯诺克|丁俊晖|蒯曼|孙颖莎|王楚钦|樊振东|詹姆斯|库里|东契奇|文班|兰德尔|湖人|勇士|火箭队|76人|骑士|奇才|C罗|梅西|山东男篮|广东男篮/i.test(t)) {
    return 'sports';
  }
  if (/天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|降雨|降雪|大风|阵风|零下|℃|预警|气象|霜冻|湿冷|回暖|积雪|气温|晴冷|辐射降温/.test(t)) {
    return 'weather';
  }
  if (/比亚迪|特斯拉|新能源|电动车|电车|油车|日系|丰田|本田|日产|奔驰|宝马|大众|吉利|奇瑞|小米汽车|理想|蔚来|小鹏|问界|固态电池|闪充|充电桩|续航|轮胎|油耗|智驾|自动驾驶|高速|自驾|高铁|火车|春运/.test(t)) {
    return 'auto';
  }
  if (/华为|小米|红米|Note|苹果|iPhone|鸿蒙|手机|电脑|芯片|人工智能|AI|大模型|机器人|航天|空间站|卫星|火箭发射|无人机|相机|路由器|宽带|数码|测评|评测/i.test(t)) {
    return 'tech';
  }
  if (/糖尿病|洗澡|水温|养生|泡脚|睡眠|失眠|血压|血糖|心脏|体检|锻炼|散步|饮食|长寿|补钙|医生科普|健康/.test(t)) {
    return 'health_well';
  }
  if (/公交|旅游|景区|古镇|滑雪|公园|博物馆|出游|徒步|美食|家常菜|炖汤|面条|饺子|水果|餐馆|打卡|攻略|故宫|西湖|哈尔滨|三亚|上海人/.test(t)) {
    return 'travel_food';
  }
  if (/生猪|猪肉|农村|老家|种菜|种地|果园|大棚|农贸|历史|古人|文物|考古|故居|非遗|民俗|动物|自然|地理|科普|冷知识/.test(t)) {
    return 'culture_rural';
  }
  return 'life_home';
}

const VERTICAL_LABELS = Object.fromEntries(Object.entries(VERTICAL_DEFS).map(([k, v]) => [k, v.label]));

// Per-article automatic post-publish review (evaluates EVERY single published article individually!)
function buildPerArticleReviews(acc, targetDate) {
  const dailyMap = acc.daily || {};
  const dates3d = Object.keys(dailyMap).sort().reverse().slice(0, 3);
  const nowBjMs = Date.now() + 8 * 3600 * 1000;
  const reviews = [];

  for (const dt of dates3d) {
    const dayArts = dailyMap[dt]?.articles || [];
    const dayReal = calcRealImpressionsForDay(dayArts);
    for (const a of dayArts) {
      const imp = Number(a.impressions || 0);
      const reads = Number(a.reads || 0);
      const isGhost = dayReal.ghostDetected && reads === 0 && imp === dayReal.ghostValue;
      const realImp = isGhost ? 0 : imp;
      const ctr = realImp > 0 ? round2((reads / realImp) * 100) : 0;
      const vKey = classifyArticleVertical(a.title);
      const vLabel = VERTICAL_LABELS[vKey] || vKey;
      const pubTimeStr = a.time ? `${dt}T${a.time}:00Z` : `${dt}T12:00:00Z`;
      const pubMs = Date.parse(pubTimeStr);
      const ageHours = Number.isFinite(pubMs) ? round1(Math.max(0, (nowBjMs - pubMs) / 3600000)) : 24;

      let grade = 'C';
      let gradeLabel = '⚪ 弱冷启';
      let diagnosis = '';
      let searchAdjust = '';

      if (dt === targetDate && ageHours < 0.75 && realImp === 0 && reads === 0) {
        grade = 'PENDING';
        gradeLabel = '🕒 刚发待推';
        diagnosis = `发布仅 ${Math.round(ageHours * 60)} 分钟，尚在冷启动索引期`;
        searchAdjust = '继续观察 1~3 小时再定级';
      } else if (reads >= 500 || realImp >= 8000) {
        grade = 'S';
        gradeLabel = '🏆 S级爆款';
        diagnosis = `【${vLabel}】强势破圈（${reads}读/${realImp}展，CTR ${ctr}%），精准击中本号推荐人群`;
        searchAdjust = `大幅加权「${vLabel}」并复刻同结构标题与高热关键词`;
      } else if (reads >= 25 || realImp >= 400) {
        grade = 'A';
        gradeLabel = '✅ A级起量';
        diagnosis = `【${vLabel}】有效进入推荐池（${reads}读/${realImp}展，CTR ${ctr}%），具备放大潜力`;
        searchAdjust = `下轮继续加码「${vLabel}」，强化具体数字/反差对比标题提升CTR`;
      } else if (reads >= 2 || realImp >= 80) {
        grade = 'B';
        gradeLabel = '🟡 B级破冰';
        diagnosis = `【${vLabel}】拿到冷启动真展现（${reads}读/${realImp}展，CTR ${ctr}%），${ctr < 3 ? '但点击率偏低需优化标题钩子与首图' : '转化正常继续加测'}`;
        searchAdjust = ctr < 3 ? `保留「${vLabel}」测试，优先找更有悬念/具体数据的个人爆文` : `继续在「${vLabel}」放量验证稳定性`;
      } else if (realImp > 0) {
        grade = 'C';
        gradeLabel = '⚪ C级低展';
        diagnosis = `【${vLabel}】仅获 ${realImp} 展现 / ${reads} 读，题材吸引力或首图辨识度偏弱`;
        searchAdjust = `「${vLabel}」若连续 3 篇低展则自动降权，切换其他待测赛道`;
      } else {
        grade = 'D';
        gradeLabel = isGhost ? '👻 D级幽灵假展' : '❌ D级0展现';
        diagnosis = isGhost
          ? `【${vLabel}】停留在 ${imp} 主页被动幽灵计数（0真推荐）`
          : `【${vLabel}】发布 ${ageHours}h 仍 0 展现，未通过冷启动审核或赛道与账号标签不匹配`;
        searchAdjust = `降低此类泛泛题材权重，改用高热度（≥1万读）差异化新赛道测试`;
      }

      reviews.push({
        date: dt,
        time: a.time || '',
        title: a.title || '',
        vertical: vKey,
        verticalLabel: vLabel,
        reads,
        rawImpressions: imp,
        realImpressions: realImp,
        ctr,
        ageHours,
        grade,
        gradeLabel,
        diagnosis,
        searchAdjust,
      });
    }
  }
  return reviews.slice(0, 30);
}

// STRICTLY PER-ACCOUNT SELF-LEARNING & 8-VERTICAL EXPLORATION ENGINE
function buildSingleAccountLearningProfile(acc, targetDate, allowedVerticals = null) {
  const dailyMap = acc.daily || {};
  const dates7d = Object.keys(dailyMap).sort().reverse().slice(0, 7);
  const allArts7d = [];
  for (const dt of dates7d) {
    const dayArts = dailyMap[dt]?.articles || [];
    const dayReal = calcRealImpressionsForDay(dayArts);
    for (const it of dayArts) {
      const imp = Number(it.impressions || 0);
      const r = Number(it.reads || 0);
      const isGhost = dayReal.ghostDetected && r === 0 && imp === dayReal.ghostValue;
      allArts7d.push({ ...it, date: dt, realImpressions: isGhost ? 0 : imp });
    }
  }

  const scored7d = allArts7d.map(a => ({
    ...a,
    perfScore: (Number(a.reads || 0) * 10) + Number(a.realImpressions || 0) * 0.6,
    features: extractTitleFeatures(a.title),
    titleLen: String(a.title || '').length,
  }));
  const winners = scored7d
    .filter(a => Number(a.reads || 0) >= 25 || Number(a.realImpressions || 0) >= 400)
    .sort((a, b) => b.perfScore - a.perfScore);

  const errors = scored7d
    .filter(a =>
      Number(a.realImpressions || 0) === 0 ||
      (Number(a.realImpressions || 0) >= 300 && Number(a.ctr || 0) < 2.5) ||
      (Number(a.reads || 0) === 0 && Number(a.realImpressions || 0) > 0) ||
      TEMPLATE_TITLE_PENALTY_RE.test(a.title || '')
    )
    .sort((a, b) => (a.date === targetDate ? -1 : 1) || (Number(a.realImpressions || 0) - Number(b.realImpressions || 0)));

  const featWinCount = {};
  const provStats7d = {};
  const hourStats7d = {};
  const vertStats7d = {};
  for (const vk of ALL_VERTICAL_KEYS) {
    vertStats7d[vk] = { vertical: vk, label: VERTICAL_LABELS[vk], count: 0, recent3dCount: 0, reads: 0, impressions: 0, pushedCount: 0, hitCount: 0, ge100Count: 0 };
  }
  const recent3dSet = new Set(dates7d.slice(0, 3));
  for (const a of scored7d) {
    const vKey = classifyArticleVertical(a.title);
    const row = vertStats7d[vKey] || (vertStats7d[vKey] = { vertical: vKey, label: VERTICAL_LABELS[vKey] || vKey, count: 0, recent3dCount: 0, reads: 0, impressions: 0, pushedCount: 0, hitCount: 0, ge100Count: 0 });
    const r = Number(a.reads || 0);
    const imp = Number(a.realImpressions || 0);
    row.count++;
    if (recent3dSet.has(a.date)) row.recent3dCount++;
    row.reads += r;
    row.impressions += imp;
    if (imp >= 20 || r > 0) row.pushedCount++;
    if (imp >= 80 || r >= 2) row.hitCount++;
    if (r >= 100) row.ge100Count++;
  }

  const allowedSet = Array.isArray(allowedVerticals) && allowedVerticals.length ? new Set(allowedVerticals) : null;
  const verticalTestMatrix = Object.values(vertStats7d).map(v => {
    const avgReads = v.count > 0 ? round1(v.reads / v.count) : 0;
    const avgImpressions = v.count > 0 ? Math.round(v.impressions / v.count) : 0;
    const ctr = v.impressions > 0 ? round2((v.reads / v.impressions) * 100) : 0;
    const hitRatePct = v.count > 0 ? round1((v.hitCount / v.count) * 100) : 0;
    const blocked = !!(allowedSet && !allowedSet.has(v.vertical));
    let status = 'NEED_TEST';
    let statusLabel = '🧪 待测试';
    if (blocked) {
      status = 'BLOCKED';
      statusLabel = '🚫 禁区保护';
    } else if (v.count >= 2 && (avgReads >= 10 || avgImpressions >= 180)) {
      status = 'PROVEN_WINNER';
      statusLabel = '🏆 优势赛道';
    } else if (v.count >= 1 && (v.reads >= 1 || avgImpressions >= 70)) {
      status = 'PROMISING';
      statusLabel = '🟢 潜力加测';
    } else if (v.count >= 3 && v.reads === 0 && avgImpressions < 40) {
      status = 'LOW_SIGNAL';
      statusLabel = '⚠️ 偏弱降权';
    }
    const fitScore = blocked
      ? -999
      : (v.count === 0 ? 15 : Math.round(avgReads * 12 + avgImpressions * 0.45 + hitRatePct * 0.8));
    return {
      ...v,
      avgReads,
      avgImpressions,
      ctr,
      hitRatePct,
      status,
      statusLabel,
      fitScore,
    };
  }).sort((a, b) => b.fitScore - a.fitScore);

  const verticalPerformance = verticalTestMatrix.filter(v => v.count > 0);
  const exploitVerticals = verticalTestMatrix
    .filter(v => v.status === 'PROVEN_WINNER' || v.status === 'PROMISING')
    .slice(0, 3)
    .map(v => v.vertical);
  const exploreVerticals = verticalTestMatrix
    .filter(v => v.status === 'NEED_TEST')
    .sort((a, b) => a.count - b.count)
    .slice(0, 4)
    .map(v => v.vertical);
  const deprioritizeVerticals = verticalTestMatrix
    .filter(v => v.status === 'LOW_SIGNAL')
    .map(v => v.vertical);
  const winningVerticals = exploitVerticals;

  // Build adaptive Chinese search queries directly from exploit + explore lanes!
  const recommendedQueries = [];
  for (const vk of [...exploitVerticals.slice(0, 2), ...exploreVerticals.slice(0, 3)]) {
    const qs = VERTICAL_DEFS[vk]?.queries || [];
    for (const q of qs.slice(0, 2)) {
      if (!recommendedQueries.includes(q)) recommendedQueries.push(q);
    }
  }
  const isSingleLocked = allowedSet && allowedSet.size === 1;
  const lockedKey = isSingleLocked ? [...allowedSet][0] : '';
  const sprintDay = isSingleLocked ? 3 : (targetDate <= '2026-12-25' ? 1 : (targetDate === '2026-12-26' ? 2 : 3));
  const sprintLabel = isSingleLocked
    ? `🎯 精准单赛道锁定：【${VERTICAL_LABELS[lockedKey] || lockedKey}】（严禁跨赛道混发，100%垂直冲万读）`
    : (sprintDay === 1
        ? '3天定位冲刺 Day1（5赛道×2篇广撒网测CTR与进池率）'
        : (sprintDay === 2
            ? '3天定位冲刺 Day2（砍掉末尾2道，6篇压前2优势+4篇挑战赛）'
            : '3天定位冲刺 Day3（7篇锁定头号万读赛道+3篇次优验证放量）'));
  const maxPerVertSprint = isSingleLocked ? 10 : (sprintDay === 1 ? 2 : (sprintDay === 2 ? 3 : 7));
  const exploreMode = isSingleLocked ? false : (sprintDay < 3 || exploreVerticals.length > 0);
  const dailyTestPlan = isSingleLocked
    ? `${sprintLabel}：每日 10 篇全部锁定「${VERTICAL_LABELS[lockedKey] || lockedKey}」≥1万~10万读高CTR个人爆文，养号先屏蔽全部非本赛道内容再深度完播本赛道`
    : `${sprintLabel}：${exploitVerticals.length ? `优势/潜力【${exploitVerticals.slice(0, 2).map(v => VERTICAL_LABELS[v]).join('、')}】+ ` : ''}重点轮测【${exploreVerticals.slice(0, 3).map(v => VERTICAL_LABELS[v]).join('、') || '全赛道优胜'}】（单赛道每日≤${maxPerVertSprint}篇，优先≥1万读高CTR原爆文）`;

  const searchStrategy = {
    sprintDay,
    sprintLabel,
    exploreMode,
    strictSingleVertical: !!isSingleLocked,
    lockedVertical: lockedKey,
    maxPerVerticalPerDay: maxPerVertSprint,
    exploitVerticals: isSingleLocked ? [lockedKey] : exploitVerticals,
    exploreVerticals: isSingleLocked ? [] : exploreVerticals,
    deprioritizeVerticals,
    recommendedQueries: (isSingleLocked ? (VERTICAL_DEFS[lockedKey]?.queries || []) : recommendedQueries).slice(0, 8),
    dailyTestPlan,
  };
  const articleReviews = buildPerArticleReviews(acc, targetDate);

  for (const w of winners) {
    for (const f of w.features) featWinCount[f] = (featWinCount[f] || 0) + 1;
    const pv = w.province || '全国/其他';
    if (pv !== '全国/其他') {
      if (!provStats7d[pv]) provStats7d[pv] = { province: pv, count: 0, reads: 0, impressions: 0 };
      provStats7d[pv].count++;
      provStats7d[pv].reads += Number(w.reads || 0);
      provStats7d[pv].impressions += Number(w.impressions || 0);
    }
    const hh = String(w.time || '').slice(0, 2);
    if (/^\d{2}$/.test(hh)) {
      if (!hourStats7d[hh]) hourStats7d[hh] = { hour: `${hh}:00`, count: 0, reads: 0, impressions: 0 };
      hourStats7d[hh].count++;
      hourStats7d[hh].reads += Number(w.reads || 0);
      hourStats7d[hh].impressions += Number(w.impressions || 0);
    }
  }

  const winningFeatures = Object.entries(featWinCount)
    .map(([feat, cnt]) => ({
      feature: feat,
      winCount: cnt,
      winRatePct: winners.length ? round1((cnt / winners.length) * 100) : 0,
    }))
    .sort((a, b) => b.winCount - a.winCount)
    .slice(0, 5);

  const winningProvinces7d = Object.values(provStats7d)
    .map(p => ({ ...p, avgReads: Math.round(p.reads / Math.max(1, p.count)), ctr: p.impressions > 0 ? round2((p.reads / p.impressions) * 100) : 0 }))
    .sort((a, b) => b.reads - a.reads)
    .slice(0, 6);

  const bestHours7d = Object.values(hourStats7d)
    .sort((a, b) => b.reads - a.reads)
    .slice(0, 3)
    .map(h => h.hour);

  const avgWinLen = winners.length
    ? Math.round(winners.reduce((s, w) => s + w.titleLen, 0) / winners.length)
    : 24;
  const idealTitleLenRange = [Math.max(16, avgWinLen - 4), Math.min(28, avgWinLen + 3)];

  const zeroImpErrs = errors.filter(e => Number(e.impressions || 0) === 0);
  const templateErrs = errors.filter(e => TEMPLATE_TITLE_PENALTY_RE.test(e.title || ''));
  const lowCtrErrs = errors.filter(e => Number(e.impressions || 0) >= 500 && Number(e.ctr || 0) < 2.5);
  const zeroReadWithImpErrs = errors.filter(e => Number(e.impressions || 0) > 0 && Number(e.reads || 0) === 0);

  const errorLessons = [];
  const solutions = [];
  const avoidPatterns = [];

  if (zeroImpErrs.length >= 3) {
    errorLessons.push(`近7天出现 ${zeroImpErrs.length} 篇「0 展现」（如「${zeroImpErrs[0].title.slice(0, 20)}」），主因是跨号撞车消重或新号超频熔断。`);
    solutions.push('本号严格执行全局独占原爆文与底图（0跨号撞车）+ 正文深度词句改写；若为新号，维持渐进低频日上限直到展现连续稳定再阶梯放量。');
  }
  if (templateErrs.length > 0) {
    errorLessons.push(`出现 ${templateErrs.length} 篇机械模板标题（如「${templateErrs[0].title.slice(0, 22)}」），触发低质同质化限流。`);
    solutions.push('本号彻底封杀「刚翻完/翻完预报/早做准备/少受罪」等机械套话，后续标题自动按本号爆款基因重写。');
    avoidPatterns.push('刚翻完', '翻完预报', '早做准备', '少受罪', '气温明显走低');
  }
  if (lowCtrErrs.length >= 2) {
    errorLessons.push(`有 ${lowCtrErrs.length} 篇拿到推荐但点击率 <2.5%（如「${lowCtrErrs[0].title.slice(0, 20)}」${lowCtrErrs[0].impressions}展/${lowCtrErrs[0].reads}读），标题吸引力偏弱。`);
    solutions.push(`下轮自动给本号标题强制补强「具体温度℃ + 强反差/明确时间节点」，长度控制在 ${idealTitleLenRange[0]}~${idealTitleLenRange[1]} 字，优选清晰高对比封面。`);
  }
  if (zeroReadWithImpErrs.length >= 4 && winners.length === 0) {
    errorLessons.push(`有 ${zeroReadWithImpErrs.length} 篇停留在低展现 0 阅读（如 ${zeroReadWithImpErrs[0].impressions} 展 0 读），属于 60 分冻权池或冷启动受限特征。`);
    solutions.push('60分回分号保持每天 5 篇低频活人节奏（零违规、不抢主力号流量），稳步等信用分回升。');
  }

  const topFeatNames = winningFeatures.slice(0, 3).map(x => x.feature);
  if (winners.length > 0) {
    solutions.unshift(
      `复制本号已验证爆款基因：下轮标题优先锁定【${topFeatNames.join(' + ') || '具体数字+强地域痛点'}】（对标本号冠军「${winners[0].title.slice(0, 22)}」${winners[0].reads}读/${winners[0].impressions}展），${winningProvinces7d.length ? `优势省份优先倾斜 ${winningProvinces7d.slice(0, 3).map(p => p.province).join('、')}` : '持续优选高热省份'}。`
    );
  } else {
    solutions.push('本号近7天尚缺高读爆款样本，下轮优先分配阅读 ≥1万 的高热个人号爆文（纯天气不足时自动用 ≥1万读零敏感体育爆文补位），重点测试「具体温度+反差拐点」与「地名+时间表」句式。');
  }

  return {
    accountId: acc.id,
    accountName: acc.name,
    updatedAt: getBeijingNow().fullStr,
    daysAnalyzed: dates7d.length,
    totalArticles7d: allArts7d.length,
    winnerCount7d: winners.length,
    errorCount7d: errors.length,
    avgWinnerCtr: winners.length ? round2(winners.reduce((s, w) => s + Number(w.ctr || 0), 0) / winners.length) : 0,
    idealTitleLenRange,
    winningFeatures,
    preferredFeatureKeys: topFeatNames,
    winningProvinces7d,
    preferredProvinceNames: winningProvinces7d.map(p => p.province),
    verticalPerformance,
    verticalTestMatrix,
    winningVerticals,
    searchStrategy,
    articleReviews,
    bestHours7d,
    avoidPatterns,
    topWinnerSamples: winners.slice(0, 3).map(w => ({
      date: w.date,
      time: w.time,
      title: w.title,
      reads: w.reads,
      impressions: w.impressions,
      ctr: w.ctr,
      features: w.features.slice(0, 3),
    })),
    errorSamples: errors.slice(0, 4).map(e => ({
      date: e.date,
      time: e.time,
      title: e.title,
      reads: e.reads,
      impressions: e.impressions,
      ctr: e.ctr,
      reason: Number(e.impressions || 0) === 0
        ? '0展现未进推荐池'
        : (TEMPLATE_TITLE_PENALTY_RE.test(e.title || '') ? '机械模板标题' : (Number(e.reads || 0) === 0 ? '有展0读/低池受限' : `点击率偏低(${e.ctr}%)`)),
    })),
    errorLessons,
    solutions: [...new Set(solutions)],
  };
}

function hmToMin(hm) {
  const m = String(hm || '').match(/^(\d{1,2}):(\d{2})$/);
  return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : -1;
}

// Detect homogenization, identical-impression throttling, burst bot cadence & duplicate publishes!
function detectHomogenizationAnomalies(articles) {
  const alerts = [];
  if (!Array.isArray(articles) || articles.length < 3) return alerts;

  const chrono = [...articles]
    .filter(a => a && a.title)
    .sort((a, b) => hmToMin(a.time) - hmToMin(b.time));

  // 0. Zero-impression surge detection (>=3 articles published >=35m ago with 0 impressions -> instant matrix/dedup/throttle alert!)
  const nowBj = getBeijingNow();
  const nowHmMin = hmToMin(nowBj.fullStr.slice(11, 16));
  const zeroImpMature = chrono.filter(a => {
    if (Number(a.impressions || 0) !== 0) return false;
    const m = hmToMin(a.time);
    if (m < 0) return true;
    const ageMin = nowHmMin >= m ? (nowHmMin - m) : 999;
    return ageMin >= 35;
  });
  if (zeroImpMature.length >= 3) {
    const times = zeroImpMature.map(x => x.time).filter(Boolean);
    const span = times.length >= 2 ? `${times[0]}~${times[times.length - 1]}` : (times[0] || '');
    alerts.push({
      type: 'ZERO_IMPRESSION_SURGE',
      severity: 'HIGH',
      count: zeroImpMature.length,
      timeSpan: span,
      summary: `🚨 检测到 ${zeroImpMature.length} 篇文章发布超 35 分钟仍为「0 展现 / 0 阅读」（时段 ${span}）——高概率触发跨号同源/同图消重、模板标题限流或新号频次熔断！`,
      remedy: '立刻核查是否存在跨号撞车原文/底图或机械模板标题，开启全局独占选题并拉大跨号错峰间隔，新号执行渐进低频养号。',
    });
  }

  // 1. Identical / near-identical impression clusters (classic zombie homepage-only counter: e.g. 631x2, 1388x10, 2421x10, 2x10 with 0 reads!)
  const impBuckets = new Map();
  for (const a of chrono) {
    const imp = Number(a.impressions || 0);
    if (imp <= 0 || imp > 4000) continue;
    if (!impBuckets.has(imp)) impBuckets.set(imp, []);
    impBuckets.get(imp).push(a);
  }
  for (const [impVal, list] of impBuckets.entries()) {
    const zeroReads = list.filter(x => Number(x.reads || 0) === 0).length;
    const isGhostCluster = (list.length >= 3) || (list.length >= 2 && impVal >= 50 && zeroReads === list.length);
    if (isGhostCluster) {
      const times = list.map(x => x.time).filter(Boolean);
      const span = times.length >= 2 ? `${times[0]}~${times[times.length - 1]}` : (times[0] || '');
      alerts.push({
        type: 'IDENTICAL_IMPRESSION_CLUSTER',
        severity: 'HIGH',
        count: list.length,
        impressionValue: impVal,
        zeroReadCount: zeroReads,
        timeSpan: span,
        summary: `🚨 ${list.length} 篇文章展现量完全一致（全是 ${impVal} 展且 ${zeroReads} 篇 0 阅读，时段 ${span}）——这是主页/关注列表被动曝光基线，文章实际并未进入公域推荐池（多由跨号同源同图消重或 60 分冻权引起）！`,
        remedy: '严禁多号共用同一原文或底图（保持全局独占），正文彻底真改写，新号低频渐进，避免同质化限流。',
      });
    }
  }

  // 2. Adjacent zero-read cluster (>=5 consecutive articles with 0 reads)
  let zeroStreak = [];
  let maxZeroStreak = [];
  for (const a of chrono) {
    if (Number(a.reads || 0) === 0) {
      zeroStreak.push(a);
      if (zeroStreak.length > maxZeroStreak.length) maxZeroStreak = [...zeroStreak];
    } else {
      zeroStreak = [];
    }
  }
  if (maxZeroStreak.length >= 5) {
    const span = `${maxZeroStreak[0].time || ''}~${maxZeroStreak[maxZeroStreak.length - 1].time || ''}`;
    alerts.push({
      type: 'ZERO_READ_STREAK',
      severity: 'HIGH',
      count: maxZeroStreak.length,
      timeSpan: span,
      summary: `⚠️ 连续 ${maxZeroStreak.length} 篇文章 0 阅读（${span}），说明该批次冷启动几乎被完全冻结。`,
      remedy: '检查该批次是否存在同质标题/密集连发/非爆款模板内容，次日优先采用头条真实高阅读爆文并拉长发稿间隔。',
    });
  }

  // 3. Metronomic bot-burst cadence (>=4 consecutive articles published <= 2.5 minutes apart)
  let burstRun = 1;
  let maxBurstRun = 1;
  let burstStart = chrono[0]?.time || '';
  let bestBurstSpan = '';
  for (let i = 1; i < chrono.length; i++) {
    const prevM = hmToMin(chrono[i - 1].time);
    const curM = hmToMin(chrono[i].time);
    const diff = (prevM >= 0 && curM >= 0) ? (curM - prevM) : 99;
    if (diff >= 0 && diff <= 2) {
      if (burstRun === 1) burstStart = chrono[i - 1].time || '';
      burstRun++;
      if (burstRun > maxBurstRun) {
        maxBurstRun = burstRun;
        bestBurstSpan = `${burstStart}~${chrono[i].time || ''}`;
      }
    } else {
      burstRun = 1;
    }
  }
  if (maxBurstRun >= 4) {
    alerts.push({
      type: 'BURST_CADENCE_RISK',
      severity: 'MEDIUM',
      count: maxBurstRun,
      timeSpan: bestBurstSpan,
      summary: `⏱️ 检测到机器连发节拍：${bestBurstSpan} 连续 ${maxBurstRun} 篇间隔 ≤2 分钟（像流水线一样等距连发，极易缺失活人感触发风控）。`,
      remedy: '将篇间间隔调整为 2.5~6.5 分钟随机不规则节拍，并穿插偶发 7~9 分钟自然停顿。',
    });
  }

  // 4. Title structure monotony (too many identical "X！Y，Z" exclamation templates)
  const exclaimCount = chrono.filter(a => /[!！]/.test(a.title || '')).length;
  const exclaimRate = round1((exclaimCount / chrono.length) * 100);
  if (chrono.length >= 6 && exclaimRate >= 65) {
    alerts.push({
      type: 'TITLE_TEMPLATE_MONOTONY',
      severity: 'HIGH',
      count: exclaimCount,
      rate: exclaimRate,
      summary: `🧩 标题格式高度同质化：当日 ${exclaimCount}/${chrono.length} 篇（${exclaimRate}%）都使用「！」感叹号模板句式，极易被系统识别为批量矩阵同质号！`,
      remedy: '每批 10 篇严格限制最多 2 篇使用「！」，混用直述新闻、设问「？」、冒号速报、对比陈述、生活提醒等 8 种自然标题风格。',
    });
  }

  // 5. Exact duplicate titles published same day
  const titleMap = new Map();
  for (const a of chrono) {
    const k = String(a.title || '').replace(/\s+/g, '').trim();
    if (!k) continue;
    titleMap.set(k, (titleMap.get(k) || 0) + 1);
  }
  const dupTitles = [...titleMap.entries()].filter(([, c]) => c >= 2);
  if (dupTitles.length > 0) {
    alerts.push({
      type: 'DUPLICATE_TITLE_PUBLISHED',
      severity: 'HIGH',
      count: dupTitles.length,
      summary: `🚫 发现 ${dupTitles.length} 组同日完全重复标题发文（如「${dupTitles[0][0].slice(0, 20)}」发了 ${dupTitles[0][1]} 次），会直接触发账号降权！`,
      remedy: '保持跨进程发文互斥锁与全局去重表开启，严禁同稿重发。',
    });
  }

  return alerts;
}

function parseRecentPenaltyHours(healthRec, targetDate) {
  if (!healthRec || !Array.isArray(healthRec.penaltyNotices) || !healthRec.penaltyNotices.length) return 9999;
  const nowBjMs = Date.now() + 8 * 3600 * 1000;
  const curYear = parseInt(String(targetDate || '2026').slice(0, 4), 10) || 2026;
  let minHours = 9999;
  for (const p of healthRec.penaltyNotices) {
    const snip = String(p?.snippet || p?.time || '');
    // Match "12-20 14:26" or "2026年12月20日14时26分"
    const m1 = snip.match(/(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
    const m2 = snip.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2})时(\d{1,2})分/);
    let tsMs = NaN;
    if (m1) {
      tsMs = Date.parse(`${curYear}-${m1[1]}-${m1[2]}T${m1[3]}:${m1[4]}:00Z`);
    } else if (m2) {
      tsMs = Date.parse(`${m2[1]}-${String(m2[2]).padStart(2, '0')}-${String(m2[3]).padStart(2, '0')}T${String(m2[4]).padStart(2, '0')}:${String(m2[5]).padStart(2, '0')}:00Z`);
    }
    if (Number.isFinite(tsMs)) {
      const diffH = (nowBjMs - tsMs) / 3600000;
      if (diffH >= 0 && diffH < minHours) minHours = diffH;
    }
  }
  return round1(minHours);
}

// Compute real (non-ghost) impressions for a single day's article list
function calcRealImpressionsForDay(articles) {
  const list = Array.isArray(articles) ? articles : [];
  const impCount = new Map();
  for (const a of list) {
    const imp = Number(a.impressions || 0);
    const r = Number(a.reads || 0);
    if (imp > 0 && r === 0) impCount.set(imp, (impCount.get(imp) || 0) + 1);
  }
  const ghostVals = new Set();
  let topGhostVal = 0, topGhostCnt = 0;
  for (const [val, cnt] of impCount.entries()) {
    if (cnt >= 3 || (cnt >= 2 && val >= 50)) {
      ghostVals.add(val);
      if (cnt > topGhostCnt || (cnt === topGhostCnt && val > topGhostVal)) {
        topGhostVal = val;
        topGhostCnt = cnt;
      }
    }
  }
  let realImp = 0;
  for (const a of list) {
    const imp = Number(a.impressions || 0);
    const r = Number(a.reads || 0);
    if (r === 0 && ghostVals.has(imp)) continue;
    realImp += imp;
  }
  return {
    realImpressions: realImp,
    ghostDetected: ghostVals.size > 0,
    ghostValue: topGhostVal,
    ghostCount: topGhostCnt,
  };
}

// Closed-loop 3-State Traffic Controller (GREEN / PROBE / COOLDOWN)
// Automatically throttles cooled-down / 0-read cold-pool accounts to 3 high-bar probes/day
// and auto-promotes back to 10/day the instant real natural reads resume!
function computeAccountTrafficControl(acc, targetDate, today, prevDay, healthRec, anomalies, warmupToday) {
  const creditScore = (healthRec && healthRec.creditScore !== null && healthRec.creditScore !== undefined)
    ? Number(healthRec.creditScore)
    : (acc.adMonetization?.creditScore ?? null);
  const recentPenaltyHours = parseRecentPenaltyHours(healthRec, targetDate);
  const todayReal = calcRealImpressionsForDay(today.articles || []);
  const prevReal = prevDay ? calcRealImpressionsForDay(prevDay.articles || []) : { realImpressions: 0, ghostDetected: false, ghostValue: 0, ghostCount: 0 };

  // Check if ANY single article today broke out organically (auto-promotion trigger!)
  const maxArticleReadsToday = (today.articles || []).reduce((m, a) => Math.max(m, Number(a.reads || 0)), 0);
  const hasRealOrganicToday = today.reads >= 30 || maxArticleReadsToday >= 25 || (todayReal.realImpressions >= 500 && today.reads >= 10);
  const hasRealOrganicYesterday = !!(prevDay && (prevDay.reads >= 30 || (prevReal.realImpressions >= 500 && prevDay.reads >= 10)));

  const warmupMinutesToday = round1(Number(warmupToday?.totalSec || 0) / 60);
  const baseLimit = Math.min(10, Number(acc.dailyLimit || 10));

  let state = 'GREEN';
  let dynamicDailyLimit = baseLimit;
  let dynamicBatchLimit = baseLimit >= 10 ? 3 : Math.min(3, baseLimit);
  let minSourceReads = 5000;
  let priorityWarmup = false;
  let badge = `🟢 正常慢放(${baseLimit}篇/天)`;
  let reason = '自然推荐流正常，按 10 篇/天分档慢速错峰运行（养号时段严禁发稿）';

  if (recentPenaltyHours <= 72) {
    state = 'COOLDOWN';
    dynamicDailyLimit = Math.min(3, baseLimit);
    dynamicBatchLimit = 1;
    minSourceReads = 10000;
    priorityWarmup = true;
    badge = `🟠 违规冷却(${dynamicDailyLimit}篇/天)`;
    reason = `距最近扣分仅 ${recentPenaltyHours} 小时（<72h安全冷却期${todayReal.ghostDetected ? `，且检测到 ${todayReal.ghostValue}×${todayReal.ghostCount} 幽灵假展现` : ''}），自动保护性降为 ${dynamicDailyLimit} 篇/天防止二次伤权`;
  } else if (creditScore !== null && creditScore <= 60) {
    state = 'PROBE';
    dynamicDailyLimit = baseLimit;
    dynamicBatchLimit = 3;
    minSourceReads = 5000;
    priorityWarmup = true;
    badge = `🟡 60分稳发回分(${dynamicDailyLimit}篇/天)`;
    reason = `信用分 ${creditScore} 分，按 ${dynamicDailyLimit} 篇/天（每批≤3篇）零违规稳发 + 错峰养号稳步回分并测试适配赛道`;
  } else if (!hasRealOrganicToday && (
    todayReal.ghostDetected ||
    (today.total >= 2 && today.reads === 0 && todayReal.realImpressions < 200) ||
    (!hasRealOrganicYesterday && prevDay && prevDay.total >= 3 && prevDay.reads < 30)
  )) {
    state = 'PROBE';
    dynamicDailyLimit = baseLimit;
    dynamicBatchLimit = 3;
    minSourceReads = 5000;
    priorityWarmup = true;
    badge = `🟡 稳发测赛道(${dynamicDailyLimit}篇/天)`;
    const impNote = todayReal.realImpressions > 0 ? `今日已破冰拿到 ${todayReal.realImpressions} 真展现` : `已解除限流稳步起量阶段`;
    reason = `${impNote}，按 ${dynamicDailyLimit} 篇/天（每批≤3篇、养号时不发稿）慢慢错峰放量，持续识别本号最优适配赛道`;
  }

  return {
    state, // GREEN | PROBE | COOLDOWN
    badge,
    creditScore,
    recentPenaltyHours: recentPenaltyHours < 9000 ? recentPenaltyHours : null,
    dynamicDailyLimit,
    dynamicBatchLimit,
    minSourceReads,
    priorityWarmup,
    preferredWindows: ['11:00-12:55', '18:30-20:30'],
    realImpressionsToday: todayReal.realImpressions,
    rawImpressionsToday: today.impressions,
    ghostImpressionsDetected: todayReal.ghostDetected,
    ghostValue: todayReal.ghostValue,
    ghostCount: todayReal.ghostCount,
    warmupMinutesToday,
    reason,
  };
}

function analyzeAccount(acc, targetDate, articlesIndex, healthRec = null, warmupToday = null, accCfg = null) {
  const dailyMap = acc.daily || {};
  const allDatesDesc = Object.keys(dailyMap).sort().reverse();
  const todayObj = dailyMap[targetDate];
  const today = summarizeDay(todayObj, articlesIndex);

  // Prior dates strictly before targetDate (up to 3 days for stable baseline)
  const prevDates = allDatesDesc.filter(d => d < targetDate).slice(0, 3);
  const prevDayDate = prevDates[0] || null;
  const prevDay = prevDayDate ? summarizeDay(dailyMap[prevDayDate], articlesIndex) : null;

  let prev3Avg = null;
  if (prevDates.length > 0) {
    const sums = prevDates.map(d => summarizeDay(dailyMap[d], articlesIndex));
    const n = sums.length;
    const totReads = sums.reduce((s, x) => s + x.reads, 0);
    const totImp = sums.reduce((s, x) => s + x.impressions, 0);
    const totArts = sums.reduce((s, x) => s + x.total, 0);
    const totGe1k = sums.reduce((s, x) => s + x.ge1k, 0);
    prev3Avg = {
      days: n,
      dates: prevDates,
      avgDailyArts: round1(totArts / n),
      avgDailyReads: Math.round(totReads / n),
      avgReadsPerArt: totArts > 0 ? Math.round(totReads / totArts) : 0,
      avgImpressionsPerArt: totArts > 0 ? Math.round(totImp / totArts) : 0,
      avgCtr: totImp > 0 ? round2((totReads / totImp) * 100) : 0,
      avgGe1kRate: totArts > 0 ? round1((totGe1k / totArts) * 100) : 0
    };
  }

  // Classify trend
  let trend = 'NO_DATA';
  let trendLabel = '今日暂无发文';
  let vsPrevDayPct = null;
  let vsPrev3Pct = null;

  if (today.total > 0) {
    if (!prev3Avg || prev3Avg.avgReadsPerArt === 0) {
      trend = 'BASELINE';
      trendLabel = '首日建基线（新号起量观察）';
    } else {
      vsPrev3Pct = round1(((today.avgReads - prev3Avg.avgReadsPerArt) / Math.max(1, prev3Avg.avgReadsPerArt)) * 100);
      if (prevDay && prevDay.avgReads > 0) {
        vsPrevDayPct = round1(((today.avgReads - prevDay.avgReads) / prevDay.avgReads) * 100);
      }

      if (vsPrev3Pct >= 10 || (vsPrevDayPct !== null && vsPrevDayPct >= 15 && today.ge1k >= (prevDay?.ge1k || 0))) {
        trend = 'GROWING';
        trendLabel = '增长趋势（表现优于近期均值）';
      } else if (vsPrev3Pct <= -10 || (today.ctr < (prev3Avg.avgCtr - 0.8) && today.avgReads < prev3Avg.avgReadsPerArt)) {
        trend = 'DECLINING';
        trendLabel = '下滑预警（需针对性整改）';
      } else {
        trend = 'FLAT';
        trendLabel = '基本持平（继续放大高转化优势）';
      }
    }
  }

  // Province aggregation for target day
  const provMap = new Map();
  for (const a of today.articles) {
    const pv = a.province || '全国/其他';
    if (!provMap.has(pv)) provMap.set(pv, { province: pv, count: 0, reads: 0, impressions: 0, ge1k: 0 });
    const g = provMap.get(pv);
    g.count++;
    g.reads += a.reads || 0;
    g.impressions += a.impressions || 0;
    if ((a.reads || 0) >= 1000) g.ge1k++;
  }
  const provRanked = [...provMap.values()]
    .map(g => ({ ...g, avgReads: g.count > 0 ? Math.round(g.reads / g.count) : 0, ctr: g.impressions > 0 ? round2((g.reads / g.impressions) * 100) : 0 }))
    .sort((a, b) => b.avgReads - a.avgReads);

  const sortedByReads = [...today.articles].sort((a, b) => (b.reads || 0) - (a.reads || 0));
  const topHits = sortedByReads.slice(0, 3).map(a => ({
    title: a.title,
    province: a.province,
    time: a.time,
    reads: a.reads,
    impressions: a.impressions,
    ctr: a.ctr,
    firstPub: !!a.firstPub,
    pushed: !!a.pushed,
    features: extractTitleFeatures(a.title)
  }));
  const lowArts = sortedByReads.filter(a => (a.reads || 0) < 100).slice(-5).map(a => ({
    title: a.title,
    province: a.province,
    time: a.time,
    reads: a.reads,
    impressions: a.impressions,
    ctr: a.ctr,
    firstPub: !!a.firstPub
  }));

  // Root-cause diagnosis (when declining / flat / low metrics)
  const causes = [];
  const strengths = [];
  const nextActions = [];
  const anomalies = detectHomogenizationAnomalies(today.articles);

  if (anomalies.length > 0) {
    for (const al of anomalies) {
      causes.push(al.summary);
      if (al.remedy) nextActions.push(al.remedy);
    }
  }

  if (today.total === 0) {
    causes.push('今日尚未监测到已发布的图文数据（请确认定时任务开关与账号登录状态）。');
    nextActions.push('检查自动化任务开关与浏览器登录态，确保明日按时发稿。');
  } else {
    if (today.firstPubRate === 0) {
      strengths.push('已全局关闭「头条首发」实现 0 扣分安全运行，同时完整保留广告分成收益。');
    }

    // 2. Diagnose CTR & Title/Cover attractiveness
    const ctrTarget = prev3Avg ? Math.max(4.2, prev3Avg.avgCtr) : 4.5;
    if (today.impressions >= 2000 && today.ctr < ctrTarget - 0.5) {
      causes.push(`今日整体点击率 CTR 为 ${today.ctr}%（低于目标 ${round1(ctrTarget)}%），说明标题数字反差感或封面吸引力偏弱。`);
      nextActions.push('明日全部采用「三图封面 + 正文3张高清横图（首段/中段/末段下方）」，标题必含 1~2 个真实确定性数字（降温幅度/极值温度/连续天数）。');
    } else if (today.impressions >= 2000 && today.ctr >= ctrTarget) {
      strengths.push(`点击率 CTR 达 ${today.ctr}%（高于基线），标题反差感与封面视觉转化强。`);
    }

    // 3. Diagnose Impressions / Cold-start / Timing
    if (prev3Avg && prev3Avg.avgImpressionsPerArt > 0 && today.avgImpressions < prev3Avg.avgImpressionsPerArt * 0.72) {
      causes.push(`篇均展现 ${today.avgImpressions} 较前${prev3Avg.days}日均值 ${prev3Avg.avgImpressionsPerArt} 下降 ${round1((1 - today.avgImpressions / prev3Avg.avgImpressionsPerArt) * 100)}%，可能受发稿时间窗口、低流省份占比偏高或刚发布尚处于6~24小时延迟推荐发酵期影响。`);
      nextActions.push('次日继续将 70% 名额锁死在历史高展现省份，避开连续两天阅读 <100 的冷门省；同时次日早间再复核今日傍晚稿的二次发酵数据。');
    } else if (prev3Avg && today.avgImpressions >= prev3Avg.avgImpressionsPerArt * 1.1) {
      strengths.push(`篇均展现达 ${today.avgImpressions}（高于前${prev3Avg.days}日均值 ${prev3Avg.avgImpressionsPerArt}），推荐池放量势头良好。`);
    }

    // 4. Diagnose 3-image rule compliance
    if (today.tripleImgRate !== null && today.tripleImgRate < 80) {
      causes.push(`今日正文严格 3 图率仅 ${today.tripleImgRate}%，部分文章不足 3 图导致无法启用「三图封面」展示位。`);
      nextActions.push('明日每篇强制配足正好 3 张高清无水印横图（绝不发 4 张、尽量不少于 3 张），全面启用「三图」封面展示。');
    } else if (today.tripleImgRate !== null && today.tripleImgRate >= 80) {
      strengths.push(`严格 3 图排版与三图封面执行率达 ${today.tripleImgRate}%，有效提升信息流占位与点击率。`);
    }

    // 5. Diagnose Title numeric certainty
    if (today.titleNumRate < 80) {
      causes.push(`标题含确定性数字比例仅 ${today.titleNumRate}%，缺少具体温度/天数/风力锚点会削弱点击欲望。`);
      nextActions.push('每条主标题严格带 1~2 个真实有效的确定性数字（不虚构、不堆砌）。');
    }

    // 6. Learn winning provinces & patterns
    const winProvs = provRanked.filter(p => p.avgReads >= 300 || p.ge1k > 0).slice(0, 4);
    if (winProvs.length > 0) {
      strengths.push(`高表现省份：${winProvs.map(p => `${p.province}(均读${p.avgReads}/CTR ${p.ctr}%)`).join('、')}。`);
      nextActions.push(`明日傍晚复刻场优先对高表现省（${winProvs.slice(0, 3).map(p => p.province).join('、')}）做新变化+全新3图二次复刻。`);
    }

    const dragProvs = provRanked.filter(p => p.avgReads < 80 && p.impressions < 2500).slice(-4);
    if (dragProvs.length > 0 && today.impressions >= 2000) {
      causes.push(`低迷拖后腿省份：${dragProvs.map(p => `${p.province}(均读${p.avgReads})`).join('、')}，拉低全天均读。`);
    }

    if (topHits.length > 0 && topHits[0].reads >= 300) {
      const topFeats = [...new Set(topHits.flatMap(h => h.features))].slice(0, 4);
      strengths.push(`今日爆款冠军「${topHits[0].title}」（${topHits[0].reads}阅读 / ${topHits[0].impressions}展现 / CTR ${topHits[0].ctr}%），核心要素：${topFeats.join(' + ') || '强地域痛点'}。`);
    }

    // 7. New account Day-1 note
    if (trend === 'BASELINE') {
      strengths.push(`新号已建立冷启动基线（今日 ${today.total} 篇），将按渐进节奏稳步放量防熔断。`);
      nextActions.push('新号前 3 天保持每天 6 篇渐进低频独占发文，连续稳定出展现后再按 6 → 12 → 20 → 30 阶梯放量。');
    }
  }

  const selfLearning = buildSingleAccountLearningProfile(acc, targetDate, accCfg?.verticals || null);
  const trafficControl = computeAccountTrafficControl(acc, targetDate, today, prevDay, healthRec, anomalies, warmupToday);
  selfLearning.trafficControl = trafficControl;
  if (selfLearning.searchStrategy?.dailyTestPlan) {
    nextActions.unshift(`【赛道轮测】${selfLearning.searchStrategy.dailyTestPlan}`);
  }
  if (trafficControl.state !== 'GREEN') {
    nextActions.unshift(`【闭环控量·${trafficControl.badge}】${trafficControl.reason}`);
  }

  // Attach live previous-slot trend snapshot so next slot's harvester routes the best-matching articles to THIS account!
  const todayHotProvs = provRanked
    .filter(p => p.province && p.province !== '全国/其他' && (p.reads >= 20 || p.impressions >= 200))
    .slice(0, 4)
    .map(p => p.province);
  const todayColdProvs = provRanked
    .filter(p => p.province && p.province !== '全国/其他' && p.reads === 0 && p.impressions <= 5)
    .map(p => p.province);
  const hotTopicsToday = [];
  for (const a of sortedByReads.slice(0, 5)) {
    if ((a.reads || 0) < 15 && (a.impressions || 0) < 150) continue;
    const t = String(a.title || '');
    if (/雪|冻雨|结冰|暗冰/.test(t)) hotTopicsToday.push('暴雪结冰');
    if (/预警|寒潮|大风/.test(t)) hotTopicsToday.push('预警寒潮');
    if (/降温|冷空气|零下|跌至|℃/.test(t)) hotTopicsToday.push('强降温');
    if (/NBA|CBA|国乒|英超|西甲|斯诺克|羽毛球|网球|男篮|女篮|足球/.test(t)) hotTopicsToday.push('高热体育');
  }
  selfLearning.lastSlotTrend = {
    date: targetDate,
    todayPublished: today.total,
    todayReads: today.reads,
    todayImpressions: today.impressions,
    todayCtr: today.ctr,
    hotProvinces: [...new Set(todayHotProvs)],
    coldProvinces: [...new Set(todayColdProvs)],
    hotTopics: [...new Set(hotTopicsToday)],
    summary: today.total === 0
      ? '上一档暂无已发稿件，按近7天高转基因匹配'
      : (today.reads > 0
          ? `上一档已出流（${today.reads}读/${today.impressions}展/CTR ${today.ctr}%），优先匹配${todayHotProvs.length ? todayHotProvs.join('、') : '同基因高热'}方向`
          : `上一档暂未起量（${today.total}篇/${today.impressions}展），下档自动切换高热天气预警与反差标题方向`),
  };

  return {
    accountId: acc.id,
    accountName: acc.name,
    trialMode: !!acc.trialMode,
    date: targetDate,
    trend,
    trendLabel,
    vsPrevDayPct,
    vsPrev3Pct,
    today: {
      total: today.total,
      reads: today.reads,
      impressions: today.impressions,
      realImpressions: trafficControl.realImpressionsToday,
      ghostImpressionsDetected: trafficControl.ghostImpressionsDetected,
      avgReads: today.avgReads,
      avgImpressions: today.avgImpressions,
      ctr: today.ctr,
      t10k: today.t10k,
      t5k: today.t5k,
      t1k: today.t1k,
      t100: today.t100,
      tLow: today.tLow,
      ge1kRate: today.ge1kRate,
      firstPubRate: today.firstPubRate,
      pushedRate: today.pushedRate,
      titleNumRate: today.titleNumRate,
      tripleImgRate: today.tripleImgRate
    },
    baseline: {
      prevDayDate,
      prevDayAvgReads: prevDay ? prevDay.avgReads : null,
      prevDayReads: prevDay ? prevDay.reads : null,
      prev3Avg
    },
    topHits,
    lowArticles: lowArts,
    winningProvinces: provRanked.slice(0, 5),
    anomalies,
    causes,
    strengths,
    trafficControl,
    nextActions: [...new Set([...(selfLearning.solutions || []), ...nextActions])],
    selfLearning
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const doSync = args.sync === 'true';
  const doPush = args.push === 'true';
  const nowInfo = getBeijingNow();

  if (doSync) {
    const syncPages = String(args.phase || '').toLowerCase() === 'pre_slot' ? 2 : 12;
    console.log(`[nightly-review] Running sync-account-stats.mjs --pages=${syncPages} first...`);
    execSync(`node sync-account-stats.mjs --pages=${syncPages}`, { cwd: __dirname, stdio: 'inherit' });
  }

  if (!fs.existsSync(STATS_PATH)) {
    throw new Error('account-stats.json not found. Run sync-account-stats.mjs first.');
  }
  const stats = JSON.parse(fs.readFileSync(STATS_PATH, 'utf8'));
  const targetDate = args.date || stats.today || nowInfo.dateStr;

  // Build title -> imageCount map from articles.json
  const articlesIndex = new Map();
  if (fs.existsSync(ARTICLES_PATH)) {
    try {
      const artsData = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf8'));
      for (const a of (artsData.articles || [])) {
        const imgLen = (a.images || []).length;
        for (const t of (a.titles || [])) {
          if (t) articlesIndex.set(String(t).trim(), imgLen);
        }
      }
    } catch {}
  }

  const healthDoc = fs.existsSync(HEALTH_PATH) ? JSON.parse(fs.readFileSync(HEALTH_PATH, 'utf8')) : { accounts: [] };
  const healthMap = new Map((healthDoc.accounts || []).map(a => [a.accountId, a]));
  const warmupDoc = fs.existsSync(WARMUP_LEDGER_PATH) ? JSON.parse(fs.readFileSync(WARMUP_LEDGER_PATH, 'utf8')) : { byAccountDaily: {} };
  const warmupDayMap = (warmupDoc.byAccountDaily && warmupDoc.byAccountDaily[targetDate]) || {};
  const cfgDoc = fs.existsSync(ACCOUNTS_CFG_PATH) ? JSON.parse(fs.readFileSync(ACCOUNTS_CFG_PATH, 'utf8')) : { accounts: [] };
  const cfgMap = new Map((cfgDoc.accounts || []).map(a => [a.id, a]));

  const activeAccounts = (stats.accounts || []).filter(a => a.status === 'active');
  const accountReviews = activeAccounts.map(acc => analyzeAccount(acc, targetDate, articlesIndex, healthMap.get(acc.id) || null, warmupDayMap[acc.id] || null, cfgMap.get(acc.id) || null));

  // Overall combined summary
  const allTodayReads = accountReviews.reduce((s, r) => s + r.today.reads, 0);
  const allTodayArts = accountReviews.reduce((s, r) => s + r.today.total, 0);
  const allTodayImp = accountReviews.reduce((s, r) => s + r.today.impressions, 0);
  const allTodayRealImp = accountReviews.reduce((s, r) => s + (r.today.realImpressions ?? r.today.impressions), 0);
  const anyDeclining = accountReviews.some(r => r.trend === 'DECLINING');
  const anyGrowing = accountReviews.some(r => r.trend === 'GROWING');
  const overallTrend = anyGrowing && !anyDeclining ? 'GROWING' : (anyDeclining ? 'DECLINING' : (allTodayArts > 0 ? 'FLAT' : 'NO_DATA'));

  const phaseRaw = String(args.phase || '').toLowerCase();
  const phase = phaseRaw === 'morning' ? 'morning'
    : (phaseRaw === 'midday' || phaseRaw === 'afternoon' ? 'midday'
      : (phaseRaw === 'pre_slot' ? 'pre_slot'
        : (phaseRaw === 'auto_tick' ? 'auto_tick' : 'nightly')));
  const phaseLabel = phase === 'morning' ? '🌅 早间探活巡检'
    : (phase === 'midday' ? '☀️ 午后熔断巡检'
      : (phase === 'pre_slot' ? '📊 档前实时走势复盘'
        : (phase === 'auto_tick' ? '🔄 每30分逐条自动复盘' : '🌙 晚间总复盘')));

  const reviewEntry = {
    date: targetDate,
    phase,
    phaseLabel,
    generatedAt: nowInfo.fullStr,
    overallTrend,
    incomeSummary: stats.incomeSummary || null,
    summary: {
      activeAccounts: activeAccounts.length,
      totalArticles: allTodayArts,
      totalReads: allTodayReads,
      totalImpressions: allTodayImp,
      totalRealImpressions: allTodayRealImp,
      avgCtr: allTodayRealImp > 0 ? round2((allTodayReads / allTodayRealImp) * 100) : 0,
      controlStates: accountReviews.reduce((m, r) => {
        const st = r.trafficControl?.state || 'GREEN';
        m[st] = (m[st] || 0) + 1;
        return m;
      }, { GREEN: 0, PROBE: 0, COOLDOWN: 0 })
    },
    accounts: accountReviews
  };

  // Load or initialize nightly-reviews.json (keep latest 24 entries across midday + nightly reviews!)
  let store = { updatedAt: nowInfo.fullStr, latestDate: targetDate, latestPhase: phase, reviews: [] };
  if (fs.existsSync(REVIEWS_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf8'));
      if (Array.isArray(prev.reviews)) store.reviews = prev.reviews;
    } catch {}
  }
  store.reviews = [reviewEntry, ...store.reviews.filter(r => !(r.date === targetDate && (r.phase || 'nightly') === phase))].slice(0, 24);
  store.updatedAt = nowInfo.fullStr;
  store.latestDate = targetDate;
  store.latestPhase = phase;
  fs.writeFileSync(REVIEWS_PATH, JSON.stringify(store, null, 2), 'utf8');

  // Persist strictly per-account self-learning profiles so harvest-daily-viral.mjs auto-tunes EACH account's titles & topics!
  const profilesByAccount = {};
  for (const r of accountReviews) {
    if (r.selfLearning) profilesByAccount[r.accountId] = r.selfLearning;
  }
  fs.writeFileSync(LEARNING_PROFILES_PATH, JSON.stringify({
    updatedAt: nowInfo.fullStr,
    date: targetDate,
    phase,
    phaseLabel,
    profiles: profilesByAccount,
  }, null, 2), 'utf8');

  // Auto-write tomorrowDirectives into account-strategy.json so next day's 08:00/09:30 slots inherit lessons
  if (fs.existsSync(STRATEGY_PATH)) {
    try {
      const strat = JSON.parse(fs.readFileSync(STRATEGY_PATH, 'utf8'));
      strat.lastAnalyzedAt = nowInfo.fullStr.slice(0, 16);
      strat.latestNightlyReview = {
        date: targetDate,
        generatedAt: nowInfo.fullStr,
        overallTrend,
        byAccount: accountReviews.map(r => ({
          accountId: r.accountId,
          accountName: r.accountName,
          trend: r.trend,
          trendLabel: r.trendLabel,
          avgReads: r.today.avgReads,
          ctr: r.today.ctr,
          vsPrev3Pct: r.vsPrev3Pct,
          causes: r.causes,
          strengths: r.strengths,
          nextActions: r.nextActions,
          winningProvinces: r.winningProvinces.slice(0, 4).map(p => p.province)
        }))
      };
      strat.tomorrowDirectives = [
        ...new Set(accountReviews.flatMap(r => r.nextActions.map(act => `[${r.accountName}] ${act}`)))
      ];
      fs.writeFileSync(STRATEGY_PATH, JSON.stringify(strat, null, 2), 'utf8');
    } catch (e) {
      console.warn('[nightly-review] Could not update account-strategy.json:', e.message);
    }
  }

  // Auto-update trial account preferredProvinces once >= 3 days of data exist
  if (fs.existsSync(ACCOUNTS_CFG_PATH)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(ACCOUNTS_CFG_PATH, 'utf8'));
      let cfgChanged = false;
      for (const accCfg of (cfg.accounts || [])) {
        if (!accCfg.trialMode || accCfg.status !== 'active') continue;
        const stAcc = (stats.accounts || []).find(a => a.id === accCfg.id);
        if (!stAcc) continue;
        const daysLogged = Object.keys(stAcc.daily || {}).length;
        if (daysLogged >= 3 && Array.isArray(stAcc.regionRanking) && stAcc.regionRanking.length >= 5) {
          const topProvs = stAcc.regionRanking
            .filter(r => r.province && r.province !== '全国/其他' && r.reads > 0)
            .slice(0, 8)
            .map(r => r.province);
          if (topProvs.length >= 3) {
            accCfg.preferredProvinces = topProvs;
            accCfg.lastTrialEvolutionAt = nowInfo.fullStr.slice(0, 16);
            cfgChanged = true;
          }
        }
      }
      if (cfgChanged) {
        cfg.updatedAt = nowInfo.fullStr.slice(0, 16);
        fs.writeFileSync(ACCOUNTS_CFG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
      }
    } catch (e) {
      console.warn('[nightly-review] Could not update accounts-config.json:', e.message);
    }
  }

  console.log(JSON.stringify(reviewEntry, null, 2));

  if (doPush) {
    try {
      execSync('git add account-stats.json nightly-reviews.json', { cwd: __dirname, stdio: 'inherit' });
      const diff = execSync('git status --porcelain account-stats.json nightly-reviews.json', { cwd: __dirname }).toString().trim();
      if (diff) {
        execSync(`git commit -m "chore(review): nightly read trend diagnosis & evolution (${targetDate})"`, { cwd: __dirname, stdio: 'inherit' });
      }
      const ahead = execSync('git rev-list --count origin/main..HEAD', { cwd: __dirname }).toString().trim();
      if (parseInt(ahead, 10) > 0 || diff) {
        execSync('git pull --rebase --autostash origin main', { cwd: __dirname, stdio: 'inherit' });
        execSync('git push origin main', { cwd: __dirname, stdio: 'inherit' });
        console.log('[nightly-review] Pushed nightly-reviews.json & account-stats.json live!');
      }
    } catch (e) {
      console.error('[nightly-review] Git push failed:', e.message);
      process.exit(1);
    }
  }
}

main().catch(err => {
  console.error('[nightly-review] Fatal:', err);
  process.exit(1);
});

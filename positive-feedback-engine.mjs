import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATS_PATH = path.join(__dirname, 'account-stats.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const LEARNING_PROFILES_PATH = path.join(__dirname, 'account-learning-profiles.json');
const FEEDBACK_JSON_PATH = path.join(__dirname, 'daily-positive-feedback.json');
const FEEDBACK_MD_PATH = path.join(__dirname, 'daily-positive-feedback-report.md');
const DEDUP_DIR = path.join(__dirname, 'images_dedup');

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
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
    hm: bj.toISOString().slice(11, 16),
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

function normTitle(t) {
  return String(t || '').replace(/[\s，,。！？!？：:；;“”"'（）()【】\[\]-]/g, '').slice(0, 20);
}

function buildArticleMetaIndex(articlesList) {
  const byTitle = new Map();
  for (const a of (articlesList || [])) {
    const titles = Array.isArray(a.titles) ? a.titles : (a.title ? [a.title] : []);
    let coverMeta = null;
    try {
      const cmPath = path.join(DEDUP_DIR, a.id, 'cover_meta.json');
      if (fs.existsSync(cmPath)) coverMeta = JSON.parse(fs.readFileSync(cmPath, 'utf8'));
    } catch {}
    const bestIdx = coverMeta && typeof coverMeta.bestCoverIndex === 'number' ? coverMeta.bestCoverIndex : 0;
    const bestImg = coverMeta && Array.isArray(coverMeta.images) ? (coverMeta.images[bestIdx] || coverMeta.images[0] || null) : null;
    const info = {
      id: a.id,
      vertical: a.vertical || (a.isSportsFallback ? 'sports' : 'weather'),
      sourceReadCount: Number(a.sourceReadCount || 0),
      sourceOverlap: typeof a.sourceOverlap === 'number' ? a.sourceOverlap : null,
      wordCount: Number(a.wordCount || (a.body ? a.body.replace(/\s+/g, '').length : 0)),
      paraCount: Number(a.paraCount || (a.body ? a.body.split(/\n+/).filter(Boolean).length : 0)),
      imgCount: Array.isArray(a.images) ? a.images.length : 0,
      titleStyle: a.titleStyle || '',
      coverMeta: bestImg ? {
        score: Number(bestImg.score || 0),
        meanSat: Number(bestImg.meanSat || 0),
        whiteFrac: Number(bestImg.whiteFrac || 0),
        isWhiteTable: !!bestImg.isWhiteTable,
        isPortrait: !!bestImg.isPortrait,
        ratio: Number(bestImg.ratio || 0),
        w: Number(bestImg.w || 0),
        h: Number(bestImg.h || 0),
        filterPreset: coverMeta.filterPreset || '',
      } : null,
    };
    for (const t of titles) {
      const k = normTitle(t);
      if (k && !byTitle.has(k)) byTitle.set(k, info);
    }
  }
  return byTitle;
}

function calcRealImpressionsMap(arts) {
  const freq = new Map();
  for (const a of (arts || [])) {
    const imp = Number(a.impressions || 0);
    const r = Number(a.reads || 0);
    if (imp > 0 && r === 0) freq.set(imp, (freq.get(imp) || 0) + 1);
  }
  const ghostVals = new Set();
  for (const [val, cnt] of freq.entries()) {
    if (cnt >= 3 || (cnt >= 2 && val >= 50)) ghostVals.add(val);
  }
  return ghostVals;
}

function analyzeTitleCopyQuality(title) {
  const t = String(title || '').trim();
  const issues = [];
  const strengths = [];
  if (t.length < 16) issues.push(`标题偏短(${t.length}字，信息密度低)`);
  else if (t.length > 28) issues.push(`标题过长(${t.length}字，手机端易折叠)`);
  else strengths.push(`黄金双行字数(${t.length}字)`);

  if (/\d+(?:\.\d+)?\s*(?:℃|度|元|万|亿|年|天|小时|个|组|种|%|公里|厘米|升|分|场)/.test(t)) {
    strengths.push('含具体数字锚点');
  } else {
    issues.push('缺少具体数字/温度/量化锚点');
  }

  if (/为何|为什么|到底|实话实说|对比|区别|差距|背后|难怪|翻红|洗牌|失速|逆转|大胜|爆冷|对阵|骤降|狂跌|探底|零下|[？?]/.test(t)) {
    strengths.push('含强反差/悬念/冲突钩子');
  } else {
    issues.push('缺少对比反差或悬念提问钩子');
  }

  if (/引发关注$|值得留意$|引热议$|成焦点$|看清细节$|早做准备$|别大意$|成赛后讨论焦点$/.test(t)) {
    issues.push('结尾套话感偏重拉低点击率');
  }

  return { issues, strengths, copyScore: Math.max(0, Math.min(100, 55 + strengths.length * 15 - issues.length * 15)) };
}

function diagnoseSingleArticle(art, meta, expected) {
  const imp = Number(art.realImpressions || 0);
  const reads = Number(art.reads || 0);
  const likes = Number(art.likes || 0);
  const comments = Number(art.comments || 0);
  const ctr = imp > 0 ? round2((reads / imp) * 100) : 0;
  const likeRate = reads > 0 ? round2((likes / reads) * 100) : 0;

  // Achievement score vs Expected (weighted: 50% reads, 25% CTR, 25% likes/engagement)
  const readRatio = expected.reads > 0 ? Math.min(2.5, reads / expected.reads) : 0;
  const ctrRatio = expected.ctr > 0 ? Math.min(2.0, ctr / expected.ctr) : 0;
  const likeRatio = expected.likes > 0 ? Math.min(2.0, (likes + comments * 0.5) / expected.likes) : (likes > 0 ? 1.2 : 0.4);
  const achievementPct = Math.round((readRatio * 0.50 + ctrRatio * 0.25 + likeRatio * 0.25) * 100);

  let verdict = 'MISSED';
  let verdictLabel = '⚠️ 未达预期';
  if (achievementPct >= 115 || (reads >= expected.reads * 1.2 && ctr >= expected.ctr)) {
    verdict = 'EXCEEDED';
    verdictLabel = '🏆 超预期';
  } else if (achievementPct >= 80 || (reads >= expected.reads * 0.85 && imp >= expected.impressions * 0.7)) {
    verdict = 'MET';
    verdictLabel = '✅ 达标';
  }

  const copyAudit = analyzeTitleCopyQuality(art.title);
  const cm = meta ? meta.coverMeta : null;
  const imgIssues = [];
  if (meta && meta.imgCount < 3) imgIssues.push(`配图仅${meta.imgCount}张(未凑满3图横排高点击封面)`);
  if (cm) {
    if (cm.isWhiteTable) imgIssues.push('封面为白底文字/表格图(信息流点击率极低)');
    if (cm.isPortrait) imgIssues.push(`封面为竖图(比例${cm.ratio}，横版卡片裁切严重)`);
    if (cm.meanSat < 20) imgIssues.push(`封面饱和度偏灰暗(${cm.meanSat}<20，不抓眼球)`);
    if (cm.score < 50) imgIssues.push(`封面视觉评分偏低(${cm.score}分)`);
  }

  // Primary root cause attribution (文案问题 vs 图片问题 vs 正文互动问题 vs 冷启进池问题)
  let primaryCause = 'NONE';
  let causeLabel = '✅ 表现达标/正增长';
  let causeDetail = '';
  let nextFix = '';

  if (verdict !== 'MISSED') {
    causeLabel = verdict === 'EXCEEDED' ? '🏆 爆款标杆（复制其基因）' : '✅ 达到预期目标';
    causeDetail = `阅读 ${reads}（预期${expected.reads}）、CTR ${ctr}%（预期${expected.ctr}%）、点赞 ${likes}（预期${expected.likes}）；优势：${copyAudit.strengths.join('+') || '题材精准'}${cm ? ` · 封面分${cm.score}/饱和度${cm.meanSat}` : ''}`;
    nextFix = `下篇直接复用同结构标题（${copyAudit.strengths.slice(0, 2).join('+') || '高热精准题材'}）与同等级高饱和度封面`;
  } else if (imp < 100) {
    primaryCause = 'POOL_OR_HEAT_ISSUE';
    causeLabel = '🚀 进池/源热度问题';
    const srcNote = meta && meta.sourceReadCount > 0 ? `源爆文读数 ${meta.sourceReadCount}` : '冷启未进公域一级池';
    causeDetail = `真实展现仅 ${imp}（远低于预期 ${expected.impressions}），${srcNote}；尚未获得足够推荐曝光测试标题与封面`;
    nextFix = '提高源爆文门槛至 ≥2万读个人号爆款 + 严守单赛道垂直养号 + 避开冷门时段';
  } else if (ctr < expected.ctr && imgIssues.length > 0 && (copyAudit.copyScore >= 65 || imgIssues.length >= 2)) {
    primaryCause = 'IMAGE_ISSUE';
    causeLabel = '🖼️ 图片/封面问题';
    causeDetail = `拿到 ${imp} 真展现但 CTR 仅 ${ctr}%（预期 ${expected.ctr}%），核心拖累在配图：${imgIssues.join('；')}`;
    nextFix = '下篇强制凑满3张高清横版实景图、封杀白底表格与灰暗截图、自动提高封面饱和度门槛至 ≥24';
  } else if (ctr < expected.ctr) {
    primaryCause = 'COPY_TITLE_ISSUE';
    causeLabel = '✍️ 标题/文案钩子问题';
    causeDetail = `拿到 ${imp} 真展现但 CTR 仅 ${ctr}%（预期 ${expected.ctr}%），标题缺少点击冲动：${copyAudit.issues.join('；') || '痛点不够聚焦'}`;
    nextFix = '下篇标题必须带具体数字/对比反差/人群痛点（18~26字），彻底剔除结尾泛泛套话';
  } else if (reads >= 25 && (likes < expected.likes || likeRate < 0.8)) {
    primaryCause = 'BODY_ENGAGEMENT_ISSUE';
    causeLabel = '📖 正文深度/点赞互动问题';
    const ovTxt = meta && meta.sourceOverlap != null ? `改写重合度${Math.round(meta.sourceOverlap * 100)}%` : '';
    causeDetail = `点击率正常(${ctr}%)、阅读 ${reads}，但点赞仅 ${likes}（点赞率 ${likeRate}%，评论 ${comments}），说明正文缺少共鸣观点或互动收尾 ${ovTxt}`;
    nextFix = '下篇加深正文二创口语化观点，并在末段加入自然贴近生活的讨论共鸣句，撬动点赞评论触发二次推流';
  } else {
    primaryCause = 'COPY_TITLE_ISSUE';
    causeLabel = '✍️ 文案吸引力不足';
    causeDetail = `实际阅读 ${reads}/点赞 ${likes} 未达预期(${expected.reads}读/${expected.likes}赞)，需同时强化标题反差与首图冲击力`;
    nextFix = '下篇优先选 ≥2万读高争议/高实用源爆文，并强化首图清晰度与标题数字钩子';
  }

  return {
    date: art.date,
    time: art.time || '',
    title: art.title,
    actual: { impressions: imp, reads, ctr, likes, comments, likeRate },
    expected,
    achievementPct,
    verdict,
    verdictLabel,
    primaryCause,
    causeLabel,
    causeDetail,
    nextFix,
    copyAudit,
    coverMeta: cm,
    sourceReadCount: meta ? meta.sourceReadCount : 0,
  };
}

function runPositiveFeedback(targetDateArg = '') {
  const now = getBeijingNow();
  const stats = readJsonSafe(STATS_PATH, { accounts: [] });
  const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [] });
  const articlesDoc = readJsonSafe(ARTICLES_PATH, { articles: [] });
  const learnDoc = readJsonSafe(LEARNING_PROFILES_PATH, { updatedAt: '', profiles: {} });
  const metaIndex = buildArticleMetaIndex(articlesDoc.articles || []);

  // Pick targetDate: explicit arg OR latest date with >= 3 published articles across matrix (so early morning 09:00 reviews yesterday's full day!)
  const allDates = new Set();
  for (const a of (stats.accounts || [])) {
    for (const d of Object.keys(a.daily || {})) allDates.add(d);
  }
  const sortedDatesDesc = [...allDates].sort().reverse();
  let targetDate = targetDateArg;
  if (!targetDate) {
    const todayTotal = (stats.accounts || []).reduce((s, a) => s + Number(a.daily?.[now.dateStr]?.total || 0), 0);
    targetDate = todayTotal >= 3 ? now.dateStr : (sortedDatesDesc.find(d => {
      const cnt = (stats.accounts || []).reduce((s, a) => s + Number(a.daily?.[d]?.total || 0), 0);
      return cnt >= 3;
    }) || now.dateStr);
  }

  const activeCfgs = (cfg.accounts || []).filter(a => a.status === 'active');
  const accountReports = [];
  const globalCauseCounts = { COPY_TITLE_ISSUE: 0, IMAGE_ISSUE: 0, BODY_ENGAGEMENT_ISSUE: 0, POOL_OR_HEAT_ISSUE: 0 };

  for (const accCfg of activeCfgs) {
    const stAcc = (stats.accounts || []).find(a => a.id === accCfg.id) || { daily: {} };
    const dailyMap = stAcc.daily || {};

    // Compute 7-day rolling baseline BEFORE targetDate for dynamic Expected Target (with +20% positive-growth ratchet!)
    const histDates = Object.keys(dailyMap).filter(d => d < targetDate).sort().reverse().slice(0, 7);
    let hArts = 0, hImp = 0, hReads = 0, hLikes = 0;
    for (const hd of histDates) {
      const list = dailyMap[hd]?.articles || [];
      const ghosts = calcRealImpressionsMap(list);
      for (const it of list) {
        const imp = Number(it.impressions || 0);
        const r = Number(it.reads || 0);
        const realImp = (r === 0 && ghosts.has(imp)) ? 0 : imp;
        hArts++;
        hImp += realImp;
        hReads += r;
        hLikes += Number(it.likes || 0);
      }
    }
    const baseAvgImp = hArts > 0 ? Math.round(hImp / hArts) : 0;
    const baseAvgReads = hArts > 0 ? Math.round(hReads / hArts) : 0;
    const baseAvgCtr = hImp > 0 ? round2((hReads / hImp) * 100) : 0;
    const baseAvgLikes = hArts > 0 ? round1(hLikes / hArts) : 0;

    // Ratchet Expected Target upward by +20% over baseline (with healthy growth floors so every next article improves!)
    const expectedPerArticle = {
      impressions: Math.max(500, Math.round(baseAvgImp * 1.20)),
      reads: Math.max(30, Math.round(baseAvgReads * 1.20)),
      ctr: Math.max(4.5, Math.min(8.5, round1(Math.max(baseAvgCtr + 0.5, 4.5)))),
      likes: Math.max(1, Math.ceil(baseAvgLikes * 1.25)),
    };

    const dayArtsRaw = dailyMap[targetDate]?.articles || [];
    const ghostsToday = calcRealImpressionsMap(dayArtsRaw);
    const evaluated = dayArtsRaw.map(it => {
      const imp = Number(it.impressions || 0);
      const r = Number(it.reads || 0);
      const realImp = (r === 0 && ghostsToday.has(imp)) ? 0 : imp;
      const meta = metaIndex.get(normTitle(it.title)) || null;
      return diagnoseSingleArticle({ ...it, date: targetDate, realImpressions: realImp }, meta, expectedPerArticle);
    });

    const total = evaluated.length;
    const actImp = evaluated.reduce((s, e) => s + e.actual.impressions, 0);
    const actReads = evaluated.reduce((s, e) => s + e.actual.reads, 0);
    const actLikes = evaluated.reduce((s, e) => s + e.actual.likes, 0);
    const actComments = evaluated.reduce((s, e) => s + e.actual.comments, 0);
    const actCtr = actImp > 0 ? round2((actReads / actImp) * 100) : 0;
    const actLikeRate = actReads > 0 ? round2((actLikes / actReads) * 100) : 0;

    const exceededCnt = evaluated.filter(e => e.verdict === 'EXCEEDED').length;
    const metCnt = evaluated.filter(e => e.verdict === 'MET').length;
    const missedCnt = evaluated.filter(e => e.verdict === 'MISSED').length;
    const passRatePct = total > 0 ? round1(((exceededCnt + metCnt) / total) * 100) : 0;

    const causeCounts = { COPY_TITLE_ISSUE: 0, IMAGE_ISSUE: 0, BODY_ENGAGEMENT_ISSUE: 0, POOL_OR_HEAT_ISSUE: 0 };
    for (const e of evaluated) {
      if (e.primaryCause && causeCounts[e.primaryCause] !== undefined) {
        causeCounts[e.primaryCause]++;
        globalCauseCounts[e.primaryCause]++;
      }
    }

    // Build concrete closed-loop auto-improvement directives written straight into account-learning-profiles.json!
    // DYNAMIC TOPIC & SEARCH-QUERY EVOLUTION ("复盘后及时更换查找的内容"):
    // Inspects winning sub-topics vs flopped sub-topics and immediately swaps next harvest's search queries!
    const lockedVert = (accCfg.verticals && accCfg.verticals[0]) || 'weather';
    const SUBTOPIC_BANKS = {
      weather: [
        { key: '暴雪降雪', re: /暴雪|大雪|降雪|积雪|飘雪/, q: (provs) => `${provs} 暴雪 降雪 积雪 天气` },
        { key: '极寒零下', re: /零下|-\d+|极寒|探底|冰冻/, q: (provs) => `${provs} 零下 降温 寒潮 天气预报` },
        { key: '冻雨暗冰', re: /冻雨|结冰|暗冰|雨夹雪/, q: (provs) => `${provs} 冻雨 结冰 雨夹雪 出行` },
        { key: '大风温差', re: /大风|阵风|温差|回暖|反转/, q: (provs) => `${provs} 冷空气 大风 温差 未来三天 天气` },
        { key: '湿冷阴雨', re: /湿冷|阴雨|暴雨|降雨|连阴/, q: (provs) => `${provs} 湿冷 降雨 降温 天气变化` },
      ],
      sports: [
        { key: '斯诺克台球', re: /斯诺克|丁俊晖|赵心童|吴宜泽|肖国栋|奥沙利文|大师赛/, q: () => '斯诺克 大师赛 赵心童 丁俊晖 战报' },
        { key: '国乒乒乓', re: /国乒|孙颖莎|王楚钦|樊振东|陈梦|林诗栋|WTT|乒乓/, q: () => '国乒 孙颖莎 王楚钦 樊振东 比赛' },
        { key: 'NBA焦点', re: /NBA|湖人|火箭|掘金|勇士|快船|詹姆斯|库里|约基奇|东契奇/i, q: () => 'NBA 湖人 火箭 掘金 常规赛 战报' },
        { key: 'CBA男篮', re: /CBA|男篮|广东|辽宁|杨瀚森|周琦|郭艾伦/i, q: () => 'CBA 常规赛 男篮 焦点战 战报' },
        { key: '欧冠英超', re: /英超|欧冠|西甲|皇马|巴萨|梅西|C罗|足球/i, q: () => '英超 欧冠 西甲 皇马 巴萨 战报' },
        { key: '羽网女排', re: /羽毛球|国羽|网球|郑钦文|女排|排超|全红婵/, q: () => '羽毛球 郑钦文 女排 公开赛 战报' },
      ],
      auto: [
        { key: '燃油vs电车', re: /燃油车|油车|电车|混动|油混|增程/, q: () => '油车 电车 混动 燃油车 对比 实话' },
        { key: '日系德系对比', re: /日系|丰田|本田|日产|大众|奔驰|宝马|奥迪/, q: () => '日系车 丰田 本田 大众 对比 实测' },
        { key: '新能源电池', re: /比亚迪|特斯拉|固态电池|续航|充电|小米汽车|问界|理想/, q: () => '比亚迪 特斯拉 问界 小米汽车 续航 实测' },
        { key: '油价养车', re: /油价|油耗|轮胎|保养|保险|养车|买车/, q: () => '油价 最新调整 养车 买车 避坑 对比' },
        { key: '高速自驾智驾', re: /高速|自驾|智驾|自动驾驶|长途|春运/, q: () => '高速 自驾 智驾 长途 实测 体验' },
      ],
      tech: [
        { key: 'AI大模型', re: /AI|人工智能|大模型|JEPA|机器人|宇树/i, q: () => '人工智能 AI 大模型 机器人 新突破' },
        { key: '国产手机', re: /华为|小米|鸿蒙|苹果|iPhone|国产手机|芯片/i, q: () => '华为 小米 苹果 鸿蒙 手机 实测 对比' },
        { key: '航天科技', re: /航天|空间站|卫星|火箭|算力|半导体/, q: () => '航天 空间站 芯片 半导体 科技 突破' },
      ],
    };

    const zoneProvsStr = (accCfg.preferredProvinces || ['全国']).slice(0, 3).join(' ');
    const bank = SUBTOPIC_BANKS[lockedVert] || SUBTOPIC_BANKS.weather;
    const subStats = bank.map(st => ({ ...st, winScore: 0, missCount: 0, hitCount: 0 }));
    for (const e of evaluated) {
      for (const st of subStats) {
        if (st.re.test(e.title || '')) {
          if (e.verdict === 'EXCEEDED' || e.verdict === 'MET' || e.actual.ctr >= 5.0) {
            st.hitCount++;
            st.winScore += e.actual.reads + e.actual.ctr * 10;
          } else if (e.verdict === 'MISSED') {
            st.missCount++;
          }
        }
      }
    }
    const winningSubs = subStats.filter(s => s.hitCount > 0).sort((a, b) => b.winScore - a.winScore);
    const floppedSubs = subStats.filter(s => s.hitCount === 0 && s.missCount >= 2);
    const freshUntestedSubs = subStats.filter(s => s.hitCount === 0 && s.missCount === 0);
    // Rotate fresh untested sub-topics by day-of-month + hour so EVERY review swaps in fresh discovery queries!
    const rotIdx = (parseInt(targetDate.slice(-2), 10) + parseInt(now.hm.slice(0, 2), 10)) % Math.max(1, bank.length);
    const rotatedBank = [...bank.slice(rotIdx), ...bank.slice(0, rotIdx)];
    const orderedSubs = [
      ...winningSubs,
      ...freshUntestedSubs,
      ...rotatedBank.filter(x => !floppedSubs.some(f => f.key === x.key)),
    ];
    const seenQ = new Set();
    const dynamicSearchQueries = [];
    for (const s of orderedSubs) {
      const qStr = s.q(zoneProvsStr);
      if (qStr && !seenQ.has(qStr)) {
        seenQ.add(qStr);
        dynamicSearchQueries.push(qStr);
      }
      if (dynamicSearchQueries.length >= 5) break;
    }
    const deprioritizedSubTopics = floppedSubs.map(f => f.key);
    const deprioritizedKeywords = floppedSubs.flatMap(f => {
      const m = f.re.source.split('|').filter(w => w.length >= 2 && !/[\\()\[\]+*?]/.test(w));
      return m.slice(0, 4);
    });

    const topCauseEntry = Object.entries(causeCounts).sort((a, b) => b[1] - a[1])[0];
    const topCause = (topCauseEntry && topCauseEntry[1] > 0) ? topCauseEntry[0] : 'NONE';
    const nextDirectives = {
      updatedAt: now.fullStr,
      targetDate,
      lockedVertical: lockedVert,
      primaryBottleneck: topCause,
      minSourceReadFloor: causeCounts.POOL_OR_HEAT_ISSUE >= 2 ? 20000 : 10000,
      minCoverSaturation: causeCounts.IMAGE_ISSUE >= 1 ? 24 : 18,
      forceTripleCover: causeCounts.IMAGE_ISSUE >= 1,
      avoidWhiteTableCover: true,
      needEngagementCloser: causeCounts.BODY_ENGAGEMENT_ISSUE >= 1 || (actReads >= 50 && actLikes === 0),
      winningSubTopics: winningSubs.map(w => w.key),
      deprioritizedSubTopics,
      deprioritizedKeywords,
      dynamicSearchQueries,
      nextArticleExpectedReads: Math.max(expectedPerArticle.reads, Math.round((total > 0 ? actReads / total : 0) * 1.25)),
      nextArticleExpectedCtr: Math.max(4.5, round1(Math.max(actCtr + 0.5, 4.5))),
      nextArticleExpectedLikes: Math.max(1, Math.ceil((total > 0 ? actLikes / total : 0) * 1.3)),
      actionSummary: [],
    };
    if (winningSubs.length || floppedSubs.length) {
      nextDirectives.actionSummary.push(
        `🔄 搜题自动换仓：${winningSubs.length ? `加码胜出子方向【${winningSubs.map(w => w.key).join('、')}】` : '轮换新子方向'}${floppedSubs.length ? `，暂缓低效【${floppedSubs.map(f => f.key).join('、')}】` : ''} → 下轮搜词：${dynamicSearchQueries.slice(0, 2).join(' / ')}`
      );
    }

    if (causeCounts.IMAGE_ISSUE > 0) {
      nextDirectives.actionSummary.push(`🖼️ 图片整改(${causeCounts.IMAGE_ISSUE}篇)：封杀白底文字/灰暗截图封面，下篇自动要求3张高清横版图且封面饱和度 ≥${nextDirectives.minCoverSaturation}`);
    }
    if (causeCounts.COPY_TITLE_ISSUE > 0) {
      nextDirectives.actionSummary.push(`✍️ 文案整改(${causeCounts.COPY_TITLE_ISSUE}篇)：CTR(${actCtr}%)低于预期(${expectedPerArticle.ctr}%)，下篇强制使用「具体数字+强对比/悬念」18~26字标题`);
    }
    if (causeCounts.BODY_ENGAGEMENT_ISSUE > 0 || (actReads >= 50 && actLikes === 0)) {
      nextDirectives.actionSummary.push(`👍 点赞互动整改：当前 ${actReads} 读 / ${actLikes} 赞（点赞率 ${actLikeRate}%），下篇正文末尾自动加入贴近读者的共鸣互动观点句`);
    }
    if (causeCounts.POOL_OR_HEAT_ISSUE > 0) {
      nextDirectives.actionSummary.push(`🚀 进池提纯(${causeCounts.POOL_OR_HEAT_ISSUE}篇)：下篇源爆文底线自动抬升至 ≥${nextDirectives.minSourceReadFloor} 读个人号，严守单一垂直赛道`);
    }
    if (exceededCnt > 0) {
      const best = [...evaluated].sort((a, b) => b.actual.reads - a.actual.reads)[0];
      nextDirectives.actionSummary.unshift(`🏆 复制超预期标杆：「${best.title.slice(0, 22)}」(${best.actual.reads}读/${best.actual.likes}赞/CTR ${best.actual.ctr}%)，下一篇目标冲击 ${nextDirectives.nextArticleExpectedReads} 读！`);
    }
    if (!nextDirectives.actionSummary.length) {
      nextDirectives.actionSummary.push(`📈 保持当前单一垂直赛道与高CTR标题，下一篇预期目标自动上调至 ${nextDirectives.nextArticleExpectedReads} 读 / CTR ≥${nextDirectives.nextArticleExpectedCtr}%`);
    }

    // Write feedbackDirectives straight back into account-learning-profiles.json so the NEXT harvest auto-evolves!
    learnDoc.profiles = learnDoc.profiles || {};
    learnDoc.profiles[accCfg.id] = {
      ...(learnDoc.profiles[accCfg.id] || { accountId: accCfg.id, accountName: accCfg.name }),
      feedbackDirectives: nextDirectives,
    };

    // Detect intra-day progression (did later articles beat earlier articles?)
    const chrono = [...evaluated].sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    const half = Math.floor(chrono.length / 2);
    const firstHalfAvgR = half > 0 ? round1(chrono.slice(0, half).reduce((s, x) => s + x.actual.reads, 0) / half) : 0;
    const secondHalfAvgR = (chrono.length - half) > 0 ? round1(chrono.slice(half).reduce((s, x) => s + x.actual.reads, 0) / (chrono.length - half)) : 0;

    accountReports.push({
      accountId: accCfg.id,
      accountName: accCfg.name,
      lockedVertical: (accCfg.verticals && accCfg.verticals[0]) || 'weather',
      totalArticles: total,
      expectedPerArticle,
      expectedDayTotal: {
        impressions: expectedPerArticle.impressions * Math.max(1, total),
        reads: expectedPerArticle.reads * Math.max(1, total),
        ctr: expectedPerArticle.ctr,
        likes: expectedPerArticle.likes * Math.max(1, total),
      },
      actualDayTotal: {
        impressions: actImp,
        reads: actReads,
        avgImpressions: total > 0 ? Math.round(actImp / total) : 0,
        avgReads: total > 0 ? round1(actReads / total) : 0,
        ctr: actCtr,
        likes: actLikes,
        comments: actComments,
        likeRate: actLikeRate,
      },
      verdictCounts: { exceeded: exceededCnt, met: metCnt, missed: missedCnt },
      passRatePct,
      intraDayProgression: {
        firstHalfAvgReads: firstHalfAvgR,
        secondHalfAvgReads: secondHalfAvgR,
        improving: secondHalfAvgR > firstHalfAvgR,
      },
      causeCounts,
      topBottleneck: topCause,
      nextDirectives,
      topWinners: [...evaluated].filter(e => e.actual.reads > 0).sort((a, b) => b.actual.reads - a.actual.reads).slice(0, 3),
      missedSamples: [...evaluated].filter(e => e.verdict === 'MISSED').sort((a, b) => b.actual.impressions - a.actual.impressions).slice(0, 4),
    });
  }

  learnDoc.updatedAt = now.fullStr;
  writeJsonSafe(LEARNING_PROFILES_PATH, learnDoc);

  // Matrix-wide summary
  const mTotal = accountReports.reduce((s, a) => s + a.totalArticles, 0);
  const mImp = accountReports.reduce((s, a) => s + a.actualDayTotal.impressions, 0);
  const mReads = accountReports.reduce((s, a) => s + a.actualDayTotal.reads, 0);
  const mLikes = accountReports.reduce((s, a) => s + a.actualDayTotal.likes, 0);
  const mComments = accountReports.reduce((s, a) => s + a.actualDayTotal.comments, 0);
  const mExpReads = accountReports.reduce((s, a) => s + a.expectedDayTotal.reads, 0);
  const mExpLikes = accountReports.reduce((s, a) => s + a.expectedDayTotal.likes, 0);
  const mCtr = mImp > 0 ? round2((mReads / mImp) * 100) : 0;
  const mLikeRate = mReads > 0 ? round2((mLikes / mReads) * 100) : 0;
  const mMissedTotal = Object.values(globalCauseCounts).reduce((s, v) => s + v, 0);
  const causeBreakdownPct = {
    copyTitlePct: mMissedTotal ? round1((globalCauseCounts.COPY_TITLE_ISSUE / mMissedTotal) * 100) : 0,
    imageCoverPct: mMissedTotal ? round1((globalCauseCounts.IMAGE_ISSUE / mMissedTotal) * 100) : 0,
    bodyEngagePct: mMissedTotal ? round1((globalCauseCounts.BODY_ENGAGEMENT_ISSUE / mMissedTotal) * 100) : 0,
    poolHeatPct: mMissedTotal ? round1((globalCauseCounts.POOL_OR_HEAT_ISSUE / mMissedTotal) * 100) : 0,
  };

  const reportObj = {
    date: targetDate,
    generatedAt: now.fullStr,
    matrixSummary: {
      totalArticles: mTotal,
      actualImpressions: mImp,
      actualReads: mReads,
      expectedReads: mExpReads,
      readAchievementPct: mExpReads > 0 ? round1((mReads / mExpReads) * 100) : 0,
      actualCtr: mCtr,
      expectedCtr: 5.0,
      actualLikes: mLikes,
      expectedLikes: mExpLikes,
      actualComments: mComments,
      actualLikeRate: mLikeRate,
      causeCounts: globalCauseCounts,
      causeBreakdownPct,
    },
    accounts: accountReports,
  };

  // Persist JSON (latest + 14-day history)
  const prevStore = readJsonSafe(FEEDBACK_JSON_PATH, { updatedAt: '', latest: null, history: [] });
  const hist = [reportObj, ...(prevStore.history || []).filter(x => x && x.date !== targetDate)].slice(0, 14);
  writeJsonSafe(FEEDBACK_JSON_PATH, { updatedAt: now.fullStr, latest: reportObj, history: hist });

  // Render clean Markdown Daily Positive-Feedback Review Report (for user & GitHub Actions Summary!)
  const mdLines = [
    `# 📈 头条每日正反馈复盘报告（${targetDate}）`,
    `> 生成时间：${now.fullStr} · 目标：预期 vs 实际对照 → 精准定位文案/图片短板 → 下一篇自动进化超越上一篇`,
    '',
    `## 一、全矩阵「预期 vs 实际」总览`,
    `- **发文总数**：${mTotal} 篇 · **总真实展现**：${mImp} · **实际阅读 / 预期阅读**：**${mReads}** / ${mExpReads}（达标率 **${reportObj.matrixSummary.readAchievementPct}%**）`,
    `- **实际 CTR / 目标 CTR**：**${mCtr}%** / 5.0% · **实际点赞 / 预期点赞**：**${mLikes}** / ${mExpLikes}（点赞率 ${mLikeRate}% · 评论 ${mComments}）`,
    `- **未达预期根因占比**：✍️ 标题文案问题 **${causeBreakdownPct.copyTitlePct}%** | 🖼️ 封面图片问题 **${causeBreakdownPct.imageCoverPct}%** | 👍 正文互动问题 **${causeBreakdownPct.bodyEngagePct}%** | 🚀 进池/源热度问题 **${causeBreakdownPct.poolHeatPct}%**`,
    '',
    `## 二、各账号「预期 vs 实际」与下篇自动改进指令`,
  ];
  for (const a of accountReports) {
    mdLines.push(`### ${a.accountName}（锁定赛道：\`${a.lockedVertical}\` · ${a.totalArticles} 篇 · 达标率 ${a.passRatePct}%）`);
    mdLines.push(`- **实际 vs 预期**：均读 **${a.actualDayTotal.avgReads}**（预期 ${a.expectedPerArticle.reads}）| CTR **${a.actualDayTotal.ctr}%**（预期 ${a.expectedPerArticle.ctr}%）| 点赞 **${a.actualDayTotal.likes}**（预期 ${a.expectedDayTotal.likes}）| 评论 ${a.actualDayTotal.comments}`);
    mdLines.push(`- **归因拆解**：文案 ${a.causeCounts.COPY_TITLE_ISSUE} 篇 · 图片 ${a.causeCounts.IMAGE_ISSUE} 篇 · 互动 ${a.causeCounts.BODY_ENGAGEMENT_ISSUE} 篇 · 进池 ${a.causeCounts.POOL_OR_HEAT_ISSUE} 篇`);
    if (a.topWinners.length) {
      const w = a.topWinners[0];
      mdLines.push(`- **🏆 最佳标杆**：《${w.title}》→ ${w.actual.reads} 读 / ${w.actual.impressions} 展（CTR ${w.actual.ctr}% · ${w.actual.likes} 赞）`);
    }
    if (a.missedSamples.length) {
      const m = a.missedSamples[0];
      mdLines.push(`- **⚠️ 典型未达预期**：《${m.title}》→ ${m.causeLabel}：${m.causeDetail}`);
    }
    for (const act of (a.nextDirectives.actionSummary || [])) {
      mdLines.push(`- **➡️ 下一篇自动改进**：${act}`);
    }
    mdLines.push('');
  }
  fs.writeFileSync(FEEDBACK_MD_PATH, mdLines.join('\n'), 'utf8');

  return reportObj;
}

const args = parseArgs(process.argv.slice(2));
const res = runPositiveFeedback(args.date || '');
console.log(JSON.stringify(res, null, 2));

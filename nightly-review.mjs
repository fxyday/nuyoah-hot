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
  const feats = [];
  if (/-?\d+(?:\.\d+)?\s*℃/.test(title)) feats.push('具体温度℃');
  if (/狂跌|暴跌|骤降|直降|狂降|偏低|偏冷|跌\d+/.test(title)) feats.push('降温反差词');
  if (/\d+\s*(?:天|小时|轮|级|毫米)/.test(title)) feats.push('天数/风力/时长量化');
  if (/！/.test(title)) feats.push('感叹号切分悬念');
  if (/暴雪|大暴雪|冻雨|暴雨|结冰|大风|寒潮/.test(title)) feats.push('强灾害相态词');
  return feats;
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

  // 1. Identical / near-identical impression clusters (classic cold-start / Weitoutiao-only throttle signal!)
  const impBuckets = new Map();
  for (const a of chrono) {
    const imp = Number(a.impressions || 0);
    if (imp <= 0 || imp > 1200) continue;
    if (!impBuckets.has(imp)) impBuckets.set(imp, []);
    impBuckets.get(imp).push(a);
  }
  for (const [impVal, list] of impBuckets.entries()) {
    if (list.length >= 3) {
      const zeroReads = list.filter(x => Number(x.reads || 0) === 0).length;
      const times = list.map(x => x.time).filter(Boolean);
      const span = times.length >= 2 ? `${times[0]}~${times[times.length - 1]}` : (times[0] || '');
      alerts.push({
        type: 'IDENTICAL_IMPRESSION_CLUSTER',
        severity: 'HIGH',
        count: list.length,
        impressionValue: impVal,
        zeroReadCount: zeroReads,
        timeSpan: span,
        summary: `🚨 相邻/同批 ${list.length} 篇文章展现量完全一致（全是 ${impVal} 展，其中 ${zeroReads} 篇 0 阅读，时段 ${span}）——疑似被判定批量同质化限流或仅吃粉丝/微头条基线、未进公域推荐池！`,
        remedy: '拉开发稿间隔至 3~6 分钟不规则节奏 + 关闭全量同步微头条（仅精选 30%~40% 勾选）+ 彻底打散标题句式与段落长短，恢复「活人感」。',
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

function analyzeAccount(acc, targetDate, articlesIndex) {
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
    // 1. Diagnose FirstPublish
    if (today.firstPubRate < 95) {
      causes.push(`头条首发率仅 ${today.firstPubRate}%（低于 100% 红线），未开首发的篇目在推荐池权重明显吃亏。`);
      nextActions.push('严格保证明日 100% 勾选「头条首发」与「同时发布微头条」。');
    } else {
      strengths.push(`头条首发执行到位（${today.firstPubRate}%），完整吃满首发冷启动流量权重。`);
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
      strengths.push(`新号首日跑通 ${today.total} 篇全首发发布，已建立首日基线；后续 3~5 天将持续对比各省均读与 CTR 自动锁死专属主力省份。`);
      nextActions.push('明日继续均衡覆盖不同省份试跑（严格与主号 0 重叠、固定 3 图 + 三图封面），第 3 天起向高 CTR/高均读省自动倾斜。');
    }
  }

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
    nextActions: [...new Set(nextActions)]
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const doSync = args.sync === 'true';
  const doPush = args.push === 'true';
  const nowInfo = getBeijingNow();

  if (doSync) {
    console.log('[nightly-review] Running sync-account-stats.mjs --pages=12 first...');
    execSync('node sync-account-stats.mjs --pages=12', { cwd: __dirname, stdio: 'inherit' });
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

  const activeAccounts = (stats.accounts || []).filter(a => a.status === 'active');
  const accountReviews = activeAccounts.map(acc => analyzeAccount(acc, targetDate, articlesIndex));

  // Overall combined summary
  const allTodayReads = accountReviews.reduce((s, r) => s + r.today.reads, 0);
  const allTodayArts = accountReviews.reduce((s, r) => s + r.today.total, 0);
  const allTodayImp = accountReviews.reduce((s, r) => s + r.today.impressions, 0);
  const anyDeclining = accountReviews.some(r => r.trend === 'DECLINING');
  const anyGrowing = accountReviews.some(r => r.trend === 'GROWING');
  const overallTrend = anyGrowing && !anyDeclining ? 'GROWING' : (anyDeclining ? 'DECLINING' : (allTodayArts > 0 ? 'FLAT' : 'NO_DATA'));

  const reviewEntry = {
    date: targetDate,
    generatedAt: nowInfo.fullStr,
    overallTrend,
    summary: {
      activeAccounts: activeAccounts.length,
      totalArticles: allTodayArts,
      totalReads: allTodayReads,
      totalImpressions: allTodayImp,
      avgCtr: allTodayImp > 0 ? round2((allTodayReads / allTodayImp) * 100) : 0
    },
    accounts: accountReviews
  };

  // Load or initialize nightly-reviews.json (keep latest 14 days, dedup by date)
  let store = { updatedAt: nowInfo.fullStr, latestDate: targetDate, reviews: [] };
  if (fs.existsSync(REVIEWS_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf8'));
      if (Array.isArray(prev.reviews)) store.reviews = prev.reviews;
    } catch {}
  }
  store.reviews = [reviewEntry, ...store.reviews.filter(r => r.date !== targetDate)].slice(0, 14);
  store.updatedAt = nowInfo.fullStr;
  store.latestDate = targetDate;
  fs.writeFileSync(REVIEWS_PATH, JSON.stringify(store, null, 2), 'utf8');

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

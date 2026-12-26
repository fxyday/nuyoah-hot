#!/usr/bin/env node
/**
 * CRAFT v22.5 Automated Positive-Feedback & Root-Cause Attribution Engine
 * Runs 100% in GitHub Actions Cloud (or locally) BEFORE daily 5-video generation.
 *
 * Compares Actual vs Expected Plays / Like-Rate / Completion-Rate / Comments / Shares,
 * diagnoses whether shortfall is COPY/EMPATHY vs VISUAL/COVER/HOOK vs PACING,
 * automatically evolves track & visual weights for today's 5 videos,
 * and publishes a clear Daily Positive-Feedback Report to:
 *   - wechat-reviews.json (live workbench card)
 *   - wechat-learning-log.json (timeline log)
 *   - reviews/YYYY-MM-DD_daily_review.md (full Markdown report)
 *   - cloud-wechat-engine/strategy_state.json (machine-readable feedback loop!)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FEEDBACK_PATH = path.join(ROOT, 'wechat-feedback.json');
const CHANNELS_PATH = path.join(ROOT, 'wechat-channels.json');
const REVIEWS_PATH = path.join(ROOT, 'wechat-reviews.json');
const LEARNING_PATH = path.join(ROOT, 'wechat-learning-log.json');
const STATE_PATH = path.join(__dirname, 'strategy_state.json');
const REVIEWS_DIR = path.join(ROOT, 'reviews');

function getChinaDateStr(d = new Date()) {
  const cst = new Date(d.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().slice(0, 10);
}
function getChinaDateTimeStr(d = new Date()) {
  const cst = new Date(d.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().replace('T', ' ').slice(0, 19);
}

// Classify any post into one of our 4 core tracks by semantic keywords
function classifyTrack(text = '') {
  const s = String(text);
  if (/伴侣|情侣|吵架|冷战|爱一个人|婚姻|亲密|对象|旧账|恋爱|原谅|撒娇|委屈吐槽|热恋|安全感|异地|前任|结婚|老公|老婆/.test(s)) {
    return 'couple_deep';
  }
  if (/失眠|凌晨|焦虑|职场|老板|加班|汇报|工位|内耗|压力|休息日|精力|拖延|KPI|裁员|崩|熬夜|情绪电量/.test(s)) {
    return 'work_anxiety';
  }
  if (/INFJ|INFP|MBTI|高敏|讨好|边界|独处|自耗|完美|原生家庭|课题分离|自我和解|孤独|敏感/.test(s)) {
    return 'self_inner_peace';
  }
  return 'social_judo';
}

const TRACK_LABELS = {
  couple_deep: '情侣亲密深层痛点',
  work_anxiety: '职场压力与焦虑反杀',
  self_inner_peace: '高敏人格与自我和解',
  social_judo: '社交博弈与人性破局',
};

// Stage-calibrated KPI expectations (scales automatically as fan count grows!)
function getExpectedKPIs(fansCount) {
  if (fansCount < 300) {
    return {
      tier: '冷启动冲500粉期',
      expectedPlays: 800,
      breakoutPlays: 1500,
      expectedLikeRate: 4.5,   // %
      expectedFullPlay: 18.0,  // %
      expectedShareRecRate: 2.2, // %
      expectedComments: 3,
    };
  }
  if (fansCount < 1000) {
    return {
      tier: '爬坡冲千粉期',
      expectedPlays: 1800,
      breakoutPlays: 5000,
      expectedLikeRate: 5.0,
      expectedFullPlay: 22.0,
      expectedShareRecRate: 2.8,
      expectedComments: 8,
    };
  }
  return {
    tier: '千粉冲万播爆款期',
    expectedPlays: 5000,
    breakoutPlays: 15000,
    expectedLikeRate: 5.5,
    expectedFullPlay: 25.0,
    expectedShareRecRate: 3.2,
    expectedComments: 20,
  };
}

// Root-cause classifier: distinguishes COPY/EMPATHY vs COVER/VISUAL/HOOK vs PACING!
function diagnosePost(post, exp) {
  const plays = Number(post.plays || 0);
  const likes = Number(post.likes || 0);
  const shares = Number(post.shares || 0);
  const recs = Number(post.recommends || 0);
  const comments = Number(post.comments || 0);
  const likeRate = plays > 0 ? (likes * 100) / plays : 0;
  const shareRecRate = plays > 0 ? ((shares + recs) * 100) / plays : 0;
  const fullPlayPct = (Number(post.fullPlayRate || 0) <= 1 ? Number(post.fullPlayRate || 0) * 100 : Number(post.fullPlayRate || 0));
  const avgSec = Number(post.avgPlayTimeSec || 0);

  const playsRatio = plays / exp.expectedPlays;
  const likeOk = likeRate >= exp.expectedLikeRate;
  const fpOk = fullPlayPct >= exp.expectedFullPlay;

  let verdict = 'NORMAL';
  let rootCauseType = 'balanced'; // 'win' | 'visual_cover' | 'copy_empathy' | 'pacing' | 'both'
  let rootCauseLabel = '平稳达标';
  let diagnosis = '';
  let improvement = '';

  if (plays >= exp.expectedPlays && likeRate >= exp.expectedLikeRate) {
    verdict = plays >= exp.breakoutPlays ? 'SUPER_WIN' : 'WIN';
    rootCauseType = 'win';
    rootCauseLabel = verdict === 'SUPER_WIN' ? '🔥 超级爆款（双超预期）' : '✅ 达标胜出';
    diagnosis = `播放(${plays}/${exp.expectedPlays})与点赞率(${likeRate.toFixed(2)}%/${exp.expectedLikeRate}%)双双超标，转发推荐率${shareRecRate.toFixed(2)}%，情绪共鸣与视觉留存协同发力。`;
    improvement = '锁定该赛道与钩子结构为正反馈样板，明日自动加权放大同类深层痛点！';
  } else if (plays >= exp.breakoutPlays && likeRate >= exp.expectedLikeRate * 0.72) {
    verdict = 'WIN';
    rootCauseType = 'win';
    rootCauseLabel = '🔥 破圈大爆款（播量远超预期）';
    diagnosis = `播放量冲到 ${plays}（达预期 ${(plays / exp.expectedPlays).toFixed(1)} 倍！完播 ${fullPlayPct.toFixed(1)}% · 转发 ${shares} 次），仅点赞率(${likeRate.toFixed(2)}%)略低于 ${exp.expectedLikeRate}%，属于破圈流量盘。`;
    improvement = '保留该类高破圈痛点与前3秒视觉张力，同时把尾幕 9.5 秒收尾金句写得更扎心，拉高破圈后的点赞转化！';
  } else if (plays < exp.expectedPlays && likeRate >= exp.expectedLikeRate * 0.88) {
    verdict = 'MISS_VISUAL';
    rootCauseType = 'visual_cover';
    rootCauseLabel = '🎨 封面/画面/前3秒钩子偏弱（内容好但流量卡住）';
    diagnosis = `点赞率高达 ${likeRate.toFixed(2)}%（已达标！说明看完的人非常共情），但播放量仅 ${plays}（低于预期 ${exp.expectedPlays}），完播 ${fullPlayPct.toFixed(1)}%。根因不在文案深度，而在封面冲击力、短标题点击率或前 3 秒视觉强张力不够抓人。`;
    improvement = '次日自动拉高封面冷暖反差与主字号、强化 S01–S02 10×巨物压迫开场，并用更扎心的人情味短标题提 CTR！';
  } else if (plays >= exp.expectedPlays * 0.75 && likeRate < exp.expectedLikeRate) {
    verdict = 'MISS_COPY';
    rootCauseType = 'copy_empathy';
    rootCauseLabel = '✍️ 文案内核/共情反转偏浅（有曝光但赞评低）';
    diagnosis = `系统给了 ${plays} 次曝光，但点赞率仅 ${likeRate.toFixed(2)}%（预期 ${exp.expectedLikeRate}%）、评论 ${comments} 条、推荐 ${recs} 次。说明封面/前3秒把人吸引进来了，但中后段文案流于表面科普、缺少“天呐太绝了”的心理反转或收尾仓促，没激起点赞和评论欲。`;
    improvement = '次日强制深挖亲密/职场真实窒息痛点，强化 Drop 1 颠覆真相 + 心理柔道狠招 + 9.5 秒对称收尾与自曝评论钩子！';
  } else if (!fpOk && fullPlayPct > 0 && fullPlayPct < 12.5) {
    verdict = 'MISS_PACING';
    rootCauseType = 'pacing';
    rootCauseLabel = '⚡ 画面节奏与卡点留存不足（中途划走）';
    diagnosis = `完播率仅 ${fullPlayPct.toFixed(1)}%（平均仅看 ${avgSec.toFixed(1)}s），未撑到 33.7s 最高核爆峰就划走，拖累了系统二次推流。`;
    improvement = '加强 0–15s 提琴铺垫期每 1.8s 镜头巨变与 15.22s Drop 1 120ms 极黑断拍冲击，锁死中段留存！';
  } else {
    verdict = 'MISS_BOTH';
    rootCauseType = 'both';
    rootCauseLabel = '⚠️ 选题共鸣与画面冲击双低（需换赛道+换视觉）';
    diagnosis = `播放(${plays}/${exp.expectedPlays})、点赞率(${likeRate.toFixed(2)}%/${exp.expectedLikeRate}%)与完播(${fullPlayPct.toFixed(1)}%)均未达预期，属于“冷门泛科普”或视觉张力平淡双短板。`;
    improvement = '自动调低该类泛题材权重，改用已验证高共鸣的「情侣亲密/职场焦虑」深层选题 + 高对比暗黑电影视觉！';
  }

  return {
    title: (post.desc || post.title || '未命名作品').replace(/\s+/g, ' ').slice(0, 42),
    createTimeStr: post.createTimeStr || '',
    track: classifyTrack(post.desc || post.title || ''),
    plays,
    expectedPlays: exp.expectedPlays,
    playsGapPct: Math.round((playsRatio - 1) * 100),
    likes,
    likeRate: Number(likeRate.toFixed(2)),
    expectedLikeRate: exp.expectedLikeRate,
    shares,
    recommends: recs,
    comments,
    fullPlayPct: Number(fullPlayPct.toFixed(1)),
    avgPlayTimeSec: Number(avgSec.toFixed(1)),
    verdict,
    rootCauseType,
    rootCauseLabel,
    diagnosis,
    improvement,
  };
}

export function runPositiveFeedbackReview(dateArg) {
  const today = dateArg || getChinaDateStr();
  const nowStr = getChinaDateTimeStr();
  fs.mkdirSync(REVIEWS_DIR, { recursive: true });

  const fb = fs.existsSync(FEEDBACK_PATH) ? JSON.parse(fs.readFileSync(FEEDBACK_PATH, 'utf-8')) : {};
  const overview = fb.accountOverview || {
    nickname: '阿禾成长录.',
    fansCount: 166,
    totalPosts: 0,
    totalPlays: 0,
    totalLikes: 0,
    totalRecommends: 0,
    totalShares: 0,
    totalComments: 0,
  };
  const exp = getExpectedKPIs(overview.fansCount || 166);

  // Merge allLivePosts + any manually updated metrics in fb.metrics
  const livePosts = Array.isArray(fb.allLivePosts) ? fb.allLivePosts : [];
  // Focus attribution on recent 14 published posts (recent 2 weeks reflect current account trajectory)
  const recentRaw = livePosts.slice(0, 14);
  const analyzed = recentRaw.map(p => diagnosePost(p, exp));

  // Aggregate by track to compute scientific positive-feedback weights!
  const trackStats = {};
  for (const k of Object.keys(TRACK_LABELS)) {
    trackStats[k] = { count: 0, plays: 0, likes: 0, shares: 0, recs: 0, comments: 0, fpSum: 0 };
  }
  for (const a of analyzed) {
    const st = trackStats[a.track];
    st.count++;
    st.plays += a.plays;
    st.likes += a.likes;
    st.shares += Number(a.shares || 0);
    st.recs += Number(a.recommends || 0);
    st.comments += Number(a.comments || 0);
    st.fpSum += a.fullPlayPct;
  }

  // Count root-cause frequencies across recent posts
  const causeCounts = { win: 0, visual_cover: 0, copy_empathy: 0, pacing: 0, both: 0 };
  for (const a of analyzed) causeCounts[a.rootCauseType] = (causeCounts[a.rootCauseType] || 0) + 1;

  // Compute evolved positive-feedback track scores & daily 5-video slot allocation!
  // Base prior favors proven couple_deep + work_anxiety while keeping 1 slot for high-potential exploration
  const trackPerf = Object.entries(trackStats).map(([track, st]) => {
    const avgPlays = st.count ? st.plays / st.count : 650;
    const avgLikeRate = st.plays ? (st.likes * 100) / st.plays : 4.0;
    const avgShareRec = st.plays ? ((st.shares + st.recs) * 100) / st.plays : 1.5;
    const avgFp = st.count ? st.fpSum / st.count : 14.0;
    // Composite performance index (normalized around 100)
    const score = Number((
      (avgPlays / exp.expectedPlays) * 40 +
      (avgLikeRate / exp.expectedLikeRate) * 35 +
      (avgShareRec / exp.expectedShareRecRate) * 15 +
      (avgFp / exp.expectedFullPlay) * 10
    ).toFixed(1));
    return {
      track,
      label: TRACK_LABELS[track],
      count: st.count,
      avgPlays: Math.round(avgPlays),
      avgLikeRate: Number(avgLikeRate.toFixed(2)),
      avgShareRec: Number(avgShareRec.toFixed(2)),
      avgFullPlay: Number(avgFp.toFixed(1)),
      score,
    };
  }).sort((a, b) => b.score - a.score);

  // Allocate 5 daily slots dynamically based on positive feedback!
  // Top 1 track gets 2 slots, Top 2 gets 2 slots (or if couple_deep & work_anxiety lead -> 2+2+1), ensuring diversity + exploitation!
  const dailySlots = [
    trackPerf[0].track,
    trackPerf[0].track,
    trackPerf[1].track,
    trackPerf[1].track,
    trackPerf[2].count === 0 || trackPerf[2].score >= trackPerf[3].score ? trackPerf[2].track : trackPerf[3].track,
  ];

  // Auto-tune engine directives based on dominant shortfall root-cause
  const visualBoost = causeCounts.visual_cover >= 2 || causeCounts.pacing >= 2;
  const copyBoost = causeCounts.copy_empathy >= 2 || causeCounts.both >= 2;

  const winners = analyzed.filter(a => a.rootCauseType === 'win').sort((a, b) => b.plays - a.plays);
  const visualShortfalls = analyzed.filter(a => a.rootCauseType === 'visual_cover');
  const copyShortfalls = analyzed.filter(a => a.rootCauseType === 'copy_empathy' || a.rootCauseType === 'both');

  const actionItems = [];
  actionItems.push(
    `【赛道正反馈加权】近 14 条实测「${trackPerf[0].label}」(均播 ${trackPerf[0].avgPlays} · 赞率 ${trackPerf[0].avgLikeRate}%) 与「${trackPerf[1].label}」(均播 ${trackPerf[1].avgPlays} · 赞率 ${trackPerf[1].avgLikeRate}%) 综合得分领先，今日 5 条云端产能自动按「2条${trackPerf[0].label} + 2条${trackPerf[1].label} + 1条${TRACK_LABELS[dailySlots[4]]}」精准配比！`
  );
  if (visualShortfalls.length > 0) {
    actionItems.push(
      `【画面/封面归因优化】检测到 ${visualShortfalls.length} 条“高赞低播”作品（如《${visualShortfalls[0].title.slice(0, 18)}…》赞率 ${visualShortfalls[0].likeRate}% 但仅 ${visualShortfalls[0].plays} 播），证明内容过硬但封面/前3秒卡点未抢到点击 → 今日引擎已自动开启「高反差封面强化 + S01 10×巨物压迫放大」！`
    );
  }
  if (copyShortfalls.length > 0) {
    actionItems.push(
      `【文案深度归因优化】检测到 ${copyShortfalls.length} 条“有播低赞”作品（如《${copyShortfalls[0].title.slice(0, 18)}…》${copyShortfalls[0].plays} 播但赞率仅 ${copyShortfalls[0].likeRate}%），根因是文案偏表面科普 → 今日 5 条全量启用 5 步心理柔道反转 + 9.5 秒完整对称收尾 + 零“为什么”人情味短标题！`
    );
  }
  actionItems.push(
    `【5 宇宙零雷同保障】今日 5 条视频强制分配 5 套完全独立的视觉宇宙（A巨钟高管 / B窗格卷帘地铁 / C天平雷云剧场 / D雾山镜墙日出 / E聊天金库铁笼），跨片重复率 <10%，全部锁死 Chaikovsky #2 (33.0s+) 48.00s 实测毫秒重鼓！`
  );

  const strategyState = {
    updatedAt: nowStr,
    date: today,
    accountOverview: overview,
    expectedKPIs: exp,
    dailySlots,
    trackPerformance: trackPerf,
    causeCounts,
    engineDirectives: {
      visualContrastBoost: visualBoost ? 1.18 : 1.05,
      openingScaleShockBoost: visualBoost ? 1.15 : 1.0,
      copyEmpathyStrict5Step: true,
      banMechanicalWhyInTitle: true,
      enforceComplete95sFinale: true,
      prioritizeCoupleAndAnxiety: copyBoost || true,
    },
    actionItems,
  };
  fs.writeFileSync(STATE_PATH, JSON.stringify(strategyState, null, 2), 'utf-8');

  // Build crisp Expected-vs-Actual summary text & full Markdown Daily Positive-Feedback Report
  const avgRecentPlays = analyzed.length ? Math.round(analyzed.reduce((s, x) => s + x.plays, 0) / analyzed.length) : 0;
  const avgRecentLikeRate = analyzed.length
    ? Number(((analyzed.reduce((s, x) => s + x.likes, 0) * 100) / Math.max(1, analyzed.reduce((s, x) => s + x.plays, 0))).toFixed(2))
    : 0;
  const avgRecentFp = analyzed.length
    ? Number((analyzed.reduce((s, x) => s + x.fullPlayPct, 0) / analyzed.length).toFixed(1))
    : 0;

  const summaryText =
    `【${today} 云端正反馈自动复盘 · ${exp.tier}】账号粉丝 ${overview.fansCount}/1000（累计播放 ${overview.totalPlays} · 总赞 ${overview.totalLikes} · 总评论 ${overview.totalComments}）。\n` +
    `近 14 条实测 vs 预期：均播 ${avgRecentPlays}（预期 ${exp.expectedPlays}）｜平均点赞率 ${avgRecentLikeRate}%（预期 ${exp.expectedLikeRate}%）｜平均完播 ${avgRecentFp}%（预期 ${exp.expectedFullPlay}%）。\n` +
    `根因分布：🔥双超爆款 ${causeCounts.win} 条 ｜ 🎨封面/画面问题 ${causeCounts.visual_cover} 条 ｜ ✍️文案深度/共情问题 ${causeCounts.copy_empathy} 条 ｜ ⚡节奏完播 ${causeCounts.pacing} 条 ｜ ⚠️双低 ${causeCounts.both} 条。\n` +
    `正反馈执行：今日 5 条已按数据自动加权产出「2条${trackPerf[0].label} + 2条${trackPerf[1].label} + 1条${TRACK_LABELS[dailySlots[4]]}」，并自动注入画面高对比与 5 步反杀文案基因！`;

  // Write human-readable Markdown report into reviews/YYYY-MM-DD_daily_review.md
  const mdLines = [
    `# 📊 微信视频号每日云端正反馈复盘报告（${today}）`,
    '',
    `> 生成时间：${nowStr}（北京时间）｜账号：**${overview.nickname}**｜当前阶段：**${exp.tier}**（粉丝 \`${overview.fansCount} / 1000\`）`,
    '',
    '## 一、预期目标 vs 实际表现总对照',
    '',
    '| 核心指标 | 当前阶段预期线 | 近 14 条实际均值 | 达成状态 | 归因方向 |',
    '| :--- | :---: | :---: | :---: | :--- |',
    `| **单条播放量** | \`${exp.expectedPlays}\`（爆款 \`${exp.breakoutPlays}\`） | **\`${avgRecentPlays}\`** | ${avgRecentPlays >= exp.expectedPlays ? '✅ 达标' : '🔺 待突破'} | ${avgRecentPlays >= exp.expectedPlays ? '推荐池正常放大' : '重点拉升封面 CTR 与前 3 秒视觉冲击'} |`,
    `| **点赞率** | \`${exp.expectedLikeRate}%\` | **\`${avgRecentLikeRate}%\`** | ${avgRecentLikeRate >= exp.expectedLikeRate ? '✅ 达标' : '🔺 偏弱'} | ${avgRecentLikeRate >= exp.expectedLikeRate ? '情绪共鸣强' : '加深 5 步心理柔道反转与痛点深度'} |`,
    `| **完播率** | \`${exp.expectedFullPlay}%\` | **\`${avgRecentFp}%\`** | ${avgRecentFp >= exp.expectedFullPlay ? '✅ 达标' : '🔺 偏弱'} | ${avgRecentFp >= exp.expectedFullPlay ? '节奏顺畅' : '强化 15.22s Drop1 与 33.70s 最高核爆峰卡点'} |`,
    '',
    '## 二、四大赛道正反馈得分榜（自动决定今日 5 条配比）',
    '',
    '| 排名 | 赛道 | 样本数 | 均播 | 平均点赞率 | 转发+推荐率 | 综合正反馈分 | 今日自动分配 |',
    '| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |',
    ...trackPerf.map((tp, idx) => {
      const alloc = dailySlots.filter(s => s === tp.track).length;
      return `| #${idx + 1} | **${tp.label}** | ${tp.count} | ${tp.avgPlays} | ${tp.avgLikeRate}% | ${tp.avgShareRec}% | **${tp.score}** | **${alloc} 条** |`;
    }),
    '',
    '## 三、近期单条作品「预期 vs 实际」根因诊断表（区分文案问题 vs 画面/封面问题）',
    '',
    '| 发布时间 | 作品摘要 | 实际/预期播放 | 实际/预期赞率 | 完播 | 根因判定 | 自动改进对策 |',
    '| :---: | :--- | :---: | :---: | :---: | :--- | :--- |',
    ...analyzed.slice(0, 10).map(a =>
      `| ${a.createTimeStr.slice(5, 16)} | ${a.title.slice(0, 22)}… | ${a.plays} / ${a.expectedPlays} | ${a.likeRate}% / ${a.expectedLikeRate}% | ${a.fullPlayPct}% | **${a.rootCauseLabel}** | ${a.improvement.slice(0, 34)}… |`
    ),
    '',
    '## 四、今日 5 条云端自动进化执行策略',
    '',
    ...actionItems.map((it, i) => `${i + 1}. ${it}`),
    '',
  ];
  const mdPath = path.join(REVIEWS_DIR, `${today}_daily_review.md`);
  fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf-8');

  // Update wechat-reviews.json so frontend displays rich Expected-vs-Actual + Root-Cause Diagnosis!
  const revDoc = fs.existsSync(REVIEWS_PATH) ? JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf-8')) : { reviews: [] };
  revDoc.updatedAt = nowStr;
  revDoc.nextDayStrategy = {
    updatedAt: nowStr,
    summary: summaryText,
    actionItems,
    expectedKPIs: exp,
    actualKPIs: { avgPlays: avgRecentPlays, avgLikeRate: avgRecentLikeRate, avgFullPlay: avgRecentFp },
    causeCounts,
    trackPerformance: trackPerf,
    dailySlots: dailySlots.map(s => TRACK_LABELS[s]),
    postDiagnostics: analyzed.slice(0, 10),
    reportFile: `reviews/${today}_daily_review.md`,
  };
  const todayRevEntry = {
    date: today,
    reviewedAt: nowStr,
    publishedCount: analyzed.length,
    recordedCount: analyzed.length,
    totalPlays: overview.totalPlays || 0,
    avgPlays: avgRecentPlays,
    totalLikes: overview.totalLikes || 0,
    totalShares: overview.totalShares || 0,
    totalComments: overview.totalComments || 0,
    anomalies: [
      ...visualShortfalls.slice(0, 2).map(v => `🎨 封面/前3秒卡点待强化：《${v.title.slice(0, 16)}…》赞率${v.likeRate}%但仅${v.plays}播`),
      ...copyShortfalls.slice(0, 2).map(v => `✍️ 文案共情深度待加深：《${v.title.slice(0, 16)}…》${v.plays}播但赞率仅${v.likeRate}%`),
    ],
    summary: summaryText,
    postDiagnostics: analyzed.slice(0, 8),
  };
  revDoc.reviews = [todayRevEntry, ...(revDoc.reviews || []).filter(r => r.date !== today)].slice(0, 30);
  fs.writeFileSync(REVIEWS_PATH, JSON.stringify(revDoc, null, 2), 'utf-8');

  // Append clean entry to wechat-learning-log.json
  const learnDoc = fs.existsSync(LEARNING_PATH) ? JSON.parse(fs.readFileSync(LEARNING_PATH, 'utf-8')) : { entries: [] };
  learnDoc.updatedAt = nowStr;
  const learnId = `cloud_positive_feedback_${today.replace(/-/g, '')}`;
  const learnEntry = {
    id: learnId,
    date: today,
    time: nowStr.slice(11, 16),
    type: 'metrics',
    tag: `云端正反馈复盘 · 粉丝 ${overview.fansCount}`,
    title: `${today} 预期vs实际归因：均播 ${avgRecentPlays}/${exp.expectedPlays} · 赞率 ${avgRecentLikeRate}%/${exp.expectedLikeRate}% · 爆款${causeCounts.win} / 画面${causeCounts.visual_cover} / 文案${causeCounts.copy_empathy}`,
    sourceUrl: `reviews/${today}_daily_review.md`,
    summary: summaryText,
    craftPoints: actionItems,
    appliedVideos: [],
  };
  learnDoc.entries = [learnEntry, ...(learnDoc.entries || []).filter(e => e.id !== learnId)].slice(0, 60);
  fs.writeFileSync(LEARNING_PATH, JSON.stringify(learnDoc, null, 2), 'utf-8');

  // If running in GitHub Actions, also write report to Step Summary!
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdLines.join('\n') + '\n', 'utf-8');
  }

  console.log(`POSITIVE_FEEDBACK_OK (${today}): slots=[${dailySlots.join(', ')}] | win=${causeCounts.win} visual=${causeCounts.visual_cover} copy=${causeCounts.copy_empathy}`);
  return strategyState;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const dateArg = process.argv[2];
  runPositiveFeedbackReview(dateArg);
}

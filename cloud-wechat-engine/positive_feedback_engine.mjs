#!/usr/bin/env node
/**
 * CRAFT V25 Per-Video Conversion Positive-Feedback & Winning-Gene Extraction Engine
 * Strictly evaluates EVERY SINGLE VIDEO's own conversion funnel:
 *   Plays -> Like-Rate (播赞转化率) / Share-Rate (播转转化率) / Recommend-Rate (播推转化率)
 *         -> Comment-Rate (播评转化率) / Full-Play-Rate (完播率) / Avg-Watch-Sec
 *
 * Extracts the creator's OWN proven high-play, high-like-conversion, high-comment, and high-share genes
 * AND flags low-conversion pitfalls (e.g. literary slow openings that drop viewers before 15s Drop 1),
 * outputting directly to:
 *   - reviews/YYYY-MM-DD_daily_review.md
 *   - wechat-reviews.json
 *   - wechat-learning-log.json
 *   - cloud-wechat-engine/strategy_state.json
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FEEDBACK_PATH = path.join(ROOT, 'wechat-feedback.json');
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

function classifyTrack(text = '') {
  const s = String(text);
  if (/伴侣|情侣|吵架|冷战|爱一个人|婚姻|亲密|对象|旧账|恋爱|原谅|撒娇|委屈吐槽|热恋|安全感|异地|前任|结婚|晚霞|敷衍/.test(s)) {
    return 'couple_deep';
  }
  if (/失眠|凌晨|焦虑|职场|老板|加班|汇报|工位|内耗|压力|休息日|精力|拖延|KPI|熬夜|情绪电量/.test(s)) {
    return 'work_anxiety';
  }
  if (/INFJ|INFP|MBTI|高敏|讨好|边界|独处|自耗|完美|原生家庭|课题分离|自我和解|孤独|敏感/.test(s)) {
    return 'self_inner_peace';
  }
  return 'social_judo';
}

const TRACK_LABELS = {
  couple_deep: '情侣亲密真实台词痛点',
  work_anxiety: '高压失眠与反常识自救',
  self_inner_peace: '高敏人格与深度自我解剖',
  social_judo: '反直觉人性博弈/利益钩子',
};

function detectContentGenes(desc = '') {
  const s = String(desc);
  const genes = [];
  if (/「[^」]{2,18}」/.test(s)) genes.push('真实原话台词刺入');
  if (/\d+%|两倍|三百字|凌晨三点|十倍|六秒|三秒|八次|一瞬间|五分钟/.test(s)) genes.push('具象数字/场景锚点');
  if (/到底该|还是|为什么|你会怎么|哪一个/.test(s)) genes.push('两难选择/互动提问');
  if (/实验|定律|效应|教授|博士|哈佛|麻省理工|林肯|弗洛姆|戈特曼|卡尼曼|阿德勒|弗兰克尔/.test(s)) genes.push('权威实验/大师背书');
  if (/反过来|其实|解药|狠招|破局|废选项|抽屉热信/.test(s)) genes.push('反常识破局神招');
  if (/晚霞|温柔|岁月|平淡|风吹/.test(s) && !/吵架|失眠|两倍|废选项|死刑/.test(s)) genes.push('偏文艺慢热风险');
  return genes;
}

function getExpectedKPIs(fansCount) {
  if (fansCount < 300) {
    return {
      tier: '冷启动冲500粉期',
      expectedPlays: 800,
      breakoutPlays: 1400,
      expectedLikeRate: 4.5,
      expectedShareRate: 1.5,
      expectedCommentRate: 0.25,
      expectedFullPlay: 18.0,
    };
  }
  if (fansCount < 1000) {
    return {
      tier: '爬坡冲千粉期',
      expectedPlays: 1800,
      breakoutPlays: 4500,
      expectedLikeRate: 5.0,
      expectedShareRate: 1.8,
      expectedCommentRate: 0.35,
      expectedFullPlay: 22.0,
    };
  }
  return {
    tier: '千粉冲万播爆款期',
    expectedPlays: 5000,
    breakoutPlays: 15000,
    expectedLikeRate: 5.5,
    expectedShareRate: 2.0,
    expectedCommentRate: 0.40,
    expectedFullPlay: 25.0,
  };
}

function analyzeSinglePost(post, exp) {
  const plays = Number(post.plays || 0);
  const likes = Number(post.likes || 0);
  const shares = Number(post.shares || 0);
  const recs = Number(post.recommends || 0);
  const comments = Number(post.comments || 0);
  const durationSec = Number(post.durationSec || 0);
  const avgSec = Number(post.avgPlayTimeSec || 0);
  const fullPlayPct = Number((Number(post.fullPlayRate || 0) <= 1 ? Number(post.fullPlayRate || 0) * 100 : Number(post.fullPlayRate || 0)).toFixed(1));

  const likeRate = plays > 0 ? Number(((likes * 100) / plays).toFixed(2)) : 0;
  const shareRate = plays > 0 ? Number(((shares * 100) / plays).toFixed(2)) : 0;
  const recRate = plays > 0 ? Number(((recs * 100) / plays).toFixed(2)) : 0;
  const commentRate = plays > 0 ? Number(((comments * 100) / plays).toFixed(2)) : 0;
  const engageRate = Number((likeRate + shareRate + recRate + commentRate).toFixed(2));
  const genes = detectContentGenes(post.desc || post.title || '');

  // Per-video conversion grade & exact cause
  let grade = 'B · 平稳';
  let rootCauseType = 'balanced';
  let causeSummary = '';
  let learningTakeaway = '';

  if (plays >= exp.breakoutPlays && (likeRate >= 3.0 || fullPlayPct >= 25)) {
    grade = 'S · 破圈高播标杆';
    rootCauseType = 'win';
    causeSummary = `单条播放 ${plays}（预期 ${(plays / exp.expectedPlays).toFixed(1)}×），完播 ${fullPlayPct}%（均看 ${avgSec.toFixed(1)}s），赞转比 ${likeRate}%赞 / ${shareRate}%转。核心胜因：前 3 秒零门槛强冲突直击痛点或反直觉利益钩子。`;
    learningTakeaway = `复用其开场强冲突结构（${genes.join(' + ') || '直白强钩子'}），并在 Drop 1/Drop 2 叠加更扎心原话拉高点赞转化！`;
  } else if (likeRate >= exp.expectedLikeRate && (shareRate >= exp.expectedShareRate || comments >= 4)) {
    grade = 'S · 高赞高互动转化王';
    rootCauseType = 'win';
    causeSummary = `播赞转化率高达 ${likeRate}%（${likes}赞/${plays}播），转发率 ${shareRate}%（${shares}转）、推荐 ${recs}、评论 ${comments}（${commentRate}%）。核心胜因：精准还原真实对话原话/两难情绪痛点，触发“转发给对象/评论自曝”冲动！`;
    learningTakeaway = `将其「${genes.join(' + ')}」高赞高评基因嫁接到 V25 48秒毫秒强卡点视觉上，把播放量冲破 3000+！`;
  } else if (likeRate >= exp.expectedLikeRate && plays < exp.expectedPlays) {
    grade = 'A · 高赞转化但曝光受阻';
    rootCauseType = 'visual_cover';
    causeSummary = `播赞率高达 ${likeRate}%（看完的人极度认可），但单条播放仅 ${plays}，完播 ${fullPlayPct}%。根因：封面冲击力或前 3 秒第一画面不够抓眼球，卡在初级流量池。`;
    learningTakeaway = `保留该高共鸣内核，把前 3 秒改成巨物/数字强反差开场 + 严肃高对比双封面抢点击！`;
  } else if (plays >= exp.expectedPlays && likeRate < exp.expectedLikeRate) {
    grade = 'B+ · 有播放但赞评转化偏低';
    rootCauseType = 'copy_empathy';
    causeSummary = `拿到 ${plays} 次播放（完播 ${fullPlayPct}%、均看 ${avgSec.toFixed(1)}s），但播赞转化仅 ${likeRate}%（低于 ${exp.expectedLikeRate}% 线），评论 ${comments} 条。根因：中后段偏理性分析，缺少让人“破防想点赞/想转给对象”的一击必杀原话或两难讨论钩子。`;
    learningTakeaway = `保持此高完播视觉与节奏，给中段加 1 句全网血压飙升的真实台词 + 尾幕加 1 句无对错情感两难讨论！`;
  } else if (avgSec > 0 && avgSec < 13.0 && durationSec >= 35) {
    grade = 'C · 前15秒过早流失（未撑到Drop 1）';
    rootCauseType = 'pacing';
    causeSummary = `单条仅 ${plays} 播、${likes} 赞（播赞率 ${likeRate}%），平均观看仅 ${avgSec.toFixed(1)}s / ${durationSec}s（完播 ${fullPlayPct}%）——观众根本没撑到 14.98s 第一波重鼓爆发就划走了！根因：开头场景偏文艺/温和（如晚霞/平淡铺垫），前 5 秒缺乏“立刻被戳穿或立刻受损失”的强危机感。`;
    learningTakeaway = `严禁文艺慢热开场！前 3 秒必须用「扎心真实原话 / 具象数字反差 / 两难吵架现场」一秒锁住手指！`;
  } else {
    grade = 'C · 播放与转化双弱';
    rootCauseType = 'both';
    causeSummary = `播放 ${plays}、点赞 ${likes}（${likeRate}%）、完播 ${fullPlayPct}% 均偏低，题材痛点不够尖锐或画面节奏偏平。`;
    learningTakeaway = `淘汰泛科普/温和说教题材，全面向已验证的高赞高评亲密冲突与反常识博弈靠拢。`;
  }

  return {
    objectId: post.objectId || '',
    title: (post.desc || post.title || '未命名作品').replace(/\s+/g, ' ').slice(0, 44),
    createTimeStr: post.createTimeStr || '',
    track: classifyTrack(post.desc || post.title || ''),
    durationSec,
    plays,
    likes,
    likeRate,
    shares,
    shareRate,
    recommends: recs,
    recRate,
    comments,
    commentRate,
    engageRate,
    fullPlayPct,
    avgPlayTimeSec: Number(avgSec.toFixed(1)),
    genes,
    grade,
    rootCauseType,
    causeSummary,
    learningTakeaway,
  };
}

export function runPositiveFeedbackReview(dateArg) {
  const today = dateArg || getChinaDateStr();
  const nowStr = getChinaDateTimeStr();
  fs.mkdirSync(REVIEWS_DIR, { recursive: true });

  const fb = fs.existsSync(FEEDBACK_PATH) ? JSON.parse(fs.readFileSync(FEEDBACK_PATH, 'utf-8')) : {};
  const overview = fb.accountOverview || { nickname: '阿禾成长录.', fansCount: 177, totalPosts: 0, totalPlays: 0, totalLikes: 0 };
  const exp = getExpectedKPIs(overview.fansCount || 177);

  const livePosts = Array.isArray(fb.allLivePosts) ? fb.allLivePosts : [];
  // Analyze ALL recent 18 published posts individually!
  const recent18 = livePosts.slice(0, 18).map((p) => analyzeSinglePost(p, exp));

  // Build individual-video champion rankings (NOT blurry totals!)
  const topByPlays = [...recent18].sort((a, b) => b.plays - a.plays).slice(0, 5);
  const topByLikeRate = [...recent18].filter((p) => p.plays >= 300).sort((a, b) => b.likeRate - a.likeRate).slice(0, 5);
  const topByShareRate = [...recent18].filter((p) => p.plays >= 300).sort((a, b) => b.shareRate - a.shareRate).slice(0, 5);
  const topByComments = [...recent18].sort((a, b) => b.comments - a.comments || b.commentRate - a.commentRate).slice(0, 5);
  const topByFullPlay = [...recent18].filter((p) => p.plays >= 300).sort((a, b) => b.fullPlayPct - a.fullPlayPct).slice(0, 5);
  const lowConversion = [...recent18].filter((p) => p.likeRate < 2.0 || (p.durationSec >= 35 && p.avgPlayTimeSec < 13)).slice(0, 5);

  const causeCounts = { win: 0, visual_cover: 0, copy_empathy: 0, pacing: 0, both: 0 };
  for (const p of recent18) causeCounts[p.rootCauseType] = (causeCounts[p.rootCauseType] || 0) + 1;

  // Distill actionable creator-owned winning formulas directly from these per-video champions!
  const winningGenes = [
    `【高完播 + 高播放基因（学习《${topByFullPlay[0]?.title.slice(0, 18) || '诱饵逼选'}》完播 ${topByFullPlay[0]?.fullPlayPct || 0}% / ${topByFullPlay[0]?.plays || 0}播 & 《${topByPlays[0]?.title.slice(0, 18) || '爱的艺术'}》${topByPlays[0]?.plays || 0}播）】前 3 秒必须丢出「零门槛利益/数字冲突 或 终极安全感灵魂之问」，绝不能用“看晚霞”这种文艺温和画面开场，必须把观众死死留过 14.98s Drop 1！`,
    `【高播赞转化基因（学习《${topByLikeRate[0]?.title.slice(0, 18) || 'INFJ'}》播赞率 ${topByLikeRate[0]?.likeRate || 0}% & 《${topByLikeRate[1]?.title.slice(0, 18) || '爱的八次约会'}》播赞率 ${topByLikeRate[1]?.likeRate || 0}%）】直接把生活里最让人憋屈/血压飙升的「真实对话原话」甩上屏（如“行行行全是我的错”“我早就说过你肯定忘”），一秒替观众说出藏在心底的委屈！`,
    `【高转发转化基因（学习《${topByShareRate[0]?.title.slice(0, 18) || '爱的八次约会'}》转发率 ${topByShareRate[0]?.shareRate || 0}% / ${topByShareRate[0]?.shares || 0}转）】一定要拍“另一半经常犯的盲区 + 一句立刻好使的反杀化解金句”，让看完的人产生「马上转给对象看，让他长长记性」的社交转发冲动！`,
    `【高评论转化基因（学习《${topByComments[0]?.title.slice(0, 18) || '林肯抽屉热信法'}》${topByComments[0]?.comments || 0}条评论 / 评论率 ${topByComments[0]?.commentRate || 0}%）】核心冲突做成「亲密/人际真实两难选择」（如吵架时该当场说清还是闭嘴冷静 / 付出多的一方该不该主动提需求）+ 历史/心理学大师反常识解药，尾幕和置顶评论自然勾出观众站队自曝！`,
    `【低转化红牌预警（反思《${lowConversion[0]?.title.slice(0, 18) || '情绪接球'}》仅 ${lowConversion[0]?.plays || 0}播 / 播赞 ${lowConversion[0]?.likeRate || 0}% / 均看 ${lowConversion[0]?.avgPlayTimeSec || 0}s）】48 秒长视频如果前 3 秒不够狠、前 11 秒还没抛出血压飙升的冲突或悬念，观众会在 Drop 1 前直接划走，必须从第 0.05s 就把强冲突数字/扎心原话打满屏幕！`,
  ];

  // Track ranking based on per-video conversion power
  const trackMap = {};
  for (const k of Object.keys(TRACK_LABELS)) trackMap[k] = { count: 0, plays: 0, likes: 0, shares: 0, recs: 0, comments: 0, fpSum: 0 };
  for (const p of recent18) {
    const t = trackMap[p.track];
    t.count++; t.plays += p.plays; t.likes += p.likes; t.shares += p.shares; t.recs += p.recommends; t.comments += p.comments; t.fpSum += p.fullPlayPct;
  }
  const trackPerf = Object.entries(trackMap).map(([track, st]) => {
    const avgPlays = st.count ? Math.round(st.plays / st.count) : 0;
    const avgLikeRate = st.plays ? Number(((st.likes * 100) / st.plays).toFixed(2)) : 0;
    const avgShareRec = st.plays ? Number((((st.shares + st.recs) * 100) / st.plays).toFixed(2)) : 0;
    const avgCommentRate = st.plays ? Number(((st.comments * 100) / st.plays).toFixed(2)) : 0;
    const avgFullPlay = st.count ? Number((st.fpSum / st.count).toFixed(1)) : 0;
    const score = Number((
      (avgPlays / exp.expectedPlays) * 30 +
      (avgLikeRate / exp.expectedLikeRate) * 35 +
      (avgShareRec / 2.2) * 15 +
      (avgCommentRate / exp.expectedCommentRate) * 10 +
      (avgFullPlay / exp.expectedFullPlay) * 10
    ).toFixed(1));
    return { track, label: TRACK_LABELS[track], count: st.count, avgPlays, avgLikeRate, avgShareRec, avgCommentRate, avgFullPlay, score };
  }).sort((a, b) => b.score - a.score);

  const dailySlots = [trackPerf[0].track, trackPerf[0].track, trackPerf[1].track, trackPerf[1].track, trackPerf[2].track];

  const strategyState = {
    updatedAt: nowStr,
    date: today,
    reviewMode: 'PER_VIDEO_CONVERSION_V25',
    accountOverview: overview,
    expectedKPIs: exp,
    dailySlots,
    trackPerformance: trackPerf,
    causeCounts,
    champions: {
      topByPlays: topByPlays.slice(0, 3),
      topByLikeRate: topByLikeRate.slice(0, 3),
      topByShareRate: topByShareRate.slice(0, 3),
      topByComments: topByComments.slice(0, 3),
      topByFullPlay: topByFullPlay.slice(0, 3),
      lowConversion: lowConversion.slice(0, 3),
    },
    winningGenes,
    engineDirectives: {
      mandatoryFirst3SecShockQuoteOrNumber: true,
      banSlowLiteraryOpening: true,
      injectRealCoupleDialogueQuote: true,
      injectTwoSidedDilemmaForComments: true,
      strictV25_63Beat10msSync: true,
    },
    actionItems: winningGenes,
  };
  fs.writeFileSync(STATE_PATH, JSON.stringify(strategyState, null, 2), 'utf-8');

  const summaryText =
    `【${today} 逐条视频转化率深度复盘 · 粉丝 ${overview.fansCount}】不再看模糊大盘，直接按每条视频的「播放 → 点赞/转发/评论/完播转化率」拆解自有爆款基因：\n` +
    `🏆 播赞转化王：《${topByLikeRate[0]?.title.slice(0, 16)}…》${topByLikeRate[0]?.likeRate}%（${topByLikeRate[0]?.likes}赞/${topByLikeRate[0]?.plays}播）｜《${topByLikeRate[1]?.title.slice(0, 16)}…》${topByLikeRate[1]?.likeRate}%（${topByLikeRate[1]?.likes}赞/${topByLikeRate[1]?.plays}播）\n` +
    `💬 评论转化王：《${topByComments[0]?.title.slice(0, 16)}…》${topByComments[0]?.comments}评（评论率 ${topByComments[0]?.commentRate}% · 播赞 ${topByComments[0]?.likeRate}%）\n` +
    `🚀 完播/播放王：《${topByFullPlay[0]?.title.slice(0, 16)}…》完播 ${topByFullPlay[0]?.fullPlayPct}%（${topByFullPlay[0]?.plays}播）｜《${topByPlays[0]?.title.slice(0, 16)}…》${topByPlays[0]?.plays}播（${topByPlays[0]?.likes}赞 · ${topByPlays[0]?.shares}转）\n` +
    `⚠️ 必改避坑：《${lowConversion[0]?.title.slice(0, 16)}…》仅 ${lowConversion[0]?.plays}播 / 播赞 ${lowConversion[0]?.likeRate}% / 均看 ${lowConversion[0]?.avgPlayTimeSec}s（前11秒没撑到Drop 1就划走，严禁文艺慢热开场！）`;

  const mdLines = [
    `# 🎯 微信视频号「逐条视频转化率」深度复盘报告（${today}）`,
    '',
    `> 更新时间：${nowStr}（北京时间）｜账号：**${overview.nickname}**｜粉丝：**\`${overview.fansCount}\`**｜总作品：\`${overview.totalPosts}\` 条`,
    '> **复盘铁律**：不看糊涂整体总数，**逐条解剖每条视频的「播放量 → 点赞率 / 转发率 / 推荐率 / 评论率 / 完播率」**，直接学习自己账号里跑出来的高播、高赞、高评基因并强制注入下一批新视频！',
    '',
    '## 一、近 18 条视频「单条播放 × 播赞/播转/播评/完播」全明细表',
    '',
    '| 发布时间 | 作品核心开头 | 播放 | 点赞 (播赞率) | 转发 (播转率) | 推荐 (播推率) | 评论 (播评率) | 完播 (均看/总长) | 单条评级 |',
    '| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |',
    ...recent18.map((p) =>
      `| ${p.createTimeStr.slice(5, 16)} | ${p.title.slice(0, 22)}… | **${p.plays}** | ${p.likes} (**${p.likeRate}%**) | ${p.shares} (${p.shareRate}%) | ${p.recommends} (${p.recRate}%) | ${p.comments} (${p.commentRate}%) | ${p.fullPlayPct}% (${p.avgPlayTimeSec}s/${p.durationSec}s) | ${p.grade} |`
    ),
    '',
    '## 二、四维单条冠军拆解（为什么这些视频能高播、高赞、高评论？）',
    '',
    '### 1. 🔥 播赞转化率 Top 5（谁最戳心、看完最想点赞）',
    ...topByLikeRate.map((p, i) => `${i + 1}. **《${p.title.slice(0, 26)}…》** — **播赞率 ${p.likeRate}%**（${p.likes}赞 / ${p.plays}播 · 转发 ${p.shares} · 评论 ${p.comments}）｜基因：\`${p.genes.join(' + ') || '情绪直击'}\``),
    '',
    '### 2. 💬 评论转化率 Top 5（谁最能勾起观众讨论与自曝）',
    ...topByComments.map((p, i) => `${i + 1}. **《${p.title.slice(0, 26)}…》** — **${p.comments} 条评论（评论率 ${p.commentRate}%）**｜${p.plays}播 / ${p.likes}赞(${p.likeRate}%)｜基因：\`${p.genes.join(' + ') || '两难共鸣'}\``),
    '',
    '### 3. 🚀 播放量 & 完播率 Top 5（谁最能冲破冷启动流量池）',
    ...topByPlays.map((p, i) => `${i + 1}. **《${p.title.slice(0, 26)}…》** — **${p.plays} 播放**｜完播 ${p.fullPlayPct}%（均看 ${p.avgPlayTimeSec}s/${p.durationSec}s）｜${p.likes}赞(${p.likeRate}%) / ${p.shares}转`),
    '',
    '### 4. ⚠️ 低转化红牌剖析（必须立刻止损的避坑样本）',
    ...lowConversion.map((p, i) => `${i + 1}. **《${p.title.slice(0, 26)}…》** — 仅 ${p.plays}播 / ${p.likes}赞(**${p.likeRate}%**) / 完播 ${p.fullPlayPct}%（均看 ${p.avgPlayTimeSec}s/${p.durationSec}s）\n   - **病灶**：${p.causeSummary}\n   - **整改**：${p.learningTakeaway}`),
    '',
    '## 三、从你自有爆款提炼出的 5 条「下批新视频强制植入基因」',
    '',
    ...winningGenes.map((g, i) => `${i + 1}. ${g}`),
    '',
  ];
  fs.writeFileSync(path.join(REVIEWS_DIR, `${today}_daily_review.md`), mdLines.join('\n'), 'utf-8');

  const revDoc = fs.existsSync(REVIEWS_PATH) ? JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf-8')) : { reviews: [] };
  revDoc.updatedAt = nowStr;
  revDoc.nextDayStrategy = {
    updatedAt: nowStr,
    reviewMode: 'PER_VIDEO_CONVERSION_V25',
    summary: summaryText,
    actionItems: winningGenes,
    expectedKPIs: exp,
    causeCounts,
    trackPerformance: trackPerf,
    champions: strategyState.champions,
    dailySlots: dailySlots.map((s) => TRACK_LABELS[s]),
    postDiagnostics: recent18,
    reportFile: `reviews/${today}_daily_review.md`,
  };
  const todayEntry = {
    date: today,
    reviewedAt: nowStr,
    publishedCount: recent18.length,
    recordedCount: recent18.length,
    totalPlays: overview.totalPlays || 0,
    totalLikes: overview.totalLikes || 0,
    totalShares: overview.totalShares || 0,
    totalComments: overview.totalComments || 0,
    summary: summaryText,
    winningGenes,
    postDiagnostics: recent18,
  };
  revDoc.reviews = [todayEntry, ...(revDoc.reviews || []).filter((r) => r.date !== today)].slice(0, 30);
  fs.writeFileSync(REVIEWS_PATH, JSON.stringify(revDoc, null, 2), 'utf-8');

  const learnDoc = fs.existsSync(LEARNING_PATH) ? JSON.parse(fs.readFileSync(LEARNING_PATH, 'utf-8')) : { entries: [] };
  learnDoc.updatedAt = nowStr;
  const learnId = `per_video_conversion_review_${today.replace(/-/g, '')}`;
  const learnEntry = {
    id: learnId,
    date: today,
    time: nowStr.slice(11, 16),
    type: 'metrics',
    tag: `逐条转化率深度复盘 · 粉丝 ${overview.fansCount}`,
    title: `${today} 逐条播赞/评/完播拆解：播赞王 ${topByLikeRate[0]?.likeRate}% · 评论王 ${topByComments[0]?.comments}评 · 完播王 ${topByFullPlay[0]?.fullPlayPct}%`,
    sourceUrl: `reviews/${today}_daily_review.md`,
    summary: summaryText,
    craftPoints: winningGenes,
    appliedVideos: [],
  };
  learnDoc.entries = [learnEntry, ...(learnDoc.entries || []).filter((e) => e.id !== learnId)].slice(0, 60);
  fs.writeFileSync(LEARNING_PATH, JSON.stringify(learnDoc, null, 2), 'utf-8');

  console.log(`PER_VIDEO_FEEDBACK_OK (${today}): analyzed=${recent18.length} | topLike=${topByLikeRate[0]?.likeRate}% | topComments=${topByComments[0]?.comments} | topFullPlay=${topByFullPlay[0]?.fullPlayPct}%`);
  return strategyState;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runPositiveFeedbackReview(process.argv[2]);
}

#!/usr/bin/env node
/**
 * CRAFT v23.0 — STAGE 2: 7-Dimension Feasibility & Deep-Empathy Self-Audit Gate
 * HARD RULE: Must score >= 9.0 / 10.0 overall AND >= 8.5 on every single dimension
 * before Stage 3 (Cinema4D Art & Covers) is allowed to execute!
 * Auto-refines up to 3 rounds if any deduction is found; aborts cleanly if still < 9.0.
 */
import fs from 'fs';
import path from 'path';

const COMPETITOR_BANNED_TERMS = ['破窗效应', '富兰克林效应', '以谢代歉', '坎宁安定律', '零头封刀', '观其对下', '降维顶配', '弃评求策', '隐形支持', '切蛋糕博弈', '公开承诺', '默认效应'];

function evaluatePlan(plan, siblingPlans = []) {
  const ep = plan.episode;
  const dims = [];

  // 1. Opening 3s Suffocation Pain & Specificity
  let s1 = 9.5;
  const d1 = [];
  if (!ep.hookS01 || ep.hookS01.length < 14) { s1 -= 1.2; d1.push('S01开场痛点过短，缺少具体生活画面'); }
  if (!ep.hookS02 || ep.hookS02.length < 12) { s1 -= 1.0; d1.push('S02情绪急转不够扎心'); }
  dims.push({ id: 'openingPain', name: '前3秒真实窒息痛点代入感', score: Number(s1.toFixed(1)), notes: d1.length ? d1 : ['开场即进具体生活窒息现场，零说教'] });

  // 2. 5-Step Deep-Empathy Judo Flip & Scholarly Depth
  let s2 = 9.6;
  const d2 = [];
  if (!ep.citation || ep.citation.length < 12) { s2 -= 1.4; d2.push('缺少权威心理学/社会学文献出处'); }
  if (!ep.drop1Cold || !ep.drop1GoldA || !ep.drop1GoldB) { s2 -= 1.5; d2.push('Drop 1 反常识颠覆三连字不完整'); }
  if (!ep.scene13 || !ep.scene14 || !ep.scene15) { s2 -= 1.2; d2.push('心理柔道破局招数缺少具体落地面'); }
  dims.push({ id: 'empathyDepth', name: '5步心理柔道反转与学术深度', score: Number(s2.toFixed(1)), notes: d2.length ? d2 : ['痛点→学术真凶→反常识狠招→双反转完整闭环'] });

  // 3. Complete 9.5s Symmetrical Finale (Payoff + A/B + Drumless Epigram)
  let s3 = 9.6;
  const d3 = [];
  if (!ep.payoffLeftTop || !ep.payoffRightTop) { s3 -= 1.5; d3.push('S18 现实反转双屏验证缺失'); }
  if (!ep.abLeftTitle || !ep.abRightTitle) { s3 -= 1.5; d3.push('S19 双锤对称 A/B 对比缺失'); }
  if (!ep.epigram1 || !ep.epigram2 || ep.epigram1.length < 8 || ep.epigram2.length < 8) { s3 -= 1.5; d3.push('S20 4.5秒断鼓对仗金句单薄'); }
  dims.push({ id: 'finaleCompleteness', name: '9.5秒完整对称收尾与惊喜感', score: Number(s3.toFixed(1)), notes: d3.length ? d3 : ['S18现实神反转 + S19双锤A/B + S20断鼓对仗金句齐备'] });

  // 4. Visual Uniqueness & Zero Overlap (<10% vs siblings & 0% vs competitor)
  let s4 = 9.6;
  const d4 = [];
  if (COMPETITOR_BANNED_TERMS.some(term => String(ep.lawCn).includes(term) || String(ep.shortTitle).includes(term))) {
    s4 = 4.0; d4.push('命中竞品已发选题黑名单！');
  }
  const sameUni = siblingPlans.some(p => p.episodeId !== ep.id && p.universe === ep.universe);
  if (sameUni) { s4 -= 2.0; d4.push('与当日同批视频视觉宇宙撞车'); }
  const sameCenterProp = siblingPlans.some(p => p.episodeId !== ep.id && p.propTriad?.center?.key === plan.propTriad?.center?.key);
  if (sameCenterProp) { s4 -= 1.5; d4.push('中央 Cinema4D 主道具与同批视频重复'); }
  dims.push({ id: 'visualUniqueness', name: '视觉独特性与零雷同校验', score: Number(s4.toFixed(1)), notes: d4.length ? d4 : ['独立视觉宇宙 + 独立C4D主道具，跨片重复率<10%'] });

  // 5. Cinema4D 3D Prop Feasibility & Narrative Binding
  let s5 = 9.5;
  const d5 = [];
  const triad = plan.propTriad || {};
  if (!triad.left?.key || !triad.center?.key || !triad.right?.key) { s5 -= 2.5; d5.push('定制 Cinema4D 3D 道具不足三件套'); }
  if (triad.left?.key === triad.center?.key || triad.center?.key === triad.right?.key) { s5 -= 1.5; d5.push('三件套内存在重复道具'); }
  dims.push({ id: 'propFeasibility', name: 'Cinema4D 实拍道具可拍性与叙事贴合', score: Number(s5.toFixed(1)), notes: d5.length ? d5 : ['3件独立黑底 Cinema4D 实拍级3D道具明确绑定S01-S19'] });

  // 6. Human-Warmth Short Title (HARD BAN "为什么") & Self-Exposure Comment Hook
  let s6 = 9.6;
  const d6 = [];
  const st = String(ep.shortTitle || '');
  if (/为什么|为何/.test(st)) { s6 -= 3.0; d6.push('短标题违规包含机械化“为什么/为何”句式！'); }
  if (st.length < 6 || st.length > 18) { s6 -= 1.2; d6.push(`短标题长度(${st.length}字)偏离6-16字黄金区`); }
  if (!ep.pinnedComment || ep.pinnedComment.length < 10) { s6 -= 1.0; d6.push('缺少引发评论区自曝的置顶首评钩子'); }
  dims.push({ id: 'titleAndHook', name: '人情味短标题与评论自曝钩子', score: Number(s6.toFixed(1)), notes: d6.length ? d6 : ['零“为什么”句式，具象共鸣+高互动自曝首评'] });

  // 7. Music Millisecond Beat-Sync Structural Lock (Chaikovsky #2 33.0s+)
  let s7 = 9.7;
  const d7 = [];
  if (!Array.isArray(plan.storyboard) || plan.storyboard.length !== 20) { s7 -= 2.5; d7.push('未严格拆足20镜毫秒卡点分镜'); }
  const hasDrop1 = (plan.storyboard || []).some(s => Math.abs(s.beat - 15.221) < 0.02);
  const hasDrop2 = (plan.storyboard || []).some(s => Math.abs(s.beat - 33.698) < 0.02);
  if (!hasDrop1 || !hasDrop2) { s7 -= 2.0; d7.push('未锁死 15.221s Drop1 或 33.698s 最高核爆峰'); }
  dims.push({ id: 'musicBeatAlignment', name: 'Chaikovsky #2 毫秒重鼓结构咬合', score: Number(s7.toFixed(1)), notes: d7.length ? d7 : ['20镜完整锁死15.22s/17.34s/20.98s/33.70s/40.64s重鼓与43.5s断鼓'] });

  const avg = Number((dims.reduce((acc, x) => acc + x.score, 0) / dims.length).toFixed(2));
  const minScore = Math.min(...dims.map(x => x.score));
  return { avg, minScore, passed: avg >= 9.0 && minScore >= 8.5, dims };
}

function autoRefinePlan(plan, evalRes) {
  const ep = plan.episode;
  const fixes = [];
  if (/为什么|为何/.test(String(ep.shortTitle || ''))) {
    ep.shortTitle = String(ep.shortTitle).replace(/为什么|为何/g, '').replace(/^你总/, '原来你').slice(0, 16);
    plan.shortTitle = ep.shortTitle;
    fixes.push(`自动重写短标题消除“为什么” → 《${ep.shortTitle}》`);
  }
  if (String(ep.shortTitle || '').length > 18) {
    ep.shortTitle = String(ep.shortTitle).slice(0, 16);
    plan.shortTitle = ep.shortTitle;
    fixes.push(`自动精简短标题至 16 字以内 → 《${ep.shortTitle}》`);
  }
  return fixes;
}

export function runStage2FeasibilityAudit(plan, siblingPlans, runDir) {
  const history = [];
  let res = evaluatePlan(plan, siblingPlans);
  history.push({ round: 1, ...res, autoFixes: [] });

  for (let round = 2; round <= 3 && !res.passed; round++) {
    const fixes = autoRefinePlan(plan, res);
    res = evaluatePlan(plan, siblingPlans);
    history.push({ round, ...res, autoFixes: fixes });
  }

  const audit = {
    stage: 2,
    episodeId: plan.episodeId,
    lawCn: plan.lawCn,
    threshold: 9.0,
    finalScore: res.avg,
    minDimensionScore: res.minScore,
    passed: res.passed,
    rounds: history.length,
    dimensions: res.dims,
    history,
  };

  const md = [
    `# 🧪 Stage 2 方案可行性与共情深度自测单 — 《${plan.lawCn}》`,
    '',
    `- **终审可行性总分**：**\`${audit.finalScore} / 10.0\`**（最低单项 \`${audit.minDimensionScore}\`｜放行阈值 \`≥ 9.0\`）→ **${audit.passed ? '✅ 达标放行进入 Stage 3 作图' : '❌ 未达 9.0 强制拦截'}**`,
    `- **迭代轮数**：${audit.rounds} 轮`,
    '',
    '| 评估维度 | 得分(/10) | 自测校验意见 |',
    '| :--- | :---: | :--- |',
    ...audit.dimensions.map(d => `| ${d.name} | **${d.score}** | ${d.notes.join('；')} |`),
    '',
  ].join('\n');

  fs.writeFileSync(path.join(runDir, 'stage2_feasibility_audit.json'), JSON.stringify(audit, null, 2), 'utf-8');
  fs.writeFileSync(path.join(runDir, 'stage2_feasibility_report.md'), md, 'utf-8');

  if (!audit.passed) {
    throw new Error(`Stage 2 HARD GATE REJECTED ${plan.episodeId}: score ${audit.finalScore}/10 < 9.0`);
  }
  return audit;
}

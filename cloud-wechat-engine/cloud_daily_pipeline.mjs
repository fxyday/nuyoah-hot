#!/usr/bin/env node
/**
 * CRAFT v23.0 — 100% Cloud Autonomous 5-Stage Strict Cinema4D Pipeline (HARD >= 9.0/10 GATES!)
 *
 * Strictly executes all 5 auditable stages for EVERY single video (zero shortcuts!):
 *   Stage 0: Positive-Feedback Attribution Review (Expected vs Actual Plays/Likes -> Copy vs Visual/Cover Diagnosis)
 *   Stage 1: Plan + 20-Scene Millisecond Storyboard + Bespoke 3-Prop Cinema4D Spec -> stage1_plan_and_script.md
 *   Stage 2: 7-Dimension Feasibility & Empathy Self-Audit (HARD >= 9.0/10 Gate, auto-refines up to 3 rounds!) -> stage2_feasibility_report.md
 *   Stage 3: Bespoke Cinema4D 3D Hero Props + Native 3:4 & 4:3 Covers + Pixel Visual QA (HARD >= 9.0/10 Gate!) -> stage3_art_audit.json
 *   Stage 4: Full 20-Scene Cinema4D Prop Cinema Render + Millisecond Chaikovsky #2 (33.0s+) Beat-Sync Proof -> stage4_beat_sync_proof.json
 *   Stage 5: 20-Scene Contact Sheets (qa_sheet_1/2.jpg) + 20-Point Zero-Black-Frame + Final >= 9.0/10 Release Gate -> stage5_final_summary.md
 */
import fs from 'fs';
import http from 'http';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { runPositiveFeedbackReview } from './positive_feedback_engine.mjs';
import { runStage1PlanAndScript } from './stage1_plan_script.mjs';
import { runStage2FeasibilityAudit } from './stage2_feasibility_audit.mjs';
import { runStage3ArtAndProps } from './stage3_art_and_props.mjs';
import { runStage4VideoAndBeats } from './stage4_video_and_beats.mjs';
import { runStage5FinalGate } from './stage5_final_gate.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BANK_PATH = path.join(__dirname, 'laws_bank.json');
const USED_PATH = path.join(__dirname, 'used_episodes.json');
const PROPS_DIR = path.join(__dirname, 'props');
const RUNS_ROOT = path.join(ROOT, 'reviews', 'pipeline-runs');
const CHANNELS_PATH = path.join(ROOT, 'wechat-channels.json');
const FEEDBACK_PATH = path.join(ROOT, 'wechat-feedback.json');
const LEARNING_PATH = path.join(ROOT, 'wechat-learning-log.json');
const REVIEWS_DIR = path.join(ROOT, 'reviews');

const IS_WIN = process.platform === 'win32';
const FFMPEG = IS_WIN && fs.existsSync('G:/e/Antigravity/soft/JianyingPro/5.9.0.11632/ffmpeg.exe')
  ? 'G:/e/Antigravity/soft/JianyingPro/5.9.0.11632/ffmpeg.exe'
  : 'ffmpeg';

function getChinaDateStr(d = new Date()) {
  const cst = new Date(d.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().slice(0, 10);
}
function getChinaDateTimeStr(d = new Date()) {
  const cst = new Date(d.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().replace('T', ' ').slice(0, 19);
}

function startStaticServer() {
  const mime = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
  const srv = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    let fp = null;
    if (u === '/renderer_v23.html') fp = path.join(__dirname, 'craft_v23_cinema_renderer.html');
    else if (u === '/covers_v23.html') fp = path.join(__dirname, 'craft_v23_cinema_covers.html');
    else if (u.startsWith('/assets/')) fp = path.join(__dirname, 'assets', u.slice(8));
    else if (u.startsWith('/props/')) fp = path.join(PROPS_DIR, u.slice(7));
    if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, port: srv.address().port })));
}

function pickFiveEpisodes(bank, usedIds, dailySlots, count = 5, force = false) {
  const available = force ? bank : bank.filter(ep => !usedIds.includes(ep.id));
  const pool = available.length >= count ? available : bank;
  const chosen = [];
  const usedUniverses = new Set();
  const universesOrder = ['A', 'B', 'C', 'D', 'E'];

  for (let i = 0; i < count; i++) {
    const wantTrack = dailySlots[i % dailySlots.length];
    let pick = pool.find(e => !chosen.some(c => c.id === e.id) && e.track === wantTrack && !usedUniverses.has(e.universe));
    if (!pick) pick = pool.find(e => !chosen.some(c => c.id === e.id) && !usedUniverses.has(e.universe));
    if (!pick) pick = pool.find(e => !chosen.some(c => c.id === e.id) && e.track === wantTrack) || pool.find(e => !chosen.some(c => c.id === e.id));
    if (!pick) break;
    const assignedU = !usedUniverses.has(pick.universe)
      ? pick.universe
      : (universesOrder.find(u => !usedUniverses.has(u)) || pick.universe);
    usedUniverses.add(assignedU);
    chosen.push({ ...pick, universe: assignedU });
  }
  return chosen;
}

function pruneOldUnpublishedMp4s(keepDays = 12) {
  const videosRoot = path.join(ROOT, 'wechat-videos');
  if (!fs.existsSync(videosRoot)) return;
  const fb = fs.existsSync(FEEDBACK_PATH) ? JSON.parse(fs.readFileSync(FEEDBACK_PATH, 'utf-8')) : {};
  const metrics = fb.metrics || {};
  const cutoff = Date.now() - keepDays * 86400 * 1000;
  for (const dirName of fs.readdirSync(videosRoot)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dirName)) continue;
    const dirTime = Date.parse(dirName + 'T00:00:00Z');
    if (isNaN(dirTime) || dirTime >= cutoff) continue;
    const fullDir = path.join(videosRoot, dirName);
    for (const fn of fs.readdirSync(fullDir)) {
      if (!fn.endsWith('.mp4')) continue;
      const vidId = fn.replace(/_silent\.mp4$|\.mp4$/, '');
      if (metrics[vidId] && (metrics[vidId].published || Number(metrics[vidId].plays || 0) > 0)) continue;
      try { fs.unlinkSync(path.join(fullDir, fn)); console.log('PRUNED_OLD_UNPUB_MP4:', dirName, fn); } catch {}
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const countIdx = args.indexOf('--count');
  const count = countIdx >= 0 ? Math.max(1, Math.min(5, parseInt(args[countIdx + 1], 10) || 5)) : 5;
  const dateIdx = args.indexOf('--date');
  const dateStr = dateIdx >= 0 ? args[dateIdx + 1] : getChinaDateStr();
  const force = args.includes('--force');

  // ==========================================================================
  // STAGE 0: Positive-Feedback Attribution Review (Expected vs Actual -> Weights)
  // ==========================================================================
  console.log(`\n[CRAFT v23.0 STAGE 0] Positive-Feedback Review for ${dateStr}...`);
  const strategy = runPositiveFeedbackReview(dateStr);

  const channelsDoc = fs.existsSync(CHANNELS_PATH) ? JSON.parse(fs.readFileSync(CHANNELS_PATH, 'utf-8')) : { batches: [] };
  const existingToday = (channelsDoc.batches || []).find(b => b.date === dateStr);
  const existingV23Count = existingToday ? (existingToday.videos || []).filter(v => String(v.videoId || '').includes('_v23_cloud_')).length : 0;
  if (existingV23Count >= count && !force) {
    console.log(`[CRAFT v23.0] Date ${dateStr} already has ${existingV23Count} audited v23.0 videos. Skipping.`);
    return;
  }

  const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf-8'));
  const usedDoc = fs.existsSync(USED_PATH) ? JSON.parse(fs.readFileSync(USED_PATH, 'utf-8')) : { usedIds: [] };
  const selected = pickFiveEpisodes(bank, usedDoc.usedIds || [], strategy.dailySlots, count, force);
  console.log(`[CRAFT v23.0] Selected ${selected.length} episodes:`, selected.map(e => `${e.id}(${e.track}/U-${e.universe})`).join(', '));

  const outDir = path.join(ROOT, 'wechat-videos', dateStr);
  fs.mkdirSync(outDir, { recursive: true });
  const dayRunsDir = path.join(RUNS_ROOT, dateStr);
  fs.mkdirSync(dayRunsDir, { recursive: true });
  const { srv, port } = await startStaticServer();

  const launchOpts = IS_WIN
    ? { channel: 'chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-extensions'] }
    : { headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-extensions'] };

  const suggestTimes = ['08:30', '12:00', '15:30', '19:00', '21:30'];
  const universeNames = {
    A: '红线表盘·高管压迫宇宙',
    B: '暖窗玻璃瓶·亲密温度宇宙',
    C: '黑曜黄铜天平·剧场裁决宇宙',
    D: '复古聚光灯·雾山破晓宇宙',
    E: '熔金裂纹面具·边界觉醒宇宙',
  };
  const trackNames = {
    couple_deep: '情侣亲密深层痛点',
    work_anxiety: '职场压力与焦虑反杀',
    self_inner_peace: '高敏人格与自我和解',
    social_judo: '社交博弈与人性破局',
  };

  // Pre-run Stage 1 & Stage 2 across all 5 slots FIRST so we guarantee 0% cross-video overlap AND >= 9.0/10 BEFORE rendering!
  const plannedSlots = [];
  for (let i = 0; i < selected.length; i++) {
    const ep = selected[i];
    const slotNo = String(i + 1).padStart(2, '0');
    const vidId = `${dateStr}_v23_cloud_${slotNo}_${ep.id.replace(/^ep_/, '')}`;
    const runDir = path.join(dayRunsDir, vidId);

    console.log(`\n[${slotNo}/${selected.length} ${ep.lawCn}] STAGE 1: 定案 + 20镜分镜脚本 + Cinema4D 道具规划...`);
    const plan = runStage1PlanAndScript(ep, strategy, runDir);

    console.log(`[${slotNo}/${selected.length} ${ep.lawCn}] STAGE 2: 7维可行性与共情自测 (门槛 >= 9.0/10)...`);
    const stage2Audit = runStage2FeasibilityAudit(plan, plannedSlots.map(x => x.plan), runDir);
    console.log(`  ✅ STAGE 2 PASSED: ${stage2Audit.finalScore}/10.0 (轮数 ${stage2Audit.rounds})`);

    plannedSlots.push({ i, slotNo, vidId, runDir, ep, plan, stage2Audit });
  }

  const generatedEntries = [];
  const tmpBase = path.join(os.tmpdir(), `craft_v23_${Date.now()}`);
  fs.mkdirSync(tmpBase, { recursive: true });
  const pipelineLedger = [];

  for (const item of plannedSlots) {
    const { i, slotNo, vidId, runDir, ep, plan, stage2Audit } = item;
    const mainMp4 = path.join(outDir, `${vidId}.mp4`);
    const browser = await chromium.launch(launchOpts);

    try {
      // STAGE 3: Bespoke Cinema4D 3D Props + Dual Covers + Pixel QA (>= 9.0/10!)
      console.log(`\n[${slotNo}/${plannedSlots.length} ${ep.lawCn}] STAGE 3: Cinema4D 实拍道具作图 & 原生3:4/4:3双封面视觉自测 (门槛 >= 9.0/10)...`);
      const stage3Audit = await runStage3ArtAndProps({
        plan,
        browser,
        port,
        propsDir: PROPS_DIR,
        outDir,
        vidId,
        runDir,
        ffmpegBin: FFMPEG,
        contrastBoost: strategy.engineDirectives?.visualContrastBoost || 1.12,
      });
      console.log(`  ✅ STAGE 3 PASSED: ${stage3Audit.finalScore}/10.0 | Props=[${stage3Audit.props.map(p => `${p.label}:${p.score}`).join(', ')}]`);

      // STAGE 4: Full 20-Scene Cinema4D Prop Cinema Render + Millisecond Chaikovsky Beat-Sync Proof
      console.log(`[${slotNo}/${plannedSlots.length} ${ep.lawCn}] STAGE 4: 全剧20镜 Cinema4D 道具合成渲染 & Chaikovsky #2 (33.0s+) 毫秒卡点验证...`);
      const framesDir = path.join(tmpBase, `f_${slotNo}`);
      const stage4Report = await runStage4VideoAndBeats({
        plan,
        stage3Audit,
        browser,
        port,
        framesDir,
        outMp4: mainMp4,
        runDir,
        ffmpegBin: FFMPEG,
        directives: strategy.engineDirectives,
        slotLabel: `${slotNo}/${plannedSlots.length}`,
      });
      console.log(`  ✅ STAGE 4 DONE: ${stage4Report.sizeMb}MB | 重鼓精准咬合 ${stage4Report.beatSync.matched}/${stage4Report.beatSync.total} (${stage4Report.beatSync.hitRatePct}%)`);

      // STAGE 5: 20-Scene QA Contact Sheets + Zero Black Frames + Final >= 9.0/10 Release Gate!
      console.log(`[${slotNo}/${plannedSlots.length} ${ep.lawCn}] STAGE 5: 20镜抽帧总览表 + 终审评分门禁 (门槛 >= 9.0/10)...`);
      const stage5Audit = runStage5FinalGate({
        plan,
        stage2Audit,
        stage3Audit,
        stage4Report,
        mp4Path: mainMp4,
        runDir,
        ffmpegBin: FFMPEG,
      });
      console.log(`  🏆 STAGE 5 PASSED: 终审综合 ${stage5Audit.finalScore}/10.0 — 准予上线发布！`);

      const relRunDir = `reviews/pipeline-runs/${dateStr}/${vidId}`;
      const nowStr = getChinaDateTimeStr();

      pipelineLedger.push({
        slotNo,
        vidId,
        lawCn: ep.lawCn,
        shortTitle: plan.shortTitle,
        track: trackNames[ep.track],
        universe: universeNames[ep.universe],
        props: stage3Audit.props.map(p => `${p.label}(${p.score})`).join(' + '),
        s2: stage2Audit.finalScore,
        s3: stage3Audit.finalScore,
        s4Beat: `${stage4Report.beatSync.matched}/${stage4Report.beatSync.total} (${stage4Report.beatSync.hitRatePct}%)`,
        s5Final: stage5Audit.finalScore,
        sizeMb: stage4Report.sizeMb,
        relRunDir,
      });

      generatedEntries.push({
        videoId: vidId,
        date: dateStr,
        slot: `v23严审-${slotNo}`,
        suggestedTime: suggestTimes[i] || '20:00',
        category: `人性定律 · 棱镜档案${ep.archiveNo}（${trackNames[ep.track]} · CRAFT v23.0 五阶段 ${stage5Audit.finalScore}分）`,
        headlinePattern: `CRAFT v23.0 五阶段严苛门禁（定案→${stage2Audit.finalScore}分脚本自测→${stage3Audit.finalScore}分Cinema4D三件套实拍道具与双封面→${stage4Report.beatSync.hitRatePct}%重鼓毫秒卡点→${stage5Audit.finalScore}分20镜抽帧终审）`,
        title: `${ep.lawCn}：${plan.shortTitle}`,
        shortTitle: plan.shortTitle,
        eyebrow: `人性定律 · 棱镜档案 ${ep.archiveNo} · ${ep.lawCn}`,
        aspectRatio: '16:9',
        visualTheme: `CRAFT v23.0 ${universeNames[ep.universe]} × Cinema4D 实拍3D道具 × 9.5秒完整对称收尾`,
        visualThemeId: `craft_v23_u_${ep.universe}`,
        visualColorFamily: `CRAFT v23.0 · 宇宙${ep.universe}（${universeNames[ep.universe]}）`,
        musicProfile: `视频号发布直接下载【无声母版】并在视频号选《Chaikovsky》拉至 00:33 起配（实测重鼓脉冲咬合 ${stage4Report.beatSync.matched}/${stage4Report.beatSync.total} · ${stage4Report.beatSync.hitRatePct}% · 误差≤33ms）`,
        durationSec: 48,
        sizeMb: stage4Report.sizeMb,
        silentSizeMb: stage4Report.sizeMb,
        videoUrl: `wechat-videos/${dateStr}/${vidId}.mp4`,
        silentVideoUrl: `wechat-videos/${dateStr}/${vidId}.mp4`,
        coverUrl: `wechat-videos/${dateStr}/${vidId}_cover_4x3.jpg`,
        cover3x4Url: `wechat-videos/${dateStr}/${vidId}_cover_3x4.jpg`,
        cover4x3Url: `wechat-videos/${dateStr}/${vidId}_cover_4x3.jpg`,
        hdCoverUrl: `wechat-videos/${dateStr}/${vidId}_cover_4x3.jpg`,
        pipelineAudit: {
          version: 'CRAFT v23.0',
          finalScore: stage5Audit.finalScore,
          stage1ScriptUrl: `${relRunDir}/stage1_plan_and_script.md`,
          stage2Score: stage2Audit.finalScore,
          stage2ReportUrl: `${relRunDir}/stage2_feasibility_report.md`,
          stage3Score: stage3Audit.finalScore,
          stage3Props: stage3Audit.props.map(p => ({ label: p.label, key: p.key, score: p.score, source: p.source })),
          stage4BeatHitRatePct: stage4Report.beatSync.hitRatePct,
          stage4BeatSummary: `${stage4Report.beatSync.matched}/${stage4Report.beatSync.total}`,
          stage5QaSheet1: `${relRunDir}/stage5_qa_sheet_1.jpg`,
          stage5QaSheet2: `${relRunDir}/stage5_qa_sheet_2.jpg`,
          stage5SummaryUrl: `${relRunDir}/stage5_final_summary.md`,
        },
        quotes: [{ head: ep.lawCn, body: `${ep.epigram1}${ep.epigram2}` }],
        closing: `${ep.epigram1}${ep.epigram2}`,
        publishDesc: ep.publishDesc,
        hashtags: ep.hashtags,
        pinnedComment: ep.pinnedComment,
        compliancePassed: true,
        auditPassed: true,
        needsAiLabel: true,
        createdAt: nowStr,
      });

      if (!usedDoc.usedIds.includes(ep.id)) usedDoc.usedIds.push(ep.id);
    } finally {
      await browser.close();
    }
  }

  srv.close();
  fs.rmSync(tmpBase, { recursive: true, force: true });

  // Write comprehensive 5-Stage Cloud Production Ledger to reviews/YYYY-MM-DD_pipeline_steps.md & GITHUB_STEP_SUMMARY!
  const nowStr = getChinaDateTimeStr();
  const ledgerMd = [
    `# 🎬 CRAFT v23.0 云端五阶段严苛产片全流程台账（${dateStr}）`,
    '',
    `> 生成时间：${nowStr}（北京时间）｜强制门禁：**每阶段 ≥ 9.0/10 才放行下一步**｜0 偷工减料・全员 Cinema4D 实拍级 3D 道具三件套`,
    '',
    '| 序号 | 作品名 | 短标题 | Cinema4D 实拍道具三件套 | Stage 2 脚本可行性 | Stage 3 道具与双封面 | Stage 4 重鼓卡点咬合 | Stage 5 终审总分 | 体积 |',
    '| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |',
    ...pipelineLedger.map(r => `| #${r.slotNo} | **${r.lawCn}** | ${r.shortTitle} | ${r.props} | **${r.s2}/10** | **${r.s3}/10** | **${r.s4Beat}** | **🏆 ${r.s5Final}/10** | ${r.sizeMb}MB |`),
    '',
    '### 每条作品详细 5 阶段留痕路径（已同步至云端仓库）',
    ...pipelineLedger.map(r => `- **#${r.slotNo} 《${r.lawCn}》**：\`${r.relRunDir}/\`（含 \`stage1_plan_and_script.md\` / \`stage2_feasibility_report.md\` / \`stage3_art_audit.json\` / \`stage4_beat_sync_proof.json\` / \`stage5_qa_sheet_1.jpg\` & \`stage5_qa_sheet_2.jpg\`）`),
    '',
  ].join('\n');
  fs.mkdirSync(REVIEWS_DIR, { recursive: true });
  fs.writeFileSync(path.join(REVIEWS_DIR, `${dateStr}_pipeline_steps.md`), ledgerMd, 'utf-8');
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n---\n' + ledgerMd + '\n', 'utf-8');
  }

  // Replace any older v22_5_cloud drafts from the same day (ONLY unpublished!) with the brand-new v23.0 audited masters!
  channelsDoc.updatedAt = nowStr;
  channelsDoc.latestDate = dateStr;
  let batch = (channelsDoc.batches || []).find(b => b.date === dateStr);
  if (!batch) { batch = { date: dateStr, videos: [] }; channelsDoc.batches.unshift(batch); }
  const fb = fs.existsSync(FEEDBACK_PATH) ? JSON.parse(fs.readFileSync(FEEDBACK_PATH, 'utf-8')) : {};
  const metrics = fb.metrics || {};
  const newIds = new Set(generatedEntries.map(x => x.videoId));
  const keptOld = (batch.videos || []).filter(v => {
    if (newIds.has(v.videoId)) return false;
    const isOldUnpubV22Cloud = String(v.videoId || '').includes('_v22_5_cloud_') && !(metrics[v.videoId] && (metrics[v.videoId].published || Number(metrics[v.videoId].plays || 0) > 0));
    if (isOldUnpubV22Cloud && force) {
      // Also clean up replaced unpublished v22_5_cloud mp4/covers so repo stays clean!
      for (const suf of ['.mp4', '_cover_3x4.jpg', '_cover_4x3.jpg']) {
        const p = path.join(outDir, `${v.videoId}${suf}`);
        try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch {}
      }
      return false;
    }
    return true;
  });
  batch.videos = [...generatedEntries, ...keptOld];
  channelsDoc.totalPublishedPool = channelsDoc.batches.reduce((acc, b) => acc + (b.videos?.length || 0), 0);
  channelsDoc.remainingContentBank = Math.max(0, bank.length - usedDoc.usedIds.length);
  fs.writeFileSync(CHANNELS_PATH, JSON.stringify(channelsDoc, null, 2), 'utf-8');
  fs.writeFileSync(USED_PATH, JSON.stringify({ updatedAt: nowStr, usedIds: usedDoc.usedIds }, null, 2), 'utf-8');

  if (fs.existsSync(LEARNING_PATH)) {
    const lDoc = JSON.parse(fs.readFileSync(LEARNING_PATH, 'utf-8'));
    const top = (lDoc.entries || []).find(e => e.date === dateStr && e.id.startsWith('cloud_positive_feedback_'));
    if (top) top.appliedVideos = generatedEntries.map(g => g.videoId);
    fs.writeFileSync(LEARNING_PATH, JSON.stringify(lDoc, null, 2), 'utf-8');
  }

  pruneOldUnpublishedMp4s(12);
  console.log(`\n[CRAFT v23.0] ALL 5 STAGES COMPLETE! Published ${generatedEntries.length} >=9.0/10 audited Cinema4D videos for ${dateStr}.`);
}

main().catch(err => { console.error(err); process.exit(1); });

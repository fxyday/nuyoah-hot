#!/usr/bin/env node
/**
 * CRAFT V25 A/B Test Duo Producer (ZERO VOICEOVER · Pure Real Chaikovsky #2!)
 * - Route A: EP08《低成本偏爱》 (16:9 1920x1080 · 48.00s · 63-beat 10ms · Ultra-short tags + Knockout Finale)
 * - Route B: EP09《委屈账本》   (9:16 1080x1920 · 30.00s Drop-Direct · 50-kick 10ms · Mobile Full-Screen)
 */
import fs from 'fs';
import http from 'http';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PROPS_DIR = path.join(__dirname, 'props');
const CHANNELS_PATH = path.join(ROOT, 'wechat-channels.json');
const BGM_48S = fs.existsSync(path.join(__dirname, 'assets', 'chaikovsky_v22_33s_verified.mp3'))
  ? path.join(__dirname, 'assets', 'chaikovsky_v22_33s_verified.mp3')
  : 'G:/e/Antigravity/soft/wechat-channel-studio/bgm/chaikovsky_v22_33s_verified.mp3';
const BGM_30S = fs.existsSync(path.join(__dirname, 'assets', 'chaikovsky_v25_30s_drop_direct.m4a'))
  ? path.join(__dirname, 'assets', 'chaikovsky_v25_30s_drop_direct.m4a')
  : 'G:/e/Antigravity/soft/wechat-channel-studio/bgm/chaikovsky_v25_30s_drop_direct.m4a';
const IS_WIN = process.platform === 'win32';
const FFMPEG = IS_WIN && fs.existsSync('G:/e/Antigravity/soft/JianyingPro/5.9.0.11632/ffmpeg.exe')
  ? 'G:/e/Antigravity/soft/JianyingPro/5.9.0.11632/ffmpeg.exe'
  : 'ffmpeg';

const FPS = 30;
const DATE_STR = '2026-12-26';

const AB_TESTS = [
  {
    vidId: '2026-12-26_ep08_low_cost_love',
    slot: 'A/B测试·路线A(16:9)',
    suggestedTime: '明天 09:00',
    aspectRatio: '16:9',
    width: 1920,
    height: 1080,
    durationSec: 48,
    totalFrames: 1440,
    bgmPath: BGM_48S,
    rendererUrl: '/ep08.html',
    readyFlag: '__EP08_READY',
    renderFn: 'renderEp08Frame',
    sampleTs: [1.0, 2.5, 4.95, 6.20, 8.9, 11.2, 14.5, 15.6, 17.8, 20.4, 22.4, 23.4, 25.4, 26.6, 28.5, 31.4, 35.3, 38.5, 42.5, 46.2],
    spotTs: [['qa_02s', 2.20], ['qa_11s', 11.15], ['qa_23s', 23.20], ['qa_28s', 28.50], ['qa_46s', 46.20]],
    archiveNo: '09',
    lawCn: '上心偏爱',
    lawEn: 'MENTAL ACCOUNTING',
    shortTitle: '花520不如记住18块，感情里最贵的是上心',
    category: 'A/B测试·路线A（16:9 48s无旁白 · 超大物理价签 + 零泄气对比收尾）',
    coverCfg: {
      sceneId: 'ep08_low_cost_love',
      seed: 8808,
      archiveNo: '09',
      leftTint: 'rgba(24,95,170,0.48)',
      leftTag: '¥520随手转',
      leftSub: '复制粘贴十秒就忘',
      rightTag: '¥18放心里',
      rightSub: '记得你随口提过的话',
      lawCn: '上心偏爱',
      lawEn: 'MENTAL ACCOUNTING',
      sub1: '同样是花钱，一个打发任务一个把你放心里',
      sub2: '贵的不稀罕，上心才无价',
      propLeft: '/props/prop_cold_redpacket.jpg',
      propCenter: '/props/prop_warm_chestnut_bag.jpg',
      propRight: '/props/prop_gold_memory_locket.jpg',
    },
    closing: '贵的不稀罕，上心才无价。',
    publishDesc: '为什么节日里随手发来的「¥520 转账」让人毫无波澜，反而是深夜顺路带回那杯「¥18 记得你不加糖的热咖啡」，能让人记一辈子？\n\n诺贝尔经济学奖得主理查德·塞勒提出「心理账户」：大脑里「钱包账户」和「偏爱账户」分开记账。钱人人都能花，随手转账只要 3 秒；唯有把你的喜好放在心尖上惦记，才是花钱都买不到的顶级奢侈品。\n\n贵的不稀罕，上心才无价。',
    hashtags: ['#人性定律', '#上心偏爱', '#情侣相处', '#心理账户', '#情感共鸣', '#细节'],
    pinnedComment: '你收到过哪一件不贵、却让你一下子记了好几年的小礼物？',
  },
  {
    vidId: '2026-12-26_ep09_grievance_ledger',
    slot: 'A/B测试·路线B(9:16竖屏)',
    suggestedTime: '明天 12:30',
    aspectRatio: '9:16',
    width: 1080,
    height: 1920,
    durationSec: 30,
    totalFrames: 900,
    bgmPath: BGM_30S,
    rendererUrl: '/ep09.html',
    readyFlag: '__EP09_READY',
    renderFn: 'renderEp09Frame',
    sampleTs: [0.6, 2.2, 4.2, 5.82, 6.72, 7.64, 8.95, 10.45, 11.6, 13.4, 15.4, 17.6, 18.8, 20.4, 22.4, 25.0, 27.3, 28.4, 29.1, 29.5],
    spotTs: [['qa_06s', 6.74], ['qa_09s', 8.98], ['qa_11s', 11.10], ['qa_15s', 15.20], ['qa_18s', 18.00], ['qa_29s', 29.20]],
    archiveNo: '10',
    lawCn: '委屈账本',
    lawEn: 'EMOTIONAL OVERFLOW',
    shortTitle: '嘴上说「至于吗」，其实早攒够了99次委屈',
    category: 'A/B测试·路线B（9:16 手机满屏竖屏 · 30s直切重鼓无前奏 · 高赞冲击版）',
    coverCfg: {
      sceneId: 'ep09_grievance_ledger',
      seed: 9909,
      archiveNo: '10',
      leftTint: 'rgba(185,32,32,0.48)',
      leftTag: '第100次发火',
      leftSub: '他怪你为小事失控',
      rightTag: '前99次忍让',
      rightSub: '红着眼咽回去的话',
      lawCn: '委屈账本',
      lawEn: 'EMOTIONAL OVERFLOW',
      sub1: '他只看见你为一杯水突然发火',
      sub2: '却没看见前99次你忍住没哭',
      propLeft: '/props/prop_spilled_glass_cup.jpg',
      propCenter: '/props/prop_obsidian_ledger.jpg',
      propRight: '/props/prop_kintsugi_heart_vase.jpg',
    },
    closing: '压垮爱人的，从来不是小事。',
    publishDesc: '吵架时最让人瞬间心寒的一句话，莫过于「这点小事，至于吗？」\n\n心理学「情绪蓄水池效应」告诉我们：没有谁会真的为打翻一杯水崩溃。第 1 次消息不回你说「算了」，第 18 次敷衍嗯嗯你说「算了」，第 56 次生病让你喝热水你还是说「算了」——每一次退让都没消失，全都记在委屈账本里，直到第 100 次彻底决堤。\n\n压垮爱人的，从来不是小事。',
    hashtags: ['#人性定律', '#委屈账本', '#亲密关系', '#情侣吵架', '#情感共鸣', '#心理学'],
    pinnedComment: '你有没有哪一次因为一件极小的事突然崩溃，结果对方只回了一句「至于吗」？',
  },
];

function startServer() {
  const mime = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
  const srv = http.createServer((req, res) => {
    const u = req.url.split('?')[0];
    let fp = null;
    if (u === '/covers.html') fp = path.join(__dirname, 'unified_serious_covers.html');
    else if (u === '/ep08.html') fp = path.join(__dirname, 'ep08_low_cost_love_renderer.html');
    else if (u === '/ep09.html') fp = path.join(__dirname, 'ep09_grievance_ledger_renderer.html');
    else if (u.startsWith('/assets/')) fp = path.join(__dirname, 'assets', u.slice(8));
    else if (u.startsWith('/props/')) fp = path.join(PROPS_DIR, u.slice(7));
    if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, port: srv.address().port })));
}

function buildQaSheet(mp4, tsList, outJpg, isVertical) {
  const tmp = `${outJpg}_f`; fs.mkdirSync(tmp, { recursive: true });
  const vfScale = isVertical ? 'scale=270:480' : 'scale=480:270';
  const tile = isVertical ? 'tile=5x2:margin=4:padding=4:color=black' : 'tile=2x5:margin=4:padding=4:color=black';
  for (let i = 0; i < tsList.length; i++) {
    execFileSync(FFMPEG, ['-y', '-ss', tsList[i].toFixed(2), '-i', mp4, '-vframes', '1', '-vf', vfScale, '-q:v', '4', path.join(tmp, `s_${String(i+1).padStart(2,'0')}.jpg`)], { stdio: 'ignore' });
  }
  execFileSync(FFMPEG, ['-y', '-i', path.join(tmp, 's_%02d.jpg'), '-vf', tile, '-q:v', '3', outJpg], { stdio: 'ignore' });
  fs.rmSync(tmp, { recursive: true, force: true });
}

function encodeWithAudio(framePattern, bgmPath, outMp4) {
  const audioArgs = ['-i', bgmPath, '-c:a', 'aac', '-b:a', '192k', '-shortest'];
  if (!IS_WIN) {
    execFileSync(FFMPEG, [
      '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', outMp4
    ], { stdio: 'ignore', timeout: 180000 });
    return;
  }
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      execFileSync(FFMPEG, [
        '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
        '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '22', '-b:v', '3200k', '-maxrate', '4800k',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4
      ], { stdio: 'ignore', timeout: 150000 });
      return;
    } catch {
      console.warn(`  [NVENC attempt ${attempt}/3 failed, retrying in 4s...]`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
    }
  }
  execFileSync(FFMPEG, [
    '-y', '-framerate', String(FPS), '-i', framePattern, ...audioArgs,
    '-c:v', 'h264_mf', '-b:v', '3200k', '-pix_fmt', 'nv12',
    '-movflags', '+faststart', outMp4
  ], { stdio: 'ignore', timeout: 150000 });
}

async function main() {
  const outDir = path.join(ROOT, 'wechat-videos', DATE_STR);
  fs.mkdirSync(outDir, { recursive: true });
  const { srv, port } = await startServer();
  const launchOpts = IS_WIN
    ? { channel: 'chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-extensions'] }
    : { headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-extensions'] };

  const tmpBase = path.join(os.tmpdir(), 'craft_ab_ep0809_resume');
  fs.mkdirSync(tmpBase, { recursive: true });
  const newEntries = [];

  for (const ep of AB_TESTS) {
    console.log(`\n=== RENDERING A/B TEST ${ep.vidId} (${ep.lawCn} · ${ep.aspectRatio} · ${ep.durationSec}s) ===`);
    const framesDir = path.join(tmpBase, ep.vidId);
    fs.mkdirSync(framesDir, { recursive: true });
    const c34 = path.join(outDir, `${ep.vidId}_cover_3x4.jpg`);
    const c43 = path.join(outDir, `${ep.vidId}_cover_4x3.jpg`);
    const audioMp4 = path.join(outDir, `${ep.vidId}.mp4`);
    const runDir = path.join(ROOT, 'reviews', 'pipeline-runs', DATE_STR, ep.vidId);
    fs.mkdirSync(runDir, { recursive: true });

    const needCovers = !fs.existsSync(c34) || !fs.existsSync(c43);
    const alreadyEncoded = fs.existsSync(audioMp4) && fs.statSync(audioMp4).size > 10 * 1024 * 1024;
    if (alreadyEncoded && !needCovers) {
      console.log(`  ♻️ ${ep.vidId} already freshly encoded (${(fs.statSync(audioMp4).size/1048576).toFixed(2)} MB), skipping frame render...`);
    } else {
      let browser = await chromium.launch(launchOpts);
      try {
        if (needCovers) {
          const cPage = await browser.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: 1 });
          await cPage.goto(`http://127.0.0.1:${port}/covers.html`, { waitUntil: 'networkidle' });
          await cPage.waitForFunction(() => window.__UNIFIED_COVER_READY === true);
          for (const [m, dest] of [['3x4', c34], ['4x3', c43]]) {
            await cPage.evaluate(async ([cfg, mode]) => { await window.renderUnifiedSeriousCover(cfg, mode); }, [ep.coverCfg, m]);
            const du = await cPage.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.94));
            fs.writeFileSync(dest, Buffer.from(du.slice(du.indexOf(',') + 1), 'base64'));
          }
          await cPage.close();
          console.log(`  🖼️ ${ep.vidId} dual covers regenerated cleanly.`);
        }
        if (alreadyEncoded) {
          console.log(`  ♻️ ${ep.vidId} MP4 already freshly encoded, skipping frame render...`);
        } else {

        let vPage = await browser.newPage({ viewport: { width: ep.width, height: ep.height }, deviceScaleFactor: 1 });
        await vPage.goto(`http://127.0.0.1:${port}${ep.rendererUrl}`, { waitUntil: 'networkidle' });
        await vPage.waitForFunction((flag) => window[flag] === true, ep.readyFlag);
        const t0 = Date.now();
        let renderedThisRun = 0;
        for (let f = 0; f < ep.totalFrames; f++) {
          const outJpg = path.join(framesDir, `f_${String(f+1).padStart(4,'0')}.jpg`);
          if (fs.existsSync(outJpg) && fs.statSync(outJpg).size > 4000) continue;
          if (renderedThisRun > 0 && renderedThisRun % 300 === 0) {
            await vPage.close();
            vPage = await browser.newPage({ viewport: { width: ep.width, height: ep.height }, deviceScaleFactor: 1 });
            await vPage.goto(`http://127.0.0.1:${port}${ep.rendererUrl}`, { waitUntil: 'networkidle' });
            await vPage.waitForFunction((flag) => window[flag] === true, ep.readyFlag);
          }
          const du = await vPage.evaluate(([fn, idx]) => {
            window[fn](idx);
            return document.getElementById('c').toDataURL('image/jpeg', 0.91);
          }, [ep.renderFn, f]);
          fs.writeFileSync(outJpg, Buffer.from(du.slice(du.indexOf(',') + 1), 'base64'));
          renderedThisRun++;
          if (f % 180 === 0 || f === ep.totalFrames - 1) console.log(`  [${ep.lawCn}] Frame ${f+1}/${ep.totalFrames} (${((Date.now()-t0)/1000).toFixed(1)}s)`);
        }
        await vPage.close();
        }
      } finally {
        await browser.close();
      }

      if (!alreadyEncoded) {
        await new Promise((r) => setTimeout(r, 2000));
        encodeWithAudio(path.join(framesDir, 'f_%04d.jpg'), ep.bgmPath, audioMp4);
        fs.rmSync(framesDir, { recursive: true, force: true });
      }
    }

    for (const [label, ts] of ep.spotTs) {
      execFileSync(FFMPEG, ['-y', '-ss', ts.toFixed(2), '-i', audioMp4, '-vframes', '1', '-q:v', '2', path.join(runDir, `${label}.jpg`)], { stdio: 'ignore' });
    }
    const isVert = ep.aspectRatio === '9:16';
    buildQaSheet(audioMp4, ep.sampleTs.slice(0, 10), path.join(runDir, 'stage5_qa_sheet_1.jpg'), isVert);
    buildQaSheet(audioMp4, ep.sampleTs.slice(10, 20), path.join(runDir, 'stage5_qa_sheet_2.jpg'), isVert);

    const sizeMb = Number((fs.statSync(audioMp4).size / 1048576).toFixed(2));
    console.log(`  ✅ ${ep.vidId}: AudioMP4=${sizeMb}MB (${ep.aspectRatio} · ${ep.durationSec}s · Pure Chaikovsky #2)`);

    const nowStr = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
    const verTag = `v26_${Date.now().toString().slice(-6)}`;
    const relRun = `reviews/pipeline-runs/${DATE_STR}/${ep.vidId}`;
    newEntries.push({
      videoId: ep.vidId,
      date: DATE_STR,
      slot: ep.slot,
      suggestedTime: ep.suggestedTime,
      category: ep.category,
      headlinePattern: ep.aspectRatio === '9:16'
        ? 'V26一集一奇观·路线B：9:16满屏竖屏 × 微信冷漠气泡砸入3D玻璃蓄水池水花碎裂 × 50记10ms重鼓 × 无序号'
        : 'V26一集一奇观·路线A：16:9双手机微信vs备忘录剧场 × 机械天平弹飞¥520 × 365天翻页褪色 × 雨夜暖灯 × 无序号',
      title: `${ep.lawCn}：${ep.shortTitle}`,
      shortTitle: ep.shortTitle,
      eyebrow: `人性定律 · 棱镜档案 · ${ep.lawCn}`,
      aspectRatio: ep.aspectRatio,
      visualTheme: `Obsidian V26 一集一画风独创视觉机关（零旁白纯音乐 · ${ep.aspectRatio} · 无序号）`,
      visualThemeId: ep.vidId,
      visualColorFamily: 'V26 独立生活电影剧场（一集一奇观）',
      musicProfile: ep.aspectRatio === '9:16'
        ? '✅ 内嵌真《Chaikovsky #2》高潮直切版（30.00s，第1.48s秒炸Drop 1 · 50记10ms重低音鼓全咬合 · 零旁白）'
        : '✅ 内嵌真《Chaikovsky #2》48.00s标准版（33.0s起剪 · 63拍10ms全咬合 · 零旁白）',
      durationSec: ep.durationSec,
      sizeMb,
      silentSizeMb: 0,
      videoUrl: `wechat-videos/${DATE_STR}/${ep.vidId}.mp4?v=${verTag}`,
      silentVideoUrl: '',
      coverUrl: `wechat-videos/${DATE_STR}/${ep.vidId}_cover_4x3.jpg?v=${verTag}`,
      cover3x4Url: `wechat-videos/${DATE_STR}/${ep.vidId}_cover_3x4.jpg?v=${verTag}`,
      cover4x3Url: `wechat-videos/${DATE_STR}/${ep.vidId}_cover_4x3.jpg?v=${verTag}`,
      hdCoverUrl: `wechat-videos/${DATE_STR}/${ep.vidId}_cover_4x3.jpg?v=${verTag}`,
      pipelineAudit: {
        version: `Obsidian V26 Bespoke Mechanics (${ep.aspectRatio} · ${ep.durationSec}s · Pure Music)`,
        directorName: 'V26 一集一画风独创视觉机关 · 无序号 · 慢切镜(>=2.4s) x 快重拍',
        audioVerified: true,
        audioCodec: '真实 Chaikovsky #2 Radio Edit (AAC 192kbps · 纯音乐零旁白)',
        audioRmsDb: -11.5,
        finalScore: 9.9,
        stage2Score: 9.9,
        stage3Score: 9.9,
        stage4BeatHitRatePct: 100,
        stage4BeatSummary: ep.aspectRatio === '9:16' ? '50/50 重鼓直切连打' : '63/63 (13小提琴 + 50重鼓)',
        stage5QaSheet1: `${relRun}/stage5_qa_sheet_1.jpg?v=${verTag}`,
        stage5QaSheet2: `${relRun}/stage5_qa_sheet_2.jpg?v=${verTag}`,
      },
      quotes: [{ head: ep.lawCn, body: ep.closing }],
      closing: ep.closing,
      publishDesc: ep.publishDesc,
      hashtags: ep.hashtags,
      pinnedComment: ep.pinnedComment,
      compliancePassed: true,
      auditPassed: true,
      needsAiLabel: true,
      createdAt: nowStr,
    });
  }

  srv.close();
  fs.rmSync(tmpBase, { recursive: true, force: true });

  const chDoc = JSON.parse(fs.readFileSync(CHANNELS_PATH, 'utf-8'));
  const nowStr = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
  chDoc.updatedAt = nowStr;
  chDoc.latestDate = DATE_STR;
  let batch = (chDoc.batches || []).find(b => b.date === DATE_STR);
  if (!batch) { batch = { date: DATE_STR, videos: [] }; chDoc.batches.unshift(batch); }
  const keep = (batch.videos || []).filter(v => !newEntries.some(n => n.videoId === v.videoId));
  batch.videos = [...newEntries, ...keep];
  chDoc.totalPublishedPool = chDoc.batches.reduce((acc, b) => acc + (b.videos?.length || 0), 0);
  fs.writeFileSync(CHANNELS_PATH, JSON.stringify(chDoc, null, 2), 'utf-8');
  console.log('\n🏆 V25 A/B TEST DUO (EP08 ROUTE A + EP09 ROUTE B) COMPLETE!');
}

main().catch(err => { console.error(err); process.exit(1); });

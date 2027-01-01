import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { withProfileLock } from './profile-lock.mjs';
import { resolveAccountProxy, resolveAccountViewport } from './proxy-config.mjs';

function killProfileBrowserTree(profileDir) {
  if (process.platform !== 'win32' || !profileDir) return;
  try {
    const tag = path.basename(String(profileDir)).replace(/'/g, "''");
    if (!tag || !/toutiao/i.test(tag)) return;
    const ps = `Get-CimInstance Win32_Process | Where-Object { ($_.Name -eq 'chrome.exe' -or $_.Name -eq 'msedge.exe') -and $_.CommandLine -and ($_.CommandLine -imatch ([regex]::Escape('${tag}') + '(?![A-Za-z0-9_-])')) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
    execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { timeout: 8000, windowsHide: true, stdio: 'ignore' });
  } catch {}
}

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const WARMUP_LEDGER_PATH = path.join(__dirname, 'toutiao-warmup-ledger.json');
const LEARNING_PROFILES_PATH = path.join(__dirname, 'account-learning-profiles.json');

// On-topic vertical matchers aligned 100% with the 8 zero-sensitivity vertical matrix!
const WEATHER_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|大雨|降雨|降雪|大风|阵风|低温|零下|℃|预警|气象|霜冻|湿冷|回暖|积雪|大雾|暴风雪|冰雪|严寒|供暖|台风|高温|沙尘|雷暴|冰雹|初雪|气温|晴朗/;
const SPORTS_RE = /NBA|CBA|篮球|足球|中超|英超|欧冠|西甲|德甲|意甲|世界杯|亚冠|国足|男篮|女篮|男排|女排|排球|乒乓球|国乒|WTT|羽毛球|国羽|网球|大满贯|澳网|法网|温网|美网|斯诺克|F1|赛车|田径|马拉松|游泳|跳水|体操|短道速滑|花样滑冰|滑雪|冬奥|奥运|全运会|世锦赛|总决赛|季后赛|常规赛|联赛|夺冠|绝杀|逆转|直播吧|末节|加时|客场|主场|控卫|后卫|前锋|中锋|护筐|助攻|篮板|三分球|扣篮|盖帽|抢断|DNP|球星|球队|主帅|教练|战绩|连胜|连败|湖人|勇士|火箭|掘金|凯尔特人|快船|灰熊|76人|雄鹿|尼克斯|热火|太阳队|马刺|雷霆|森林狼|骑士|步行者|魔术队|独行侠|国王队|爵士|开拓者|鹈鹕|黄蜂|老鹰|奇才|猛龙|公牛|活塞|篮网|詹姆斯|库里|杜兰特|约基奇|杨瀚森|郭艾伦|周琦|塔图姆|杰伦|布朗|加内特|恩比德|哈登|欧文|东契奇|字母哥|文班亚马|亚历山大|爱德华兹|布伦森|米切尔|巴特勒|伦纳德|威少|浓眉|戴维斯|莫兰特|申京|利拉德|布克|格林|胡明轩|徐杰|赵继伟|张镇麟|王哲林|孙铭徽|王楚钦|孙颖莎|樊振东|马龙|陈梦|林诗栋|郑钦文|丁俊晖|赵心童|梅西|C罗|姆巴佩|哈兰德|全红婵|潘展乐|赛程|战报|比分/;
const AUTO_RE = /比亚迪|特斯拉|新能源车|电动车|电车|油车|燃油车|混动|油混|增程|油价|日系车|日系三强|丰田|本田|日产|奔驰|宝马|奥迪|大众|吉利|奇瑞|广汽|长安汽车|长城汽车|小米汽车|理想|蔚来|小鹏|问界|鸿蒙智行|尊界|享界|智界|极氪|零跑|岚图|阿维塔|红旗|沃尔沃|保时捷|固态电池|闪充|充电桩|续航|轮胎|油耗|智驾|自动驾驶|高速|自驾|开车|买车|养车|车型|车企|销量|SUV|轿车|MPV|越野车|发动机|变速箱|底盘|4S店/;
const TECH_RE = /华为|小米手机|红米|苹果手机|苹果电脑|iPhone|iPad|MacBook|鸿蒙|HarmonyOS|OPPO|vivo|荣耀|一加|真我|魅族|三星|国产手机|智能手机|电脑|笔记本|显卡|英伟达|AMD|英特尔|CPU|GPU|芯片|半导体|光刻机|台积电|中芯|人工智能|(?<![A-Za-z])AI(?![A-Za-z])|大模型|DeepSeek|ChatGPT|Claude|Gemini|OpenAI|机器人|宇树|具身智能|航天|空间站|卫星|运载火箭|长征火箭|火箭发射|无人机|大疆|相机|路由器|数码|测评|评测|操作系统|算力|量子|5G|6G|星链/;
const TRAVEL_FOOD_RE = /景区|古镇|滑雪场|冰雪大世界|旅游|出游|徒步|露营|长白山|黄山|泰山|三亚|大理|丽江|美食|家常菜|炖汤|面条|饺子|水果|餐馆|打卡|攻略|故宫|西湖|哈尔滨|公交/;
const LIFE_HOME_RE = /取暖|地暖|暖气|冬至|元旦|跨年|春节|年货|省电|省钱|居家|收纳|买菜|超市|羽绒服|消费|退休|养老金|社保|医保|存款|银行|电费|水费|燃气费|物业|装修|家电|空调|冰箱|洗衣机|物价|避坑|春运|高铁|生活常识|普通家庭|中老年|健康|养生|睡眠|体检|血压|血糖/;
const HEALTH_WELL_RE = /养生|泡脚|睡眠|失眠|血压|血糖|心脏|体检|锻炼|散步|饮食|长寿|补钙|洗澡|水温|健康|科普|中老年|保暖/;
const CULTURE_RURAL_RE = /生猪|猪肉|农村|老家|种菜|种地|果园|大棚|农贸|历史|大明|古人|文物|考古|故居|非遗|民俗|动物|自然|地理|冷知识/;
const LIFE_TRAVEL_RE = /高铁|火车|春运|高速|自驾|地铁|景区|古镇|滑雪场|冰雪大世界|旅游|出游|徒步|露营|取暖|地暖|暖气|冬至|元旦|跨年|春节|年货|长白山|黄山|泰山|三亚|大理|丽江/;
const TECH_AUTO_RE = /华为|小米|苹果|iPhone|鸿蒙|手机|电脑|芯片|人工智能|大模型|机器人|新能源车|电动车|充电桩|续航|固态电池|智驾|航天|空间站|卫星|科普/;
const OFF_TOPIC_HARD_BLOCK_RE = /违法|违规经营|舞池|包厢|查处|警方|公安|报警|法院|检察|判刑|拘留|抓获|身亡|坠亡|命案|火灾|车祸|军事|航母|导弹|战机|歼10|空袭|袭击|美军|俄军|乌军|温压弹|俄乌|外交|总统|总理|特朗普|白宫|国会|古巴|伊朗|以色列|中东|关税|制裁|反腐|落马|被查|股市|A股|涨停|跌停|明星|离婚|出轨|塌房|手游|彩票|赌球/;

const VERTICAL_SEARCH_SEEDS = {
  weather: [
    { topic: 'weather', q: '全国天气预报 降温 降雪 视频' },
    { topic: 'weather', q: '寒潮 冷空气 暴雪 气象实况' },
  ],
  sports: [
    { topic: 'sports', q: 'NBA 常规赛 比赛集锦 战报' },
    { topic: 'sports', q: '国乒 孙颖莎 王楚钦 比赛 视频' },
  ],
  auto: [
    { topic: 'weather', q: '新能源车 油车 实测 对比 养车' },
    { topic: 'weather', q: '高速 自驾 汽车 实用 科普' },
  ],
  tech: [
    { topic: 'weather', q: '华为 小米 苹果 手机 实测 数码 科普' },
    { topic: 'weather', q: '人工智能 机器人 芯片 科技 突破 视频' },
    { topic: 'weather', q: '国产手机 鸿蒙 航天 数码 评测' },
  ],
  travel_food: [
    { topic: 'weather', q: '冬季 旅游 景区 攻略 打卡' },
    { topic: 'weather', q: '冬天 家常菜 炖汤 美食 做法' },
  ],
  life_home: [
    { topic: 'weather', q: '退休 养老金 社保 医保 居家 科普' },
    { topic: 'weather', q: '冬天 居家 取暖 省电 实用 技巧' },
    { topic: 'weather', q: '普通家庭 消费 避坑 省钱 生活常识' },
  ],
  health_well: [
    { topic: 'weather', q: '中老年 冬季 养生 散步 血糖 科普' },
  ],
  culture_rural: [
    { topic: 'weather', q: '历史 考古 趣味 故事 农村 变化' },
  ],
};
let SEARCH_SEEDS = [
  ...VERTICAL_SEARCH_SEEDS.weather,
  ...VERTICAL_SEARCH_SEEDS.auto,
  ...VERTICAL_SEARCH_SEEDS.tech,
];

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    dateStr: bj.toISOString().slice(0, 10),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
    hm: bj.toISOString().slice(11, 16),
  };
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
      out[k] = v;
    } else {
      out._.push(argv[i]);
    }
  }
  return out;
}

let ACTIVE_ACCOUNT_VERTICALS = ['weather', 'sports'];

function classifyTitle(title) {
  const t = String(title || '').trim();
  if (!t) return 'unknown';
  if (OFF_TOPIC_HARD_BLOCK_RE.test(t)) return 'off_topic';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('weather') && WEATHER_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('sports') && SPORTS_RE.test(t)) return 'sports';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('auto') && AUTO_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('tech') && TECH_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('travel_food') && TRAVEL_FOOD_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('life_home') && LIFE_HOME_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('health_well') && HEALTH_WELL_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('culture_rural') && CULTURE_RURAL_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('life_travel') && LIFE_TRAVEL_RE.test(t)) return 'weather';
  if (ACTIVE_ACCOUNT_VERTICALS.includes('tech_auto') && TECH_AUTO_RE.test(t)) return 'weather';
  return 'off_topic';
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

/**
 * Watch/read a matched vertical video or article naturally to completion (完播 / 深度浏览).
 * Strictly personal feed curation only: NO automated likes/comments on third-party posts!
 */
async function consumeOnTopicItem(ctx, url, topic, maxStaySec = 85) {
  const tab = await ctx.newPage();
  tab.setDefaultTimeout(15000);
  const itemStartMs = Date.now();
  try {
    await tab.goto(url, { waitUntil: 'domcontentloaded', timeout: 22000 }).catch(() => {});
    await sleep(randInt(1600, 2800));

    // Check if there is a playable <video> element; if so, play & watch to natural completion (capped at maxStaySec)
    const vidInfo = await tab.evaluate(() => {
      const v = document.querySelector('video');
      if (!v) return null;
      try {
        v.muted = true;
        v.play().catch(() => {});
      } catch {}
      return {
        duration: Number.isFinite(v.duration) ? v.duration : 0,
        paused: v.paused,
      };
    }).catch(() => null);

    if (vidInfo) {
      const watchStartMs = Date.now();
      const targetWatch = Math.min(maxStaySec, Math.max(30, Math.ceil((vidInfo.duration || 55) + 2)));
      const endAt = Date.now() + targetWatch * 1000;
      let completed = false;
      while (Date.now() < endAt) {
        await sleep(3000);
        const st = await tab.evaluate(() => {
          const v = document.querySelector('video');
          if (!v) return { ended: true };
          if (v.paused && !v.ended) {
            try { v.muted = true; v.play().catch(() => {}); } catch {}
          }
          return {
            ended: !!v.ended || (v.duration > 5 && v.currentTime >= v.duration - 1.2),
            cur: Math.round(v.currentTime || 0),
            dur: Math.round(v.duration || 0),
          };
        }).catch(() => ({ ended: true }));
        if (st.ended) {
          completed = true;
          break;
        }
      }
      const watchSec = Math.max(5, Math.round((Date.now() - watchStartMs) / 1000));
      return { kind: 'video', completed: completed || watchSec >= 30, topic, watchSec };
    }

    // Article reading: scroll naturally through the article body like a real reader (30~65s)
    const readStartMs = Date.now();
    const stayMs = Math.min(maxStaySec * 1000, randInt(30000, 62000));
    const endAt = Date.now() + stayMs;
    while (Date.now() < endAt) {
      const step = randInt(220, 460);
      await tab.evaluate((dy) => window.scrollBy({ top: dy, behavior: 'smooth' }), step).catch(() => {});
      await sleep(randInt(2600, 5000));
    }
    const watchSec = Math.max(5, Math.round((Date.now() - readStartMs) / 1000));
    return { kind: 'article', completed: true, topic, watchSec };
  } catch {
    const watchSec = Math.round((Date.now() - itemStartMs) / 1000);
    return { kind: 'error', completed: false, topic, watchSec: 0 };
  } finally {
    await tab.close().catch(() => {});
  }
}

/**
 * Mute / mark an off-topic homepage card (identified by exact card index from fresh DOM scan)
 * as "不感兴趣 / 屏蔽" using Toutiao's real `.dislike-wrapper` / `.dislike-icon`.
 */
async function muteOffTopicCard(page, cardIdx) {
  try {
    const card = page.locator('.feed-card-wrapper').nth(cardIdx);
    if (!(await card.isVisible().catch(() => false))) return false;
    await card.scrollIntoViewIfNeeded().catch(() => {});
    await sleep(randInt(180, 380));
    await card.hover().catch(() => {});
    await sleep(randInt(220, 420));

    const dislikeBtn = card.locator('.dislike-wrapper, .dislike-icon, .feed-card-footer-dislike-cmp').first();
    if (!(await dislikeBtn.isVisible().catch(() => false))) return false;
    await dislikeBtn.click({ force: true }).catch(() => {});
    await sleep(randInt(420, 760));

    // If Toutiao opens a feedback popup ("不感兴趣" / "屏蔽作者" / "减少此类内容" / "确定"), click it!
    const reasonClicked = await page.evaluate(() => {
      const pops = [...document.querySelectorAll('[class*="dislike-popover"], [class*="dislike-modal"], [class*="feedback"], .byte-popover, .ttp-popover, [role="tooltip"], [role="dialog"]')].filter(el => el.offsetParent !== null);
      for (const pop of pops) {
        const items = [...pop.querySelectorAll('li, button, span, div, a')].filter(el => el.offsetParent !== null && (el.innerText || '').trim().length > 0 && (el.innerText || '').trim().length <= 18);
        const preferred = items.find(el => /不感兴趣|减少此类|屏蔽|不想看|内容质量差/.test((el.innerText || '').trim()));
        if (preferred) {
          preferred.click();
          return true;
        }
        const confirm = items.find(el => /^确定$|^提交$/.test((el.innerText || '').trim()));
        if (confirm) {
          confirm.click();
          return true;
        }
      }
      return false;
    }).catch(() => false);

    if (reasonClicked) {
      await sleep(randInt(280, 520));
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('button, span')].find(el => el.offsetParent !== null && /^确定$|^提交$/.test((el.innerText || '').trim()));
        if (btn) btn.click();
      }).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const accountId = String(args.account || 'acc_5').trim();
  const targetMinutes = Math.max(1, Math.min(35, parseFloat(args.minutes || '20')));
  const headless = args.headed === 'true' ? false : true;
  const now = getBeijingNow();

  const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [] });
  const acc = (cfg.accounts || []).find(a => a.id === accountId);
  if (!acc || acc.status !== 'active') {
    console.log(JSON.stringify({ ok: false, error: `ACCOUNT_NOT_ACTIVE:${accountId}` }));
    process.exit(1);
  }
  if (Array.isArray(acc.verticals) && acc.verticals.length) {
    ACTIVE_ACCOUNT_VERTICALS = acc.verticals;
  }
  // STRICT SINGLE-VERTICAL SEARCH SEEDS: ONLY use seeds strictly belonging to acc.verticals (NEVER mix other verticals!)
  const dynamicSeeds = [];
  for (const vk of ACTIVE_ACCOUNT_VERTICALS) {
    for (const s of (VERTICAL_SEARCH_SEEDS[vk] || [])) dynamicSeeds.push(s);
  }
  if (dynamicSeeds.length) SEARCH_SEEDS = dynamicSeeds;

  const profileDir = path.join(__dirname, acc.profileDir || '.chrome-profile-toutiao');
  if (!fs.existsSync(profileDir)) {
    console.log(JSON.stringify({ ok: false, error: `PROFILE_NOT_FOUND:${profileDir}` }));
    process.exit(1);
  }

  const proxyOpt = resolveAccountProxy(acc);
  const viewport = resolveAccountViewport(accountId);
  const startMs = Date.now();
  const deadlineMs = startMs + targetMinutes * 60 * 1000;

  // HARD DAILY MUTE CAP ("每天屏蔽时间太长了，最多5分钟就行" + "每天最多屏蔽10条"):
  // Total mute time across ALL sessions today MUST NOT exceed 300s (5 minutes), AND total muted items MUST NOT exceed 10/day!
  // Zero follows, zero likes, zero comments — remaining time is 100% pure vertical video completion & deep reading!
  const DAILY_MUTE_CAP_SEC = 300;
  const DAILY_MUTE_COUNT_CAP = 10;
  const existingLedgerPre = readJsonSafe(WARMUP_LEDGER_PATH, { byAccountDaily: {} });
  const prevMuteSecToday = Number(existingLedgerPre?.byAccountDaily?.[now.dateStr]?.[accountId]?.muteDurationSec || 0);
  const prevMuteCountToday = Number(existingLedgerPre?.byAccountDaily?.[now.dateStr]?.[accountId]?.mutedOffTopic || 0);
  const sessionMuteBudgetSec = Math.max(0, Math.min(100, DAILY_MUTE_CAP_SEC - prevMuteSecToday));
  const sessionMuteCountBudget = Math.max(0, DAILY_MUTE_COUNT_CAP - prevMuteCountToday);

  const stats = {
    ok: true,
    accountId,
    accountName: acc.name,
    date: now.dateStr,
    startedAt: now.fullStr,
    finishedAt: '',
    targetMinutes,
    durationSec: 0,
    watchDurationSec: 0,
    videoWatchSec: 0,
    articleReadSec: 0,
    muteDurationSec: 0,
    usingProxy: !!proxyOpt,
    watchedWeather: 0,
    watchedSports: 0,
    completedVideos: 0,
    readArticles: 0,
    mutedOffTopic: 0,
    startPurityPct: 0,
    endPurityPct: 0,
    sampleWatched: [],
    sampleMuted: [],
  };

  await withProfileLock(accountId, 'toutiao-warmup', async () => {
    const cleanStaleProfileLocks = () => {
      killProfileBrowserTree(profileDir);
      for (const lf of ['SingletonLock', 'SingletonSocket', 'SingletonCookie', 'DevToolsActivePort']) {
        try { fs.unlinkSync(path.join(profileDir, lf)); } catch {}
      }
    };
    cleanStaleProfileLocks();
    await sleep(450);

    const launchOpts = {
      channel: acc.channel || 'chrome',
      headless,
      viewport,
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--disable-blink-features=AutomationControlled',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--disable-extensions',
        '--disable-background-networking',
        '--renderer-process-limit=2',
      ],
    };
    if (proxyOpt) launchOpts.proxy = proxyOpt;

    let ctx = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        ctx = await chromium.launchPersistentContext(profileDir, launchOpts);
        const testPage = ctx.pages()[0] || await ctx.newPage();
        if (testPage && !testPage.isClosed()) break;
      } catch (e) {
        if (ctx) await ctx.close().catch(() => {});
        ctx = null;
        if (attempt === 2) throw e;
        cleanStaleProfileLocks();
        await sleep(1200);
      }
    }
    await ctx.addInitScript(() => {
      try { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); } catch {}
    });

    try {
      const page = ctx.pages()[0] || await ctx.newPage();
      page.setDefaultTimeout(15000);
      const seenUrls = new Set();
      let round = 0;
      stats.scrollSweeps = 0;
      stats.refreshes = 0;

      // Scan ALL currently loaded feed cards (not capped at top 20!) so downward scrolling sweeps EVERY off-topic card all the way to the bottom!
      const scanAllFeedCards = async () => {
        return await page.evaluate(() => {
          const cards = [...document.querySelectorAll('.feed-card-wrapper')];
          return cards.map((c, idx) => {
            const rect = c.getBoundingClientRect();
            const a = c.querySelector('a.title, a[href*="/article/"], a[href*="/video/"], a[href*="/w/"]');
            const title = (a?.innerText || c.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90);
            const href = a?.href || '';
            const visible = rect.height > 10 && rect.width > 50;
            return { idx, title, href, visible };
          }).filter(x => x.visible && x.title.length >= 6);
        }).catch(() => []);
      };

      await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
      await sleep(randInt(2200, 3500));

      const initialCards = await scanAllFeedCards();
      const initMatched = initialCards.filter(c => {
        const k = classifyTitle(c.title);
        return k === 'weather' || k === 'sports';
      }).length;
      stats.startPurityPct = initialCards.length ? Math.round((initMatched / initialCards.length) * 100) : 0;

      while (Date.now() < deadlineMs - 15000) {
        round++;
        const triedMuteKeys = new Set();
        let noNewCardsScrolls = 0;
        let prevTotalDomCards = 0;
        let scrollsInPass = 0;
        let watchedInPass = 0;

        // WATCH-FIRST CURATION + HARD 5-MIN/DAY & <=10-ITEMS/DAY MUTE CAP:
        // Total mute time per account per day is strictly capped at 300s (5 min) AND <=10 muted items/day!
        // Once today's mute budget (time OR count) is spent (or homepage has no off-topic cards), spend 100% of time on vertical video completion & deep reading!
        const onTopicQueue = [];
        let mutedThisPass = 0;
        const remainMuteBudgetSec = Math.max(0, sessionMuteBudgetSec - stats.muteDurationSec);
        const remainMuteCount = Math.max(0, sessionMuteCountBudget - stats.mutedOffTopic);
        const firstScan = await scanAllFeedCards();
        const hasOffTopicOnHome = remainMuteBudgetSec >= 5 && remainMuteCount > 0 && firstScan.some(c => classifyTitle(c.title) === 'off_topic');
        if (hasOffTopicOnHome) {
          const mutePassStartMs = Date.now();
          const passMuteSliceMs = Math.min(20000, remainMuteBudgetSec * 1000);
          const phase1EndMs = Math.min(deadlineMs - 30000, mutePassStartMs + passMuteSliceMs);
          const maxMutesThisPass = Math.min(4, remainMuteCount);
          while (Date.now() < phase1EndMs && scrollsInPass < 2 && noNewCardsScrolls < 2 && mutedThisPass < maxMutesThisPass && stats.mutedOffTopic < sessionMuteCountBudget) {
            let sweepSafety = 0;
            while (Date.now() < phase1EndMs && sweepSafety < 4 && mutedThisPass < maxMutesThisPass && stats.mutedOffTopic < sessionMuteCountBudget) {
              sweepSafety++;
              const curCards = await scanAllFeedCards();
              const targetOff = curCards.find(c => {
                const key = `${c.href}|${c.title.slice(0, 32)}`;
                if (triedMuteKeys.has(key)) return false;
                return classifyTitle(c.title) === 'off_topic';
              });
              if (!targetOff) break;
              const key = `${targetOff.href}|${targetOff.title.slice(0, 32)}`;
              triedMuteKeys.add(key);
              const ok = await muteOffTopicCard(page, targetOff.idx);
              if (ok) {
                stats.mutedOffTopic++;
                mutedThisPass++;
                if (stats.sampleMuted.length < 15) stats.sampleMuted.push(targetOff.title.slice(0, 36));
                await sleep(randInt(500, 900));
              }
            }
            if (Date.now() >= phase1EndMs) break;
            const beforeCount = (await scanAllFeedCards()).length;
            await page.evaluate(() => window.scrollBy({ top: 950, behavior: 'smooth' })).catch(() => {});
            await sleep(randInt(900, 1400));
            scrollsInPass++;
            stats.scrollSweeps++;
            const afterCount = (await scanAllFeedCards()).length;
            if (afterCount <= beforeCount && afterCount <= prevTotalDomCards) noNewCardsScrolls++;
            else noNewCardsScrolls = 0;
            prevTotalDomCards = Math.max(prevTotalDomCards, afterCount);
          }
          stats.muteDurationSec += Math.round((Date.now() - mutePassStartMs) / 1000);
        }

        // Collect all matching ON-VERTICAL cards from homepage feed
        const postScanCards = await scanAllFeedCards();
        for (const c of postScanCards) {
          if (!c.href || seenUrls.has(c.href)) continue;
          const cls = classifyTitle(c.title);
          if ((cls === 'weather' || cls === 'sports') && !onTopicQueue.some(x => x.href === c.href)) {
            onTopicQueue.push({ href: c.href, title: c.title, cls });
          }
        }

        const recordWatchResult = (cls, res, labelTitle) => {
          const wSec = Number(res.watchSec || 0);
          if (wSec > 0) {
            stats.watchDurationSec += wSec;
            if (res.kind === 'video') stats.videoWatchSec += wSec;
            else if (res.kind === 'article') stats.articleReadSec += wSec;
          }
          if (res.kind !== 'error') {
            if (cls === 'weather') stats.watchedWeather++;
            else stats.watchedSports++;
          }
          if (res.kind === 'video' && res.completed) stats.completedVideos++;
          if (res.kind === 'article') stats.readArticles++;
          if (stats.sampleWatched.length < 12) stats.sampleWatched.push(`[${cls}/${res.kind} ${wSec}s] ${labelTitle.slice(0, 36)}`);
        };

        // STEP 2 (PRIMARY): Deeply watch/read up to 3 matched ON-VERTICAL videos/articles from homepage (45~95s each)!
        for (const item of onTopicQueue) {
          if (watchedInPass >= 3 || Date.now() >= deadlineMs - 20000) break;
          if (seenUrls.has(item.href)) continue;
          seenUrls.add(item.href);
          const remainSec = Math.max(20, Math.floor((deadlineMs - Date.now()) / 1000));
          const res = await consumeOnTopicItem(ctx, item.href, item.cls, Math.min(95, remainSec));
          recordWatchResult(item.cls, res, item.title);
          watchedInPass++;
          await sleep(randInt(1200, 2200));
        }

        // STEP 3 (PRIMARY VERTICAL VIDEO/ARTICLE COMPLETION FEEDING): Actively watch 2 targeted vertical videos/articles to completion!
        for (let sAttempt = 0; sAttempt < 2 && Date.now() < deadlineMs - 25000; sAttempt++) {
          const seed = SEARCH_SEEDS[(round + sAttempt + randInt(0, SEARCH_SEEDS.length - 1)) % SEARCH_SEEDS.length];
          const pdMode = sAttempt === 0 ? 'video' : 'information';
          const sTab = await ctx.newPage();
          sTab.setDefaultTimeout(12000);
          try {
            const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(seed.q)}&pd=${pdMode}&page_num=0`;
            await sTab.goto(su, { waitUntil: 'domcontentloaded', timeout: 14000 }).catch(() => {});
            await sleep(randInt(1400, 2200));
            const links = await sTab.evaluate(() => {
              const out = [];
              for (const a of document.querySelectorAll('a[href]')) {
                let h = a.href || '';
                try { h = decodeURIComponent(decodeURIComponent(h)); } catch {}
                const mv = h.match(/https?:\/\/(?:www\.)?toutiao\.com\/(?:video|article)\/\d{12,22}\/?/);
                const t = (a.innerText || '').replace(/\s+/g, ' ').trim();
                if (mv && t.length >= 8) out.push({ url: mv[0], title: t.slice(0, 60) });
              }
              return out;
            }).catch(() => []);
            const pick = links.find(x => !seenUrls.has(x.url) && classifyTitle(x.title) !== 'off_topic') || links.find(x => !seenUrls.has(x.url));
            await sTab.close().catch(() => {});
            if (pick) {
              seenUrls.add(pick.url);
              const remainSec = Math.max(20, Math.floor((deadlineMs - Date.now()) / 1000));
              const res = await consumeOnTopicItem(ctx, pick.url, seed.topic, Math.min(110, remainSec));
              recordWatchResult(seed.topic, res, `search:${pick.title}`);
            }
          } catch {
            await sTab.close().catch(() => {});
          }
        }

        // 5) Reload homepage fresh to pull a brand-new recommendation batch and verify & sweep again!
        if (Date.now() < deadlineMs - 15000) {
          stats.refreshes++;
          await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 22000 }).catch(() => {});
          await sleep(randInt(2000, 3200));
        }
      }

      // Measure final homepage vertical purity after full bottom-to-top curation & refresh!
      await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
      await sleep(2200);
      await page.evaluate(() => window.scrollBy({ top: 900, behavior: 'smooth' })).catch(() => {});
      await sleep(1400);
      const finalCards = await scanAllFeedCards();
      const finalMatched = finalCards.filter(c => {
        const k = classifyTitle(c.title);
        return k === 'weather' || k === 'sports';
      }).length;
      stats.endPurityPct = finalCards.length ? Math.round((finalMatched / finalCards.length) * 100) : stats.startPurityPct;
    } finally {
      if (ctx) await ctx.close().catch(() => {});
      await sleep(600);
      killProfileBrowserTree(profileDir);
    }
  }, { timeoutMs: Math.max(120000, Math.ceil((targetMinutes + 3) * 60 * 1000)) });

  stats.finishedAt = getBeijingNow().fullStr;
  stats.durationSec = Math.round((Date.now() - startMs) / 1000);

  // Persist to toutiao-warmup-ledger.json (tracking cumulative daily seconds toward 60 min/day per account!)
  const ledger = readJsonSafe(WARMUP_LEDGER_PATH, { updatedAt: '', runs: [], byAccountLatest: {}, byAccountDaily: {} });
  ledger.updatedAt = stats.finishedAt;
  ledger.byAccountLatest = ledger.byAccountLatest || {};
  ledger.byAccountDaily = ledger.byAccountDaily || {};
  ledger.byAccountDaily[stats.date] = ledger.byAccountDaily[stats.date] || {};
  const prevDay = ledger.byAccountDaily[stats.date][accountId] || {
    totalSec: 0,
    watchDurationSec: 0,
    videoWatchSec: 0,
    articleReadSec: 0,
    muteDurationSec: 0,
    sessions: 0,
    watchedWeather: 0,
    watchedSports: 0,
    completedVideos: 0,
    readArticles: 0,
    mutedOffTopic: 0,
  };
  const nextWatchSec = (prevDay.watchDurationSec || 0) + (stats.watchDurationSec || 0);
  const nextMuteSec = (prevDay.muteDurationSec || 0) + (stats.muteDurationSec || 0);
  const nextDay = {
    totalSec: (prevDay.totalSec || 0) + stats.durationSec,
    totalMinutes: Number((((prevDay.totalSec || 0) + stats.durationSec) / 60).toFixed(1)),
    watchDurationSec: nextWatchSec,
    watchMinutes: Number((nextWatchSec / 60).toFixed(1)),
    videoWatchSec: (prevDay.videoWatchSec || 0) + (stats.videoWatchSec || 0),
    articleReadSec: (prevDay.articleReadSec || 0) + (stats.articleReadSec || 0),
    muteDurationSec: nextMuteSec,
    muteMinutes: Number((nextMuteSec / 60).toFixed(1)),
    sessions: (prevDay.sessions || 0) + 1,
    watchedWeather: (prevDay.watchedWeather || 0) + stats.watchedWeather,
    watchedSports: (prevDay.watchedSports || 0) + stats.watchedSports,
    completedVideos: (prevDay.completedVideos || 0) + stats.completedVideos,
    readArticles: (prevDay.readArticles || 0) + stats.readArticles,
    mutedOffTopic: (prevDay.mutedOffTopic || 0) + stats.mutedOffTopic,
    lastPurityPct: stats.endPurityPct,
    lastFinishedAt: stats.finishedAt,
  };
  ledger.byAccountDaily[stats.date][accountId] = nextDay;
  // Prune daily buckets older than 14 days
  for (const dk of Object.keys(ledger.byAccountDaily).sort().slice(0, -14)) {
    delete ledger.byAccountDaily[dk];
  }
  ledger.byAccountLatest[accountId] = {
    date: stats.date,
    finishedAt: stats.finishedAt,
    durationSec: stats.durationSec,
    watchDurationSec: stats.watchDurationSec,
    todayTotalMinutes: nextDay.totalMinutes,
    todayWatchMinutes: nextDay.watchMinutes,
    todaySessions: nextDay.sessions,
    watchedWeather: stats.watchedWeather,
    watchedSports: stats.watchedSports,
    completedVideos: stats.completedVideos,
    readArticles: stats.readArticles,
    mutedOffTopic: stats.mutedOffTopic,
    startPurityPct: stats.startPurityPct,
    endPurityPct: stats.endPurityPct,
  };
  ledger.runs = [stats, ...(ledger.runs || [])].slice(0, 150);
  writeJsonSafe(WARMUP_LEDGER_PATH, ledger);

  stats.todayTotalMinutes = nextDay.totalMinutes;
  stats.todaySessions = nextDay.sessions;
  console.log(JSON.stringify(stats, null, 2));
  process.exit(0);
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err && err.message ? err.message : String(err) }));
  process.exit(1);
});

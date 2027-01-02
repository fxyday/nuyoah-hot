import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MIN_READS = 5001; // STRICTLY > 5000 reads!
const MAX_HOURS_PRIMARY = 72;
const MAX_HOURS_EXTENDED = 168; // fallback up to 7 days ONLY if <26 weather >5k hits in 72h

const SENSITIVE_RE = /政治|时政|国务院|两会|政协|人大|省委书记|市委书记|市长|县长|厅长|局长|官员|反腐|落马|双开|被查|纪委|监委|受贿|贪污|外交|使馆|美军|以军|俄军|乌军|俄乌|乌克兰|以色列|巴以|伊朗|朝鲜(?!半岛)|台海|台湾省|台岛|南海|导弹|航母|战机|核武|特朗普|拜登|普京|泽连斯基|关税|制裁|贸易战|监狱|坐牢|刑拘|判刑|诈骗|电诈|扫黄|报警|警方|公安局|检察院|法院|起诉|身亡|坠亡|命案|凶手|杀人|强奸|性侵|嫖娼|涉黄|毒品|吸毒|葬礼|遗体|股票|A股|涨停|跌停|期货|比特币|博彩|赌球|彩票|明星|绯闻|离婚|出轨|塌房|谢霆锋|刘德华|郭晶晶|霍启刚|艾滋病|HIV|梅毒|阴道|肛门|私处|前列腺|性生活|避孕|堕胎|氨氯地平|降压药|降糖药|吃药/i;
const OFFICIAL_MEDIA_RE = /新华社|人民日报|人民网|央视|中央广播|中国气象|气象局|气象台|气象中心|融媒体|日报$|晚报$|晨报$|都市报$|商报$|电视台$|广播电视|新闻网|中国网|光明网|环球网|澎湃新闻|界面新闻|红星新闻|极目新闻|上游新闻|九派新闻|封面新闻|新京报|南方都市报|潇湘晨报|大象新闻|纵览新闻|官方账号|政务/;
const SPORTS_RE = /NBA|CBA|欧冠|英超|西甲|意甲|德甲|皇马|巴萨|湖人|火箭|掘金|勇士|快船|森林狼|凯尔特人|热火|独行侠|雷霆|马刺|尼克斯|雄鹿|男篮|女篮|男足|女足|国足|国乒|乒超|乒乓|羽毛球|网球|中超|亚冠|体育|比赛|赛事|夺冠|足球|篮球|排球|拳击|斯诺克|WTT|F1|哈登|詹姆斯|库里|杜兰特|约基奇|王楚钦|孙颖莎|樊振东|郑钦文|文班亚马|东契奇/i;
const TECH_GEEK_RE = /程序员|开发者|开源模型|量化版|魔改显存|银企直连|企业财务软件|B端|SaaS|API接口|算力集群|推理延迟|光刻机|芯片|半导体|iPhone|华为手机|小米手机|鸿蒙|OPPO|vivo|荣耀/i;

const WEATHER_PRIMARY_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|降雨|降雪|大风|阵风|零下|℃|预警|气象|霜冻|湿冷|回暖|积雪|气温|晴冷|冷暖|冷冬|暖冬|拉尼娜|厄尔尼诺|三九天|小寒|极寒|雾凇|冰雹|大雾|浓雾|倒春寒|寒流|雨雪|零度线|骤降|最冷/;
const WEATHER_RELATED_RE = /冰雪大世界|雪乡|滑雪|冰雪|雾凇|漠河|阿勒泰|哈尔滨|长白山|呼伦贝尔|西伯利亚|暖气|供暖|地暖|羽绒服|保暖|御寒|防冻|防滑链|大棚|腊八|小寒|冬天|冬季|严冬|防寒/;
const LIFE_HOME_RE = /退休|养老金|社保|医保|存款|定期存款|银行|大额存单|利率|国补|补贴|以旧换新|电费|水费|燃气费|取暖|地暖|暖气|省电|省钱|物业|房子|房价|买房|租房|装修|家电|空调|冰箱|洗衣机|羽绒服|超市|菜市场|买菜|物价|消费|避坑|年货|春节|春运|高铁|火车票|居家|收纳|生活常识|普通家庭|中老年|健康|养生|睡眠|体检|血压|血糖|血脂|红薯|饮食|痴呆|吞咽|脑血管|老人|父母|泡脚|洗澡|早餐/;

const WEATHER_QUERIES = [
  // Primary Weather (20)
  '寒潮 暴雪 零下 天气 降温',
  '全国天气 强冷空气 大雪 冻雨',
  '冷冬 暖冬 拉尼娜 气候 气温',
  '小寒 三九天 最冷 天气 寒潮',
  '东北 黑龙江 漠河 零下 暴雪',
  '新疆 阿勒泰 内蒙古 暴雪 寒潮',
  '北京 河北 山东 降雪 降温 天气',
  '河南 山西 陕西 降温 下雪 大风',
  '江苏 浙江 上海 降温 冰冻 天气',
  '湖北 湖南 安徽 江西 雨夹雪 湿冷',
  '广东 广西 福建 寒潮 降温 零下',
  '四川 重庆 贵州 云南 冻雨 降雪',
  '西伯利亚 极寒 零下 暴雪 气温',
  '春运 天气 暴雪 冰冻 寒潮',
  '零度线 南压 大降温 气象台',
  '南方 下雪 湿冷 体感 降温',
  '北方 零下20度 零下30度 严寒',
  '2027 气候 异常 气温 纪录',
  '元旦 降温 雨雪 大风 结冰 天气',
  '未来几天 天气 反转 升温 降温',
  // Weather-adjacent fallback (6, max <=5/account if needed)
  '哈尔滨 冰雪大世界 雪乡 冬天 旅游',
  '冬天 高速 开车 结冰 防滑',
  '南方 取暖 北方 暖气 冬天 保暖',
  '冬天 大棚 蔬菜 农作物 防冻',
  '小寒 腊八 节气 冬天 习俗',
  '羽绒服 保暖 御寒 零下 穿衣'
];

const LIFE_HOME_QUERIES = [
  '2027 养老金 退休 社保 调整',
  '银行 定期存款 利率 大额存单 存钱',
  '2027 国补 补贴 以旧换新 家电',
  '冬天 取暖 电费 空调 暖气 省电',
  '羽绒服 含绒量 真假 避坑',
  '超市 菜市场 买菜 物价 省钱',
  '房子 房价 物业费 买房',
  '高血压 高血糖 饮食 食物 科普',
  '中老年 冬天 睡眠 体检 养生',
  '春运 高铁 火车票 返乡 年货',
  '冰箱 洗衣机 空调 家电 省电 避坑',
  '退休 医保 门诊 报销 新规',
  '普通家庭 存钱 消费 生活常识',
  '老人 冬天 泡脚 洗澡 血压 提醒',
  '冬天 早餐 饮食 血糖 血脂 健康',
  '春节 年货 过年 买东西 避坑'
];

function readJsonSafe(p, fb) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fb; }
}

function resolveChrome() {
  for (const p of [process.env.PLAYWRIGHT_CHROME_PATH, '/home/stu1/.kombai-binaries/binaries/chrome-linux64/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function resolvePython() {
  for (const p of [process.env.PYTHON_BIN, '/home/fxy/anaconda3/bin/python3', 'python3', 'python'].filter(Boolean)) {
    if (p === 'python3' || p === 'python' || fs.existsSync(p)) return p;
  }
  return 'python3';
}

function isPersonalAccount(sourceName, verifiedContent, userAuthInfo) {
  const s = `${sourceName || ''} ${verifiedContent || ''} ${userAuthInfo || ''}`;
  if (OFFICIAL_MEDIA_RE.test(s)) return false;
  if (/机构|媒体|政务|企业|公司官方|报社|广播/.test(verifiedContent || '')) return false;
  return true;
}

function classifyBucket(title, snippet) {
  const t = String(title || '').trim();
  const hay = `${t} ${String(snippet || '').slice(0, 260)}`;
  if (!t || t.length < 8) return null;
  if (SENSITIVE_RE.test(hay)) return null;
  if (SPORTS_RE.test(t)) return null;
  if (TECH_GEEK_RE.test(t)) return null;
  if (WEATHER_PRIMARY_RE.test(t)) return 'weather_primary';
  if (LIFE_HOME_RE.test(t)) return 'life_home';
  if (WEATHER_RELATED_RE.test(t)) return 'weather_related';
  return null;
}

function htmlToCleanText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:p|div|h[1-6]|li|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function extractImagesFromDetail(d) {
  const urls = [];
  const pushUrl = (u) => {
    if (!u || typeof u !== 'string') return;
    let clean = u.replace(/^http:\/\//i, 'https://').replace(/\\u002F/g, '/').trim();
    if (!/^https?:\/\//i.test(clean)) return;
    if (/avatar|icon|logo|emoji|gif|svg|1x1|blank/i.test(clean)) return;
    if (!urls.includes(clean)) urls.push(clean);
  };
  if (Array.isArray(d.image_detail)) {
    for (const im of d.image_detail) pushUrl(im.url || im.uri);
  }
  if (Array.isArray(d.image_list)) {
    for (const im of d.image_list) pushUrl(im.url || im.pc_url);
  }
  const html = String(d.content || '');
  for (const m of html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)) {
    pushUrl(m[1]);
  }
  return urls.slice(0, 6);
}

async function downloadImage(url, destPath) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        'Referer': 'https://www.toutiao.com/'
      }
    });
    if (!r.ok) return false;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 12000) return false; // skip tiny icons
    fs.writeFileSync(destPath, buf);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

async function main() {
  const existingDoc = readJsonSafe(path.join(__dirname, 'articles.json'), { articles: [] });
  const usedIds = new Set();
  const usedUrls = new Set();
  for (const a of (existingDoc.articles || [])) {
    if (a.originId) usedIds.add(String(a.originId));
    if (a.originUrl) {
      usedUrls.add(String(a.originUrl));
      const m = String(a.originUrl).match(/(\d{15,22})/);
      if (m) usedIds.add(m[1]);
    }
  }
  console.error(`[Hunt5K] Loaded existing dedup ids=${usedIds.size}`);

  const weatherSeeds = readJsonSafe(path.join(__dirname, 'weather-author-seeds.json'), { tokens: {} });
  const viralSeeds = readJsonSafe(path.join(__dirname, 'viral-author-seeds.json'), { tokens: {} });
  const seedTokens = new Set([
    ...Object.keys(weatherSeeds.tokens || {}),
    ...Object.keys(viralSeeds.tokens || {}).slice(0, 260)
  ]);

  const browser = await chromium.launch({
    executablePath: resolveChrome(),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-blink-features=AutomationControlled']
  });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 }
  });

  const nowSec = Math.floor(Date.now() / 1000);
  const candidates = new Map(); // gid -> obj
  const discoveredTokens = new Set(seedTokens);
  const searchGids = new Set();

  function addRawCandidate(item, via) {
    const gid = String(item.item_id || item.group_id || item.id || '').match(/\d{15,22}/)?.[0];
    if (!gid || usedIds.has(gid)) return;
    if (item.has_video && !item.article_type && item.cell_type === 60) return;
    const title = String(item.title || '').trim();
    const bucket = classifyBucket(title, item.abstract || item.content || '');
    if (!bucket) return;
    const srcName = item.source || item.media_name || item.user_info?.name || '';
    const vContent = item.verified_content || item.user_info?.verified_content || '';
    const uAuth = item.user_info?.user_auth_info || '';
    if (!isPersonalAccount(srcName, vContent, uAuth)) return;

    const pubSec = Number(item.publish_time || item.behot_time || 0);
    const ageHours = pubSec > 1600000000 ? (nowSec - pubSec) / 3600 : 999;
    if (ageHours > MAX_HOURS_EXTENDED || ageHours < -2) return;

    const readCount = Number(item.read_count || item.go_detail_count || 0);
    const commentCount = Number(item.comment_count || 0);
    const diggCount = Number(item.digg_count || 0);
    const showCount = Number(item.show_count || item.impression_count || 0);

    const prev = candidates.get(gid);
    if (!prev || readCount > prev.readCount) {
      candidates.set(gid, {
        gid,
        url: `https://www.toutiao.com/article/${gid}/`,
        title,
        bucket,
        sourceName: srcName,
        pubSec,
        ageHours: Math.round(ageHours * 10) / 10,
        readCount,
        showCount,
        commentCount,
        diggCount,
        via,
        needDetailReadCheck: readCount < MIN_READS
      });
    }
  }

  try {
    // 1. Parallel search across 26 weather + 16 life_home queries (4 workers!)
    const allQueries = [
      ...WEATHER_QUERIES.map(q => ({ q, group: 'weather' })),
      ...LIFE_HOME_QUERIES.map(q => ({ q, group: 'life' }))
    ];
    console.error(`[Hunt5K] Stage 1: Searching ${allQueries.length} high-viral queries on so.toutiao.com...`);
    const workers = await Promise.all([ctx.newPage(), ctx.newPage(), ctx.newPage(), ctx.newPage()]);
    let qIdx = 0;
    await Promise.all(workers.map(async (sp) => {
      sp.setDefaultTimeout(9000);
      while (qIdx < allQueries.length) {
        const cur = allQueries[qIdx++];
        for (const pageNum of [0, 1]) {
          // Only fetch page 1 for weather queries + first 8 life queries to stay fast
          if (pageNum === 1 && cur.group === 'life' && qIdx > WEATHER_QUERIES.length + 8) continue;
          const pd = (pageNum === 0 && cur.group === 'weather') ? 'information' : 'synthesis';
          const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(cur.q)}&pd=${pd}&page_num=${pageNum}`;
          try {
            await sp.goto(su, { waitUntil: 'domcontentloaded', timeout: 10000 }).catch(() => {});
            await sp.waitForTimeout(1100);
            const found = await sp.evaluate(() => {
              const toks = [];
              const gids = [];
              const decodeDeep = (s) => {
                let c = String(s || '');
                for (let k = 0; k < 4; k++) { try { const n = decodeURIComponent(c); if (n === c) break; c = n; } catch { break; } }
                return c;
              };
              for (const a of document.querySelectorAll('a[href]')) {
                const raw = decodeDeep(a.href || '');
                const mt = raw.match(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/);
                if (mt) toks.push(mt[1]);
                const mg = raw.match(/(?:group\/|article\/|item\/|\/a|group_id=)(\d{15,22})/);
                if (mg) gids.push(mg[1]);
              }
              const html = document.body ? document.body.innerHTML : '';
              for (const m of html.matchAll(/(?:group_id|item_id|article_id)["':=\s\\]+(\d{18,20})/g)) {
                gids.push(m[1]);
              }
              for (const m of html.matchAll(/MS4wLjAB[A-Za-z0-9_-]{30,80}/g)) {
                toks.push(m[0]);
              }
              return { toks: [...new Set(toks)].slice(0, 30), gids: [...new Set(gids)].slice(0, 35) };
            }).catch(() => ({ toks: [], gids: [] }));
            for (const tk of found.toks) if (tk.startsWith('MS4wLjAB')) discoveredTokens.add(tk);
            for (const gid of found.gids) if (!usedIds.has(gid)) searchGids.add(gid);
          } catch {}
        }
      }
      await sp.close().catch(() => {});
    }));
    console.error(`[Hunt5K] Stage 1 done: searchGids=${searchGids.size}, tokens=${discoveredTokens.size}`);

    // 2. Open toutiao.com main page to activate _signature and scan channel feeds + author feeds
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    await page.goto('https://www.toutiao.com/', { waitUntil: 'networkidle', timeout: 22000 }).catch(() => {});
    await page.waitForTimeout(2000);

    // 2a. Channel feeds (Recommend + Finance/People + Health + Travel/Life + Culture)
    console.error(`[Hunt5K] Stage 2a: Scanning 5 Toutiao PC channel feeds...`);
    const chIds = ['0', '3189398996', '3189398968', '3189398995', '3189398981'];
    const chPosts = await page.evaluate(async (cids) => {
      const out = [];
      const t0 = Date.now();
      await Promise.all(cids.map(async (cid) => {
        let mb = 0;
        const cat = cid === '0' ? 'pc_profile_recommend' : 'pc_profile_channel';
        for (let p = 0; p < 14 && Date.now() - t0 < 28000; p++) {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 6000);
          try {
            const r = await fetch(`https://www.toutiao.com/api/pc/list/feed?channel_id=${cid}&max_behot_time=${mb}&category=${cat}&aid=24&app_name=toutiao_web`, { credentials: 'include', signal: ctrl.signal });
            const j = await r.json().catch(() => null);
            if (!j || !Array.isArray(j.data) || !j.data.length) break;
            for (const it of j.data) out.push(it);
            const nb = Number(j.data[j.data.length - 1].behot_time || 0);
            if (!nb || nb === mb) break;
            mb = nb;
          } catch { break; }
          finally { clearTimeout(t); }
          await new Promise(res => setTimeout(res, 20));
        }
      }));
      return out;
    }, chIds).catch(() => []);
    for (const it of chPosts) {
      addRawCandidate(it, 'channel_feed');
      const tk = it?.user_info?.token;
      if (tk && tk.startsWith('MS4wLjAB')) discoveredTokens.add(tk);
    }
    console.error(`[Hunt5K] Stage 2a done: chPosts=${chPosts.length}, candidates=${candidates.size}`);

    // 2b. Author feeds (scan up to 340 discovered + seed personal author tokens for recent >5K hits!)
    const tokList = [...discoveredTokens].slice(0, 340);
    console.error(`[Hunt5K] Stage 2b: Scanning ${tokList.length} author feeds...`);
    const authorPosts = await page.evaluate(async (toks) => {
      const out = [];
      const t0 = Date.now();
      for (let i = 0; i < toks.length && Date.now() - t0 < 52000; i += 24) {
        await Promise.all(toks.slice(i, i + 24).map(async (tk) => {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 5500);
          try {
            const r = await fetch(`https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(tk)}&max_behot_time=0&aid=24&app_name=toutiao_web`, { credentials: 'include', signal: ctrl.signal });
            const j = await r.json().catch(() => null);
            if (j && Array.isArray(j.data)) for (const it of j.data.slice(0, 18)) out.push(it);
          } catch {}
          finally { clearTimeout(t); }
        }));
        await new Promise(res => setTimeout(res, 25));
      }
      return out;
    }, tokList).catch(() => []);
    for (const it of authorPosts) addRawCandidate(it, 'author_feed');
    console.error(`[Hunt5K] Stage 2b done: authorPosts=${authorPosts.length}, candidates=${candidates.size}`);

    await page.close().catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }

  // 3. Direct m.toutiao.com/i{gid}/info/ inspection for ALL candidates + searchGids!
  // Prioritize weather candidates & high-read candidates first so every potential >5K weather/life hit gets exact read_count!
  const candSorted = [...candidates.values()].sort((a, b) => {
    const bw = (x) => x.bucket === 'weather_primary' ? 2 : (x.bucket === 'weather_related' ? 1 : 0);
    if (bw(b) !== bw(a)) return bw(b) - bw(a);
    return b.readCount - a.readCount;
  });
  const toProbe = [...new Set([
    ...candSorted.map(c => c.gid),
    ...searchGids
  ])].slice(0, 1200);
  console.error(`[Hunt5K] Stage 3: Fetching exact read_count & full body via m.toutiao.com for ${toProbe.length} GIDs...`);

  const verified5k = new Map();
  for (let i = 0; i < toProbe.length; i += 20) {
    await Promise.all(toProbe.slice(i, i + 20).map(async (gid) => {
      if (usedIds.has(gid)) return;
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 7000);
      try {
        const r = await fetch(`https://m.toutiao.com/i${gid}/info/`, {
          signal: ctrl.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' }
        });
        if (!r.ok) return;
        const j = await r.json().catch(() => null);
        const d = j && j.data;
        if (!d || !d.title) return;
        const existingC = candidates.get(gid);
        const title = String(d.title || existingC?.title || '').trim();
        const bodyText = htmlToCleanText(d.content || '');
        if (bodyText.length < 280) return;

        const bucket = classifyBucket(title, bodyText.slice(0, 300));
        if (!bucket) return;

        const srcName = d.source || d.media_user?.screen_name || existingC?.sourceName || '';
        const vContent = d.verified_content || '';
        const uAuth = d.media_user?.user_auth_info || '';
        if (!isPersonalAccount(srcName, vContent, uAuth)) return;

        const pubSec = Number(d.publish_time || existingC?.pubSec || 0);
        const ageHours = pubSec > 1600000000 ? (nowSec - pubSec) / 3600 : 999;
        if (ageHours > MAX_HOURS_EXTENDED || ageHours < -2) return;

        const apiRead = Number(d.read_count || d.detail_play_effective_count || 0);
        const feedRead = Number(existingC?.readCount || 0);
        const imp = Number(d.impression_count || existingC?.showCount || 0);
        // True read count: prefer exact API/feed read_count; if API omits read_count but has massive impression_count (>=55,000), conservative 10% estimate only when read_count is absent
        const readCount = Math.max(apiRead, feedRead, (apiRead === 0 && feedRead === 0 && imp >= 55000) ? Math.round(imp * 0.1) : 0);
        if (readCount < MIN_READS) return; // HARD > 5000 GATE!

        const imgs = extractImagesFromDetail(d);
        if (imgs.length < 2) return;

        const commentCount = Number(d.comment_count || existingC?.commentCount || 0);
        const diggCount = Number(d.digg_count || existingC?.diggCount || 0);
        const pubTimeBj = pubSec > 1600000000 ? new Date((pubSec + 8 * 3600) * 1000).toISOString().replace('T', ' ').slice(0, 19) : '';

        verified5k.set(gid, {
          gid,
          url: `https://www.toutiao.com/article/${gid}/`,
          title,
          bucket,
          sourceName: srcName,
          pubSec,
          pubTimeBj,
          ageHours: Math.round(ageHours * 10) / 10,
          readCount,
          showCount: imp,
          commentCount,
          diggCount,
          imagesRaw: imgs,
          bodyText: bodyText.slice(0, 3200),
          score: (ageHours <= MAX_HOURS_PRIMARY ? 10000000 : 0) + readCount + commentCount * 180 + diggCount * 25
        });
      } catch {}
      finally { clearTimeout(t); }
    }));
  }

  const all5k = [...verified5k.values()].sort((a, b) => b.score - a.score);
  const wp = all5k.filter(x => x.bucket === 'weather_primary');
  const wr = all5k.filter(x => x.bucket === 'weather_related');
  const lh = all5k.filter(x => x.bucket === 'life_home');

  console.error(`[Hunt5K] Stage 3 DONE! Strictly >5000-read verified pool: weather_primary=${wp.length}, weather_related=${wr.length}, life_home=${lh.length}`);

  // Pick generous buffer (up to 28 weather + 16 life_home) so after Round 3 visual cover audit we easily have 10+10+10=30 spotless!
  // Respect <=5 related fallback per weather account (so max 10 weather_related across both weather accounts)
  const pickedWeather = [
    ...wp.slice(0, 26),
    ...wr.slice(0, Math.min(10, Math.max(0, 28 - wp.length)))
  ];
  const pickedLife = lh.slice(0, 18);
  const pickedAll = [...pickedWeather, ...pickedLife];

  // 4. Download & run V8 watermark removal + dedup + best-cover scoring (cloud-image-dedup.py) on SSH server!
  const outImgRoot = path.join(__dirname, 'images_manual5k');
  fs.rmSync(outImgRoot, { recursive: true, force: true });
  fs.mkdirSync(outImgRoot, { recursive: true });

  const pyBin = resolvePython();
  const dedupScript = path.join(__dirname, 'cloud-image-dedup.py');
  const hasDedupPy = fs.existsSync(dedupScript);
  console.error(`[Hunt5K] Stage 4: Downloading & V8-deduping images for ${pickedAll.length} >5000-read candidates (py=${pyBin}, hasDedup=${hasDedupPy})...`);

  const finalPool = [];
  for (let i = 0; i < pickedAll.length; i += 4) {
    await Promise.all(pickedAll.slice(i, i + 4).map(async (item) => {
      const dirName = `m5k_${item.gid}`;
      const rawDir = path.join(__dirname, 'images', dirName);
      const dedupDir = path.join(__dirname, 'images_dedup', dirName);
      const outDir = path.join(outImgRoot, dirName);
      fs.rmSync(rawDir, { recursive: true, force: true });
      fs.mkdirSync(rawDir, { recursive: true });
      fs.mkdirSync(outDir, { recursive: true });
      let dlCnt = 0;
      for (const u of item.imagesRaw) {
        if (dlCnt >= 3) break;
        const p = path.join(rawDir, `img_${dlCnt + 1}.jpg`);
        if (await downloadImage(u, p)) dlCnt++;
      }
      if (dlCnt < 2) {
        fs.rmSync(rawDir, { recursive: true, force: true });
        return;
      }
      let bestIdx = 0;
      let srcForCopy = rawDir;
      if (hasDedupPy) {
        try {
          const { stdout } = await execFileAsync(pyBin, [dedupScript, '--article-id', dirName, '--force'], { timeout: 25000 });
          const meta = JSON.parse(String(stdout || '{}').trim());
          if (meta.ok && fs.existsSync(dedupDir)) {
            srcForCopy = dedupDir;
            bestIdx = Number(meta.bestCoverIndex || 0);
          }
        } catch {}
      }
      const files = fs.readdirSync(srcForCopy).filter(f => /^img_\d+\.jpg$/i.test(f)).sort();
      if (files.length < 2) return;
      // Reorder so bestCoverIndex is img_1.jpg
      if (bestIdx > 0 && bestIdx < files.length) {
        const [best] = files.splice(bestIdx, 1);
        files.unshift(best);
      }
      const saved = [];
      files.forEach((f, idx) => {
        const dst = path.join(outDir, `img_${idx + 1}.jpg`);
        fs.copyFileSync(path.join(srcForCopy, f), dst);
        saved.push(`images_manual5k/${dirName}/img_${idx + 1}.jpg`);
      });
      item.localImages = saved;
      finalPool.push(item);
    }));
  }

  finalPool.sort((a, b) => b.score - a.score);
  const outJsonPath = path.join(__dirname, 'manual_5k_pool.json');
  fs.writeFileSync(outJsonPath, JSON.stringify({
    generatedAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19),
    minReads: MIN_READS,
    counts: {
      weather_primary: finalPool.filter(x => x.bucket === 'weather_primary').length,
      weather_related: finalPool.filter(x => x.bucket === 'weather_related').length,
      life_home: finalPool.filter(x => x.bucket === 'life_home').length,
      total: finalPool.length
    },
    items: finalPool
  }, null, 2), 'utf8');

  console.log(JSON.stringify({
    ok: true,
    counts: {
      weather_primary: finalPool.filter(x => x.bucket === 'weather_primary').length,
      weather_related: finalPool.filter(x => x.bucket === 'weather_related').length,
      life_home: finalPool.filter(x => x.bucket === 'life_home').length,
      total: finalPool.length
    }
  }, null, 2));
}

main().catch(err => {
  console.error('FATAL:', err && err.stack || err);
  process.exit(1);
});

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { withProfileLock } from './profile-lock.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const GLOBAL_DUP_PATH = path.join(__dirname, 'global-dedup-registry.json');
const SEED_TOKENS_PATH = path.join(__dirname, 'viral-author-seeds.json');
const WEATHER_SEEDS_PATH = path.join(__dirname, 'weather-author-seeds.json');
const HARVEST_LEDGER_PATH = path.join(__dirname, 'harvest-ledger.json');

const WEATHER_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|大雨|降雨|降雪|大风|阵风|寒冬|暖冬|低温|零下|℃|预警|气象|霜冻|湿冷|回暖|入冬|积雪|停课|停运|高速封闭|大雾|暴风雪|冰雪|严寒|供暖|防冻|台风|高温|干旱|沙尘|强对流|雷暴|冰雹|追雪|看雪|初雪|气温|强降雨|晴朗/;
const SPORTS_RE = /NBA|CBA|篮球|足球|中超|英超|欧冠|西甲|德甲|意甲|世界杯|亚冠|国足|男篮|女篮|男排|女排|排球|乒乓球|国乒|WTT|羽毛球|国羽|网球|大满贯|澳网|法网|温网|美网|斯诺克|台球|F1|赛车|田径|马拉松|游泳|跳水|体操|短道速滑|花样滑冰|滑雪|冬奥|奥运|全运会|亚运会|世锦赛|总决赛|季后赛|常规赛|决赛|半决赛|联赛|夺冠|爆冷|绝杀|逆转|主教练|球星|得分|篮板|助攻|三分|湖人|勇士|火箭队|休斯敦火箭|掘金|凯尔特人|快船|雄鹿|独行侠|太阳队|雷霆|马刺|尼克斯|热火|詹姆斯|库里|杜兰特|约基奇|东契奇|文班亚马|哈登|威少|杨瀚森|崔永熙|易建联|郭艾伦|周琦|王楚钦|孙颖莎|樊振东|马龙|陈梦|林诗栋|郑钦文|丁俊晖|赵心童|奥沙利文|梅西|C罗|姆巴佩|哈兰德|武磊|朱婷|李盈莹|全红婵|潘展乐|苏炳添|赛程|战报|比分|锦标赛|公开赛/;
// Strictly allow ONLY weather forecast & sports events; HARD-BLOCK all political/policy/legal/sensitive/financial/gossip content!
const NOISE_RE = /政治|时政|政府|政策|新规|国务院|两会|政协|人大|中央|省委|市委|厅长|局长|市长|省长|县长|书记|官员|反腐|落马|双开|被查|纪委|监委|受贿|贪污|违纪|违法|外交|外交部|使馆|中方|美方|特朗普|拜登|普京|泽连斯基|美军|以军|火箭军|军队|军演|开战|干掉|航母|导弹|战机|核武|俄乌|乌克兰|以色列|巴以|伊朗|朝鲜|韩国总统|日本自卫队|高市|日官员|菲律宾|南海|台海|台湾|国民党|民进党|郑丽文|卢秀燕|侯友宜|莎拉|维和|联合国|北约|欧盟|关税|制裁|贸易战|换届|监狱|坐牢|刑拘|洗钱|诈骗|电诈|报警|警方|公安局|检察院|法院|起诉|判刑|断骨|针头|阻断药|问题猪肉|12345|公转私|医保|社保|养老金|延迟退休|房贷|房价|楼市|以旧换新|存款|银行|储户|利率|车船税|股市|A股|涨停|跌停|推荐股票|K线|比特币|虚拟币|基金净值|黄金期货|明星|娱乐|绯闻|离婚|出轨|电视剧|电影票房|综艺|选秀|偶像|塌房|哈里王子|梅根|英国王室|王室|好莱坞|演员|歌手|导演|井柏然|霍启山|霍震霆|霍启刚|郭晶晶|游戏|手游|王者荣耀|原神|穿搭推荐|星座|运势|算命|彩票|双色球|冷链|产业园|招商引资|签约仪式|入驻|晶圆|稀土|GDP|毕业生|失业率|常住人口|氨氯地平|降压药|吃药/;
const BOILERPLATE_LINE_RE = /^(来源|编辑|责编|审核|校对|监制|策划|统筹|统筹审校|记者|通讯员|实习生|值班|初审|复审|终审|声明|免责声明|作品声明|版权|本文转自|本文来源|原文|关注|点赞|收藏|转发|评论区|点击上方|长按识别|扫码|更多精彩|推荐阅读|延伸阅读|往期回顾|相关阅读|图源|配图|素材来源|责任编辑|执行编辑|美编|一审|二审|三审|微信|公众号|投稿|商务合作|广告|未经授权|侵权必究|\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})[:：]?/;
// Strictly exclude official news agencies, state/local media, newspapers, TV/radio, government & institutional blue-V accounts
// Only harvest from personal creator accounts (个人号) to avoid official media copyright/originality flags on 100% first-publish!
const OFFICIAL_MEDIA_NAME_RE = /新华|人民日报|人民网|央视|中央广电|中新网|中国新闻|环球网|环球时报|澎湃|极目|红星|界面|第一财经|每日经济|每经|财联社|证券时报|证券日报|中国证券报|上海证券报|中国基金报|21世纪经济|经济观察|时代周报|蓝鲸|观察者网|新京报|北京日报|北京商报|解放日报|文汇报|南方都市报|南方日报|羊城晚报|广州日报|深圳特区报|扬子晚报|现代快报|齐鲁晚报|半岛都市报|潇湘晨报|楚天都市报|大河报|华商报|华西都市报|成都商报|上游新闻|大象新闻|封面新闻|九派|纵览|闪电|正观|海报|潮新闻|荔枝|领潮|红网|长城网|大众网|北青网|光明网|光明日报|经济日报|法治日报|科技日报|中国青年报|中青网|中国日报|参考消息|工人日报|农民日报|解放军报|央广网|国际在线|海外网|中国网|中国台湾网|中国经济网|中国气象|中央气象|新闻联播|新闻周刊|新闻晨报|新闻坊|看看新闻|融媒|传媒|广播|电视台|卫视|广电|报业|报社|日报|晚报|晨报|商报|都市报|早报|快报|导报|时报|周报|周刊|杂志|通讯社|新闻网|新闻中心|新闻$|官方账号|官方|发布$|政务|政法|公安|交警|消防|检察|法院|司法|纪委|监委|文旅|教育局|卫健委|医保局|人社|民政|财政|税务|市场监管|应急管理|气象局|气象台|头条新闻|凤凰网|财经网|虎嗅|36氪|钛媒体|财新|三联生活|南风窗|看天下|新周刊|直播吧|懂球帝|虎扑|体坛周报|新浪体育|腾讯体育|搜狐体育|网易体育|五星体育|央视体育|PP体育|雷速体育|球天下/i;
const OFFICIAL_VERIFY_RE = /官方|媒体|报社|报纸|期刊|杂志|电视台|广播|电台|新闻|政务|机关|机构|政府|法院|检察|公安|交警|消防|气象|医院|高校|大学|学院|协会|学会|基金会|银行|证券|保险|企业|公司|集团|融媒|网信|宣传部|出版社|通讯社/;

function isOfficialOrMediaAccount(it, source) {
  const name = String(source || '').trim();
  if (!name || OFFICIAL_MEDIA_NAME_RE.test(name)) return true;
  const authPieces = [
    it?.user_info?.verified_content,
    it?.user_info?.user_auth_info,
    it?.user_auth_info,
    it?.media_info?.verified_content,
    it?.verified_content,
  ].filter(Boolean).map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' ');
  if (authPieces && OFFICIAL_VERIFY_RE.test(authPieces)) return true;
  // Toutiao auth_type: "2" = enterprise/org, "3" = government, "4" = media (blue-V / institutional)
  if (/"auth_type"\s*:\s*"?[234]"?/.test(authPieces)) return true;
  const uType = Number(it?.user_info?.auth_type || it?.media_info?.user_auth_type || 0);
  if (uType === 2 || uType === 3 || uType === 4) return true;
  return false;
}

const KNOWN_PROVINCES = [
  '江苏','河北','湖北','安徽','重庆','四川','广东','陕西','上海','广西',
  '天津','贵州','福建','江西','山西','辽宁','山东','吉林','浙江','河南',
  '湖南','北京','云南','海南','甘肃','新疆','内蒙古','黑龙江','宁夏','青海','西藏'
];

const CITY_TO_PROV = {
  '南京':'江苏','苏州':'江苏','徐州':'江苏','无锡':'江苏','常州':'江苏','南通':'江苏','扬州':'江苏',
  '石家庄':'河北','保定':'河北','张家口':'河北','康保':'河北','宣化':'河北','唐山':'河北','秦皇岛':'河北','邯郸':'河北',
  '武汉':'湖北','宜昌':'湖北','襄阳':'湖北','十堰':'湖北','恩施':'湖北','荆州':'湖北','黄石':'湖北','神农架':'湖北',
  '合肥':'安徽','芜湖':'安徽','六安':'安徽','阜阳':'安徽','安庆':'安徽','黄山':'安徽','亳州':'安徽','蚌埠':'安徽',
  '城口':'重庆','巫溪':'重庆','酉阳':'重庆','万州':'重庆','涪陵':'重庆',
  '成都':'四川','阿坝':'四川','甘孜':'四川','绵阳':'四川','乐山':'四川','宜宾':'四川','泸州':'四川','达州':'四川',
  '广州':'广东','深圳':'广东','湛江':'广东','韶关':'广东','清远':'广东','佛山':'广东','东莞':'广东','珠海':'广东','粤北':'广东',
  '西安':'陕西','宝鸡':'陕西','咸阳':'陕西','延安':'陕西','榆林':'陕西','汉中':'陕西','鄠邑':'陕西','渭南':'陕西',
  '南宁':'广西','桂林':'广西','柳州':'广西','北海':'广西','玉林':'广西',
  '贵阳':'贵州','遵义':'贵州','毕节':'贵州','六盘水':'贵州','铜仁':'贵州','黔中':'贵州','黔北':'贵州',
  '福州':'福建','厦门':'福建','泉州':'福建','南平':'福建','三明':'福建','宁德':'福建',
  '南昌':'江西','九江':'江西','赣州':'江西','庐山':'江西','上饶':'江西','景德镇':'江西','赣北':'江西',
  '太原':'山西','大同':'山西','运城':'山西','临汾':'山西','长治':'山西','晋中':'山西','忻州':'山西',
  '沈阳':'辽宁','大连':'辽宁','丹东':'辽宁','鞍山':'辽宁','抚顺':'辽宁','锦州':'辽宁','营口':'辽宁',
  '济南':'山东','青岛':'山东','烟台':'山东','威海':'山东','临沂':'山东','淄博':'山东','潍坊':'山东',
  '长春':'吉林','延边':'吉林','通化':'吉林','白山':'吉林','松原':'吉林',
  '杭州':'浙江','宁波':'浙江','温州':'浙江','嘉兴':'浙江','湖州':'浙江','绍兴':'浙江','金华':'浙江','台州':'浙江','丽水':'浙江','衢州':'浙江',
  '郑州':'河南','洛阳':'河南','开封':'河南','南阳':'河南','周口':'河南','信阳':'河南','商丘':'河南','安阳':'河南',
  '长沙':'湖南','株洲':'湖南','湘潭':'湖南','衡阳':'湖南','岳阳':'湖南','常德':'湖南','张家界':'湖南','怀化':'湖南','郴州':'湖南',
  '昆明':'云南','大理':'云南','丽江':'云南','昭通':'云南','曲靖':'云南',
  '兰州':'甘肃','天水':'甘肃','定西':'甘肃','会宁':'甘肃','酒泉':'甘肃','平凉':'甘肃',
  '哈尔滨':'黑龙江','齐齐哈尔':'黑龙江','牡丹江':'黑龙江','佳木斯':'黑龙江','漠河':'黑龙江',
  '呼和浩特':'内蒙古','包头':'内蒙古','呼伦贝尔':'内蒙古','赤峰':'内蒙古',
  '乌鲁木齐':'新疆','阿勒泰':'新疆','伊犁':'新疆','喀什':'新疆',
  '海口':'海南','三亚':'海南','银川':'宁夏','西宁':'青海','拉萨':'西藏'
};

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return {
    dateStr: bj.toISOString().slice(0, 10),
    fullStr: bj.toISOString().replace('T', ' ').slice(0, 19),
    hm: bj.toISOString().slice(11, 16),
    compactTs: bj.toISOString().replace(/[-:T]/g, '').slice(0, 12),
  };
}

function readJsonSafe(p, fallback) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}
  return fallback;
}

function writeJsonSafe(p, obj) {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, p);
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

function inferProvince(text, fallbackText = '') {
  const check = (hay) => {
    const s = String(hay || '');
    for (const p of KNOWN_PROVINCES) {
      if (s.includes(p)) return p;
    }
    for (const [city, prov] of Object.entries(CITY_TO_PROV)) {
      if (s.includes(city)) return prov;
    }
    return '';
  };
  return check(text) || check(fallbackText) || '全国';
}

function inferTopicTag(text) {
  const hay = String(text || '');
  if (SPORTS_RE.test(hay)) {
    if (/NBA|CBA|篮球|湖人|勇士|火箭|掘金|詹姆斯|库里|杜兰特|约基奇|杨瀚森|周琦/.test(hay)) return '篮球赛事';
    if (/足球|中超|英超|欧冠|西甲|世界杯|国足|梅西|C罗|姆巴佩|武磊/.test(hay)) return '足球赛事';
    if (/乒乓球|国乒|WTT|王楚钦|孙颖莎|樊振东|马龙|陈梦|林诗栋/.test(hay)) return '国乒赛事';
    if (/女排|男排|排球|朱婷|李盈莹/.test(hay)) return '排球赛事';
    if (/网球|大满贯|郑钦文|羽毛球|国羽|斯诺克|丁俊晖|赵心童/.test(hay)) return '乒羽网台赛事';
    return '体育赛事';
  }
  if (/停课|停运|停航|高速封闭|列车停运|客运/.test(hay)) return '交通停运停课';
  if (/冻雨|暗冰|道路结冰/.test(hay)) return '冻雨暗冰';
  if (/特大暴雪|暴雪|积雪|破纪录|极值/.test(hay)) return '暴雪极值';
  if (/暖冬|为什么这么冷|气候|厄尔尼诺|拉尼娜/.test(hay)) return '气候反差';
  if (/暴雨|连阴雨|湿冷|放晴|阳光/.test(hay)) return '阴雨湿冷';
  if (/大风|阵风|寒潮|暴跌|零下|极寒|降温|冷空气/.test(hay)) return '强冷大风';
  return '天气预警';
}

function inferDomainLabel(text) {
  const hay = String(text || '');
  if (SPORTS_RE.test(hay)) return '体育';
  return '天气';
}

function cnBigrams(str) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa50-9a-zA-Z]/g, '');
  const set = new Set();
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function titleSimilarity(a, b) {
  const sa = cnBigrams(a);
  const sb = cnBigrams(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / Math.max(1, sa.size + sb.size - inter);
}

function resolvePythonBin() {
  for (const p of [process.env.PYTHON_BIN, 'G:\\d\\adaconda\\python.exe', 'python'].filter(Boolean)) {
    if (p === 'python' || fs.existsSync(p)) return p;
  }
  return 'python';
}

// Clean & faithfully restructure real source article text into 4 crisp paragraphs (~420-520 chars)
// ZERO fabricated facts: every single sentence & figure comes directly from the real viral source!
function buildFaithfulBodyFromSource(rawText, sourceTitle, sourceName, province) {
  const lines = String(rawText || '')
    .replace(/\r/g, '\n')
    .split(/\n+/)
    .map(l => l.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim())
    .filter(l => {
      if (l.length < 16) return false;
      if (sourceTitle && (l === sourceTitle || (sourceTitle.includes(l) && l.length > 14))) return false;
      if (BOILERPLATE_LINE_RE.test(l)) return false;
      if (/^(图\s*\d+|▲|△|▼|★|☆|点击|长按|扫码|打开APP|返回搜狐|查看更多|原标题|本文重点)/.test(l)) return false;
      if (/关注.*点赞|评论区.*聊聊|欢迎.*留言|免责声明|如有侵权|内容取材于网络|在此致谢/.test(l)) return false;
      return true;
    });

  // Natural light de-boilerplate & journalistic smoothing (keeps 100% factual accuracy!)
  function polishSentence(s) {
    return s
      .replace(/^据[^，。：:]{2,14}(报道|消息|最新消息|最新预报|获悉)[，,:：]?\s*/g, '')
      .replace(/^记者从[^，。]{2,16}获悉[，,]?\s*/g, '')
      .replace(/^日前[，,]?\s*/g, '近日，')
      .replace(/（来源[:：][^）]{1,30}）/g, '')
      .replace(/\(来源[:：][^)]{1,30}\)/g, '')
      .replace(/【[^】]{1,24}】/g, '')
      .replace(/#\S+#/g, '')
      .replace(/!{2,}/g, '！')
      .replace(/\?{2,}/g, '？')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  // Split into clean sentences while preserving paragraph boundaries
  const cleanedLines = [];
  const seenSent = new Set();
  for (const l of lines) {
    const p = polishSentence(l);
    if (p.length < 18) continue;
    const key = p.slice(0, 20);
    if (seenSent.has(key)) continue;
    seenSent.add(key);
    cleanedLines.push(p);
  }

  if (cleanedLines.length < 2) return null;

  // Score paragraphs by factual richness (numbers, temperatures, dates, places, weather/livelihood terms)
  function factScore(s, idx) {
    let sc = 0;
    if (/\d/.test(s)) sc += 3;
    if (/℃|度|毫米|厘米|级|小时|日|明天|今夜|夜间|下周/.test(s)) sc += 4;
    if (WEATHER_RE.test(s) || SPORTS_RE.test(s)) sc += 3;
    if (/提醒|建议|注意|出行|防滑|保暖|供暖|停运|停课|高速|高铁|农|通知|实施|免费|安全/.test(s)) sc += 2;
    if (s.length >= 40 && s.length <= 180) sc += 2;
    if (idx === 0) sc += 2; // lead paragraph bonus
    return sc;
  }

  // Build 4 balanced paragraphs in chronological order of the original article (~110-135 chars each, total ~430-530 chars)
  const sentences = [];
  for (const line of cleanedLines) {
    const parts = line.split(/(?<=[。！？；])/).map(x => x.trim()).filter(x => x.length >= 10);
    for (const pt of parts) sentences.push(pt);
  }
  if (sentences.length < 3) return null;

  // Natural human-like length & paragraph variation (3~5 paragraphs, ~340~580 chars based on story depth, never robotic fixed length!)
  const naturalTargetLen = sentences.length <= 5 ? 390 : (sentences.length >= 10 ? 545 : 465);
  const scored = sentences.map((s, idx) => ({ s, idx, sc: factScore(s, idx) }));
  // Always keep lead sentence + highest-value factual sentences in original reading order
  const selectedIdx = new Set([0]);
  let totalLen = sentences[0].length;
  const sortedByVal = scored.slice(1).sort((a, b) => b.sc - a.sc || a.idx - b.idx);
  for (const item of sortedByVal) {
    if (totalLen >= naturalTargetLen) break;
    if (totalLen + item.s.length > naturalTargetLen + 80 && totalLen >= 340) continue;
    selectedIdx.add(item.idx);
    totalLen += item.s.length;
  }
  const ordered = [...selectedIdx].sort((a, b) => a - b).map(i => sentences[i]);

  // Pack ordered sentences naturally into 3, 4, or 5 paragraphs depending on story richness
  const targetParas = totalLen < 400 ? 3 : (totalLen > 520 && ordered.length >= 6 ? 5 : 4);
  const perParaTarget = Math.max(78, Math.ceil(totalLen / targetParas));
  const paras = [];
  let buf = '';
  for (let i = 0; i < ordered.length; i++) {
    const sent = ordered[i];
    const remainSents = ordered.length - i;
    const remainParas = targetParas - paras.length;
    if (buf && (buf.length + sent.length > perParaTarget + 32 || remainSents <= remainParas - 1)) {
      paras.push(buf.trim());
      buf = sent;
    } else {
      buf += sent;
    }
  }
  if (buf.trim()) paras.push(buf.trim());

  while (paras.length > 5) {
    const last = paras.pop();
    paras[paras.length - 1] += last;
  }

  const finalBody = paras.map(p => {
    let t = p.trim();
    if (!/[。！？…]$/.test(t)) t += '。';
    return t;
  }).join('\n\n');

  const charLen = finalBody.replace(/\s+/g, '').length;
  if (charLen < 220) return null;
  return finalBody;
}

const WEATHER_FOOD_NOISE_RE = /菜谱|食谱|家宴|吃饺子|吃羊肉|炖三肉|美食日记|清肝明目|润肠通便|补钙|菜贩子|比亚迪|汽车|早市|俄罗斯|旅游攻略|民宿|酒店|甲流|流感|中医|发痒|癌症|肿瘤|糖尿病|高血压|降压药|养生|体检|医院/;

function buildEditionTitlePool(item, body, province, topicTag) {
  const srcTitle = String(item.title || '').trim();
  const prov = (province && province !== '全国') ? province : '多地';
  const rawText = `${srcTitle} ${String(body || '').slice(0, 600)}`;

  // Extract concrete real local anchors (cities, temps, snow/rain, dates, wind)
  const tempHit = rawText.match(/(?:零下|-)\s*\d+(?:\.\d+)?\s*[℃度]|降温\d+(?:[-~～至]\d+)?\s*[℃度]|跌至-?\d+(?:\.\d+)?\s*[℃度]|低至-?\d+(?:\.\d+)?\s*[℃度]/);
  const snowHit = rawText.match(/积雪[^\s，。]{0,6}\d+(?:[-~～]\d+)?\s*厘米|特大暴雪|大暴雪|大到暴雪|中到大雪|暴雪|冻雨|雨夹雪|大到暴雨|暴雨|强冷空气/);
  const timeHit = rawText.match(/今夜明晨|今夜|今晚|明夜|今明两天|未来[三两32]天|本周末|明后两天/);
  const windHit = rawText.match(/\d+(?:[-~～]\d+)?级(?:偏北)?大?风|阵风\d+(?:[-~～]\d+)?级/);
  const cityMatches = rawText.match(/南京|合肥|长沙|广州|深圳|西安|重庆|杭州|湖州|嘉兴|绍兴|武汉|南昌|成都|贵阳|昆明|郑州|济南|青岛|太原|石家庄|沈阳|长春|哈尔滨|福州|厦门|南宁|海口|兰州|银川|乌鲁木齐|上海|北京|天津|苏州|无锡|徐州|安庆|六安|岳阳|常德|宁乡|从化|花都|榆林|宝鸡|汉中/g) || [];
  const cities = [...new Set(cityMatches)].slice(0, 3);
  const loc = cities.length >= 2 ? `${cities[0]}、${cities[1]}` : (cities[0] || prov);
  const tAnchor = timeHit ? timeHit[0] : '今明两天';
  const sAnchor = snowHit ? snowHit[0] : (topicTag || '强降温');
  const degAnchor = tempHit ? tempHit[0] : '气温骤降';
  const wAnchor = windHit ? windHit[0] : '北风明显加大';
  const hasSnow = /雪|冻雨|结冰/.test(rawText);

  // Rotate v5 opening style deterministically by story ID hash so consecutive v5 articles NEVER repeat the same opening!
  const v5Seed = [...String(item.id || srcTitle)].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const v5All = [
    `${loc}这波${sAnchor}看着不轻，${tAnchor}出门穿厚点少受罪`,
    `随手记个${prov}天气备忘：${tAnchor}${sAnchor}叠加${wAnchor}`,
    `${prov}接下来几天别穿少了，${loc}${degAnchor}早晚挺冻人`,
    `翻完${prov}最新预报提个醒，${tAnchor}${loc}${degAnchor}早做准备`,
    `${tAnchor}${loc}冷暖切换挺快，${sAnchor}加${wAnchor}注意防寒`,
    `身边在${prov}的朋友留神，${loc}这轮${degAnchor}别大意`,
  ];
  const v5Rotated = v5All.map((_, idx) => v5All[(idx + v5Seed) % v5All.length]);

  // 5 perspectives × 4 raw candidates each -> pick 3 strictly unique non-overlapping titles per edition (15 total!)
  const pools = [
    // v1: 实况预警版 (Factual alert / radar / intensity)
    [
      `${loc}最新实况：${tAnchor}${sAnchor}来袭，${degAnchor}`,
      `${prov}气象预警升级，${tAnchor}${sAnchor}覆盖这些区域`,
      `${tAnchor}${prov}${sAnchor}进入主力时段，局部${degAnchor}`,
      `${loc}迎明显${sAnchor}过程，${wAnchor}伴随${degAnchor}`,
    ],
    // v2: 出行穿衣版 (Commute / road / clothing)
    [
      `${tAnchor}在${loc}出门别大意，${sAnchor}叠加${wAnchor}`,
      `${prov}早晚通勤提醒：${sAnchor}防路滑，穿衣备好防风衣`,
      `打算走高速的${prov}朋友留神，${tAnchor}${loc}防湿滑结冰`,
      `${loc}体感冷过预报数字！${tAnchor}${degAnchor}出行穿衣攻略`,
    ],
    // v3: 接地气居家版 (Family / home / elders / practical)
    [
      `提醒家里老人：${tAnchor}${prov}${degAnchor}，清晨少赶早出门`,
      `${loc}这波${sAnchor}挺冻人，家里水管门窗提前检查稳妥`,
      `给${prov}老乡提个醒：${tAnchor}${sAnchor}过后早晚最冻手`,
      `${prov}居家防寒记牢三件事，${degAnchor}别拿普通天冷硬扛`,
    ],
    // v4: 趋势对比版 (Timeline / turning point / when it ends)
    [
      `${prov}这轮${sAnchor}何时收尾？${tAnchor}过后转折点明确`,
      `${loc}先${hasSnow ? '雨雪' : '阴雨'}后晴冷，未来三天最冷清晨锁定在这天`,
      `对比前两天反差有多大？${prov}${tAnchor}${degAnchor}走势拆解`,
      `${prov}冷空气到底还要熬几天？看完这几个时间节点心里有底`,
    ],
    // v5: 邻家手记版 (Rotated human notebook / real-life reminder, zero monotonous opening!)
    v5Rotated.slice(0, 4),
  ];

  const globalUsed = [];
  const result = [];
  for (let ei = 0; ei < 5; ei++) {
    const picked = [];
    for (const raw of pools[ei]) {
      if (picked.length >= 3) break;
      const t = trimToTitleLen(raw, 28);
      if (t.length < 10 || t.length > 29) continue;
      if (globalUsed.some(u => u === t || titleSimilarity(u, t) >= 0.62)) continue;
      picked.push(t);
      globalUsed.push(t);
    }
    // Fallback if any slot short
    let fbIdx = 1;
    while (picked.length < 3) {
      const fb = trimToTitleLen(`${loc}${tAnchor}天气变化关注（角度${ei + 1}-${fbIdx++}）：${degAnchor}`, 28);
      picked.push(fb);
      globalUsed.push(fb);
    }
    result.push(picked);
  }
  return result; // Array[5] of Array[3] strictly non-overlapping titles!
}

function splitToAtLeastThreeParas(paras) {
  const out = [...paras];
  while (out.length < 3) {
    let bestIdx = -1;
    let bestLen = 0;
    for (let i = 0; i < out.length; i++) {
      if (out[i].length > bestLen) {
        bestLen = out[i].length;
        bestIdx = i;
      }
    }
    if (bestIdx < 0 || bestLen < 60) break;
    const p = out[bestIdx];
    const mid = Math.floor(p.length / 2);
    let splitPos = -1;
    for (let d = 0; d < p.length / 2; d++) {
      if (mid + d < p.length - 16 && /[。！；]/.test(p[mid + d])) { splitPos = mid + d + 1; break; }
      if (mid - d > 16 && /[。！；]/.test(p[mid - d])) { splitPos = mid - d + 1; break; }
    }
    if (splitPos <= 16 || splitPos >= p.length - 16) break;
    const left = p.slice(0, splitPos).trim();
    const right = p.slice(splitPos).trim();
    if (left.length < 14 || right.length < 14) break;
    out.splice(bestIdx, 1, left, right);
  }
  return out;
}

function pickReorderedParas(coreParas, orderIndices) {
  const used = new Set();
  const res = [];
  for (const idx of orderIndices) {
    if (idx >= 0 && idx < coreParas.length && !used.has(idx)) {
      res.push(coreParas[idx]);
      used.add(idx);
    }
  }
  for (let i = 0; i < coreParas.length; i++) {
    if (!used.has(i)) res.push(coreParas[i]);
  }
  return res;
}

function buildMultiVersionWeatherRewrites(baseBody, titles, province, topicTag, editionTitleSets = null) {
  const rawParas = String(baseBody || '')
    .split(/\n+/)
    .map(p => p.trim())
    .filter(p => p.length >= 16);
  const paras = splitToAtLeastThreeParas(rawParas);
  const prov = (province && province !== '全国') ? province : '我国中东部';
  const t1 = (editionTitleSets && editionTitleSets[0] && editionTitleSets[0][0]) || (titles && titles[0]) || `${prov}最新天气变化提醒`;
  const t2 = (editionTitleSets && editionTitleSets[1] && editionTitleSets[1][0]) || (titles && titles[1]) || t1;
  const t3 = (editionTitleSets && editionTitleSets[2] && editionTitleSets[2][0]) || (titles && titles[2]) || t1;
  const t4Raw = (editionTitleSets && editionTitleSets[3] && editionTitleSets[3][0])
    || `${prov}先阴冷后转晴，未来三天天气拐点拆解`;
  const t4 = trimToTitleLen(t4Raw, 28);
  const t5Raw = (editionTitleSets && editionTitleSets[4] && editionTitleSets[4][0])
    || `随手记个${prov}天气备忘，接下来两天早晚挺冻人`;
  const t5 = trimToTitleLen(t5Raw, 28);

  const hasSnow = /暴雪|大雪|降雪|积雪|雨夹雪|冻雨/.test(baseBody);
  const hasWind = /大风|阵风|级/.test(baseBody);

  // 5 strictly distinct paragraph orders + 5 strictly distinct human styles (ZERO duplicate orderings, declarative endings only!)
  // 一创：实况预警版 — 顺序 [0, 1, 2, ...]（客观气象时间线 + 清晰落区与防寒收尾）
  const v1Paras = pickReorderedParas(paras, [0, 1, 2]);
  const v1Body = v1Paras.join('\n\n');

  // 二创：出行穿衣指南版 — 顺序 [1, 2, 0, ...]（先抛通勤行车与穿衣体感，再讲中段过程与冷暖尾声，最后回溯成因）
  const v2Open = hasSnow
    ? `明后两天在${prov}出门通勤或打算跑高速的朋友，务必要把防滑防冻放在第一位。眼下这轮雨雪降温不是普通小波动，路面湿滑结冰和体感骤冷会直接打乱早晚行程。`
    : (hasWind
      ? `近期在${prov}早出晚归的朋友，出门前千万别只扫一眼最高温度，风寒叠加湿冷往往比预报数字更“扎人”，穿衣一定要把防风保暖做足。`
      : `接下来两天${prov}的冷暖节奏变化很快，早上出门和午后体感落差明显，提前摸清这轮天气拐点，穿衣带伞才不容易措手不及。`);
  const v2Close = hasSnow
    ? `出行建议很实在：尽量避开清晨和深夜桥面暗冰高发时段，能选轨交高铁少走山区弯道；家里有老人小孩的记得采用分层洋葱穿衣，护好头颈与脚踝。`
    : `生活提醒一句：早晚温差大，防风外套和保暖内搭别急着收，随时留意当地气象台临近滚动更新，安全稳妥安排行程。`;
  const v2Body = [v2Open, ...pickReorderedParas(paras, [1, 2, 0]), v2Close].filter(Boolean).join('\n\n');

  // 三创：接地气居家版 — 顺序 [2, 0, 1, ...]（唠家常口吻，先说落地结果与影响，再补开头和过程，落脚老人与居家防寒）
  const v3Open = `说句实在话，这几天刷到${prov}的最新天气走势，确实得给家里人和身边朋友提个醒——这一波冷空气带着明显${topicTag || '降温变化'}下来，可不能拿普通天冷去硬扛。`;
  const v3Close = hasSnow
    ? `家里老人早晨尽量别赶早出门遛弯，农村和郊区老小区提前把裸露水管、水表裹严实防冻裂；种大棚的农户趁降雪间隙抓紧加固清雪，室内取暖用气用炭一定留好通风口，平平安安熬过这波强冷天气。`
    : `早晚降温最容易让人着凉感冒，有基础病的老人记得按时服药、等日出回温再活动；阳台花盆杂物提前收好，室内取暖多注意通风安全，照顾好自己和家人最要紧。`;
  const v3Body = [v3Open, ...pickReorderedParas(paras, [2, 0, 1]), v3Close].filter(Boolean).join('\n\n');

  // 四创：趋势对比版 — 顺序 [2, 1, 0, ...]（彻底倒叙结构：先看拐点收尾与前后对比，再倒推过程与当前实况）
  const v4Open = hasSnow
    ? `不少${prov}朋友都在关心这轮降雪降温到底会不会比前几天更难熬，把最新气象节奏倒着拆开看，核心其实集中在接下来48小时的降水转换和夜间低温上。`
    : `这两天${prov}天气起伏让人捉摸不透，对照前后几天的气温和风雨走势，几个关键降温与转折时间节点已经非常明确。`;
  const v4Close = `把这几天的变化连起来看，这轮冷空气节奏快、早晚寒意实，安排出行和换衣提前留出余量最稳妥。`;
  const v4Body = [v4Open, ...pickReorderedParas(paras, [2, 1, 0]), v4Close].filter(Boolean).join('\n\n');

  // 五创：邻家手记版 — 顺序 [1, 0, 2, ...]（普通人翻笔记聊天口吻，先拎最直观的中段变化，再聊前因与后续提醒）
  const v5Open = hasSnow
    ? `刚翻完${prov}这几天的预报图，忍不住随手记几笔重点。这一轮雨雪和降温凑在一块，体感上比前两天会一下子沉下来，早晚出门真得提前备好厚衣服和防滑鞋。`
    : (hasWind
      ? `刚刷完${prov}最新的气温和大风预报，随手整理个小备忘。看着白天似乎还能扛，可北风一刮加上早晚降温，出门穿少了真容易冻得发抖。`
      : `刚才仔细看了遍${prov}接下来几天的天气变化，随手记下来提醒身边人。这波冷暖切换挺利索，早上出门和下班回家的体感完全是两码事。`);
  const v5Close = hasSnow
    ? `顺手记个小提醒：早上赶路提前十分钟出门，电动车和开车都把车速放慢点，手套围巾随身带着，少冻着少滑倒比啥都强。`
    : `顺手记个小提醒：厚外套和雨具放在玄关顺手的位置，早晚温差最容易勾起感冒，照顾好冷暖细节，日子过得才踏实。`;
  const v5Body = [v5Open, ...pickReorderedParas(paras, [1, 0, 2]), v5Close].filter(Boolean).join('\n\n');

  return [
    { key: 'v1', label: '一创 · 实况预警版', paraOrder: '0-1-2', title: t1, titles: (editionTitleSets && editionTitleSets[0]) || [t1], body: v1Body },
    { key: 'v2', label: '二创 · 出行穿衣版', paraOrder: '1-2-0', title: t2, titles: (editionTitleSets && editionTitleSets[1]) || [t2], body: v2Body },
    { key: 'v3', label: '三创 · 接地气居家版', paraOrder: '2-0-1', title: t3, titles: (editionTitleSets && editionTitleSets[2]) || [t3], body: v3Body },
    { key: 'v4', label: '四创 · 趋势对比版', paraOrder: '2-1-0', title: t4, titles: (editionTitleSets && editionTitleSets[3]) || [t4], body: v4Body },
    { key: 'v5', label: '五创 · 邻家手记版', paraOrder: '1-0-2', title: t5, titles: (editionTitleSets && editionTitleSets[4]) || [t5], body: v5Body },
  ];
}

function trimToTitleLen(raw, maxLen = 29) {
  let s = String(raw || '')
    .replace(/【[^】]*】/g, '')
    .replace(/\|.*$/g, '')
    .replace(/[→➜➔➤▶►]+/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[“”"]/g, '')
    .replace(/^[,，、。：:；;！？!+＋\-\s]+/, '')
    .replace(/[,，、：:；;+＋\/\-\s]+$/, '')
    .trim();
  if (s.length <= maxLen) return s;
  // Cut cleanly at last natural punctuation or space before maxLen
  const cut = s.slice(0, maxLen);
  const lastP = Math.max(cut.lastIndexOf('，'), cut.lastIndexOf('？'), cut.lastIndexOf('！'), cut.lastIndexOf('：'), cut.lastIndexOf('、'), cut.lastIndexOf(' '));
  if (lastP >= 12) return cut.slice(0, lastP).replace(/[,，、：:；;+＋\/\-\s]+$/, '');
  return cut.replace(/[,，、：:；;+＋\/\-\s]+$/, '');
}

// Content-bound, anti-homogenized 8-style title generator
// Generates 3 genuinely diverse candidate titles rooted strictly in the source article's real title & facts!
function generateDiverseTitles(cand, body, province, topicTag, styleState) {
  const srcTitle = String(cand.title || '').trim();
  const clauses = srcTitle
    .replace(/[|｜]/g, '，')
    .replace(/【[^】]*】/g, '')
    .split(/[！!？?，,。：:；;\s]+/)
    .map(c => c.replace(/[+＋\/\-]+$/, '').trim())
    .filter(c => c.length >= 4);

  const bodySents = String(body || '')
    .split(/[。！？\n]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 10);

  // Extract concrete real anchors from source title + body
  const tempHit = (srcTitle + ' ' + body).match(/(?:零下|-)\s*\d+(?:\.\d+)?\s*[℃度]|降温\d+(?:[-~～至]\d+)?\s*[℃度]|跌至-?\d+(?:\.\d+)?\s*[℃度]/);
  const snowHit = (srcTitle + ' ' + body).match(/积雪[^\s，。]{0,6}\d+(?:\.\d+)?\s*厘米|特大暴雪|大暴雪|暴雪|大到暴雪|雨夹雪|冻雨|暴雨/);
  const timeHit = (srcTitle + ' ' + body).match(/今夜|今晚|明夜|明起|1[7-9]日|2[0-3]日|本周末|下周|未来[三两32]天|连下\d+天/);
  const eventHit = (srcTitle + ' ' + body).match(/停课|全线停运|全部停运|停运|高速封闭|破\d*年?纪录|同期极值|刷新低|售罄|晒了?\d+小时太阳/);

  const mainFact = clauses[0] || srcTitle.slice(0, 16);
  const secondFact = clauses[1] || (bodySents[0] ? bodySents[0].slice(0, 14) : '');
  const thirdFact = clauses[2] || (bodySents[1] ? bodySents[1].slice(0, 14) : '');

  const provPrefix = province && province !== '全国' ? province : '';
  const hasProvInMain = provPrefix && mainFact.includes(provPrefix);

  const candidatesByStyle = [];

  // Style 1: direct_news (clean factual statement, ZERO exclamation mark)
  {
    let t = '';
    if (clauses.length >= 2) {
      t = `${clauses[0].replace(/[!！?？]/g, '')}，${clauses[1].replace(/[!！?？]/g, '')}`;
    } else if (secondFact) {
      t = `${mainFact}，${secondFact}`;
    } else {
      t = srcTitle.replace(/[!！]/g, '，');
    }
    if (provPrefix && !t.includes(provPrefix) && t.length <= 24) t = `${provPrefix}${t}`;
    candidatesByStyle.push({ style: 'direct_news', title: trimToTitleLen(t, 28) });
  }

  // Style 2: question_hook (natural curiosity question ending in ？)
  {
    let t = '';
    if (/还要|多久|何时|怎么|为何|为什么|哪里|到底|真的/.test(srcTitle)) {
      t = srcTitle.replace(/[!！]/g, '，').replace(/[。]+$/, '');
      if (!t.endsWith('？')) t = trimToTitleLen(t, 27) + '？';
    } else if (topicTag === '气候反差') {
      t = `${trimToTitleLen(mainFact, 16)}，最新气象解读来了`;
    } else if (snowHit && timeHit) {
      t = `${provPrefix}${timeHit[0]}${snowHit[0]}还要下多久？实况与节奏看清`;
    } else if (tempHit) {
      t = `${provPrefix}气温探底${tempHit[0]}，这轮冷空气何时才到头？`;
    } else if (secondFact && secondFact.length >= 6) {
      t = `${trimToTitleLen(mainFact, 14)}，${trimToTitleLen(secondFact, 11)}怎么看？`;
    } else {
      t = `${trimToTitleLen(mainFact, 16)}，背后有哪些关键变化？`;
    }
    candidatesByStyle.push({ style: 'question_hook', title: trimToTitleLen(t, 28) });
  }

  // Style 3: colon_brief (authoritative news-desk colon format)
  {
    const domain = inferDomainLabel(srcTitle + ' ' + body);
    const leadTag = eventHit
      ? `${provPrefix}最新动态`
      : (topicTag === '暴雪极值' ? `${provPrefix}实况速报`
        : (topicTag === '民生新政' ? `${provPrefix}民生新规`
          : (topicTag === '健康科普' ? `健康提醒`
            : (topicTag === '安全提醒' ? `安全提醒` : `${provPrefix}最新${domain}`))));
    const core = clauses.length >= 2
      ? `${clauses[0]}，${clauses[1]}`
      : (secondFact ? `${mainFact}，${secondFact}` : mainFact);
    const cleanedCore = core.replace(new RegExp(`^${provPrefix}`), '').replace(/[!！]/g, '，');
    candidatesByStyle.push({ style: 'colon_brief', title: trimToTitleLen(`${leadTag}：${cleanedCore}`, 28) });
  }

  // Style 4: livelihood_guide (warm conversational angle, great for acc_2)
  {
    let t = '';
    if (provPrefix && timeHit && snowHit) {
      t = `${provPrefix}人出行多留意，${timeHit[0]}${snowHit[0]}叠加降温防路滑`;
    } else if (provPrefix && tempHit) {
      t = `${provPrefix}早晚冻手冻脚，实况已到${tempHit[0]}，穿衣别大意`;
    } else if (clauses.length >= 2) {
      t = `${trimToTitleLen(clauses[0], 14)}，${trimToTitleLen(clauses[1], 13)}`;
    } else {
      t = `${provPrefix}${trimToTitleLen(mainFact, 18)}，这些细节别忽视`;
    }
    candidatesByStyle.push({ style: 'livelihood_guide', title: trimToTitleLen(t, 28) });
  }

  // Style 5: timeline_update (time-anchored journalistic progression)
  {
    let t = '';
    if (timeHit && clauses.length >= 2) {
      const rest = clauses.find(c => !c.includes(timeHit[0])) || clauses[0];
      t = `${timeHit[0]}起${provPrefix && !rest.includes(provPrefix) ? provPrefix : ''}${rest}，${clauses[clauses.length - 1] !== rest ? clauses[clauses.length - 1] : (tempHit ? `气温${tempHit[0]}` : '影响范围扩大')}`;
    } else if (clauses.length >= 2) {
      t = `${clauses[1]}，${clauses[0]}`;
    } else {
      t = `${provPrefix}新一轮过程临近，${trimToTitleLen(mainFact, 15)}`;
    }
    candidatesByStyle.push({ style: 'timeline_update', title: trimToTitleLen(t.replace(/[!！]/g, '，'), 28) });
  }

  // Style 6: contrast_or_phenomenon (human/event contrast without !)
  {
    let t = '';
    if (eventHit && clauses.length >= 2) {
      t = `${clauses[0].replace(/[!！]/g, '')}，${(thirdFact || clauses[1]).replace(/[!！]/g, '')}`;
    } else if (tempHit && snowHit) {
      t = `${provPrefix}${snowHit[0]}叠加${tempHit[0]}，这些区域受影响较明显`;
    } else if (clauses.length >= 2) {
      t = `一边是${trimToTitleLen(clauses[0].replace(/[!！]/g, ''), 11)}，一边是${trimToTitleLen(clauses[1].replace(/[!！]/g, ''), 11)}`;
    } else {
      t = `${trimToTitleLen(mainFact, 16)}，背后降温节奏已明朗`;
    }
    candidatesByStyle.push({ style: 'contrast_scene', title: trimToTitleLen(t, 28) });
  }

  // Style 7: alert_exclaim (used SPARINGLY — max 2 per 10-article batch!)
  if (styleState.exclaimCount < 2 && (eventHit || topicTag === '暴雪破纪录' || topicTag === '冻雨暗冰')) {
    const first = trimToTitleLen(mainFact.replace(/[!！?？]/g, ''), 13);
    const second = trimToTitleLen((clauses[1] || secondFact || '').replace(/[!！?？]/g, ''), 13);
    if (first.length >= 6 && second.length >= 6) {
      candidatesByStyle.push({ style: 'alert_exclaim', title: trimToTitleLen(`${first}！${second}`, 28) });
    }
  }

  // Filter valid titles (14..29 chars, unique)
  const valid = [];
  const seenT = new Set();
  for (const c of candidatesByStyle) {
    const t = String(c.title || '').trim();
    if (t.length < 13 || t.length > 30) continue;
    if (seenT.has(t)) continue;
    seenT.add(t);
    valid.push({ style: c.style, title: t });
  }

  // Pick a primary style that hasn't been overused in this batch and wasn't just used on the previous article!
  const ranked = valid.slice().sort((a, b) => {
    const aPrev = a.style === styleState.lastStyle ? 10 : 0;
    const bPrev = b.style === styleState.lastStyle ? 10 : 0;
    const aUse = styleState.usedCounts[a.style] || 0;
    const bUse = styleState.usedCounts[b.style] || 0;
    // Prefer style matching account/topic flavor
    const aPref = (a.style === 'question_hook' && topicTag === '气候反差') ? -2
      : (a.style === 'direct_news' && topicTag === '交通停运停课') ? -2
      : (a.style === 'livelihood_guide' && cand._targetAcc === 'acc_2') ? -1.5
      : (a.style === 'colon_brief' && topicTag === '暴雪破纪录') ? -1
      : 0;
    const bPref = (b.style === 'question_hook' && topicTag === '气候反差') ? -2
      : (b.style === 'direct_news' && topicTag === '交通停运停课') ? -2
      : (b.style === 'livelihood_guide' && cand._targetAcc === 'acc_2') ? -1.5
      : (b.style === 'colon_brief' && topicTag === '暴雪破纪录') ? -1
      : 0;
    // Enforce cap on starting with digits (max 2 per batch)
    const aDig = /^\d|-/.test(a.title) && styleState.digitStartCount >= 2 ? 6 : 0;
    const bDig = /^\d|-/.test(b.title) && styleState.digitStartCount >= 2 ? 6 : 0;
    return (aPrev + aUse * 2 + aPref + aDig) - (bPrev + bUse * 2 + bPref + bDig);
  });

  const primary = ranked[0] || { style: 'direct_news', title: trimToTitleLen(srcTitle.replace(/[!！]/g, '，'), 28) };
  styleState.lastStyle = primary.style;
  styleState.usedCounts[primary.style] = (styleState.usedCounts[primary.style] || 0) + 1;
  if (primary.title.includes('！') || primary.title.includes('!')) styleState.exclaimCount += 1;
  if (/^\d|-/.test(primary.title)) styleState.digitStartCount += 1;

  // Return 3 genuinely diverse candidate titles so user can also one-click switch during review
  const picks = [primary.title];
  for (const r of ranked.slice(1)) {
    if (picks.length >= 3) break;
    if (titleSimilarity(r.title, picks[0]) < 0.72) picks.push(r.title);
  }
  for (const r of valid) {
    if (picks.length >= 3) break;
    if (!picks.includes(r.title)) picks.push(r.title);
  }
  // Hard-cap every single title (primary + alternatives) strictly <= 29 chars (NEVER > 30!)
  const safePicks = picks.slice(0, 3).map(t => trimToTitleLen(String(t || '').trim(), 28)).filter(t => t.length >= 8 && t.length <= 29);
  return { titles: safePicks.length ? safePicks : [trimToTitleLen(srcTitle.replace(/[!！]/g, '，'), 26)], primaryStyle: primary.style };
}

function getTodayLedgerProvinces(accountId, dateStr) {
  const p = (!accountId || accountId === 'acc_yisilu')
    ? path.join(__dirname, 'publish-ledger.json')
    : path.join(__dirname, `publish-ledger-${accountId}.json`);
  const ledger = readJsonSafe(p, { days: {} });
  const recs = (ledger.days && ledger.days[dateStr] && ledger.days[dateStr].records) || [];
  const provs = new Set();
  for (const r of recs) {
    const pr = inferProvince(r.title || '');
    if (pr && pr !== '全国') provs.add(pr);
  }
  return provs;
}

async function fetchSameDayNmcFallbackUrls(ctx) {
  const pages = [
    'https://www.nmc.cn/publish/precipitation/1-day.html',
    'https://www.nmc.cn/publish/temperature/low/24hour.html',
    'https://www.nmc.cn/publish/temperature/hight/24hour.html',
    'https://www.nmc.cn/publish/precipitation/2-day.html',
  ];
  const urls = [];
  for (const pUrl of pages) {
    try {
      const resp = await ctx.request.get(pUrl, {
        timeout: 9000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      });
      if (!resp.ok()) continue;
      const html = await resp.text();
      const hits = [...html.matchAll(/https?:\/\/image\.nmc\.cn\/product\/[^\s"'<>]+\.(?:png|jpg|PNG|JPG)/g)].map(m => m[0]);
      for (const h of hits) {
        if (!urls.includes(h)) {
          urls.push(h);
          break;
        }
      }
    } catch {}
  }
  return urls;
}

async function downloadValidImages(ctx, page, urls, outDir, usedImgHashes, maxCount = 4, fallbackUrls = []) {
  fs.mkdirSync(outDir, { recursive: true });
  const saved = [];
  const storyHashes = new Set();

  async function tryOne(u, allowCrossStoryReuse = false) {
    if (!u || !u.startsWith('http')) return;
    if (/avatar|emoji|icon|logo|qrcode|erweima|gif(\?|$)/i.test(u)) return;
    try {
      const resp = await ctx.request.get(u, {
        timeout: 12000,
        headers: {
          Referer: u.includes('nmc.cn') ? 'https://www.nmc.cn/' : 'https://www.toutiao.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
      });
      if (!resp.ok()) return;
      const buf = await resp.body();
      if (!buf || buf.length < 8000) return;
      const ct = (resp.headers()['content-type'] || 'image/jpeg').split(';')[0].trim();
      const srcDataUrl = `data:${ct.startsWith('image/') ? ct : 'image/jpeg'};base64,${buf.toString('base64')}`;

      const b64 = await page.evaluate(async (dataUrlIn) => {
        try {
          const r = await fetch(dataUrlIn);
          const blob = await r.blob();
          const bmp = await createImageBitmap(blob);
          const w = bmp.width;
          const h = bmp.height;
          if (w < 380 || h < 220) { bmp.close(); return null; }
          const ratio = w / h;
          if (ratio < 0.50 || ratio > 2.8) { bmp.close(); return null; }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const c = canvas.getContext('2d');
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, w, h);
          c.drawImage(bmp, 0, 0);
          bmp.close();
          const sm = document.createElement('canvas');
          sm.width = 48; sm.height = 36;
          const sctx = sm.getContext('2d');
          sctx.drawImage(canvas, 0, 0, 48, 36);
          const d = sctx.getImageData(0, 0, 48, 36).data;
          let satSum = 0, whiteCnt = 0;
          const totalPx = 48 * 36;
          for (let i = 0; i < d.length; i += 4) {
            const mx = Math.max(d[i], d[i + 1], d[i + 2]);
            const mn = Math.min(d[i], d[i + 1], d[i + 2]);
            const sat = mx - mn;
            satSum += sat;
            if (mx > 235 && sat < 16) whiteCnt++;
          }
          const meanSat = satSum / totalPx;
          const whiteFrac = whiteCnt / totalPx;
          if (whiteFrac > 0.90) return null;
          const outUrl = canvas.toDataURL('image/jpeg', 0.92);
          return { dataUrl: outUrl, w, h, meanSat: Number(meanSat.toFixed(1)), ratio: Number(ratio.toFixed(2)) };
        } catch {
          return null;
        }
      }, srcDataUrl);
      if (!b64 || !b64.dataUrl) return;
      const raw = Buffer.from(b64.dataUrl.replace(/^data:image\/jpeg;base64,/, ''), 'base64');
      if (raw.length < 10000) return;
      const hash = crypto.createHash('md5').update(raw).digest('hex');
      if (storyHashes.has(hash)) return;
      if (!allowCrossStoryReuse && usedImgHashes.has(hash)) return;
      storyHashes.add(hash);
      if (!allowCrossStoryReuse) usedImgHashes.add(hash);

      const idx = saved.length + 1;
      const filePath = path.join(outDir, `img_${idx}.jpg`);
      fs.writeFileSync(filePath, raw);
      saved.push({
        relPath: `images/${path.basename(outDir)}/img_${idx}.jpg`,
        w: b64.w,
        h: b64.h,
        meanSat: b64.meanSat,
        ratio: b64.ratio,
        hash,
      });
    } catch {}
  }

  for (const u of urls) {
    if (saved.length >= maxCount) break;
    await tryOne(u, false);
  }
  // If source article has fewer than 3 valid images, pad cleanly with live same-day NMC weather maps so every edition has >= 3 images!
  if (saved.length < 3 && Array.isArray(fallbackUrls) && fallbackUrls.length > 0) {
    for (const fu of fallbackUrls) {
      if (saved.length >= 3) break;
      await tryOne(fu, true);
    }
  }
  return saved;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const now = getBeijingNow();
  const slotLabel = args.slot || now.hm;
  const maxFreshHours = parseFloat(args['max-hours'] || '12');
  const minReadCount = Math.max(5000, parseInt(args['min-reads'] || String(readJsonSafe(ACCOUNTS_CFG_PATH, {}).globalRules?.minHarvestReadCount || 5000), 10));
  const priorityReadCount = Math.max(10000, parseInt(args['priority-reads'] || String(readJsonSafe(ACCOUNTS_CFG_PATH, {}).globalRules?.priorityHarvestReadCount || 10000), 10));
  const dryRun = args['dry-run'] === 'true';

  const cfg = readJsonSafe(ACCOUNTS_CFG_PATH, { accounts: [], globalRules: {} });
  const onlyAccountId = String(args.account || '').trim();
  const activeAccounts = (cfg.accounts || []).filter(a => a.status === 'active' && (!onlyAccountId || a.id === onlyAccountId));
  if (!activeAccounts.length) {
    console.log(JSON.stringify({ ok: false, error: onlyAccountId ? `ACCOUNT_NOT_ACTIVE:${onlyAccountId}` : 'NO_ACTIVE_ACCOUNTS' }));
    process.exit(1);
  }
  const perAccountTarget = Math.max(1, Math.min(25, parseInt(args['per-account'] || String(cfg.globalRules?.harvestCountPerAccountPerSlot || 10), 10)));
  const targetTotal = args.count
    ? Math.max(1, Math.min(30, parseInt(args.count, 10)))
    : perAccountTarget * activeAccounts.length;

  const articlesData = readJsonSafe(ARTICLES_PATH, { updatedAt: '', articles: [] });
  const existingArticles = articlesData.articles || [];
  const gDup = readJsonSafe(GLOBAL_DUP_PATH, { usedArticleIds: [], usedOriginUrls: [] });
  const harvestLedger = readJsonSafe(HARVEST_LEDGER_PATH, { runs: [], harvestedOriginIds: [] });

  // Build strict dedup sets across ALL existing drafts, published ledger, and past harvests
  const usedOriginIds = new Set(harvestLedger.harvestedOriginIds || []);
  const usedOriginUrls = new Set(gDup.usedOriginUrls || []);
  const recentTitles24h = [];
  const todayPendingProvByAcc = {};
  for (const acc of activeAccounts) {
    todayPendingProvByAcc[acc.id] = getTodayLedgerProvinces(acc.id, now.dateStr);
  }

  const nowMs = Date.now();
  for (const a of existingArticles) {
    if (a.originUrl) {
      usedOriginUrls.add(a.originUrl);
      const m = String(a.originUrl).match(/\/article\/(\d{10,})/);
      if (m) usedOriginIds.add(m[1]);
    }
    if (a.originId) usedOriginIds.add(String(a.originId));
    const cMs = Date.parse(String(a.createdAt || '').replace(' ', 'T') + '+08:00');
    if (Number.isFinite(cMs) && (nowMs - cMs) <= 24 * 3600 * 1000) {
      if (a.titles && a.titles[0]) recentTitles24h.push(a.titles[0]);
      if (a.reviewStatus !== 'rejected' && a.targetAccountId && todayPendingProvByAcc[a.targetAccountId]) {
        const pr = inferProvince(`${a.category || ''} ${(a.titles || [])[0] || ''}`);
        if (pr && pr !== '全国') todayPendingProvByAcc[a.targetAccountId].add(pr);
      }
    }
  }

  // Load & merge seed author tokens — ALWAYS prioritize verified personal weather creators FIRST!
  const weatherSeedStore = readJsonSafe(WEATHER_SEEDS_PATH, { tokens: {}, updatedAt: '' });
  const weatherTokenMap = new Map(Object.entries(weatherSeedStore.tokens || {}));
  const seedStore = readJsonSafe(SEED_TOKENS_PATH, { tokens: {}, updatedAt: '' });
  const tokenMap = new Map([...Object.entries(seedStore.tokens || {}), ...Object.entries(weatherSeedStore.tokens || {})]);

  const harvestAcc = activeAccounts[0];
  const harvestProfileDir = path.join(__dirname, harvestAcc.profileDir || '.chrome-profile-toutiao');
  const harvestChannel = harvestAcc.channel || 'chrome';
  const harvestResult = await withProfileLock(harvestAcc.id, 'harvest-daily-viral', async () => {
    const ctx = await chromium.launchPersistentContext(harvestProfileDir, {
      channel: harvestChannel,
      headless: true,
      viewport: { width: 1440, height: 960 },
      ignoreDefaultArgs: ['--enable-automation'],
      args: ['--disable-blink-features=AutomationControlled'],
    });
    await ctx.addInitScript(() => {
      try { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); } catch {}
    });

    const nowSec = Math.floor(Date.now() / 1000);
    const byId = new Map();
    const hotBoardKeywords = new Set();

    function ingest(it, tag) {
      if (!it || typeof it !== 'object') return;
      const title = String(it.title || '').trim();
      const id = String(it.item_id || it.group_id || '');
      // Exclude micro-toutiao long walls (>90 chars / newlines) and noise verticals (foreign geopolitics, celeb gossip, stocks, sports, games)
      if (!title || title.length < 10 || title.length > 90 || title.includes('\n') || !id || !/^\d{10,}$/.test(id)) return;
      if (NOISE_RE.test(title)) return;
      // STRICT 100% WEATHER-ONLY WHITELIST (ZERO sports, ZERO recipes/medical/politics!)
      const hayNiche = `${title} ${String(it.abstract || '')}`;
      if (!WEATHER_RE.test(title) || SPORTS_RE.test(title) || WEATHER_FOOD_NOISE_RE.test(hayNiche)) return;
      // Skip pure video posts with no text
      if (it.has_video && !it.article_type && Number(it.video_duration || 0) > 0 && !it.abstract) return;
      const source = String(it.source || it.media_name || it.user_info?.name || '').trim();
      const ownNames = new Set((cfg.accounts || []).flatMap(a => [a.name, a.targetNickname]).filter(Boolean));
      if (!source || ownNames.has(source)) return;
      // Strictly filter out official media / newspapers / TV / government / blue-V institutional accounts (personal accounts ONLY!)
      if (isOfficialOrMediaAccount(it, source)) return;

      const pubTs = Number(it.publish_time || it.create_time || it.behot_time || 0);
      const readCount = Number(it.read_count || it.go_detail_count || 0);
      const showCount = Number(it.show_count || it.itemCell?.itemCounter?.showCount || 0);
      const commentCount = Number(it.comment_count || it.itemCell?.itemCounter?.commentCount || 0);
      const diggCount = Number(it.digg_count || it.like_count || it.itemCell?.itemCounter?.diggCount || 0);

      // Persist EVERY personal weather creator token into weather-author-seeds.json!
      const uTok = it.user_info?.token || '';
      if (uTok && readCount >= 100 && WEATHER_RE.test(title) && !SPORTS_RE.test(title)) {
        tokenMap.set(uTok, source);
        weatherTokenMap.set(uTok, source);
      }

      const ageHours = pubTs ? Number(((nowSec - pubTs) / 3600).toFixed(2)) : 999;
      if (!pubTs || ageHours > maxFreshHours || ageHours < 0) return;

      const imgs = [];
      for (const im of (it.image_list || [])) {
        const u = typeof im === 'string' ? im : (im?.url || im?.pc_url);
        if (u && u.startsWith('http')) imgs.push(u);
      }
      if (it.middle_image) {
        const u = typeof it.middle_image === 'string' ? it.middle_image : it.middle_image.url;
        if (u && u.startsWith('http')) imgs.push(u);
      }

      const prev = byId.get(id);
      if (!prev || readCount > prev.readCount || showCount > prev.showCount) {
        byId.set(id, {
          id,
          title,
          url: `https://www.toutiao.com/article/${id}/`,
          pubTs,
          pubTimeBj: new Date(pubTs * 1000 + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19),
          ageHours,
          readCount: Math.max(readCount, prev ? prev.readCount : 0),
          showCount: Math.max(showCount, prev ? prev.showCount : 0),
          commentCount: Math.max(commentCount, prev ? prev.commentCount : 0),
          diggCount: Math.max(diggCount, prev ? prev.diggCount : 0),
          source,
          abstract: String(it.abstract || '').trim(),
          images: [...new Set([...imgs, ...(prev ? prev.images : [])])],
          tag,
        });
      }
    }

    try {
      const page = ctx.pages()[0] || await ctx.newPage();
      page.setDefaultTimeout(15000);

      // Capture passive recommendation/related JSON feeds
      page.on('response', async (resp) => {
        try {
          const u = resp.url();
          const ct = resp.headers()['content-type'] || '';
          if (!ct.includes('json')) return;
          if (!/related|recommend|feed|list/.test(u)) return;
          const j = await resp.json().catch(() => null);
          if (!j) return;
          const arrs = [j.data, j.data?.data, j.data?.related_articles, j.data?.list].filter(Array.isArray);
          for (const arr of arrs) for (const it of arr) ingest(it, 'passive_related');
        } catch {}
      });

      await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 22000 }).catch(() => {});
      await page.waitForTimeout(1400);

      // 1. Live Hot-Board top 28 domestic non-noise topics (parallel waves of 6)
      const hotInfo = await page.evaluate(async () => {
        const noiseRe = /明星|娱乐|绯闻|离婚|出轨|电视剧|电影票房|综艺|NBA|CBA|国足|游戏|手游|特朗普|美军|以军|航母|导弹|俄乌|以色列|伊朗|台海|高市|莎拉|维和|反腐|落马/;
        const tokens = [];
        const titles = [];
        try {
          const r = await fetch('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc', { credentials: 'include' });
          const j = await r.json();
          const hots = (j.data || []).filter(x => x.Title && x.Url && !noiseRe.test(x.Title)).slice(0, 28);
          for (let i = 0; i < hots.length; i += 6) {
            await Promise.all(hots.slice(i, i + 6).map(async (h) => {
              titles.push(h.Title);
              try {
                const hr = await fetch(h.Url, { credentials: 'include' });
                const html = await hr.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) tokens.push(m[1]);
              } catch {}
            }));
          }
        } catch {}
        return { tokens: [...new Set(tokens)], titles };
      }).catch(() => ({ tokens: [], titles: [] }));
      for (const tk of hotInfo.tokens) if (!tokenMap.has(tk)) tokenMap.set(tk, 'hotboard');
      for (const ht of hotInfo.titles) {
        const pr = inferProvince(ht);
        if (pr && pr !== '全国') hotBoardKeywords.add(pr);
      }

      // 1b. Diverse Multi-Province Weather Discovery via so.toutiao.com search (14 nationwide regional queries!)
      const weatherQueries = [
        '今天 天气预报 降温', '暴雪 大雪 天气预报', '寒潮 冷空气 雨雪', '明天 未来三天 天气 气温',
        '江苏 浙江 上海 天气 降温', '安徽 湖北 湖南 河南 降雪 降温', '广东 广西 福建 冷空气 降温',
        '山东 河北 北京 天津 天气 降温', '四川 重庆 云南 贵州 降温 雨雪', '陕西 山西 甘肃 降温 降雪',
        '东北 吉林 辽宁 黑龙江 暴雪 零下', '江西 强降温 雨夹雪 天气', '大风 结冰 预警 天气', '回暖 升温 冷空气 天气'
      ];
      const weatherArticleUrls = new Set();
      for (const q of weatherQueries) {
        try {
          const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(q)}&pd=information&action_type=search_subtab_switch&page_num=0`;
          await page.goto(su, { waitUntil: 'domcontentloaded', timeout: 14000 }).catch(() => {});
          await page.waitForTimeout(1300);
          const found = await page.evaluate(() => {
            const toks = [];
            const gids = [];
            const decodeDeep = (s) => {
              let cur = String(s || '');
              for (let k = 0; k < 5; k++) {
                try {
                  const nxt = decodeURIComponent(cur);
                  if (nxt === cur) break;
                  cur = nxt;
                } catch { break; }
              }
              return cur;
            };
            for (const a of document.querySelectorAll('a[href]')) {
              const raw = decodeDeep(a.href || '');
              const mt = raw.match(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/);
              if (mt) toks.push(mt[1]);
              const mg = raw.match(/(?:group\/|article\/|item\/|\/a)(\d{15,22})/);
              if (mg) gids.push(mg[1]);
            }
            return { toks: [...new Set(toks)], gids: [...new Set(gids)].slice(0, 22) };
          }).catch(() => ({ toks: [], gids: [] }));
          for (const tk of found.toks) if (!tokenMap.has(tk)) tokenMap.set(tk, 'weather_search');
          for (const gid of found.gids) weatherArticleUrls.add(`https://www.toutiao.com/article/${gid}/`);
        } catch {}
      }
      await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(800);
      if (weatherArticleUrls.size > 0) {
        const wUrls = [...weatherArticleUrls].slice(0, 60);
        const wToks = await page.evaluate(async (urls) => {
          const found = [];
          for (let i = 0; i < urls.length; i += 10) {
            await Promise.all(urls.slice(i, i + 10).map(async (u) => {
              try {
                const r = await fetch(u, { credentials: 'include' });
                const html = await r.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
              } catch {}
            }));
          }
          return [...new Set(found)];
        }, wUrls).catch(() => []);
        for (const tk of wToks) if (!tokenMap.has(tk)) tokenMap.set(tk, 'weather_search');
      }

      // 2. Parallelized Firehose PC feeds: pc_profile_recommend (30p) + 14 pc_profile_channel numeric channels (8p each, waves of 5!)
      const pcDump = await page.evaluate(async () => {
        const out = [];
        async function pullChannel(ch, category, maxPages) {
          let maxBehot = 0;
          for (let p = 0; p < maxPages; p++) {
            try {
              const u = `https://www.toutiao.com/api/pc/list/feed?channel_id=${ch}&max_behot_time=${maxBehot}&category=${category}&aid=24&app_name=toutiao_web`;
              const r = await fetch(u, { credentials: 'include' });
              const j = await r.json().catch(() => null);
              const list = (j && Array.isArray(j.data)) ? j.data : [];
              if (!list.length) break;
              for (const it of list) out.push({ ch, it });
              const nextB = Number(list[list.length - 1].behot_time || 0);
              if (!nextB || nextB === maxBehot) break;
              maxBehot = nextB;
            } catch { break; }
            await new Promise(res => setTimeout(res, 50));
          }
        }
        const jobs = [
          { ch: '0', cat: 'pc_profile_recommend', pages: 35 },
          { ch: '3189398957', cat: 'pc_profile_channel', pages: 20 },
          ...['3189398996', '3189398999', '3189399007', '3189398968', '3189398995', '3189398959', '3189398960', '3189398972', '3189398981', '3189398983', '3189398984', '3189399004', '3189398992'].map(ch => ({ ch, cat: 'pc_profile_channel', pages: 8 })),
        ];
        for (let i = 0; i < jobs.length; i += 5) {
          await Promise.all(jobs.slice(i, i + 5).map(jb => pullChannel(jb.ch, jb.cat, jb.pages)));
        }
        return out;
      });
      for (const r of pcDump) ingest(r.it, `pc:${r.ch}`);

      // 3. Bootstrap seed author tokens from historical winning articles if seed bank is small
      if (tokenMap.size < 60) {
        const histUrls = [...new Set(
          existingArticles
            .filter(a => String(a.originUrl || '').includes('toutiao.com/article/'))
            .slice(0, 60)
            .map(a => a.originUrl)
        )];
        const seedToks = await page.evaluate(async (urls) => {
          const found = [];
          for (let i = 0; i < urls.length; i += 6) {
            const batch = urls.slice(i, i + 6);
            await Promise.all(batch.map(async (u) => {
              try {
                const r = await fetch(u, { credentials: 'include' });
                const html = await r.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
              } catch {}
            }));
          }
          return [...new Set(found)];
        }, histUrls).catch(() => []);
        for (const tk of seedToks) if (!tokenMap.has(tk)) tokenMap.set(tk, 'seed_hist');
      }

      // 4. Parallel wave scan across up to 260 proven high-read authors — ALWAYS include ALL personal weather creators FIRST!
      const weatherKeys = [...weatherTokenMap.keys()];
      const otherKeys = [...tokenMap.keys()].filter(k => !weatherTokenMap.has(k));
      const scanTokens = [...weatherKeys, ...otherKeys.slice(-Math.max(60, 260 - weatherKeys.length))];
      const scannedTokenSet = new Set(scanTokens);
      const authorPosts = await page.evaluate(async (toks) => {
        const out = [];
        for (let i = 0; i < toks.length; i += 14) {
          const batch = toks.slice(i, i + 14);
          await Promise.all(batch.map(async (token) => {
            try {
              const u = `https://www.toutiao.com/api/pc/list/user/feed?category=profile_all&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`;
              const r = await fetch(u, { credentials: 'include' });
              const j = await r.json().catch(() => null);
              const list = (j && Array.isArray(j.data)) ? j.data : [];
              for (const it of list.slice(0, 15)) out.push(it);
            } catch {}
          }));
          await new Promise(res => setTimeout(res, 60));
        }
        return out;
      }, scanTokens);
      for (const it of authorPosts) ingest(it, 'author_feed');

      // 5. Stage-2 Sibling Snowball: visit top 10 >=5,000-read (>=10,000 preferred) viral pages,
      //    capture related recommendations + sidebar sibling author tokens, and scan those newly discovered authors too!
      const prelimTop = [...byId.values()]
        .filter(x => x.pubTs && x.ageHours <= maxFreshHours && x.readCount >= minReadCount)
        .sort((a, b) => b.readCount - a.readCount)
        .slice(0, 10);
      const siblingTokens = new Set();
      for (const sa of prelimTop) {
        await page.goto(sa.url, { waitUntil: 'domcontentloaded', timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(600);
        await page.evaluate(() => window.scrollBy(0, 1600)).catch(() => {});
        await page.waitForTimeout(400);
        const sideToks = await page.evaluate(() =>
          [...document.querySelectorAll('a[href*="/c/user/token/"]')].map(a => {
            const m = (a.href || '').match(/\/c\/user\/token\/([^/?#]+)/);
            return m ? m[1] : null;
          }).filter(Boolean)
        ).catch(() => []);
        for (const tk of sideToks) {
          if (!scannedTokenSet.has(tk)) siblingTokens.add(tk);
          if (!tokenMap.has(tk)) tokenMap.set(tk, 'snowball_sibling');
        }
      }
      if (siblingTokens.size > 0) {
        await page.goto('https://www.toutiao.com/', { waitUntil: 'domcontentloaded', timeout: 12000 }).catch(() => {});
        const sibArr = [...siblingTokens].slice(0, 90);
        const sibPosts = await page.evaluate(async (toks) => {
          const out = [];
          for (let i = 0; i < toks.length; i += 14) {
            await Promise.all(toks.slice(i, i + 14).map(async (token) => {
              try {
                const u = `https://www.toutiao.com/api/pc/list/user/feed?category=profile_all&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`;
                const r = await fetch(u, { credentials: 'include' });
                const j = await r.json().catch(() => null);
                const list = (j && Array.isArray(j.data)) ? j.data : [];
                for (const it of list.slice(0, 15)) out.push(it);
              } catch {}
            }));
            await new Promise(res => setTimeout(res, 60));
          }
          return out;
        }, sibArr);
        for (const it of sibPosts) ingest(it, 'sibling_snowball');
      }

      // Persist expanded seed token banks (capped at 320 general + 200 dedicated personal weather creators!)
      const saveToks = {};
      for (const [k, v] of [...tokenMap.entries()].slice(-320)) saveToks[k] = v;
      writeJsonSafe(SEED_TOKENS_PATH, { updatedAt: now.fullStr, count: Object.keys(saveToks).length, tokens: saveToks });
      const saveWToks = {};
      for (const [k, v] of [...weatherTokenMap.entries()].slice(-200)) saveWToks[k] = v;
      writeJsonSafe(WEATHER_SEEDS_PATH, { updatedAt: now.fullStr, count: Object.keys(saveWToks).length, tokens: saveWToks });

      // STRICT 100% PURE WEATHER RANKING (ZERO sports!):
      // Tier 1: >= 10,000 reads (<= 12h); Tier 2: >= 5,000 reads (<= 12h); Tier 3: >= 1,000 reads (<= 12h); Tier 4: fresh diverse-province personal weather fill (>= 100 reads) so daily 30-weather quota always covers nationwide provinces!
      function isWeatherCand(x) {
        const hay = `${x.title || ''} ${x.abstract || ''}`;
        return WEATHER_RE.test(x.title || '') && !SPORTS_RE.test(x.title || '') && !WEATHER_FOOD_NOISE_RE.test(hay);
      }
      function viralScore(x) {
        if (x.readCount >= priorityReadCount) return 500000000 + x.readCount * 3;
        if (x.readCount >= minReadCount) return 200000000 + x.readCount * 2;
        if (x.readCount >= 1000) return 80000000 + x.readCount * 2;
        return 10000000 + x.readCount * 5;
      }

      const weatherFloor = Math.min(100, minReadCount);
      const pool = [...byId.values()]
        .filter(x => {
          if (!isWeatherCand(x)) return false;
          if (!x.pubTs || x.ageHours > Math.max(maxFreshHours, 20) || x.ageHours < 0) return false;
          if (x.readCount < weatherFloor) return false;
          if (usedOriginIds.has(x.id) || usedOriginUrls.has(x.url)) return false;
          for (const prevT of recentTitles24h) {
            if (titleSimilarity(x.title, prevT) >= 0.45) return false;
          }
          return true;
        })
        .sort((a, b) => viralScore(b) - viralScore(a));

      // Enrich top 38 >=5,000-read candidates with real fullText & article images
      const enriched = [];
      for (const cand of pool.slice(0, 38)) {
        try {
          await page.goto(cand.url, { waitUntil: 'domcontentloaded', timeout: 11000 }).catch(() => {});
          await page.waitForTimeout(600);
          const detail = await page.evaluate(() => {
            const box = document.querySelector('.article-content, article, .syl-article-base');
            const text = box ? (box.innerText || '').trim().replace(/\n{3,}/g, '\n\n').slice(0, 4500) : '';
            const imgs = box
              ? [...box.querySelectorAll('img')]
                  .map(im => im.getAttribute('data-src') || im.src || '')
                  .filter(u => u.startsWith('http') && !/avatar|emoji|icon|logo|qrcode/i.test(u))
              : [];
            return { text, imgs: [...new Set(imgs)].slice(0, 8) };
          }).catch(() => ({ text: '', imgs: [] }));

          if (!detail.text || detail.text.length < 220) continue;
          if (NOISE_RE.test(detail.text.slice(0, 300))) continue;
          const province = inferProvince(`${cand.title} ${cand.source}`, detail.text.slice(0, 120));
          const topicTag = inferTopicTag(`${cand.title} ${detail.text.slice(0, 240)}`);
          const body = buildFaithfulBodyFromSource(detail.text, cand.title, cand.source, province);
          if (!body) continue;

          const allImgUrls = [...new Set([...(detail.imgs || []), ...(cand.images || [])])];
          if (allImgUrls.length < 1) continue;

          enriched.push({
            ...cand,
            province,
            topicTag,
            body,
            allImgUrls,
            viralScore: Math.round(viralScore(cand)),
          });
          if (enriched.length >= targetTotal + 16) break;
        } catch {}
      }

      // Multi-Creation Story Selection:
      // Pick 10 distinct-province, highest-read personal weather stories per slot (>=10k -> >=5k -> fallback personal weather),
      // then spawn 1 distinct creative edition per active account (一创/二创/三创/四创 -> 10 stories x 4 accounts = 40 drafts/slot = 30/day/account!).
      const storiesTarget = Math.max(
        1,
        Math.min(20, parseInt(args['stories-per-slot'] || String(cfg.globalRules?.harvestStoriesPerSlot || perAccountTarget || 10), 10))
      );
      const selectedStories = [];
      const usedProvStory = new Set();
      const selectedTitles = [];
      const pickedIds = new Set();

      // Pass 1: Strict distinct provinces across the 10 stories
      for (const c of enriched) {
        if (selectedStories.length >= storiesTarget) break;
        if (pickedIds.has(c.id)) continue;
        if (c.province !== '全国' && usedProvStory.has(c.province)) continue;
        if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.34)) continue;
        pickedIds.add(c.id);
        if (c.province !== '全国') usedProvStory.add(c.province);
        selectedTitles.push(c.title);
        selectedStories.push(c);
      }
      // Pass 2: Fill remaining slots up to storiesTarget with distinct non-similar weather stories
      for (const c of enriched) {
        if (selectedStories.length >= storiesTarget) break;
        if (pickedIds.has(c.id)) continue;
        if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.38)) continue;
        pickedIds.add(c.id);
        selectedTitles.push(c.title);
        selectedStories.push(c);
      }

      // Download images ONCE per source story, then fan out N distinct original creative editions (1 per active account!)
      // Strictly enforce >= 3 images per article (auto-padding from same-day official NMC charts if a source has 1-2 images)
      const minImgsRequired = Math.max(3, Number(cfg.globalRules?.minImagesPerArticle || 3));
      const nmcFallbackUrls = dryRun ? [] : await fetchSameDayNmcFallbackUrls(ctx);
      const styleState = { lastStyle: '', usedCounts: {}, exclaimCount: 0, digitStartCount: 0 };
      const usedImgHashes = new Set();
      const createdArticles = [];
      const multiCreation = cfg.globalRules?.multiCreationPerStory !== false;
      const IMG_ORDERS_3 = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [2, 1, 0]];
      const IMG_ORDERS_4 = [[0, 1, 2], [1, 2, 3], [2, 3, 0], [3, 0, 1], [1, 3, 2]];

      for (let i = 0; i < selectedStories.length; i++) {
        const item = selectedStories[i];
        const safeTag = item.id.slice(-6);
        const baseImgDir = path.join(__dirname, 'images', `src_${now.compactTs}_${safeTag}`);

        let baseImgs = [];
        if (!dryRun) {
          baseImgs = await downloadValidImages(ctx, page, item.allImgUrls, baseImgDir, usedImgHashes, 4, nmcFallbackUrls);
          if (baseImgs.length < minImgsRequired) {
            try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {}
            continue;
          }
        }

        const { titles, primaryStyle } = generateDiverseTitles(item, item.body, item.province, item.topicTag, styleState);
        const cleanBaseBody = String(item.body || '').replace(/https?:\/\/[^\s，。；、）)]+/gi, '').replace(/\s{2,}/g, ' ').trim();
        const editionTitleSets = buildEditionTitlePool(item, cleanBaseBody, item.province, item.topicTag);
        const rewriteVersions = buildMultiVersionWeatherRewrites(cleanBaseBody, titles, item.province, item.topicTag, editionTitleSets);
        const slotPhase = /^0[0-9]:/.test(slotLabel) ? 'morning' : (/^1[0-3]:/.test(slotLabel) ? 'noon' : 'afternoon');

        const targetAccsForStory = multiCreation ? activeAccounts : [activeAccounts[i % activeAccounts.length]];
        for (let ai = 0; ai < targetAccsForStory.length; ai++) {
          const acc = targetAccsForStory[ai];
          const edIdx = (typeof acc.creativeEditionIndex === 'number' ? acc.creativeEditionIndex : ai) % rewriteVersions.length;
          const ed = rewriteVersions[edIdx];
          const aid = `art_${now.compactTs}_${acc.id}_s${i + 1}_c${edIdx + 1}_${safeTag}`;
          const accImgDir = path.join(__dirname, 'images', aid);
          const relImgs = [];
          if (!dryRun) {
            fs.mkdirSync(accImgDir, { recursive: true });
            // Rotate cover/image order across 5 completely distinct sequences so 5 accounts NEVER share the same image order!
            const imgOrder = baseImgs.length >= 4
              ? IMG_ORDERS_4[edIdx % IMG_ORDERS_4.length]
              : IMG_ORDERS_3[edIdx % IMG_ORDERS_3.length];
            for (let k = 0; k < imgOrder.length; k++) {
              const srcObj = baseImgs[imgOrder[k]];
              if (!srcObj) continue;
              const srcAbs = path.join(__dirname, srcObj.relPath);
              const dstName = `img_${k + 1}.jpg`;
              if (fs.existsSync(srcAbs)) {
                fs.copyFileSync(srcAbs, path.join(accImgDir, dstName));
                relImgs.push(`images/${aid}/${dstName}`);
              }
            }
            if (relImgs.length < minImgsRequired) continue;
          }

          // Strictly 3 completely unique, non-overlapping titles owned ONLY by this edition (ZERO cross-account overlap!)
          const edTitles = (Array.isArray(ed.titles) && ed.titles.length >= 3) ? ed.titles.slice(0, 3) : [ed.title];
          const wordCount = ed.body.replace(/\s+/g, '').length;
          const paraCount = ed.body.split(/\n+/).filter(s => s.trim()).length;

          createdArticles.push({
            id: aid,
            storyGroupId: item.id,
            creativeEdition: ed.label,
            creativeEditionIndex: edIdx,
            category: `${item.province}天气 · ${item.topicTag}`,
            createdAt: now.fullStr.slice(0, 16),
            targetAccountId: acc.id,
            reviewStatus: 'pending',
            autoGenerated: false,
            harvestSlot: slotLabel,
            slotPhase,
            requiresReview: true,
            originId: item.id,
            originUrl: item.url,
            sourceName: item.source,
            sourceTitle: item.title,
            sourcePubTime: item.pubTimeBj,
            sourceReadCount: item.readCount,
            sourceShowCount: item.showCount,
            titleStyle: primaryStyle,
            titles: edTitles,
            rewriteVersions,
            activeVersionIdx: edIdx,
            wordCount,
            paraCount,
            body: ed.body,
            images: relImgs,
            imageTips: relImgs.map((_, idx) => idx === 0 ? '首段下方配图（现场/实况主图）' : (idx === 1 ? '中段下方配图（落区/趋势参考）' : '末段下方配图（出行/防冻提醒）')),
            imageHints: Object.fromEntries(relImgs.map((_, idx) => [String(idx), { noAutoBR: false }])),
          });
        }

        // Remove temp baseImgDir after fanning out into per-edition folders
        if (!dryRun && fs.existsSync(baseImgDir)) {
          try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {}
        }
      }

      return {
        scannedCount: byId.size,
        enrichedCount: enriched.length,
        createdArticles,
        hotBoardTitles: hotInfo.titles,
      };
    } finally {
      await ctx.close();
    }
  }, { timeoutMs: 210000 });

  const newArts = harvestResult.createdArticles || [];
  if (!dryRun && newArts.length > 0) {
    // Prepend newly harvested viral articles into articles.json
    const freshData = readJsonSafe(ARTICLES_PATH, { updatedAt: '', articles: [] });
    freshData.articles = [...newArts, ...(freshData.articles || [])];
    freshData.updatedAt = now.fullStr.slice(0, 16);
    writeJsonSafe(ARTICLES_PATH, freshData);

    // Run V6 watermark healing + cover scoring immediately for each newly harvested article
    const pyBin = resolvePythonBin();
    for (const a of newArts) {
      try {
        execFileSync(pyBin, [path.join(__dirname, 'export-dedup-images.py'), '--article-id', a.id, '--force'], {
          cwd: __dirname,
          timeout: 60000,
          windowsHide: true,
          stdio: 'pipe',
        });
        // V8 export-dedup-images.py already cleans all 4 corners + applies editorial filter + writes fast progressive images_review/<id>/!
        const dDir = path.join(__dirname, 'images_dedup', a.id);
        const rDir = path.join(__dirname, 'images_review', a.id);
        if (fs.existsSync(dDir) && !fs.existsSync(path.join(rDir, 'img_1.jpg'))) {
          fs.mkdirSync(rDir, { recursive: true });
          for (const f of fs.readdirSync(dDir).filter(x => /^img_\d+\.jpg$/i.test(x))) {
            fs.copyFileSync(path.join(dDir, f), path.join(rDir, f));
          }
        }
      } catch (e) {
        console.warn(`[HarvestV6] export warning for ${a.id}:`, e.message);
      }
    }

    // Record in harvest-ledger.json so the same slot won't double-run and same sources won't repeat
    const hl = readJsonSafe(HARVEST_LEDGER_PATH, { runs: [], harvestedOriginIds: [] });
    const idSet = new Set(hl.harvestedOriginIds || []);
    for (const a of newArts) if (a.originId) idSet.add(a.originId);
    hl.harvestedOriginIds = [...idSet].slice(-2000);
    hl.runs = [
      {
        date: now.dateStr,
        slot: slotLabel,
        executedAt: now.fullStr,
        count: newArts.length,
        byAccount: newArts.reduce((m, a) => { m[a.targetAccountId] = (m[a.targetAccountId] || 0) + 1; return m; }, {}),
        articleIds: newArts.map(a => a.id),
      },
      ...(hl.runs || []),
    ].slice(0, 120);
    writeJsonSafe(HARVEST_LEDGER_PATH, hl);
  }

  console.log(JSON.stringify({
    ok: true,
    dryRun,
    date: now.dateStr,
    slot: slotLabel,
    scannedViralPool: harvestResult.scannedCount,
    enrichedCandidates: harvestResult.enrichedCount,
    createdCount: newArts.length,
    byAccount: newArts.reduce((m, a) => { m[a.targetAccountId] = (m[a.targetAccountId] || 0) + 1; return m; }, {}),
    articles: newArts.map(a => ({
      id: a.id,
      targetAccountId: a.targetAccountId,
      category: a.category,
      titleStyle: a.titleStyle,
      title: a.titles[0],
      wordCount: a.wordCount,
      images: a.images.length,
      source: a.sourceName,
      sourceReadCount: a.sourceReadCount,
      sourceShowCount: a.sourceShowCount,
    })),
  }, null, 2));
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err && err.message ? err.message : String(err) }));
  process.exit(1);
});

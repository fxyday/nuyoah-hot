'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Toutiao V3.0 Advanced 7-Dimension Pre-Publish Quality & 10K-Read Gate
 * Used synchronously by:
 *   1) harvest-daily-viral.mjs (blocks low-quality drafts BEFORE entering articles.json)
 *   2) toutiaoAdminService.js  (hard gate BEFORE publishing any draft)
 *   3) toutiao-daily-selfcheck.mjs (8-dimension daily audit & auto-quarantine)
 */

const STRICT_SENSITIVE_RE = new RegExp([
  // Politics, foreign policy, military, geopolitical / US-China tech sanctions & foreign media bait
  '政治|时政|国务院|两会|政协|人大|政治局|省委书记|市委书记|市长|县长|厅长|局长|官员|反腐|落马|双开|被查|纪委|监委|受贿|贪污',
  '外交|外交部|使馆|(?<!其)中方|美方|对华|出口管制|芯片管制|光刻机禁令|美国智库|隐形美国设备|外媒发现|外媒称|日媒|美媒称|德新社|违背经济学规律',
  '特朗普|拜登|普京|泽连斯基|美军|以军|俄军|乌军|俄乌|乌克兰|以色列|巴以|伊朗|朝鲜(?!半岛)|台海|台湾省|台岛|南海|国防|导弹|航母|战机|核武|联合国|北约|欧盟|关税|制裁|贸易战|高市|俄罗斯退场',
  // Nationalistic / hate / sensitive scandal bait
  '叛逃|偷偷入籍|入籍日本|最无耻|辱华|台独|港独|国籍争议|换届',
  // Crime, violence, death, vulgar, low-taste
  '监狱|坐牢|刑拘|判刑|洗钱|诈骗|电诈|扫黄|报警|警方|公安局|检察院|法院|起诉|身亡|坠亡|命案|凶手|杀人|强奸|性侵|嫖娼|涉黄|毒品|吸毒|下葬|葬礼|遗体|上厕所|大便|小便',
  // Financial/stock/gambling/medical drugs/celeb gossip
  '股票|A股|涨停|跌停|期货|比特币|虚拟币|博彩|赌球|彩票|双色球|大乐透|盘口|赔率',
  '艾滋病|HIV|梅毒|阴道|肛门|私处|前列腺|性生活|避孕|堕胎|氨氯地平|降压药|降糖药|吃药',
  '明星|绯闻|离婚|出轨|塌房|谢霆锋|刘德华|郭晶晶|霍启刚|哈里王子|梅根|王室|张雪峰下葬'
].join('|'), 'i');

const CLICKBAIT_VETO_RE = /(?:CBA|NBA|重磅|突发|刚刚|大消息|消息|快讯)[！!]|官宣！|炸裂|惊呆|彻底疯了|太狠了|太黑了|黑幕|篮球赛事观察|足球赛事观察|国乒赛事观察|排球赛事观察|体育赛事观察/;

const ROBOTIC_TEMPLATE_RE = new RegExp([
  '这轮冷空气何时才到头',
  '天气变化节奏加快，日常通勤出行做好防护',
  '聊起眼下这轮',
  '把逻辑拆开来看就是',
  '真实细节与背后逻辑一次看清',
  '引发全网热议，实用细节与',
  '成赛后讨论焦点',
  '引发球迷热议$',
  '后续交锋看点依旧十足',
  'Top3查无此人，DELL和HP'
].join('|'));

const TYPO_DUPE_RE = /(?:白天白天|并并|的的|了了|(?<!实实)在在|是是|气温气温|降温降温|降雨降雨|降雪降雪|可能可能|已经已经|探底降温|体感骤冷体感|迎来仅|出现出现)/;

// V4.0 Anti-AIGC Cliché Detector (directly derived from 12-28/12-29 forensic A/B audit where AI-slop got 0.036 reads/article!)
const AIGC_CLICHE_LIST = [
  '悄然酝酿', '逐渐消散', '带来了不小的挑战', '带来了严峻挑战', '面对即将到来的', '在接下来的日子里',
  '活动频繁期', '气候条件对出行', '大家不妨', '与此同时', '此外，', '总而言之', '综上所述',
  '值得注意的是', '不容忽视的是', '显而易见', '毋庸置疑', '引发了广泛关注', '令人深思',
  '欢迎在评论区分享你的真实感受', '欢迎大家在评论区留言讨论', '欢迎在评论区分享', '可以分享给大家呢',
  '您对此有什么看法呢', '大家对此有何看法', '让我们拭目以待', '不仅如此，还', '无疑是一次'
];

function detectAigcSlop(text) {
  const s = String(text || '');
  const hits = [];
  for (const phrase of AIGC_CLICHE_LIST) {
    if (s.includes(phrase)) hits.push(phrase);
  }
  return hits;
}

// User strict no-CTA / no-drain regex (last paragraph MUST be pure declarative — zero comment bait or follow bait!)
const CTA_DRAIN_RE = /评论区|留言区|留言讨论|欢迎留言|欢迎评论|报个坐标|报个数|报个省份|报个城市|晒晒|晒一晒|站个队|聊聊你的|说说你的|你怎么看|你觉得呢|你敢挑战吗|点个赞|点赞转发|关注我|记得收藏|转发给身边|欢迎在评论|说说你印象/;

/**
 * Count effective Chinese display characters under user's strict rule:
 * "数字只占一个字符" — every contiguous numeric token (e.g. -18.3, -12, 1.25, 2027) counts as ONLY 1 character!
 */
function countEffectiveChars(str) {
  return String(str || '')
    .replace(/\s+/g, '')
    .replace(/[，,。！!？?：:；;、“”"'‘’「」《》【】（）()—…·]/g, '')
    .replace(/-?\d+(?:\.\d+)?/g, 'N')
    .length;
}

const DANGLING_END_RE = /(?:的|了|着|在|将|把|被|与|和|及|或|但|而|却|并|因|为|对|向|从|到|给|让|使|令|成|成为|表示|认为|直言|强调|指出|注意|提醒|建议|警惕|关注|迎来|出现|开启|进入|持续|超过|达到|预计|可能|将会|或会|也会|都会|会|已经|正在|可以|需要|必须|应当|应该|开始|结束|发生|带来|导致|引发|造成|面临|陷入|遭遇|值得|了解|一文|最新|刚刚|突发|重磅|消息|跌至|低至|降至|升至|迎|降|达|仅|约|难|问|困|危|局|网友|DELL和HP)$/;

const BAD_TITLE_START_RE = /^(?:结果到了|结果|但是|不过|然而|而且|同时|所以|因此|也就是说|不仅如此|除此之外|于是|竟然|居然)/;

const WEATHER_STRICT_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|降雨|降雪|大风|阵风|零下|℃|预警|气象|霜冻|湿冷|回暖|积雪|气温|晴冷|冷暖/;
const SPORTS_STRICT_RE = /NBA|CBA|欧冠|英超|西甲|意甲|德甲|国王杯|皇马|巴萨|湖人|火箭|掘金|勇士|快船|森林狼|灰熊|76人|凯尔特人|开拓者|热火|独行侠|太阳队|雷霆|马刺|尼克斯|雄鹿|男篮|女篮|男足|女足|国足|国乒|乒超|乒乓|羽毛球|网球|中超|亚冠|体育|比赛|赛事|晋级|夺冠|足球|篮球|排球|拳击|斯诺克|WTT|F1|阿森纳|曼联|切尔西|利物浦|曼城|哈登|詹姆斯|库里|杜兰特|约基奇|王楚钦|孙颖莎|林诗栋|樊振东|郑钦文|赵心童|弗拉格|杨瀚森/i;
const AUTO_STRICT_RE = /比亚迪|特斯拉|新能源车|电动车|电车|油车|燃油车|混动|油混|增程|油价|日系车|日系三强|丰田|本田|日产|奔驰|宝马|奥迪|大众|吉利|奇瑞|广汽|长安汽车|长城汽车|小米汽车|理想|蔚来|小鹏|问界|鸿蒙智行|尊界|极氪|零跑|固态电池|闪充|充电桩|续航|轮胎|油耗|智驾|自动驾驶|高速|自驾|开车|买车|养车|车型|车企|SUV|轿车|上汽/;
const TECH_STRICT_RE = /华为|小米手机|红米|苹果手机|苹果电脑|苹果系统|苹果销量|苹果降价|iPhone|iPad|MacBook|鸿蒙|OPPO|vivo|荣耀|国产手机|手机|短视频|刷屏|伤大脑|护眼|充电|电池|内存|卡顿|微信|话费|宽带|电脑|笔记本|显卡|芯片|半导体|人工智能|AI|大模型|DeepSeek|机器人|宇树|航天|空间站|神舟|卫星|运载火箭|飞船|复兴号|磁悬浮|超级工程|无人机|相机|路由器|数码|测评|评测|操作系统|算力|量子|黑科技/i;
const TECH_GEEK_B2B_VETO_RE = /程序员|开发者|开源模型|量化版|魔改显存|银企直连|企业财务软件|B端|SaaS|API接口|阔直板|16[:比]9屏幕|算力集群|全量适配|生态适配|推理延迟|代码框架/i;
const LIFE_HOME_STRICT_RE = /退休|养老金|社保|医保|存款|定期存款|银行|电费|水费|燃气费|取暖|地暖|暖气|省电|省钱|物业|房子|买房|租房|装修|家电|空调|冰箱|洗衣机|羽绒服|超市|菜市场|买菜|物价|消费|避坑|年货|春节|春运|高铁|火车票|居家|收纳|生活常识|普通家庭|中老年|养生|睡眠|体检|血压|血糖|血脂|痴呆|吞咽|红薯|脑血管|门店|快递员|麦当劳|京东|茶叶/;

const KNOWN_PROVINCES = [
  '北京','天津','河北','山西','内蒙古','辽宁','吉林','黑龙江','上海','江苏','浙江','安徽','福建','江西','山东',
  '河南','湖北','湖南','广东','广西','海南','重庆','四川','贵州','云南','西藏','陕西','甘肃','青海','宁夏','新疆'
];

const CORE_ENTITY_RE = /(?:哈登|詹姆斯|库里|杜兰特|约基奇|东契奇|文班亚马|亚历山大|SGA|弗拉格|杨瀚森|郭艾伦|周琦|王楚钦|孙颖莎|樊振东|林诗栋|梁靖崑|马龙|郑钦文|丁俊晖|赵心童|梅西|C罗|姆巴佩|哈兰德|全红婵|潘展乐|湖人|勇士|火箭|掘金|凯尔特人|快船|灰熊|76人|独行侠|太阳|雷霆|马刺|尼克斯|热火|雄鹿|阿森纳|曼联|切尔西|利物浦|曼城|皇马|巴萨|广东男篮|辽宁男篮|北京首钢|山东魏桥|上海男篮|比亚迪|特斯拉|小米汽车|问界|鸿蒙智行|华为|小米|红米|荣耀|OPPO|vivo|iPhone|苹果|理想|蔚来|小鹏|吉利|奇瑞|长安|长城|上汽|丰田|本田|日产|大众|奔驰|宝马|奥迪|DeepSeek|宇树|梦舟一号|空间站|长征|英超|NBA|CBA|国乒|乒超|斯诺克|北京|天津|河北|山西|内蒙古|辽宁|吉林|黑龙江|上海|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|广西|海南|重庆|四川|贵州|云南|西藏|陕西|甘肃|青海|宁夏|新疆|广州|深圳|成都|杭州|南京|武汉|西安|长沙|郑州|济南|青岛|合肥|沈阳|哈尔滨|长春|昆明|贵阳|南宁|福州|厦门|南昌|太原|石家庄|兰州)/g;

/**
 * Deterministic post-rewrite hygiene scrubber — fixes mechanical duplicate words
 * and strips known robotic filler phrases cleanly without hurting natural prose.
 */
function cleanBrokenChineseTypos(text) {
  let s = String(text || '');
  if (!s) return s;
  // Strip known robotic boilerplate openers & mid-sentence clutter
  s = s.replace(/聊起眼下这轮[^，。！？\n]{1,16}，不少老球迷都感叹局面变化太快，几个关键回合直接改写了走势。?\s*/g, '');
  s = s.replace(/一场备受关注的[^，。！？\n]{1,16}刚刚落幕，场上细节和赛后数据比比分本身更有看头。?\s*/g, '');
  s = s.replace(/把逻辑拆开来看就是，?/g, '');
  s = s.replace(/换句直白的话讲，?/g, '');
  // Collapse exact duplicate words created by regex synonym replacements
  const dupeWords = [
    '白天', '夜间', '清晨', '早晚', '气温', '降温', '降雨', '降雪', '冷空气', '最高', '最低',
    '已经', '可能', '目前', '眼下', '同时', '伴随', '出现', '明显', '继续', '仍然', '并且', '而且', '其实', '确实'
  ];
  for (const w of dupeWords) {
    s = s.replace(new RegExp(`${w}${w}`, 'g'), w);
  }
  s = s.replace(/并并/g, '并');
  s = s.replace(/的的/g, '的');
  s = s.replace(/了了/g, '了');
  s = s.replace(/在在/g, '在');
  s = s.replace(/是是/g, '是');
  s = s.replace(/日日均/g, '日均');
  s = s.replace(/白天日间/g, '白天');
  s = s.replace(/大风阵风/g, '阵风');
  s = s.replace(/探底降温/g, '骤降');
  s = s.replace(/体感骤冷体感/g, '体感骤冷');
  s = s.replace(/，{2,}/g, '，').replace(/。{2,}/g, '。').replace(/\n{3,}/g, '\n\n');
  s = s.trim();
  // Cleanly close any trailing cut-off fragment after the last full sentence terminator so we NEVER publish truncated half-sentences!
  if (s.length > 180 && !/[。！？?」”"》】）)]$/.test(s)) {
    const lastStop = Math.max(s.lastIndexOf('。'), s.lastIndexOf('！'), s.lastIndexOf('？'), s.lastIndexOf('?'));
    if (lastStop >= Math.floor(s.length * 0.72)) {
      s = s.slice(0, lastStop + 1).trim();
    } else if (/[，,、；;：:]$/.test(s)) {
      s = s.replace(/[，,、；;：:]+$/, '。');
    }
  }
  return s;
}

function classifyVerticalStrict(text, fallbackMeta = '') {
  const t = String(text || '');
  if (SPORTS_STRICT_RE.test(t)) return 'sports';
  if (WEATHER_STRICT_RE.test(t)) return 'weather';
  if (AUTO_STRICT_RE.test(t)) return 'auto';
  if (TECH_STRICT_RE.test(t)) return 'tech';
  if (LIFE_HOME_STRICT_RE.test(t)) return 'life_home';
  return fallbackMeta || 'other';
}

function cnBigrams(str) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa50-9a-zA-Z]/g, '');
  const set = new Set();
  for (let i = 0; i <= clean.length - 2; i++) set.add(clean.slice(i, i + 2));
  return set;
}

function titleJaccard(a, b) {
  const sa = cnBigrams(a);
  const sb = cnBigrams(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / Math.max(1, sa.size + sb.size - inter);
}

function extractCoreEntities(text) {
  const matches = String(text || '').match(CORE_ENTITY_RE) || [];
  return [...new Set(matches.map(m => m.toLowerCase()))];
}

function checkStaleArchaeologyNews(title, bodyHead) {
  const hay = `${title} ${bodyHead.slice(0, 600)}`;
  // Allow historical reference if explicitly anchored to current year 2025/2026/2027 or breaking a record ("创80年纪录"/"近10年新低")
  if (/202[567]年|创\d+年|破\d+年|近\d+年|年来首次|年来最|同期|今年|明年|眼下|如今|如今已/.test(hay)) return false;
  const oldYr = `${title} ${bodyHead.slice(0, 160)}`.match(/(200\d|201\d|202[0-2])年/);
  if (oldYr) return `疑似旧闻考古(${oldYr[0]})`;
  return false;
}

/**
 * Evaluate an article against the 7-Dimension 100-Point Pre-Publish Quality & 10K-Read Gate.
 * @param {object} art - article object from articles.json or harvester candidate
 * @param {object} ctx - { accountCfg, recentTitles48h, repoDir, minPassScore }
 * @returns {{ pass: boolean, score: number, grade: string, vetoes: string[], warnings: string[], breakdown: object }}
 */
function buildTitleSkeleton(title) {
  let s = String(title || '').trim();
  if (!s) return '';
  // Mask province/region/city tokens
  for (const p of KNOWN_PROVINCES) {
    if (s.includes(p)) s = s.split(p).join('{LOC}');
  }
  s = s.replace(/华北|东北|华东|华南|西南|西北|江南|江淮|黄淮|川渝|京津冀|珠三角|长三角|中东部|粤北|苏南|淮北|广州|深圳|成都|杭州|南京|武汉|西安|长沙|郑州|济南|青岛|合肥|沈阳|哈尔滨|长春|昆明|贵阳|南宁|福州|厦门|南昌|太原|石家庄|兰州|烟台|威海|毕节|遵义|辽阳|六盘水/g, '{LOC}');
  // Mask time/holiday markers
  s = s.replace(/202\d年|跨年夜?|元旦假期?|元旦|春节|未来[两三四五\d]天|今明两天|\d{1,2}月|\d{1,2}日|\d{1,2}号|明天|明晚|今夜|今晚|年底/g, '{TIME}');
  // Mask numeric/temp/wind figures
  s = s.replace(/零下\d+(?:\.\d+)?℃?|-?\d+(?:\.\d+)?(?:℃|度|级|万|亿|元|%|倍|公里|小时|分钟|天|年|分)/g, '{NUM}');
  // Mask repeated weather verbs so "冷空气杀入/冷空气直扑/寒潮猛扑" collapse to same template skeleton
  s = s.replace(/强?冷空气|寒潮|暴跌|骤降|猛降|直降|大降|降温|大风|阵风|雨夹雪|冻雨|暴雪|大雪|中雪|小雪|雨雪|冰冻|湿冷|回暖/g, '{WX}');
  // Keep structural skeleton (collapsed repeated tokens + punctuation stripped)
  s = s.replace(/[^\u4e00-\u9fa5{}A-Za-z]/g, '').replace(/(\{[A-Z]+\})\1+/g, '$1');
  return s;
}

function evaluateArticleQualityGate(art, ctx = {}) {
  const title = String((art && art.titles && art.titles[0]) || art?.title || '').trim();
  const srcTitle = String(art?.sourceTitle || '').trim();
  const body = String(art?.body || '').trim();
  const bodyHead = body.slice(0, 650);
  const accCfg = ctx.accountCfg || null;
  const recentTitles48h = Array.isArray(ctx.recentTitles48h) ? ctx.recentTitles48h : [];
  const sameDayTitles = Array.isArray(ctx.sameDayTitles) ? ctx.sameDayTitles : [];
  const sameDayWordCounts = Array.isArray(ctx.sameDayWordCounts) ? ctx.sameDayWordCounts : [];
  const repoDir = ctx.repoDir || __dirname;
  const minPassScore = Number(ctx.minPassScore || 75);
  const isUserEdited = !!art?.userEditedAt;

  const vetoes = [];
  const warnings = [];
  const breakdown = {
    compliance: 20,   // D1: 20
    grammarFlow: 15,  // D2: 15
    titleCtr: 20,     // D3: 20
    sourceHeat: 15,   // D4: 15
    bodyStructure: 10,// D5: 10
    interaction: 10,  // D6: 10
    visuals: 10,      // D7: 10
  };

  // --- D1: Zero-Tolerance Compliance & Timeliness (20 pts) ---
  const sensHitTitle = title.match(STRICT_SENSITIVE_RE);
  const sensHitBody = bodyHead.match(STRICT_SENSITIVE_RE);
  if (sensHitTitle || sensHitBody) {
    vetoes.push(`敏感/涉外红线词：「${(sensHitTitle || sensHitBody)[0]}」`);
    breakdown.compliance = 0;
  }
  if (CLICKBAIT_VETO_RE.test(title)) {
    vetoes.push('命中低质标题党禁词');
    breakdown.compliance = Math.max(0, breakdown.compliance - 12);
  }
  const staleReason = checkStaleArchaeologyNews(title, bodyHead);
  if (staleReason && !isUserEdited) {
    vetoes.push(staleReason);
    breakdown.compliance = Math.max(0, breakdown.compliance - 12);
  }
  if (art?.isWeatherSiteOriginal || /_wx_/.test(String(art?.id || ''))) {
    vetoes.push('违反禁止气象站自创红线');
    breakdown.compliance = 0;
  }
  const isTechAcc = !!(accCfg && Array.isArray(accCfg.verticals) && accCfg.verticals.includes('tech'));
  if (isTechAcc && !isUserEdited) {
    const geekHit = `${title} ${bodyHead.slice(0, 260)}`.match(TECH_GEEK_B2B_VETO_RE);
    if (geekHit) {
      vetoes.push(`命中B端/极客小众词「${geekHit[0]}」（头条35~65岁大众池冷启动极易0读，请换大众科技痛点）`);
      breakdown.titleCtr = 0;
    }
  }
  if (accCfg && Array.isArray(accCfg.verticals) && accCfg.verticals.length && !isUserEdited) {
    const metaVert = String(art?.vertical || (art?.isSportsFallback ? 'sports' : 'weather')).trim();
    const realVert = classifyVerticalStrict(`${title} ${srcTitle}`, metaVert);
    if (!accCfg.verticals.includes(realVert) || (metaVert && !accCfg.verticals.includes(metaVert))) {
      vetoes.push(`跨赛道禁发：目标[${accCfg.verticals.join(',')}]，实测[${realVert}/${metaVert}]`);
      breakdown.compliance = 0;
    }
  }

  // --- D2: Grammar, Typo, Anti-AIGC & Truncation Hygiene (15 pts) ---
  const typoHit = (title + '\n' + body).match(TYPO_DUPE_RE);
  if (typoHit) {
    vetoes.push(`叠词/机械改写病句：「${typoHit[0]}」`);
    breakdown.grammarFlow = 0;
  }
  const tplHit = (title + '\n' + body).match(ROBOTIC_TEMPLATE_RE);
  if (tplHit) {
    vetoes.push(`命中机器人死模板：「${tplHit[0]}」`);
    breakdown.grammarFlow = 0;
  }
  const aigcHits = detectAigcSlop(body);
  if (aigcHits.length >= 2 && !isUserEdited) {
    vetoes.push(`AI模板腔过重(${aigcHits.slice(0, 3).join('/')})，极易触发头条AIGC降权`);
    breakdown.grammarFlow = 0;
  } else if (aigcHits.length === 1 && !isUserEdited) {
    warnings.push(`正文含1处AI套话「${aigcHits[0]}」`);
    breakdown.grammarFlow = Math.max(4, breakdown.grammarFlow - 6);
  }
  // Mid-sentence truncation detector (catches LLM token cutoff like "大家对此有何看法？请" or trailing comma!)
  const bodyTail = body.trim();
  if (bodyTail.length > 0 && !/[。！？?」”"》】）)]$/.test(bodyTail)) {
    vetoes.push(`正文末尾疑似截断残句：「…${bodyTail.slice(-10)}」`);
    breakdown.grammarFlow = 0;
  }
  // Check chronological scrambling in body (e.g., paragraph 1 starts with "结果到了2012" before paragraph 2 mentions "2010年")
  const paras = body.split(/\n+/).map(p => p.trim()).filter(Boolean);
  if (paras.length >= 2 && /^(?:结果到了|后来|最终|因此|正因如此|所以)/.test(paras[0])) {
    vetoes.push('正文首段疑似倒置残句（以"结果/后来/最终"开头）');
    breakdown.grammarFlow = Math.max(0, breakdown.grammarFlow - 10);
  }

  // --- D3: Title Completeness, Entity Retention & High-CTR Power (20 pts) ---
  if (!title || title.length < 14 || title.length > 30) {
    vetoes.push(`标题长度不合规(${title.length}字)`);
    breakdown.titleCtr = 0;
  } else {
    if (DANGLING_END_RE.test(title)) {
      vetoes.push(`标题悬空截断结尾：「${title.slice(-6)}」`);
      breakdown.titleCtr = 0;
    }
    if (BAD_TITLE_START_RE.test(title)) {
      vetoes.push(`标题缺少主语/断头开头：「${title.slice(0, 8)}」`);
      breakdown.titleCtr = 0;
    }
    if (/\d{1,3}-\d{1,3}$/.test(title)) {
      vetoes.push('体育比分截断无结果');
      breakdown.titleCtr = 0;
    }
    if (/^随着[^，]+，[^，]+$/.test(title) && !/积分榜|排名|格局|出炉|揭晓|悬念|争冠|保级|变天|洗牌|大乱|易主|确认|明朗|大变/.test(title)) {
      vetoes.push('「随着A，B」残缺句式（缺少主结果）');
      breakdown.titleCtr = 0;
    }
    const clauses = title.split(/[，,！!？?：:；;]+/).map(c => c.replace(/\s+/g, '').trim()).filter(Boolean);
    const shortNumClause = clauses.find(c => /\d/.test(c) && countEffectiveChars(c) < 8);
    if (shortNumClause) {
      vetoes.push(`存在文字+温度/数字低于8有效字的碎短句（数字按1字计）：「${shortNumClause}」(${countEffectiveChars(shortNumClause)}字)`);
      breakdown.titleCtr = 0;
    } else {
      const shortPlainClause = clauses.find(c => countEffectiveChars(c) < 6);
      if (shortPlainClause) {
        vetoes.push(`存在<6有效字碎短句：「${shortPlainClause}」(${countEffectiveChars(shortPlainClause)}字)`);
        breakdown.titleCtr = 0;
      }
    }
    if (/[？?]/.test(title)) {
      warnings.push('标题含问号，建议改为肯定陈述句（复刻万读爆款风格）');
      breakdown.titleCtr = Math.max(4, breakdown.titleCtr - 4);
    }

    // Core entity retention check against sourceTitle (prevents stripping "哈登"/"SGA"/"比亚迪"/"广东"!)
    if (srcTitle && !isUserEdited) {
      const srcEnts = extractCoreEntities(srcTitle);
      const titleEnts = extractCoreEntities(title);
      if (srcEnts.length > 0 && !srcEnts.some(e => titleEnts.includes(e))) {
        vetoes.push(`标题丢失源爆文核心主体(${srcEnts.slice(0, 3).join('/')})`);
        breakdown.titleCtr = 0;
      }
    }

    // Weather title MUST contain a province/city/region anchor
    const isWeather = String(art?.vertical || '').includes('weather') || (accCfg?.verticals?.length === 1 && accCfg.verticals[0] === 'weather');
    if (isWeather && !KNOWN_PROVINCES.some(p => title.includes(p)) && !/华北|东北|华东|华南|西南|西北|江南|江淮|黄淮|川渝|京津冀|珠三角|长三角|广州|深圳|成都|杭州|南京|武汉|西安|长沙|郑州|济南|青岛|合肥|沈阳|哈尔滨|长春|昆明|贵阳|南宁|福州|厦门|南昌|太原|石家庄|兰州/.test(title)) {
      vetoes.push('天气标题缺少省市地域锚点');
      breakdown.titleCtr = Math.max(0, breakdown.titleCtr - 12);
    }

    // Anti-homogenization against SAME-DAY titles (strict skeleton, 4-char prefix, and length diversity!)
    const curSkel = buildTitleSkeleton(title);
    const cleanHead4 = title.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
    let sameLenBucketHits = 0;
    for (const dtT of sameDayTitles) {
      if (!dtT || dtT === title) continue;
      const dClean = String(dtT).replace(/[^\u4e00-\u9fa5]/g, '');
      const dSkel = buildTitleSkeleton(dtT);
      if (curSkel.length >= 6 && dSkel === curSkel) {
        vetoes.push(`当天标题骨架雷同（严禁清一色同模板句式）`);
        breakdown.titleCtr = 0;
        break;
      }
      if (cleanHead4.length >= 4 && dClean.startsWith(cleanHead4)) {
        vetoes.push(`当天标题前4字撞车（「${cleanHead4}…」，必须更换不同句式开头）`);
        breakdown.titleCtr = 0;
        break;
      }
      if (curSkel.length >= 6 && dSkel.length >= 6 && titleJaccard(curSkel, dSkel) >= 0.45) {
        vetoes.push(`当天标题结构高度雷同（骨架相似≥45%，请换切入角度）`);
        breakdown.titleCtr = 0;
        break;
      }
      if (Math.abs(title.length - String(dtT).length) <= 1) sameLenBucketHits++;
    }
    if (breakdown.titleCtr > 0 && sameLenBucketHits >= 2) {
      warnings.push(`当天已有${sameLenBucketHits}篇标题字数几乎一致(${title.length}字)，建议拉开短/中/长句式梯度`);
      breakdown.titleCtr = Math.max(4, breakdown.titleCtr - 5);
    }

    // Anti-homogenization against recent 48h same-account titles
    const cleanTail6 = title.replace(/[^\u4e00-\u9fa5]/g, '').slice(-6);
    const cleanHead5 = title.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 5);
    for (const prevT of recentTitles48h) {
      if (!prevT || prevT === title) continue;
      const pClean = String(prevT).replace(/[^\u4e00-\u9fa5]/g, '');
      if (cleanTail6.length >= 6 && pClean.endsWith(cleanTail6)) {
        vetoes.push(`与近48h已发标题句尾雷同(…${cleanTail6})`);
        breakdown.titleCtr = 0;
        break;
      }
      if (cleanHead5.length >= 5 && pClean.startsWith(cleanHead5) && titleJaccard(title, prevT) >= 0.42) {
        vetoes.push(`与近48h已发标题高度雷同`);
        breakdown.titleCtr = 0;
        break;
      }
      if (titleJaccard(title, prevT) >= 0.50) {
        vetoes.push('与近48h已发标题相似度≥50%');
        breakdown.titleCtr = 0;
        break;
      }
    }

    // Score high-CTR viral hooks (golden 17~27 chars + numeric anchor + contrast/audience/curiosity)
    if (breakdown.titleCtr > 0) {
      let ctrPts = 8;
      if (title.length >= 17 && title.length <= 27) ctrPts += 4;
      else warnings.push(`标题字数(${title.length})略偏离17~27黄金双行`);
      if (/\d/.test(title)) ctrPts += 4;
      else warnings.push('标题缺少具体数字/比分/℃锚点');
      if (/[？?]|提醒|别大意|反差|惨败|大胜|逆转|爆冷|狂降|暴跌|骤降|翻倍|缩水|实测|对比|老人|车主|家庭|通勤|洗牌|两难|为何|怎么/.test(title)) ctrPts += 4;
      else warnings.push('标题缺少强对比/人群痛点/悬念钩子');
      breakdown.titleCtr = Math.min(20, ctrPts);
    }
  }

  // --- D4: Source Viral Heat (15 pts) ---
  const isSoleWeatherAcc = !!(accCfg && Array.isArray(accCfg.verticals) && accCfg.verticals.length === 1 && accCfg.verticals[0] === 'weather');
  const srcRd = Number(art?.sourceReadCount || 0);
  if (!isUserEdited) {
    if (isSoleWeatherAcc) {
      if (srcRd < 400) {
        vetoes.push(`天气源文阅读过低(${srcRd}<400)`);
        breakdown.sourceHeat = 0;
      } else if (srcRd >= 10000) breakdown.sourceHeat = 15;
      else if (srcRd >= 5000) breakdown.sourceHeat = 13;
      else if (srcRd >= 1500) breakdown.sourceHeat = 11;
      else { breakdown.sourceHeat = 8; warnings.push(`天气源读数(${srcRd})属平季补量，依赖高原创标题放大`); }
    } else {
      if (srcRd < 1500) {
        vetoes.push(`非天气源爆文阅读不足1500(${srcRd})`);
        breakdown.sourceHeat = 0;
      } else if (srcRd >= 30000) breakdown.sourceHeat = 15;
      else if (srcRd >= 10000) breakdown.sourceHeat = 13;
      else if (srcRd >= 5000) breakdown.sourceHeat = 11;
      else { breakdown.sourceHeat = 9; warnings.push(`源文读数(${srcRd})属二级优质补量，已由RTX3090深度原创提质`); }
    }
  }

  // --- D5: Body Structure, V5.0 Deep-Dwell Length (850~1500 golden high-RPM zone) & Concrete Fact Density (10 pts) ---
  const wc = body.replace(/\s+/g, '').length;
  const factAnchors = (body.match(/\d+(?:\.\d+)?\s*(?:℃|度|级|厘米|毫米|cm|mm|克|斤|kg|分|秒|分钟|篮板|助攻|连胜|连败|万|亿|元|块|%|日|号|月|小时|公里|km|米|岁|天|年|家|款|座|场|次|套|冠|项|颗|台|倍|成|层|名|个)/gi) || []).length;
  if (wc < 480 && !isUserEdited) {
    vetoes.push(`正文字数过短(${wc}<480字，短文停留<25秒难以冲破万读且RPM极低)`);
    breakdown.bodyStructure = 0;
  } else if (factAnchors < 2 && !isUserEdited) {
    vetoes.push(`正文缺少具体数据/时间/温度/比分干货(仅${factAnchors}处数字锚点，空洞水文)`);
    breakdown.bodyStructure = 0;
  } else {
    let sPts = 4;
    if (wc >= 850 && wc <= 1550) sPts += 3;
    else if (wc >= 580 && wc < 850) { sPts += 2; warnings.push(`字数(${wc})属中短篇，建议拉升至900~1400字拉长停留时长与广告RPM`); }
    else warnings.push(`字数(${wc})偏离850~1550深度高单价黄金区`);
    if (paras.length >= 4 && paras.length <= 8) sPts += 3;
    else if (paras.length >= 3) sPts += 2;
    else warnings.push(`段落数(${paras.length})偏少，建议4~7段配3图提升完读`);
    breakdown.bodyStructure = Math.min(10, sPts);
  }
  // Same-day body word-count diversity check (prevents robot-like identical-length batch throttling like 650/655/656/657!)
  if (sameDayWordCounts.length > 0 && wc > 0 && !isUserEdited) {
    const tightClones = sameDayWordCounts.filter(w => Number(w) > 0 && Math.abs(wc - Number(w)) <= 12);
    const bandCluster = sameDayWordCounts.filter(w => Number(w) > 0 && Math.abs(wc - Number(w)) <= 35);
    if (tightClones.length >= 1 || bandCluster.length >= 2) {
      vetoes.push(`当天正文字数过于趋同(${wc}字与同日前文${(tightClones[0] || bandCluster[0])}字扎堆，需拉开字数梯度防模板判定)`);
      breakdown.bodyStructure = 0;
    }
  }
  const overlap = Number(art?.sourceOverlap || 0);
  if (overlap > 0.72 && !isUserEdited) {
    warnings.push(`正文与原文6-gram重合偏高(${Math.round(overlap * 100)}%)`);
    breakdown.bodyStructure = Math.max(2, breakdown.bodyStructure - 4);
  }

  // Check body paragraphs for ultra-short fragments (<8 effective chars, numbers = 1 char)
  const shortBodyPara = paras.find(p => countEffectiveChars(p) < 8);
  if (shortBodyPara && !isUserEdited) {
    vetoes.push(`正文存在<8有效字碎段（「${shortBodyPara}」，数字按1字计）`);
    breakdown.bodyStructure = 0;
  }

  // --- D6: 15K-Read Declarative Closing Hygiene (ZERO CTA / ZERO trailing question / minimal question marks!) ---
  const lastPara = paras[paras.length - 1] || '';
  const totalQMarks = (body.match(/[？?]/g) || []).length;
  const hasCtaDrain = CTA_DRAIN_RE.test(lastPara);
  const endsWithQuestion = /[？?]\s*$/.test(lastPara);
  if (hasCtaDrain && !isUserEdited) {
    vetoes.push('末段存在评论区/互动引流词（严格禁止末段引流，必须纯净陈述句收尾）');
    breakdown.interaction = 0;
  } else if (endsWithQuestion && !isUserEdited) {
    vetoes.push('末段以问号结尾（必须使用陈述句自然收尾，不可引导提问）');
    breakdown.interaction = 0;
  } else if (totalQMarks > 1 && !isUserEdited) {
    warnings.push(`正文含${totalQMarks}处问号，建议改为全陈述句（复刻万读实证风格）`);
    breakdown.interaction = Math.max(4, 10 - totalQMarks * 2);
  } else {
    breakdown.interaction = totalQMarks === 0 ? 10 : 8;
  }

  // --- D7: Visuals / 3-Image Completeness (10 pts) ---
  // Check raw images/, images_dedup/, AND images_review/ so cloud runners (where raw images/ is gitignored) never falsely quarantine!
  const imgs = Array.isArray(art?.images) ? art.images : [];
  let validImgCount = 0;
  for (const rel of imgs.slice(0, 3)) {
    const cleanRel = String(rel || '').replace(/^\.\//, '');
    const candidates = path.isAbsolute(cleanRel)
      ? [cleanRel]
      : [
          path.join(repoDir, cleanRel),
          path.join(repoDir, cleanRel.replace(/^images\//, 'images_dedup/')),
          path.join(repoDir, cleanRel.replace(/^images\//, 'images_review/')),
        ];
    let okOne = false;
    for (const abs of candidates) {
      try {
        if (fs.existsSync(abs) && fs.statSync(abs).size >= 4096) { okOne = true; break; }
      } catch {}
    }
    if (okOne) validImgCount++;
  }
  if (validImgCount < 2 && imgs.length > 0) {
    vetoes.push(`有效高清配图不足(${validImgCount}张)`);
    breakdown.visuals = 0;
  } else if (validImgCount >= 3) {
    breakdown.visuals = 10;
  } else if (validImgCount === 2) {
    breakdown.visuals = 6;
    warnings.push('仅2张有效配图（3图视觉完整度更佳）');
  } else {
    breakdown.visuals = 4;
  }

  const score = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const pass = vetoes.length === 0 && score >= minPassScore;
  const grade = !pass ? 'REJECT' : (score >= 90 ? 'S' : (score >= 82 ? 'A' : 'B'));

  return { pass, score, grade, vetoes, warnings, breakdown };
}

/**
 * Append a tailored, natural, non-robotic comment-hook question to the closing paragraph
 * when an article lacks an engagement trigger (major multiplier for Toutiao 50k+ pool).
 */
/**
 * Build a pure declarative, practical closing sentence (15k-read style: ZERO CTA, ZERO question marks).
 */
function buildNaturalEngagementCloser(vertical, title, province, seed = 0) {
  const s = Math.abs(Number(seed) || 0);
  if (vertical === 'weather') {
    const loc = province && province !== '全国' ? province : '各地';
    const opts = [
      `早晚低温叠加风寒效应体感更冷，${loc}出行提前备好防风厚外套和防滑鞋更稳妥。`,
      `这轮冷暖切换节奏偏快，早出晚归做好头部与脚踝保暖、留意路面湿滑结冰最关键。`,
      `接下来几天早晚温差依然明显，提前关注当地气象台滚动预报并合理增减衣物最为实用。`,
      `低温时段尽量减少清晨和深夜不必要的高速及山区出行，家里老人小孩注意防寒防滑。`,
    ];
    return opts[s % opts.length];
  }
  if (vertical === 'sports') {
    const opts = [
      `从整场攻防效率与轮换深度来看，接下来的赛程体能分配与临场调整将直接左右排名走势。`,
      `这组实战数据已经把双方短板摆上台面，后续交锋谁能稳住关键回合谁就握住主动权。`,
    ];
    return opts[s % opts.length];
  }
  if (vertical === 'auto') {
    const opts = [
      `结合日常通勤距离、充电条件与长期维保账来选车，比盲目跟风参数配置更稳妥。`,
      `算清购车成本、冬季续航与后期保值率这三笔实用账，普通家庭用车的决定会踏实得多。`,
    ];
    return opts[s % opts.length];
  }
  if (vertical === 'tech') {
    const opts = [
      `把高频耗电与后台自启项理顺，老设备照样能流畅多用一两年，省心又省钱。`,
      `理清自身真实使用场景再做升级选择，避开华而不实的溢价功能最为划算。`,
    ];
    return opts[s % opts.length];
  }
  const opts = [
    `提前把关键时间节点和细则核对清楚，落到日常生活与家庭开支上就会踏实许多。`,
    `看清数字背后的真实规则并按自家实际情况做好安排，比盲目焦虑更有用。`,
  ];
  return opts[s % opts.length];
}

module.exports = {
  STRICT_SENSITIVE_RE,
  CLICKBAIT_VETO_RE,
  ROBOTIC_TEMPLATE_RE,
  TYPO_DUPE_RE,
  CTA_DRAIN_RE,
  DANGLING_END_RE,
  BAD_TITLE_START_RE,
  countEffectiveChars,
  cleanBrokenChineseTypos,
  detectAigcSlop,
  classifyVerticalStrict,
  extractCoreEntities,
  buildTitleSkeleton,
  evaluateArticleQualityGate,
  buildNaturalEngagementCloser,
};

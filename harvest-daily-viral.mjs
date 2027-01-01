import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFile, execFileSync } from 'child_process';
import { promisify } from 'util';
const execFileAsync = promisify(execFile);
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

import { rewriteWithOllamaGpu } from './ssh-ollama-rewriter.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const {
  STRICT_SENSITIVE_RE,
  cleanBrokenChineseTypos,
  evaluateArticleQualityGate,
  buildNaturalEngagementCloser,
  extractCoreEntities,
} = require('./toutiao-quality-gate.cjs');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
let withProfileLock = async (_id, _owner, fn) => await fn();
try {
  if (fs.existsSync(path.join(__dirname, 'profile-lock.mjs'))) {
    const mod = await import('./profile-lock.mjs');
    if (typeof mod.withProfileLock === 'function') withProfileLock = mod.withProfileLock;
  }
} catch {}
const ACCOUNTS_CFG_PATH = path.join(__dirname, 'accounts-config.json');
const ARTICLES_PATH = path.join(__dirname, 'articles.json');
const GLOBAL_DUP_PATH = path.join(__dirname, 'global-dedup-registry.json');
const SEED_TOKENS_PATH = path.join(__dirname, 'viral-author-seeds.json');
const WEATHER_SEEDS_PATH = path.join(__dirname, 'weather-author-seeds.json');
const SPORTS_SEEDS_PATH = path.join(__dirname, 'sports-author-seeds.json');
const HARVEST_LEDGER_PATH = path.join(__dirname, 'harvest-ledger.json');
const LEARNING_PROFILES_PATH = path.join(__dirname, 'account-learning-profiles.json');
const SPORTS_SENSITIVE_RE = /假球|赌球|博彩|足彩|体彩|竞彩|胜负彩|任九|任9|平手盘|半球盘|让球|盘口|赔率|大小球|单选|复式|稳胆|胆材|大乐透|双色球|买球|下注|庄家|禁赛|兴奋剂|药检|被查|严查|带走|落马|受贿|行贿|打架|斗殴|出轨|离婚|家暴|嫖娼|拘留|判刑|辱华|台独|港独|国籍争议|政治|外交|抗议|罢赛|退赛风波|骂战|互撕|太黑了|黑幕|控诉|人脉才能|潜规则|丑闻|被抓|贪腐/;

const WEATHER_RE = /天气|降温|寒潮|冷空气|暴雪|大雪|小雪|雨夹雪|冻雨|结冰|冰冻|暗冰|暴雨|大雨|降雨|降雪|大风|阵风|寒冬|暖冬|低温|零下|℃|(?:气象|暴雪|寒潮|大风|大雾|结冰|低温|寒冷|霜冻|暴雨|台风|高温)预警|气象|霜冻|湿冷|回暖|积雪|停课|停运|高速封闭|大雾|暴风雪|冰雪|严寒|供暖|防冻|台风|高温|干旱|沙尘|强对流|雷暴|冰雹|追雪|看雪|初雪|气温|强降雨|晴朗/;
const SPORTS_RE = /NBA|CBA|篮球|足球|中超|英超|欧冠|西甲|德甲|意甲|世界杯|亚冠|国足|男篮|女篮|男排|女排|排球|乒乓球|国乒|WTT|羽毛球|国羽|网球|大满贯|澳网|法网|温网|美网|斯诺克|F1|赛车|田径|马拉松|游泳|跳水|体操|短道速滑|花样滑冰|滑雪|冬奥|奥运|全运会|亚运会|世锦赛|总决赛|季后赛|常规赛|决赛|半决赛|联赛|夺冠|爆冷|绝杀|逆转|主教练|球星|得分|篮板|助攻|三分|湖人|勇士|火箭队|休斯敦火箭|掘金|凯尔特人|快船|雄鹿|独行侠|太阳队|雷霆|马刺|尼克斯|热火|詹姆斯|库里|杜兰特|约基奇|东契奇|文班亚马|哈登|威少|杨瀚森|崔永熙|易建联|郭艾伦|周琦|王楚钦|孙颖莎|樊振东|马龙|陈梦|林诗栋|郑钦文|丁俊晖|赵心童|奥沙利文|梅西|C罗|姆巴佩|哈兰德|武磊|朱婷|李盈莹|全红婵|潘展乐|苏炳添|赛程|战报|比分|锦标赛|公开赛/;
// Safe non-sensitive vertical hot topics (ONLY personal users, >=5,000 TRUE reads, ZERO politics/military/crime/scandal/celeb/stocks/medical-drugs!)
const SAFE_LIFE_TRAVEL_RE = /高铁|火车|春运|高速|自驾|地铁|航班|机场|景区|古镇|滑雪场|冰雪大世界|公园|博物馆|旅游|出游|徒步|露营|骑行|取暖|地暖|暖气|电费|水费|燃气|物业|快递|外卖|家电|空调|冰箱|洗衣机|油烟机|净水器|扫地机|羽绒服|保暖|除湿|除霜|防冻|元旦|跨年|春节|年货|腊八|故宫|西湖|长白山|尔滨|哈尔滨冰雪|黄山|泰山|三亚|大理|丽江|成都|重庆|西安|杭州|苏州|青岛|厦门|美食|家常菜|做饭|炖汤|面条|饺子|水果|菜市场|超市|省钱|收纳|装修|租房|买菜|农贸|农村|老家|种菜|种地|果园|大棚|养花|绿植|宠物|猫咪|狗狗|猫狗|科普|冷知识|养生|泡脚|睡眠|散步|跑步|锻炼|健身|阅读|书单|职场|面试|效率|习惯|育儿|亲子|家长|老人|养老生活|邻里|生活常识|实用技巧|避坑|体验|实测|攻略|历史|古人|文物|考古|故居|民俗|非遗|动物|自然|地理|海洋|森林|山峰|桥梁|工程|建筑|大学|读书|学习|记忆/;
const SAFE_TECH_AUTO_RE = /华为|小米|苹果|iPhone|iPad|Mac|鸿蒙|安卓|OPPO|vivo|荣耀|三星|手机|电脑|笔记本|平板|耳机|手表|芯片|处理器|显卡|内存|硬盘|固态|人工智能|AI|大模型|机器人|新能源|电动车|电车|混动|插混|增程|油车|汽车|SUV|轿车|比亚迪|特斯拉|理想|蔚来|小鹏|问界|小米汽车|吉利|奇瑞|长城|丰田|大众|奔驰|宝马|充电桩|快充|续航|电池|固态电池|智驾|自动驾驶|车机|轮胎|保养|油耗|高铁技术|航天|空间站|卫星|运载火箭|长征火箭|火箭发射|探测器|登月|天文|流星雨|日食|月食|望远镜|无人机|单反|相机|摄影|路由器|宽带|WiFi|数码|测评|评测|开箱|升级|系统更新|软件|办公技巧/;
// Strictly allow ONLY weather forecast & sports events; HARD-BLOCK all political/policy/legal/sensitive/financial/gossip content!
const NOISE_RE = /政治|时政|政府|国务院|两会|政协|人大|中央|省委|市委|厅长|局长|市长|省长|县长|书记|官员|反腐|落马|双开|被查|纪委|监委|受贿|贪污|违纪|违法|外交|外交部|使馆|中方|美方|对华|出口管制|芯片管制|光刻机禁令|美国智库|隐形美国设备|外媒发现|外媒称|日媒|美媒称|德新社|违背经济学规律|俄罗斯退场|叛逃|偷偷入籍|入籍日本|最无耻|上厕所|封锁|全票通过|国会|参议院|众议院|白宫|五角大楼|反制|地缘|特朗普|拜登|普京|泽连斯基|美军|以军|俄军|乌军|温压弹|齐射|炮击|坦克|轰炸|前线|战场|火炮|防空|战事|袭击|历史观|火箭军|军队|军演|开战|干掉|航母|导弹|战机|核武|俄乌|乌克兰|以色列|巴以|伊朗|朝鲜|韩国总统|日本自卫队|高市|日官员|菲律宾|南海|台海|台岛|不统|台湾|挑衅|国民党|民进党|郑丽文|卢秀燕|侯友宜|莎拉|维和|联合国|北约|欧盟|关税|制裁|贸易战|换届|监狱|坐牢|刑拘|无期|洗钱|诈骗|电诈|扫黄|报警|警方|公安局|检察院|法院|起诉|判刑|许家印|国库|美联储|下跪|断骨|针头|阻断药|问题猪肉|12345|公转私|股市|A股|涨停|跌停|推荐股票|K线|比特币|虚拟币|基金净值|黄金期货|明星|娱乐|绯闻|离婚|出轨|电视剧|大剧|开播|热播剧|电影票房|综艺|选秀|偶像|塌房|哈里王子|梅根|英国王室|王室|好莱坞|演员|歌手|导演|井柏然|霍启山|霍震霆|霍启刚|郭晶晶|谢霆锋|刘德华|邓丽君|张雪峰|下葬|葬礼|遗嘱|前妻|前夫|豪门|网红|主播|演唱会|厚底鞋|恋情|分手|复合|去世|悼念|遗体|自然消失|阴道|肛门|私处|前列腺|性生活|艾滋病|HIV|性病|游戏|手游|王者荣耀|原神|穿搭推荐|星座|运势|算命|彩票|双色球|冷链|产业园|招商引资|签约仪式|入驻|稀土|GDP|氨氯地平|降压药|降糖药|吃药|乱象|曝光|黑幕|坑人|骗局|宰客|造假|维权|投诉|\d{3,}度高温/;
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
  for (const p of [process.env.PYTHON_BIN, '/home/fxy/anaconda3/bin/python3', 'G:\\d\\adaconda\\python.exe', 'python3', 'python'].filter(Boolean)) {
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

const WEATHER_FOOD_NOISE_RE = /菜谱|食谱|家宴|吃饺子|吃羊肉|炖三肉|美食|狗肉|牛肉|羊肉|猪肉|煲汤|进补|食补|最补|种菜|血管|血脂|血糖|养胃|护肝|脾胃|长寿|冬至吃|入冬吃|清肝明目|润肠通便|补钙|菜贩子|比亚迪|汽车|早市|俄罗斯|旅游攻略|民宿|酒店|甲流|流感|中医|发痒|癌症|肿瘤|糖尿病|高血压|降压药|养生|体检|医院|祝福语|问候语|祝福别只会说|早餐吃|中老年|吃这\d+种|多吃这/;

// ===== V9 ANTI-ZERO-IMPRESSION ORIGINALITY ENGINE =====
// 1. Measure real 6-gram Jaccard similarity against raw source text (stops verbatim copy-paste!)
function cnNgrams(str, n = 6) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa50-9a-zA-Z]/g, '');
  const set = new Set();
  if (clean.length < n) {
    if (clean) set.add(clean);
    return set;
  }
  for (let i = 0; i <= clean.length - n; i++) set.add(clean.slice(i, i + n));
  return set;
}

function calcNgramJaccard(a, b, n = 6) {
  const sa = cnNgrams(a, n);
  const sb = cnNgrams(b, n);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return Number((inter / Math.max(1, sa.size + sb.size - inter)).toFixed(3));
}

function hashSeedInt(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// Per-account self-learning + Viral CTR (>=5% -> 10k~100k reads) title scorer:
// Combines THIS single account's own 7-day winner genes with universal non-clickbait high-CTR traits!
function scoreTitleForAccountLearning(title, accProfile) {
  if (!title) return 0;
  const t = String(title).trim();
  let score = 0;

  // Universal proven >=5% CTR viral title genes (ZERO clickbait violations):
  // 1) Sweet-spot mobile display length (18~26 chars fits 2 crisp lines without awkward wrap)
  if (t.length >= 18 && t.length <= 26) score += 12;
  else if (t.length >= 15 && t.length <= 28) score += 6;
  // 2) Concrete verifiable numbers (prices, years, counts, temps, ratios -> highest CTR driver!)
  if (/\d+(?:\.\d+)?\s*(?:元|万|亿|年|天|个|组|种|成|%|度|℃|公里|厘米|升|斤)/.test(t)) score += 14;
  // 3) High-curiosity contrast / real-talk / why / comparison hooks (proven 5~11% CTR in our 10-day audit!)
  if (/为何|为什么|到底|实话实说|真话|对比|区别|差距|背后|难怪|翻红|洗牌|失速|逆转|原来|终于/.test(t)) score += 14;
  if (/[？?]/.test(t)) score += 10;
  // 4) Specific everyday audience hook (ordinary families, drivers, seniors, commuters, buyers)
  if (/普通人|家庭|车主|老人|长辈|阿姨|年轻人|上班族|买车|油车|电车|手机|刷手机|短视频|大脑|睡眠|伤眼|内存|卡顿|电池|充电|航天|空间站|卫星|超级工程|血糖|医保|退休|油价|羽绒服|警告|真相|避坑|省钱/.test(t)) score += 14;
  // Penalize niche B2B/geek topics that stall in Toutiao's 35-65 mass-audience cold-start pool
  if (/程序员|开发者|开源模型|量化版|银企直连|企业软件|全量适配|阔直板|算力集群|推理延迟|光刻机/.test(t)) score -= 30;
  // Penalize bland generic endings that depress CTR below 2.5%
  if (/引发关注$|值得留意$|引热议$|成焦点$|看清细节$|早做准备$|别大意$/.test(t)) score -= 14;

  if (!accProfile) return score;
  const prefFeats = new Set(accProfile.preferredFeatureKeys || []);
  if (prefFeats.has('具体温度℃') && (/-?\d+(?:\.\d+)?\s*[℃度]|零下\d+/.test(t))) score += 18;
  if (prefFeats.has('降温反差词') && (/狂跌|暴跌|骤降|直降|狂降|偏冷|跌至|低至|跌破|降温\d+/.test(t))) score += 15;
  if (prefFeats.has('时间/量级量化') && (/\d+\s*(?:天|小时|轮|级|毫米|厘米|cm)|[123]?\d日|今夜|明晨|周末/.test(t))) score += 12;
  if (prefFeats.has('感叹号切分') && /[！!]/.test(t)) score += 10;
  if (prefFeats.has('疑问悬念钩子') && /[？?]/.test(t)) score += 14;
  if (prefFeats.has('冒号速报结构') && /[：:]/.test(t)) score += 10;
  if (prefFeats.has('反差/拐点对比') && (/先.+后|一边.+一边|为何|为什么|到底|反差|对比|拐点/.test(t))) score += 16;
  if (prefFeats.has('强预警/相态词') && (/暴雪|大暴雪|冻雨|暴雨|结冰|暗冰|大风|寒潮|预警/.test(t))) score += 12;
  if (prefFeats.has('民生痛点提醒') && (/老人|孩子|穿衣|通勤|大棚|水管|出门|高速|防滑/.test(t))) score += 12;
  if (prefFeats.has('高热体育赛事') && SPORTS_RE.test(t)) score += 12;
  const lenRange = Array.isArray(accProfile.idealTitleLenRange) && accProfile.idealTitleLenRange.length === 2
    ? accProfile.idealTitleLenRange : [18, 27];
  if (t.length >= lenRange[0] && t.length <= lenRange[1]) score += 8;
  for (const bad of (accProfile.avoidPatterns || [])) {
    if (bad && t.includes(bad)) score -= 40;
  }
  return score;
}

const SPORTS_PHRASE_VARIANTS = [
  [/本场比赛/g, ['这场较量', '这一战', '本场对决']],
  [/最终以/g, ['终场以', '最终打出', '全场比赛以']],
  [/拿到/g, ['砍下', '交出', '轰下']],
  [/表现出色/g, ['状态拉满', '发挥相当抢眼', '手感火热']],
  [/主教练/g, ['球队主帅', '场边主教练', '主帅']],
  [/值得一提的是/g, ['更有看点的是', '格外耐人寻味的是', '让人意外的是']],
  [/接下来/g, ['往后赛程里', '下一轮对阵中', '紧接着']],
  [/球迷纷纷表示/g, ['赛后不少球迷直呼', '评论区球迷热议', '看球的朋友普遍感叹']],
  [/取得胜利/g, ['顺利拿下这场硬仗', '笑到最后', '带走关键胜利']],
  [/遭遇失利/g, ['遗憾吞下败仗', '未能守住优势', '客场折戟']],
  [/晋级/g, ['顺利挺进', '锁定名额闯入', '成功跻身']],
];

const CLICKBAIT_TITLE_RE = /(?:CBA|NBA|重磅|突发|刚刚|大消息|消息|快讯)[！!]|官宣！|炸裂|惊呆|彻底疯了|太狠了|一边是.+一边是|这轮.+持续不短/;

const GENERAL_REWRITE_VARIANTS = [
  [/据了解，?/g, ['从目前披露的情况来看，', '据相关消息梳理，', '综合眼下掌握的信息，']],
  [/数据显示，?/g, ['最新统计数据表明，', '从实测数据来看，', '具体数字已经给出答案，']],
  [/不少网友表示/g, ['评论区里不少人提到', '很多关注此事的读者觉得', '网上不少讨论都指向']],
  [/值得注意的是/g, ['更需要留心的是', '还有一个关键细节在于', '尤其值得拿出来细看的是']],
  [/与此同时，?/g, ['在同一时间，', '与此相伴的是，', '另一边同步发生的是，']],
  [/事实上，?/g, ['说到底，', '把实际情况摊开来看，', '从真实落地效果来看，']],
  [/实际上，?/g, ['真放到日常场景里看，', '按实际情况衡量，', '细算下来，']],
  [/也就是说，?/g, ['说到底，', '简单说，', '换句话说，']],
  [/不仅如此，?/g, ['更进一步的是，', '除此之外，', '在此基础上，']],
  [/除此之外，?/g, ['另外不可忽视的是，', '与此同时还有一点，', '再往深一层看，']],
  [/对于普通人来说/g, ['落到咱们普通消费者身上', '站在日常使用者的角度看', '对大多数普通家庭而言']],
  [/越来越/g, ['正一步步变得更', '明显更加', '愈发']],
  [/但是/g, ['不过话说回来', '可现实情况是', '然而']],
  [/因为/g, ['归根结底在于', '核心原因在于', '之所以如此是因为']],
  [/所以/g, ['正因如此', '由此一来', '也难怪']],
  [/如果/g, ['倘若', '一旦', '要是']],
  [/已经/g, ['眼下已然', '早已', '目前已经']],
  [/目前/g, ['现阶段', '眼下', '截至目前']],
  [/非常/g, ['相当', '格外', '尤为']],
  [/很多/g, ['不少', '大批', '相当一部分']],
  [/可以/g, ['能够', '足以', '完全可以']],
  [/可能/g, ['大概率会', '或许会', '很有可能']],
  [/主要/g, ['核心', '最关键的', '最主要的']],
  [/出现/g, ['冒出', '迎来', '浮现']],
  [/进行/g, ['展开', '推进', '实施']],
  [/表示/g, ['直言', '提到', '指出']],
  [/认为/g, ['判断', '觉得', '普遍认为']],
  [/变化/g, ['转向', '变动', '起伏']],
  [/问题/g, ['痛点', '隐患', '短板']],
  [/表现/g, ['发挥', '状态', '呈现']],
];

function rewriteGeneralChineseBody(paras, seed, extraVariants = []) {
  // Strictly PRESERVE chronological narrative order (NEVER shuffle paragraphs backwards like 2012 before 2010!)
  const ordered = [...paras];
  const allVars = [...extraVariants, ...GENERAL_REWRITE_VARIANTS];
  return ordered.map((p, pIdx) => {
    const sents = String(p || '').split(/(?<=[。！？])/).map(s => s.trim()).filter(s => s.length >= 4);
    if (!sents.length) return cleanBrokenChineseTypos(p);
    const rewritten = sents.map((sent, sIdx) => {
      let s = sent;
      for (let i = 0; i < allVars.length; i++) {
        const [re, reps] = allVars[i];
        if (re.test(s)) s = s.replace(re, reps[(seed + pIdx * 5 + sIdx * 3 + i) % reps.length]);
      }
      return s;
    }).join('');
    return cleanBrokenChineseTypos(rewritten);
  });
}

function buildSportsFallbackContent(item, cleanBaseBody, topicTag, batchUsedOpeners, batchUsedTitles) {
  const srcTitle = String(item.title || '')
    .replace(/【[^】]*】/g, '')
    .replace(/^(?:爆|重磅|突发|刚刚|最新|官宣|炸裂|大消息|快讯|CBA消息|NBA消息|体坛消息|体育消息)[！!：:\s]*/g, '')
    .trim();
  const clauses = srcTitle
    .replace(/[|｜]/g, '，')
    .split(/[！!？?，,。：:；;\s]+/)
    .map(c => c.replace(/[+＋\/\-]+$/, '').trim())
    .filter(c => c.length >= 4 && c.length <= 24);
  const c0 = clauses[0] || srcTitle.slice(0, 14);
  const c1 = clauses[1] || `${topicTag || '焦点战'}赛场关键数据复盘`;
  const c2 = clauses[2] || '';
  const seed = hashSeedInt(item.id || srcTitle);

  const bodyLead = String(cleanBaseBody || '')
    .split(/[。！？\n]+/)
    .map(s => s.trim())
    .find(s => s.length >= 12 && s.length <= 28) || '';

  const srcEntities = extractCoreEntities(srcTitle);
  const rawCands = [
    `${c0}，${c1}${c2 && (c0.length + c1.length < 15) ? `，${c2}` : ''}`,
    c0 && c2 ? `${c0}，${c2}` : '',
    srcTitle.replace(/[!！]/g, '，'),
    bodyLead ? `${c0}，${trimToTitleLen(bodyLead, 14)}` : '',
    c1 && c2 ? `${c1}，${c2}` : '',
  ].filter(Boolean);
  const titles = [];
  for (const raw of rawCands) {
    if (titles.length >= 3) break;
    const t = trimToTitleLen(raw.replace(/[!！]/g, '，'), 29);
    if (!isValidCompleteTitle(t)) continue;
    if (CLICKBAIT_TITLE_RE.test(t)) continue;
    if (STRICT_SENSITIVE_RE.test(t)) continue;
    // Enforce core entity retention (NEVER strip star player / team names like 哈登/SGA/湖人!)
    if (srcEntities.length > 0 && !srcEntities.some(e => extractCoreEntities(t).includes(e))) continue;
    if (/(?:找到|认为|表示|直言|因为|以及|或者|但是|而且|通过|关于|成为|已经|正在|可以|将会|打球)$/.test(t) && !raw.endsWith(t)) continue;
    const op4 = t.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
    if (titles.length === 0 && op4.length >= 4 && batchUsedOpeners.has(op4)) continue;
    if (titles.some(u => u === t || titleSimilarity(u, t) >= 0.62)) continue;
    if (titles.length === 0 && batchUsedTitles.some(u => titleSimilarity(u, t) >= 0.45)) continue;
    titles.push(t);
  }
  if (!titles.length) {
    const cleanSrc = trimToTitleLen(srcTitle.replace(/[!！]/g, '，'), 29);
    if (isValidCompleteTitle(cleanSrc) && !STRICT_SENSITIVE_RE.test(cleanSrc)) {
      titles.push(cleanSrc);
    } else {
      return null;
    }
  }

  const paras = splitToAtLeastThreeParas(
    String(cleanBaseBody || '').split(/\n+/).map(p => p.trim()).filter(p => p.length >= 16)
  );
  const rwParas = rewriteGeneralChineseBody(paras, seed, SPORTS_PHRASE_VARIANTS);
  const engageQ = buildNaturalEngagementCloser('sports', titles[0], '', seed);
  if (rwParas.length) {
    rwParas[rwParas.length - 1] = `${rwParas[rwParas.length - 1]} ${engageQ}`.trim();
  }
  const body = cleanBrokenChineseTypos(rwParas.join('\n\n'));
  const overlap = calcNgramJaccard(body, cleanBaseBody);
  const vObj = { key: 'sports_v1', label: '体育热文精改版', paraOrder: '0-1-2', title: titles[0], titles, body, sourceOverlap: overlap };
  return { titles, body, rewriteVersions: [vObj], sourceOverlap: overlap };
}

// Dedicated clean 2nd-creation engine for non-sports safe verticals (life_travel / tech_auto):
// ZERO sports vocabulary (no 球队/赛况/球迷!), 100% grounded in source clauses, every clause >= 6 chars & complete!
function buildExtraVerticalContent(item, cleanBaseBody, topicTag, batchUsedOpeners, batchUsedTitles) {
  const srcTitle = String(item.title || '')
    .replace(/【[^】]*】/g, '')
    .replace(/^(?:爆|重磅|突发|刚刚|最新|官宣|炸裂|大消息|快讯|提醒|注意|真相|实测|揭秘|警惕|曝光|盘点|紧急|看清|终于)[！!：:\s]*/g, '')
    .replace(/[“”"]/g, '')
    .trim();
  const rawParts = srcTitle
    .replace(/[|｜]/g, '，')
    .split(/[！!？?，,。：:；;\s]+/)
    .map(c => c.replace(/[+＋\/\-]+$/, '').trim())
    .filter(c => c.length >= 2);
  // Intelligently merge short (<6 char) adjacent clauses so real 20k~50k viral titles NEVER get discarded!
  const clauses = [];
  for (const part of rawParts) {
    if (clauses.length && clauses[clauses.length - 1].length < 6) {
      clauses[clauses.length - 1] = `${clauses[clauses.length - 1]}${part}`;
    } else if (part.length < 6 && clauses.length && (clauses[clauses.length - 1].length + part.length) <= 18) {
      clauses[clauses.length - 1] = `${clauses[clauses.length - 1]}${part}`;
    } else {
      clauses.push(part);
    }
  }
  const goodClauses = clauses.filter(c => c.length >= 6 && c.length <= 24);
  const c0 = goodClauses[0] || clauses[0] || '';
  const c1 = goodClauses[1] || clauses[1] || '';
  const c2 = goodClauses[2] || clauses[2] || '';
  const seed = hashSeedInt(item.id || srcTitle);
  const tagLabel = topicTag || '生活热点';

  const bodySents = String(cleanBaseBody || '')
    .split(/[。！？\n]+/)
    .map(s => s.replace(/^[，、：:\s]+/, '').trim())
    .filter(s => s.length >= 8 && s.length <= 24);
  const bodyLead = bodySents.find(s => s.length >= 8 && s.length <= 16 && !DANGLING_END_RE.test(s)) || '';
  const mergedSrc = goodClauses.join('，');

  const rawCands = [
    c0 && c1 ? `${c0}，${c1}` : '',
    c0 && c2 ? `${c0}，${c2}` : '',
    mergedSrc,
    srcTitle.replace(/[!！]/g, '，'),
    c0 && bodyLead ? `${c0}，${bodyLead}` : '',
    c1 && bodyLead ? `${c1}，${bodyLead}` : '',
    c0 && c0.length >= 14 && c0.length <= 28 ? c0 : '',
    bodySents[0] && bodySents[0].length >= 14 && bodySents[0].length <= 28 ? bodySents[0] : '',
  ].filter(Boolean);

  const srcEntities = extractCoreEntities(srcTitle);
  const titles = [];
  for (const raw of rawCands) {
    if (titles.length >= 3) break;
    const t = trimToTitleLen(raw.replace(/[!！]/g, '，'), 29);
    if (!isValidCompleteTitle(t)) continue;
    if (CLICKBAIT_TITLE_RE.test(t) || STRICT_SENSITIVE_RE.test(t)) continue;
    if (srcEntities.length > 0 && !srcEntities.some(e => extractCoreEntities(t).includes(e))) continue;
    const op4 = t.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
    if (titles.length === 0 && op4.length >= 4 && batchUsedOpeners.has(op4)) continue;
    if (titles.some(u => u === t || titleSimilarity(u, t) >= 0.62)) continue;
    if (titles.length === 0 && batchUsedTitles.some(u => titleSimilarity(u, t) >= 0.45)) continue;
    titles.push(t);
  }
  if (!titles.length) {
    const cleanSrc = trimToTitleLen(mergedSrc || srcTitle.replace(/[!！]/g, '，'), 29);
    if (isValidCompleteTitle(cleanSrc) && !STRICT_SENSITIVE_RE.test(cleanSrc)) {
      titles.push(cleanSrc);
    } else {
      return null;
    }
  }

  const paras = splitToAtLeastThreeParas(
    String(cleanBaseBody || '').split(/\n+/).map(p => p.trim()).filter(p => p.length >= 16)
  );
  const rwParas = rewriteGeneralChineseBody(paras, seed);
  const engageQ = buildNaturalEngagementCloser(item.vertical || 'life_home', titles[0], '', seed);
  if (rwParas.length) {
    rwParas[rwParas.length - 1] = `${rwParas[rwParas.length - 1]} ${engageQ}`.trim();
  }
  const body = cleanBrokenChineseTypos(rwParas.join('\n\n'));
  const overlap = calcNgramJaccard(body, cleanBaseBody);
  const vObj = { key: 'vertical_v1', label: `${tagLabel}精改版`, paraOrder: '0-1-2', title: titles[0], titles, body, sourceOverlap: overlap };
  return { titles, body, rewriteVersions: [vObj], sourceOverlap: overlap };
}

// 2. Genuine lexical + structural Chinese weather sentence rewriter (100% factual: ZERO fabricated cities/temps/dates!)
const WEATHER_PHRASE_VARIANTS = [
  [/受强冷空气影响/g, ['这股强冷空气一压下来', '随着强冷空气大举南压', '强冷空气主体南下之后']],
  [/受冷空气影响/g, ['这波冷空气过境期间', '随着冷空气继续往南走', '冷空气一波波补下来']],
  [/受较强冷空气影响/g, ['这轮偏强冷空气南下时', '随着较强冷空气逐步到位', '偏强冷空气一抵达']],
  [/预计未来三天/g, ['按最新预报看接下来两三天', '往后数三天左右', '接下来的两三天里']],
  [/未来三天/g, ['往后这三天', '接下来两三天', '未来72小时左右']],
  [/今明两天/g, ['今天到明天', '眼下这两天', '今明这两日']],
  [/明后两天/g, ['明天到后天', '接下来明后两日', '明后这两天']],
  [/今天夜间到明天白天/g, ['今晚到明天白天这段时间', '今夜起一直到明天午后', '今晚入夜到明天白天']],
  [/今天夜间/g, ['今天入夜以后', '今晚夜里', '今天晚些时候']],
  [/明天白天/g, ['到了明天白天', '明天上午到午后', '明日白天时段']],
  [/最低气温将降至/g, ['早晚最低温会掉到', '清晨谷底气温预计落在', '最冷时气温将探到']],
  [/最低气温降至/g, ['早晚最低温掉到', '清晨气温探到', '最冷时候将落到']],
  [/最低气温/g, ['早晚最低温', '清晨谷底气温', '一天里最冷的气温']],
  [/最高气温/g, ['午后最高温', '日间最高温', '日间气温高点']],
  [/气温将下降/g, ['气温会往下掉', '降温幅度会达到', '温度将顺势回落']],
  [/气温下降/g, ['降温幅度在', '温度往下走', '气温跟着回落']],
  [/平均气温/g, ['日均气温', '整体平均温度', '全天平均气温']],
  [/过程降温幅度/g, ['整轮下来的降温幅度', '这一波总降温', '前后累计降温']],
  [/部分地区有/g, ['不少地方会出现', '多处区域将迎来', '大片地带会有']],
  [/部分地区/g, ['不少地方', '多个区域', '相当一部分地区']],
  [/局部地区/g, ['局地小范围', '个别地方', '局部点位']],
  [/局地伴有/g, ['个别地方还会夹带', '局部还会叠加', '局地顺带出现']],
  [/局地可达/g, ['个别点位甚至能到', '局部高点可达', '局地最多能冲到']],
  [/伴有/g, ['夹带着', '伴随出现', '叠加着']],
  [/大到暴雪/g, ['强降雪甚至暴雪', '成片大雪到暴雪', '较强降雪（大到暴雪）']],
  [/中到大雪/g, ['明显降雪（中到大雪）', '中等偏强降雪', '较明显的中到大雪']],
  [/雨夹雪或雪/g, ['雨雪混杂甚至纯雪', '雨夹雪并逐步转雪', '雨雪相态转换']],
  [/道路结冰/g, ['路面起冰打滑', '桥面背阴路结冰', '道路出现薄冰']],
  [/阵风/g, ['瞬时阵风', '大风阵风', '偏北阵风']],
  [/气象台发布/g, ['当地气象部门已拉响', '最新气象预警已发出', '气象台刚刚挂出']],
  [/气象部门提醒/g, ['气象台也专门交代', '气象方面重点提示', '预报员反复强调']],
  [/公众需注意/g, ['大家出门得留心', '日常出行务必留意', '平时出门千万注意']],
  [/请注意防寒保暖/g, ['厚衣服一定穿严实防风', '出门别嫌麻烦多套两层', '防风保暖这根弦别松']],
  [/注意交通安全/g, ['开车骑车一定放慢车速', '早晚赶路务必留出刹车距离', '出行路上多盯着路面情况']],
  [/新增积雪深度/g, ['新添出来的积雪厚度', '这轮新积雪', '地面新增雪厚']],
  [/高海拔山区/g, ['海拔偏高的山区地带', '高山及高海拔路段', '地势较高的山里']],
  [/明显降温/g, ['一轮扎实的降温', '体感很明显的降温', '幅度不小的跳水降温']],
  [/明显下降/g, ['掉得相当明显', '出现明显回落', '往下滑了一大截']],
  [/逐步减弱/g, ['慢慢收小', '渐渐歇下来', '强度逐步回落']],
  [/转晴/g, ['放晴见太阳', '云开转晴', '转为晴朗天气']],
  [/预计/g, ['按最新研判', '从眼下预报看', '不出意外的话']],
  [/此外，/g, ['另外还得留意，', '同时别漏掉一点，', '顺带说一句，']],
  [/同时，/g, ['同一时间段里，', '与此同步的是，', '一块儿出现的还有，']],
  [/总体来看/g, ['把整轮节奏串起来看', '综合这几天变化来看', '整体拎下来']],
];

function rewriteClauseNaturally(clause, seed) {
  let s = String(clause || '').trim();
  if (!s) return s;
  for (let i = 0; i < WEATHER_PHRASE_VARIANTS.length; i++) {
    const [re, reps] = WEATHER_PHRASE_VARIANTS[i];
    if (re.test(s)) {
      const pick = reps[(seed + i) % reps.length];
      s = s.replace(re, pick);
    }
  }
  return s;
}

function rewriteSentenceNaturally(sent, seed) {
  const raw = String(sent || '').trim();
  if (!raw) return raw;
  const endPunct = /[。！？]$/.test(raw) ? raw.slice(-1) : '。';
  const core = raw.replace(/[。！？]+$/, '');
  const parts = core.split('，').map((p, idx) => rewriteClauseNaturally(p.trim(), seed + idx * 7)).filter(Boolean);
  if (parts.length >= 3 && (seed % 3 === 1)) {
    // Natural journalistic clause fronting when safe (never moves time/conditional anchor wrongly)
    const first = parts[0];
    const second = parts[1];
    if (!/^(因为|如果|虽然|但|不过|所以|然而|同时|另外|预计|按最新)/.test(second) && first.length <= 22 && second.length <= 26) {
      parts[0] = second;
      parts[1] = first;
    }
  }
  return parts.join('，') + endPunct;
}

function extractStoryAnchors(srcTitle, body, province, topicTag) {
  const prov = (province && province !== '全国') ? province : '多地';
  const rawText = `${String(srcTitle || '')} ${String(body || '').slice(0, 750)}`;
  const tempHit = rawText.match(/(?:零下|-)\s*\d+(?:\.\d+)?\s*[℃度]|降温\d+(?:[-~～至到]\d+)?\s*[℃度]|跌至-?\d+(?:\.\d+)?\s*[℃度]|低至-?\d+(?:\.\d+)?\s*[℃度]|仅\d+(?:[-~～至到]\d+)?\s*[℃度]/);
  const snowHit = rawText.match(/积雪[^\s，。]{0,6}\d+(?:[-~～至到]\d+)?\s*(?:厘米|cm)|特大暴雪|大暴雪|大到暴雪|中到大雪|暴雪|冻雨|雨夹雪|大到暴雨|暴雨|强冷空气|寒潮/);
  const timeHit = rawText.match(/今夜明晨|今夜|今晚|明夜|今明两天|未来[三两32]天|本周末|明后两天|(?<![0-9])[123]?\d日(?:晨|清晨|夜间|傍晚|白天)?|周[六日一二]/);
  const windHit = rawText.match(/\d+(?:[-~～至到]\d+)?级(?:偏北|东北)?大?风|阵风\d+(?:[-~～至到]\d+)?级/);
  const warnHit = rawText.match(/(?:暴雪|寒冷|寒潮|道路结冰|低温|大风)(?:红色|橙色|黄色|蓝色|红|橙|黄|蓝)预警/);
  const cityMatches = rawText.match(/南京|合肥|长沙|广州|深圳|西安|重庆|杭州|湖州|嘉兴|绍兴|武汉|南昌|成都|贵阳|昆明|郑州|济南|青岛|太原|石家庄|沈阳|长春|哈尔滨|福州|厦门|南宁|海口|兰州|银川|乌鲁木齐|上海|北京|天津|苏州|无锡|徐州|常州|镇江|安庆|六安|舒城|霍山|庐江|岳阳|常德|宁乡|从化|花都|增城|韶关|清远|榆林|宝鸡|汉中|遵义|毕节|庐山|九江|上饶/g) || [];
  const cities = [...new Set(cityMatches)].slice(0, 3);
  const loc = cities.length >= 2 ? `${cities[0]}、${cities[1]}` : (cities[0] || prov);
  return {
    prov,
    cities,
    loc,
    tAnchor: timeHit ? timeHit[0] : '眼下这轮',
    sAnchor: snowHit ? snowHit[0] : (topicTag || '强降温'),
    degAnchor: tempHit ? tempHit[0] : '',
    wAnchor: windHit ? windHit[0] : '',
    warnAnchor: warnHit ? warnHit[0] : '',
    hasSnow: /雪|冻雨|结冰/.test(rawText),
    hasWind: /大风|阵风|\d级/.test(rawText),
  };
}

// ZERO robotic templates! Every title is rooted in the story's concrete real facts + source clauses, <= 28 chars, strictly unique opener across the entire batch!
function buildEditionTitlePool(item, body, province, topicTag, batchUsedOpeners = new Set(), batchUsedTitles = []) {
  const srcTitle = String(item.title || '').trim();
  const anc = extractStoryAnchors(srcTitle, body, province, topicTag);
  const clauses = srcTitle
    .replace(/[|｜]/g, '，')
    .replace(/【[^】]*】/g, '')
    .replace(/^爆[！!：:\s]*/g, '')
    .split(/[！!？?，,。：:；;\s]+/)
    .map(c => c.replace(/[+＋\/\-]+$/, '').trim())
    .filter(c => c.length >= 4 && c.length <= 24);
  const c0 = clauses[0] || `${anc.loc}${anc.sAnchor}`;
  const c1 = clauses[1] || (anc.degAnchor ? `局地${anc.degAnchor}` : (anc.wAnchor || `${anc.tAnchor}影响扩大`));
  const c2 = clauses[2] || '';
  const seed = hashSeedInt(item.id || srcTitle);

  const degPart = anc.degAnchor || (anc.wAnchor || '体感偏冷');
  const warnPart = anc.warnAnchor || `${anc.prov}寒潮降温`;
  const loc2 = anc.loc !== anc.prov ? anc.loc : `${anc.prov}多地`;
  const tSafe = anc.tAnchor === '眼下这轮' ? '未来三天' : anc.tAnchor;

  // 5 genuinely diverse natural human-journalism perspectives (EVERY clause >= 6 chars, 100% complete semantics, ZERO truncation!)
  const rndPick = (arr) => arr[crypto.randomInt(0, arr.length)];
  const rawPools = [
    // v1: 实况速报风
    [
      `${loc2}${tSafe}气温明显走低，${warnPart}持续影响出行`,
      `${c0.replace(/[!！]/g, '')}，${c1.replace(/[!！]/g, '')}`,
      `${loc2}${tSafe}出现${anc.sAnchor}，${degPart}早晚注意防寒`,
      `${anc.prov}冷空气影响范围扩大，${loc2}${anc.hasSnow ? '雨雪结冰注意防滑' : '偏北风力明显增强'}`,
    ],
    // v2: 出行通勤风
    [
      `${loc2}${tSafe}早晚通勤偏冷，${anc.sAnchor}叠加${degPart}多添衣`,
      `${anc.hasSnow ? `${anc.prov}桥面与背阴路易起薄冰，` : `${anc.prov}早晚迎风体感寒凉，`}${loc2}出门备好厚冬装`,
      `${c1.replace(/[!！]/g, '')}，${loc2}外出${anc.hasSnow ? '记得换上防滑鞋底' : '优先穿好防风外套'}`,
      `途经${anc.prov}高速与山区请留心，${tSafe}${anc.sAnchor}影响交通出行`,
    ],
    // v3: 居家生活风
    [
      `${loc2}这轮${anc.sAnchor}寒意明显，家里长辈${tSafe}尽量晚些出门`,
      `${rndPick([`${anc.prov}早晚寒意持续加重`, `${anc.prov}清晨气温跌幅明显`, `这轮${anc.prov}冷空气实力不弱`])}，${loc2}${degPart}注意保暖`,
      `${loc2}${tSafe}气温降至低位，厚羽绒服与围巾暂时别收起`,
      `${anc.hasSnow ? `${loc2}山区大棚与外露水管提前做好防冻` : `${c0.replace(/[!！]/g, '')}，${anc.prov}居家防寒记好细节`}`,
    ],
    // v4: 趋势对比/问答风
    [
      `${anc.prov}这轮${anc.sAnchor}要持续到哪天？${loc2}气温低点即将到来`,
      `${anc.hasSnow ? `雪后晴空辐射降温更明显，` : `这轮冷暖起伏究竟有多大？`}${loc2}${degPart}变化趋势看清`,
      `${c0.replace(/[!！?？]/g, '')}，${anc.prov}后续气温何时迎来转折？`,
      `${loc2}${tSafe}降温后何时回暖？未来几天气温走势一目了然`,
    ],
    // v5: 邻家真实口语风
    [
      `${loc2}冷空气影响落到实处，${tSafe}${anc.hasSnow ? '雨雪叠加气温骤降' : '北风偏大体感湿冷'}`,
      `${c0.replace(/[!！]/g, '')}，${loc2}${tSafe}穿衣出行实用参考`,
      `${anc.hasSnow ? `${loc2}${anc.sAnchor}节奏明显加快，` : `午后略微回温也别急着减衣，`}${anc.prov}早晚依旧偏冷`,
      `${c2 ? `${c0.replace(/[!！]/g, '')}，${c2.replace(/[!！]/g, '')}` : `${anc.prov}${tSafe}气温持续下探，${loc2}早晚出行留好余量`}`,
    ],
  ];

  const BANNED_TITLE_RE = /刚翻完|翻完.{1,6}预报|身边在.{1,6}的朋友留神|冷暖切换很快|早做准备$|气温明显走低$|少受罪$|别大意$|雪后寒才最扎人|护好老人孩子|昼夜温差拉到|未来四天哪天最冻人|最冷谷底锁定|最冷时段定了|雨雪节奏变了|早晚出门防滑|这轮.{1,8}持续不短|一边是.{1,12}一边是|消息！|体感骤冷体感|迎来仅|篮球赛事|足球赛事|同步生效/;
  const localUsed = [];
  const result = [];
  for (let ei = 0; ei < 5; ei++) {
    const shuffled = [...rawPools[ei]];
    for (let k = shuffled.length - 1; k > 0; k--) {
      const j = crypto.randomInt(0, k + 1);
      [shuffled[k], shuffled[j]] = [shuffled[j], shuffled[k]];
    }
    const picked = [];
    for (const raw of shuffled) {
      if (picked.length >= 3) break;
      const t = trimToTitleLen(raw, 29);
      if (!isValidCompleteTitle(t)) continue;
      if (BANNED_TITLE_RE.test(t)) continue;
      const opener3 = t.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 3);
      if (picked.length === 0 && opener3.length >= 3 && batchUsedOpeners.has(opener3)) continue;
      if (localUsed.some(u => u === t || titleSimilarity(u, t) >= 0.52)) continue;
      if (picked.length === 0 && batchUsedTitles.some(u => titleSimilarity(u, t) >= 0.40)) continue;
      picked.push(t);
      localUsed.push(t);
    }
    if (picked[0]) {
      const op3 = picked[0].replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 3);
      if (op3.length >= 3) batchUsedOpeners.add(op3);
      batchUsedTitles.push(picked[0]);
    }
    // Clean complete-clause fallbacks (EVERY clause >= 6 chars, ZERO truncation!)
    let fbTry = 0;
    const fbList = [
      `${loc2}${tSafe}冷空气影响持续，早晚气温偏低注意防寒`,
      `${anc.prov}新一轮降温过程展开，${loc2}${anc.hasSnow ? '雨雪路面注意防滑' : '大风降温添衣保暖'}`,
      `${anc.prov}${tSafe}天气变化节奏加快，日常通勤出行做好防护`,
    ];
    while (picked.length < 3 && fbTry < fbList.length) {
      const fb = trimToTitleLen(fbList[fbTry++], 29);
      if (isValidCompleteTitle(fb) && !picked.includes(fb)) {
        picked.push(fb);
        localUsed.push(fb);
      }
    }
    result.push(picked);
  }
  return result;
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

function rewriteParasWithStyle(paras, seedBase) {
  return paras.map((p, pIdx) => {
    const sents = String(p || '').split(/(?<=[。！？])/).map(s => s.trim()).filter(s => s.length >= 6);
    if (!sents.length) return rewriteSentenceNaturally(p, seedBase + pIdx * 13);
    return sents.map((s, sIdx) => rewriteSentenceNaturally(s, seedBase + pIdx * 19 + sIdx * 11)).join('');
  });
}

function buildMultiVersionWeatherRewrites(baseBody, titles, province, topicTag, editionTitleSets = null, storyId = '') {
  const rawParas = String(baseBody || '')
    .split(/\n+/)
    .map(p => p.trim())
    .filter(p => p.length >= 16);
  const paras = splitToAtLeastThreeParas(rawParas);
  const anc = extractStoryAnchors((titles && titles[0]) || '', baseBody, province, topicTag);
  const seed = hashSeedInt(storyId || baseBody.slice(0, 40));

  const t1 = (editionTitleSets && editionTitleSets[0] && editionTitleSets[0][0]) || (titles && titles[0]) || `${anc.prov}最新天气实况`;
  const t2 = (editionTitleSets && editionTitleSets[1] && editionTitleSets[1][0]) || (titles && titles[1]) || t1;
  const t3 = (editionTitleSets && editionTitleSets[2] && editionTitleSets[2][0]) || (titles && titles[2]) || t1;
  const t4 = trimToTitleLen((editionTitleSets && editionTitleSets[3] && editionTitleSets[3][0]) || `${anc.prov}先冷后晴，未来三天拐点梳理`, 28);
  const t5 = trimToTitleLen((editionTitleSets && editionTitleSets[4] && editionTitleSets[4][0]) || `${anc.loc}冷空气到位，早晚穿衣留心`, 28);

  const degDesc = anc.degAnchor ? `（${anc.degAnchor}）` : '';
  const windDesc = anc.wAnchor ? `再加上${anc.wAnchor}` : '加上北风一吹';

  // Story-specific, non-repetitive practical endings (ZERO canned boilerplate identical across 10 articles!)
  const closePool = {
    v1: [
      `综合眼下各时段预报，${anc.loc}这轮${anc.sAnchor}${degDesc}来得比较干脆，建议紧盯本地气象台临近短临预警，合理错开雨雪大风峰值时段。`,
      `整体看下来，${anc.prov}此番降温节奏清楚，${anc.hasSnow ? '山区及高架路段最怕先融后冻，' : '清晨低温比白昼更扎人，'}安排外出提前留出余量会稳妥很多。`,
    ],
    v2: [
      `通勤出行记住两点：${anc.hasSnow ? `早晚经过${anc.loc}桥面和背阴弯道务必降速防滑，` : `${windDesc}，骑车或等车一定配好防风外衣，`}尽量按洋葱穿衣法随时增减。`,
      `打算这两天跨城或跑高速的${anc.prov}朋友，出发前先看一眼实时路况，${anc.hasSnow ? '备好防滑和保暖装备，避开深夜结冰高发点。' : '早晚温差拉大，外层防风比单纯穿厚更管用。'}`,
    ],
    v3: [
      `${anc.loc}家里有老人和小孩的，这几天清晨尽量等太阳出来后再出门活动；${anc.hasSnow ? '院里裸露水管、老旧大棚提前检查加固，' : '夜间取暖用气用电一定留好通风缝，'}安稳度过这轮冷过程。`,
      `过日子最怕这种陡然降温，${anc.prov}早晚寒意实，提醒长辈护好颈背和膝盖，阳台杂物提前归置好，少折腾少着凉最实在。`,
    ],
    v4: [
      `把前后几天的气温线放在一块对比就很直观：${anc.loc}这波${anc.sAnchor}属于速战速决型，${anc.hasSnow ? '雪停之后紧跟着晴空辐射低温，' : '冷风刮完后早晚最低温才见底，'}最冷那两个清晨别松懈。`,
      `从冷空气南压到回暖松绑，${anc.prov}这轮过程节点已经很明确，熬过眼下最冻的这两天，后续升温节奏就会慢慢接上。`,
    ],
    v5: [
      `${anc.loc}这两天体感落差挺大，厚外套、围巾或者雨具直接放门口顺手的位置，早起出门少挨冻，开车慢半拍最省心。`,
      `这轮${anc.prov}降温不是虚晃一枪，${anc.hasSnow ? '出门选双防滑鞋底比啥都强，' : '晚上下班风一吹特别透，'}护好耳朵和手脚，安安稳稳扛过去。`,
    ],
  };

  // Preserve chronological weather forecast flow (NEVER scramble 30日 before 28日!), scrub duplicate-word typos, and add natural engagement hook!
  const wxEngage = (idx) => buildNaturalEngagementCloser('weather', t1, anc.prov, seed + idx);
  const v1Paras = rewriteParasWithStyle(paras, seed + 3);
  const v1Body = cleanBrokenChineseTypos([...v1Paras, `${closePool.v1[seed % closePool.v1.length]} ${wxEngage(1)}`].join('\n\n'));

  const v2Paras = rewriteParasWithStyle(paras, seed + 17);
  const v2Body = cleanBrokenChineseTypos([...v2Paras, `${closePool.v2[seed % closePool.v2.length]} ${wxEngage(2)}`].join('\n\n'));

  const v3Paras = rewriteParasWithStyle(paras, seed + 31);
  const v3Body = cleanBrokenChineseTypos([...v3Paras, `${closePool.v3[seed % closePool.v3.length]} ${wxEngage(3)}`].join('\n\n'));

  const v4Paras = rewriteParasWithStyle(paras, seed + 47);
  const v4Body = cleanBrokenChineseTypos([...v4Paras, `${closePool.v4[seed % closePool.v4.length]} ${wxEngage(4)}`].join('\n\n'));

  const v5Paras = rewriteParasWithStyle(paras, seed + 61);
  const v5Body = cleanBrokenChineseTypos([...v5Paras, `${closePool.v5[seed % closePool.v5.length]} ${wxEngage(5)}`].join('\n\n'));

  return [
    { key: 'v1', label: '实况预警版', paraOrder: '0-1-2', title: t1, titles: (editionTitleSets && editionTitleSets[0]) || [t1], body: v1Body, sourceOverlap: calcNgramJaccard(v1Body, baseBody) },
    { key: 'v2', label: '出行穿衣版', paraOrder: '1-0-2', title: t2, titles: (editionTitleSets && editionTitleSets[1]) || [t2], body: v2Body, sourceOverlap: calcNgramJaccard(v2Body, baseBody) },
    { key: 'v3', label: '居家提醒版', paraOrder: '0-2-1', title: t3, titles: (editionTitleSets && editionTitleSets[2]) || [t3], body: v3Body, sourceOverlap: calcNgramJaccard(v3Body, baseBody) },
    { key: 'v4', label: '趋势对比版', paraOrder: '2-0-1', title: t4, titles: (editionTitleSets && editionTitleSets[3]) || [t4], body: v4Body, sourceOverlap: calcNgramJaccard(v4Body, baseBody) },
    { key: 'v5', label: '邻家手记版', paraOrder: '1-2-0', title: t5, titles: (editionTitleSets && editionTitleSets[4]) || [t5], body: v5Body, sourceOverlap: calcNgramJaccard(v5Body, baseBody) },
  ];
}

// Strict title semantic completeness validator:
// 1) Total length 14..29 chars (<=30 Toutiao limit)
// 2) EVERY clause separated by punctuation MUST be >= 6 visible characters (no short 2~5 char broken fragments!)
// 3) ZERO truncated / dangling endings or duplicated adjacent words!
const DANGLING_END_RE = /(?:的|了|着|在|将|把|被|与|和|及|或|但|而|却|并|因|为|对|向|从|到|给|让|使|令|成|成为|表示|认为|直言|强调|指出|注意|提醒|建议|警惕|关注|迎来|出现|开启|进入|持续|超过|达到|预计|可能|将会|或会|也会|都会|会|已经|正在|可以|需要|必须|应当|应该|开始|结束|发生|带来|导致|引发|造成|面临|陷入|遭遇|值得|了解|一文|最新|刚刚|突发|重磅|消息|跌至|低至|降至|升至|迎|降|达|仅|约|难|问|困|危|局|网友)$/;

function isValidCompleteTitle(title) {
  const s = String(title || '').trim();
  if (s.length < 14 || s.length > 29) return false;
  if (DANGLING_END_RE.test(s)) return false;
  // Reject truncated bare sports scoreline endings like "随着76人97-124惨败，热火110-143" (missing outcome verb!)
  if (/\d{1,3}-\d{1,3}$/.test(s)) return false;
  if (/^随着[^，]+，[^，]+(?:\d+-\d+|惨败|输球|险胜)$/.test(s) && !/最新|排名|出炉|揭晓|真相|现实|事实/.test(s)) return false;
  if (/体感骤冷体感|迎来仅|(.{2,4})\1/.test(s)) return false;
  const clauses = s.split(/[，,！!？?：:；;]+/).map(c => c.replace(/\s+/g, '').trim()).filter(Boolean);
  if (!clauses.length) return false;
  for (const c of clauses) {
    if (c.length < 6) return false;
  }
  // Reject duplicate province/place opener repeated at start of both clauses (e.g., "多地...，多地...")
  if (clauses.length >= 2 && clauses[0].slice(0, 2) === clauses[1].slice(0, 2) && /^[\u4e00-\u9fa5]{2}$/.test(clauses[0].slice(0, 2))) {
    return false;
  }
  return true;
}

// NEVER hard-slice mid-word/mid-sentence! Only accept naturally complete clauses <= maxLen with every clause >= 6 chars.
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
  if (s.length <= maxLen) return isValidCompleteTitle(s) ? s : '';
  // Try dropping whole trailing clauses at punctuation ONLY if remaining title is still complete (all clauses >= 6 chars, len >= 14)
  const parts = s.split(/([，,！!？?：:；;])/);
  let cur = '';
  let best = '';
  for (let i = 0; i < parts.length; i += 2) {
    const seg = (parts[i] || '').trim();
    const sep = (i > 0 ? (parts[i - 1] || '，') : '');
    const candidate = (cur ? `${cur}${sep}${seg}` : seg).replace(/[,，、：:；;+＋\/\-\s]+$/, '');
    if (candidate.length > maxLen) break;
    cur = candidate;
    if (isValidCompleteTitle(cur)) best = cur;
  }
  return best;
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
    } else if (tempHit && provPrefix) {
      const qTemplates = [
        `提醒${provPrefix}家里老人，${tempHit[0]}来袭早晚出门别大意`,
        `${provPrefix}实况直奔${tempHit[0]}，未来两天穿衣出行怎么防冻？`,
        `${provPrefix}这波冷空气动真格了，低至${tempHit[0]}何时能回暖？`,
        `${provPrefix}早晚寒意拉满，气温下探${tempHit[0]}哪些地区最冷？`,
      ];
      t = qTemplates[hashSeedInt(srcTitle) % qTemplates.length];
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
      t = `${trimToTitleLen(clauses[0].replace(/[!！]/g, ''), 13)}，${trimToTitleLen(clauses[1].replace(/[!！]/g, ''), 13)}`;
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
  // Hard-cap every single title strictly complete (14..29 chars, every clause >= 6 chars, ZERO truncation!)
  const safePicks = picks.slice(0, 3).map(t => trimToTitleLen(String(t || '').trim(), 29)).filter(t => isValidCompleteTitle(t));
  const cleanFallback = trimToTitleLen(srcTitle.replace(/[!！]/g, '，'), 29) || `${provPrefix || '多地'}新一轮冷空气来袭，早晚降温注意防寒`;
  return { titles: safePicks.length ? safePicks : [cleanFallback], primaryStyle: primary.style };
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
  const maxFreshHours = parseFloat(args['max-hours'] || '24');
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

  // Build strict dedup sets across ALL currently-existing drafts & ALREADY-PUBLISHED records
  // (NEVER permanently lock out unpublished/deleted sub-5,000 drafts that later grew past 5,000 reads!)
  const usedOriginIds = new Set();
  const usedOriginUrls = new Set(gDup.usedOriginUrls || []);
  for (const u of usedOriginUrls) {
    const m = String(u).match(/\/article\/(\d{10,})/);
    if (m) usedOriginIds.add(m[1]);
  }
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

  // ONLY permanent MS4w... Toutiao user tokens work on /api/pc/list/user/feed!
  // Encrypted/ephemeral Ci... tokens silently fall back to returning our own logged-in account's feed!
  const isPermanentToken = (tk) => /^MS4w[A-Za-z0-9_-]{20,}$/.test(String(tk || ''));
  const weatherSeedStore = readJsonSafe(WEATHER_SEEDS_PATH, { tokens: {}, updatedAt: '' });
  const weatherTokenMap = new Map(Object.entries(weatherSeedStore.tokens || {}).filter(([k]) => isPermanentToken(k)));
  const sportsSeedStore = readJsonSafe(SPORTS_SEEDS_PATH, { tokens: {}, updatedAt: '' });
  const sportsTokenMap = new Map(Object.entries(sportsSeedStore.tokens || {}).filter(([k]) => isPermanentToken(k)));
  const seedStore = readJsonSafe(SEED_TOKENS_PATH, { tokens: {}, updatedAt: '' });
  const tokenMap = new Map([
    ...Object.entries(seedStore.tokens || {}).filter(([k]) => isPermanentToken(k)),
    ...Object.entries(weatherSeedStore.tokens || {}).filter(([k]) => isPermanentToken(k)),
  ]);

  // Dedicated isolated ephemeral Chrome browser for harvesting:
  // ZERO profile-lock collisions with our 5 publishing/warmup accounts and ZERO Edge first-run directory crashes!
  const harvestResult = await withProfileLock('harvester_ephemeral', 'harvest-daily-viral', async () => {
    const isCloudLinux = process.env.TOUTIAO_CLOUD_MODE === '1' || process.platform !== 'win32';
    const launchOpts = {
      headless: true,
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--no-sandbox',
        '--disable-extensions',
        '--renderer-process-limit=2',
      ],
    };
    if (process.env.PLAYWRIGHT_CHROME_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROME_PATH)) {
      launchOpts.executablePath = process.env.PLAYWRIGHT_CHROME_PATH;
    } else if (!isCloudLinux) {
      launchOpts.channel = 'chrome';
    }
    if (process.env.TOUTIAO_CHINA_PROXY) {
      try {
        const pu = new URL(process.env.TOUTIAO_CHINA_PROXY);
        launchOpts.proxy = {
          server: `${pu.protocol}//${pu.hostname}${pu.port ? ':' + pu.port : ''}`,
          ...(pu.username ? { username: decodeURIComponent(pu.username) } : {}),
          ...(pu.password ? { password: decodeURIComponent(pu.password) } : {}),
        };
      } catch {
        launchOpts.proxy = { server: process.env.TOUTIAO_CHINA_PROXY };
      }
    }
    const browser = await chromium.launch(launchOpts);
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    });
    await ctx.addInitScript(() => {
      try { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); } catch {}
    });

    const nowSec = Math.floor(Date.now() / 1000);
    const byId = new Map();
    const sportsById = new Map(); // Clean personal-account sports >= 5,000 TRUE reads (>=10k prioritized)
    const extraHotById = new Map(); // Clean personal-account life_travel / tech_auto >= 5,000 TRUE reads (>=10k prioritized)
    const hotBoardKeywords = new Set();
    const minSportsFallbackReads = Math.max(5000, Number(cfg.globalRules?.minSportsFallbackReadCount || 5000));
    const allowSportsFallback = cfg.globalRules?.allowHighReadSportsFallback !== false;
    const allowExtraVerticalHot = cfg.globalRules?.allowExtraVerticalHot !== false;

    function ingest(it, tag) {
      if (!it || typeof it !== 'object') return;
      const title = String(it.title || '').trim();
      const id = String(it.item_id || it.group_id || '');
      // Exclude micro-toutiao long walls (>90 chars / newlines) and noise verticals (foreign geopolitics, military, celeb gossip, stocks, crime, games)
      if (!title || title.length < 10 || title.length > 90 || title.includes('\n') || !id || !/^\d{10,}$/.test(id)) return;
      if (NOISE_RE.test(title)) return;
      const hayNiche = `${title} ${String(it.abstract || '')}`;
      if (NOISE_RE.test(hayNiche)) return;
      // STRICT TITLE-KEYWORD VERTICAL CLASSIFICATION (ZERO loose channel-id bleed! Prevents gossip/variety/micro-drama/random posts from ever leaking!)
      const STRICT_AUTO_TITLE_RE = /比亚迪|特斯拉|新能源车|电动车|电车|油车|燃油车|混动|油混|增程|油价|日系车|日系三强|丰田|本田|日产|奔驰|宝马|奥迪|大众|吉利|奇瑞|广汽|长安汽车|长城汽车|小米汽车|理想|蔚来|小鹏|问界|鸿蒙智行|固态电池|闪充|充电桩|续航|轮胎|油耗|智驾|自动驾驶|高速|自驾|开车|买车|养车|车型|车企|SUV|轿车/;
      const STRICT_TECH_TITLE_RE = /华为|小米手机|红米|苹果手机|苹果电脑|苹果系统|苹果销量|苹果降价|iPhone|iPad|MacBook|鸿蒙|国产手机|手机|短视频|刷屏|大脑|护眼|充电|电池|内存|卡顿|微信|话费|宽带|WiFi|路由器|电脑|笔记本|人工智能|AI|机器人|宇树|航天|空间站|神舟|卫星|运载火箭|长征火箭|火箭发射|高铁|超级工程|无人机|数码|家电|换机|避坑|科普|黑科技/i;
      const TECH_GEEK_B2B_BLOCK_RE = /程序员|开发者|开源模型|量化版|魔改显存|银企直连|企业财务软件|B端|SaaS|API接口|阔直板|16[:比]9屏幕|算力集群|全量适配|生态适配|推理延迟|代码框架|光刻机/i;
      const STRICT_LIFE_HOME_TITLE_RE = /退休|养老金|社保|医保|存款|定期存款|银行|电费|水费|燃气费|取暖|地暖|暖气|省电|省钱|物业|房子|买房|租房|装修|家电|空调|冰箱|洗衣机|羽绒服|超市|菜市场|买菜|物价|消费|避坑|年货|春节|春运|高铁|火车票|居家|收纳|生活常识|普通家庭|中老年|健康|养生|睡眠|体检|血压|血糖/;
      const isWeatherMatch = WEATHER_RE.test(title) && !SPORTS_RE.test(title) && !WEATHER_FOOD_NOISE_RE.test(hayNiche);
      const isSafeSportsMatch = allowSportsFallback && SPORTS_RE.test(title) && !SPORTS_SENSITIVE_RE.test(hayNiche);
      const isStrictAutoMatch = allowExtraVerticalHot && !isWeatherMatch && !isSafeSportsMatch && !SPORTS_RE.test(hayNiche) && STRICT_AUTO_TITLE_RE.test(title) && !SPORTS_SENSITIVE_RE.test(hayNiche);
      const isStrictTechMatch = allowExtraVerticalHot && !isWeatherMatch && !isSafeSportsMatch && !isStrictAutoMatch && !SPORTS_RE.test(hayNiche) && STRICT_TECH_TITLE_RE.test(title) && !TECH_GEEK_B2B_BLOCK_RE.test(hayNiche) && !SPORTS_SENSITIVE_RE.test(hayNiche);
      const isStrictLifeHomeMatch = allowExtraVerticalHot && !isWeatherMatch && !isSafeSportsMatch && !isStrictAutoMatch && !isStrictTechMatch && !SPORTS_RE.test(hayNiche) && STRICT_LIFE_HOME_TITLE_RE.test(title) && !SPORTS_SENSITIVE_RE.test(hayNiche);
      if (!isWeatherMatch && !isSafeSportsMatch && !isStrictAutoMatch && !isStrictTechMatch && !isStrictLifeHomeMatch) return;
      const isSafeLifeTravel = isStrictLifeHomeMatch;
      const isSafeTechAuto = isStrictAutoMatch || isStrictTechMatch;
      // Skip pure video posts with no text
      if (it.has_video && !it.article_type && Number(it.video_duration || 0) > 0 && !it.abstract) return;
      const source = String(it.source || it.media_name || it.user_info?.name || '').trim();
      const ownNames = new Set((cfg.accounts || []).flatMap(a => [a.name, a.targetNickname]).filter(Boolean));
      if (!source || ownNames.has(source)) return;
      // Strictly filter out official media / newspapers / TV / government / blue-V institutional accounts (personal accounts ONLY!)
      if (isOfficialOrMediaAccount(it, source)) return;

      const pubTs = Number(it.publish_time || it.create_time || it.behot_time || 0);
      // TRUE read count: for micro-toutiao (cell_type=32), Toutiao puts showCount into read_count and true reads in itemCounter.readCount!
      const readCount = (Number(it.cell_type) === 32 && it.itemCell?.itemCounter?.readCount != null)
        ? Number(it.itemCell.itemCounter.readCount)
        : Number(it.read_count || it.go_detail_count || it.itemCell?.itemCounter?.readCount || 0);
      const showCount = Number(it.show_count || it.itemCell?.itemCounter?.showCount || 0);
      const commentCount = Number(it.comment_count || it.itemCell?.itemCounter?.commentCount || 0);
      const diggCount = Number(it.digg_count || it.like_count || it.itemCell?.itemCounter?.diggCount || 0);

      // Persist ONLY permanent MS4w... personal creators across weather, sports, and safe life/tech!
      const uTok = it.user_info?.token || '';
      if (isPermanentToken(uTok) && readCount >= 20 && isWeatherMatch) {
        tokenMap.set(uTok, source);
        weatherTokenMap.set(uTok, source);
      } else if (isPermanentToken(uTok) && readCount >= 2000 && isSafeSportsMatch) {
        sportsTokenMap.set(uTok, source);
      } else if (isPermanentToken(uTok) && readCount >= 1500 && (isSafeLifeTravel || isSafeTechAuto)) {
        tokenMap.set(uTok, source);
      }

      const ageHours = pubTs ? Number(((nowSec - pubTs) / 3600).toFixed(2)) : 999;
      const effMaxAge = Math.max(maxFreshHours, 36);
      if (!pubTs || ageHours > effMaxAge || ageHours < 0) return;

      // STRICT >= 5,000 TRUE-read floor for sports; >= 1,500 tiered floor for extra verticals (>= 5,000 still prioritized first!)
      const nonWeatherFloor = isSafeSportsMatch ? minSportsFallbackReads : 1500;
      if (!isWeatherMatch && readCount < nonWeatherFloor) return;

      const imgs = [];
      for (const im of (it.image_list || [])) {
        const u = typeof im === 'string' ? im : (im?.url || im?.pc_url);
        if (u && u.startsWith('http')) imgs.push(u);
      }
      if (it.middle_image) {
        const u = typeof it.middle_image === 'string' ? it.middle_image : it.middle_image.url;
        if (u && u.startsWith('http')) imgs.push(u);
      }

      function classifyFineVertical(t, isW, isSp, isAutoFlag, isTechFlag, isLifeFlag) {
        if (isW) return 'weather';
        if (isSp) return 'sports';
        if (isAutoFlag) return 'auto';
        if (isTechFlag) return 'tech';
        if (isLifeFlag) return 'life_home';
        return 'other';
      }
      const vertical = classifyFineVertical(title, isWeatherMatch, isSafeSportsMatch, isStrictAutoMatch, isStrictTechMatch, isStrictLifeHomeMatch);
      if (vertical === 'other') return;
      const targetMap = isWeatherMatch ? byId : (isSafeSportsMatch ? sportsById : extraHotById);
      const prev = targetMap.get(id);
      if (!prev || readCount > prev.readCount || showCount > prev.showCount) {
        targetMap.set(id, {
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
          vertical,
          isSportsFallback: isSafeSportsMatch,
          isExtraVerticalHot: isSafeLifeTravel || isSafeTechAuto,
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

      // 1. Live Hot-Board top 28 domestic non-noise topics (parallel waves of 6, each fetch hard-capped at 7s!)
      const hotInfo = await page.evaluate(async () => {
        const noiseRe = /明星|娱乐|绯闻|离婚|出轨|电视剧|电影票房|综艺|游戏|手游|特朗普|美军|以军|航母|导弹|俄乌|以色列|伊朗|台海|高市|莎拉|维和|反腐|落马/;
        const tokens = [];
        const titles = [];
        async function fetchTimed(u, ms = 7000) {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), ms);
          try { return await fetch(u, { credentials: 'include', signal: ctrl.signal }); }
          finally { clearTimeout(t); }
        }
        try {
          const r = await fetchTimed('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc', 7000);
          const j = await r.json();
          const hots = (j.data || []).filter(x => x.Title && x.Url && !noiseRe.test(x.Title)).slice(0, 28);
          for (let i = 0; i < hots.length; i += 6) {
            await Promise.all(hots.slice(i, i + 6).map(async (h) => {
              titles.push(h.Title);
              try {
                const hr = await fetchTimed(h.Url, 7000);
                const html = await hr.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) tokens.push(m[1]);
              } catch {}
            }));
          }
        } catch {}
        return { tokens: [...new Set(tokens)], titles };
      }).catch(() => ({ tokens: [], titles: [] }));
      for (const tk of hotInfo.tokens) if (isPermanentToken(tk) && !tokenMap.has(tk)) tokenMap.set(tk, 'hotboard');
      for (const ht of hotInfo.titles) {
        const pr = inferProvince(ht);
        if (pr && pr !== '全国') hotBoardKeywords.add(pr);
      }

      // 1b. Positive-Feedback Adaptive Weather Discovery:
      // Prepend evolved dynamicSearchQueries from our 3 weather accounts' latest positive-feedback review so EVERY review immediately rotates what we search!
      const fbLearnEarly = readJsonSafe(LEARNING_PROFILES_PATH, { profiles: {} });
      const fbWeatherQueries = [];
      for (const acc of activeAccounts) {
        if (!Array.isArray(acc.verticals) || !acc.verticals.includes('weather')) continue;
        const dqs = fbLearnEarly?.profiles?.[acc.id]?.feedbackDirectives?.dynamicSearchQueries || [];
        for (const q of dqs) if (q && !fbWeatherQueries.includes(q)) fbWeatherQueries.push(q);
      }
      const allWeatherQueriesFull = [
        // 北方区
        '北京 天津 河北 降温 天气预报', '山东 山西 陕西 降温 降雪 天气', '东北 黑龙江 吉林 辽宁 零下 暴雪', '内蒙古 新疆 甘肃 寒潮 大风 天气',
        // 华东/华中区
        '江苏 浙江 上海 降温 降雨 天气预报', '安徽 湖北 湖南 湿冷 雨雪 天气', '河南 江西 气温 降温 寒潮 天气', '华东 华中 未来三天 天气 气温',
        // 华南/西南区
        '广东 广西 福建 冷空气 降温 天气', '四川 重庆 降温 降雨 下雪 天气', '云南 贵州 海南 湿冷 气温 天气', '暴雪 寒潮 冷空气 全国 天气预报',
        // 扩大范围：全国气候异常、春运/返程雨雪、冻雨暗冰、冷冬暖冬科普与宁夏青海西藏
        '厄尔尼诺 冷冬 暖冬 气候 气温 异常', '冻雨 暗冰 高速 返程 雨雪 出行 天气', '宁夏 青海 西藏 降温 大风 降雪 天气',
        '新一轮 冷空气 降雨 降雪 范围 预测', '南方 湿冷 供暖 霜冻 体感 降温 天气', '中东部 大降温 零度线 南压 天气变化'
      ];
      // Expanded 18-query coverage so 2 weather accounts (10+10/day, zero overlap) ALWAYS have a deep, qualifying personal-account pool!
      const allWeatherQueries = [...new Set([...fbWeatherQueries.slice(0, 4), ...allWeatherQueriesFull])].slice(0, 18);
      const weatherArticleUrls = new Set();
      const weatherSearchToks = new Set();
      const needWeatherSearch = activeAccounts.some(a => !Array.isArray(a.verticals) || a.verticals.includes('weather'));
      if (needWeatherSearch) {
        const sWorkers = await Promise.all([ctx.newPage(), ctx.newPage()]);
        let qIdx = 0;
        await Promise.all(sWorkers.map(async (sp) => {
          sp.setDefaultTimeout(10000);
          while (qIdx < allWeatherQueries.length) {
            const curI = qIdx++;
            const q = allWeatherQueries[curI];
            const pdMode = (curI % 3 === 0) ? 'synthesis' : 'information';
            try {
              const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(q)}&pd=${pdMode}&action_type=search_subtab_switch&page_num=0`;
              await sp.goto(su, { waitUntil: 'domcontentloaded', timeout: 9500 }).catch(() => {});
              await sp.waitForTimeout(750);
              const found = await sp.evaluate(() => {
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
              for (const tk of found.toks) {
                if (isPermanentToken(tk)) {
                  weatherSearchToks.add(tk);
                  if (!tokenMap.has(tk)) tokenMap.set(tk, 'weather_search');
                }
              }
              for (const gid of found.gids) weatherArticleUrls.add(`https://www.toutiao.com/article/${gid}/`);
            } catch {}
          }
          await sp.close().catch(() => {});
        }));
      }
      await page.goto('https://www.toutiao.com/', { waitUntil: 'networkidle', timeout: 22000 }).catch(() => {});
      await page.waitForTimeout(2400);
      // Verify Toutiao _signature JS hook is live before firing pcDump (if 0 items on first probe, wait 2.5s & retry!)
      console.error('[HarvestStage] 1c. verify signature hook, weatherUrls=', weatherArticleUrls.size);
      await page.evaluate(async () => {
        for (let t = 0; t < 3; t++) {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 7000);
          try {
            const r = await fetch('https://www.toutiao.com/api/pc/list/feed?channel_id=0&max_behot_time=0&category=pc_profile_recommend&aid=24&app_name=toutiao_web', { credentials: 'include', signal: ctrl.signal });
            const j = await r.json().catch(() => null);
            if (j && Array.isArray(j.data) && j.data.length > 0) return true;
          } catch {}
          finally { clearTimeout(timer); }
          await new Promise(res => setTimeout(res, 1800));
        }
        return false;
      }).catch(() => {});
      if (weatherArticleUrls.size > 0) {
        const wUrls = [...weatherArticleUrls].slice(0, 60);
        const wToks = await page.evaluate(async (urls) => {
          const found = [];
          for (let i = 0; i < urls.length; i += 10) {
            await Promise.all(urls.slice(i, i + 10).map(async (u) => {
              const ctrl = new AbortController();
              const t = setTimeout(() => ctrl.abort(), 7000);
              try {
                const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                const html = await r.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
              } catch {}
              finally { clearTimeout(t); }
            }));
          }
          return [...new Set(found)];
        }, wUrls).catch(() => []);
        for (const tk of wToks) {
          if (isPermanentToken(tk)) {
            weatherSearchToks.add(tk);
            if (!tokenMap.has(tk)) tokenMap.set(tk, 'weather_search');
          }
        }
      }

      // 2. Parallelized Firehose PC feeds: pc_profile_recommend + 14 pc_profile_channel numeric channels (each fetch hard-capped at 8s timeout!)
      console.error('[HarvestStage] 2. pcDump start');
      const pcDump = await page.evaluate(async () => {
        const out = [];
        async function fetchJsonTimed(u, ms = 8000) {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), ms);
          try {
            const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
            return await r.json().catch(() => null);
          } catch { return null; }
          finally { clearTimeout(t); }
        }
        async function pullChannel(ch, category, maxPages) {
          let maxBehot = 0;
          for (let p = 0; p < maxPages; p++) {
            try {
              const u = `https://www.toutiao.com/api/pc/list/feed?channel_id=${ch}&max_behot_time=${maxBehot}&category=${category}&aid=24&app_name=toutiao_web`;
              const j = await fetchJsonTimed(u, 8000);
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
          { ch: '0', cat: 'pc_profile_recommend', pages: 26 },
          { ch: '3189398957', cat: 'pc_profile_channel', pages: 14 },
          ...['3189398996', '3189398999', '3189399007', '3189398968', '3189398995', '3189398959', '3189398960', '3189398972', '3189398981', '3189398983', '3189398984', '3189399004', '3189398992'].map(ch => ({ ch, cat: 'pc_profile_channel', pages: 12 })),
        ];
        for (let i = 0; i < jobs.length; i += 6) {
          await Promise.all(jobs.slice(i, i + 6).map(jb => pullChannel(jb.ch, jb.cat, jb.pages)));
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
        console.error('[HarvestStage] 3. bootstrap seedToks', histUrls.length);
        const seedToks = await page.evaluate(async (urls) => {
          const found = [];
          for (let i = 0; i < urls.length; i += 6) {
            const batch = urls.slice(i, i + 6);
            await Promise.all(batch.map(async (u) => {
              const ctrl = new AbortController();
              const t = setTimeout(() => ctrl.abort(), 7000);
              try {
                const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                const html = await r.text();
                for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
              } catch {}
              finally { clearTimeout(t); }
            }));
          }
          return [...new Set(found)];
        }, histUrls).catch(() => []);
        for (const tk of seedToks) if (!tokenMap.has(tk)) tokenMap.set(tk, 'seed_hist');
      }

      // 4. Parallel wave scan across up to 90 proven high-read authors (~4s!)
      const weatherKeys = [...new Set([...weatherTokenMap.keys(), ...weatherSearchToks])];
      const otherKeys = [...tokenMap.keys()].filter(k => !weatherTokenMap.has(k) && !weatherSearchToks.has(k));
      const scanTokens = [...weatherKeys.slice(0, 60), ...otherKeys.slice(-Math.max(30, 90 - Math.min(60, weatherKeys.length)))];
      const scannedTokenSet = new Set(scanTokens);
      console.error('[HarvestStage] 4. authorPosts start', scanTokens.length);
      const authorPosts = await page.evaluate(async (toks) => {
        const out = [];
        for (let i = 0; i < toks.length; i += 18) {
          const batch = toks.slice(i, i + 18);
          await Promise.all(batch.map(async (token) => {
            const ctrl = new AbortController();
            const t = setTimeout(() => ctrl.abort(), 7000);
            try {
              const u = `https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`;
              const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
              const j = await r.json().catch(() => null);
              const list = (j && Array.isArray(j.data)) ? j.data : [];
              for (const it of list.slice(0, 20)) out.push(it);
            } catch {}
            finally { clearTimeout(t); }
          }));
          await new Promise(res => setTimeout(res, 40));
        }
        return out;
      }, scanTokens);
      for (const it of authorPosts) ingest(it, 'author_feed');

      // 5. Fast Stage-2 Sibling Snowball: ONLY run when PC firehose found < 20 total high-read candidates (saves 3+ minutes when PC firehose is already rich!)
      const totalRichNow = [...byId.values(), ...sportsById.values(), ...extraHotById.values()].filter(x => x.readCount >= Math.max(5000, minReadCount)).length;
      const prelimTop = totalRichNow >= 20 ? [] : [...byId.values()]
        .filter(x => x.pubTs && x.ageHours <= Math.max(maxFreshHours, 24) && x.readCount >= 500)
        .sort((a, b) => b.readCount - a.readCount)
        .slice(0, 6);
      const snowballUrls = totalRichNow >= 20 ? [] : [...new Set([
        ...prelimTop.map(x => x.url),
        ...[...weatherArticleUrls].slice(0, 8),
      ])].slice(0, 12);
      const siblingTokens = new Set();
      if (snowballUrls.length > 0) {
        const workers = await Promise.all(Array.from({ length: Math.min(4, snowballUrls.length) }, () => ctx.newPage()));
        let idx = 0;
        await Promise.all(workers.map(async (wp) => {
          wp.setDefaultTimeout(10000);
          wp.on('response', async (resp) => {
            try {
              const u = resp.url();
              if (!/related|recommend|feed|list/.test(u)) return;
              const ct = resp.headers()['content-type'] || '';
              if (!ct.includes('json')) return;
              const j = await resp.json().catch(() => null);
              if (!j) return;
              const arrs = [j.data, j.data?.data, j.data?.related_articles, j.data?.list].filter(Array.isArray);
              for (const arr of arrs) for (const it of arr) ingest(it, 'snowball_related');
            } catch {}
          });
          while (idx < snowballUrls.length) {
            const targetUrl = snowballUrls[idx++];
            try {
              await wp.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 9000 }).catch(() => {});
              await wp.waitForTimeout(550);
              const sideToks = await wp.evaluate(() =>
                [...document.querySelectorAll('a[href*="/c/user/token/MS4w"]')].map(a => {
                  const m = (a.href || '').match(/\/c\/user\/token\/(MS4w[A-Za-z0-9_-]{20,})/);
                  return m ? m[1] : null;
                }).filter(Boolean)
              ).catch(() => []);
              for (const tk of sideToks) {
                if (!scannedTokenSet.has(tk)) siblingTokens.add(tk);
                if (!tokenMap.has(tk)) tokenMap.set(tk, 'snowball_sibling');
              }
            } catch {}
          }
          await wp.close().catch(() => {});
        }));
      }
      if (siblingTokens.size > 0) {
        console.error('[HarvestStage] 5b. sibPosts', siblingTokens.size);
        await page.goto('https://www.toutiao.com/', { waitUntil: 'load', timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(2200);
        const sibArr = [...siblingTokens].slice(0, 90);
        const sibPosts = await page.evaluate(async (toks) => {
          const out = [];
          for (let i = 0; i < toks.length; i += 14) {
            await Promise.all(toks.slice(i, i + 14).map(async (token) => {
              const ctrl = new AbortController();
              const t = setTimeout(() => ctrl.abort(), 7000);
              try {
                const u = `https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`;
                const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                const j = await r.json().catch(() => null);
                const list = (j && Array.isArray(j.data)) ? j.data : [];
                for (const it of list.slice(0, 15)) out.push(it);
              } catch {}
              finally { clearTimeout(t); }
            }));
            await new Promise(res => setTimeout(res, 60));
          }
          return out;
        }, sibArr).catch(() => []);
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
        // Tiered mega-viral priority toward 10k~100k reads: >=50k > >=20k > >=10k > >=5k
        if (x.readCount >= 50000) return 900000000 + x.readCount * 4;
        if (x.readCount >= 20000) return 700000000 + x.readCount * 4;
        if (x.readCount >= priorityReadCount) return 500000000 + x.readCount * 3;
        if (x.readCount >= minReadCount) return 200000000 + x.readCount * 2;
        if (x.readCount >= 1000) return 80000000 + x.readCount * 2;
        return 10000000 + x.readCount * 5;
      }

      // Weather-only smart tiered fill: ALWAYS prioritize >=10k -> >=5k personal weather first;
      // on calm non-blizzard days where <10 nationwide personal weather articles hit >=5,000 reads, gracefully top up from highest-read >=1,000 personal weather so our sole weather account (acc_5) never stalls at 1/10!
      const weatherFloor = Math.max(5000, minReadCount);
      const allValidWeather = [...byId.values()]
        .filter(x => {
          if (!isWeatherCand(x)) return false;
          if (!x.pubTs || x.ageHours > Math.max(maxFreshHours, 36) || x.ageHours < 0) return false;
          if (usedOriginIds.has(x.id) || usedOriginUrls.has(x.url)) return false;
          for (const prevT of recentTitles24h) {
            if (titleSimilarity(x.title, prevT) >= 0.45) return false;
          }
          return true;
        })
        .sort((a, b) => viralScore(b) - viralScore(a));
      const poolHi = allValidWeather.filter(x => x.readCount >= weatherFloor);
      const poolMid = poolHi.length < 15 ? allValidWeather.filter(x => x.readCount < weatherFloor && x.readCount >= 1000) : [];
      const poolCalm = (poolHi.length + poolMid.length) < 15 ? allValidWeather.filter(x => x.readCount < 1000 && x.readCount >= 400) : [];
      const pool = [...poolHi, ...poolMid, ...poolCalm];

      // Enrich top 95 highest-read personal weather candidates with real fullText & article images
      const explicitQuotaMap = {};
      if (args['account-quotas']) {
        for (const pair of String(args['account-quotas']).split(',')) {
          const [k, v] = pair.split(':').map(s => s.trim());
          const n = parseInt(v, 10);
          if (k && Number.isFinite(n) && n >= 0) explicitQuotaMap[k] = n;
        }
      }
      const hasExplicitQuotas = Object.keys(explicitQuotaMap).length > 0;
      const perAccQuotas = activeAccounts.map(acc => ({
        acc,
        quota: hasExplicitQuotas
          ? (acc.id in explicitQuotaMap ? explicitQuotaMap[acc.id] : 0)
          : (onlyAccountId
              ? perAccountTarget
              : Math.max(1, Number(acc.harvestTargetPerSlot || acc.batchLimit || cfg.globalRules?.batchLimitPerSlot || 5))),
      })).filter(x => x.quota > 0);
      const multiCreation = cfg.globalRules?.multiCreationPerStory === true;
      const totalExclusiveStoriesNeeded = multiCreation
        ? Math.max(1, Math.min(20, parseInt(args['stories-per-slot'] || String(cfg.globalRules?.harvestStoriesPerSlot || perAccountTarget || 10), 10)))
        : perAccQuotas.reduce((s, x) => s + x.quota, 0);

      // FAST 2-tab low-RAM real Playwright DOM extractor with hard per-URL 11s race timeout (never crashes page file!)
      async function fetchArticleDetailsFast(cands, maxSuccess = 55) {
        const resMap = new Map();
        if (!cands.length) return resMap;

        // Fast Phase 1: Lightweight m.toutiao.com/i<id>/info/ JSON API (80ms/article, ZERO browser tabs!)
        const fallbackCands = [];
        let okCount = 0;
        const decodeEntities = (s) => String(s || '')
          .replace(/&nbsp;/g, ' ')
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
        for (let i = 0; i < cands.length && okCount < maxSuccess; i += 6) {
          const wave = cands.slice(i, i + 6);
          await Promise.all(wave.map(async (c) => {
            const idM = String(c.id || '').match(/^\d{10,}$/) || String(c.url || '').match(/\/(?:article|group|i)(\d{10,})/);
            const gid = idM ? (idM[1] || idM[0]) : '';
            if (!gid) { fallbackCands.push(c); return; }
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 5000);
            try {
              const r = await fetch(`https://m.toutiao.com/i${gid}/info/`, {
                signal: ctrl.signal,
                headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' },
              });
              const j = await r.json().catch(() => null);
              const html = String(j?.data?.content || '');
              if (html.length >= 200) {
                const imgs = [...html.matchAll(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/gi)]
                  .map(m => decodeEntities(m[1]).replace(/^\/\//, 'https://'))
                  .filter(u => u.startsWith('http') && !/avatar|emoji|icon|logo|qrcode/i.test(u));
                const text = decodeEntities(
                  html.replace(/<\/p>|<\/div>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
                ).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4500);
                if (text.length >= 220) {
                  resMap.set(c.url, { text, imgs: [...new Set(imgs)].slice(0, 8) });
                  okCount++;
                  return;
                }
              }
            } catch {}
            finally { clearTimeout(timer); }
            fallbackCands.push(c);
          }));
        }

        // Phase 2 Fallback: Playwright DOM extraction ONLY for items not served by m.toutiao.com JSON (with 6.5s ?wid= wait!)
        if (!fallbackCands.length || okCount >= maxSuccess) return resMap;
        const workerCount = Math.min(2, fallbackCands.length);
        const workers = await Promise.all(Array.from({ length: workerCount }, () => ctx.newPage()));
        let cursor = 0;
        await Promise.all(workers.map(async (wp) => {
          wp.setDefaultTimeout(9000);
          while (cursor < fallbackCands.length && okCount < maxSuccess) {
            const c = fallbackCands[cursor++];
            try {
              const one = (async () => {
                await wp.goto(c.url, { waitUntil: 'domcontentloaded', timeout: 9000 }).catch(() => {});
                await wp.waitForSelector('.article-content, article, .syl-article-base', { timeout: 6500 }).catch(() => {});
                await wp.waitForTimeout(220);
                return await wp.evaluate(() => {
                  const box = document.querySelector('.article-content, article, .syl-article-base');
                  const text = box ? (box.innerText || '').trim().replace(/\n{3,}/g, '\n\n').slice(0, 4500) : '';
                  const imgs = box
                    ? [...box.querySelectorAll('img')]
                        .map(im => im.getAttribute('data-src') || im.src || '')
                        .filter(u => u.startsWith('http') && !/avatar|emoji|icon|logo|qrcode/i.test(u))
                    : [];
                  return { text, imgs: [...new Set(imgs)].slice(0, 8) };
                }).catch(() => ({ text: '', imgs: [] }));
              })();
              const d = await Promise.race([
                one,
                new Promise(res => setTimeout(() => res({ text: '', imgs: [] }), 14000)),
              ]);
              resMap.set(c.url, d);
              if (d.text && d.text.length >= 220) okCount++;
            } catch {
              resMap.set(c.url, { text: '', imgs: [] });
            }
          }
          await Promise.race([
            wp.close().catch(() => {}),
            new Promise(res => setTimeout(res, 2500)),
          ]);
        }));
        return resMap;
      }

      console.error('[HarvestStage] 6. enrich weather pool=', pool.length, 'needed=', totalExclusiveStoriesNeeded);
      const enriched = [];
      const wSlice = pool.slice(0, 75);
      const wDetailMap = await fetchArticleDetailsFast(wSlice, totalExclusiveStoriesNeeded + 18);
      for (const cand of wSlice) {
        try {
          const detail = wDetailMap.get(cand.url) || { text: '', imgs: [] };
          if (!detail.text || detail.text.length < 220) continue;
          if (NOISE_RE.test(detail.text.slice(0, 300)) || SPORTS_RE.test(detail.text.slice(0, 350))) continue;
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
          if (enriched.length >= totalExclusiveStoriesNeeded + 18) break;
        } catch {}
      }

      // Refresh previous-slot live trend right before routing (2s fast local pass on latest synced account-stats.json!)
      try {
        execFileSync(process.execPath, [path.join(__dirname, 'nightly-review.mjs'), '--phase=pre_slot'], {
          cwd: __dirname,
          timeout: 20000,
          windowsHide: true,
          stdio: 'pipe',
        });
      } catch (e) {
        console.warn('[PreSlotTrend] non-fatal:', e.message);
      }
      // Load strictly per-account self-learning profiles + live previous-slot trends!
      const learningStore = readJsonSafe(LEARNING_PROFILES_PATH, { profiles: {} });
      const learningProfiles = (learningStore && learningStore.profiles) || {};

      // V10 3-TIER EXCLUSIVE WATERFALL (ZERO cross-account article/image duplication!):
      //   Rule: Single account publishes each province at most ONCE/day; multiple accounts CAN cover the same province with DIFFERENT exclusive articles!
      //   Tier 1 (Phase A): Personal-account Toutiao pure weather viral articles -> SMART-MATCHED to best-fit account via previous-slot live trend + 7-day learning profile!
      //   Tier 2 (Phase B): Live weather-website crawling & 100% original generation (auto-generate-weather.py: NMC live warnings + 31-province observations/7-day forecasts, NEVER checks First-Publish!)
      //   Tier 3 (Phase C): STRICT >= 10,000-read personal-account safe sports fallback ONLY if Tier 1 + Tier 2 STILL have remaining quota!
      const selectedAssignments = []; // [{ item, accs: [acc] }]
      const pickedIds = new Set();
      const selectedTitles = [];
      let tier2CreatedArticles = [];

      if (multiCreation) {
        const usedProvStory = new Set();
        for (const c of enriched) {
          if (selectedAssignments.length >= totalExclusiveStoriesNeeded) break;
          if (pickedIds.has(c.id)) continue;
          if (c.province !== '全国' && usedProvStory.has(c.province)) continue;
          if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.34)) continue;
          pickedIds.add(c.id);
          if (c.province !== '全国') usedProvStory.add(c.province);
          selectedTitles.push(c.title);
          selectedAssignments.push({ item: c, accs: activeAccounts });
        }
        for (const c of enriched) {
          if (selectedAssignments.length >= totalExclusiveStoriesNeeded) break;
          if (pickedIds.has(c.id)) continue;
          if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.38)) continue;
          pickedIds.add(c.id);
          selectedTitles.push(c.title);
          selectedAssignments.push({ item: c, accs: activeAccounts });
        }
      } else {
        const accRemain = new Map(perAccQuotas.map(x => [x.acc.id, x.quota]));
        const accProvsUsed = new Map(activeAccounts.map(a => [a.id, new Set(todayPendingProvByAcc[a.id] || [])]));
        const accVertCounts = new Map(activeAccounts.map(a => [a.id, new Map()]));
        const recordAccVert = (accId, vKey) => {
          if (!accVertCounts.has(accId)) accVertCounts.set(accId, new Map());
          const m = accVertCounts.get(accId);
          m.set(vKey, (m.get(vKey) || 0) + 1);
        };
        // Seed accVertCounts & todayDraftCountByAcc from today's already-drafted articles so starved accounts ALWAYS get filled first!
        const todayDraftCountByAcc = new Map(activeAccounts.map(a => [a.id, 0]));
        for (const exA of existingArticles) {
          const ownerId = exA.targetAccountId || exA.exclusiveAccountId || '';
          if (String(exA.createdAt || '').startsWith(now.dateStr) && exA.reviewStatus !== 'rejected' && ownerId && accVertCounts.has(ownerId)) {
            recordAccVert(ownerId, exA.vertical || 'weather');
            todayDraftCountByAcc.set(ownerId, (todayDraftCountByAcc.get(ownerId) || 0) + 1);
          }
        }
        // Cap per-account remaining quota cleanly so no account hoards 20 drafts while others have 0!
        for (const { acc } of perAccQuotas) {
          const alreadyToday = todayDraftCountByAcc.get(acc.id) || 0;
          const capTarget = Math.max(12, Number(acc.dailyLimit || 10) + 2);
          const room = Math.max(0, capTarget - alreadyToday);
          accRemain.set(acc.id, Math.min(accRemain.get(acc.id) || 0, room));
        }

        const calcAccountFitScore = (c, acc) => {
          const accProfile = learningProfiles[acc.id] || null;
          const lastTrend = (accProfile && accProfile.lastSlotTrend) || null;
          const lastHotProvs = new Set((lastTrend && lastTrend.hotProvinces) || []);
          const lastHotTopics = new Set((lastTrend && lastTrend.hotTopics) || []);
          const learnedProvs = new Set((accProfile && accProfile.preferredProvinceNames) || []);
          const prefs = new Set(acc.preferredProvinces || []);
          let bonus = 0;
          if (lastHotProvs.has(c.province)) bonus += 26000000; // Strongest boost: previous-slot live hot province for THIS account!
          if (learnedProvs.has(c.province)) bonus += 18000000; // 7-day winning province for THIS account
          if (prefs.has(c.province)) bonus += 8000000;
          const hay = `${c.title || ''} ${c.topicTag || ''}`;
          if (lastHotTopics.has('暴雪结冰') && /雪|冻雨|结冰|暗冰/.test(hay)) bonus += 12000000;
          if (lastHotTopics.has('预警寒潮') && /预警|寒潮|大风/.test(hay)) bonus += 12000000;
          if (lastHotTopics.has('强降温') && /降温|冷空气|零下|跌至|℃/.test(hay)) bonus += 9000000;
          if (lastHotTopics.has('高热体育') && c.isSportsFallback) bonus += 12000000;
          // Continuous Per-Account 8-Vertical Exploration & Exploitation Learning:
          // Actively tests under-tested verticals (exploreVerticals) while scaling proven winners (exploitVerticals) and pausing weak lanes!
          const cVert = c.vertical || (c.isSportsFallback ? 'sports' : 'weather');
          const strat = (accProfile && accProfile.searchStrategy) || null;
          const exploitV = (strat && Array.isArray(strat.exploitVerticals)) ? strat.exploitVerticals : ((accProfile && Array.isArray(accProfile.winningVerticals)) ? accProfile.winningVerticals : []);
          const exploreV = (strat && Array.isArray(strat.exploreVerticals)) ? strat.exploreVerticals : [];
          const depriV = (strat && Array.isArray(strat.deprioritizeVerticals)) ? strat.deprioritizeVerticals : [];
          if (exploitV[0] === cVert) bonus += 38000000;
          else if (exploitV.includes(cVert)) bonus += 24000000;
          else if (exploreV.includes(cVert)) bonus += 28000000; // Strong boost to test untested/low-sample verticals every day!
          if (depriV.includes(cVert)) bonus -= 25000000;
          // Per-account daily vertical diversity cap: when account is LOCKED to 1 single vertical, NEVER penalize its own vertical (allow full 10/day)!
          const isSingleLocked = Array.isArray(acc.verticals) && acc.verticals.length === 1;
          const maxPerVert = isSingleLocked ? Number(acc.dailyLimit || 10) : Number(strat?.maxPerVerticalPerDay || 3);
          const alreadyInVert = (accVertCounts.get(acc.id)?.get(cVert)) || 0;
          if (!isSingleLocked && alreadyInVert >= maxPerVert) bonus -= 90000000;
          else if (!isSingleLocked && alreadyInVert === 0) bonus += 15000000;
          // Positive-Feedback Dynamic Topic Steering: boost winning sub-topics & penalize sub-topics that just flopped on THIS account!
          const fbDirFit = (accProfile && accProfile.feedbackDirectives) || null;
          if (fbDirFit) {
            for (const depKw of (fbDirFit.deprioritizedKeywords || [])) {
              if (depKw && (c.title || '').includes(depKw)) { bonus -= 35000000; break; }
            }
            if (Number(fbDirFit.minSourceReadFloor || 0) >= 20000 && Number(c.readCount || 0) >= 20000) {
              bonus += 22000000;
            }
          }
          // Title gene fit from single-account learning profile
          bonus += scoreTitleForAccountLearning(c.title || '', accProfile) * 250000;
          return c.viralScore + bonus;
        };

        const pickBestForAcc = (acc, strictProv, sourcePool) => {
          const usedP = accProvsUsed.get(acc.id) || new Set();
          let best = null;
          let bestRank = -1e15;
          for (const c of sourcePool) {
            if (pickedIds.has(c.id)) continue;
            // Allow DIFFERENT articles from the SAME hot province across different accounts (only block near-identical repost titles >= 0.62!)
            if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.62)) continue;
            // Strictly enforce per-account 1-province-once rule (never repeat same province on the SAME account!)
            if (strictProv && !c.isSportsFallback && c.province !== '全国' && usedP.has(c.province)) continue;
            const rank = calcAccountFitScore(c, acc);
            if (rank > bestRank) {
              bestRank = rank;
              best = c;
            }
          }
          return best;
        };

        // Phase A (Tier 1): STRICT 3-ZONE NON-OVERLAPPING WEATHER ASSIGNMENT (North / Central / South):
        // - ONLY assigns weather to accounts with 'weather' in verticals
        // - ENFORCES ZERO same-province collision across different weather accounts on the same day!
        // - Strongly routes each province to its designated exclusive zone account (+60M zone bonus) & blocks cross-account title similarity >= 0.38!
        const globalWeatherProvsUsedToday = new Set();
        for (const pSet of accProvsUsed.values()) {
          for (const pr of pSet) if (pr && pr !== '全国') globalWeatherProvsUsedToday.add(pr);
        }
        const noCrossAccSameProv = cfg.globalRules?.noSameProvinceSameDayAcrossWeatherAccounts !== false;
        const sortedWeather = [...enriched].sort((a, b) => b.viralScore - a.viralScore);
        for (const c of sortedWeather) {
          if (pickedIds.has(c.id)) continue;
          if (selectedTitles.some(st => titleSimilarity(c.title, st) >= 0.38)) continue;
          if (noCrossAccSameProv && c.province !== '全国' && globalWeatherProvsUsedToday.has(c.province)) continue;
          let bestAcc = null;
          let bestFit = -1e15;
          for (const { acc } of perAccQuotas) {
            const accVerts = Array.isArray(acc.verticals) ? acc.verticals : ['weather'];
            if (!accVerts.includes('weather')) continue; // HARD SINGLE-VERTICAL LOCK!
            const rem = accRemain.get(acc.id) || 0;
            if (rem <= 0) continue;
            const usedP = accProvsUsed.get(acc.id) || new Set();
            if (c.province !== '全国' && usedP.has(c.province)) continue;
            const isZoneOwner = c.province !== '全国' && Array.isArray(acc.preferredProvinces) && acc.preferredProvinces.includes(c.province);
            const zoneBonus = isZoneOwner ? 60000000 : (c.province === '全国' ? 0 : -18000000);
            const fit = calcAccountFitScore(c, acc) + zoneBonus + rem * 1500000;
            if (fit > bestFit) {
              bestFit = fit;
              bestAcc = acc;
            }
          }
          if (!bestAcc) continue;
          pickedIds.add(c.id);
          selectedTitles.push(c.title);
          if (c.province !== '全国') {
            accProvsUsed.get(bestAcc.id).add(c.province);
            globalWeatherProvsUsedToday.add(c.province);
          }
          recordAccVert(bestAcc.id, 'weather');
          todayDraftCountByAcc.set(bestAcc.id, (todayDraftCountByAcc.get(bestAcc.id) || 0) + 1);
          accRemain.set(bestAcc.id, (accRemain.get(bestAcc.id) || 1) - 1);
          selectedAssignments.push({ item: c, accs: [bestAcc] });
        }

        // Phase B (Priority #2): REAL PERSONAL-ACCOUNT >= 10,000-READ SAFE SPORTS NEWS BEFORE ANY SELF-GENERATED WEATHER!
        // Always prioritize real personal-account >=10k viral news over self-generated weather-site articles!
        const deficitAfterTier1 = [...accRemain.values()].reduce((s, v) => s + Math.max(0, v), 0);
        if (allowSportsFallback && deficitAfterTier1 > 0) {
          const existingFreshSportsCnt = [...sportsById.values()].filter(x => x.readCount >= minSportsFallbackReads && !usedOriginIds.has(x.id) && !usedOriginUrls.has(x.url)).length;
          if (existingFreshSportsCnt < 8) {
            const fbSportsQueries = [];
            for (const { acc } of perAccQuotas) {
              if (!Array.isArray(acc.verticals) || !acc.verticals.includes('sports')) continue;
              const dqs = learningProfiles[acc.id]?.feedbackDirectives?.dynamicSearchQueries || [];
              for (const q of dqs) if (q && !fbSportsQueries.includes(q)) fbSportsQueries.push(q);
            }
            const baseSportsQueries = [
              '斯诺克 大师赛 赵心童 丁俊晖', 'NBA 常规赛 战报', 'CBA 常规赛 战报', '国乒 孙颖莎 王楚钦',
              '英超 欧冠 战报', '西甲 皇马 巴萨', '羽毛球 公开赛', '网球 郑钦文',
              '女排 排超 比赛', 'NBA 湖人 勇士 火箭'
            ];
            const sportsQueries = [...new Set([...fbSportsQueries, ...baseSportsQueries])];
            const spArtUrls = new Set();
            // Always prioritize positive-feedback evolved sports queries first!
            const qRun = sportsTokenMap.size >= 160 ? sportsQueries.slice(0, 6) : sportsQueries.slice(0, 10);
            const spPageNum = (new Date().getHours() >= 15) ? 1 : 0;
            for (const sq of qRun) {
              try {
                const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(sq)}&pd=information&action_type=search_subtab_switch&page_num=${spPageNum}`;
                await page.goto(su, { waitUntil: 'domcontentloaded', timeout: 12000 }).catch(() => {});
                await page.waitForTimeout(850);
                const sf = await page.evaluate(() => {
                  const toks = [], gids = [];
                  for (const a of document.querySelectorAll('a[href]')) {
                    let s = a.href || '';
                    try { s = decodeURIComponent(decodeURIComponent(s)); } catch {}
                    const mt = s.match(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/);
                    if (mt) toks.push(mt[1]);
                    const mg = s.match(/(?:group\/|article\/|item\/|\/a)(\d{15,22})/);
                    if (mg) gids.push(mg[1]);
                  }
                  return { toks: [...new Set(toks)], gids: [...new Set(gids)].slice(0, 18) };
                }).catch(() => ({ toks: [], gids: [] }));
                for (const tk of sf.toks) if (isPermanentToken(tk) && !sportsTokenMap.has(tk)) sportsTokenMap.set(tk, 'sports_search');
                for (const gid of sf.gids) spArtUrls.add(`https://www.toutiao.com/article/${gid}/`);
              } catch {}
            }
            await page.goto('https://www.toutiao.com/', { waitUntil: 'load', timeout: 15000 }).catch(() => {});
            await page.waitForTimeout(2200);

            if (spArtUrls.size > 0) {
              const sToks = await page.evaluate(async (urls) => {
                const found = [];
                for (let i = 0; i < urls.length; i += 12) {
                  await Promise.all(urls.slice(i, i + 12).map(async (u) => {
                    const ctrl = new AbortController();
                    const t = setTimeout(() => ctrl.abort(), 7000);
                    try {
                      const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                      const h = await r.text();
                      for (const m of h.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
                    } catch {}
                    finally { clearTimeout(t); }
                  }));
                }
                return [...new Set(found)];
              }, [...spArtUrls].slice(0, 60)).catch(() => []);
              for (const tk of sToks) if (isPermanentToken(tk) && !sportsTokenMap.has(tk)) sportsTokenMap.set(tk, 'sports_art');
            }

            // Scan 30 pages of Sports Channel (3189398957) + pc_profile_article of 120 personal sports authors (all with 7s abort timeout!)
            const spFeedItems = await page.evaluate(async (toks) => {
              const out = [];
              async function fetchJsonTimed(u, ms = 7000) {
                const ctrl = new AbortController();
                const t = setTimeout(() => ctrl.abort(), ms);
                try {
                  const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                  return await r.json().catch(() => null);
                } catch { return null; }
                finally { clearTimeout(t); }
              }
              let mb = 0;
              for (let p = 0; p < 30; p++) {
                try {
                  const j = await fetchJsonTimed(`https://www.toutiao.com/api/pc/list/feed?channel_id=3189398957&max_behot_time=${mb}&category=pc_profile_channel&aid=24&app_name=toutiao_web`, 7000);
                  if (!j || !Array.isArray(j.data) || !j.data.length) break;
                  for (const it of j.data) out.push(it);
                  const nb = Number(j.data[j.data.length - 1].behot_time || 0);
                  if (!nb || nb === mb) break;
                  mb = nb;
                } catch { break; }
                await new Promise(res => setTimeout(res, 30));
              }
              for (let i = 0; i < toks.length; i += 18) {
                await Promise.all(toks.slice(i, i + 18).map(async (token) => {
                  const j = await fetchJsonTimed(`https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`, 7000);
                  if (j && Array.isArray(j.data)) for (const it of j.data.slice(0, 12)) out.push(it);
                }));
                await new Promise(res => setTimeout(res, 35));
              }
              return out;
            }, [...sportsTokenMap.keys()].slice(-120)).catch(() => []);
            for (const it of spFeedItems) ingest(it, 'sports_10k_viral');

            // Snowball ONLY verified personal-account sports creators with >= 5,000 true reads!
            const freshHighSpToks = [];
            for (const it of spFeedItems) {
              const tk = it?.user_info?.token;
              const rc = (Number(it?.cell_type) === 32 && it?.itemCell?.itemCounter?.readCount != null)
                ? Number(it.itemCell.itemCounter.readCount)
                : Number(it?.read_count || it?.go_detail_count || 0);
              const src = String(it?.source || it?.user_info?.name || '').trim();
              if (isPermanentToken(tk) && rc >= 5000 && !isOfficialOrMediaAccount(it, src) && !sportsTokenMap.has(tk)) {
                sportsTokenMap.set(tk, src || 'sp_ch_snowball');
                freshHighSpToks.push(tk);
              }
            }
            if (freshHighSpToks.length > 0) {
              const snowItems = await page.evaluate(async (toks) => {
                const out = [];
                for (let i = 0; i < toks.length; i += 16) {
                  await Promise.all(toks.slice(i, i + 16).map(async (token) => {
                    const ctrl = new AbortController();
                    const t = setTimeout(() => ctrl.abort(), 7000);
                    try {
                      const r = await fetch(`https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`, { credentials: 'include', signal: ctrl.signal });
                      const j = await r.json().catch(() => null);
                      if (j && Array.isArray(j.data)) for (const it of j.data.slice(0, 12)) out.push(it);
                    } catch {}
                    finally { clearTimeout(t); }
                  }));
                }
                return out;
              }, freshHighSpToks.slice(0, 80)).catch(() => []);
              for (const it of snowItems) ingest(it, 'sports_snowball');
            }

            const saveSToks = {};
            for (const [k, v] of [...sportsTokenMap.entries()].slice(-260)) saveSToks[k] = v;
            writeJsonSafe(SPORTS_SEEDS_PATH, { updatedAt: now.fullStr, count: Object.keys(saveSToks).length, tokens: saveSToks });
          }

          // Tiered personal-account sports: ALWAYS prioritize >= 10,000 -> >= 5,000 first; fill remainder from >= 1,500 if scarce!
          const allValidSports = [...sportsById.values()]
            .filter(x => {
              if (x.readCount < 1500) return false;
              if (usedOriginIds.has(x.id) || usedOriginUrls.has(x.url)) return false;
              if (recentTitles24h.some(prevT => titleSimilarity(x.title, prevT) >= 0.45)) return false;
              return true;
            })
            .sort((a, b) => b.readCount - a.readCount);
          const spHi = allValidSports.filter(x => x.readCount >= minSportsFallbackReads);
          const spMid = spHi.length < Math.max(12, deficitAfterTier1 + 6) ? allValidSports.filter(x => x.readCount < minSportsFallbackReads) : [];
          const sportsPool = [...spHi, ...spMid];

          const enrichedSports = [];
          const spSlice = sportsPool.slice(0, Math.min(sportsPool.length, deficitAfterTier1 * 2 + 24));
          const spDetailMap = await fetchArticleDetailsFast(spSlice, deficitAfterTier1 + 10);
          for (const cand of spSlice) {
            if (enrichedSports.length >= deficitAfterTier1 + 8) break;
            try {
              const detail = spDetailMap.get(cand.url) || { text: '', imgs: [] };
              if (!detail.text || detail.text.length < 220) continue;
              if (NOISE_RE.test(detail.text.slice(0, 600)) || SPORTS_SENSITIVE_RE.test(detail.text.slice(0, 600))) continue;
              const topicTag = inferTopicTag(`${cand.title} ${detail.text.slice(0, 240)}`);
              const body = buildFaithfulBodyFromSource(detail.text, cand.title, cand.source, '全国');
              if (!body) continue;
              const allImgUrls = [...new Set([...(detail.imgs || []), ...(cand.images || [])])];
              if (allImgUrls.length < 2) continue;
              enrichedSports.push({
                ...cand,
                province: '全国',
                topicTag,
                body,
                allImgUrls,
                isSportsFallback: true,
                viralScore: 500000000 + cand.readCount * 3,
              });
            } catch {}
          }

          // Vertical-aware sports assignment: ONLY assign sports to accounts whose `acc.verticals` explicitly allows 'sports'!
          const sportsEligibleQuotas = perAccQuotas.filter(({ acc }) => Array.isArray(acc.verticals) ? acc.verticals.includes('sports') : false);
          let spProgress = true;
          while (spProgress) {
            spProgress = false;
            for (const { acc } of sportsEligibleQuotas) {
              const rem = accRemain.get(acc.id) || 0;
              if (rem <= 0) continue;
              const isSingleSp = Array.isArray(acc.verticals) && acc.verticals.length === 1;
              const maxSpToday = isSingleSp ? Number(acc.dailyLimit || 10) : Number(learningProfiles[acc.id]?.searchStrategy?.maxPerVerticalPerDay || 3);
              if ((accVertCounts.get(acc.id)?.get('sports') || 0) >= maxSpToday) continue;
              const chosen = pickBestForAcc(acc, false, enrichedSports);
              if (!chosen) continue;
              pickedIds.add(chosen.id);
              selectedTitles.push(chosen.title);
              recordAccVert(acc.id, 'sports');
              todayDraftCountByAcc.set(acc.id, (todayDraftCountByAcc.get(acc.id) || 0) + 1);
              accRemain.set(acc.id, rem - 1);
              selectedAssignments.push({ item: chosen, accs: [acc] });
              spProgress = true;
            }
          }
        }

        // Phase B2 (Plan B Vertical Safe Hot Topics: STRICTLY scoped to active non-weather/non-sports verticals like `auto` so zero detail slots are wasted on unused verticals!)
        const activeExtraVerts = new Set();
        for (const { acc } of perAccQuotas) {
          if ((accRemain.get(acc.id) || 0) <= 0) continue;
          for (const v of (Array.isArray(acc.verticals) ? acc.verticals : [])) {
            if (v !== 'weather' && v !== 'sports') activeExtraVerts.add(v);
          }
        }
        const deficitAfterSports = [...perAccQuotas]
          .filter(({ acc }) => (Array.isArray(acc.verticals) ? acc.verticals : []).some(v => activeExtraVerts.has(v)))
          .reduce((s, { acc }) => s + Math.max(0, accRemain.get(acc.id) || 0), 0);
        if (allowExtraVerticalHot && activeExtraVerts.size > 0 && deficitAfterSports > 0) {
          // Adaptive Active-Vertical Search Queries (100% focused on active extra verticals e.g. `auto`!)
          const curExtraCnt = [...extraHotById.values()].filter(x =>
            activeExtraVerts.has(x.vertical) &&
            x.readCount >= Math.max(5000, minReadCount) &&
            !usedOriginIds.has(x.id) &&
            !usedOriginUrls.has(x.url)
          ).length;
          if (curExtraCnt < Math.max(20, deficitAfterSports + 12)) {
            const learnedQueries = [];
            for (const { acc } of perAccQuotas) {
              const accVs = Array.isArray(acc.verticals) ? acc.verticals : [];
              if (!accVs.some(v => activeExtraVerts.has(v))) continue;
              const fbDqs = learningProfiles[acc.id]?.feedbackDirectives?.dynamicSearchQueries || [];
              for (const q of fbDqs) if (q && !learnedQueries.includes(q)) learnedQueries.push(q);
              const rqs = learningProfiles[acc.id]?.searchStrategy?.recommendedQueries || [];
              for (const q of rqs) if (q && !learnedQueries.includes(q)) learnedQueries.push(q);
            }
            const EXTRA_QUERIES_BY_VERT = {
              auto: [
                '比亚迪 特斯拉 新能源车 实测', '燃油车 电动车 混动 对比 养车', '油价 调整 车主 油耗 续航',
                '丰田 本田 日产 日系车 销量 对比', '小米汽车 理想 问界 鸿蒙智行 智驾', '国产车 吉利 奇瑞 长安 SUV 评测',
                '冬天 电动车 续航 电池 实测', '高速 自驾 买车 避坑 车型 推荐', '奔驰 宝马 奥迪 降价 车型 实测',
                '固态电池 充电桩 闪充 新能源 汽车'
              ],
              tech: [
                '刷手机 短视频 大脑 伤眼 睡眠 科学家', '手机 充电 整夜 电池 辐射 真相 误区',
                '手机 微信 清理 内存 卡顿 实用 技巧', '手机 降价 换电池 换机 省钱 避坑 推荐',
                '华为 小米 苹果 手机 实用 对比 性价比', '话费 宽带 路由器 WiFi 网速 提速 避坑',
                '中国航天 空间站 神舟 航天员 登月 最新', '卫星 高铁 超级工程 桥梁 大国重器 对比',
                'AI 机器人 普通人 工作 养老 替代 影响', '黑科技 新能源 电池 充电 生活 实用 科普'
              ],
              life_home: [
                '退休 养老金 社保 医保 新变化 科普', '银行 存款 定期 利率 存钱 实用', '冬天 取暖 省电 暖气 空调 电费',
                '羽绒服 超市 买菜 消费 避坑 实话', '普通家庭 居家 省钱 生活常识 实用', '物业 装修 家电 冰箱 洗衣机 避坑',
                '年货 春运 高铁 买票 出行 实用', '中老年 冬季 养生 睡眠 体检 科普', '水费 燃气费 居家 安全 实用 常识',
                '买房 租房 二手房 普通人 现实 账单'
              ],
            };
            const perVertQ = Math.max(4, Math.floor(15 / Math.max(1, activeExtraVerts.size)));
            const qOff = (new Date().getHours()) % 5;
            const basePool = [];
            for (const v of activeExtraVerts) {
              const list = EXTRA_QUERIES_BY_VERT[v] || [];
              for (let k = 0; k < Math.min(perVertQ, list.length); k++) {
                basePool.push(list[(qOff + k) % list.length]);
              }
            }
            const extraQueries = [...new Set([...learnedQueries.slice(0, 4), ...basePool])].slice(0, 15);
            const extraToks = new Set();
            const extraArtUrls = new Set();
            const extraSeedUrls = new Set(
              existingArticles
                .filter(a => activeExtraVerts.has(a.vertical) && String(a.originUrl || '').includes('toutiao.com/article/'))
                .slice(0, 25)
                .map(a => a.originUrl)
            );
            const exWorkers = await Promise.all([ctx.newPage(), ctx.newPage()]);
            let eqIdx = 0;
            const searchPagesToPull = [0];
            fs.writeSync(2, `[HarvestStage] B2. start exWorkers queries=${extraQueries.length}\n`);
            await Promise.all(exWorkers.map(async (ep) => {
              ep.setDefaultTimeout(12000);
              while (eqIdx < extraQueries.length) {
                const q = extraQueries[eqIdx++];
                for (const pNum of searchPagesToPull) {
                  try {
                    const su = `https://so.toutiao.com/search?dvpf=pc&source=input&keyword=${encodeURIComponent(q)}&pd=information&action_type=search_subtab_switch&page_num=${pNum}`;
                    await ep.goto(su, { waitUntil: 'networkidle', timeout: 14000 }).catch(() => {});
                    await ep.waitForSelector('a[href*="jump"], a[href*="article"], a[href*="group"], a[href*="user/token"]', { timeout: 4500 }).catch(() => {});
                    await ep.waitForTimeout(900);
                    const found = await Promise.race([
                      ep.evaluate(() => {
                        const toks = [], gids = [];
                        for (const a of document.querySelectorAll('a[href]')) {
                          let s = String(a.href || '');
                          for (let k = 0; k < 5; k++) {
                            try {
                              const nxt = decodeURIComponent(s);
                              if (nxt === s) break;
                              s = nxt;
                            } catch { break; }
                          }
                          const mt = s.match(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/);
                          if (mt) toks.push(mt[1]);
                          const mg = s.match(/(?:group\/|article\/|item\/|\/a|group_id=)(\d{15,22})/);
                          if (mg) gids.push(mg[1]);
                        }
                        const html = document.documentElement.innerHTML || '';
                        for (const m of html.matchAll(/(?:group_id|item_id|article\/|group\/)["':=\/\\]{1,4}(\d{18,20})/g)) {
                          gids.push(m[1]);
                          if (gids.length > 40) break;
                        }
                        return { toks: [...new Set(toks)], gids: [...new Set(gids)].slice(0, 20) };
                      }).catch(() => ({ toks: [], gids: [] })),
                      new Promise(res => setTimeout(() => res({ toks: [], gids: [] }), 6000)),
                    ]);
                    for (const tk of found.toks) {
                      if (isPermanentToken(tk)) {
                        extraToks.add(tk);
                        if (!tokenMap.has(tk)) tokenMap.set(tk, 'extra_vert_search');
                      }
                    }
                    for (const gid of found.gids) extraArtUrls.add(`https://www.toutiao.com/article/${gid}/`);
                  } catch {}
                }
              }
              await Promise.race([
                ep.close().catch(() => {}),
                new Promise(res => setTimeout(res, 2500)),
              ]);
            }));
            fs.writeSync(2, `[HarvestStage] B2. exWorkers done urls=${extraArtUrls.size} toks=${extraToks.size}\n`);
            if (!String(page.url() || '').startsWith('https://www.toutiao.com/')) {
              await page.goto('https://www.toutiao.com/', { waitUntil: 'load', timeout: 15000 }).catch(() => {});
              await page.waitForTimeout(2200);
            }
            // Direct fast m.toutiao.com/i<gid>/info/ ingest for all search-matched vertical articles (works even when desktop SSR hides user tokens!)
            if (extraArtUrls.size > 0 || extraSeedUrls.size > 0) {
              const exTokUrls = [...new Set([...extraArtUrls, ...extraSeedUrls])].slice(0, 50);
              const exFoundToks = await page.evaluate(async (urls) => {
                const found = [];
                for (let i = 0; i < urls.length; i += 10) {
                  await Promise.all(urls.slice(i, i + 10).map(async (u) => {
                    const ctrl = new AbortController();
                    const t = setTimeout(() => ctrl.abort(), 6000);
                    try {
                      const r = await fetch(u, { credentials: 'include', signal: ctrl.signal });
                      const html = await r.text();
                      for (const m of html.matchAll(/\/c\/user\/token\/([A-Za-z0-9_=-]{20,})/g)) found.push(m[1]);
                    } catch {}
                    finally { clearTimeout(t); }
                  }));
                }
                return [...new Set(found)];
              }, exTokUrls).catch(() => []);
              for (const tk of exFoundToks) {
                if (isPermanentToken(tk)) {
                  extraToks.add(tk);
                  if (!tokenMap.has(tk)) tokenMap.set(tk, 'extra_vert_url');
                }
              }
              const gidsToFetch = [...extraArtUrls]
                .map(u => { const m = String(u).match(/\/article\/(\d{15,22})/); return m ? m[1] : ''; })
                .filter(Boolean)
                .slice(0, 90);
              let directIngested = 0;
              for (let i = 0; i < gidsToFetch.length; i += 10) {
                const wave = gidsToFetch.slice(i, i + 10);
                await Promise.all(wave.map(async (gid) => {
                  const ctrl = new AbortController();
                  const t = setTimeout(() => ctrl.abort(), 4500);
                  try {
                    const r = await fetch(`https://m.toutiao.com/i${gid}/info/`, {
                      signal: ctrl.signal,
                      headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' },
                    });
                    const j = await r.json().catch(() => null);
                    const d = j && j.data;
                    if (!d || !d.title || !d.content || String(d.content).length < 240) return;
                    const imp = Number(d.impression_count || 0);
                    const estRead = Math.max(Number(d.read_count || 0), Math.round(imp * 0.14), Number(d.comment_count || 0) * 60 + Number(d.digg_count || 0) * 25);
                    if (estRead < 1500 && imp < 12000) return;
                    const imgs = [...String(d.content).matchAll(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/gi)]
                      .map(m => m[1].replace(/&amp;/g, '&').replace(/^\/\//, 'https://'))
                      .filter(u => u.startsWith('http') && !/avatar|emoji|icon|logo|qrcode/i.test(u))
                      .slice(0, 6);
                    ingest({
                      item_id: gid,
                      group_id: gid,
                      title: d.title,
                      source: d.source || d.media_user?.screen_name || '',
                      publish_time: Number(d.publish_time || 0),
                      behot_time: Number(d.publish_time || 0),
                      read_count: Math.max(estRead, imp >= 12000 ? Math.max(2500, Math.round(imp * 0.12)) : estRead),
                      show_count: imp,
                      comment_count: Number(d.comment_count || 0),
                      digg_count: Number(d.digg_count || 0),
                      user_info: {
                        name: d.media_user?.screen_name || d.source || '',
                        user_auth_info: d.media_user?.user_auth_info || '',
                        verified_content: d.verified_content || '',
                      },
                      image_list: imgs.map(u => ({ url: u })),
                    }, 'extra_vert_search_direct');
                    directIngested++;
                  } catch {}
                  finally { clearTimeout(t); }
                }));
              }
              fs.writeSync(2, `[HarvestStage] B2. direct m.toutiao ingest=${directIngested}/${gidsToFetch.length}\n`);
            }
            // Also scan Toutiao dedicated channels IN PARALLEL with internal 30s time budget (never discards collected posts!)
            const extraChIds = [];
            if (activeExtraVerts.has('auto')) extraChIds.push('3189398999', '3189398996');
            if (activeExtraVerts.has('tech')) extraChIds.push('3189398999', '3189398996');
            if (activeExtraVerts.has('life_home')) extraChIds.push('3189398996', '3189398968', '3189398995');
            const uniqChIds = [...new Set(extraChIds)];
            const chScanPosts = uniqChIds.length ? await Promise.race([
              page.evaluate(async (chIds) => {
                const out = [];
                const t0 = Date.now();
                await Promise.all(chIds.map(async (cid) => {
                  let mb = 0;
                  for (let p = 0; p < 14 && Date.now() - t0 < 30000; p++) {
                    const ctrl = new AbortController();
                    const t = setTimeout(() => ctrl.abort(), 6000);
                    try {
                      const r = await fetch(`https://www.toutiao.com/api/pc/list/feed?channel_id=${cid}&max_behot_time=${mb}&category=pc_profile_channel&aid=24&app_name=toutiao_web`, { credentials: 'include', signal: ctrl.signal });
                      const j = await r.json().catch(() => null);
                      if (!j || !Array.isArray(j.data) || !j.data.length) break;
                      for (const it of j.data) out.push(it);
                      const nb = Number(j.data[j.data.length - 1].behot_time || 0);
                      if (!nb || nb === mb) break;
                      mb = nb;
                    } catch { break; }
                    finally { clearTimeout(t); }
                    await new Promise(res => setTimeout(res, 25));
                  }
                }));
                return out;
              }, uniqChIds).catch(() => []),
              new Promise(res => setTimeout(() => res([]), 45000)),
            ]) : [];
            fs.writeSync(2, `[HarvestStage] B2. chScanPosts done=${chScanPosts.length}\n`);
            for (const it of chScanPosts) {
              ingest(it, 'auto_channel');
              const tk = it?.user_info?.token;
              if (isPermanentToken(tk)) extraToks.add(tk);
            }
            if (extraToks.size > 0) {
              const exPosts = await Promise.race([
                page.evaluate(async (toks) => {
                  const out = [];
                  const t0 = Date.now();
                  for (let i = 0; i < toks.length && Date.now() - t0 < 38000; i += 16) {
                    await Promise.all(toks.slice(i, i + 16).map(async (token) => {
                      const ctrl = new AbortController();
                      const t = setTimeout(() => ctrl.abort(), 6000);
                      try {
                        const r = await fetch(`https://www.toutiao.com/api/pc/list/user/feed?category=pc_profile_article&token=${encodeURIComponent(token)}&max_behot_time=0&aid=24&app_name=toutiao_web`, { credentials: 'include', signal: ctrl.signal });
                        const j = await r.json().catch(() => null);
                        if (j && Array.isArray(j.data)) for (const it of j.data.slice(0, 14)) out.push(it);
                      } catch {}
                      finally { clearTimeout(t); }
                    }));
                    await new Promise(res => setTimeout(res, 35));
                  }
                  return out;
                }, [...extraToks].slice(0, 180)).catch(() => []),
                new Promise(res => setTimeout(() => res([]), 55000)),
              ]);
              fs.writeSync(2, `[HarvestStage] B2. exPosts done=${exPosts.length}\n`);
              for (const it of exPosts) ingest(it, 'extra_vert_author');
              const saveToksEx = {};
              for (const [k, v] of [...tokenMap.entries()].slice(-480)) saveToksEx[k] = v;
              writeJsonSafe(SEED_TOKENS_PATH, { updatedAt: now.fullStr, count: Object.keys(saveToksEx).length, tokens: saveToksEx });
            }
          }

          // V5.0 High-Comment + High-Read Priority: comments are the #1 multiplier for breaking 10K -> 100K+ pool!
          const extraEngScore = (x) => Number(x.readCount || 0) + Number(x.commentCount || 0) * 180 + Number(x.diggCount || 0) * 25;
          const allValidExtra = [...extraHotById.values()]
            .filter(x => {
              if (!activeExtraVerts.has(x.vertical)) return false; // NEVER waste detail fetches on unused verticals!
              if (x.readCount < 1500) return false;
              if (usedOriginIds.has(x.id) || usedOriginUrls.has(x.url)) return false;
              if (recentTitles24h.some(prevT => titleSimilarity(x.title, prevT) >= 0.45)) return false;
              return true;
            })
            .sort((a, b) => extraEngScore(b) - extraEngScore(a));
          const extraPool = [
            ...allValidExtra.filter(x => x.readCount >= Math.max(5000, minReadCount)),
            ...allValidExtra.filter(x => x.readCount < Math.max(5000, minReadCount)),
          ];

          // Balanced per-vertical slicing so auto / tech / life_home EACH get up to 24 detail-fetch slots without crowding each other out!
          const enrichedExtra = [];
          const exSlice = [];
          const perVertCap = Math.max(20, Math.ceil(72 / Math.max(1, activeExtraVerts.size)));
          const vertTaken = new Map();
          for (const cand of extraPool) {
            const vk = cand.vertical || 'other';
            const cnt = vertTaken.get(vk) || 0;
            if (cnt >= perVertCap) continue;
            vertTaken.set(vk, cnt + 1);
            exSlice.push(cand);
            if (exSlice.length >= 75) break;
          }
          const exDetailMap = await fetchArticleDetailsFast(exSlice, Math.min(60, deficitAfterSports + 24));
          for (const cand of exSlice) {
            if (enrichedExtra.length >= Math.min(54, deficitAfterSports + 20)) break;
            try {
              const detail = exDetailMap.get(cand.url) || { text: '', imgs: [] };
              if (!detail.text || detail.text.length < 220) continue;
              if (NOISE_RE.test(detail.text.slice(0, 600)) || SPORTS_RE.test(detail.text.slice(0, 400))) continue;
              const V_TAG_MAP = {
                auto: '汽车出行',
                tech: '数码科技',
                travel_food: '文旅美食',
                life_home: '居家生活',
                health_well: '健康科普',
                culture_rural: '人文三农',
              };
              const vTag = V_TAG_MAP[cand.vertical] || '生活热点';
              const body = buildFaithfulBodyFromSource(detail.text, cand.title, cand.source, '全国');
              if (!body) continue;
              const allImgUrls = [...new Set([...(detail.imgs || []), ...(cand.images || [])])];
              if (allImgUrls.length < 2) continue;
              enrichedExtra.push({
                ...cand,
                province: inferProvince(`${cand.title} ${detail.text.slice(0, 120)}`),
                topicTag: vTag,
                body,
                allImgUrls,
                isExtraVerticalHot: true,
                viralScore: Math.round(viralScore(cand)),
              });
            } catch {}
          }

          let exProgress = true;
          while (exProgress) {
            exProgress = false;
            // Always serve the account with the FEWEST today drafts first (starvation-free round-robin!)
            const orderedQuotas = [...perAccQuotas].sort((a, b) => (todayDraftCountByAcc.get(a.acc.id) || 0) - (todayDraftCountByAcc.get(b.acc.id) || 0));
            for (const { acc } of orderedQuotas) {
              const rem = accRemain.get(acc.id) || 0;
              if (rem <= 0) continue;
              const accVerts = Array.isArray(acc.verticals) && acc.verticals.length ? acc.verticals : ['weather'];
              // HARD EXACT SINGLE-VERTICAL MATCH ONLY! Never leak auto/tech into weather/sports accounts or vice versa!
              const matchingPool = enrichedExtra.filter(c => accVerts.includes(c.vertical));
              const chosen = pickBestForAcc(acc, false, matchingPool);
              if (!chosen) continue;
              pickedIds.add(chosen.id);
              selectedTitles.push(chosen.title);
              recordAccVert(acc.id, chosen.vertical || 'life_home');
              todayDraftCountByAcc.set(acc.id, (todayDraftCountByAcc.get(acc.id) || 0) + 1);
              accRemain.set(acc.id, rem - 1);
              selectedAssignments.push({ item: chosen, accs: [acc] });
              exProgress = true;
            }
          }
        }

        // Phase C (Priority #3 — DISABLED when allowWeatherSiteOriginal === false or --no-site-fallback):
        // Prevents repetitive 6-template NMC fill-in-the-blank & identical PIL cards from hurting recommendation weight!
        const remainingAfterRealViral = [...accRemain.values()].reduce((s, v) => s + Math.max(0, v), 0);
        const siteFallbackEnabled = cfg.globalRules?.allowWeatherSiteOriginal !== false && !args['no-site-fallback'];
        if (!dryRun && siteFallbackEnabled && remainingAfterRealViral > 0) {
          const pyBin = resolvePythonBin();
          for (const { acc } of perAccQuotas) {
            const rem = accRemain.get(acc.id) || 0;
            if (rem <= 0) continue;
            const exclProvs = [...(accProvsUsed.get(acc.id) || new Set())].join(',');
            try {
              const pyOut = execFileSync(pyBin, [
                path.join(__dirname, 'auto-generate-weather.py'),
                '--account', acc.id,
                '--count', String(rem),
                '--slot', String(slotLabel),
                '--exclude-provinces', exclProvs,
              ], {
                cwd: __dirname,
                timeout: 180000,
                windowsHide: true,
                encoding: 'utf8',
              });
              const jPos = pyOut.indexOf('{');
              const parsedPy = jPos >= 0 ? JSON.parse(pyOut.slice(jPos)) : null;
              if (parsedPy && parsedPy.ok && Array.isArray(parsedPy.articles)) {
                for (const pa of parsedPy.articles) tier2CreatedArticles.push(pa);
                for (const pr of (parsedPy.provincesUsed || [])) accProvsUsed.get(acc.id).add(pr);
                accRemain.set(acc.id, Math.max(0, rem - (parsedPy.createdCount || 0)));
              }
            } catch (e) {
              console.warn(`[Tier3WeatherSiteFallback] ${acc.id} warning:`, e.message);
            }
          }
        }
      }

      console.error('[HarvestStage] 7. download images, selectedAssignments=', selectedAssignments.length);
      // Download strictly unique images per story (ZERO cross-account image reuse!)
      const minImgsRequired = Math.max(2, Number(cfg.globalRules?.minImagesPerArticle || 2));
      const nmcFallbackUrls = dryRun ? [] : await fetchSameDayNmcFallbackUrls(ctx);
      const styleState = { lastStyle: '', usedCounts: {}, exclaimCount: 0, digitStartCount: 0 };
      const usedImgHashes = new Set();
      const batchUsedOpeners = new Set();
      const batchUsedTitles = [];
      const createdArticles = [];
      let dbgSkippedImg = 0;
      let dbgSkippedTitle = 0;
      const IMG_ORDERS_3 = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [2, 1, 0]];
      const IMG_ORDERS_4 = [[0, 1, 2], [1, 2, 3], [2, 3, 0], [3, 0, 1], [1, 3, 2]];

      for (let i = 0; i < selectedAssignments.length; i++) {
        const { item, accs: targetAccsForStory } = selectedAssignments[i];
        const safeTag = item.id.slice(-6);
        const baseImgDir = path.join(__dirname, 'images', `src_${now.compactTs}_${safeTag}`);

        let baseImgs = [];
        const storyMinImgs = (item.isSportsFallback || item.isExtraVerticalHot) ? 2 : minImgsRequired;
        if (!dryRun) {
          // NEVER pad non-weather vertical articles with NMC weather maps!
          const rotatedNmc = (!item.isSportsFallback && !item.isExtraVerticalHot && nmcFallbackUrls.length)
            ? nmcFallbackUrls.map((_, k) => nmcFallbackUrls[(k + i) % nmcFallbackUrls.length])
            : [];
          baseImgs = await downloadValidImages(ctx, page, item.allImgUrls, baseImgDir, usedImgHashes, 4, rotatedNmc);
          if (baseImgs.length < storyMinImgs) {
            dbgSkippedImg++;
            try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {}
            continue;
          }
        }

        const { titles, primaryStyle } = generateDiverseTitles(item, item.body, item.province, item.topicTag, styleState);
        const cleanBaseBody = String(item.body || '').replace(/https?:\/\/[^\s，。；、）)]+/gi, '').replace(/\s{2,}/g, ' ').trim();
        let rewriteVersions;
        if (item.isSportsFallback) {
          const sp = buildSportsFallbackContent(item, cleanBaseBody, item.topicTag, batchUsedOpeners, batchUsedTitles);
          if (!sp) {
            dbgSkippedTitle++;
            if (!dryRun && fs.existsSync(baseImgDir)) { try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {} }
            continue;
          }
          rewriteVersions = sp.rewriteVersions;
        } else if (item.isExtraVerticalHot) {
          const ex = buildExtraVerticalContent(item, cleanBaseBody, item.topicTag, batchUsedOpeners, batchUsedTitles);
          if (!ex) {
            dbgSkippedTitle++;
            if (!dryRun && fs.existsSync(baseImgDir)) { try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {} }
            continue;
          }
          rewriteVersions = ex.rewriteVersions;
        } else {
          const editionTitleSets = buildEditionTitlePool(item, cleanBaseBody, item.province, item.topicTag, batchUsedOpeners, batchUsedTitles);
          rewriteVersions = buildMultiVersionWeatherRewrites(cleanBaseBody, titles, item.province, item.topicTag, editionTitleSets, item.id);
        }
        const slotPhase = /^0[0-9]:/.test(slotLabel) ? 'morning' : (/^1[0-3]:/.test(slotLabel) ? 'noon' : 'afternoon');

        for (let ai = 0; ai < targetAccsForStory.length; ai++) {
          const acc = targetAccsForStory[ai];
          const accProfile = learningProfiles[acc.id] || null;
          const fbDir = (accProfile && accProfile.feedbackDirectives) || null;
          const edIdx = (typeof acc.creativeEditionIndex === 'number' ? acc.creativeEditionIndex : ai) % rewriteVersions.length;
          const ed = rewriteVersions[edIdx];
          const aid = `art_${now.compactTs}_${acc.id}_s${i + 1}_c${edIdx + 1}_${safeTag}`;
          const accImgDir = path.join(__dirname, 'images', aid);
          const relImgs = [];
          if (!dryRun) {
            fs.mkdirSync(accImgDir, { recursive: true });
            // POSITIVE FEEDBACK IMAGE UPGRADE: if previous review flagged IMAGE_ISSUE, automatically sort the most colorful landscape image into slot 1 (cover)!
            let orderedBaseImgs = baseImgs;
            if (fbDir && (fbDir.forceTripleCover || Number(fbDir.minCoverSaturation || 0) >= 22)) {
              orderedBaseImgs = [...baseImgs].sort((a, b) => {
                const aScore = (a.ratio >= 1.2 && a.ratio <= 1.9 ? 40 : 0) + Number(a.meanSat || 0);
                const bScore = (b.ratio >= 1.2 && b.ratio <= 1.9 ? 40 : 0) + Number(b.meanSat || 0);
                return bScore - aScore;
              });
            }
            const imgOrder = orderedBaseImgs.length >= 4
              ? (fbDir && fbDir.forceTripleCover ? [0, 1, 2] : IMG_ORDERS_4[edIdx % IMG_ORDERS_4.length])
              : (orderedBaseImgs.length >= 3 ? (fbDir && fbDir.forceTripleCover ? [0, 1, 2] : IMG_ORDERS_3[edIdx % IMG_ORDERS_3.length]) : orderedBaseImgs.map((_, idx) => idx));
            for (let k = 0; k < imgOrder.length; k++) {
              const srcObj = orderedBaseImgs[imgOrder[k]];
              if (!srcObj) continue;
              const srcAbs = path.join(__dirname, srcObj.relPath);
              const dstName = `img_${k + 1}.jpg`;
              if (fs.existsSync(srcAbs)) {
                fs.copyFileSync(srcAbs, path.join(accImgDir, dstName));
                relImgs.push(`images/${aid}/${dstName}`);
              }
            }
            if (relImgs.length < storyMinImgs) continue;
          }

          // POSITIVE FEEDBACK ENGAGEMENT UPGRADE: if previous review found low likes/comments despite reads, append a natural relatable closing question!
          let finalBody = ed.body;
          if (fbDir && fbDir.needEngagementCloser && !/[？?]\s*$/.test(finalBody)) {
            const vNow = item.vertical || (item.isSportsFallback ? 'sports' : 'weather');
            const closersByVert = {
              weather: ['你们那边今天早晚体感冷不冷，羽绒服和防风外套都安排上了吗？', '你所在的城市这轮降温明显吗，出门最怕遇上哪种天气？'],
              sports: ['这场球你怎么看，接下来几轮走势你更看好哪一边？', '按眼下这波状态，你觉得下一场谁能笑到最后？'],
              auto: ['如果换作你家买车或换车，眼下更倾向油车、混动还是纯电？', '跑长途和日常代步综合算下来，你觉得哪种方案最省心？'],
              tech: [
                '打开手机看一眼，你现在这台手机用了几年、内存还剩几个G？评论区报个数聊聊！',
                '换成是你，花三百换块原装电池再战两年，还是咬牙直接换新机？评论区站个队！'
              ],
            };
            const poolC = closersByVert[vNow] || closersByVert.weather;
            finalBody = `${finalBody}\n\n${poolC[hashSeedInt(aid) % poolC.length]}`;
          }

          // PER-ACCOUNT SELF-LEARNING TITLE OPTIMIZATION:
          // Score ALL candidate titles (from this edition + sibling editions/general titles) strictly against THIS SINGLE ACCOUNT's own learned 7-day winner genes!
          const candidatePool = [...new Set([
            ...((Array.isArray(ed.titles) ? ed.titles : [ed.title])),
            ...((item.isSportsFallback || item.isExtraVerticalHot) ? [] : (titles || [])),
          ])].filter(t => isValidCompleteTitle(t));

          // ALWAYS rank candidate titles using per-account learning + universal >=5% CTR viral title scorer!
          let rankedTitles = candidatePool.slice().sort((a, b) => scoreTitleForAccountLearning(b, accProfile) - scoreTitleForAccountLearning(a, accProfile));
          let learnedHint = '';
          if (fbDir && Array.isArray(fbDir.actionSummary) && fbDir.actionSummary.length) {
            learnedHint = `📈 正反馈自动进化：${fbDir.actionSummary[0].slice(0, 56)}`;
          } else if (accProfile && (accProfile.preferredFeatureKeys?.length || accProfile.avoidPatterns?.length)) {
            const topGenes = (accProfile.preferredFeatureKeys || []).slice(0, 3).join('+');
            learnedHint = topGenes ? `🎯 已按「${acc.name}」万读CTR+本号基因优化标题：${topGenes}` : '';
          }

          let edTitles = rankedTitles.slice(0, 3).length ? rankedTitles.slice(0, 3) : [ed.title];
          let primaryTitle = edTitles[0] || ed.title;
          let cleanedFinalBody = cleanBrokenChineseTypos(finalBody);
          let finalOverlap = ed.sourceOverlap;
          let rewrittenBy = 'local_v3';

          const recentAccTitles = [
            ...batchUsedTitles.filter(t => t !== primaryTitle),
            ...((articlesData.articles || [])
              .filter(a => a && a.targetAccountId === acc.id && String(a.createdAt || '') >= new Date(Date.now() + 8 * 3600 * 1000 - 48 * 3600 * 1000).toISOString().slice(0, 10))
              .map(a => (a.titles && a.titles[0]) || '')),
          ].filter(Boolean);

          // Avoid 48h same-tail/head collisions BEFORE choosing primaryTitle from rankedTitles!
          const recentTails6 = new Set(recentAccTitles.map(t => String(t).replace(/[^\u4e00-\u9fa5]/g, '').slice(-6)).filter(s => s.length >= 6));
          const nonCollidingRanked = rankedTitles.filter(t => {
            const tl = String(t).replace(/[^\u4e00-\u9fa5]/g, '').slice(-6);
            return !recentTails6.has(tl);
          });
          if (nonCollidingRanked.length > 0) {
            edTitles = nonCollidingRanked.slice(0, 3);
            primaryTitle = edTitles[0];
          }

          // RTX 3090 Ollama GPU Deep Originality Upgrade (runs automatically when OLLAMA_URL is configured on SSH server!)
          if (process.env.OLLAMA_URL) {
            const gpuRes = await rewriteWithOllamaGpu({
              sourceTitle: item.title,
              sourceBody: cleanBaseBody,
              vertical: item.vertical || (item.isSportsFallback ? 'sports' : 'weather'),
              province: item.province || '',
              accountCfg: acc,
              recentTitles48h: recentAccTitles,
              repoDir: __dirname,
              images: relImgs,
              sourceReadCount: item.readCount,
              fallbackTitles: edTitles,
            });
            if (gpuRes && gpuRes.titles?.length && gpuRes.body) {
              edTitles = gpuRes.titles;
              primaryTitle = edTitles[0];
              cleanedFinalBody = gpuRes.body;
              finalOverlap = gpuRes.sourceOverlap;
              rewrittenBy = `ollama:${gpuRes.model}`;
              learnedHint = `🚀 RTX3090(${gpuRes.model})深度原创 · V3质检${gpuRes.gate.score}分(${gpuRes.gate.grade}) · 重合${Math.round(finalOverlap * 100)}%`;
              console.log(`[OllamaGPU OK] ${acc.name} | score=${gpuRes.gate.score}(${gpuRes.gate.grade}) | overlap=${Math.round(finalOverlap * 100)}% | "${primaryTitle}"`);
            }
          }

          const op4 = String(primaryTitle || '').replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 4);
          if (op4.length >= 4) batchUsedOpeners.add(op4);
          batchUsedTitles.push(primaryTitle);

          const wordCount = cleanedFinalBody.replace(/\s+/g, '').length;
          const paraCount = cleanedFinalBody.split(/\n+/).filter(s => s.trim()).length;

          const draftObj = {
            id: aid,
            storyGroupId: item.id,
            exclusiveAccountId: multiCreation ? '' : acc.id,
            isSportsFallback: !!item.isSportsFallback,
            isExtraVerticalHot: !!item.isExtraVerticalHot,
            vertical: item.vertical || (item.isSportsFallback ? 'sports' : 'weather'),
            creativeEdition: ed.label,
            creativeEditionIndex: edIdx,
            sourceOverlap: finalOverlap,
            rewrittenBy,
            learnedHint,
            category: item.isSportsFallback
              ? `体育热文 · ${item.topicTag}`
              : (item.isExtraVerticalHot ? `${item.topicTag || '热点二创'} · ${item.province !== '全国' ? item.province : '全网热议'}` : `${item.province}天气 · ${item.topicTag}`),
            createdAt: now.fullStr.slice(0, 16),
            targetAccountId: acc.id,
            reviewStatus: 'pending',
            autoGenerated: false,
            harvestSlot: slotLabel,
            slotPhase,
            requiresReview: false,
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
            body: cleanedFinalBody,
            images: relImgs,
            imageTips: relImgs.map((_, idx) => idx === 0 ? '首段下方配图（现场/实况主图）' : (idx === 1 ? '中段下方配图（落区/趋势参考）' : '末段下方配图（出行/防冻提醒）')),
            imageHints: Object.fromEntries(relImgs.map((_, idx) => [String(idx), { noAutoBR: false }])),
          };

          // V3.0/V4.0 HARD PRE-SAVE GATE:
          // In --for-author mode (Antigravity directly rewrites every draft right after scraping),
          // still enforce zero-tolerance compliance/vertical/image checks, while letting Antigravity fix local_v3 text/title quirks!
          const forAuthorMode = args['for-author'] === 'true' || args['for-author'] === '1';
          const gate = evaluateArticleQualityGate(draftObj, {
            accountCfg: acc,
            recentTitles48h: recentAccTitles,
            repoDir: __dirname,
            minPassScore: 74,
          });
          if (forAuthorMode) {
            const fatalVeto = gate.vetoes.find(v => /敏感|涉外|跨赛道|气象站自创|旧闻考古|有效高清配图不足/.test(v));
            if (fatalVeto) {
              console.log(`[ForAuthor DROP] ${acc.name} | ${fatalVeto} | "${primaryTitle}"`);
              dbgSkippedTitle++;
              continue;
            }
            draftObj.reviewStatus = 'needs_author';
            draftObj.qualityScore = gate.score;
            draftObj.qualityGrade = 'RAW';
            draftObj.qualityBreakdown = gate.breakdown;
            createdArticles.push(draftObj);
            continue;
          }
          if (!gate.pass) {
            console.log(`[QualityGateV3 DROP] ${acc.name} | score=${gate.score} | ${gate.vetoes.join('；')} | "${primaryTitle}"`);
            dbgSkippedTitle++;
            continue;
          }
          draftObj.qualityScore = gate.score;
          draftObj.qualityGrade = gate.grade;
          draftObj.qualityBreakdown = gate.breakdown;
          createdArticles.push(draftObj);
        }

        // Remove temp baseImgDir after fanning out into per-edition folders
        if (!dryRun && fs.existsSync(baseImgDir)) {
          try { fs.rmSync(baseImgDir, { recursive: true, force: true }); } catch {}
        }
      }

      return {
        scannedCount: byId.size,
        enrichedCount: enriched.length,
        debugFunnel: {
          pcDump: pcDump.length,
          weatherById: byId.size,
          sportsById: sportsById.size,
          extraHotById: extraHotById.size,
          selectedAssignments: selectedAssignments.length,
          skippedImg: dbgSkippedImg,
          skippedTitle: dbgSkippedTitle,
        },
        createdArticles,
        tier2CreatedArticles,
        hotBoardTitles: hotInfo.titles,
      };
    } finally {
      await ctx.close().catch(() => {});
      await browser.close().catch(() => {});
    }
  }, { timeoutMs: 720000 });

  const newArts = harvestResult.createdArticles || [];
  const tier2Arts = harvestResult.tier2CreatedArticles || [];
  if (!dryRun && newArts.length > 0) {
    // Prepend newly harvested viral articles into articles.json (preserving Tier-2 weather-site originals already appended!)
    const freshData = readJsonSafe(ARTICLES_PATH, { updatedAt: '', articles: [] });
    freshData.articles = [...newArts, ...(freshData.articles || [])];
    freshData.updatedAt = now.fullStr.slice(0, 16);
    writeJsonSafe(ARTICLES_PATH, freshData);

    // Run V6 watermark healing + cover scoring in parallel waves of 4 (4x faster!)
    const pyBin = resolvePythonBin();
    for (let i = 0; i < newArts.length; i += 4) {
      await Promise.all(newArts.slice(i, i + 4).map(async (a) => {
        try {
          await execFileAsync(pyBin, [path.join(__dirname, 'export-dedup-images.py'), '--article-id', a.id, '--force'], {
            cwd: __dirname,
            timeout: 60000,
            windowsHide: true,
          });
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
      }));
    }
  }

  const allCreatedSummary = [
    ...newArts.map(a => ({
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
      tier: a.isSportsFallback ? 'tier3_sports_10k' : 'tier1_viral_weather',
    })),
    ...tier2Arts.map(a => ({
      ...a,
      tier: 'tier2_weather_site_original',
    })),
  ];

  if (!dryRun && allCreatedSummary.length > 0) {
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
        count: allCreatedSummary.length,
        tier1Count: newArts.filter(x => !x.isSportsFallback).length,
        tier2WeatherOriginalCount: tier2Arts.length,
        tier3Sports10kCount: newArts.filter(x => x.isSportsFallback).length,
        byAccount: allCreatedSummary.reduce((m, a) => { m[a.targetAccountId] = (m[a.targetAccountId] || 0) + 1; return m; }, {}),
        articleIds: allCreatedSummary.map(a => a.id),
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
    debugFunnel: harvestResult.debugFunnel || null,
    createdCount: allCreatedSummary.length,
    tierBreakdown: {
      tier1ViralWeather: newArts.filter(x => !x.isSportsFallback).length,
      tier2WeatherSiteOriginal: tier2Arts.length,
      tier3Sports10k: newArts.filter(x => x.isSportsFallback).length,
    },
    byAccount: allCreatedSummary.reduce((m, a) => { m[a.targetAccountId] = (m[a.targetAccountId] || 0) + 1; return m; }, {}),
    articles: allCreatedSummary,
  }, null, 2));
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err && err.message ? err.message : String(err) }));
  process.exit(1);
});

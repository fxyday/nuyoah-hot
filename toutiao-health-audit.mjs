import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';
import { acquireProfileLock } from './profile-lock.mjs';
import { resolveAccountProxy, resolveAccountViewport } from './proxy-config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'accounts-config.json');
const HEALTH_PATH = path.join(__dirname, 'toutiao-health.json');

function getBeijingNow() {
  const bj = new Date(Date.now() + 8 * 3600 * 1000);
  return bj.toISOString().replace('T', ' ').slice(0, 19);
}

async function auditOneAccount(acc, prevRecord = null) {
  const pDir = path.join(__dirname, acc.profileDir || '.chrome-profile-toutiao');
  if (acc.status !== 'active' || !fs.existsSync(pDir)) {
    return {
      accountId: acc.id,
      name: acc.name,
      auditedAt: getBeijingNow(),
      loginOk: false,
      status: acc.status === 'pending_login' ? 'PENDING_LOGIN' : 'NO_PROFILE',
      authorLevel: '--',
      creditScore: null,
      articleMonetization: false,
      weitoutiaoMonetization: false,
      appreciationUnlocked: false,
      appreciationHint: '待扫码绑定后检测',
      balanceText: '--',
      needsRealNameBanner: false,
      alerts: acc.status === 'pending_login' ? ['尚未扫码绑定独立沙箱'] : ['本地浏览器沙箱目录不存在']
    };
  }

  const lock = await acquireProfileLock(acc.id, 'health-audit', { timeoutMs: 25000 });
  if (!lock.acquired) {
    // Preserve previous ONLINE health record when busy publishing instead of showing false "待扫码"!
    if (prevRecord && prevRecord.loginOk) {
      return {
        ...prevRecord,
        auditedAt: getBeijingNow(),
        status: 'ONLINE',
        loginOk: true,
        busyNote: '当前正在后台自动发文，沿用上次在线体检结果'
      };
    }
    return {
      accountId: acc.id,
      name: acc.name,
      auditedAt: getBeijingNow(),
      loginOk: true,
      status: 'BUSY',
      authorLevel: prevRecord?.authorLevel || '在线发稿中',
      creditScore: prevRecord?.creditScore ?? 100,
      articleMonetization: prevRecord?.articleMonetization ?? true,
      weitoutiaoMonetization: prevRecord?.weitoutiaoMonetization ?? true,
      appreciationUnlocked: prevRecord?.appreciationUnlocked ?? false,
      appreciationHint: prevRecord?.appreciationHint || '发稿占用中，发完自动复检',
      balanceText: prevRecord?.balanceText || '--',
      needsRealNameBanner: !!prevRecord?.needsRealNameBanner,
      alerts: prevRecord?.alerts || []
    };
  }

  let ctx = null;
  try {
    const proxyOpt = resolveAccountProxy(acc);
    const launchOpts = {
      channel: acc.channel || 'chrome',
      headless: true,
      viewport: resolveAccountViewport(acc.id),
      ignoreDefaultArgs: ['--enable-automation'],
      args: ['--disable-blink-features=AutomationControlled']
    };
    if (proxyOpt) launchOpts.proxy = proxyOpt;
    ctx = await chromium.launchPersistentContext(pDir, launchOpts);

    const page = ctx.pages()[0] || await ctx.newPage();
    page.setDefaultTimeout(15000);

    // 1. Check creator home & login & real-name banner (double-check before declaring EXPIRED!)
    await page.goto('https://mp.toutiao.com/profile_v4/index', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(2200);
    if (page.url().includes('/auth/')) {
      await page.waitForTimeout(2500);
      await page.goto('https://mp.toutiao.com/profile_v4/index', { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(2200);
    }
    if (page.url().includes('/auth/')) {
      return {
        accountId: acc.id,
        name: acc.name,
        auditedAt: getBeijingNow(),
        loginOk: false,
        status: 'EXPIRED',
        authorLevel: '--',
        creditScore: null,
        articleMonetization: false,
        weitoutiaoMonetization: false,
        appreciationUnlocked: false,
        appreciationHint: '登录已过期，请点击「扫码重登」',
        balanceText: '--',
        needsRealNameBanner: false,
        alerts: ['登录态已过期，需弹出独立窗口重扫']
      };
    }

    const homeText = await page.evaluate(() => (document.body ? document.body.innerText : '').slice(0, 4000)).catch(() => '');
    const needsRealNameBanner = /请完善账号信息|立即完善/.test(homeText);

    // 2. Navigate to REAL 创作权益 page (creator-growth)
    await page.goto('https://mp.toutiao.com/profile_v4/personal/creator-growth?enter_from=menu', { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(2400);
    const eqText = await page.evaluate(() => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').slice(0, 6000)).catch(() => '');

    const rightsFrozen = /信用分不足61分|已冻结全部权益|当前可享\s*0\s*项权益/.test(eqText);
    const levelNotUnlocked = /发布\s*1\s*篇作品，解锁作者等级/.test(eqText);

    let authorLevel = '新手作者';
    if (levelNotUnlocked) authorLevel = '待解锁新手作者';
    else {
      const lvlM = eqText.match(/(新手作者|成长作者|优质作者|资深作者|金V作者|黄V作者)/);
      if (lvlM) authorLevel = lvlM[1];
    }

    // 3. Check REAL 发文页 whether 「投放广告赚收益」 switch actually exists!
    await page.goto('https://mp.toutiao.com/profile_v4/graphic/publish', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const pubText = await page.evaluate(() => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').slice(0, 5000)).catch(() => '');
    const hasAdSwitch = /投放广告赚收益/.test(pubText);

    const articleMonetization = !rightsFrozen && !levelNotUnlocked && hasAdSwitch;
    const weitoutiaoMonetization = !rightsFrozen && !levelNotUnlocked && /当前可享\s*[5-9]\d*\s*项权益/.test(eqText);

    // Check appreciation unlocked vs remaining days
    const daysM = eqText.match(/再发[^\n]{0,14}?(\d+)\s*天|近30天[^\n]{0,20}?(\d+)\s*天|差\s*(\d+)\s*天/);
    let appreciationUnlocked = !rightsFrozen && !levelNotUnlocked && /成长作者|优质作者|资深作者|金V作者|黄V作者/.test(authorLevel);
    let appreciationHint = rightsFrozen
      ? '信用分≤60分权益已冻结，连续10天不违规涨至70分后可恢复申请'
      : (levelNotUnlocked
          ? '新号待平台解锁作者等级，解锁后开通广告创作收益'
          : (appreciationUnlocked ? '已解锁图文赞赏（前10篇自动尝试挂载，达5次上限自动跳过）' : '新手作者暂未解锁赞赏，但已开通文章广告创作收益'));
    if (!rightsFrozen && !levelNotUnlocked && !appreciationUnlocked && daysM) {
      appreciationHint = `已开通广告收益；升级成长作者后解锁赞赏（${daysM[0].slice(0, 28)}）`;
    }

    // 4. Check REAL 消息中心 for credit-freeze & ALL point-deduction notices (NEVER blindly default to 100!)
    await page.goto('https://mp.toutiao.com/profile_v4/personal/message', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const msgText = await page.evaluate(() => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').slice(0, 6000)).catch(() => '');

    const penaltyNotices = [];
    const seenPenKeys = new Set();
    for (const m of msgText.matchAll(/(\d{2}-\d{2}\s+\d{2}:\d{2})?.{0,80}?(?:被扣|扣除)(\d{1,2})分[^。]{0,80}(?:扣分原因[:：]\s*([^。\s]{2,20}))?/g)) {
      const pts = parseInt(m[2], 10);
      if (!pts || pts > 40) continue;
      const snippet = String(m[0] || '').trim().slice(0, 120);
      const key = `${m[1] || ''}_${pts}_${(m[3] || snippet.slice(0, 24))}`;
      if (seenPenKeys.has(key)) continue;
      seenPenKeys.add(key);
      penaltyNotices.push({ time: m[1] || '', points: pts, reason: m[3] || '', snippet });
    }
    const totalDeducted = penaltyNotices.reduce((s, p) => s + p.points, 0);

    let creditScore = 100;
    const explicitScoreM = eqText.match(/信用分[^\d]{0,10}(\d{2,3})/) || homeText.match(/信用分[^\d]{0,10}(\d{2,3})/);
    if (rightsFrozen || /信用分低于等于60分/.test(msgText)) {
      creditScore = 60;
    } else if (explicitScoreM) {
      creditScore = parseInt(explicitScoreM[1], 10);
    } else if (totalDeducted > 0) {
      creditScore = Math.max(61, 100 - totalDeducted);
    } else if (/本次违规将扣除5分信用分|申诉未通过.{0,20}不符合头条首发条件/.test(msgText)) {
      creditScore = 95;
    }

    let balanceText = '0.00元';
    await page.goto('https://mp.toutiao.com/profile_v4/personal/checkout-center', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1800);
    const wdText = await page.evaluate(() => (document.body ? document.body.innerText : '').slice(0, 3000)).catch(() => '');
    const balM = wdText.match(/可提现[^\d]{0,16}([\d,.]+)\s*元/) || wdText.match(/余额[^\d]{0,16}([\d,.]+)\s*元/);
    if (balM) balanceText = `${balM[1]}元`;

    const alerts = [];
    if (rightsFrozen) alerts.push('信用分≤60分，全部创作分成权益已冻结（当前无广告收益），需连续10天不违规涨至70分恢复');
    if (levelNotUnlocked) alerts.push('新号尚未解锁作者等级，发文页暂未出现「投放广告赚收益」开关');
    if (needsRealNameBanner) alerts.push('顶部提示「请完善账号信息」：不影响发文与累计收益，提现时需实名');
    if (creditScore !== null && creditScore < 100 && !rightsFrozen) {
      const latestPen = penaltyNotices[0];
      const penHint = latestPen ? `最近扣分：${latestPen.time ? latestPen.time + ' ' : ''}-${latestPen.points}分${latestPen.reason ? '（' + latestPen.reason + '）' : ''}` : '有近期扣分记录';
      alerts.push(`账号实测信用分约 ${creditScore} 分（${penHint}，>60分仍可挂广告收益）`);
    }

    return {
      accountId: acc.id,
      name: acc.name,
      auditedAt: getBeijingNow(),
      loginOk: true,
      status: 'ONLINE',
      authorLevel,
      creditScore,
      rightsFrozen,
      hasAdSwitch,
      articleMonetization,
      weitoutiaoMonetization,
      appreciationUnlocked,
      appreciationHint,
      balanceText,
      needsRealNameBanner,
      penaltyNotices: penaltyNotices.slice(0, 5),
      alerts
    };
  } finally {
    if (ctx) await ctx.close().catch(() => {});
    lock.release();
  }
}

async function main() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const targetAcc = process.argv.find(a => a.startsWith('--account='))?.split('=')[1] || null;
  const targets = targetAcc ? cfg.accounts.filter(a => a.id === targetAcc) : cfg.accounts;

  let prevMap = {};
  if (fs.existsSync(HEALTH_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(HEALTH_PATH, 'utf8'));
      for (const item of (prev.accounts || [])) prevMap[item.accountId] = item;
    } catch {}
  }

  const results = await Promise.all(targets.map(acc => auditOneAccount(acc, prevMap[acc.id] || null).catch(err => {
    const prev = prevMap[acc.id];
    if (prev && prev.loginOk) {
      return { ...prev, auditedAt: getBeijingNow(), busyNote: `本次体检波动（${String(err.message || err).slice(0, 80)}），沿用上次在线结果` };
    }
    return {
      accountId: acc.id,
      name: acc.name,
      auditedAt: getBeijingNow(),
      loginOk: false,
      status: 'ERROR',
      alerts: [String(err.message || err).slice(0, 160)]
    };
  })));

  for (const r of results) prevMap[r.accountId] = r;

  const ordered = cfg.accounts.map(a => prevMap[a.id]).filter(Boolean);
  const payload = {
    updatedAt: getBeijingNow(),
    accounts: ordered
  };
  fs.writeFileSync(HEALTH_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(JSON.stringify(payload, null, 2));
}

main().catch(err => {
  console.error('[health-audit] Fatal:', err);
  process.exit(1);
});

import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PROPS_DIR = path.join(__dirname, 'props');
const outDir = path.join(ROOT, 'wechat-videos', '2026-12-26');

const ITEMS = [
  {
    vidId: '2026-12-26_ep06_cold_war_tax',
    coverCfg: {
      sceneId: 'ep06_cold_war_tax',
      seed: 6606,
      archiveNo: '07',
      leftTint: 'rgba(185,32,32,0.48)',
      leftTag: '硬扛冷战',
      leftSub: '比谁先低头谁就输',
      rightTag: '20分暗号',
      rightSub: '并肩灭火不伤真心',
      lawCn: '冷战税',
      lawEn: 'COLD WAR TAX',
      sub1: '吵完架死扛着不说话的那三天',
      sub2: '其实每小时都在给感情扣高利贷',
      propLeft: '/props/prop_obsidian_chess_king.jpg',
      propCenter: '/props/prop_cracked_hourglass.jpg',
      propRight: '/props/prop_warm_lantern_key.jpg',
    },
  },
  {
    vidId: '2026-12-26_ep07_intermittent_sugar',
    coverCfg: {
      sceneId: 'ep07_intermittent_sugar',
      seed: 7707,
      archiveNo: '08',
      leftTint: 'rgba(24,95,170,0.46)',
      leftTag: '100%稳定好',
      leftSub: '反而觉得太理所当然',
      rightTag: '30%随机喂糖',
      rightSub: '让你上瘾戒都戒不掉',
      lawCn: '间歇喂糖',
      lawEn: 'INTERMITTENT REWARD',
      sub1: '冷落你七天，第八天一句「想你了」',
      sub2: '别让一颗偶尔的糖，骗走你整年的清醒',
      propLeft: '/props/prop_crystal_sugar_cube.jpg',
      propCenter: '/props/prop_obsidian_slot_lever.jpg',
      propRight: '/props/prop_gold_pulse_prism.jpg',
    },
  },
];

const mime = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  let fp = null;
  if (u === '/covers.html') fp = path.join(__dirname, 'unified_serious_covers.html');
  else if (u.startsWith('/props/')) fp = path.join(PROPS_DIR, u.slice(7));
  if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
try {
  const cPage = await browser.newPage({ viewport: { width: 1440, height: 1440 }, deviceScaleFactor: 1 });
  await cPage.goto(`http://127.0.0.1:${port}/covers.html`, { waitUntil: 'networkidle' });
  await cPage.waitForFunction(() => window.__UNIFIED_COVER_READY === true);
  for (const item of ITEMS) {
    for (const m of ['3x4', '4x3']) {
      await cPage.evaluate(async ([cfg, mode]) => { await window.renderUnifiedSeriousCover(cfg, mode); }, [item.coverCfg, m]);
      const du = await cPage.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.94));
      const dest = path.join(outDir, `${item.vidId}_cover_${m}.jpg`);
      fs.writeFileSync(dest, Buffer.from(du.slice(du.indexOf(',') + 1), 'base64'));
      console.log('COVER_OK:', dest);
    }
  }
} finally {
  await browser.close();
  srv.close();
}

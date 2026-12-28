/**
 * Runs on ssh.mybi.top (RTX 3090 qwen2.5:7b) to upgrade today's clean unpublished local_v3/old drafts
 * to 95%+ deep originality (ov < 15%, zero typos, natural comment closer, V3.0 A/S grade).
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { rewriteWithOllamaGpu } from './ssh-ollama-rewriter.mjs';

const require = createRequire(import.meta.url);
const { evaluateArticleQualityGate } = require('./toutiao-quality-gate.cjs');

const DIR = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(DIR, 'accounts-config.json'), 'utf8'));
const accMap = new Map((cfg.accounts || []).map(a => [a.id, a]));
const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'articles.json'), 'utf8'));
const arts = doc.articles || [];

const publishedIds = new Set();
for (const a of (cfg.accounts || [])) {
  const lp = a.id === 'acc_yisilu' ? 'publish-ledger.json' : `publish-ledger-${a.id}.json`;
  try {
    if (fs.existsSync(path.join(DIR, lp))) {
      const l = JSON.parse(fs.readFileSync(path.join(DIR, lp), 'utf8'));
      for (const id of (l.publishedAllTime || [])) publishedIds.add(id);
    }
  } catch {}
}

const today = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const yest = new Date(Date.now() + 8 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);

let upgraded = 0;
let rejected = 0;
const usedTitlesByAcc = new Map();

for (const art of arts) {
  if (!art || publishedIds.has(art.id) || art.reviewStatus === 'rejected') continue;
  if (String(art.createdAt || '').slice(0, 10) < yest) continue;
  if (String(art.rewrittenBy || '').startsWith('ollama:')) continue;

  const acc = accMap.get(art.targetAccountId) || null;
  if (!acc || acc.status !== 'active') continue;
  const recentT = usedTitlesByAcc.get(acc.id) || [];

  const gpuRes = await rewriteWithOllamaGpu({
    sourceTitle: art.sourceTitle || (art.titles || [])[0] || '',
    sourceBody: art.body || '',
    vertical: art.vertical || (acc.verticals && acc.verticals[0]) || 'weather',
    province: String(art.category || '').slice(0, 2),
    accountCfg: acc,
    recentTitles48h: recentT,
    repoDir: DIR,
    images: art.images || [],
    sourceReadCount: art.sourceReadCount || 8000,
    fallbackTitles: art.titles || [],
  });

  if (gpuRes && gpuRes.titles?.length && gpuRes.body) {
    art.titles = gpuRes.titles;
    art.body = gpuRes.body;
    art.wordCount = gpuRes.body.replace(/\s+/g, '').length;
    art.paraCount = gpuRes.body.split(/\n+/).filter(Boolean).length;
    art.sourceOverlap = gpuRes.sourceOverlap;
    art.rewrittenBy = `ollama:${gpuRes.model}`;
    art.qualityScore = gpuRes.gate.score;
    art.qualityGrade = gpuRes.gate.grade;
    art.qualityBreakdown = gpuRes.gate.breakdown;
    art.learnedHint = `🚀 RTX3090(${gpuRes.model})深度原创 · V3质检${gpuRes.gate.score}分(${gpuRes.gate.grade}) · 重合${Math.round(gpuRes.sourceOverlap * 100)}%`;
    recentT.push(art.titles[0]);
    usedTitlesByAcc.set(acc.id, recentT);
    upgraded++;
    console.log(`[RTX3090 UPGRADED] ${acc.name} | Q=${art.qualityScore}(${art.qualityGrade}) | ov=${Math.round(art.sourceOverlap * 100)}% | wc=${art.wordCount} | "${art.titles[0]}"`);
  } else {
    // Check if original fails V3 compliance gate (e.g., sensitive foreign-media bait); if so quarantine it!
    const g = evaluateArticleQualityGate(art, { accountCfg: acc, recentTitles48h: recentT, repoDir: DIR, minPassScore: 74 });
    if (!g.pass) {
      art.reviewStatus = 'rejected';
      art.autoQuarantineReason = g.vetoes.join('；') || `质量分不足(${g.score})`;
      rejected++;
      console.log(`[V3 QUARANTINE] ${acc.name} | ${art.autoQuarantineReason} | "${(art.titles || [])[0]}"`);
    }
  }
}

doc.updatedAt = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 16);
fs.writeFileSync(path.join(DIR, 'articles.json'), JSON.stringify(doc, null, 2), 'utf8');
console.log(`DONE upgraded=${upgraded} rejected=${rejected}`);

/**
 * RTX 3090 Ollama Deep Originality Rewriter & High-CTR Viral Title Crafter
 * Activates automatically on SSH GPU worker when OLLAMA_URL (e.g. http://127.0.0.1:11434) is set.
 * Produces 100% fluent, chronological, zero-typo, entity-preserving original Chinese rewrites +
 * 3 high-CTR titles + natural comment-driving closing question.
 */
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const {
  cleanBrokenChineseTypos,
  evaluateArticleQualityGate,
  extractCoreEntities,
} = require('./toutiao-quality-gate.cjs');

const OLLAMA_URL = (process.env.OLLAMA_URL || '').replace(/\/+$/, '');
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:7b';

function cn6grams(str) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa50-9a-zA-Z]/g, '');
  const s = new Set();
  for (let i = 0; i <= clean.length - 6; i++) s.add(clean.slice(i, i + 6));
  return s;
}

function calcOverlap6(a, b) {
  const sa = cn6grams(a);
  const sb = cn6grams(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return Math.round((inter / Math.max(1, sa.size)) * 1000) / 1000;
}

export async function rewriteWithOllamaGpu({
  sourceTitle,
  sourceBody,
  vertical = 'weather',
  province = '',
  accountCfg = null,
  recentTitles48h = [],
  repoDir = process.cwd(),
  images = [],
  sourceReadCount = 10000,
  fallbackTitles = [],
}) {
  if (!OLLAMA_URL) return null;

  const vertNames = {
    weather: '天气实况与出行防冻提醒',
    sports: '体育赛事深度复盘',
    auto: '汽车用车与行业实测观察',
    tech: '消费数码与实用科技体验',
    life_home: '居家生活与民生实用参考',
  };
  const vertLabel = vertNames[vertical] || '垂直生活资讯';
  const entities = extractCoreEntities(sourceTitle).slice(0, 6);
  const avoidSnippets = recentTitles48h.slice(0, 8).join(' / ');

  const prompt = [
    `你是今日头条资深万读专栏作者，专攻「${vertLabel}」赛道。请基于下面的参考素材，进行**100%深度原创重述**（严禁照搬原句、严禁编造素材里没有的城市/温度/比分/数据/人名），并严格输出 JSON（不要任何 markdown 代码块或额外解释）：`,
    ``,
    `【参考原标题】${String(sourceTitle || '').slice(0, 80)}`,
    `【必须保留的核心主体词】${entities.length ? entities.join('、') : (province || '按原标题主实体')}`,
    avoidSnippets ? `【近48小时已发标题（严禁雷同句式与句尾）】${avoidSnippets}` : '',
    `【参考正文】`,
    String(sourceBody || '').slice(0, 1500),
    ``,
    `【硬性写作规则】`,
    `1. titles：输出 3 个风格不同的高点击率今日头条标题，每个严格 17~27 个汉字（含数字标点≤28字），必须保留核心人名/球队/品牌/省市和具体数字，用完整中文逗号分隔且每个分句≥6字，严禁使用"重磅/突发/官宣/震惊/炸裂/这轮冷空气何时才到头/成赛后讨论焦点/引发热议"等标题党或机械套话，严禁涉外政治/敏感词。`,
    `2. paragraphs：输出 4 段自然流畅的深度原创正文，每段 160~210 字，总字数严格控制在 650~850 字之间（绝不可少于 560 字！），严格按时间与因果逻辑顺序行文，用口语化真人口吻重述事实与实用细节，6字连续重合度必须低于 25%，绝不允许出现重复字词（如"白天白天""并并"）或机器人开头套话。`,
    `3. 第 4 段末尾必须自然接一句贴合本篇具体事实的开放式互动提问（带问号？），引导读者在评论区聊聊自己的看法或当地真实体感。`,
    ``,
    `请严格只返回如下 JSON 格式：`,
    `{"titles":["标题1","标题2","标题3"],"paragraphs":["第一段","第二段","第三段","第四段含自然互动提问？"]}`
  ].filter(Boolean).join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const resp = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        format: 'json',
        options: { temperature: 0.65, top_p: 0.9, num_ctx: 4096 },
        messages: [
          { role: 'system', content: '你只输出合法 JSON，不输出任何多余字符。写作风格像真实的人类头条专栏作者，数据100%忠实素材，绝不杜撰，绝不用机器套话。' },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const rawContent = String(data?.message?.content || '').trim();
    if (!rawContent) return null;

    let parsed = null;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      const m = rawContent.match(/\{[\s\S]*\}/);
      if (m) parsed = JSON.parse(m[0]);
    }
    if (!parsed || !Array.isArray(parsed.titles) || !Array.isArray(parsed.paragraphs)) return null;

    const cleanTitles = parsed.titles
      .map(t => cleanBrokenChineseTypos(String(t || '').replace(/[“”"【】]/g, '').replace(/[!！]/g, '，').trim()))
      .filter(t => t.length >= 14 && t.length <= 29);
    const cleanParas = parsed.paragraphs
      .map(p => cleanBrokenChineseTypos(String(p || '').trim()))
      .filter(p => p.length >= 25);
    if (!cleanTitles.length || cleanParas.length < 3) return null;

    const cleanBody = cleanParas.join('\n\n');
    const overlap = calcOverlap6(cleanBody, sourceBody);

    // Combine Ollama titles + fallback titles so we NEVER discard a 99%-original RTX-3090 body over a minor title clause quirk!
    const titlePool = [...new Set([...cleanTitles, ...(Array.isArray(fallbackTitles) ? fallbackTitles : [])])].filter(t => t && t.length >= 14 && t.length <= 29);

    // Pick the highest-scoring title that passes our V3.0 7-dimension hard gate!
    let best = null;
    for (const candidateTitle of titlePool) {
      const probeDraft = {
        titles: [candidateTitle, ...titlePool.filter(x => x !== candidateTitle)].slice(0, 3),
        sourceTitle,
        body: cleanBody,
        vertical,
        sourceReadCount,
        sourceOverlap: overlap,
        images,
      };
      const gate = evaluateArticleQualityGate(probeDraft, {
        accountCfg,
        recentTitles48h,
        repoDir,
        minPassScore: 70,
      });
      if (gate.vetoes.length === 0 && gate.score >= 70 && (!best || gate.score > best.gate.score)) {
        best = {
          titles: probeDraft.titles,
          body: cleanBody,
          sourceOverlap: overlap,
          gate,
          model: OLLAMA_MODEL,
        };
      }
    }
    return best;
  } catch (e) {
    console.warn(`[OllamaGPU] rewrite fallback (${e.name || e.message})`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

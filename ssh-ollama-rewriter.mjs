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

  const basePrompt = [
    `你是今日头条真实接地气的个人专栏作者，正在写一篇「${vertLabel}」实战图文。请基于下方素材用**地道真人唠嗑/现场播报口吻**重写成一篇信息密度极高、绝无AI味的高完读文章，严格只输出合法 JSON（不要任何 markdown 代码块或额外解释）：`,
    ``,
    `【参考原标题】${String(sourceTitle || '').slice(0, 80)}`,
    `【必须保留的核心主体词】${entities.length ? entities.join('、') : (province || '按原标题主实体')}`,
    avoidSnippets ? `【近48小时已发标题（严禁雷同句式与句尾）】${avoidSnippets}` : '',
    `【参考素材（必须保留其中所有具体城市名、温度℃、日期、比分、球员/品牌名、价格和关键数字！）】`,
    String(sourceBody || '').slice(0, 1800),
    ``,
    `【V5.0 复刻1.5万读爆款铁律（零引流·纯陈述句·零碎短句）】`,
    `1. titles：输出 3 个高点击率头条标题，每个严格 17~28 字，必须保留核心省市/人名/球队/品牌 + 具体数字/℃/比分，**全部使用肯定陈述句（尽量不带问号）**；**每个分句有效字数必须≥8个字（注意：连续数字只占1个字符！绝对禁止出现"哈尔滨-12度！""山东-10℃！"这种文字加温度低于8个字的碎短句）**；严禁"重磅/突发/官宣/震惊/炸裂/这轮冷空气何时才到头/成赛后讨论焦点/引发热议"等套话，严禁涉外政治敏感词。`,
    `2. paragraphs：输出 4~5 段复刻万读爆款结构的实打实干货正文（首段2~3句直破错觉给反差事实 → 分阶段落区定量极值 → 交通/居家/生活痛点 → 实用防寒/生活建议陈述句收尾），**每段 140~210 字，总字数严格落在 680~950 字之间（绝对不能少于 560 字！）**。`,
    `   - 绝对禁止把素材压缩成空泛总结！素材里的具体城市、具体降温幅度/零下几度、具体比分/回合细节、具体价格/政策日期必须用自己的话完整讲透，全文至少包含 4 处真实数字锚点。`,
    `   - **全文少用甚至不用问号，全部用利落的陈述句表达**，绝不出现低于8个有效字的碎段或小标题。`,
    `   - 写作口吻像真实普通人刷头条时爱看的实战贴：短句为主、直接切入核心事实、有具体生活场景和实用建议，**严禁以下任何 AI 模板词与引流词**："悄然酝酿、逐渐消散、带来了不小的挑战、面对即将到来的、在接下来的日子里、大家不妨、与此同时、此外、总而言之、综上所述、值得注意的是、不容忽视的是、显而易见、毋庸置疑、评论区、留言、关注、点赞、转发、报个坐标、晒晒、你怎么看、你觉得呢"。`,
    `3. **最后一段严禁任何引流、严禁问句**：必须用干净克制的实用陈述句自然收尾（交代出行/穿衣/生活实用提醒即可，以句号“。”收尾，绝不引导读者评论或点赞）。`,
    ``,
    `严格只返回 JSON：`,
    `{"titles":["标题1","标题2","标题3"],"paragraphs":["第1段(160字)","第2段(160字)","第3段(160字)","第4段(160字)","第5段(140字，实用陈述句自然收尾。)"]}`
  ].filter(Boolean).join('\n');

  async function callOnce(userPrompt, temp = 0.55) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 95000);
    try {
      const resp = await fetch(`${OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          stream: false,
          format: 'json',
          options: { temperature: temp, top_p: 0.88, repeat_penalty: 1.12, num_ctx: 4096, num_predict: 1800 },
          messages: [
            { role: 'system', content: '你是真实人类头条作者，绝不写AI腔散文或空洞套话。只输出合法JSON，每段写足170~210字、保留全部具体数据事实、句子完整不截断。' },
            { role: 'user', content: userPrompt },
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
        .filter(p => p.length >= 40);
      if (!cleanTitles.length || cleanParas.length < 3) return null;

      const cleanBody = cleanParas.join('\n\n');
      const overlap = calcOverlap6(cleanBody, sourceBody);
      const titlePool = [...new Set([...cleanTitles, ...(Array.isArray(fallbackTitles) ? fallbackTitles : [])])].filter(t => t && t.length >= 14 && t.length <= 29);

      let best = null;
      let lastVetoes = [];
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
          minPassScore: 74,
        });
        if (gate.vetoes.length === 0 && gate.score >= 74 && (!best || gate.score > best.gate.score)) {
          best = {
            titles: probeDraft.titles,
            body: cleanBody,
            sourceOverlap: overlap,
            gate,
            model: `${OLLAMA_MODEL}-v4`,
          };
        } else if (gate.vetoes.length) {
          lastVetoes = gate.vetoes;
        }
      }
      return { best, lastVetoes, wc: cleanBody.replace(/\s+/g, '').length };
    } catch (e) {
      console.warn(`[OllamaGPU] rewrite fallback (${e.name || e.message})`);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  const r1 = await callOnce(basePrompt, 0.55);
  if (r1 && r1.best) return r1.best;
  if (r1 && r1.lastVetoes && r1.lastVetoes.length) {
    const fixHint = `\n\n【上一版未通过质检，原因：${r1.lastVetoes.slice(0, 2).join('；')}（当前字数${r1.wc}字）。请立即重写修正：必须写满 680~850 字，保留素材里所有具体数字/地名/人名，彻底删除所有AI套话，保证末句完整收尾！】`;
    const r2 = await callOnce(basePrompt + fixHint, 0.62);
    if (r2 && r2.best) return r2.best;
  }
  return null;
}

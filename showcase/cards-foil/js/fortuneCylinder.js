// ============================================================
// FORTUNE CYLINDER · V11.0 高定寺庙求签筒（单签诚心求取 + 竹签落地仪式）
// 极简静奢：摒弃花哨网格，还原寺庙摇筒落签的郑重感与唯一感
//   - 柔和无边禅意流光微尘画布（暗调静夜鎏金 / 浅调宣纸禅光，离屏自动休眠）
//   - 24 支高审美古风新岁灵签，每次仅随机落出一支专属命定灵签
// ============================================================

export const TEMPLE_FORTUNES = [
  { no: '第一签', grade: '上上签', tag: '顺遂欢喜', poem: '云开见月明，步履皆坦途', text: '新的一岁，所有悬而未决的期盼都会迎刃而解，日子清朗，所行皆如愿。' },
  { no: '第二签', grade: '上上签', tag: '自在如风', poem: '清风拂山岗，自在由我心', text: '不必急着追赶他人的时钟，愿你拥有随时出发的底气，也拥有慢下来看云的松弛。' },
  { no: '第三签', grade: '上上签', tag: '星河照路', poem: '暗夜耕耘处，终有星光来', text: '你曾默默种下的努力与善意，都在暗处悄悄发芽，今年会带着光亮奔你而来。' },
  { no: '第四签', grade: '上上签', tag: '丰盈富足', poem: '岁丰财帛足，安然享清欢', text: '口袋丰盈，精神富足，既有买下热爱之物的从容，也有不被琐事消耗的好运气。' },
  { no: '第五签', grade: '上上签', tag: '温柔偏爱', poem: '自有知音至，岁岁不相负', text: '愿你始终被真诚与善意环抱，无需刻意迎合，本来的样子就值得被好好珍惜。' },
  { no: '第六签', grade: '上上签', tag: '好事发生', poem: '转角逢春信，喜事逐日来', text: '接下来的每一个寻常日子，都藏着不期而遇的小确幸，抬头就能撞见满怀惊喜。' },
  { no: '第七签', grade: '上上签', tag: '赤诚明亮', poem: '历经烟火色，眼底仍有光', text: '历尽千帆依然保有清澈与热忱，永远热泪盈眶，也永远忠于自己热爱的方向。' },
  { no: '第八签', grade: '上上签', tag: '山海皆平', poem: '轻舟过万重，前路宽且明', text: '那些曾以为跨不过去的门槛，回头看不过是轻舟已过的风景，前路广阔明亮。' },
  { no: '第九签', grade: '上上签', tag: '万事胜意', poem: '非止如所愿，更胜意三分', text: '不止是如你所愿，更愿所有结果都比你想象中还要好上三分，常怀欣喜。' },
  { no: '第十签', grade: '上上签', tag: '步履生花', poem: '行处皆春色，步步生芬芳', text: '新的一岁步履轻盈，每一步都算数，每一次尝试都会开出属于你的温柔花朵。' },
  { no: '第十一签', grade: '上上签', tag: '常安常乐', poem: '三餐皆有味，夜夜得安眠', text: '身体轻健无恙，心里装满踏实而明亮的小欢喜，平凡岁月中自有丰厚福气。' },
  { no: '第十二签', grade: '上上签', tag: '心向暖阳', poem: '云上恒晴朗，暖阳照归途', text: '纵使偶有阴雨，云层之上永远有晴空为你留白，转角就能遇见扑面而来的暖光。' },
  { no: '第十三签', grade: '上上签', tag: '所念皆归', poem: '山海虽万里，所念终有回', text: '心里念念不忘的人与事，都在穿过山海向你靠近，所有久别都会迎来温柔回响。' },
  { no: '第十四签', grade: '上上签', tag: '松弛有度', poem: '忙时见光芒，闲处听松风', text: '不内耗、不焦虑，把每一天都过成自己喜欢的节奏，从容自在，心生欢喜。' },
  { no: '第十五签', grade: '上上签', tag: '烟火可亲', poem: '晨风伴茶香，落日照归人', text: '清晨有微风与暖阳，傍晚有落日与好朋友，把平淡日子过出温柔发光的质感。' },
  { no: '第十六签', grade: '上上签', tag: '向光而行', poem: '长风托勇者，天地任驰骋', text: '放心去尝试心里跃跃欲试的新方向吧，风会托举勇敢的人，世界正为你让路。' },
  { no: '第十七签', grade: '上上签', tag: '眉眼带笑', poem: '愁绪轻如羽，欢喜长相随', text: '愿今年让你发自内心笑出声的瞬间特别多，烦恼轻如鸿毛，快乐具体而绵长。' },
  { no: '第十八签', grade: '上上签', tag: '长风破浪', poem: '蓄势迎破晓，一跃摘星辰', text: '蓄力已久的心愿即将迎来破局时刻，乘风而起，去摘那颗你仰望很久的星。' },
  { no: '第十九签', grade: '上上签', tag: '如愿以偿', poem: '心愿已签收，佳音在路上', text: '默默许下的心愿已被时光妥帖珍藏，请静候佳音，好消息正在赶来的路上。' },
  { no: '第二十签', grade: '上上签', tag: '岁月从容', poem: '不问流年数，笃定自有光', text: '不被数字定义年龄，新的一岁更笃定、更通透，自带让人安心的从容气场。' },
  { no: '第二十一签', grade: '上上签', tag: '灵感丰沛', poem: '妙思落纸间，才华逢良机', text: '脑海里闪过的每一个奇思妙想，都能落地成耀眼的成果，才华与机遇双向奔赴。' },
  { no: '第二十二签', grade: '上上签', tag: '清风朗月', poem: '良友皆同频，所遇尽温柔', text: '远离喧嚣与琐碎，身边皆是同频相惜的良友，所遇皆温柔，所见皆清欢。' },
  { no: '第二十三签', grade: '上上签', tag: '岁岁皆甜', poem: '回甘满新岁，甜度正当时', text: '生活偶尔微苦也没关系，接下来的好运会加倍回甘，让你这一整年甜度满分。' },
  { no: '第二十四签', grade: '上上签', tag: '光耀新程', poem: '过往皆序章，新页正滚烫', text: '从今天起翻开崭新而滚烫的一页，愿你尽兴、闪耀、无拘无束、前程似锦。' }
];

export function pickRandomTempleFortune() {
  const rnd = typeof crypto !== 'undefined' && crypto.getRandomValues
    ? crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random() * 1e9);
  return TEMPLE_FORTUNES[rnd % TEMPLE_FORTUNES.length];
}

function hexToRgb(hex) {
  const m = String(hex || '#E4BF76').replace('#', '');
  const n = parseInt(m.length === 3 ? m.split('').map(c => c + c).join('') : m, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Serene Zen Ambient Light Canvas behind the Fortune Cylinder (incense gold dust + subtle halo)
export function mountZenAmbient(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 400, H = 760, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let theme = opts.theme || { isDark: true, bgTop: '#161311', bgBottom: '#090808', accent: '#E4BF76' };
  let paused = false;
  let rafId = 0;
  let elapsed = 0;
  let lastNow = performance.now();
  let pulseBoost = 0;

  const motes = Array.from({ length: 68 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + (i % 4) * 0.55,
    vy: 0.010 + Math.random() * 0.018,
    vx: (Math.random() - 0.5) * 0.008,
    ph: Math.random() * Math.PI * 2
  }));

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(260, rect.width || window.innerWidth);
    H = Math.max(420, rect.height || window.innerHeight);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  function frame() {
    rafId = requestAnimationFrame(frame);
    const now = performance.now();
    if (paused) { lastNow = now; return; }
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;
    pulseBoost = Math.max(0, pulseBoost - dt * 0.65);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [ar, ag, ab] = hexToRgb(theme.accent);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle sacred warm glow behind the cylinder
    const rAura = Math.min(W, H) * (0.48 + pulseBoost * 0.14);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.44, 10, W * 0.5, H * 0.44, rAura);
    g.addColorStop(0, `rgba(${ar},${ag},${ab},${(theme.isDark ? 0.19 : 0.11) + pulseBoost * 0.14})`);
    g.addColorStop(0.55, `rgba(${ar},${ag},${ab},${theme.isDark ? 0.05 : 0.03})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    for (const m of motes) {
      m.y -= m.vy * dt;
      m.x = (m.x + m.vx * dt + 1) % 1;
      if (m.y < 0.02) { m.y = 0.98; m.x = Math.random(); }
      const tw = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(elapsed * 1.5 + m.ph));
      ctx.fillStyle = theme.isDark
        ? `rgba(255, 240, 206, ${tw * 0.34})`
        : `rgba(${ar},${ag},${ab},${tw * 0.24})`;
      ctx.beginPath();
      ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  frame();

  return {
    setTheme(t) { theme = t; },
    pulse() { pulseBoost = 1; },
    setPaused(v) { paused = Boolean(v); if (!paused) lastNow = performance.now(); },
    destroy() { cancelAnimationFrame(rafId); ro.disconnect(); }
  };
}

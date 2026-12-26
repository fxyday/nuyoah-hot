// ============================================================
// WISHING POOL · V10.9 碎金涟漪许愿池 × 24 款高定随机心愿祝福签 (Page 5)
// 取代旧星座连线！带来真正温暖、有希望感与交互乐趣的「投币许愿 + 随机抽签」体验：
//   - 无边界静水光影画布：暗调星夜碎金湖 / 浅调晨雾琉璃池，全 8 色自适应
//   - 真实椭圆透视多重光学水波涟漪 + 池底希望暖光随投币逐层点亮 + 金色微光气泡
//   - 24 支高审美、零土味的新岁祝福心愿签，洗牌随机抽取不重复
//   - 离屏自动休眠（setPaused），零性能负担
// ============================================================

export const WISH_FORTUNES = [
  { tag: '顺遂欢喜', badge: '希望签 · 上上', text: '新的一岁，所有悬而未决的期盼都会迎刃而解，日子清朗，所行皆坦途。' },
  { tag: '自在如风', badge: '自由签 · 上上', text: '不必急着追赶他人的时钟，愿你拥有随时出发的底气，也拥有慢下来看云的松弛。' },
  { tag: '星河照路', badge: '前程签 · 上上', text: '你曾默默种下的努力与善意，都在暗处悄悄发芽，今年会带着光亮奔你而来。' },
  { tag: '丰盈富足', badge: '财运签 · 上上', text: '口袋丰盈，精神富足，既有买下热爱之物的从容，也有不被琐事消耗的好运气。' },
  { tag: '温柔偏爱', badge: '偏爱签 · 上上', text: '愿你始终被真诚与善意环抱，无需刻意迎合，本来的样子就值得被好好珍惜。' },
  { tag: '好事发生', badge: '惊喜签 · 上上', text: '接下来的每一个寻常日子，都藏着不期而遇的小确幸，抬头就能撞见满怀惊喜。' },
  { tag: '赤诚明亮', badge: '初心签 · 上上', text: '历经人间烟火，眼底依然有清澈的光，永远热泪盈眶，也永远忠于自己的热爱。' },
  { tag: '山海皆平', badge: '无畏签 · 上上', text: '那些曾以为跨不过去的门槛，回头看不过是轻舟已过的风景，前路广阔且明亮。' },
  { tag: '万事胜意', badge: '顺心签 · 上上', text: '不止是如你所愿，更愿所有结果都比你想象中还要好上三分，常怀欣喜。' },
  { tag: '步履生花', badge: '成长签 · 上上', text: '新的一岁步履轻盈，每一步都算数，每一次尝试都会开出属于你的温柔花朵。' },
  { tag: '常安常乐', badge: '安康签 · 上上', text: '三餐有味，夜夜好眠，身体轻健无恙，心里装满踏实而明亮的小欢喜。' },
  { tag: '心向暖阳', badge: '希望签 · 上上', text: '纵使偶有阴雨，云层之上永远有晴空为你留白，转角就能遇见扑面而来的暖光。' },
  { tag: '所念皆归', badge: '重逢签 · 上上', text: '心里念念不忘的人与事，都在穿过山海向你靠近，所有久别都会迎来温柔回响。' },
  { tag: '松弛有度', badge: '平衡签 · 上上', text: '忙时有光芒，闲时有清风，不内耗、不焦虑，把每一天都过成自己喜欢的节奏。' },
  { tag: '烟火可亲', badge: '生活签 · 上上', text: '清晨有微风与咖啡香，傍晚有落日与好朋友，把平淡日子过出温柔发光的质感。' },
  { tag: '向光而行', badge: '勇气签 · 上上', text: '放心去尝试心里跃跃欲试的新方向吧，风会托举勇敢的人，世界正为你让路。' },
  { tag: '眉眼带笑', badge: '欢愉签 · 上上', text: '愿今年让你发自内心笑出声的瞬间特别多，烦恼轻如鸿毛，快乐具体而绵长。' },
  { tag: '长风破浪', badge: '突破签 · 上上', text: '蓄力已久的心愿即将迎来破局时刻，乘风而起，去摘那颗你仰望很久的星。' },
  { tag: '如愿以偿', badge: '圆梦签 · 上上', text: '许下的秘密愿望已被时间妥帖签收，请静候佳音，好消息正在赶来的路上。' },
  { tag: '岁月从容', badge: '静好签 · 上上', text: '不被数字定义年龄，新的一岁更笃定、更通透，自带让人安心的从容气场。' },
  { tag: '灵感丰沛', badge: '创意签 · 上上', text: '脑海里闪过的每一个奇思妙想，都能落地成耀眼的成果，才华与机遇双向奔赴。' },
  { tag: '清风朗月', badge: '舒心签 · 上上', text: '远离喧嚣与琐碎，身边皆是同频相惜的良友，所遇皆温柔，所见皆清欢。' },
  { tag: '岁岁皆甜', badge: '甜蜜签 · 上上', text: '生活偶尔微苦也没关系，接下来的好运会加倍回甘，让你这一整年甜度满分。' },
  { tag: '光耀新程', badge: '启程签 · 上上', text: '过往皆为序章，从今天起翻开崭新而滚烫的一页，愿你尽兴、闪耀、无拘无束。' }
];

export function createFortuneDeck() {
  let bag = [];
  const refill = () => {
    bag = WISH_FORTUNES.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  };
  refill();
  return {
    draw() {
      if (!bag.length) refill();
      return WISH_FORTUNES[bag.pop()];
    }
  };
}

function hexToRgb(hex) {
  const m = String(hex || '#E4BF76').replace('#', '');
  const n = parseInt(m.length === 3 ? m.split('').map(c => c + c).join('') : m, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mountWishingPool(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 400, H = 760, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let theme = opts.theme || {
    isDark: true, bgTop: '#161311', bgBottom: '#090808',
    accent: '#E4BF76', nebulaA: '#64487C', nebulaB: '#B88449'
  };

  let paused = false;
  let rafId = 0;
  let elapsed = 0;
  let lastNow = performance.now();
  let hopeLevel = 0.16;
  let targetHope = 0.16;

  // Ambient drifting water shimmer particles (soft bokeh reflections on surface)
  const motes = Array.from({ length: 120 }, (_, i) => ({
    x: Math.random(),
    y: 0.14 + Math.random() * 0.84,
    r: 0.7 + (i % 4) * 0.58,
    speed: 0.008 + Math.random() * 0.016,
    ph: Math.random() * Math.PI * 2,
    wobble: 0.004 + Math.random() * 0.01
  }));

  // Optical elliptical perspective water ripples
  const ripples = [];
  // Rising luminous gold micro-bubbles after splash
  const sparks = [];

  function spawnRipple(nx, ny, strength = 1.0) {
    const rings = strength > 0.9 ? 3 : 2;
    for (let i = 0; i < rings; i++) {
      ripples.push({
        x: nx, y: ny,
        r: 4 + i * 10,
        maxR: (125 + i * 54) * strength,
        speed: (78 - i * 10) * (0.85 + strength * 0.25),
        alpha: (0.68 - i * 0.14) * Math.min(1, strength),
        lw: Math.max(0.8, 2.0 - i * 0.45),
        delay: i * 0.14
      });
    }
    const burst = Math.round(16 * strength);
    for (let i = 0; i < burst; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 22 + Math.random() * 72 * strength;
      sparks.push({
        x: nx * W, y: ny * H,
        vx: Math.cos(a) * spd,
        vy: -24 - Math.random() * 68 * strength,
        r: 1.0 + Math.random() * 2.1,
        life: 0.85 + Math.random() * 0.75,
        age: 0
      });
    }
  }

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

  // Interactive gentle fingertip water ripples on tap/drag!
  let lastMoveRipple = 0;
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    spawnRipple((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 0.75);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const now = performance.now();
    if (now - lastMoveRipple < 110) return;
    lastMoveRipple = now;
    const r = canvas.getBoundingClientRect();
    spawnRipple((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 0.45);
  });

  // Gentle ambient droplet ripple every few seconds so water feels alive
  let nextAmbientT = 1.6;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    const now = performance.now();
    if (paused) { lastNow = now; return; }
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    hopeLevel += (targetHope - hopeLevel) * Math.min(1, dt * 2.4);

    if (elapsed >= nextAmbientT) {
      nextAmbientT = elapsed + 2.8 + Math.random() * 2.2;
      spawnRipple(0.24 + Math.random() * 0.52, 0.30 + Math.random() * 0.34, 0.55);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [ar, ag, ab] = hexToRgb(theme.accent);
    const [nr, ng, nb] = hexToRgb(theme.nebulaA || '#64487C');

    // 1. Boundless seamless background gradient (water melts into page edges with ZERO border!)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Submerged Pool Hope Luminance (brightens warmly with every coin & fortune drawn!)
    const poolCx = W * 0.5;
    const poolCy = H * 0.37;
    const breath = 0.92 + 0.08 * Math.sin(elapsed * 1.4);
    const auraR = Math.min(W, H) * (0.52 + hopeLevel * 0.24) * breath;
    const g1 = ctx.createRadialGradient(poolCx, poolCy, 8, poolCx, poolCy, auraR);
    g1.addColorStop(0, `rgba(${ar},${ag},${ab},${(theme.isDark ? 0.26 : 0.16) * (0.55 + hopeLevel * 0.9)})`);
    g1.addColorStop(0.42, `rgba(${nr},${ng},${nb},${(theme.isDark ? 0.14 : 0.07) * (0.6 + hopeLevel * 0.5)})`);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // 3. Soft shimmering horizontal liquid-silk water bands
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const ly = H * (0.22 + i * 0.11) + Math.sin(elapsed * 0.7 + i * 1.4) * 6;
      const lw = W * (0.48 + 0.16 * Math.sin(elapsed * 0.5 + i));
      const lg = ctx.createLinearGradient(poolCx - lw / 2, ly, poolCx + lw / 2, ly);
      lg.addColorStop(0, 'rgba(0,0,0,0)');
      lg.addColorStop(0.5, `rgba(${ar},${ag},${ab},${theme.isDark ? 0.075 : 0.06})`);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(poolCx - lw / 2, ly);
      ctx.quadraticCurveTo(poolCx, ly + Math.sin(elapsed * 1.1 + i) * 5, poolCx + lw / 2, ly);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Drifting golden water reflections & underwater bokeh dust
    for (const m of motes) {
      m.y -= m.speed * dt;
      if (m.y < 0.08) { m.y = 0.96; m.x = Math.random(); }
      const px = (m.x + Math.sin(elapsed * 0.9 + m.ph) * m.wobble) * W;
      const py = m.y * H;
      const tw = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(elapsed * 1.8 + m.ph));
      ctx.fillStyle = theme.isDark
        ? `rgba(255, 240, 206, ${tw * (0.28 + hopeLevel * 0.25)})`
        : `rgba(${ar},${ag},${ab},${tw * (0.24 + hopeLevel * 0.18)})`;
      ctx.beginPath();
      ctx.arc(px, py, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Perspective Elliptical Optical Water Ripples (elliptical Y = 0.44x for realistic 3D water surface angle!)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (rp.delay > 0) { rp.delay -= dt; continue; }
      rp.r += rp.speed * dt;
      const prog = rp.r / rp.maxR;
      if (prog >= 1) { ripples.splice(i, 1); continue; }
      const fade = Math.pow(1 - prog, 1.55) * rp.alpha;
      const rx = rp.r;
      const ry = rp.r * 0.44;
      const cx = rp.x * W;
      const cy = rp.y * H;

      ctx.save();
      ctx.strokeStyle = `rgba(${ar},${ag},${ab},${fade * (theme.isDark ? 0.92 : 0.72)})`;
      ctx.lineWidth = rp.lw * (1 - prog * 0.5);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Delicate bright specular crescent along top-front edge of ripple
      ctx.strokeStyle = theme.isDark
        ? `rgba(255, 248, 226, ${fade * 0.45})`
        : `rgba(255, 255, 255, ${fade * 0.55})`;
      ctx.lineWidth = rp.lw * 0.7;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Rising Golden Splash Sparks / Hope Bubbles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy += 38 * dt; // soft buoyancy / gravity arc
      const a = Math.sin((1 - sp.age / sp.life) * Math.PI * 0.5);
      ctx.fillStyle = theme.isDark
        ? `rgba(255, 232, 168, ${a * 0.85})`
        : `rgba(${ar},${ag},${ab},${a * 0.70})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  renderFrame();

  return {
    setTheme(t) { theme = t; },
    splashAtCenter(boost = 0.22) {
      targetHope = Math.min(1, targetHope + boost);
      spawnRipple(0.5, 0.37, 1.35);
    },
    rippleSubtle() {
      targetHope = Math.min(1, targetHope + 0.12);
      spawnRipple(0.32 + Math.random() * 0.36, 0.34 + Math.random() * 0.14, 0.92);
    },
    setPaused(v) {
      paused = Boolean(v);
      if (!paused) lastNow = performance.now();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    }
  };
}

// ============================================================
// OUR ARCHIVE · 纯净单文件交付打包器 (3D 空间粒子变幻升级版 · 100% 离线微信秒开)
// 店主接 1v1 高定代做单（¥59~¥168）或买家自助完成定制后，一键打包为单个 .html 永久交付！
// 内含：
//   - 全屏真 3D 透视粒子星阵随滚动自动变幻（星环 → 时光螺旋 → 玫瑰花冠 → 星象仪 → 立体星心）
//   - 点击/滑屏流光星尘拖尾 + 3D 立体烟花爆发 + 专属密码门锁
//   - 3D 景深视差翻转拍立得墙（带全息反光扫光）+ 3D 滚动浮现时光轴
//   - 3D 火漆拆封打字机情书 + 3D 翻转秘密盲盒纸条 + 吹蜡烛/调皮闪躲终极烟花
// ============================================================

import { MEMORY_THEMES } from './memoryConfig.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildStandaloneMemoryHtml(state) {
  const th = MEMORY_THEMES[state.themeId] || MEMORY_THEMES.cream;
  const isDark = state.themeId === 'midnight';
  const safeData = {
    archiveNo: state.archiveNo || 'ARC-2026-0520',
    sceneTag: state.sceneTag || 'OUR MEMORY ARCHIVE',
    toName: state.toName || '最珍贵的你',
    fromName: state.fromName || '一直都在的我',
    heroTitle: state.heroTitle || '致最特别的你',
    heroSubtitle: state.heroSubtitle || '',
    startDate: state.startDate || '2024-05-20',
    timerPrefix: state.timerPrefix || '我们已经一起走过',
    nextEventName: state.nextEventName || '下一个纪念日',
    nextEventDate: state.nextEventDate || '2027-05-20',
    lockEnabled: !!state.lockEnabled,
    lockCode: String(state.lockCode || '0520').trim(),
    lockHint: state.lockHint || '输入我们的专属暗号开启回忆馆',
    songId: state.songId || 'birthday',
    songTitle: state.songTitle || '温柔八音盒旋律',
    customAudioUrl: state.customAudioUrl || '',
    endingMode: state.endingMode || 'candle',
    endingQuestion: state.endingQuestion || '未来也要一直并肩走下去，好吗？',
    endingYesText: state.endingYesText || '当然啦，拉钩！',
    endingNoText: state.endingNoText || '拒绝长大',
    letterTitle: state.letterTitle || '写给你的信',
    letterBody: state.letterBody || '',
    isDark,
    polaroids: (state.polaroids || []).map(p => ({
      date: p.date || '',
      place: p.place || '',
      caption: p.caption || '',
      backNote: p.backNote || '',
      photo: p.photo || ''
    })),
    timeline: (state.timeline || []).map(t => ({
      date: t.date || '',
      title: t.title || '',
      desc: t.desc || ''
    })),
    secrets: (state.secrets || []).map(s => ({
      label: s.label || '',
      text: s.text || ''
    }))
  };

  const jsonStr = JSON.stringify(safeData).replace(/<\/script/gi, '<\\/script');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
<title>${esc(safeData.heroTitle)} · 专属双人电子回忆馆</title>
<style>
  :root{
    --bg:${th.bg};--surface:${th.surface};--soft:${th.soft};--line:${th.line};
    --ink:${th.ink};--muted:${th.muted};--accent:${th.accent};--asoft:${th.accentSoft};
    --glass:${isDark ? 'rgba(22,33,54,0.72)' : 'rgba(255,255,255,0.78)'};
    --glass-edge:${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.92)'};
  }
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;background:var(--bg);color:var(--ink);min-height:100vh;line-height:1.68;overflow-x:hidden}
  .serif{font-family:Georgia,"Songti SC","PingFang SC",serif;font-weight:700}
  .hidden{display:none!important}

  /* 全屏 3D 空间动态粒子与形态变幻画布 */
  #bg3dCanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0}
  #fxCanvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:55}

  /* 密码门锁开场（3D 悬浮毛玻璃） */
  .lock-screen{position:fixed;inset:0;z-index:90;background:${isDark ? 'rgba(14,22,38,0.82)' : 'rgba(250,247,242,0.82)'};backdrop-filter:blur(16px);display:flex;align-items:center;justify-content:center;padding:24px;transition:opacity .65s ease,transform .65s ease}
  .lock-screen.out{opacity:0;transform:scale(1.06);pointer-events:none}
  .lock-card{width:100%;max-width:390px;background:var(--glass);backdrop-filter:blur(22px);border:1px solid var(--line);border-radius:28px;padding:34px 24px;text-align:center;box-shadow:0 28px 70px rgba(45,35,25,.16),inset 0 1px 0 var(--glass-edge);animation:cardBreath 6s ease-in-out infinite}
  @keyframes cardBreath{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  .lock-kicker{font-family:Georgia,serif;font-size:11px;letter-spacing:2.4px;color:var(--accent);font-weight:700;margin-bottom:10px}
  .lock-card h2{font-size:24px;margin-bottom:8px}
  .lock-card p{font-size:13px;color:var(--muted);margin-bottom:20px}
  .lock-input{width:100%;padding:13px 16px;border:1.5px solid var(--line);border-radius:14px;background:var(--soft);color:var(--ink);font-size:18px;font-weight:700;text-align:center;letter-spacing:4px;outline:none;margin-bottom:12px}
  .lock-input:focus{border-color:var(--accent);box-shadow:0 0 0 4px var(--asoft)}
  .lock-err{font-size:12.5px;color:#C2544D;min-height:18px;margin-bottom:8px}
  .btn-main{width:100%;border:none;background:var(--ink);color:var(--bg);padding:13px 20px;border-radius:14px;font-size:15px;font-weight:700;cursor:pointer;position:relative;overflow:hidden}

  /* 浮动黑胶唱片音乐胶囊 + 左下角 3D 星阵变幻胶囊 */
  .vinyl-bar{position:fixed;top:14px;right:14px;z-index:45;display:flex;align-items:center;gap:9px;background:var(--glass);backdrop-filter:blur(14px);border:1px solid var(--line);padding:6px 13px 6px 7px;border-radius:999px;box-shadow:0 12px 30px rgba(40,30,20,.12);cursor:pointer;max-width:74vw}
  .vinyl-disc{width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,#fff 0 4px,var(--accent) 4px 8px,#2a2420 8px 14px);flex-shrink:0;box-shadow:0 0 12px var(--asoft)}
  .vinyl-bar.playing .vinyl-disc{animation:spin 4.2s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .vinyl-text{font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

  .morph-chip{position:fixed;left:12px;bottom:12px;z-index:45;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--glass);backdrop-filter:blur(14px);color:var(--accent);font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 8px 22px rgba(40,30,20,.10)}
  .morph-dot{width:7px;height:7px;border-radius:50%;background:var(--accent);animation:mpulse 2s infinite}
  @keyframes mpulse{0%{box-shadow:0 0 0 0 var(--asoft)}70%{box-shadow:0 0 0 8px transparent}100%{box-shadow:0 0 0 0 transparent}}

  /* 主体内容流：3D 视差景深浮现 */
  .page{max-width:540px;margin:0 auto;padding:64px 18px 90px;position:relative;z-index:2;perspective:1200px}
  .hero{text-align:center;padding:24px 8px 34px;transform-style:preserve-3d}
  .hero-halo{width:76px;height:76px;margin:0 auto 16px;border-radius:50%;border:1.2px solid var(--accent);background:var(--glass);display:flex;align-items:center;justify-content:center;position:relative;box-shadow:0 12px 32px var(--asoft);animation:cardBreath 5.2s ease-in-out infinite}
  .hero-halo::before{content:"";position:absolute;inset:-8px;border-radius:50%;border:1px dashed var(--accent);opacity:.48;animation:spin 18s linear infinite}
  .hero-halo span{font-family:Georgia,serif;font-style:italic;font-size:26px;font-weight:700;color:var(--accent)}
  .tag-pill{display:inline-block;font-family:Georgia,serif;font-size:11px;letter-spacing:2.2px;color:var(--accent);background:var(--asoft);border:1px solid var(--line);padding:5px 14px;border-radius:999px;font-weight:700;margin-bottom:14px;backdrop-filter:blur(8px)}
  .hero h1{font-size:31px;line-height:1.32;margin-bottom:12px;text-shadow:0 4px 20px var(--asoft)}
  .hero p{font-size:14px;color:var(--muted);max-width:400px;margin:0 auto 22px}

  .card-sec{
    background:var(--glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
    border:1px solid var(--line);border-radius:24px;padding:24px 20px;margin-bottom:22px;
    box-shadow:0 18px 46px rgba(60,45,30,.08),inset 0 1px 0 var(--glass-edge);
    transform:perspective(1100px) translateY(28px) rotateX(6deg) scale(0.97);opacity:0;
    transition:transform .78s cubic-bezier(.22,1,.36,1),opacity .72s ease,box-shadow .3s ease;
    transform-style:preserve-3d;
  }
  .card-sec.in-view{transform:perspective(1100px) translateY(0) rotateX(0deg) scale(1);opacity:1}
  .sec-kicker{font-family:Georgia,serif;font-size:11px;letter-spacing:2px;color:var(--accent);font-weight:700;margin-bottom:4px}
  .sec-title{font-size:20px;margin-bottom:14px}

  /* 实时计时器 */
  .timer-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
  .t-box{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:12px 6px;text-align:center;box-shadow:inset 0 1px 0 var(--glass-edge);transition:transform .28s ease}
  .t-box:hover{transform:translateY(-3px) scale(1.03)}
  .t-box strong{display:block;font-family:Georgia,monospace;font-size:23px;color:var(--accent)}
  .t-box span{font-size:11px;color:var(--muted)}
  .next-pill{font-size:12.5px;color:var(--muted);text-align:center;background:var(--asoft);border:1px solid var(--line);padding:8px 12px;border-radius:12px}

  /* 3D 翻转拍立得照片墙（带 3D 悬浮视差与全息流光） */
  .polaroid-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .pol-wrap{perspective:1100px;cursor:pointer;transition:transform .35s cubic-bezier(.22,1,.36,1)}
  .pol-wrap:hover{z-index:4}
  .pol-inner{position:relative;width:100%;aspect-ratio:3/3.95;transition:transform .72s cubic-bezier(.22,.82,.32,1);transform-style:preserve-3d}
  .pol-wrap.flipped .pol-inner{transform:rotateY(180deg)}
  .pol-face{position:absolute;inset:0;backface-visibility:hidden;background:#fff;border:1px solid var(--line);border-radius:11px;padding:9px 9px 12px;box-shadow:0 16px 34px rgba(45,35,25,.14);display:flex;flex-direction:column;overflow:hidden}
  .pol-face::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,0) 20%,rgba(255,250,238,.45) 50%,rgba(255,255,255,0) 80%);opacity:0;transition:opacity .35s ease}
  .pol-wrap:hover .pol-face::after{opacity:1}
  .pol-tape{position:absolute;top:-5px;left:50%;transform:translateX(-50%) rotate(-3deg);width:54px;height:15px;background:rgba(218,195,160,.66);border-radius:2px;z-index:2}
  .pol-img{width:100%;aspect-ratio:1/1;border-radius:5px;overflow:hidden;background:var(--soft)}
  .pol-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}
  .pol-wrap:hover .pol-img img{transform:scale(1.04)}
  .pol-cap{margin-top:8px;font-size:12.5px;font-weight:700;color:#2D2621;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pol-meta{font-size:10.5px;color:#8A7E73;text-align:center;font-family:Georgia,monospace}
  .pol-back{transform:rotateY(180deg);background:#FCF8F1;color:#2D2621;padding:16px 13px;justify-content:center;text-align:center}
  .pol-back small{font-size:10.5px;color:#B38D5B;font-family:Georgia,monospace;margin-bottom:8px;display:block}
  .pol-back p{font-size:12.5px;line-height:1.65;color:#4B4038}

  /* 时光轴 */
  .tl-list{position:relative;padding-left:22px;display:flex;flex-direction:column;gap:16px}
  .tl-list::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:linear-gradient(180deg,var(--accent),var(--line))}
  .tl-item{position:relative;background:var(--soft);border:1px solid var(--line);border-radius:15px;padding:13px 15px;transition:transform .3s ease,border-color .3s ease}
  .tl-item:hover{transform:translateX(4px);border-color:var(--accent)}
  .tl-item::before{content:"";position:absolute;left:-21px;top:16px;width:12px;height:12px;border-radius:50%;background:var(--accent);border:2px solid var(--surface);box-shadow:0 0 12px var(--asoft)}
  .tl-date{font-family:Georgia,monospace;font-size:12px;font-weight:700;color:var(--accent)}
  .tl-item h4{font-size:15px;margin:2px 0 4px}
  .tl-item p{font-size:13px;color:var(--muted)}

  /* 3D 火漆信封长信 */
  .env-box{position:relative;background:var(--soft);border:1px solid var(--line);border-radius:18px;padding:32px 18px 26px;text-align:center;cursor:pointer;overflow:hidden;transition:transform .35s ease,box-shadow .35s ease}
  .env-box::before{content:"";position:absolute;top:0;left:0;right:0;height:54%;background:linear-gradient(180deg,rgba(196,158,102,.14),transparent);clip-path:polygon(0 0,50% 68%,100% 0);pointer-events:none}
  .env-box:hover{transform:translateY(-3px) scale(1.01);box-shadow:0 16px 36px rgba(130,96,52,.14)}
  .wax-btn{width:66px;height:66px;margin:0 auto 12px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#F1D9B2,var(--accent) 68%,#7A5B32);color:#fff;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-style:italic;font-size:19px;font-weight:700;box-shadow:0 12px 28px rgba(130,96,52,.36);position:relative;z-index:2;animation:cardBreath 4s ease-in-out infinite}
  .letter-paper{background:var(--soft);border:1px solid var(--line);border-radius:18px;padding:22px 18px;animation:letterUnfold .65s cubic-bezier(.22,1,.36,1)}
  @keyframes letterUnfold{from{opacity:0;transform:perspective(900px) rotateX(-16deg) translateY(14px)}to{opacity:1;transform:none}}
  .letter-body{font-size:14px;white-space:pre-wrap;line-height:1.88;min-height:110px}
  .letter-sign{text-align:right;margin-top:14px;font-family:Georgia,"PingFang SC",serif;font-style:italic;color:var(--accent);font-weight:700}

  /* 3D 翻转秘密纸条盲盒 */
  .secret-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .secret-tile{perspective:900px;cursor:pointer;min-height:102px}
  .secret-inner{position:relative;width:100%;height:100%;min-height:102px;transform-style:preserve-3d;transition:transform .68s cubic-bezier(.22,.82,.32,1)}
  .secret-tile.opened .secret-inner{transform:rotateY(180deg)}
  .secret-face{position:absolute;inset:0;backface-visibility:hidden;border-radius:15px;padding:13px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .secret-front{background:var(--soft);border:1px dashed var(--accent)}
  .secret-back{transform:rotateY(180deg);background:var(--asoft);border:1px solid var(--accent);align-items:flex-start;text-align:left;justify-content:center}
  .secret-face strong{font-size:12px;color:var(--accent);margin-bottom:4px}
  .secret-face span{font-size:12.5px;color:var(--ink);line-height:1.55}

  /* 终极彩蛋：3D 摇曳蜡烛 / 闪躲按钮 */
  .ending-box{text-align:center}
  .candle-wrap{margin:12px auto 16px;width:90px;display:flex;flex-direction:column;align-items:center}
  .flame{width:22px;height:36px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(circle at 50% 70%,#FFFDF0,#FFBE55 62%,rgba(255,140,40,0));box-shadow:0 0 28px rgba(255,188,80,.92),0 0 60px rgba(255,170,70,.35);animation:flicker 1.15s infinite alternate;transition:all .45s}
  .flame.out{transform:scale(0) translateY(-16px);opacity:0}
  @keyframes flicker{0%{transform:scale(.94) rotate(-4deg)}100%{transform:scale(1.08) rotate(4deg)}}
  .candle-body{width:36px;height:66px;border-radius:9px;background:linear-gradient(135deg,#FFFDF9,#EFE5D6 55%,#E2D4C0);border:1px solid var(--line);box-shadow:0 12px 24px rgba(80,60,40,.14)}
  .dodge-area{position:relative;min-height:92px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:14px}
  .yes-btn{border:none;background:linear-gradient(135deg,var(--accent),#9A7446);color:#fff;padding:12px 26px;border-radius:999px;font-size:14.5px;font-weight:700;cursor:pointer;box-shadow:0 10px 26px rgba(179,141,91,.38);position:relative;overflow:hidden;transition:transform .22s ease}
  .yes-btn:hover{transform:translateY(-2px) scale(1.03)}
  .no-btn{border:1px solid var(--line);background:var(--soft);color:var(--muted);padding:11px 20px;border-radius:999px;font-size:13.5px;cursor:pointer;transition:transform .2s ease}
  .foot-serial{text-align:center;font-size:11.5px;color:var(--muted);margin-top:26px;font-family:Georgia,monospace;opacity:.85}
  :root{--film-ease:cubic-bezier(0.16,1,0.3,1);--hand:"Segoe Print","Kaiti SC",KaiTi,Georgia,cursive}
  body::after{content:"";position:fixed;inset:0;z-index:125;pointer-events:none;opacity:.035;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.83' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
  .serif{font-family:"Songti SC",Georgia,"SimSun",serif;font-weight:500}
  .page{max-width:660px;padding:72px 24px 84px}
  .hero{position:relative;padding:65px 8px 76px;margin-bottom:30px;border-block:1px solid var(--line)}
  .hero::after{content:"✦";position:absolute;bottom:-14px;left:50%;translate:-50%;padding:0 12px;color:var(--accent);background:var(--bg);font-size:13px}
  .hero-halo{width:92px;height:92px;margin-bottom:28px;border-color:var(--line);background:radial-gradient(circle,var(--asoft),transparent 75%);box-shadow:none;animation:none}
  .hero-halo::before{inset:5px;border:1px solid var(--accent);opacity:.36;animation:none}
  .hero-halo span{font-weight:400;font-size:40px}
  .tag-pill{background:none;border:0;padding:0;letter-spacing:.17em;color:var(--muted);font-weight:400}
  .hero h1{font-size:clamp(33px,6vw,53px);letter-spacing:.09em;line-height:1.25;text-shadow:none;margin-bottom:18px;text-wrap:balance}
  .hero p{margin:0 auto;letter-spacing:.065em;font-size:13px;line-height:1.9;text-wrap:pretty}
  .card-sec{border-radius:9px;padding:28px;margin-bottom:32px;box-shadow:0 1px 2px #412a190a,0 12px 28px #412a190b;backdrop-filter:blur(10px);transition-timing-function:var(--film-ease)}
  #bg3dCanvas{opacity:.52}
  .sec-kicker{font-weight:400;font-size:10px;letter-spacing:.22em;color:var(--muted);margin-bottom:8px}
  .sec-title{font-size:clamp(22px,4vw,27px);letter-spacing:.045em;margin-bottom:20px;line-height:1.4}
  .sec-title small{display:block;margin-top:7px}
  .vinyl-bar,.morph-chip{box-shadow:0 2px 12px #412a1912}
  .t-box,.next-pill,.tl-item{border-radius:3px;background:transparent}
  .t-box{border:0;border-inline-start:1px solid var(--line);box-shadow:none}
  .t-box:first-child{border:0}
  .t-box strong{font-weight:400;color:var(--ink);font-variant-numeric:lining-nums tabular-nums}
  .next-pill{border:0;border-top:1px solid var(--line);padding-top:12px}
  .tl-list::before{width:1px}
  .tl-item::before{width:9px;height:9px;left:-20px}
  .lock-card{animation:none;border-radius:8px;box-shadow:0 10px 45px #22191217}
  .lock-input,.btn-main{border-radius:4px}
  .polaroid-grid{gap:17px;isolation:isolate}
  .pol-wrap{outline-offset:5px;transform:rotate(var(--pol-angle));transition:transform .65s var(--film-ease),filter .5s var(--film-ease),opacity .5s var(--film-ease)}
  .polaroid-grid:has(.flipped) .pol-wrap:not(.flipped){filter:blur(2px);opacity:.46}
  .pol-wrap.flipped{z-index:6;transform:translateX(22%) scale(1.35)}
  .pol-wrap:nth-child(even).flipped{transform:translateX(-22%) scale(1.35)}
  .pol-inner{transition-timing-function:var(--film-ease)}
  .pol-face{border-radius:2px;background:#fffcf6;box-shadow:0 1px 2px #43280e38,0 5px 8px #43280e1c,1px 16px 20px -9px #43280e38}
  .pol-img{border-radius:1px;background:#eee5d8;flex:0 0 auto}
  .pol-img img{filter:saturate(.85) sepia(.06)}
  .pol-tape{top:-2px;height:10px;width:31%;opacity:.67}
  .pol-cap{font-size:12px;font-weight:500}
  .pol-meta,.pol-back small,.pol-back p{font-family:var(--hand);font-weight:400;color:#625043}
  .pol-meta{font-size:clamp(9px,2.5vw,12px);overflow-wrap:anywhere}
  .pol-back{background:repeating-linear-gradient(120deg,#43270f05 0 1px,transparent 1px 4px),#f7efe1;border:5px double #d7c7ad;padding:12px}
  .pol-back p{overflow:auto;overscroll-behavior:contain}
  .env-box{height:166px;border-radius:3px;background:var(--soft);overflow:visible;isolation:isolate;perspective:720px;transform-style:preserve-3d;box-shadow:0 3px 4px #65421b12,0 16px 24px -17px #65421b6b}
  .env-box::before{height:100%;clip-path:polygon(0 0,100% 0,50% 70%);background:linear-gradient(175deg,var(--surface),var(--soft));transform-origin:center top;transition:transform .76s var(--film-ease);z-index:1}
  .env-box::after{content:"";position:absolute;inset:0;background:linear-gradient(155deg,var(--soft),var(--surface));clip-path:polygon(0 18%,50% 70%,100% 18%,100% 100%,0 100%);z-index:0;pointer-events:none}
  .env-box:hover{transform:none}
  .env-box.opening{pointer-events:none;margin-bottom:18px}
  .env-box.unsealed{display:none}
  .env-box.opening::before{transform:rotateX(-180deg)}
  .env-box.opening .wax-btn,.env-box.opening strong,.env-box.opening>span{opacity:0;transition:opacity .32s ease}
  .wax-btn{width:49px;height:49px;background:radial-gradient(circle at 44% 46%,#a66c48 47%,#d8a677 53%,#a66c48 60%,#89553d 69%,#b37753 75%);box-shadow:0 2px 4px #57311e55,0 8px 14px #57311e29;border-radius:50% 48% 53% 45%;color:#fae2b7;animation:none}
  .letter-paper{position:relative;z-index:3;border-radius:2px;background:var(--surface);animation:drawLetter .98s var(--film-ease) both;box-shadow:0 2px 6px #51382012,0 12px 24px -20px #51382044}
  @keyframes drawLetter{0%{transform:translateY(-23px) scale(.89);clip-path:inset(0 0 100% 0);opacity:.55}65%{transform:translateY(-170px) scale(.94);clip-path:inset(0);opacity:1}100%{transform:none;clip-path:inset(-6%);opacity:1}}
  .letter-body{font-family:"Songti SC",Georgia,"SimSun",serif;font-size:16px;line-height:1.94}
  .letter-sign{font-family:var(--hand);font-weight:400}
  .env-box>strong{font-weight:500;letter-spacing:.035em}
  .secret-face{border-radius:3px}
  .secret-front{border-style:solid;border-color:var(--line);background:transparent}
  .candle-wrap{position:relative;isolation:isolate;margin:28px auto 22px}
  .candle-wrap::before{content:"";position:absolute;z-index:-1;width:230px;height:215px;top:50%;left:50%;translate:-50% -58%;border-radius:50%;background:radial-gradient(ellipse,#ffc17255 0%,#e1a95a20 40%,transparent 72%);transition:opacity .6s}
  .candle-wrap:has(.out)::before{opacity:0}
  .flame{position:relative;width:17px;height:37px;z-index:1;transform-origin:50% 100%;margin-bottom:3px;background:radial-gradient(ellipse at 50% 76%,#fffef4 8%,#ffe3a3 38%,#ed9d43 68%,#d18d4c 95%);box-shadow:0 0 14px #fabc66b3,0 0 37px #f1a34b65;animation:flicker 1.1s infinite alternate ease-in-out}
  .flame::after{content:"";position:absolute;inset:37% 30% 7%;border-radius:50%;background:#fffef0;filter:blur(2px)}
  .flame.out{animation:none;transform:scale(.05);opacity:0}
  .candle-body{position:relative;width:31px;height:63px;border-radius:7px 6px 4px 4px;background:linear-gradient(90deg,#c7ac88,#f9f0d9 24%,#f2e2c5 67%,#d6bd98);box-shadow:2px 10px 13px #704b2227}
  .candle-body::before{content:"";position:absolute;left:calc(50% - 1px);top:-7px;width:2px;height:8px;background:#584438;border-radius:2px}
  .candle-smoke{position:absolute;width:20px;height:85px;bottom:65px;left:50%;transform-origin:0 100%;opacity:0;pointer-events:none;filter:drop-shadow(0 0 3px #60544978)}
  .flame.out ~ .candle-smoke{animation:smokeRise 1.55s var(--film-ease) both}
  @keyframes smokeRise{0%{transform:translate(-1px,8px) scale(.32);opacity:0}25%{opacity:.85}100%{transform:translate(-20px,-55px) rotate(18deg) scale(1.3);opacity:0}}
  .yes-btn{background:var(--soft);color:var(--ink);border:1px solid var(--line);box-shadow:0 4px 12px #76562e10}
  .foot-serial{letter-spacing:.1em;overflow-wrap:anywhere}
  .film-intro{position:fixed;inset:0;z-index:110;background:radial-gradient(ellipse at center,#33261a,#171310 66%);opacity:0;pointer-events:none}
  .film-intro.playing{animation:filmFade 1.8s var(--film-ease) both}
  @keyframes filmFade{0%,58%{opacity:1}100%{opacity:0}}
  @media(max-width:520px){
    .page{padding:70px 17px 75px}
    .hero{padding:61px 10px 68px}
    .card-sec{padding:24px 18px 25px;margin-bottom:25px}
    .sec-title{margin-bottom:17px}
    .vinyl-bar{position:absolute}
  }
  @media(prefers-reduced-motion:reduce){
    .film-intro,.candle-smoke{display:none}
    .page *{animation-duration:.01ms!important;transition-duration:.01ms!important}
  }
</style>
</head>
<body>
  <canvas id="bg3dCanvas" aria-hidden="true"></canvas>
  <canvas id="fxCanvas" aria-hidden="true"></canvas>
  <canvas class="film-intro" aria-hidden="true"></canvas>

  <div id="lockScreen" class="lock-screen hidden">
    <div class="lock-card">
      <div class="lock-kicker">PRIVATE 3D MEMORY ARCHIVE</div>
      <h2 class="serif" id="lockTitle">专属回忆馆已上锁</h2>
      <p id="lockHint"></p>
      <input type="text" id="lockInput" class="lock-input" placeholder="输入专属暗号" />
      <div id="lockErr" class="lock-err"></div>
      <button type="button" id="lockUnlockBtn" class="btn-main">开启我们的 3D 回忆馆 ✨</button>
    </div>
  </div>

  <div class="vinyl-bar" id="vinylBar" title="点击开关背景音乐">
    <div class="vinyl-disc"></div>
    <span class="vinyl-text" id="vinylText">点击播放旋律</span>
  </div>

  <button type="button" class="morph-chip" id="morphChipBtn" title="点击变幻 3D 粒子星阵形态">
    <span class="morph-dot"></span><span id="morphChipLabel">3D · 星环</span>
  </button>

  <main class="page">
    <header class="hero">
      <div class="hero-halo"><span id="heroHaloChar">M</span></div>
      <div class="tag-pill" id="sceneTag"></div>
      <h1 class="serif" id="heroTitle"></h1>
      <p id="heroSub"></p>
    </header>

    <section class="card-sec" data-morph="helix">
      <div class="sec-kicker">01 · TIME TOGETHER</div>
      <h2 class="serif sec-title" id="timerTitle"></h2>
      <div class="timer-grid">
        <div class="t-box"><strong id="tDays">0</strong><span>天</span></div>
        <div class="t-box"><strong id="tHours">0</strong><span>小时</span></div>
        <div class="t-box"><strong id="tMins">0</strong><span>分钟</span></div>
        <div class="t-box"><strong id="tSecs">0</strong><span>秒</span></div>
      </div>
      <div class="next-pill" id="nextEventPill"></div>
    </section>

    <section class="card-sec" data-morph="lotus">
      <div class="sec-kicker">02 · 3D POLAROID WALL</div>
      <h2 class="serif sec-title">3D 翻转拍立得墙 <small style="font-size:12px;font-weight:500;color:var(--muted);">（轻点翻转看背面悄悄话）</small></h2>
      <div class="polaroid-grid" id="polaroidGrid"></div>
    </section>

    <section class="card-sec" data-morph="sphere">
      <div class="sec-kicker">03 · OUR TIMELINE</div>
      <h2 class="serif sec-title">双人高光时光轴</h2>
      <div class="tl-list" id="timelineList"></div>
    </section>

    <section class="card-sec" data-morph="torus">
      <div class="sec-kicker">04 · SECRET LETTER</div>
      <h2 class="serif sec-title" id="letterHeading"></h2>
      <div class="env-box" id="envClosed">
        <div class="wax-btn" id="waxMono">M</div>
        <strong style="display:block;margin-bottom:4px;position:relative;z-index:2;">轻点烫金火漆 · 拆开写给你的长信</strong>
        <span style="font-size:12px;color:var(--muted);position:relative;z-index:2;">字字句句，都藏着平时不好意思直说的温柔</span>
      </div>
      <div class="letter-paper hidden" id="envOpened">
        <div class="letter-body" id="letterBody"></div>
        <div class="letter-sign" id="letterSign"></div>
      </div>
    </section>

    <section class="card-sec" data-morph="lotus">
      <div class="sec-kicker">05 · LITTLE SECRETS</div>
      <h2 class="serif sec-title">翻转拆开藏给你的秘密纸条</h2>
      <div class="secret-grid" id="secretGrid"></div>
    </section>

    <section class="card-sec ending-box" data-morph="heart">
      <div class="sec-kicker">06 · FINAL WISH</div>
      <h2 class="serif sec-title" id="endingQ"></h2>
      <div id="candleModeBox" class="hidden">
        <div class="candle-wrap">
          <div class="flame" id="candleFlame"></div>
          <div class="candle-body"></div>
          <svg class="candle-smoke" aria-hidden="true" viewBox="0 0 20 85"><path d="M1 84 C2 69 17 63 13 49 S3 36 9 23 S17 11 12 1" fill="none" stroke="#fff9eb" stroke-width="1.3" stroke-linecap="round"/></svg>
        </div>
        <button type="button" class="yes-btn" id="blowCandleBtn">🎂 闭眼许愿 · 吹灭蜡烛放烟花</button>
      </div>
      <div id="dodgeModeBox" class="hidden">
        <div class="dodge-area">
          <button type="button" class="yes-btn" id="yesBtn"></button>
          <button type="button" class="no-btn" id="noBtn"></button>
        </div>
      </div>
      <p id="endingReply" style="margin-top:14px;font-size:13.5px;color:var(--accent);font-weight:700;min-height:22px;"></p>
    </section>

    <div class="foot-serial" id="footSerial"></div>
  </main>

<script>
const D = ${jsonStr};
const recipientInitial = Array.from(D.toName.trim())[0] || 'M';

// ===== 1. 全屏零依赖真 3D 空间粒子与形态变幻引擎（随章节滚动自动切换星阵形态） =====
(function initMemory3D(){
  const cvs = document.getElementById('bg3dCanvas');
  const ctx = cvs.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight, dpr = Math.min(1.75, window.devicePixelRatio || 1);
  function resize(){
    W = window.innerWidth; H = window.innerHeight; dpr = Math.min(1.75, window.devicePixelRatio || 1);
    cvs.width = Math.round(W*dpr); cvs.height = Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize(); window.addEventListener('resize', resize);

  const N = W < 500 ? 78 : 112;
  const SHAPES = ['torus','helix','lotus','sphere','heart'];
  const LABELS = {torus:'3D · 星环',helix:'3D · 螺旋',lotus:'3D · 花冠',sphere:'3D · 星象',heart:'3D · 爱心'};
  let sIdx = 0, curShape = 'torus';
  const cols = D.isDark
    ? [[218,186,138],[246,226,188],[156,188,236],[208,176,232],[255,250,242]]
    : [[196,154,102],[232,174,180],[226,190,136],[182,166,210],[255,248,238]];

  function makeTargets(shape){
    const sc = W < 500 ? 0.62 : 0.92;
    const out = [];
    for(let i=0;i<N;i++){
      const u = i/N, phi = Math.acos(1-2*(i+0.5)/N), th = Math.PI*(1+Math.sqrt(5))*i;
      let x=0,y=0,z=0;
      if(shape==='torus'){
        const a=u*Math.PI*2*5, b=(i%18)/18*Math.PI*2, R=185*sc, r=52*sc;
        x=(R+r*Math.cos(b))*Math.cos(a); y=(R+r*Math.cos(b))*Math.sin(a)*0.65; z=r*Math.sin(b)*1.4;
      } else if(shape==='helix'){
        const st=i%2===0?1:-1, a=(u-0.5)*Math.PI*5, R=135*sc;
        x=Math.cos(a)*R*st; y=(u-0.5)*340*sc; z=Math.sin(a)*R*st;
      } else if(shape==='lotus'){
        const ly=i%3, pt=ly===0?6:(ly===1?8:10), a=u*Math.PI*2*3, rad=(86+ly*56+44*Math.sin(pt*a))*sc;
        x=Math.cos(a)*rad; z=Math.sin(a)*rad; y=(Math.cos(pt*a)*38+(ly-1)*42)*sc;
      } else if(shape==='heart'){
        const a=u*Math.PI*2, ly=((i%7)-3)/3, sp=1-Math.abs(ly)*0.24;
        const hx=16*Math.pow(Math.sin(a),3), hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));
        x=hx*10.4*sp*sc; y=hy*10.4*sp*sc; z=ly*78*sc;
      } else {
        const R=(i%6===0?220:162)*sc;
        x=R*Math.sin(phi)*Math.cos(th); y=R*Math.cos(phi); z=R*Math.sin(phi)*Math.sin(th);
      }
      if(i%6===0){ x*=1.4; y*=1.35; z*=1.3; }
      out.push({x,y,z});
    }
    return out;
  }

  let targets = makeTargets(curShape);
  const pts = Array.from({length:N},(_,i)=>({
    x:(Math.random()-0.5)*420,y:(Math.random()-0.5)*420,z:(Math.random()-0.5)*300,
    vx:0,vy:0,vz:0,r:1.5+(i%4)*0.75,ci:i%5,ph:Math.random()*6.28,star:i%7===0
  }));

  let mx=0,my=0,smx=0,smy=0,t=0;
  window.addEventListener('mousemove',e=>{ mx=(e.clientX/W)*2-1; my=(e.clientY/H)*2-1; },{passive:true});
  window.addEventListener('touchmove',e=>{ if(e.touches[0]){ mx=(e.touches[0].clientX/W)*2-1; my=(e.touches[0].clientY/H)*2-1; } },{passive:true});

  function setShape(name){
    if(!LABELS[name] || name===curShape) return;
    curShape = name; sIdx = SHAPES.indexOf(name);
    targets = makeTargets(name);
    for(let i=0;i<N;i++){
      const a = (i/N)*6.28;
      pts[i].vx += Math.cos(a)*11; pts[i].vy += (Math.random()-0.5)*10; pts[i].vz += Math.sin(a)*11;
    }
    const lb = document.getElementById('morphChipLabel');
    if(lb) lb.textContent = LABELS[name];
  }
  window.__setMemoryMorph = setShape;

  document.getElementById('morphChipBtn').addEventListener('click', ()=>{
    sIdx = (sIdx + 1) % SHAPES.length;
    setShape(SHAPES[sIdx]);
    burstFireworks(24);
  });

  function tick(){
    requestAnimationFrame(tick);
    if(document.hidden) return;
    t += 0.012; smx += (mx-smx)*0.05; smy += (my-smy)*0.05;
    ctx.clearRect(0,0,W,H);

    const ox = W*(0.2+Math.sin(t*0.4)*0.1), oy = H*(0.16+Math.cos(t*0.35)*0.08);
    const og = ctx.createRadialGradient(ox,oy,8,ox,oy,Math.max(W,H)*0.5);
    og.addColorStop(0, D.isDark ? 'rgba(68,96,154,0.22)' : 'rgba(246,220,192,0.34)');
    og.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = og; ctx.fillRect(0,0,W,H);

    const ry = t*0.42 + smx*0.65, rx = Math.sin(t*0.28)*0.22 - smy*0.45;
    const cY=Math.cos(ry),sY=Math.sin(ry),cX=Math.cos(rx),sX=Math.sin(rx);
    const cx=W*(W<520?.78:.67)+smx*18, cy=H*.55+smy*16, fov=480;
    const proj = new Array(N);

    for(let i=0;i<N;i++){
      const p=pts[i], tg=targets[i];
      p.vx=(p.vx+(tg.x+Math.sin(t*1.3+p.ph)*7-p.x)*0.025)*0.86;
      p.vy=(p.vy+(tg.y+Math.cos(t*1.1+p.ph)*7-p.y)*0.025)*0.86;
      p.vz=(p.vz+(tg.z+Math.sin(t*0.9+p.ph)*7-p.z)*0.025)*0.86;
      p.x+=p.vx; p.y+=p.vy; p.z+=p.vz;
      const x1=p.x*cY-p.z*sY, z1=p.x*sY+p.z*cY;
      const y2=p.y*cX-z1*sX, z2=p.y*sX+z1*cX;
      const sc=Math.max(0.2, fov/Math.max(100,fov+z2+240));
      proj[i]={sx:cx+x1*sc, sy:cy+y2*sc, z:z2, sc, p};
    }

    // 柔和 3D 星座连线
    ctx.lineWidth=0.68;
    const lim=Math.min(N,64);
    for(let i=0;i<lim;i++){
      const a=proj[i];
      for(let j=i+1;j<lim;j++){
        const b=proj[j], dx=a.sx-b.sx, dy=a.sy-b.sy, d2=dx*dx+dy*dy;
        if(d2<5600){
          const al=(1-Math.sqrt(d2)/75)*0.22*Math.min(1,a.sc);
          ctx.strokeStyle=(D.isDark?'rgba(218,186,138,':'rgba(196,154,102,')+al.toFixed(3)+')';
          ctx.beginPath(); ctx.moveTo(a.sx,a.sy); ctx.lineTo(b.sx,b.sy); ctx.stroke();
        }
      }
    }

    proj.sort((a,b)=>b.z-a.z);
    if(D.isDark) ctx.globalCompositeOperation='lighter';
    for(let i=0;i<N;i++){
      const it=proj[i], p=it.p, c=cols[p.ci];
      const al=Math.max(0.16,Math.min(0.84,(1.1-it.z/380)*0.68))*(0.6+0.4*Math.sin(t*2.4+p.ph));
      const rr=Math.max(1,p.r*it.sc*1.35);
      ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+al.toFixed(3)+')';
      ctx.beginPath(); ctx.arc(it.sx,it.sy,rr,0,6.28); ctx.fill();
      if(p.star && it.sc>0.72){
        ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(al*0.75).toFixed(3)+')';
        ctx.lineWidth=0.9;
        ctx.beginPath();
        ctx.moveTo(it.sx-rr*2.5,it.sy); ctx.lineTo(it.sx+rr*2.5,it.sy);
        ctx.moveTo(it.sx,it.sy-rr*2.5); ctx.lineTo(it.sx,it.sy+rr*2.5);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation='source-over';
  }
  requestAnimationFrame(tick);
})();

// ===== 2. 柔和 WebAudio 零版权钢琴/八音盒旋律（也支持自定义 MP3） =====
let audioCtx = null, bgmTimer = null, isPlaying = false, customAudio = null;
const MELODIES = {
  birthday: [261.6,261.6,293.7,261.6,349.2,329.6,0,261.6,261.6,293.7,261.6,392.0,349.2,0,261.6,261.6,523.3,440.0,349.2,329.6,293.7,0],
  starlight: [392,440,523.3,493.9,440,392,329.6,0,349.2,392,440,392,349.2,329.6,293.7,0],
  canon: [523.3,392,440,329.6,349.2,261.6,349.2,392,523.3,493.9,440,392,349.2,329.6,293.7,261.6]
};
function playNote(f, dur=0.45){
  if(!f) return;
  if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
}
function toggleMusic(forceStart=false){
  const bar = document.getElementById('vinylBar'), txt = document.getElementById('vinylText');
  if(D.customAudioUrl){
    if(!customAudio){ customAudio = new Audio(D.customAudioUrl); customAudio.loop = true; }
    if(!isPlaying || forceStart){ customAudio.play().catch(()=>{}); isPlaying=true; bar.classList.add('playing'); txt.textContent=D.songTitle; }
    else { customAudio.pause(); isPlaying=false; bar.classList.remove('playing'); txt.textContent='音乐已暂停'; }
    return;
  }
  if(!isPlaying || forceStart){
    if(bgmTimer) clearInterval(bgmTimer);
    const notes = MELODIES[D.songId] || MELODIES.birthday; let idx=0;
    playNote(notes[0]); idx=1;
    bgmTimer = setInterval(()=>{ playNote(notes[idx % notes.length]); idx++; }, 480);
    isPlaying=true; bar.classList.add('playing'); txt.textContent=D.songTitle;
  } else {
    clearInterval(bgmTimer); bgmTimer=null; isPlaying=false; bar.classList.remove('playing'); txt.textContent='音乐已暂停';
  }
}
document.getElementById('vinylBar').addEventListener('click', ()=>toggleMusic(false));

// ===== 3. 全屏香槟金花瓣烟花 & 触控流光星尘 =====
const fx = document.getElementById('fxCanvas'), fctx = fx.getContext('2d');
let particles = [];
const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function playIntro(){
  if(lowMotion) return;
  const canvas = document.querySelector('.film-intro');
  const ctx = canvas.getContext('2d');
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 128;
  const ink = stamp.getContext('2d');
  ink.font = 'italic 86px Georgia, serif';
  ink.textAlign = 'center'; ink.textBaseline = 'middle';
  ink.fillText(recipientInitial,64,65);
  const pixels = ink.getImageData(0,0,128,128).data;
  const flecks = [];
  for(let y=0;y<128;y+=2){
    for(let x=0;x<128;x+=2){
      if(pixels[(y*128+x)*4+3] > 95) flecks.push({x:x-64,y:y-64});
    }
  }
  for(let i=0;i<114;i++){
    const angle = i*Math.PI*2/114, radius = 58+Math.random()*8;
    flecks.push({x:Math.cos(angle)*radius,y:Math.sin(angle)*radius});
  }
  flecks.forEach(p=>{
    p.angle = Math.random()*Math.PI*2;
    p.range = 75+Math.random()*240;
    p.size = .45+Math.random()*1.05;
  });
  canvas.width = innerWidth; canvas.height = innerHeight;
  const cx = canvas.width/2, cy = canvas.height/2;
  canvas.classList.add('playing');
  const start = performance.now();
  function frame(now){
    const ms = now-start;
    const gather = 1-Math.pow(1-Math.min(ms/980,1),3);
    const scatter = Math.pow(Math.max(0,(ms-1070)/730),1.4);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const glow = ctx.createRadialGradient(cx,cy,4,cx,cy,108);
    glow.addColorStop(0,'rgba(226,174,100,' + gather*.25 + ')');
    glow.addColorStop(1,'rgba(226,174,100,0)');
    ctx.fillStyle = glow; ctx.fillRect(cx-108,cy-108,216,216);
    flecks.forEach(p=>{
      const travel = (1-gather)*p.range+scatter*130;
      ctx.globalAlpha = (.23+gather*.72)*(1-Math.min(1,scatter));
      ctx.fillStyle = '#f3cf95';
      ctx.beginPath();
      ctx.arc(cx+p.x+Math.cos(p.angle)*travel,cy+p.y+Math.sin(p.angle)*travel,p.size,0,Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    if(ms<1800) requestAnimationFrame(frame);
    else canvas.classList.remove('playing');
  }
  requestAnimationFrame(frame);
}
function resizeFx(){ fx.width = window.innerWidth; fx.height = window.innerHeight; }
resizeFx(); window.addEventListener('resize', resizeFx);
function burstFireworks(count=90, ox=null, oy=null, finale=false){
  if(lowMotion) return;
  const cols = ['#b58c56','#dfbd82','#fff6df','#c8a06a','#9d753f'];
  const waves = ox !== null ? 1 : 3;
  for(let k=0;k<waves;k++){
    const cx = ox !== null ? ox : fx.width*(0.22 + Math.random()*0.56);
    const cy = oy !== null ? oy : fx.height*(0.20 + Math.random()*0.34);
    for(let i=0;i<count/waves;i++){
      const a = Math.random()*Math.PI*2, sp = 1.4 + Math.random()*5.4;
      particles.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1.4,life:1,c:cols[i%cols.length],r:.65+Math.random()*(finale?1.3:.95),star:finale&&i%11===0,trail:finale});
    }
  }
}
window.addEventListener('pointerdown', e=>{
  if(!e.target.closest('#envClosed,#blowCandleBtn,#lockScreen')) burstFireworks(8, e.clientX, e.clientY);
},{passive:true});

(function loop(){
  requestAnimationFrame(loop);
  fctx.clearRect(0,0,fx.width,fx.height);
  if(!particles.length) return;
  particles = particles.filter(p=>p.life>0.02);
  particles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=p.drift ? .005 : .075; p.vx*=.985; p.life*=p.drift ? .981 : .968;
    if(p.trail){
      const tail = fctx.createLinearGradient(p.x,p.y,p.x-p.vx*7,p.y-p.vy*7);
      tail.addColorStop(0,p.c); tail.addColorStop(1,p.c+'00');
      fctx.globalAlpha=p.life*.86; fctx.strokeStyle=tail; fctx.lineWidth=p.r;
      fctx.beginPath(); fctx.moveTo(p.x,p.y); fctx.lineTo(p.x-p.vx*7,p.y-p.vy*7); fctx.stroke();
    }
    fctx.globalAlpha=p.life; fctx.fillStyle=p.c;
    fctx.beginPath(); fctx.arc(p.x,p.y,p.r,0,Math.PI*2); fctx.fill();
    if(p.star){
      fctx.strokeStyle=p.c; fctx.lineWidth=1;
      fctx.beginPath();
      fctx.moveTo(p.x-p.r*2.2,p.y); fctx.lineTo(p.x+p.r*2.2,p.y);
      fctx.moveTo(p.x,p.y-p.r*2.2); fctx.lineTo(p.x,p.y+p.r*2.2);
      fctx.stroke();
    }
  });
  fctx.globalAlpha=1;
})();

// ===== 4. 渲染各模块 & 3D 滚动浮现 + 自动星阵变幻 =====
document.getElementById('heroHaloChar').textContent = recipientInitial;
document.getElementById('sceneTag').textContent = D.sceneTag + ' · ' + D.archiveNo;
document.getElementById('heroTitle').textContent = D.heroTitle;
document.getElementById('heroSub').textContent = D.heroSubtitle;
document.getElementById('timerTitle').textContent = D.timerPrefix;
document.getElementById('letterHeading').textContent = D.letterTitle;
document.getElementById('waxMono').textContent = (D.fromName||'M').slice(0,1);
document.getElementById('letterSign').textContent = '—— 永远在乎你的 ' + D.fromName;
document.getElementById('endingQ').textContent = D.endingQuestion;
document.getElementById('footSerial').textContent = 'ARCHIVE NO. ' + D.archiveNo + '  ·  TO ' + D.toName + '  ·  FROM ' + D.fromName;

// 滚动 3D 景深浮现 + 章节联动 3D 粒子变幻
const secs = document.querySelectorAll('.card-sec');
if('IntersectionObserver' in window){
  const io = new IntersectionObserver(entries=>{
    entries.forEach(ent=>{
      if(ent.isIntersecting){
        ent.target.classList.add('in-view');
        const m = ent.target.getAttribute('data-morph');
        if(m && window.__setMemoryMorph) window.__setMemoryMorph(m);
      }
    });
  }, {threshold:0.22});
  secs.forEach(s=>io.observe(s));
} else {
  secs.forEach(s=>s.classList.add('in-view'));
}

// 密码门锁
if(D.lockEnabled && D.lockCode){
  const ls = document.getElementById('lockScreen');
  ls.classList.remove('hidden');
  document.getElementById('lockTitle').textContent = '致 ' + D.toName + ' 的专属回忆馆';
  document.getElementById('lockHint').textContent = D.lockHint;
  const tryUnlock = ()=>{
    if(document.getElementById('lockInput').value.trim() === D.lockCode){
      ls.classList.add('out'); setTimeout(()=>ls.classList.add('hidden'), 650);
      playIntro(); toggleMusic(true);
    } else {
      document.getElementById('lockErr').textContent = '暗号不太对哦，再想想看提示呀～';
    }
  };
  document.getElementById('lockUnlockBtn').addEventListener('click', tryUnlock);
  document.getElementById('lockInput').addEventListener('keydown', e=>{ if(e.key==='Enter') tryUnlock(); });
} else {
  playIntro();
}

// 实时计时器
function tickClock(){
  const start = new Date((D.startDate||'2024-05-20') + 'T00:00:00').getTime();
  const diff = Math.max(0, Date.now() - start);
  const s = Math.floor(diff/1000);
  document.getElementById('tDays').textContent = Math.floor(s/86400);
  document.getElementById('tHours').textContent = Math.floor((s%86400)/3600);
  document.getElementById('tMins').textContent = Math.floor((s%3600)/60);
  document.getElementById('tSecs').textContent = s%60;

  const nxt = new Date((D.nextEventDate||'2027-05-20') + 'T00:00:00').getTime();
  const left = Math.ceil((nxt - Date.now())/86400000);
  document.getElementById('nextEventPill').textContent = left > 0
    ? ('✨ 距离「' + D.nextEventName + '」还有 ' + left + ' 天')
    : ('🎉 「' + D.nextEventName + '」就是现在！');
}
tickClock(); setInterval(tickClock, 1000);

// 3D 拍立得照片墙（鼠标 3D 倾斜 + 点击 180° 翻转）
const pg = document.getElementById('polaroidGrid');
D.polaroids.forEach((p, idx)=>{
  const wrap = document.createElement('div');
  wrap.className = 'pol-wrap';
  const baseRot = idx%2===0 ? -1.8 : 1.8;
  wrap.style.setProperty('--pol-angle', baseRot + 'deg');
  wrap.tabIndex = 0;
  wrap.setAttribute('role','button');
  wrap.setAttribute('aria-pressed','false');
  wrap.innerHTML = '<div class="pol-inner">' +
    '<div class="pol-face"><span class="pol-tape"></span><div class="pol-img">' + (p.photo ? '<img src="'+p.photo+'" alt="memory" />' : '') + '</div><div class="pol-cap">'+p.caption+'</div><div class="pol-meta">'+p.date+' · '+p.place+'</div></div>' +
    '<div class="pol-face pol-back"><small>'+p.date+' · '+p.place+'</small><p>'+p.backNote+'</p><small style="margin-top:10px;opacity:.65">点击翻回正面</small></div>' +
    '</div>';
  wrap.addEventListener('mousemove', e=>{
    if(wrap.classList.contains('flipped')) return;
    const r = wrap.getBoundingClientRect();
    const px = (e.clientX - r.left)/r.width - 0.5, py = (e.clientY - r.top)/r.height - 0.5;
    wrap.style.transform = 'perspective(900px) rotateX('+(-py*14)+'deg) rotateY('+(px*14)+'deg) scale(1.03)';
  });
  wrap.addEventListener('mouseleave', ()=>{ wrap.style.removeProperty('transform'); });
  wrap.addEventListener('click', ()=>{
    const previous = pg.querySelector('.flipped');
    if(previous && previous !== wrap){
      previous.classList.remove('flipped');
      previous.setAttribute('aria-pressed','false');
    }
    wrap.style.removeProperty('transform');
    wrap.setAttribute('aria-pressed', wrap.classList.toggle('flipped'));
    playNote(523.3, 0.2);
  });
  wrap.addEventListener('keydown', e=>{
    if(e.key==='Enter' || e.key===' '){ e.preventDefault(); wrap.click(); }
  });
  pg.appendChild(wrap);
});

// 时光轴
const tl = document.getElementById('timelineList');
D.timeline.forEach(t=>{
  const d = document.createElement('div');
  d.className = 'tl-item';
  d.innerHTML = '<div class="tl-date">'+t.date+'</div><h4>'+t.title+'</h4><p>'+t.desc+'</p>';
  tl.appendChild(d);
});

// 3D 火漆信封打字机情书
const envelope = document.getElementById('envClosed');
envelope.addEventListener('click', ()=>{
  envelope.classList.add('opening');
  const paper = document.getElementById('envOpened');
  const el = document.getElementById('letterBody'), full = D.letterBody || '';
  if(!lowMotion){
    const r = envelope.getBoundingClientRect();
    for(let i=0;i<38;i++){
      particles.push({x:r.left+r.width*(.14+Math.random()*.72),y:r.top+24+Math.random()*48,
        vx:(Math.random()-.5)*.7,vy:-.4-Math.random()*1.35,life:.5+Math.random()*.5,c:'#bb955b',r:.4+Math.random(),drift:true});
    }
  }
  setTimeout(()=>{
    paper.classList.remove('hidden');
    setTimeout(()=>envelope.classList.add('unsealed'),lowMotion ? 0 : 990);
    let i = 0;
    const iv = setInterval(()=>{
      el.textContent += full[i] || ''; i++;
      if(i >= full.length) clearInterval(iv);
    },36);
  },lowMotion ? 0 : 570);
}, {once:true});

// 3D 翻转秘密盲盒纸条
const sg = document.getElementById('secretGrid');
D.secrets.forEach(s=>{
  const tile = document.createElement('div');
  tile.className = 'secret-tile';
  tile.innerHTML = '<div class="secret-inner">' +
    '<div class="secret-face secret-front"><strong>🎁 '+s.label+'</strong><span>轻点 3D 翻转拆开</span></div>' +
    '<div class="secret-face secret-back"><strong>✨ '+s.label+'</strong><span>'+s.text+'</span></div>' +
    '</div>';
  tile.addEventListener('click', ()=>{
    if(!tile.classList.contains('opened')){
      tile.classList.add('opened');
      playNote(659.3, 0.25); burstFireworks(28);
    } else {
      tile.classList.remove('opened');
    }
  });
  sg.appendChild(tile);
});

// 终极彩蛋（联动 3D 立体爱心星阵 + 多重烟花）
if(D.endingMode === 'candle'){
  document.getElementById('candleModeBox').classList.remove('hidden');
  document.getElementById('blowCandleBtn').addEventListener('click', ()=>{
    document.getElementById('candleFlame').classList.add('out');
    if(window.__setMemoryMorph) window.__setMemoryMorph('heart');
    const candle = document.querySelector('.candle-wrap').getBoundingClientRect();
    const center = candle.left+candle.width/2;
    setTimeout(()=>burstFireworks(112,center,candle.top-54,true),820);
    setTimeout(()=>burstFireworks(48,center-fx.width*.18,candle.top-92,true),1150);
    setTimeout(()=>burstFireworks(54,center+fx.width*.2,candle.top-107,true),1320);
    playNote(523.3, 0.35); setTimeout(()=>playNote(659.3,0.35),160); setTimeout(()=>playNote(784,0.5),320);
    document.getElementById('endingReply').textContent = '✨ 蜡烛吹灭啦！3D 星尘爱心已经为你点亮，愿望一定会如期实现！';
  });
} else {
  document.getElementById('dodgeModeBox').classList.remove('hidden');
  document.getElementById('yesBtn').textContent = D.endingYesText;
  const noBtn = document.getElementById('noBtn');
  noBtn.textContent = D.endingNoText;
  const quips = ['点不到吧哈哈~','这个选项坏掉啦！','快点左边那个！','命运不许你拒绝✨'];
  let qIdx = 0;
  const dodge = ()=>{
    const dx = (Math.random()-0.5)*140, dy = (Math.random()-0.5)*70;
    noBtn.style.transform = 'translate('+dx+'px,'+dy+'px)';
    noBtn.textContent = quips[qIdx % quips.length]; qIdx++;
  };
  noBtn.addEventListener('mouseenter', dodge);
  noBtn.addEventListener('click', dodge);
  document.getElementById('yesBtn').addEventListener('click', ()=>{
    if(window.__setMemoryMorph) window.__setMemoryMorph('heart');
    burstFireworks(150);
    setTimeout(()=>burstFireworks(95), 420);
    document.getElementById('endingReply').textContent = '💖 契约成立！这份 3D 专属电子回忆馆会一直陪我们更新到很久以后！';
  });
}
</script>
</body>
</html>`;
}

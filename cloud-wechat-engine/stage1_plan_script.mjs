#!/usr/bin/env node
/**
 * CRAFT v23.0 — STAGE 1: Strategy-Driven Plan, 20-Scene Cinema Storyboard & Bespoke Cinema4D Prop Spec
 * Produces human-readable stage1_plan_and_script.md + machine-readable stage1_plan.json
 */
import fs from 'fs';
import path from 'path';

// Verified Chaikovsky #2 Radio Edit (33.0s -> 81.0s = 48.00s) 20-scene hard-beat timeline
export const SCENE_TIMELINE = [
  { id: 'S01', t0: 0.000, t1: 2.107, beat: 0.064, role: '窒息开场·斜角10x压迫', energy: 'violin_build' },
  { id: 'S02', t0: 2.107, t1: 3.924, beat: 2.107, role: '反差急切·真实道具砸屏', energy: 'violin_push' },
  { id: 'S03', t0: 3.924, t1: 5.741, beat: 3.924, role: '原创水晶棱镜折射五定律', energy: 'prism_intro' },
  { id: 'S04', t0: 5.741, t1: 7.558, beat: 5.741, role: '主切片360度金光定名', energy: 'hero_title' },
  { id: 'S05', t0: 7.558, t1: 9.375, beat: 7.558, role: '学术/生活锚点入场', energy: 'story_setup' },
  { id: 'S06', t0: 9.375, t1: 11.198, beat: 9.375, role: '实拍级3D道具特写压迫', energy: 'prop_hero_1' },
  { id: 'S07', t0: 11.198, t1: 13.015, beat: 11.198, role: '断头台卷帘砸屏+生理崩塌', energy: 'shutter_slam' },
  { id: 'S08', t0: 13.015, t1: 15.080, beat: 13.015, role: '多节点裂变围剿蓄力', energy: 'pre_drop_tension' },
  { id: 'S09', t0: 15.205, t1: 17.340, beat: 15.221, role: '★DROP 1(15.22s)冰蓝反常识核爆', energy: 'drop1_cold' },
  { id: 'S10', t0: 17.340, t1: 19.156, beat: 17.340, role: '★红峰(17.34s)3D主道具熔金反转', energy: 'drop1_gold' },
  { id: 'S11', t0: 19.156, t1: 20.979, beat: 19.156, role: '双人冷暖分屏对抗控制室', energy: 'split_conflict' },
  { id: 'S12', t0: 20.979, t1: 22.796, beat: 20.979, role: '★红峰(20.98s)1→56倾斜矩阵裂变', energy: 'matrix_56' },
  { id: 'S13', t0: 22.796, t1: 24.613, beat: 24.271, role: '★红峰(24.27s)物理撕裂旧习惯+处方道具', energy: 'paper_rip' },
  { id: 'S14', t0: 24.613, t1: 27.916, beat: 26.105, role: '定机位A→B冷暖逆转第一击', energy: 'locked_flip_1' },
  { id: 'S15', t0: 27.916, t1: 30.076, beat: 27.916, role: '★红峰(27.92s)压迫巨影缩水破局', energy: 'locked_flip_2' },
  { id: 'S16', t0: 30.076, t1: 33.550, beat: 30.987, role: '3拍极速连击迎浪蓄爆+130ms极黑断拍', energy: 'pre_climax' },
  { id: 'S17', t0: 33.685, t1: 37.349, beat: 33.698, role: '★★全曲最高核爆峰(33.70s)日出+3D主道具X→XX砸屏', energy: 'climax_drop2' },
  { id: 'S18', t0: 37.349, t1: 40.635, beat: 37.349, role: '完整收尾一：现实生活神反转双屏验证', energy: 'ending_payoff' },
  { id: 'S19', t0: 40.635, t1: 43.500, beat: 40.635, role: '完整收尾二：40.64/42.46双锤终极A vs B对称道具对比', energy: 'ending_ab_hammer' },
  { id: 'S20', t0: 43.500, t1: 48.000, beat: 43.500, role: '完整收尾三：4.5秒断鼓纯提琴大拉远+对仗金句闭环', energy: 'ending_bookend' },
];

// Default Cinema4D photorealistic hero prop mapping by episode/track/universe (each video uses 3 distinct real C4D props!)
const DEFAULT_PROP_TRIADS = {
  ep_c01_emotional_bid: {
    left:   { key: 'prop_phone_dark',      label: '冷屏未读手机', prompt: 'Cinema4D Octane render matte black smartphone angled floating on pure #000000 black background, icy blue rim light' },
    center: { key: 'prop_warm_bottle',     label: '暖光纸船水晶瓶', prompt: 'Cinema4D Octane render crystal glass message bottle with glowing warm amber paper boat inside on pure #000000 black background' },
    right:  { key: 'prop_cafe_tray',       label: '黄铜暖光咖啡盘', prompt: 'Cinema4D Octane render antique brass cafe tray with warm espresso cup on pure #000000 black background' },
  },
  ep_c02_attribution_bias: {
    left:   { key: 'prop_midnight_clock',  label: '红线压迫座钟', prompt: 'Cinema4D Octane render obsidian desk clock with glowing crimson hands on pure #000000 black background' },
    center: { key: 'prop_brass_scale',     label: '黑曜黄铜天平', prompt: 'Cinema4D Octane render luxury brushed-brass and obsidian balance scale tilting with blue vs gold spheres on pure #000000 black background' },
    right:  { key: 'prop_brass_stamp',     label: '鎏金重章定局', prompt: 'Cinema4D Octane render heavy obsidian brass seal stamp glowing gold on pure #000000 black background' },
  },
  ep_s01_spotlight_freedom: {
    left:   { key: 'prop_spotlight',       label: '复古剧场聚光灯', prompt: 'Cinema4D Octane render vintage bronze theater Fresnel spotlight lamp with glowing tungsten lens on pure #000000 black background' },
    center: { key: 'prop_birdcage_open',   label: '敞开鎏金鸟笼', prompt: 'Cinema4D Octane render ornate obsidian and gold birdcage with open door and golden sparks on pure #000000 black background' },
    right:  { key: 'prop_pocket_watch',    label: '镂空金表三秒', prompt: 'Cinema4D Octane render antique gold mechanical skeleton pocket watch on pure #000000 black background' },
  },
  ep_s02_fawn_boundary: {
    left:   { key: 'prop_obsidian_lock',   label: '黑曜金锁边界', prompt: 'Cinema4D Octane render heavy matte obsidian and gold mechanical padlock on pure #000000 black background' },
    center: { key: 'prop_kintsugi_mask',   label: '熔金裂纹面具', prompt: 'Cinema4D Octane render obsidian ceramic theater mask cracking open with glowing molten gold Kintsugi seams on pure #000000 black background' },
    right:  { key: 'prop_gold_scroll',     label: '鎏金边界卷轴', prompt: 'Cinema4D Octane render illuminated golden prescription parchment scroll on pure #000000 black background' },
  },
  ep_w01_zeigarnik_list: {
    left:   { key: 'prop_redline_gauge',   label: '爆表红线仪盘', prompt: 'Cinema4D Octane render luxury obsidian tachometer gauge hitting glowing redline on pure #000000 black background' },
    center: { key: 'prop_fountain_list',   label: '鎏金钢笔卸荷单', prompt: 'Cinema4D Octane render matte black and 18k gold fountain pen on leather brass clipboard with glowing checklist on pure #000000 black background' },
    right:  { key: 'prop_pocket_watch',    label: '两分钟黄金表', prompt: 'Cinema4D Octane render antique gold skeleton pocket watch on pure #000000 black background' },
  },
};

const UNIVERSE_FALLBACK_TRIADS = {
  A: DEFAULT_PROP_TRIADS.ep_w01_zeigarnik_list,
  B: DEFAULT_PROP_TRIADS.ep_c01_emotional_bid,
  C: DEFAULT_PROP_TRIADS.ep_c02_attribution_bias,
  D: DEFAULT_PROP_TRIADS.ep_s01_spotlight_freedom,
  E: DEFAULT_PROP_TRIADS.ep_s02_fawn_boundary,
};

export function runStage1PlanAndScript(ep, strategy, runDir) {
  fs.mkdirSync(runDir, { recursive: true });
  const props = ep.propTriad || DEFAULT_PROP_TRIADS[ep.id] || UNIVERSE_FALLBACK_TRIADS[ep.universe || 'A'];

  const subByScene = {
    S01: ep.hookS01, S02: ep.hookS02, S03: `人性定律 ◆ 棱镜档案 · ${ep.archiveNo}`,
    S04: `${ep.lawCn} (${ep.lawEn})`, S05: ep.scene05, S06: ep.scene06, S07: ep.scene07,
    S08: ep.scene08, S09: `【强卡点大字】${ep.drop1Cold}`, S10: `【熔金反转大字】${ep.drop1GoldA} · ${ep.drop1GoldB}`,
    S11: ep.scene11, S12: ep.scene12, S13: ep.scene13, S14: ep.scene14, S15: ep.scene15,
    S16: ep.scene16, S17: `【最高峰核爆大字】${ep.drop2A} → ${ep.drop2B}`,
    S18: `${ep.payoffLeftTop} vs ${ep.payoffRightTop}`, S19: `${ep.abLeftTitle} vs ${ep.abRightTitle}`,
    S20: `${ep.epigram1} ${ep.epigram2}`,
  };

  const storyboard = SCENE_TIMELINE.map((sc) => ({
    ...sc,
    copy: subByScene[sc.id] || '',
    propUsed:
      sc.id === 'S03' ? 'prop_prism' :
      ['S01', 'S02', 'S07', 'S11'].includes(sc.id) ? props.left.key :
      ['S06', 'S09', 'S10', 'S13', 'S17'].includes(sc.id) ? props.center.key :
      ['S14', 'S15', 'S18', 'S19'].includes(sc.id) ? props.right.key : 'cinema_stage',
  }));

  const plan = {
    stage: 1,
    episodeId: ep.id,
    archiveNo: ep.archiveNo,
    lawCn: ep.lawCn,
    lawEn: ep.lawEn,
    track: ep.track,
    universe: ep.universe,
    shortTitle: ep.shortTitle,
    citation: ep.citation,
    strategyDirectives: strategy?.engineDirectives || {},
    audioTrack: 'Chaikovsky #2 Radio Edit (33.0s -> 81.0s, 48.00s exact, 132.00 BPM)',
    propTriad: props,
    storyboard,
    episode: { ...ep, propTriad: props },
  };

  const md = [
    `# 🎬 Stage 1 策划定案与 20 镜 Cinema4D 分镜脚本 — 《${ep.lawCn}》`,
    '',
    `- **档案编号**：棱镜档案 · ${ep.archiveNo}｜**赛道**：\`${ep.track}\`｜**视觉宇宙**：\`U-${ep.universe}\``,
    `- **人情味短标题**：${ep.shortTitle}`,
    `- **学术锚点**：${ep.citation}`,
    `- **锁定配乐**：${plan.audioTrack}`,
    `- **定制 Cinema4D 实拍级 3D 道具三件套**：`,
    `  1. 左侧冲突道具：\`${props.left.key}\`（${props.left.label}）`,
    `  2. 中央破局主道具：\`${props.center.key}\`（${props.center.label}）`,
    `  3. 右侧掌控收尾道具：\`${props.right.key}\`（${props.right.label}）`,
    '',
    '## 20 镜毫秒级卡点分镜表',
    '',
    '| 镜号 | 时间区间(s) | 锁死重鼓(s) | 画面与 Cinema4D 道具编排 | 文案/砸屏字 |',
    '| :---: | :---: | :---: | :--- | :--- |',
    ...storyboard.map(s => `| ${s.id} | ${s.t0.toFixed(2)}–${s.t1.toFixed(2)} | \`${s.beat.toFixed(3)}s\` | ${s.role}（\`${s.propUsed}\`） | ${s.copy} |`),
    '',
  ].join('\n');

  fs.writeFileSync(path.join(runDir, 'stage1_plan.json'), JSON.stringify(plan, null, 2), 'utf-8');
  fs.writeFileSync(path.join(runDir, 'stage1_plan_and_script.md'), md, 'utf-8');
  return plan;
}

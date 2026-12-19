// ============================================================
// MUSE BOX · 3D 空间光尘粒子变幻背景与卡片 3D 视差光影接入层
// 升级为真 3D 透视粒子星阵变幻（星环/花冠/星心/银河/极光丝绸）+ 鼠标光尘拖尾 + 3D 物理倾斜
// ============================================================

import { initSpatialBackdrop, initTilt3D } from './spatial3d.js';

export function initLivingBackdrop(canvasId = 'ambientBackdrop') {
  const engine = initSpatialBackdrop({
    canvasId,
    palette: 'cream',
    shapes: ['torus', 'lotus', 'heart', 'helix', 'wave'],
    particleCount: 140,
    autoMorphMs: 9200,
    connectDist: 88,
    showSwitcher: true
  });

  // 为全馆面板卡片与展台注入 3D 物理微倾 + 动态镜面扫光
  initTilt3D('.artifact-card, .album-card, .ctrl-group, .prompt-kit-card', 5.2);

  return {
    setAtmosphere: (mode) => {
      if (!engine) return;
      if (mode === 'muse') engine.morphTo('lotus');
      else if (mode === 'card') engine.morphTo('heart');
      else if (mode === 'paper') engine.morphTo('wave');
      else if (mode === 'coupon') engine.morphTo('torus');
    },
    morphNext: () => engine?.nextMorph?.()
  };
}

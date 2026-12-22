// ============================================================
// CLIENT-SIDE 3D ORBIT GIF RECORDER · 零依赖纯前端 3D 立体书 360° 动图生成器
// 特性：
//   1. 自动优雅慢速环视 360°（约 9.2 秒一圈，42 帧丝滑画面），零外链依赖，纯本地计算
//   2. 内置中位切分（Median-Cut）256 色自适应调色板 + 标准 LZW GIF89a 编码，完美还原纸艺暖色
//   3. 生成后弹出动图预览窗：电脑/安卓支持一键下载 .gif，iPhone/微信支持直接长按保存到相册！
// ============================================================

function buildMedianCutPalette(rgbaList, maxColors = 256) {
  const samples = [];
  for (let f = 0; f < rgbaList.length; f += 2) {
    const d = rgbaList[f];
    for (let i = 0; i < d.length; i += 24) {
      samples.push([d[i], d[i + 1], d[i + 2]]);
    }
  }
  const boxes = [samples];
  while (boxes.length < maxColors) {
    let bestIdx = -1, bestSpan = -1, bestCh = 0;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.length < 2) continue;
      let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0;
      for (let j = 0; j < b.length; j++) {
        const p = b[j];
        if (p[0] < rMin) rMin = p[0]; if (p[0] > rMax) rMax = p[0];
        if (p[1] < gMin) gMin = p[1]; if (p[1] > gMax) gMax = p[1];
        if (p[2] < bMin) bMin = p[2]; if (p[2] > bMax) bMax = p[2];
      }
      const spans = [rMax - rMin, gMax - gMin, bMax - bMin];
      const ch = spans[0] >= spans[1] && spans[0] >= spans[2] ? 0 : (spans[1] >= spans[2] ? 1 : 2);
      if (spans[ch] > bestSpan) { bestSpan = spans[ch]; bestIdx = i; bestCh = ch; }
    }
    if (bestIdx < 0 || bestSpan === 0) break;
    const box = boxes.splice(bestIdx, 1)[0];
    box.sort((a, b) => a[bestCh] - b[bestCh]);
    const mid = box.length >> 1;
    boxes.push(box.slice(0, mid), box.slice(mid));
  }
  const pal = new Uint8Array(256 * 3);
  for (let i = 0; i < boxes.length && i < 256; i++) {
    const b = boxes[i];
    let r = 0, g = 0, bl = 0;
    for (let j = 0; j < b.length; j++) { r += b[j][0]; g += b[j][1]; bl += b[j][2]; }
    const n = b.length || 1;
    pal[i * 3] = Math.round(r / n);
    pal[i * 3 + 1] = Math.round(g / n);
    pal[i * 3 + 2] = Math.round(bl / n);
  }
  return { pal, count: Math.min(256, boxes.length) };
}

function mapFrameToPalette(rgba, pal, count) {
  const n = rgba.length >> 2;
  const out = new Uint8Array(n);
  const cache = new Int16Array(32768).fill(-1);
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let idx = cache[key];
    if (idx < 0) {
      let best = 0, bestD = 1e9;
      for (let c = 0; c < count; c++) {
        const dr = r - pal[c * 3], dg = g - pal[c * 3 + 1], db = b - pal[c * 3 + 2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestD) { bestD = d; best = c; if (d === 0) break; }
      }
      idx = best;
      cache[key] = idx;
    }
    out[i] = idx;
  }
  return out;
}

function lzwEncode(indices, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out = [minCodeSize];
  const sub = [];
  let bitBuf = 0, bitCnt = 0;

  function emit(code, size) {
    bitBuf |= (code << bitCnt);
    bitCnt += size;
    while (bitCnt >= 8) {
      sub.push(bitBuf & 0xff);
      if (sub.length === 255) { out.push(255, ...sub); sub.length = 0; }
      bitBuf >>= 8;
      bitCnt -= 8;
    }
  }

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const table = new Map();
  emit(clearCode, codeSize);

  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = table.get(key);
    if (hit !== undefined) {
      prefix = hit;
    } else {
      emit(prefix, codeSize);
      if (nextCode < 4096) {
        table.set(key, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clearCode, codeSize);
        table.clear();
        codeSize = minCodeSize + 1;
        nextCode = eoiCode + 1;
      }
      prefix = k;
    }
  }
  emit(prefix, codeSize);
  emit(eoiCode, codeSize);
  if (bitCnt > 0) sub.push(bitBuf & 0xff);
  if (sub.length) out.push(sub.length, ...sub);
  out.push(0);
  return out;
}

function encodeGif89a(width, height, rgbaFrames, delayCs = 14) {
  const { pal, count } = buildMedianCutPalette(rgbaFrames, 256);
  const bytes = [];
  const pushStr = (s) => { for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i)); };
  const push16 = (v) => { bytes.push(v & 0xff, (v >> 8) & 0xff); };

  // Header + Logical Screen Descriptor
  pushStr('GIF89a');
  push16(width); push16(height);
  bytes.push(0xf7, 0, 0); // GCT flag=1, color res=7, size=7 (256 colors)
  for (let i = 0; i < pal.length; i++) bytes.push(pal[i]);

  // NETSCAPE 2.0 infinite loop block
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (let f = 0; f < rgbaFrames.length; f++) {
    const idx = mapFrameToPalette(rgbaFrames[f], pal, count);
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x00);
    push16(delayCs);
    bytes.push(0x00, 0x00);
    // Image Descriptor
    bytes.push(0x2c);
    push16(0); push16(0); push16(width); push16(height);
    bytes.push(0x00);
    // Image Data
    const lzw = lzwEncode(idx, 8);
    for (let i = 0; i < lzw.length; i++) bytes.push(lzw[i]);
  }
  bytes.push(0x3b);
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

export async function record3DOrbitGif(book3d, title, onProgress) {
  const srcCanvas = book3d.getCanvas();
  const outW = 440;
  const outH = Math.round((srcCanvas.height / srcCanvas.width) * outW) || 326;
  const tmp = document.createElement('canvas');
  tmp.width = outW; tmp.height = outH;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });

  const prev = book3d.getCameraAngle();
  const frames = [];
  const totalFrames = 42; // 42 帧 × 0.22s ≈ 9.24 秒/圈，缓慢优雅看清每处细节

  for (let i = 0; i < totalFrames; i++) {
    const yaw = prev.yaw + (i / totalFrames) * Math.PI * 2;
    book3d.setCameraAngle(yaw, prev.pitch, prev.dist);
    book3d.renderFrame();
    ctx.drawImage(srcCanvas, 0, 0, outW, outH);
    frames.push(ctx.getImageData(0, 0, outW, outH).data);
    onProgress?.(Math.round(((i + 1) / (totalFrames + 5)) * 100));
    await new Promise(r => setTimeout(r, 12));
  }

  // Restore original angle
  book3d.setCameraAngle(prev.yaw, prev.pitch, prev.dist);
  book3d.renderFrame();

  onProgress?.(92);
  await new Promise(r => setTimeout(r, 20));
  const blob = encodeGif89a(outW, outH, frames, 22);
  onProgress?.(100);

  const url = URL.createObjectURL(blob);
  const safeName = String(title || '3D绘本').replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, '').slice(0, 24);
  showGifPreviewModal(url, `纸上花园_3D动图_${safeName}.gif`, title);
  return url;
}

function showGifPreviewModal(url, filename, title) {
  const old = document.getElementById('paGifModal');
  if (old) old.remove();
  const bg = document.createElement('div');
  bg.id = 'paGifModal';
  bg.style.cssText = 'position:fixed;inset:0;background:rgba(28,22,17,.56);backdrop-filter:blur(8px);z-index:9995;display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,"PingFang SC",sans-serif;';
  bg.innerHTML = `
    <div style="background:#FFFDF9;border:1px solid #E3D8C6;border-radius:22px;max-width:440px;width:100%;padding:20px 18px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.22);position:relative;">
      <button type="button" id="paGifClose" style="position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;border:1px solid #DDD1BE;background:#FAF6EE;color:#5D5348;cursor:pointer;font-size:16px;font-weight:700;">×</button>
      <div style="font-size:11px;letter-spacing:1.6px;color:#B88B4A;font-weight:800;font-family:Georgia,serif;">360° 3D POP-UP GIF</div>
      <h3 style="font-size:17px;color:#1D4536;margin:4px 0 10px;font-family:Georgia,'Songti SC',serif;">3D 旋转动图已生成</h3>
      <img src="${url}" alt="${title}" style="width:100%;border-radius:14px;border:1px solid #E5DAC8;display:block;margin-bottom:10px;" />
      <p style="font-size:12px;color:#6E6256;margin-bottom:12px;line-height:1.5;">电脑/安卓可直接点击下方下载；苹果手机或微信内，<b>长按上方动图即可保存到相册</b>～</p>
      <a href="${url}" download="${filename}" style="display:inline-block;width:100%;background:#1D4536;color:#FFFDF8;text-decoration:none;padding:10px 16px;border-radius:12px;font-size:13.5px;font-weight:700;">保存 3D 动图 (.gif)</a>
    </div>
  `;
  document.body.appendChild(bg);
  const close = () => { bg.remove(); };
  bg.querySelector('#paGifClose').addEventListener('click', close);
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
}

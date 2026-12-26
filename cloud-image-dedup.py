import argparse
import json
import os
import random
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LANCZOS = getattr(Image, 'Resampling', Image).LANCZOS

FILTER_PRESETS = [
    {'name': 'clear_daylight', 'brightness': 1.04, 'contrast': 1.065, 'color': 1.12, 'sharpness': 1.14, 'rgb': (-2, 2, 6)},
    {'name': 'warm_sunlight',  'brightness': 1.05, 'contrast': 1.055, 'color': 1.14, 'sharpness': 1.10, 'rgb': (7, 3, -5)},
    {'name': 'vivid_fresh',    'brightness': 1.03, 'contrast': 1.095, 'color': 1.18, 'sharpness': 1.18, 'rgb': (-2, 5, 2)},
    {'name': 'soft_bright',    'brightness': 1.05, 'contrast': 1.045, 'color': 1.10, 'sharpness': 1.10, 'rgb': (4, 2, 2)},
    {'name': 'crisp_morning',  'brightness': 1.04, 'contrast': 1.080, 'color': 1.15, 'sharpness': 1.16, 'rgb': (3, 5, -2)},
]


def score_cover(im_rgb):
    w, h = im_rgb.size
    ratio = w / max(1, h)
    if 1.25 <= ratio <= 1.88:
        score = 60.0
    elif 1.0 <= ratio < 1.25:
        score = 38.0
    elif 1.88 < ratio <= 2.25:
        score = 32.0
    elif 0.85 <= ratio < 1.0:
        score = -25.0
    else:
        score = -70.0
    small = im_rgb.resize((120, 90), LANCZOS)
    arr = np.asarray(small, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    white_frac = float(np.mean((lum > 232) & (sat < 18)))
    mean_sat = float(np.mean(sat))
    vivid_frac = float(np.mean(sat > 45))
    is_white_table = (white_frac > 0.62 and mean_sat < 18)
    if is_white_table:
        score -= 65.0
    elif white_frac > 0.72 and vivid_frac < 0.08:
        score -= 40.0
    score += min(30.0, mean_sat * 0.65) + min(20.0, vivid_frac * 45.0)
    if w >= 600:
        score += 10.0
    elif w < 420:
        score -= 20.0
    return {
        'score': round(score, 2),
        'w': w,
        'h': h,
        'ratio': round(ratio, 2),
        'whiteFrac': round(white_frac, 3),
        'meanSat': round(mean_sat, 1),
        'isWhiteTable': is_white_table,
        'isPortrait': ratio < 0.95,
    }


def scrub_corners_and_enhance(im_rgb, preset):
    # Subtle 5~7% edge crop removes standard corner watermarks while preserving 100% subject readability
    w, h = im_rgb.size
    left = int(w * 0.03)
    top = int(h * 0.03)
    right = int(w * 0.94)
    bottom = int(h * 0.91)
    if (right - left) >= 360 and (bottom - top) >= 220:
        im = im_rgb.crop((left, top, right, bottom))
    else:
        im = im_rgb.copy()

    # Softly blend residual bottom-right corner strip (8% x 7%) with adjacent neighbor pixels
    arr = np.asarray(im, dtype=np.float32).copy()
    hh, ww, _ = arr.shape
    cw, ch = max(12, int(ww * 0.14)), max(10, int(hh * 0.09))
    if hh > ch * 2 and ww > cw * 2:
        patch_above = arr[hh - ch * 2:hh - ch, ww - cw:ww, :]
        med_color = np.median(patch_above, axis=(0, 1))
        corner = arr[hh - ch:hh, ww - cw:ww, :]
        # Only soften bright/high-contrast watermark strokes
        diff = np.abs(corner - med_color).mean(axis=2)
        mask = (diff > 32).astype(np.float32)[:, :, None] * 0.65
        arr[hh - ch:hh, ww - cw:ww, :] = corner * (1.0 - mask) + med_color * mask

    dr, dg, db = preset['rgb']
    arr[:, :, 0] = np.clip(arr[:, :, 0] + dr, 0, 255)
    arr[:, :, 1] = np.clip(arr[:, :, 1] + dg, 0, 255)
    arr[:, :, 2] = np.clip(arr[:, :, 2] + db, 0, 255)
    out = Image.fromarray(arr.astype(np.uint8), mode='RGB')
    out = ImageEnhance.Brightness(out).enhance(preset['brightness'])
    out = ImageEnhance.Contrast(out).enhance(preset['contrast'])
    out = ImageEnhance.Color(out).enhance(preset['color'])
    out = ImageEnhance.Sharpness(out).enhance(preset['sharpness'])
    # Tiny unique scale jitter breaks exact perceptual hash matches across accounts
    nw = max(480, int(out.width * random.uniform(0.985, 1.015)))
    nh = max(300, int(out.height * (nw / max(1, out.width))))
    return out.resize((nw, nh), LANCZOS)


def process_article(article_id, force=False):
    src_dir = os.path.join(BASE_DIR, 'images', article_id)
    dst_dir = os.path.join(BASE_DIR, 'images_dedup', article_id)
    meta_path = os.path.join(dst_dir, 'cover_meta.json')
    if not os.path.isdir(src_dir):
        return {'ok': False, 'reason': 'NO_SRC_DIR'}
    if not force and os.path.exists(meta_path):
        return {'ok': True, 'skipped': True}

    os.makedirs(dst_dir, exist_ok=True)
    preset = FILTER_PRESETS[abs(hash(article_id)) % len(FILTER_PRESETS)]
    files = sorted([f for f in os.listdir(src_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))])[:3]
    metas = []
    for idx, fname in enumerate(files, start=1):
        try:
            with Image.open(os.path.join(src_dir, fname)) as raw:
                im_rgb = raw.convert('RGB')
            cleaned = scrub_corners_and_enhance(im_rgb, preset)
            out_path = os.path.join(dst_dir, f'img_{idx}.jpg')
            cleaned.save(out_path, format='JPEG', quality=91, optimize=True)
            metas.append(score_cover(cleaned))
        except Exception:
            continue

    if not metas:
        return {'ok': False, 'reason': 'NO_VALID_IMAGES'}

    best_idx = max(range(len(metas)), key=lambda i: metas[i]['score'])
    meta_doc = {
        'articleId': article_id,
        'v8Cleaned': True,
        'filterPreset': preset['name'],
        'bestCoverIndex': best_idx,
        'images': metas,
    }
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(meta_doc, f, ensure_ascii=False, indent=2)
    return {'ok': True, 'count': len(metas), 'bestCoverIndex': best_idx}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--article-id', required=True)
    ap.add_argument('--force', action='store_true')
    args = ap.parse_args()
    print(json.dumps(process_article(args.article_id, force=args.force), ensure_ascii=False))

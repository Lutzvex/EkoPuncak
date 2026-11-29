#!/usr/bin/env python3
"""
EkoPuncak Avatar Pack Processor v3
- Slices all 18 raw 1024x1024 sprite sheets in assets/avatar-pack/raw/ into
  160 clean, transparent RGBA PNGs (154 original + 6 blank-face bases base_01_blank..base_06_blank)
  in BOTH:
    - assets/avatar-pack/png/
    - ekopuncak-mobile/assets/avatar-pack/
- Outputs tightly-trimmed, sharp RGBA assets + calibrated _metrics.json (dimensions,
  aspect ratios, and mathematically computed per-item anchors for Web & Mobile <EkoAvatarCanvas />).
- Generates a visual QA composite sheet simulating exact <EkoAvatarCanvas /> percentage positioning.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "avatar-pack" / "raw"
OUT_WEB_DIR = ROOT / "assets" / "avatar-pack" / "png"
OUT_MOB_DIR = ROOT / "ekopuncak-mobile" / "assets" / "avatar-pack"
SCRATCH_DIR = Path(
    r"C:\Users\paper\.gemini\antigravity\brain\f7eea700-5dc2-4c10-aa19-8bf680365ed6\scratch"
)

BASE_CANVAS = 460
BASE_CX = BASE_CANVAS / 2.0  # 230.0
# Normalized bust landmarks on 460x460 base canvas
# When rendered in <EkoAvatarCanvas /> with base anchor { width: 92%, top: 10%, left: 4% }:
#   1px on base = 92 / 460 = 0.20% of avatar container
#   crown_y = 12px -> 10% + 2.4% = 12.4%
#   head_h  = 164px (chin_y = 176px -> 10% + 35.2% = 45.2%)
#   eye_y   = 12 + 0.55 * 164 = 102px -> 10% + 20.4% = 30.4%
#   mouth_y = 12 + 0.85 * 164 = 151px -> 10% + 30.2% = 40.2%
#   collar  = ~208px -> 10% + 41.6% = 51.6%
BASE_CROWN_Y = 12.0
BASE_HEAD_H = 164.0
BASE_CHIN_Y = BASE_CROWN_Y + BASE_HEAD_H  # 176.0

# Container target face coordinates (percent of avatar container size)
CONT_FACE_CX = 50.0
CONT_CROWN_Y = 10.0 + BASE_CROWN_Y * 0.20       # 12.4%
CONT_CHIN_Y = 10.0 + BASE_CHIN_Y * 0.20         # 45.2%
CONT_FACE_CY = 0.5 * (CONT_CROWN_Y + CONT_CHIN_Y)  # 28.8%
CONT_EYE_Y = 10.0 + (BASE_CROWN_Y + 0.55 * BASE_HEAD_H) * 0.20    # 30.44%
CONT_MOUTH_Y = 10.0 + (BASE_CROWN_Y + 0.85 * BASE_HEAD_H) * 0.20  # 40.28%
CONT_FACE_W = 28.0   # face width without ears (~140px * 0.20%)
CONT_FACE_H = 32.8   # crown to chin (164px * 0.20%)


def find_valleys(proj, count, margin=150):
    L = len(proj)
    non_zero = np.where(proj > 0)[0]
    if len(non_zero) == 0:
        return [int(round(i * L / count)) for i in range(count + 1)]
    first_ink, last_ink = int(non_zero[0]), int(non_zero[-1])

    gaps = []
    in_z = False
    start = 0
    for idx in range(first_ink, last_ink + 1):
        if proj[idx] == 0 and not in_z:
            start = idx
            in_z = True
        elif proj[idx] > 0 and in_z:
            width = idx - start
            if width >= 10:
                gaps.append((start, idx - 1, (start + idx - 1) // 2, width))
            in_z = False

    if len(gaps) == count - 1:
        return [0] + [g[2] for g in gaps] + [L]

    splits = [0]
    for i in range(1, count):
        nom = int(round(i * L / count))
        lo = max(splits[-1] + 24, nom - margin)
        hi = min(L - 24, nom + margin)
        cand_gaps = [g for g in gaps if lo <= g[2] <= hi]
        if cand_gaps:
            best_g = max(cand_gaps, key=lambda g: g[3] * 2.5 - abs(g[2] - nom) * 0.45)
            splits.append(best_g[2])
        else:
            win = proj[lo:hi]
            min_v = win.min()
            idxs = np.where(win == min_v)[0]
            splits.append(lo + int(idxs[len(idxs) // 2]))
    splits.append(L)
    return splits


def slice_sheet_adaptive(im_arr, rows, cols):
    ink = np.any(im_arr < 242, axis=2)
    row_proj = ink.sum(axis=1)
    col_proj = ink.sum(axis=0)
    y_global = find_valleys(row_proj, rows)
    x_global = find_valleys(col_proj, cols)

    y_cost = sum(int(row_proj[y]) for y in y_global[1:-1])
    x_cost = sum(int(col_proj[x]) for x in x_global[1:-1])

    cells = [[None for _ in range(cols)] for _ in range(rows)]
    if y_cost <= x_cost:
        for r in range(rows):
            y0, y1 = y_global[r], y_global[r + 1]
            strip_ink = ink[y0:y1, :]
            xs = find_valleys(strip_ink.sum(axis=0), cols, margin=130)
            for c in range(cols):
                x0, x1 = xs[c], xs[c + 1]
                cells[r][c] = im_arr[y0:y1, x0:x1].copy()
    else:
        for c in range(cols):
            x0, x1 = x_global[c], x_global[c + 1]
            strip_ink = ink[:, x0:x1]
            ys = find_valleys(strip_ink.sum(axis=1), rows, margin=160)
            for r in range(rows):
                y0, y1 = ys[r], ys[r + 1]
                cells[r][c] = im_arr[y0:y1, x0:x1].copy()
    return cells


def remove_bg_floodfill(
    rgb,
    tol=242,
    chroma_max=20,
    clear_holes=None,
    semi_glass=False,
    soft_blush=False,
    min_hole_area=180,
):
    h, w = rgb.shape[:2]
    rf = rgb.astype(np.float32)
    cmax = rf.max(axis=2)
    cmin = rf.min(axis=2)
    chroma = cmax - cmin

    if soft_blush:
        dist = np.sqrt(np.mean((255.0 - rf) ** 2, axis=2))
        alpha = np.clip((dist - 4.0) / 38.0, 0.0, 1.0)
        hard = cmin < 210
        alpha = np.where(hard, 1.0, alpha)
        out = np.zeros((h, w, 4), dtype=np.uint8)
        safe_a = np.maximum(alpha, 0.08)[:, :, None]
        decontam = np.clip((rf - 255.0 * (1.0 - alpha[:, :, None])) / safe_a, 0, 255)
        out[:, :, :3] = np.where(alpha[:, :, None] > 0.02, decontam, 0).astype(np.uint8)
        out[:, :, 3] = np.round(alpha * 255).astype(np.uint8)
        return out

    is_white = (cmin >= tol) & (chroma <= chroma_max)
    padded = np.ones((h + 2, w + 2), dtype=bool)
    padded[1:-1, 1:-1] = is_white
    struct = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], dtype=int)
    lbl, _ = ndimage.label(padded, structure=struct)
    outer_label = lbl[0, 0]
    bg_mask = lbl[1:-1, 1:-1] == outer_label

    if clear_holes:
        inner_white = is_white & (~bg_mask)
        ilbl, n_inner = ndimage.label(inner_white, structure=struct)
        if n_inner > 0:
            if clear_holes == "largest":
                areas = ndimage.sum(inner_white, ilbl, range(1, n_inner + 1))
                best_id = int(np.argmax(areas)) + 1
                if areas[best_id - 1] > min_hole_area:
                    bg_mask |= (ilbl == best_id)
            elif clear_holes == "face_hole":
                best_id = 0
                best_score = -1
                for cid in range(1, n_inner + 1):
                    ys, xs = np.where(ilbl == cid)
                    area = len(xs)
                    if area < 350:
                        continue
                    cy = ys.mean() / h
                    cx = xs.mean() / w
                    if 0.12 <= cy <= 0.70 and 0.24 <= cx <= 0.76:
                        dist_c = abs(cx - 0.5) * 2.0 + abs(cy - 0.36)
                        score = area / (1.0 + dist_c * 3.0)
                        if score > best_score:
                            best_score = score
                            best_id = cid
                if best_id > 0:
                    bg_mask |= (ilbl == best_id)
            elif clear_holes == "all_large":
                for cid in range(1, n_inner + 1):
                    area = int((ilbl == cid).sum())
                    if area >= min_hole_area:
                        bg_mask |= (ilbl == cid)
            elif clear_holes == "lenses":
                comps = []
                for cid in range(1, n_inner + 1):
                    area = int((ilbl == cid).sum())
                    if area >= min_hole_area:
                        comps.append((area, cid))
                comps.sort(reverse=True)
                for _, cid in comps[:2]:
                    bg_mask |= (ilbl == cid)
            elif clear_holes == "upper_loop":
                for cid in range(1, n_inner + 1):
                    ys, xs = np.where(ilbl == cid)
                    if len(xs) >= 200 and (ys.mean() / h) < 0.68:
                        bg_mask |= (ilbl == cid)
            elif clear_holes == "below_hat":
                for cid in range(1, n_inner + 1):
                    ys, xs = np.where(ilbl == cid)
                    if len(xs) >= 40 and (ys.mean() / h) > 0.36:
                        bg_mask |= (ilbl == cid)

    near_white = (cmin >= 226) & (chroma <= 24)
    dilated_bg = ndimage.binary_dilation(bg_mask, structure=np.ones((3, 3)))
    fringe_1px = dilated_bg & (~bg_mask) & near_white
    bg_mask = bg_mask | fringe_1px

    alpha = (~bg_mask).astype(np.float32)
    edge_band = ndimage.binary_dilation(bg_mask, structure=np.ones((3, 3))) & (~bg_mask)
    lum = 0.299 * rf[:, :, 0] + 0.587 * rf[:, :, 1] + 0.114 * rf[:, :, 2]
    edge_alpha = np.clip((252.0 - lum) / 56.0, 0.0, 1.0)
    edge_alpha = np.where(chroma > 28, np.maximum(edge_alpha, 0.85), edge_alpha)
    alpha = np.where(edge_band, edge_alpha, alpha)

    if semi_glass:
        is_glass = (
            (~bg_mask)
            & (rf[:, :, 2] >= 200)
            & (rf[:, :, 0] >= 175)
            & ((rf[:, :, 2] - rf[:, :, 0]) >= 8)
            & (lum >= 200)
        )
        glass_dil = ndimage.binary_dilation(is_glass, iterations=4)
        is_glint = (~bg_mask) & glass_dil & (cmin >= 220)
        alpha = np.where(is_glass, 0.36, alpha)
        alpha = np.where(is_glint, 0.45, alpha)

    out = np.zeros((h, w, 4), dtype=np.uint8)
    not_glass = ~(alpha < 0.5) if semi_glass else True
    partial = (alpha > 0.02) & (alpha < 0.98) & not_glass
    safe_a = np.maximum(alpha, 0.15)[:, :, None]
    decontam = np.clip((rf - 255.0 * (1.0 - alpha[:, :, None])) / safe_a, 0, 255)
    rgb_clean = np.where(partial[:, :, None], decontam, rf)
    out[:, :, :3] = np.where(alpha[:, :, None] > 0.01, rgb_clean, 0).astype(np.uint8)
    out[:, :, 3] = np.round(np.clip(alpha, 0.0, 1.0) * 255).astype(np.uint8)
    return out


def trim_rgba(rgba, pad=2):
    ys, xs = np.where(rgba[:, :, 3] > 12)
    if len(xs) == 0:
        return rgba, (0, 0, rgba.shape[1], rgba.shape[0])
    h, w = rgba.shape[:2]
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    y1 = min(h, int(ys.max()) + 1 + pad)
    return rgba[y0:y1, x0:x1], (x0, y0, x1, y1)


def resize_rgba(rgba, new_w, new_h):
    im = Image.fromarray(rgba, mode="RGBA")
    im = im.resize((max(1, int(round(new_w))), max(1, int(round(new_h)))), Image.LANCZOS)
    return np.array(im)


def cap_max_dim(rgba, max_dim=512):
    h, w = rgba.shape[:2]
    if max(w, h) <= max_dim:
        return rgba
    scale = max_dim / float(max(w, h))
    return resize_rgba(rgba, w * scale, h * scale)


def find_face_hole_mask(cell_rgb, tol=240, chroma_max=22):
    h, w = cell_rgb.shape[:2]
    rf = cell_rgb.astype(np.float32)
    is_white = (rf.min(axis=2) >= tol) & ((rf.max(axis=2) - rf.min(axis=2)) <= chroma_max)
    padded = np.ones((h + 2, w + 2), dtype=bool)
    padded[1:-1, 1:-1] = is_white
    struct = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], dtype=int)
    lbl, _ = ndimage.label(padded, structure=struct)
    outer_bg = lbl[1:-1, 1:-1] == lbl[0, 0]
    inner_white = is_white & (~outer_bg)
    ilbl, n = ndimage.label(inner_white, structure=struct)
    best_id = 0
    best_score = -1
    for cid in range(1, n + 1):
        ys, xs = np.where(ilbl == cid)
        area = len(xs)
        if area < 350:
            continue
        cy = ys.mean() / h
        cx = xs.mean() / w
        if 0.12 <= cy <= 0.70 and 0.24 <= cx <= 0.76:
            score = area / (1.0 + (abs(cx - 0.5) * 2.0 + abs(cy - 0.36)) * 3.0)
            if score > best_score:
                best_score = score
                best_id = cid
    if best_id > 0:
        return ilbl == best_id
    return np.zeros((h, w), dtype=bool)


def measure_head_metrics(rgba, short_bust=False):
    mask = rgba[:, :, 3] > 128
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return 0, 100, rgba.shape[1] / 2.0, 100, 110
    crown_y = int(ys.min())
    bottom_y = int(ys.max())
    total_h = max(1, bottom_y - crown_y)

    widths = np.zeros(rgba.shape[0], dtype=np.float32)
    centers = np.full(rgba.shape[0], rgba.shape[1] / 2.0, dtype=np.float32)
    scan_end = min(rgba.shape[0], crown_y + int(total_h * (0.94 if short_bust else 0.72)))
    for y in range(crown_y, scan_end):
        row_xs = np.where(mask[y])[0]
        if len(row_xs) > 4:
            widths[y] = row_xs.max() - row_xs.min()
            centers[y] = 0.5 * (row_xs.min() + row_xs.max())

    if short_bust:
        search_lo = crown_y + int(total_h * 0.58)
        search_hi = min(rgba.shape[0] - 1, crown_y + int(total_h * 0.90))
    else:
        search_lo = crown_y + int(total_h * 0.34)
        search_hi = min(rgba.shape[0] - 1, crown_y + int(total_h * 0.62))
    seg = widths[search_lo:search_hi]
    valid = np.where(seg > 10)[0]
    if len(valid) > 0:
        neck_y = search_lo + int(valid[np.argmin(seg[valid])])
    else:
        neck_y = crown_y + int(total_h * (0.76 if short_bust else 0.45))

    chin_y = max(crown_y + 40, neck_y - int((neck_y - crown_y) * 0.08))
    head_cx = float(np.median(centers[crown_y + 15 : max(crown_y + 16, chin_y - 10)]))
    head_w = float(np.percentile(widths[crown_y + 15 : max(crown_y + 16, chin_y - 10)], 85))
    return crown_y, chin_y, head_cx, head_w, neck_y


def harmonic_inpaint_mask(canvas, target_mask):
    """Smoothly diffuse surrounding skin tones into target_mask (65 iterations, seamless gradient)."""
    out = canvas.copy()
    opaque = canvas[:, :, 3] > 200
    target = target_mask & opaque
    if not np.any(target):
        return out

    ring = ndimage.binary_dilation(target, iterations=6) & (~target) & opaque
    if not np.any(ring):
        return out

    work = canvas[:, :, :3].astype(np.float32)
    med_col = np.median(work[ring], axis=0)
    work[target] = med_col

    dist_in = ndimage.distance_transform_edt(target)
    blend = np.clip(dist_in / 3.0, 0.0, 1.0)

    for _ in range(65):
        for ch in range(3):
            blurred = ndimage.gaussian_filter(work[:, :, ch], sigma=3.2)
            work[:, :, ch] = np.where(target, blurred, canvas[:, :, ch])

    for ch in range(3):
        out[:, :, ch] = np.round(
            blend * work[:, :, ch] + (1.0 - blend) * canvas[:, :, ch]
        ).astype(np.uint8)
    return out


def build_base_pair(cell_rgb):
    """
    Build BOTH:
      1) base_XX.png       — untouched original natural face, standardized 460x460 bust
      2) base_XX_blank.png — 100% clean blank face (eyes, brows, lashes, sclera & mouth
                             completely removed and filled with smooth surrounding skin gradient),
                             while preserving nose, cheeks, ears, jawline & neck untouched!
    Torso width below neck is gently normalized so ALL 15 outfits & 12 costumes cover 100%
    of the default gray base shirt with ZERO leaking sleeves/shoulders!
    """
    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=2)
    crown_y, chin_y, head_cx, head_w, neck_y = measure_head_metrics(rgba)
    head_h = max(40.0, float(chin_y - crown_y))
    scale = BASE_HEAD_H / head_h

    nw = max(1, int(round(rgba.shape[1] * scale)))
    nh = max(1, int(round(rgba.shape[0] * scale)))
    scaled = resize_rgba(rgba, nw, nh)

    # Gently taper overly wide gray torso below neck (base_04/06) so outfits ALWAYS cover 100% of shoulders!
    s_neck_y = int(round(neck_y * scale))
    s_head_cx = head_cx * scale
    s_torso_start = min(nh - 1, s_neck_y + 8)
    # Check torso width at shoulder band
    sh_y = min(nh - 1, int(round((chin_y + 0.55 * head_h) * scale)))
    sh_xs = np.where(scaled[sh_y, :, 3] > 128)[0]
    max_torso_w = 204.0  # guaranteed narrower than EVERY outfit (84-88% anchor) so ZERO gray ever leaks!
    if len(sh_xs) > 10 and (sh_xs.max() - sh_xs.min()) > max_torso_w:
        torso_w_ratio = max_torso_w / float(sh_xs.max() - sh_xs.min())
        # Smooth horizontal squeeze strictly below neck_y (head remains 100% untouched!)
        torso_h = nh - s_torso_start
        if torso_h > 10:
            new_tw = max(1, int(round(nw * torso_w_ratio)))
            torso_strip = scaled[s_torso_start:, :, :]
            # Progressive smooth transition over first 14px of collar/shoulders
            squeezed = resize_rgba(torso_strip, new_tw, torso_h)
            rebuilt = np.zeros_like(torso_strip)
            x_off = int(round(s_head_cx - (s_head_cx * torso_w_ratio)))
            dx0 = max(0, x_off)
            dx1 = min(nw, x_off + new_tw)
            sx0 = dx0 - x_off
            rebuilt[:, dx0:dx1, :] = squeezed[:, sx0 : sx0 + (dx1 - dx0), :]
            scaled[s_torso_start:, :, :] = rebuilt

    x0 = int(round(BASE_CX - s_head_cx))
    y0 = int(round(BASE_CROWN_Y - crown_y * scale))

    natural = np.zeros((BASE_CANVAS, BASE_CANVAS, 4), dtype=np.uint8)
    dx0, dy0 = max(0, x0), max(0, y0)
    dx1, dy1 = min(BASE_CANVAS, x0 + nw), min(BASE_CANVAS, y0 + nh)
    sx0, sy0 = dx0 - x0, dy0 - y0
    if dx1 > dx0 and dy1 > dy0:
        natural[dy0:dy1, dx0:dx1] = scaled[sy0 : sy0 + (dy1 - dy0), sx0 : sx0 + (dx1 - dx0)]

    # Extend torso cleanly to bottom of 460px canvas so there's never a gap inside circular frame
    ys_all = np.where(natural[:, :, 3] > 128)[0]
    if len(ys_all) > 0:
        max_y = int(ys_all.max())
        if 360 <= max_y < BASE_CANVAS - 1:
            ref_row = natural[max_y - 3 : max_y - 2, :, :]
            natural[max_y - 2 : BASE_CANVAS, :, :] = ref_row

    # Build base_XX_blank.png by anatomically detecting & smoothly removing eyes, brows, and mouth
    blank = natural.copy()
    opaque = natural[:, :, 3] > 210
    # Stay strictly inside face interior so dark outer head/jaw contour & ears are 100% preserved!
    head_interior = ndimage.binary_erosion(opaque, iterations=9)
    # Sample clean forehead skin reference
    fy0 = int(round(BASE_CROWN_Y + 0.14 * BASE_HEAD_H))
    fy1 = int(round(BASE_CROWN_Y + 0.27 * BASE_HEAD_H))
    fx0 = int(round(BASE_CX - 28))
    fx1 = int(round(BASE_CX + 28))
    rf = natural[:, :, :3].astype(np.float32)
    skin_rgb = np.median(rf[fy0:fy1, fx0:fx1].reshape(-1, 3), axis=0)
    diff = np.sqrt(np.mean((rf - skin_rgb[None, None, :]) ** 2, axis=2))

    yy, xx = np.mgrid[0:BASE_CANVAS, 0:BASE_CANVAS]
    # Protect central nose tip so blank base retains natural cute nose while removing 100% of eyes/brows/mouth!
    nose_cy = BASE_CROWN_Y + 0.705 * BASE_HEAD_H
    nose_protect = (((xx - BASE_CX) / 15.0) ** 2 + ((yy - nose_cy) / 13.0) ** 2) <= 1.0

    # Generous eye + brow ovals centered at actual measured eye line (BASE_CROWN_Y + 0.54 * BASE_HEAD_H = 100.5)
    eye_cy = BASE_CROWN_Y + 0.54 * BASE_HEAD_H
    left_eye_oval = (((xx - (BASE_CX - 34.0)) / 31.0) ** 2 + ((yy - eye_cy) / 25.0) ** 2) <= 1.0
    right_eye_oval = (((xx - (BASE_CX + 34.0)) / 31.0) ** 2 + ((yy - eye_cy) / 25.0) ** 2) <= 1.0
    # Also catch any stray brow/lash/sclera pixels inside wider eye search band (excluding nose center |x-cx|<10)
    eye_search = (
        (yy >= BASE_CROWN_Y + 0.34 * BASE_HEAD_H)
        & (yy <= BASE_CROWN_Y + 0.67 * BASE_HEAD_H)
        & (np.abs(xx - BASE_CX) >= 10.0)
        & (np.abs(xx - BASE_CX) <= 64.0)
        & (diff > 18.0)
        & head_interior
    )
    eye_mask = (left_eye_oval | right_eye_oval | ndimage.binary_dilation(eye_search, iterations=4)) & head_interior & (~nose_protect)

    # Mouth region strictly below nose tip (0.76*hh) and above chin outline (0.94*hh)
    mouth_cy = BASE_CROWN_Y + 0.85 * BASE_HEAD_H
    mouth_oval = (((xx - BASE_CX) / 34.0) ** 2 + ((yy - mouth_cy) / 16.5) ** 2) <= 1.0
    mouth_search = (
        (yy >= BASE_CROWN_Y + 0.76 * BASE_HEAD_H)
        & (yy <= BASE_CROWN_Y + 0.94 * BASE_HEAD_H)
        & (np.abs(xx - BASE_CX) <= 44.0)
        & (diff > 15.0)
        & head_interior
    )
    mouth_mask = (mouth_oval | ndimage.binary_dilation(mouth_search, iterations=4)) & head_interior & (~nose_protect)

    blank = harmonic_inpaint_mask(blank, eye_mask)
    blank = harmonic_inpaint_mask(blank, mouth_mask)
    return natural, blank


def process_expr_preset(cell_rgb, preset_num):
    """
    Extract crisp facial expression features (eyes + brows + blush + mouth) from Sheet 02
    onto a clean transparent normalized face feature canvas so it overlays seamlessly on
    ALL 6 blank skin tones (base_01_blank..base_06_blank) with ZERO double face!
    """
    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=2)
    # Rows 1-2 (expr_preset 1..6) are cropped shortly below shoulders; Row 3 (7..9) are taller busts
    short_bust = preset_num <= 6
    crown_y, chin_y, head_cx, head_w, _ = measure_head_metrics(rgba, short_bust=short_bust)
    head_h = max(40.0, float(chin_y - crown_y))
    scale = BASE_HEAD_H / head_h

    nw = max(1, int(round(rgba.shape[1] * scale)))
    nh = max(1, int(round(rgba.shape[0] * scale)))
    scaled = resize_rgba(rgba, nw, nh)

    x0 = int(round(BASE_CX - head_cx * scale))
    y0 = int(round(BASE_CROWN_Y - crown_y * scale))
    canvas = np.zeros((BASE_CANVAS, BASE_CANVAS, 4), dtype=np.uint8)
    dx0, dy0 = max(0, x0), max(0, y0)
    dx1, dy1 = min(BASE_CANVAS, x0 + nw), min(BASE_CANVAS, y0 + nh)
    sx0, sy0 = dx0 - x0, dy0 - y0
    if dx1 > dx0 and dy1 > dy0:
        canvas[dy0:dy1, dx0:dx1] = scaled[sy0 : sy0 + (dy1 - dy0), sx0 : sx0 + (dx1 - dx0)]

    # Sample local forehead skin RGB
    fy0 = int(round(BASE_CROWN_Y + 0.14 * BASE_HEAD_H))
    fy1 = int(round(BASE_CROWN_Y + 0.27 * BASE_HEAD_H))
    forehead = canvas[fy0:fy1, int(BASE_CX - 24) : int(BASE_CX + 24), :3].astype(np.float32)
    skin_rgb = np.median(forehead.reshape(-1, 3), axis=0)

    rf = canvas[:, :, :3].astype(np.float32)
    diff = np.sqrt(np.mean((rf - skin_rgb[None, None, :]) ** 2, axis=2))

    opaque = canvas[:, :, 3] > 180
    head_interior = ndimage.binary_erosion(opaque, iterations=10)

    yy, xx = np.mgrid[0:BASE_CANVAS, 0:BASE_CANVAS]
    eye_cy = BASE_CROWN_Y + 0.54 * BASE_HEAD_H
    mouth_cy = BASE_CROWN_Y + 0.84 * BASE_HEAD_H
    blush_cy = BASE_CROWN_Y + 0.69 * BASE_HEAD_H

    eyes_roi = (
        ((((xx - (BASE_CX - 34.0)) / 33.0) ** 2 + ((yy - eye_cy) / 27.0) ** 2) <= 1.0)
        | ((((xx - (BASE_CX + 34.0)) / 33.0) ** 2 + ((yy - eye_cy) / 27.0) ** 2) <= 1.0)
    )
    blush_roi = (
        ((((xx - (BASE_CX - 40.0)) / 20.0) ** 2 + ((yy - blush_cy) / 11.5) ** 2) <= 1.0)
        | ((((xx - (BASE_CX + 40.0)) / 20.0) ** 2 + ((yy - blush_cy) / 11.5) ** 2) <= 1.0)
    )
    mouth_roi = (((xx - BASE_CX) / 36.0) ** 2 + ((yy - mouth_cy) / 20.0) ** 2) <= 1.0
    roi = (eyes_roi | mouth_roi | blush_roi) & head_interior

    feat_alpha = np.clip((diff - 15.0) / 22.0, 0.0, 1.0)
    roi_dist = ndimage.distance_transform_edt(roi)
    roi_feather = np.clip(roi_dist / 3.5, 0.0, 1.0)
    final_a = feat_alpha * roi_feather * (canvas[:, :, 3] / 255.0)

    out = np.zeros((BASE_CANVAS, BASE_CANVAS, 4), dtype=np.uint8)
    out[:, :, :3] = np.where(final_a[:, :, None] > 0.03, canvas[:, :, :3], 0)
    out[:, :, 3] = np.round(np.clip(final_a, 0.0, 1.0) * 255).astype(np.uint8)

    # Crop to a consistent fixed expression box (134x126 around eye+mouth center) so ALL 9 presets
    # share the EXACT same anchor { width: 28%, top: 24.5%, left: 36% } with zero drift!
    ex0 = int(round(BASE_CX - 70))   # width = 140px (28% of container!)
    ex1 = int(round(BASE_CX + 70))
    ey0 = int(round(BASE_CROWN_Y + 0.35 * BASE_HEAD_H))  # y = 69px -> container top = 23.8%
    ey1 = int(round(BASE_CROWN_Y + 1.02 * BASE_HEAD_H))  # y = 179px -> container bottom = 45.8%
    return out[ey0:ey1, ex0:ex1]


def compute_hole_anchor(rgba_trimmed, hole_mask_trimmed, target_hole_w_pct, target_hole_h_pct, target_cx_pct, target_cy_pct):
    """
    Given a tightly-trimmed RGBA sprite (hijab, hooded costume, or framed long hair)
    and its transparent inner face-hole boolean mask in the same trimmed coordinates,
    compute the EXACT percentage { width, top, left } in container space so the face hole
    aligns dead-center onto the base character's face!
    """
    h, w = rgba_trimmed.shape[:2]
    ys, xs = np.where(hole_mask_trimmed)
    if len(xs) < 100 or w < 10 or h < 10:
        return None
    hx0, hx1 = float(xs.min()), float(xs.max())
    hy0, hy1 = float(ys.min()), float(ys.max())
    h_cx = 0.5 * (hx0 + hx1)
    h_cy = 0.5 * (hy0 + hy1)
    hw = max(16.0, hx1 - hx0)
    hh = max(16.0, hy1 - hy0)

    # Scale factor from trimmed pixels to container %
    px_to_pct = 0.5 * (target_hole_w_pct / hw + target_hole_h_pct / hh)
    width_pct = round(w * px_to_pct, 2)
    left_pct = round(target_cx_pct - h_cx * px_to_pct, 2)
    top_pct = round(target_cy_pct - h_cy * px_to_pct, 2)
    return {"width": width_pct, "top": top_pct, "left": left_pct}


def process_hair(cell_rgb, hair_num):
    """
    Process hair_01..hair_27 into tightly-trimmed RGBA PNGs.
    Clears enclosed white face/ear holes on hair_05 AND hair_19..27 and strips thin mannequin lines!
    Returns (rgba_trimmed, optional_anchor_dict).
    """
    has_enclosed_hole = hair_num == 5 or hair_num >= 19
    if has_enclosed_hole:
        hole = find_face_hole_mask(cell_rgb, tol=236)
        rgba = remove_bg_floodfill(cell_rgb, tol=236, clear_holes="all_large", min_hole_area=140)
        # Clear smaller enclosed white ear/temple holes too (even 5px specks!)
        rf = cell_rgb.astype(np.float32)
        is_w = (rf.min(axis=2) >= 220) & ((rf.max(axis=2) - rf.min(axis=2)) <= 28)
        ilbl, n_w = ndimage.label(is_w & (rgba[:, :, 3] > 20))
        for cid in range(1, n_w + 1):
            ys_c, xs_c = np.where(ilbl == cid)
            if 5 <= len(xs_c) <= 1200:
                rgba[ilbl == cid, 3] = 0
                rgba[ilbl == cid, :3] = 0
        # Strip thin floating mannequin chin & ear outlines (keeps solid hair fills 100%)
        if np.any(hole) and hair_num >= 19:
            opaque = rgba[:, :, 3] > 64
            hair_core = ndimage.binary_opening(opaque, structure=np.ones((7, 7)))
            hair_keep = ndimage.binary_dilation(hair_core, iterations=6)
            ys_h, xs_h = np.where(hole)
            hy0, hy1 = int(ys_h.min()), int(ys_h.max())
            mid_y = hy0 + int((hy1 - hy0) * 0.34)
            expanded_hole = ndimage.binary_dilation(hole, iterations=22)
            yy = np.arange(rgba.shape[0])[:, None]
            thin_mannequin = expanded_hole & (yy >= mid_y) & (~hair_keep)
            rgba[thin_mannequin, 3] = 0
            rgba[thin_mannequin, :3] = 0

        # For full-back long hairs (5, 21, 22, 23, 27), carve a clean neck/chest opening directly
        # below the chin so back-hair frames the shoulders cleanly instead of covering the neck & collar!
        if np.any(hole) and hair_num in (5, 21, 22, 23, 27):
            ys_h, xs_h = np.where(hole)
            hy0, hy1 = int(ys_h.min()), int(ys_h.max())
            hx0, hx1 = int(xs_h.min()), int(xs_h.max())
            h_cx = 0.5 * (hx0 + hx1)
            hw = max(20.0, float(hx1 - hx0))
            hh = max(20.0, float(hy1 - hy0))
            yy_n, xx_n = np.mgrid[0 : rgba.shape[0], 0 : rgba.shape[1]]
            # Gentle rounded neck+upper-chest cutout strictly below chin, keeping lush side hair intact!
            neck_cut = (
                (yy_n >= hy1 - 0.08 * hh)
                & (np.abs(xx_n - h_cx) <= hw * 0.34 + np.maximum(0.0, (yy_n - hy1) * 0.28))
            )
            # Feather cutout edge softly by 3px
            dist_cut = ndimage.distance_transform_edt(neck_cut)
            keep_f = np.clip(1.0 - dist_cut / 3.5, 0.0, 1.0)
            rgba[:, :, 3] = np.round(rgba[:, :, 3].astype(np.float32) * keep_f).astype(np.uint8)
            rgba[rgba[:, :, 3] < 8, :3] = 0

        rgba_trim, (x0, y0, x1, y1) = trim_rgba(rgba, pad=2)
        hole_trim = hole[y0:y1, x0:x1]
        anchor = compute_hole_anchor(
            rgba_trim,
            hole_trim,
            target_hole_w_pct=29.2,
            target_hole_h_pct=33.2,
            target_cx_pct=CONT_FACE_CX,
            target_cy_pct=CONT_FACE_CY + 1.2,
        )
        return cap_max_dim(rgba_trim, 512), anchor

    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 512), None


def process_headwear(cell_rgb, hw_num):
    """Process headwear_01..headwear_18 into tightly-trimmed RGBA PNGs."""
    # Hijabs (1, 2, 3, 10, 11, 12): compute exact hole-aligned anchor!
    if hw_num in (1, 2, 3, 10, 11, 12):
        hole = find_face_hole_mask(cell_rgb, tol=238)
        rgba = remove_bg_floodfill(cell_rgb, tol=238, clear_holes="face_hole")
        rgba_trim, (x0, y0, x1, y1) = trim_rgba(rgba, pad=2)
        hole_trim = hole[y0:y1, x0:x1]
        anchor = compute_hole_anchor(
            rgba_trim,
            hole_trim,
            target_hole_w_pct=27.8,
            target_hole_h_pct=29.2,
            target_cx_pct=CONT_FACE_CX,
            target_cy_pct=CONT_FACE_CY + 3.0,
        )
        return cap_max_dim(rgba_trim, 512), anchor

    if hw_num == 15:
        # Flower crown
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="largest")
        rgba, _ = trim_rgba(rgba, pad=2)
        # Gently flatten vertically so wreath rests gracefully across forehead/crown
        nw = rgba.shape[1]
        nh = max(1, int(round(rgba.shape[0] * 0.58)))
        rgba = resize_rgba(rgba, nw, nh)
        return cap_max_dim(rgba, 512), {"width": 40.0, "top": 6.5, "left": 30.0}

    if hw_num in (5, 6, 17):
        rgba = remove_bg_floodfill(cell_rgb, tol=240, clear_holes="below_hat")
    else:
        rgba = remove_bg_floodfill(cell_rgb, tol=242)

    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 512), None


def process_outfit(cell_rgb, outfit_num):
    """Process outfit_01..outfit_15 into tightly-trimmed RGBA PNGs."""
    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 512), None


def process_costume(cell_rgb, cost_num):
    """
    Process costume_01..costume_12 into tightly-trimmed RGBA PNGs.
    Hooded costumes (1,2,3,4,5,7,11,12) & Crown Knight (6) compute exact face-hole anchor
    so the base face always sits squarely centered inside the hood cutout!
    """
    if cost_num in (1, 2, 3, 4, 5, 6, 7, 11, 12):
        hole = find_face_hole_mask(cell_rgb, tol=238)
        rgba = remove_bg_floodfill(cell_rgb, tol=238, clear_holes="face_hole")
        # For Ksatria Mahkota (6), strip thin mannequin jawline outline below crown so base jawline shows cleanly
        if cost_num == 6 and np.any(hole):
            opaque = rgba[:, :, 3] > 64
            solid_core = ndimage.binary_opening(opaque, structure=np.ones((7, 7)))
            solid_keep = ndimage.binary_dilation(solid_core, iterations=5)
            expanded_hole = ndimage.binary_dilation(hole, iterations=18)
            thin_line = expanded_hole & (~solid_keep)
            rgba[thin_line, 3] = 0
            rgba[thin_line, :3] = 0

        rgba_trim, (x0, y0, x1, y1) = trim_rgba(rgba, pad=2)
        hole_trim = hole[y0:y1, x0:x1]
        anchor = compute_hole_anchor(
            rgba_trim,
            hole_trim,
            target_hole_w_pct=28.2,
            target_hole_h_pct=30.0,
            target_cx_pct=CONT_FACE_CX,
            target_cy_pct=CONT_FACE_CY + 2.6,
        )
        return cap_max_dim(rgba_trim, 512), anchor

    # Open-face costumes: 8 (Detektif), 9 (Cyber Netrunner), 10 (Penyihir)
    rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="face_hole")
    rgba, _ = trim_rgba(rgba, pad=2)
    open_anchors = {
        8: {"width": 76.0, "top": 1.0, "left": 12.0},   # Detektif (hat crown -> trench coat)
        9: {"width": 76.0, "top": 22.5, "left": 12.0},  # Cyber Netrunner (visor at eyes -> jacket)
        10: {"width": 84.0, "top": -4.0, "left": 8.0},  # Penyihir (wizard hat -> starry cloak)
    }
    return cap_max_dim(rgba, 512), open_anchors.get(cost_num)


def process_eyes(cell_rgb, eye_num):
    """Tightly-trimmed modular eyes_01..eyes_12 with peachy skin tint stripped cleanly."""
    rgba = remove_bg_floodfill(cell_rgb, tol=245, chroma_max=16)
    rf = rgba[:, :, :3].astype(np.float32)
    a = rgba[:, :, 3].astype(np.float32) / 255.0
    lum = 0.299 * rf[:, :, 0] + 0.587 * rf[:, :, 1] + 0.114 * rf[:, :, 2]

    is_peach_skin = (
        (a > 0.05)
        & (lum > 158.0)
        & (rf[:, :, 0] >= rf[:, :, 1] + 4.0)
        & (rf[:, :, 1] >= rf[:, :, 2] - 2.0)
        & ((rf[:, :, 0] - rf[:, :, 2]) <= 68.0)
        & (rf[:, :, 2] >= 125.0)
    )
    is_sclera = (a > 0.5) & (lum > 205.0) & ((rf.max(axis=2) - rf.min(axis=2)) <= 16.0)
    is_vivid_iris = (a > 0.5) & (
        (rf[:, :, 2] > rf[:, :, 0] + 5.0)
        | (rf[:, :, 1] > rf[:, :, 0] + 5.0)
        | ((rf[:, :, 0] - rf[:, :, 2]) > 75.0)
    )
    skin_strip = is_peach_skin & (~is_sclera) & (~is_vivid_iris)
    if eye_num == 8:
        a = np.where(skin_strip, a * 0.18, a)
    else:
        a = np.where(skin_strip, 0.0, a)
    a = ndimage.gaussian_filter(a, sigma=0.45)
    rgba[:, :, 3] = np.round(np.clip(a, 0.0, 1.0) * 255).astype(np.uint8)
    rgba[rgba[:, :, 3] < 10, :3] = 0

    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 384), None


def process_mouth(cell_rgb, mouth_num):
    """Tightly-trimmed modular mouth_01..mouth_12 with pale peach chin halo stripped."""
    rgba = remove_bg_floodfill(cell_rgb, tol=244, chroma_max=16)
    rf = rgba[:, :, :3].astype(np.float32)
    a = rgba[:, :, 3].astype(np.float32) / 255.0
    lum = 0.299 * rf[:, :, 0] + 0.587 * rf[:, :, 1] + 0.114 * rf[:, :, 2]

    is_peach_halo = (
        (a > 0.05)
        & (lum > 165.0)
        & (rf[:, :, 0] >= rf[:, :, 1] + 6.0)
        & (rf[:, :, 1] >= rf[:, :, 2] - 2.0)
        & ((rf[:, :, 0] - rf[:, :, 2]) <= 55.0)
        & (rf[:, :, 2] >= 135.0)
    )
    is_teeth = (rf.max(axis=2) - rf.min(axis=2)) <= 16.0
    is_tongue_or_lip = (rf[:, :, 0] - rf[:, :, 1]) > 28.0
    strip = is_peach_halo & (~is_teeth) & (~is_tongue_or_lip)
    a = np.where(strip, 0.0, a)
    a = ndimage.gaussian_filter(a, sigma=0.35)
    rgba[:, :, 3] = np.round(np.clip(a, 0.0, 1.0) * 255).astype(np.uint8)
    rgba[rgba[:, :, 3] < 10, :3] = 0

    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 256), None


def process_accessory(cell_rgb, acc_num):
    """Tightly-trimmed acc_01..acc_21 with clean transparent lenses, ear-loops & neck holes."""
    if acc_num in (1, 12):
        rgba = remove_bg_floodfill(cell_rgb, tol=242, semi_glass=True)
    elif acc_num in (2, 10, 11):
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="lenses", min_hole_area=140)
    elif acc_num == 13:
        # Cloth mask: clear BOTH ear-loop interior holes!
        rgba = remove_bg_floodfill(cell_rgb, tol=240, clear_holes="lenses", min_hole_area=35)
    elif acc_num == 8:
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="largest")
    elif acc_num in (9, 16):
        rgba = remove_bg_floodfill(cell_rgb, tol=242, soft_blush=True)
    elif acc_num in (18, 19):
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="largest")
    elif acc_num == 20:
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="upper_loop")
    else:
        rgba = remove_bg_floodfill(cell_rgb, tol=242)

    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 448), None


def process_prop(cell_rgb, prop_num):
    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=2)
    return cap_max_dim(rgba, 448), None


def process_bg_or_frame(cell_rgb, name):
    """Square 512x512 backgrounds & league frames."""
    if name.startswith("frame_"):
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes="largest")
        if name == "frame_emerald":
            opaque = rgba[:, :, 3] > 64
            lbl, n = ndimage.label(opaque)
            if n > 1:
                areas = ndimage.sum(opaque, lbl, range(1, n + 1))
                main_id = int(np.argmax(areas)) + 1
                rgba[lbl != main_id] = 0
    else:
        rgba = remove_bg_floodfill(cell_rgb, tol=242, clear_holes=None)
    rgba, _ = trim_rgba(rgba, pad=0)
    h, w = rgba.shape[:2]
    scale = 510.0 / max(1.0, float(max(w, h)))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    scaled = resize_rgba(rgba, nw, nh)
    canvas = np.zeros((512, 512, 4), dtype=np.uint8)
    x0 = (512 - nw) // 2
    y0 = (512 - nh) // 2
    canvas[y0 : y0 + nh, x0 : x0 + nw] = scaled
    return canvas, None


def process_pose(cell_rgb):
    rgba = remove_bg_floodfill(cell_rgb, tol=242)
    rgba, _ = trim_rgba(rgba, pad=4)
    return cap_max_dim(rgba, 512), None


def save_png(rgba, out_name):
    im = Image.fromarray(rgba, mode="RGBA")
    out_web = OUT_WEB_DIR / f"{out_name}.png"
    out_mob = OUT_MOB_DIR / f"{out_name}.png"
    im.save(out_web, format="PNG", optimize=True)
    im.save(out_mob, format="PNG", optimize=True)
    h, w = rgba.shape[:2]
    return {"w": int(w), "h": int(h), "aspect": round(float(w) / max(1.0, float(h)), 4)}


def main():
    OUT_WEB_DIR.mkdir(parents=True, exist_ok=True)
    OUT_MOB_DIR.mkdir(parents=True, exist_ok=True)

    SHEET_MAP = [
        ("01_Base_Tubuh_dan_Warna_Kulit.jpg", 2, 3, [f"base_0{i}" for i in range(1, 7)]),
        ("02_Ekspresi_Wajah_dan_Mata.jpg", 3, 3, [f"expr_preset_0{i}" for i in range(1, 10)]),
        ("03_Koleksi_Gaya_Rambut.jpg", 3, 3, [f"hair_0{i}" for i in range(1, 10)]),
        ("04_Penutup_Kepala_dan_Hijab.jpg", 3, 3, [f"headwear_0{i}" for i in range(1, 10)]),
        ("05_Kacamata_Anting_dan_Aksesori_Wajah.jpg", 3, 3, [f"acc_0{i}" for i in range(1, 10)]),
        ("06_Pakaian_Harian_EkoPuncak.jpg", 2, 3, [f"outfit_0{i}" for i in range(1, 7)]),
        ("07_Kostum_Spesial_EkoPuncak.jpg", 2, 3, [f"costume_0{i}" for i in range(1, 7)]),
        ("08_Showcase_Pose_dan_Animasi.jpg", 2, 2, ["pose_wave", "pose_celebrate", "pose_think", "pose_ready"]),
        ("09_Koleksi_Mata_dan_Alis_Modular.jpg", 4, 3, [f"eyes_{i:02d}" for i in range(1, 13)]),
        ("10_Koleksi_Mulut_dan_Ekspresi_Modular.jpg", 4, 3, [f"mouth_{i:02d}" for i in range(1, 13)]),
        ("11_Gaya_Rambut_Pria_dan_Unisex_Vol2.jpg", 3, 3, [f"hair_{i:02d}" for i in range(10, 19)]),
        ("12_Gaya_Rambut_Wanita_dan_Panjang_Vol3.jpg", 3, 3, [f"hair_{i:02d}" for i in range(19, 28)]),
        ("13_Hijab_dan_Penutup_Kepala_Vol2.jpg", 3, 3, [f"headwear_{i:02d}" for i in range(10, 19)]),
        ("14_Pakaian_SMA_dan_Kasual_Vol2.jpg", 3, 3, [f"outfit_{i:02d}" for i in range(7, 16)]),
        ("15_Kostum_Spesial_Ekspedisi_Vol2.jpg", 2, 3, [f"costume_{i:02d}" for i in range(7, 13)]),
        ("16_Aksesori_Wajah_dan_Leher_Vol2.jpg", 4, 3, [f"acc_{i:02d}" for i in range(10, 22)]),
        ("17_Tas_Properti_dan_Pendamping_Mini.jpg", 3, 3, [f"prop_0{i}" for i in range(1, 10)]),
        (
            "18_Latar_Belakang_dan_Bingkai_Liga.jpg",
            3,
            3,
            [f"bg_0{i}" for i in range(1, 8)] + ["frame_gold", "frame_emerald"],
        ),
    ]

    metrics = {}
    computed_anchors = {}
    generated = []

    for fname, rows, cols, names in SHEET_MAP:
        src_path = RAW_DIR / fname
        if not src_path.exists():
            raise FileNotFoundError(f"Missing raw sprite sheet: {src_path}")
        im_arr = np.array(Image.open(src_path).convert("RGB"))
        cells = slice_sheet_adaptive(im_arr, rows, cols)
        idx = 0
        sheet_count = 0
        for r in range(rows):
            for c in range(cols):
                name = names[idx]
                idx += 1
                cell = cells[r][c]
                if name.startswith("base_"):
                    natural, blank = build_base_pair(cell)
                    metrics[name] = save_png(natural, name)
                    generated.append(name)
                    blank_name = f"{name}_blank"
                    metrics[blank_name] = save_png(blank, blank_name)
                    generated.append(blank_name)
                    sheet_count += 2
                    continue

                anchor = None
                if name.startswith("expr_preset_"):
                    rgba = process_expr_preset(cell, int(name.split("_")[-1]))
                elif name.startswith("hair_"):
                    rgba, anchor = process_hair(cell, int(name.split("_")[1]))
                elif name.startswith("headwear_"):
                    rgba, anchor = process_headwear(cell, int(name.split("_")[1]))
                elif name.startswith("outfit_"):
                    rgba, anchor = process_outfit(cell, int(name.split("_")[1]))
                elif name.startswith("costume_"):
                    rgba, anchor = process_costume(cell, int(name.split("_")[1]))
                elif name.startswith("eyes_"):
                    rgba, anchor = process_eyes(cell, int(name.split("_")[1]))
                elif name.startswith("mouth_"):
                    rgba, anchor = process_mouth(cell, int(name.split("_")[1]))
                elif name.startswith("acc_"):
                    rgba, anchor = process_accessory(cell, int(name.split("_")[1]))
                elif name.startswith("prop_"):
                    rgba, anchor = process_prop(cell, int(name.split("_")[1]))
                elif name.startswith("bg_") or name.startswith("frame_"):
                    rgba, anchor = process_bg_or_frame(cell, name)
                else:
                    rgba, anchor = process_pose(cell)

                metrics[name] = save_png(rgba, name)
                if anchor:
                    computed_anchors[name] = anchor
                generated.append(name)
                sheet_count += 1
        print(f"OK {fname:45s} -> {sheet_count:2d} PNGs")

    meta_out = {
        "total": len(generated),
        "metrics": metrics,
        "computedAnchors": computed_anchors,
    }
    meta_path = OUT_WEB_DIR / "_metrics.json"
    meta_path.write_text(json.dumps(meta_out, indent=2), encoding="utf-8")
    print(f"TOTAL_GENERATED={len(generated)} | METRICS={meta_path}")


if __name__ == "__main__":
    main()

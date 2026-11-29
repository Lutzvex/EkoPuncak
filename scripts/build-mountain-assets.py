#!/usr/bin/env python3
"""
EkoPuncak Mountain Assets Slicer & Transparency Processor
---------------------------------------------------------
Processes 10 raw JPEG sheets in assets/mountain-pack/raw/:
  - 01..09 (1 row x 3 cols): 27 vertical portrait mountain cards -> 420x660 RGBA PNGs
    with clean inset trim & supersampled rounded corners (zero white margin/halo,
    zero sky/snow erosion).
  - 10 (3 rows x 3 cols): 9 UI expedition icons -> 256x256 transparent RGBA PNGs
    using outer white flood-fill (RGB >= 242) + 1px soft feathering + edge halo
    decontamination + targeted enclosed-hole clearing on lock/compass/iceaxe.

Outputs all 36 PNGs into:
  - assets/mountain-pack/out/
  - ekopuncak-mobile/assets/mountain-pack/
Also writes a visual QA contact sheet to the optional --preview path.
"""
import argparse
import os
import shutil
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

CARD_SHEETS = [
    ("01_Lv1_Lv2_Wycheproof_Nglanggeran_Bromo.jpg", ["wycheproof", "nglanggeran", "bromo"]),
    ("02_Lv2_Lv3_Prau_Papandayan_Gede.jpg", ["prau", "papandayan", "gede"]),
    ("03_Lv3_Lv4_Merbabu_Slamet_Semeru.jpg", ["merbabu", "slamet", "semeru"]),
    ("04_Lv4_Lv5_Rinjani_Fuji_Kerinci.jpg", ["rinjani", "fuji", "kerinci"]),
    ("05_Lv5_Lv6_Kinabalu_Matterhorn_MontBlanc.jpg", ["kinabalu", "matterhorn", "mont_blanc"]),
    ("06_Lv6_Lv7_Carstensz_Elbrus_Kilimanjaro.jpg", ["carstensz", "elbrus", "kilimanjaro"]),
    ("07_Lv7_Lv8_Denali_OjosDelSalado_Aconcagua.jpg", ["denali", "ojos_del_salado", "aconcagua"]),
    ("08_Lv8_Lv9_Annapurna_Makalu_Lhotse.jpg", ["annapurna", "makalu", "lhotse"]),
    ("09_Lv9_Lv10_Secret_K2_Everest_OlympusMons.jpg", ["k2", "everest", "olympus_mons"]),
]

ICON_SHEET = "10_UI_Ikon_Pos_dan_Lencana_Ekspedisi.jpg"
ICON_GRID = [
    ["icon_basecamp", "icon_checkpoint", "icon_flag"],
    ["icon_lock", "icon_stars3", "icon_compass"],
    ["icon_iceaxe", "icon_rocket", "icon_chest"],
]

# Icons that have true background-white interior cutouts (shackle arch, top ring, rope loops)
INTERIOR_HOLE_ICONS = {"icon_lock", "icon_compass", "icon_iceaxe"}
# Icons that have a soft pale light-glow halo painted onto white paper in the raw JPG
SOFT_GLOW_ICONS = {"icon_checkpoint", "icon_chest"}

CARD_OUT_W = 420
CARD_OUT_H = 660
CARD_RADIUS = 28
ICON_OUT_SIZE = 256


def find_runs(mask: np.ndarray, min_len: int = 30, max_gap: int = 8):
    idx = np.where(mask)[0]
    if len(idx) == 0:
        return []
    splits = np.where(np.diff(idx) > max_gap)[0] + 1
    groups = np.split(idx, splits)
    return [(int(g[0]), int(g[-1])) for g in groups if len(g) >= min_len]


def make_rounded_mask(w: int, h: int, radius: int, scale: int = 4) -> Image.Image:
    big = Image.new("L", (w * scale, h * scale), 0)
    draw = ImageDraw.Draw(big)
    draw.rounded_rectangle(
        [0, 0, w * scale - 1, h * scale - 1],
        radius=radius * scale,
        fill=255,
    )
    return big.resize((w, h), Image.Resampling.LANCZOS)


def slice_card_sheet(src_path: str, names: list[str], out_dirs: list[str], card_mask: Image.Image):
    im = Image.open(src_path).convert("RGB")
    arr = np.asarray(im)
    h, w, _ = arr.shape
    nonwhite = np.any(arr < 240, axis=2)

    col_runs = find_runs(nonwhite.mean(axis=0) > 0.05, min_len=80, max_gap=10)
    if len(col_runs) != 3:
        # Fallback uniform 3-column split if ever needed
        cw = w // 3
        col_runs = [(i * cw, (i + 1) * cw - 1) for i in range(3)]

    saved = []
    for idx, (name, (cx0, cx1)) in enumerate(zip(names, col_runs)):
        strip = nonwhite[:, cx0 : cx1 + 1]
        row_runs = find_runs(strip.mean(axis=1) > 0.05, min_len=80, max_gap=10)
        if row_runs:
            ry0, ry1 = row_runs[0][0], row_runs[-1][1]
        else:
            ry0, ry1 = 66, h - 67

        # Refine tight non-white card edges with a subtle 3px inset to remove any JPEG white fringe
        inset_x = 3
        inset_y = 3
        x0 = min(cx1 - 10, max(0, cx0 + inset_x))
        x1 = max(x0 + 10, min(w, cx1 + 1 - inset_x))
        y0 = min(ry1 - 10, max(0, ry0 + inset_y))
        y1 = max(y0 + 10, min(h, ry1 + 1 - inset_y))

        crop = im.crop((x0, y0, x1, y1)).resize((CARD_OUT_W, CARD_OUT_H), Image.Resampling.LANCZOS)
        rgba = crop.convert("RGBA")
        rgba.putalpha(card_mask)

        fname = f"{name}.png"
        for d in out_dirs:
            rgba.save(os.path.join(d, fname), "PNG", optimize=True)
        saved.append((name, rgba))
    return saved


def flood_fill_white_bg(rgb: np.ndarray, threshold: int = 242, max_chroma: int = 22) -> np.ndarray:
    """
    Flood-fill background starting from all 4 border edges where pixel is near-white
    (min(R,G,B) >= threshold and chroma <= max_chroma). Returns boolean bg_mask.
    """
    h, w, _ = rgb.shape
    r = rgb[:, :, 0].astype(np.int16)
    g = rgb[:, :, 1].astype(np.int16)
    b = rgb[:, :, 2].astype(np.int16)
    min_c = np.minimum(np.minimum(r, g), b)
    max_c = np.maximum(np.maximum(r, g), b)
    chroma = max_c - min_c
    # Candidate white background pixels
    is_white = (min_c >= threshold) & (chroma <= max_chroma)

    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    # Seed from all border pixels
    for x in range(w):
        if is_white[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_white[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_white[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_white[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_white[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    return visited


def clear_interior_white_holes(rgb: np.ndarray, bg_mask: np.ndarray, min_area: int = 35) -> np.ndarray:
    """
    For icons like padlock shackle / compass ring / crossed ice-axe rope loops,
    clear enclosed pure-white background holes (RGB >= 242 & chroma <= 14).
    """
    h, w, _ = rgb.shape
    r = rgb[:, :, 0].astype(np.int16)
    g = rgb[:, :, 1].astype(np.int16)
    b = rgb[:, :, 2].astype(np.int16)
    min_c = np.minimum(np.minimum(r, g), b)
    max_c = np.maximum(np.maximum(r, g), b)
    chroma = max_c - min_c
    cand = (min_c >= 242) & (chroma <= 14) & (~bg_mask)

    seen = np.zeros((h, w), dtype=bool)
    out = bg_mask.copy()

    ys, xs = np.where(cand)
    for sy, sx in zip(ys, xs):
        if seen[sy, sx]:
            continue
        comp = []
        q = deque([(int(sy), int(sx))])
        seen[sy, sx] = True
        while q:
            cy, cx = q.popleft()
            comp.append((cy, cx))
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and cand[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(comp) >= min_area:
            for cy, cx in comp:
                out[cy, cx] = True
    return out


def remove_white_bg_rgba(cell_img: Image.Image, clear_holes: bool = False, soft_glow: bool = False) -> Image.Image:
    """
    Convert white-backed UI icon cell to crisp transparent RGBA:
      1. Flood-fill white background (RGB >= 242) from borders.
      2. Optionally clear enclosed pure-white holes (lock, compass, iceaxe).
      3. For soft_glow icons (checkpoint pin / glowing chest), flood-fill the pale
         painted outer glow zone (min_c >= 205 & chroma <= 58) connected to exterior
         and map it smoothly to low translucent glow alpha instead of opaque pale matte.
      4. Apply 1px soft alpha feathering & RGB white-matte decontamination.
    """
    rgb = np.asarray(cell_img.convert("RGB"))
    h, w, _ = rgb.shape
    bg = flood_fill_white_bg(rgb, threshold=242, max_chroma=22)
    if clear_holes:
        bg = clear_interior_white_holes(rgb, bg, min_area=35)

    alpha = np.where(bg, 0.0, 255.0).astype(np.float32)

    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)
    min_c = np.minimum(np.minimum(r, g), b)
    max_c = np.maximum(np.maximum(r, g), b)
    chroma = max_c - min_c
    dist_white = np.sqrt((255.0 - r) ** 2 + (255.0 - g) ** 2 + (255.0 - b) ** 2)

    if soft_glow:
        # Outer pale-tinted halo (e.g. mint aura around checkpoint pin, pale cream rays around chest)
        pale_outer = flood_fill_white_bg(rgb, threshold=188, max_chroma=68)
        glow_zone = pale_outer & (~bg)
        # Convert pale outer halo into clean transparent or ultra-subtle translucent glow
        glow_alpha = np.clip((dist_white - 34.0) / 88.0, 0.0, 0.45) * 255.0
        # Pure pale neutral/cream near white becomes fully transparent
        glow_alpha = np.where(min_c >= 220.0, 0.0, glow_alpha)
        alpha = np.where(glow_zone, glow_alpha, alpha)
        bg = bg | (glow_zone & (alpha <= 2.0))

    # Identify boundary pixels adjacent to background (2px band) for soft white-fringe cleanup
    bg_img = Image.fromarray((bg.astype(np.uint8) * 255), mode="L")
    dilated_1 = np.asarray(bg_img.filter(ImageFilter.MaxFilter(3))) > 0
    dilated_2 = np.asarray(bg_img.filter(ImageFilter.MaxFilter(5))) > 0
    band = dilated_2 & (~bg)

    # In the 2px border band, fade pixels close to white smoothly to transparent
    soft_alpha = np.clip((dist_white - 12.0) / 52.0, 0.0, 1.0) * 255.0
    glow_boost = np.clip((chroma - 10.0) / 38.0, 0.0, 1.0) * 255.0
    band_alpha = np.maximum(soft_alpha, glow_boost)
    near_white_fringe = band & (min_c > 195.0)
    alpha = np.where(near_white_fringe, np.minimum(alpha, band_alpha), alpha)

    # 1px Gaussian feather on the alpha channel only along the background edge
    alpha_img = Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8), mode="L")
    feathered = np.asarray(alpha_img.filter(ImageFilter.GaussianBlur(radius=0.85)), dtype=np.float32)
    edge_zone = dilated_1 | (alpha < 250.0)
    final_alpha = np.where(edge_zone, feathered, 255.0)
    final_alpha = np.where(bg, 0.0, final_alpha)

    # Un-premultiply white matte along semi-transparent edge pixels (removes white halo on dark UI)
    a_norm = np.clip(final_alpha / 255.0, 0.0, 1.0)
    out_rgb = rgb.astype(np.float32).copy()
    semi = (a_norm > 0.05) & (a_norm < 0.96)
    for ch in range(3):
        c = out_rgb[:, :, ch]
        decontam = (c - 255.0 * (1.0 - a_norm)) / np.maximum(a_norm, 0.12)
        out_rgb[:, :, ch] = np.where(semi, np.clip(decontam, 0.0, 255.0), c)

    rgba = np.dstack([
        np.clip(out_rgb, 0, 255).astype(np.uint8),
        np.clip(final_alpha, 0, 255).astype(np.uint8),
    ])
    return Image.fromarray(rgba, mode="RGBA")


def center_trim_icon(rgba_img: Image.Image, out_size: int = ICON_OUT_SIZE, pad_ratio: float = 0.08) -> Image.Image:
    arr = np.asarray(rgba_img)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 18)
    if len(xs) == 0 or len(ys) == 0:
        return rgba_img.resize((out_size, out_size), Image.Resampling.LANCZOS)
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    trimmed = rgba_img.crop((x0, y0, x1, y1))
    tw, th = trimmed.size
    inner_max = int(round(out_size * (1.0 - 2.0 * pad_ratio)))
    scale = min(inner_max / max(1, tw), inner_max / max(1, th))
    nw = max(1, int(round(tw * scale)))
    nh = max(1, int(round(th * scale)))
    resized = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (out_size, out_size), (0, 0, 0, 0))
    canvas.paste(resized, ((out_size - nw) // 2, (out_size - nh) // 2), resized)
    return canvas


def slice_icon_sheet(src_path: str, out_dirs: list[str]):
    im = Image.open(src_path).convert("RGB")
    arr = np.asarray(im)
    h, w, _ = arr.shape
    nonwhite = np.any(arr < 240, axis=2)

    col_runs = find_runs(nonwhite.mean(axis=0) > 0.02, min_len=60, max_gap=16)
    row_runs = find_runs(nonwhite.mean(axis=1) > 0.02, min_len=60, max_gap=16)

    def midpoints(runs, limit):
        if len(runs) != 3:
            step = limit // 3
            return [0, step, step * 2, limit]
        m1 = (runs[0][1] + runs[1][0]) // 2
        m2 = (runs[1][1] + runs[2][0]) // 2
        return [0, m1, m2, limit]

    x_cuts = midpoints(col_runs, w)
    y_cuts = midpoints(row_runs, h)

    saved = []
    for r_idx in range(3):
        for c_idx in range(3):
            name = ICON_GRID[r_idx][c_idx]
            cell = im.crop((x_cuts[c_idx], y_cuts[r_idx], x_cuts[c_idx + 1], y_cuts[r_idx + 1]))
            rgba = remove_white_bg_rgba(
                cell,
                clear_holes=(name in INTERIOR_HOLE_ICONS),
                soft_glow=(name in SOFT_GLOW_ICONS),
            )
            icon = center_trim_icon(rgba, ICON_OUT_SIZE, pad_ratio=0.07)
            fname = f"{name}.png"
            for d in out_dirs:
                icon.save(os.path.join(d, fname), "PNG", optimize=True)
            saved.append((name, icon))
    return saved


def build_preview_sheet(cards: list[tuple[str, Image.Image]], icons: list[tuple[str, Image.Image]], preview_path: str):
    """Render a dark-slate QA contact sheet showing sample mountain cards + ALL 9 transparent UI icons."""
    W, H = 1480, 980
    bg = Image.new("RGBA", (W, H), (15, 23, 42, 255))
    draw = ImageDraw.Draw(bg)

    # Top row: 6 representative mountain cards (Lv1, Lv3, Lv5, Lv7, Lv10, Mars)
    pick_names = ["wycheproof", "bromo", "fuji", "kilimanjaro", "everest", "olympus_mons"]
    card_map = dict(cards)
    cx = 28
    for name in pick_names:
        im = card_map[name].resize((220, 346), Image.Resampling.LANCZOS)
        bg.alpha_composite(im, (cx, 36))
        draw.text((cx + 8, 390), name, fill=(226, 232, 240, 255))
        cx += 238

    # Bottom section: ALL 9 UI icons on checkerboard dark/emerald swatches to verify zero white halo
    ix0, iy0 = 40, 445
    cell_sz = 152
    for idx, (name, icon) in enumerate(icons):
        col = idx % 5
        row = idx // 5
        x = ix0 + col * 282
        y = iy0 + row * 255
        # Checkerboard box behind icon
        sq = 16
        for by in range(0, cell_sz, sq):
            for bx in range(0, cell_sz, sq):
                c = (30, 41, 59, 255) if ((bx // sq + by // sq) % 2 == 0) else (51, 65, 85, 255)
                draw.rectangle([x + bx, y + by, x + bx + sq - 1, y + by + sq - 1], fill=c)
        ic_small = icon.resize((cell_sz - 12, cell_sz - 12), Image.Resampling.LANCZOS)
        bg.alpha_composite(ic_small, (x + 6, y + 6))
        draw.text((x, y + cell_sz + 8), name, fill=(167, 243, 208, 255))

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    bg.convert("RGB").save(preview_path, "PNG")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--preview", default="")
    args = parser.parse_args()

    raw_dir = os.path.join(args.root, "assets", "mountain-pack", "raw")
    web_out = os.path.join(args.root, "assets", "mountain-pack", "out")
    mob_out = os.path.join(args.root, "ekopuncak-mobile", "assets", "mountain-pack")
    os.makedirs(web_out, exist_ok=True)
    os.makedirs(mob_out, exist_ok=True)
    out_dirs = [web_out, mob_out]

    card_mask = make_rounded_mask(CARD_OUT_W, CARD_OUT_H, CARD_RADIUS)
    all_cards = []
    for filename, names in CARD_SHEETS:
        src = os.path.join(raw_dir, filename)
        if not os.path.isfile(src):
            print(f"[ERROR] Missing raw mountain sheet: {src}", file=sys.stderr)
            sys.exit(1)
        all_cards.extend(slice_card_sheet(src, names, out_dirs, card_mask))

    icon_src = os.path.join(raw_dir, ICON_SHEET)
    if not os.path.isfile(icon_src):
        print(f"[ERROR] Missing raw icon sheet: {icon_src}", file=sys.stderr)
        sys.exit(1)
    all_icons = slice_icon_sheet(icon_src, out_dirs)

    if args.preview:
        build_preview_sheet(all_cards, all_icons, args.preview)

    print(f"[OK] Sliced {len(all_cards)} mountain cards + {len(all_icons)} transparent UI icons = {len(all_cards) + len(all_icons)} PNGs.")


if __name__ == "__main__":
    main()

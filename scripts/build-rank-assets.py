#!/usr/bin/env python3
"""
EkoPuncak — Rank Emblem Asset Processor (5 Liga Ekonomi)
- Memproses 5 file sumber JPG dari `assets/ranks/raw/`
- Menghapus latar belakang putih luar dengan EDGE FLOOD-FILL dari keempat tepi luar
  (toleransi putih RGB >= 240 + soft feather / anti-aliasing 1px di tepi)
  sehingga kilau putih & puncak salju di dalam perisai tetap 100% utuh (tidak bolong).
- Auto-trim margin kosong, lalu pusatkan ke kanvas 512x512 dengan padding aman ~4%.
- Menyimpan ke:
  1. Web: `public/assets/ranks/rank_<tier>.png`
  2. Mobile: `ekopuncak-mobile/assets/ranks/rank_<tier>.png`
  3. Manifest Mobile: `ekopuncak-mobile/src/data/rank-assets.js` (static require)
"""

import os
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "ranks" / "raw"
WEB_OUT_DIR = ROOT / "public" / "assets" / "ranks"
MOBILE_OUT_DIR = ROOT / "ekopuncak-mobile" / "assets" / "ranks"
MOBILE_MANIFEST_PATH = ROOT / "ekopuncak-mobile" / "src" / "data" / "rank-assets.js"

ITEMS = [
    ("01_Liga_Perunggu.jpg", "rank_bronze.png", "bronze"),
    ("02_Liga_Perak.jpg", "rank_silver.png", "silver"),
    ("03_Liga_Emas.jpg", "rank_gold.png", "gold"),
    ("04_Liga_Safir.jpg", "rank_sapphire.png", "sapphire"),
    ("05_Liga_Zamrud.jpg", "rank_emerald.png", "emerald"),
]

CANVAS_SIZE = 512
SAFE_PAD_RATIO = 0.04  # ~4% padding aman di tiap sisi (konten maks ~92% = 470px)


def is_outer_white(r: int, g: int, b: int) -> bool:
    """Deteksi piksel latar putih luar (RGB >= 240 atau halo kompresi JPEG netral dekat putih)."""
    mn = min(r, g, b)
    mx = max(r, g, b)
    if mn >= 240:
        return True
    # Halo JPEG tipis di sekitar latar putih murni (tetap netral/tidak berwarna)
    if mn >= 228 and (mx - mn) <= 12:
        return True
    return False


def remove_outer_white_floodfill(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q = deque()

    def try_seed(x: int, y: int):
        idx = y * w + x
        if visited[idx]:
            return
        r, g, b, a = px[x, y]
        if is_outer_white(r, g, b):
            visited[idx] = 1
            bg_mask[idx] = 1
            q.append((x, y))

    # Seed dari seluruh keempat tepi luar (atas, bawah, kiri, kanan)
    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    # BFS 4-arah untuk flood-fill ketat dari luar (tidak menembus outline ke dalam perisai)
    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if is_outer_white(r, g, b):
                        visited[nidx] = 1
                        bg_mask[nidx] = 1
                        q.append((nx, ny))

    # Terapkan transparansi penuh pada piksel latar luar hasil flood-fill
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if bg_mask[row_off + x]:
                px[x, y] = (0, 0, 0, 0)

    # Anti-aliasing / soft feather 1px tepat di tepi siluet luar + dekontaminasi halo putih
    ring1 = []
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if bg_mask[row_off + x]:
                continue
            bg_neighbors = 0
            for dy in (-1, 0, 1):
                ny = y + dy
                if ny < 0 or ny >= h:
                    continue
                ny_off = ny * w
                for dx in (-1, 0, 1):
                    if dx == 0 and dy == 0:
                        continue
                    nx = x + dx
                    if 0 <= nx < w and bg_mask[ny_off + nx]:
                        bg_neighbors += 1
            if bg_neighbors > 0:
                ring1.append((x, y, bg_neighbors))

    for x, y, bg_cnt in ring1:
        r, g, b, a = px[x, y]
        mn = min(r, g, b)
        mx = max(r, g, b)
        sat = mx - mn
        lum = (r * 299 + g * 587 + b * 114) / 1000.0

        # Jika piksel tepi adalah halo putih/abu terang hasil anti-aliasing JPEG di atas putih
        if lum >= 205 and sat <= 26:
            # Hitung alpha lembut berdasarkan jarak dari putih murni
            new_a = int(max(0, min(255, round(((242.0 - lum) / 42.0) * 255.0))))
            # Redupkan sedikit putih latar agar bersih di Dark Mode
            if new_a > 0:
                factor = new_a / 255.0
                nr = int(max(0, min(255, round((r - 255.0 * (1.0 - factor)) / max(factor, 0.25)))))
                ng = int(max(0, min(255, round((g - 255.0 * (1.0 - factor)) / max(factor, 0.25)))))
                nb = int(max(0, min(255, round((b - 255.0 * (1.0 - factor)) / max(factor, 0.25)))))
                px[x, y] = (nr, ng, nb, new_a)
            else:
                px[x, y] = (0, 0, 0, 0)
        elif bg_cnt >= 4 and lum >= 175:
            # Soft feather 1px halus di ujung lancip sayap/mahkota
            new_a = int(round(a * (0.68 if bg_cnt >= 6 else 0.84)))
            px[x, y] = (r, g, b, new_a)

    return rgba


def trim_and_center(rgba: Image.Image) -> Image.Image:
    # Auto-trim margin transparan kosong (abaikan noise alpha <= 10)
    alpha = rgba.getchannel("A")
    mask = alpha.point(lambda p: 255 if p > 10 else 0)
    bbox = mask.getbbox()
    if bbox:
        cropped = rgba.crop(bbox)
    else:
        cropped = rgba

    cw, ch = cropped.size
    max_content = int(round(CANVAS_SIZE * (1.0 - SAFE_PAD_RATIO * 2)))  # ~471px
    scale = min(max_content / max(cw, 1), max_content / max(ch, 1))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))

    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    ox = (CANVAS_SIZE - nw) // 2
    oy = (CANVAS_SIZE - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def write_mobile_manifest():
    MOBILE_MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    content = """// Auto-generated by scripts/build-rank-assets.mjs — static require() untuk Metro Bundler Expo SDK 58
export const RANK_ASSETS = {
  bronze: require('../../assets/ranks/rank_bronze.png'),
  silver: require('../../assets/ranks/rank_silver.png'),
  gold: require('../../assets/ranks/rank_gold.png'),
  sapphire: require('../../assets/ranks/rank_sapphire.png'),
  emerald: require('../../assets/ranks/rank_emerald.png'),
};

export const RANK_TIER_META = {
  bronze: {
    id: 'bronze',
    name: 'Liga Perunggu',
    shortName: 'Perunggu',
    glowColor: '#CD7F32',
    accentColor: '#D97706',
    secondaryGlow: '#F59E0B',
    bannerLight: ['#FFF7ED', '#FFEDD5'],
    bannerDark: ['#2B1B12', '#1C1410'],
    borderColor: '#F59E0B',
  },
  silver: {
    id: 'silver',
    name: 'Liga Perak',
    shortName: 'Perak',
    glowColor: '#38BDF8',
    accentColor: '#64748B',
    secondaryGlow: '#94A3B8',
    bannerLight: ['#F1F5F9', '#E0F2FE'],
    bannerDark: ['#172030', '#111827'],
    borderColor: '#94A3B8',
  },
  gold: {
    id: 'gold',
    name: 'Liga Emas',
    shortName: 'Emas',
    glowColor: '#F59E0B',
    accentColor: '#D97706',
    secondaryGlow: '#FBBF24',
    bannerLight: ['#FFFBEB', '#FEF3C7'],
    bannerDark: ['#2A200D', '#1C160C'],
    borderColor: '#F59E0B',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Liga Safir',
    shortName: 'Safir',
    glowColor: '#2563EB',
    accentColor: '#0284C7',
    secondaryGlow: '#38BDF8',
    bannerLight: ['#EFF6FF', '#DBEAFE'],
    bannerDark: ['#101D38', '#0C1426'],
    borderColor: '#3B82F6',
  },
  emerald: {
    id: 'emerald',
    name: 'Liga Zamrud',
    shortName: 'Zamrud',
    glowColor: '#10B981',
    accentColor: '#059669',
    secondaryGlow: '#FBBF24',
    bannerLight: ['#ECFDF5', '#D1FAE5'],
    bannerDark: ['#0D2820', '#0A1C17'],
    borderColor: '#10B981',
  },
};

export function normalizeRankTier(tier) {
  const s = String(tier || 'bronze').toLowerCase().trim();
  if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
  if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
  if (s.includes('emas') || s.includes('gold')) return 'gold';
  if (s.includes('perak') || s.includes('silver')) return 'silver';
  return 'bronze';
}

export default RANK_ASSETS;
"""
    MOBILE_MANIFEST_PATH.write_text(content, encoding="utf-8")


def main():
    WEB_OUT_DIR.mkdir(parents=True, exist_ok=True)
    MOBILE_OUT_DIR.mkdir(parents=True, exist_ok=True)

    for src_name, out_name, tier in ITEMS:
        src_path = RAW_DIR / src_name
        if not src_path.exists():
            raise FileNotFoundError(f"Sumber tidak ditemukan: {src_path}")
        with Image.open(src_path) as im:
            orig_size = im.size
            cleaned = remove_outer_white_floodfill(im)
            final_im = trim_and_center(cleaned)

            web_dst = WEB_OUT_DIR / out_name
            mob_dst = MOBILE_OUT_DIR / out_name
            final_im.save(web_dst, format="PNG", optimize=True)
            final_im.save(mob_dst, format="PNG", optimize=True)

            # Hitung statistik transparansi & pastikan pusat perisai tetap solid (tidak bolong)
            cx_a = final_im.getpixel((CANVAS_SIZE // 2, CANVAS_SIZE // 2))[3]
            corner_a = final_im.getpixel((2, 2))[3]
            size_kb = web_dst.stat().st_size / 1024.0
            print(
                f"OK {tier:8s}: {src_name} ({orig_size[0]}x{orig_size[1]}) -> {out_name} "
                f"({CANVAS_SIZE}x{CANVAS_SIZE}, {size_kb:.1f} KB, corner_alpha={corner_a}, center_alpha={cx_a})"
            )

    write_mobile_manifest()
    print(f"OK manifest: {MOBILE_MANIFEST_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

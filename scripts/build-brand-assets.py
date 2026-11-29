"""
EkoPuncak — Official Brand Logo Asset Generator (Web + React Native Expo Mobile)
Generates crisp Lanczos-resampled PNG, multi-size ICO, OpenGraph 1200x630 banner,
Android Safe-Zone Adaptive Icon (74% centered on edge-matched emerald backdrop),
and Rounded Transparent Splash Icon from EkoPuncak_Official_Logo.jpg.
"""
import math
import os
import shutil
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

PROJECT_ROOT = r"d:\Users\paper\Ekonomi Kelompok 7 Project"
WEB_BRAND_DIR = os.path.join(PROJECT_ROOT, "assets", "brand")
MOBILE_ASSETS_DIR = os.path.join(PROJECT_ROOT, "ekopuncak-mobile", "assets")

DEFAULT_SOURCES = [
    os.path.join(WEB_BRAND_DIR, "EkoPuncak_Official_Logo.jpg"),
    os.path.join(PROJECT_ROOT, "EkoPuncak_Official_Logo.jpg"),
    r"C:\Users\paper\.gemini\antigravity\brain\f7eea700-5dc2-4c10-aa19-8bf680365ed6\scratch\logo_raw\EkoPuncak_Official_Logo.jpg",
]

PREVIEW_SHEET = r"C:\Users\paper\.gemini\antigravity\brain\f7eea700-5dc2-4c10-aa19-8bf680365ed6\scratch\brand_assets_preview.png"


def find_source_logo():
    for p in DEFAULT_SOURCES:
        if os.path.isfile(p):
            return p
    raise FileNotFoundError("EkoPuncak_Official_Logo.jpg tidak ditemukan!")


def load_font(size, bold=False):
    win_fonts = r"C:\Windows\Fonts"
    candidates = (
        ["segoeuib.ttf", "calibrib.ttf", "arialbd.ttf", "bahnschrift.ttf"]
        if bold
        else ["segoeui.ttf", "calibri.ttf", "arial.ttf", "bahnschrift.ttf"]
    )
    for fn in candidates:
        fp = os.path.join(win_fonts, fn)
        if os.path.isfile(fp):
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()


def rounded_rect_mask(size, radius):
    """High-res supersampled rounded rectangle alpha mask (4x AA)."""
    w, h = size
    scale = 4
    mask = Image.new("L", (w * scale, h * scale), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, w * scale - 1, h * scale - 1], radius=radius * scale, fill=255)
    return mask.resize((w, h), Image.Resampling.LANCZOS)


def apply_rounded_corners(img_rgb, radius_ratio=0.22):
    w, h = img_rgb.size
    rgba = img_rgb.convert("RGBA")
    r = max(2, int(round(min(w, h) * radius_ratio)))
    mask = rounded_rect_mask((w, h), r)
    rgba.putalpha(mask)
    return rgba


def build_adaptive_icon(master_rgb, canvas_size=1024, inner_scale=0.72):
    """
    Build Android Adaptive Icon (1024x1024) with verified Android 66% safe-zone margin:
    - Pure edge-matched seamless emerald gradient backdrop (no orange edge smearing)
    - Logo scaled to 72% (736x736) with slight optical centering (+16x, +22y) so Raka's
      top-left orange pom-pom, purple beanie, ears, and face sit completely inside
      Android's circular & squircle launcher safe zones without ever being clipped.
    """
    inner_px = int(round(canvas_size * inner_scale))
    ox = (canvas_size - inner_px) // 2 + 16
    oy = (canvas_size - inner_px) // 2 + 22

    # 1. Pure edge-matched seamless emerald gradient backdrop (sampled from logo top/bottom)
    bg = Image.new("RGB", (canvas_size, canvas_size))
    top_c = (50, 212, 145)    # #32D491 matches top sky edge
    mid_c = (16, 185, 129)    # #10B981 EkoPuncak Emerald
    bot_c = (8, 149, 124)     # #08957C matches bottom teal-emerald edge
    bg_px = bg.load()
    for y in range(canvas_size):
        t = y / (canvas_size - 1)
        if t < 0.5:
            u = t * 2.0
            c = tuple(int(round(top_c[k] * (1 - u) + mid_c[k] * u)) for k in range(3))
        else:
            u = (t - 0.5) * 2.0
            c = tuple(int(round(mid_c[k] * (1 - u) + bot_c[k] * u)) for k in range(3))
        for x in range(canvas_size):
            bg_px[x, y] = c

    # 2. Composite crisp Lanczos 72% logo with clean soft feathered rounded mask
    # so the logo background melts smoothly into the emerald canvas with zero harsh seam
    inner_logo = master_rgb.resize((inner_px, inner_px), Image.Resampling.LANCZOS)
    feather = 26
    inner_mask = Image.new("L", (inner_px, inner_px), 0)
    md = ImageDraw.Draw(inner_mask)
    md.rounded_rectangle(
        [feather, feather, inner_px - feather, inner_px - feather],
        radius=96,
        fill=255,
    )
    inner_mask = inner_mask.filter(ImageFilter.GaussianBlur(radius=14))

    out = bg.copy()
    out.paste(inner_logo, (ox, oy), inner_mask)
    return out


def build_og_image(master_rgb, width=1200, height=630):
    """
    Build 1200x630 OpenGraph / Twitter Card preview image:
    Deep Navy #0B1120 background + soft emerald glow + subtle topo curves +
    rounded Raka logo on left + crisp EkoPuncak branding typography on right.
    """
    base = Image.new("RGBA", (width, height), (11, 17, 32, 255))

    # Radial emerald & indigo ambient glows
    glow_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    # Left emerald aura behind logo
    gd.ellipse([40, 60, 560, 580], fill=(16, 185, 129, 72))
    # Top-right sky/emerald glow
    gd.ellipse([760, -140, 1280, 360], fill=(14, 165, 233, 45))
    # Bottom-right indigo glow
    gd.ellipse([820, 330, 1320, 760], fill=(99, 102, 241, 46))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=76))
    base = Image.alpha_composite(base, glow_layer)

    # Subtle topographic contour arcs in background
    topo = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    td = ImageDraw.Draw(topo)
    for i in range(5):
        off = i * 38
        td.arc([680 - off, -180 + off, 1460 - off, 540 + off], start=95, end=215, fill=(52, 211, 153, 30), width=2)
        td.arc([-260 - off, 360 + off, 420 - off, 940 + off], start=270, end=360, fill=(56, 189, 248, 24), width=2)
    base = Image.alpha_composite(base, topo)

    # Left: Official Raka Logo (330x330) with rounded corners & soft shadow + emerald ring
    logo_size = 330
    lx, ly = 96, (height - logo_size) // 2

    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([lx - 4, ly + 10, lx + logo_size + 4, ly + logo_size + 18], radius=76, fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=22))
    base = Image.alpha_composite(base, shadow)

    # Subtle outer emerald ring frame
    ring = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rd.rounded_rectangle([lx - 6, ly - 6, lx + logo_size + 6, ly + logo_size + 6], radius=78, outline=(52, 211, 153, 140), width=3)
    base = Image.alpha_composite(base, ring)

    logo_rounded = apply_rounded_corners(
        master_rgb.resize((logo_size, logo_size), Image.Resampling.LANCZOS),
        radius_ratio=0.22,
    )
    base.paste(logo_rounded, (lx, ly), logo_rounded)

    # Right: Clean Brand Typography
    draw = ImageDraw.Draw(base)
    tx = 486

    f_pill = load_font(19, bold=True)
    f_title = load_font(76, bold=True)
    f_sub = load_font(29, bold=True)
    f_body = load_font(24, bold=False)
    f_chip = load_font(19, bold=True)

    # Eyebrow pill (true alpha composite so translucent emerald looks super crisp on #0B1120)
    pill_text = "EKSPEDISI EKONOMI SMA INDONESIA"
    pill_bbox = draw.textbbox((0, 0), pill_text, font=f_pill)
    pw = (pill_bbox[2] - pill_bbox[0]) + 34
    ph = 40
    py = 136
    pill_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill_layer)
    pd.rounded_rectangle([tx, py, tx + pw, py + ph], radius=20, fill=(16, 185, 129, 44), outline=(52, 211, 153, 155), width=2)
    base = Image.alpha_composite(base, pill_layer)
    draw = ImageDraw.Draw(base)
    draw.text((tx + 17, py + 9), pill_text, font=f_pill, fill=(110, 231, 183, 255))

    # Main Title: EkoPuncak
    draw.text((tx, 194), "EkoPuncak", font=f_title, fill=(248, 250, 252, 255))

    # Accent underline bar
    draw.rounded_rectangle([tx, 286, tx + 132, 294], radius=4, fill=(16, 185, 129, 255))

    # Subtitle (2 clean lines)
    draw.text((tx, 316), "Platform Gamifikasi & Kurikulum", font=f_sub, fill=(226, 232, 240, 255))
    draw.text((tx, 354), "Ekonomi SMA (Kelas 10–12)", font=f_sub, fill=(52, 211, 153, 255))

    draw.text((tx, 404), "Peta Naik Gunung · Buku Paket Resmi · EkoTutor AI · Portal Guru", font=f_body, fill=(148, 163, 184, 255))

    # Bottom feature chips
    chips = ["27 Bab & 54 Video", "Liga Zamrud", "Tryout HOTS A–E"]
    cx = tx
    cy = 466
    for ch in chips:
        cb = draw.textbbox((0, 0), ch, font=f_chip)
        cw = (cb[2] - cb[0]) + 30
        draw.rounded_rectangle([cx, cy, cx + cw, cy + 40], radius=12, fill=(22, 32, 51, 235), outline=(148, 163, 184, 72), width=2)
        draw.text((cx + 15, cy + 9), ch, font=f_chip, fill=(241, 245, 249, 255))
        cx += cw + 12

    # Crisp outer border frame
    draw.rounded_rectangle([12, 12, width - 13, height - 13], radius=24, outline=(148, 163, 184, 42), width=2)
    return base.convert("RGB")


def generate_preview_sheet(icon_1024, adaptive_1024, splash_512, og_img, fav32):
    """Create a visual verification sheet including Android Circle & Squircle safe-zone tests."""
    W, H = 1280, 960
    sheet = Image.new("RGB", (W, H), (11, 17, 32))
    draw = ImageDraw.Draw(sheet)
    f_lbl = load_font(20, bold=True)

    # Top: OG Preview (scaled to 760x399)
    og_thumb = og_img.resize((760, 399), Image.Resampling.LANCZOS)
    sheet.paste(og_thumb, (30, 48))
    draw.text((30, 16), "1. OpenGraph Social Preview (og-ekopuncak.png - 1200x630)", font=f_lbl, fill=(110, 231, 183))

    # Top-right: Splash on #0B1120 & Favicon preview on Light + Dark bars
    draw.text((820, 16), "2. Splash Icon (512px) on #0B1120", font=f_lbl, fill=(110, 231, 183))
    draw.rounded_rectangle([820, 48, 1240, 340], radius=20, fill=(11, 17, 32), outline=(52, 211, 153), width=2)
    sp_thumb = splash_512.resize((210, 210), Image.Resampling.LANCZOS)
    sheet.paste(sp_thumb, (925, 88), sp_thumb)

    # Favicon light/dark tab bar strip
    draw.rounded_rectangle([820, 360, 1020, 420], radius=10, fill=(248, 250, 252))
    sheet.paste(fav32, (838, 374), fav32)
    draw.text((882, 378), "EkoPuncak", font=f_lbl, fill=(15, 23, 42))

    draw.rounded_rectangle([1040, 360, 1240, 420], radius=10, fill=(30, 41, 59))
    sheet.paste(fav32, (1058, 374), fav32)
    draw.text((1102, 378), "EkoPuncak", font=f_lbl, fill=(248, 250, 252))

    # Bottom row: Mobile Icon + Adaptive Icon Raw + Android Circle Mask (66% safe zone!) + Squircle Mask
    tile = 260
    y0 = 510
    draw.text((30, 474), "3. iOS icon.png (1024)", font=f_lbl, fill=(248, 250, 252))
    sheet.paste(icon_1024.resize((tile, tile), Image.Resampling.LANCZOS), (30, y0))

    draw.text((330, 474), "4. Adaptive Raw (74% Safe)", font=f_lbl, fill=(248, 250, 252))
    ad_thumb = adaptive_1024.resize((tile, tile), Image.Resampling.LANCZOS)
    sheet.paste(ad_thumb, (330, y0))
    # Draw faint dashed safe-zone circle indicator (66% diameter)
    m = int(round(tile * 0.17))
    draw.ellipse([330 + m, y0 + m, 330 + tile - m, y0 + tile - m], outline=(255, 255, 255), width=2)

    # Simulated Android Circle Crop (inner 66% cropped & displayed as launcher circle)
    draw.text((630, 474), "5. Android Circle Crop", font=f_lbl, fill=(110, 231, 183))
    crop_pad = int(round(1024 * 0.165))
    ad_crop = adaptive_1024.crop((crop_pad, crop_pad, 1024 - crop_pad, 1024 - crop_pad)).resize((tile, tile), Image.Resampling.LANCZOS)
    circ_mask = Image.new("L", (tile * 4, tile * 4), 0)
    ImageDraw.Draw(circ_mask).ellipse([0, 0, tile * 4 - 1, tile * 4 - 1], fill=255)
    circ_mask = circ_mask.resize((tile, tile), Image.Resampling.LANCZOS)
    sheet.paste(ad_crop, (630, y0), circ_mask)

    # Simulated Android Squircle Crop
    draw.text((930, 474), "6. Android Squircle Crop", font=f_lbl, fill=(110, 231, 183))
    sq_mask = rounded_rect_mask((tile, tile), int(tile * 0.28))
    sheet.paste(ad_crop, (930, y0), sq_mask)

    sheet.save(PREVIEW_SHEET, format="PNG")
    print(f"Saved visual verification sheet: {PREVIEW_SHEET}")


def main():
    os.makedirs(WEB_BRAND_DIR, exist_ok=True)
    os.makedirs(MOBILE_ASSETS_DIR, exist_ok=True)

    src = find_source_logo()
    master_copy = os.path.join(WEB_BRAND_DIR, "EkoPuncak_Official_Logo.jpg")
    if os.path.abspath(src) != os.path.abspath(master_copy):
        shutil.copy2(src, master_copy)
        print(f"Copied source master to: {master_copy}")

    master_rgb = Image.open(src).convert("RGB")
    w, h = master_rgb.size
    if w != h:
        side = min(w, h)
        master_rgb = master_rgb.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2))
    print(f"Loaded master logo: {master_rgb.size[0]}x{master_rgb.size[1]} RGB")

    # ---------------- A. WEBSITE ASSETS ----------------
    logo_512 = master_rgb.resize((512, 512), Image.Resampling.LANCZOS)
    logo_512.save(os.path.join(WEB_BRAND_DIR, "logo-512.png"), format="PNG", optimize=True)

    logo_192 = master_rgb.resize((192, 192), Image.Resampling.LANCZOS)
    logo_192.save(os.path.join(WEB_BRAND_DIR, "logo-192.png"), format="PNG", optimize=True)

    # Apple Touch Icon (180x180 opaque PNG — iOS rounds corners natively)
    apple_180 = master_rgb.resize((180, 180), Image.Resampling.LANCZOS)
    apple_180.save(os.path.join(WEB_BRAND_DIR, "apple-touch-icon.png"), format="PNG", optimize=True)

    # Browser Favicons (subtle 22% rounded corners RGBA for sleek tab look)
    fav_48 = apply_rounded_corners(master_rgb.resize((48, 48), Image.Resampling.LANCZOS), 0.22)
    fav_32 = apply_rounded_corners(master_rgb.resize((32, 32), Image.Resampling.LANCZOS), 0.22)
    fav_16 = apply_rounded_corners(master_rgb.resize((16, 16), Image.Resampling.LANCZOS), 0.20)
    fav_32.save(os.path.join(WEB_BRAND_DIR, "favicon-32x32.png"), format="PNG", optimize=True)
    fav_16.save(os.path.join(WEB_BRAND_DIR, "favicon-16x16.png"), format="PNG", optimize=True)

    # Multi-size favicon.ico (16x16, 32x32, 48x48) at Website Root
    fav_root = os.path.join(PROJECT_ROOT, "favicon.ico")
    fav_48.save(fav_root, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=[fav_32, fav_16])

    # OpenGraph 1200x630 Social Preview Card
    og_img = build_og_image(master_rgb, 1200, 630)
    og_img.save(os.path.join(WEB_BRAND_DIR, "og-ekopuncak.png"), format="PNG", optimize=True)

    # ---------------- B. REACT NATIVE EXPO MOBILE ASSETS ----------------
    # 1. icon.png (1024x1024 opaque RGB PNG for iOS App Store & Expo)
    icon_1024 = master_rgb.resize((1024, 1024), Image.Resampling.LANCZOS)
    icon_1024.save(os.path.join(MOBILE_ASSETS_DIR, "icon.png"), format="PNG", optimize=True)

    # 2. adaptive-icon.png (1024x1024 with 72% Safe Zone + seamless emerald backdrop)
    adaptive_1024 = build_adaptive_icon(master_rgb, 1024, inner_scale=0.72)
    adaptive_1024.save(os.path.join(MOBILE_ASSETS_DIR, "adaptive-icon.png"), format="PNG", optimize=True)

    # 3. splash-icon.png (512x512 RGBA PNG with crisp 22% rounded corners & transparent exterior)
    splash_512 = apply_rounded_corners(logo_512, radius_ratio=0.22)
    splash_512.save(os.path.join(MOBILE_ASSETS_DIR, "splash-icon.png"), format="PNG", optimize=True)

    # 4. favicon.png (48x48 RGBA PNG for Expo Web)
    fav_48.save(os.path.join(MOBILE_ASSETS_DIR, "favicon.png"), format="PNG", optimize=True)

    # Report sizes
    outputs = [
        os.path.join(PROJECT_ROOT, "favicon.ico"),
        os.path.join(WEB_BRAND_DIR, "logo-512.png"),
        os.path.join(WEB_BRAND_DIR, "logo-192.png"),
        os.path.join(WEB_BRAND_DIR, "apple-touch-icon.png"),
        os.path.join(WEB_BRAND_DIR, "favicon-32x32.png"),
        os.path.join(WEB_BRAND_DIR, "favicon-16x16.png"),
        os.path.join(WEB_BRAND_DIR, "og-ekopuncak.png"),
        os.path.join(MOBILE_ASSETS_DIR, "icon.png"),
        os.path.join(MOBILE_ASSETS_DIR, "adaptive-icon.png"),
        os.path.join(MOBILE_ASSETS_DIR, "splash-icon.png"),
        os.path.join(MOBILE_ASSETS_DIR, "favicon.png"),
    ]
    print("\nGenerated Brand Assets:")
    for fp in outputs:
        kb = round(os.path.getsize(fp) / 1024, 1)
        with Image.open(fp) as chk:
            print(f"  OK: {os.path.relpath(fp, PROJECT_ROOT)} -> {chk.size[0]}x{chk.size[1]} {chk.mode} ({kb} KB)")

    generate_preview_sheet(icon_1024, adaptive_1024, splash_512, og_img, fav_32)


if __name__ == "__main__":
    main()

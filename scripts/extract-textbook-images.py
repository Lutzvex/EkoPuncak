"""
EkoPuncak — Ekstraktor Gambar Infografik & Ilustrasi Soal Buku Paket Kemendikbudristek
Membaca 3 buku paket resmi di assets/textbooks/raw/ memakai pypdf + Pillow,
mengekspor gambar soal ke:
  - public/assets/question-media/textbook/
  - ekopuncak-mobile/assets/question-media/textbook/
dan menghasilkan metadata JSON agar mudah ditautkan oleh scripts/extract-textbook-questions.mjs.
"""
import io
import json
import os
import sys
from pypdf import PdfReader
from PIL import Image, ImageChops, ImageFile

ImageFile.LOAD_TRUNCATED_IMAGES = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
RAW_DIR = os.path.join(ROOT, 'assets', 'textbooks', 'raw')
WEB_OUT = os.path.join(ROOT, 'public', 'assets', 'question-media', 'textbook')
RN_OUT = os.path.join(ROOT, 'ekopuncak-mobile', 'assets', 'question-media', 'textbook')

os.makedirs(WEB_OUT, exist_ok=True)
os.makedirs(RN_OUT, exist_ok=True)

TARGETS = [
    {
        'key': 'k10_kegiatan_ekonomi',
        'pdf': 'centralpendidikan.com BS IPS K-X.pdf',
        'pages': [177],  # 1-based PDF page -> Hal 167
        'xobjects': ['/Im0'],
        'filename': 'k10_kegiatan_ekonomi.png',
        'caption': 'Ilustrasi Kegiatan Ekonomi: Transaksi di Kantin Sekolah (Buku IPS Kelas X Kemendikbudristek, Hal. 167)',
        'max_w': 900,
    },
    {
        'key': 'k10_lembaga_keuangan',
        'pdf': 'centralpendidikan.com BS IPS K-X.pdf',
        'pages': [217],  # Hal 207 Peta Konsep Lembaga Keuangan
        'xobjects': ['/Im0'],
        'filename': 'k10_lembaga_keuangan.png',
        'caption': 'Peta Konsep Lembaga Keuangan & Perbankan (Buku IPS Kelas X Kemendikbudristek, Hal. 207)',
        'max_w': 900,
    },
    {
        'key': 'k11_gini_bps_2023',
        'pdf': 'Ekonomi_BS_KLS_XI_Rev_2.pdf',
        'pages': [42],  # Hal 32 Gambar 1.11 (/R1817 adalah gambar penuh, /R1816 adalah soft-mask)
        'xobjects': ['/R1817'],
        'filename': 'k11_gini_bps_2023.png',
        'caption': 'Gambar 1.11 Infografik Tingkat Ketimpangan Pengeluaran Penduduk (BPS 2023 · Buku Ekonomi XI Hal. 32)',
        'max_w': 900,
    },
    {
        'key': 'k11_ketenagakerjaan_bps_2023',
        'pdf': 'Ekonomi_BS_KLS_XI_Rev_2.pdf',
        'pages': [82, 83],  # Hal 72-73 Gambar 2.2 (atas: TPT, bawah: Jam Kerja)
        'xobjects': ['/R2915', '/R2927'],
        'stitch_vertical': True,
        'filename': 'k11_ketenagakerjaan_bps_2023.png',
        'caption': 'Gambar 2.2 Infografik Keadaan Ketenagakerjaan Indonesia (BPS 2023 · Buku Ekonomi XI Hal. 72–73)',
        'max_w': 920,
    },
    {
        'key': 'k11_ihk_inflasi_bps_2024',
        'pdf': 'Ekonomi_BS_KLS_XI_Rev_2.pdf',
        'pages': [144, 145],  # Hal 134-135 Gambar 3.6 (/R4767 & /R4802 gambar penuh)
        'xobjects': ['/R4767', '/R4802'],
        'stitch_vertical': True,
        'filename': 'k11_ihk_inflasi_bps_2024.png',
        'caption': 'Gambar 3.6 Perkembangan Indeks Harga Konsumen (IHK) & Inflasi (BPS 2024 · Buku Ekonomi XI Hal. 134–135)',
        'max_w': 960,
    },
    {
        'key': 'k11_penerimaan_pajak_2023',
        'pdf': 'Ekonomi_BS_KLS_XI_Rev_2.pdf',
        'pages': [193],  # Hal 183 Gambar 4.9
        'xobjects': ['/R5996'],
        'filename': 'k11_penerimaan_pajak_2023.png',
        'caption': 'Gambar 4.9 Kemenkeu Optimis Penerimaan Pajak 2023 (Antara 2023 · Buku Ekonomi XI Hal. 183)',
        'max_w': 920,
    },
    {
        'key': 'k12_neraca_perdagangan_bi_2022',
        'pdf': 'Ekonomi_BS_KLS_XII.pdf',
        'pages': [80],  # Hal 68 Gambar 2.3
        'xobjects': ['/Im0'],
        'filename': 'k12_neraca_perdagangan_bi_2022.png',
        'caption': 'Gambar 2.3 Infografik Neraca Perdagangan Indonesia 2022 (Bank Indonesia 2022 · Buku Ekonomi XII Hal. 68)',
        'max_w': 900,
    },
]


def extract_xobject_image(reader, page_1based, xobj_name):
    page = reader.pages[page_1based - 1]
    res = page.get('/Resources')
    if res is not None:
        res = res.get_object()
    xobjs = res.get('/XObject') if res else None
    if xobjs is not None:
        xobjs = xobjs.get_object()
    if not xobjs or xobj_name not in xobjs:
        raise KeyError(f'XObject {xobj_name} tidak ditemukan di halaman PDF {page_1based}')
    obj = xobjs[xobj_name].get_object()
    flt = str(obj.get('/Filter') or '')
    im = None
    candidates = [getattr(obj, '_data', None), None]
    if 'JPX' not in flt and 'DCT' not in flt:
        candidates = [None, getattr(obj, '_data', None)]
    for cand in candidates:
        raw = obj.get_data() if cand is None else cand
        if not raw:
            continue
        try:
            tmp = Image.open(io.BytesIO(raw))
            tmp.load()
            im = tmp
            break
        except Exception:
            continue
    if im is None:
        raise RuntimeError(f'Gagal mendekode gambar {xobj_name} di halaman PDF {page_1based}')
    if im.mode == 'CMYK':
        # PDF /DeviceCMYK + /DCTDecode memakai kanal CMYK Adobe terbalik bila Decode=None
        decode = obj.get('/Decode')
        if decode is None:
            im = ImageChops.invert(im)
        im = im.convert('RGB')
    elif im.mode == 'RGBA':
        bg = Image.new('RGB', im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    elif im.mode != 'RGB':
        im = im.convert('RGB')
    return im


def main():
    readers = {}
    exported = []
    for t in TARGETS:
        pdf_path = os.path.join(RAW_DIR, t['pdf'])
        if not os.path.exists(pdf_path):
            print(f"[WARN] PDF tidak ditemukan: {pdf_path}", file=sys.stderr)
            continue
        if pdf_path not in readers:
            readers[pdf_path] = PdfReader(pdf_path)
        reader = readers[pdf_path]
        imgs = []
        for pno, xname in zip(t['pages'], t['xobjects']):
            imgs.append(extract_xobject_image(reader, pno, xname))
        if t.get('stitch_vertical') and len(imgs) > 1:
            max_w = max(im.width for im in imgs)
            norm_imgs = []
            for im in imgs:
                if im.width != max_w:
                    nh = int(im.height * (max_w / im.width))
                    im = im.resize((max_w, nh), Image.LANCZOS)
                norm_imgs.append(im)
            total_h = sum(im.height for im in norm_imgs)
            combined = Image.new('RGB', (max_w, total_h), (255, 255, 255))
            y = 0
            for im in norm_imgs:
                combined.paste(im, (0, y))
                y += im.height
            final_im = combined
        else:
            final_im = imgs[0]

        max_w = t.get('max_w', 920)
        if final_im.width > max_w:
            nh = int(final_im.height * (max_w / final_im.width))
            final_im = final_im.resize((max_w, nh), Image.LANCZOS)

        web_path = os.path.join(WEB_OUT, t['filename'])
        rn_path = os.path.join(RN_OUT, t['filename'])
        final_im.save(web_path, format='PNG', optimize=True)
        final_im.save(rn_path, format='PNG', optimize=True)

        size_kb = round(os.path.getsize(web_path) / 1024.0, 1)
        exported.append({
            'key': t['key'],
            'filename': t['filename'],
            'webSrc': f"public/assets/question-media/textbook/{t['filename']}",
            'width': final_im.width,
            'height': final_im.height,
            'sizeKb': size_kb,
            'caption': t['caption'],
        })
        print(f"[OK] {t['filename']} ({final_im.width}x{final_im.height}, {size_kb} KB)")

    print('__EXPORT_JSON__' + json.dumps(exported, ensure_ascii=False))


if __name__ == '__main__':
    main()

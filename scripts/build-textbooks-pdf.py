#!/usr/bin/env python3
"""
EkoPuncak — Automated Kemendikbudristek Textbook PDF Slicer
-----------------------------------------------------------
Memotong 3 buku sumber resmi Kemendikbudristek di `assets/textbooks/raw/`
menjadi 21 file PDF ringan per bab & buku utuh ke `public/assets/textbooks/`.

Fitur Wajib:
- Deteksi otomatis offset halaman cetak buku vs indeks halaman PDF
  (akibat sampul & halaman romawi i..xii) dari isi teks PDF.
- Log verifikasi `PDF page X -> Halaman buku Y` sebelum setiap pemotongan.
- Menghasilkan `public/assets/textbooks/manifest.json` berisi ukuran file aktual.
"""
import json
import logging
import os
import re
import shutil
import sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter

logging.getLogger("pypdf").setLevel(logging.ERROR)

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "textbooks" / "raw"
OUT_DIR = ROOT / "public" / "assets" / "textbooks"


def clean_text(page) -> str:
    try:
        raw = page.extract_text() or ""
    except Exception:
        raw = ""
    return re.sub(r"\s+", " ", raw).strip()


def format_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.1f} MB"
    return f"{max(1, round(num_bytes / 1024))} KB"


def detect_offset(reader: PdfReader, book_key: str) -> tuple[int, int, int, str]:
    """
    Deteksi otomatis offset (pdf_page_1based - book_page) dengan mencari halaman
    isi bab pertama (mengabaikan Daftar Isi di 12 halaman awal).
    Mengembalikan: (offset, anchor_pdf_page, anchor_book_page, snippet)
    """
    total = len(reader.pages)

    if book_key == "k10":
        # Cari halaman pembuka Tema 03: Ilmu Ekonomi (halaman buku 145)
        for idx in range(20, total):
            txt = clean_text(reader.pages[idx])
            low = txt.lower()
            if (
                ("manusia dan upaya pemenuhan kebutuhan" in low or "ilmu ekonomi:" in low)
                and ("tema 03" in low or "t ema 03" in low)
                and "daftar isi" not in low
            ):
                pdf_page = idx + 1
                book_page = 145
                # Verifikasi halaman berikutnya memuat angka "146" dan "147"
                next1 = clean_text(reader.pages[idx + 1]) if idx + 1 < total else ""
                next2 = clean_text(reader.pages[idx + 2]) if idx + 2 < total else ""
                if "146" in next1[:25] and "147" in next2[:25]:
                    return (pdf_page - book_page, pdf_page, book_page, txt[:110])
        raise RuntimeError("Gagal mendeteksi offset halaman Tema 03 pada buku Kelas 10!")

    if book_key == "k11":
        # Cari halaman pembuka BAB I Pertumbuhan Ekonomi dan Kemiskinan (halaman buku 1)
        for idx in range(5, min(30, total)):
            txt = clean_text(reader.pages[idx])
            low = txt.lower()
            if (
                "pertumbuhan ekonomi dan kemiskinan" in low
                and "bab" in low
                and "daftar isi" not in low
                and "...." not in low
            ):
                pdf_page = idx + 1
                book_page = 1
                next1 = clean_text(reader.pages[idx + 1]) if idx + 1 < total else ""
                next2 = clean_text(reader.pages[idx + 2]) if idx + 2 < total else ""
                if "2" in next1[:50] and "3bab i" in next2.lower()[:25]:
                    return (pdf_page - book_page, pdf_page, book_page, txt[:110])
        raise RuntimeError("Gagal mendeteksi offset halaman BAB I pada buku Kelas 11!")

    if book_key == "k12":
        # Cari halaman pembuka BAB 1 Pertumbuhan dan Pembangunan Ekonomi (halaman buku 1)
        for idx in range(6, min(30, total)):
            txt = clean_text(reader.pages[idx])
            low = txt.lower()
            if (
                low.startswith("bab 1")
                and "pertumbuhan dan pembangunan ekonomi" in low
                and "daftar isi" not in low
            ):
                pdf_page = idx + 1
                book_page = 1
                next2 = clean_text(reader.pages[idx + 2]) if idx + 2 < total else ""
                next3 = clean_text(reader.pages[idx + 3]) if idx + 3 < total else ""
                if "3" in next2[:60] and next3.startswith("4"):
                    return (pdf_page - book_page, pdf_page, book_page, txt[:110])
        raise RuntimeError("Gagal mendeteksi offset halaman BAB 1 pada buku Kelas 12!")

    raise ValueError(f"Unknown book_key: {book_key}")


def slice_pdf(
    reader: PdfReader,
    pdf_start: int,
    pdf_end: int,
    out_path: Path,
    title: str,
) -> dict:
    """Potong rentang halaman PDF 1-based inklusif [pdf_start..pdf_end] ke out_path."""
    total = len(reader.pages)
    if pdf_start < 1 or pdf_end > total or pdf_start > pdf_end:
        raise ValueError(
            f"Rentang halaman PDF tidak valid untuk {out_path.name}: {pdf_start}-{pdf_end} (total={total})"
        )

    writer = PdfWriter()
    for p in range(pdf_start - 1, pdf_end):
        writer.add_page(reader.pages[p])

    writer.add_metadata(
        {
            "/Title": title,
            "/Producer": "EkoPuncak Textbook Slicer (Kemendikbudristek Kurikulum Merdeka)",
        }
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "wb") as fh:
        writer.write(fh)

    size_bytes = out_path.stat().st_size
    return {
        "fileName": out_path.name,
        "pdfStart": pdf_start,
        "pdfEnd": pdf_end,
        "pageCount": pdf_end - pdf_start + 1,
        "sizeBytes": size_bytes,
        "sizeLabel": format_size(size_bytes),
    }


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    books = [
        {
            "key": "k10",
            "grade": 10,
            "sourceFile": "centralpendidikan.com BS IPS K-X.pdf",
            "bookTitle": "Ilmu Pengetahuan Sosial SMA Kelas X (Tema 03: Ilmu Ekonomi)",
            "publisher": "Kemendikbudristek (2021)",
            "isbn": "978-602-244-361-2",
            "slices": [
                ("k10_full_ekonomi.pdf", "Tema 03 Utuh: Ilmu Ekonomi — Manusia & Upaya Pemenuhan Kebutuhan", 145, 212),
                ("k10_bab1_pengantar_ekonomi.pdf", "Pengantar Ilmu Ekonomi, Kelangkaan, Skala Prioritas & Literasi Keuangan", 145, 166),
                ("k10_bab2_kegiatan_ekonomi.pdf", "Kegiatan Ekonomi (Produksi, Distribusi, Konsumsi)", 167, 168),
                ("k10_bab3_pasar_harga.pdf", "Pasar & Terbentuknya Harga Pasar (Permintaan, Penawaran, Keseimbangan)", 169, 184),
                ("k10_bab4_lembaga_keuangan.pdf", "Lembaga Keuangan (Bank, IKNB, Pasar Modal & OJK)", 185, 205),
                ("k10_evaluasi_ekonomi.pdf", "Kesimpulan Visual & Evaluasi Tema Ilmu Ekonomi", 206, 212),
            ],
        },
        {
            "key": "k11",
            "grade": 11,
            "sourceFile": "Ekonomi_BS_KLS_XI_Rev_2.pdf",
            "bookTitle": "Ekonomi untuk SMA/MA Kelas XI (Edisi Revisi 2024)",
            "publisher": "Kemendikbudristek (Edisi Revisi 2024)",
            "isbn": "978-623-388-196-8",
            "fullCopyFile": "k11_full.pdf",
            "slices": [
                ("k11_bab1_pertumbuhan_kemiskinan.pdf", "Bab I: Pertumbuhan Ekonomi & Kemiskinan", 1, 54),
                ("k11_bab1a_pendapatan_nasional.pdf", "Pendapatan Nasional & Pendapatan per Kapita", 1, 15),
                ("k11_bab1b_pertumbuhan_ekonomi.pdf", "Pertumbuhan Ekonomi & Teorinya", 16, 24),
                ("k11_bab1c_kesenjangan_kemiskinan.pdf", "Kesenjangan Ekonomi, Kurva Lorenz/Gini & Kemiskinan", 25, 42),
                ("k11_bab1d_ekonomi_digital.pdf", "Ekonomi Digital & Fintech", 43, 54),
                ("k11_bab2_ketenagakerjaan.pdf", "Bab II: Ketenagakerjaan, Pengangguran & Sistem Upah", 55, 90),
                ("k11_bab3_uang_inflasi_moneter.pdf", "Bab III: Uang, Inflasi & Kebijakan Moneter", 91, 138),
                ("k11_bab4_apbn_apbd_fiskal.pdf", "Bab IV: APBN, APBD, Perpajakan & Kebijakan Fiskal", 139, 186),
            ],
        },
        {
            "key": "k12",
            "grade": 12,
            "sourceFile": "Ekonomi_BS_KLS_XII.pdf",
            "bookTitle": "Ekonomi untuk SMA/MA Kelas XII (Kurikulum Merdeka)",
            "publisher": "Kemendikbudristek (2022)",
            "isbn": "978-602-427-972-1",
            "fullCopyFile": "k12_full.pdf",
            "slices": [
                ("k12_bab_ekonomi_internasional.pdf", "Ekonomi Internasional (Perdagangan, Kebijakan, Neraca Pembayaran & Kerja Sama)", 39, 90),
                ("k12_bab_akuntansi_pda.pdf", "Akuntansi — Bagian 1: Persamaan Dasar Akuntansi, Bukti & Analisis Transaksi", 133, 169),
                ("k12_bab_akuntansi_laporan.pdf", "Akuntansi — Bagian 2: Laporan Keuangan", 170, 197),
                ("k12_review_pembangunan_ekonomi.pdf", "Review UTBK: Pertumbuhan, Pembangunan Ekonomi & Ekonomi Digital", 1, 38),
                ("k12_review_apbn_apbd_pajak.pdf", "Review UTBK: APBN, APBD & Perpajakan", 91, 132),
            ],
        },
    ]

    manifest = {"generatedBy": "scripts/build-textbooks-pdf.py", "files": {}}

    for book in books:
        src_path = RAW_DIR / book["sourceFile"]
        if not src_path.exists():
            raise FileNotFoundError(f"File sumber tidak ditemukan: {src_path}")

        reader = PdfReader(str(src_path))
        total_pdf_pages = len(reader.pages)
        offset, anchor_pdf, anchor_book, snippet = detect_offset(reader, book["key"])

        print("=" * 74)
        print(f"[{book['key'].upper()}] {book['sourceFile']} ({total_pdf_pages} halaman PDF)")
        print(
            f"  [OFFSET TERDETEKSI] offset = +{offset} | Verifikasi: PDF page {anchor_pdf} -> Halaman buku {anchor_book}"
        )
        print(f"  [SNIPPET ANCHOR]    {snippet}")

        # Salin buku utuh untuk K11 & K12 (K10 buku utuhnya khusus Tema 03 hal. 145-212)
        if book.get("fullCopyFile"):
            full_name = book["fullCopyFile"]
            full_out = OUT_DIR / full_name
            shutil.copyfile(src_path, full_out)
            sz = full_out.stat().st_size
            print(
                f"  -> {full_name:<38} | PDF 1-{total_pdf_pages:<3} ({total_pdf_pages:3d} hlm) | {format_size(sz):>8} [BUKU UTUH]"
            )
            manifest["files"][full_name] = {
                "fileName": full_name,
                "grade": book["grade"],
                "title": book["bookTitle"],
                "bookStart": 1,
                "bookEnd": total_pdf_pages - offset,
                "pdfStart": 1,
                "pdfEnd": total_pdf_pages,
                "pageCount": total_pdf_pages,
                "sizeBytes": sz,
                "sizeLabel": format_size(sz),
                "offset": offset,
            }

        for out_name, title, book_start, book_end in book["slices"]:
            pdf_start = book_start + offset
            pdf_end = book_end + offset
            start_snip = clean_text(reader.pages[pdf_start - 1])[:70]
            end_snip = clean_text(reader.pages[pdf_end - 1])[:70]
            print(
                f"  [CEK] PDF page {pdf_start} -> Halaman buku {book_start} ({start_snip!r})"
            )
            res = slice_pdf(reader, pdf_start, pdf_end, OUT_DIR / out_name, title)
            print(
                f"  -> {out_name:<38} | Hal. {book_start:>3}-{book_end:<3} (PDF {pdf_start:>3}-{pdf_end:<3}, {res['pageCount']:2d} hlm) | {res['sizeLabel']:>8}"
            )
            manifest["files"][out_name] = {
                **res,
                "grade": book["grade"],
                "title": title,
                "bookStart": book_start,
                "bookEnd": book_end,
                "offset": offset,
                "endPreview": end_snip,
            }

    manifest_path = OUT_DIR / "manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)

    print("=" * 74)
    print(f"SELESAI: {len(manifest['files'])} file PDF tersimpan di {OUT_DIR}")
    print(f"Manifest: {manifest_path}")


if __name__ == "__main__":
    main()

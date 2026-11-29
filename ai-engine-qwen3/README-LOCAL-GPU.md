# 🚀 EkoPuncak AI Engine — `Qwen/Qwen3-8B` Local Laptop GPU (RTX 4050 6GB VRAM) + Hybrid RAG

Folder `/ai-engine-qwen3/` ini berisi seluruh pipeline **4-bit QLoRA Fine-Tuning** dan **Local FastAPI + Ollama Inference Server** untuk menjalankan model open-weights **`Qwen/Qwen3-8B`** (Hugging Face ID: `Qwen/Qwen3-8B`) langsung di **GPU Laptop NVIDIA GeForce RTX 4050 (6GB VRAM)** Anda, lengkap dengan **Retrieval-Augmented Generation (RAG)** Kurikulum Ekonomi SMA Kelas 10, 11, dan 12.

---

## 📁 Struktur Direktori `/ai-engine-qwen3/`

```text
ai-engine-qwen3/
├── requirements.txt                # Dependensi PyTorch CUDA, Transformers, PEFT, BitsAndBytes, TRL, Unsloth, FastAPI
├── dataset-ekonomi-sma.jsonl       # 56+ pasangan Instruction-Tuning Ekonomi SMA (Kelas 10 Mikro, 11 Makro, 12 Akuntansi & HOTS JSON)
├── finetune_qwen3_8b_qlora.py      # Script 4-bit QLoRA Fine-Tuning khusus VRAM 6GB (max_seq_length=2048, r=16, grad_accum=8)
├── local_rag_server.py             # Server FastAPI (http://127.0.0.1:8000/v1/chat/completions) dengan CORS + dukungan Ngrok/Cloudflare
└── README-LOCAL-GPU.md             # Panduan lengkap terminal (file ini)
```

---

## 🛠️ Langkah 1: Persiapan Environment Python & CUDA di Laptop (RTX 4050 6GB)

Buka **PowerShell** atau **Terminal VS Code** di folder proyek, lalu jalankan perintah berikut:

```powershell
# 1. Masuk ke direktori AI Engine
cd "ai-engine-qwen3"

# 2. Buat & aktifkan Virtual Environment Python
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 3. Instal PyTorch dengan akselerasi CUDA 12.1 / 12.4 untuk RTX 4050
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# 4. Instal seluruh paket pendukung QLoRA & FastAPI RAG Server
pip install -r requirements.txt
```

---

## 🔥 Langkah 2: Menjalankan 4-bit QLoRA Fine-Tuning `Qwen/Qwen3-8B` di RTX 4050 (6GB VRAM)

Script `finetune_qwen3_8b_qlora.py` telah dikonfigurasi khusus untuk **VRAM 6GB**:
- **Kuantisasi 4-bit NF4 (`bitsandbytes` / `unsloth`)** + Double Quantization (~4.4 GB VRAM)
- **`per_device_train_batch_size = 1`** & **`gradient_accumulation_steps = 8`**
- **`max_seq_length = 2048`**, **`r = 16`**, **`lora_alpha = 32`**, **`optim = "paged_adamw_8bit"`**

```powershell
# Uji validasi dataset terlebih dahulu (instan tanpa unduh model):
python finetune_qwen3_8b_qlora.py --dry-run

# Jalankan Fine-Tuning QLoRA penuh di GPU RTX 4050:
python finetune_qwen3_8b_qlora.py --epochs 3 --max-seq-length 2048 --lora-r 16
```

Setelah selesai, adapter **`Qwen3-8B-EkoPuncak-LoRA`** beserta `Modelfile` akan tersimpan otomatis di `./qwen3-8b-ekopuncak-lora/`.

---

## ⚡ Langkah 3: Menjalankan Local GPU & RAG Server (`Port 8000` / `Port 11434`)

Anda dapat memilih salah satu dari **2 cara paling nyaman** di laptop Anda:

### Opsi A (Paling Ringan & Cepat): Kombinasi Ollama `qwen3:8b` + FastAPI RAG Server
1. Pastikan [Ollama](https://ollama.com) terinstal di laptop, lalu tarik model `qwen3:8b`:
   ```powershell
   ollama pull qwen3:8b
   # Opsional: Jika sudah menjalankan fine-tuning, daftarkan adapter EkoPuncak ke Ollama:
   # ollama create qwen3-ekopuncak -f ./qwen3-8b-ekopuncak-lora/Modelfile
   ```
2. Nyalakan server RAG FastAPI di port `8000`:
   ```powershell
   python local_rag_server.py --port 8000
   ```

### Opsi B (Direct Hugging Face 4-bit QLoRA di VRAM):
Langsung memuat bobot `Qwen/Qwen3-8B` + adapter `./qwen3-8b-ekopuncak-lora` di dalam proses FastAPI:
```powershell
python local_rag_server.py --port 8000 --load-hf
```

> 💡 **Catatan:** Bahkan sebelum Anda mengunduh bobot 5GB `Qwen/Qwen3-8B`, menjalankan `python local_rag_server.py` sudah langsung mengaktifkan endpoint `http://127.0.0.1:8000/v1/chat/completions` dan `/v1/status` menggunakan mesin **Hybrid QLoRA Dataset + RAG Engine**!

---

## 🌐 Langkah 4: Membagikan GPU Laptop ke Teman/Penguji Online (Mode 2 — Public Tunnel)

Agar teman atau guru yang membuka link Vercel EkoPuncak di HP/laptop mereka dapat terhubung langsung ke `Qwen/Qwen3-8B` yang berjalan di GPU RTX 4050 laptop Anda secara *real-time*:

### Menggunakan Cloudflare Tunnel (Gratis & Tanpa Perlu Akun):
```powershell
cloudflared tunnel --url http://127.0.0.1:8000
```
Salin URL publik yang muncul (misal: `https://random-name.trycloudflare.com`), lalu buka menu **Pengaturan (`#settings`)** di aplikasi EkoPuncak:
1. Pilih Mode Eksekusi: **`Public Tunnel URL (Ngrok/Cloudflare)`**
2. Tempel URL `https://random-name.trycloudflare.com/v1/chat/completions`
3. Klik **`⚡ Test Ping ke Qwen/Qwen3-8B di Laptop`**!

### Menggunakan Ngrok:
```powershell
ngrok http 8000
```
Salin URL Forwarding HTTPS (misal: `https://xxxx-xx-xx.ngrok-free.app`), lalu tempel di menu **`#settings`** EkoPuncak. Aplikasi sudah dilengkapi header `ngrok-skip-browser-warning: true` secara otomatis.

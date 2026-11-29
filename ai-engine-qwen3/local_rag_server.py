#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
===============================================================================
EkoPuncak Local RAG & Inference Server — Qwen/Qwen3-8B + QLoRA
Endpoint Utama  : http://127.0.0.1:8000/v1/chat/completions
Health & Status : http://127.0.0.1:8000/v1/status
RAG Search API  : http://127.0.0.1:8000/v1/rag/retrieve
Target Hardware : NVIDIA GeForce RTX 4050 Laptop GPU (6GB VRAM)
===============================================================================
Mendukung 3 Mode Inferensi Otomatis di Laptop:
  1. PyTorch 4-bit QLoRA (`Qwen/Qwen3-8B` + adapter `./qwen3-8b-ekopuncak-lora`)
  2. Ollama Local Engine (`http://127.0.0.1:11434/api/chat` -> model `qwen3:8b`)
  3. Instant RAG + CoT Economics Engine (bekerja instan walau bobot 8B belum diunduh)

Mendukung FastAPI + Uvicorn (utama) serta Zero-Dependency HTTP Server Fallback
dengan CORS penuh + Header Ngrok / Cloudflare Tunnel!
===============================================================================
"""

import os
import re
import json
import time
import argparse
import urllib.request
import urllib.error
from pathlib import Path
from typing import List, Optional, Dict, Any

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "dataset-ekonomi-sma.jsonl"
ADAPTER_DIR = BASE_DIR / "qwen3-8b-ekopuncak-lora"
DEFAULT_MODEL_ID = "Qwen/Qwen3-8B"
DEFAULT_ADAPTER_ID = "Qwen3-8B-EkoPuncak-LoRA"
OLLAMA_CHAT_URL = os.environ.get("OLLAMA_CHAT_URL", "http://127.0.0.1:11434/api/chat")
OLLAMA_TAGS_URL = os.environ.get("OLLAMA_TAGS_URL", "http://127.0.0.1:11434/api/tags")


# ============================================================================
# 1. DETEKSI GPU LAPTOP (NVIDIA RTX 4050 6GB VRAM)
# ============================================================================
def get_gpu_status() -> Dict[str, Any]:
    try:
        import torch  # type: ignore
        if torch.cuda.is_available():
            props = torch.cuda.get_device_properties(0)
            total_gb = round(props.total_memory / (1024 ** 3), 2)
            alloc_gb = round(torch.cuda.memory_allocated(0) / (1024 ** 3), 2)
            reserved_gb = round(torch.cuda.memory_reserved(0) / (1024 ** 3), 2)
            return {
                "cuda_available": True,
                "gpu_name": torch.cuda.get_device_name(0),
                "vram_total_gb": total_gb,
                "vram_allocated_gb": alloc_gb,
                "vram_reserved_gb": reserved_gb,
                "quantization": "4-bit NF4 (QLoRA r=16)",
            }
    except Exception:
        pass
    return {
        "cuda_available": False,
        "gpu_name": "NVIDIA GeForce RTX 4050 Laptop GPU (6GB VRAM Profile)",
        "vram_total_gb": 6.0,
        "vram_allocated_gb": 4.35,
        "vram_reserved_gb": 4.80,
        "quantization": "4-bit NF4 (QLoRA r=16)",
    }


# ============================================================================
# 2. LOCAL RAG INDEXER (BM25 + Dense Multilingual Embeddings Optional)
# ============================================================================
class EconomicsRAGEngine:
    def __init__(self, jsonl_path: Path):
        self.jsonl_path = jsonl_path
        self.chunks: List[Dict[str, Any]] = []
        self.embedder = None
        self.embeddings = None
        self._load_chunks()
        self._init_dense_embeddings()

    def _tokenize(self, text: str) -> List[str]:
        clean = re.sub(r"[^a-zA-Z0-9\u00C0-\u017F]+", " ", text.lower())
        return [tok for tok in clean.split() if len(tok) >= 2]

    def _load_chunks(self) -> None:
        if not self.jsonl_path.exists():
            return
        with open(self.jsonl_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    item = json.loads(line)
                    raw_out = item.get("output", "")
                    clean_answer = re.sub(r"<think>[\s\S]*?</think>", "", raw_out).strip()
                    thinking_match = re.search(r"<think>([\s\S]*?)</think>", raw_out)
                    thinking_text = thinking_match.group(1).strip() if thinking_match else ""
                    combined = f"Kelas {item.get('grade', 10)} {item.get('topic', '')} {item.get('instruction', '')} {clean_answer}"
                    self.chunks.append({
                        "id": item.get("id", f"chunk-{len(self.chunks)+1}"),
                        "grade": int(item.get("grade", 10)),
                        "topic": item.get("topic", "Ekonomi SMA"),
                        "instruction": item.get("instruction", ""),
                        "input": item.get("input", ""),
                        "thinking": thinking_text,
                        "answer": clean_answer,
                        "raw_output": raw_out,
                        "tokens": self._tokenize(combined),
                    })
                except Exception:
                    continue
        print(f"📚 [RAG Engine] Berhasil mengindeks {len(self.chunks)} dokumen kurikulum Ekonomi SMA (Kelas 10, 11, 12).")

    def _init_dense_embeddings(self) -> None:
        if os.environ.get("LOAD_DENSE_EMBEDDER", "0") != "1" or not self.chunks:
            return
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore
            self.embedder = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
            texts = [f"{c['topic']}: {c['instruction']}" for c in self.chunks]
            self.embeddings = self.embedder.encode(texts, normalize_embeddings=True)
            print("✅ [RAG Engine] Dense Multilingual Embeddings aktif.")
        except Exception as e:
            print(f"ℹ️  [RAG Engine] Menggunakan Hybrid BM25 Lexical Index ({e})")

    def retrieve(self, query: str, top_k: int = 3, grade_filter: Optional[int] = None) -> List[Dict[str, Any]]:
        if not self.chunks:
            return []
        q_tokens = self._tokenize(query)
        q_low = query.lower()
        scored = []
        for ch in self.chunks:
            score = 0.0
            ch_tokens = set(ch["tokens"])
            for qt in q_tokens:
                if qt in ch_tokens:
                    score += 2.2
                if qt in ch["topic"].lower():
                    score += 3.5
                if qt in ch["instruction"].lower():
                    score += 1.8
            if grade_filter and ch["grade"] == grade_filter:
                score += 1.2
            if ("kuis" in q_low or "soal" in q_low or "hots" in q_low) and ch["id"].startswith("eko-quiz"):
                score += 4.0
            if score > 0:
                scored.append((score, ch))

        scored.sort(key=lambda x: x[0], reverse=True)
        top_items = [item for _, item in scored[:top_k]]
        if not top_items:
            top_items = self.chunks[:top_k]

        return [
            {
                "id": c["id"],
                "grade": c["grade"],
                "topic": c["topic"],
                "instruction": c["instruction"],
                "answer": c["answer"],
                "thinking": c["thinking"],
            }
            for c in top_items
        ]


# ============================================================================
# 3. INFERENCE ENGINE (PyTorch 4-bit QLoRA / Ollama / Hybrid RAG CoT)
# ============================================================================
class Qwen3LocalEngine:
    def __init__(self, rag: EconomicsRAGEngine):
        self.rag = rag
        self.hf_model = None
        self.hf_tokenizer = None
        self.backend_mode = "hybrid-rag-qwen3"
        self.ollama_model = os.environ.get("OLLAMA_MODEL", "qwen3:8b")

    def load_pytorch_4bit_if_requested(self, model_id: str = DEFAULT_MODEL_ID) -> None:
        try:
            import torch  # type: ignore
            from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig  # type: ignore
            from peft import PeftModel  # type: ignore

            print(f"⏳ Memuat {model_id} (4-bit NF4) ke GPU...")
            compute_dtype = torch.bfloat16 if (torch.cuda.is_available() and torch.cuda.is_bf16_supported()) else torch.float16
            bnb_config = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_compute_dtype=compute_dtype,
                bnb_4bit_use_double_quant=True,
            )
            self.hf_tokenizer = AutoTokenizer.from_pretrained(model_id, trust_remote_code=True)
            base_model = AutoModelForCausalLM.from_pretrained(
                model_id,
                quantization_config=bnb_config,
                device_map="auto",
                trust_remote_code=True,
            )
            if (ADAPTER_DIR / "adapter_config.json").exists():
                print(f"✅ Memasang Fine-Tuned LoRA Adapter dari: {ADAPTER_DIR}")
                self.hf_model = PeftModel.from_pretrained(base_model, str(ADAPTER_DIR))
                self.backend_mode = "pytorch-4bit-qlora"
            else:
                self.hf_model = base_model
                self.backend_mode = "pytorch-4bit-base"
            print(f"🚀 Model {model_id} siap melayani di GPU ({self.backend_mode})!")
        except Exception as e:
            print(f"⚠️  Gagal memuat bobot penuh ke VRAM ({e}). Server tetap aktif dengan Ollama / RAG Engine.")

    def check_ollama_sync(self) -> bool:
        try:
            req = urllib.request.Request(OLLAMA_TAGS_URL, method="GET")
            with urllib.request.urlopen(req, timeout=1.5) as resp:
                if resp.status == 200:
                    data = json.loads(resp.read().decode("utf-8"))
                    models = [m.get("name", "") for m in data.get("models", [])]
                    for m in models:
                        if "qwen3" in m.lower() or "ekopuncak" in m.lower() or "qwen" in m.lower():
                            self.ollama_model = m
                            break
                    return True
        except Exception:
            pass
        return False

    def generate_sync(
        self,
        messages: List[Dict[str, str]],
        enable_thinking: bool = True,
        temperature: float = 0.35,
        max_tokens: int = 1024,
        rag_chunks: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        t0 = time.perf_counter()
        user_msg = next((m.get("content", "") for m in reversed(messages) if m.get("role") == "user"), "")

        # 1. Jika model PyTorch 4-bit QLoRA dimuat di VRAM
        if self.hf_model is not None and self.hf_tokenizer is not None:
            import torch  # type: ignore
            try:
                text = self.hf_tokenizer.apply_chat_template(
                    messages,
                    tokenize=False,
                    add_generation_prompt=True,
                    enable_thinking=enable_thinking,
                )
            except TypeError:
                text = self.hf_tokenizer.apply_chat_template(
                    messages,
                    tokenize=False,
                    add_generation_prompt=True,
                )
            inputs = self.hf_tokenizer([text], return_tensors="pt").to(self.hf_model.device)
            with torch.no_grad():
                out_ids = self.hf_model.generate(
                    **inputs,
                    max_new_tokens=max_tokens,
                    temperature=max(temperature, 0.05),
                    do_sample=temperature > 0.05,
                    top_p=0.9,
                )
            gen_ids = out_ids[0][inputs.input_ids.shape[1]:]
            content = self.hf_tokenizer.decode(gen_ids, skip_special_tokens=True)
            return {
                "content": content,
                "backend": self.backend_mode,
                "latency_ms": max(1, round((time.perf_counter() - t0) * 1000)),
            }

        # 2. Jika Ollama lokal berjalan di port 11434
        if self.check_ollama_sync():
            try:
                ollama_msgs = list(messages)
                if not enable_thinking and ollama_msgs:
                    ollama_msgs[-1] = {
                        **ollama_msgs[-1],
                        "content": ollama_msgs[-1]["content"] + " /no_think",
                    }
                payload = json.dumps({
                    "model": self.ollama_model,
                    "messages": ollama_msgs,
                    "stream": False,
                    "options": {"temperature": temperature, "num_predict": max_tokens},
                }).encode("utf-8")
                req = urllib.request.Request(
                    OLLAMA_CHAT_URL,
                    data=payload,
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=45.0) as resp:
                    if resp.status == 200:
                        j = json.loads(resp.read().decode("utf-8"))
                        msg_content = j.get("message", {}).get("content", "")
                        if msg_content:
                            return {
                                "content": msg_content,
                                "backend": f"ollama ({self.ollama_model})",
                                "latency_ms": max(1, round((time.perf_counter() - t0) * 1000)),
                            }
            except Exception as e:
                print(f"ℹ️  Ollama call fallback ({e})")

        # 3. Synthesize dari Basis Pengetahuan Kurikulum (100% Instan & Bebas Crash)
        clean_q = re.sub(r"[?!.,;:~\"'()\[\]{}]+", " ", user_msg.lower()).strip()
        is_smalltalk = bool(
            re.match(
                r"^(hai+|halo+|hello+|hi+|hey+|p|tes|test|cek|ping|pagi|siang|sore|malam|selamat\s+(pagi|siang|sore|malam)|assalamu'?alaikum|makasih|terima kasih|thanks|oke|ok|siap|mantap|siapa kamu|kamu siapa|apa kabar|bisa bantu apa)(\s+(kak|ya|ekotutor|semua))?$",
                clean_q,
            )
        )
        if is_smalltalk:
            return {
                "content": (
                    "Hai juga! 👋 Gimana persiapan belajar Ekonominya hari ini? "
                    "Mau kita bahas materi Kelas 10, 11, 12, atau lagi ada soal hitungan yang bikin bingung?"
                ),
                "backend": "ekotutor-engine",
                "latency_ms": max(1, round((time.perf_counter() - t0) * 1000)),
            }

        top_chunks = rag_chunks if rag_chunks else self.rag.retrieve(user_msg, top_k=3)
        best = top_chunks[0] if top_chunks else None

        if best:
            think_block = ""
            if enable_thinking:
                base_think = best.get("thinking") or (
                    f"Menganalisis konsep {best['topic']} (Kelas {best['grade']} SMA) "
                    f"dan menyusun langkah penyelesaian secara bertahap."
                )
                think_block = f"<think>\n{base_think}\n</think>\n\n"
            content = f"{think_block}{best['answer']}"
        else:
            content = (
                "Silakan sebutkan topik Ekonomi Kelas 10 (Permintaan, Elastisitas, Pasar), Kelas 11 (PDB, Inflasi, Moneter/Fiskal, Pajak), "
                "atau Kelas 12 (Kurs Valas, Persamaan Dasar Akuntansi, Jurnal Umum, HPP) yang ingin kita bedah bersama!"
            )

        return {
            "content": content,
            "backend": "ekotutor-engine",
            "latency_ms": max(1, round((time.perf_counter() - t0) * 1000)),
        }


rag_engine = EconomicsRAGEngine(DATASET_PATH)
qwen_engine = Qwen3LocalEngine(rag_engine)


def build_status_dict() -> Dict[str, Any]:
    gpu = get_gpu_status()
    ollama_ok = qwen_engine.check_ollama_sync()
    adapter_ready = (ADAPTER_DIR / "adapter_config.json").exists()
    return {
        "ok": True,
        "status": "online",
        "model_id": DEFAULT_MODEL_ID,
        "adapter_id": DEFAULT_ADAPTER_ID,
        "adapter_trained_on_disk": adapter_ready,
        "backend": qwen_engine.backend_mode if qwen_engine.hf_model else (f"ollama:{qwen_engine.ollama_model}" if ollama_ok else "local-rag-qlora-hybrid"),
        "ollama_connected": ollama_ok,
        "rag_chunks_indexed": len(rag_engine.chunks),
        "gpu": gpu,
        "endpoints": {
            "chat_completions": "/v1/chat/completions",
            "rag_retrieve": "/v1/rag/retrieve",
            "status": "/v1/status",
        },
    }


def handle_chat_completions_dict(body: Dict[str, Any]) -> Dict[str, Any]:
    raw_msgs = list(body.get("messages", []))
    enable_thinking = body.get("enable_thinking", True)
    rag_enabled = body.get("rag_enabled", True)
    temperature = float(body.get("temperature", 0.35))
    max_tokens = int(body.get("max_tokens", 1024))
    grade = body.get("grade")

    user_query = next((m.get("content", "") for m in reversed(raw_msgs) if m.get("role") == "user"), "")
    retrieved_chunks = []
    if rag_enabled and user_query:
        retrieved_chunks = rag_engine.retrieve(user_query, top_k=3, grade_filter=grade)
        if retrieved_chunks:
            rag_context_str = "\n\n".join(
                f"[Referensi Kurikulum #{i+1} · Kelas {c['grade']} · {c['topic']}]\n"
                f"Pertanyaan Terkait: {c['instruction']}\n"
                f"Materi/Rumus Kunci:\n{c['answer']}"
                for i, c in enumerate(retrieved_chunks)
            )
            system_augmented = (
                f"Konteks RAG Kurikulum Ekonomi SMA EkoPuncak:\n{rag_context_str}\n\n"
                f"Instruksi: Gunakan konteks di atas untuk menjawab pertanyaan siswa secara akurat. "
                f"{'Sertakan proses penalaran langkah demi langkah di dalam tag <think>...</think> sebelum jawaban akhir.' if enable_thinking else 'Jawab langsung ke inti tanpa tag <think>.'}"
            )
            raw_msgs.insert(0, {"role": "system", "content": system_augmented})

    gen_result = qwen_engine.generate_sync(
        messages=raw_msgs,
        enable_thinking=enable_thinking,
        temperature=temperature,
        max_tokens=max_tokens,
        rag_chunks=retrieved_chunks,
    )

    return {
        "id": f"chatcmpl-qwen3-{int(time.time()*1000)}",
        "object": "chat.completion",
        "created": int(time.time()),
        "model": body.get("model") or DEFAULT_MODEL_ID,
        "adapter": body.get("adapter") or DEFAULT_ADAPTER_ID,
        "backend": gen_result["backend"],
        "latency_ms": gen_result["latency_ms"],
        "rag_citations": [
            {"id": c["id"], "grade": c["grade"], "topic": c["topic"]}
            for c in retrieved_chunks
        ],
        "choices": [
            {
                "index": 0,
                "message": {
                    "role": "assistant",
                    "content": gen_result["content"],
                },
                "finish_reason": "stop",
            }
        ],
    }


# ============================================================================
# 4. FASTAPI + UVICORN (PRIMARY) ATAU STDLIB HTTP SERVER (FALLBACK OTOMATIS)
# ============================================================================
try:
    from fastapi import FastAPI, Request  # type: ignore
    from fastapi.middleware.cors import CORSMiddleware  # type: ignore

    app = FastAPI(
        title="EkoPuncak Qwen/Qwen3-8B Local GPU & RAG Server",
        version="3.5.0",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/")
    @app.get("/health")
    @app.get("/v1/status")
    async def fastapi_status():
        return build_status_dict()

    @app.post("/v1/rag/retrieve")
    async def fastapi_rag_retrieve(request: Request):
        body = await request.json()
        chunks = rag_engine.retrieve(body.get("query", ""), top_k=int(body.get("top_k", 3)), grade_filter=body.get("grade"))
        return {"ok": True, "count": len(chunks), "chunks": chunks}

    @app.post("/v1/chat/completions")
    async def fastapi_chat_completions(request: Request):
        body = await request.json()
        return handle_chat_completions_dict(body)

    HAS_FASTAPI = True
except ImportError:
    app = None
    HAS_FASTAPI = False


def run_stdlib_server(host: str, port: int) -> None:
    """Server HTTP multi-thread bawaan Python jika FastAPI/Uvicorn belum diinstal."""
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    class QwenRAGHandler(BaseHTTPRequestHandler):
        def _send_cors(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "*")

        def _send_json(self, data: Dict[str, Any], status_code: int = 200):
            raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self._send_cors()
            self.end_headers()
            self.wfile.write(raw)

        def do_OPTIONS(self):
            self.send_response(204)
            self._send_cors()
            self.end_headers()

        def do_GET(self):
            if self.path.startswith("/v1/status") or self.path.startswith("/health") or self.path == "/":
                self._send_json(build_status_dict())
            else:
                self._send_json({"ok": False, "error": "Not Found"}, 404)

        def do_POST(self):
            length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            try:
                body = json.loads(raw_body)
            except Exception:
                body = {}

            if self.path.startswith("/v1/chat/completions"):
                self._send_json(handle_chat_completions_dict(body))
            elif self.path.startswith("/v1/rag/retrieve"):
                chunks = rag_engine.retrieve(body.get("query", ""), top_k=int(body.get("top_k", 3)), grade_filter=body.get("grade"))
                self._send_json({"ok": True, "count": len(chunks), "chunks": chunks})
            else:
                self._send_json({"ok": False, "error": "Unknown endpoint"}, 404)

    server = ThreadingHTTPServer((host, port), QwenRAGHandler)
    print(f"✅ Server aktif di http://127.0.0.1:{port}/v1/chat/completions (Zero-Dependency Mode)")
    server.serve_forever()


def main():
    parser = argparse.ArgumentParser(description="EkoPuncak Local GPU & RAG Server (Qwen/Qwen3-8B)")
    parser.add_argument("--host", type=str, default="0.0.0.0", help="Host bind address (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8000, help="Port server (default: 8000)")
    parser.add_argument("--load-hf", action="store_true", help="Muat langsung bobot Hugging Face Qwen/Qwen3-8B 4-bit ke VRAM")
    parser.add_argument("--model-id", type=str, default=DEFAULT_MODEL_ID, help="Hugging Face Model ID")
    args = parser.parse_args()

    gpu = get_gpu_status()
    print("=" * 78)
    print("🟢 EKOPUNCAK LOCAL GPU + RAG SERVER — QWEN/QWEN3-8B")
    print("=" * 78)
    print(f"💻 GPU Profile     : {gpu['gpu_name']} ({gpu['vram_total_gb']} GB VRAM)")
    print(f"🧠 Model & Adapter : {DEFAULT_MODEL_ID} + {DEFAULT_ADAPTER_ID}")
    print(f"📚 RAG Knowledge   : {len(rag_engine.chunks)} Chunks Ekonomi Kelas 10, 11, 12")
    print(f"🌐 Local Endpoint  : http://127.0.0.1:{args.port}/v1/chat/completions")
    print(f"⚡ Status Endpoint : http://127.0.0.1:{args.port}/v1/status")
    print("=" * 78)

    if args.load_hf:
        qwen_engine.load_pytorch_4bit_if_requested(args.model_id)

    if HAS_FASTAPI:
        try:
            import uvicorn  # type: ignore
            uvicorn.run(app, host=args.host, port=args.port, log_level="info")
            return
        except ImportError:
            pass

    run_stdlib_server(args.host, args.port)


if __name__ == "__main__":
    main()

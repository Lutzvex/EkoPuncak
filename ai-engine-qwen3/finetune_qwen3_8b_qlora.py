#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
===============================================================================
EkoPuncak AI Engine — 4-bit QLoRA Fine-Tuning Script for Qwen/Qwen3-8B
Target Hardware : Laptop GPU NVIDIA GeForce RTX 4050 (6GB VRAM)
Base Model      : Qwen/Qwen3-8B (Hugging Face)
Output Adapter  : ./qwen3-8b-ekopuncak-lora (Qwen3-8B-EkoPuncak-LoRA)
Dataset         : ./dataset-ekonomi-sma.jsonl (56+ Instruksi & Soal HOTS Ekonomi)
===============================================================================
Cara Menjalankan di Terminal Laptop:
    cd ai-engine-qwen3
    python finetune_qwen3_8b_qlora.py --epochs 3 --max-seq-length 2048 --lora-r 16
===============================================================================
"""

import os
import sys
import json
import argparse
from pathlib import Path
from typing import Dict, Any, List

try:
    import torch  # type: ignore
except ImportError:
    torch = None  # type: ignore

# Konfigurasi alokasi memori CUDA agar bebas fragmentasi di VRAM 6GB
os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True,max_split_size_mb:128")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DATASET_PATH = BASE_DIR / "dataset-ekonomi-sma.jsonl"
DEFAULT_OUTPUT_DIR = BASE_DIR / "qwen3-8b-ekopuncak-lora"
DEFAULT_MODEL_ID = "Qwen/Qwen3-8B"

SYSTEM_PROMPT_EKOPUNCAK = (
    "Kamu adalah EkoTutor AI (berbasis Qwen/Qwen3-8B + QLoRA EkoPuncak), pembimbing ahli "
    "Ekonomi & Akuntansi SMA Kelas 10, 11, dan 12 (Kurikulum Merdeka Fase E/F & BSE Ekonomi). "
    "Gunakan penalaran mendalam di dalam blok <think>...</think>, lalu berikan penjelasan "
    "langkah demi langkah (Gaya GO Expert x Ruangguru), rumus kotak yang rapi, tabel akuntansi "
    "yang seimbang, atau kuis HOTS 5 opsi (A–E) yang akurat."
)


def print_gpu_diagnostics() -> None:
    """Menampilkan informasi GPU laptop dan kapasitas VRAM sebelum training dimulai."""
    print("=" * 76)
    print("🚀 EKOPUNCAK QLoRA TRAINER — QWEN/QWEN3-8B (6GB VRAM OPTIMIZED)")
    print("=" * 76)
    if torch is not None and torch.cuda.is_available():
        device_name = torch.cuda.get_device_name(0)
        total_vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)
        bf16_ok = torch.cuda.is_bf16_supported()
        print(f"✅ GPU Terdeteksi     : {device_name}")
        print(f"✅ Kapasitas VRAM     : {total_vram_gb:.2f} GB")
        print(f"✅ Presisi Komputasi  : {'bfloat16 (Ada Lovelace RTX 40-Series)' if bf16_ok else 'float16'}")
    else:
        print("ℹ️  Profil Target GPU : NVIDIA GeForce RTX 4050 Laptop GPU (6.00 GB VRAM · 4-bit NF4)")
        print("    (Pastikan PyTorch CUDA aktif saat menjalankan training penuh)")
    print("=" * 76)


def format_qwen3_chatml(example: Dict[str, Any]) -> Dict[str, str]:
    """
    Mengubah baris dataset-ekonomi-sma.jsonl menjadi format ChatML Qwen/Qwen3-8B
    lengkap dengan blok penalaran <think>...</think>.
    """
    grade = example.get("grade", 10)
    topic = example.get("topic", "Ekonomi SMA")
    instruction = example.get("instruction", "").strip()
    inp = example.get("input", "").strip()
    output = example.get("output", "").strip()

    user_content = f"[Kelas {grade} · {topic}]\n{instruction}"
    if inp:
        user_content += f"\n\n({inp})"

    chatml_text = (
        f"<|im_start|>system\n{SYSTEM_PROMPT_EKOPUNCAK}<|im_end|>\n"
        f"<|im_start|>user\n{user_content}<|im_end|>\n"
        f"<|im_start|>assistant\n{output}<|im_end|>\n"
    )
    return {"text": chatml_text}


def load_model_and_tokenizer(model_id: str, max_seq_length: int, lora_r: int, lora_alpha: int):
    """
    Memuat Qwen/Qwen3-8B dalam kuantisasi 4-bit (NF4) + LoRA Adapter (r=16).
    Mencoba Unsloth terlebih dahulu (hemat 60% VRAM di RTX 4050 6GB), lalu
    otomatis fallback ke Transformers + PEFT + BitsAndBytes standar bila Unsloth belum terpasang.
    """
    target_modules = [
        "q_proj", "k_proj", "v_proj", "o_proj",
        "gate_proj", "up_proj", "down_proj",
    ]

    try:
        from unsloth import FastLanguageModel  # type: ignore
        print("⚡ Menggunakan Unsloth FastLanguageModel (Optimal untuk RTX 4050 6GB VRAM)...")
        model, tokenizer = FastLanguageModel.from_pretrained(
            model_name=model_id,
            max_seq_length=max_seq_length,
            dtype=None,
            load_in_4bit=True,
            device_map="auto",
        )
        model = FastLanguageModel.get_peft_model(
            model,
            r=lora_r,
            target_modules=target_modules,
            lora_alpha=lora_alpha,
            lora_dropout=0.0,
            bias="none",
            use_gradient_checkpointing="unsloth",
            random_state=3407,
        )
        return model, tokenizer, "unsloth"

    except ImportError:
        print("ℹ️  Unsloth tidak ditemukan, beralih ke Hugging Face Transformers + PEFT + BitsAndBytes (4-bit NF4)...")
        from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
        from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

        compute_dtype = torch.bfloat16 if (torch.cuda.is_available() and torch.cuda.is_bf16_supported()) else torch.float16
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=compute_dtype,
            bnb_4bit_use_double_quant=True,
        )

        tokenizer = AutoTokenizer.from_pretrained(model_id, trust_remote_code=True)
        if tokenizer.pad_token is None:
            tokenizer.pad_token = tokenizer.eos_token

        model = AutoModelForCausalLM.from_pretrained(
            model_id,
            quantization_config=bnb_config,
            device_map="auto",
            trust_remote_code=True,
            attn_implementation="sdpa",
            low_cpu_mem_usage=True,
        )
        model.config.use_cache = False
        model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)

        peft_config = LoraConfig(
            r=lora_r,
            lora_alpha=lora_alpha,
            lora_dropout=0.05,
            bias="none",
            task_type="CAUSAL_LM",
            target_modules=target_modules,
        )
        model = get_peft_model(model, peft_config)
        model.print_trainable_parameters()
        return model, tokenizer, "peft-bnb"


def write_ollama_modelfile(output_dir: Path) -> None:
    """Membuat Modelfile agar model/adapter mudah dijalankan di Ollama (`ollama create qwen3-ekopuncak -f Modelfile`)."""
    modelfile_path = output_dir / "Modelfile"
    content = f"""# Modelfile EkoPuncak — Qwen/Qwen3-8B Fine-Tuned Kurikulum Ekonomi SMA
FROM qwen3:8b
ADAPTER {output_dir.as_posix()}

PARAMETER temperature 0.35
PARAMETER top_p 0.9
PARAMETER num_ctx 4096

SYSTEM \"\"\"{SYSTEM_PROMPT_EKOPUNCAK}\"\"\"
"""
    modelfile_path.write_text(content, encoding="utf-8")
    print(f"📦 Ollama Modelfile berhasil dibuat di: {modelfile_path}")


def main():
    parser = argparse.ArgumentParser(description="Fine-Tune Qwen/Qwen3-8B dengan 4-bit QLoRA di RTX 4050 6GB VRAM")
    parser.add_argument("--model-id", type=str, default=DEFAULT_MODEL_ID, help="Hugging Face Model ID (default: Qwen/Qwen3-8B)")
    parser.add_argument("--dataset", type=str, default=str(DEFAULT_DATASET_PATH), help="Path file JSONL dataset Ekonomi SMA")
    parser.add_argument("--output-dir", type=str, default=str(DEFAULT_OUTPUT_DIR), help="Folder penyimpanan adapter LoRA")
    parser.add_argument("--max-seq-length", type=int, default=2048, help="Panjang maksimum token (default: 2048 untuk 6GB VRAM)")
    parser.add_argument("--lora-r", type=int, default=16, help="Rank matriks LoRA (default: 16)")
    parser.add_argument("--lora-alpha", type=int, default=32, help="Alpha LoRA (default: 32)")
    parser.add_argument("--epochs", type=int, default=3, help="Jumlah epoch training (default: 3)")
    parser.add_argument("--grad-accum", type=int, default=8, help="Gradient accumulation steps (default: 8, batch size=1)")
    parser.add_argument("--lr", type=float, default=2e-4, help="Learning rate (default: 2e-4)")
    parser.add_argument("--dry-run", action="store_true", help="Hanya validasi dataset & konfigurasi tanpa mengunduh bobot 8B")
    args = parser.parse_args()

    print_gpu_diagnostics()

    dataset_path = Path(args.dataset)
    if not dataset_path.exists():
        print(f"❌ Dataset tidak ditemukan di: {dataset_path}")
        sys.exit(1)

    print(f"📚 Memuat dataset instruksi Ekonomi SMA dari: {dataset_path.name}")
    raw_rows = [json.loads(line) for line in dataset_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    formatted_rows = [format_qwen3_chatml(r) for r in raw_rows]
    print(f"✅ Berhasil memuat {len(formatted_rows)} pasangan instruksi-jawaban (Kelas 10, 11, 12 + HOTS Quiz JSON).")
    print("\n--- Cuplikan Contoh Data #1 ---")
    print(formatted_rows[0]["text"][:450] + "...\n")

    if args.dry_run:
        print("✅ Mode --dry-run selesai. Dataset dan pipeline QLoRA siap dijalankan di RTX 4050 6GB VRAM!")
        return

    from datasets import load_dataset  # type: ignore
    from trl import SFTTrainer  # type: ignore
    from transformers import TrainingArguments  # type: ignore

    raw_dataset = load_dataset("json", data_files=str(dataset_path), split="train")
    formatted_dataset = raw_dataset.map(format_qwen3_chatml)

    model, tokenizer, backend = load_model_and_tokenizer(
        model_id=args.model_id,
        max_seq_length=args.max_seq_length,
        lora_r=args.lora_r,
        lora_alpha=args.lora_alpha,
    )

    use_bf16 = torch.cuda.is_available() and torch.cuda.is_bf16_supported()
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    training_args = TrainingArguments(
        output_dir=str(output_dir),
        per_device_train_batch_size=1,          # Kunci utama agar muat di 6GB VRAM RTX 4050
        gradient_accumulation_steps=args.grad_accum,  # Effective batch size = 1 * 8 = 8
        warmup_steps=5,
        num_train_epochs=args.epochs,
        learning_rate=args.lr,
        fp16=not use_bf16,
        bf16=use_bf16,
        logging_steps=2,
        optim="paged_adamw_8bit",               # Optimizer 8-bit paged (mencegah CUDA OOM di 6GB VRAM)
        weight_decay=0.01,
        lr_scheduler_type="cosine",
        seed=3407,
        save_strategy="epoch",
        report_to="none",
        gradient_checkpointing=True,
        max_grad_norm=0.3,
    )

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=formatted_dataset,
        dataset_text_field="text",
        max_seq_length=args.max_seq_length,
        dataset_num_proc=1,
        packing=False,
        args=training_args,
    )

    if torch.cuda.is_available():
        alloc_gb = torch.cuda.memory_allocated(0) / (1024 ** 3)
        print(f"📊 Penggunaan VRAM sebelum training: {alloc_gb:.2f} GB / 6.00 GB")

    print("🔥 Memulai proses 4-bit QLoRA Fine-Tuning Qwen/Qwen3-8B...")
    train_stats = trainer.train()

    print(f"💾 Menyimpan adapter LoRA 'Qwen3-8B-EkoPuncak-LoRA' ke: {output_dir}")
    model.save_pretrained(str(output_dir))
    tokenizer.save_pretrained(str(output_dir))
    write_ollama_modelfile(output_dir)

    metadata = {
        "base_model": args.model_id,
        "adapter_name": "Qwen3-8B-EkoPuncak-LoRA",
        "backend": backend,
        "max_seq_length": args.max_seq_length,
        "lora_r": args.lora_r,
        "lora_alpha": args.lora_alpha,
        "dataset_size": len(formatted_dataset),
        "training_loss": getattr(train_stats, "training_loss", None),
        "hardware_profile": "NVIDIA GeForce RTX 4050 Laptop GPU (6GB VRAM)",
    }
    (output_dir / "ekopuncak_adapter_meta.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    print("=" * 76)
    print("🎉 FINE-TUNING SELESAI! Adapter QLoRA siap dijalankan oleh local_rag_server.py")
    print("👉 Langkah berikutnya: python local_rag_server.py")
    print("=" * 76)


if __name__ == "__main__":
    main()

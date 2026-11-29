#!/usr/bin/env bash
# ==============================================================================
# EkoPuncak — GitHub & Vercel Deployment Helper Script (deploy-github.sh)
# Target Repository: https://github.com/Lutzvex/EkoPuncak.git
# ==============================================================================
set -e

REPO_URL="https://github.com/Lutzvex/EkoPuncak.git"
BRANCH="main"

echo "🏔️  Memulai proses deployment EkoPuncak ke GitHub..."

if [ ! -d ".git" ]; then
  echo "📦 Menginisialisasi repository Git..."
  git init
fi

git branch -M "$BRANCH"

if git remote | grep -q "^origin$"; then
  echo "🔗 Memperbarui remote origin ke $REPO_URL..."
  git remote set-url origin "$REPO_URL"
else
  echo "🔗 Menambahkan remote origin $REPO_URL..."
  git remote add origin "$REPO_URL"
fi

echo "📝 Menambahkan seluruh file proyek..."
git add .

COMMIT_MSG="${1:-feat: Complete EkoPuncak Vibrant Light Mode + Supabase Cloud Architecture}"
git commit -m "$COMMIT_MSG" || echo "ℹ️  Tidak ada perubahan baru untuk di-commit."

echo "🚀 Mengirim (push) kode ke $REPO_URL ($BRANCH)..."
git push -u origin "$BRANCH"

echo "✅ Selesai! Kode EkoPuncak berhasil di-push ke $REPO_URL"
echo "💡 Sekarang kamu dapat menghubungkan repo ini ke Vercel untuk live deployment otomatis."

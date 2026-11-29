#!/usr/bin/env node
/**
 * EkoPuncak Avatar Pack Build Script v3 (Node.js orchestrator -> Pillow/NumPy RGBA processor)
 * 1. Runs scripts/build-avatar-pngs.py to slice all 18 sprite sheets in assets/avatar-pack/raw/
 *    into 160 clean, tightly-trimmed RGBA PNGs (154 original + 6 blank-face bases) in:
 *      - assets/avatar-pack/png/
 *      - ekopuncak-mobile/assets/avatar-pack/
 * 2. Generates the catalog, calibrated AVATAR_LAYER_ANCHORS, aspect ratios, and static manifests:
 *      - src/components/avatar-manifest.js
 *      - ekopuncak-mobile/src/components/avatar-manifest.js
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const WEB_PNG_DIR = path.join(ROOT, 'assets', 'avatar-pack', 'png');
const MOB_PNG_DIR = path.join(ROOT, 'ekopuncak-mobile', 'assets', 'avatar-pack');

export const AVATAR_CATALOG = {
  bases: [
    { id: 'base_01', label: 'Cerah Hangat', swatch: '#F9D6BE' },
    { id: 'base_02', label: 'Sawo Matang', swatch: '#D6955B' },
    { id: 'base_03', label: 'Cokelat Eksotis', swatch: '#6F4028' },
    { id: 'base_04', label: 'Zaitun Hangat', swatch: '#AC8A5E' },
    { id: 'base_05', label: 'Putih Kemerahan', swatch: '#FBD2BA' },
    { id: 'base_06', label: 'Kuning Langsat', swatch: '#E2AC6B' },
  ],
  exprPresets: [
    { id: 'expr_preset_01', label: 'Ramah Ceria' },
    { id: 'expr_preset_02', label: 'Tawa Lepas' },
    { id: 'expr_preset_03', label: 'Kedip Percaya Diri' },
    { id: 'expr_preset_04', label: 'Mata Bintang' },
    { id: 'expr_preset_05', label: 'Penasaran' },
    { id: 'expr_preset_06', label: 'Kaget Seru' },
    { id: 'expr_preset_07', label: 'Smirk Keren' },
    { id: 'expr_preset_08', label: 'Senyum Malu' },
    { id: 'expr_preset_09', label: 'Fokus Serius' },
  ],
  eyes: [
    { id: 'eyes_01', label: 'Cokelat Ramah' },
    { id: 'eyes_02', label: 'Tajam Fokus' },
    { id: 'eyes_03', label: 'Emerald Berbinar' },
    { id: 'eyes_04', label: 'Santai Kalem' },
    { id: 'eyes_05', label: 'Senyum Sipit' },
    { id: 'eyes_06', label: 'Kedip Biru' },
    { id: 'eyes_07', label: 'Bintang Juara' },
    { id: 'eyes_08', label: 'Ungu Imut' },
    { id: 'eyes_09', label: 'Tekad Pendaki' },
    { id: 'eyes_10', label: 'Alis Tebal' },
    { id: 'eyes_11', label: 'Kritis Analitis' },
    { id: 'eyes_12', label: 'Antusias Toska' },
  ],
  mouths: [
    { id: 'mouth_01', label: 'Senyum Ramah' },
    { id: 'mouth_02', label: 'Senyum Lebar' },
    { id: 'mouth_03', label: 'Tawa Puncak' },
    { id: 'mouth_04', label: 'Smirk PD' },
    { id: 'mouth_05', label: 'Imut Kucing' },
    { id: 'mouth_06', label: 'Melet Ceria' },
    { id: 'mouth_07', label: 'Kaget Wow' },
    { id: 'mouth_08', label: 'Kalem Fokus' },
    { id: 'mouth_09', label: 'Sorak Bahagia' },
    { id: 'mouth_10', label: 'Senyum Tipis' },
    { id: 'mouth_11', label: 'Semangat Greget' },
    { id: 'mouth_12', label: 'Bersiul Santai' },
  ],
  hairs: [
    { id: 'hair_01', label: 'Belah Samping', hairType: 'short' },
    { id: 'hair_02', label: 'Ikal Kasual', hairType: 'short' },
    { id: 'hair_03', label: 'Pendek Rapi', hairType: 'short' },
    { id: 'hair_04', label: 'Bob Cokelat', hairType: 'long' },
    { id: 'hair_05', label: 'Panjang Gelombang', hairType: 'long' },
    { id: 'hair_06', label: 'Twin Buns', hairType: 'long' },
    { id: 'hair_07', label: 'Keriting Afro', hairType: 'long' },
    { id: 'hair_08', label: 'Ponytail Tinggi', hairType: 'long' },
    { id: 'hair_09', label: 'Spiky Toska', hairType: 'short' },
    { id: 'hair_10', label: 'Fade Bergelombang', hairType: 'short' },
    { id: 'hair_11', label: 'Comma Belah Tengah', hairType: 'short' },
    { id: 'hair_12', label: 'Wolf Cut', hairType: 'long' },
    { id: 'hair_13', label: 'Cepak Rapi', hairType: 'short' },
    { id: 'hair_14', label: 'Keriting Fade', hairType: 'short' },
    { id: 'hair_15', label: 'Mullet Navy', hairType: 'short' },
    { id: 'hair_16', label: 'Layer Cokelat', hairType: 'short' },
    { id: 'hair_17', label: 'Pompadour Klasik', hairType: 'short' },
    { id: 'hair_18', label: 'Ikat Kepala Emerald', hairType: 'short' },
    { id: 'hair_19', label: 'Cepol Atas', hairType: 'long' },
    { id: 'hair_20', label: 'Kepang Dua', hairType: 'long' },
    { id: 'hair_21', label: 'Layer Panjang', hairType: 'long' },
    { id: 'hair_22', label: 'Lurus Jepit Emas', hairType: 'long' },
    { id: 'hair_23', label: 'Half-Up Pita Mint', hairType: 'long' },
    { id: 'hair_24', label: 'Bob Poni Karamel', hairType: 'long' },
    { id: 'hair_25', label: 'Kepang Samping', hairType: 'long' },
    { id: 'hair_26', label: 'Pixie Pendek', hairType: 'short' },
    { id: 'hair_27', label: 'Keriting Panjang', hairType: 'long' },
  ],
  headwears: [
    { id: 'headwear_01', label: 'Hijab Emerald', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_02', label: 'Hijab Lavender', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_03', label: 'Hijab Sport Koral', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_04', label: 'Beanie Pom-Pom', hidesHair: false, subType: 'hat' },
    { id: 'headwear_05', label: 'Topi Rimba', hidesHair: false, subType: 'hat' },
    { id: 'headwear_06', label: 'Helm Pendaki', hidesHair: false, subType: 'hat' },
    { id: 'headwear_07', label: 'Peci Nasional', hidesHair: false, subType: 'hat' },
    { id: 'headwear_08', label: 'Topi Toga', hidesHair: false, subType: 'hat' },
    { id: 'headwear_09', label: 'Headphone Emerald', hidesHair: false, subType: 'ear_wear' },
    { id: 'headwear_10', label: 'Hijab Krem', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_11', label: 'Hijab Putih SMA', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_12', label: 'Hijab Navy Pin', hidesHair: true, subType: 'hijab' },
    { id: 'headwear_13', label: 'Topi Trucker', hidesHair: false, subType: 'hat' },
    { id: 'headwear_14', label: 'Bandana Petualang', hidesHair: false, subType: 'hat' },
    { id: 'headwear_15', label: 'Mahkota Bunga', hidesHair: false, subType: 'hat' },
    { id: 'headwear_16', label: 'Baret Maroon', hidesHair: false, subType: 'hat' },
    { id: 'headwear_17', label: 'Helm Ekspedisi', hidesHair: false, subType: 'hat' },
    { id: 'headwear_18', label: 'Earmuff Salju', hidesHair: false, subType: 'ear_wear' },
  ],
  outfits: [
    { id: 'outfit_01', label: 'Jaket Gunung Emerald' },
    { id: 'outfit_02', label: 'Rompi Akademik Navy' },
    { id: 'outfit_03', label: 'Hoodie Santai Mustard' },
    { id: 'outfit_04', label: 'Jas Eksekutif Muda' },
    { id: 'outfit_05', label: 'Jaket Fleece Krem' },
    { id: 'outfit_06', label: 'Varsity Mint' },
    { id: 'outfit_07', label: 'Seragam SMA Putih-Abu' },
    { id: 'outfit_08', label: 'Seragam Pramuka' },
    { id: 'outfit_09', label: 'Batik Nusantara Hijau' },
    { id: 'outfit_10', label: 'Kaos Polo Olahraga' },
    { id: 'outfit_11', label: 'Sweater Rajut Krem' },
    { id: 'outfit_12', label: 'Jaket Denim Kasual' },
    { id: 'outfit_13', label: 'Bomber Charcoal' },
    { id: 'outfit_14', label: 'Kemeja Flanel' },
    { id: 'outfit_15', label: 'Tracksuit Puncak' },
  ],
  costumes: [
    { id: 'costume_01', label: 'Parka Salju Teal', hidesHair: true, badge: 'Ekspedisi' },
    { id: 'costume_02', label: 'Hoodie Elang Jawa', hidesHair: true, badge: 'Maskot' },
    { id: 'costume_03', label: 'Batik Hoodie Zamrud', hidesHair: true, badge: 'Nusantara' },
    { id: 'costume_04', label: 'Astronot Puncak', hidesHair: true, badge: 'Antariksa' },
    { id: 'costume_05', label: 'Beruang Rimba', hidesHair: true, badge: 'Lucu' },
    { id: 'costume_06', label: 'Ksatria Mahkota Zamrud', hidesHair: false, badge: 'Legenda' },
    { id: 'costume_07', label: 'Parka Salju Merah', hidesHair: true, badge: 'Alpen' },
    { id: 'costume_08', label: 'Detektif Ekonomi', hidesHair: false, badge: 'Analis' },
    { id: 'costume_09', label: 'Cyber Netrunner', hidesHair: false, badge: 'Futuristik' },
    { id: 'costume_10', label: 'Penyihir Kurva', hidesHair: false, badge: 'Fantasi' },
    { id: 'costume_11', label: 'Ninja Bayangan', hidesHair: true, badge: 'Kilat' },
    { id: 'costume_12', label: 'Panda Ekspedisi', hidesHair: true, badge: 'Favorit' },
  ],
  accessories: [
    { id: 'acc_01', label: 'Kacamata Bulat Emas', subType: 'glasses' },
    { id: 'acc_02', label: 'Kacamata Kotak Navy', subType: 'glasses' },
    { id: 'acc_03', label: 'Goggles Pendaki', subType: 'glasses' },
    { id: 'acc_04', label: 'Sunglasses Emerald', subType: 'glasses' },
    { id: 'acc_05', label: 'Kacamata Bintang', subType: 'glasses' },
    { id: 'acc_06', label: 'Anting Ring Emas', subType: 'earrings' },
    { id: 'acc_07', label: 'Kumis Klasik', subType: 'face_mark' },
    { id: 'acc_08', label: 'Jenggot Rapi', subType: 'face_mark' },
    { id: 'acc_09', label: 'Blush + Plester X', subType: 'face_mark' },
    { id: 'acc_10', label: 'Kacamata Cat-Eye', subType: 'glasses' },
    { id: 'acc_11', label: 'Kacamata Rimless', subType: 'glasses' },
    { id: 'acc_12', label: 'Monokel Emas', subType: 'glasses' },
    { id: 'acc_13', label: 'Masker Emerald', subType: 'face_mark' },
    { id: 'acc_14', label: 'Anting Bintang', subType: 'earrings' },
    { id: 'acc_15', label: 'Anting Mutiara', subType: 'earrings' },
    { id: 'acc_16', label: 'Freckles Hangat', subType: 'face_mark' },
    { id: 'acc_17', label: 'Plester Hidung', subType: 'face_mark' },
    { id: 'acc_18', label: 'Syal Rajut Maroon', isNeck: true, subType: 'neck_acc' },
    { id: 'acc_19', label: 'Kalung Kompas', isNeck: true, subType: 'neck_acc' },
    { id: 'acc_20', label: 'Lanyard Pelajar', isNeck: true, subType: 'neck_acc' },
    { id: 'acc_21', label: 'Dasi Kupu-kupu', isNeck: true, subType: 'neck_acc' },
  ],
  props: [
    { id: 'prop_01', label: 'Tas Carrier Gunung', placement: 'back' },
    { id: 'prop_02', label: 'Tas Selempang', placement: 'back' },
    { id: 'prop_03', label: 'Bendera Puncak', placement: 'back' },
    { id: 'prop_04', label: 'Trekking Poles', placement: 'back' },
    { id: 'prop_05', label: 'Buku Ekonomi & Kalkulator', placement: 'back' },
    { id: 'prop_06', label: 'Piala Juara Emas', placement: 'front' },
    { id: 'prop_07', label: 'Termos Pendaki', placement: 'back' },
    { id: 'prop_08', label: 'Kucing Belajar', placement: 'front', isPet: true },
    { id: 'prop_09', label: 'Bayi Elang Jawa', placement: 'front', isPet: true },
  ],
  backgrounds: [
    { id: 'bg_01', label: 'Puncak Salju Fajar' },
    { id: 'bg_02', label: 'Aurora Borealis' },
    { id: 'bg_03', label: 'Hutan Pinus Kabut' },
    { id: 'bg_04', label: 'Kemah Senja' },
    { id: 'bg_05', label: 'Grafik Bullish Ekonomi' },
    { id: 'bg_06', label: 'Perpustakaan Klasik' },
    { id: 'bg_07', label: 'Langit Awan Cerah' },
  ],
  frames: [
    { id: 'frame_gold', label: 'Bingkai Liga Emas' },
    { id: 'frame_emerald', label: 'Bingkai Liga Zamrud' },
  ],
  poses: [
    { id: 'pose_wave', label: 'Sapaan Ramah' },
    { id: 'pose_celebrate', label: 'Selebrasi Juara' },
    { id: 'pose_think', label: 'Berpikir Kritis' },
    { id: 'pose_ready', label: 'Siap Mendaki' },
  ],
};

export const SOLID_BG_COLORS = [
  '#E0F2FE', '#ECFDF5', '#EEF2FF', '#FEF3C7', '#FCE7F3', '#F3E8FF', '#1E293B', '#0F766E',
];

/**
 * Calibrated percentage anchor defaults (identical Web & React Native!)
 * Framing focuses cleanly on head to upper chest.
 */
export const AVATAR_LAYER_ANCHORS = {
  bg: { width: 100, height: 100, top: 0, left: 0, fit: 'cover' },
  frame: { width: 100, height: 100, top: 0, left: 0, fit: 'contain' },
  base: { width: 92, top: 10, left: 4, fit: 'contain' },
  outfit: { width: 84, top: 52, left: 8, fit: 'contain' },
  eyes: { width: 25, top: 25.5, fit: 'contain' },
  mouth: { width: 14, top: 36.5, fit: 'contain' },
  expr_preset: { width: 28, top: 23.8, fit: 'contain' },
  short_hair: { width: 48, top: 3, fit: 'contain' },
  long_hair: { width: 60, top: 3, fit: 'contain' },
  hijab: { width: 56, top: 5, fit: 'contain' },
  hat: { width: 44, top: -1, fit: 'contain' },
  ear_wear: { width: 48, top: 5, fit: 'contain' },
  glasses: { width: 31, top: 24.5, fit: 'contain' },
  earrings: { width: 38, top: 31, fit: 'contain' },
  face_mark: { width: 26, top: 33.5, fit: 'contain' },
  neck_acc: { width: 42, top: 47, fit: 'contain' },
  costume: { width: 96, top: 4, fit: 'contain' },
  prop_back: { width: 64, top: 22, left: 18, fit: 'contain' },
  prop_front: { width: 34, top: 63, left: 61, fit: 'contain' },
};

/**
 * Fine-tuned per-item anchors for individual proportions that differ from their group mean
 * (merged with mathematically face-hole-aligned anchors from _metrics.json!).
 */
const MANUAL_ITEM_OVERRIDES = {
  // Outfits: generous width (84-88%) guarantees 100% coverage of base gray t-shirt across ALL 6 skin bases!
  outfit_01: { width: 86, top: 49.0 },
  outfit_02: { width: 84, top: 50.0 },
  outfit_03: { width: 88, top: 48.0 },
  outfit_04: { width: 85, top: 50.5 },
  outfit_05: { width: 86, top: 49.0 },
  outfit_06: { width: 86, top: 49.8 },
  outfit_07: { width: 84, top: 49.5 },
  outfit_08: { width: 84, top: 49.5 },
  outfit_09: { width: 84, top: 49.5 },
  outfit_10: { width: 84, top: 49.5 },
  outfit_11: { width: 86, top: 49.8 },
  outfit_12: { width: 86, top: 49.5 },
  outfit_13: { width: 86, top: 49.5 },
  outfit_14: { width: 85, top: 49.5 },
  outfit_15: { width: 86, top: 49.0 },

  // Mouths: adjust narrow O-mouth / whistle / cat mouth so width stays proportional
  mouth_01: { width: 12.5, top: 38.2 },
  mouth_02: { width: 13.5, top: 37.5 },
  mouth_03: { width: 14.0, top: 36.8 },
  mouth_04: { width: 13.0, top: 37.8 },
  mouth_05: { width: 10.0, top: 38.0 },
  mouth_06: { width: 13.0, top: 37.4 },
  mouth_07: { width: 7.5, top: 37.0 },
  mouth_08: { width: 10.0, top: 38.0 },
  mouth_09: { width: 14.0, top: 36.8 },
  mouth_10: { width: 11.5, top: 38.4 },
  mouth_11: { width: 12.5, top: 37.6 },
  mouth_12: { width: 6.5, top: 37.4 },

  // Eyes: centered cleanly across eye line (y ~ 30.4%)
  eyes_01: { width: 24.0, top: 25.4 },
  eyes_02: { width: 25.0, top: 26.2 },
  eyes_03: { width: 25.0, top: 25.4 },
  eyes_04: { width: 24.5, top: 25.8 },
  eyes_05: { width: 24.0, top: 25.8 },
  eyes_06: { width: 24.5, top: 25.4 },
  eyes_07: { width: 24.0, top: 25.4 },
  eyes_08: { width: 24.5, top: 25.6 },
  eyes_09: { width: 25.5, top: 26.0 },
  eyes_10: { width: 25.0, top: 25.4 },
  eyes_11: { width: 25.0, top: 25.8 },
  eyes_12: { width: 24.0, top: 25.4 },

  // Short & open hairs: tuned so hairline & sideburns hug crown (12.4%) & temples cleanly
  hair_01: { width: 41.0, top: 7.5 },
  hair_02: { width: 44.5, top: 6.0 },
  hair_03: { width: 38.0, top: 8.5 },
  hair_04: { width: 45.0, top: 8.5 },
  hair_06: { width: 51.0, top: 5.5 },
  hair_07: { width: 56.0, top: 4.0 },
  hair_08: { width: 46.5, top: 4.5 },
  hair_09: { width: 38.5, top: 6.8 },
  hair_10: { width: 38.0, top: 8.0 },
  hair_11: { width: 41.5, top: 8.2 },
  hair_12: { width: 46.5, top: 7.2 },
  hair_13: { width: 34.0, top: 10.6 },
  hair_14: { width: 41.5, top: 6.8 },
  hair_15: { width: 43.0, top: 7.2 },
  hair_16: { width: 46.0, top: 7.2 },
  hair_17: { width: 38.5, top: 6.8 },
  hair_18: { width: 41.5, top: 7.5 },

  // Non-hijab headwears (hats, helmets, headphones, earmuffs)
  headwear_04: { width: 38.5, top: -4.2 },  // Beanie pom-pom (pom-pom sits at crown top, brim above brows!)
  headwear_05: { width: 52.0, top: 2.0 },   // Safari hat + chinstrap
  headwear_06: { width: 41.0, top: 4.0 },   // Orange climbing helmet + strap
  headwear_07: { width: 35.5, top: 4.5 },   // Peci nasional
  headwear_08: { width: 52.0, top: 1.5 },   // Graduation cap
  headwear_09: { width: 44.0, top: 7.5 },   // Emerald headphones (cups over ears)
  headwear_13: { width: 39.5, top: 4.2 },   // Trucker cap
  headwear_14: { width: 43.0, top: 7.5 },   // Explorer bandana
  headwear_16: { width: 42.0, top: 3.8 },   // Maroon beret
  headwear_17: { width: 40.5, top: 3.5 },   // Bike/expedition helmet + strap
  headwear_18: { width: 44.5, top: 8.0 },   // Snow earmuffs

  // Accessories: distinct per sub-type
  acc_01: { width: 31.0, top: 25.0 },       // Round gold glasses
  acc_02: { width: 30.5, top: 26.2 },       // Navy square glasses
  acc_03: { width: 33.5, top: 23.8 },       // Climbing goggles
  acc_04: { width: 31.5, top: 26.0 },       // Emerald sunglasses
  acc_05: { width: 32.0, top: 24.5 },       // Star glasses
  acc_10: { width: 31.0, top: 26.0 },       // Cat-eye glasses
  acc_11: { width: 30.0, top: 26.8 },       // Rimless glasses
  acc_12: { width: 13.5, top: 25.5, left: 50.0 }, // Monocle on right eye
  acc_06: { width: 37.5, top: 34.0 },       // Gold hoop earrings
  acc_14: { width: 37.5, top: 33.5 },       // Star earrings
  acc_15: { width: 38.0, top: 33.2 },       // Pearl earrings
  acc_07: { width: 15.5, top: 36.2 },       // Classic mustache
  acc_08: { width: 31.0, top: 32.5 },       // Neat beard
  acc_09: { width: 27.5, top: 33.2 },       // Blush + X plaster
  acc_13: { width: 30.5, top: 32.8 },       // Cloth mask
  acc_16: { width: 26.5, top: 33.0 },       // Warm freckles
  acc_17: { width: 10.5, top: 33.4 },       // Nose plaster
  acc_18: { width: 37.5, top: 47.0 },       // Knitted scarf
  acc_19: { width: 25.0, top: 48.0 },       // Compass necklace
  acc_20: { width: 23.5, top: 48.5 },       // Student lanyard
  acc_21: { width: 17.5, top: 49.0 },       // Emerald bowtie

  // Props (back & foreground)
  prop_01: { width: 64.0, top: 24.0, left: 18.0 }, // Hiking carrier
  prop_02: { width: 35.0, top: 53.0, left: 60.0 }, // Sling bag
  prop_03: { width: 42.0, top: 10.0, left: 54.0 }, // Summit flag
  prop_04: { width: 66.0, top: 18.0, left: 17.0 }, // Trekking poles
  prop_05: { width: 34.0, top: 62.0, left: 5.0 },  // Economics books
  prop_06: { width: 32.0, top: 62.0, left: 62.0 }, // Gold trophy (front)
  prop_07: { width: 28.0, top: 58.0, left: 5.0 },  // Thermos
  prop_08: { width: 34.0, top: 62.0, left: 61.0 }, // Study cat (front)
  prop_09: { width: 34.0, top: 62.0, left: 61.0 }, // Baby Javan hawk-eagle (front)
};

function collectAllIds() {
  const baseBlanks = AVATAR_CATALOG.bases.map((b) => `${b.id}_blank`);
  return [
    ...AVATAR_CATALOG.bases.map((x) => x.id),
    ...baseBlanks,
    ...AVATAR_CATALOG.exprPresets.map((x) => x.id),
    ...AVATAR_CATALOG.eyes.map((x) => x.id),
    ...AVATAR_CATALOG.mouths.map((x) => x.id),
    ...AVATAR_CATALOG.hairs.map((x) => x.id),
    ...AVATAR_CATALOG.headwears.map((x) => x.id),
    ...AVATAR_CATALOG.outfits.map((x) => x.id),
    ...AVATAR_CATALOG.costumes.map((x) => x.id),
    ...AVATAR_CATALOG.accessories.map((x) => x.id),
    ...AVATAR_CATALOG.props.map((x) => x.id),
    ...AVATAR_CATALOG.backgrounds.map((x) => x.id),
    ...AVATAR_CATALOG.frames.map((x) => x.id),
    ...AVATAR_CATALOG.poses.map((x) => x.id),
  ];
}

function buildSharedAnchorLogicSource(aspectsJson, itemAnchorsJson) {
  return `  const AVATAR_LAYER_ANCHORS = ${JSON.stringify(AVATAR_LAYER_ANCHORS, null, 2)};
  const AVATAR_ASSET_ASPECTS = ${aspectsJson};
  const AVATAR_ITEM_ANCHORS = ${itemAnchorsJson};

  const LONG_HAIRS = new Set(CATALOG.hairs.filter((h) => h.hairType === 'long').map((h) => h.id));
  const HEADWEAR_SUBTYPES = Object.fromEntries(CATALOG.headwears.map((h) => [h.id, h.subType || 'hat']));
  const ACCESSORY_SUBTYPES = Object.fromEntries(CATALOG.accessories.map((a) => [a.id, a.subType || 'glasses']));

  function resolveAnchorGroup(category, assetId) {
    if (category === 'bg' || category === 'frame' || category === 'base' || category === 'outfit' || category === 'eyes' || category === 'mouth' || category === 'expr_preset' || category === 'costume' || category === 'prop_back' || category === 'prop_front') {
      return category;
    }
    if (category === 'hair') {
      return LONG_HAIRS.has(assetId) ? 'long_hair' : 'short_hair';
    }
    if (category === 'headwear') {
      return HEADWEAR_SUBTYPES[assetId] || 'hat';
    }
    if (category === 'acc' || category === 'accessory') {
      return ACCESSORY_SUBTYPES[assetId] || 'glasses';
    }
    if (category === 'prop') {
      return FRONT_PROPS.has(assetId) ? 'prop_front' : 'prop_back';
    }
    return 'base';
  }

  function getLayerAnchor(category, assetId) {
    const groupKey = resolveAnchorGroup(category, assetId);
    const groupDef = AVATAR_LAYER_ANCHORS[groupKey] || AVATAR_LAYER_ANCHORS.base;
    const itemDef = (assetId && AVATAR_ITEM_ANCHORS[assetId]) || null;
    const width = itemDef && typeof itemDef.width === 'number' ? itemDef.width : groupDef.width;
    const top = itemDef && typeof itemDef.top === 'number' ? itemDef.top : groupDef.top;
    const left = itemDef && typeof itemDef.left === 'number'
      ? itemDef.left
      : (typeof groupDef.left === 'number' ? groupDef.left : Number(((100 - width) / 2).toFixed(2)));
    const aspect = (assetId && AVATAR_ASSET_ASPECTS[assetId]) || 1;
    const height = (itemDef && typeof itemDef.height === 'number')
      ? itemDef.height
      : (typeof groupDef.height === 'number' ? groupDef.height : Number((width / Math.max(0.15, aspect)).toFixed(2)));
    return {
      width,
      height,
      top,
      left,
      aspect,
      fit: groupDef.fit || 'contain',
      group: groupKey,
    };
  }

  function getBaseAssetId(baseId, opts) {
    const bId = baseId || 'base_02';
    const hasCustomFace = Boolean(opts && (opts.eyes || opts.mouth || opts.exprPreset));
    if (hasCustomFace) {
      const blankId = bId + '_blank';
      if (ASSET_SET.has(blankId)) return blankId;
    }
    return bId;
  }`;
}

function writeManifests(allIds, metricsMeta) {
  const catalogJson = JSON.stringify(AVATAR_CATALOG, null, 2);
  const solidJson = JSON.stringify(SOLID_BG_COLORS);

  // Build compact aspect ratio map (w / h) for every one of the 160 PNGs
  const aspects = {};
  for (const id of allIds) {
    const m = metricsMeta.metrics && metricsMeta.metrics[id];
    aspects[id] = m ? m.aspect : 1;
  }

  // Merge Python face-hole-aligned anchors with manual fine-tuned overrides
  const mergedItemAnchors = {
    ...(metricsMeta.computedAnchors || {}),
    ...MANUAL_ITEM_OVERRIDES,
  };

  const aspectsJson = JSON.stringify(aspects);
  const itemAnchorsJson = JSON.stringify(mergedItemAnchors, null, 2);

  // 1. Web manifest (window.EK.avatarManifest)
  const webManifest = `/* Auto-generated by scripts/build-avatar-pngs.mjs — ${allIds.length} modular PNG assets + calibrated anchors */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
(function () {
  const BASE_PATH = 'assets/avatar-pack/png/';
  const CATALOG = ${catalogJson};
  const SOLID_BG_COLORS = ${solidJson};
  const ASSET_IDS = ${JSON.stringify(allIds)};
  const ASSET_SET = new Set(ASSET_IDS);
  const HIJAB_OR_HOOD_HEADWEARS = new Set(CATALOG.headwears.filter((h) => h.hidesHair).map((h) => h.id));
  const HOODED_COSTUMES = new Set(CATALOG.costumes.filter((c) => c.hidesHair).map((c) => c.id));
  const FRONT_PROPS = new Set(CATALOG.props.filter((p) => p.placement === 'front').map((p) => p.id));
  const PET_PROPS = new Set(CATALOG.props.filter((p) => p.isPet).map((p) => p.id));
  const NECK_ACCESSORIES = new Set(CATALOG.accessories.filter((a) => a.isNeck).map((a) => a.id));

${buildSharedAnchorLogicSource(aspectsJson, itemAnchorsJson)}

  function assetUrl(id) {
    if (!id || !ASSET_SET.has(id)) return '';
    return BASE_PATH + id + '.png';
  }

  window.EK.avatarManifest = {
    BASE_PATH,
    CATALOG,
    SOLID_BG_COLORS,
    ASSET_IDS,
    ASSET_SET,
    HIJAB_OR_HOOD_HEADWEARS,
    HOODED_COSTUMES,
    FRONT_PROPS,
    PET_PROPS,
    NECK_ACCESSORIES,
    AVATAR_LAYER_ANCHORS,
    AVATAR_ASSET_ASPECTS,
    AVATAR_ITEM_ANCHORS,
    getLayerAnchor,
    getBaseAssetId,
    assetUrl,
  };
})();
`;
  fs.writeFileSync(path.join(ROOT, 'src', 'components', 'avatar-manifest.js'), webManifest, 'utf8');

  // 2. React Native Metro static require manifest
  const reqLines = allIds
    .map((id) => `  '${id}': require('../../assets/avatar-pack/${id}.png'),`)
    .join('\n');

  const rnManifest = `/* Auto-generated by scripts/build-avatar-pngs.mjs — ${allIds.length} static Metro PNG requires + calibrated anchors */
export const AVATAR_ASSETS = {
${reqLines}
};

export const AVATAR_CATALOG = ${catalogJson};

export const SOLID_BG_COLORS = ${solidJson};

export const ASSET_IDS = ${JSON.stringify(allIds)};
export const ASSET_SET = new Set(ASSET_IDS);

export const HIJAB_OR_HOOD_HEADWEARS = new Set(
  AVATAR_CATALOG.headwears.filter((h) => h.hidesHair).map((h) => h.id)
);

export const HOODED_COSTUMES = new Set(
  AVATAR_CATALOG.costumes.filter((c) => c.hidesHair).map((c) => c.id)
);

export const FRONT_PROPS = new Set(
  AVATAR_CATALOG.props.filter((p) => p.placement === 'front').map((p) => p.id)
);

export const PET_PROPS = new Set(
  AVATAR_CATALOG.props.filter((p) => p.isPet).map((p) => p.id)
);

export const NECK_ACCESSORIES = new Set(
  AVATAR_CATALOG.accessories.filter((a) => a.isNeck).map((a) => a.id)
);

const CATALOG = AVATAR_CATALOG;
${buildSharedAnchorLogicSource(aspectsJson, itemAnchorsJson)}

export {
  AVATAR_LAYER_ANCHORS,
  AVATAR_ASSET_ASPECTS,
  AVATAR_ITEM_ANCHORS,
  getLayerAnchor,
  getBaseAssetId,
};

export function getAvatarAssetSource(id) {
  if (!id || typeof id !== 'string') return null;
  return AVATAR_ASSETS[id] || null;
}
`;
  fs.writeFileSync(
    path.join(ROOT, 'ekopuncak-mobile', 'src', 'components', 'avatar-manifest.js'),
    rnManifest,
    'utf8'
  );
  console.log(`Manifests written for ${allIds.length} PNG assets + calibrated AVATAR_LAYER_ANCHORS (Web + Mobile).`);
}

function main() {
  console.log('Running Pillow/NumPy 18-sheet RGBA slicer (v3: dual natural/blank bases + trimmed layers)...');
  execFileSync('python', [path.join(__dirname, 'build-avatar-pngs.py')], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  const allIds = collectAllIds();
  const missingWeb = allIds.filter((id) => !fs.existsSync(path.join(WEB_PNG_DIR, `${id}.png`)));
  const missingMob = allIds.filter((id) => !fs.existsSync(path.join(MOB_PNG_DIR, `${id}.png`)));
  if (missingWeb.length || missingMob.length) {
    throw new Error(`Missing PNG outputs: web=${missingWeb.join(',')} mob=${missingMob.join(',')}`);
  }

  const metricsPath = path.join(WEB_PNG_DIR, '_metrics.json');
  const metricsMeta = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
  writeManifests(allIds, metricsMeta);
  console.log(`AVATAR_BUILD_OK: ${allIds.length} transparent calibrated RGBA PNGs ready in Web & Mobile!`);
}

main();

/* ==========================================================================
   EkoPuncak — Mesin Avatar Vektor Modern 2D Soft-Shaded (vector_v3)
   File: src/components/avatar-vector-engine.js
   --------------------------------------------------------------------------
   - 1 Sistem Koordinat Baku Identik Web & Mobile: viewBox="0 0 240 240"
     * cx = 120 | Kepala: cy=104, w~78, h~88 (crown=60, chin=148)
     * Telinga: (80, 106) & (160, 106)
     * Mata: (102, 104) & (138, 104) | Alis: y=92
     * Hidung: (120, 114) | Mulut: (120, 127)
     * Leher: y=142..166 | Bahu & Torso: y=162..240 (gender-adaptive!)
   - Gaya Cel-Shaded Hangat: outline #2A2421 (2.4-3px, round caps/joins),
     bayangan lengkung dagu di leher, lipatan telinga, kilau mata & rambut,
     rona pipi lembut, lipatan kain pada pakaian/hijab/kostum.
   - Kedalaman 2 Lapis (backLayer & frontLayer) untuk rambut panjang, hijab,
     dan kostum bertudung agar menyatu alami tanpa garis tumpang tindih!
   - Menghasilkan declarative node spec yang sama persis untuk Web SVG
     maupun Mobile react-native-svg.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const INK = '#2A2421';

  /* =================== WARNA & UTILITAS SHADING =================== */
  function clampByte(n) {
    return Math.max(0, Math.min(255, Math.round(n)));
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#64748B').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return [100, 116, 139];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgbToHex(r, g, b) {
    return (
      '#' +
      [clampByte(r), clampByte(g), clampByte(b)]
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')
    );
  }

  function shadeHex(hex, factor = -0.22) {
    const [r, g, b] = hexToRgb(hex);
    if (factor < 0) {
      const k = 1 + factor;
      return rgbToHex(r * k, g * k, b * k);
    }
    return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
  }

  /* Declarative SVG node helper */
  const el = (tag, attrs = {}, children = null) =>
    children && children.length ? { tag, attrs, children } : { tag, attrs };

  /* =================== KATALOG LENGKAP VECTOR_V3 =================== */
  const SKIN_TONES = [
    { id: 'porcelain', name: 'Porcelain', base: '#FDE2D1', shadow: '#E8BEA5', earInner: '#DFA88D', blush: '#F89B9B' },
    { id: 'ivory', name: 'Ivory', base: '#F7D3BA', shadow: '#DFAD8C', earInner: '#D39773', blush: '#F2918B' },
    { id: 'kuning_langsat', name: 'Kuning Langsat', base: '#EFC09B', shadow: '#D3996D', earInner: '#C48457', blush: '#EA887E' },
    { id: 'sawo_cerah', name: 'Sawo Cerah', base: '#E2A87C', shadow: '#C38254', earInner: '#B46E40', blush: '#DF7E72' },
    { id: 'sawo_matang', name: 'Sawo Matang', base: '#CC8C5E', shadow: '#AA683C', earInner: '#98582E', blush: '#D16E61' },
    { id: 'tan_hangat', name: 'Tan Hangat', base: '#B57449', shadow: '#93542D', earInner: '#824622', blush: '#C06156' },
    { id: 'karamel', name: 'Cokelat Karamel', base: '#9A5C38', shadow: '#794122', earInner: '#683418', blush: '#AF524A' },
    { id: 'eksotis', name: 'Cokelat Eksotis', base: '#7D4629', shadow: '#5D2F18', earInner: '#4D2410', blush: '#97453F' },
    { id: 'espresso', name: 'Deep Espresso', base: '#5C321E', shadow: '#411F10', earInner: '#34170A', blush: '#7D3834' },
    { id: 'ebony', name: 'Ebony', base: '#432316', shadow: '#2B130A', earInner: '#210D06', blush: '#632A28' },
  ];
  const SKIN_MAP = Object.fromEntries(SKIN_TONES.map((s) => [s.id, s]));

  const EYE_COLORS = [
    { id: '#4A2C1D', name: 'Cokelat Tua' },
    { id: '#B45309', name: 'Amber' },
    { id: '#059669', name: 'Zamrud' },
    { id: '#0284C7', name: 'Biru Langit' },
    { id: '#64748B', name: 'Abu-abu' },
    { id: '#7C3AED', name: 'Ungu' },
    { id: '#8A6B2F', name: 'Hazel' },
    { id: '#1E293B', name: 'Hitam' },
  ];

  const HAIR_COLORS = [
    { id: '#1F242D', name: 'Hitam Pekat' },
    { id: '#3B241A', name: 'Espresso' },
    { id: '#6B3E26', name: 'Cokelat Kastanye' },
    { id: '#A66A38', name: 'Karamel' },
    { id: '#D9A45B', name: 'Pirang Madu' },
    { id: '#9C3D28', name: 'Auburn' },
    { id: '#94A3B8', name: 'Abu-abu Perak' },
    { id: '#1E3A5F', name: 'Biru Midnight' },
    { id: '#0D7A6E', name: 'Teal Zamrud' },
    { id: '#7A1F38', name: 'Merah Burgundy' },
  ];

  const ACCENT_COLORS = [
    { id: '#059669', name: 'Zamrud' },
    { id: '#1E40AF', name: 'Navy' },
    { id: '#DC2626', name: 'Merah Puncak' },
    { id: '#D97706', name: 'Emas Senja' },
    { id: '#7C3AED', name: 'Violet' },
    { id: '#0D9488', name: 'Toska' },
    { id: '#334155', name: 'Charcoal' },
    { id: '#E11D48', name: 'Koral Rose' },
  ];

  const EYES_STYLES = [
    { id: 'friendly', label: 'Ramah Bulat', closed: false },
    { id: 'sharp', label: 'Tajam PD', closed: false },
    { id: 'sparkle', label: 'Berbinar Cerah', closed: false },
    { id: 'chill', label: 'Santai', closed: false },
    { id: 'laugh', label: 'Tawa Lengkung', closed: true },
    { id: 'wink', label: 'Kedip (Wink)', closed: false },
    { id: 'starry', label: 'Mata Bintang', closed: false },
    { id: 'focus', label: 'Fokus Belajar', closed: false },
    { id: 'surprised', label: 'Terkejut', closed: false },
    { id: 'shy', label: 'Tersenyum Malu', closed: true },
  ];

  const BROW_STYLES = [
    { id: 'natural', label: 'Natural' },
    { id: 'thick', label: 'Tebal Ramah' },
    { id: 'fierce', label: 'Tegas Menukik' },
    { id: 'chill', label: 'Santai Lengkung' },
    { id: 'curious', label: 'Penasaran' },
    { id: 'slim', label: 'Tipis Rapi' },
  ];

  const MOUTH_STYLES = [
    { id: 'smile', label: 'Senyum Hangat' },
    { id: 'grin', label: 'Nyengir Ceria' },
    { id: 'laugh', label: 'Tawa Lepas' },
    { id: 'smirk', label: 'Smirk PD' },
    { id: 'cat', label: 'Mulut Kucing' },
    { id: 'tongue', label: 'Julur Lidah' },
    { id: 'oh', label: 'Terkejut (O)' },
    { id: 'focus', label: 'Fokus / Netral' },
    { id: 'wide', label: 'Lebar Antusias' },
    { id: 'whistle', label: 'Bersiul Lucu' },
  ];

  const HAIR_STYLES = [
    // 9 Pria / Unisex
    { id: 'wavy_fade', label: 'Wavy Low Fade', group: 'male' },
    { id: 'comma', label: 'Comma Hair', group: 'male' },
    { id: 'curtain', label: 'Curtain Belah', group: 'male' },
    { id: 'wolf_cut', label: 'Wolf Cut', group: 'unisex' },
    { id: 'messy_fringe', label: 'Messy Fringe', group: 'male' },
    { id: 'curly_taper', label: 'Curly Taper', group: 'male' },
    { id: 'buzz_cut', label: 'Buzz Cut', group: 'male' },
    { id: 'pompadour', label: 'Pompadour', group: 'male' },
    { id: 'sporty_band', label: 'Sporty Band', group: 'unisex' },
    // 9 Wanita / Panjang
    { id: 'bob_bangs', label: 'Bob Berponi', group: 'female' },
    { id: 'layered_wavy', label: 'Layered Wavy', group: 'female' },
    { id: 'high_bun', label: 'Messy High Bun', group: 'female' },
    { id: 'space_buns', label: 'Twin Space Buns', group: 'female' },
    { id: 'twin_braids', label: 'Kepang Dua', group: 'female' },
    { id: 'high_ponytail', label: 'High Ponytail', group: 'female' },
    { id: 'half_up_ribbon', label: 'Half-Up Pita', group: 'female' },
    { id: 'straight_clips', label: 'Lurus Jepit Emas', group: 'female' },
    { id: 'voluminous_curls', label: 'Ikal Bervolume', group: 'female' },
    // 12 Variasi Modern Baru (Pria, Wanita & Unisex — Semua Terbuka Default)
    { id: 'low_fade_wavy_v2', label: 'Low Fade Wavy', group: 'male' },
    { id: 'two_block_comma', label: 'Two-Block / Comma Hair', group: 'male' },
    { id: 'french_crop', label: 'Textured French Crop', group: 'male' },
    { id: 'messy_fringe_casual', label: 'Messy Fringe Kasual', group: 'unisex' },
    { id: 'neat_mullet', label: 'Mullet Rapi', group: 'unisex' },
    { id: 'curly_volume', label: 'Curly Volume', group: 'unisex' },
    { id: 'slick_back', label: 'Slick Back', group: 'male' },
    { id: 'wolf_cut_shaggy', label: 'Wolf Cut Layer', group: 'unisex' },
    { id: 'high_ponytail_sleek', label: 'High Ponytail Sleek', group: 'female' },
    { id: 'twin_buns_ribbon', label: 'Twin Buns Pita', group: 'female' },
    { id: 'long_wavy_layer', label: 'Long Wavy Layer', group: 'female' },
    { id: 'bob_straight_bangs', label: 'Bob Pendek Berponi', group: 'female' },
  ];

  const HEADWEAR_STYLES = [
    { id: 'hijab_modern', label: 'Hijab Modern', hidesHair: true, isHijab: true },
    { id: 'hijab_pashmina', label: 'Pashmina Drape', hidesHair: true, isHijab: true },
    { id: 'hijab_sma', label: 'Hijab Putih SMA', hidesHair: true, isHijab: true },
    { id: 'hijab_sport', label: 'Hijab Sport', hidesHair: true, isHijab: true },
    { id: 'beanie', label: 'Kupluk Pendaki', hidesHair: false },
    { id: 'bucket_hat', label: 'Bucket Trekking', hidesHair: false },
    { id: 'helmet_lamp', label: 'Helm Headlamp', hidesHair: false },
    { id: 'peci', label: 'Peci Hitam Emas', hidesHair: false },
    { id: 'toga', label: 'Topi Toga Wisuda', hidesHair: false },
    { id: 'baseball_cap', label: 'Topi Baseball', hidesHair: false },
    { id: 'beret', label: 'Baret Seniman', hidesHair: false },
    { id: 'headphones', label: 'Headphone Belajar', hidesHair: false },
    // 6 Hadiah Ekspedisi Naik Gunung
    { id: 'headwear_14', label: 'Bandana Petualang', hidesHair: false, mountainId: 'wycheproof', mountainName: 'Mount Wycheproof' },
    { id: 'headwear_05', label: 'Topi Rimba', hidesHair: false, mountainId: 'bromo', mountainName: 'Gunung Bromo' },
    { id: 'headwear_04', label: 'Beanie Pom-Pom', hidesHair: false, mountainId: 'fuji', mountainName: 'Gunung Fuji' },
    { id: 'headwear_18', label: 'Earmuff Salju', hidesHair: false, mountainId: 'mont_blanc', mountainName: 'Mont Blanc' },
    { id: 'headwear_06', label: 'Helm Pendaki', hidesHair: false, mountainId: 'carstensz', mountainName: 'Puncak Jaya / Carstensz' },
    { id: 'headwear_17', label: 'Helm Ekspedisi', hidesHair: false, mountainId: 'ojos_del_salado', mountainName: 'Ojos del Salado' },
  ];

  const OUTFIT_STYLES = [
    { id: 'sma_uniform', label: 'Seragam SMA', customColor: false },
    { id: 'pramuka', label: 'Seragam Pramuka', customColor: false },
    { id: 'batik', label: 'Batik Nusantara', customColor: true },
    { id: 'windbreaker', label: 'Jaket Pendaki', customColor: true },
    { id: 'acad_vest', label: 'Rompi Akademis', customColor: true },
    { id: 'hoodie', label: 'Hoodie Belajar', customColor: true },
    { id: 'blazer', label: 'Blazer Ekonom', customColor: true },
    { id: 'fleece', label: 'Jaket Fleece', customColor: true },
    { id: 'varsity', label: 'Jaket Varsity', customColor: true },
    { id: 'knit_sweater', label: 'Sweater Rajut', customColor: true },
    { id: 'denim', label: 'Jaket Denim', customColor: false },
    { id: 'bomber', label: 'Jaket Bomber', customColor: true },
    // 12 Variasi Pakaian Modern Baru (Semua Terbuka Default & Responsif Warna Baju)
    { id: 'sma_putih_abu', label: 'Seragam Putih Abu SMA', customColor: true },
    { id: 'batik_pelajar', label: 'Batik Pelajar', customColor: true },
    { id: 'hoodie_oversize', label: 'Hoodie Oversize', customColor: true },
    { id: 'jaket_varsity', label: 'Jaket Varsity', customColor: true },
    { id: 'blazer_osis', label: 'Blazer OSIS / Jas Almamater', customColor: true },
    { id: 'cardigan_rajut', label: 'Cardigan Rajut', customColor: true },
    { id: 'kemeja_flanel', label: 'Kemeja Flanel Kotak', customColor: true },
    { id: 'jaket_denim_pocket', label: 'Jaket Denim Saku', customColor: true },
    { id: 'crewneck_sweatshirt', label: 'Crewneck Sweatshirt', customColor: true },
    { id: 'vest_rajut_kemeja', label: 'Vest Rajut + Kemeja', customColor: true },
    { id: 'turtleneck_minimalis', label: 'Turtleneck Minimalis', customColor: true },
    { id: 'windbreaker_pendaki', label: 'Jaket Windbreaker Pendaki', customColor: true },
    // 2 Hadiah Ekspedisi Naik Gunung
    { id: 'outfit_05', label: 'Jaket Fleece Krem', customColor: false, mountainId: 'papandayan', mountainName: 'Gunung Papandayan' },
    { id: 'outfit_01', label: 'Jaket Gunung Emerald', customColor: false, mountainId: 'slamet', mountainName: 'Gunung Slamet' },
  ];

  const ACCESSORY_STYLES = [
    { id: 'glasses_round', label: 'Kacamata Bulat', placement: 'face' },
    { id: 'glasses_square', label: 'Kacamata Persegi', placement: 'face' },
    { id: 'glasses_cateye', label: 'Cat-Eye', placement: 'face' },
    { id: 'goggles', label: 'Goggles Salju', placement: 'face' },
    { id: 'sunglasses', label: 'Kacamata Hitam', placement: 'face' },
    { id: 'earrings_hoop', label: 'Anting Lingkar', placement: 'face' },
    { id: 'earrings_star', label: 'Anting Bintang', placement: 'face' },
    { id: 'mustache', label: 'Kumis Klasik', placement: 'face', masculineOnly: true },
    { id: 'beard', label: 'Janggut Rapi', placement: 'face', masculineOnly: true },
    { id: 'mask', label: 'Masker Kain', placement: 'face' },
    { id: 'plaster_blush', label: 'Plester & Rona', placement: 'face' },
    { id: 'scarf', label: 'Syal Gunung', placement: 'neck' },
    { id: 'compass_necklace', label: 'Kalung Kompas', placement: 'neck' },
    { id: 'lanyard', label: 'Lanyard Pelajar', placement: 'neck' },
    // 6 Hadiah Ekspedisi Naik Gunung
    { id: 'acc_19', label: 'Kalung Kompas', placement: 'neck', mountainId: 'nglanggeran', mountainName: 'Gunung Nglanggeran' },
    { id: 'acc_03', label: 'Goggles Pendaki', placement: 'face', mountainId: 'matterhorn', mountainName: 'Matterhorn' },
    { id: 'prop_07', label: 'Termos Pendaki', placement: 'neck', wideThumb: true, mountainId: 'prau', mountainName: 'Gunung Prau' },
    { id: 'prop_04', label: 'Trekking Poles', placement: 'neck', backProp: true, wideThumb: true, mountainId: 'gede', mountainName: 'Gunung Gede' },
    { id: 'prop_01', label: 'Tas Carrier Gunung', placement: 'neck', backProp: true, wideThumb: true, mountainId: 'semeru', mountainName: 'Gunung Semeru' },
    { id: 'prop_03', label: 'Bendera Puncak', placement: 'neck', backProp: true, wideThumb: true, mountainId: 'annapurna', mountainName: 'Annapurna I' },
  ];

  const COSTUME_STYLES = [
    { id: 'parka_teal', label: 'Parka Salju Teal', badge: 'Ekspedisi', hidesHair: true, hidesHeadwear: true },
    { id: 'parka_everest', label: 'Parka Everest Pro', badge: 'Pro', hidesHair: true, hidesHeadwear: true },
    { id: 'onesie_eagle', label: 'Onesie Elang Jawa', badge: 'Maskot', hidesHair: true, hidesHeadwear: true },
    { id: 'onesie_bear', label: 'Onesie Beruang', badge: 'Lucu', hidesHair: true, hidesHeadwear: true },
    { id: 'onesie_panda', label: 'Onesie Panda', badge: 'Favorit', hidesHair: true, hidesHeadwear: true },
    { id: 'astronaut', label: 'Astronot Ekonom', badge: 'Mars', hidesHair: true, hidesHeadwear: true },
    { id: 'detective', label: 'Detektif Ekonomi', badge: 'Analis', hidesHair: false, hidesHeadwear: true },
    { id: 'cyber', label: 'Cyber Netrunner', badge: 'Futuristik', hidesHair: false, hidesHeadwear: false },
    { id: 'wizard', label: 'Penyihir Cendekia', badge: 'Fantasi', hidesHair: false, hidesHeadwear: true },
    { id: 'champion_cloak', label: 'Mahkota Juara', badge: 'Legenda', hidesHair: false, hidesHeadwear: true },
    // 6 Hadiah Ekspedisi Naik Gunung
    { id: 'costume_03', label: 'Batik Hoodie Zamrud', badge: 'Rinjani', hidesHair: false, hidesHeadwear: false, mountainId: 'rinjani', mountainName: 'Gunung Rinjani' },
    { id: 'costume_02', label: 'Hoodie Elang Jawa', badge: 'Kerinci', hidesHair: true, hidesHeadwear: true, mountainId: 'kerinci', mountainName: 'Gunung Kerinci' },
    { id: 'costume_01', label: 'Parka Salju Teal', badge: 'Elbrus', hidesHair: true, hidesHeadwear: true, mountainId: 'elbrus', mountainName: 'Mount Elbrus' },
    { id: 'costume_07', label: 'Parka Salju Merah', badge: 'Aconcagua', hidesHair: true, hidesHeadwear: true, mountainId: 'aconcagua', mountainName: 'Aconcagua' },
    { id: 'costume_06', label: 'Ksatria Mahkota Zamrud', badge: 'K2', hidesHair: false, hidesHeadwear: true, mountainId: 'k2', mountainName: 'K2' },
    { id: 'costume_04', label: 'Astronot Puncak', badge: 'Mars', hidesHair: true, hidesHeadwear: true, mountainId: 'olympus_mons', mountainName: 'Olympus Mons' },
  ];

  /* Latar Solid & Gradien + 7 Latar PNG Gunung yang dipertahankan */
  const BG_SOLID_GRADIENTS = [
    { id: 'grad_sky', label: 'Langit Cerah', css: 'linear-gradient(155deg,#BAE6FD 0%,#E0F2FE 55%,#FEF9C3 100%)', colors: ['#BAE6FD', '#FEF9C3'] },
    { id: 'grad_mint', label: 'Hutan Mint', css: 'linear-gradient(155deg,#A7F3D0 0%,#ECFDF5 60%,#D1FAE5 100%)', colors: ['#A7F3D0', '#ECFDF5'] },
    { id: 'grad_sunset', label: 'Senja Puncak', css: 'linear-gradient(155deg,#FDE68A 0%,#FDBA74 52%,#F9A8D4 100%)', colors: ['#FDE68A', '#F9A8D4'] },
    { id: 'grad_aurora', label: 'Aurora Malam', css: 'linear-gradient(155deg,#1E1B4B 0%,#312E81 48%,#0F766E 100%)', colors: ['#1E1B4B', '#0F766E'] },
    { id: 'grad_lavender', label: 'Lavender Pagi', css: 'linear-gradient(155deg,#DDD6FE 0%,#F5F3FF 60%,#FCE7F3 100%)', colors: ['#DDD6FE', '#FCE7F3'] },
    { id: '#E0F2FE', label: 'Biru Pastel', css: '#E0F2FE', colors: ['#E0F2FE', '#E0F2FE'] },
    { id: '#ECFDF5', label: 'Hijau Pastel', css: '#ECFDF5', colors: ['#ECFDF5', '#ECFDF5'] },
    { id: '#FEF3C7', label: 'Krem Hangat', css: '#FEF3C7', colors: ['#FEF3C7', '#FEF3C7'] },
    { id: '#1E293B', label: 'Obsidian', css: '#1E293B', colors: ['#1E293B', '#1E293B'] },
    { id: '#0F766E', label: 'Toska Dalam', css: '#0F766E', colors: ['#0F766E', '#0F766E'] },
  ];

  const PNG_BACKGROUNDS = [
    { id: 'bg_05', label: 'Grafik Bullish' },
    { id: 'bg_06', label: 'Perpustakaan' },
    { id: 'bg_07', label: 'Awan Cerah' },
    // 4 Hadiah Ekspedisi Naik Gunung
    { id: 'bg_03', label: 'Hutan Pinus Kabut', mountainId: 'merbabu', mountainName: 'Gunung Merbabu' },
    { id: 'bg_04', label: 'Kemah Senja', mountainId: 'kilimanjaro', mountainName: 'Mount Kilimanjaro' },
    { id: 'bg_02', label: 'Aurora Borealis', mountainId: 'denali', mountainName: 'Denali' },
    { id: 'bg_01', label: 'Puncak Salju Fajar', mountainId: 'makalu', mountainName: 'Makalu' },
  ];

  const PNG_FRAMES = [
    // 2 Hadiah Ekspedisi Naik Gunung
    { id: 'frame_emerald', label: 'Bingkai Liga Zamrud', mountainId: 'lhotse', mountainName: 'Lhotse' },
    { id: 'frame_gold', label: 'Bingkai Liga Emas', mountainId: 'everest', mountainName: 'Mount Everest' },
  ];

  const PNG_PETS = [
    { id: 'prop_08', label: 'Kucing Belajar', isPet: true },
    { id: 'prop_06', label: 'Piala Juara', isPet: false },
    // 1 Hadiah Ekspedisi Naik Gunung
    { id: 'prop_09', label: 'Bayi Elang Jawa', isPet: true, mountainId: 'kinabalu', mountainName: 'Gunung Kinabalu' },
  ];

  const HIJAB_SET = new Set(HEADWEAR_STYLES.filter((h) => h.hidesHair).map((h) => h.id));
  const COSTUME_HIDE_HAIR = new Set(COSTUME_STYLES.filter((c) => c.hidesHair).map((c) => c.id));
  const COSTUME_HIDE_HW = new Set(COSTUME_STYLES.filter((c) => c.hidesHeadwear).map((c) => c.id));
  const NECK_ACC_SET = new Set(ACCESSORY_STYLES.filter((a) => a.placement === 'neck').map((a) => a.id));
  const BACK_PROP_ACC_SET = new Set(ACCESSORY_STYLES.filter((a) => a.backProp).map((a) => a.id));
  const WIDE_THUMB_ACC_SET = new Set(ACCESSORY_STYLES.filter((a) => a.wideThumb).map((a) => a.id));
  const CLOSED_EYES_SET = new Set(EYES_STYLES.filter((e) => e.closed).map((e) => e.id));
  const PNG_BG_SET = new Set(PNG_BACKGROUNDS.map((b) => b.id));
  const PNG_FRAME_SET = new Set(PNG_FRAMES.map((f) => f.id));
  const PNG_PET_SET = new Set(PNG_PETS.map((p) => p.id));

  const MOUNTAIN_REWARD_MAP = Object.freeze(
    Object.fromEntries(
      [
        ...HEADWEAR_STYLES.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'headwear' }]),
        ...OUTFIT_STYLES.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'outfit' }]),
        ...ACCESSORY_STYLES.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'accessory' }]),
        ...COSTUME_STYLES.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'costume' }]),
        ...PNG_BACKGROUNDS.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'bg' }]),
        ...PNG_PETS.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'pet' }]),
        ...PNG_FRAMES.filter((x) => x.mountainId).map((x) => [x.id, { ...x, category: 'frame' }]),
      ]
    )
  );

  const VALID_SETS = {
    skinTone: new Set(SKIN_TONES.map((s) => s.id)),
    eyes: new Set(EYES_STYLES.map((s) => s.id)),
    brows: new Set(BROW_STYLES.map((s) => s.id)),
    mouth: new Set(MOUTH_STYLES.map((s) => s.id)),
    hair: new Set(HAIR_STYLES.map((s) => s.id)),
    headwear: new Set(HEADWEAR_STYLES.map((s) => s.id)),
    outfit: new Set(OUTFIT_STYLES.map((s) => s.id)),
    accessory: new Set(ACCESSORY_STYLES.map((s) => s.id)),
    costume: new Set(COSTUME_STYLES.map((s) => s.id)),
    bgGrad: new Set(BG_SOLID_GRADIENTS.map((s) => s.id)),
  };

  function isValidHex(str) {
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(str || '').trim());
  }

  function defaultVectorConfig() {
    return {
      engine: 'vector_v3',
      gender: 'male',
      skinTone: 'sawo_matang',
      eyes: 'friendly',
      eyeColor: '#4A2C1D',
      brows: 'natural',
      mouth: 'smile',
      hair: 'comma',
      hairColor: '#1F242D',
      headwear: '',
      headwearColor: '#059669',
      outfit: 'windbreaker',
      outfitColor: '#059669',
      accessory: '',
      costume: '',
      bg: 'grad_sky',
      frame: '',
      pet: '',
    };
  }

  /**
   * Migrasi aman avatar_config lama (v1 SVG atau v2 PNG) -> skema baku vector_v3.
   * Mempertahankan bg_01..07, frame_gold/emerald, dan prop_06/08/09 jika sudah dipakai!
   */
  function normalizeVectorConfig(raw) {
    const def = defaultVectorConfig();
    if (!raw || typeof raw !== 'object') return def;

    // Preservasi bg / frame / pet dari format lama v2 maupun v3
    const rawBg = String(raw.bg || '').trim();
    const bg = (PNG_BG_SET.has(rawBg) || VALID_SETS.bgGrad.has(rawBg) || isValidHex(rawBg))
      ? rawBg
      : def.bg;
    const rawFrame = String(raw.frame || '').trim();
    const frame = PNG_FRAME_SET.has(rawFrame) ? rawFrame : '';
    const rawPet = String(raw.pet || raw.prop || '').trim();
    const pet = PNG_PET_SET.has(rawPet) ? rawPet : '';

    const looksLikeV3 = raw.engine === 'vector_v3' || Boolean(raw.skinTone && VALID_SETS.skinTone.has(raw.skinTone)) || (raw.gender === 'male' || raw.gender === 'female');
    if (!looksLikeV3) {
      // Migrasi cerdas dari v2 PNG jika ada clue skin/hijab/costume
      const legacyBaseMap = {
        base_01: 'ivory',
        base_02: 'sawo_matang',
        base_03: 'eksotis',
        base_04: 'tan_hangat',
        base_05: 'porcelain',
        base_06: 'kuning_langsat',
      };
      const skinTone = legacyBaseMap[raw.base] || def.skinTone;
      const isLegacyHijab = ['headwear_01', 'headwear_02', 'headwear_03', 'headwear_10', 'headwear_11', 'headwear_12'].includes(raw.headwear);
      return {
        ...def,
        gender: isLegacyHijab ? 'female' : def.gender,
        skinTone,
        headwear: isLegacyHijab ? 'hijab_modern' : '',
        bg,
        frame,
        pet,
      };
    }

    const pick = (val, set, fallback) => {
      const s = String(val || '').trim();
      return s && set.has(s) ? s : fallback;
    };
    const pickHex = (val, fallback) => (isValidHex(val) ? String(val).trim() : fallback);

    return {
      engine: 'vector_v3',
      gender: raw.gender === 'female' ? 'female' : 'male',
      skinTone: pick(raw.skinTone, VALID_SETS.skinTone, def.skinTone),
      eyes: pick(raw.eyes, VALID_SETS.eyes, def.eyes),
      eyeColor: pickHex(raw.eyeColor, def.eyeColor),
      brows: pick(raw.brows, VALID_SETS.brows, def.brows),
      mouth: pick(raw.mouth, VALID_SETS.mouth, def.mouth),
      hair: raw.hair === '' ? '' : pick(raw.hair, VALID_SETS.hair, def.hair),
      hairColor: pickHex(raw.hairColor, def.hairColor),
      headwear: pick(raw.headwear, VALID_SETS.headwear, ''),
      headwearColor: pickHex(raw.headwearColor, def.headwearColor),
      outfit: pick(raw.outfit, VALID_SETS.outfit, def.outfit),
      outfitColor: pickHex(raw.outfitColor, def.outfitColor),
      accessory: pick(raw.accessory, VALID_SETS.accessory, ''),
      costume: pick(raw.costume, VALID_SETS.costume, ''),
      bg,
      frame,
      pet,
    };
  }

  /**
   * Generator Acak Cerdas (masuk akal: hormati gender, tidak menumpuk janggut/kumis dgn hijab/wanita!)
   */
  function randomizeVectorConfig(current = null, unlockedRewards = null) {
    const r = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const unlockedSet = unlockedRewards instanceof Set
      ? unlockedRewards
      : new Set(Array.isArray(unlockedRewards) ? unlockedRewards : []);
    const isAvail = (item) => !item.mountainId || unlockedSet.has(item.id);

    const gender = Math.random() < 0.5 ? 'male' : 'female';
    const skinTone = r(SKIN_TONES).id;
    const eyeColor = r(EYE_COLORS).id;
    const eyes = r(EYES_STYLES).id;
    const brows = r(BROW_STYLES).id;
    const mouth = r(MOUTH_STYLES).id;
    const hairColor = r(HAIR_COLORS).id;
    const headwearColor = r(ACCENT_COLORS).id;
    const outfitColor = r(ACCENT_COLORS).id;

    const availCostumes = COSTUME_STYLES.filter(isAvail);
    const availOutfits = OUTFIT_STYLES.filter(isAvail);
    const useCostume = availCostumes.length > 0 && Math.random() < 0.24;
    const costume = useCostume ? r(availCostumes).id : '';
    const outfit = r(availOutfits).id;

    let headwear = '';
    if (!useCostume) {
      const hijabPool = HEADWEAR_STYLES.filter((h) => h.isHijab && isAvail(h));
      const nonHijabPool = HEADWEAR_STYLES.filter((h) => !h.isHijab && isAvail(h));
      if (gender === 'female' && hijabPool.length && Math.random() < 0.36) {
        headwear = r(hijabPool).id;
      } else if (nonHijabPool.length && Math.random() < 0.38) {
        headwear = r(nonHijabPool).id;
      }
    }

    const poolHair = HAIR_STYLES.filter((h) =>
      gender === 'male' ? (h.group === 'male' || h.group === 'unisex') : (h.group === 'female' || h.group === 'unisex')
    );
    const hair = r(poolHair).id;

    const accPool = ACCESSORY_STYLES.filter((a) => {
      if (!isAvail(a)) return false;
      if (a.masculineOnly && (gender === 'female' || HIJAB_SET.has(headwear))) return false;
      if (a.placement === 'neck' && (HIJAB_SET.has(headwear) || useCostume)) return false;
      return true;
    });
    const accessory = accPool.length && Math.random() < 0.52 ? r(accPool).id : '';

    const bgPool = [...PNG_BACKGROUNDS.filter(isAvail).map((b) => b.id), ...BG_SOLID_GRADIENTS.slice(0, 5).map((g) => g.id)];
    const bg = r(bgPool);
    const availPets = PNG_PETS.filter(isAvail);
    const pet = availPets.length && Math.random() < 0.42 ? r(availPets).id : '';
    const frame = current && current.frame ? current.frame : '';

    return {
      engine: 'vector_v3',
      gender,
      skinTone,
      eyes,
      eyeColor,
      brows,
      mouth,
      hair,
      hairColor,
      headwear,
      headwearColor,
      outfit,
      outfitColor,
      accessory,
      costume,
      bg,
      frame,
      pet,
    };
  }

  /* ==========================================================================
     GEOMETRI ANATOMI BAKU (viewBox="0 0 240 240")
     ========================================================================== */
  function getBodyGeom(gender) {
    const isFemale = gender === 'female';
    return {
      isFemale,
      neckL: isFemale ? 107 : 104,
      neckR: isFemale ? 133 : 136,
      // Bahu & lengan luar
      shL: isFemale ? 66 : 58,
      shR: isFemale ? 174 : 182,
      armL: isFemale ? 62 : 52,
      armR: isFemale ? 178 : 188,
      chestL: isFemale ? 84 : 78,
      chestR: isFemale ? 156 : 162,
      // Kontur penuh bahu-torso (identik dipakai semua 12 outfit & 10 kostum -> 0% bahu bocor!)
      torsoPath: isFemale
        ? 'M 107 160 C 90 164 74 170 66 184 C 60 196 58 218 58 244 L 182 244 C 182 218 180 196 174 184 C 166 170 150 164 133 160 Z'
        : 'M 104 160 C 86 164 66 169 58 183 C 51 196 50 218 50 244 L 190 244 C 190 218 189 196 182 183 C 174 169 154 164 136 160 Z',
      headPath: isFemale
        ? 'M 83 96 C 83 68 98 60 120 60 C 142 60 157 68 157 96 C 157 116 151 131 139 141 C 131 147 125 148 120 148 C 115 148 109 147 101 141 C 89 131 83 116 83 96 Z'
        : 'M 81.5 96 C 81.5 68 98 60 120 60 C 142 60 158.5 68 158.5 96 C 158.5 118 154 134 143 142 C 134 147.5 127 148.5 120 148.5 C 113 148.5 106 147.5 97 142 C 86 134 81.5 118 81.5 96 Z',
    };
  }

  /* =================== 1. LEHER, TELINGA & KEPALA SOFT-SHADED =================== */
  function buildNeckNodes(skin, g) {
    return [
      // Batang leher + dasar tulang selangka
      el('path', {
        d: `M ${g.neckL} 140 L ${g.neckL} 166 C ${g.neckL + 6} 178 ${g.neckR - 6} 178 ${g.neckR} 166 L ${g.neckR} 140 Z`,
        fill: skin.base,
        stroke: INK,
        strokeWidth: 2.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      // Bayangan lengkung hangat di bawah dagu pada leher
      el('path', {
        d: `M ${g.neckL + 1} 142 C ${g.neckL + 5} 158 ${g.neckR - 5} 158 ${g.neckR - 1} 142 L ${g.neckR - 1} 151 C ${g.neckR - 7} 162 ${g.neckL + 7} 162 ${g.neckL + 1} 151 Z`,
        fill: skin.shadow,
      }),
    ];
  }

  function buildHeadNodes(skin, g) {
    return [
      // Telinga kiri (x=80, y=106) & kanan (x=160, y=106) dengan lipatan dalam hangat
      el('ellipse', { cx: 80, cy: 106, rx: 8.5, ry: 11.5, fill: skin.base, stroke: INK, strokeWidth: 2.5 }),
      el('path', { d: 'M 77.5 101 C 74.5 104 75 110 78.5 112', fill: 'none', stroke: skin.earInner, strokeWidth: 2.6, strokeLinecap: 'round' }),
      el('path', { d: 'M 79 104 C 77 106 77.5 109 79.5 110', fill: 'none', stroke: INK, strokeWidth: 1.5, strokeLinecap: 'round', opacity: 0.45 }),

      el('ellipse', { cx: 160, cy: 106, rx: 8.5, ry: 11.5, fill: skin.base, stroke: INK, strokeWidth: 2.5 }),
      el('path', { d: 'M 162.5 101 C 165.5 104 165 110 161.5 112', fill: 'none', stroke: skin.earInner, strokeWidth: 2.6, strokeLinecap: 'round' }),
      el('path', { d: 'M 161 104 C 163 106 162.5 109 160.5 110', fill: 'none', stroke: INK, strokeWidth: 1.5, strokeLinecap: 'round', opacity: 0.45 }),

      // Bentuk utama kepala
      el('path', {
        d: g.headPath,
        fill: skin.base,
        stroke: INK,
        strokeWidth: 2.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      // Cel-shading sisi pipi/rahang kiri lembut
      el('path', {
        d: g.isFemale
          ? 'M 85 98 C 85 118 92 132 103 140 C 111 145.5 116 146.5 122 146.5 C 111 143 102 136 95 124 C 90 115 88 106 88 96 C 88 81 94 70 105 64 C 91 69 85 80 85 98 Z'
          : 'M 83.5 98 C 83.5 119 90 134 100 141 C 109 146 115 147 122 147 C 110 144 100 137 93 125 C 88 115 86.5 106 86.5 96 C 86.5 81 93 70 104 64 C 90 69 83.5 80 83.5 98 Z',
        fill: skin.shadow,
        opacity: 0.36,
      }),
      // Kilau dahi halus (warm rim highlight)
      el('path', {
        d: 'M 134 68 C 144 72 150 80 151 90',
        fill: 'none',
        stroke: '#FFFFFF',
        strokeWidth: 3.2,
        strokeLinecap: 'round',
        opacity: 0.24,
      }),
      // Semburat rona pipi lembut
      el('ellipse', { cx: 95, cy: 117.5, rx: 8.5, ry: 4.6, fill: skin.blush, opacity: 0.38 }),
      el('ellipse', { cx: 145, cy: 117.5, rx: 8.5, ry: 4.6, fill: skin.blush, opacity: 0.38 }),

      // Hidung (x=120, y=114) cel-shaded
      el('path', { d: 'M 118.2 110.5 C 117.6 113.5 118.4 115.6 120.5 115.8 C 122.4 116 123.5 114.6 123 113.2', fill: 'none', stroke: skin.shadow, strokeWidth: 2.6, strokeLinecap: 'round' }),
      el('path', { d: 'M 117.5 114.2 Q 120 116.5 122.5 114.2', fill: 'none', stroke: INK, strokeWidth: 1.9, strokeLinecap: 'round', opacity: 0.72 }),
    ];
  }

  /* =================== 2. MATA (10 GAYA + 8 WARNA IRIS + KILAU) =================== */
  function buildEyeSingle(cx, cy, styleId, eyeColor, isFemale, isRight) {
    const irisDark = shadeHex(eyeColor, -0.35);
    const irisLight = shadeHex(eyeColor, 0.25);
    const lashWing = isFemale
      ? el('path', {
          d: isRight
            ? `M ${cx + 7.5} ${cy - 2.5} Q ${cx + 11.5} ${cy - 4.5} ${cx + 12.2} ${cy - 6.2}`
            : `M ${cx - 7.5} ${cy - 2.5} Q ${cx - 11.5} ${cy - 4.5} ${cx - 12.2} ${cy - 6.2}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 2.2,
          strokeLinecap: 'round',
        })
      : null;

    if (styleId === 'laugh') {
      return [
        el('path', {
          d: `M ${cx - 8.5} ${cy + 1.5} Q ${cx} ${cy - 6.5} ${cx + 8.5} ${cy + 1.5}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 3.1,
          strokeLinecap: 'round',
        }),
        lashWing,
      ].filter(Boolean);
    }

    if (styleId === 'shy') {
      return [
        el('path', {
          d: `M ${cx - 8} ${cy - 0.5} Q ${cx} ${cy + 5.5} ${cx + 8} ${cy - 0.5}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 2.8,
          strokeLinecap: 'round',
        }),
        lashWing,
      ].filter(Boolean);
    }

    if (styleId === 'wink' && !isRight) {
      return [
        el('path', {
          d: `M ${cx - 8.5} ${cy + 1} Q ${cx} ${cy - 5.5} ${cx + 8.5} ${cy + 1}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 3.0,
          strokeLinecap: 'round',
        }),
        lashWing,
      ].filter(Boolean);
    }

    if (styleId === 'starry') {
      return [
        el('ellipse', { cx, cy, rx: 8.8, ry: 8.2, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.2 }),
        el('circle', { cx, cy: cy + 0.4, r: 6.2, fill: eyeColor }),
        el('path', {
          d: `M ${cx} ${cy - 5} L ${cx + 1.5} ${cy - 1.3} L ${cx + 5.2} ${cy - 1} L ${cx + 2.3} ${cy + 1.4} L ${cx + 3.2} ${cy + 5} L ${cx} ${cy + 2.9} L ${cx - 3.2} ${cy + 5} L ${cx - 2.3} ${cy + 1.4} L ${cx - 5.2} ${cy - 1} L ${cx - 1.5} ${cy - 1.3} Z`,
          fill: '#FDE047',
          stroke: '#B45309',
          strokeWidth: 0.9,
        }),
        el('circle', { cx: cx - 2.6, cy: cy - 2.6, r: 1.7, fill: '#FFFFFF' }),
        lashWing,
      ].filter(Boolean);
    }

    // Open cel-shaded eye variations
    const rx = styleId === 'surprised' ? 8.6 : styleId === 'sharp' ? 9.0 : 8.2;
    const ry =
      styleId === 'surprised'
        ? 9.0
        : styleId === 'chill'
        ? 5.2
        : styleId === 'sharp'
        ? 6.0
        : styleId === 'focus'
        ? 6.4
        : styleId === 'sparkle'
        ? 8.4
        : 7.4;
    const irisR = styleId === 'surprised' ? 4.8 : styleId === 'sparkle' ? 6.1 : styleId === 'chill' ? 4.5 : 5.4;
    const pupilR = styleId === 'surprised' ? 2.4 : 2.9;

    const nodes = [
      // Sclera
      el('ellipse', { cx, cy, rx, ry, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.1 }),
      // Iris + inner depth
      el('circle', { cx, cy: cy + 0.5, r: irisR, fill: eyeColor }),
      el('path', {
        d: `M ${cx - irisR * 0.82} ${cy + 0.5} A ${irisR} ${irisR} 0 0 1 ${cx + irisR * 0.82} ${cy + 0.5} L ${cx + irisR * 0.7} ${cy - 0.8} A ${irisR} ${irisR} 0 0 0 ${cx - irisR * 0.7} ${cy - 0.8} Z`,
        fill: irisDark,
        opacity: 0.5,
      }),
      el('ellipse', { cx, cy: cy + irisR * 0.45, rx: irisR * 0.55, ry: irisR * 0.25, fill: irisLight, opacity: 0.55 }),
      // Pupil
      el('circle', { cx, cy: cy + 0.5, r: pupilR, fill: '#141210' }),
      // Specular highlights (double catchlight!)
      el('circle', { cx: cx - irisR * 0.38, cy: cy - irisR * 0.35, r: styleId === 'sparkle' ? 2.4 : 1.9, fill: '#FFFFFF' }),
      el('circle', { cx: cx + irisR * 0.34, cy: cy + irisR * 0.32, r: styleId === 'sparkle' ? 1.3 : 0.95, fill: '#FFFFFF', opacity: 0.92 }),
    ];

    if (styleId === 'sparkle') {
      nodes.push(el('circle', { cx: cx + irisR * 0.3, cy: cy - irisR * 0.45, r: 1.1, fill: '#FFFFFF' }));
    }

    // Thick expressive upper lid curve
    if (styleId === 'chill') {
      nodes.push(
        el('path', { d: `M ${cx - rx - 1} ${cy - 2.2} Q ${cx} ${cy - 4.2} ${cx + rx + 1} ${cy - 2.2}`, fill: 'none', stroke: INK, strokeWidth: 3.1, strokeLinecap: 'round' })
      );
    } else if (styleId === 'sharp' || styleId === 'focus') {
      const tilt = styleId === 'sharp' ? (isRight ? -2.2 : 2.2) : 0;
      nodes.push(
        el('path', {
          d: `M ${cx - rx - 1} ${cy - 3.5 + tilt} Q ${cx} ${cy - ry - 1.5} ${cx + rx + 1} ${cy - 3.5 - tilt}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 3.0,
          strokeLinecap: 'round',
        })
      );
    } else {
      nodes.push(
        el('path', {
          d: `M ${cx - rx - 0.5} ${cy - 1.5} Q ${cx} ${cy - ry - 2.2} ${cx + rx + 0.5} ${cy - 1.5}`,
          fill: 'none',
          stroke: INK,
          strokeWidth: 2.9,
          strokeLinecap: 'round',
        })
      );
    }

    if (lashWing) nodes.push(lashWing);
    return nodes;
  }

  function buildEyesNodes(cfg) {
    const isFemale = cfg.gender === 'female';
    return [
      ...buildEyeSingle(102, 104, cfg.eyes, cfg.eyeColor, isFemale, false),
      ...buildEyeSingle(138, 104, cfg.eyes, cfg.eyeColor, isFemale, true),
    ];
  }

  /* Kelopak mata untuk animasi Auto Blink (ditampilkan sesaat saat berkedip) */
  function buildBlinkEyelids(skin) {
    return [
      el('ellipse', { cx: 102, cy: 104, rx: 10.5, ry: 9.8, fill: skin.base }),
      el('path', { d: 'M 93 105 Q 102 109.5 111 105', fill: 'none', stroke: INK, strokeWidth: 2.8, strokeLinecap: 'round' }),
      el('ellipse', { cx: 138, cy: 104, rx: 10.5, ry: 9.8, fill: skin.base }),
      el('path', { d: 'M 129 105 Q 138 109.5 147 105', fill: 'none', stroke: INK, strokeWidth: 2.8, strokeLinecap: 'round' }),
    ];
  }

  /* =================== 3. ALIS (6 GAYA · y = 92) =================== */
  function buildBrowsNodes(cfg) {
    const browColor = shadeHex(cfg.hairColor, -0.18);
    const isFemale = cfg.gender === 'female';
    const w =
      cfg.brows === 'thick'
        ? (isFemale ? 4.2 : 5.0)
        : cfg.brows === 'slim'
        ? 2.1
        : (isFemale ? 2.7 : 3.5);

    if (cfg.brows === 'fierce') {
      return [
        el('path', { d: 'M 92 89.5 L 111 94.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
        el('path', { d: 'M 148 89.5 L 129 94.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
      ];
    }
    if (cfg.brows === 'chill') {
      return [
        el('path', { d: 'M 92 92.5 Q 102 89.5 111 92', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
        el('path', { d: 'M 129 92 Q 138 89.5 148 92.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
      ];
    }
    if (cfg.brows === 'curious') {
      return [
        el('path', { d: 'M 92 93 Q 102 90 111 92.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
        el('path', { d: 'M 129 90.5 Q 138 84.5 148 89.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
      ];
    }
    // natural / thick / slim
    return [
      el('path', { d: 'M 92 92.5 Q 102 87.8 111 91.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
      el('path', { d: 'M 129 91.5 Q 138 87.8 148 92.5', fill: 'none', stroke: browColor, strokeWidth: w, strokeLinecap: 'round' }),
    ];
  }

  /* =================== 4. MULUT (10 GAYA · x = 120, y = 127) =================== */
  function buildMouthNodes(mouthId, skin) {
    const dimple = el('path', {
      d: 'M 116.5 133.2 Q 120 135 123.5 133.2',
      fill: 'none',
      stroke: skin.shadow,
      strokeWidth: 2.0,
      strokeLinecap: 'round',
    });

    switch (mouthId) {
      case 'grin':
        return [
          el('path', { d: 'M 108 124.5 Q 120 136 132 124.5 Q 120 126.5 108 124.5 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
          dimple,
        ];
      case 'laugh':
        return [
          el('path', { d: 'M 107 123.5 Q 120 125.5 133 123.5 C 133 134 127 137.5 120 137.5 C 113 137.5 107 134 107 123.5 Z', fill: '#7F1D1D', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          el('path', { d: 'M 109.5 124.8 Q 120 126.5 130.5 124.8 L 129.5 128 Q 120 129.2 110.5 128 Z', fill: '#FFFFFF' }),
          el('path', { d: 'M 113 134.8 Q 120 130.5 127 134.8 Q 120 137.5 113 134.8 Z', fill: '#FB7185' }),
        ];
      case 'smirk':
        return [
          el('path', { d: 'M 110.5 128 Q 122 129.5 131.5 123.5', fill: 'none', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
          dimple,
        ];
      case 'cat':
        return [
          el('path', { d: 'M 110 126.5 Q 115 131.5 120 126.5 Q 125 131.5 130 126.5', fill: 'none', stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        ];
      case 'tongue':
        return [
          el('path', { d: 'M 109 125 Q 120 132 131 125', fill: 'none', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
          el('path', { d: 'M 121 127.5 C 121 134.5 129.5 135 129.5 127.2 Z', fill: '#FB7185', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          el('path', { d: 'M 125.2 127.8 L 125.2 131.5', fill: 'none', stroke: '#BE123C', strokeWidth: 1.4, strokeLinecap: 'round' }),
        ];
      case 'oh':
        return [
          el('ellipse', { cx: 120, cy: 128, rx: 5.8, ry: 7.2, fill: '#7F1D1D', stroke: INK, strokeWidth: 2.4 }),
          el('ellipse', { cx: 120, cy: 132, rx: 3.6, ry: 2.2, fill: '#FB7185' }),
        ];
      case 'focus':
        return [
          el('path', { d: 'M 112.5 127.5 Q 120 126.5 127.5 127.5', fill: 'none', stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round' }),
          dimple,
        ];
      case 'wide':
        return [
          el('path', { d: 'M 106.5 124 Q 120 126 133.5 124 C 133 132.5 127 135.5 120 135.5 C 113 135.5 107 132.5 106.5 124 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          el('path', { d: 'M 110 129.5 Q 120 131.2 130 129.5', fill: 'none', stroke: '#CBD5E1', strokeWidth: 1.4 }),
        ];
      case 'whistle':
        return [
          el('path', { d: 'M 117 125.5 C 122 124 123 127.5 119.5 128 C 123 128.5 122 132 117 130.5', fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        ];
      case 'smile':
      default:
        return [
          el('path', { d: 'M 109.5 125.5 Q 120 133.2 130.5 125.5', fill: 'none', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' }),
          dimple,
        ];
    }
  }

  /* =================== 5. RAMBUT VEKTOR 2-LAPIS (18 GAYA · BACK & FRONT) =================== */
  function buildHairLayers(hairId, hairColor, accentColor) {
    if (!hairId) return { back: [], front: [] };
    const base = hairColor || '#1F242D';
    const dark = shadeHex(base, -0.28);
    const hi = shadeHex(base, 0.28);
    const sAttr = { fill: base, stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const backAttr = { fill: dark, stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const hiLine = (d) => el('path', { d, fill: 'none', stroke: hi, strokeWidth: 2.8, strokeLinecap: 'round', opacity: 0.55 });
    // Kubah rambut belakang baku yang menutup rapat kontur kepala Pria (x=81.5..158.5) & Wanita (x=83..157)
    const baseSkullDome = () =>
      el('path', {
        d: 'M 77 102 C 75 60 93 48 120 48 C 147 48 165 60 163 102 Z',
        ...backAttr,
      });

    switch (hairId) {
      /* ---- 9 PRIA / UNISEX ---- */
      case 'wavy_fade':
        return {
          back: [baseSkullDome()],
          front: [
            el('path', {
              d: 'M 79 97 C 76 66 90 49 112 48 C 124 46 140 48 151 56 C 162 64 164 79 161 97 C 157 84 152 76 145 73 C 137 78 127 79 118 75 C 109 80 98 80 91 74 C 85 80 81 88 79 97 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 94 64 Q 108 56 122 62 Q 134 56 146 65', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round' }),
            hiLine('M 102 58 Q 118 52 135 58'),
          ],
        };
      case 'comma':
        return {
          back: [baseSkullDome()],
          front: [
            el('path', {
              d: 'M 79 99 C 75 68 90 48 120 48 C 150 48 165 68 161 99 C 157 85 151 76 143 72 C 144 82 139 91 129 94 C 132 85 130 75 122 69 C 115 76 112 85 114 94 C 102 91 96 82 97 72 C 89 76 83 85 79 99 Z',
              ...sAttr,
            }),
            hiLine('M 98 61 Q 116 54 138 61'),
          ],
        };
      case 'curtain':
        return {
          back: [el('path', { d: 'M 76 108 C 74 60 94 48 120 48 C 146 48 166 60 164 108 Z', ...backAttr })],
          front: [
            el('path', {
              d: 'M 120 48 C 94 48 75 64 77 104 C 84 100 91 92 94 82 C 98 92 106 96 114 96 C 110 84 113 70 120 63 C 127 70 130 84 126 96 C 134 96 142 92 146 82 C 149 92 156 100 163 104 C 165 64 146 48 120 48 Z',
              ...sAttr,
            }),
            hiLine('M 94 64 Q 106 56 116 60'),
            hiLine('M 124 60 Q 134 56 146 64'),
          ],
        };
      case 'wolf_cut':
        return {
          back: [
            el('path', {
              d: 'M 72 106 C 69 60 92 46 120 46 C 148 46 171 60 168 106 C 173 125 167 144 157 154 L 146 144 L 144 156 L 96 156 L 94 144 L 83 154 C 73 144 67 125 72 106 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 76 104 C 72 70 88 48 120 47 C 152 48 168 70 164 104 L 154 90 L 149 98 L 141 80 L 132 94 L 122 77 L 112 94 L 102 80 L 92 98 L 86 90 Z',
              ...sAttr,
            }),
            hiLine('M 97 60 Q 120 52 143 60'),
          ],
        };
      case 'messy_fringe':
        return {
          back: [baseSkullDome()],
          front: [
            el('path', {
              d: 'M 78 98 C 74 68 88 48 118 47 C 148 46 166 64 162 98 L 152 80 L 144 89 L 135 76 L 124 89 L 114 75 L 104 89 L 94 78 L 87 89 Z',
              ...sAttr,
            }),
            hiLine('M 98 61 Q 120 54 142 61'),
          ],
        };
      case 'curly_taper':
        return {
          back: [el('path', { d: 'M 77 98 C 72 64 88 45 120 45 C 152 45 168 64 163 98 Z', ...backAttr })],
          front: [
            el('path', {
              d: 'M 79 96 C 72 86 74 66 85 60 C 88 48 102 43 114 47 C 122 40 136 43 143 51 C 155 51 165 64 162 77 C 165 86 163 95 159 96 C 154 83 146 77 139 81 C 132 74 123 75 118 81 C 111 74 101 75 96 81 C 89 77 83 84 79 96 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 96 63 Q 103 58 109 63 M 117 58 Q 124 53 130 59 M 136 66 Q 143 61 148 67', fill: 'none', stroke: hi, strokeWidth: 2.3, strokeLinecap: 'round', opacity: 0.55 }),
          ],
        };
      case 'buzz_cut':
        return {
          back: [el('path', { d: 'M 79 97 C 78 64 95 54 120 54 C 145 54 162 64 161 97 Z', ...backAttr })],
          front: [
            el('path', {
              d: 'M 80 96 C 79 65 96 55 120 55 C 144 55 161 65 160 96 C 156 82 150 74 143 72 C 133 69 107 69 97 72 C 90 74 84 82 80 96 Z',
              ...sAttr,
            }),
            hiLine('M 103 64 Q 120 60 137 64'),
          ],
        };
      case 'pompadour':
        return {
          back: [baseSkullDome()],
          front: [
            el('path', {
              d: 'M 79 97 C 75 70 83 50 104 43 C 126 35 156 43 162 64 C 165 76 163 89 161 97 C 156 81 148 72 139 71 C 125 74 105 75 93 73 C 86 77 82 86 79 97 Z',
              ...sAttr,
            }),
            hiLine('M 98 54 C 116 46 138 48 149 58'),
          ],
        };
      case 'sporty_band': {
        const bandCol = accentColor || '#10B981';
        return {
          back: [baseSkullDome()],
          front: [
            el('path', { d: 'M 78 96 C 74 66 88 46 112 46 L 118 39 L 127 46 C 150 46 166 66 162 96 L 155 78 L 85 78 Z', ...sAttr }),
            // Sport headband
            el('path', { d: 'M 80 80 Q 120 72 160 80 L 159 89 Q 120 81 81 89 Z', fill: bandCol, stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
            el('path', { d: 'M 95 79 Q 120 75 145 79', fill: 'none', stroke: '#FFFFFF', strokeWidth: 1.8, strokeLinecap: 'round', opacity: 0.45 }),
          ],
        };
      }

      /* ---- 9 WANITA / PANJANG (2-LAPIS BACK + FRONT PRESISI!) ---- */
      case 'bob_bangs':
        return {
          back: [
            el('path', {
              d: 'M 73 96 C 71 58 93 47 120 47 C 147 47 169 58 167 96 C 170 124 166 146 155 154 L 85 154 C 74 146 70 124 73 96 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 75 106 C 73 64 92 47 120 47 C 148 47 167 64 165 106 C 166 128 161 144 152 150 C 155 132 155 108 152 86 L 139 85 L 134 77 L 124 86 L 118 77 L 108 86 L 98 78 L 88 86 C 85 108 85 132 88 150 C 79 144 74 128 75 106 Z',
              ...sAttr,
            }),
            hiLine('M 95 62 Q 120 53 145 62'),
          ],
        };
      case 'layered_wavy':
        return {
          back: [
            el('path', {
              d: 'M 71 96 C 67 57 91 46 120 46 C 149 46 173 57 169 96 C 175 124 177 154 169 178 C 156 184 144 180 138 173 L 102 173 C 96 180 84 184 71 178 C 63 154 65 124 71 96 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 75 108 C 73 63 91 46 120 46 C 149 46 167 63 165 108 C 167 132 163 154 154 172 C 155 148 156 116 151 85 C 141 82 129 74 120 65 C 111 74 99 82 89 85 C 84 116 85 148 86 172 C 77 154 73 132 75 108 Z',
              ...sAttr,
            }),
            hiLine('M 94 61 Q 120 52 146 61'),
          ],
        };
      case 'high_bun': {
        const tieCol = accentColor || '#10B981';
        const tieHi = shadeHex(tieCol, 0.28);
        return {
          back: [
            // Cepol atas duduk rapat & menyatu alami di puncak kepala (y=34..56)
            el('path', {
              d: 'M 99 54 C 95 44 100 35 109 33 C 115 30 125 30 131 33 C 140 35 145 44 141 54 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 106 41 Q 120 34 134 41', fill: 'none', stroke: hi, strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.62 }),
            el('path', { d: 'M 103 47 Q 120 40 137 47', fill: 'none', stroke: dark, strokeWidth: 1.8, strokeLinecap: 'round', opacity: 0.6 }),
            baseSkullDome(),
          ],
          front: [
            // Garis rambut depan mulus menutup dahi & pelipis tanpa celah
            el('path', {
              d: 'M 78 98 C 76 62 93 49 120 49 C 147 49 164 62 162 98 C 156 82 146 72 133 69 C 125 67 115 67 107 69 C 94 72 84 82 78 98 Z',
              ...sAttr,
            }),
            // Anak rambut (loose strands) halus alami di sisi pelipis kiri & kanan
            el('path', {
              d: 'M 80 86 C 78 96 79 106 83 113 C 83 104 84 95 87 84 Z',
              ...sAttr,
            }),
            el('path', {
              d: 'M 160 86 C 162 96 161 106 157 113 C 157 104 156 95 153 84 Z',
              ...sAttr,
            }),
            el('path', {
              d: 'M 102 64 Q 112 56 118 53 M 138 64 Q 128 56 122 53',
              fill: 'none',
              stroke: dark,
              strokeWidth: 1.8,
              strokeLinecap: 'round',
              opacity: 0.65,
            }),
            hiLine('M 96 60 Q 120 53 144 60'),
            // Ikat rambut / scrunchie melengkung halus mengikuti dasar cepol (di atas batas mahkota rambut)
            el('path', {
              d: 'M 101 51.5 C 102 46.5 110 44.5 120 44.5 C 130 44.5 138 46.5 139 51.5 C 136 54.5 128 52.5 120 52.5 C 112 52.5 104 54.5 101 51.5 Z',
              fill: tieCol,
              stroke: INK,
              strokeWidth: 2.1,
              strokeLinejoin: 'round',
            }),
            el('path', {
              d: 'M 108 48.5 Q 120 46.2 132 48.5',
              fill: 'none',
              stroke: tieHi,
              strokeWidth: 1.6,
              strokeLinecap: 'round',
              opacity: 0.82,
            }),
          ],
        };
      }
      case 'space_buns': {
        const tieCol = accentColor || '#10B981';
        return {
          back: [
            baseSkullDome(),
            // Kedua cepol simetris menempel rapat di kontur atas-kiri & atas-kanan kepala
            el('circle', { cx: 86, cy: 55, r: 15.5, ...sAttr }),
            el('circle', { cx: 154, cy: 55, r: 15.5, ...sAttr }),
            el('path', { d: 'M 76 64 Q 86 55 97 65', fill: 'none', stroke: tieCol, strokeWidth: 3.6, strokeLinecap: 'round' }),
            el('path', { d: 'M 143 65 Q 154 55 164 64', fill: 'none', stroke: tieCol, strokeWidth: 3.6, strokeLinecap: 'round' }),
            el('path', { d: 'M 79 49 Q 86 43 93 49 M 147 49 Q 154 43 161 49', fill: 'none', stroke: hi, strokeWidth: 2.3, strokeLinecap: 'round', opacity: 0.58 }),
          ],
          front: [
            el('path', {
              d: 'M 78 100 C 76 62 93 48 120 48 C 147 48 164 62 162 100 L 154 88 L 143 85 L 136 76 L 125 85 L 120 75 L 115 85 L 104 76 L 97 85 L 86 88 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 80 88 C 78 97 79 106 83 113 C 83 104 84 96 86 86 Z', ...sAttr }),
            el('path', { d: 'M 160 88 C 162 97 161 106 157 113 C 157 104 156 96 154 86 Z', ...sAttr }),
            hiLine('M 96 60 Q 120 54 144 60'),
          ],
        };
      }
      case 'twin_braids': {
        const tieCol = accentColor || '#10B981';
        return {
          back: [
            el('path', { d: 'M 76 112 C 74 60 93 48 120 48 C 147 48 166 60 164 112 Z', ...backAttr }),
            // Kepang kiri (nyambung rapat dari bawah pelipis/telinga)
            el('ellipse', { cx: 82, cy: 120, rx: 9, ry: 10, ...sAttr }),
            el('ellipse', { cx: 81, cy: 134, rx: 8.5, ry: 9.5, ...sAttr }),
            el('ellipse', { cx: 80, cy: 148, rx: 8, ry: 9, ...sAttr }),
            el('ellipse', { cx: 79, cy: 161, rx: 7.2, ry: 8.5, ...sAttr }),
            el('ellipse', { cx: 78, cy: 173, rx: 6.4, ry: 7.5, ...sAttr }),
            el('rect', { x: 73, y: 176, width: 10, height: 4.5, rx: 2, fill: tieCol, stroke: INK, strokeWidth: 1.8 }),
            el('path', { d: 'M 75 180.5 Q 78 190 81 180.5 Z', ...sAttr }),
            // Kepang kanan
            el('ellipse', { cx: 158, cy: 120, rx: 9, ry: 10, ...sAttr }),
            el('ellipse', { cx: 159, cy: 134, rx: 8.5, ry: 9.5, ...sAttr }),
            el('ellipse', { cx: 160, cy: 148, rx: 8, ry: 9, ...sAttr }),
            el('ellipse', { cx: 161, cy: 161, rx: 7.2, ry: 8.5, ...sAttr }),
            el('ellipse', { cx: 162, cy: 173, rx: 6.4, ry: 7.5, ...sAttr }),
            el('rect', { x: 157, y: 176, width: 10, height: 4.5, rx: 2, fill: tieCol, stroke: INK, strokeWidth: 1.8 }),
            el('path', { d: 'M 159 180.5 Q 162 190 165 180.5 Z', ...sAttr }),
          ],
          front: [
            el('path', {
              d: 'M 77 104 C 75 62 93 48 120 48 C 147 48 165 62 163 104 C 157 84 143 73 120 66 C 97 73 83 84 77 104 Z',
              ...sAttr,
            }),
            hiLine('M 95 62 Q 112 55 119 59'),
            hiLine('M 121 59 Q 128 55 145 62'),
          ],
        };
      }
      case 'high_ponytail': {
        const tieCol = accentColor || '#10B981';
        return {
          back: [
            // Pangkal ikatan menempel rapat di puncak/belakang kepala & ekor mengalir mulus di dalam viewBox
            el('path', {
              d: 'M 122 48 C 148 38 172 54 175 94 C 177 124 172 148 160 164 C 153 148 154 122 150 96 C 146 74 137 62 120 58 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 146 54 C 162 64 167 90 166 120', fill: 'none', stroke: hi, strokeWidth: 2.5, strokeLinecap: 'round', opacity: 0.55 }),
            baseSkullDome(),
          ],
          front: [
            el('path', {
              d: 'M 78 98 C 76 62 93 48 120 48 C 147 48 164 62 162 98 C 156 82 144 71 120 68 C 96 71 84 82 78 98 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 80 88 C 78 97 79 106 83 113 C 83 104 84 96 86 86 Z', ...sAttr }),
            el('path', { d: 'M 160 88 C 162 97 161 106 157 113 C 157 104 156 96 154 86 Z', ...sAttr }),
            hiLine('M 96 60 Q 120 53 144 60'),
            // Ikat pangkal kuncir ekor kuda menempel rapat di sisi puncak kanan-belakang kepala
            el('path', {
              d: 'M 134 47 C 139 43 147 47 148 54 C 144 58 136 54 134 47 Z',
              fill: tieCol,
              stroke: INK,
              strokeWidth: 2,
              strokeLinejoin: 'round',
            }),
          ],
        };
      }
      case 'half_up_ribbon': {
        const ribCol = accentColor || '#10B981';
        return {
          back: [
            el('path', {
              d: 'M 71 98 C 69 57 93 46 120 46 C 147 46 171 57 169 98 C 173 132 171 160 160 178 L 80 178 C 69 160 67 132 71 98 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 76 106 C 74 63 92 47 120 47 C 148 47 166 63 164 106 C 158 86 144 74 120 67 C 96 74 82 86 76 106 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 78 94 C 76 114 77 134 83 148 C 83 132 84 110 86 90 Z', ...sAttr }),
            el('path', { d: 'M 162 94 C 164 114 163 134 157 148 C 157 132 156 110 154 90 Z', ...sAttr }),
            // Pita cantik di puncak kepala
            el('path', { d: 'M 120 52 L 104 44 C 100 48 100 56 104 59 L 120 55 L 136 59 C 140 56 140 48 136 44 Z', fill: ribCol, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
            el('circle', { cx: 120, cy: 53, r: 4.5, fill: shadeHex(ribCol, 0.2), stroke: INK, strokeWidth: 2 }),
            hiLine('M 94 64 Q 112 58 119 61'),
          ],
        };
      }
      case 'straight_clips':
        return {
          back: [
            el('path', {
              d: 'M 73 96 C 71 57 93 47 120 47 C 147 47 169 57 167 96 L 168 176 C 154 181 86 181 72 176 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 75 106 C 73 63 92 47 120 47 C 148 47 167 63 165 106 L 164 170 C 156 172 152 168 151 160 L 151 87 C 140 81 128 72 120 64 C 112 72 100 81 89 87 L 89 160 C 88 168 84 172 76 170 Z',
              ...sAttr,
            }),
            // Jepit rambut emas di kedua sisi
            el('rect', { x: 86, y: 74, width: 13, height: 4.5, rx: 2.2, fill: '#F59E0B', stroke: INK, strokeWidth: 1.7, transform: 'rotate(-22 92 76)' }),
            el('rect', { x: 141, y: 74, width: 13, height: 4.5, rx: 2.2, fill: '#F59E0B', stroke: INK, strokeWidth: 1.7, transform: 'rotate(22 147 76)' }),
            hiLine('M 94 62 Q 112 55 119 59'),
          ],
        };
      case 'voluminous_curls':
        return {
          back: [
            el('path', {
              d: 'M 64 102 C 57 84 63 58 83 48 C 96 38 144 38 157 48 C 177 58 183 84 176 102 C 182 120 177 148 163 164 C 151 173 89 173 77 164 C 63 148 58 120 64 102 Z',
              ...backAttr,
            }),
          ],
          front: [
            el('path', {
              d: 'M 75 98 C 69 78 77 52 96 48 C 106 41 134 41 144 48 C 163 52 171 78 165 98 C 157 84 148 75 137 77 C 129 67 111 67 103 77 C 92 75 83 84 75 98 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 86 62 Q 94 56 102 62 M 112 55 Q 120 49 128 55 M 138 62 Q 146 56 154 62', fill: 'none', stroke: hi, strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.52 }),
          ],
        };

      /* ---- 12 VARIASI RAMBUT MODERN BARU ---- */
      case 'low_fade_wavy_v2':
        return {
          back: [el('path', { d: 'M 80 96 C 78 62 94 46 120 46 C 146 46 162 62 160 96 Z', ...backAttr })],
          front: [
            // Sisi fade ramping + mahkota bergelombang tinggi menyapu lembut ke kanan
            el('path', {
              d: 'M 81 95 C 80 78 82 62 92 52 C 104 41 128 39 145 48 C 158 55 161 73 159 95 C 156 82 153 74 147 72 C 139 76 130 74 121 71 C 110 75 99 77 91 72 C 86 77 83 85 81 95 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 95 62 C 106 54 118 59 129 53 C 138 50 146 55 150 63', fill: 'none', stroke: dark, strokeWidth: 2.1, strokeLinecap: 'round' }),
            hiLine('M 100 53 C 114 46 130 47 142 54'),
          ],
        };
      case 'two_block_comma':
        return {
          back: [baseSkullDome()],
          front: [
            // Two-block undercut rapi di samping + poni koma asimetris khas Korea
            el('path', {
              d: 'M 79 95 C 76 64 90 46 119 46 C 148 46 164 64 161 95 C 156 85 151 77 145 74 C 148 85 141 95 128 96 C 134 86 132 74 123 67 C 112 72 103 82 99 91 C 94 86 92 78 93 72 C 87 77 82 85 79 95 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 122 65 C 131 69 138 78 135 89', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round' }),
            hiLine('M 96 58 Q 116 50 139 58'),
          ],
        };
      case 'french_crop':
        return {
          back: [el('path', { d: 'M 80 94 C 79 62 94 49 120 49 C 146 49 161 62 160 94 Z', ...backAttr })],
          front: [
            // Taper pendek samping + poni lurus bertekstur pendek di dahi atas
            el('path', {
              d: 'M 80 94 C 79 65 92 49 120 49 C 148 49 161 65 160 94 C 156 84 152 78 147 78 L 143 82 L 136 77 L 128 82 L 120 77 L 112 82 L 104 77 L 97 82 L 93 78 C 88 78 84 84 80 94 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 98 63 L 104 68 M 114 59 L 119 65 M 130 60 L 135 66', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round', opacity: 0.72 }),
            hiLine('M 100 57 Q 120 52 140 57'),
          ],
        };
      case 'messy_fringe_casual':
        return {
          back: [el('path', { d: 'M 76 101 C 73 62 92 46 120 46 C 148 46 167 62 164 101 Z', ...backAttr })],
          front: [
            // Poni acak kasual berlayer menyapu diagonal lembut + helai samping rileks
            el('path', {
              d: 'M 77 101 C 73 70 86 47 116 45 C 146 44 166 64 163 101 L 154 88 L 148 94 L 143 81 L 134 93 L 126 78 L 116 92 L 106 79 L 97 91 L 88 81 L 84 92 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 92 66 Q 108 58 124 65 Q 137 60 148 68', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round', opacity: 0.7 }),
            hiLine('M 96 56 Q 118 49 142 57'),
          ],
        };
      case 'neat_mullet':
        return {
          back: [
            // Ekor mullet rapi di tengkuk belakang (belakang leher & kerah)
            el('path', {
              d: 'M 78 98 C 76 60 93 48 120 48 C 147 48 164 60 162 98 C 166 118 164 142 156 158 L 146 150 L 142 161 L 128 156 L 120 162 L 112 156 L 98 161 L 94 150 L 84 158 C 76 142 74 118 78 98 Z',
              ...backAttr,
            }),
          ],
          front: [
            // Bagian depan & pelipis pendek rapi memperlihatkan telinga
            el('path', {
              d: 'M 80 95 C 78 65 92 48 120 48 C 148 48 162 65 160 95 C 155 83 150 76 143 76 L 136 84 L 127 74 L 118 84 L 109 74 L 100 83 L 94 76 C 88 77 84 84 80 95 Z',
              ...sAttr,
            }),
            hiLine('M 98 58 Q 120 51 142 58'),
          ],
        };
      case 'curly_volume':
        return {
          back: [el('path', { d: 'M 74 98 C 68 62 86 40 120 40 C 154 40 172 62 166 98 Z', ...backAttr })],
          front: [
            // Volume ikal bulat penuh di atas kepala dengan sisi rapi
            el('path', {
              d: 'M 80 96 C 74 86 73 72 80 62 C 79 49 91 39 104 42 C 111 34 129 34 136 42 C 149 39 161 49 160 62 C 167 72 166 86 160 96 C 154 84 147 77 139 80 C 132 72 123 73 120 79 C 117 73 108 72 101 80 C 93 77 86 84 80 96 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 92 58 Q 100 50 108 58 M 113 50 Q 120 43 127 50 M 132 58 Q 140 50 148 58', fill: 'none', stroke: hi, strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.6 }),
            el('path', { d: 'M 102 68 Q 108 63 114 68 M 126 68 Q 132 63 138 68', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round', opacity: 0.65 }),
          ],
        };
      case 'slick_back':
        return {
          back: [el('path', { d: 'M 79 97 C 77 60 93 47 120 47 C 147 47 163 60 161 97 Z', ...backAttr })],
          front: [
            // Sisiran klimis rapi ke belakang membuka garis dahi tegas
            el('path', {
              d: 'M 80 96 C 78 65 90 46 118 45 C 146 44 162 63 160 96 C 157 81 151 71 142 68 C 131 65 109 65 98 68 C 89 71 83 81 80 96 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 94 64 C 102 55 112 52 122 52 M 108 64 C 117 56 128 54 139 57 M 124 64 C 133 59 142 59 149 64', fill: 'none', stroke: dark, strokeWidth: 1.9, strokeLinecap: 'round', opacity: 0.72 }),
            hiLine('M 96 55 C 112 48 130 48 144 55'),
          ],
        };
      case 'wolf_cut_shaggy':
        return {
          back: [
            // Layer shaggy bahu modern berujung melengkung keluar
            el('path', {
              d: 'M 70 102 C 66 58 90 45 120 45 C 150 45 174 58 170 102 C 176 122 174 146 164 166 L 152 154 L 146 168 L 134 157 L 120 166 L 106 157 L 94 168 L 88 154 L 76 166 C 66 146 64 122 70 102 Z',
              ...backAttr,
            }),
          ],
          front: [
            // Poni tirai berlayer membingkai tulang pipi
            el('path', {
              d: 'M 75 106 C 72 66 90 46 120 46 C 150 46 168 66 165 106 C 166 122 162 136 155 144 C 156 126 155 104 148 86 C 139 84 130 78 123 68 C 120 76 117 76 117 68 C 110 78 101 84 92 86 C 85 104 84 126 85 144 C 78 136 74 122 75 106 Z',
              ...sAttr,
            }),
            hiLine('M 93 60 Q 108 52 118 57'),
            hiLine('M 122 57 Q 132 52 147 60'),
          ],
        };
      case 'high_ponytail_sleek': {
        const tieCol = accentColor || '#10B981';
        return {
          back: [
            // Ekor kuda tinggi ramping berkilau mengalir panjang di kanan
            el('path', {
              d: 'M 118 46 C 146 34 174 48 177 88 C 180 120 175 152 164 174 C 155 156 156 126 153 96 C 150 72 139 58 118 56 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 145 50 C 162 64 169 96 166 138', fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.62 }),
            baseSkullDome(),
          ],
          front: [
            // Mahkota sleek tertarik ke atas + poni samping tipis membingkai wajah
            el('path', {
              d: 'M 78 97 C 76 62 93 48 120 48 C 147 48 164 62 162 97 C 156 80 144 70 120 67 C 96 70 84 80 78 97 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 81 85 C 77 98 79 112 85 120 C 83 108 84 96 87 84 Z', ...sAttr }),
            el('path', { d: 'M 159 85 C 163 98 161 112 155 120 C 157 108 156 96 153 84 Z', ...sAttr }),
            hiLine('M 96 59 Q 120 52 144 59'),
            // Ikat elastis dua lapis di pangkal ekor kuda
            el('rect', { x: 132, y: 42, width: 15, height: 8, rx: 4, fill: tieCol, stroke: INK, strokeWidth: 2, transform: 'rotate(24 139 46)' }),
          ],
        };
      }
      case 'twin_buns_ribbon': {
        const ribCol = accentColor || '#EC4899';
        return {
          back: [
            baseSkullDome(),
            el('circle', { cx: 88, cy: 53, r: 14.5, ...sAttr }),
            el('circle', { cx: 152, cy: 53, r: 14.5, ...sAttr }),
            el('path', { d: 'M 81 47 Q 88 41 95 47 M 145 47 Q 152 41 159 47', fill: 'none', stroke: hi, strokeWidth: 2.3, strokeLinecap: 'round', opacity: 0.6 }),
          ],
          front: [
            el('path', {
              d: 'M 78 99 C 76 62 93 48 120 48 C 147 48 164 62 162 99 C 156 86 146 78 134 78 C 127 78 122 73 120 67 C 118 73 113 78 106 78 C 94 78 84 86 78 99 Z',
              ...sAttr,
            }),
            // Pita simetris di dasar kedua cepol
            el('path', { d: 'M 91 64 L 80 58 L 83 68 Z M 91 64 L 101 59 L 98 69 Z', fill: ribCol, stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' }),
            el('circle', { cx: 91, cy: 64, r: 3.2, fill: shadeHex(ribCol, 0.2), stroke: INK, strokeWidth: 1.6 }),
            el('path', { d: 'M 149 64 L 139 59 L 142 69 Z M 149 64 L 160 58 L 157 68 Z', fill: ribCol, stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' }),
            el('circle', { cx: 149, cy: 64, r: 3.2, fill: shadeHex(ribCol, 0.2), stroke: INK, strokeWidth: 1.6 }),
            hiLine('M 97 60 Q 120 53 143 60'),
          ],
        };
      }
      case 'long_wavy_layer':
        return {
          back: [
            // Rambut panjang bergelombang berlayer melampaui bahu
            el('path', {
              d: 'M 70 96 C 67 56 91 45 120 45 C 149 45 173 56 170 96 C 176 116 172 134 176 154 C 179 170 173 186 162 194 C 151 190 144 196 135 190 L 105 190 C 96 196 89 190 78 194 C 67 186 61 170 64 154 C 68 134 64 116 70 96 Z',
              ...backAttr,
            }),
            el('path', { d: 'M 72 140 Q 68 156 76 172 M 168 140 Q 172 156 164 172', fill: 'none', stroke: hi, strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.45 }),
          ],
          front: [
            el('path', {
              d: 'M 75 108 C 73 63 91 46 120 46 C 149 46 167 63 165 108 C 169 132 164 156 155 176 C 154 152 155 118 150 86 C 138 83 128 75 116 66 C 107 76 97 83 89 86 C 85 118 86 152 85 176 C 76 156 71 132 75 108 Z',
              ...sAttr,
            }),
            hiLine('M 94 60 Q 116 51 145 60'),
          ],
        };
      case 'bob_straight_bangs':
        return {
          back: [
            // Bob pendek rata dagu melengkung halus ke dalam
            el('path', {
              d: 'M 72 96 C 70 57 92 46 120 46 C 148 46 170 57 168 96 C 170 122 167 143 156 152 L 84 152 C 73 143 70 122 72 96 Z',
              ...backAttr,
            }),
          ],
          front: [
            // Poni lurus penuh sejajar dahi + bingkai bob melengkung rapi di pipi
            el('path', {
              d: 'M 75 104 C 73 62 92 46 120 46 C 148 46 167 62 165 104 C 166 125 162 142 151 149 C 154 131 154 106 151 84 L 89 84 C 86 106 86 131 89 149 C 78 142 74 125 75 104 Z',
              ...sAttr,
            }),
            el('path', { d: 'M 103 75 L 103 83 M 120 75 L 120 83 M 137 75 L 137 83', fill: 'none', stroke: dark, strokeWidth: 1.7, strokeLinecap: 'round', opacity: 0.65 }),
            hiLine('M 92 64 Q 120 56 148 64'),
          ],
        };
      default:
        return { back: [], front: [] };
    }
  }

  /* =================== 6. HIJAB & TOPI (12 ITEM · 2-LAPIS) =================== */
  function buildHeadwearLayers(hwId, hwColor, g) {
    if (!hwId) return { back: [], front: [] };
    const col = hwId === 'hijab_sma' ? '#F8FAFC' : (hwColor || '#059669');
    const dark = hwId === 'hijab_sma' ? '#CBD5E1' : shadeHex(col, -0.24);
    const light = hwId === 'hijab_sma' ? '#FFFFFF' : shadeHex(col, 0.2);
    const sAttr = { fill: col, stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

    if (hwId === 'hijab_modern' || hwId === 'hijab_pashmina' || hwId === 'hijab_sma' || hwId === 'hijab_sport') {
      const innerCap = hwId === 'hijab_sma' ? '#E2E8F0' : dark;
      const drapeBottom = hwId === 'hijab_sport'
        ? 'M 80 132 C 80 156 96 172 120 172 C 144 172 160 156 160 132 C 152 148 138 154 120 154 C 102 154 88 148 80 132 Z'
        : hwId === 'hijab_pashmina'
        ? 'M 74 134 C 70 166 88 192 122 194 C 156 194 172 168 166 134 C 154 150 138 156 120 156 C 102 156 86 150 74 134 Z'
        : 'M 76 134 C 74 162 94 184 120 184 C 146 184 166 162 164 134 C 152 148 138 154 120 154 C 102 154 88 148 76 134 Z';

      const folds = hwId === 'hijab_sport'
        ? [el('path', { d: 'M 94 162 Q 120 168 146 162', fill: 'none', stroke: light, strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.65 })]
        : [
            el('path', { d: 'M 88 156 Q 120 170 152 156', fill: 'none', stroke: dark, strokeWidth: 2.4, strokeLinecap: 'round' }),
            el('path', { d: 'M 95 169 Q 120 180 146 168', fill: 'none', stroke: dark, strokeWidth: 2.1, strokeLinecap: 'round', opacity: 0.8 }),
            hwId === 'hijab_pashmina'
              ? el('circle', { cx: 147, cy: 146, r: 3.6, fill: '#F59E0B', stroke: INK, strokeWidth: 1.5 })
              : null,
          ].filter(Boolean);

      return {
        back: [
          // Tudung belakang di belakang leher & telinga
          el('path', {
            d: 'M 70 102 C 68 64 90 48 120 48 C 150 48 172 64 170 102 C 174 138 170 164 156 182 L 84 182 C 70 164 66 138 70 102 Z',
            fill: dark,
            stroke: INK,
            strokeWidth: 2.6,
            strokeLinejoin: 'round',
          }),
        ],
        front: [
          // Inner ciput tipis di dahi
          el('path', { d: 'M 83 84 C 92 71 106 67 120 67 C 134 67 148 71 157 84 C 148 76 135 73 120 73 C 105 73 92 76 83 84 Z', fill: innerCap }),
          // Bingkai oval luar hijab menempel presisi mengikuti pipi & dagu (x=83..157, y=60..148)
          el('path', {
            d: 'M 120 48 C 88 48 70 68 72 106 C 72 128 78 144 90 156 C 100 164 110 166 120 166 C 130 166 140 164 150 156 C 162 144 168 128 168 106 C 170 68 152 48 120 48 Z M 120 68 C 142 68 156 80 156 102 C 156 122 148 137 137 145 C 130 150 125 151 120 151 C 115 151 110 150 103 145 C 92 137 84 122 84 102 C 84 80 98 68 120 68 Z',
            fill: col,
            fillRule: 'evenodd',
            stroke: INK,
            strokeWidth: 2.6,
            strokeLinejoin: 'round',
          }),
          // Drape bahu & dada depan
          el('path', { d: drapeBottom, ...sAttr }),
          ...folds,
          el('path', { d: 'M 95 57 Q 120 51 145 57', fill: 'none', stroke: light, strokeWidth: 2.5, strokeLinecap: 'round', opacity: 0.45 }),
        ],
      };
    }

    switch (hwId) {
      case 'beanie':
        return {
          back: [],
          front: [
            el('circle', { cx: 120, cy: 36, r: 9.5, fill: '#F59E0B', stroke: INK, strokeWidth: 2.4 }),
            el('path', { d: 'M 78 76 C 80 48 98 40 120 40 C 142 40 160 48 162 76 Z', ...sAttr }),
            el('path', { d: 'M 98 46 L 94 70 M 120 41 L 120 70 M 142 46 L 146 70', fill: 'none', stroke: dark, strokeWidth: 2.0, strokeLinecap: 'round' }),
            el('rect', { x: 74, y: 69, width: 92, height: 14, rx: 7, fill: light, stroke: INK, strokeWidth: 2.5 }),
            el('path', { d: 'M 113 62 L 120 52 L 127 62 Z', fill: '#FFFFFF', opacity: 0.92 }),
          ],
        };
      case 'bucket_hat':
        return {
          back: [],
          front: [
            el('path', { d: 'M 86 72 L 92 48 C 96 42 144 42 148 48 L 154 72 Z', ...sAttr }),
            el('rect', { x: 87, y: 63, width: 66, height: 7.5, fill: dark, stroke: INK, strokeWidth: 2 }),
            el('path', { d: 'M 64 78 Q 120 66 176 78 Q 120 88 64 78 Z', fill: light, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('path', { d: 'M 92 81 C 94 114 106 146 120 156 C 134 146 146 114 148 81', fill: 'none', stroke: dark, strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.75 }),
          ],
        };
      case 'helmet_lamp':
        return {
          back: [],
          front: [
            el('path', { d: 'M 76 80 C 76 48 95 39 120 39 C 145 39 164 48 164 80 Q 120 74 76 80 Z', fill: '#F97316', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('rect', { x: 77, y: 63, width: 86, height: 8, rx: 3, fill: '#475569', stroke: INK, strokeWidth: 2 }),
            el('circle', { cx: 120, cy: 67, r: 9.5, fill: '#FEF08A', stroke: INK, strokeWidth: 2.4 }),
            el('circle', { cx: 120, cy: 67, r: 5, fill: '#F59E0B' }),
            el('path', { d: 'M 88 53 Q 100 45 112 48', fill: 'none', stroke: '#FED7AA', strokeWidth: 3, strokeLinecap: 'round', opacity: 0.7 }),
          ],
        };
      case 'peci':
        return {
          back: [],
          front: [
            el('path', { d: 'M 83 78 L 86 50 C 88 45 152 45 154 50 L 157 78 Q 120 84 83 78 Z', fill: '#18181B', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: 'M 84.5 72 Q 120 78 155.5 72', fill: 'none', stroke: '#F59E0B', strokeWidth: 2.8, strokeLinecap: 'round' }),
            el('path', { d: 'M 94 54 Q 120 50 146 54', fill: 'none', stroke: '#52525B', strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.6 }),
          ],
        };
      case 'toga':
        return {
          back: [],
          front: [
            el('path', { d: 'M 86 78 L 88 58 L 152 58 L 154 78 Q 120 83 86 78 Z', fill: '#1E293B', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('polygon', { points: '120,38 172,54 120,68 68,54', fill: '#0F172A', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('path', { d: 'M 120 53 L 156 59 L 156 88', fill: 'none', stroke: '#F59E0B', strokeWidth: 2.6, strokeLinecap: 'round' }),
            el('path', { d: 'M 152 86 L 160 86 L 162 98 L 150 98 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' }),
          ],
        };
      case 'baseball_cap':
        return {
          back: [],
          front: [
            el('path', { d: 'M 79 78 C 80 50 97 42 120 42 C 143 42 160 50 161 78 Z', ...sAttr }),
            el('circle', { cx: 120, cy: 42, r: 3.5, fill: dark, stroke: INK, strokeWidth: 1.8 }),
            el('path', { d: 'M 74 78 Q 120 67 166 78 Q 120 86 74 78 Z', fill: dark, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('path', { d: 'M 108 58 C 112 52 128 52 132 58 L 130 68 L 110 68 Z', fill: '#FFFFFF', opacity: 0.92 }),
          ],
        };
      case 'beret':
        return {
          back: [],
          front: [
            el('path', { d: 'M 120 42 L 122 36', fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round' }),
            el('path', { d: 'M 70 72 C 66 50 96 40 126 42 C 154 44 172 58 164 76 Q 120 69 70 72 Z', ...sAttr }),
            el('path', { d: 'M 80 73 Q 120 68 160 75 L 158 80 Q 120 74 82 78 Z', fill: dark, stroke: INK, strokeWidth: 2 }),
          ],
        };
      case 'headphones':
        return {
          back: [
            el('path', { d: 'M 76 104 C 74 56 94 46 120 46 C 146 46 166 56 164 104', fill: 'none', stroke: col, strokeWidth: 8, strokeLinecap: 'round' }),
            el('path', { d: 'M 76 104 C 74 56 94 46 120 46 C 146 46 166 56 164 104', fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' }),
          ],
          front: [
            el('rect', { x: 67, y: 92, width: 14, height: 28, rx: 7, ...sAttr }),
            el('rect', { x: 77, y: 95, width: 6, height: 22, rx: 3, fill: '#E2E8F0', stroke: INK, strokeWidth: 1.8 }),
            el('rect', { x: 159, y: 92, width: 14, height: 28, rx: 7, ...sAttr }),
            el('rect', { x: 157, y: 95, width: 6, height: 22, rx: 3, fill: '#E2E8F0', stroke: INK, strokeWidth: 1.8 }),
          ],
        };
      /* === 6 HADIAH EKSPEDISI GUNUNG (HEADWEAR) === */
      case 'headwear_14': // Bandana Petualang (Mount Wycheproof)
        return {
          back: [
            el('path', { d: 'M 156 76 C 170 72 178 82 182 96 L 166 94 C 165 86 160 82 154 82 Z', fill: '#DC2626', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
            el('path', { d: 'M 157 80 C 170 84 176 96 174 108 L 161 102 C 162 94 159 88 153 84 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          ],
          front: [
            el('path', { d: 'M 78 79 Q 120 67 162 79 L 160 89 Q 120 79 80 89 Z', fill: '#DC2626', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
            el('path', { d: 'M 86 82 Q 120 74 154 82', fill: 'none', stroke: '#FDE68A', strokeWidth: 2.2, strokeDasharray: '6 5', strokeLinecap: 'round' }),
            el('polygon', { points: '120,73 127,82 113,82', fill: '#FBBF24', stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }),
          ],
        };
      case 'headwear_05': // Topi Rimba (Gunung Bromo)
        return {
          back: [
            el('path', { d: 'M 56 80 Q 120 68 184 80 Q 120 93 56 80 Z', fill: '#57534E', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          ],
          front: [
            el('path', { d: 'M 82 75 C 83 50 97 43 120 43 C 143 43 157 50 158 75 Z', fill: '#65A30D', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('path', { d: 'M 82 67 Q 120 61 158 67 L 158 75 Q 120 69 82 75 Z', fill: '#92400E', stroke: INK, strokeWidth: 2 }),
            el('rect', { x: 114, y: 65, width: 12, height: 8, rx: 2, fill: '#F59E0B', stroke: INK, strokeWidth: 1.6 }),
            el('path', { d: 'M 56 79 Q 120 67 184 79 Q 120 88 56 79 Z', fill: '#4D7C0F', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          ],
        };
      case 'headwear_04': // Beanie Pom-Pom (Gunung Fuji)
        return {
          back: [],
          front: [
            el('circle', { cx: 120, cy: 36, r: 10.5, fill: '#FEF3C7', stroke: INK, strokeWidth: 2.4 }),
            el('path', { d: 'M 78 78 C 78 48 96 39 120 39 C 144 39 162 48 162 78 Z', fill: '#DC2626', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('path', { d: 'M 88 64 L 98 56 L 108 64 L 120 55 L 132 64 L 142 56 L 152 64', fill: 'none', stroke: '#FEF3C7', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
            el('path', { d: 'M 74 75 Q 120 66 166 75 L 164 87 Q 120 79 76 87 Z', fill: '#FEF3C7', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
            el('line', { x1: 96, y1: 72, x2: 96, y2: 83, stroke: '#CBD5E1', strokeWidth: 2 }),
            el('line', { x1: 120, y1: 70, x2: 120, y2: 82, stroke: '#CBD5E1', strokeWidth: 2 }),
            el('line', { x1: 144, y1: 72, x2: 144, y2: 83, stroke: '#CBD5E1', strokeWidth: 2 }),
          ],
        };
      case 'headwear_18': // Earmuff Salju (Mont Blanc)
        return {
          back: [
            el('path', { d: 'M 75 104 C 73 54 93 44 120 44 C 147 44 167 54 165 104', fill: 'none', stroke: '#38BDF8', strokeWidth: 7.5, strokeLinecap: 'round' }),
            el('path', { d: 'M 75 104 C 73 54 93 44 120 44 C 147 44 167 54 165 104', fill: 'none', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round' }),
          ],
          front: [
            el('circle', { cx: 74, cy: 105, r: 13.5, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.4 }),
            el('circle', { cx: 74, cy: 105, r: 7.5, fill: '#BAE6FD' }),
            el('circle', { cx: 166, cy: 105, r: 13.5, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.4 }),
            el('circle', { cx: 166, cy: 105, r: 7.5, fill: '#BAE6FD' }),
          ],
        };
      case 'headwear_06': // Helm Pendaki (Puncak Jaya / Carstensz)
        return {
          back: [],
          front: [
            el('path', { d: 'M 75 80 C 75 46 94 36 120 36 C 146 36 165 46 165 80 Q 120 71 75 80 Z', fill: '#059669', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: 'M 94 52 L 106 49 M 134 49 L 146 52', fill: 'none', stroke: '#064E3B', strokeWidth: 3.4, strokeLinecap: 'round' }),
            el('path', { d: 'M 76 74 Q 120 65 164 74', fill: 'none', stroke: '#F59E0B', strokeWidth: 3.5, strokeLinecap: 'round' }),
            el('rect', { x: 108, y: 58, width: 24, height: 14, rx: 5, fill: '#1E293B', stroke: INK, strokeWidth: 2 }),
            el('circle', { cx: 120, cy: 65, r: 4.5, fill: '#FEF08A', stroke: '#F59E0B', strokeWidth: 1.5 }),
          ],
        };
      case 'headwear_17': // Helm Ekspedisi (Ojos del Salado)
        return {
          back: [],
          front: [
            el('path', { d: 'M 73 82 C 73 45 93 34 120 34 C 147 34 167 45 167 82 Q 120 72 73 82 Z', fill: '#D97706', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: 'M 92 40 Q 120 33 148 40 L 144 50 Q 120 45 96 50 Z', fill: '#1E293B', stroke: INK, strokeWidth: 2 }),
            el('path', { d: 'M 81 78 Q 120 69 159 78 L 154 91 Q 120 84 86 91 Z', fill: 'rgba(14,165,233,0.72)', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
            el('path', { d: 'M 92 81 L 108 79', fill: 'none', stroke: '#FFFFFF', strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.78 }),
            el('circle', { cx: 120, cy: 43, r: 3.5, fill: '#FDE047' }),
          ],
        };
      default:
        return { back: [], front: [] };
    }
  }

  /* =================== 7. PAKAIAN HARIAN (12 OUTFIT · GENDER-ADAPTIVE) =================== */
  function buildOutfitNodes(outfitId, outfitColor, g, skin) {
    const col = outfitColor || '#059669';
    const dark = shadeHex(col, -0.25);
    const light = shadeHex(col, 0.24);
    const tAttr = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

    const sleeveFolds = [
      el('path', { d: `M ${g.chestL} 194 L ${g.chestL - 4} 238`, fill: 'none', stroke: INK, strokeWidth: 2.1, strokeLinecap: 'round', opacity: 0.48 }),
      el('path', { d: `M ${g.chestR} 194 L ${g.chestR + 4} 238`, fill: 'none', stroke: INK, strokeWidth: 2.1, strokeLinecap: 'round', opacity: 0.48 }),
    ];

    switch (outfitId) {
      case 'sma_uniform':
        return [
          el('path', { d: g.torsoPath, fill: '#F8FAFC', ...tAttr }),
          // Bayangan bahu halus
          el('path', { d: `M ${g.shL + 8} 174 L ${g.neckL - 2} 163 L ${g.neckL + 2} 174 Z`, fill: '#CBD5E1', stroke: INK, strokeWidth: 1.8 }),
          el('path', { d: `M ${g.shR - 8} 174 L ${g.neckR + 2} 163 L ${g.neckR - 2} 174 Z`, fill: '#CBD5E1', stroke: INK, strokeWidth: 1.8 }),
          // Dasi abu-abu SMA
          el('polygon', { points: '115,172 125,172 128,228 120,236 112,228', fill: '#64748B', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          el('polygon', { points: '115,169 125,169 123,178 117,178', fill: '#475569', stroke: INK, strokeWidth: 1.9, strokeLinejoin: 'round' }),
          // Kerah kemeja putih
          el('polygon', { points: `${g.neckL - 1},160 120,173 ${g.neckL - 8},179`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,173 ${g.neckR + 8},179`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          // Saku + bendera merah putih + emblem OSIS
          el('rect', { x: 134, y: 193, width: 17, height: 19, rx: 3, fill: '#F1F5F9', stroke: INK, strokeWidth: 1.8 }),
          el('rect', { x: 136, y: 185, width: 13, height: 4, fill: '#EF4444' }),
          el('rect', { x: 136, y: 189, width: 13, height: 3.5, fill: '#FFFFFF', stroke: '#CBD5E1', strokeWidth: 0.8 }),
          el('circle', { cx: 142.5, cy: 202.5, r: 4.5, fill: '#F59E0B', stroke: '#78350F', strokeWidth: 1.2 }),
          ...sleeveFolds,
        ];

      case 'pramuka':
        return [
          el('path', { d: g.torsoPath, fill: '#C89B6E', ...tAttr }),
          // Epaulet bahu cokelat tua
          el('path', { d: `M ${g.shL + 8} 175 L ${g.neckL - 4} 164 L ${g.neckL} 171 L ${g.shL + 12} 180 Z`, fill: '#6B4226', stroke: INK, strokeWidth: 1.8 }),
          el('path', { d: `M ${g.shR - 8} 175 L ${g.neckR + 4} 164 L ${g.neckR} 171 L ${g.shR - 12} 180 Z`, fill: '#6B4226', stroke: INK, strokeWidth: 1.8 }),
          // Saku kanan & kiri
          el('rect', { x: 87, y: 196, width: 18, height: 20, rx: 3, fill: '#B58456', stroke: INK, strokeWidth: 1.9 }),
          el('rect', { x: 135, y: 196, width: 18, height: 20, rx: 3, fill: '#B58456', stroke: INK, strokeWidth: 1.9 }),
          // Kerah Pramuka
          el('polygon', { points: `${g.neckL - 2},160 120,174 ${g.neckL - 10},182`, fill: '#B58456', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 2},160 120,174 ${g.neckR + 10},182`, fill: '#B58456', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          // Setangan leher (hasduk) merah putih + ring
          el('path', { d: 'M 114 176 L 106 218 L 116 212 L 120 184 L 124 212 L 134 218 L 126 176 Z', fill: '#DC2626', stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }),
          el('path', { d: 'M 116 180 L 111 212 M 124 180 L 129 212', fill: 'none', stroke: '#FFFFFF', strokeWidth: 2.8, strokeLinecap: 'round' }),
          el('rect', { x: 115.5, y: 174, width: 9, height: 7, rx: 2, fill: '#D97706', stroke: INK, strokeWidth: 1.8 }),
          ...sleeveFolds,
        ];

      case 'batik':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Panel motif batik kawung/parang emas di tengah & bahu
          el('rect', { x: 110, y: 170, width: 20, height: 70, fill: dark, stroke: '#F59E0B', strokeWidth: 1.6 }),
          el('path', { d: 'M 120 178 L 126 186 L 120 194 L 114 186 Z M 120 198 L 126 206 L 120 214 L 114 206 Z M 120 218 L 126 226 L 120 234 L 114 226 Z', fill: '#FBBF24' }),
          el('path', { d: `M ${g.chestL + 4} 186 Q 98 194 ${g.chestL + 4} 204 M ${g.chestR - 4} 186 Q 142 194 ${g.chestR - 4} 204`, fill: 'none', stroke: '#F59E0B', strokeWidth: 2.2, strokeLinecap: 'round' }),
          el('path', { d: `M ${g.chestL + 2} 210 Q 98 218 ${g.chestL + 2} 228 M ${g.chestR - 2} 210 Q 142 218 ${g.chestR - 2} 228`, fill: 'none', stroke: '#F59E0B', strokeWidth: 2.2, strokeLinecap: 'round' }),
          el('polygon', { points: `${g.neckL - 1},160 120,174 ${g.neckL - 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,174 ${g.neckR + 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'acad_vest':
        return [
          // Kemeja putih di bawah
          el('path', { d: g.torsoPath, fill: '#F8FAFC', ...tAttr }),
          // Rompi rajut V-neck
          el('path', { d: `M ${g.neckL - 4} 162 L 120 196 L ${g.neckR + 4} 162 L ${g.chestR + 4} 174 L ${g.chestR} 242 L ${g.chestL} 242 L ${g.chestL - 4} 174 Z`, fill: col, ...tAttr }),
          el('path', { d: `M ${g.neckL - 2} 164 L 120 194 L ${g.neckR + 2} 164`, fill: 'none', stroke: '#FFFFFF', strokeWidth: 2.4, opacity: 0.75 }),
          // Dasi & kerah
          el('polygon', { points: '116,172 124,172 126,192 120,196 114,192', fill: dark, stroke: INK, strokeWidth: 1.9 }),
          el('polygon', { points: `${g.neckL - 1},160 120,173 ${g.neckL - 8},178`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.1 }),
          el('polygon', { points: `${g.neckR + 1},160 120,173 ${g.neckR + 8},178`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.1 }),
          ...sleeveFolds,
        ];

      case 'hoodie':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Panel blok warna krem di dada
          el('rect', { x: g.chestL + 2, y: 196, width: g.chestR - g.chestL - 4, height: 34, rx: 6, fill: '#FEF3C7', opacity: 0.88 }),
          // Kerah tudung hoodie lembut
          el('path', { d: `M ${g.neckL - 12} 163 C ${g.neckL - 8} 182 ${g.neckR + 8} 182 ${g.neckR + 12} 163 C ${g.neckR + 6} 172 ${g.neckL - 6} 172 ${g.neckL - 12} 163 Z`, fill: dark, stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          // Tali hoodie
          el('path', { d: 'M 111 174 L 111 206 M 129 174 L 129 206', fill: 'none', stroke: '#FEF3C7', strokeWidth: 3.2, strokeLinecap: 'round' }),
          el('path', { d: 'M 111 174 L 111 206 M 129 174 L 129 206', fill: 'none', stroke: INK, strokeWidth: 1.2, strokeLinecap: 'round', opacity: 0.5 }),
          ...sleeveFolds,
        ];

      case 'blazer':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // V kemeja putih & dasi emerald
          el('polygon', { points: `${g.neckL},161 120,210 ${g.neckR},161`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2 }),
          el('polygon', { points: '116,170 124,170 126,204 120,210 114,204', fill: '#10B981', stroke: INK, strokeWidth: 1.9 }),
          // Lapel jas elegan
          el('polygon', { points: `${g.neckL - 2},160 ${g.neckL - 16},184 ${g.neckL - 4},190 120,212`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 2},160 ${g.neckR + 16},184 ${g.neckR + 4},190 120,212`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('circle', { cx: 120, cy: 222, r: 3, fill: '#F59E0B', stroke: INK, strokeWidth: 1.4 }),
          ...sleeveFolds,
        ];

      case 'fleece':
        return [
          el('path', { d: g.torsoPath, fill: '#FEF3C7', ...tAttr }),
          // Aksen bahu & kerah warna aksen
          el('path', { d: `M ${g.neckL - 4} 160 C ${g.shL + 20} 164 ${g.shL + 6} 170 ${g.shL} 184 L ${g.chestL + 4} 192 L ${g.neckL} 176 Z`, fill: col, stroke: INK, strokeWidth: 2.1 }),
          el('path', { d: `M ${g.neckR + 4} 160 C ${g.shR - 20} 164 ${g.shR - 6} 170 ${g.shR} 184 L ${g.chestR - 4} 192 L ${g.neckR} 176 Z`, fill: col, stroke: INK, strokeWidth: 2.1 }),
          // Kerah berdiri & resleting
          el('path', { d: `M ${g.neckL - 3} 156 L ${g.neckL - 3} 172 Q 120 180 ${g.neckR + 3} 172 L ${g.neckR + 3} 156 Q 120 164 ${g.neckL - 3} 156 Z`, fill: col, stroke: INK, strokeWidth: 2.4 }),
          el('line', { x1: 120, y1: 172, x2: 120, y2: 242, stroke: INK, strokeWidth: 2.4 }),
          // Saku dada + emblem kompas
          el('rect', { x: 128, y: 192, width: 19, height: 24, rx: 4, fill: col, stroke: INK, strokeWidth: 2 }),
          el('circle', { cx: 137.5, cy: 204, r: 4.5, fill: '#FEF3C7', stroke: INK, strokeWidth: 1.4 }),
          ...sleeveFolds,
        ];

      case 'varsity':
        return [
          el('path', { d: g.torsoPath, fill: '#F8FAFC', ...tAttr }),
          // Badan jaket warna aksen (lengan tetap putih!)
          el('path', { d: `M ${g.neckL - 2} 161 L ${g.chestL} 175 L ${g.chestL - 2} 244 L ${g.chestR + 2} 244 L ${g.chestR} 175 L ${g.neckR + 2} 161 Z`, fill: col, ...tAttr }),
          // Kerah bergaris
          el('path', { d: `M ${g.neckL - 4} 158 Q 120 176 ${g.neckR + 4} 158 L ${g.neckR + 2} 168 Q 120 184 ${g.neckL - 2} 168 Z`, fill: dark, stroke: INK, strokeWidth: 2.2 }),
          el('path', { d: `M ${g.neckL} 163 Q 120 177 ${g.neckR} 163`, fill: 'none', stroke: '#FFFFFF', strokeWidth: 1.8 }),
          // Kancing snap depan + emblem huruf E
          el('circle', { cx: 120, cy: 190, r: 2.8, fill: '#FFFFFF', stroke: INK, strokeWidth: 1.4 }),
          el('circle', { cx: 120, cy: 206, r: 2.8, fill: '#FFFFFF', stroke: INK, strokeWidth: 1.4 }),
          el('circle', { cx: 120, cy: 222, r: 2.8, fill: '#FFFFFF', stroke: INK, strokeWidth: 1.4 }),
          el('rect', { x: 132, y: 188, width: 14, height: 15, rx: 3, fill: '#FEF3C7', stroke: INK, strokeWidth: 1.7 }),
        ];

      case 'knit_sweater':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kerah rajut tebal melingkar
          el('path', { d: `M ${g.neckL - 5} 158 Q 120 174 ${g.neckR + 5} 158 L ${g.neckR + 3} 171 Q 120 185 ${g.neckL - 3} 171 Z`, fill: light, stroke: INK, strokeWidth: 2.4 }),
          // Garis rajut kabel vertikal hangat
          el('path', { d: 'M 103 182 Q 99 194 103 206 Q 107 218 103 234', fill: 'none', stroke: dark, strokeWidth: 2.4, strokeLinecap: 'round' }),
          el('path', { d: 'M 120 184 Q 116 196 120 208 Q 124 220 120 236', fill: 'none', stroke: dark, strokeWidth: 2.4, strokeLinecap: 'round' }),
          el('path', { d: 'M 137 182 Q 133 194 137 206 Q 141 218 137 234', fill: 'none', stroke: dark, strokeWidth: 2.4, strokeLinecap: 'round' }),
          ...sleeveFolds,
        ];

      case 'denim':
        return [
          el('path', { d: g.torsoPath, fill: '#3B6FA0', ...tAttr }),
          // Kaos putih dalam
          el('rect', { x: 108, y: 164, width: 24, height: 78, fill: '#FFFFFF', stroke: INK, strokeWidth: 2 }),
          // Kerah & saku jaket denim
          el('polygon', { points: `${g.neckL - 2},160 110,178 ${g.neckL - 12},182`, fill: '#2B5680', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 2},160 130,178 ${g.neckR + 12},182`, fill: '#2B5680', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('rect', { x: 88, y: 192, width: 16, height: 17, rx: 2, fill: '#2B5680', stroke: INK, strokeWidth: 1.8 }),
          el('rect', { x: 136, y: 192, width: 16, height: 17, rx: 2, fill: '#2B5680', stroke: INK, strokeWidth: 1.8 }),
          el('circle', { cx: 104, cy: 190, r: 2.2, fill: '#F59E0B' }),
          el('circle', { cx: 136, cy: 190, r: 2.2, fill: '#F59E0B' }),
          ...sleeveFolds,
        ];

      case 'bomber':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Strip bahu kontras
          el('path', { d: `M ${g.shL + 2} 183 C ${g.shL + 8} 171 ${g.neckL - 6} 165 ${g.neckL - 2} 163`, fill: 'none', stroke: light, strokeWidth: 5.5, strokeLinecap: 'round' }),
          el('path', { d: `M ${g.shR - 2} 183 C ${g.shR - 8} 171 ${g.neckR + 6} 165 ${g.neckR + 2} 163`, fill: 'none', stroke: light, strokeWidth: 5.5, strokeLinecap: 'round' }),
          // Kerah bomber rib gelap & resleting
          el('path', { d: `M ${g.neckL - 4} 159 Q 120 174 ${g.neckR + 4} 159 L ${g.neckR + 2} 168 Q 120 182 ${g.neckL - 2} 168 Z`, fill: dark, stroke: INK, strokeWidth: 2.3 }),
          el('line', { x1: 120, y1: 175, x2: 120, y2: 242, stroke: INK, strokeWidth: 2.5 }),
          ...sleeveFolds,
        ];

      /* === 12 VARIASI PAKAIAN MODERN BARU === */
      case 'sma_putih_abu':
        return [
          el('path', { d: g.torsoPath, fill: '#FFFFFF', ...tAttr }),
          // Plaket kancing kemeja putih
          el('line', { x1: 120, y1: 174, x2: 120, y2: 242, stroke: '#CBD5E1', strokeWidth: 2 }),
          // Dasi abu-abu khas SMA + garis aksen warna pilihan
          el('polygon', { points: '115,172 125,172 128,229 120,237 112,229', fill: '#64748B', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          el('line', { x1: 115, y1: 196, x2: 126, y2: 190, stroke: col, strokeWidth: 3.2 }),
          el('line', { x1: 114, y1: 207, x2: 127, y2: 201, stroke: '#E2E8F0', strokeWidth: 2.4 }),
          el('polygon', { points: '115,168 125,168 123,178 117,178', fill: '#475569', stroke: INK, strokeWidth: 1.9, strokeLinejoin: 'round' }),
          // Kerah kemeja putih runcing
          el('polygon', { points: `${g.neckL - 1},160 120,173 ${g.neckL - 9},180`, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,173 ${g.neckR + 9},180`, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          // Saku dada + emblem OSIS SMA
          el('rect', { x: 133, y: 193, width: 18, height: 20, rx: 3, fill: '#F1F5F9', stroke: INK, strokeWidth: 1.8 }),
          el('line', { x1: 134, y1: 197, x2: 150, y2: 197, stroke: col, strokeWidth: 2.2 }),
          el('circle', { cx: 142, cy: 205, r: 4, fill: '#F59E0B', stroke: '#78350F', strokeWidth: 1.2 }),
          ...sleeveFolds,
        ];

      case 'batik_pelajar':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Motif parang & kawung geometris di seluruh badan kemeja batik
          el('path', { d: `M ${g.chestL - 2} 184 L 104 196 L ${g.chestL - 2} 208 M ${g.chestL - 2} 214 L 104 226 L ${g.chestL - 2} 238`, fill: 'none', stroke: light, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          el('path', { d: `M ${g.chestR + 2} 184 L 136 196 L ${g.chestR + 2} 208 M ${g.chestR + 2} 214 L 136 226 L ${g.chestR + 2} 238`, fill: 'none', stroke: light, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          el('path', { d: 'M 98 186 L 104 192 L 98 198 L 92 192 Z M 142 186 L 148 192 L 142 198 L 136 192 Z M 98 216 L 104 222 L 98 228 L 92 222 Z M 142 216 L 148 222 L 142 228 L 136 222 Z', fill: '#FDE68A', opacity: 0.92 }),
          // Panel kancing tengah gelap elegan
          el('rect', { x: 115, y: 170, width: 10, height: 72, fill: dark, stroke: INK, strokeWidth: 1.6 }),
          el('circle', { cx: 120, cy: 188, r: 2.1, fill: '#FDE68A' }),
          el('circle', { cx: 120, cy: 204, r: 2.1, fill: '#FDE68A' }),
          el('circle', { cx: 120, cy: 220, r: 2.1, fill: '#FDE68A' }),
          // Kerah batik klasik
          el('polygon', { points: `${g.neckL - 1},160 120,174 ${g.neckL - 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,174 ${g.neckR + 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'hoodie_oversize':
        return [
          // Siluet bahu santai sedikit lebih lebar (oversize drop-shoulder)
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kerah tudung tebal melingkar lebar
          el('path', {
            d: `M ${g.neckL - 16} 162 C ${g.neckL - 14} 186 ${g.neckR + 14} 186 ${g.neckR + 16} 162 C ${g.neckR + 8} 174 ${g.neckL - 8} 174 ${g.neckL - 16} 162 Z`,
            fill: dark,
            stroke: INK,
            strokeWidth: 2.5,
            strokeLinejoin: 'round',
          }),
          el('path', {
            d: `M ${g.neckL - 10} 161 Q 120 176 ${g.neckR + 10} 161`,
            fill: 'none',
            stroke: light,
            strokeWidth: 2.6,
            strokeLinecap: 'round',
            opacity: 0.75,
          }),
          // Tali serut hoodie tebal + ujung metal
          el('path', { d: 'M 109 175 C 108 190 107 202 109 212 M 131 175 C 132 190 133 202 131 212', fill: 'none', stroke: '#F8FAFC', strokeWidth: 3.6, strokeLinecap: 'round' }),
          el('rect', { x: 107, y: 209, width: 4, height: 6, rx: 1.5, fill: '#94A3B8', stroke: INK, strokeWidth: 1.2 }),
          el('rect', { x: 129, y: 209, width: 4, height: 6, rx: 1.5, fill: '#94A3B8', stroke: INK, strokeWidth: 1.2 }),
          // Jahitan saku kanguru bawah
          el('path', { d: 'M 94 242 L 100 222 L 140 222 L 146 242', fill: dark, opacity: 0.35, stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'jaket_varsity':
        return [
          // Lengan kontras krem/putih
          el('path', { d: g.torsoPath, fill: '#FEF3C7', ...tAttr }),
          // Badan utama jaket varsity berwarna pilihan
          el('path', { d: `M ${g.neckL - 2} 161 L ${g.chestL - 2} 176 L ${g.chestL - 4} 244 L ${g.chestR + 4} 244 L ${g.chestR + 2} 176 L ${g.neckR + 2} 161 Z`, fill: col, ...tAttr }),
          // Plaket kancing tengah kontras
          el('rect', { x: 116.5, y: 174, width: 7, height: 68, fill: dark }),
          // Kerah rib bergaris ganda sporty
          el('path', { d: `M ${g.neckL - 5} 158 Q 120 177 ${g.neckR + 5} 158 L ${g.neckR + 2} 169 Q 120 186 ${g.neckL - 2} 169 Z`, fill: dark, stroke: INK, strokeWidth: 2.3 }),
          el('path', { d: `M ${g.neckL - 1} 163 Q 120 179 ${g.neckR + 1} 163`, fill: 'none', stroke: '#FEF3C7', strokeWidth: 2.2 }),
          // Kancing snap depan sporty
          el('circle', { cx: 120, cy: 188, r: 3, fill: '#F8FAFC', stroke: INK, strokeWidth: 1.5 }),
          el('circle', { cx: 120, cy: 204, r: 3, fill: '#F8FAFC', stroke: INK, strokeWidth: 1.5 }),
          el('circle', { cx: 120, cy: 220, r: 3, fill: '#F8FAFC', stroke: INK, strokeWidth: 1.5 }),
          // Emblem perisai dada kanan
          el('path', { d: 'M 132 186 L 146 186 L 146 198 L 139 204 L 132 198 Z', fill: '#FEF3C7', stroke: INK, strokeWidth: 1.9, strokeLinejoin: 'round' }),
          el('path', { d: 'M 136 191 L 142 191 M 136 195 L 141 195 M 136 199 L 142 199 M 136 191 L 136 199', fill: 'none', stroke: dark, strokeWidth: 1.8, strokeLinecap: 'round' }),
        ];

      case 'blazer_osis':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kemeja putih dalam bentuk V formal
          el('polygon', { points: `${g.neckL},161 120,208 ${g.neckR},161`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2 }),
          // Dasi sekolah rapi
          el('polygon', { points: '116.5,170 123.5,170 125,202 120,208 115,202', fill: dark, stroke: INK, strokeWidth: 1.8 }),
          // Lapel jas almamater bertakik
          el('polygon', { points: `${g.neckL - 2},160 ${g.neckL - 17},183 ${g.neckL - 6},189 ${g.neckL - 12},194 120,210`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 2},160 ${g.neckR + 17},183 ${g.neckR + 6},189 ${g.neckR + 12},194 120,210`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          // 2 Kancing kuningan formal + lencana almamater di dada
          el('circle', { cx: 120, cy: 218, r: 3.1, fill: '#FBBF24', stroke: INK, strokeWidth: 1.5 }),
          el('circle', { cx: 120, cy: 232, r: 3.1, fill: '#FBBF24', stroke: INK, strokeWidth: 1.5 }),
          el('path', { d: 'M 134 191 L 145 191 L 145 200 L 139.5 205 L 134 200 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'cardigan_rajut':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kaos putih crew-neck di bagian dalam V cardigan
          el('path', { d: `M ${g.neckL + 1} 162 L 120 206 L ${g.neckR - 1} 162 Q 120 172 ${g.neckL + 1} 162 Z`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2 }),
          // Lis rib cardigan tebal menyusuri bukaan V & plaket kancing
          el('path', { d: `M ${g.neckL - 4} 161 L 116 206 L 116 244 L 124 244 L 124 206 L ${g.neckR + 4} 161`, fill: 'none', stroke: dark, strokeWidth: 5.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          el('path', { d: `M ${g.neckL - 4} 161 L 120 208 L ${g.neckR + 4} 161`, fill: 'none', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          // Kancing kayu hangat + tekstur rajut vertikal lembut
          el('circle', { cx: 120, cy: 214, r: 3, fill: '#FEF3C7', stroke: INK, strokeWidth: 1.5 }),
          el('circle', { cx: 120, cy: 229, r: 3, fill: '#FEF3C7', stroke: INK, strokeWidth: 1.5 }),
          el('line', { x1: 96, y1: 186, x2: 96, y2: 238, stroke: light, strokeWidth: 2, opacity: 0.55 }),
          el('line', { x1: 144, y1: 186, x2: 144, y2: 238, stroke: light, strokeWidth: 2, opacity: 0.55 }),
          ...sleeveFolds,
        ];

      case 'kemeja_flanel':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Pola kotak-kotak flanel vertikal & horizontal rapi
          el('line', { x1: 94, y1: 170, x2: 94, y2: 242, stroke: dark, strokeWidth: 5, opacity: 0.6 }),
          el('line', { x1: 146, y1: 170, x2: 146, y2: 242, stroke: dark, strokeWidth: 5, opacity: 0.6 }),
          el('line', { x1: 108, y1: 168, x2: 108, y2: 242, stroke: '#FFFFFF', strokeWidth: 1.8, opacity: 0.45 }),
          el('line', { x1: 132, y1: 168, x2: 132, y2: 242, stroke: '#FFFFFF', strokeWidth: 1.8, opacity: 0.45 }),
          el('line', { x1: g.shL + 4, y1: 192, x2: g.shR - 4, y2: 192, stroke: dark, strokeWidth: 5, opacity: 0.55 }),
          el('line', { x1: g.shL, y1: 214, x2: g.shR, y2: 214, stroke: dark, strokeWidth: 5, opacity: 0.55 }),
          el('line', { x1: g.shL + 2, y1: 203, x2: g.shR - 2, y2: 203, stroke: '#FFFFFF', strokeWidth: 1.8, opacity: 0.42 }),
          el('line', { x1: g.shL, y1: 226, x2: g.shR, y2: 226, stroke: '#FFFFFF', strokeWidth: 1.8, opacity: 0.42 }),
          // Plaket kancing tengah + 2 saku flanel
          el('rect', { x: 116, y: 172, width: 8, height: 70, fill: dark, stroke: INK, strokeWidth: 1.6 }),
          el('circle', { cx: 120, cy: 188, r: 2, fill: '#F8FAFC' }),
          el('circle', { cx: 120, cy: 206, r: 2, fill: '#F8FAFC' }),
          el('circle', { cx: 120, cy: 224, r: 2, fill: '#F8FAFC' }),
          el('rect', { x: 87, y: 196, width: 17, height: 18, rx: 2, fill: col, stroke: INK, strokeWidth: 1.8 }),
          el('rect', { x: 136, y: 196, width: 17, height: 18, rx: 2, fill: col, stroke: INK, strokeWidth: 1.8 }),
          // Kerah kemeja
          el('polygon', { points: `${g.neckL - 1},160 120,174 ${g.neckL - 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,174 ${g.neckR + 9},180`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'jaket_denim_pocket':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kaos putih polos dalam jaket
          el('rect', { x: 109, y: 164, width: 22, height: 78, fill: '#F8FAFC', stroke: INK, strokeWidth: 2 }),
          // Jahitan kontras benang emas khas jaket denim
          el('line', { x1: 104, y1: 176, x2: 104, y2: 242, stroke: '#F59E0B', strokeWidth: 1.6, opacity: 0.85 }),
          el('line', { x1: 136, y1: 176, x2: 136, y2: 242, stroke: '#F59E0B', strokeWidth: 1.6, opacity: 0.85 }),
          // Kerah denim runcing
          el('polygon', { points: `${g.neckL - 2},160 110,179 ${g.neckL - 13},183`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 2},160 130,179 ${g.neckR + 13},183`, fill: dark, stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
          // 2 Saku dada berpenutup flap + kancing logam
          el('rect', { x: 85, y: 192, width: 18, height: 19, rx: 2, fill: dark, stroke: INK, strokeWidth: 1.9 }),
          el('polygon', { points: '85,192 103,192 94,200', fill: light, stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }),
          el('circle', { cx: 94, cy: 197, r: 2, fill: '#FBBF24' }),
          el('rect', { x: 137, y: 192, width: 18, height: 19, rx: 2, fill: dark, stroke: INK, strokeWidth: 1.9 }),
          el('polygon', { points: '137,192 155,192 146,200', fill: light, stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }),
          el('circle', { cx: 146, cy: 197, r: 2, fill: '#FBBF24' }),
          ...sleeveFolds,
        ];

      case 'crewneck_sweatshirt':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kerah bulat rib kasual + segitiga V-stitch klasik sweatshirt
          el('path', { d: `M ${g.neckL - 5} 158 Q 120 175 ${g.neckR + 5} 158 L ${g.neckR + 3} 168 Q 120 183 ${g.neckL - 3} 168 Z`, fill: dark, stroke: INK, strokeWidth: 2.3 }),
          el('polygon', { points: '114,175 126,175 120,184', fill: dark, stroke: INK, strokeWidth: 1.7, strokeLinejoin: 'round' }),
          // Garis dada athleisure ganda
          el('line', { x1: g.chestL + 2, y1: 198, x2: g.chestR - 2, y2: 198, stroke: '#FFFFFF', strokeWidth: 4.5, opacity: 0.9 }),
          el('line', { x1: g.chestL + 2, y1: 206, x2: g.chestR - 2, y2: 206, stroke: light, strokeWidth: 3.5 }),
          // Jahitan raglan bahu
          el('path', { d: `M ${g.neckL - 4} 165 L ${g.chestL} 194 M ${g.neckR + 4} 165 L ${g.chestR} 194`, fill: 'none', stroke: dark, strokeWidth: 2, opacity: 0.7 }),
          ...sleeveFolds,
        ];

      case 'vest_rajut_kemeja':
        return [
          // Kemeja putih berlengan di dalam
          el('path', { d: g.torsoPath, fill: '#FFFFFF', ...tAttr }),
          // Vest rajut V-neck tanpa lengan di atas kemeja
          el('path', { d: `M ${g.neckL - 3} 162 L 120 202 L ${g.neckR + 3} 162 L ${g.chestR + 3} 175 L ${g.chestR} 244 L ${g.chestL} 244 L ${g.chestL - 3} 175 Z`, fill: col, ...tAttr }),
          // Garis lis rib V-neck kontras + pola argyle berlian di dada
          el('path', { d: `M ${g.neckL - 1} 165 L 120 198 L ${g.neckR + 1} 165`, fill: 'none', stroke: '#FEF3C7', strokeWidth: 3, strokeLinejoin: 'round' }),
          el('path', { d: 'M 104 206 L 111 215 L 104 224 L 97 215 Z M 136 206 L 143 215 L 136 224 L 129 215 Z M 120 218 L 127 227 L 120 236 L 113 227 Z', fill: light, opacity: 0.85 }),
          // Kerah kemeja putih rapi keluar di atas vest
          el('polygon', { points: `${g.neckL - 1},160 120,174 ${g.neckL - 10},180`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          el('polygon', { points: `${g.neckR + 1},160 120,174 ${g.neckR + 10},180`, fill: '#FFFFFF', stroke: INK, strokeWidth: 2.1, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];

      case 'turtleneck_minimalis':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Kerah leher tinggi turtleneck membungkus leher rapi
          el('path', { d: `M ${g.neckL - 3} 148 Q 120 154 ${g.neckR + 3} 148 L ${g.neckR + 5} 171 Q 120 179 ${g.neckL - 5} 171 Z`, fill: dark, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          el('path', { d: `M ${g.neckL - 2} 159 Q 120 165 ${g.neckR + 2} 159`, fill: 'none', stroke: light, strokeWidth: 2, opacity: 0.6 }),
          // Garis rib vertikal halus di kerah turtleneck
          el('line', { x1: 112, y1: 152, x2: 112, y2: 173, stroke: INK, strokeWidth: 1.4, opacity: 0.35 }),
          el('line', { x1: 120, y1: 153, x2: 120, y2: 174, stroke: INK, strokeWidth: 1.4, opacity: 0.35 }),
          el('line', { x1: 128, y1: 152, x2: 128, y2: 173, stroke: INK, strokeWidth: 1.4, opacity: 0.35 }),
          // Aksen garis bahu minimalis
          el('path', { d: `M ${g.shL + 8} 178 Q 120 188 ${g.shR - 8} 178`, fill: 'none', stroke: light, strokeWidth: 2.2, opacity: 0.45 }),
          ...sleeveFolds,
        ];

      case 'windbreaker_pendaki':
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Panel blok V-chevron outdoor dua warna di dada & bahu
          el('path', { d: `M ${g.neckL - 3} 160 C ${g.shL + 16} 164 ${g.shL + 2} 172 ${g.shL - 2} 192 L 120 206 L ${g.shR + 2} 192 C ${g.shR - 2} 172 ${g.shR - 16} 164 ${g.neckR + 3} 160 Z`, fill: dark, stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
          // Garis reflektif putih pendaki menyusuri chevron
          el('path', { d: `M ${g.shL + 1} 192 L 120 206 L ${g.shR - 1} 192`, fill: 'none', stroke: '#F8FAFC', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          // Kerah tinggi anti-angin & resleting tengah + puller kuning cerah
          el('path', { d: `M ${g.neckL - 5} 154 L ${g.neckL - 4} 174 Q 120 184 ${g.neckR + 4} 174 L ${g.neckR + 5} 154 Q 120 164 ${g.neckL - 5} 154 Z`, fill: dark, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          el('line', { x1: 120, y1: 174, x2: 120, y2: 244, stroke: INK, strokeWidth: 2.7 }),
          el('rect', { x: 117.5, y: 179, width: 5, height: 8, rx: 2, fill: '#FBBF24', stroke: INK, strokeWidth: 1.4 }),
          // Saku resleting kedap air di dada kanan
          el('line', { x1: 132, y1: 185, x2: 147, y2: 185, stroke: '#FBBF24', strokeWidth: 2.6, strokeLinecap: 'round' }),
          ...sleeveFolds,
        ];

      /* === 2 HADIAH EKSPEDISI GUNUNG (OUTFIT) === */
      case 'outfit_05': // Jaket Fleece Krem (Gunung Papandayan)
        return [
          el('path', { d: g.torsoPath, fill: '#FEF3C7', ...tAttr }),
          el('path', { d: `M ${g.neckL - 5} 156 L ${g.neckL - 4} 174 Q 120 185 ${g.neckR + 4} 174 L ${g.neckR + 5} 156 Q 120 166 ${g.neckL - 5} 156 Z`, fill: '#D97706', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          el('line', { x1: 120, y1: 174, x2: 120, y2: 244, stroke: '#92400E', strokeWidth: 2.6 }),
          el('rect', { x: 130, y: 184, width: 22, height: 24, rx: 4, fill: '#059669', stroke: INK, strokeWidth: 2 }),
          el('line', { x1: 133, y1: 190, x2: 149, y2: 190, stroke: '#FDE68A', strokeWidth: 2 }),
          el('path', { d: `M ${g.shL + 4} 186 Q 120 194 ${g.shR - 4} 186`, fill: 'none', stroke: '#F59E0B', strokeWidth: 2, opacity: 0.5 }),
          ...sleeveFolds,
        ];

      case 'outfit_01': // Jaket Gunung Emerald (Gunung Slamet)
        return [
          el('path', { d: g.torsoPath, fill: '#059669', ...tAttr }),
          el('path', { d: `M ${g.neckL - 3} 160 C ${g.shL + 16} 164 ${g.shL + 2} 172 ${g.shL - 2} 195 L ${g.shR + 2} 195 C ${g.shR - 2} 172 ${g.shR - 16} 164 ${g.neckR + 3} 160 Z`, fill: '#064E3B', stroke: INK, strokeWidth: 2.3 }),
          el('path', { d: `M ${g.shL + 2} 195 L ${g.shR - 2} 195`, fill: 'none', stroke: '#6EE7B7', strokeWidth: 3.2 }),
          el('path', { d: `M ${g.neckL - 5} 154 L ${g.neckL - 4} 175 Q 120 186 ${g.neckR + 4} 175 L ${g.neckR + 5} 154 Q 120 165 ${g.neckL - 5} 154 Z`, fill: '#047857', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          el('line', { x1: 120, y1: 175, x2: 120, y2: 244, stroke: '#FBBF24', strokeWidth: 2.8 }),
          el('polygon', { points: '134,187 141,176 148,187', fill: '#FBBF24', stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }),
          el('rect', { x: 86, y: 204, width: 18, height: 14, rx: 3, fill: '#047857', stroke: INK, strokeWidth: 1.8 }),
          ...sleeveFolds,
        ];

      case 'windbreaker':
      default:
        return [
          el('path', { d: g.torsoPath, fill: col, ...tAttr }),
          // Panel bahu atas lebih gelap (colorblock outdoor!)
          el('path', { d: `M ${g.neckL - 3} 160 C ${g.shL + 16} 164 ${g.shL + 2} 172 ${g.shL - 2} 194 L ${g.shR + 2} 194 C ${g.shR - 2} 172 ${g.shR - 16} 164 ${g.neckR + 3} 160 Z`, fill: dark, stroke: INK, strokeWidth: 2.2 }),
          // Kerah tinggi windbreaker
          el('path', { d: `M ${g.neckL - 5} 155 L ${g.neckL - 4} 174 Q 120 184 ${g.neckR + 4} 174 L ${g.neckR + 5} 155 Q 120 165 ${g.neckL - 5} 155 Z`, fill: dark, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
          // Resleting & emblem gunung emas
          el('line', { x1: 120, y1: 174, x2: 120, y2: 244, stroke: INK, strokeWidth: 2.5 }),
          el('path', { d: 'M 134 185 L 140 176 L 146 185 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' }),
          ...sleeveFolds,
        ];
    }
  }

  /* =================== 8. AKSESORI PRESISI (14 ITEM) =================== */
  function buildAccessoryNodes(accId, g, skin) {
    if (!accId) return [];
    switch (accId) {
      case 'glasses_round':
        return [
          el('circle', { cx: 101, cy: 104, r: 14.5, fill: 'rgba(186,230,253,0.28)', stroke: '#D97706', strokeWidth: 3 }),
          el('circle', { cx: 139, cy: 104, r: 14.5, fill: 'rgba(186,230,253,0.28)', stroke: '#D97706', strokeWidth: 3 }),
          el('path', { d: 'M 115.5 103.5 Q 120 100.5 124.5 103.5', fill: 'none', stroke: '#D97706', strokeWidth: 2.8, strokeLinecap: 'round' }),
          el('line', { x1: 82, y1: 102, x2: 86.5, y2: 103, stroke: '#D97706', strokeWidth: 2.6, strokeLinecap: 'round' }),
          el('line', { x1: 153.5, y1: 103, x2: 158, y2: 102, stroke: '#D97706', strokeWidth: 2.6, strokeLinecap: 'round' }),
          el('path', { d: 'M 94 97 L 99 94 M 132 97 L 137 94', fill: 'none', stroke: '#FFFFFF', strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.72 }),
        ];
      case 'glasses_square':
        return [
          el('rect', { x: 86, y: 94, width: 29, height: 20, rx: 5, fill: 'rgba(224,242,254,0.22)', stroke: '#1E3A8A', strokeWidth: 3.1 }),
          el('rect', { x: 125, y: 94, width: 29, height: 20, rx: 5, fill: 'rgba(224,242,254,0.22)', stroke: '#1E3A8A', strokeWidth: 3.1 }),
          el('line', { x1: 115, y1: 102, x2: 125, y2: 102, stroke: '#1E3A8A', strokeWidth: 3.1 }),
          el('line', { x1: 81, y1: 101, x2: 86, y2: 101, stroke: '#1E3A8A', strokeWidth: 2.6 }),
          el('line', { x1: 154, y1: 101, x2: 159, y2: 101, stroke: '#1E3A8A', strokeWidth: 2.6 }),
        ];
      case 'glasses_cateye':
        return [
          el('path', { d: 'M 83 96 C 92 92 108 93 115 99 C 115 110 106 115 97 114 C 87 113 84 105 83 96 Z', fill: 'rgba(254,243,199,0.2)', stroke: '#92400E', strokeWidth: 3, strokeLinejoin: 'round' }),
          el('path', { d: 'M 157 96 C 148 92 132 93 125 99 C 125 110 134 115 143 114 C 153 113 156 105 157 96 Z', fill: 'rgba(254,243,199,0.2)', stroke: '#92400E', strokeWidth: 3, strokeLinejoin: 'round' }),
          el('path', { d: 'M 114 101 Q 120 98 126 101', fill: 'none', stroke: '#92400E', strokeWidth: 2.8 }),
        ];
      case 'goggles':
        return [
          el('line', { x1: 79, y1: 103, x2: 161, y2: 103, stroke: '#334155', strokeWidth: 7, strokeLinecap: 'round' }),
          el('path', { d: 'M 84 94 C 95 89 145 89 156 94 C 159 102 158 113 151 116 C 140 119 130 116 125 111 Q 120 107 115 111 C 110 116 100 119 89 116 C 82 113 81 102 84 94 Z', fill: '#F97316', stroke: INK, strokeWidth: 2.8, strokeLinejoin: 'round' }),
          el('path', { d: 'M 91 100 L 106 95 L 101 111 L 88 112 Z', fill: '#FDE047', opacity: 0.52 }),
          el('path', { d: 'M 131 99 L 148 96 L 143 111 L 128 109 Z', fill: '#FDE047', opacity: 0.45 }),
        ];
      case 'sunglasses':
        return [
          el('path', { d: 'M 83 96 L 116 96 L 114 111 C 112 115 92 115 88 111 Z', fill: '#064E3B', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
          el('path', { d: 'M 124 96 L 157 96 L 152 111 C 148 115 128 115 126 111 Z', fill: '#064E3B', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
          el('line', { x1: 115, y1: 99, x2: 125, y2: 99, stroke: INK, strokeWidth: 3.2 }),
          el('path', { d: 'M 90 100 L 99 100 L 92 109 Z M 131 100 L 140 100 L 133 109 Z', fill: '#34D399', opacity: 0.42 }),
        ];
      case 'earrings_hoop':
        return [
          el('circle', { cx: 79, cy: 118, r: 5.5, fill: 'none', stroke: '#F59E0B', strokeWidth: 2.8 }),
          el('circle', { cx: 161, cy: 118, r: 5.5, fill: 'none', stroke: '#F59E0B', strokeWidth: 2.8 }),
        ];
      case 'earrings_star':
        return [
          el('path', { d: 'M 79 113 L 80.7 117 L 85 117.3 L 81.8 120 L 82.8 124 L 79 121.8 L 75.2 124 L 76.2 120 L 73 117.3 L 77.3 117 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 1.4 }),
          el('path', { d: 'M 161 113 L 162.7 117 L 167 117.3 L 163.8 120 L 164.8 124 L 161 121.8 L 157.2 124 L 158.2 120 L 155 117.3 L 159.3 117 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 1.4 }),
        ];
      case 'mustache':
        return [
          el('path', { d: 'M 120 121 C 115 117 107 119 102 123 C 107 125.5 115 125 120 122.5 C 125 125 133 125.5 138 123 C 133 119 125 117 120 121 Z', fill: '#4A2C1D', stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }),
        ];
      case 'beard':
        return [
          el('path', {
            d: 'M 84 114 C 86 136 101 151 120 151 C 139 151 154 136 156 114 C 151 122 145 129 138 131 C 132 122 108 122 102 131 C 95 129 89 122 84 114 Z M 108 128 C 113 124 127 124 132 128 C 131 136 126 138 120 138 C 114 138 109 136 108 128 Z',
            fill: '#4A2C1D',
            fillRule: 'evenodd',
            stroke: INK,
            strokeWidth: 2.2,
            strokeLinejoin: 'round',
          }),
        ];
      case 'mask':
        return [
          el('path', { d: 'M 83 113 L 94 117 M 157 113 L 146 117', fill: 'none', stroke: '#047857', strokeWidth: 2.4 }),
          el('path', { d: 'M 93 115 Q 120 109 147 115 C 147 132 136 145 120 146 C 104 145 93 132 93 115 Z', fill: '#059669', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          el('line', { x1: 120, y1: 113, x2: 120, y2: 145, stroke: '#065F46', strokeWidth: 2 }),
        ];
      case 'plaster_blush':
        return [
          el('ellipse', { cx: 94, cy: 117, rx: 9.5, ry: 5.5, fill: '#FB7185', opacity: 0.45 }),
          el('ellipse', { cx: 146, cy: 117, rx: 9.5, ry: 5.5, fill: '#FB7185', opacity: 0.45 }),
          el('rect', { x: 110, y: 109.5, width: 20, height: 7.5, rx: 3.5, fill: '#FDBA74', stroke: INK, strokeWidth: 1.7 }),
          el('rect', { x: 116.5, y: 110.8, width: 7, height: 5, rx: 1, fill: '#FED7AA', stroke: '#C2410C', strokeWidth: 1 }),
        ];
      case 'scarf':
        return [
          el('path', { d: `M ${g.neckL - 10} 157 Q 120 171 ${g.neckR + 10} 157 L ${g.neckR + 12} 175 Q 120 189 ${g.neckL - 12} 175 Z`, fill: '#9F1239', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          el('path', { d: 'M 103 162 L 106 180 M 120 165 L 120 183 M 137 162 L 134 180', fill: 'none', stroke: '#FBBF24', strokeWidth: 4.5 }),
          el('path', { d: 'M 134 176 L 146 175 L 149 212 L 135 212 Z', fill: '#9F1239', stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
          el('line', { x1: 136, y1: 194, x2: 147, y2: 194, stroke: '#FBBF24', strokeWidth: 4 }),
        ];
      case 'compass_necklace':
        return [
          el('path', { d: `M ${g.neckL + 2} 159 Q 120 194 ${g.neckR - 2} 159`, fill: 'none', stroke: '#4A2C1D', strokeWidth: 2.5, strokeLinecap: 'round' }),
          el('circle', { cx: 120, cy: 192, r: 10, fill: '#FBBF24', stroke: INK, strokeWidth: 2.2 }),
          el('circle', { cx: 120, cy: 192, r: 6.5, fill: '#FEF3C7' }),
          el('polygon', { points: '120,187 122.5,192 120,197 117.5,192', fill: '#DC2626' }),
        ];
      case 'lanyard':
        return [
          el('path', { d: `M ${g.neckL + 3} 159 L 120 198 L ${g.neckR - 3} 159`, fill: 'none', stroke: '#059669', strokeWidth: 4.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          el('rect', { x: 111, y: 198, width: 18, height: 24, rx: 3, fill: '#FFFFFF', stroke: INK, strokeWidth: 2 }),
          el('rect', { x: 114, y: 202, width: 12, height: 4, rx: 1, fill: '#10B981' }),
          el('line', { x1: 114, y1: 211, x2: 126, y2: 211, stroke: '#94A3B8', strokeWidth: 2 }),
          el('line', { x1: 114, y1: 216, x2: 122, y2: 216, stroke: '#CBD5E1', strokeWidth: 2 }),
        ];
      /* === 6 HADIAH EKSPEDISI GUNUNG (AKSESORI & PROP) === */
      case 'acc_19': // Kalung Kompas (Gunung Nglanggeran)
        return [
          el('path', { d: `M ${g.neckL + 1} 158 Q 120 198 ${g.neckR - 1} 158`, fill: 'none', stroke: '#78350F', strokeWidth: 3, strokeLinecap: 'round' }),
          el('circle', { cx: 120, cy: 196, r: 12, fill: '#F59E0B', stroke: INK, strokeWidth: 2.3 }),
          el('circle', { cx: 120, cy: 196, r: 8, fill: '#ECFDF5', stroke: '#059669', strokeWidth: 1.5 }),
          el('polygon', { points: '120,189.5 123,196 120,202.5 117,196', fill: '#DC2626' }),
          el('circle', { cx: 120, cy: 196, r: 1.8, fill: '#0F172A' }),
        ];
      case 'acc_03': // Goggles Pendaki (Matterhorn)
        return [
          el('path', { d: 'M 78 96 L 86 98 M 162 96 L 154 98', fill: 'none', stroke: '#0F172A', strokeWidth: 5, strokeLinecap: 'round' }),
          el('rect', { x: 84, y: 88, width: 72, height: 25, rx: 11, fill: '#1E293B', stroke: INK, strokeWidth: 2.4 }),
          el('path', { d: 'M 89 93 Q 120 90 151 93 L 149 107 Q 134 110 124 104 Q 120 101 116 104 Q 106 110 91 107 Z', fill: '#38BDF8', stroke: '#0284C7', strokeWidth: 1.5 }),
          el('path', { d: 'M 94 96 L 108 105 M 131 95 L 144 104', fill: 'none', stroke: '#FEF08A', strokeWidth: 2.8, strokeLinecap: 'round', opacity: 0.78 }),
        ];
      case 'prop_07': // Termos Pendaki (Gunung Prau)
        return [
          el('path', { d: `M ${g.neckL - 2} 162 L 158 214`, fill: 'none', stroke: '#78350F', strokeWidth: 4.5, strokeLinecap: 'round' }),
          el('g', { transform: 'translate(148,184) rotate(14)' }, [
            el('rect', { x: 0, y: 10, width: 18, height: 34, rx: 6, fill: '#059669', stroke: INK, strokeWidth: 2.3 }),
            el('rect', { x: 2, y: 18, width: 14, height: 10, rx: 2, fill: '#FBBF24' }),
            el('rect', { x: 3, y: 2, width: 12, height: 9, rx: 3, fill: '#E2E8F0', stroke: INK, strokeWidth: 2 }),
            el('line', { x1: 4, y1: 14, x2: 14, y2: 14, stroke: '#A7F3D0', strokeWidth: 2 }),
          ]),
        ];
      case 'prop_04': // Trekking Poles — tali bahu depan (tongkat di back layer)
        return [
          el('path', { d: `M ${g.shL + 10} 168 L ${g.shR - 10} 214`, fill: 'none', stroke: '#475569', strokeWidth: 3.4, strokeLinecap: 'round' }),
          el('circle', { cx: 120, cy: 191, r: 4.5, fill: '#F59E0B', stroke: INK, strokeWidth: 1.8 }),
        ];
      case 'prop_01': // Tas Carrier Gunung — harness strap depan (ransel di back layer)
        return [
          el('path', { d: `M ${g.shL + 10} 165 C ${g.shL + 6} 188 ${g.shL + 8} 212 ${g.shL + 12} 238`, fill: 'none', stroke: '#065F46', strokeWidth: 7.5, strokeLinecap: 'round' }),
          el('path', { d: `M ${g.shR - 10} 165 C ${g.shR - 6} 188 ${g.shR - 8} 212 ${g.shR - 12} 238`, fill: 'none', stroke: '#065F46', strokeWidth: 7.5, strokeLinecap: 'round' }),
          el('line', { x1: g.shL + 10, y1: 196, x2: g.shR - 10, y2: 196, stroke: '#1E293B', strokeWidth: 4 }),
          el('rect', { x: 113, y: 191, width: 14, height: 10, rx: 3, fill: '#F59E0B', stroke: INK, strokeWidth: 1.8 }),
        ];
      case 'prop_03': // Bendera Puncak — strap selempang depan (tiang & bendera di back layer)
        return [
          el('path', { d: `M ${g.shR - 8} 164 L ${g.shL + 12} 226`, fill: 'none', stroke: '#B45309', strokeWidth: 4.2, strokeLinecap: 'round' }),
        ];
      default:
        return [];
    }
  }

  /* Lapisan belakang untuk aksesori punggung (Carrier, Trekking Poles, Bendera Puncak) */
  function buildAccessoryBackNodes(accId, g) {
    if (!accId) return [];
    switch (accId) {
      case 'prop_01': // Tas Carrier Gunung (Gunung Semeru)
        return [
          el('rect', { x: 52, y: 114, width: 136, height: 112, rx: 22, fill: '#047857', stroke: INK, strokeWidth: 2.8 }),
          el('rect', { x: 64, y: 100, width: 112, height: 22, rx: 10, fill: '#F59E0B', stroke: INK, strokeWidth: 2.5 }),
          el('line', { x1: 86, y1: 100, x2: 86, y2: 122, stroke: '#1E293B', strokeWidth: 3.5 }),
          el('line', { x1: 154, y1: 100, x2: 154, y2: 122, stroke: '#1E293B', strokeWidth: 3.5 }),
          el('rect', { x: 44, y: 150, width: 14, height: 42, rx: 6, fill: '#065F46', stroke: INK, strokeWidth: 2.2 }),
          el('rect', { x: 182, y: 150, width: 14, height: 42, rx: 6, fill: '#065F46', stroke: INK, strokeWidth: 2.2 }),
        ];
      case 'prop_04': // Trekking Poles (Gunung Gede)
        return [
          el('line', { x1: 56, y1: 72, x2: 186, y2: 230, stroke: '#CBD5E1', strokeWidth: 6, strokeLinecap: 'round' }),
          el('line', { x1: 56, y1: 72, x2: 186, y2: 230, stroke: INK, strokeWidth: 2, strokeLinecap: 'round' }),
          el('rect', { x: 46, y: 60, width: 14, height: 24, rx: 5, transform: 'rotate(-39 53 72)', fill: '#059669', stroke: INK, strokeWidth: 2.2 }),
          el('line', { x1: 184, y1: 72, x2: 54, y2: 230, stroke: '#CBD5E1', strokeWidth: 6, strokeLinecap: 'round' }),
          el('line', { x1: 184, y1: 72, x2: 54, y2: 230, stroke: INK, strokeWidth: 2, strokeLinecap: 'round' }),
          el('rect', { x: 180, y: 60, width: 14, height: 24, rx: 5, transform: 'rotate(39 187 72)', fill: '#F59E0B', stroke: INK, strokeWidth: 2.2 }),
        ];
      case 'prop_03': // Bendera Puncak (Annapurna I)
        return [
          el('line', { x1: 174, y1: 42, x2: 164, y2: 232, stroke: '#E2E8F0', strokeWidth: 6, strokeLinecap: 'round' }),
          el('line', { x1: 174, y1: 42, x2: 164, y2: 232, stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round' }),
          el('circle', { cx: 174, cy: 40, r: 5, fill: '#FBBF24', stroke: INK, strokeWidth: 2 }),
          el('path', { d: 'M 174 46 C 194 42 208 52 224 48 L 214 66 L 224 82 C 206 86 192 76 172 80 Z', fill: '#059669', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
          el('polygon', { points: '196,55 199,61 206,62 201,66 202,73 196,69 190,73 191,66 186,62 193,61', fill: '#FDE047', stroke: INK, strokeWidth: 1.2 }),
        ];
      default:
        return [];
    }
  }

  /* =================== 9. 10 KOSTUM SPESIAL EKSPEDISI (2-LAPIS · 240x240) =================== */
  function buildCostumeLayers(costumeId, g) {
    if (!costumeId) return { back: [], torso: [], front: [] };
    const tAttr = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

    // Lubang tudung kostum presisi memeluk dahi, pipi & dagu (x=82..158, y=70..150)
    const hoodRing = (outerFill, innerTrimFill, fluffy = false) => [
      fluffy
        ? el('path', {
            d: 'M 120 35 C 106 32 94 37 86 45 C 74 48 66 59 64 72 C 56 82 56 98 61 112 C 58 126 65 142 78 150 C 86 161 102 167 120 166 C 138 167 154 161 162 150 C 175 142 182 126 179 112 C 184 98 184 82 176 72 C 174 59 166 48 154 45 C 146 37 134 32 120 35 Z M 120 71 C 142 71 157 81 157 103 C 157 123 149 139 137 146 C 130 150 125 151 120 151 C 115 151 110 150 103 146 C 91 139 83 123 83 103 C 83 81 98 71 120 71 Z',
            fill: innerTrimFill || '#FDE68A',
            fillRule: 'evenodd',
            stroke: INK,
            strokeWidth: 2.6,
            strokeLinejoin: 'round',
          })
        : null,
      el('path', {
        d: 'M 120 42 C 80 42 63 66 65 108 C 67 138 79 158 98 164 L 142 164 C 161 158 173 138 175 108 C 177 66 160 42 120 42 Z M 120 71 C 142 71 157 81 157 103 C 157 123 149 139 137 146 C 130 150 125 151 120 151 C 115 151 110 150 103 146 C 91 139 83 123 83 103 C 83 81 98 71 120 71 Z',
        fill: outerFill,
        fillRule: 'evenodd',
        stroke: INK,
        strokeWidth: 2.7,
        strokeLinejoin: 'round',
      }),
      !fluffy && innerTrimFill
        ? el('path', {
            d: 'M 120 62 C 146 62 163 76 163 103 C 163 127 154 145 140 153 C 133 157 126 158 120 158 C 114 158 107 157 100 153 C 86 145 77 127 77 103 C 77 76 94 62 120 62 Z M 120 71 C 142 71 157 81 157 103 C 157 123 149 139 137 146 C 130 150 125 151 120 151 C 115 151 110 150 103 146 C 91 139 83 123 83 103 C 83 81 98 71 120 71 Z',
            fill: innerTrimFill,
            fillRule: 'evenodd',
            stroke: INK,
            strokeWidth: 2.2,
          })
        : null,
    ].filter(Boolean);

    switch (costumeId) {
      case 'parka_teal':
        return {
          back: [el('ellipse', { cx: 120, cy: 102, rx: 58, ry: 60, fill: '#0F766E', stroke: INK, strokeWidth: 2.7 })],
          torso: [
            el('path', { d: g.torsoPath, fill: '#0D9488', ...tAttr }),
            el('path', { d: `M ${g.shL} 184 L ${g.shR} 184 L ${g.shR + 4} 204 L ${g.shL - 4} 204 Z`, fill: '#F8FAFC', stroke: INK, strokeWidth: 2 }),
            el('line', { x1: 120, y1: 162, x2: 120, y2: 244, stroke: INK, strokeWidth: 2.8 }),
            el('circle', { cx: 142, cy: 194, r: 8, fill: '#FFFFFF', stroke: INK, strokeWidth: 1.8 }),
            el('path', { d: 'M 137 197 L 142 189 L 147 197 Z', fill: '#0F766E' }),
          ],
          front: [
            ...hoodRing('#0F766E', '#FDE68A', true),
            // Goggles bertengger di dahi tudung
            el('rect', { x: 93, y: 50, width: 54, height: 18, rx: 9, fill: '#334155', stroke: INK, strokeWidth: 2.4 }),
            el('rect', { x: 98, y: 54, width: 19, height: 10, rx: 5, fill: '#38BDF8' }),
            el('rect', { x: 123, y: 54, width: 19, height: 10, rx: 5, fill: '#38BDF8' }),
          ],
        };

      case 'parka_everest':
        return {
          back: [el('ellipse', { cx: 120, cy: 102, rx: 58, ry: 60, fill: '#991B1B', stroke: INK, strokeWidth: 2.7 })],
          torso: [
            el('path', { d: g.torsoPath, fill: '#DC2626', ...tAttr }),
            el('path', { d: `M ${g.shL} 184 L ${g.shR} 184 L ${g.shR + 4} 202 L ${g.shL - 4} 202 Z`, fill: '#F59E0B', stroke: INK, strokeWidth: 2 }),
            el('line', { x1: 120, y1: 162, x2: 120, y2: 244, stroke: INK, strokeWidth: 2.8 }),
            el('path', { d: 'M 135 196 L 142 187 L 149 196 Z', fill: '#FEF3C7', stroke: INK, strokeWidth: 1.5 }),
          ],
          front: [
            ...hoodRing('#B91C1C', '#FEF3C7', true),
            el('rect', { x: 93, y: 50, width: 54, height: 18, rx: 9, fill: '#1E293B', stroke: INK, strokeWidth: 2.4 }),
            el('rect', { x: 98, y: 54, width: 19, height: 10, rx: 5, fill: '#FBBF24' }),
            el('rect', { x: 123, y: 54, width: 19, height: 10, rx: 5, fill: '#FBBF24' }),
          ],
        };

      case 'onesie_eagle':
        return {
          back: [
            // Jambul Elang Jawa ikonik di atas tudung!
            el('path', { d: 'M 111 46 L 106 24 L 118 39 L 122 18 L 128 39 L 138 26 L 131 46 Z', fill: '#B45309', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
            el('ellipse', { cx: 120, cy: 102, rx: 55, ry: 58, fill: '#D97706', stroke: INK, strokeWidth: 2.7 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#B45309', ...tAttr }),
            el('ellipse', { cx: 120, cy: 214, rx: 32, ry: 34, fill: '#FDE68A', stroke: INK, strokeWidth: 2 }),
            el('line', { x1: 120, y1: 164, x2: 120, y2: 244, stroke: INK, strokeWidth: 2.2 }),
          ],
          front: [
            ...hoodRing('#F59E0B', null),
            // Paruh emas di puncak lubang tudung
            el('polygon', { points: '112,56 128,56 120,69', fill: '#FBBF24', stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' }),
            el('circle', { cx: 106, cy: 52, r: 3, fill: INK }),
            el('circle', { cx: 134, cy: 52, r: 3, fill: INK }),
          ],
        };

      case 'onesie_bear':
        return {
          back: [
            el('circle', { cx: 82, cy: 52, r: 14, fill: '#166534', stroke: INK, strokeWidth: 2.6 }),
            el('circle', { cx: 82, cy: 52, r: 7, fill: '#FDE68A' }),
            el('circle', { cx: 158, cy: 52, r: 14, fill: '#166534', stroke: INK, strokeWidth: 2.6 }),
            el('circle', { cx: 158, cy: 52, r: 7, fill: '#FDE68A' }),
            el('ellipse', { cx: 120, cy: 102, rx: 55, ry: 57, fill: '#15803D', stroke: INK, strokeWidth: 2.7 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#15803D', ...tAttr }),
            el('ellipse', { cx: 120, cy: 214, rx: 30, ry: 32, fill: '#FEF3C7', stroke: INK, strokeWidth: 2 }),
            // Syal bandana oranye
            el('polygon', { points: '92,162 148,162 120,190', fill: '#F97316', stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
          ],
          front: [
            ...hoodRing('#15803D', null),
            el('ellipse', { cx: 120, cy: 53, rx: 9, ry: 6, fill: '#FEF3C7', stroke: INK, strokeWidth: 1.8 }),
            el('ellipse', { cx: 120, cy: 51, rx: 4, ry: 2.8, fill: INK }),
          ],
        };

      case 'onesie_panda':
        return {
          back: [
            el('circle', { cx: 82, cy: 52, r: 14, fill: '#1E293B', stroke: INK, strokeWidth: 2.6 }),
            el('circle', { cx: 158, cy: 52, r: 14, fill: '#1E293B', stroke: INK, strokeWidth: 2.6 }),
            el('ellipse', { cx: 120, cy: 102, rx: 55, ry: 57, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.7 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#1E293B', ...tAttr }),
            el('ellipse', { cx: 120, cy: 214, rx: 31, ry: 34, fill: '#F8FAFC', stroke: INK, strokeWidth: 2 }),
            el('path', { d: 'M 94 162 Q 120 176 146 162 L 138 176 Q 120 184 102 176 Z', fill: '#10B981', stroke: INK, strokeWidth: 2.2 }),
          ],
          front: [
            ...hoodRing('#F8FAFC', null),
            el('ellipse', { cx: 104, cy: 53, rx: 7, ry: 5, fill: '#1E293B', transform: 'rotate(-16 104 53)' }),
            el('ellipse', { cx: 136, cy: 53, rx: 7, ry: 5, fill: '#1E293B', transform: 'rotate(16 136 53)' }),
            el('ellipse', { cx: 120, cy: 52, rx: 4, ry: 2.5, fill: '#1E293B' }),
          ],
        };

      case 'astronaut':
        return {
          back: [
            el('rect', { x: 64, y: 122, width: 112, height: 68, rx: 14, fill: '#CBD5E1', stroke: INK, strokeWidth: 2.6 }),
            el('circle', { cx: 120, cy: 102, r: 58, fill: '#F8FAFC', stroke: INK, strokeWidth: 2.8 }),
            el('circle', { cx: 120, cy: 103, r: 46, fill: '#1E293B', stroke: '#D97706', strokeWidth: 3 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#F8FAFC', ...tAttr }),
            el('path', { d: 'M 86 172 L 154 172 L 150 236 L 90 236 Z', fill: '#E2E8F0', stroke: INK, strokeWidth: 2 }),
            // Emblem grafik ekonomi emas di dada
            el('rect', { x: 126, y: 186, width: 22, height: 18, rx: 4, fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 2 }),
            el('path', { d: 'M 130 200 L 130 196 M 135 200 L 135 193 M 140 200 L 140 189 M 144 200 L 144 191', fill: 'none', stroke: '#059669', strokeWidth: 2.4, strokeLinecap: 'round' }),
            // Kerah cincin emas astronot
            el('rect', { x: 86, y: 155, width: 68, height: 12, rx: 6, fill: '#F59E0B', stroke: INK, strokeWidth: 2.4 }),
          ],
          front: [
            // Inner Astro Snoopy comm-cap di dahi & pelipis (rapi seperti astronot asli!)
            el('path', { d: 'M 81 96 C 81 66 96 58 120 58 C 144 58 159 66 159 96 C 154 80 140 73 120 73 C 100 73 86 80 81 96 Z', fill: '#334155', stroke: INK, strokeWidth: 2 }),
            // Kaca visor helm transparan + kilau lengkung
            el('circle', { cx: 120, cy: 103, r: 46, fill: 'rgba(186,230,253,0.16)', stroke: '#F59E0B', strokeWidth: 3.4 }),
            el('path', { d: 'M 88 84 C 94 70 108 63 124 64', fill: 'none', stroke: '#FFFFFF', strokeWidth: 4.5, strokeLinecap: 'round', opacity: 0.65 }),
          ],
        };

      case 'detective':
        return {
          back: [],
          torso: [
            el('path', { d: g.torsoPath, fill: '#B08968', ...tAttr }),
            // Cape bahu detektif klasik
            el('path', { d: `M ${g.neckL - 4} 162 L ${g.shL - 4} 196 Q 120 206 ${g.shR + 4} 196 L ${g.neckR + 4} 162 Z`, fill: '#C8A27A', stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' }),
            el('polygon', { points: `${g.neckL},161 120,188 ${g.neckR},161`, fill: '#FEF3C7', stroke: INK, strokeWidth: 2 }),
            el('polygon', { points: '117,170 123,170 125,188 120,192 115,188', fill: '#7C2D12', stroke: INK, strokeWidth: 1.6 }),
            // Pin kaca pembesar emas
            el('circle', { cx: 141, cy: 186, r: 5.5, fill: '#BAE6FD', stroke: '#B45309', strokeWidth: 2 }),
            el('line', { x1: 137, y1: 190, x2: 133, y2: 195, stroke: '#78350F', strokeWidth: 2.4, strokeLinecap: 'round' }),
          ],
          front: [
            // Topi Deerstalker
            el('path', { d: 'M 80 76 C 84 46 100 40 120 40 C 140 40 156 46 160 76 Z', fill: '#B08968', stroke: INK, strokeWidth: 2.5 }),
            el('path', { d: 'M 72 78 Q 120 67 168 78 Q 120 85 72 78 Z', fill: '#8C6239', stroke: INK, strokeWidth: 2.5 }),
            el('path', { d: 'M 112 42 L 120 35 L 128 42', fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' }),
          ],
        };

      case 'cyber':
        return {
          back: [],
          torso: [
            el('path', { d: g.torsoPath, fill: '#1E293B', ...tAttr }),
            // Kerah tinggi futuristik bercahaya cyan
            el('path', { d: `M ${g.neckL - 10} 152 L ${g.neckL - 6} 178 L ${g.neckR + 6} 178 L ${g.neckR + 10} 152 L ${g.neckR + 2} 166 L ${g.neckL - 2} 166 Z`, fill: '#0F172A', stroke: '#22D3EE', strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: `M ${g.chestL + 4} 184 L ${g.chestL + 4} 236 M ${g.chestR - 4} 184 L ${g.chestR - 4} 236`, fill: 'none', stroke: '#10B981', strokeWidth: 4, strokeLinecap: 'round' }),
            el('rect', { x: 112, y: 186, width: 16, height: 10, rx: 3, fill: '#22D3EE' }),
          ],
          front: [
            // Visor neon transparan di mata (y=94..114)
            el('path', { d: 'M 82 95 L 158 95 L 154 114 L 130 114 L 120 107 L 110 114 L 86 114 Z', fill: 'rgba(34,211,238,0.42)', stroke: '#06B6D4', strokeWidth: 2.8, strokeLinejoin: 'round' }),
            el('line', { x1: 92, y1: 101, x2: 114, y2: 101, stroke: '#FFFFFF', strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.78 }),
          ],
        };

      case 'wizard':
        return {
          back: [],
          torso: [
            el('path', { d: g.torsoPath, fill: '#065F46', ...tAttr }),
            // Jubah bintang emas & kerah penyihir
            el('path', { d: `M ${g.neckL - 10} 156 Q 120 176 ${g.neckR + 10} 156 L ${g.shR + 4} 198 Q 120 212 ${g.shL - 4} 198 Z`, fill: '#047857', stroke: '#F59E0B', strokeWidth: 2.4, strokeLinejoin: 'round' }),
            el('circle', { cx: 98, cy: 186, r: 2.5, fill: '#FDE047' }),
            el('circle', { cx: 142, cy: 186, r: 2.5, fill: '#FDE047' }),
            el('circle', { cx: 120, cy: 196, r: 3, fill: '#FDE047' }),
          ],
          front: [
            // Topi lancip penyihir berbintang
            el('path', { d: 'M 60 76 Q 120 62 180 76 Q 120 88 60 76 Z', fill: '#065F46', stroke: INK, strokeWidth: 2.5 }),
            el('path', { d: 'M 84 72 L 122 14 L 156 72 Z', fill: '#047857', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: 'M 88 66 Q 120 60 152 66 L 154 72 Q 120 66 86 72 Z', fill: '#F59E0B', stroke: INK, strokeWidth: 1.8 }),
            el('circle', { cx: 120, cy: 46, r: 3.5, fill: '#FDE047' }),
          ],
        };

      case 'champion_cloak':
        return {
          back: [],
          torso: [
            el('path', { d: g.torsoPath, fill: '#047857', ...tAttr }),
            // Pelindung bahu & dada emas sang juara
            el('path', { d: `M ${g.shL - 2} 186 C ${g.shL + 8} 166 ${g.neckL - 2} 160 ${g.neckL + 2} 174 L ${g.chestL + 6} 194 Z`, fill: '#F59E0B', stroke: INK, strokeWidth: 2.3 }),
            el('path', { d: `M ${g.shR + 2} 186 C ${g.shR - 8} 166 ${g.neckR + 2} 160 ${g.neckR - 2} 174 L ${g.chestR - 6} 194 Z`, fill: '#F59E0B', stroke: INK, strokeWidth: 2.3 }),
            el('polygon', { points: '120,174 134,194 120,218 106,194', fill: '#FBBF24', stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
            el('polygon', { points: '120,184 126,194 120,204 114,194', fill: '#10B981' }),
          ],
          front: [
            // Mahkota Juara Puncak emas + permata zamrud
            el('path', { d: 'M 86 72 L 84 44 L 103 56 L 120 34 L 137 56 L 156 44 L 154 72 Q 120 77 86 72 Z', fill: '#F59E0B', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' }),
            el('polygon', { points: '120,48 125,57 120,66 115,57', fill: '#10B981', stroke: INK, strokeWidth: 1.6 }),
          ],
        };

      /* === 6 HADIAH EKSPEDISI GUNUNG (KOSTUM SPESIAL) === */
      case 'costume_03': // Batik Hoodie Zamrud (Gunung Rinjani)
        return {
          back: [
            el('path', { d: 'M 72 158 C 72 134 90 124 120 124 C 150 124 168 134 168 158 Z', fill: '#065F46', stroke: INK, strokeWidth: 2.5 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#047857', ...tAttr }),
            // Aksen Batik Parang emas di dada & bahu
            el('path', { d: 'M 84 188 L 96 178 L 108 188 L 120 178 L 132 188 L 144 178 L 156 188', fill: 'none', stroke: '#FBBF24', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
            el('path', { d: 'M 88 206 L 100 196 L 112 206 L 124 196 L 136 206 L 148 196', fill: 'none', stroke: '#FDE68A', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
            el('path', { d: `M ${g.neckL - 6} 158 Q 120 176 ${g.neckR + 6} 158 L ${g.neckR + 8} 170 Q 120 186 ${g.neckL - 8} 170 Z`, fill: '#064E3B', stroke: INK, strokeWidth: 2.3 }),
            el('line', { x1: 111, y1: 175, x2: 109, y2: 204, stroke: '#FDE68A', strokeWidth: 2.4, strokeLinecap: 'round' }),
            el('line', { x1: 129, y1: 175, x2: 131, y2: 204, stroke: '#FDE68A', strokeWidth: 2.4, strokeLinecap: 'round' }),
          ],
          front: [],
        };

      case 'costume_02': // Hoodie Elang Jawa (Gunung Kerinci)
        return {
          back: [
            el('path', { d: 'M 64 102 C 64 56 88 40 120 40 C 152 40 176 56 176 102 C 176 144 156 168 120 168 C 84 168 64 144 64 102 Z', fill: '#92400E', stroke: INK, strokeWidth: 2.6 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#B45309', ...tAttr }),
            el('path', { d: 'M 96 172 Q 120 198 144 172 L 138 238 L 102 238 Z', fill: '#FEF3C7', stroke: INK, strokeWidth: 2.2 }),
            el('polygon', { points: '120,188 129,200 120,210 111,200', fill: '#059669', stroke: INK, strokeWidth: 1.8 }),
          ],
          front: [
            ...hoodRing('#92400E', '#FDE68A', false),
            // Jambul khas Elang Jawa (Spizaetus bartelsi)
            el('path', { d: 'M 106 42 L 114 20 L 122 38 L 132 18 L 136 42 Z', fill: '#F59E0B', stroke: INK, strokeWidth: 2.3, strokeLinejoin: 'round' }),
            el('polygon', { points: '120,50 127,61 113,61', fill: '#FBBF24', stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }),
          ],
        };

      case 'costume_01': // Parka Salju Teal (Mount Elbrus)
        return {
          back: [
            el('path', { d: 'M 60 104 C 60 54 84 36 120 36 C 156 36 180 54 180 104 C 180 148 158 170 120 170 C 82 170 60 148 60 104 Z', fill: '#0F766E', stroke: INK, strokeWidth: 2.6 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#0D9488', ...tAttr }),
            el('path', { d: `M ${g.shL + 4} 192 Q 120 202 ${g.shR - 4} 192`, fill: 'none', stroke: '#0F766E', strokeWidth: 3 }),
            el('path', { d: `M ${g.shL} 214 Q 120 224 ${g.shR} 214`, fill: 'none', stroke: '#0F766E', strokeWidth: 3 }),
            el('line', { x1: 120, y1: 164, x2: 120, y2: 244, stroke: '#CCFBF1', strokeWidth: 3 }),
            el('rect', { x: 132, y: 178, width: 16, height: 10, rx: 3, fill: '#FBBF24', stroke: INK, strokeWidth: 1.6 }),
          ],
          front: [
            ...hoodRing('#0F766E', '#F8FAFC', true),
          ],
        };

      case 'costume_07': // Parka Salju Merah (Aconcagua)
        return {
          back: [
            el('path', { d: 'M 60 104 C 60 54 84 36 120 36 C 156 36 180 54 180 104 C 180 148 158 170 120 170 C 82 170 60 148 60 104 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 2.6 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#DC2626', ...tAttr }),
            el('path', { d: `M ${g.shL + 4} 192 Q 120 202 ${g.shR - 4} 192`, fill: 'none', stroke: '#991B1B', strokeWidth: 3.2 }),
            el('path', { d: `M ${g.shL} 214 Q 120 224 ${g.shR} 214`, fill: 'none', stroke: '#991B1B', strokeWidth: 3.2 }),
            el('line', { x1: 120, y1: 164, x2: 120, y2: 244, stroke: '#1E293B', strokeWidth: 3 }),
            el('circle', { cx: 140, cy: 184, r: 6.5, fill: '#FBBF24', stroke: INK, strokeWidth: 1.8 }),
          ],
          front: [
            ...hoodRing('#B91C1C', '#FFFFFF', true),
          ],
        };

      case 'costume_06': // Ksatria Mahkota Zamrud (K2)
        return {
          back: [
            el('path', { d: 'M 62 170 L 48 242 L 192 242 L 178 170 Z', fill: '#065F46', stroke: INK, strokeWidth: 2.4 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#475569', ...tAttr }),
            el('path', { d: `M ${g.shL - 4} 190 C ${g.shL + 8} 164 ${g.neckL - 4} 158 ${g.neckL + 4} 174 L ${g.chestL + 10} 198 Z`, fill: '#10B981', stroke: INK, strokeWidth: 2.4 }),
            el('path', { d: `M ${g.shR + 4} 190 C ${g.shR - 8} 164 ${g.neckR + 4} 158 ${g.neckR - 4} 174 L ${g.chestR - 10} 198 Z`, fill: '#10B981', stroke: INK, strokeWidth: 2.4 }),
            el('polygon', { points: '120,174 136,196 120,222 104,196', fill: '#047857', stroke: '#FBBF24', strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('polygon', { points: '120,185 127,196 120,207 113,196', fill: '#6EE7B7', stroke: INK, strokeWidth: 1.5 }),
          ],
          front: [
            el('path', { d: 'M 83 73 L 80 42 L 101 56 L 120 30 L 139 56 L 160 42 L 157 73 Q 120 79 83 73 Z', fill: '#10B981', stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' }),
            el('path', { d: 'M 85 70 Q 120 75 155 70', fill: 'none', stroke: '#FBBF24', strokeWidth: 3.2 }),
            el('polygon', { points: '120,45 126,56 120,66 114,56', fill: '#FEF08A', stroke: INK, strokeWidth: 1.6 }),
          ],
        };

      case 'costume_04': // Astronot Puncak (Olympus Mons Mars)
        return {
          back: [
            el('circle', { cx: 120, cy: 102, r: 58, fill: '#E2E8F0', stroke: INK, strokeWidth: 2.8 }),
            el('line', { x1: 162, y1: 60, x2: 176, y2: 34, stroke: '#94A3B8', strokeWidth: 3.4, strokeLinecap: 'round' }),
            el('circle', { cx: 176, cy: 32, r: 4.5, fill: '#EF4444', stroke: INK, strokeWidth: 1.8 }),
          ],
          torso: [
            el('path', { d: g.torsoPath, fill: '#F8FAFC', ...tAttr }),
            el('path', { d: `M ${g.neckL - 10} 158 Q 120 172 ${g.neckR + 10} 158 L ${g.neckR + 14} 168 Q 120 182 ${g.neckL - 14} 168 Z`, fill: '#EF4444', stroke: INK, strokeWidth: 2.3 }),
            el('rect', { x: 96, y: 184, width: 48, height: 32, rx: 7, fill: '#CBD5E1', stroke: INK, strokeWidth: 2.3 }),
            el('circle', { cx: 108, cy: 196, r: 4, fill: '#10B981', stroke: INK, strokeWidth: 1.4 }),
            el('circle', { cx: 120, cy: 196, r: 4, fill: '#F59E0B', stroke: INK, strokeWidth: 1.4 }),
            el('rect', { x: 128, y: 192, width: 10, height: 14, rx: 2, fill: '#0EA5E9', stroke: INK, strokeWidth: 1.4 }),
          ],
          front: [
            el('circle', { cx: 120, cy: 102, r: 55, fill: 'rgba(186,230,253,0.18)', stroke: '#CBD5E1', strokeWidth: 5 }),
            el('circle', { cx: 120, cy: 102, r: 57, fill: 'none', stroke: INK, strokeWidth: 2.4 }),
            el('path', { d: 'M 86 68 Q 98 56 116 54', fill: 'none', stroke: '#FFFFFF', strokeWidth: 4.5, strokeLinecap: 'round', opacity: 0.78 }),
          ],
        };

      default:
        return { back: [], torso: [], front: [] };
    }
  }

  /* ==========================================================================
     PEMBANGUN LAYER DECLARATIVE UTAMA (Identik 100% Web & React Native!)
     ========================================================================== */
  function buildAvatarVectorLayers(rawConfig) {
    const cfg = normalizeVectorConfig(rawConfig);
    const skin = SKIN_MAP[cfg.skinTone] || SKIN_TONES[4];
    const g = getBodyGeom(cfg.gender);

    const hasCostume = Boolean(cfg.costume);
    const hideHairByCostume = hasCostume && COSTUME_HIDE_HAIR.has(cfg.costume);
    const hideHwByCostume = hasCostume && COSTUME_HIDE_HW.has(cfg.costume);
    const showHeadwear = Boolean(cfg.headwear) && !hideHwByCostume;
    const hideHairByHijab = showHeadwear && HIJAB_SET.has(cfg.headwear);
    const showHair = Boolean(cfg.hair) && !hideHairByHijab && !hideHairByCostume;
    const isNeckAcc = Boolean(cfg.accessory) && NECK_ACC_SET.has(cfg.accessory);
    const isFaceAcc = Boolean(cfg.accessory) && !isNeckAcc;

    const hairLayers = showHair ? buildHairLayers(cfg.hair, cfg.hairColor, cfg.outfitColor) : { back: [], front: [] };
    const hwLayers = showHeadwear ? buildHeadwearLayers(cfg.headwear, cfg.headwearColor, g) : { back: [], front: [] };
    const costumeLayers = hasCostume ? buildCostumeLayers(cfg.costume, g) : { back: [], torso: [], front: [] };

    const torsoNodes = hasCostume
      ? costumeLayers.torso
      : buildOutfitNodes(cfg.outfit, cfg.outfitColor, g, skin);

    const neckAccNodes = isNeckAcc ? buildAccessoryNodes(cfg.accessory, g, skin) : [];
    const faceAccNodes = isFaceAcc ? buildAccessoryNodes(cfg.accessory, g, skin) : [];
    const backAccNodes = cfg.accessory && BACK_PROP_ACC_SET.has(cfg.accessory)
      ? buildAccessoryBackNodes(cfg.accessory, g)
      : [];

    return {
      config: cfg,
      canBlink: !CLOSED_EYES_SET.has(cfg.eyes),
      // Urutan kedalaman 2-lapis sempurna:
      // 1. Back layers (di BELAKANG leher, bahu & telinga)
      headBack: [...backAccNodes, ...costumeLayers.back, ...hairLayers.back, ...hwLayers.back],
      // 2. Body group (torso pakaian/kostum + leher + aksesori leher)
      body: [...torsoNodes, ...buildNeckNodes(skin, g), ...neckAccNodes],
      // 3. Head front group (telinga + kepala + mata + blink + alis + mulut + rambut depan + aksesori wajah + hijab/topi depan + tudung/helm depan)
      headBase: buildHeadNodes(skin, g),
      eyes: buildEyesNodes(cfg),
      blinkLids: buildBlinkEyelids(skin),
      brows: buildBrowsNodes(cfg),
      mouth: buildMouthNodes(cfg.mouth, skin),
      headFront: [...hairLayers.front, ...faceAccNodes, ...hwLayers.front, ...costumeLayers.front],
    };
  }

  /* ==========================================================================
     SERIALIZER HTML SVG (Web) — Mendukung Avatar Penuh & Thumbnail Picker!
     ========================================================================== */
  const ATTR_MAP = {
    strokeWidth: 'stroke-width',
    strokeLinecap: 'stroke-linecap',
    strokeLinejoin: 'stroke-linejoin',
    fillRule: 'fill-rule',
  };

  function nodeToSvgHtml(node) {
    if (!node) return '';
    const attrs = Object.entries(node.attrs || {})
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${ATTR_MAP[k] || k}="${String(v).replace(/"/g, '&quot;')}"`)
      .join(' ');
    if (node.children && node.children.length) {
      return `<${node.tag} ${attrs}>${node.children.map(nodeToSvgHtml).join('')}</${node.tag}>`;
    }
    return `<${node.tag} ${attrs} />`;
  }

  function renderAvatarVectorSvgHtml(rawConfig, opts = {}) {
    const layers = buildAvatarVectorLayers(rawConfig);
    const animate = opts.animated !== false;
    const viewBox = opts.viewBox || '0 0 240 240';
    const cls = opts.className ? ` ${opts.className}` : '';

    return `<svg viewBox="${viewBox}" class="eko-av3-svg${cls}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar Karakter EkoPuncak">
      <g class="eko-av3-body">
        <g class="eko-av3-head-back">${layers.headBack.map(nodeToSvgHtml).join('')}</g>
        <g class="eko-av3-torso">${layers.body.map(nodeToSvgHtml).join('')}</g>
        <g class="eko-av3-head">
          ${layers.headBase.map(nodeToSvgHtml).join('')}
          <g class="eko-av3-eyes">${layers.eyes.map(nodeToSvgHtml).join('')}</g>
          ${animate && layers.canBlink ? `<g class="eko-av3-blink">${layers.blinkLids.map(nodeToSvgHtml).join('')}</g>` : ''}
          ${layers.brows.map(nodeToSvgHtml).join('')}
          ${layers.mouth.map(nodeToSvgHtml).join('')}
          ${layers.headFront.map(nodeToSvgHtml).join('')}
        </g>
      </g>
    </svg>`;
  }

  /**
   * Render thumbnail SVG mini untuk tombol pemilih kategori di Studio Avatar
   * (otomatis mengikuti skinTone, hairColor, eyeColor, gender & warna aksen draft user!)
   */
  function renderItemPreviewSvgHtml(category, itemId, draftBuilder) {
    const b = normalizeVectorConfig(draftBuilder);
    let previewCfg = { ...b, bg: '', frame: '', pet: '' };
    let vb = '0 0 240 240';

    if (category === 'eyes') {
      previewCfg = { ...previewCfg, eyes: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '78 78 84 48';
    } else if (category === 'brows') {
      previewCfg = { ...previewCfg, brows: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '78 74 84 42';
    } else if (category === 'mouth') {
      previewCfg = { ...previewCfg, mouth: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '88 108 64 40';
    } else if (category === 'hair') {
      previewCfg = { ...previewCfg, hair: itemId, costume: '', headwear: '', accessory: '' };
      vb = '38 20 164 172';
    } else if (category === 'headwear') {
      previewCfg = { ...previewCfg, headwear: itemId, costume: '', accessory: '' };
      vb = '46 22 148 156';
    } else if (category === 'outfit') {
      previewCfg = { ...previewCfg, outfit: itemId, costume: '', headwear: '', accessory: '' };
      vb = '38 142 164 102';
    } else if (category === 'accessory') {
      previewCfg = { ...previewCfg, accessory: itemId, costume: '', headwear: '' };
      vb = WIDE_THUMB_ACC_SET.has(itemId)
        ? '24 44 196 190'
        : NECK_ACC_SET.has(itemId)
          ? '68 146 104 86'
          : '66 76 108 82';
    } else if (category === 'costume') {
      previewCfg = { ...previewCfg, costume: itemId, accessory: '' };
      vb = '36 16 168 214';
    }
    return renderAvatarVectorSvgHtml(previewCfg, { animated: false, viewBox: vb, className: 'eko-av3-thumb-svg' });
  }

  function resolveBgCss(bgId) {
    const grad = BG_SOLID_GRADIENTS.find((g) => g.id === bgId);
    if (grad) return grad.css;
    if (isValidHex(bgId)) return bgId;
    return '#E2E8F0';
  }

  function resolveBgColors(bgId) {
    const grad = BG_SOLID_GRADIENTS.find((g) => g.id === bgId);
    if (grad) return grad.colors;
    if (isValidHex(bgId)) return [bgId, bgId];
    return ['#E2E8F0', '#E2E8F0'];
  }

  window.EK.avatarVector = Object.freeze({
    ENGINE: 'vector_v3',
    INK,
    SKIN_TONES,
    EYE_COLORS,
    HAIR_COLORS,
    ACCENT_COLORS,
    EYES_STYLES,
    BROW_STYLES,
    MOUTH_STYLES,
    HAIR_STYLES,
    HEADWEAR_STYLES,
    OUTFIT_STYLES,
    ACCESSORY_STYLES,
    COSTUME_STYLES,
    BG_SOLID_GRADIENTS,
    PNG_BACKGROUNDS,
    PNG_FRAMES,
    PNG_PETS,
    HIJAB_SET,
    COSTUME_HIDE_HAIR,
    COSTUME_HIDE_HW,
    NECK_ACC_SET,
    BACK_PROP_ACC_SET,
    WIDE_THUMB_ACC_SET,
    MOUNTAIN_REWARD_MAP,
    CLOSED_EYES_SET,
    PNG_BG_SET,
    PNG_FRAME_SET,
    PNG_PET_SET,
    isValidHex,
    defaultVectorConfig,
    normalizeVectorConfig,
    randomizeVectorConfig,
    buildAvatarVectorLayers,
    renderAvatarVectorSvgHtml,
    renderItemPreviewSvgHtml,
    resolveBgCss,
    resolveBgColors,
  });
})();

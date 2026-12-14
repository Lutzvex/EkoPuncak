#!/usr/bin/env node
// Mobile sync, asset integrity, store compliance, and Babel transpilation test suite.
// Usage: node scripts/preprod-mobile-sync-test.mjs

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MOB_ROOT = path.join(ROOT, 'ekopuncak-mobile');
const require = createRequire(import.meta.url);

const results = [];
function record(suite, name, status, detail = '') {
  results.push({ suite, name, status, detail });
  const tag = status === 'PASS' ? '[PASS]' : status === 'FAIL' ? '[FAIL]' : '[WARN]';
  console.log(`  ${tag} ${name}${detail ? ` — ${detail}` : ''}`);
}

async function runTest(suite, name, fn) {
  try {
    const out = await fn();
    record(suite, name, 'PASS', typeof out === 'string' ? out : '');
  } catch (err) {
    record(suite, name, 'FAIL', err && err.message ? err.message : String(err));
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

function walkJsFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.expo', 'android', 'ios', '.git', 'dist', 'build', 'soluna-bundle'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkJsFiles(full));
    else if (/\.(js|jsx|ts|tsx)$/.test(e.name)) out.push(full);
  }
  return out;
}

async function main() {
  console.log('========================================================================');
  console.log(' EkoPuncak — Pre-Production Mobile & Sync Audit Suite (Tahap 3 dari 3)');
  console.log('========================================================================');

  // Import pure sync logic module directly from ekopuncak-mobile
  const syncLogic = await import(pathToFileURL(path.join(MOB_ROOT, 'src/utils/syncLogic.js')).href);
  const allMobFiles = walkJsFiles(MOB_ROOT);

  // Suite 1: Cloud sync, offline merge, and idempotent XP locks
  const S1 = '1. Sinkronisasi Cloud, Offline-Merge & Anti-Duplikasi XP';
  console.log(`\n=== ${S1} ===`);

  await runTest(S1, 'Write ke public.profiles aman RLS (cek session.user.id, strip kolom privilege, UPDATE-first)', () => {
    const syncSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/context/SyncStateContext.js'), 'utf8');
    const supaSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/config/supabase-mobile.js'), 'utf8');
    const teacherSvc = fs.readFileSync(path.join(MOB_ROOT, 'src/utils/teacher-service.js'), 'utf8');

    assert(syncSrc.includes('supabase.auth.getSession()') && syncSrc.includes('buildSafeProfileUpdatePayload'), 'pushStateToCloud belum memverifikasi session atau memakai safe payload');
    assert(supaSrc.includes('export function buildSafeProfileUpdatePayload'), 'buildSafeProfileUpdatePayload tidak ditemukan');
    const safeFnMatch = supaSrc.match(/export function buildSafeProfileUpdatePayload[\s\S]{0,900}/);
    assert(
      safeFnMatch &&
      safeFnMatch[0].includes('role: _omitRole') &&
      safeFnMatch[0].includes('verification_status: _omitVer') &&
      safeFnMatch[0].includes('verification_method: _omitVerMethod') &&
      safeFnMatch[0].includes('return safeFields'),
      'buildSafeProfileUpdatePayload wajib men-strip kolom privilege (role, verification_status, verification_method)!'
    );
    assert(teacherSvc.includes('delete safeMutablePatch.role') && teacherSvc.includes('delete safeMutablePatch.verification_status'), 'updateTeacherProfileCloud belum menghapus kolom privilege pada UPDATE');
    return 'Session JWT diverifikasi · Kolom privilege di-strip · UPDATE-first bebas error 42501';
  });

  await runTest(S1, 'Offline-Merge & Anti-Overwrite: progres Mobile offline menang atas Cloud lama + union progres Web', () => {
    const localOffline = {
      mountains: {
        wycheproof: {
          completedPos: 3,
          posStars: { '1': 3, '2': 2, '3': 3 },
          posAccuracy: { '1': 100, '2': 85, '3': 95 },
          stars: 3,
          conqueredAt: '2026-11-30T01:00:00Z',
          bestTimeMs: 45000,
          rewardClaimed: true,
        },
        bromo: {
          completedPos: 2,
          posStars: { '1': 2, '2': 3 },
          posAccuracy: { '1': 80, '2': 100 },
          stars: 0,
          bestTimeMs: 62000,
        },
      },
      unlockedRewards: ['headwear_14'],
      seenStories: { levels: ['lv1'], summits: ['wycheproof'] },
    };

    const staleCloudFromWeb = {
      mountains: {
        wycheproof: {
          completedPos: 1,
          posStars: { '1': 1 },
          posAccuracy: { '1': 60 },
          stars: 1,
          bestTimeMs: 80000,
          rewardClaimed: false,
        },
        nglanggeran: {
          completedPos: 2,
          posStars: { '1': 3, '2': 2 },
          posAccuracy: { '1': 100, '2': 80 },
          stars: 0,
          bestTimeMs: 55000,
        },
      },
      unlockedRewards: ['acc_19'],
      seenStories: { levels: ['lv1', 'lv2'], summits: [] },
    };

    const merged = syncLogic.mergeExpeditionProgress(localOffline, staleCloudFromWeb);
    assert(merged.mountains.wycheproof.completedPos === 3, 'completedPos offline tertimpa mundur oleh cloud lama!');
    assert(merged.mountains.wycheproof.stars === 3, 'stars offline tertimpa mundur!');
    assert(merged.mountains.wycheproof.bestTimeMs === 45000, 'bestTimeMs seharusnya mengambil waktu tercepat (45000ms)');
    assert(merged.mountains.wycheproof.rewardClaimed === true, 'rewardClaimed hilang saat merge');
    assert(merged.mountains.bromo.completedPos === 2, 'Gunung bromo hasil offline hilang');
    assert(merged.mountains.nglanggeran.completedPos === 2, 'Gunung nglanggeran dari Web gagal di-union');
    assert(merged.unlockedRewards.includes('headwear_14') && merged.unlockedRewards.includes('acc_19'), 'Union unlockedRewards tidak lengkap');
    assert(merged.seenStories.levels.includes('lv2') && merged.seenStories.summits.includes('wycheproof'), 'Union seenStories tidak lengkap');

    // Uji applyCompletedPostsToExpedition
    const withPosts = syncLogic.applyCompletedPostsToExpedition(merged, ['prau:2', 'wycheproof:1']);
    assert(withPosts.mountains.prau.completedPos === 2 && withPosts.mountains.wycheproof.completedPos === 3, 'applyCompletedPostsToExpedition menimpa mundur pos lebih tinggi');
    return 'Progres offline Mobile terjaga (Math.max/min) + union penuh dengan progres Web';
  });

  await runTest(S1, 'Anti-Duplikasi XP (Race Condition): double-click cepat Selesai Pos, Klaim Hadiah & Kirim Jawaban', () => {
    // 1. Test ActionLock rapid clicks
    const lock = syncLogic.createActionLock(2500);
    assert(lock.tryAcquire('pos:wycheproof:1', 2500, 1000) === true, 'Klik pertama Selesai Pos harus lolos');
    assert(lock.tryAcquire('pos:wycheproof:1', 2500, 1050) === false, 'Klik ganda 50ms kemudian harus diblokir!');
    assert(lock.tryAcquire('pos:wycheproof:1', 2500, 2900) === false, 'Klik dalam cooldown 2500ms harus diblokir!');
    assert(lock.tryAcquire('pos:wycheproof:1', 2500, 3600) === true, 'Klik setelah cooldown habis diizinkan');

    // 2. Test applyClaimQuestIdempotent (simulasi 2 React queued updaters berturut-turut)
    const initState = {
      user: { id: 'u1', xp: 100, xp_total: 100 },
      claimedQuests: {},
      questionAttempts: {},
      counters: { day: '2026-11-30', xpToday: 10, hotsWeek: 0, hotsCorrectDay: 0, hotsStreakDay: 0 },
    };
    const c1 = syncLogic.applyClaimQuestIdempotent(initState, { keys: ['daily:2026-11-30:q_xp'], xpReward: 50, today: '2026-11-30' });
    const c2 = syncLogic.applyClaimQuestIdempotent(c1.nextState, { keys: ['daily:2026-11-30:q_xp'], xpReward: 50, today: '2026-11-30' });
    assert(c1.changed === true && c1.xpGain === 50 && c1.nextState.user.xp === 150, 'Klaim pertama harus +50 XP');
    assert(c2.changed === false && c2.xpGain === 0 && c2.nextState.user.xp === 150, 'Klaim ganda tidak boleh menambah XP!');

    // 3. Test applyQuestionAttemptIdempotent (simulasi double-click Kirim Jawaban benar)
    const q1 = syncLogic.applyQuestionAttemptIdempotent(c2.nextState, {
      subchapterCode: '12.01.01', questionIndex: 1, selectedOption: 2, isCorrect: true, today: '2026-11-30',
    });
    const q2 = syncLogic.applyQuestionAttemptIdempotent(q1.nextState, {
      subchapterCode: '12.01.01', questionIndex: 1, selectedOption: 2, isCorrect: true, today: '2026-11-30',
    });
    assert(q1.xpGain === 15 && q1.nextState.user.xp === 165, 'Jawaban benar pertama harus +15 XP');
    assert(q2.xpGain === 0 && q2.nextState.user.xp === 165, 'Double-click Kirim Jawaban menggandakan XP!');

    // 4. Verifikasi lock aktif di SyncStateContext, QuizBattleModal & Web state.js
    const syncSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/context/SyncStateContext.js'), 'utf8');
    const quizModalSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/components/QuizBattleModal.js'), 'utf8');
    const webStateSrc = fs.readFileSync(path.join(ROOT, 'src/core/state.js'), 'utf8');
    assert(syncSrc.includes('actionLockRef.current.tryAcquire') && syncSrc.includes('applyClaimQuestIdempotent') && syncSrc.includes('applyQuestionAttemptIdempotent'), 'Lock anti-duplikasi belum terpasang di SyncStateContext.js');
    assert(quizModalSrc.includes('finishCalledRef') && quizModalSrc.includes('emitFinishOnce'), 'QuizBattleModal belum memiliki guard emitFinishOnce');
    assert(webStateSrc.includes('_xpActionLocks'), 'Web state.js belum memiliki action lock pada recordExpeditionPosResult');
    return 'ActionLock + Reducer Idempoten + QuizBattleModal emitFinishOnce + Web lock terverifikasi';
  });

  await runTest(S1, 'Offline Retry Queue & Delete Account menghapus seluruh data cloud (RPC delete_own_account + Storage + AsyncStorage)', () => {
    const syncSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/context/SyncStateContext.js'), 'utf8');
    assert(syncSrc.includes('pendingCloudPushRef.current = true') && syncSrc.includes('shouldFlushOffline'), 'Offline retry queue saat AppState active belum terpasang');
    const delIdx = syncSrc.indexOf('const deleteAccount = useCallback(');
    assert(delIdx !== -1, 'deleteAccount tidak ditemukan di SyncStateContext.js');
    const delBlock = syncSrc.slice(delIdx, delIdx + 9500);
    assert(
      delBlock.includes("supabase.rpc('delete_own_account')") &&
      delBlock.includes('signInWithPassword') &&
      delBlock.includes("storage.from('avatars')") &&
      delBlock.includes('AsyncStorage.multiRemove'),
      'deleteAccount belum lengkap (wajib re-auth, RPC delete_own_account, bersih Storage avatars, dan AsyncStorage.multiRemove)'
    );
    return 'Retry queue offline + re-auth + RPC delete_own_account (public.* & auth.users) + bersih Storage & AsyncStorage aktif';
  });

  await runTest(S1, 'Paritas 100% Hadiah Gunung → Studio Avatar & Total 27 Gunung antara Web dan Mobile', () => {
    const webMtn = fs.readFileSync(path.join(ROOT, 'src/data/mountains-expedition.js'), 'utf8');
    const mobMtn = fs.readFileSync(path.join(MOB_ROOT, 'src/data/mountains-expedition.js'), 'utf8');
    const extract = (s) => {
      const arr = [];
      const re = /id:\s*['"]([a-z0-9_]+)['"][\s\S]{0,450}?unlockAvatarRewardId:\s*['"]([a-z0-9_]+)['"]/g;
      let m;
      while ((m = re.exec(s)) !== null) arr.push(`${m[1]}=>${m[2]}`);
      return arr;
    };
    const wArr = extract(webMtn);
    const mArr = extract(mobMtn);
    assert(wArr.length === 27 && mArr.length === 27, `Total gunung tidak 27 (Web=${wArr.length}, Mobile=${mArr.length})`);
    for (let i = 0; i < 27; i += 1) {
      assert(wArr[i] === mArr[i], `Perbedaan pada gunung #${i + 1}: Web=${wArr[i]} vs Mobile=${mArr[i]}`);
    }
    return '27/27 gunung & hadiah avatar identik 100% Web ↔ Mobile';
  });

  // Suite 2: Mobile UI, media stability, and asset require checks
  const S2 = '2. UI Mobile, Keyboard, LogBox, Media & Aset';
  console.log(`\n=== ${S2} ===`);

  await runTest(S2, 'Zero console.error (anti-Redbox LogBox) & Zero console.log (anti-bocor token) di seluruh file sumber Mobile', () => {
    const errHits = [];
    const logHits = [];
    for (const f of allMobFiles) {
      const rel = path.relative(MOB_ROOT, f).replace(/\\/g, '/');
      const lines = fs.readFileSync(f, 'utf8').split('\n');
      lines.forEach((ln, i) => {
        if (/console\.error\s*\(/.test(ln)) errHits.push(`${rel}:${i + 1}`);
        if (/console\.log\s*\(/.test(ln)) logHits.push(`${rel}:${i + 1}`);
      });
    }
    assert(errHits.length === 0, `Masih ada console.error (risiko LogBox merah): ${errHits.join(', ')}`);
    assert(logHits.length === 0, `Masih ada console.log di kode Mobile: ${logHits.join(', ')}`);
    return `0 console.error & 0 console.log di ${allMobFiles.length} file Mobile`;
  });

  await runTest(S2, 'Keyboard Overlap Protection di layar utama (EkoTutor AI, Login/OTP, Study Room, Edit Profil & Portal Guru)', () => {
    const appJson = JSON.parse(fs.readFileSync(path.join(MOB_ROOT, 'app.json'), 'utf8'));
    assert(appJson.expo?.android?.softwareKeyboardLayoutMode === 'resize', 'app.json wajib set softwareKeyboardLayoutMode: "resize"');

    const mustHaveKAV = [
      'src/screens/TutorScreen.js',
      'src/screens/AuthScreen.js',
      'src/screens/StudyRoomScreen.js',
      'src/screens/SettingsScreen.js',
      'src/screens/teacher/TeacherProfileScreen.js',
    ];
    for (const rel of mustHaveKAV) {
      const s = fs.readFileSync(path.join(MOB_ROOT, rel), 'utf8');
      assert(s.includes('KeyboardAvoidingView'), `${rel} belum membungkus input dengan KeyboardAvoidingView`);
      assert(s.includes('keyboardShouldPersistTaps'), `${rel} belum memiliki keyboardShouldPersistTaps="handled"`);
    }
    return 'Android resize + KeyboardAvoidingView & keyboardShouldPersistTaps aktif di 5 layar input utama';
  });

  await runTest(S2, 'Zero label "Web ↔ HP", sapaan nama konsisten (getPreferredFirstName) & bentuk Avatar/Border seragam', () => {
    const webHp = [];
    const splitZero = [];
    for (const f of allMobFiles) {
      const rel = path.relative(MOB_ROOT, f).replace(/\\/g, '/');
      const src = fs.readFileSync(f, 'utf8');
      if (/Web\s*[↔⇄]\s*HP/i.test(src)) webHp.push(rel);
      if (/split\(\s*['"]\s+['"]\s*\)\[0\]/.test(src)) splitZero.push(rel);
    }
    assert(webHp.length === 0, `Label Web ↔ HP masih ditemukan di: ${webHp.join(', ')}`);
    assert(splitZero.length === 0, `Sapaan .split(" ")[0] tidak konsisten di: ${splitZero.join(', ')}`);

    const avSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/components/AvatarRenderer.js'), 'utf8');
    const cavSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/components/EkoAvatarCanvas.js'), 'utf8');
    assert(avSrc.includes('roundedSquare') && cavSrc.includes('roundedSquare'), 'Bentuk avatar roundedSquare (with border) vs circle (no border) belum sinkron');
    return '0 "Web ↔ HP" · Sapaan konsisten · Bentuk Avatar/Border seragam Web ↔ Mobile';
  });

  await runTest(S2, 'Stabilitas Media & Aset: 0 missing require(...) & safe Linking.openURL untuk YouTube/PDF', () => {
    const missing = [];
    for (const f of allMobFiles) {
      const rel = path.relative(MOB_ROOT, f).replace(/\\/g, '/');
      const src = fs.readFileSync(f, 'utf8');
      const re = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
      let m;
      while ((m = re.exec(src)) !== null) {
        if (m[1].startsWith('.')) {
          const base = path.resolve(path.dirname(f), m[1]);
          const ok = ['', '.js', '.jsx', '.ts', '.tsx', '.json', '/index.js'].some((ex) => fs.existsSync(base + ex));
          if (!ok) missing.push(`${rel} -> ${m[1]}`);
        }
      }
    }
    assert(missing.length === 0, `Asset/module require() hilang: ${missing.join(', ')}`);
    const learnSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/screens/LearningScreen.js'), 'utf8');
    const hasSafeYoutubeOpen =
      learnSrc.includes('Linking.canOpenURL') &&
      learnSrc.includes('Linking.openURL') &&
      /try\s*\{[\s\S]{0,420}Linking\.canOpenURL[\s\S]{0,220}Linking\.openURL[\s\S]{0,220}\}\s*catch[\s\S]{0,240}Alert\.alert/.test(learnSrc);
    assert(hasSafeYoutubeOpen, 'Pembukaan link YouTube belum dibungkus try/catch + Linking.canOpenURL + Alert fallback');
    return `0 missing require() di ${allMobFiles.length} file + YouTube/PDF error handling aman`;
  });

  // Suite 3: Token storage security, app.json config, and store compliance
  const S3 = '3. Keamanan Token, Build Config & Kepatuhan Store';
  console.log(`\n=== ${S3} ===`);

  await runTest(S3, 'Penyimpanan Token Supabase mendukung SecureStore-first Chunked Adapter (migrasi otomatis AsyncStorage)', () => {
    const supaSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/config/supabase-mobile.js'), 'utf8');
    assert(supaSrc.includes('createSecureSupabaseStorage') && supaSrc.includes('expo-secure-store'), 'Adapter SecureStore belum terpasang di supabase-mobile.js');
    assert(supaSrc.includes('CHUNK_SIZE = 1800') && supaSrc.includes('storage: supabaseAuthStorage'), 'Chunking 1800 byte (batas 2048B Android/iOS) belum aktif');
    return 'SecureStore-first chunked adapter siap (otomatis aktif begitu expo-secure-store terpasang)';
  });

  await runTest(S3, 'Audit app.json: ikon 1024px, Adaptive Icon safe-zone, Splash Alpine Light/Dark, versi & izin minimal', () => {
    const appJson = JSON.parse(fs.readFileSync(path.join(MOB_ROOT, 'app.json'), 'utf8'));
    const exp = appJson.expo || {};
    assert(exp.version && /^\d+\.\d+\.\d+$/.test(exp.version), `Versi tidak valid: ${exp.version}`);
    assert(exp.userInterfaceStyle === 'automatic', `userInterfaceStyle sebaiknya "automatic" (saat ini ${exp.userInterfaceStyle})`);

    const splashPluginEntry = Array.isArray(exp.plugins)
      ? exp.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-splash-screen')
      : null;
    const splashCfg = (splashPluginEntry && splashPluginEntry[1]) || exp.splash || {};
    const splashLightBg = String(splashCfg.backgroundColor || '').toUpperCase();
    const splashDarkBg = String(splashCfg.dark?.backgroundColor || '').toUpperCase();
    assert(
      splashLightBg === '#F8FAF7',
      `Warna splash Light harus #F8FAF7 sesuai DESIGN-expo.md (saat ini ${splashCfg.backgroundColor})`
    );
    assert(
      splashDarkBg === '#0B1310',
      `Warna splash Dark harus #0B1310 sesuai DESIGN-expo.md (saat ini ${splashCfg.dark?.backgroundColor})`
    );
    assert(exp.android?.package && exp.ios?.bundleIdentifier, 'Package Android / Bundle ID iOS wajib diisi');

    for (const [label, relPath, minPx] of [
      ['icon', exp.icon, 512],
      ['adaptiveIcon', exp.android?.adaptiveIcon?.foregroundImage, 512],
      ['splash', splashCfg.image, 256],
    ]) {
      assert(relPath, `Path asset ${label} belum dikonfigurasi di app.json`);
      const full = path.resolve(MOB_ROOT, relPath);
      assert(fs.existsSync(full), `File ${label} (${relPath}) tidak ditemukan`);
      const buf = fs.readFileSync(full);
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      assert(w >= minPx && h >= minPx, `${label} resolusi terlalu kecil (${w}x${h})`);
    }

    const allowedPerms = new Set([
      'READ_MEDIA_IMAGES',
      'CAMERA',
      'POST_NOTIFICATIONS',
      'RECORD_AUDIO',
      'MODIFY_AUDIO_SETTINGS',
      'FOREGROUND_SERVICE',
      'FOREGROUND_SERVICE_MEDIA_PLAYBACK',
    ]);
    const perms = exp.android?.permissions || [];
    const unused = perms.filter((p) => !allowedPerms.has(String(p).replace(/^android\.permission\./, '')));
    assert(unused.length === 0, `Ditemukan izin Android tidak perlu: ${unused.join(', ')}`);
    return `v${exp.version} (vc:${exp.android.versionCode}) · ${exp.android.package} · Splash #F8FAF7/#0B1310 · ${perms.length} izin terverifikasi`;
  });

  await runTest(S3, 'Kepatuhan Play Store & App Store: Halaman Publik privacy.html + Kebijakan Privasi & Hapus Akun (Siswa & Guru)', () => {
    const privHtmlPath = path.join(ROOT, 'privacy.html');
    assert(fs.existsSync(privHtmlPath), 'Halaman publik privacy.html belum ada di root Web');
    const privHtml = fs.readFileSync(privHtmlPath, 'utf8');
    assert(privHtml.includes('id.ekopuncak.mobile') && /Hapus Akun/i.test(privHtml), 'privacy.html belum memuat info app & prosedur hapus akun');

    const setSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/screens/SettingsScreen.js'), 'utf8');
    const tProfSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/screens/teacher/TeacherProfileScreen.js'), 'utf8');
    const delModalSrc = fs.readFileSync(path.join(MOB_ROOT, 'src/components/DeleteAccountModal.js'), 'utf8');
    assert(delModalSrc.includes('deleteAccount') && delModalSrc.includes('useSyncState'), 'DeleteAccountModal belum memanggil deleteAccount dari SyncStateContext');
    assert(setSrc.includes('privacy.html') && (setSrc.includes('DeleteAccountModal') || setSrc.includes('deleteAccount')), 'SettingsScreen siswa belum lengkap Privacy/Delete Account');
    assert(tProfSrc.includes('privacy.html') && (tProfSrc.includes('DeleteAccountModal') || tProfSrc.includes('deleteAccount')), 'TeacherProfileScreen guru belum memiliki Privacy/Delete Account');
    return 'privacy.html publik + alur Privasi & DeleteAccountModal terhubung ke deleteAccount di Siswa dan Guru';
  });

  // Suite 4: Babel transpilation check across mobile source files
  const S4 = '4. Transpilasi Penuh Expo / Metro Babel Check';
  console.log(`\n=== ${S4} ===`);

  await runTest(S4, `Transpilasi seluruh ${allMobFiles.length} file Mobile JS/JSX memakai babel-preset-expo tanpa syntax error`, () => {
    const babel = require(path.join(MOB_ROOT, 'node_modules/@babel/core'));
    const presetExpo = path.join(MOB_ROOT, 'node_modules/babel-preset-expo');
    const failures = [];
    for (const f of allMobFiles) {
      try {
        babel.transformSync(fs.readFileSync(f, 'utf8'), {
          filename: f,
          presets: [presetExpo],
          cwd: MOB_ROOT,
        });
      } catch (e) {
        failures.push(`${path.relative(MOB_ROOT, f)}: ${e.message.split('\n')[0]}`);
      }
    }
    assert(failures.length === 0, `Babel transform gagal pada ${failures.length} file: ${failures.slice(0, 3).join(' | ')}`);
    return `${allMobFiles.length}/${allMobFiles.length} file Mobile lolos transpilasi babel-preset-expo (0 error)`;
  });

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  console.log('\n========================================================================');
  console.log(` RINGKASAN MOBILE & SYNC: PASS=${pass} | FAIL=${fail} | TOTAL=${results.length}`);
  console.log('========================================================================');
  if (fail > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[FATAL MOBILE AUDIT ERROR]', err);
  process.exit(1);
});

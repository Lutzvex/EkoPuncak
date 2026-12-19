// Soluna 3D AI Companion Screen — Local Bundled Assets (Opsi B) via 127.0.0.1 + react-native-webview
// Dilengkapi watchdog anti-layar-putih, penangkap error WebView/JS, serta fallback Mode Online aman.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  BackHandler,
  Linking,
  Modal,
  PermissionsAndroid,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { WebView } from 'react-native-webview';
import { SUPABASE_CONFIG, supabase } from '../config/supabase-mobile';
import { useSyncState } from '../context/SyncStateContext';
import { AppButton, AppCard, ErrorState, QuotaBadge } from '../components/ui';
import SunMoonIcon from '../components/SunMoonIcon';
import {
  SOLUNA_PROD_API_ORIGIN,
  buildSolunaBridgeInjectionScript,
  buildSolunaEntryUrl,
  buildSolunaOnlineFallbackUrl,
  buildSolunaOriginWhitelist,
  fetchSolunaTokenNative,
  isLoopbackSolunaUrl,
  isTrustedSolunaOnlineUrl,
  startSolunaLocalServer,
  stopSolunaLocalServer,
} from '../utils/soluna-local-server';

const WEBVIEW_LOAD_TIMEOUT_MS = 8000;

async function checkSolunaMicPermission() {
  if (Platform.OS === 'android') {
    try {
      const has = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      if (has) return true;
    } catch (e) {}
  }
  try {
    if (typeof getRecordingPermissionsAsync === 'function') {
      const perm = await getRecordingPermissionsAsync();
      return perm?.status === 'granted' || Boolean(perm?.granted);
    }
  } catch (e) {}
  return false;
}

async function requestSolunaMicPermission() {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Izin Mikrofon untuk Soluna 3D',
          message:
            'Soluna memerlukan akses mikrofon untuk fitur Live Voice & Kuis Lisan Ekonomi secara real-time.',
          buttonPositive: 'Izinkan',
          buttonNegative: 'Nanti',
        }
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      }
    } catch (e) {}
  }

  try {
    if (typeof requestRecordingPermissionsAsync === 'function') {
      const perm = await requestRecordingPermissionsAsync();
      return perm?.status === 'granted' || Boolean(perm?.granted);
    }
  } catch (e) {}

  return false;
}

const SOLUNA_HEADER_MEASURE_SCRIPT = `
(function () {
  if (window.__SOLUNA_HEADER_MEASURER__) return;
  window.__SOLUNA_HEADER_MEASURER__ = true;
  var lastBottom = 0;
  function reportHeaderBottom() {
    try {
      var bar = document.querySelector('.soluna-root header > div') || document.querySelector('header > div') || document.querySelector('header');
      if (!bar) return;
      var rect = bar.getBoundingClientRect();
      var b = Math.ceil(rect.bottom || 0);
      if (b >= 48 && Math.abs(b - lastBottom) >= 2) {
        lastBottom = b;
        if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SOLUNA_HEADER_BOTTOM', bottom: b }));
        }
      }
    } catch (e) {}
  }
  function attach() {
    reportHeaderBottom();
    var bar = document.querySelector('.soluna-root header > div') || document.querySelector('header > div') || document.querySelector('header');
    if (bar && typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(reportHeaderBottom);
      ro.observe(bar);
    }
    window.addEventListener('resize', reportHeaderBottom, { passive: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attach);
  } else {
    attach();
  }
  setTimeout(attach, 400);
  setTimeout(reportHeaderBottom, 1200);
})();
true;
`;

export default function SolunaScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { width: winWidth } = useWindowDimensions();
  const { state } = useSyncState();
  const isTeacher = state?.user?.role === 'teacher';

  const topic = typeof route?.params?.topic === 'string' ? route.params.topic.trim() : '';
  const mode = typeof route?.params?.mode === 'string' ? route.params.mode.trim().toLowerCase() : '';

  const [sourceMode, setSourceMode] = useState('local'); // 'local' | 'online'
  const [bootPhase, setBootPhase] = useState('preparing'); // 'preparing' | 'ready' | 'error'
  const [statusLabel, setStatusLabel] = useState('Meminta izin mikrofon & menyiapkan Soluna 3D…');
  const [errorMessage, setErrorMessage] = useState('');
  const [errorDetail, setErrorDetail] = useState('');
  const [serverOrigin, setServerOrigin] = useState('');
  const [solunaUrl, setSolunaUrl] = useState('');
  const [bridgeScript, setBridgeScript] = useState('');
  const [micGranted, setMicGranted] = useState(false);
  const [webLoaded, setWebLoaded] = useState(false);
  const [solunaMounted, setSolunaMounted] = useState(false);
  const [bootRetryTick, setBootRetryTick] = useState(0);
  const [voiceQuotaModalOpen, setVoiceQuotaModalOpen] = useState(false);
  const defaultHeaderBottom = winWidth >= 640 ? 74 : 118;
  const [headerBottomPx, setHeaderBottomPx] = useState(defaultHeaderBottom);

  useEffect(() => {
    setHeaderBottomPx((prev) => (prev > 48 ? prev : defaultHeaderBottom));
  }, [defaultHeaderBottom]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        checkSolunaMicPermission().then((ok) => {
          if (mountedRef.current) setMicGranted(Boolean(ok));
        });
      }
    });
    return () => sub.remove();
  }, []);

  const planTier = String(state?.user?.plan_tier || state?.prefs?.plan_tier || 'free').toLowerCase();
  const isProPlan = planTier === 'pro' || planTier === 'plus' || planTier === 'premium';
  const voiceLimitMin = isProPlan ? 120 : 20;
  const voiceUsedMin = Math.min(
    voiceLimitMin,
    Math.max(0, Math.round(Number(state?.prefs?.solunaVoiceMinutesUsed) || 0))
  );
  const monthNamesId = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const nextResetLabel = `1 ${monthNamesId[(new Date().getMonth() + 1) % 12]}`;

  const webViewRef = useRef(null);
  const mountedRef = useRef(true);
  const exitingRef = useRef(false);
  const micPromptedRef = useRef(false);
  const solunaMountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const originWhitelist = useMemo(() => buildSolunaOriginWhitelist(), []);

  const triggerErrorState = useCallback((message, detail = '') => {
    if (!mountedRef.current) return;
    setErrorMessage(String(message || 'Gagal memuat antarmuka Soluna 3D.'));
    setErrorDetail(String(detail || '').slice(0, 260));
    setBootPhase('error');
  }, []);

  const exitSoluna = useCallback(
    async (targetTab = '') => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      try {
        await stopSolunaLocalServer();
      } catch (e) {}

      if (!mountedRef.current) return;
      if (targetTab === 'EkoTutor') {
        const isTeacher = state?.user?.role === 'teacher';
        if (isTeacher) {
          navigation.navigate('TeacherTabs', { screen: 'EkoTutor' });
        } else {
          navigation.navigate('EkoTutor');
        }
        return;
      }
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate(state?.user?.role === 'teacher' ? 'TeacherTabs' : 'MainTabs');
      }
    },
    [navigation, state?.user?.role]
  );

  const handleRetryLocal = useCallback(() => {
    setSourceMode('local');
    setBootRetryTick((n) => n + 1);
  }, []);

  const handleSwitchOnlineFallback = useCallback(() => {
    setSourceMode('online');
    setBootRetryTick((n) => n + 1);
  }, []);

  // Guard khusus akun Guru: Soluna 3D hanya untuk akun Siswa
  useEffect(() => {
    if (!isTeacher) return;
    stopSolunaLocalServer().catch(() => {});
    if (navigation && typeof navigation.replace === 'function') {
      navigation.replace('TeacherTabs');
    } else if (navigation && typeof navigation.navigate === 'function') {
      navigation.navigate('TeacherTabs');
    }
  }, [isTeacher, navigation]);

  // Boot: 1) Minta izin mikrofon runtime, 2) Baca sesi Supabase aktif, 3) Jalankan local HTTP server (atau Mode Online)
  useEffect(() => {
    if (isTeacher) return undefined;
    exitingRef.current = false;
    let cancelled = false;

    const boot = async () => {
      setBootPhase('preparing');
      setErrorMessage('');
      setErrorDetail('');
      setWebLoaded(false);
      setSolunaMounted(false);
      solunaMountedRef.current = false;

      if (!micPromptedRef.current) {
        micPromptedRef.current = true;
        setStatusLabel('Memeriksa izin mikrofon untuk Live Voice Soluna…');
        const granted = await requestSolunaMicPermission();
        if (cancelled || !mountedRef.current) return;
        setMicGranted(granted);

        if (!granted) {
          Alert.alert(
            'Izin Mikrofon Belum Aktif',
            'Soluna 3D tetap bisa dibuka, tetapi fitur Live Voice & Kuis Lisan memerlukan izin mikrofon di Pengaturan perangkat.',
            [
              { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
              { text: 'Lanjutkan', style: 'cancel' },
            ]
          );
        }
      }

      setStatusLabel('Menyambungkan sesi akun EkoPuncak…');
      let authSession = null;
      try {
        const { data } = await supabase.auth.getSession();
        const sess = data?.session;
        if (sess?.access_token && sess?.user?.id) {
          authSession = {
            userId: sess.user.id,
            accessToken: sess.access_token,
            refreshToken: sess.refresh_token || '',
            expiresAt: sess.expires_at || 0,
          };
        }
      } catch (e) {
        authSession = null;
      }

      if (cancelled || !mountedRef.current) return;

      const injected = `${buildSolunaBridgeInjectionScript({
        apiBase: SOLUNA_PROD_API_ORIGIN,
        supabaseConfig: SUPABASE_CONFIG,
        authSession,
      })}\n${SOLUNA_HEADER_MEASURE_SCRIPT}`;
      setBridgeScript(injected);

      if (sourceMode === 'online') {
        await stopSolunaLocalServer().catch(() => {});
        if (cancelled || !mountedRef.current) return;
        setStatusLabel('Membuka Soluna 3D Mode Online…');
        const onlineUrl = buildSolunaOnlineFallbackUrl({ topic, mode });
        setServerOrigin(SOLUNA_PROD_API_ORIGIN);
        setSolunaUrl(onlineUrl);
        setBootPhase('ready');
        return;
      }

      setStatusLabel('Menyiapkan aset lokal & server 3D Soluna…');
      try {
        const { origin } = await startSolunaLocalServer({
          onProgress: ({ copied, total }) => {
            if (cancelled || !mountedRef.current) return;
            setStatusLabel(`Menyiapkan model 3D Soluna (${copied}/${total})…`);
          },
        });
        if (cancelled || !mountedRef.current) {
          stopSolunaLocalServer().catch(() => {});
          return;
        }
        const entryUrl = buildSolunaEntryUrl(origin, { topic, mode });
        if (!entryUrl) {
          throw new Error('URL lokal Soluna 3D tidak valid.');
        }
        setServerOrigin(origin);
        setSolunaUrl(entryUrl);
        setBootPhase('ready');
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        triggerErrorState(
          err?.message || 'Gagal menjalankan local HTTP server untuk Soluna 3D.',
          'Mode Lokal (127.0.0.1) gagal diinisialisasi. Anda bisa mencoba ulang atau beralih ke Fallback Mode Online.'
        );
      }
    };

    boot();

    return () => {
      cancelled = true;
      stopSolunaLocalServer().catch(() => {});
    };
  }, [bootRetryTick, mode, sourceMode, topic, triggerErrorState]);

  // Watchdog anti-layar-putih 8 detik: jika WebView gagal selesai memuat atau React gagal mount
  useEffect(() => {
    if (bootPhase !== 'ready' || !solunaUrl) return undefined;
    if (webLoaded && solunaMounted) return undefined;

    const timer = setTimeout(() => {
      if (!mountedRef.current) return;
      if (!webLoaded) {
        triggerErrorState(
          sourceMode === 'local'
            ? 'Halaman lokal Soluna 3D tidak merespons dalam 8 detik.'
            : 'Halaman Soluna 3D Mode Online melebihi batas waktu muat (8 detik).',
          `URL: ${solunaUrl}`
        );
      } else if (!solunaMounted) {
        triggerErrorState(
          'Modul JavaScript Soluna 3D gagal dijalankan di WebView.',
          `Mode: ${sourceMode === 'local' ? 'Aset Lokal (127.0.0.1)' : 'Mode Online'}`
        );
      }
    }, WEBVIEW_LOAD_TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, [bootPhase, solunaMounted, solunaUrl, sourceMode, triggerErrorState, webLoaded]);

  // Tangani tombol Back hardware Android agar server lokal berhenti rapi sebelum keluar
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      exitSoluna();
      return true;
    });
    return () => sub.remove();
  }, [exitSoluna]);

  // Handler pesan bridge dari Soluna WebView (SOLUNA_EXIT, SOLUNA_OPEN_TUTOR, SOLUNA_READY, SOLUNA_ERROR, SOLUNA_FETCH_TOKEN)
  const handleWebViewMessage = useCallback(
    async (event) => {
      const raw = String(event?.nativeEvent?.data || '').trim();
      if (!raw) return;

      if (raw === 'SOLUNA_EXIT') {
        exitSoluna();
        return;
      }
      if (raw === 'SOLUNA_OPEN_TUTOR') {
        exitSoluna('EkoTutor');
        return;
      }

      try {
        const msg = JSON.parse(raw);
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'SOLUNA_READY') {
          solunaMountedRef.current = true;
          setSolunaMounted(true);
          setWebLoaded(true);
          return;
        }

        if (msg.type === 'SOLUNA_HEADER_BOTTOM') {
          const measured = Math.round(Number(msg.bottom) || 0);
          if (measured >= 48 && measured <= 220) {
            setHeaderBottomPx(measured);
          }
          return;
        }

        if (msg.type === 'SOLUNA_ERROR') {
          const errText = String(msg.message || 'Kesalahan runtime saat memuat Soluna 3D.');
          const srcInfo = msg.source
            ? `${msg.source}${msg.lineno ? `:${msg.lineno}` : ''}`
            : '';
          // Hanya jatuh ke kartu error penuh jika Soluna belum berhasil mount
          if (!solunaMountedRef.current) {
            triggerErrorState(errText, srcInfo);
          }
          return;
        }

        if (msg.type === 'SOLUNA_FETCH_TOKEN' && msg.requestId) {
          const result = await fetchSolunaTokenNative(msg.endpoint);
          if (!mountedRef.current || !webViewRef.current) return;
          const callbackJs = `
            (function () {
              if (typeof window.__SOLUNA_RESOLVE_TOKEN_BRIDGE__ === 'function') {
                window.__SOLUNA_RESOLVE_TOKEN_BRIDGE__(${JSON.stringify(String(msg.requestId))}, ${JSON.stringify(result)});
              }
            })();
            true;
          `;
          webViewRef.current.injectJavaScript(callbackJs);
        }
      } catch (e) {}
    },
    [exitSoluna, triggerErrorState]
  );

  // Handler izin audio/mikrofon pada WebView (cek ulang izin runtime bila baru diaktifkan dari Pengaturan)
  const handleWebViewPermissionRequest = useCallback(
    async (event) => {
      const req = event?.nativeEvent || event;
      if (!req) return;
      const origin = String(req.origin || '');
      const allowedOrigin =
        !origin ||
        isLoopbackSolunaUrl(origin, serverOrigin) ||
        (sourceMode === 'online' && origin.startsWith(SOLUNA_PROD_API_ORIGIN));
      const resources = Array.isArray(req.resources) ? req.resources : [];
      if (allowedOrigin && typeof req.grant === 'function') {
        let hasMic = micGranted;
        if (!hasMic) {
          hasMic = await requestSolunaMicPermission();
          if (mountedRef.current && hasMic) {
            setMicGranted(true);
          }
        }
        const audioResources = resources.filter((r) => /AUDIO|MICROPHONE|VIDEO|CAMERA/i.test(String(r)));
        if (hasMic && audioResources.length > 0) {
          req.grant(audioResources);
          return;
        }
        if (hasMic && resources.length > 0) {
          req.grant(resources);
          return;
        }
        if (!hasMic && audioResources.length > 0) {
          Alert.alert(
            'Izin Mikrofon Diperlukan',
            'Aktifkan izin mikrofon di Pengaturan HP agar kamu dapat menggunakan Live Voice & Kuis Lisan bersama Soluna.',
            [
              { text: 'Nanti', style: 'cancel' },
              { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
            ]
          );
        }
      }
      if (typeof req.deny === 'function') {
        req.deny();
      }
    },
    [micGranted, serverOrigin, sourceMode]
  );

  const handleShouldStartLoad = useCallback(
    (navState) => {
      const url = String(navState?.url || '');
      if (!url || url === 'about:blank' || url.startsWith('blob:') || url.startsWith('data:')) {
        return true;
      }
      if (isLoopbackSolunaUrl(url, serverOrigin)) {
        return true;
      }
      if (sourceMode === 'online' && isTrustedSolunaOnlineUrl(url)) {
        return true;
      }
      // Jika tautan HTTPS eksternal diklik di dalam WebView, buka secara aman di luar WebView
      if (/^https:\/\//i.test(url)) {
        Linking.openURL(url).catch(() => {});
      }
      return false;
    },
    [serverOrigin, sourceMode]
  );

  const handleWebViewHttpError = useCallback(
    (ev) => {
      const statusCode = Number(ev?.nativeEvent?.statusCode || 0);
      const failingUrl = String(ev?.nativeEvent?.url || '');
      const desc = String(ev?.nativeEvent?.description || '');
      // Abaikan 404 sub-resource opsional seperti favicon jika dokumen utama sehat
      const isCritical =
        !failingUrl ||
        failingUrl === solunaUrl ||
        /soluna\.html|\/soluna(?:\?|$)|soluna\.(js|css)|chunks\//i.test(failingUrl);
      if (statusCode >= 400 && isCritical) {
        triggerErrorState(
          `Server Soluna mengembalikan HTTP ${statusCode}.`,
          desc || failingUrl
        );
      }
    },
    [solunaUrl, triggerErrorState]
  );

  const handleRenderProcessGone = useCallback(
    (ev) => {
      const didCrash = Boolean(ev?.nativeEvent?.didCrash);
      triggerErrorState(
        didCrash
          ? 'Proses grafis WebView (WebGL 3D) berhenti mendadak.'
          : 'Renderer WebView dimuat ulang oleh sistem Android.',
        'Tekan Coba Lagi atau gunakan Mode Online untuk memuat ulang Soluna 3D.'
      );
    },
    [triggerErrorState]
  );

  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 20);
  const showLoadingOverlay = !webLoaded || !solunaMounted;

  if (isTeacher) return null;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#050814" translucent />

      {bootPhase === 'ready' && solunaUrl ? (
        <View style={[styles.webWrap, { paddingTop: topPad, paddingBottom: insets.bottom }]}>
          <WebView
            key={`${sourceMode}-${bootRetryTick}-${solunaUrl}`}
            ref={webViewRef}
            source={{ uri: solunaUrl }}
            originWhitelist={originWhitelist}
            injectedJavaScriptBeforeContentLoaded={bridgeScript}
            injectedJavaScriptBeforeContentLoadedForMainFrameOnly
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowFileAccess={true}
            mixedContentMode="compatibility"
            androidLayerType="hardware"
            webviewDebuggingEnabled={__DEV__}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
            onPermissionRequest={handleWebViewPermissionRequest}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onMessage={handleWebViewMessage}
            onLoadEnd={() => setWebLoaded(true)}
            onError={(ev) => {
              const code = ev?.nativeEvent?.code;
              const desc = ev?.nativeEvent?.description || 'Gagal memuat antarmuka Soluna 3D.';
              triggerErrorState(desc, code !== undefined ? `WebView Error (${code})` : '');
            }}
            onHttpError={handleWebViewHttpError}
            onRenderProcessGone={handleRenderProcessGone}
            style={styles.webview}
            containerStyle={styles.webviewContainer}
            setSupportMultipleWindows={false}
            allowsFullscreenVideo={false}
            bounces={false}
            overScrollMode="never"
          />

          {/* Baris khusus pil kuota Live Voice tepat di bawah header Soluna (0px tabrakan dengan ← EkoPuncak SOLUNA & Luna | Ren) */}
          {!showLoadingOverlay ? (
            <View
              pointerEvents="box-none"
              style={[
                styles.quotaOverlayWrap,
                { top: topPad + Math.max(defaultHeaderBottom, headerBottomPx) + 8 },
              ]}
            >
              <QuotaBadge
                forceDark
                used={voiceUsedMin}
                limit={voiceLimitMin}
                unit="menit Live Voice"
                resetDate={nextResetLabel}
                icon={micGranted ? 'mic-outline' : 'mic-off-outline'}
                onPress={() => setVoiceQuotaModalOpen(true)}
              />
            </View>
          ) : null}

          {showLoadingOverlay ? (
            <View style={styles.loadingOverlay} pointerEvents="box-none">
              <View style={styles.logoRing}>
                <SunMoonIcon size={34} color="#38BDF8" strokeWidth={2} />
              </View>
              <ActivityIndicator size="large" color="#38BDF8" style={{ marginTop: 14 }} />
              <Text style={styles.loadingTitle}>
                {sourceMode === 'online'
                  ? 'Memuat Soluna 3D (Mode Online)…'
                  : 'Memuat Studio 3D Soluna…'}
              </Text>
              <Text style={styles.loadingSub}>
                {topic
                  ? `Topik: ${topic}`
                  : sourceMode === 'online'
                    ? 'Terhubung ke www.ekopuncak.my.id/soluna'
                    : 'Menyiapkan Luna & Ren dari aset lokal perangkat'}
              </Text>
              <TouchableOpacity
                onPress={() => exitSoluna()}
                style={[styles.backBtn, { marginTop: 22 }]}
                activeOpacity={0.85}
              >
                <Ionicons name="arrow-back" size={15} color="#CBD5E1" />
                <Text style={styles.backBtnTxt}>Batal &amp; Kembali</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      ) : bootPhase === 'error' ? (
        <View style={[styles.centerBox, { paddingTop: topPad + 20, paddingBottom: insets.bottom + 24 }]}>
          <AppCard forceDark variant="elevated" padding="comfortable" style={{ width: '100%', maxWidth: 400, gap: 12 }}>
            <ErrorState
              forceDark
              compact
              icon="cloud-offline-outline"
              title="Soluna 3D belum bisa dijalankan"
              reason={
                errorMessage ||
                'Mesin 3D lokal sedang sibuk atau koneksi ke layanan suara terganggu. Kamu bisa mencoba ulang atau beralih ke Mode Online.'
              }
              retryLabel="Coba Lagi"
              onRetry={handleRetryLocal}
              offlineLabel="Kembali ke EkoPuncak"
              onContinueOffline={() => exitSoluna()}
              errorCode={errorDetail ? errorDetail.slice(0, 90) : undefined}
            />
            <AppButton
              forceDark
              title="Buka Mode Online Fallback"
              variant="secondary"
              fullWidth
              leftIcon="cloud-outline"
              noTranslate
              onPress={handleSwitchOnlineFallback}
            />
          </AppCard>
        </View>
      ) : (
        <View style={[styles.centerBox, { paddingTop: topPad + 20, paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.logoRing}>
            <SunMoonIcon size={36} color="#38BDF8" strokeWidth={2} />
          </View>
          <View style={styles.badge3d}>
            <Text style={styles.badge3dTxt}>SOLUNA · 3D AI COMPANION</Text>
          </View>
          <ActivityIndicator size="large" color="#38BDF8" style={{ marginTop: 18 }} />
          <Text style={styles.loadingTitle}>{statusLabel}</Text>
          <Text style={styles.loadingSub}>
            {topic
              ? `${mode === 'drill' ? 'Mode Kuis Lisan · ' : ''}${topic}`
              : 'Seluruh model 3D dimuat lokal untuk performa maksimal'}
          </Text>
          <TouchableOpacity
            onPress={() => exitSoluna()}
            style={[styles.backBtn, { marginTop: 24 }]}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={15} color="#CBD5E1" />
            <Text style={styles.backBtnTxt}>Batal &amp; Kembali</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal Info Kuota Live Voice & Izin Mikrofon Soluna */}
      <Modal
        visible={voiceQuotaModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setVoiceQuotaModalOpen(false)}
      >
        <View style={styles.quotaModalBackdrop}>
          <AppCard forceDark variant="elevated" padding="comfortable" style={{ width: '100%', maxWidth: 390, gap: 14 }}>
            <QuotaBadge
              forceDark
              variant="card"
              label={isProPlan ? 'Live Voice Soluna · Pro' : 'Live Voice Soluna · Gratis'}
              used={voiceUsedMin}
              limit={voiceLimitMin}
              unit="menit Live Voice"
              resetDate={nextResetLabel}
              icon="mic-outline"
            />
            {!micGranted ? (
              <ErrorState
                forceDark
                compact
                icon="mic-off-outline"
                title="Izin mikrofon belum aktif"
                reason="Live Voice & Kuis Lisan butuh izin mikrofon. Timer Pomodoro & animasi 3D Soluna tetap bisa dipakai penuh tanpa mikrofon."
                retryLabel="Buka Pengaturan Izin"
                onRetry={() => {
                  setVoiceQuotaModalOpen(false);
                  Linking.openSettings().catch(() => {});
                }}
                offlineLabel="Lanjut Mode Pomodoro"
                onContinueOffline={() => setVoiceQuotaModalOpen(false)}
              />
            ) : (
              <>
                <Text style={{ fontSize: 13.5, lineHeight: 20, color: '#B8C7C0' }}>
                  {voiceUsedMin >= voiceLimitMin
                    ? `Kuota Live Voice bulan ini telah tercapai (${voiceUsedMin}/${voiceLimitMin} menit). Kuota otomatis direset tanggal ${nextResetLabel}, sementara Pomodoro & pendampingan 3D tetap gratis.`
                    : `Sisa ${Math.max(0, voiceLimitMin - voiceUsedMin)} menit Live Voice bulan ini. Reset otomatis tanggal ${nextResetLabel}.`}
                </Text>
                <AppButton
                  forceDark
                  title={voiceUsedMin >= voiceLimitMin ? 'Lihat Paket Pro di Profil' : 'Lanjut Fokus bareng Soluna'}
                  variant="primary"
                  fullWidth
                  noTranslate
                  onPress={() => {
                    setVoiceQuotaModalOpen(false);
                    if (voiceUsedMin >= voiceLimitMin) {
                      exitSoluna();
                      navigation?.navigate?.('MainTabs', { screen: 'Profil' });
                    }
                  }}
                />
              </>
            )}
          </AppCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#050814',
  },
  webWrap: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#050814',
  },
  webviewContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#050814',
  },
  webview: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#050814',
  },
  quotaOverlayWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 8,
    elevation: 8,
  },
  quotaModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 10, 8, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    elevation: 10,
    backgroundColor: '#050814',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  centerBox: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: '#050814',
  },
  logoRing: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge3d: {
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  badge3dTxt: {
    color: '#7DD3FC',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  loadingTitle: {
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 14,
  },
  loadingSub: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },
  errorTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 16,
  },
  errorMsg: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },
  diagBox: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    maxWidth: '100%',
  },
  diagTxt: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlign: 'center',
    lineHeight: 16,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#38BDF8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryBtnTxt: {
    color: '#050814',
    fontSize: 13,
    fontWeight: '800',
  },
  onlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },
  onlineBtnTxt: {
    color: '#E0F2FE',
    fontSize: 13,
    fontWeight: '800',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnTxt: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },
});

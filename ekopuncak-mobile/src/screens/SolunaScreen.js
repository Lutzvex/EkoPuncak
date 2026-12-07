// Soluna 3D AI Companion Screen — Local Bundled Assets (Opsi B) via 127.0.0.1 + react-native-webview
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Linking,
  PermissionsAndroid,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { requestRecordingPermissionsAsync } from 'expo-audio';
import { WebView } from 'react-native-webview';
import { SUPABASE_CONFIG, supabase } from '../config/supabase-mobile';
import { useSyncState } from '../context/SyncStateContext';
import SunMoonIcon from '../components/SunMoonIcon';
import {
  SOLUNA_PROD_API_ORIGIN,
  buildSolunaBridgeInjectionScript,
  buildSolunaEntryUrl,
  buildSolunaOriginWhitelist,
  fetchSolunaTokenNative,
  isLoopbackSolunaUrl,
  startSolunaLocalServer,
  stopSolunaLocalServer,
} from '../utils/soluna-local-server';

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
      return Boolean(perm?.granted);
    }
  } catch (e) {}

  return false;
}

export default function SolunaScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { state } = useSyncState();

  const topic = typeof route?.params?.topic === 'string' ? route.params.topic.trim() : '';
  const mode = typeof route?.params?.mode === 'string' ? route.params.mode.trim().toLowerCase() : '';

  const [bootPhase, setBootPhase] = useState('preparing'); // 'preparing' | 'ready' | 'error'
  const [statusLabel, setStatusLabel] = useState('Meminta izin mikrofon & menyiapkan Soluna 3D…');
  const [errorMessage, setErrorMessage] = useState('');
  const [serverOrigin, setServerOrigin] = useState('');
  const [solunaUrl, setSolunaUrl] = useState('');
  const [bridgeScript, setBridgeScript] = useState('');
  const [micGranted, setMicGranted] = useState(false);
  const [webLoaded, setWebLoaded] = useState(false);
  const [bootRetryTick, setBootRetryTick] = useState(0);

  const webViewRef = useRef(null);
  const mountedRef = useRef(true);
  const exitingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const originWhitelist = useMemo(() => buildSolunaOriginWhitelist(), []);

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
        navigation.navigate(isTeacher ? 'TeacherTabs' : 'MainTabs', {
          screen: 'EkoTutor',
        });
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

  // Boot: 1) Minta izin mikrofon runtime, 2) Baca sesi Supabase aktif, 3) Jalankan local HTTP server 127.0.0.1
  useEffect(() => {
    exitingRef.current = false;
    let cancelled = false;

    const boot = async () => {
      setBootPhase('preparing');
      setErrorMessage('');
      setWebLoaded(false);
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

      const injected = buildSolunaBridgeInjectionScript({
        apiBase: SOLUNA_PROD_API_ORIGIN,
        supabaseConfig: SUPABASE_CONFIG,
        authSession,
      });
      setBridgeScript(injected);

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
        setServerOrigin(origin);
        setSolunaUrl(entryUrl);
        setBootPhase('ready');
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        setErrorMessage(
          err?.message || 'Gagal menjalankan local HTTP server untuk Soluna 3D.'
        );
        setBootPhase('error');
      }
    };

    boot();

    return () => {
      cancelled = true;
      stopSolunaLocalServer().catch(() => {});
    };
  }, [bootRetryTick, mode, topic]);

  // Tangani tombol Back hardware Android agar server lokal berhenti rapi sebelum keluar
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      exitSoluna();
      return true;
    });
    return () => sub.remove();
  }, [exitSoluna]);

  // Handler pesan bridge dari Soluna WebView (SOLUNA_EXIT, SOLUNA_OPEN_TUTOR, SOLUNA_FETCH_TOKEN)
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
        if (msg && msg.type === 'SOLUNA_FETCH_TOKEN' && msg.requestId) {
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
    [exitSoluna]
  );

  // Handler izin audio/mikrofon pada WebView (cek ulang izin runtime bila baru diaktifkan dari Pengaturan)
  const handleWebViewPermissionRequest = useCallback(
    async (event) => {
      const req = event?.nativeEvent || event;
      if (!req) return;
      const origin = String(req.origin || '');
      const allowedOrigin = !origin || isLoopbackSolunaUrl(origin, serverOrigin);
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
      }
      if (typeof req.deny === 'function') {
        req.deny();
      }
    },
    [micGranted, serverOrigin]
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
      // Jika tautan HTTPS eksternal diklik di dalam WebView, buka secara aman di luar WebView
      if (/^https:\/\//i.test(url)) {
        Linking.openURL(url).catch(() => {});
      }
      return false;
    },
    [serverOrigin]
  );

  const topPad = Math.max(insets.top, Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 20);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#050814" translucent />

      {bootPhase === 'ready' && solunaUrl ? (
        <View style={[styles.webWrap, { paddingTop: topPad, paddingBottom: insets.bottom }]}>
          <WebView
            ref={webViewRef}
            source={{ uri: solunaUrl }}
            originWhitelist={originWhitelist}
            injectedJavaScriptBeforeContentLoaded={bridgeScript}
            injectedJavaScriptBeforeContentLoadedForMainFrameOnly
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
            onPermissionRequest={handleWebViewPermissionRequest}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onMessage={handleWebViewMessage}
            onLoadEnd={() => setWebLoaded(true)}
            onError={(ev) => {
              const desc = ev?.nativeEvent?.description || 'Gagal memuat antarmuka Soluna 3D.';
              setErrorMessage(desc);
              setBootPhase('error');
            }}
            style={styles.webview}
            containerStyle={styles.webview}
            androidLayerType="hardware"
            setSupportMultipleWindows={false}
            allowsFullscreenVideo={false}
            bounces={false}
            overScrollMode="never"
          />

          {!webLoaded ? (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <View style={styles.logoRing}>
                <SunMoonIcon size={34} color="#38BDF8" strokeWidth={2} />
              </View>
              <ActivityIndicator size="large" color="#38BDF8" style={{ marginTop: 14 }} />
              <Text style={styles.loadingTitle}>Memuat Studio 3D Soluna…</Text>
              <Text style={styles.loadingSub}>
                {topic ? `Topik: ${topic}` : 'Menyiapkan Luna & Ren dari aset lokal perangkat'}
              </Text>
            </View>
          ) : null}
        </View>
      ) : bootPhase === 'error' ? (
        <View style={[styles.centerBox, { paddingTop: topPad + 20, paddingBottom: insets.bottom + 24 }]}>
          <View style={[styles.logoRing, { borderColor: 'rgba(248,113,113,0.45)', backgroundColor: 'rgba(239,68,68,0.12)' }]}>
            <Ionicons name="alert-circle-outline" size={34} color="#F87171" />
          </View>
          <Text style={styles.errorTitle}>Soluna 3D Belum Dapat Dijalankan</Text>
          <Text style={styles.errorMsg}>{errorMessage}</Text>
          <View style={styles.errorActions}>
            <TouchableOpacity
              onPress={() => setBootRetryTick((n) => n + 1)}
              style={styles.retryBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="refresh" size={16} color="#050814" />
              <Text style={styles.retryBtnTxt}>Coba Lagi</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => exitSoluna()}
              style={styles.backBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="arrow-back" size={16} color="#E2E8F0" />
              <Text style={styles.backBtnTxt}>Kembali ke EkoPuncak</Text>
            </TouchableOpacity>
          </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#050814',
  },
  webWrap: {
    flex: 1,
    backgroundColor: '#050814',
  },
  webview: {
    flex: 1,
    backgroundColor: '#050814',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#050814',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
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

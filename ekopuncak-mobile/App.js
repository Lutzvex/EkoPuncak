import './src/config/expo-runtime-shim';
import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNavigationContainerRef, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

try {
  WebBrowser.maybeCompleteAuthSession();
} catch (e) {}

try {
  SplashScreen.preventAutoHideAsync().catch(() => {});
} catch (e) {}

import { SyncStateProvider, useSyncState } from './src/context/SyncStateContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { OnboardingProvider, useOnboarding } from './src/context/OnboardingContext';
import { MonetizationProvider, useMonetization } from './src/context/MonetizationContext';
import MonetizationModals from './src/components/MonetizationModals';
import StreakCelebrationHost from './src/components/StreakCelebrationHost';
import WidgetPromptHost from './src/components/WidgetPromptHost';
import { MIN_TOUCH_TARGET, radius, shadows } from './src/theme/tokens';
import {
  AdaptiveStudentTabBar,
  AppButton,
  DashboardSkeleton,
  ErrorState,
  setHapticPreferences,
  SkeletonBox,
  triggerHaptic,
} from './src/components/ui';
import useResponsive from './src/hooks/useResponsive';
import { setAudioPreferences } from './src/core/expedition-audio';
import { releaseExamGuardScreenCaptureAsync } from './src/utils/exam-guard-mobile';
import { AdaptiveGuideModal, StudentSetupModal } from './src/components/OnboardingComponents';
import NewUserOnboardingModal from './src/components/NewUserOnboardingModal';
import AvatarStudioModal from './src/components/AvatarStudioModal';
import BrandLogo from './src/components/BrandLogo';
import ErrorBoundary from './src/components/ErrorBoundary';
import CompleteProfileScreen from './src/screens/CompleteProfileScreen';
import { RankUpCelebrationModal } from './src/components/LeagueRankEmblem';
import { buildWidgetSnapshotFromState } from './src/widgets/widgetStorage';
import { refreshAllEkoPuncakWidgets } from './src/widgets/widgetTaskHandler';
import AuthScreen from './src/screens/AuthScreen';
import WelcomeOnboardingScreen from './src/screens/WelcomeOnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import StudyHubScreen from './src/screens/StudyHubScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LearningScreen from './src/screens/LearningScreen';
import TutorScreen from './src/screens/TutorScreen';
import StudyRoomScreen from './src/screens/StudyRoomScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SolunaScreen from './src/screens/SolunaScreen';
import ClassAssignmentExamScreen from './src/screens/ClassAssignmentExamScreen';
import SunMoonIcon from './src/components/SunMoonIcon';
import TeacherOverviewScreen from './src/screens/teacher/TeacherOverviewScreen';
import TeacherSchoolStudentsScreen from './src/screens/teacher/TeacherSchoolStudentsScreen';
import TeacherClassesScreen from './src/screens/teacher/TeacherClassesScreen';
import TeacherAssignmentsScreen from './src/screens/teacher/TeacherAssignmentsScreen';
import TeacherProfileScreen from './src/screens/teacher/TeacherProfileScreen';

const Tab = createBottomTabNavigator();
const TeacherTab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

function createLegacyBridge(targetScreen, buildParams) {
  return function LegacyRouteBridge({ navigation, route }) {
    useEffect(() => {
      const incoming = route?.params || {};
      const nextParams = buildParams ? buildParams(incoming) : incoming;
      navigation.replace(targetScreen, nextParams);
    }, [navigation, route]);
    return null;
  };
}

const LegacyGunungBridge = createLegacyBridge('MainTabs', (p) => ({
  screen: 'Belajar',
  params: { ...p, initialSegment: 'gunung', openActiveMountain: true, nonce: Date.now() },
}));
const LegacyMaterialsBridge = createLegacyBridge('MainTabs', (p) => ({
  screen: 'Belajar',
  params: { ...p, initialSegment: 'materi', nonce: Date.now() },
}));
const LegacyBankSoalBridge = createLegacyBridge('MainTabs', (p) => ({
  screen: 'Belajar',
  params: { ...p, initialSegment: 'hots', nonce: Date.now() },
}));
const LegacyRoomBridge = createLegacyBridge('MainTabs', (p) => ({
  screen: 'Ruang',
  params: p,
}));
const LegacyLigaBridge = createLegacyBridge('MainTabs', (p) => ({
  screen: 'Profil',
  params: { ...p, section: 'league', nonce: Date.now() },
}));
const LegacyTutorBridge = createLegacyBridge('EkoTutor', (p) => p);

function SolunaTabPlaceholder({ navigation }) {
  const { theme } = useTheme();
  useEffect(() => {
    const parent = navigation?.getParent?.();
    if (parent && typeof parent.navigate === 'function') {
      parent.navigate('Soluna');
    }
  }, [navigation]);

  return (
    <View style={[styles.solunaRedirectFallback, { backgroundColor: theme.bg }]}>
      <SkeletonBox variant="circle" size={44} />
    </View>
  );
}

const isOAuthCallbackUrl = (url) =>
  typeof url === 'string' && /^ekopuncak:\/\/auth-callback(?:[/?#]|$)/i.test(url.trim());

function parseEkoPuncakDeepLink(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || isOAuthCallbackUrl(trimmed)) return null;
  if (!/^ekopuncak:\/\//i.test(trimmed)) return null;

  const withoutScheme = trimmed.replace(/^ekopuncak:\/\//i, '');
  const [pathPartRaw, queryPartRaw = ''] = withoutScheme.split('?');
  const pathPart = String(pathPartRaw || '').replace(/^\/+|\/+$/g, '').toLowerCase();
  const hostSeg = pathPart.split('/')[0] || '';
  const queryParams = {};
  if (queryPartRaw) {
    queryPartRaw.split('&').forEach((pair) => {
      if (!pair) return;
      const [k, v = ''] = pair.split('=');
      if (!k) return;
      try {
        queryParams[decodeURIComponent(k)] = decodeURIComponent(v);
      } catch (e) {
        queryParams[k] = v;
      }
    });
  }

  const nonce = Date.now();
  if (hostSeg === 'mountain' || hostSeg === 'gunung') {
    return {
      route: 'MainTabs',
      params: {
        screen: 'Belajar',
        params: {
          initialSegment: 'gunung',
          openActiveMountain: queryParams.autoOpen !== '0',
          mountainId: queryParams.mountainId || undefined,
          source: queryParams.source || 'widget',
          nonce,
        },
      },
    };
  }
  if (hostSeg === 'question-bank' || hostSeg === 'hots' || hostSeg === 'banksoal') {
    return {
      route: 'MainTabs',
      params: {
        screen: 'Belajar',
        params: { initialSegment: 'hots', source: queryParams.source || 'widget', nonce },
      },
    };
  }
  if (hostSeg === 'materials' || hostSeg === 'materi') {
    return {
      route: 'MainTabs',
      params: {
        screen: 'Belajar',
        params: { initialSegment: 'materi', source: queryParams.source || 'widget', nonce },
      },
    };
  }
  if (hostSeg === 'study' || hostSeg === 'belajar') {
    return {
      route: 'MainTabs',
      params: {
        screen: 'Belajar',
        params: {
          initialSegment: queryParams.segment || 'gunung',
          openActiveMountain: queryParams.autoOpen === '1',
          nonce,
        },
      },
    };
  }
  if (hostSeg === 'dashboard' || hostSeg === 'beranda' || !hostSeg) {
    return { route: 'MainTabs', params: { screen: 'Beranda' } };
  }
  if (hostSeg === 'room' || hostSeg === 'study-room') {
    return { route: 'MainTabs', params: { screen: 'Ruang' } };
  }
  if (hostSeg === 'profile' || hostSeg === 'profil') {
    return { route: 'MainTabs', params: { screen: 'Profil' } };
  }
  if (hostSeg === 'tutor') {
    return { route: 'EkoTutor', params: { nonce } };
  }
  if (hostSeg === 'soluna') {
    return { route: 'Soluna', params: { topic: queryParams.topic || '', mode: queryParams.mode || '' } };
  }
  if (hostSeg === 'leaderboard' || hostSeg === 'liga') {
    return { route: 'Leaderboard', params: { initialTab: 'league', nonce } };
  }
  if (hostSeg === 'settings') {
    return { route: 'Settings', params: { nonce } };
  }
  return {
    route: 'MainTabs',
    params: {
      screen: 'Belajar',
      params: { initialSegment: 'gunung', openActiveMountain: true, source: 'widget', nonce },
    },
  };
}

const NAV_LINKING = {
  prefixes: ['ekopuncak://'],
  async getInitialURL() {
    // Ditangani terpusat oleh queue deep link RootNavigator agar cold-start dari widget tidak pernah hilang saat booting
    return null;
  },
  subscribe() {
    return () => {};
  },
  config: {
    screens: {
      MainTabs: {
        screens: {
          Beranda: 'dashboard',
          Belajar: 'study',
          Ruang: 'room',
          Profil: 'profile',
        },
      },
      TeacherTabs: {
        screens: {
          Ringkasan: 'teacher/overview',
          Siswa: 'teacher/students',
          Kelas: 'teacher/classes',
          Tugas: 'teacher/assignments',
          EkoTutor: 'teacher/tutor',
          Profil: 'teacher/profile',
        },
      },
      EkoTutor: 'tutor',
      Learning: 'learning',
      Leaderboard: 'leaderboard',
      Settings: 'settings',
      Soluna: 'soluna',
      Gunung: 'mountain',
      BankSoal: 'question-bank',
      Materials: 'materials',
      Room: 'study-room',
      Liga: 'liga',
    },
  },
};

function TeacherTabs() {
  const { theme, t } = useTheme();
  const insets = useSafeAreaInsets();
  const teacherTabLabels = {
    Ringkasan: t('mobile.teacherTabOverview'),
    Siswa: t('mobile.teacherTabStudents'),
    Kelas: t('mobile.teacherTabClasses'),
    Tugas: t('mobile.teacherTabTasks'),
    EkoTutor: t('nav.teacherTutorShort'),
    Profil: t('mobile.teacherTabProfile'),
  };
  return (
    <TeacherTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: theme.bg },
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.isDark ? '#34D399' : '#059669',
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: theme.tabBg,
            borderTopColor: theme.border,
            height: 64 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarLabel: ({ focused, color }) => (
          <Text
            style={[styles.tabLabel, { color, fontWeight: focused ? '700' : '600' }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            maxFontSizeMultiplier={1.05}
          >
            {teacherTabLabels[route.name] || route.name}
          </Text>
        ),
        tabBarIcon: ({ color, focused }) => {
          const iconMap = {
            Ringkasan: focused ? 'grid' : 'grid-outline',
            Siswa: focused ? 'people' : 'people-outline',
            Kelas: focused ? 'school' : 'school-outline',
            Tugas: focused ? 'clipboard' : 'clipboard-outline',
            EkoTutor: focused ? 'sparkles' : 'sparkles-outline',
            Profil: focused ? 'person-circle' : 'person-circle-outline',
          };
          return (
            <View
              style={[
                styles.tabIconPill,
                focused && {
                  backgroundColor: theme.isDark ? 'rgba(16, 185, 129, 0.22)' : '#ECFDF5',
                },
              ]}
            >
              <Ionicons name={iconMap[route.name] || 'ellipse'} size={21} color={color} />
            </View>
          );
        },
      })}
      screenListeners={{
        tabPress: () => {
          Haptics.selectionAsync().catch(() => {});
        },
      }}
    >
      <TeacherTab.Screen name="Ringkasan" component={TeacherOverviewScreen} />
      <TeacherTab.Screen name="Siswa" component={TeacherSchoolStudentsScreen} />
      <TeacherTab.Screen name="Kelas" component={TeacherClassesScreen} />
      <TeacherTab.Screen name="Tugas" component={TeacherAssignmentsScreen} />
      <TeacherTab.Screen name="EkoTutor" component={TutorScreen} />
      <TeacherTab.Screen name="Profil" component={TeacherProfileScreen} />
    </TeacherTab.Navigator>
  );
}

function MainTabs() {
  const { theme } = useTheme();
  const { isExpanded } = useResponsive();
  return (
    <Tab.Navigator
      tabBar={(props) => <AdaptiveStudentTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: isExpanded ? 'left' : 'bottom',
        tabBarStyle: { overflow: 'visible' },
        sceneStyle: { backgroundColor: theme.bg },
        animation: 'none',
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen name="Beranda" component={DashboardScreen} />
      <Tab.Screen name="Belajar" component={StudyHubScreen} />
      <Tab.Screen
        name="SolunaTab"
        component={SolunaTabPlaceholder}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
          },
        }}
      />
      <Tab.Screen name="Ruang" component={StudyRoomScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function ProfileGateErrorScreen() {
  const { theme } = useTheme();
  const { profileError, retryProfileCheck, signOut } = useSyncState();
  const [retrying, setRetrying] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      try {
        sub.remove();
      } catch (e) {}
    };
  }, []);

  const handleRetry = async () => {
    if (retrying || signingOut) return;
    setRetrying(true);
    try {
      await retryProfileCheck();
    } finally {
      setRetrying(false);
    }
  };

  const handleSignOut = async () => {
    if (retrying || signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={[styles.profileErrSafe, { backgroundColor: theme.bg }]} edges={['top', 'bottom']}>
      <View style={styles.profileErrWrap}>
        <View style={styles.bootBrandRow}>
          <BrandLogo size="lg" onDark={theme.isDark} />
        </View>
        <ErrorState
          title="Gagal Memuat Profil"
          reason={
            profileError?.message ||
            'Koneksi ke server terganggu saat memeriksa profil. Periksa internet Anda lalu coba lagi.'
          }
          retryLabel="Coba Lagi"
          onRetry={handleRetry}
          retrying={retrying}
          errorCode={profileError?.code || undefined}
          noTranslate
        />
        <View style={styles.profileErrSignOutWrap}>
          <AppButton
            title="Keluar / Ganti Akun"
            onPress={handleSignOut}
            loading={signingOut}
            disabled={retrying || signingOut}
            variant="secondary"
            leftIcon="log-out-outline"
            fullWidth
            noTranslate
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function RootNavigator() {
  const {
    booting,
    state,
    lastLessonCompletion,
    leagueInfo,
    seasonState,
    avatarStudioOpen,
    setAvatarStudioOpen,
    authSession,
    profileGateStatus,
    profileError,
    pendingGoogleProfile,
    updateProfile,
  } = useSyncState();
  const { theme, languageCode, setThemeMode, syncLanguageFromCloud, updateAccessibility, t } = useTheme();
  const ob = useOnboarding();
  const monetization = useMonetization();
  const [rankUpInfo, setRankUpInfo] = useState(null);
  const [streakCelebratedEventId, setStreakCelebratedEventId] = useState(null);
  const [navReady, setNavReady] = useState(false);
  const [navResetKey, setNavResetKey] = useState(0);
  const [pendingDeepLinkTick, setPendingDeepLinkTick] = useState(0);
  const pendingDeepLinkUrlRef = useRef(null);
  const lastHandledDeepLinkRef = useRef({ url: '', at: 0 });
  const prevLeagueRef = useRef(null);
  const splashHiddenRef = useRef(false);
  const lastLessonCompletionIdRef = useRef(null);
  lastLessonCompletionIdRef.current = lastLessonCompletion?.id || null;

  useEffect(() => {
    setStreakCelebratedEventId(null);
  }, [state?.user?.id]);

  const handleStreakCelebrationOpened = useCallback(() => {
    setStreakCelebratedEventId(lastLessonCompletionIdRef.current || '__session__');
  }, []);

  useEffect(() => {
    if (!ob) return undefined;
    ob.setNavigationRef?.(navigationRef);
    return () => {
      ob.setNavigationRef?.(null);
    };
  }, [ob]);

  const hasRootModalOpen = Boolean(
    avatarStudioOpen || rankUpInfo || seasonState?.pendingResetNotice
  );

  useEffect(() => {
    ob?.setBlockingModal?.('root_modals', hasRootModalOpen);
    return () => {
      ob?.setBlockingModal?.('root_modals', false);
    };
  }, [hasRootModalOpen, ob]);

  // Tangkap deep link Widget Android (cold-start & warm-start) sejak awal sebelum booting selesai
  useEffect(() => {
    let active = true;
    const enqueueUrl = (rawUrl) => {
      if (!active || typeof rawUrl !== 'string') return;
      const clean = rawUrl.trim();
      if (!clean || isOAuthCallbackUrl(clean) || !/^ekopuncak:\/\//i.test(clean)) return;
      const now = Date.now();
      if (
        lastHandledDeepLinkRef.current.url === clean &&
        now - lastHandledDeepLinkRef.current.at < 700
      ) {
        return;
      }
      pendingDeepLinkUrlRef.current = clean;
      setPendingDeepLinkTick((n) => n + 1);
    };

    Linking.getInitialURL()
      .then((initialUrl) => {
        if (initialUrl) enqueueUrl(initialUrl);
      })
      .catch(() => {});

    const sub = Linking.addEventListener('url', ({ url }) => {
      if (url) enqueueUrl(url);
    });

    return () => {
      active = false;
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, []);

  const hasActiveSession = Boolean(authSession?.userId);
  const showProfileError =
    hasActiveSession && (profileGateStatus === 'error' || Boolean(profileError));
  const showCompleteProfile =
    hasActiveSession &&
    !showProfileError &&
    (profileGateStatus === 'needs_onboarding' || Boolean(pendingGoogleProfile));
  const showProfileLoading =
    hasActiveSession &&
    !showProfileError &&
    !showCompleteProfile &&
    profileGateStatus === 'loading' &&
    !state?.user?.id;
  const isMainSessionReady =
    Boolean(state?.user?.id) &&
    !showProfileError &&
    !showCompleteProfile &&
    !showProfileLoading;

  // Eksekusi deep link tertunda segera setelah sesi pengguna & NavigationContainer siap
  useEffect(() => {
    const queuedUrl = pendingDeepLinkUrlRef.current;
    if (!queuedUrl || booting || !navReady || !isMainSessionReady || !navigationRef.isReady()) {
      return;
    }
    if (state?.user?.role === 'teacher') {
      pendingDeepLinkUrlRef.current = null;
      return;
    }
    const target = parseEkoPuncakDeepLink(queuedUrl);
    pendingDeepLinkUrlRef.current = null;
    if (!target) return;
    lastHandledDeepLinkRef.current = { url: queuedUrl, at: Date.now() };
    try {
      navigationRef.navigate(target.route, target.params);
    } catch (e) {}
  }, [booting, isMainSessionReady, navReady, pendingDeepLinkTick, state?.user?.role]);

  const hideNativeSplashOnce = useCallback(() => {
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    try {
      SplashScreen.hideAsync().catch(() => {});
    } catch (e) {}
  }, []);

  /* Pastikan native splash screen tidak pernah tertahan apabila event layout tertunda */
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      hideNativeSplashOnce();
    }, 1500);
    return () => clearTimeout(fallbackTimer);
  }, [hideNativeSplashOnce]);

  useEffect(() => {
    if (!booting) {
      hideNativeSplashOnce();
    }
  }, [booting, hideNativeSplashOnce]);

  const latestWidgetSyncRef = useRef({
    booting: true,
    isStudentReady: false,
    state: null,
    languageCode: 'id',
  });
  latestWidgetSyncRef.current = {
    booting,
    isStudentReady: Boolean(!booting && state?.user?.id && state?.user?.role !== 'teacher'),
    state,
    languageCode,
  };

  /* Sinkronisasi live snapshot Widget Android setiap kali progres/aktivitas harian/bahasa berubah */
  useEffect(() => {
    if (booting || !state?.user?.id || state?.user?.role === 'teacher') return;
    const snap = buildWidgetSnapshotFromState(state, languageCode);
    refreshAllEkoPuncakWidgets(snap).catch(() => {});
  }, [
    booting,
    state?.user?.id,
    state?.user?.role,
    state?.user?.name,
    state?.user?.streak,
    state?.user?.last_active_date,
    state?.user?.active_dates?.length,
    state?.user?.streakFrozen,
    state?.user?.freezeValidUntilWib,
    state?.user?.dailyTarget,
    state?.counters?.xpToday,
    state?.grade,
    state?.user?.kelas,
    state?.prefs?.streakFreeze,
    state?.prefs?.freezeValidUntilWib,
    languageCode,
  ]);

  /* Refresh paksa Widget Android setiap kali aplikasi kembali ke foreground (tahan pembatasan background HyperOS/MIUI) */
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') return;
      const cur = latestWidgetSyncRef.current;
      if (!cur.isStudentReady || !cur.state) return;
      const snap = buildWidgetSnapshotFromState(cur.state, cur.languageCode);
      refreshAllEkoPuncakWidgets(snap).catch(() => {});
    });
    return () => {
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, []);

  /* Selebrasi Naik Liga otomatis saat XP menembus kasta baru */
  useEffect(() => {
    const uid = state?.user?.id;
    if (booting || !uid || !leagueInfo) return;
    if (!prevLeagueRef.current || prevLeagueRef.current.userId !== uid) {
      prevLeagueRef.current = { userId: uid, order: leagueInfo.order || 1, name: leagueInfo.name };
      return;
    }
    if ((leagueInfo.order || 1) > prevLeagueRef.current.order) {
      setRankUpInfo({ newTier: leagueInfo, prevTierName: prevLeagueRef.current.name });
      triggerHaptic('success');
    }
    prevLeagueRef.current = { userId: uid, order: leagueInfo.order || 1, name: leagueInfo.name };
  }, [booting, state?.user?.id, leagueInfo]);

  /* Sinkronkan preferensi Haptics & SFX ke pengendali terpusat */
  useEffect(() => {
    setHapticPreferences({ enabled: state?.prefs?.haptics !== false });
    if (typeof state?.prefs?.sound === 'boolean') {
      setAudioPreferences({ sfx: state.prefs.sound });
    }
  }, [state?.prefs?.haptics, state?.prefs?.sound]);

  /* Sinkronkan preferensi cloud (theme_mode, language / language_code, accessibility) ke ThemeContext */
  useEffect(() => {
    const p = state?.prefs;
    if (!p) return;
    if (p.theme_mode) setThemeMode(p.theme_mode);
    const cloudLang = p.language || p.language_code;
    if (cloudLang) syncLanguageFromCloud(cloudLang);
    if (p.accessibility && typeof p.accessibility === 'object') {
      updateAccessibility(p.accessibility);
    }
  }, [state?.prefs?.theme_mode, state?.prefs?.language, state?.prefs?.language_code, state?.prefs?.accessibility?.textSize, state?.prefs?.accessibility?.highContrast, state?.prefs?.accessibility?.reduceMotion, setThemeMode, syncLanguageFromCloud, updateAccessibility]);

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: Boolean(theme.isDark),
      colors: {
        ...DefaultTheme.colors,
        primary: theme.accent,
        background: theme.bg,
        card: theme.tabBg,
        text: theme.text,
        border: theme.borderSubtle || theme.border,
        notification: theme.accent,
      },
    }),
    [theme]
  );

  const handleErrorBoundaryError = useCallback(() => {
    releaseExamGuardScreenCaptureAsync().catch(() => {});
    ob?.setBlockingModal?.('exam_guard_active', false);
    monetization?.setExamGuardActive?.(false);
  }, [monetization, ob]);

  const handleErrorBoundaryReset = useCallback(() => {
    releaseExamGuardScreenCaptureAsync().catch(() => {});
    ob?.setBlockingModal?.('exam_guard_active', false);
    monetization?.setExamGuardActive?.(false);
    monetization?.closeModals?.();
    pendingDeepLinkUrlRef.current = null;
    setAvatarStudioOpen(false);
    setRankUpInfo(null);
    setStreakCelebratedEventId(null);
    setNavReady(false);
    setNavResetKey((prev) => prev + 1);
  }, [monetization, ob, setAvatarStudioOpen]);

  const homeRouteName = state?.user?.role === 'teacher' ? 'TeacherTabs' : 'MainTabs';
  const homeRouteParams = useMemo(
    () => (state?.user?.role === 'teacher' ? { screen: 'Ringkasan' } : { screen: 'Beranda' }),
    [state?.user?.role]
  );

  if (booting || showProfileLoading) {
    return (
      <View
        onLayout={hideNativeSplashOnce}
        style={[styles.bootWrap, { backgroundColor: theme.bg }]}
      >
        <StatusBar style={theme.statusBarStyle} />
        <View style={styles.bootBrandRow}>
          <BrandLogo size="lg" onDark={theme.isDark} />
        </View>
        <DashboardSkeleton />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={theme.statusBarStyle} />
      <ErrorBoundary
        theme={theme}
        navigationRef={navigationRef}
        homeRouteName={homeRouteName}
        homeRouteParams={homeRouteParams}
        onError={handleErrorBoundaryError}
        onBeforeReset={handleErrorBoundaryReset}
      >
        <NavigationContainer
          key={`nav-${navResetKey}`}
          ref={navigationRef}
          linking={NAV_LINKING}
          theme={navTheme}
          onReady={() => setNavReady(true)}
        >
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.bg },
            }}
          >
            {showProfileError ? (
              <Stack.Screen
                name="ProfileGateError"
                component={ProfileGateErrorScreen}
                options={{ gestureEnabled: false, headerBackVisible: false }}
              />
            ) : showCompleteProfile ? (
              <Stack.Screen
                name="CompleteProfile"
                component={CompleteProfileScreen}
                options={{ gestureEnabled: false, headerBackVisible: false }}
              />
            ) : !isMainSessionReady ? (
              <>
                <Stack.Screen name="WelcomeOnboarding" component={WelcomeOnboardingScreen} />
                <Stack.Screen name="Auth" component={AuthScreen} />
              </>
            ) : state?.user?.role === 'teacher' ? (
              <>
                <Stack.Screen name="TeacherTabs" component={TeacherTabs} />
                <Stack.Screen
                  name="ClassExam"
                  component={ClassAssignmentExamScreen}
                  options={{
                    animation: 'slide_from_bottom',
                    gestureEnabled: false,
                    headerBackVisible: false,
                  }}
                />
              </>
            ) : (
              <>
                <Stack.Screen name="MainTabs" component={MainTabs} />
                <Stack.Screen name="EkoTutor" component={TutorScreen} />
                <Stack.Screen name="Learning" component={LearningScreen} />
                <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
                <Stack.Screen name="Settings" component={SettingsScreen} />
                <Stack.Screen
                  name="Soluna"
                  component={SolunaScreen}
                  options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
                />
                <Stack.Screen
                  name="ClassExam"
                  component={ClassAssignmentExamScreen}
                  options={{
                    animation: 'slide_from_bottom',
                    gestureEnabled: false,
                    headerBackVisible: false,
                  }}
                />
                {/* Backward-compatible legacy route bridges (zero dead routes) */}
                <Stack.Screen name="Gunung" component={LegacyGunungBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="Mountain" component={LegacyGunungBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="Materials" component={LegacyMaterialsBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="BankSoal" component={LegacyBankSoalBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="QuestionBank" component={LegacyBankSoalBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="Room" component={LegacyRoomBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="Liga" component={LegacyLigaBridge} options={{ animation: 'none' }} />
                <Stack.Screen name="Tutor" component={LegacyTutorBridge} options={{ animation: 'none' }} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>

        {isMainSessionReady && state?.user?.role !== 'teacher' ? (
          <>
            <AvatarStudioModal
              visible={avatarStudioOpen && !ob?.examGuardActive}
              user={state.user}
              onSave={(payload) => updateProfile(payload)}
              onClose={() => setAvatarStudioOpen(false)}
            />
            <RankUpCelebrationModal
              visible={Boolean(rankUpInfo) && !ob?.examGuardActive}
              newTier={rankUpInfo?.newTier}
              prevTierName={rankUpInfo?.prevTierName}
              onClose={() => setRankUpInfo(null)}
            />
            {!ob?.examGuardActive ? <StudentSetupModal /> : null}
            {!ob?.examGuardActive ? <NewUserOnboardingModal /> : null}
          </>
        ) : null}

        {isMainSessionReady && !ob?.examGuardActive ? (
          <AdaptiveGuideModal navigationRef={navigationRef} />
        ) : null}

        {isMainSessionReady ? <MonetizationModals /> : null}
        <StreakCelebrationHost
          isMainSessionReady={isMainSessionReady}
          hasRootModalOpen={hasRootModalOpen}
          onCelebrationOpened={handleStreakCelebrationOpened}
        />
        <WidgetPromptHost
          isMainSessionReady={isMainSessionReady}
          hasRootModalOpen={hasRootModalOpen}
          streakCelebratedEventId={streakCelebratedEventId}
        />
      </ErrorBoundary>
    </View>
  );
}

export default function App() {
  const [rootResetKey, setRootResetKey] = useState(0);

  const handleOuterBoundaryError = useCallback(() => {
    try {
      SplashScreen.hideAsync().catch(() => {});
    } catch (e) {}
    releaseExamGuardScreenCaptureAsync().catch(() => {});
  }, []);

  const handleOuterBoundaryReset = useCallback(() => {
    try {
      SplashScreen.hideAsync().catch(() => {});
    } catch (e) {}
    releaseExamGuardScreenCaptureAsync().catch(() => {});
    setRootResetKey((prev) => prev + 1);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary
          onError={handleOuterBoundaryError}
          onBeforeReset={handleOuterBoundaryReset}
          title="Aplikasi mengalami gangguan"
          description="Sesi dihentikan sementara agar aplikasi tidak tertutup paksa. Progres belajarmu tetap tersimpan aman."
          actionLabel="Muat Ulang Aplikasi"
          actionIcon="refresh-outline"
        >
          <ThemeProvider key={`root-providers-${rootResetKey}`}>
            <SyncStateProvider>
              <OnboardingProvider>
                <MonetizationProvider>
                  <RootNavigator />
                </MonetizationProvider>
              </OnboardingProvider>
            </SyncStateProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bootWrap: {
    flex: 1,
    paddingTop: 56,
    gap: 16,
  },
  bootBrandRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileErrSafe: {
    flex: 1,
  },
  profileErrWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },
  profileErrSignOutWrap: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  tabBar: {
    height: 64,
    paddingTop: 6,
    paddingBottom: 8,
    borderTopWidth: 1,
    elevation: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },
  studentTabBar: {
    height: 68,
    paddingTop: 6,
    paddingBottom: 10,
    borderTopWidth: 1,
  },
  studentTabShadow: {
    elevation: 6,
    shadowColor: '#0F1B17',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
  },
  studentTabItem: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingTop: 2,
    paddingHorizontal: 2,
  },
  studentIconPill: {
    width: 44,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solunaPinePill: {
    width: 48,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  studentTabLabel: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 3,
    textAlign: 'center',
  },
  tabItem: {
    paddingTop: 2,
    paddingHorizontal: 0,
    minWidth: 0,
  },
  solunaRedirectFallback: {
    flex: 1,
    backgroundColor: '#050814',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconPill: {
    width: 36,
    height: 29,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solunaTabPill: {
    borderWidth: 1,
    position: 'relative',
  },
  badge3D: {
    position: 'absolute',
    top: -5,
    right: -8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge3DTxt: {
    color: '#FFFFFF',
    fontSize: 7.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  tabLabel: {
    fontSize: 9,
    lineHeight: 12,
    marginTop: 2,
    letterSpacing: -0.2,
    textAlign: 'center',
    width: '100%',
  },
});

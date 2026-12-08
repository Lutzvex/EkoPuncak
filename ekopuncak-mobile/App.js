import './src/config/expo-runtime-shim';
import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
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
import { OnboardingProvider } from './src/context/OnboardingContext';
import { AdaptiveGuideModal, StudentSetupModal } from './src/components/OnboardingComponents';
import AvatarStudioModal from './src/components/AvatarStudioModal';
import BrandLogo from './src/components/BrandLogo';
import CompleteGoogleProfileModal from './src/components/CompleteGoogleProfileModal';
import { RankUpCelebrationModal } from './src/components/LeagueRankEmblem';
import { WidgetPinPromptModal } from './src/components/WidgetShowcase';
import {
  buildWidgetSnapshotFromState,
  getWidgetPromptMeta,
} from './src/widgets/widgetStorage';
import { refreshAllEkoPuncakWidgets } from './src/widgets/widgetTaskHandler';
import AuthScreen from './src/screens/AuthScreen';
import WelcomeOnboardingScreen from './src/screens/WelcomeOnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import LearningScreen from './src/screens/LearningScreen';
import MountainScreen from './src/screens/MountainScreen';
import QuestionBankScreen from './src/screens/QuestionBankScreen';
import TutorScreen from './src/screens/TutorScreen';
import StudyRoomScreen from './src/screens/StudyRoomScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SolunaScreen from './src/screens/SolunaScreen';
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

function SolunaTabPlaceholder({ navigation }) {
  useEffect(() => {
    const parent = navigation?.getParent?.();
    if (parent && typeof parent.navigate === 'function') {
      parent.navigate('Soluna');
    }
  }, [navigation]);

  return (
    <View style={styles.solunaRedirectFallback}>
      <ActivityIndicator size="small" color="#38BDF8" />
    </View>
  );
}

const isOAuthCallbackUrl = (url) =>
  typeof url === 'string' && /^ekopuncak:\/\/auth-callback(?:[/?#]|$)/i.test(url.trim());

const NAV_LINKING = {
  prefixes: ['ekopuncak://'],
  async getInitialURL() {
    try {
      const url = await Linking.getInitialURL();
      if (!url || isOAuthCallbackUrl(url)) return null;
      return url;
    } catch (e) {
      return null;
    }
  },
  subscribe(listener) {
    const sub = Linking.addEventListener('url', ({ url }) => {
      if (!url || isOAuthCallbackUrl(url)) return;
      listener(url);
    });
    return () => {
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  },
  config: {
    screens: {
      MainTabs: {
        screens: {
          Beranda: 'dashboard',
          Gunung: 'mountain',
          BankSoal: 'question-bank',
          EkoTutor: 'tutor',
          Room: 'room',
          Liga: 'leaderboard',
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
      Learning: 'learning',
      Settings: 'settings',
      Soluna: 'soluna',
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
  const { theme, t } = useTheme();
  const insets = useSafeAreaInsets();
  const tabLabels = {
    Beranda: t('nav.home'),
    Gunung: t('nav.mountainShort'),
    BankSoal: t('nav.questionBankShort'),
    EkoTutor: 'Tutor',
    SolunaTab: 'Soluna',
    Room: t('nav.roomShort'),
    Liga: t('nav.leagueShort'),
  };
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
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
        tabBarLabel: ({ focused, color }) => {
          const isSoluna = route.name === 'SolunaTab';
          const labelColor = isSoluna ? (theme.isDark ? '#C4B5FD' : '#6D28D9') : color;
          return (
            <Text
              style={[
                styles.tabLabel,
                { color: labelColor, fontWeight: focused || isSoluna ? '700' : '600' },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              maxFontSizeMultiplier={1.05}
              ellipsizeMode="clip"
            >
              {tabLabels[route.name] || route.name}
            </Text>
          );
        },
        tabBarIcon: ({ color, focused }) => {
          if (route.name === 'SolunaTab') {
            return (
              <View
                style={[
                  styles.tabIconPill,
                  styles.solunaTabPill,
                  {
                    backgroundColor: theme.isDark ? 'rgba(139, 92, 246, 0.22)' : '#F5F3FF',
                    borderColor: theme.isDark ? 'rgba(167, 139, 250, 0.4)' : '#DDD6FE',
                  },
                ]}
              >
                <SunMoonIcon size={18} color={theme.isDark ? '#C4B5FD' : '#7C3AED'} strokeWidth={2.1} />
                <View style={[styles.badge3D, { backgroundColor: theme.isDark ? '#7C3AED' : '#6D28D9' }]}>
                  <Text style={styles.badge3DTxt}>3D</Text>
                </View>
              </View>
            );
          }
          const iconMap = {
            Beranda: focused ? 'home' : 'home-outline',
            Gunung: focused ? 'trail-sign' : 'trail-sign-outline',
            BankSoal: focused ? 'library' : 'library-outline',
            EkoTutor: focused ? 'sparkles' : 'sparkles-outline',
            Room: focused ? 'people' : 'people-outline',
            Liga: focused ? 'trophy' : 'trophy-outline',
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
              <Ionicons name={iconMap[route.name] || 'ellipse'} size={20} color={color} />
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
      <Tab.Screen name="Beranda" component={DashboardScreen} />
      <Tab.Screen name="Gunung" component={MountainScreen} />
      <Tab.Screen name="BankSoal" component={QuestionBankScreen} />
      <Tab.Screen name="EkoTutor" component={TutorScreen} />
      <Tab.Screen
        name="SolunaTab"
        component={SolunaTabPlaceholder}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            Haptics.selectionAsync().catch(() => {});
            const parentNav = navigation.getParent?.();
            if (parentNav && typeof parentNav.navigate === 'function') {
              parentNav.navigate('Soluna');
            } else {
              navigation.navigate('Soluna');
            }
          },
        })}
      />
      <Tab.Screen name="Room" component={StudyRoomScreen} />
      <Tab.Screen name="Liga" component={LeaderboardScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const {
    booting,
    state,
    leagueInfo,
    avatarStudioOpen,
    setAvatarStudioOpen,
    pendingGoogleProfile,
    completeGoogleStudentProfile,
    cancelPendingGoogleProfile,
    updateProfile,
  } = useSyncState();
  const { theme, languageCode, setThemeMode, syncLanguageFromCloud, updateAccessibility, t } = useTheme();
  const [rankUpInfo, setRankUpInfo] = useState(null);
  const [widgetPromptOpen, setWidgetPromptOpen] = useState(false);
  const prevLeagueRef = useRef(null);
  const widgetPromptCheckedRef = useRef(false);
  const splashHiddenRef = useRef(false);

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

  /* Sinkronisasi live snapshot Widget Android setiap kali progres/bahasa/target XP berubah */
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
    state?.user?.dailyTarget,
    state?.counters?.xpToday,
    state?.grade,
    state?.user?.kelas,
    state?.prefs?.streakFreeze,
    languageCode,
  ]);

  /* Tampilkan ajakan cerdas 1x saja setelah siswa mencapai streak >= 1 atau menyelesaikan aktivitas pertama */
  useEffect(() => {
    if (booting || Platform.OS !== 'android') return;
    if (!state?.user?.id || state?.user?.role === 'teacher') return;
    if (widgetPromptCheckedRef.current) return;

    const streakVal = Number(state?.user?.streak) || 0;
    const xpTodayVal = Number(state?.counters?.xpToday) || 0;
    const quizCount = Number(state?.counters?.quizDay) || 0;
    const videoCount = Array.isArray(state?.videosWatched) ? state.videosWatched.length : 0;
    const pdfCount = Array.isArray(state?.pdfsRead) ? state.pdfsRead.length : 0;
    const hasMilestone = streakVal >= 1 || xpTodayVal > 0 || quizCount > 0 || videoCount > 0 || pdfCount > 0;
    if (!hasMilestone) return;

    widgetPromptCheckedRef.current = true;
    getWidgetPromptMeta()
      .then((meta) => {
        if (!meta.dismissed && !meta.pinned) {
          setWidgetPromptOpen(true);
        }
      })
      .catch(() => {});
  }, [
    booting,
    state?.user?.id,
    state?.user?.role,
    state?.user?.streak,
    state?.counters?.xpToday,
    state?.counters?.quizDay,
    state?.videosWatched?.length,
    state?.pdfsRead?.length,
  ]);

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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    prevLeagueRef.current = { userId: uid, order: leagueInfo.order || 1, name: leagueInfo.name };
  }, [booting, state?.user?.id, leagueInfo]);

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

  if (booting) {
    return (
      <View
        onLayout={hideNativeSplashOnce}
        style={[styles.bootWrap, { backgroundColor: theme.isDark ? '#0B1120' : '#FFFFFF' }]}
      >
        <StatusBar style={theme.statusBarStyle} />
        <BrandLogo size="xl" onDark={theme.isDark} style={{ marginBottom: 6 }} />
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={[styles.bootTxt, { color: theme.muted }]}>{t('mobile.booting')}</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme.statusBarStyle} />
      <NavigationContainer ref={navigationRef} linking={NAV_LINKING}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!state?.user?.id ? (
            <>
              <Stack.Screen name="WelcomeOnboarding" component={WelcomeOnboardingScreen} />
              <Stack.Screen name="Auth" component={AuthScreen} />
            </>
          ) : state?.user?.role === 'teacher' ? (
            <>
              <Stack.Screen name="TeacherTabs" component={TeacherTabs} />
              <Stack.Screen
                name="Soluna"
                component={SolunaScreen}
                options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="MainTabs" component={MainTabs} />
              <Stack.Screen name="Learning" component={LearningScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
              <Stack.Screen
                name="Soluna"
                component={SolunaScreen}
                options={{ animation: 'fade_from_bottom', gestureEnabled: false }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>

      {!state?.user?.id && Boolean(pendingGoogleProfile) ? (
        <CompleteGoogleProfileModal
          visible={Boolean(pendingGoogleProfile)}
          pendingProfile={pendingGoogleProfile}
          onSubmit={completeGoogleStudentProfile}
          onCancel={cancelPendingGoogleProfile}
        />
      ) : null}

      {state?.user?.id && state?.user?.role !== 'teacher' ? (
        <>
          <AvatarStudioModal
            visible={avatarStudioOpen}
            user={state.user}
            onSave={(payload) => updateProfile(payload)}
            onClose={() => setAvatarStudioOpen(false)}
          />
          <RankUpCelebrationModal
            visible={Boolean(rankUpInfo)}
            newTier={rankUpInfo?.newTier}
            prevTierName={rankUpInfo?.prevTierName}
            onClose={() => setRankUpInfo(null)}
          />
          <WidgetPinPromptModal
            visible={widgetPromptOpen}
            onClose={() => setWidgetPromptOpen(false)}
          />
          <StudentSetupModal />
        </>
      ) : null}

      {state?.user?.id ? <AdaptiveGuideModal navigationRef={navigationRef} /> : null}
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SyncStateProvider>
            <OnboardingProvider>
              <RootNavigator />
            </OnboardingProvider>
          </SyncStateProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bootWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  bootTxt: { fontSize: 14, fontWeight: '800' },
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

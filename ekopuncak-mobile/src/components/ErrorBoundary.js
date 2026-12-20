import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  getCardShadow,
  LIGHT_THEME_COLORS,
  MIN_TOUCH_TARGET,
  radius,
  spacing,
  typography,
} from '../theme/tokens';

function formatConciseError(error) {
  if (!error) return 'Terjadi kesalahan yang tidak terduga.';
  const name = typeof error.name === 'string' && error.name.trim() ? error.name.trim() : 'Error';
  const rawMsg =
    typeof error.message === 'string' && error.message.trim()
      ? error.message.trim()
      : String(error);
  const singleLine = rawMsg.replace(/\s+/g, ' ').trim();
  const combined = singleLine.startsWith(name) ? singleLine : `${name}: ${singleLine}`;
  return combined.length > 180 ? `${combined.slice(0, 177)}...` : combined;
}

function extractFirstComponentFrame(componentStack) {
  if (typeof componentStack !== 'string' || !componentStack.trim()) return '';
  const lines = componentStack
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const first = lines[0] || '';
  return first.length > 96 ? `${first.slice(0, 93)}...` : first;
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorSummary: '',
      errorLocation: '',
    };
    this.handleRecoverHome = this.handleRecoverHome.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorSummary: formatConciseError(error),
    };
  }

  componentDidCatch(error, errorInfo) {
    const location = extractFirstComponentFrame(errorInfo?.componentStack);
    if (location) {
      this.setState({ errorLocation: location });
    }
    if (typeof this.props.onError === 'function') {
      try {
        this.props.onError(error, errorInfo);
      } catch (e) {}
    }
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.error('[ErrorBoundary]', error, errorInfo?.componentStack || '');
    }
  }

  handleRecoverHome() {
    const {
      navigationRef,
      homeRouteName = 'MainTabs',
      homeRouteParams = { screen: 'Beranda' },
      onBeforeReset,
    } = this.props;

    // Keluar dari screen yang bermasalah terlebih dahulu sebelum mereset state error
    try {
      if (navigationRef && typeof navigationRef.isReady === 'function' && navigationRef.isReady()) {
        if (typeof navigationRef.resetRoot === 'function') {
          navigationRef.resetRoot({
            index: 0,
            routes: [{ name: homeRouteName, params: homeRouteParams }],
          });
        } else if (typeof navigationRef.navigate === 'function') {
          navigationRef.navigate(homeRouteName, homeRouteParams);
        }
      }
    } catch (e) {}

    try {
      if (typeof onBeforeReset === 'function') {
        onBeforeReset();
      }
    } catch (e) {}

    this.setState({
      hasError: false,
      errorSummary: '',
      errorLocation: '',
    });
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const theme = this.props.theme && typeof this.props.theme === 'object'
      ? this.props.theme
      : LIGHT_THEME_COLORS;
    const isDark = Boolean(theme.isDark);
    const cardShadow = getCardShadow(isDark);
    const title =
      typeof this.props.title === 'string' && this.props.title.trim()
        ? this.props.title
        : 'Halaman gagal ditampilkan';
    const description =
      typeof this.props.description === 'string' && this.props.description.trim()
        ? this.props.description
        : 'Tampilan ini dihentikan sementara agar aplikasi tidak tertutup paksa. Progres belajarmu tetap tersimpan aman.';
    const actionLabel =
      typeof this.props.actionLabel === 'string' && this.props.actionLabel.trim()
        ? this.props.actionLabel
        : 'Kembali ke Beranda';
    const actionIcon =
      typeof this.props.actionIcon === 'string' && this.props.actionIcon.trim()
        ? this.props.actionIcon
        : 'home-outline';
    const diagnosticLine = this.state.errorLocation
      ? `${this.state.errorSummary} (${this.state.errorLocation})`
      : this.state.errorSummary;

    return (
      <SafeAreaView
        style={[styles.safeRoot, { backgroundColor: theme.bg || LIGHT_THEME_COLORS.bg }]}
        edges={['top', 'bottom']}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            accessibilityRole="alert"
            style={[
              styles.card,
              {
                backgroundColor: theme.surface || LIGHT_THEME_COLORS.surface,
                borderColor: theme.border || LIGHT_THEME_COLORS.border,
              },
              cardShadow,
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: theme.dangerSoft || LIGHT_THEME_COLORS.dangerSoft,
                  borderColor: theme.dangerBorder || LIGHT_THEME_COLORS.dangerBorder,
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={28}
                color={theme.danger || LIGHT_THEME_COLORS.danger}
              />
            </View>

            <Text
              accessibilityRole="header"
              style={[
                typography.h2,
                styles.title,
                { color: theme.text || LIGHT_THEME_COLORS.text },
              ]}
            >
              {title}
            </Text>

            <Text
              style={[
                typography.bodySmall,
                styles.description,
                { color: theme.textSecondary || LIGHT_THEME_COLORS.textSecondary },
              ]}
            >
              {description}
            </Text>

            {diagnosticLine ? (
              <View
                style={[
                  styles.diagBox,
                  {
                    backgroundColor: theme.bgSoft || LIGHT_THEME_COLORS.bgSoft,
                    borderColor: theme.border || LIGHT_THEME_COLORS.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    styles.diagLabel,
                    { color: theme.textSecondary || LIGHT_THEME_COLORS.textSecondary },
                  ]}
                >
                  Ringkasan error
                </Text>
                <Text
                  selectable
                  numberOfLines={4}
                  style={[
                    typography.caption,
                    typography.mono,
                    styles.diagText,
                    { color: theme.textSecondary || LIGHT_THEME_COLORS.textSecondary },
                  ]}
                >
                  {diagnosticLine}
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={this.handleRecoverHome}
              accessibilityRole="button"
              accessibilityLabel={actionLabel}
              style={({ pressed }) => [
                styles.ctaBtn,
                {
                  backgroundColor: pressed
                    ? (theme.accentPressed || LIGHT_THEME_COLORS.accentPressed)
                    : (theme.accent || LIGHT_THEME_COLORS.accent),
                  borderColor: theme.accent || LIGHT_THEME_COLORS.accent,
                  borderBottomColor: theme.accentEdge || LIGHT_THEME_COLORS.accentEdge,
                  borderBottomWidth: pressed ? 2 : 4,
                  transform: pressed ? [{ translateY: 2 }] : [],
                },
              ]}
            >
              <Ionicons
                name={actionIcon}
                size={18}
                color={theme.onAccent || LIGHT_THEME_COLORS.onAccent}
              />
              <Text
                style={[
                  typography.label,
                  styles.ctaText,
                  { color: theme.onAccent || LIGHT_THEME_COLORS.onAccent },
                ]}
              >
                {actionLabel}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.inner,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  diagBox: {
    width: '100%',
    borderRadius: radius.badge,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  diagLabel: {
    fontWeight: '700',
  },
  diagText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  ctaBtn: {
    width: '100%',
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.inner,
    borderWidth: 1,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
});

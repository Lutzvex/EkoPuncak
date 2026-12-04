// Shared Account Security card (Change Email & Change Password) for Mobile Student & Teacher settings.
import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';

function mapSecurityErr(code, t) {
  switch (code) {
    case 'CURRENT_PASSWORD_REQUIRED':
      return t('accountSec.errCurrentPasswordRequired');
    case 'WRONG_CURRENT_PASSWORD':
      return t('accountSec.errWrongCurrentPassword');
    case 'PASSWORD_MIN_LENGTH':
      return t('accountSec.errPasswordMinLength');
    case 'PASSWORD_MISMATCH':
      return t('accountSec.errPasswordMismatch');
    case 'PASSWORD_SAME':
      return t('accountSec.errPasswordSame');
    case 'INVALID_EMAIL':
      return t('accountSec.errInvalidEmail');
    case 'SAME_EMAIL':
      return t('accountSec.errSameEmail');
    case 'EMAIL_TAKEN':
      return t('accountSec.errEmailTaken');
    case 'RATE_LIMITED':
      return t('accountSec.errRateLimit');
    case 'SESSION_EXPIRED':
      return t('accountSec.errSessionExpired');
    default:
      return t('accountSec.errGeneric');
  }
}

export default function AccountSecurityCard() {
  const { state, getAccountSecurityInfo, changePassword, changeEmail } = useSyncState();
  const { theme, t, showToast } = useTheme();
  const userEmailFallback = String(state?.user?.email || '').trim().toLowerCase();

  const [secInfo, setSecInfo] = useState({
    isCloudSession: true,
    isGoogleOnly: false,
    isOAuthOnly: false,
    email: userEmailFallback,
    pendingNewEmail: '',
  });

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurPwd, setShowCurPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdStatus, setPwdStatus] = useState(null);

  const [newEmail, setNewEmail] = useState('');
  const [emailVerifyPwd, setEmailVerifyPwd] = useState('');
  const [showEmailPwd, setShowEmailPwd] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);

  const refreshInfo = useCallback(async () => {
    if (typeof getAccountSecurityInfo !== 'function') return;
    try {
      const info = await getAccountSecurityInfo();
      if (info) setSecInfo(info);
    } catch (e) {}
  }, [getAccountSecurityInfo]);

  useEffect(() => {
    refreshInfo();
  }, [refreshInfo, userEmailFallback]);

  const handleUpdatePassword = async () => {
    if (pwdBusy) return;
    if (!secInfo.isOAuthOnly && !curPwd) {
      setPwdStatus({ type: 'error', text: t('accountSec.errCurrentPasswordRequired') });
      return;
    }
    if (newPwd.length < 8) {
      setPwdStatus({ type: 'error', text: t('accountSec.errPasswordMinLength') });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdStatus({ type: 'error', text: t('accountSec.errPasswordMismatch') });
      return;
    }

    setPwdBusy(true);
    setPwdStatus(null);
    const res = await changePassword({
      currentPassword: curPwd,
      newPassword: newPwd,
      confirmPassword: confirmPwd,
    });
    setPwdBusy(false);

    if (res?.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const msg = res.wasOAuthSet ? t('accountSec.passwordSetSuccess') : t('accountSec.passwordUpdatedSuccess');
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdStatus({ type: 'success', text: msg });
      if (typeof showToast === 'function') showToast(msg);
      refreshInfo();
    } else {
      const errTxt = mapSecurityErr(res?.code, t);
      setPwdStatus({ type: 'error', text: errTxt });
      if (typeof showToast === 'function') showToast(errTxt);
    }
  };

  const handleUpdateEmail = async () => {
    if (emailBusy) return;
    const cleanNew = String(newEmail || '').trim().toLowerCase();
    const activeEmail = String(secInfo.email || userEmailFallback || '').trim().toLowerCase();

    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanNew)) {
      setEmailStatus({ type: 'error', text: t('accountSec.errInvalidEmail') });
      return;
    }
    if (cleanNew === activeEmail) {
      setEmailStatus({ type: 'error', text: t('accountSec.errSameEmail') });
      return;
    }
    if (!secInfo.isOAuthOnly && !emailVerifyPwd) {
      setEmailStatus({ type: 'error', text: t('accountSec.errCurrentPasswordRequired') });
      return;
    }

    setEmailBusy(true);
    setEmailStatus(null);
    const res = await changeEmail({
      newEmail: cleanNew,
      currentPassword: emailVerifyPwd,
    });
    setEmailBusy(false);

    if (res?.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const msg = res.immediate
        ? t('accountSec.emailUpdatedImmediate', { email: res.email || cleanNew })
        : t('accountSec.emailChangeSent', { email: res.pendingEmail || cleanNew });
      setNewEmail('');
      setEmailVerifyPwd('');
      setEmailStatus({ type: 'success', text: msg });
      if (!res.immediate) {
        setSecInfo((prev) => ({ ...prev, pendingNewEmail: res.pendingEmail || cleanNew }));
      }
      if (typeof showToast === 'function') showToast(msg);
      refreshInfo();
    } else {
      const errTxt = mapSecurityErr(res?.code, t);
      setEmailStatus({ type: 'error', text: errTxt });
      if (typeof showToast === 'function') showToast(errTxt);
    }
  };

  const displayEmail = secInfo.email || userEmailFallback || '-';

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: theme.accentSoft || '#ECFDF5' }]}>
          <Ionicons name="shield-checkmark-outline" size={20} color={theme.accentDark || '#047857'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.text }]}>{t('accountSec.title')}</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>{t('accountSec.subtitle')}</Text>
        </View>
      </View>

      <View style={[styles.infoBox, { backgroundColor: theme.elevated || theme.inputBg, borderColor: theme.border }]}>
        <Text style={[styles.infoLabel, { color: theme.muted }]}>{t('accountSec.currentEmailLabel')}</Text>
        <Text style={[styles.infoEmail, { color: theme.text }]} numberOfLines={1}>
          {displayEmail}
        </Text>
      </View>

      {secInfo.isOAuthOnly && (
        <View style={[styles.noticeBox, { backgroundColor: theme.indigoSoft || '#EEF2FF', borderColor: theme.indigo || '#6366F1' }]}>
          {secInfo.isGoogleOnly && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
              <Ionicons name="logo-google" size={14} color={theme.indigo || '#4F46E5'} />
              <Text style={{ fontSize: 12, fontWeight: '900', color: theme.indigo || '#4F46E5' }}>
                {t('accountSec.oauthGoogleBadge')}
              </Text>
            </View>
          )}
          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.text, lineHeight: 18 }}>
            {t('accountSec.oauthGoogleNotice')}
          </Text>
        </View>
      )}

      {Boolean(secInfo.pendingNewEmail) && (
        <View style={[styles.noticeBox, { backgroundColor: theme.amberSoft || '#FFFBEB', borderColor: theme.amber || '#D97706' }]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.amberDark || '#B45309', lineHeight: 18 }}>
            {t('accountSec.pendingEmailNotice', { email: secInfo.pendingNewEmail })}
          </Text>
        </View>
      )}

      {/* Section: Change / Set Password */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionHeading, { color: theme.muted }]}>
          {(secInfo.isOAuthOnly ? t('accountSec.setPasswordTitle') : t('accountSec.changePasswordTitle')).toUpperCase()}
        </Text>

        {!secInfo.isOAuthOnly && (
          <>
            <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.currentPasswordLabel')}</Text>
            <View style={[styles.pwdRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
              <TextInput
                value={curPwd}
                onChangeText={setCurPwd}
                secureTextEntry={!showCurPwd}
                autoCapitalize="none"
                placeholder={t('accountSec.currentPasswordPlaceholder')}
                placeholderTextColor={theme.faint || theme.muted}
                style={[styles.pwdInput, { color: theme.text }]}
              />
              <TouchableOpacity onPress={() => setShowCurPwd((v) => !v)} style={styles.eyeBtn}>
                <Ionicons name={showCurPwd ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.muted} />
              </TouchableOpacity>
            </View>
          </>
        )}

        <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.newPasswordLabel')}</Text>
        <View style={[styles.pwdRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <TextInput
            value={newPwd}
            onChangeText={setNewPwd}
            secureTextEntry={!showNewPwd}
            autoCapitalize="none"
            placeholder={t('accountSec.newPasswordPlaceholder')}
            placeholderTextColor={theme.faint || theme.muted}
            style={[styles.pwdInput, { color: theme.text }]}
          />
          <TouchableOpacity onPress={() => setShowNewPwd((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={showNewPwd ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.muted} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.confirmPasswordLabel')}</Text>
        <View style={[styles.pwdRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <TextInput
            value={confirmPwd}
            onChangeText={setConfirmPwd}
            secureTextEntry={!showConfirmPwd}
            autoCapitalize="none"
            placeholder={t('accountSec.confirmPasswordPlaceholder')}
            placeholderTextColor={theme.faint || theme.muted}
            style={[styles.pwdInput, { color: theme.text }]}
          />
          <TouchableOpacity onPress={() => setShowConfirmPwd((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={showConfirmPwd ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.muted} />
          </TouchableOpacity>
        </View>

        {pwdStatus && (
          <View
            style={[
              styles.statusBanner,
              {
                backgroundColor: pwdStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: pwdStatus.type === 'success' ? '#047857' : '#DC2626' }}>
              {pwdStatus.text}
            </Text>
          </View>
        )}

        <TouchableOpacity
          disabled={pwdBusy}
          onPress={handleUpdatePassword}
          activeOpacity={0.85}
          style={[styles.primaryBtn, { opacity: pwdBusy ? 0.65 : 1 }]}
        >
          <Ionicons name="key-outline" size={16} color="#FFFFFF" />
          <Text style={styles.btnTxt}>
            {pwdBusy
              ? t('accountSec.updatingBtn')
              : secInfo.isOAuthOnly
                ? t('accountSec.setPasswordBtn')
                : t('accountSec.savePasswordBtn')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      {/* Section: Change Email */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionHeading, { color: theme.muted }]}>
          {t('accountSec.changeEmailTitle').toUpperCase()}
        </Text>

        <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.newEmailLabel')}</Text>
        <TextInput
          value={newEmail}
          onChangeText={setNewEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={t('accountSec.newEmailPlaceholder')}
          placeholderTextColor={theme.faint || theme.muted}
          style={[styles.textInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
        />

        {!secInfo.isOAuthOnly && (
          <>
            <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.confirmPasswordForEmail')}</Text>
            <View style={[styles.pwdRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
              <TextInput
                value={emailVerifyPwd}
                onChangeText={setEmailVerifyPwd}
                secureTextEntry={!showEmailPwd}
                autoCapitalize="none"
                placeholder={t('accountSec.currentPasswordPlaceholder')}
                placeholderTextColor={theme.faint || theme.muted}
                style={[styles.pwdInput, { color: theme.text }]}
              />
              <TouchableOpacity onPress={() => setShowEmailPwd((v) => !v)} style={styles.eyeBtn}>
                <Ionicons name={showEmailPwd ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.muted} />
              </TouchableOpacity>
            </View>
          </>
        )}

        {emailStatus && (
          <View
            style={[
              styles.statusBanner,
              {
                backgroundColor: emailStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: emailStatus.type === 'success' ? '#047857' : '#DC2626' }}>
              {emailStatus.text}
            </Text>
          </View>
        )}

        <TouchableOpacity
          disabled={emailBusy}
          onPress={handleUpdateEmail}
          activeOpacity={0.85}
          style={[styles.indigoBtn, { opacity: emailBusy ? 0.65 : 1 }]}
        >
          <Ionicons name="mail-outline" size={16} color="#FFFFFF" />
          <Text style={styles.btnTxt}>
            {emailBusy ? t('accountSec.updatingBtn') : t('accountSec.saveEmailBtn')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1.5, padding: 15, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '900' },
  subtitle: { fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  infoBox: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 2 },
  infoLabel: { fontSize: 11, fontWeight: '800' },
  infoEmail: { fontSize: 13.5, fontWeight: '800' },
  noticeBox: { borderRadius: 12, borderWidth: 1.2, padding: 11 },
  sectionBlock: { gap: 4 },
  sectionHeading: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5, marginBottom: 2 },
  label: { fontSize: 11.5, fontWeight: '800', marginTop: 6, marginBottom: 4 },
  textInput: { height: 44, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, fontSize: 13.5, fontWeight: '700' },
  pwdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
  },
  pwdInput: { flex: 1, fontSize: 13.5, fontWeight: '700', height: '100%' },
  eyeBtn: { paddingHorizontal: 8, paddingVertical: 6 },
  statusBanner: { borderRadius: 10, paddingHorizontal: 11, paddingVertical: 8, marginTop: 8 },
  divider: { height: 1, marginVertical: 2 },
  primaryBtn: {
    marginTop: 10,
    backgroundColor: '#059669',
    borderRadius: 13,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  indigoBtn: {
    marginTop: 10,
    backgroundColor: '#4F46E5',
    borderRadius: 13,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  btnTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

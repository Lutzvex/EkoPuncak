// Modal Konfirmasi & Verifikasi Ulang (Re-Authentication) Hapus Akun Permanen — Mobile Native
// Mendukung akun Email+Password (verifikasi kata sandi) dan akun Google OAuth (konfirmasi ketik email)
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useSyncState } from '../context/SyncStateContext';

export default function DeleteAccountModal({
  visible,
  onClose,
  onDeleted,
  accountName = '',
  fallbackEmail = '',
}) {
  const { theme, isDark } = useTheme();
  const { getAccountSecurityInfo, deleteAccount } = useSyncState();

  const [loadingInfo, setLoadingInfo] = useState(false);
  const [secInfo, setSecInfo] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setPassword('');
    setShowPassword(false);
    setConfirmText('');
    setErrorMsg('');
    setBusy(false);
    setLoadingInfo(true);

    (async () => {
      try {
        const info = typeof getAccountSecurityInfo === 'function' ? await getAccountSecurityInfo() : null;
        if (active) setSecInfo(info || null);
      } catch (e) {
        if (active) setSecInfo(null);
      } finally {
        if (active) setLoadingInfo(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [visible, getAccountSecurityInfo]);

  const accountEmail = String(secInfo?.email || fallbackEmail || '').trim().toLowerCase();
  const isOAuthOnly = Boolean(secInfo?.isOAuthOnly);
  const confirmTarget = accountEmail || 'HAPUS AKUN';
  const providerLabel = isOAuthOnly
    ? secInfo?.isGoogleOnly
      ? 'Login Google'
      : 'Login OAuth'
    : 'Email & Kata Sandi';

  const canSubmit =
    !loadingInfo &&
    !busy &&
    (isOAuthOnly
      ? confirmText.trim().toLowerCase() === confirmTarget.toLowerCase()
      : password.length > 0);

  const handleClose = () => {
    if (busy) return;
    onClose?.();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setErrorMsg('');
    setBusy(true);

    let res = null;
    try {
      res = await deleteAccount({
        password: isOAuthOnly ? '' : password,
        confirmText: isOAuthOnly ? confirmText.trim() : '',
      });
    } catch (e) {
      res = {
        ok: false,
        error: 'Terjadi kesalahan saat menghapus akun. Akun Anda tidak dihapus.',
      };
    }

    if (!res || res.ok !== true) {
      setBusy(false);
      setErrorMsg(res?.error || 'Gagal menghapus akun secara permanen. Silakan coba lagi.');
      return;
    }

    setBusy(false);
    onClose?.();
    onDeleted?.();
  };

  const warningBg = isDark ? 'rgba(239, 68, 68, 0.14)' : '#FEF2F2';
  const warningBorder = isDark ? 'rgba(248, 113, 113, 0.4)' : '#FECACA';
  const warningText = isDark ? '#FECACA' : '#7F1D1D';
  const errorBg = isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEF2F2';
  const errorBorder = isDark ? 'rgba(248, 113, 113, 0.55)' : '#FCA5A5';
  const errorText = isDark ? '#FECACA' : '#991B1B';
  const badgeBg = isDark ? 'rgba(99, 102, 241, 0.22)' : '#EEF2FF';
  const badgeBorder = isDark ? 'rgba(129, 140, 248, 0.45)' : '#C7D2FE';
  const badgeText = isDark ? '#C7D2FE' : '#3730A3';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <View style={[styles.box, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconBox, { backgroundColor: warningBg, borderColor: warningBorder }]}>
                <Ionicons name="warning-outline" size={20} color={isDark ? '#FCA5A5' : '#DC2626'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: isDark ? '#FCA5A5' : '#991B1B' }]}>
                  Hapus Akun Permanen?
                </Text>
                <Text style={[styles.sub, { color: theme.muted }]}>
                  Verifikasi identitas diperlukan sebelum penghapusan.
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              disabled={busy}
              accessibilityLabel="Tutup dialog"
              style={[styles.closeBtn, { borderColor: theme.border, opacity: busy ? 0.4 : 1 }]}
            >
              <Ionicons name="close" size={18} color={theme.muted} />
            </TouchableOpacity>
          </View>

          <View style={[styles.accountPill, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.accName, { color: theme.text }]} numberOfLines={1}>
                {accountName || 'Pengguna EkoPuncak'}
              </Text>
              <Text style={[styles.accEmail, { color: theme.muted }]} numberOfLines={1}>
                {accountEmail || 'Akun aktif'}
              </Text>
            </View>
            <View style={[styles.providerBadge, { backgroundColor: badgeBg, borderColor: badgeBorder }]}>
              <Text style={[styles.providerText, { color: badgeText }]}>{providerLabel}</Text>
            </View>
          </View>

          <View style={[styles.warningBox, { backgroundColor: warningBg, borderColor: warningBorder }]}>
            <Text style={[styles.warningText, { color: warningText }]}>
              Akun login, profil, XP, progres Naik Gunung, Bank Soal, riwayat EkoTutor AI, serta data kelas akan dihapus permanen dari server dan tidak dapat dikembalikan.
            </Text>
          </View>

          {loadingInfo ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.loadingText, { color: theme.muted }]}>
                Memeriksa metode login akun...
              </Text>
            </View>
          ) : !isOAuthOnly ? (
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Kata Sandi Saat Ini</Text>
              <Text style={[styles.help, { color: theme.muted }]}>
                Masukkan kata sandi Anda saat ini untuk mengonfirmasi penghapusan permanen.
              </Text>
              <View style={styles.pwdRow}>
                <TextInput
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Masukkan kata sandi Anda saat ini"
                  placeholderTextColor={theme.muted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!busy}
                  style={[
                    styles.input,
                    { flex: 1, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                  ]}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  disabled={busy}
                  style={[styles.toggleBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
                >
                  <Text style={[styles.toggleTxt, { color: theme.text }]}>
                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                {accountEmail ? 'Ketik Ulang Alamat Email Akun Anda' : 'Ketik Frasa Konfirmasi'}
              </Text>
              <Text style={[styles.help, { color: theme.muted }]}>
                Akun ini menggunakan {providerLabel} tanpa kata sandi lokal. Ketik teks berikut secara persis untuk melanjutkan:
              </Text>
              <View style={[styles.targetBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                <Text selectable style={[styles.targetText, { color: theme.text }]}>
                  {confirmTarget}
                </Text>
              </View>
              <TextInput
                value={confirmText}
                onChangeText={(v) => {
                  setConfirmText(v);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={confirmTarget}
                placeholderTextColor={theme.muted}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!busy}
                style={[
                  styles.input,
                  { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                ]}
              />
            </View>
          )}

          {errorMsg ? (
            <View style={[styles.errorBox, { backgroundColor: errorBg, borderColor: errorBorder }]}>
              <Text style={[styles.errorText, { color: errorText }]}>{errorMsg}</Text>
            </View>
          ) : null}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={handleClose}
              disabled={busy}
              style={[styles.cancelBtn, { borderColor: theme.border, opacity: busy ? 0.5 : 1 }]}
            >
              <Text style={[styles.cancelTxt, { color: theme.text }]}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={!canSubmit}
              style={[
                styles.submitBtn,
                { backgroundColor: canSubmit ? '#DC2626' : isDark ? '#7F1D1D' : '#FCA5A5', opacity: canSubmit ? 1 : 0.65 },
              ]}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
              )}
              <Text style={styles.submitTxt}>
                {busy ? 'Menghapus...' : 'Ya, Hapus Akun'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 14, 28, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  box: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16.5,
    fontWeight: '900',
  },
  sub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  accName: {
    fontSize: 13,
    fontWeight: '800',
  },
  accEmail: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  providerBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  providerText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  warningBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17.5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  loadingText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  help: {
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 16.5,
  },
  pwdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    fontWeight: '600',
  },
  toggleBtn: {
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  targetBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  targetText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  cancelBtn: {
    minHeight: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  submitBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  submitTxt: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});

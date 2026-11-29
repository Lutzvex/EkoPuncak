import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { T, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import {
  formatSchoolLocation,
  loadCustomSchools,
  searchSchools,
  shortProvince,
  syncSchoolsFromCloud,
} from '../data/indonesia-schools';

export default function SchoolPickerModal({
  visible,
  selectedSchool = '',
  onSelect,
  onClose,
  userEmail = null,
}) {
  const { theme } = useTheme();
  const { tr } = useLiveTranslator();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 16);
  const [query, setQuery] = useState('');
  const [readyVersion, setReadyVersion] = useState(0);

  useEffect(() => {
    if (!visible) return;
    setQuery('');
    loadCustomSchools().then(() => setReadyVersion((v) => v + 1));
    syncSchoolsFromCloud().then((n) => {
      if (n > 0) setReadyVersion((v) => v + 1);
    });
  }, [visible]);

  const searchResult = useMemo(() => {
    return searchSchools(query, { limit: 60, popularLimit: 50 });
  }, [query, readyVersion]);

  const showCustomAdd =
    query.trim().length >= 6 && !searchResult.exact;

  const handleChoose = (item) => {
    onSelect?.(item.name, item);
    onClose?.();
  };

  const handleUseCustom = () => {
    const clean = query.trim().replace(/\s+/g, ' ');
    if (clean.length < 6) return;
    // Simpan hanya ke profil akun user tanpa menulis ke tabel master sekolah global
    onSelect?.(clean, { name: clean, province: '', city: '', custom: true });
    onClose?.();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.card, paddingBottom: bottomPad }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <T style={[styles.eyebrow, { color: theme.accentDark }]}>SELURUH SMA / MA DI 38 PROVINSI</T>
              <T style={[styles.title, { color: theme.text }]}>Pilih Asal Sekolah SMA / MA</T>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.elevated }]}>
              <Ionicons name="close" size={22} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={[styles.searchWrap, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <Ionicons name="search" size={18} color={theme.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={tr('Ketik SMAN 24 Bandung, MAN 2, kota, atau swasta...')}
              placeholderTextColor={theme.faint}
              style={[styles.searchInput, { color: theme.text }]}
              autoCorrect={false}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={theme.faint} />
              </TouchableOpacity>
            )}
          </View>

          <Text style={[styles.subHint, { color: theme.muted }]}>
            {query.trim()
              ? `${tr('Menampilkan')} ${searchResult.results.length} ${tr('sekolah cocok')}`
              : `${tr('Sekolah Populer Indonesia')} (${searchResult.results.length})`}
          </Text>

          <FlatList
            data={searchResult.results}
            keyExtractor={(item, idx) => `${item.key}-${item.province}-${idx}`}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={16}
            maxToRenderPerBatch={18}
            windowSize={7}
            style={styles.list}
            ListFooterComponent={
              showCustomAdd ? (
                <TouchableOpacity
                  onPress={handleUseCustom}
                  style={[styles.customRow, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}
                >
                  <Ionicons name="checkmark-circle" size={22} color={COLORS.green} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.customTitle, { color: theme.accentDark }]}>
                      Gunakan nama sekolah: &ldquo;{query.trim()}&rdquo;
                    </Text>
                    <T style={[styles.customSub, { color: theme.muted }]}>
                      Disimpan pada profil akun Anda
                    </T>
                  </View>
                </TouchableOpacity>
              ) : null
            }
            renderItem={({ item }) => {
              const isSelected =
                selectedSchool &&
                item.name.toLowerCase() === selectedSchool.trim().toLowerCase();
              return (
                <TouchableOpacity
                  onPress={() => handleChoose(item)}
                  style={[
                    styles.itemRow,
                    isSelected && { backgroundColor: theme.accentSoft, borderWidth: 1.5, borderColor: theme.accent },
                  ]}
                >
                  <View style={[styles.schoolIc, { backgroundColor: theme.indigoSoft }]}>
                    <Ionicons
                      name="school"
                      size={18}
                      color={isSelected ? theme.accentDark : theme.indigo}
                    />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.schoolName, { color: theme.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.schoolLoc, { color: theme.muted }]} numberOfLines={1}>
                      {formatSchoolLocation(item)}
                    </Text>
                  </View>
                  <View style={[styles.provBadge, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                    <Text style={[styles.provText, { color: theme.textSecondary }]}>{shortProvince(item.province)}</Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '86%',
    paddingTop: 10,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 99,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.greenDark,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.ink,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 18,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
  },
  subHint: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.muted,
    marginHorizontal: 18,
    marginTop: 10,
    marginBottom: 6,
  },
  list: {
    flex: 1,
    paddingHorizontal: 14,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    marginBottom: 4,
  },
  itemRowActive: {
    backgroundColor: COLORS.greenSoft,
    borderWidth: 1.5,
    borderColor: COLORS.green,
  },
  schoolIc: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schoolName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  schoolLoc: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
    marginTop: 1,
  },
  provBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  provText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.ink2,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.greenSoft,
    borderWidth: 1.5,
    borderColor: COLORS.green,
  },
  customTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.greenDark,
  },
  customSub: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.muted,
  },
});

// Bagian Persiapan OSN Ekonomi (OSN-K, OSN-P, OSN-N) untuk Layar Belajar & Materi
// Khusus Kelas 10 dan 11 (tersembunyi otomatis saat Kelas 12)
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  OSN_ELIGIBLE_GRADES,
  OSN_QUESTIONS,
  OSN_SYLLABUS_MODULES,
  OSN_VIDEOS,
} from '../data/osn-ekonomi-data';
import { MIN_TOUCH_TARGET, radius, spacing } from '../theme/tokens';
import { triggerHaptic } from './ui';

const SUBTABS = [
  { id: 'syllabus', label: 'Silabus', icon: 'book-outline' },
  { id: 'videos', label: 'Video OSN', icon: 'play-circle-outline' },
  { id: 'cases', label: 'Kasus OSN-N', icon: 'document-text-outline' },
];

const VIDEO_LEVELS = ['all', 'OSN-K', 'OSN-P', 'OSN-N'];
const VIDEO_PAGE_SIZE = 6;
const TOPIC_SHORT_LABELS = {
  'Mikroekonomi Menengah': 'Mikroekonomi',
  'Makroekonomi & Kebijakan Moneter-Fiskal': 'Makro & Moneter',
  'Ekonomi Internasional & Kurs': 'Ekonomi Internasional',
  'Akuntansi & Analisis Keuangan': 'Akuntansi & Keuangan',
  'Literasi Keuangan, Pasar Modal & Risiko': 'Literasi Keuangan',
  'Strategi & Peta Jalan OSN': 'Strategi OSN',
};

function getLevelColors(level, isDark) {
  if (level === 'OSN-N') {
    return isDark
      ? { bg: 'rgba(251, 191, 36, 0.18)', border: 'rgba(251, 191, 36, 0.40)', text: '#FDE68A' }
      : { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E' };
  }
  if (level === 'OSN-P') {
    return isDark
      ? { bg: 'rgba(56, 189, 248, 0.18)', border: 'rgba(56, 189, 248, 0.38)', text: '#7DD3FC' }
      : { bg: '#E0F2FE', border: '#7DD3FC', text: '#0369A1' };
  }
  return isDark
    ? { bg: 'rgba(52, 211, 153, 0.16)', border: 'rgba(52, 211, 153, 0.36)', text: '#6EE7B7' }
    : { bg: '#E8F6F0', border: '#A7F3D0', text: '#065F46' };
}

export default function OsnLearningSection({
  grade,
  theme,
  isDark,
  onPressOpenBank,
}) {
  const isEligible = OSN_ELIGIBLE_GRADES.includes(Number(grade));

  const [subTab, setSubTab] = useState('syllabus');
  const [videoLevel, setVideoLevel] = useState('all');
  const [videoTopic, setVideoTopic] = useState('all');
  const [videoLimit, setVideoLimit] = useState(VIDEO_PAGE_SIZE);
  const [openModuleIds, setOpenModuleIds] = useState(() => ({ 'osn-mod-1': true }));
  const [openCaseIds, setOpenCaseIds] = useState({});

  useEffect(() => {
    if (!isEligible) {
      setSubTab('syllabus');
      setVideoLevel('all');
      setVideoTopic('all');
      setVideoLimit(VIDEO_PAGE_SIZE);
      setOpenModuleIds({ 'osn-mod-1': true });
      setOpenCaseIds({});
    }
  }, [isEligible, grade]);

  const caseStudies = useMemo(() => {
    return OSN_SYLLABUS_MODULES.flatMap((mod) =>
      Array.isArray(mod.caseStudies)
        ? mod.caseStudies.map((cs) => ({ ...cs, moduleTitle: mod.title || '' }))
        : []
    );
  }, []);

  const levelVideos = useMemo(() => {
    if (videoLevel === 'all') return OSN_VIDEOS;
    return OSN_VIDEOS.filter((v) => v.level === videoLevel);
  }, [videoLevel]);

  const availableTopics = useMemo(() => {
    const counts = new Map();
    levelVideos.forEach((v) => {
      const tp = String(v.topic || '').trim();
      if (!tp) return;
      counts.set(tp, (counts.get(tp) || 0) + 1);
    });
    return Array.from(counts.entries())
      .filter(([, count]) => count > 0)
      .map(([name, count]) => ({
        name,
        shortLabel: TOPIC_SHORT_LABELS[name] || name,
        count,
      }));
  }, [levelVideos]);

  const activeTopic = useMemo(() => {
    if (videoTopic === 'all') return 'all';
    return availableTopics.some((t) => t.name === videoTopic) ? videoTopic : 'all';
  }, [availableTopics, videoTopic]);

  const filteredVideos = useMemo(() => {
    if (activeTopic === 'all') return levelVideos;
    return levelVideos.filter((v) => v.topic === activeTopic);
  }, [levelVideos, activeTopic]);

  const visibleVideos = useMemo(() => {
    return filteredVideos.slice(0, videoLimit);
  }, [filteredVideos, videoLimit]);

  const remainingVideos = Math.max(0, filteredVideos.length - visibleVideos.length);

  const levelVideoCounts = useMemo(() => ({
    all: OSN_VIDEOS.length,
    'OSN-K': OSN_VIDEOS.filter((v) => v.level === 'OSN-K').length,
    'OSN-P': OSN_VIDEOS.filter((v) => v.level === 'OSN-P').length,
    'OSN-N': OSN_VIDEOS.filter((v) => v.level === 'OSN-N').length,
  }), []);

  if (!isEligible) {
    return null;
  }

  const surfaceBg = isDark ? '#131F1A' : '#FFFFFF';
  const subSurfaceBg = isDark ? '#0B1310' : '#F8FAF7';
  const borderCol = isDark ? '#253831' : '#DCE6DF';
  const primaryBg = isDark ? '#34D399' : '#047857';
  const primaryInk = isDark ? '#04261B' : '#FFFFFF';
  const pinePill = getLevelColors('OSN-K', isDark);
  const goldPill = getLevelColors('OSN-N', isDark);
  const skyPill = getLevelColors('OSN-P', isDark);

  const toggleModule = (modId) => {
    triggerHaptic('selection');
    setOpenModuleIds((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const toggleCase = (caseId) => {
    triggerHaptic('selection');
    setOpenCaseIds((prev) => ({ ...prev, [caseId]: !prev[caseId] }));
  };

  const openYoutubeVideo = async (video) => {
    triggerHaptic('light');
    const url = video?.url || (video?.youtubeId ? `https://www.youtube.com/watch?v=${video.youtubeId}` : '');
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert('Tidak dapat membuka YouTube', 'Pastikan perangkat memiliki browser atau aplikasi YouTube.');
    }
  };

  return (
    <View
      testID="osn-learning-section"
      style={[
        styles.shell,
        {
          backgroundColor: surfaceBg,
          borderColor: isDark ? '#2A4339' : '#A7F3D0',
        },
      ]}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: borderCol }]}>
        <View style={styles.pillRow}>
          <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
            <Text style={[styles.pillTxt, { color: pinePill.text }]}>KHUSUS KELAS 10 &amp; 11</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: goldPill.bg, borderColor: goldPill.border }]}>
            <Text style={[styles.pillTxt, { color: goldPill.text }]}>SILABUS PUSPRESNAS</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: skyPill.bg, borderColor: skyPill.border }]}>
            <Text style={[styles.pillTxt, { color: skyPill.text }]}>
              {`${OSN_SYLLABUS_MODULES.length} Modul · ${OSN_VIDEOS.length} Video · ${caseStudies.length} Kasus`}
            </Text>
          </View>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          Jalur OSN Ekonomi (OSN-K · OSN-P · OSN-N)
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary || theme.muted }]}>
          {`Materi silabus Puspresnas, ${OSN_VIDEOS.length} video pembahasan terpilih, dan studi kasus esai resmi OSN-N.`}
        </Text>

        {typeof onPressOpenBank === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic('selection');
              onPressOpenBank();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Latihan ${OSN_QUESTIONS.length} Soal OSN Ekonomi`}
            style={[styles.ctaBtn, { backgroundColor: primaryBg }]}
          >
            <Ionicons name="trophy-outline" size={18} color={primaryInk} />
            <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>
              {`Latihan ${OSN_QUESTIONS.length} Soal OSN`}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* 3 Sub-tab */}
      <View style={styles.subTabRow} accessibilityRole="tablist">
        {SUBTABS.map((tb) => {
          const active = subTab === tb.id;
          const badgeCount =
            tb.id === 'syllabus'
              ? OSN_SYLLABUS_MODULES.length
              : tb.id === 'videos'
                ? OSN_VIDEOS.length
                : caseStudies.length;
          return (
            <TouchableOpacity
              key={tb.id}
              activeOpacity={0.85}
              onPress={() => {
                triggerHaptic('selection');
                setSubTab(tb.id);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.subTabBtn,
                {
                  backgroundColor: active ? primaryBg : subSurfaceBg,
                  borderColor: active ? primaryBg : borderCol,
                },
              ]}
            >
              <Ionicons
                name={tb.icon}
                size={15}
                color={active ? primaryInk : theme.text}
              />
              <Text
                style={[
                  styles.subTabTxt,
                  { color: active ? primaryInk : theme.text },
                ]}
                numberOfLines={1}
              >
                {`${tb.label} (${badgeCount})`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Panel 1: 6 Modul Silabus Puspresnas */}
      {subTab === 'syllabus' ? (
        <View style={styles.panelStack}>
          {OSN_SYLLABUS_MODULES.map((mod) => {
            const isOpen = Boolean(openModuleIds[mod.id]);
            const sections = Array.isArray(mod.sections) ? mod.sections : [];
            const formulas = Array.isArray(mod.coreFormulas) ? mod.coreFormulas : [];
            const traps = Array.isArray(mod.commonTraps) ? mod.commonTraps : [];
            const examples = Array.isArray(mod.workedExamples) ? mod.workedExamples : [];
            return (
              <View
                key={mod.id}
                style={[
                  styles.accCard,
                  {
                    backgroundColor: isOpen ? surfaceBg : subSurfaceBg,
                    borderColor: isOpen ? primaryBg : borderCol,
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => toggleModule(mod.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                  style={styles.accHead}
                >
                  <View style={styles.flexMin}>
                    <View style={styles.pillRow}>
                      <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
                        <Text style={[styles.pillTxt, { color: pinePill.text }]}>{`Modul ${mod.order}`}</Text>
                      </View>
                      {(mod.targetLevels || []).map((lv) => {
                        const c = getLevelColors(lv, isDark);
                        return (
                          <View key={lv} style={[styles.pill, { backgroundColor: c.bg, borderColor: c.border }]}>
                            <Text style={[styles.pillTxt, { color: c.text }]}>{lv}</Text>
                          </View>
                        );
                      })}
                    </View>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>{mod.title}</Text>
                    <Text style={[styles.cardSub, { color: theme.textSecondary || theme.muted }]}>{mod.subtitle}</Text>
                  </View>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={theme.text}
                  />
                </TouchableOpacity>

                {isOpen ? (
                  <View style={[styles.accBody, { borderTopColor: borderCol }]}>
                    <Text style={[styles.bodyText, { color: theme.text }]}>{mod.summary}</Text>

                    {sections.length > 0 ? (
                      <View style={styles.blockStack}>
                        <Text style={[styles.sectionKicker, { color: theme.muted }]}>KONSEP INTI PUSPRESNAS</Text>
                        {sections.map((sec, idx) => (
                          <View
                            key={`${mod.id}-sec-${idx}`}
                            style={[styles.innerBox, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
                          >
                            <Text style={[styles.innerHeading, { color: theme.text }]}>{sec.h}</Text>
                            <Text style={[styles.innerCopy, { color: theme.textSecondary || theme.muted }]}>{sec.p}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}

                    {formulas.length > 0 ? (
                      <View style={styles.blockStack}>
                        <Text style={[styles.sectionKicker, { color: theme.muted }]}>RUMUS KUNCI OLIMPIADE</Text>
                        {formulas.map((fm, idx) => (
                          <View
                            key={`${mod.id}-fm-${idx}`}
                            style={[styles.innerBox, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
                          >
                            <Text style={[styles.formulaName, { color: theme.muted }]}>{fm.name}</Text>
                            <Text style={[styles.formulaExpr, { color: isDark ? '#6EE7B7' : '#065F46' }]}>{fm.f}</Text>
                            {fm.note ? (
                              <Text style={[styles.innerCopy, { color: theme.textSecondary || theme.muted }]}>{fm.note}</Text>
                            ) : null}
                          </View>
                        ))}
                      </View>
                    ) : null}

                    {traps.length > 0 ? (
                      <View
                        style={[
                          styles.trapBox,
                          {
                            backgroundColor: isDark ? 'rgba(251, 191, 36, 0.12)' : '#FFFBEB',
                            borderColor: isDark ? 'rgba(251, 191, 36, 0.34)' : '#FDE68A',
                          },
                        ]}
                      >
                        <Text style={[styles.sectionKicker, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                          JEBAKAN UMUM OSN
                        </Text>
                        {traps.map((tr, idx) => (
                          <Text
                            key={`${mod.id}-trap-${idx}`}
                            style={[styles.bulletText, { color: isDark ? '#FEF3C7' : '#78350F' }]}
                          >
                            {`${idx + 1}. ${tr}`}
                          </Text>
                        ))}
                      </View>
                    ) : null}

                    {examples.length > 0 ? (
                      <View style={styles.blockStack}>
                        <Text style={[styles.sectionKicker, { color: theme.muted }]}>CONTOH SOAL RESMI</Text>
                        {examples.map((ex, idx) => (
                          <View
                            key={`${mod.id}-ex-${idx}`}
                            style={[styles.innerBox, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
                          >
                            <Text style={[styles.innerHeading, { color: theme.text }]}>{ex.title}</Text>
                            <Text style={[styles.innerCopy, { color: theme.textSecondary || theme.muted }]}>{ex.summary}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {/* Panel 2: Video Pembahasan OSN Terverifikasi */}
      {subTab === 'videos' ? (
        <View style={styles.panelStack}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {VIDEO_LEVELS.map((lv) => {
              const active = videoLevel === lv;
              const lbl = lv === 'all' ? `Semua (${levelVideoCounts.all})` : `${lv} (${levelVideoCounts[lv] || 0})`;
              return (
                <TouchableOpacity
                  key={lv}
                  activeOpacity={0.85}
                  onPress={() => {
                    triggerHaptic('selection');
                    setVideoLevel(lv);
                    setVideoTopic('all');
                    setVideoLimit(VIDEO_PAGE_SIZE);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? primaryBg : subSurfaceBg,
                      borderColor: active ? primaryBg : borderCol,
                    },
                  ]}
                >
                  <Text style={[styles.filterChipTxt, { color: active ? primaryInk : theme.text }]}>{lbl}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {availableTopics.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  triggerHaptic('selection');
                  setVideoTopic('all');
                  setVideoLimit(VIDEO_PAGE_SIZE);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: activeTopic === 'all' }}
                style={[
                  styles.topicChip,
                  {
                    backgroundColor: activeTopic === 'all' ? skyPill.bg : subSurfaceBg,
                    borderColor: activeTopic === 'all' ? skyPill.border : borderCol,
                  },
                ]}
              >
                <Text style={[styles.topicChipTxt, { color: activeTopic === 'all' ? skyPill.text : theme.text }]}>
                  {`Semua Topik (${levelVideos.length})`}
                </Text>
              </TouchableOpacity>
              {availableTopics.map((tp) => {
                const act = activeTopic === tp.name;
                return (
                  <TouchableOpacity
                    key={tp.name}
                    activeOpacity={0.85}
                    onPress={() => {
                      triggerHaptic('selection');
                      setVideoTopic(tp.name);
                      setVideoLimit(VIDEO_PAGE_SIZE);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: act }}
                    style={[
                      styles.topicChip,
                      {
                        backgroundColor: act ? skyPill.bg : subSurfaceBg,
                        borderColor: act ? skyPill.border : borderCol,
                      },
                    ]}
                  >
                    <Text style={[styles.topicChipTxt, { color: act ? skyPill.text : theme.text }]}>
                      {`${tp.shortLabel} (${tp.count})`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}

          {visibleVideos.map((v) => {
            const lvCol = getLevelColors(v.level, isDark);
            return (
              <View
                key={v.id}
                style={[styles.videoCard, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
              >
                <View style={styles.thumbWrap}>
                  <Image
                    source={{ uri: v.thumbnailUrl }}
                    style={styles.thumbImg}
                    resizeMode="cover"
                  />
                  <View style={styles.durationPill}>
                    <Text style={styles.durationTxt}>{v.duration}</Text>
                  </View>
                </View>
                <View style={styles.videoBody}>
                  <View style={styles.pillRow}>
                    <View style={[styles.pill, { backgroundColor: lvCol.bg, borderColor: lvCol.border }]}>
                      <Text style={[styles.pillTxt, { color: lvCol.text }]}>{v.level}</Text>
                    </View>
                    <View style={[styles.pill, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
                      <Text style={[styles.pillTxt, { color: theme.textSecondary || theme.muted }]}>
                        {TOPIC_SHORT_LABELS[v.topic] || v.topic}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{v.title}</Text>
                  <Text style={[styles.channelTxt, { color: theme.muted }]}>{v.channel}</Text>
                  {v.focus ? (
                    <Text style={[styles.innerCopy, { color: theme.textSecondary || theme.muted }]}>{v.focus}</Text>
                  ) : null}
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => openYoutubeVideo(v)}
                    accessibilityRole="button"
                    accessibilityLabel={`Buka di YouTube: ${v.title}`}
                    style={[styles.ctaBtn, { backgroundColor: primaryBg, marginTop: 4 }]}
                  >
                    <Ionicons name="logo-youtube" size={18} color={primaryInk} />
                    <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>Buka di YouTube</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {filteredVideos.length > VIDEO_PAGE_SIZE ? (
            remainingVideos > 0 ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  triggerHaptic('selection');
                  setVideoLimit((prev) => prev + VIDEO_PAGE_SIZE);
                }}
                accessibilityRole="button"
                style={[styles.toggleBtn, { backgroundColor: skyPill.bg, borderColor: skyPill.border }]}
              >
                <Ionicons name="chevron-down" size={18} color={skyPill.text} />
                <Text style={[styles.toggleBtnTxt, { color: skyPill.text }]}>
                  {`Tampilkan Lebih Banyak (sisa ${remainingVideos} video)`}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  triggerHaptic('selection');
                  setVideoLimit(VIDEO_PAGE_SIZE);
                }}
                accessibilityRole="button"
                style={[styles.toggleBtn, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
              >
                <Ionicons name="chevron-up" size={18} color={theme.text} />
                <Text style={[styles.toggleBtnTxt, { color: theme.text }]}>
                  Tampilkan Lebih Sedikit
                </Text>
              </TouchableOpacity>
            )
          ) : null}
        </View>
      ) : null}

      {/* Panel 3: 4 Studi Kasus Esai OSN-N */}
      {subTab === 'cases' ? (
        <View style={styles.panelStack}>
          {caseStudies.map((cs) => {
            const isOpen = Boolean(openCaseIds[cs.id]);
            const steps = Array.isArray(cs.solutionSteps) ? cs.solutionSteps : [];
            const keyLabel = cs.keySource === 'official_key' ? 'Kunci Resmi' : 'Terverifikasi Matematis';
            return (
              <View
                key={cs.id}
                style={[styles.caseCard, { backgroundColor: subSurfaceBg, borderColor: isOpen ? primaryBg : borderCol }]}
              >
                <View style={styles.pillRow}>
                  <View style={[styles.pill, { backgroundColor: goldPill.bg, borderColor: goldPill.border }]}>
                    <Text style={[styles.pillTxt, { color: goldPill.text }]}>{`${cs.level} ${cs.year}`}</Text>
                  </View>
                  <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
                    <Text style={[styles.pillTxt, { color: pinePill.text }]}>{keyLabel}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{cs.title}</Text>
                <Text style={[styles.channelTxt, { color: theme.muted }]}>{cs.sourceName}</Text>
                <Text style={[styles.bodyText, { color: theme.text }]}>{cs.prompt}</Text>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => toggleCase(cs.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                  style={[
                    styles.toggleBtn,
                    {
                      backgroundColor: skyPill.bg,
                      borderColor: skyPill.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={isOpen ? 'eye-off-outline' : 'eye-outline'}
                    size={17}
                    color={skyPill.text}
                  />
                  <Text style={[styles.toggleBtnTxt, { color: skyPill.text }]}>
                    {isOpen ? 'Sembunyikan Pembahasan & Rubrik Resmi' : 'Lihat Pembahasan & Rubrik Resmi'}
                  </Text>
                </TouchableOpacity>

                {isOpen ? (
                  <View
                    style={[
                      styles.solutionBox,
                      {
                        backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5',
                        borderColor: isDark ? 'rgba(52, 211, 153, 0.36)' : '#A7F3D0',
                      },
                    ]}
                  >
                    <Text style={[styles.sectionKicker, { color: isDark ? '#6EE7B7' : '#065F46' }]}>
                      PEMBAHASAN &amp; RUBRIK RESMI
                    </Text>
                    {steps.map((st, idx) => (
                      <Text
                        key={`${cs.id}-st-${idx}`}
                        style={[styles.bulletText, { color: isDark ? '#D1FAE5' : '#064E3B' }]}
                      >
                        {`${idx + 1}. ${st}`}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderRadius: radius.card || 20,
    padding: spacing.base || 16,
    gap: 14,
  },
  header: {
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 8,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  pillTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  ctaBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.inner || 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaBtnTxt: {
    fontSize: 14,
    fontWeight: '800',
  },
  subTabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subTabBtn: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  subTabTxt: {
    fontSize: 12.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  panelStack: {
    gap: 12,
  },
  accCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    overflow: 'hidden',
  },
  accHead: {
    minHeight: 56,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flexMin: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  cardSub: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  accBody: {
    borderTopWidth: 1,
    padding: 14,
    gap: 12,
  },
  bodyText: {
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 21,
  },
  blockStack: {
    gap: 8,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  innerBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    gap: 4,
  },
  innerHeading: {
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 19,
  },
  innerCopy: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18.5,
  },
  formulaName: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  formulaExpr: {
    fontSize: 13.5,
    fontWeight: '900',
    lineHeight: 19,
  },
  trapBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bulletText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19.5,
  },
  filterRow: {
    gap: 8,
    paddingRight: 8,
  },
  filterChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  filterChipTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  topicChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  topicChipTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  videoCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    overflow: 'hidden',
  },
  thumbWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#0F172A',
    position: 'relative',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  durationPill: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
  },
  durationTxt: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  videoBody: {
    padding: 12,
    gap: 6,
  },
  channelTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
  caseCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  toggleBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  toggleBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  solutionBox: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
});

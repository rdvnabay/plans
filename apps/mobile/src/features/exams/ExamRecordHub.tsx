import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ExamSubject } from "@personalhub/api-client";
import { EXAM_DEFINITIONS, type ExamKind, type MockScope, type StudySession } from "@personalhub/shared";
import { useMockDraft } from "@/features/exams/mockDraft";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { recentTopics } from "@/features/exams/TopicPicker";
import { mobileTheme, themedStyles } from "@/theme";

type ExamRecordHubProps = {
  examType: ExamKind;
  subjects: ExamSubject[];
  sessions: readonly StudySession[];
  initialMode?: Mode;
  initialSubjectId?: string;
  hideModeTabs?: boolean;
  onPickTopic: (topic: TopicTarget) => void;
  onOpenMock: (scope: MockScope) => void;
};

type Mode = "study" | "mock";

/**
 * Sınav Hızlı Kayıt Merkezi:
 * Modülün tek kayıt giriş kapısı. Konu çalışması / soru girişi ve
 * deneme sınavı (genel, branş, konu testi) ekleme işlemlerini yüksek UX ile sunar.
 */
export function ExamRecordHub({
  examType,
  subjects,
  sessions,
  initialMode = "study",
  initialSubjectId,
  hideModeTabs = false,
  onPickTopic,
  onOpenMock,
}: ExamRecordHubProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [query, setQuery] = useState("");
  const draft = useMockDraft(examType);
  const activeDraft = draft.data;

  const recent = useMemo(() => recentTopics(sessions, subjects, 6), [sessions, subjects]);
  const [activeSubjectId, setActiveSubjectId] = useState<string>(() => {
    if (initialSubjectId && subjects.some(sub => sub.id === initialSubjectId)) {
      return initialSubjectId;
    }
    const lastSubject = recent[0] && subjects.find(sub => sub.name === recent[0]!.subjectName);
    return lastSubject?.id ?? subjects[0]?.id ?? "";
  });

  const search = query.trim().toLocaleLowerCase("tr-TR");
  const activeSubject = subjects.find(item => item.id === activeSubjectId) ?? subjects[0];

  const matches = useMemo(() => {
    if (search) {
      return subjects.flatMap(item =>
        item.topics
          .filter(topic => topic.name.toLocaleLowerCase("tr-TR").includes(search))
          .map(topic => ({ subject: item, topic }))
      );
    }
    return (activeSubject?.topics ?? []).map(topic => ({ subject: activeSubject!, topic }));
  }, [search, subjects, activeSubject]);

  const definition = EXAM_DEFINITIONS[examType];

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: Konu Çalışması vs. Deneme Sınavı */}
      {!hideModeTabs ? (
        <View style={styles.modeTabs}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "study" }}
            onPress={() => setMode("study")}
            style={[styles.modeTab, mode === "study" && styles.modeTabActive]}
          >
            <Ionicons
              name={mode === "study" ? "book" : "book-outline"}
              size={18}
              color={mode === "study" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "study" && styles.modeTabTextActive]}>Konu Çalışması</Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "mock" }}
            onPress={() => setMode("mock")}
            style={[styles.modeTab, mode === "mock" && styles.modeTabActive]}
          >
            <Ionicons
              name={mode === "mock" ? "trophy" : "trophy-outline"}
              size={18}
              color={mode === "mock" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "mock" && styles.modeTabTextActive]}>Deneme Sınavı</Text>
          </Pressable>
        </View>
      ) : null}

      {mode === "study" ? (
        <View style={styles.container}>
          {/* Son Çalıştıkların (Tek Dokunuşla Hızlı Başlat) */}
          {recent.length > 0 && !search ? (
            <View style={styles.recentBlock}>
              <View style={styles.sectionHeader}>
                <Ionicons name="flash" size={14} color={mobileTheme.colors.accent} />
                <Text style={styles.sectionTitle}>Son Çalıştıkların</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recentRow}>
                {recent.map(topic => (
                  <Pressable
                    key={topic.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${topic.subjectName}, ${topic.name}`}
                    onPress={() => onPickTopic(topic)}
                    style={({ pressed }) => [styles.recentChip, pressed && styles.pressed]}
                  >
                    <Text numberOfLines={1} style={styles.recentChipSubject}>
                      {topic.subjectName}
                    </Text>
                    <Text numberOfLines={1} style={styles.recentChipName}>
                      {topic.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Arama Çubuğu */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={mobileTheme.colors.textMuted} />
            <TextInput
              accessibilityLabel="Konu veya ders ara"
              placeholder="Konu veya ders ara…"
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={query}
              onChangeText={setQuery}
              style={styles.searchInput}
              autoCorrect={false}
            />
            {query ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Aramayı temizle"
                onPress={() => setQuery("")}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={18} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {/* Ders Filtre Hapları: tek bakışta wrap olarak dökülür, yatay kaydırma gerekmez */}
          {!search ? (
            <View style={styles.subjectRow}>
              {subjects.map(item => {
                const isSelected = item.id === activeSubject?.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={item.name}
                    onPress={() => setActiveSubjectId(item.id)}
                    style={[styles.subjectChip, isSelected && styles.subjectChipActive]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[styles.subjectChipText, isSelected && styles.subjectChipTextActive]}
                    >
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* Konu Listesi */}
          <View style={styles.topicList}>
            {matches.length === 0 ? (
              <Text style={styles.emptyText}>Eşleşen konu bulunamadı.</Text>
            ) : (
              matches.slice(0, 35).map(({ subject: owner, topic }) => (
                <Pressable
                  key={topic.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${topic.name}, ${owner.name}`}
                  onPress={() => onPickTopic({ id: topic.id, name: topic.name, subjectName: owner.name })}
                  style={({ pressed }) => [styles.topicRow, pressed && styles.pressed]}
                >
                  <View style={styles.topicInfo}>
                    <Text numberOfLines={1} style={styles.topicName}>
                      {topic.name}
                    </Text>
                    <Text numberOfLines={1} style={styles.topicSubject}>
                      {owner.name}
                    </Text>
                  </View>
                  <View style={styles.topicArrow}>
                    <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
                  </View>
                </Pressable>
              ))
            )}
          </View>
        </View>
      ) : (
        <View style={styles.mockContainer}>
          {/* Varsa Taslak Devam Kartı */}
          {activeDraft ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yarıda kalan taslağa devam et"
              onPress={() => onOpenMock(activeDraft.scope)}
              style={({ pressed }) => [styles.draftBanner, pressed && styles.pressed]}
            >
              <View style={styles.draftIconBox}>
                <Ionicons name="time" size={20} color={mobileTheme.colors.accent} />
              </View>
              <View style={styles.draftCopy}>
                <Text style={styles.draftTitle}>Yarıda Kalan Deneme Taslağı</Text>
                <Text style={styles.draftDesc}>
                  {activeDraft.scope === "fullExam"
                    ? "Genel Deneme"
                    : activeDraft.scope === "subject"
                      ? "Branş Denemesi"
                      : "Konu Testi"}{" "}
                  · Kaldığın adımdan devam et
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={mobileTheme.colors.accent} />
            </Pressable>
          ) : null}

          {/* Deneme Kapsam Seçenekleri */}
          <Text style={styles.mockSectionHeading}>Deneme Türü Seç</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Genel Deneme Ekle"
            onPress={() => onOpenMock("fullExam")}
            style={({ pressed }) => [styles.mockCard, pressed && styles.pressed]}
          >
            <View style={[styles.mockIconBox, { backgroundColor: mobileTheme.colors.primarySoft }]}>
              <Ionicons name="school" size={22} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.mockCopy}>
              <View style={styles.mockTitleRow}>
                <Text style={styles.mockTitle}>Genel Deneme</Text>
                <Text style={styles.badgeLabel}>Tam Sınav</Text>
              </View>
              <Text style={styles.mockDesc}>
                {definition.label} kapsamındaki tüm dersleri ve netleri içeren tam sınav
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Branş Denemesi Ekle"
            onPress={() => onOpenMock("subject")}
            style={({ pressed }) => [styles.mockCard, pressed && styles.pressed]}
          >
            <View style={[styles.mockIconBox, { backgroundColor: mobileTheme.colors.surfaceRaised }]}>
              <Ionicons name="layers" size={22} color={mobileTheme.colors.primaryDeep} />
            </View>
            <View style={styles.mockCopy}>
              <View style={styles.mockTitleRow}>
                <Text style={styles.mockTitle}>Branş Denemesi</Text>
                <Text style={styles.badgeLabel}>Tek Ders</Text>
              </View>
              <Text style={styles.mockDesc}>Yalnızca bir derse ait (örn. Matematik veya Türkçe) branş denemesi</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Konu Testi Ekle"
            onPress={() => onOpenMock("topic")}
            style={({ pressed }) => [styles.mockCard, pressed && styles.pressed]}
          >
            <View style={[styles.mockIconBox, { backgroundColor: mobileTheme.colors.surfaceRaised }]}>
              <Ionicons name="document-text" size={22} color={mobileTheme.colors.textMuted} />
            </View>
            <View style={styles.mockCopy}>
              <View style={styles.mockTitleRow}>
                <Text style={styles.mockTitle}>Konu Testi</Text>
                <Text style={styles.badgeLabel}>Mini Deneme</Text>
              </View>
              <Text style={styles.mockDesc}>Tek bir konuya özel test sonuçlarını ve netleri kaydet</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: 16 },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  container: { gap: 14 },
  recentBlock: { gap: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted, fontSize: 12 },
  recentRow: { gap: 8, paddingVertical: 2 },
  recentChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minWidth: 110,
    maxWidth: 160,
  },
  recentChipSubject: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontSize: 11 },
  recentChipName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 13, marginTop: 2 },
  searchBar: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: {
    flex: 1,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
    paddingVertical: 8,
  },
  subjectRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 2,
  },
  subjectChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subjectChipActive: {
    backgroundColor: mobileTheme.colors.text,
    borderColor: mobileTheme.colors.text,
  },
  subjectChipText: { ...mobileTheme.type.body, color: mobileTheme.colors.textMuted, fontSize: 13 },
  subjectChipTextActive: { color: mobileTheme.colors.background, fontWeight: "600" },
  topicList: { gap: 6 },
  topicRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  topicInfo: { flex: 1, gap: 2, marginRight: 8 },
  topicName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 14 },
  topicSubject: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontSize: 11 },
  topicArrow: { opacity: 0.5 },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    paddingVertical: 20,
  },
  mockContainer: { gap: 12 },
  mockSectionHeading: { ...mobileTheme.type.label, color: mobileTheme.colors.textMuted, fontSize: 12, marginTop: 4 },
  draftBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.accentSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.accent,
  },
  draftIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  draftCopy: { flex: 1, gap: 2 },
  draftTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 13 },
  draftDesc: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontSize: 11 },
  mockCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
  },
  mockIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  mockCopy: { flex: 1, gap: 2 },
  mockTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  mockTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontSize: 15 },
  badgeLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    fontSize: 10,
    fontWeight: "700",
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mockDesc: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontSize: 12 },
  pressed: { opacity: 0.7 },
}));

import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import type { ExamProgressDto, ExamSubject } from "@personalhub/api-client";
import {
  accuracyOf,
  classifyTopic,
  formatAccuracy,
  getDisplayTopicName,
  getTopicGroupName,
  TOPIC_STATUS_LABELS,
  type ExamKind,
  type TopicStatus,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { useExamCurriculum, useExamSummary } from "@/features/exams/api";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { topicStatusColor } from "@/features/exams/topicStatus";
import { mobileTheme, themedStyles } from "@/theme";

export type TopicsTabProps = {
  examType: ExamKind;
  onLogTopic?: (topic: TopicTarget) => void;
  onSubjectChange?: (subjectId: string) => void;
};

type ProgressMap = ReadonlyMap<string, ExamProgressDto>;

/** Ders → konu haritası: her konunun durumu, soru doğruluğu ve D/Y/B dağılımı odak kartları ile gösterilir. */
export function TopicsTab({ examType, onLogTopic, onSubjectChange }: TopicsTabProps) {
  const curriculum = useExamCurriculum(examType);
  const summary = useExamSummary(examType);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (curriculum.data && curriculum.data.length > 0) {
      const activeId = subjectId ?? curriculum.data[0]!.id;
      onSubjectChange?.(activeId);
    }
  }, [curriculum.data, subjectId, onSubjectChange]);

  const progress = useMemo(
    () => new Map((summary.data?.topicProgresses ?? []).map(item => [item.topicId, item])),
    [summary.data]
  );

  return (
    <QueryState query={curriculum} loadingText="Dersler yükleniyor…">
      {subjects => {
        if (subjects.length === 0) return <Text style={styles.muted}>Bu sınav için ders bulunamadı.</Text>;
        const subject = subjects.find(item => item.id === subjectId) ?? subjects[0]!;
        const search = query.trim().toLocaleLowerCase("tr-TR");
        return (
          <>
            <View style={styles.search}>
              <Ionicons name="search" size={20} color={mobileTheme.colors.textMuted} />
              <TextInput
                accessibilityLabel="Konu ara"
                placeholder="Tüm derslerde konu ara"
                placeholderTextColor={mobileTheme.colors.textMuted}
                value={query}
                onChangeText={setQuery}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Aramayı temizle"
                  hitSlop={12}
                  onPress={() => setQuery("")}
                >
                  <Ionicons name="close-circle" size={20} color={mobileTheme.colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            {search ? (
              <SearchResults
                subjects={subjects}
                search={search}
                progress={progress}
                onLogTopic={onLogTopic}
              />
            ) : (
              <>
                <View style={styles.subjectGrid}>
                  {subjects.map(item => (
                    <SubjectCard
                      key={item.id}
                      subject={item}
                      progress={progress}
                      selected={item.id === subject.id}
                      onPress={() => {
                        setSubjectId(item.id);
                        onSubjectChange?.(item.id);
                      }}
                    />
                  ))}
                </View>
                <SubjectTopics subject={subject} progress={progress} onLogTopic={onLogTopic} />
              </>
            )}
          </>
        );
      }}
    </QueryState>
  );
}

function subjectStats(subject: ExamSubject, progress: ProgressMap) {
  let studied = 0;
  let questions = 0;
  let correct = 0;
  let incorrect = 0;
  let net = 0;
  for (const topic of subject.topics) {
    const item = progress.get(topic.id);
    if (!item || (item.sessionCount === 0 && item.totalCount === 0)) continue;
    studied += 1;
    questions += item.totalCount;
    correct += item.correctCount;
    incorrect += item.incorrectCount;
    net += item.netScore;
  }
  return { studied, total: subject.topics.length, questions, net, accuracy: accuracyOf(correct, incorrect) };
}

function SubjectCard({
  subject,
  progress,
  selected,
  onPress,
}: {
  subject: ExamSubject;
  progress: ProgressMap;
  selected: boolean;
  onPress: () => void;
}) {
  const stats = subjectStats(subject, progress);
  const coverage = stats.total > 0 ? stats.studied / stats.total : 0;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={`${subject.name}: ${stats.total} konudan ${stats.studied} tanesi çalışıldı`}
      onPress={onPress}
      style={({ pressed }) => [styles.subjectCard, selected && styles.subjectCardSelected, pressed && styles.pressed]}
    >
      <Text style={styles.subjectName} textBreakStrategy="simple">
        {subject.name}
      </Text>
      <Text style={styles.muted}>
        {stats.studied}/{stats.total} konu{stats.questions > 0 ? ` · ${stats.net.toFixed(1)} net` : ""}
      </Text>
      <ProgressBar value={coverage} label={`${subject.name} konu kapsamı`} />
    </Pressable>
  );
}

type SubjectTopicsProps = {
  subject: ExamSubject;
  progress: ProgressMap;
  onLogTopic?: (topic: TopicTarget) => void;
};

function SubjectTopics({ subject, progress, onLogTopic }: SubjectTopicsProps) {
  const stats = subjectStats(subject, progress);
  const topics = subject.topics.map(topic => ({ topic, status: classifyTopic(progress.get(topic.id)) }));
  const groups = new Map<string, typeof topics>();
  for (const item of topics) {
    const group = getTopicGroupName(subject.name, item.topic.name) ?? "";
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }

  return (
    <View style={styles.subjectTopicsWrapper}>
      <Card style={styles.subjectSummaryCard}>
        <View style={styles.subjectHeader}>
          <Text accessibilityRole="header" style={styles.heading}>
            {subject.name}
          </Text>
          <Text style={styles.muted}>
            {stats.studied}/{stats.total} konu çalışıldı
            {stats.accuracy !== null ? ` · %${Math.round(stats.accuracy * 100)} doğruluk` : ""}
            {stats.questions > 0 ? ` · ${stats.questions} soru` : ""}
          </Text>
        </View>
        <ProgressBar
          value={stats.total > 0 ? stats.studied / stats.total : 0}
          label={`${subject.name} ilerleme oranı`}
        />
      </Card>

      {topics.length === 0 ? (
        <Text style={styles.muted}>Bu derste konu yok.</Text>
      ) : (
        [...groups.entries()].map(([group, items]) => (
          <View key={group || "default"} style={styles.group}>
            {group ? <Text style={styles.groupTitle}>{group}</Text> : null}
            {items.map(({ topic, status }) => (
              <TopicFocusCard
                key={topic.id}
                name={group ? getDisplayTopicName(topic.name) : topic.name}
                status={status}
                progress={progress.get(topic.id)}
                onPress={
                  onLogTopic
                    ? () => onLogTopic({ id: topic.id, name: topic.name, subjectName: subject.name })
                    : undefined
                }
              />
            ))}
          </View>
        ))
      )}
    </View>
  );
}

function SearchResults({
  subjects,
  search,
  progress,
  onLogTopic,
}: {
  subjects: ExamSubject[];
  search: string;
  progress: ProgressMap;
  onLogTopic?: (topic: TopicTarget) => void;
}) {
  const matches = subjects.flatMap(subject =>
    subject.topics
      .filter(topic => topic.name.toLocaleLowerCase("tr-TR").includes(search))
      .map(topic => ({ subject, topic }))
  );
  return (
    <View style={styles.subjectTopicsWrapper}>
      <Text style={styles.muted}>{matches.length} konu bulundu</Text>
      {matches.slice(0, 40).map(({ subject, topic }) => (
        <TopicFocusCard
          key={topic.id}
          name={topic.name}
          caption={subject.name}
          status={classifyTopic(progress.get(topic.id))}
          progress={progress.get(topic.id)}
          onPress={
            onLogTopic
              ? () => onLogTopic({ id: topic.id, name: topic.name, subjectName: subject.name })
              : undefined
          }
        />
      ))}
    </View>
  );
}

/**
 * 5. Odak Kartı: Konu başlığı, durum rozeti, konu doğruluğu,
 * doğru/yanlış/boş alt bilgilendirmesi ve doğrudan hızlı çalışma/soru kaydetme eylemi.
 */
function TopicFocusCard({
  name,
  caption,
  status,
  progress,
  onPress,
}: {
  name: string;
  caption?: string;
  status: TopicStatus;
  progress?: ExamProgressDto;
  onPress?: () => void;
}) {
  const hasQuestions = progress && progress.totalCount > 0;
  const correct = progress?.correctCount ?? 0;
  const incorrect = progress?.incorrectCount ?? 0;
  const empty = hasQuestions ? Math.max(0, progress.totalCount - (correct + incorrect)) : 0;
  const accuracyStr = hasQuestions ? formatAccuracy(correct, incorrect) : null;
  const netStr = hasQuestions ? `${progress.netScore.toFixed(1)} net` : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}${caption ? `, ${caption}` : ""}: ${TOPIC_STATUS_LABELS[status]}`}
      accessibilityHint={onPress ? "Bu konu için çalışma veya soru kaydetmek için dokun" : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.focusCard, pressed && onPress && styles.pressed]}
    >
      {/* Üst Satır: Konu Adı & Durum Rozeti & Hızlı Kayıt Aksiyonu */}
      <View style={styles.focusCardHeader}>
        <View style={styles.flex1}>
          <Text style={styles.topicName}>{name}</Text>
          {caption ? <Text style={styles.muted}>{caption}</Text> : null}
        </View>
        <View style={styles.badgeRow}>
          <View style={[styles.statusBadge, { backgroundColor: `${topicStatusColor[status]}20` }]}>
            <View style={[styles.statusDot, { backgroundColor: topicStatusColor[status] }]} />
            <Text style={[styles.statusBadgeText, { color: topicStatusColor[status] }]}>
              {TOPIC_STATUS_LABELS[status]}
            </Text>
          </View>
          {onPress ? (
            <View style={styles.quickAddIcon}>
              <Ionicons name="add" size={18} color={mobileTheme.colors.primary} />
            </View>
          ) : null}
        </View>
      </View>

      {/* Alt Bilgilendirme: Doğruluk & Doğru / Yanlış / Boş / Net */}
      <View style={styles.focusCardFooter}>
        {hasQuestions ? (
          <View style={styles.statsGroup}>
            {/* Doğruluk Metriği */}
            <View style={styles.accuracyWrap}>
              <Text style={styles.accuracyLabel}>Doğruluk</Text>
              <Text style={styles.accuracyValue}>%{accuracyStr}</Text>
            </View>

            <View style={styles.dividerVertical} />

            {/* D / Y / B Sayaçları */}
            <View style={styles.dybRow}>
              <View style={styles.dybItem}>
                <Ionicons name="checkmark-circle" size={13} color={mobileTheme.colors.success} />
                <Text style={styles.dybCorrect}>{correct} D</Text>
              </View>
              <View style={styles.dybItem}>
                <Ionicons name="close-circle" size={13} color={mobileTheme.colors.danger} />
                <Text style={styles.dybIncorrect}>{incorrect} Y</Text>
              </View>
              {empty > 0 ? (
                <View style={styles.dybItem}>
                  <Ionicons name="remove-circle-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.dybEmpty}>{empty} B</Text>
                </View>
              ) : null}
              {netStr ? <Text style={styles.dybNet}>({netStr})</Text> : null}
            </View>
          </View>
        ) : progress && progress.sessionCount > 0 ? (
          <View style={styles.statsGroup}>
            <Text style={styles.muted}>
              {progress.sessionCount} çalışma · {progress.totalMinutes} dk odaklanma
            </Text>
          </View>
        ) : (
          <Text style={styles.muted}>Henüz çalışma kaydı yok</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  search: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: { flex: 1, minHeight: 48, ...mobileTheme.type.body, color: mobileTheme.colors.text },
  subjectGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  subjectCard: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 96,
    gap: 6,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  subjectCardSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  subjectName: { flexGrow: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subjectTopicsWrapper: { gap: 10 },
  subjectSummaryCard: { padding: 14, gap: 10 },
  subjectHeader: { gap: 2 },
  heading: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  group: { gap: 8 },
  groupTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    paddingTop: 8,
    paddingBottom: 2,
  },
  flex1: { flex: 1 },
  pressed: { opacity: 0.75 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },

  // Odak Kartı Stilleri
  focusCard: {
    padding: 14,
    gap: 10,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  focusCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quickAddIcon: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  topicName: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusBadgeText: {
    ...mobileTheme.type.label,
    fontSize: 11,
  },
  focusCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  statsGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  accuracyWrap: {
    alignItems: "flex-start",
  },
  accuracyLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  accuracyValue: {
    ...mobileTheme.type.label,
    fontSize: 13,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dividerVertical: {
    width: 1,
    height: 20,
    backgroundColor: mobileTheme.colors.border,
  },
  dybRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  dybItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  dybCorrect: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.success,
    fontVariant: ["tabular-nums"],
  },
  dybIncorrect: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.danger,
    fontVariant: ["tabular-nums"],
  },
  dybEmpty: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  dybNet: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
}));

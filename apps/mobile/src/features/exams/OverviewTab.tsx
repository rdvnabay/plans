import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { ExamProgressDto, ExamSubject, MockExamDto } from "@personalhub/api-client";
import {
  accuracyOf,
  classifyTopic,
  daysBetweenKeys,
  EXAM_DEFINITIONS,
  formatAccuracy,
  formatDurationCompact,
  fromDateKey,
  nextOfficialExamDate,
  summarizeMockTrend,
  toDateKey,
  TOPIC_STATUS_LABELS,
  type ExamKind,
  type StudySession,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatNet } from "@/features/exams/api";
import type { ExamGoal } from "@/features/exams/examPreferences";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { recentTopics } from "@/features/exams/TopicPicker";
import { topicStatusColor } from "@/features/exams/topicStatus";
import { ExamCountdownHeroCard } from "@/features/exams/widgets/ExamCountdownHeroCard";
import { mobileTheme, themedStyles } from "@/theme";

type OverviewTabProps = {
  examType: ExamKind;
  goal: ExamGoal | undefined;
  subjects: ExamSubject[];
  topicProgress: ExamProgressDto[];
  sessions: StudySession[];
  mocks: MockExamDto[];
  onEditGoal: () => void;
  onStudy: (topic: TopicTarget) => void;
  /** Konu seçiciyi açar ("Başka konu"). */
  onPickTopic: () => void;
  onAddMock: () => void;
  onOpenTopics: () => void;
};

const topicAccuracy = (progress?: ExamProgressDto) =>
  accuracyOf(progress?.correctCount ?? 0, progress?.incorrectCount ?? 0) ?? 0;

/** Sınavın tek bakışlık özeti: kalan gün, hedefe uzaklık, günlük tempo ve sıradaki adım. */
export function OverviewTab(props: OverviewTabProps) {
  const {
    examType,
    goal,
    subjects,
    topicProgress,
    sessions,
    mocks,
    onEditGoal,
    onStudy,
    onPickTopic,
    onAddMock,
    onOpenTopics,
  } = props;

  const todayKey = toDateKey(new Date());
  const trend = useMemo(() => summarizeMockTrend(mocks), [mocks]);
  const examDate = goal?.examDate ?? nextOfficialExamDate(examType, todayKey)?.date ?? null;
  const daysLeft = examDate ? Math.max(0, daysBetweenKeys(todayKey, examDate)) : null;
  const targetRank = goal?.targetNet ? `${formatNet(goal.targetNet)} Net` : "İlk 10.000";
  const formattedExamDate = examDate
    ? fromDateKey(examDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const progressById = useMemo(() => new Map(topicProgress.map(item => [item.topicId, item])), [topicProgress]);
  const allTopics = useMemo(
    () =>
      subjects.flatMap(subject =>
        subject.topics.map(topic => ({ subject, topic, progress: progressById.get(topic.id) }))
      ),
    [subjects, progressById]
  );

  const studied = useMemo(() => allTopics.filter(item => classifyTopic(item.progress) !== "new").length, [allTopics]);

  const priority = useMemo(
    () =>
      allTopics
        .filter(item => classifyTopic(item.progress) === "needsWork")
        .sort((a, b) => topicAccuracy(a.progress) - topicAccuracy(b.progress))
        .slice(0, 3),
    [allTopics]
  );

  const recent = useMemo(() => recentTopics(sessions, subjects, 3), [sessions, subjects]);
  const nextNew = useMemo(
    () =>
      subjects
        .map(subject => ({
          subject,
          topic: subject.topics.find(topic => classifyTopic(progressById.get(topic.id)) === "new"),
        }))
        .filter(item => item.topic)
        .slice(0, 3 - priority.length),
    [subjects, progressById, priority.length]
  );

  // Günlük gerçek aktivite hesaplaması
  const todaySessions = useMemo(() => {
    return sessions.filter(s => {
      if (!s.createdAt) return false;
      return toDateKey(s.createdAt) === todayKey;
    });
  }, [sessions, todayKey]);
  const todayQuestions = useMemo(
    () =>
      todaySessions.reduce(
        (sum, s) => sum + (s.totalCount ?? (s.correctCount ?? 0) + (s.incorrectCount ?? 0) + (s.emptyCount ?? 0)),
        0
      ),
    [todaySessions]
  );
  const todayMinutes = useMemo(
    () => todaySessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0),
    [todaySessions]
  );

  // Ders konu ilerleme özetleri
  const subjectProgressList = useMemo(() => {
    return subjects.map(subject => {
      const total = subject.topics.length;
      const completed = subject.topics.filter(t => classifyTopic(progressById.get(t.id)) !== "new").length;
      const ratio = total > 0 ? completed / total : 0;
      return {
        id: subject.id,
        name: subject.name,
        total,
        completed,
        ratio,
        percent: Math.round(ratio * 100),
      };
    });
  }, [subjects, progressById]);

  return (
    <View style={styles.container}>
      {/* 1. Geri Sayım ve Hedef Hero Kartı */}
      <ExamCountdownHeroCard
        examName={EXAM_DEFINITIONS[examType].title}
        daysLeft={daysLeft}
        targetRank={targetRank}
        examDate={formattedExamDate}
        onPress={onEditGoal}
      />

      {/* 2. Gerçek Günlük ve Genel KPI Şeridi */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Bugün Çözülen</Text>
          <Text style={styles.kpiValue}>{todayQuestions} Soru</Text>
          <Text style={styles.kpiSub}>Günlük soru temposu</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Odak Süresi</Text>
          <Text style={styles.kpiValue}>{formatDurationCompact(todayMinutes)}</Text>
          <Text style={styles.kpiSub}>Bugünkü çalışma</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Son Deneme</Text>
          <Text style={styles.kpiValue}>{trend.latestNet !== null ? `${formatNet(trend.latestNet)} Net` : "—"}</Text>
          <Text style={styles.kpiSub}>
            {trend.delta !== null
              ? `${trend.delta >= 0 ? "+" : ""}${formatNet(trend.delta)} önceki denemeye göre`
              : "Genel deneme"}
          </Text>
        </View>
      </View>

      {/* 3. Hızlı Aksiyon & Son Çalışılanlar */}
      <View style={styles.quick}>
        <View style={styles.actions}>
          <QuickAction
            icon="add"
            label={recent.length ? "Kayıt ekle" : "İlk kaydını gir"}
            primary
            onPress={onPickTopic}
          />
          <QuickAction icon="document-text-outline" label="Deneme" onPress={onAddMock} />
        </View>
        {recent.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.recentScroll}
            contentContainerStyle={styles.recentRow}
          >
            {recent.map(topic => (
              <Chip key={topic.id} icon="time-outline" label={topic.name} onPress={() => onStudy(topic)} />
            ))}
          </ScrollView>
        ) : null}
      </View>

      {/* 4. Ders Bazında Gerçek Müfredat İlerlemesi */}
      <Card style={styles.subjectMasteryCard}>
        <SectionHeader title="Ders İlerlemesi" actionLabel="Tüm konular" onAction={onOpenTopics} />
        <Text style={styles.muted}>
          Toplam {studied}/{allTopics.length} konuya çalıştın.
        </Text>
        <View style={styles.subjectList}>
          {subjectProgressList.map(item => (
            <View key={item.id} style={styles.subjectItem}>
              <View style={styles.subjectHeaderRow}>
                <Text style={styles.subjectItemName}>{item.name}</Text>
                <Text style={styles.subjectItemStats}>
                  %{item.percent} · {item.completed}/{item.total} konu
                </Text>
              </View>
              <ProgressBar value={item.ratio} label={`${item.name} konu ilerleme durumu`} />
            </View>
          ))}
        </View>
      </Card>

      {/* 5. Sıradaki Adım (Öneri Listesi) */}
      <Card>
        <SectionHeader title="Sıradaki adım" actionLabel="Tüm konular" onAction={onOpenTopics} />
        <Text style={styles.muted}>Doğruluğu düşük olan ve henüz başlanmayan konular önceliklendirildi.</Text>
        {priority.length + nextNew.length === 0 ? (
          <Text style={styles.body}>
            Harika gidiyorsun; tekrar listesi boş. Bir deneme çözerek seviyeni ölçebilirsin.
          </Text>
        ) : null}
        {priority.map(({ subject, topic, progress }) => (
          <SuggestionRow
            key={topic.id}
            status="needsWork"
            title={topic.name}
            subtitle={`${subject.name} · ${formatAccuracy(progress?.correctCount ?? 0, progress?.incorrectCount ?? 0)} doğruluk`}
            onPress={() => onStudy({ id: topic.id, name: topic.name, subjectName: subject.name })}
          />
        ))}
        {nextNew.map(({ subject, topic }) => (
          <SuggestionRow
            key={topic!.id}
            status="new"
            title={topic!.name}
            subtitle={`${subject.name} · ${TOPIC_STATUS_LABELS.new.toLocaleLowerCase("tr-TR")}`}
            onPress={() => onStudy({ id: topic!.id, name: topic!.name, subjectName: subject.name })}
          />
        ))}
      </Card>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  primary = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  primary?: boolean;
  onPress: () => void;
}) {
  const color = primary ? mobileTheme.colors.onPrimary : mobileTheme.colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        primary ? styles.quickPrimary : styles.quickSecondary,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.quickLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

function SuggestionRow({
  status,
  title,
  subtitle,
  onPress,
}: {
  status: "needsWork" | "new";
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityHint="Bu konu için çalışma kaydı aç"
      onPress={onPress}
      style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
    >
      <View style={[styles.dot, { backgroundColor: topicStatusColor[status] }]} />
      <View style={styles.suggestionCopy}>
        <Text style={styles.suggestionTitle}>{title}</Text>
        <Text style={styles.muted}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  container: {
    paddingBottom: 32,
    gap: 16,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 2,
  },
  kpiLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
  },
  kpiValue: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  kpiSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
  },
  quick: { gap: 10 },
  actions: { flexDirection: "row", gap: 10 },
  quickAction: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
  },
  quickPrimary: { flex: 1.6, backgroundColor: mobileTheme.colors.primaryDeep },
  quickSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  quickLabel: { ...mobileTheme.type.bodyStrong },
  recentScroll: { flexGrow: 0 },
  recentRow: { alignItems: "center", gap: 8, paddingRight: 4 },
  subjectMasteryCard: {
    padding: 14,
    gap: 12,
  },
  subjectList: {
    gap: 10,
    marginTop: 4,
  },
  subjectItem: {
    gap: 4,
  },
  subjectHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subjectItemName: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  subjectItemStats: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  suggestion: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  suggestionCopy: { flex: 1, gap: 2 },
  suggestionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.85 },
}));

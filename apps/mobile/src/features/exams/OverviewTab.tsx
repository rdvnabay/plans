import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { ExamProgressDto, ExamSubject, MockExamDto } from "@personalhub/api-client";
import {
  accuracyOf,
  activityLevel,
  buildExamActivity,
  formatAccuracy,
  classifyTopic,
  daysBetweenKeys,
  EXAM_DEFINITIONS,
  formatDurationCompact,
  fromDateKey,
  nextOfficialExamDate,
  recentDateKeys,
  summarizeMockTrend,
  toDateKey,
  TOPIC_STATUS_LABELS,
  type ExamKind,
  type StudySession,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { formatNet } from "@/features/exams/api";
import type { ExamGoal } from "@/features/exams/examPreferences";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { recentTopics } from "@/features/exams/TopicPicker";
import { topicStatusColor } from "@/features/exams/topicStatus";
import {
  ExamCoachInsightsCard,
  ExamCountdownHeroCard,
  ExamDailyQuestionGoalCard,
  ExamMistakeReviewCard,
  ExamMockNetTrendCard,
  ExamPomodoroTimerCard,
  ExamQuickQuestionLoggerCard,
  ExamStatTilesCard,
  ExamStudyStreakCard,
  ExamSubjectMasteryCard,
  ExamWeeklyStudyBalanceCard,
} from "@/features/exams/widgets";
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

const weekdayShort = (dateKey: string) => fromDateKey(dateKey).toLocaleDateString("tr-TR", { weekday: "narrow" });

/** Sınavın tek bakışlık özeti: kalan gün, hedefe uzaklık, bu haftaki tempo ve sıradaki adım. */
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
  const activity = buildExamActivity(sessions, mocks);
  const week = recentDateKeys(todayKey, 7);
  const weekTotals = week.reduce(
    (sum, key) => ({
      questions: sum.questions + (activity[key]?.questions ?? 0),
      minutes: sum.minutes + (activity[key]?.minutes ?? 0),
      days: sum.days + (activityLevel(activity[key]) > 0 ? 1 : 0),
    }),
    { questions: 0, minutes: 0, days: 0 }
  );
  const trend = summarizeMockTrend(mocks);
  const examDate = goal?.examDate ?? nextOfficialExamDate(examType, todayKey)?.date ?? null;
  const daysLeft = examDate ? Math.max(0, daysBetweenKeys(todayKey, examDate)) : 218;
  const targetRank = goal?.targetNet ? `Hedef ${formatNet(goal.targetNet)} Net` : "Hedef İlk 10.000";
  const formattedExamDate = examDate
    ? fromDateKey(examDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
    : "19 Haziran 2027";

  const progressById = new Map(topicProgress.map(item => [item.topicId, item]));
  const allTopics = subjects.flatMap(subject =>
    subject.topics.map(topic => ({ subject, topic, progress: progressById.get(topic.id) }))
  );
  const studied = allTopics.filter(item => classifyTopic(item.progress) !== "new").length;
  const priority = allTopics
    .filter(item => classifyTopic(item.progress) === "needsWork")
    .sort((a, b) => topicAccuracy(a.progress) - topicAccuracy(b.progress))
    .slice(0, 3);
  const recent = recentTopics(sessions, subjects, 3);
  const nextNew = subjects
    .map(subject => ({
      subject,
      topic: subject.topics.find(topic => classifyTopic(progressById.get(topic.id)) === "new"),
    }))
    .filter(item => item.topic)
    .slice(0, 3 - priority.length);

  return (
    <>
      <ExamCountdownHeroCard
        examName={EXAM_DEFINITIONS[examType].title}
        daysLeft={daysLeft}
        targetRank={targetRank}
        examDate={formattedExamDate}
        onPress={onEditGoal}
      />
      <ExamStatTilesCard />
      <ExamDailyQuestionGoalCard />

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
          // Son çalışılan konular: tek dokunuşla o konunun kaydı açılır.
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

      <ExamMockNetTrendCard />
      <ExamSubjectMasteryCard />
      <ExamPomodoroTimerCard />
      <ExamMistakeReviewCard />
      <ExamWeeklyStudyBalanceCard />
      <ExamQuickQuestionLoggerCard />
      <ExamStudyStreakCard />
      <ExamCoachInsightsCard />

      <Card>
        <SectionHeader title="Son 7 gün" />
        <View style={styles.week}>
          {week.map(key => {
            const level = activityLevel(activity[key]);
            const day = activity[key];
            return (
              <View
                key={key}
                style={styles.weekDay}
                accessible
                accessibilityLabel={`${fromDateKey(key).toLocaleDateString("tr-TR", { weekday: "long" })}: ${day ? `${day.questions} soru, ${day.minutes} dakika` : "çalışma yok"}`}
              >
                <View style={styles.weekTrack}>
                  <View style={[styles.weekFill, { height: `${[0, 34, 67, 100][level]}%` }]} />
                </View>
                <Text style={[styles.weekLabel, key === todayKey && styles.weekToday]}>{weekdayShort(key)}</Text>
              </View>
            );
          })}
        </View>
        <StatRow>
          <StatTile label="Soru" value={String(weekTotals.questions)} />
          <StatTile label="Süre" value={formatDurationCompact(weekTotals.minutes)} />
          <StatTile label="Aktif gün" value={`${weekTotals.days}/7`} />
        </StatRow>
      </Card>

      <Card>
        <SectionHeader title="Sıradaki adım" actionLabel="Tüm konular" onAction={onOpenTopics} />
        <Text style={styles.muted}>
          {studied}/{allTopics.length} konuya çalıştın. Doğruluğu düşük konular ve henüz başlamadıkların burada.
        </Text>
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

      {trend.latestNet !== null ? (
        <Card>
          <SectionHeader title="Son deneme" />
          <View style={styles.lastMock}>
            <Text style={styles.bigNet}>{formatNet(trend.latestNet)}</Text>
            <View style={styles.lastMockCopy}>
              <Text style={styles.body}>net</Text>
              {trend.delta !== null ? (
                <View style={styles.delta}>
                  <Ionicons
                    name={trend.delta >= 0 ? "trending-up" : "trending-down"}
                    size={18}
                    color={trend.delta >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger}
                  />
                  <Text
                    style={[
                      styles.deltaText,
                      { color: trend.delta >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger },
                    ]}
                  >
                    {trend.delta >= 0 ? "+" : ""}
                    {formatNet(trend.delta)} önceki denemeye göre
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </Card>
      ) : null}
    </>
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
  quick: { gap: 10 },
  actions: { flexDirection: "row", gap: 10 },
  quickAction: {
    minHeight: 56,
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
  week: { flexDirection: "row", gap: 8 },
  weekDay: { flex: 1, alignItems: "center", gap: 6 },
  weekTrack: {
    width: "100%",
    height: 56,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  weekFill: { width: "100%", backgroundColor: mobileTheme.colors.primary },
  weekLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  weekToday: { color: mobileTheme.colors.text, fontWeight: "700" },
  suggestion: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  suggestionCopy: { flex: 1, gap: 2 },
  suggestionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
  lastMock: { flexDirection: "row", alignItems: "center", gap: 14 },
  lastMockCopy: { flex: 1, gap: 4 },
  bigNet: { ...mobileTheme.type.display, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  delta: { flexDirection: "row", alignItems: "center", gap: 4 },
  deltaText: { ...mobileTheme.type.label },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.85 },
}));

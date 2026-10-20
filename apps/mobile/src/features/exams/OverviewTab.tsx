import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { ExamProgressDto, ExamSubject, MockExamDto } from "@personalhub/api-client";
import {
  accuracyOf,
  activityLevel,
  buildExamActivity,
  formatAccuracy,
  classifyTopic,
  daysBetweenKeys,
  EXAM_DEFINITIONS,
  examStreak,
  formatDurationCompact,
  fromDateKey,
  nextOfficialExamDate,
  recentDateKeys,
  summarizeMockTrend,
  toDateKey,
  TOPIC_STATUS_LABELS,
  type ExamActivityDay,
  type ExamKind,
  type StudySession,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { formatNet } from "@/features/exams/api";
import type { ExamGoal } from "@/features/exams/examPreferences";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { recentTopics } from "@/features/exams/TopicPicker";
import { topicStatusColor } from "@/features/exams/topicStatus";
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
  const streak = examStreak(activity, todayKey);
  const trend = summarizeMockTrend(mocks);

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
      <HeroCard
        examType={examType}
        goal={goal}
        latestNet={trend.latestNet}
        todayKey={todayKey}
        today={activity[todayKey]}
        streak={streak}
        onEditGoal={onEditGoal}
      />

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

type HeroCardProps = {
  examType: ExamKind;
  goal: ExamGoal | undefined;
  latestNet: number | null;
  todayKey: string;
  today: ExamActivityDay | undefined;
  streak: number;
  onEditGoal: () => void;
};

/**
 * Tek kartta üç bilgi: kalan gün (sol, büyük), hedefe uzaklık (sağ + çubuk), bugünün özeti (alt şerit).
 * Karta dokununca hedef ve tarih düzenlenir.
 */
function HeroCard({ examType, goal, latestNet, todayKey, today, streak, onEditGoal }: HeroCardProps) {
  const examDate = goal?.examDate ?? nextOfficialExamDate(examType, todayKey)?.date ?? null;
  const daysLeft = examDate ? daysBetweenKeys(todayKey, examDate) : null;
  const hasCountdown = examDate !== null && daysLeft !== null && daysLeft >= 0;
  const target = goal?.targetNet ?? null;
  const todayText =
    today && (today.questions || today.minutes)
      ? `Bugün ${today.questions} soru · ${formatDurationCompact(today.minutes)}`
      : "Bugün henüz kayıt yok";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${EXAM_DEFINITIONS[examType].label}: ${hasCountdown ? `${daysLeft} gün kaldı` : "sınav tarihi yok"}${target ? `, hedef ${target} net` : ""}. ${todayText}`}
      accessibilityHint="Hedef net ve sınav tarihini düzenle"
      onPress={onEditGoal}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
    >
      <View style={styles.heroTop}>
        <View style={styles.heroCountdown}>
          {hasCountdown ? (
            <>
              <Text style={styles.heroNumber}>{daysLeft === 0 ? "Bugün" : daysLeft}</Text>
              <Text style={styles.heroStrong}>{daysLeft === 0 ? "sınav günü" : "gün kaldı"}</Text>
              <Text style={styles.heroText}>
                {fromDateKey(examDate!).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.heroNumber}>—</Text>
              <Text style={styles.heroStrong}>Sınav tarihini ekle</Text>
            </>
          )}
        </View>
        <View style={styles.heroGoal}>
          <Ionicons name="create-outline" size={18} color={mobileTheme.colors.onPrimary} style={styles.heroEdit} />
          {target ? (
            <>
              <Text style={styles.heroText}>Hedef</Text>
              <Text style={styles.heroGoalValue}>{formatNet(target)}</Text>
              <Text style={styles.heroText}>Son {latestNet !== null ? formatNet(latestNet) : "—"}</Text>
            </>
          ) : (
            <Text style={styles.heroStrong}>Hedef net ekle</Text>
          )}
        </View>
      </View>
      {target ? (
        <ProgressBar
          value={latestNet !== null ? latestNet / target : 0}
          color={mobileTheme.colors.accent}
          trackColor={mobileTheme.colors.primaryDeep}
          label="Hedef nete ilerleme"
        />
      ) : null}
      <View style={styles.heroFooter}>
        <Text style={styles.heroText}>{todayText}</Text>
        {streak > 0 ? (
          <View style={styles.heroStreak}>
            <Ionicons name="flame" size={16} color={mobileTheme.colors.onPrimary} />
            <Text style={styles.heroStrong}>{streak} gün</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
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
  hero: {
    gap: 14,
    padding: 18,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  heroTop: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  heroCountdown: { flex: 1 },
  heroNumber: {
    fontSize: 48,
    lineHeight: 52,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
  },
  heroText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  heroStrong: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  heroGoal: { alignItems: "flex-end" },
  heroEdit: { marginBottom: 6 },
  heroGoalValue: { ...mobileTheme.type.title, color: mobileTheme.colors.onPrimary, fontVariant: ["tabular-nums"] },
  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.onPrimary,
  },
  heroStreak: { flexDirection: "row", alignItems: "center", gap: 4 },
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

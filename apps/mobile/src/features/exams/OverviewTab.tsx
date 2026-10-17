import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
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
  type ExamKind,
  type StudySession,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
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
import { mobileTheme } from "@/theme";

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

const topicAccuracy = (progress?: ExamProgressDto) => accuracyOf(progress?.correctCount ?? 0, progress?.incorrectCount ?? 0) ?? 0;

const weekdayShort = (dateKey: string) => fromDateKey(dateKey).toLocaleDateString("tr-TR", { weekday: "narrow" });

/** Sınavın tek bakışlık özeti: kalan gün, hedefe uzaklık, bu haftaki tempo ve sıradaki adım. */
export function OverviewTab(props: OverviewTabProps) {
  const { examType, goal, subjects, topicProgress, sessions, mocks, onEditGoal, onStudy, onPickTopic, onAddMock, onOpenTopics } = props;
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
  const allTopics = subjects.flatMap(subject => subject.topics.map(topic => ({ subject, topic, progress: progressById.get(topic.id) })));
  const studied = allTopics.filter(item => classifyTopic(item.progress) !== "new").length;
  const priority = allTopics
    .filter(item => classifyTopic(item.progress) === "needsWork")
    .sort((a, b) => topicAccuracy(a.progress) - topicAccuracy(b.progress))
    .slice(0, 3);
  const recent = recentTopics(sessions, subjects, 3);
  const nextNew = subjects
    .map(subject => ({ subject, topic: subject.topics.find(topic => classifyTopic(progressById.get(topic.id)) === "new") }))
    .filter(item => item.topic)
    .slice(0, 3 - priority.length);

  return (
    <>
      <CountdownCard examType={examType} goal={goal} latestNet={trend.latestNet} todayKey={todayKey} onEditGoal={onEditGoal} />

      <Card>
        <SectionHeader title="Hızlı kayıt" />
        {recent.length ? (
          <View style={styles.chips}>
            {recent.map(topic => (
              <Chip key={topic.id} icon="time-outline" label={topic.name} onPress={() => onStudy(topic)} />
            ))}
            <Chip icon="search" label="Başka konu" onPress={onPickTopic} />
          </View>
        ) : (
          <Text style={styles.muted}>Bugün çalıştığın konuyu ve çözdüğün soruları birkaç dokunuşla kaydet.</Text>
        )}
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button label={recent.length ? "Kayıt ekle" : "İlk kaydını gir"} onPress={onPickTopic} />
          </View>
          <View style={styles.action}>
            <Button label="Deneme ekle" variant="secondary" onPress={onAddMock} />
          </View>
        </View>
      </Card>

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
          <StatTile label={streak > 0 ? "Gün seri" : "Aktif gün"} value={String(streak > 0 ? streak : weekTotals.days)} />
        </StatRow>
      </Card>

      <Card>
        <SectionHeader title="Sıradaki adım" actionLabel="Tüm konular" onAction={onOpenTopics} />
        <Text style={styles.muted}>
          {studied}/{allTopics.length} konuya çalıştın. Doğruluğu düşük konular ve henüz başlamadıkların burada.
        </Text>
        {priority.length + nextNew.length === 0 ? (
          <Text style={styles.body}>Harika gidiyorsun; tekrar listesi boş. Bir deneme çözerek seviyeni ölçebilirsin.</Text>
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
                  <Text style={[styles.deltaText, { color: trend.delta >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger }]}>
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

type CountdownCardProps = { examType: ExamKind; goal: ExamGoal | undefined; latestNet: number | null; todayKey: string; onEditGoal: () => void };

function CountdownCard({ examType, goal, latestNet, todayKey, onEditGoal }: CountdownCardProps) {
  const definition = EXAM_DEFINITIONS[examType];
  const examDate = goal?.examDate ?? nextOfficialExamDate(examType, todayKey)?.date ?? null;
  const daysLeft = examDate ? daysBetweenKeys(todayKey, examDate) : null;
  const target = goal?.targetNet ?? null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Hedef net ve sınav tarihini düzenle"
      onPress={onEditGoal}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
    >
      <View style={styles.heroTop}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>{definition.label} hedefin</Text>
          {daysLeft !== null && daysLeft >= 0 ? (
            <Text style={styles.heroTitle}>{daysLeft === 0 ? "Sınav bugün" : `${daysLeft} gün kaldı`}</Text>
          ) : (
            <Text style={styles.heroTitle}>Sınav tarihini ekle</Text>
          )}
          {examDate && daysLeft !== null && daysLeft >= 0 ? (
            <Text style={styles.heroText}>
              {fromDateKey(examDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
            </Text>
          ) : null}
        </View>
        <Ionicons name="create-outline" size={22} color={mobileTheme.colors.onPrimary} />
      </View>
      {target ? (
        <View style={styles.heroGoal}>
          <View style={styles.heroGoalRow}>
            <Text style={styles.heroText}>Son deneme {latestNet !== null ? formatNet(latestNet) : "—"} net</Text>
            <Text style={styles.heroStrong}>Hedef {formatNet(target)}</Text>
          </View>
          <ProgressBar
            value={latestNet !== null ? latestNet / target : 0}
            color={mobileTheme.colors.accent}
            trackColor={mobileTheme.colors.primaryDeep}
            label="Hedef nete ilerleme"
          />
        </View>
      ) : (
        <Text style={styles.heroText}>Hedef netini belirle; denemelerin bu hedefe göre izlensin.</Text>
      )}
    </Pressable>
  );
}

function SuggestionRow({ status, title, subtitle, onPress }: { status: "needsWork" | "new"; title: string; subtitle: string; onPress: () => void }) {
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

const styles = StyleSheet.create({
  hero: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
  },
  heroTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  heroCopy: { flex: 1, gap: 2 },
  heroEyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary, textTransform: "uppercase", letterSpacing: 0.8 },
  heroTitle: { ...mobileTheme.type.display, color: mobileTheme.colors.onPrimary },
  heroText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  heroStrong: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  heroGoal: { gap: 8 },
  heroGoalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 12 },
  actions: { flexDirection: "row", gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  action: { flex: 1 },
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
});

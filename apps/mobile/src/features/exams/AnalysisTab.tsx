import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { MockExamDto } from "@personalhub/api-client";
import { activityLevel, buildExamActivity, formatDuration, type ExamKind, type StudySession } from "@personalhub/shared";
import { HeatCalendar } from "@/components/HeatCalendar";
import { MiniBarChart } from "@/components/MiniBarChart";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { formatNet, useExamAnalytics } from "@/features/exams/api";
import { scopeLabels } from "@/features/exams/MockExamsTab";
import { dayKeyOf, formatDayTitle, periodTitle, statsPeriods, useMonthSelection, type StatsPeriod } from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

const chartMetrics = [
  { value: "net", label: "Net" },
  { value: "questions", label: "Soru" },
  { value: "minutes", label: "Süre" },
] as const;

type ChartMetric = (typeof chartMetrics)[number]["value"];

type AnalysisTabProps = {
  examType: ExamKind;
  sessions: StudySession[];
  mocks: MockExamDto[];
};

/** Dönemsel performans + ısı haritalı çalışma takvimi. */
export function AnalysisTab({ examType, sessions, mocks }: AnalysisTabProps) {
  const [period, setPeriod] = useState<StatsPeriod>("weekly");
  const [metric, setMetric] = useState<ChartMetric>("net");
  const analytics = useExamAnalytics(examType, period);
  const { month, setMonth, selectedDate, setSelectedDate } = useMonthSelection();

  const activity = buildExamActivity(sessions, mocks);
  const levels = Object.fromEntries(Object.entries(activity).map(([key, day]) => [key, activityLevel(day)]));
  const mockDays = new Set(mocks.map(mock => dayKeyOf(mock.takenAt)));
  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const monthTotals = Object.entries(activity)
    .filter(([key]) => key.startsWith(monthPrefix))
    .reduce((sum, [, day]) => ({ days: sum.days + 1, questions: sum.questions + day.questions, minutes: sum.minutes + day.minutes }), {
      days: 0,
      questions: 0,
      minutes: 0,
    });
  const daySessions = sessions.filter(session => dayKeyOf(session.createdAt) === selectedDate);
  const dayMocks = mocks.filter(mock => dayKeyOf(mock.takenAt) === selectedDate);

  return (
    <>
      <SegmentedControl options={statsPeriods} value={period} onChange={setPeriod} />
      <QueryState query={analytics} loadingText="İstatistikler hesaplanıyor…">
        {data => (
          <>
            <StatRow>
              <StatTile label={`${periodTitle(period)} net`} value={formatNet(Math.round(data.totalNet * 10) / 10)} />
              <StatTile label="Soru" value={String(data.totalQuestions)} />
              <StatTile label="Doğruluk" value={data.totalQuestions ? `%${Math.round(data.overallAccuracy)}` : "—"} />
            </StatRow>
            <Card>
              <SectionHeader title="Gelişim" />
              <SegmentedControl options={chartMetrics} value={metric} onChange={setMetric} />
              <MiniBarChart
                items={data.timeline.map(item => ({
                  label: item.label,
                  value: metric === "net" ? item.netScore : metric === "questions" ? item.questions : item.minutes,
                }))}
                formatValue={value => (metric === "minutes" ? formatDuration(value) : formatNet(Math.round(value * 10) / 10))}
              />
            </Card>
            <Card>
              <SectionHeader title="Ders performansı" />
              {data.subjectBreakdown.length ? (
                aggregateSubjects(data.subjectBreakdown).map(item => (
                  <View key={item.subjectId} style={styles.subject}>
                    <View style={styles.subjectHeader}>
                      <Text style={styles.subjectName}>{item.subjectName}</Text>
                      <Text style={styles.value}>{formatNet(Math.round(item.net * 10) / 10)} net</Text>
                    </View>
                    <ProgressBar
                      value={item.questions ? item.correct / item.questions : 0}
                      color={accuracyColor(item.questions ? item.correct / item.questions : 0)}
                      label={`${item.subjectName} doğruluk oranı`}
                    />
                    <Text style={styles.muted}>
                      {item.questions} soru · %{item.questions ? Math.round((item.correct / item.questions) * 100) : 0} doğruluk · {formatDuration(item.minutes)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.muted}>Bu dönem için henüz kayıt yok.</Text>
              )}
            </Card>
          </>
        )}
      </QueryState>

      <SectionHeader title="Çalışma takvimi" />
      <Text style={styles.muted}>
        Bu ay {monthTotals.days} gün çalıştın · {monthTotals.questions} soru · {formatDuration(monthTotals.minutes)}
      </Text>
      <HeatCalendar
        month={month}
        levels={levels}
        marked={mockDays}
        selectedDate={selectedDate}
        onSelect={setSelectedDate}
        onMonthChange={setMonth}
        describeDay={key => {
          const day = activity[key];
          return day ? `${day.questions} soru, ${day.minutes} dakika` : "çalışma yok";
        }}
      />
      <Card>
        <SectionHeader title={formatDayTitle(selectedDate)} />
        {daySessions.length + dayMocks.length === 0 ? <Text style={styles.muted}>Bu gün kayıt yok.</Text> : null}
        {dayMocks.map(mock => (
          <ListRow
            key={mock.id}
            icon="document-text-outline"
            title={mock.title}
            subtitle={`${scopeLabels[mock.scope]} · ${mock.totalQuestions} soru`}
            trailing={<Text style={styles.value}>{formatNet(mock.totalNet)} net</Text>}
          />
        ))}
        {daySessions.map(session => (
          <ListRow
            key={session.id}
            icon="school-outline"
            title={session.subjectName}
            subtitle={`${session.totalCount ?? 0} soru · ${formatDuration(session.durationMinutes)}`}
            trailing={
              session.totalCount ? (
                <Text style={styles.value}>%{Math.round(((session.correctCount ?? 0) / session.totalCount) * 100)}</Text>
              ) : undefined
            }
          />
        ))}
      </Card>
    </>
  );
}

/** API konu bazlı döndürür; derse göre toplanır. */
function aggregateSubjects(
  items: { subjectId: string; subjectName: string; totalCount: number; correctCount: number; netScore: number; totalMinutes: number }[]
) {
  const map = new Map<string, { subjectId: string; subjectName: string; questions: number; correct: number; net: number; minutes: number }>();
  for (const item of items) {
    const entry = map.get(item.subjectId) ?? { subjectId: item.subjectId, subjectName: item.subjectName, questions: 0, correct: 0, net: 0, minutes: 0 };
    entry.questions += item.totalCount;
    entry.correct += item.correctCount;
    entry.net += item.netScore;
    entry.minutes += item.totalMinutes;
    map.set(item.subjectId, entry);
  }
  return [...map.values()].sort((a, b) => b.questions - a.questions);
}

function accuracyColor(ratio: number): string {
  if (ratio < 0.6) return mobileTheme.colors.danger;
  if (ratio < 0.8) return mobileTheme.colors.warning;
  return mobileTheme.colors.success;
}

const styles = StyleSheet.create({
  subject: { gap: 6, paddingVertical: 4 },
  subjectHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  subjectName: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});

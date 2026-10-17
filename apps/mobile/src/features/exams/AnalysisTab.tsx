import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { ExamSubject, MockExamDto } from "@personalhub/api-client";
import {
  activityLevel,
  bucketLogs,
  buildExamActivity,
  compareRanges,
  filterLogs,
  formatAccuracy,
  formatDuration,
  formatDurationCompact,
  STATS_RANGES,
  subjectBreakdown,
  toDateKey,
  type ExamKind,
  type LogTotals,
  type StatsBucket,
  type StatsRange,
  type StudySession,
} from "@personalhub/shared";
import { HeatCalendar } from "@/components/HeatCalendar";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatNet } from "@/features/exams/api";
import { scopeLabels } from "@/features/exams/MockExamsTab";
import { dayKeyOf, formatDayTitle, useMonthSelection } from "@/features/modules/shared";
import { mobileTheme } from "@/theme";

const metrics = [
  { value: "questions", label: "Soru" },
  { value: "minutes", label: "Süre" },
  { value: "accuracy", label: "Doğruluk" },
] as const;

type Metric = (typeof metrics)[number]["value"];

/** Grafiğin anlamlı olması için gereken en az aktif gün. */
const MIN_ACTIVE_DAYS = 3;

type AnalysisTabProps = {
  examType: ExamKind;
  subjects: ExamSubject[];
  sessions: StudySession[];
  mocks: MockExamDto[];
};

/**
 * İstatistik: dönem filtresi (7/30/90 gün, Tümü) ile istemcide hesaplanan genel bakış, önceki döneme fark,
 * tablo alternatifli gelişim grafiği, ders bazlı doğru/yanlış/boş dağılımı ve ısı haritalı takvim.
 */
export function AnalysisTab({ subjects, sessions, mocks }: AnalysisTabProps) {
  const [range, setRange] = useState<StatsRange>("30d");
  const [metric, setMetric] = useState<Metric>("questions");
  const [asTable, setAsTable] = useState(false);
  const { month, setMonth, selectedDate, setSelectedDate } = useMonthSelection();
  const todayKey = toDateKey(new Date());

  const { current, previous } = compareRanges(sessions, range, todayKey);
  const buckets = bucketLogs(sessions, range, todayKey);
  const topicToSubject = new Map(subjects.flatMap(subject => subject.topics.map(topic => [topic.id, { id: subject.id, name: subject.name }] as const)));
  const bySubject = subjectBreakdown(filterLogs(sessions, range, todayKey), topicToSubject);

  const activity = buildExamActivity(sessions, mocks);
  const levels = Object.fromEntries(Object.entries(activity).map(([key, day]) => [key, activityLevel(day)]));
  const mockDays = new Set(mocks.map(mock => dayKeyOf(mock.takenAt)));
  const daySessions = sessions.filter(session => dayKeyOf(session.createdAt) === selectedDate);
  const dayMocks = mocks.filter(mock => dayKeyOf(mock.takenAt) === selectedDate);

  return (
    <>
      <SegmentedControl options={STATS_RANGES.map(item => ({ value: item.value, label: item.label }))} value={range} onChange={setRange} />

      <View style={styles.kpis}>
        <Kpi label="Çözülen soru" value={String(current.questions)} diff={previous ? current.questions - previous.questions : null} />
        <Kpi label="Çalışma süresi" value={formatDurationCompact(current.minutes)} diff={previous ? current.minutes - previous.minutes : null} unit="dk" />
        <Kpi label="Doğruluk" value={formatAccuracy(current.correct, current.incorrect)} diff={accuracyDiff(current, previous)} unit="puan" />
        <Kpi label="Kayıtlı gün" value={String(current.activeDays)} diff={previous ? current.activeDays - previous.activeDays : null} />
      </View>
      <Text style={styles.muted}>Doğruluk = doğru ÷ (doğru + yanlış); boş bıraktığın sorular doğruluğu düşürmez.</Text>

      <Card>
        <SectionHeader title="Gelişim" actionLabel={asTable ? "Grafik" : "Tablo olarak göster"} onAction={() => setAsTable(value => !value)} />
        <SegmentedControl options={metrics} value={metric} onChange={setMetric} />
        {current.activeDays < MIN_ACTIVE_DAYS ? (
          <Text style={styles.empty}>
            Grafik için {MIN_ACTIVE_DAYS - current.activeDays} gün daha kayıt gerekiyor. Her kayıt resmi netleştirir.
          </Text>
        ) : asTable ? (
          <BucketTable buckets={buckets} />
        ) : (
          <BucketChart buckets={buckets} metric={metric} />
        )}
      </Card>

      <Card>
        <SectionHeader title="Derslere göre" />
        {bySubject.length ? (
          <>
            <Legend />
            {bySubject.map(item => (
              <View key={item.subjectId} style={styles.subject}>
                <View style={styles.subjectHeader}>
                  <Text style={styles.subjectName}>{item.subjectName}</Text>
                  <Text style={styles.value}>{formatAccuracy(item.correct, item.incorrect)}</Text>
                </View>
                <StackedBar correct={item.correct} incorrect={item.incorrect} empty={item.empty} label={item.subjectName} />
                <Text style={styles.muted}>
                  {item.questions} soru · {item.correct} D · {item.incorrect} Y · {item.empty} B · {formatDuration(item.minutes)}
                </Text>
              </View>
            ))}
          </>
        ) : (
          <Text style={styles.muted}>Bu dönemde konu kaydı yok.</Text>
        )}
      </Card>

      <SectionHeader title="Çalışma takvimi" />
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
            subtitle={`${session.totalCount ?? 0} soru · ${formatDuration(session.durationMinutes)}${session.notes ? ` · ${session.notes}` : ""}`}
            trailing={session.totalCount ? <Text style={styles.value}>{formatAccuracy(session.correctCount ?? 0, session.incorrectCount ?? 0)}</Text> : undefined}
          />
        ))}
      </Card>
    </>
  );
}

function accuracyDiff(current: LogTotals, previous: LogTotals | null): number | null {
  if (!previous || current.accuracy === null || previous.accuracy === null) return null;
  return Math.round((current.accuracy - previous.accuracy) * 100);
}

function Kpi({ label, value, diff, unit }: { label: string; value: string; diff: number | null; unit?: string }) {
  const diffText = diff === null || diff === 0 ? null : `${diff > 0 ? "+" : ""}${diff}${unit ? ` ${unit}` : ""}`;
  return (
    <View style={styles.kpi} accessible accessibilityLabel={`${label}: ${value}${diffText ? `, önceki döneme göre ${diffText}` : ""}`}>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.kpiValue}>
        {value}
      </Text>
      <Text numberOfLines={1} style={styles.muted}>
        {label}
      </Text>
      {diffText ? (
        <View style={styles.diff}>
          <Ionicons name={diff! > 0 ? "arrow-up" : "arrow-down"} size={12} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.diffText}>{diffText}</Text>
        </View>
      ) : null}
    </View>
  );
}

const metricValue = (bucket: StatsBucket, metric: Metric) =>
  metric === "questions" ? bucket.questions : metric === "minutes" ? bucket.minutes : (bucket.accuracy ?? 0) * 100;

const formatMetric = (value: number, metric: Metric) =>
  metric === "questions" ? String(value) : metric === "minutes" ? formatDurationCompact(value) : `%${Math.round(value)}`;

/** Tek vurgu renkli sütun grafik; 14 sütuna kadar, kalabalıkta etiketler seyrekleşir. */
function BucketChart({ buckets, metric }: { buckets: StatsBucket[]; metric: Metric }) {
  const values = buckets.map(bucket => metricValue(bucket, metric));
  const maximum = Math.max(1, ...values);
  const peak = Math.max(...values);
  const labelEvery = buckets.length > 8 ? Math.ceil(buckets.length / 5) : 1;
  return (
    <View style={styles.chartBox}>
      <Text style={styles.muted}>En yüksek: {formatMetric(peak, metric)}</Text>
      <View style={styles.chart}>
        {buckets.map((bucket, index) => (
          <View key={bucket.key} style={styles.column} accessible accessibilityLabel={`${bucket.label}: ${formatMetric(values[index]!, metric)}`}>
            <View style={[styles.bar, { height: `${Math.max(2, (values[index]! / maximum) * 100)}%` }, values[index] === 0 && styles.barEmpty]} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {buckets.map((bucket, index) => (
          <Text key={bucket.key} numberOfLines={1} style={styles.label}>
            {index % labelEvery === 0 || index === buckets.length - 1 ? bucket.label : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}

function BucketTable({ buckets }: { buckets: StatsBucket[] }) {
  return (
    <View>
      <View style={[styles.tableRow, styles.tableHead]}>
        <Text style={[styles.cell, styles.cellWide, styles.muted]}>Dönem</Text>
        <Text style={[styles.cell, styles.muted]}>Soru</Text>
        <Text style={[styles.cell, styles.muted]}>Süre</Text>
        <Text style={[styles.cell, styles.muted]}>Doğruluk</Text>
      </View>
      {buckets.map(bucket => (
        <View key={bucket.key} style={styles.tableRow}>
          <Text style={[styles.cell, styles.cellWide, styles.cellText]}>{bucket.label}</Text>
          <Text style={[styles.cell, styles.cellText]}>{bucket.questions}</Text>
          <Text style={[styles.cell, styles.cellText]}>{formatDurationCompact(bucket.minutes)}</Text>
          <Text style={[styles.cell, styles.cellText]}>{formatAccuracy(bucket.correct, bucket.incorrect)}</Text>
        </View>
      ))}
    </View>
  );
}

/** Doğru/yanlış/boş yalnız renkle ayrılmaz: açıklamada ikon ve etiket, ekran okuyucuda sayılar var. */
function Legend() {
  return (
    <View style={styles.legend}>
      <LegendItem icon="checkmark-circle" color={mobileTheme.colors.success} label="Doğru" />
      <LegendItem icon="close-circle" color={mobileTheme.colors.danger} label="Yanlış" />
      <LegendItem icon="remove-circle-outline" color={mobileTheme.colors.textMuted} label="Boş" />
    </View>
  );
}

function LegendItem({ icon, color, label }: { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

function StackedBar({ correct, incorrect, empty, label }: { correct: number; incorrect: number; empty: number; label: string }) {
  const total = correct + incorrect + empty;
  return (
    <View style={styles.stack} accessible accessibilityLabel={`${label}: ${correct} doğru, ${incorrect} yanlış, ${empty} boş`}>
      {total === 0 ? null : (
        <>
          <View style={[styles.segment, { flex: correct, backgroundColor: mobileTheme.colors.success }]} />
          <View style={[styles.segment, { flex: incorrect, backgroundColor: mobileTheme.colors.danger }]} />
          <View style={[styles.segment, { flex: empty, backgroundColor: mobileTheme.colors.border }]} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kpis: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kpi: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 84,
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  kpiValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  diff: { flexDirection: "row", alignItems: "center", gap: 2 },
  diffText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chartBox: { gap: 8 },
  chart: { height: 120, flexDirection: "row", alignItems: "flex-end", gap: 4 },
  column: { flex: 1, height: "100%", justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 4, backgroundColor: mobileTheme.colors.primary },
  barEmpty: { backgroundColor: mobileTheme.colors.border },
  labels: { flexDirection: "row", gap: 4 },
  label: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
  empty: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, paddingVertical: 20, textAlign: "center" },
  tableRow: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: mobileTheme.colors.border,
  },
  tableHead: { minHeight: 32 },
  cell: { flex: 1, textAlign: "right" },
  cellWide: { flex: 1.3, textAlign: "left" },
  cellText: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  legend: { flexDirection: "row", gap: 14 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  subject: { gap: 6, paddingVertical: 4 },
  subjectHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  subjectName: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  stack: { height: 10, flexDirection: "row", gap: 2, overflow: "hidden", borderRadius: 5, backgroundColor: mobileTheme.colors.surfaceRaised },
  segment: { height: "100%" },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
});

import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import { TytReviewQueue } from "./TytReviewQueue";
import type { ChartMode, StatsPeriod, TytMockEntry, TytReviewTopic, TytStudyLog } from "./types";
import {
  TYT_SUBJECTS,
  computeErrorCauseStats,
  filterByPeriod,
  formatMinutesLabel,
  formatShortTurkishDate,
  formatTytNet,
  getErrorCauseMeta,
  resolveToneColors,
} from "./tytData";

type TytAnalysisTabProps = {
  period: StatsPeriod;
  chartMode: ChartMode;
  todayKey: string;
  targetNet: number;
  mocks: readonly TytMockEntry[];
  logs: readonly TytStudyLog[];
  reviews: readonly TytReviewTopic[];
  onChangePeriod: (period: StatsPeriod) => void;
  onChangeChartMode: (mode: ChartMode) => void;
  onAdvanceReview: (reviewId: string) => void;
  onPlanReview: (review: TytReviewTopic) => void;
};

const PERIOD_OPTIONS = [
  { value: "7d", label: "7 Gün" },
  { value: "30d", label: "30 Gün" },
  { value: "all", label: "Tümü" },
] as const;

const CHART_OPTIONS = [
  { value: "trend", label: "Net Trendi" },
  { value: "subjects", label: "4 Ders" },
] as const;

/** Analytics & spaced repetition: 1 summary KPI group, 1 active chart, cause breakdown, and 1-3-7-30-90 queue. */
export function TytAnalysisTab({
  period,
  chartMode,
  todayKey,
  targetNet,
  mocks,
  logs,
  reviews,
  onChangePeriod,
  onChangeChartMode,
  onAdvanceReview,
  onPlanReview,
}: TytAnalysisTabProps) {
  const periodMocks = filterByPeriod(mocks, period, todayKey);
  const periodLogs = filterByPeriod(logs, period, todayKey);
  const activeMocks = periodMocks.length > 0 ? periodMocks : mocks.slice(0, 1);
  const chronoMocks = [...activeMocks].reverse();

  const avgNet =
    activeMocks.length === 0 ? 0 : activeMocks.reduce((sum, item) => sum + item.totalNet, 0) / activeMocks.length;
  const totalMinutes = periodLogs.reduce((sum, item) => sum + item.minutes, 0);
  const totalQuestions = periodLogs.reduce((sum, item) => sum + item.correct + item.incorrect, 0);
  const causeStats = computeErrorCauseStats(periodMocks, periodLogs);
  const dominantMeta = getErrorCauseMeta(causeStats.dominant);

  return (
    <View style={styles.root}>
      <SegmentedControl options={PERIOD_OPTIONS} value={period} onChange={onChangePeriod} />

      <View style={styles.kpiRow}>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Ortalama Net</Text>
          <Text style={styles.kpiValue}>{activeMocks.length === 0 ? "--" : formatTytNet(avgNet)}</Text>
          <Text style={styles.kpiSub}>{activeMocks.length} deneme</Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Çalışma</Text>
          <Text style={styles.kpiValue}>{totalMinutes === 0 ? "0 dk" : formatMinutesLabel(totalMinutes)}</Text>
          <Text style={styles.kpiSub}>{totalQuestions} soru</Text>
        </Card>
        <Card style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Ana Neden</Text>
          <Text style={styles.kpiValue}>{dominantMeta.shortLabel}</Text>
          <Text style={styles.kpiSub}>{causeStats.total} kayıt</Text>
        </Card>
      </View>

      <Card style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>{chartMode === "trend" ? "Net Trendi" : "4 Ders Ortalaması"}</Text>
          <View style={styles.chartToggleWrap}>
            <SegmentedControl options={CHART_OPTIONS} value={chartMode} onChange={onChangeChartMode} />
          </View>
        </View>

        {chartMode === "trend" ? (
          <TrendChartView mocksChrono={chronoMocks} targetNet={targetNet} />
        ) : (
          <SubjectAveragesView mocks={activeMocks} />
        )}
      </Card>

      <Card style={styles.causeCard}>
        <Text style={styles.cardTitle}>Hata Nedeni Dağılımı</Text>
        <View style={styles.causeList}>
          {causeStats.counts.map(row => {
            const meta = getErrorCauseMeta(row.cause);
            const tone = resolveToneColors(meta.tone);
            return (
              <View key={row.cause} style={styles.causeRow}>
                <View style={styles.causeTop}>
                  <Text style={styles.causeLabel}>{meta.label}</Text>
                  <Text style={styles.causePercent}>
                    %{row.percent} · {row.count}
                  </Text>
                </View>
                <ProgressBar
                  value={row.percent / 100}
                  color={tone.color}
                  label={`${meta.label} yüzde ${row.percent}`}
                />
              </View>
            );
          })}
        </View>
        <Text style={styles.causeHint}>{dominantMeta.hint}</Text>
      </Card>

      <TytReviewQueue reviews={reviews} onAdvanceReview={onAdvanceReview} onPlanReview={onPlanReview} />
    </View>
  );
}

function TrendChartView({ mocksChrono, targetNet }: { mocksChrono: readonly TytMockEntry[]; targetNet: number }) {
  if (mocksChrono.length === 0) {
    return <Text style={styles.emptyChart}>Trend görmek için deneme kaydı ekle.</Text>;
  }
  const maxVal = Math.max(targetNet, ...mocksChrono.map(m => m.totalNet), 40);
  return (
    <View style={styles.trendWrap}>
      <View style={styles.barsRow}>
        {mocksChrono.map(mock => {
          const barHeight = Math.max(12, Math.round((mock.totalNet / maxVal) * 104));
          return (
            <View key={mock.id} style={styles.barCol}>
              <Text style={styles.barValue}>{formatTytNet(mock.totalNet)}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: barHeight }]} />
              </View>
              <Text style={styles.barDate}>{formatShortTurkishDate(mock.dateKey)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.targetCaption}>Hedef çizgisi referansı: {formatTytNet(targetNet)} / 120 net</Text>
    </View>
  );
}

function SubjectAveragesView({ mocks }: { mocks: readonly TytMockEntry[] }) {
  return (
    <View style={styles.causeList}>
      {TYT_SUBJECTS.map(subject => {
        const nets = mocks
          .map(m => m.sections.find(s => s.section === subject.key)?.net)
          .filter((n): n is number => typeof n === "number");
        const avg = nets.length === 0 ? 0 : nets.reduce((s, n) => s + n, 0) / nets.length;
        const tone = resolveToneColors(subject.tone);
        return (
          <View key={subject.key} style={styles.causeRow}>
            <View style={styles.causeTop}>
              <Text style={styles.causeLabel}>{subject.label}</Text>
              <Text style={styles.causePercent}>
                {formatTytNet(avg)} / {subject.questionCount}
              </Text>
            </View>
            <ProgressBar
              value={subject.questionCount > 0 ? avg / subject.questionCount : 0}
              color={tone.color}
              label={`${subject.label} ortalama net`}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  kpiRow: { flexDirection: "row", gap: 8 },
  kpiCard: { flex: 1, gap: 2, padding: 12 },
  kpiLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  kpiValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  kpiSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chartCard: { gap: mobileTheme.spacing.md },
  chartHeader: { gap: mobileTheme.spacing.sm },
  chartTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  chartToggleWrap: { width: "100%" },
  trendWrap: { gap: mobileTheme.spacing.sm },
  barsRow: { flexDirection: "row", alignItems: "flex-end", gap: 10, paddingTop: 6 },
  barCol: { flex: 1, alignItems: "center", gap: 6 },
  barValue: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    width: "100%",
    maxWidth: 40,
    height: 112,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: { width: "100%", borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.primary },
  barDate: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  targetCaption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  emptyChart: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  causeCard: { gap: mobileTheme.spacing.sm },
  cardTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  causeList: { gap: 10 },
  causeRow: { gap: 4 },
  causeTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  causeLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  causePercent: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  causeHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, paddingTop: 4 },
}));

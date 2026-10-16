import { useCallback, useEffect, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import type { DashboardSummaryDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { BodyText, InlineError, Loading, Metric, ModuleHeader, Panel, Row, SectionTitle } from "@/components/ModulePrimitives";
import { MiniBarChart } from "@/components/MiniBarChart";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} sa ${minutes % 60} dk` : `${minutes} dk`;
}

export default function StatisticsScreen() {
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setError("");
    try { setSummary((await mobileApi.getDashboardSummary()).data); }
    catch (e) { setError(e instanceof MobileApiError ? e.message : "İstatistikler yüklenemedi."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  return <Screen refreshControl={<RefreshControl refreshing={loading && !!summary} onRefresh={() => void load()} tintColor={mobileTheme.colors.primary} />}>
    <ModuleHeader title="İstatistik" subtitle="Gelişimini kısa ve anlaşılır özetlerle gör." />
    {error ? <InlineError message={error} onRetry={() => void load()} /> : loading && !summary ? <Loading /> : summary ? <>
      <Row><Metric label="Bugün" value={duration(summary.todayMinutes)} /><Metric label="Bu hafta" value={duration(summary.currentWeekMinutes)} /></Row>
      <Row><Metric label="Toplam oturum" value={String(summary.totalSessionsOverall)} /><Metric label="Çalışma serisi" value={`${summary.activeStreakDays} gün`} /></Row>
      <Panel><SectionTitle>Son 7 gün</SectionTitle><BodyText muted>Günlük çalışma süresi</BodyText><MiniBarChart items={summary.last7DaysTrend.map(day => ({ label: day.dayLabel, value: day.totalMinutes }))} formatValue={value => `${value} dk`} /></Panel>
      <Panel><SectionTitle>Alanlara göre</SectionTitle>{summary.moduleBreakdown.length ? summary.moduleBreakdown.slice().sort((a, b) => b.totalMinutes - a.totalMinutes).map(item => <View key={item.moduleKey} style={styles.moduleRow}><View style={[styles.dot, { backgroundColor: item.color || mobileTheme.colors.primary }]} /><View style={styles.moduleCopy}><View style={styles.labelRow}><Text numberOfLines={1} style={styles.moduleName}>{item.moduleName}</Text><Text style={styles.percent}>{Math.round(item.percentage)}%</Text></View><View style={styles.track}><View style={[styles.fill, { width: `${Math.max(0, Math.min(item.percentage, 100))}%`, backgroundColor: item.color || mobileTheme.colors.primary }]} /></View></View><Text style={styles.minutes}>{duration(item.totalMinutes)}</Text></View>) : <BodyText muted>Henüz karşılaştırılacak kayıt yok.</BodyText>}</Panel>
      <Panel><SectionTitle>Öne çıkan alan</SectionTitle><Text style={styles.topModule}>{summary.topModuleName || "Henüz belirlenmedi"}</Text><BodyText muted>En çok zaman ayırdığın alan</BodyText></Panel>
    </> : null}
  </Screen>;
}

const styles = StyleSheet.create({
  moduleRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 9 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  moduleCopy: { flex: 1, gap: 6 },
  labelRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  moduleName: { flex: 1, color: mobileTheme.colors.text, fontSize: 12, fontWeight: "600" },
  percent: { color: mobileTheme.colors.textMuted, fontSize: 10 },
  track: { height: 5, borderRadius: 3, overflow: "hidden", backgroundColor: mobileTheme.colors.surfaceRaised },
  fill: { height: "100%", borderRadius: 3 },
  minutes: { minWidth: 58, color: mobileTheme.colors.textSecondary, fontSize: 10, textAlign: "right" },
  topModule: { color: mobileTheme.colors.text, fontSize: 20, fontWeight: "700" },
});

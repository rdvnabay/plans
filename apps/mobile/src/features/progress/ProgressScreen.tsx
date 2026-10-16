import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { addDaysToKey, formatDuration, formatDurationCompact, getPlannedMinutes, toDateKey } from "@personalhub/shared";
import { MiniBarChart } from "@/components/MiniBarChart";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getErrorMessage, useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { useDayPlans } from "@/features/plan/planStore";
import { mobileTheme } from "@/theme";

function lastSevenDayKeys(): string[] {
  const today = toDateKey(new Date());
  return Array.from({ length: 7 }, (_, index) => addDaysToKey(today, index - 6));
}

export function ProgressScreen() {
  const summary = useDashboardSummary();
  const plans = useDayPlans(lastSevenDayKeys());
  const weekBlocks = Object.values(plans).flatMap(plan => plan.activities);
  const doneBlocks = weekBlocks.filter(block => block.done);
  const completion = weekBlocks.length ? doneBlocks.length / weekBlocks.length : 0;
  const data = summary.data;

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={summary.isRefetching}
          onRefresh={() => void summary.refetch()}
          tintColor={mobileTheme.colors.primary}
        />
      }
    >
      <ScreenHeader title="İlerleme" subtitle="Son 7 gün: planına ne kadar uydun, nereye zaman ayırdın." />

      <Card>
        <SectionHeader title="Plan tutarlılığı" />
        {weekBlocks.length ? (
          <>
            <View style={styles.bigNumberRow}>
              <Text style={styles.bigNumber}>%{Math.round(completion * 100)}</Text>
              <Text style={styles.bigNumberHint}>
                {doneBlocks.length}/{weekBlocks.length} blok tamamlandı ·{" "}
                {formatDuration(getPlannedMinutes(doneBlocks))}
              </Text>
            </View>
            <ProgressBar value={completion} label="Haftalık plan tamamlama oranı" />
            <Text style={styles.caption}>Mükemmel olmak zorunda değil; %70 üzeri sürdürülebilir bir ritimdir.</Text>
          </>
        ) : (
          <Text style={styles.caption}>Son 7 günde plan bloğu yok. Plan sekmesinden ilk bloğunu ekleyebilirsin.</Text>
        )}
      </Card>

      {summary.isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Çalışma özeti alınamadı"
          message={getErrorMessage(summary.error, "Bağlantını kontrol edip yeniden dene.")}
          actionLabel="Yeniden dene"
          onAction={() => void summary.refetch()}
        />
      ) : null}

      {data ? (
        <>
          <View style={styles.tiles}>
            <Tile label="Bugün" value={formatDurationCompact(data.todayMinutes)} />
            <Tile label="Bu hafta" value={formatDurationCompact(data.currentWeekMinutes)} />
            <Tile label="Seri" value={`${data.activeStreakDays} gün`} />
          </View>

          <Card>
            <SectionHeader title="Günlük çalışma" />
            <MiniBarChart
              items={data.last7DaysTrend.map(day => ({ label: day.dayLabel, value: day.totalMinutes }))}
              formatValue={value => `${value}`}
            />
          </Card>

          <Card>
            <SectionHeader title="Alanlara göre" />
            {data.moduleBreakdown.some(item => item.totalMinutes > 0) ? (
              data.moduleBreakdown
                .filter(item => item.totalMinutes > 0)
                .sort((first, second) => second.totalMinutes - first.totalMinutes)
                .map(item => (
                  <View key={item.moduleKey} style={styles.breakdownRow}>
                    <View style={styles.breakdownHeading}>
                      <Text numberOfLines={1} style={styles.breakdownName}>
                        {item.moduleName}
                      </Text>
                      <Text style={styles.breakdownValue}>{formatDuration(item.totalMinutes)}</Text>
                    </View>
                    <ProgressBar
                      value={item.percentage / 100}
                      color={item.color || mobileTheme.colors.primary}
                      label={`${item.moduleName} payı yüzde ${Math.round(item.percentage)}`}
                    />
                  </View>
                ))
            ) : (
              <Text style={styles.caption}>Henüz karşılaştırılacak kayıt yok.</Text>
            )}
          </Card>

          {data.recentActivities.length ? (
            <Card>
              <SectionHeader title="Son kayıtlar" />
              {data.recentActivities.slice(0, 5).map(activity => (
                <View key={activity.id} style={styles.activityRow}>
                  <View style={styles.activityCopy}>
                    <Text numberOfLines={1} style={styles.activityTitle}>
                      {activity.subjectName}
                    </Text>
                    <Text numberOfLines={1} style={styles.caption}>
                      {activity.moduleName}
                    </Text>
                  </View>
                  <Text style={styles.breakdownValue}>{formatDuration(activity.durationMinutes)}</Text>
                </View>
              ))}
            </Card>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.tileValue}>
        {value}
      </Text>
      <Text style={styles.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bigNumberRow: { gap: 2 },
  bigNumber: { ...mobileTheme.type.display, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  bigNumberHint: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  tiles: { flexDirection: "row", gap: 8 },
  tile: {
    flex: 1,
    minHeight: 72,
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tileValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  breakdownRow: { gap: 6 },
  breakdownHeading: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  breakdownName: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  breakdownValue: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  activityRow: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12 },
  activityCopy: { flex: 1, gap: 2 },
  activityTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
});

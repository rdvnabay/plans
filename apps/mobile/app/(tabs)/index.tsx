import { useCallback, useEffect, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileApi, MobileApiError } from "@/api/client";
import { mobileTheme } from "@/theme";
import type { DashboardSummaryDto } from "@personalhub/api-client";

type LoadState = "loading" | "ready" | "error";

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours > 0 ? `${hours} sa ${remainder} dk` : `${remainder} dk`;
}

export default function OverviewScreen() {
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState("");

  const loadSummary = useCallback(async () => {
    setLoadState("loading");
    setErrorMessage("");
    try {
      const response = await mobileApi.getDashboardSummary();
      setSummary(response.data);
      setLoadState("ready");
    } catch (error) {
      setErrorMessage(error instanceof MobileApiError ? error.message : "Özet bilgileri yüklenemedi.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => { void loadSummary(); }, [loadSummary]);

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={loadState === "loading" && summary !== null} onRefresh={() => void loadSummary()} tintColor={mobileTheme.colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.kicker}>KİŞİSEL GELİŞİM ALANIN</Text>
        <Text style={styles.title}>Bugün</Text>
        <Text style={styles.subtitle}>{new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })} · Günlük ilerlemen bir arada.</Text>
      </View>

      <View style={styles.quickSection}>
        <Text style={styles.quickTitle}>Hızlı erişim</Text>
        <View style={styles.quickActions}>
          {[["Sınav", "/exams"], ["Kitap", "/library"], ["Spor", "/sports"], ["Bütçe", "/budget"]].map(([label, route]) => (
            <Pressable key={label} accessibilityRole="button" onPress={() => router.push(route as never)} style={styles.quickAction}>
              <Text style={styles.quickActionText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {loadState === "loading" && !summary && (
        <View style={styles.stateCard}>
          <ActivityIndicator color={mobileTheme.colors.primary} />
          <Text style={styles.stateText}>Özet yükleniyor…</Text>
        </View>
      )}

      {loadState === "error" && (
        <View style={styles.stateCard}>
          <Text style={styles.stateTitle}>Bağlantı kurulamadı</Text>
          <Text style={styles.stateText}>{errorMessage}</Text>
          <Pressable accessibilityRole="button" onPress={() => void loadSummary()} style={styles.retryButton}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      )}

      {summary && (
        <>
          <View style={styles.metricsGrid}>
            <MetricCard label="Bugün" value={formatDuration(summary.todayMinutes)} detail="çalışma süresi" />
            <MetricCard label="Bu hafta" value={formatDuration(summary.currentWeekMinutes)} detail="toplam süre" />
            <MetricCard label="Toplam" value={`${summary.totalSessionsOverall}`} detail="çalışma oturumu" />
            <MetricCard label="Seri" value={`${summary.activeStreakDays} gün`} detail="aktif çalışma" />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Son aktiviteler</Text>
            <Text style={styles.sectionHint}>En son kaydedilenler</Text>
          </View>
          {summary.recentActivities.length === 0 ? (
            <View style={styles.stateCard}><Text style={styles.stateText}>Henüz aktivite yok. Bir oturum eklediğinde burada göreceksin.</Text></View>
          ) : summary.recentActivities.slice(0, 5).map(activity => (
            <View key={activity.id} style={styles.activityRow}>
              <View style={styles.activityMark} />
              <View style={styles.activityCopy}>
                <Text numberOfLines={1} style={styles.activityTitle}>{activity.subjectName}</Text>
                <Text numberOfLines={1} style={styles.activitySubtitle}>{activity.moduleName}</Text>
              </View>
              <Text style={styles.activityDuration}>{formatDuration(activity.durationMinutes)}</Text>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.sm },
  kicker: { color: mobileTheme.colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  title: { marginTop: 7, color: mobileTheme.colors.text, fontSize: 28, fontWeight: "700" },
  subtitle: { marginTop: 6, color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  quickSection: { gap: 9 },
  quickTitle: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickAction: { minHeight: 44, minWidth: "22%", flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, borderRadius: mobileTheme.radius.sm, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  quickActionText: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricCard: { width: "48%", flexGrow: 1, minHeight: 112, justifyContent: "space-between", padding: 14, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  metricLabel: { color: mobileTheme.colors.textMuted, fontSize: 12, fontWeight: "600" },
  metricValue: { color: mobileTheme.colors.text, fontSize: 23, fontWeight: "700" },
  metricDetail: { color: mobileTheme.colors.textSecondary, fontSize: 11 },
  sectionHeader: { marginTop: 8, flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  sectionTitle: { color: mobileTheme.colors.text, fontSize: 17, fontWeight: "700" },
  sectionHint: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  activityRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, paddingHorizontal: 14, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  activityMark: { width: 9, height: 9, borderRadius: 5, backgroundColor: mobileTheme.colors.primary },
  activityCopy: { flex: 1, gap: 3 },
  activityTitle: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "600" },
  activitySubtitle: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  activityDuration: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  stateCard: { alignItems: "center", gap: 10, padding: 20, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  stateTitle: { color: mobileTheme.colors.text, fontSize: 15, fontWeight: "700" },
  stateText: { color: mobileTheme.colors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: "center" },
  retryButton: { marginTop: 4, paddingHorizontal: 14, paddingVertical: 10, borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.surfaceRaised },
  retryText: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "600" },
});

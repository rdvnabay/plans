import { useCallback, useEffect, useState, type ReactNode } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { MiniBarChart } from "@/components/MiniBarChart";
import type { DashboardSummaryDto } from "@personalhub/api-client";

type LoadState = "loading" | "ready" | "error";

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours > 0 ? `${hours} sa ${remainder} dk` : `${remainder} dk`;
}

const shortcuts = [
  { key: "exams", label: "Sınav hazırlığı", icon: "school-outline", route: "/exams", color: "#6B55B5", tint: "#F0EDFA" },
  { key: "library", label: "Kitaplar", icon: "book-outline", route: "/library", color: "#3172A0", tint: "#EAF3F8" },
  { key: "sports", label: "Spor", icon: "fitness-outline", route: "/sports", color: "#16803D", tint: "#E9F4EC" },
  { key: "budget", label: "Bütçe", icon: "wallet-outline", route: "/budget", color: "#A36A19", tint: "#FBF2E4" },
] as const;

export default function OverviewScreen() {
  const { enabledModules } = useMobilePreferences();
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const loadSummary = useCallback(async () => {
    setLoadState("loading");
    try {
      const response = await mobileApi.getDashboardSummary();
      setSummary(response.data);
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  useEffect(() => { void loadSummary(); }, [loadSummary]);

  const now = new Date();
  const dateLabel = now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
  const greeting = now.getHours() < 11 ? "Günaydın" : now.getHours() < 18 ? "İyi günler" : "İyi akşamlar";
  const visibleShortcuts = shortcuts.filter(item => enabledModules.has(item.key));

  return (
    <Screen refreshControl={<RefreshControl refreshing={loadState === "loading" && summary !== null} onRefresh={() => void loadSummary()} tintColor={mobileTheme.colors.primary} />}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <BrandMark size={36} />
          <Text style={styles.brandName}>İvme</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Profil ve ayarlar" onPress={() => router.push("/settings")} style={styles.profileButton}>
          <Ionicons name="person-outline" size={20} color={mobileTheme.colors.primaryDeep} />
        </Pressable>
      </View>

      <View style={styles.greeting}>
        <Text style={styles.date}>{dateLabel}</Text>
        <Text style={styles.title}>Genel Bakış</Text>
        <Text style={styles.subtitle}>{greeting} · Günlük ilerlemen tek yerde.</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroLabelWrap}>
            <View style={styles.heroDot} />
            <Text style={styles.heroEyebrow}>BUGÜNÜN İLERLEMESİ</Text>
          </View>
          <View style={styles.heroIcon}><Ionicons name="sunny-outline" size={22} color={mobileTheme.colors.primarySoft} /></View>
        </View>
        {summary ? (
          <>
            <Text style={styles.heroValue}>{formatDuration(summary.todayMinutes)}</Text>
            <Text style={styles.heroCopy}>Bugün kendine ayırdığın zaman</Text>
            <View style={styles.heroDivider} />
            <View style={styles.heroFooter}>
              <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.accent} />
              <Text style={styles.heroFooterText}>Bu hafta {formatDuration(summary.currentWeekMinutes)} biriktirdin</Text>
            </View>
          </>
        ) : loadState === "loading" ? (
          <View style={styles.heroLoading}><ActivityIndicator color="#FFFFFF" /><Text style={styles.heroCopy}>İlerlemen yükleniyor…</Text></View>
        ) : (
          <>
            <Text style={styles.heroMessage}>İlerlemeni yükleyemedik</Text>
            <Text style={styles.heroCopy}>Bağlantını kontrol edip yeniden deneyebilirsin.</Text>
            <Pressable accessibilityRole="button" onPress={() => void loadSummary()} style={styles.heroRetry}>
              <Text style={styles.heroRetryText}>Tekrar dene</Text>
              <Ionicons name="refresh-outline" size={16} color="#FFFFFF" />
            </Pressable>
          </>
        )}
        <View pointerEvents="none" style={styles.heroOrnament} />
      </View>

      {summary ? (
        <View style={styles.statsRow}>
          <SmallStat icon="flame-outline" value={`${summary.activeStreakDays}`} unit="gün" label="çalışma serisi" />
          <View style={styles.statDivider} />
          <SmallStat icon="checkmark-done-outline" value={`${summary.totalSessionsOverall}`} unit="" label="tamamlanan oturum" />
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionTitle}>Alanların</Text><Text style={styles.sectionSubtitle}>Bugün nereden başlamak istersin?</Text></View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/more")} hitSlop={8} style={styles.allLink}>
          <Text style={styles.allLinkText}>Tümü</Text><Ionicons name="chevron-forward" size={15} color={mobileTheme.colors.primary} />
        </Pressable>
      </View>

      <View style={styles.shortcutGrid}>
        {visibleShortcuts.map(item => (
          <Pressable key={item.label} accessibilityRole="button" onPress={() => router.push(item.route as never)} style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}>
            <View style={[styles.shortcutIcon, { backgroundColor: item.tint }]}><Ionicons name={item.icon} size={21} color={item.color} /></View>
            <Text style={styles.shortcutTitle}>{item.label}</Text>
            <Ionicons name="arrow-up-right-box" size={15} color={mobileTheme.colors.textMuted} style={styles.shortcutArrow} />
          </Pressable>
        ))}
      </View>

      {summary ? <>
        <OverviewCard icon="pulse-outline" title="Son 7 günlük aktivite" subtitle="Günlük çalışma süresi">
          <MiniBarChart items={summary.last7DaysTrend.map(day => ({ label: day.dayLabel, value: day.totalMinutes }))} formatValue={value => `${value} dk`} />
        </OverviewCard>

        <OverviewCard icon="layers-outline" title="Modül zaman dağılımı" subtitle={summary.topModuleName ? `En aktif alanın: ${summary.topModuleName}` : "Çalışma alanlarına göre süreler"}>
          {summary.moduleBreakdown.filter(item => item.totalMinutes > 0).length ? summary.moduleBreakdown.filter(item => item.totalMinutes > 0).sort((a, b) => b.totalMinutes - a.totalMinutes).map(item => (
            <View key={item.moduleKey} style={styles.breakdownRow}>
              <View style={[styles.breakdownDot, { backgroundColor: item.color || mobileTheme.colors.primary }]} />
              <View style={styles.breakdownCopy}>
                <View style={styles.breakdownHeading}><Text numberOfLines={1} style={styles.breakdownName}>{item.moduleName}</Text><Text style={styles.breakdownPercent}>{Math.round(item.percentage)}%</Text></View>
                <View style={styles.breakdownTrack}><View style={[styles.breakdownFill, { width: `${Math.max(0, Math.min(item.percentage, 100))}%`, backgroundColor: item.color || mobileTheme.colors.primary }]} /></View>
              </View>
              <Text style={styles.breakdownTime}>{formatDuration(item.totalMinutes)}</Text>
            </View>
          )) : <Text style={styles.chartEmpty}>Henüz karşılaştırılacak çalışma kaydı yok.</Text>}
        </OverviewCard>

        <OverviewCard icon="trending-up-outline" title="Yaşam dengesi" subtitle="Alanlara ayırdığın zamana göre">
          {summary.lifeBalanceRadar.map(item => (
            <View key={item.dimension} style={styles.balanceRow}>
              <Text numberOfLines={1} style={styles.balanceName}>{item.dimension}</Text>
              <View style={styles.balanceTrack}><View style={[styles.balanceFill, { width: `${Math.max(0, Math.min(item.score, 100))}%` }]} /></View>
              <Text style={styles.balanceScore}>{Math.round(item.score)}</Text>
            </View>
          ))}
        </OverviewCard>
      </> : null}

      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionTitle}>Son aktiviteler</Text><Text style={styles.sectionSubtitle}>İlerlemen adım adım burada</Text></View>
      </View>
      {summary?.recentActivities.length ? summary.recentActivities.slice(0, 4).map((activity, index) => (
        <View key={activity.id} style={styles.activityRow}>
          <View style={[styles.activityMark, index === 0 && styles.activityMarkLatest]}><Ionicons name="checkmark" size={14} color={index === 0 ? "#FFFFFF" : mobileTheme.colors.primary} /></View>
          <View style={styles.activityCopy}>
            <Text numberOfLines={1} style={styles.activityTitle}>{activity.subjectName}</Text>
            <Text numberOfLines={1} style={styles.activitySubtitle}>{activity.moduleName}</Text>
          </View>
          <Text style={styles.activityDuration}>{formatDuration(activity.durationMinutes)}</Text>
        </View>
      )) : summary ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}><Ionicons name="leaf-outline" size={22} color={mobileTheme.colors.primary} /></View>
          <View style={styles.emptyCopy}><Text style={styles.emptyTitle}>İlk adımını ekle</Text><Text style={styles.emptyText}>Bir çalışma oturumu tamamladığında burada görünecek.</Text></View>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </View>
      ) : null}
    </Screen>
  );
}

function SmallStat({ icon, value, unit, label }: { icon: keyof typeof Ionicons.glyphMap; value: string; unit: string; label: string }) {
  return <View style={styles.smallStat}>
    <View style={styles.smallStatIcon}><Ionicons name={icon} size={16} color={mobileTheme.colors.primary} /></View>
    <View style={styles.smallStatCopy}><Text style={styles.smallStatValue}>{value}<Text style={styles.smallStatUnit}>{unit ? ` ${unit}` : ""}</Text></Text><Text style={styles.smallStatLabel}>{label}</Text></View>
  </View>;
}

function BrandMark({ size }: { size: number }) {
  return <View style={[styles.brandMark, { width: size, height: size, borderRadius: size * 0.36 }]}>
    <View style={[styles.brandPulse, { width: size * 0.26, height: size * 0.085, left: size * 0.215, top: size * 0.585, backgroundColor: "#FF6B55" }]} />
    <View style={[styles.brandPulse, { width: size * 0.185, height: size * 0.07, left: size * 0.42, top: size * 0.415, backgroundColor: "#FF925F" }]} />
    <View style={[styles.brandPulse, { width: size * 0.135, height: size * 0.065, left: size * 0.575, top: size * 0.28, backgroundColor: "#FFC16E" }]} />
    <View style={[styles.brandGoal, { width: size * 0.18, height: size * 0.18, left: size * 0.64, top: size * 0.15, borderRadius: size * 0.09 }]} />
  </View>;
}

function OverviewCard({ icon, title, subtitle, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string; children: ReactNode }) {
  return <View style={styles.overviewCard}>
    <View style={styles.overviewCardHeader}>
      <View style={styles.overviewCardIcon}><Ionicons name={icon} size={18} color={mobileTheme.colors.primary} /></View>
      <View style={styles.overviewCardCopy}><Text style={styles.overviewCardTitle}>{title}</Text><Text style={styles.overviewCardSubtitle}>{subtitle}</Text></View>
    </View>
    {children}
  </View>;
}

const styles = StyleSheet.create({
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { backgroundColor: "#29242D", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  brandPulse: { position: "absolute", borderRadius: mobileTheme.radius.full, transform: [{ rotate: "-45deg" }] },
  brandGoal: { position: "absolute", backgroundColor: "#FFC16E" },
  brandName: { color: mobileTheme.colors.text, fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  profileButton: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border },
  greeting: { gap: 4, paddingTop: 5 },
  date: { color: mobileTheme.colors.primary, fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  title: { color: mobileTheme.colors.text, fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.8 },
  subtitle: { color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  hero: { minHeight: 208, overflow: "hidden", padding: 21, borderRadius: mobileTheme.radius.xl, backgroundColor: mobileTheme.colors.primaryDeep, ...mobileTheme.shadow.card },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroLabelWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: mobileTheme.colors.accent },
  heroEyebrow: { color: mobileTheme.colors.primarySoft, fontSize: 10, fontWeight: "700", letterSpacing: 1.25 },
  heroIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: "rgba(255,255,255,0.12)" },
  heroValue: { marginTop: 15, color: "#FFFFFF", fontSize: 36, lineHeight: 42, fontWeight: "800", letterSpacing: -1 },
  heroMessage: { marginTop: 18, color: "#FFFFFF", fontSize: 24, lineHeight: 29, fontWeight: "800", letterSpacing: -0.4 },
  heroCopy: { marginTop: 2, color: mobileTheme.colors.primarySoft, fontSize: 13, lineHeight: 19 },
  heroDivider: { height: 1, marginTop: 16, marginBottom: 12, backgroundColor: "rgba(255,255,255,0.18)" },
  heroFooter: { flexDirection: "row", alignItems: "center", gap: 7 },
  heroFooterText: { color: mobileTheme.colors.primarySoft, fontSize: 12, fontWeight: "600" },
  heroLoading: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 29 },
  heroRetry: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 },
  heroRetryText: { maxWidth: "90%", color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  heroOrnament: { position: "absolute", width: 140, height: 140, borderRadius: 80, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)", right: -72, bottom: -76 },
  statsRow: { minHeight: 68, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border },
  smallStat: { flex: 1, flexDirection: "row", alignItems: "center", gap: 9 },
  smallStatIcon: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: mobileTheme.colors.primarySoft },
  smallStatCopy: { flex: 1, gap: 1 },
  smallStatValue: { color: mobileTheme.colors.text, fontSize: 15, fontWeight: "800" },
  smallStatUnit: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  smallStatLabel: { color: mobileTheme.colors.textMuted, fontSize: 10 },
  statDivider: { width: 1, height: 34, marginHorizontal: 12, backgroundColor: mobileTheme.colors.border },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 1 },
  sectionTitle: { color: mobileTheme.colors.text, fontSize: 18, fontWeight: "800", letterSpacing: -0.3 },
  sectionSubtitle: { marginTop: 3, color: mobileTheme.colors.textMuted, fontSize: 12 },
  allLink: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 1, paddingLeft: 8 },
  allLinkText: { color: mobileTheme.colors.primary, fontSize: 12, fontWeight: "700" },
  shortcutGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  shortcut: { width: "48%", minHeight: 104, flexGrow: 1, justifyContent: "space-between", padding: 14, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border },
  shortcutIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 13 },
  shortcutTitle: { marginTop: 12, color: mobileTheme.colors.text, fontSize: 13, fontWeight: "700" },
  shortcutArrow: { position: "absolute", top: 16, right: 14 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
  overviewCard: { gap: 14, padding: 17, borderRadius: mobileTheme.radius.lg, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border, ...mobileTheme.shadow.card },
  overviewCardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  overviewCardIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: mobileTheme.colors.primarySoft },
  overviewCardCopy: { flex: 1, gap: 2 },
  overviewCardTitle: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "800" },
  overviewCardSubtitle: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  breakdownRow: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 9 },
  breakdownDot: { width: 8, height: 8, borderRadius: 4 },
  breakdownCopy: { flex: 1, gap: 5 },
  breakdownHeading: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  breakdownName: { flex: 1, color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "600" },
  breakdownPercent: { color: mobileTheme.colors.textMuted, fontSize: 11, fontVariant: ["tabular-nums"] },
  breakdownTrack: { height: 6, overflow: "hidden", borderRadius: 4, backgroundColor: mobileTheme.colors.surfaceRaised },
  breakdownFill: { height: "100%", borderRadius: 4 },
  breakdownTime: { minWidth: 64, color: mobileTheme.colors.textSecondary, fontSize: 11, fontWeight: "600", textAlign: "right" },
  chartEmpty: { paddingVertical: 10, color: mobileTheme.colors.textMuted, fontSize: 12, textAlign: "center" },
  balanceRow: { minHeight: 29, flexDirection: "row", alignItems: "center", gap: 9 },
  balanceName: { width: 92, color: mobileTheme.colors.textSecondary, fontSize: 11 },
  balanceTrack: { flex: 1, height: 7, overflow: "hidden", borderRadius: 4, backgroundColor: mobileTheme.colors.surfaceRaised },
  balanceFill: { height: "100%", borderRadius: 4, backgroundColor: mobileTheme.colors.primary },
  balanceScore: { width: 27, color: mobileTheme.colors.textMuted, fontSize: 10, fontWeight: "700", textAlign: "right", fontVariant: ["tabular-nums"] },
  activityRow: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border },
  activityMark: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: mobileTheme.colors.primarySoft },
  activityMarkLatest: { backgroundColor: mobileTheme.colors.primary },
  activityCopy: { flex: 1, gap: 3 },
  activityTitle: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "700" },
  activitySubtitle: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  activityDuration: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontWeight: "700" },
  emptyCard: { minHeight: 80, flexDirection: "row", alignItems: "center", gap: 12, padding: 15, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surface, borderWidth: 1, borderColor: mobileTheme.colors.border },
  emptyIcon: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: mobileTheme.colors.primarySoft },
  emptyCopy: { flex: 1, gap: 3 },
  emptyTitle: { color: mobileTheme.colors.text, fontSize: 13, fontWeight: "700" },
  emptyText: { flex: 1, color: mobileTheme.colors.textMuted, fontSize: 12, lineHeight: 18 },
});

import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import type { SleepSummary } from "./types";

type DailyRhythmCardProps = {
  sleep: SleepSummary;
};

export function DailyRhythmCard({ sleep }: DailyRhythmCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Günün Ritmi & Dinlenme</Text>
          <Text style={styles.subtitle}>Gece uykusu ve uyanık kalınan aktif pencere</Text>
        </View>
        <View style={styles.statusPill}>
          <Text style={styles.statusPillText}>{sleep.statusLabel}</Text>
        </View>
      </View>

      <View style={styles.metricsContainer}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>DİNLENME SÜRESİ</Text>
          <Text style={styles.metricHero}>{formatDuration(sleep.sleepMinutes)}</Text>
          <Text style={styles.metricSub}>Hedef {formatDuration(sleep.targetSleepMinutes)}</Text>
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>GÜNLÜK PENCERE</Text>
          <Text style={styles.metricHero}>{sleep.actualWake} – {sleep.actualBedtime}</Text>
          <Text style={styles.metricSub}>{formatDuration(sleep.awakeMinutes)} aktif zaman</Text>
        </View>
      </View>

      <View style={styles.insightBox}>
        <Ionicons name="information-circle-outline" size={16} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.insightText}>{sleep.insight}</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radii.lg,
    padding: mobileTheme.spacing.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.md,
    ...mobileTheme.shadows.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    ...mobileTheme.typography.heading,
    color: mobileTheme.colors.textPrimary,
  },
  subtitle: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 4,
    borderRadius: mobileTheme.radii.full,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statusPillText: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "600",
  },
  metricsContainer: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderRadius: mobileTheme.radii.md,
    padding: mobileTheme.spacing.md,
    alignItems: "center",
  },
  metricItem: {
    flex: 1,
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
  },
  metricLabel: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  metricHero: {
    ...mobileTheme.typography.heading,
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.textPrimary,
  },
  metricSub: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textMuted,
  },
  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: mobileTheme.colors.border,
  },
  insightBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.xs,
    padding: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderRadius: mobileTheme.radii.sm,
  },
  insightText: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
}));

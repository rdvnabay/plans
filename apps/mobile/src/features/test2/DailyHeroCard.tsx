import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import type { DailySummaryViewModel } from "./types";

type DailyHeroCardProps = {
  summary: DailySummaryViewModel;
};

export function DailyHeroCard({ summary }: DailyHeroCardProps) {
  const hasFocus = summary.totalFocusMinutes > 0;
  const hasPlans = summary.totalPlansCount > 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="sparkles" size={20} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.greetingTitle}>{summary.greetingTitle}</Text>
          <Text style={styles.storySummary}>{summary.storySummary}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statTile}>
          <View style={styles.statLabelRow}>
            <Ionicons name="time-outline" size={14} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.statLabel}>TOPLAM ODAK</Text>
          </View>
          <Text style={styles.statHero}>{formatDuration(summary.totalFocusMinutes)}</Text>
          <Text style={styles.statHint}>
            {hasFocus ? "Kayıtlı üretim süresi" : "Henüz süre kaydı yok"}
          </Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statTile}>
          <View style={styles.statLabelRow}>
            <Ionicons name="checkbox-outline" size={14} color={mobileTheme.colors.success} />
            <Text style={styles.statLabel}>HEDEFLER</Text>
          </View>
          <Text style={styles.statHero}>
            {summary.completedPlansCount}
            <Text style={styles.statHeroSub}>/{summary.totalPlansCount}</Text>
          </Text>
          <Text style={styles.statHint}>
            {hasPlans
              ? summary.completedPlansCount === summary.totalPlansCount
                ? "Tümü tamamlandı 🎉"
                : `${summary.totalPlansCount - summary.completedPlansCount} plan kaldı`
              : "Bugün plan yoktu"}
          </Text>
        </View>

        {summary.extraActivitiesCount > 0 && (
          <>
            <View style={styles.statDivider} />
            <View style={styles.statTile}>
              <View style={styles.statLabelRow}>
                <Ionicons name="flash-outline" size={14} color={mobileTheme.colors.accent} />
                <Text style={styles.statLabel}>EKSTRA</Text>
              </View>
              <Text style={styles.statHero}>+{summary.extraActivitiesCount}</Text>
              <Text style={styles.statHint}>Plan dışı adım</Text>
            </View>
          </>
        )}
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
    alignItems: "flex-start",
    gap: mobileTheme.spacing.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTexts: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  greetingTitle: {
    ...mobileTheme.typography.heading,
    color: mobileTheme.colors.textPrimary,
  },
  storySummary: {
    ...mobileTheme.typography.body,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderRadius: mobileTheme.radii.md,
    padding: mobileTheme.spacing.md,
    alignItems: "center",
  },
  statTile: {
    flex: 1,
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
  },
  statLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statLabel: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  statHero: {
    ...mobileTheme.typography.title,
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.textPrimary,
    fontWeight: "700",
  },
  statHeroSub: {
    ...mobileTheme.typography.body,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  statHint: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: mobileTheme.colors.border,
  },
}));

import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { metaFor } from "@/features/activity";
import { mobileTheme, themedStyles } from "@/theme";
import type { SummaryPlanItem } from "./types";

type CarryoverActionCardProps = {
  unfinishedPlans: SummaryPlanItem[];
  allPlansCount: number;
  completedPlansCount: number;
  carriedIds: string[];
  onCarryOverAll: () => void;
};

export function CarryoverActionCard({
  unfinishedPlans,
  allPlansCount,
  completedPlansCount,
  carriedIds,
  onCarryOverAll,
}: CarryoverActionCardProps) {
  const pendingToCarry = unfinishedPlans.filter(p => !carriedIds.includes(p.id));
  const isAllCarried = unfinishedPlans.length > 0 && pendingToCarry.length === 0;

  if (allPlansCount === 0) {
    return null;
  }

  if (unfinishedPlans.length === 0) {
    return (
      <View style={[styles.card, styles.cardSuccess]}>
        <View style={styles.headerRow}>
          <View style={[styles.iconCircle, styles.iconCircleSuccess]}>
            <Ionicons name="checkmark-done" size={20} color={mobileTheme.colors.success} />
          </View>
          <View style={styles.headerTexts}>
            <Text style={styles.title}>Tüm Planlar Tamamlandı 🎉</Text>
            <Text style={styles.subtitle}>
              Günün {completedPlansCount} planının tamamını gerçekleştirdin. Harika bir disiplin!
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="swap-horizontal-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Yarına Devir & Esneklik</Text>
          <Text style={styles.subtitle}>
            {isAllCarried
              ? "Bitmeyen planlar yarına taşındı."
              : `${pendingToCarry.length} plan henüz tamamlanmadı; tek dokunuşla yarına erteleyebilirsin.`}
          </Text>
        </View>
      </View>

      <View style={styles.plansList}>
        {unfinishedPlans.map(plan => {
          const isCarried = carriedIds.includes(plan.id);
          const meta = metaFor(plan.module);

          return (
            <View key={plan.id} style={[styles.planItemRow, isCarried && styles.planItemCarried]}>
              <View style={[styles.planBullet, { backgroundColor: meta.color }]} />
              <View style={styles.planInfo}>
                <Text style={[styles.planTitle, isCarried && styles.planTitleCarried]} numberOfLines={1}>
                  {plan.title}
                </Text>
                <Text style={styles.planTime}>{plan.timeRange}</Text>
              </View>
              {isCarried ? (
                <View style={styles.carriedBadge}>
                  <Ionicons name="checkmark" size={14} color={mobileTheme.colors.primaryDeep} />
                  <Text style={styles.carriedBadgeText}>Yarına Taşındı</Text>
                </View>
              ) : (
                <Text style={styles.pendingBadgeText}>Bekliyor</Text>
              )}
            </View>
          );
        })}
      </View>

      {!isAllCarried && (
        <Pressable
          onPress={onCarryOverAll}
          accessibilityRole="button"
          accessibilityLabel="Kalan tüm planları yarına taşı"
          style={styles.carryAllButton}
        >
          <Ionicons name="arrow-forward-outline" size={18} color={mobileTheme.colors.surface} />
          <Text style={styles.carryAllButtonText}>Kalanları Yarına Aktar</Text>
        </Pressable>
      )}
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
  cardSuccess: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surface,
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
  iconCircleSuccess: {
    backgroundColor: mobileTheme.colors.surfaceMuted,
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
    lineHeight: 18,
  },
  plansList: {
    gap: mobileTheme.spacing.xs,
  },
  planItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    borderRadius: mobileTheme.radii.sm,
  },
  planItemCarried: {
    opacity: 0.6,
  },
  planBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    ...mobileTheme.typography.body,
    fontWeight: "500",
    color: mobileTheme.colors.textPrimary,
  },
  planTitleCarried: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  planTime: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textMuted,
  },
  carriedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: mobileTheme.spacing.xs,
    paddingVertical: 2,
    borderRadius: mobileTheme.radii.sm,
    backgroundColor: mobileTheme.colors.surface,
  },
  carriedBadgeText: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "600",
  },
  pendingBadgeText: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textMuted,
  },
  carryAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderRadius: mobileTheme.radii.md,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.md,
  },
  carryAllButtonText: {
    ...mobileTheme.typography.body,
    fontWeight: "600",
    color: mobileTheme.colors.surface,
  },
}));

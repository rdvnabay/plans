import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { metaFor } from "@/features/activity";
import { mobileTheme, themedStyles } from "@/theme";
import type { SummaryPlanItem } from "./types";

type PlanExecutionCardProps = {
  plans: SummaryPlanItem[];
  completedPlansCount: number;
  totalFocusMinutes: number;
  extraActivitiesCount: number;
  carriedIds: string[];
  onCarryOverPlan: (planId: string) => void;
  onCarryOverAll: () => void;
};

export function PlanExecutionCard({
  plans,
  completedPlansCount,
  totalFocusMinutes,
  extraActivitiesCount,
  carriedIds,
  onCarryOverPlan,
  onCarryOverAll,
}: PlanExecutionCardProps) {
  const remainingPlans = plans.filter(p => p.status !== "completed" && !carriedIds.includes(p.id));

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <Ionicons name="git-compare-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View style={styles.headerTextCol}>
            <Text style={styles.cardTitle}>Plan Akışı & Yarına Devir</Text>
            <Text style={styles.cardSubtitle}>Planlanan bloklar, gerçekleşen odak ve esnek devir</Text>
          </View>
        </View>
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>TAMAMLANAN</Text>
          <Text style={styles.kpiValue}>
            {completedPlansCount}/{plans.length}
          </Text>
          <Text style={styles.kpiHint}>Plan bloğu</Text>
        </View>

        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>ODAK SÜRESİ</Text>
          <Text style={styles.kpiValue}>{formatDuration(totalFocusMinutes)}</Text>
          <Text style={styles.kpiHint}>Kayıtlı üretim</Text>
        </View>

        <View style={styles.kpiTile}>
          <Text style={styles.kpiLabel}>EKSTRA KAYIT</Text>
          <Text style={styles.kpiValue}>+{extraActivitiesCount}</Text>
          <Text style={styles.kpiHint}>Plan dışı adım</Text>
        </View>
      </View>

      {remainingPlans.length > 1 && (
        <Pressable
          onPress={onCarryOverAll}
          accessibilityRole="button"
          accessibilityLabel={`Kalan ${remainingPlans.length} planı yarına taşı`}
          style={styles.carryAllBanner}
        >
          <View style={styles.carryAllLeft}>
            <Ionicons name="arrow-redo-outline" size={18} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.carryAllText}>Kalan {remainingPlans.length} planı suçluluk duymadan yarına devret</Text>
          </View>
          <Text style={styles.carryAllAction}>Tümünü Taşı</Text>
        </Pressable>
      )}

      {plans.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Seçili günde planlanmış blok bulunmuyor. Ajanda veya Bugün sekmesinden yeni blok ekleyebilirsin.
          </Text>
        </View>
      ) : (
        <View style={styles.planList}>
          {plans.map(plan => {
            const meta = metaFor(plan.module);
            const isCarried = carriedIds.includes(plan.id);
            const isCompleted = plan.status === "completed";

            return (
              <View key={plan.id} style={[styles.planRow, isCompleted && styles.planRowCompleted]}>
                <View style={[styles.planModuleDot, { backgroundColor: meta.tint }]}>
                  <Ionicons
                    name={isCompleted ? "checkmark-circle" : isCarried ? "arrow-forward-circle" : meta.icon}
                    size={18}
                    color={isCompleted ? mobileTheme.colors.success : meta.color}
                  />
                </View>

                <View style={styles.planContent}>
                  <Text style={styles.planTitle} numberOfLines={1}>
                    {plan.title}
                  </Text>
                  <Text style={styles.planMeta}>
                    {plan.timeRange} ·{" "}
                    {plan.actualMinutes > 0
                      ? `${formatDuration(plan.actualMinutes)} / ${formatDuration(plan.plannedMinutes)}`
                      : `${formatDuration(plan.plannedMinutes)} plan`}
                  </Text>
                </View>

                {isCompleted ? (
                  <View style={styles.doneBadge}>
                    <Text style={styles.doneBadgeText}>Tamamlandı</Text>
                  </View>
                ) : isCarried ? (
                  <View style={styles.carriedBadge}>
                    <Text style={styles.carriedBadgeText}>Yarına Taşındı</Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => onCarryOverPlan(plan.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${plan.title} planını yarına taşı`}
                    style={styles.carryButton}
                  >
                    <Ionicons name="arrow-forward-outline" size={14} color={mobileTheme.colors.primaryDeep} />
                    <Text style={styles.carryButtonText}>Yarına taşı</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  kpiRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.xs,
  },
  kpiTile: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 2,
  },
  kpiLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  kpiValue: {
    ...mobileTheme.type.heading,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  kpiHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  carryAllBanner: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.xs,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  carryAllLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    flex: 1,
  },
  carryAllText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  carryAllAction: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primaryDeep,
  },
  emptyBox: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.md,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  planList: {
    gap: mobileTheme.spacing.xs,
  },
  planRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  planRowCompleted: {
    backgroundColor: mobileTheme.colors.surface,
  },
  planModuleDot: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  planContent: {
    flex: 1,
    gap: 2,
  },
  planTitle: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  planMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  doneBadge: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  doneBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.success,
  },
  carriedBadge: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  carriedBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  carryButton: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  carryButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
}));

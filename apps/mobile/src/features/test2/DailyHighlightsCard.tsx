import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { metaFor } from "@/features/activity";
import { mobileTheme, themedStyles } from "@/theme";
import type { ModuleHighlight } from "./types";

type DailyHighlightsCardProps = {
  highlights: ModuleHighlight[];
  totalFocusMinutes: number;
};

export function DailyHighlightsCard({ highlights, totalFocusMinutes }: DailyHighlightsCardProps) {
  if (highlights.length === 0) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View style={styles.headerTexts}>
            <Text style={styles.title}>Günün Kazanımları</Text>
            <Text style={styles.subtitle}>Gelişim alanlarına ayrılan süreler ve çıktılar</Text>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="leaf-outline" size={28} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyText}>Bugün henüz odaklanılan bir gelişim kaydı yok.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="trophy-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Günün Kazanımları</Text>
          <Text style={styles.subtitle}>Gelişim alanlarına ayrılan süreler ve çıktılar</Text>
        </View>
      </View>

      <View style={styles.moduleList}>
        {highlights.map(item => {
          const meta = metaFor(item.module);
          const percent = totalFocusMinutes > 0 ? Math.round((item.actualMinutes / totalFocusMinutes) * 100) : item.sharePercent;

          return (
            <View key={item.module} style={styles.moduleRow}>
              <View style={[styles.moduleIconBadge, { backgroundColor: meta.tint }]}>
                <Ionicons name={meta.icon} size={18} color={meta.color} />
              </View>

              <View style={styles.moduleDetails}>
                <View style={styles.moduleTopLine}>
                  <Text style={styles.moduleName}>{meta.name}</Text>
                  <Text style={styles.moduleDuration}>{formatDuration(item.actualMinutes)}</Text>
                </View>

                <View style={styles.moduleBottomLine}>
                  <Text style={styles.moduleMetric}>{item.highlightMetric}</Text>
                  <Text style={styles.modulePercent}>%{percent}</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${Math.max(6, Math.min(100, percent))}%`,
                        backgroundColor: meta.color,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          );
        })}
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
  moduleList: {
    gap: mobileTheme.spacing.md,
  },
  moduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  moduleIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleDetails: {
    flex: 1,
    gap: 4,
  },
  moduleTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  moduleName: {
    ...mobileTheme.typography.body,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  moduleDuration: {
    ...mobileTheme.typography.body,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.textPrimary,
  },
  moduleBottomLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  moduleMetric: {
    ...mobileTheme.typography.caption,
    color: mobileTheme.colors.textSecondary,
  },
  modulePercent: {
    ...mobileTheme.typography.caption,
    fontVariant: ["tabular-nums"],
    color: mobileTheme.colors.textMuted,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceMuted,
    overflow: "hidden",
    marginTop: 2,
  },
  progressBar: {
    height: "100%",
    borderRadius: 3,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.xs,
  },
  emptyText: {
    ...mobileTheme.typography.body,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
}));

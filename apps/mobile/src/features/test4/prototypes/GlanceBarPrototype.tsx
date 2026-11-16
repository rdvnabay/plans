import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import type { FlowActivity } from "../types";
import { getCategoryTokens } from "./DialArcPrototype";

export type GlanceBarPrototypeProps = {
  activities: FlowActivity[];
  onToggleComplete: (id: string) => void;
};

export function GlanceBarPrototype({ activities, onToggleComplete }: GlanceBarPrototypeProps) {
  const totalMinutes = useMemo(() => activities.reduce((acc, a) => acc + a.durationMinutes, 0), [activities]);

  return (
    <View style={styles.container}>
      {/* 1. Üst 24 Saatlik Renkli Ayrık Çubuk (Split Bar) */}
      <Card style={styles.barCard}>
        <View style={styles.barHeader}>
          <Text style={styles.barHeaderTitle}>24 Saatlik Zaman Çizelgesi</Text>
          <Text style={styles.barHeaderSub}>Toplam {totalMinutes} dk plan</Text>
        </View>

        <View style={styles.splitBarWrapper}>
          {activities.map(act => {
            const tokens = getCategoryTokens(act.category);
            const flexVal = Math.max(1, Math.round(act.durationMinutes / 10));
            return (
              <View
                key={act.id}
                style={[
                  styles.splitBarSegment,
                  { flex: flexVal, backgroundColor: tokens.color },
                  act.isCompleted && styles.splitBarDone,
                ]}
              />
            );
          })}
        </View>

        <View style={styles.barLegendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: mobileTheme.colors.warning }]} />
            <Text style={styles.legendText}>Spor</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: mobileTheme.colors.primary }]} />
            <Text style={styles.legendText}>Kitap</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: mobileTheme.colors.info }]} />
            <Text style={styles.legendText}>Ders</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: mobileTheme.colors.success }]} />
            <Text style={styles.legendText}>Yazılım</Text>
          </View>
        </View>
      </Card>

      {/* 2. Ultra Kompakt ve Yoğun Satır Listesi */}
      <Card style={styles.tableCard}>
        <View style={styles.tableList}>
          {activities.map(act => {
            const tokens = getCategoryTokens(act.category);
            return (
              <Pressable
                key={act.id}
                accessibilityRole="button"
                onPress={() => onToggleComplete(act.id)}
                style={[styles.glanceRow, act.isCompleted && styles.glanceRowDone]}
              >
                <View style={[styles.indicatorBar, { backgroundColor: tokens.color }]} />

                <Text style={styles.timeText}>{act.startTime}</Text>

                <View style={styles.infoCol}>
                  <Text style={[styles.titleText, act.isCompleted && styles.titleTextDone]} numberOfLines={1}>
                    {act.title}
                  </Text>
                  {act.targetMetric ? (
                    <Text style={styles.metricText} numberOfLines={1}>
                      {act.targetMetric}
                    </Text>
                  ) : null}
                </View>

                <Text style={styles.durationBadge}>{act.durationMinutes} dk</Text>

                <Ionicons
                  name={act.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                  size={18}
                  color={act.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: mobileTheme.spacing.md,
  },
  barCard: {
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  barHeaderTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  barHeaderSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  splitBarWrapper: {
    flexDirection: "row",
    height: 12,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    gap: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    marginVertical: 4,
  },
  splitBarSegment: {
    height: "100%",
    borderRadius: 2,
  },
  splitBarDone: {
    opacity: 0.6,
  },
  barLegendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  tableCard: {
    padding: mobileTheme.spacing.sm,
  },
  tableList: {
    gap: 2,
  },
  glanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: mobileTheme.radius.xs,
  },
  glanceRowDone: {
    opacity: 0.65,
  },
  indicatorBar: {
    width: 3,
    height: 24,
    borderRadius: 2,
  },
  timeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    width: 44,
  },
  infoCol: {
    flex: 1,
    gap: 1,
  },
  titleText: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  titleTextDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  metricText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  durationBadge: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));

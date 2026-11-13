import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import type { SleepSummary } from "./types";

type SleepRhythmCardProps = {
  sleep: SleepSummary;
  onShiftBedtime: (deltaMinutes: number) => void;
  onShiftWake: (deltaMinutes: number) => void;
};

export function SleepRhythmCard({ sleep, onShiftBedtime, onShiftWake }: SleepRhythmCardProps) {
  const sleepPercent = Math.max(15, Math.min(60, Math.round((sleep.sleepMinutes / (24 * 60)) * 100)));
  const awakePercent = 100 - sleepPercent;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Uyku Süresi & Biyoritim</Text>
            <Text style={styles.cardSubtitle}>
              Plan: {sleep.plannedBedtime} yatış → {sleep.plannedWake} uyanış
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.statusPill,
            sleep.statusTone === "optimal" && styles.statusOptimal,
            sleep.statusTone === "attention" && styles.statusAttention,
          ]}
        >
          <Text
            style={[
              styles.statusPillText,
              sleep.statusTone === "optimal" && styles.statusOptimalText,
              sleep.statusTone === "attention" && styles.statusAttentionText,
            ]}
          >
            {sleep.statusLabel}
          </Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>TOPLAM UYKU</Text>
          <Text style={styles.metricHero}>{formatDuration(sleep.sleepMinutes)}</Text>
          <Text style={styles.metricSub}>
            Hedef {formatDuration(sleep.targetSleepMinutes)} · %{sleep.adherencePercent} uyum
          </Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>AKTİF UYANIK PENCERE</Text>
          <Text style={styles.metricHero}>{formatDuration(sleep.awakeMinutes)}</Text>
          <Text style={styles.metricSub}>
            {sleep.actualWake} uyanış – {sleep.actualBedtime} kapanış
          </Text>
        </View>
      </View>

      <View style={styles.barSection}>
        <View style={styles.barTrack}>
          <View style={[styles.barSegmentSleep, { flex: sleepPercent }]} />
          <View style={[styles.barSegmentAwake, { flex: awakePercent }]} />
        </View>
        <View style={styles.barLegendRow}>
          <Text style={styles.barLegendText}>Gece Uykusu (%{sleepPercent})</Text>
          <Text style={styles.barLegendText}>Uyanık Gün (%{awakePercent})</Text>
        </View>
      </View>

      <View style={styles.adjustersRow}>
        <View style={styles.adjusterCard}>
          <Text style={styles.adjusterLabel}>Yatış Saati</Text>
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => onShiftBedtime(-15)}
              accessibilityRole="button"
              accessibilityLabel="Yatış saatini 15 dakika geri al"
              style={styles.stepButton}
            >
              <Text style={styles.stepButtonText}>-15</Text>
            </Pressable>
            <Text style={styles.clockValue}>{sleep.actualBedtime}</Text>
            <Pressable
              onPress={() => onShiftBedtime(15)}
              accessibilityRole="button"
              accessibilityLabel="Yatış saatini 15 dakika ileri al"
              style={styles.stepButton}
            >
              <Text style={styles.stepButtonText}>+15</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.adjusterCard}>
          <Text style={styles.adjusterLabel}>Uyanış Saati</Text>
          <View style={styles.stepperRow}>
            <Pressable
              onPress={() => onShiftWake(-15)}
              accessibilityRole="button"
              accessibilityLabel="Uyanış saatini 15 dakika geri al"
              style={styles.stepButton}
            >
              <Text style={styles.stepButtonText}>-15</Text>
            </Pressable>
            <Text style={styles.clockValue}>{sleep.actualWake}</Text>
            <Pressable
              onPress={() => onShiftWake(15)}
              accessibilityRole="button"
              accessibilityLabel="Uyanış saatini 15 dakika ileri al"
              style={styles.stepButton}
            >
              <Text style={styles.stepButtonText}>+15</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.insightBox}>
        <Ionicons name="bulb-outline" size={16} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.insightText}>{sleep.insight}</Text>
      </View>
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
    gap: mobileTheme.spacing.sm,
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
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  statusPill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statusOptimal: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  statusAttention: {
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  statusPillText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  statusOptimalText: {
    color: mobileTheme.colors.success,
  },
  statusAttentionText: {
    color: mobileTheme.colors.warning,
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.md,
  },
  metricBox: {
    flex: 1,
    gap: 2,
  },
  metricDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: mobileTheme.colors.border,
  },
  metricLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  metricHero: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  metricSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  barSection: {
    gap: 6,
  },
  barTrack: {
    flexDirection: "row",
    height: 12,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    gap: 3,
  },
  barSegmentSleep: {
    backgroundColor: mobileTheme.colors.primaryDeep,
    borderRadius: mobileTheme.radius.full,
  },
  barSegmentAwake: {
    backgroundColor: mobileTheme.colors.accent,
    borderRadius: mobileTheme.radius.full,
  },
  barLegendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barLegendText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  adjustersRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  adjusterCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  adjusterLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepButton: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepButtonText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  clockValue: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  insightBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
  },
  insightText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
}));

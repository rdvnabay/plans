import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytGoalConfig, TytPlanDayKey } from "./types";
import { TYT_DAYS, formatShortTurkishDate, formatTytNet } from "./tytData";

type TytHeroStripProps = {
  daysLeft: number;
  latestNet: number | null;
  latestDelta: number | null;
  goal: TytGoalConfig;
  onOpenGoal: () => void;
  onToggleWeekDay: (day: TytPlanDayKey) => void;
};

/** Compact TYT overview: exam countdown, target net bar, and calm flexible weekly rhythm. */
export function TytHeroStrip({
  daysLeft,
  latestNet,
  latestDelta,
  goal,
  onOpenGoal,
  onToggleWeekDay,
}: TytHeroStripProps) {
  const safeNet = latestNet ?? 0;
  const ratio = goal.targetNet > 0 ? Math.min(1, Math.max(0, safeNet / goal.targetNet)) : 0;
  const completedCount = goal.completedDaysThisWeek.length;
  const goalReached = completedCount >= goal.weeklyDayGoal;
  const deltaText =
    latestDelta === null
      ? "İlk deneme kaydı"
      : latestDelta >= 0
        ? `+${formatTytNet(latestDelta)} net önceki denemeden`
        : `${formatTytNet(latestDelta)} net önceki denemeden`;

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.countdownWrap}>
          <View style={styles.countdownBadge}>
            <Ionicons name="calendar-outline" size={14} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.countdownText}>
              TYT · {daysLeft} gün ({formatShortTurkishDate(goal.examDateKey)})
            </Text>
          </View>
          <View style={styles.netRow}>
            <Text style={styles.netValue}>{latestNet === null ? "--" : formatTytNet(latestNet)}</Text>
            <Text style={styles.netTarget}>/ {formatTytNet(goal.targetNet)} hedef net</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hedef ayarları: ${goal.targetNet} net, haftada ${goal.weeklyDayGoal} gün`}
          onPress={onOpenGoal}
          style={({ pressed }) => [styles.goalPill, pressed && styles.pressed]}
        >
          <Ionicons name="flag-outline" size={15} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.goalPillText}>Hedef</Text>
        </Pressable>
      </View>

      <ProgressBar
        value={ratio}
        color={mobileTheme.colors.primary}
        label={`Hedef ilerleme ${Math.round(ratio * 100)} yüzde`}
      />

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>{deltaText}</Text>
        <Text style={styles.metaHighlight}>{goal.targetRank}</Text>
      </View>

      <View style={styles.rhythmWrap}>
        <View style={styles.rhythmHeader}>
          <Text style={styles.rhythmTitle}>
            Haftalık ritim · {completedCount}/{goal.weeklyDayGoal} gün
          </Text>
          <Text style={[styles.rhythmBadge, goalReached && styles.rhythmBadgeDone]}>
            {goalReached ? "Ritim tamam" : "Esnek tempo"}
          </Text>
        </View>

        <View style={styles.daysRow}>
          {TYT_DAYS.map(day => {
            const active = goal.completedDaysThisWeek.includes(day.key);
            return (
              <Pressable
                key={day.key}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                accessibilityLabel={`${day.label} çalışma günü`}
                onPress={() => onToggleWeekDay(day.key)}
                hitSlop={{ left: 2, right: 2 }}
                style={({ pressed }) => [styles.dayPill, active && styles.dayPillActive, pressed && styles.pressed]}
              >
                <Text style={[styles.dayText, active && styles.dayTextActive]}>{day.shortLabel}</Text>
                <View style={[styles.dayDot, active && styles.dayDotActive]} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: { gap: mobileTheme.spacing.sm },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  countdownWrap: { flex: 1, gap: 4 },
  countdownBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  countdownText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  netRow: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
  netValue: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  netTarget: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  goalPill: {
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  goalPillText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  metaText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, flex: 1 },
  metaHighlight: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  rhythmWrap: {
    paddingTop: mobileTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.xs,
  },
  rhythmHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rhythmTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  rhythmBadge: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  rhythmBadgeDone: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.success },
  daysRow: { flexDirection: "row", gap: 6 },
  dayPill: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
  },
  dayPillActive: { backgroundColor: mobileTheme.colors.primarySoft },
  dayText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  dayTextActive: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  dayDot: {
    width: 6,
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.border,
  },
  dayDotActive: { backgroundColor: mobileTheme.colors.primary },
  pressed: { opacity: 0.78 },
}));

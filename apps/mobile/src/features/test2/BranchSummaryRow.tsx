import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import {
  describeWeekdaysShort,
  getBranchSpec,
  resolveBranchToneColor,
  WEEKDAY_SHORT_LABELS,
  type BranchProgramGoal,
} from "./types";

type BranchSummaryRowProps = {
  item: BranchProgramGoal;
  dayIndex: number;
  onEditPlanGoal: (branchName: string) => void;
  onToggleSession: (branchName: string, dayIndex: number) => void;
};

/**
 * Seçili bir spor dalının haftalık programını, hedef ilerlemesini ve
 * hızlı "Program & Hedef" düzenleme / "Antrenmanı Tamamla" eylemlerini gösteren satır.
 */
export function BranchSummaryRow({ item, dayIndex, onEditPlanGoal, onToggleSession }: BranchSummaryRowProps) {
  const spec = getBranchSpec(item.branch);
  const toneColor = resolveBranchToneColor(spec.tone);
  const progressRatio = item.weeklyGoalMinutes > 0 ? Math.min(1, item.completedMinutes / item.weeklyGoalMinutes) : 0;
  const percent = Math.round(progressRatio * 100);
  const isPlannedOnDay = item.weekdays.includes(dayIndex);
  const isDoneOnDay = item.completedWeekdays.includes(dayIndex);
  const dayLabel = WEEKDAY_SHORT_LABELS[dayIndex] ?? "Bugün";

  return (
    <View style={styles.cardBox}>
      <View style={styles.topRow}>
        <View style={styles.iconWrap}>
          <Ionicons name={spec.icon} size={22} color={toneColor} />
        </View>

        <View style={styles.titleCol}>
          <View style={styles.nameRow}>
            <Text style={styles.branchTitle}>{item.branch}</Text>
            {isPlannedOnDay ? (
              <View style={[styles.dayBadge, isDoneOnDay ? styles.dayBadgeDone : styles.dayBadgePlanned]}>
                <Ionicons
                  name={isDoneOnDay ? "checkmark-circle" : "calendar-outline"}
                  size={12}
                  color={isDoneOnDay ? mobileTheme.colors.success : mobileTheme.colors.primary}
                />
                <Text style={[styles.dayBadgeText, isDoneOnDay && styles.dayBadgeTextDone]}>
                  {isDoneOnDay ? `${dayLabel} Yapıldı` : `${dayLabel} Planlı`}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.programText}>
            Program: {describeWeekdaysShort(item.weekdays)} · seans {item.sessionMinutes} dk
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.branch} haftalık programını ve hedefini düzenle`}
          onPress={() => onEditPlanGoal(item.branch)}
          style={({ pressed }) => [styles.editPill, pressed && styles.pressed]}
        >
          <Ionicons name="options-outline" size={15} color={mobileTheme.colors.primary} />
          <Text style={styles.editPillText}>Program & Hedef</Text>
        </Pressable>
      </View>

      <View style={styles.goalSection}>
        <View style={styles.goalMetaRow}>
          <Text style={styles.goalMetricText}>
            Hedef: {item.completedMinutes} / {item.weeklyGoalMinutes} dk ({item.completedWeekdays.length}/
            {item.weekdays.length} gün)
            {item.weeklyDistanceGoalKm ? ` · ${item.completedDistanceKm}/${item.weeklyDistanceGoalKm} km` : ""}
          </Text>
          <Text style={styles.percentText}>%{percent}</Text>
        </View>
        <ProgressBar
          value={progressRatio}
          color={percent >= 100 ? mobileTheme.colors.success : toneColor}
          label={`${item.branch} haftalık hedef ilerlemesi yüzde ${percent}`}
        />
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isDoneOnDay }}
          accessibilityLabel={
            isDoneOnDay
              ? `${item.branch} ${dayLabel} antrenmanını geri al`
              : `${item.branch} ${dayLabel} antrenmanını tamamla (${item.sessionMinutes} dakika)`
          }
          onPress={() => onToggleSession(item.branch, dayIndex)}
          style={({ pressed }) => [
            styles.completeBtn,
            isDoneOnDay && styles.completeBtnDone,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={isDoneOnDay ? "checkmark-circle" : "play-circle-outline"}
            size={18}
            color={isDoneOnDay ? mobileTheme.colors.success : mobileTheme.colors.onPrimary}
          />
          <Text style={[styles.completeBtnText, isDoneOnDay && styles.completeBtnTextDone]}>
            {isDoneOnDay
              ? `${dayLabel} Tamamlandı (${item.sessionMinutes} dk)`
              : `${dayLabel} Antrenmanını Tamamla (+${item.sessionMinutes} dk)`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  cardBox: {
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  titleCol: { flex: 1, gap: 2 },
  nameRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  branchTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  dayBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  dayBadgePlanned: { backgroundColor: mobileTheme.colors.primarySoft },
  dayBadgeDone: { backgroundColor: mobileTheme.colors.surface },
  dayBadgeText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  dayBadgeTextDone: { color: mobileTheme.colors.success },
  programText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  editPill: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  editPillText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  goalSection: { gap: 6 },
  goalMetaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  goalMetricText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
    flex: 1,
  },
  percentText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  actionsRow: { flexDirection: "row", alignItems: "center" },
  completeBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  completeBtnDone: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  completeBtnText: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.onPrimary,
  },
  completeBtnTextDone: {
    color: mobileTheme.colors.success,
  },
  pressed: { opacity: 0.8 },
}));

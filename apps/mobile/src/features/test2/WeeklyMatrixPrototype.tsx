import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import {
  getBranchSpec,
  resolveBranchToneColor,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_SHORT_LABELS,
  type SharedSportsPrototypeProps,
} from "./types";

export function WeeklyMatrixPrototype({
  activeBranches,
  selectedDayIndex,
  onSelectDay,
  onOpenBranchSelector,
  onOpenPlanGoalModal,
  onToggleTodaySession,
}: SharedSportsPrototypeProps) {
  const dayPlanned = activeBranches.filter(item => item.weekdays.includes(selectedDayIndex));
  const dayName = WEEKDAY_FULL_LABELS[selectedDayIndex] ?? "Bugün";

  return (
    <View style={styles.stack}>
      {/* 1. Pzt–Paz Panoramik Gün Şeridi ve Seçili Gün Planı */}
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.titleCol}>
            <Text style={styles.cardTitle}>Haftalık Program Şeridi</Text>
            <Text style={styles.cardSub}>Güne dokunarak o günün spor planını görüntüle</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="İlgilendiğim spor dallarını seç veya düzenle"
            onPress={onOpenBranchSelector}
            style={({ pressed }) => [styles.actionPill, pressed && styles.pressed]}
          >
            <Ionicons name="options-outline" size={15} color={mobileTheme.colors.primary} />
            <Text style={styles.actionPillText}>Dallar ({activeBranches.length})</Text>
          </Pressable>
        </View>

        <View style={styles.weekStrip}>
          {WEEKDAY_SHORT_LABELS.map((shortLabel, idx) => {
            const isSelected = idx === selectedDayIndex;
            const plannedForDay = activeBranches.filter(b => b.weekdays.includes(idx));
            const doneForDay = plannedForDay.filter(b => b.completedWeekdays.includes(idx));
            const allDone = plannedForDay.length > 0 && doneForDay.length === plannedForDay.length;

            return (
              <Pressable
                key={shortLabel}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${WEEKDAY_FULL_LABELS[idx]}: ${plannedForDay.length} planlı spor dalı`}
                onPress={() => onSelectDay(idx)}
                style={({ pressed }) => [
                  styles.dayCell,
                  isSelected && styles.dayCellSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.dayCellLabel, isSelected && styles.dayCellTextSelected]}>{shortLabel}</Text>
                <Text style={[styles.dayCellCount, isSelected && styles.dayCellTextSelected]}>
                  {plannedForDay.length > 0 ? `${plannedForDay.length} dal` : "Boş"}
                </Text>
                <View
                  style={[
                    styles.statusDot,
                    allDone
                      ? styles.statusDotDone
                      : plannedForDay.length > 0
                        ? styles.statusDotPlanned
                        : styles.statusDotEmpty,
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.dayDetailBox}>
          <Text style={styles.dayDetailHeading}>{dayName} Planlı Spor Dalları</Text>
          {dayPlanned.length === 0 ? (
            <Text style={styles.emptyText}>
              {dayName} günü için planlı spor dalı yok. Aşağıdaki dallardan birine dokunup programa ekleyebilirsin.
            </Text>
          ) : (
            dayPlanned.map(item => {
              const spec = getBranchSpec(item.branch);
              const isDone = item.completedWeekdays.includes(selectedDayIndex);
              return (
                <View key={item.branch} style={styles.dayPlanRow}>
                  <View style={styles.iconCircle}>
                    <Ionicons name={spec.icon} size={20} color={resolveBranchToneColor(spec.tone)} />
                  </View>
                  <View style={styles.planCopy}>
                    <Text style={styles.planBranch}>{item.branch}</Text>
                    <Text style={styles.planMeta}>
                      Hedef seans: {item.sessionMinutes} dk · Haftalık hedef: {item.weeklyGoalMinutes} dk
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isDone }}
                    accessibilityLabel={`${item.branch} ${dayName} antrenmanını ${isDone ? "geri al" : "tamamla"}`}
                    onPress={() => onToggleTodaySession(item.branch, selectedDayIndex)}
                    style={({ pressed }) => [
                      styles.toggleBtn,
                      isDone && styles.toggleBtnDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={isDone ? "checkmark-circle" : "ellipse-outline"}
                      size={18}
                      color={isDone ? mobileTheme.colors.success : mobileTheme.colors.onPrimary}
                    />
                    <Text style={[styles.toggleBtnText, isDone && styles.toggleBtnTextDone]}>
                      {isDone ? "Yapıldı" : "Tamamla"}
                    </Text>
                  </Pressable>
                </View>
              );
            })
          )}
        </View>
      </Card>

      {/* 2. Branş × Gün Matrisi ve Haftalık Hedefler */}
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.titleCol}>
            <Text style={styles.cardTitle}>Spor Dalı Program & Hedef Matrisi</Text>
            <Text style={styles.cardSub}>Dal satırına dokunarak günleri ve haftalık hedefi düzenle</Text>
          </View>
        </View>

        <View style={styles.matrixList}>
          {activeBranches.map(item => {
            const spec = getBranchSpec(item.branch);
            const ratio = item.weeklyGoalMinutes > 0 ? Math.min(1, item.completedMinutes / item.weeklyGoalMinutes) : 0;
            return (
              <Pressable
                key={item.branch}
                accessibilityRole="button"
                accessibilityLabel={`${item.branch} haftalık programını ve hedefini düzenle`}
                onPress={() => onOpenPlanGoalModal(item.branch)}
                style={({ pressed }) => [styles.matrixRow, pressed && styles.pressed]}
              >
                <View style={styles.matrixRowTop}>
                  <Ionicons name={spec.icon} size={20} color={resolveBranchToneColor(spec.tone)} />
                  <Text style={styles.matrixBranchName}>{item.branch}</Text>
                  <Text style={styles.matrixGoalText}>
                    {item.completedMinutes}/{item.weeklyGoalMinutes} dk
                    {item.weeklyDistanceGoalKm ? ` · ${item.weeklyDistanceGoalKm} km` : ""}
                  </Text>
                  <Ionicons name="create-outline" size={16} color={mobileTheme.colors.primary} />
                </View>

                <View style={styles.miniDaysRow}>
                  {WEEKDAY_SHORT_LABELS.map((lbl, dIdx) => {
                    const planned = item.weekdays.includes(dIdx);
                    const done = item.completedWeekdays.includes(dIdx);
                    return (
                      <View
                        key={lbl}
                        style={[styles.miniDayBadge, planned && styles.miniDayPlanned, done && styles.miniDayDone]}
                      >
                        <Text style={[styles.miniDayText, (planned || done) && styles.miniDayTextActive]}>{lbl}</Text>
                      </View>
                    );
                  })}
                </View>

                <ProgressBar
                  value={ratio}
                  color={resolveBranchToneColor(spec.tone)}
                  label={`${item.branch} hedef ilerlemesi`}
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
  stack: { gap: mobileTheme.spacing.md },
  card: { gap: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleCol: { flex: 1, gap: 2 },
  cardTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  cardSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  actionPill: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  actionPillText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  weekStrip: { flexDirection: "row", gap: 6 },
  dayCell: {
    flex: 1,
    minHeight: 68,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellLabel: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.text },
  dayCellCount: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  dayCellTextSelected: { color: mobileTheme.colors.onPrimary },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusDotDone: { backgroundColor: mobileTheme.colors.success },
  statusDotPlanned: { backgroundColor: mobileTheme.colors.warning },
  statusDotEmpty: { backgroundColor: mobileTheme.colors.border },
  dayDetailBox: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: 10,
  },
  dayDetailHeading: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.text },
  emptyText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  dayPlanRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  planCopy: { flex: 1, gap: 2 },
  planBranch: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  planMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  toggleBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  toggleBtnDone: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  toggleBtnText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.onPrimary },
  toggleBtnTextDone: { color: mobileTheme.colors.success },
  matrixList: { gap: 10 },
  matrixRow: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  matrixRowTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  matrixBranchName: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  matrixGoalText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  miniDaysRow: { flexDirection: "row", gap: 4 },
  miniDayBadge: {
    flex: 1,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  miniDayPlanned: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  miniDayDone: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  miniDayText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  miniDayTextActive: { fontWeight: "700", color: mobileTheme.colors.text },
  pressed: { opacity: 0.8 },
}));

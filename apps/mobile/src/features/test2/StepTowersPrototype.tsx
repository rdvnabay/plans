import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { BranchSummaryRow } from "./BranchSummaryRow";
import {
  describeWeekdaysShort,
  getBranchSpec,
  resolveBranchToneColor,
  WEEKDAY_FULL_LABELS,
  type SharedSportsPrototypeProps,
} from "./types";

export function StepTowersPrototype({
  activeBranches,
  selectedDayIndex,
  onOpenBranchSelector,
  onOpenPlanGoalModal,
  onToggleTodaySession,
}: SharedSportsPrototypeProps) {
  const [showCompletedToday, setShowCompletedToday] = useState(false);

  const dayName = WEEKDAY_FULL_LABELS[selectedDayIndex] ?? "Bugün";
  const todayPlanned = activeBranches.filter(item => item.weekdays.includes(selectedDayIndex));
  const completedToday = todayPlanned.filter(item => item.completedWeekdays.includes(selectedDayIndex));
  const remainingToday = todayPlanned.filter(item => !item.completedWeekdays.includes(selectedDayIndex));
  const visibleToday = showCompletedToday ? todayPlanned : remainingToday;

  return (
    <View style={styles.stack}>
      {/* Kule 1: İlgilendiğim Spor Dalları Seçimi */}
      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>1</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>İlgilendiğim Spor Dalları</Text>
            <Text style={styles.towerSub}>
              Sistemdeki 10 daldan seçtiklerin ({activeBranches.length} aktif) · Üzerine dokunup programla
            </Text>
          </View>
        </View>

        <View style={styles.branchPillsWrap}>
          {activeBranches.map(item => {
            const spec = getBranchSpec(item.branch);
            return (
              <Pressable
                key={item.branch}
                accessibilityRole="button"
                accessibilityLabel={`${item.branch}: ${describeWeekdaysShort(item.weekdays)}. Program ve hedef düzenle`}
                onPress={() => onOpenPlanGoalModal(item.branch)}
                style={({ pressed }) => [styles.activeBranchChip, pressed && styles.pressed]}
              >
                <Ionicons name={spec.icon} size={16} color={resolveBranchToneColor(spec.tone)} />
                <Text style={styles.activeBranchName}>{item.branch}</Text>
                <Text style={styles.activeBranchDays}>{item.weekdays.length} gün</Text>
              </Pressable>
            );
          })}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="İlgilendiğim spor dallarını ekle veya çıkar"
            onPress={onOpenBranchSelector}
            style={({ pressed }) => [styles.selectBranchesBtn, pressed && styles.pressed]}
          >
            <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.selectBranchesText}>Dalları Seç / Değiştir</Text>
          </Pressable>
        </View>
      </Card>

      {/* Kule 2: Bugünün Planlı Antrenmanları */}
      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>2</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>{dayName} Planlı Antrenmanlar</Text>
            <Text style={styles.towerSub}>Seçtiğin spor dallarının bugünkü seanslarını tamamla</Text>
          </View>
        </View>

        {completedToday.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showCompletedToday }}
            accessibilityLabel={
              showCompletedToday
                ? "Tamamlanan antrenmanları gizle"
                : `Tamamlanan ${completedToday.length} antrenmanı göster`
            }
            onPress={() => setShowCompletedToday(prev => !prev)}
            style={({ pressed }) => [styles.doneToggleBtn, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark-done-outline" size={16} color={mobileTheme.colors.success} />
            <Text style={styles.doneToggleText}>
              {showCompletedToday
                ? `Tamamlanan ${completedToday.length} antrenmanı gizle`
                : `Tamamlanan ${completedToday.length} antrenman gizlendi (Göster)`}
            </Text>
            <Ionicons
              name={showCompletedToday ? "chevron-up" : "chevron-down"}
              size={16}
              color={mobileTheme.colors.textSecondary}
            />
          </Pressable>
        ) : null}

        {visibleToday.length === 0 ? (
          <View style={styles.calmBox}>
            <Ionicons name="checkmark-circle-outline" size={22} color={mobileTheme.colors.success} />
            <Text style={styles.calmText}>
              {todayPlanned.length > 0
                ? `${dayName} için planladığın tüm spor seansları tamamlandı!`
                : `${dayName} günü için planlı spor dalı yok. 3. adımdan haftalık programına gün ekleyebilirsin.`}
            </Text>
          </View>
        ) : (
          <View style={styles.listCol}>
            {visibleToday.map(item => {
              const spec = getBranchSpec(item.branch);
              const isDone = item.completedWeekdays.includes(selectedDayIndex);
              return (
                <View key={item.branch} style={styles.todayRow}>
                  <View style={styles.todayIconWrap}>
                    <Ionicons name={spec.icon} size={20} color={resolveBranchToneColor(spec.tone)} />
                  </View>
                  <View style={styles.todayInfo}>
                    <Text style={styles.todayBranchName}>{item.branch}</Text>
                    <Text style={styles.todayMeta}>
                      Hedef süre: {item.sessionMinutes} dk · Program: {describeWeekdaysShort(item.weekdays)}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isDone }}
                    accessibilityLabel={`${item.branch} seansını ${isDone ? "geri al" : "tamamla"}`}
                    onPress={() => onToggleTodaySession(item.branch, selectedDayIndex)}
                    style={({ pressed }) => [
                      styles.todayActionBtn,
                      isDone && styles.todayActionBtnDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.todayActionText, isDone && styles.todayActionTextDone]}>
                      {isDone ? "Geri Al" : "Tamamla"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      {/* Kule 3: Haftalık Program & Hedef Koyma */}
      <Card style={styles.towerCard}>
        <View style={styles.towerHeader}>
          <View style={styles.stepCircle}>
            <Text style={styles.stepCircleText}>3</Text>
          </View>
          <View style={styles.towerTitleCol}>
            <Text style={styles.towerTitle}>Haftalık Program & Hedefler</Text>
            <Text style={styles.towerSub}>İlgilendiğin spor dalları üzerinden haftalık gün programı ve hedef koy</Text>
          </View>
        </View>

        <View style={styles.listCol}>
          {activeBranches.map(item => (
            <BranchSummaryRow
              key={item.branch}
              item={item}
              dayIndex={selectedDayIndex}
              onEditPlanGoal={onOpenPlanGoalModal}
              onToggleSession={onToggleTodaySession}
            />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  towerCard: { gap: 12 },
  towerHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleText: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
    fontVariant: ["tabular-nums"],
  },
  towerTitleCol: { flex: 1, gap: 2 },
  towerTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  towerSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  branchPillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  activeBranchChip: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  activeBranchName: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  activeBranchDays: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  selectBranchesBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surface,
  },
  selectBranchesText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.primary },
  doneToggleBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  doneToggleText: { ...mobileTheme.type.caption, fontWeight: "600", color: mobileTheme.colors.textSecondary, flex: 1 },
  calmBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  calmText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, flex: 1 },
  listCol: { gap: 10 },
  todayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  todayIconWrap: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  todayInfo: { flex: 1, gap: 2 },
  todayBranchName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  todayMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  todayActionBtn: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  todayActionBtnDone: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  todayActionText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.onPrimary },
  todayActionTextDone: { color: mobileTheme.colors.success },
  pressed: { opacity: 0.8 },
}));

import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import { BranchSummaryRow } from "./BranchSummaryRow";
import {
  calculatePortfolioTotals,
  describeWeekdaysShort,
  getBranchSpec,
  WEEKDAY_FULL_LABELS,
  type SharedSportsPrototypeProps,
} from "./types";

export function CoachCompassPrototype({
  activeBranches,
  selectedDayIndex,
  onOpenBranchSelector,
  onOpenPlanGoalModal,
  onToggleTodaySession,
}: SharedSportsPrototypeProps) {
  const totals = calculatePortfolioTotals(activeBranches);
  const todayPlanned = activeBranches.filter(item => item.weekdays.includes(selectedDayIndex));
  const pendingToday = todayPlanned.filter(item => !item.completedWeekdays.includes(selectedDayIndex));
  const nextUp = pendingToday[0] ?? todayPlanned[0] ?? null;
  const dayName = WEEKDAY_FULL_LABELS[selectedDayIndex] ?? "Bugün";

  return (
    <View style={styles.stack}>
      {/* 1. Canlı Günlük Odak & Haftalık Nabız Kartı */}
      <Card style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroBadge}>
            <Ionicons name="compass-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.heroBadgeText}>{dayName.toUpperCase()} ODAĞI</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="İlgilendiğim spor dallarını seç veya değiştir"
            onPress={onOpenBranchSelector}
            style={({ pressed }) => [styles.branchManagePill, pressed && styles.pressed]}
          >
            <Ionicons name="options-outline" size={15} color={mobileTheme.colors.primary} />
            <Text style={styles.branchManageText}>Spor Dallarım ({activeBranches.length})</Text>
          </Pressable>
        </View>

        {nextUp ? (
          <View style={styles.focusBox}>
            <View style={styles.focusRow}>
              <View style={styles.focusIconBox}>
                <Ionicons name={getBranchSpec(nextUp.branch).icon} size={24} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.focusInfo}>
                <Text style={styles.focusTitle}>
                  {pendingToday.length > 0 ? `Sıradaki Antrenman: ${nextUp.branch}` : `${dayName} Planı Tamamlandı!`}
                </Text>
                <Text style={styles.focusMeta}>
                  {nextUp.sessionMinutes} dk seans hedefi · Haftalık: {describeWeekdaysShort(nextUp.weekdays)}
                </Text>
              </View>
            </View>

            <View style={styles.focusActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${nextUp.branch} antrenmanını tamamla veya geri al`}
                onPress={() => onToggleTodaySession(nextUp.branch, selectedDayIndex)}
                style={({ pressed }) => [styles.primaryActionBtn, pressed && styles.pressed]}
              >
                <Ionicons
                  name={nextUp.completedWeekdays.includes(selectedDayIndex) ? "checkmark-circle" : "flash"}
                  size={18}
                  color={mobileTheme.colors.onPrimary}
                />
                <Text style={styles.primaryActionText}>
                  {nextUp.completedWeekdays.includes(selectedDayIndex)
                    ? "Tamamlandı (Geri Al)"
                    : `Hemen Tamamla (+${nextUp.sessionMinutes} dk)`}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${nextUp.branch} programını ve hedefini düzenle`}
                onPress={() => onOpenPlanGoalModal(nextUp.branch)}
                style={({ pressed }) => [styles.secondaryActionBtn, pressed && styles.pressed]}
              >
                <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.text} />
                <Text style={styles.secondaryActionText}>Hedef Koy</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.restDayBox}>
            <Ionicons name="leaf-outline" size={22} color={mobileTheme.colors.success} />
            <View style={styles.focusInfo}>
              <Text style={styles.focusTitle}>{dayName} aktif dinlenme günün</Text>
              <Text style={styles.focusMeta}>
                İstersen aşağıdaki spor dallarından birinin haftalık programına {dayName} gününü ekleyebilirsin.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.portfolioProgress}>
          <View style={styles.portfolioHeader}>
            <Text style={styles.portfolioLabel}>Haftalık Toplam Hedef İlerlemesi</Text>
            <Text style={styles.portfolioValue}>
              {totals.totalCompletedMinutes} / {totals.totalGoalMinutes} dk · {totals.totalCompletedSessions}/
              {totals.totalPlannedSessions} antrenman
            </Text>
          </View>
          <ProgressBar
            value={totals.overallProgressRatio}
            label={`Toplam haftalık spor hedefi yüzde ${Math.round(totals.overallProgressRatio * 100)}`}
          />
        </View>
      </Card>

      {/* 2. Seçili Spor Dalları, Haftalık Programları ve Hedefleri */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleCol}>
            <Text style={styles.sectionTitle}>Programımdaki Spor Dalları</Text>
            <Text style={styles.sectionSub}>
              Her dalın haftalık günlerini ve süre/mesafe hedefini değiştirebilirsin
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Programa yeni spor dalı ekle veya çıkar"
            onPress={onOpenBranchSelector}
            style={({ pressed }) => [styles.addBranchBtn, pressed && styles.pressed]}
          >
            <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.addBranchText}>Dal Seç</Text>
          </Pressable>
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
  heroCard: { gap: 14 },
  heroTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroBadgeText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.primary },
  branchManagePill: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  branchManageText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  focusBox: {
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  focusRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  focusIconBox: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  focusInfo: { flex: 1, gap: 2 },
  focusTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  focusMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  focusActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  primaryActionBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primary,
  },
  primaryActionText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.onPrimary },
  secondaryActionBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  secondaryActionText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.text },
  restDayBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  portfolioProgress: { gap: 6 },
  portfolioHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  portfolioLabel: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  portfolioValue: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  sectionCard: { gap: 12 },
  sectionHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sectionTitleCol: { flex: 1, gap: 2 },
  sectionTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  sectionSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  addBranchBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
  },
  addBranchText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.primary },
  listCol: { gap: 10 },
  pressed: { opacity: 0.8 },
}));

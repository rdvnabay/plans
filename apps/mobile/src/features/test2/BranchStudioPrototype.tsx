import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import {
  describeWeekdaysShort,
  getBranchSpec,
  resolveBranchToneColor,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_SHORT_LABELS,
  type SharedSportsPrototypeProps,
} from "./types";

export function BranchStudioPrototype({
  activeBranches,
  selectedDayIndex,
  onOpenBranchSelector,
  onOpenPlanGoalModal,
  onToggleTodaySession,
  onQuickToggleWeekday,
}: SharedSportsPrototypeProps) {
  const [focusedBranch, setFocusedBranch] = useState<string>("all");

  const visibleBranches =
    focusedBranch === "all" ? activeBranches : activeBranches.filter(item => item.branch === focusedBranch);

  const dayLabel = WEEKDAY_SHORT_LABELS[selectedDayIndex] ?? "Bugün";

  return (
    <View style={styles.stack}>
      {/* 1. Üst Dal Filtresi ve Dal Seçici */}
      <Card style={styles.filterCard}>
        <View style={styles.headerRow}>
          <View style={styles.titleCol}>
            <Text style={styles.cardTitle}>Branş Stüdyosu</Text>
            <Text style={styles.cardSub}>
              Kart üzerindeki günlere dokunarak haftalık programı anında değiştir veya hedef koy
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="İlgilendiğim spor dallarını seç veya değiştir"
            onPress={onOpenBranchSelector}
            style={({ pressed }) => [styles.manageBtn, pressed && styles.pressed]}
          >
            <Ionicons name="options-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.manageBtnText}>Dal Seç ({activeBranches.length})</Text>
          </Pressable>
        </View>

        <View style={styles.chipRow}>
          <Chip
            label={`Tümü (${activeBranches.length})`}
            selected={focusedBranch === "all"}
            onPress={() => setFocusedBranch("all")}
          />
          {activeBranches.map(item => (
            <Chip
              key={item.branch}
              label={item.branch}
              selected={focusedBranch === item.branch}
              onPress={() => setFocusedBranch(item.branch)}
            />
          ))}
        </View>
      </Card>

      {/* 2. Kart Üstü Gün Seçimli ve Hedefli Spor Dalı Kartları */}
      {visibleBranches.map(item => {
        const spec = getBranchSpec(item.branch);
        const toneColor = resolveBranchToneColor(spec.tone);
        const ratio = item.weeklyGoalMinutes > 0 ? Math.min(1, item.completedMinutes / item.weeklyGoalMinutes) : 0;
        const isDoneToday = item.completedWeekdays.includes(selectedDayIndex);

        return (
          <Card key={item.branch} style={styles.studioCard}>
            <View style={styles.studioTopRow}>
              <View style={styles.iconBox}>
                <Ionicons name={spec.icon} size={22} color={toneColor} />
              </View>
              <View style={styles.titleCol}>
                <Text style={styles.branchName}>{item.branch}</Text>
                <Text style={styles.branchCategory}>
                  {spec.category} · {describeWeekdaysShort(item.weekdays)} ({item.sessionMinutes} dk/seans)
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.branch} için hedef ve süre belirle`}
                onPress={() => onOpenPlanGoalModal(item.branch)}
                style={({ pressed }) => [styles.goalBtn, pressed && styles.pressed]}
              >
                <Ionicons name="flag-outline" size={15} color={mobileTheme.colors.primary} />
                <Text style={styles.goalBtnText}>Hedef Koy</Text>
              </Pressable>
            </View>

            {/* Kart Üzerinden Doğrudan Haftalık Gün Seçimi */}
            <View style={styles.inlineScheduleBlock}>
              <Text style={styles.scheduleLabel}>Haftalık Program Günleri (Dokunarak Aç / Kapat)</Text>
              <View style={styles.daysRow}>
                {WEEKDAY_SHORT_LABELS.map((shortDay, dIdx) => {
                  const isPlanned = item.weekdays.includes(dIdx);
                  const isCompleted = item.completedWeekdays.includes(dIdx);
                  return (
                    <Pressable
                      key={shortDay}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isPlanned }}
                      accessibilityLabel={`${item.branch} ${WEEKDAY_FULL_LABELS[dIdx]} programı`}
                      onPress={() => onQuickToggleWeekday(item.branch, dIdx)}
                      style={({ pressed }) => [
                        styles.dayToggle,
                        isPlanned && styles.dayTogglePlanned,
                        isCompleted && styles.dayToggleDone,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayToggleText,
                          isPlanned && styles.dayToggleTextPlanned,
                          isCompleted && styles.dayToggleTextDone,
                        ]}
                      >
                        {shortDay}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Hedef İlerlemesi ve Bugünkü Eylem */}
            <View style={styles.goalBlock}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>
                  Haftalık Hedef: {item.completedMinutes} / {item.weeklyGoalMinutes} dk
                  {item.weeklyDistanceGoalKm ? ` · ${item.completedDistanceKm}/${item.weeklyDistanceGoalKm} km` : ""}
                </Text>
                <Text style={styles.goalPercent}>%{Math.round(ratio * 100)}</Text>
              </View>
              <ProgressBar value={ratio} color={toneColor} label={`${item.branch} haftalık hedef ilerlemesi`} />
            </View>

            <View style={styles.footerRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isDoneToday }}
                accessibilityLabel={`${item.branch} ${dayLabel} seansını ${isDoneToday ? "geri al" : "tamamla"}`}
                onPress={() => onToggleTodaySession(item.branch, selectedDayIndex)}
                style={({ pressed }) => [
                  styles.completeBtn,
                  isDoneToday && styles.completeBtnDone,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={isDoneToday ? "checkmark-circle" : "play-circle-outline"}
                  size={18}
                  color={isDoneToday ? mobileTheme.colors.success : mobileTheme.colors.onPrimary}
                />
                <Text style={[styles.completeBtnText, isDoneToday && styles.completeBtnTextDone]}>
                  {isDoneToday
                    ? `${dayLabel} Antrenmanı Yapıldı (${item.sessionMinutes} dk)`
                    : `${dayLabel} Antrenmanını Kaydet (+${item.sessionMinutes} dk)`}
                </Text>
              </Pressable>
            </View>
          </Card>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  filterCard: { gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleCol: { flex: 1, gap: 2 },
  cardTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  cardSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  manageBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  manageBtnText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  studioCard: { gap: 12 },
  studioTopRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  branchName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  branchCategory: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  goalBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  goalBtnText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  inlineScheduleBlock: { gap: 6 },
  scheduleLabel: { ...mobileTheme.type.caption, fontWeight: "600", color: mobileTheme.colors.textSecondary },
  daysRow: { flexDirection: "row", gap: 6 },
  dayToggle: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  dayTogglePlanned: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  dayToggleDone: {
    backgroundColor: mobileTheme.colors.success,
    borderColor: mobileTheme.colors.success,
  },
  dayToggleText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  dayToggleTextPlanned: { color: mobileTheme.colors.onPrimary },
  dayToggleTextDone: { color: mobileTheme.colors.onPrimary },
  goalBlock: { gap: 6 },
  goalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  goalTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  goalPercent: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  footerRow: { flexDirection: "row", alignItems: "center" },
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
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  completeBtnText: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.onPrimary },
  completeBtnTextDone: { color: mobileTheme.colors.success },
  pressed: { opacity: 0.8 },
}));

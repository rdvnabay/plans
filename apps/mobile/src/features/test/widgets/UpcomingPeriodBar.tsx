import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaCalendarCell, AgendaPeriodMode, YearlyMonthSummary } from "../types";
import { UpcomingCalendarGrid } from "./UpcomingCalendarGrid";

type UpcomingPeriodBarProps = {
  periodMode: AgendaPeriodMode;
  onChangePeriodMode: (mode: AgendaPeriodMode) => void;
  selectedMonthLabel: string;
  selectedYearLabel: string;
  selectedDay: number | null;
  isCalendarCollapsed: boolean;
  isCurrentMonthSelected: boolean;
  isCurrentYearSelected: boolean;
  calendarCells: AgendaCalendarCell[];
  yearlyMonthSummaries: YearlyMonthSummary[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToCurrentMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  onResetToCurrentYear: () => void;
  onSelectDay: (day: number) => void;
  onToggleCalendarCollapsed: () => void;
  onSelectMonthInYear: (monthIndex: number) => void;
};

export function UpcomingPeriodBar({
  periodMode,
  onChangePeriodMode,
  selectedMonthLabel,
  selectedYearLabel,
  selectedDay,
  isCalendarCollapsed,
  isCurrentMonthSelected,
  isCurrentYearSelected,
  calendarCells,
  yearlyMonthSummaries,
  onPrevMonth,
  onNextMonth,
  onResetToCurrentMonth,
  onPrevYear,
  onNextYear,
  onResetToCurrentYear,
  onSelectDay,
  onToggleCalendarCollapsed,
  onSelectMonthInYear,
}: UpcomingPeriodBarProps) {
  const isMonth = periodMode === "month";
  const isCurrentPeriod = isMonth ? isCurrentMonthSelected : isCurrentYearSelected;
  const titleText = isMonth ? selectedMonthLabel : selectedYearLabel;

  return (
    <View style={styles.headerSection}>
      <View style={styles.topRow}>
        <View style={styles.navGroup}>
          <Pressable
            hitSlop={8}
            onPress={isMonth ? onPrevMonth : onPrevYear}
            accessibilityRole="button"
            accessibilityLabel={isMonth ? "Önceki ay" : "Önceki yıl"}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={18} color={mobileTheme.colors.text} />
          </Pressable>

          <View style={styles.titleRow}>
            <Text style={styles.periodTitle} numberOfLines={1}>
              {titleText}
            </Text>
            {isCurrentPeriod ? (
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>{isMonth ? "Bu Ay" : "Bu Yıl"}</Text>
              </View>
            ) : (
              <Pressable
                hitSlop={8}
                onPress={isMonth ? onResetToCurrentMonth : onResetToCurrentYear}
                accessibilityRole="button"
                accessibilityLabel={isMonth ? "İçinde bulunduğumuz aya dön" : "İçinde bulunduğumuz yıla dön"}
                style={({ pressed }) => [styles.returnPill, pressed && styles.pressed]}
              >
                <Ionicons name="return-up-back-outline" size={13} color={mobileTheme.colors.primaryDeep} />
                <Text style={styles.returnPillText}>{isMonth ? "Bu Aya Dön" : "Bu Yıla Dön"}</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            hitSlop={8}
            onPress={isMonth ? onNextMonth : onNextYear}
            accessibilityRole="button"
            accessibilityLabel={isMonth ? "Sonraki ay" : "Sonraki yıl"}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.text} />
          </Pressable>
        </View>

        <View style={styles.rightControls}>
          <Pressable
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            onPress={() => onChangePeriodMode(isMonth ? "year" : "month")}
            accessibilityRole="button"
            accessibilityState={{ selected: !isMonth }}
            accessibilityLabel="Yıllık genel bakış görünümü"
            style={({ pressed }) => [styles.modePill, !isMonth && styles.modePillActive, pressed && styles.pressed]}
          >
            <Ionicons
              name="albums-outline"
              size={14}
              color={!isMonth ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
            />
            <Text style={[styles.modePillText, !isMonth && styles.modePillTextActive]}>Yıllık</Text>
          </Pressable>

          {isMonth && (
            <Pressable
              hitSlop={8}
              onPress={onToggleCalendarCollapsed}
              accessibilityRole="button"
              accessibilityState={{ expanded: !isCalendarCollapsed }}
              accessibilityLabel={isCalendarCollapsed ? "Takvim ızgarasını aç" : "Takvim ızgarasını daralt"}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons
                name={isCalendarCollapsed ? "chevron-down" : "chevron-up"}
                size={16}
                color={mobileTheme.colors.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </View>

      <UpcomingCalendarGrid
        periodMode={periodMode}
        selectedMonthLabel={selectedMonthLabel}
        selectedDay={selectedDay}
        isCalendarCollapsed={isCalendarCollapsed}
        calendarCells={calendarCells}
        yearlyMonthSummaries={yearlyMonthSummaries}
        onSelectDay={onSelectDay}
        onSelectMonthInYear={onSelectMonthInYear}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  headerSection: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingTop: mobileTheme.spacing.sm,
    paddingBottom: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surface,
    gap: mobileTheme.spacing.xs,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: mobileTheme.spacing.xs },
  navGroup: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1, minWidth: 0 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 2,
  },
  periodTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  currentBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  currentBadgeText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  returnPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  returnPillText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  rightControls: { flexDirection: "row", alignItems: "center", gap: 6 },
  modePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 34,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  modePillActive: { backgroundColor: mobileTheme.colors.primary },
  modePillText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  modePillTextActive: { color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.75 },
}));

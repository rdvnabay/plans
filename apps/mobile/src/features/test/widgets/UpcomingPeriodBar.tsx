import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { AgendaCalendarCell, AgendaPeriodMode, AgendaWeekDayCell, YearlyMonthSummary } from "../types";
import { UpcomingCalendarGrid } from "./UpcomingCalendarGrid";

type UpcomingPeriodBarProps = {
  periodMode: AgendaPeriodMode;
  onChangePeriodMode: (mode: AgendaPeriodMode) => void;
  selectedMonthLabel: string;
  selectedYearLabel: string;
  selectedDay: number | null;
  isCalendarCollapsed: boolean;
  isCurrentWeekSelected: boolean;
  isCurrentMonthSelected: boolean;
  isCurrentYearSelected: boolean;
  weekCells: AgendaWeekDayCell[];
  calendarCells: AgendaCalendarCell[];
  yearlyMonthSummaries: YearlyMonthSummary[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToCurrentMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  onResetToCurrentYear: () => void;
  onSelectWeekDay: (cell: AgendaWeekDayCell) => void;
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
  isCurrentWeekSelected,
  isCurrentMonthSelected,
  isCurrentYearSelected,
  weekCells,
  calendarCells,
  yearlyMonthSummaries,
  onPrevWeek,
  onNextWeek,
  onPrevMonth,
  onNextMonth,
  onResetToCurrentMonth,
  onPrevYear,
  onNextYear,
  onResetToCurrentYear,
  onSelectWeekDay,
  onSelectDay,
  onToggleCalendarCollapsed,
  onSelectMonthInYear,
}: UpcomingPeriodBarProps) {
  const isMonth = periodMode === "month";
  const calendarOpen = isMonth && !isCalendarCollapsed;
  const titleText = isMonth ? selectedMonthLabel : selectedYearLabel;

  const showTodayPill = isMonth
    ? selectedDay !== null || !isCurrentMonthSelected || (isCalendarCollapsed && !isCurrentWeekSelected)
    : !isCurrentYearSelected;

  const handleTitlePress = () => {
    if (isMonth && isCalendarCollapsed) {
      onToggleCalendarCollapsed();
      return;
    }
    onChangePeriodMode(isMonth ? "year" : "month");
  };

  const handleToggleCalendar = () => {
    if (!isMonth) {
      onChangePeriodMode("month");
      if (isCalendarCollapsed) {
        onToggleCalendarCollapsed();
      }
      return;
    }
    onToggleCalendarCollapsed();
  };

  const handleStepBack = () => {
    if (!isMonth) {
      onPrevYear();
      return;
    }
    if (isCalendarCollapsed) {
      onPrevWeek();
      return;
    }
    onPrevMonth();
  };

  const handleStepForward = () => {
    if (!isMonth) {
      onNextYear();
      return;
    }
    if (isCalendarCollapsed) {
      onNextWeek();
      return;
    }
    onNextMonth();
  };

  const prevLabel = !isMonth ? "Önceki yıl" : isCalendarCollapsed ? "Önceki hafta" : "Önceki ay";
  const nextLabel = !isMonth ? "Sonraki yıl" : isCalendarCollapsed ? "Sonraki hafta" : "Sonraki ay";

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isMonth && isCalendarCollapsed
              ? "Aylık takvimi aç"
              : isMonth
                ? "Yıllık genel bakışı aç"
                : "Ay görünümüne dön"
          }
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
          onPress={handleTitlePress}
          style={({ pressed }) => [styles.monthTitleBtn, pressed && styles.pressed]}
        >
          <Text style={styles.monthLabel} numberOfLines={1}>
            {titleText}
          </Text>
          <Ionicons name={!isMonth ? "chevron-up" : "chevron-down"} size={16} color={mobileTheme.colors.primary} />
        </Pressable>

        <View style={styles.controls}>
          {showTodayPill ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bugüne dön"
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
              onPress={isMonth ? onResetToCurrentMonth : onResetToCurrentYear}
              style={({ pressed }) => [styles.todayPill, pressed && styles.pressed]}
            >
              <Text style={styles.todayPillText}>Bugün</Text>
            </Pressable>
          ) : null}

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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={calendarOpen ? "Aylık takvimi kapat" : "Aylık takvimi aç"}
            accessibilityState={{ expanded: calendarOpen }}
            hitSlop={10}
            onPress={handleToggleCalendar}
            style={({ pressed }) => [styles.arrowBtn, calendarOpen && styles.arrowBtnActive, pressed && styles.pressed]}
          >
            <Ionicons
              name={calendarOpen ? "calendar" : "calendar-outline"}
              size={16}
              color={calendarOpen ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={prevLabel}
            hitSlop={10}
            onPress={handleStepBack}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={nextLabel}
            hitSlop={10}
            onPress={handleStepForward}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      <UpcomingCalendarGrid
        periodMode={periodMode}
        selectedMonthLabel={selectedMonthLabel}
        selectedDay={selectedDay}
        isCalendarCollapsed={isCalendarCollapsed}
        weekCells={weekCells}
        calendarCells={calendarCells}
        yearlyMonthSummaries={yearlyMonthSummaries}
        onSelectWeekDay={onSelectWeekDay}
        onSelectDay={onSelectDay}
        onPrevWeek={onPrevWeek}
        onNextWeek={onNextWeek}
        onSelectMonthInYear={onSelectMonthInYear}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 10,
    backgroundColor: mobileTheme.colors.background,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
    gap: mobileTheme.spacing.xs,
  },
  monthTitleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    paddingVertical: 4,
    paddingRight: 8,
    flexShrink: 1,
  },
  monthLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  todayPill: {
    minHeight: 28,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  todayPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  modePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  modePillActive: { backgroundColor: mobileTheme.colors.primary },
  modePillText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  modePillTextActive: { color: mobileTheme.colors.onPrimary },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  arrowBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  pressed: { opacity: 0.72 },
}));

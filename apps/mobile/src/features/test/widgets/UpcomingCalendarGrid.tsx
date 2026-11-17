import { useMemo } from "react";
import { PanResponder, Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type {
  AgendaCalendarCell,
  AgendaPeriodMode,
  AgendaWeekDayCell,
  UpcomingEventType,
  YearlyMonthSummary,
} from "../types";
import { CALENDAR_WEEKDAYS, MONTH_NAMES } from "../useUpcomingEvents";

const SWIPE_ACTIVATION_DX = 16;
const SWIPE_MIN_DISTANCE = 40;

type UpcomingCalendarGridProps = {
  periodMode: AgendaPeriodMode;
  selectedMonthLabel: string;
  selectedDay: number | null;
  isCalendarCollapsed: boolean;
  weekCells: AgendaWeekDayCell[];
  calendarCells: AgendaCalendarCell[];
  yearlyMonthSummaries: YearlyMonthSummary[];
  onSelectWeekDay: (cell: AgendaWeekDayCell) => void;
  onSelectDay: (day: number) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onSelectMonthInYear: (monthIndex: number) => void;
};

export function UpcomingCalendarGrid({
  periodMode,
  selectedMonthLabel,
  selectedDay,
  isCalendarCollapsed,
  weekCells,
  calendarCells,
  yearlyMonthSummaries,
  onSelectWeekDay,
  onSelectDay,
  onPrevWeek,
  onNextWeek,
  onSelectMonthInYear,
}: UpcomingCalendarGridProps) {
  const weekSwipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > SWIPE_ACTIVATION_DX && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.3,
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_evt, gesture) => {
          if (Math.abs(gesture.dx) < SWIPE_MIN_DISTANCE) return;
          if (gesture.dx < 0) onNextWeek();
          else onPrevWeek();
        },
      }),
    [onNextWeek, onPrevWeek]
  );

  const getDotStyle = (type: UpcomingEventType, isSelected: boolean) => {
    if (isSelected) return styles.dotSelected;
    if (type === "bill") return styles.dotBill;
    if (type === "exam") return styles.dotExam;
    if (type === "homework") return styles.dotHomework;
    return styles.dotPrimary;
  };

  if (periodMode === "month" && isCalendarCollapsed) {
    return (
      <View style={styles.weekDaysRow} {...weekSwipeResponder.panHandlers}>
        {weekCells.map(cell => (
          <Pressable
            key={cell.dateKey}
            onPress={() => onSelectWeekDay(cell)}
            accessibilityRole="button"
            accessibilityState={{ selected: cell.isSelected }}
            accessibilityLabel={`${cell.dayNumber} ${MONTH_NAMES[cell.monthIndex] ?? ""}${cell.isToday ? ", bugün" : ""}, ${cell.items.length} etkinlik`}
            style={({ pressed }) => [
              styles.weekDayCell,
              cell.isToday && !cell.isSelected && styles.dayCellToday,
              cell.isSelected && styles.dayCellSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.weekDayLabel, cell.isSelected && styles.dayNumberSelected]}>{cell.weekdayLabel}</Text>
            <Text
              style={[
                styles.weekDayNumber,
                cell.isToday && !cell.isSelected && styles.dayNumberToday,
                cell.isSelected && styles.dayNumberSelected,
              ]}
            >
              {cell.dayNumber}
            </Text>
            <View style={styles.dotsRow}>
              {cell.items.slice(0, 3).map(ev => (
                <View key={ev.id} style={[styles.dot, getDotStyle(ev.type, cell.isSelected)]} />
              ))}
            </View>
          </Pressable>
        ))}
      </View>
    );
  }

  if (periodMode === "month") {
    return (
      <View style={styles.gridWrap}>
        <View style={styles.weekdayRow}>
          {CALENDAR_WEEKDAYS.map(dayName => (
            <Text key={dayName} style={styles.weekdayLabel}>
              {dayName}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {calendarCells.map(cell => {
            if (cell.day === null) return <View key={cell.key} style={styles.dayCell} />;
            const dayNum = cell.day;
            const isSelected = selectedDay === dayNum;
            const hasEvents = cell.items.length > 0;

            return (
              <Pressable
                key={cell.key}
                onPress={() => onSelectDay(dayNum)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${dayNum} ${selectedMonthLabel}${cell.isToday ? ", bugün" : ""}, ${cell.items.length} etkinlik`}
                style={({ pressed }) => [
                  styles.dayCell,
                  hasEvents && styles.dayCellWithEvents,
                  cell.isToday && !isSelected && styles.dayCellToday,
                  isSelected && styles.dayCellSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    hasEvents && styles.dayNumberHasEvents,
                    cell.isToday && !isSelected && styles.dayNumberToday,
                    isSelected && styles.dayNumberSelected,
                  ]}
                >
                  {dayNum}
                </Text>
                <View style={styles.dotsRow}>
                  {cell.items.slice(0, 3).map(ev => (
                    <View key={ev.id} style={[styles.dot, getDotStyle(ev.type, isSelected)]} />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.gridWrap}>
      <View style={styles.yearGrid}>
        {yearlyMonthSummaries.map(m => {
          const hasEvents = m.totalCount > 0;
          return (
            <Pressable
              key={m.monthIndex}
              onPress={() => onSelectMonthInYear(m.monthIndex)}
              accessibilityRole="button"
              accessibilityState={{ selected: m.isSelectedMonth }}
              accessibilityLabel={`${m.monthName}${m.isCurrentMonth ? ", bu ay" : ""}, ${m.totalCount} etkinlik`}
              style={({ pressed }) => [
                styles.monthCell,
                hasEvents && styles.monthCellWithEvents,
                m.isCurrentMonth && styles.monthCellCurrent,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.monthCellLabel,
                  hasEvents && styles.monthCellLabelActive,
                  m.isCurrentMonth && styles.monthCellLabelCurrent,
                ]}
              >
                {m.shortName}
              </Text>
              <View
                style={[
                  styles.monthCellPill,
                  hasEvents && styles.monthCellPillActive,
                  m.isCurrentMonth && styles.monthCellPillCurrent,
                ]}
              >
                <Text
                  style={[
                    styles.monthCellCount,
                    hasEvents && styles.monthCellCountActive,
                    m.isCurrentMonth && styles.monthCellCountCurrent,
                  ]}
                >
                  {m.totalCount}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  weekDaysRow: { flexDirection: "row", gap: 4 },
  weekDayCell: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min + 6,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  weekDayLabel: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textMuted },
  weekDayNumber: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  gridWrap: { gap: 6 },
  weekdayRow: { flexDirection: "row" },
  weekdayLabel: {
    width: "14.2857%",
    textAlign: "center",
    paddingVertical: mobileTheme.spacing.xxs,
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
  },
  daysGrid: { flexDirection: "row", flexWrap: "wrap", rowGap: 4 },
  dayCell: {
    width: "14.2857%",
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    gap: 3,
  },
  dayCellWithEvents: { backgroundColor: mobileTheme.colors.surfaceRaised },
  dayCellToday: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  dayCellSelected: { backgroundColor: mobileTheme.colors.primary },
  dayNumber: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  dayNumberHasEvents: { color: mobileTheme.colors.text },
  dayNumberToday: { color: mobileTheme.colors.primaryDeep },
  dayNumberSelected: { color: mobileTheme.colors.onPrimary },
  dotsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3, minHeight: 5 },
  dot: { width: 5, height: 5, borderRadius: mobileTheme.radius.full },
  dotPrimary: { backgroundColor: mobileTheme.colors.primary },
  dotBill: { backgroundColor: mobileTheme.colors.warning },
  dotExam: { backgroundColor: mobileTheme.colors.danger },
  dotHomework: { backgroundColor: mobileTheme.colors.info },
  dotSelected: { backgroundColor: mobileTheme.colors.onPrimary },
  yearGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "space-between" },
  monthCell: {
    width: "23.5%",
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingVertical: 6,
    paddingHorizontal: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthCellWithEvents: { backgroundColor: mobileTheme.colors.surface, borderColor: mobileTheme.colors.primary },
  monthCellCurrent: { backgroundColor: mobileTheme.colors.primarySoft, borderColor: mobileTheme.colors.primary },
  monthCellLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  monthCellLabelActive: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  monthCellLabelCurrent: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  monthCellPill: {
    minWidth: 20,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  monthCellPillActive: { backgroundColor: mobileTheme.colors.primarySoft },
  monthCellPillCurrent: { backgroundColor: mobileTheme.colors.primary },
  monthCellCount: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, fontVariant: ["tabular-nums"] },
  monthCellCountActive: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  monthCellCountCurrent: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.72 },
}));

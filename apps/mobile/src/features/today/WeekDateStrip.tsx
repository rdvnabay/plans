import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { PanResponder, Pressable, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, getDayPlanProgress, getWeekDateKeys } from "@personalhub/shared";
import { useDayPlans } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

const WEEKDAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;
const SWIPE_THRESHOLD = 36;

export type WeekDateStripProps = {
  selectedDateKey: string;
  todayKey: string;
  calendarOpen: boolean;
  onSelectDate: (dateKey: string) => void;
  onToggleCalendar: () => void;
};

/**
 * Üst kısımda 7 günlük (Pzt–Paz) kaydırılabilir tarih şeridi:
 * Seçili haftanın planlarını taze tutar, diğer günlerden tek dokunuşla Bugün'e döndürür ve aylık takvimi açar.
 */
export function WeekDateStrip({
  selectedDateKey,
  todayKey,
  calendarOpen,
  onSelectDate,
  onToggleCalendar,
}: WeekDateStripProps) {
  const weekKeys = useMemo(() => getWeekDateKeys(selectedDateKey), [selectedDateKey]);
  const plans = useDayPlans(weekKeys);
  const selectedDate = fromDateKey(selectedDateKey);
  const monthLabel = selectedDate.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  const isSelectedToday = selectedDateKey === todayKey;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 18 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
        onPanResponderRelease: (_event, gesture) => {
          if (Math.abs(gesture.dx) < SWIPE_THRESHOLD) return;
          const delta = gesture.dx < 0 ? 7 : -7;
          onSelectDate(addDaysToKey(selectedDateKey, delta));
        },
      }),
    [onSelectDate, selectedDateKey]
  );

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <View style={styles.topRow}>
        <Text style={styles.monthLabel}>{monthLabel}</Text>

        <View style={styles.controls}>
          {!isSelectedToday ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bugüne dön"
              hitSlop={8}
              onPress={() => onSelectDate(todayKey)}
              style={({ pressed }) => [styles.todayPill, pressed && styles.pressed]}
            >
              <Text style={styles.todayPillText}>Bugün</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={calendarOpen ? "Aylık takvimi kapat" : "Aylık takvimi aç"}
            accessibilityState={{ expanded: calendarOpen }}
            hitSlop={10}
            onPress={onToggleCalendar}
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
            accessibilityLabel="Önceki hafta"
            hitSlop={10}
            onPress={() => onSelectDate(addDaysToKey(selectedDateKey, -7))}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sonraki hafta"
            hitSlop={10}
            onPress={() => onSelectDate(addDaysToKey(selectedDateKey, 7))}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.daysRow}>
        {weekKeys.map((dateKey, index) => {
          const isSelected = dateKey === selectedDateKey;
          const isToday = dateKey === todayKey;
          const dayNum = fromDateKey(dateKey).getDate();
          const progress = getDayPlanProgress(plans[dateKey] ?? { activities: [] });
          const allDone = progress.total > 0 && progress.completed === progress.total;
          const hasPlans = progress.total > 0;

          return (
            <Pressable
              key={dateKey}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${fromDateKey(dateKey).toLocaleDateString("tr-TR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}${isToday ? ", Bugün" : ""}${hasPlans ? `, ${progress.completed}/${progress.total} plan` : ""}`}
              onPress={() => onSelectDate(dateKey)}
              style={({ pressed }) => [
                styles.dayCell,
                isToday && !isSelected && styles.dayCellToday,
                isSelected && styles.dayCellSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.weekdayText, isSelected && styles.textSelected]}>{WEEKDAY_SHORT[index]}</Text>
              <Text
                style={[
                  styles.dayNumText,
                  isToday && !isSelected && styles.dayNumToday,
                  isSelected && styles.textSelected,
                ]}
              >
                {dayNum}
              </Text>
              <View
                style={[
                  styles.dot,
                  hasPlans && (isSelected ? styles.dotOnSelected : allDone ? styles.dotDone : styles.dotPlanned),
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  monthLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    textTransform: "capitalize",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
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
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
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
  daysRow: {
    flexDirection: "row",
    gap: 4,
  },
  dayCell: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min + 6,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dayCellToday: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  weekdayText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  dayNumText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dayNumToday: {
    color: mobileTheme.colors.primaryDeep,
  },
  textSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: "transparent",
  },
  dotPlanned: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dotDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  dotOnSelected: {
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.72,
  },
}));

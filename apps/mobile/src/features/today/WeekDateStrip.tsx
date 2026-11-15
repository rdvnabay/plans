import { useCallback, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, getWeekDateKeys } from "@personalhub/shared";
import { useDayPlans } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";
import { MonthCalendarDrawer } from "./MonthCalendarDrawer";
import { WeekStripPager } from "./WeekStripPager";

export type WeekDateStripProps = {
  selectedDateKey: string;
  todayKey: string;
  calendarOpen: boolean;
  onSelectDate: (dateKey: string) => void;
  onToggleCalendar: () => void;
  /** Birleşik planlayıcı kartının üst başlığı olarak gömülü çalıştığında dış çerçeveyi kaldırır. */
  embedded?: boolean;
};

/**
 * Üst kısımda 7 günlük (Pzt–Paz) kaydırılabilir tarih şeridi ve açılır aylık takvim başlığı:
 * Haftalık şerit ile aylık takvim ızgarasını tek bir üst başlık altında birleştirir.
 */
export function WeekDateStrip({
  selectedDateKey,
  todayKey,
  calendarOpen,
  onSelectDate,
  onToggleCalendar,
  embedded = false,
}: WeekDateStripProps) {
  const [weekBrowse, setWeekBrowse] = useState<{ anchorSelectedKey: string; weekAnchorKey: string } | null>(null);
  const [browseCursor, setBrowseCursor] = useState<{ anchorKey: string; year: number; month: number } | null>(null);
  const [pickingMonth, setPickingMonth] = useState(false);

  const activeWeekAnchorKey =
    weekBrowse?.anchorSelectedKey === selectedDateKey ? weekBrowse.weekAnchorKey : selectedDateKey;

  const weekKeys = useMemo(() => getWeekDateKeys(activeWeekAnchorKey), [activeWeekAnchorKey]);
  const prevWeekKeys = useMemo(() => getWeekDateKeys(addDaysToKey(activeWeekAnchorKey, -7)), [activeWeekAnchorKey]);
  const nextWeekKeys = useMemo(() => getWeekDateKeys(addDaysToKey(activeWeekAnchorKey, 7)), [activeWeekAnchorKey]);
  const adjacentWeekKeys = useMemo(() => [...prevWeekKeys, ...nextWeekKeys], [prevWeekKeys, nextWeekKeys]);

  const currentPlans = useDayPlans(weekKeys);
  const adjacentPlans = useDayPlans(adjacentWeekKeys, { localOnly: true });
  const plans = useMemo(() => ({ ...adjacentPlans, ...currentPlans }), [adjacentPlans, currentPlans]);

  const visibleWeekDate = weekKeys.includes(selectedDateKey)
    ? fromDateKey(selectedDateKey)
    : fromDateKey(activeWeekAnchorKey);
  const visibleYear = visibleWeekDate.getFullYear();
  const visibleMonth = visibleWeekDate.getMonth();

  const isBrowsingMonth = browseCursor?.anchorKey === selectedDateKey;
  const activeYear = isBrowsingMonth ? browseCursor.year : visibleYear;
  const activeMonth = isBrowsingMonth ? browseCursor.month : visibleMonth;

  const setCursor = (
    updater:
      { year: number; month: number } | ((current: { year: number; month: number }) => { year: number; month: number })
  ) => {
    const next = typeof updater === "function" ? updater({ year: activeYear, month: activeMonth }) : updater;
    setBrowseCursor({ anchorKey: selectedDateKey, year: next.year, month: next.month });
  };

  const monthLabel = (calendarOpen ? new Date(activeYear, activeMonth, 1, 12) : visibleWeekDate).toLocaleDateString(
    "tr-TR",
    {
      month: "long",
      year: "numeric",
    }
  );
  const isTodayInVisibleWeek = weekKeys.includes(todayKey);
  const showTodayPill = selectedDateKey !== todayKey || (!calendarOpen && !isTodayInVisibleWeek);

  const shiftWeek = useCallback(
    (deltaDays: -7 | 7) => {
      setWeekBrowse({
        anchorSelectedKey: selectedDateKey,
        weekAnchorKey: addDaysToKey(activeWeekAnchorKey, deltaDays),
      });
    },
    [activeWeekAnchorKey, selectedDateKey]
  );

  const handleSelectDay = useCallback(
    (dateKey: string) => {
      setWeekBrowse({ anchorSelectedKey: dateKey, weekAnchorKey: dateKey });
      onSelectDate(dateKey);
    },
    [onSelectDate]
  );

  const shiftMonth = (delta: number) => {
    const next = new Date(activeYear, activeMonth + delta, 1, 12);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const handleToggleCalendar = () => {
    if (calendarOpen) {
      setPickingMonth(false);
    } else {
      setBrowseCursor({ anchorKey: selectedDateKey, year: visibleYear, month: visibleMonth });
      setPickingMonth(false);
    }
    onToggleCalendar();
  };

  const handleTitlePress = () => {
    if (!calendarOpen) {
      handleToggleCalendar();
      return;
    }
    setPickingMonth(value => !value);
  };

  const handleJumpToToday = () => {
    const todayDate = fromDateKey(todayKey);
    setBrowseCursor({ anchorKey: todayKey, year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setWeekBrowse({ anchorSelectedKey: todayKey, weekAnchorKey: todayKey });
    setPickingMonth(false);
    onSelectDate(todayKey);
    if (calendarOpen) {
      onToggleCalendar();
    }
  };

  const handleStepBack = () => {
    if (!calendarOpen) {
      shiftWeek(-7);
      return;
    }
    if (pickingMonth) {
      setCursor(current => ({ ...current, year: current.year - 1 }));
      return;
    }
    shiftMonth(-1);
  };

  const handleStepForward = () => {
    if (!calendarOpen) {
      shiftWeek(7);
      return;
    }
    if (pickingMonth) {
      setCursor(current => ({ ...current, year: current.year + 1 }));
      return;
    }
    shiftMonth(1);
  };

  return (
    <View style={[styles.container, embedded && styles.containerEmbedded]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            !calendarOpen ? "Aylık takvimi aç" : pickingMonth ? "Gün görünümüne dön" : "Ay ve yıl seç"
          }
          hitSlop={8}
          onPress={handleTitlePress}
          style={({ pressed }) => [styles.monthTitleBtn, pressed && styles.pressed]}
        >
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <Ionicons
            name={calendarOpen && pickingMonth ? "chevron-up" : "chevron-down"}
            size={16}
            color={mobileTheme.colors.primary}
          />
        </Pressable>

        <View style={styles.controls}>
          {showTodayPill ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bugüne dön"
              hitSlop={8}
              onPress={handleJumpToToday}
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
            accessibilityLabel={!calendarOpen ? "Önceki hafta" : pickingMonth ? "Önceki yıl" : "Önceki ay"}
            hitSlop={10}
            onPress={handleStepBack}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={!calendarOpen ? "Sonraki hafta" : pickingMonth ? "Sonraki yıl" : "Sonraki ay"}
            hitSlop={10}
            onPress={handleStepForward}
            style={({ pressed }) => [styles.arrowBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {calendarOpen ? (
        <MonthCalendarDrawer
          embedded
          selectedDateKey={selectedDateKey}
          todayKey={todayKey}
          activeYear={activeYear}
          activeMonth={activeMonth}
          pickingMonth={pickingMonth}
          onSelectMonth={monthIndex => {
            setCursor(current => ({ ...current, month: monthIndex }));
            setPickingMonth(false);
          }}
          onSelectDate={handleSelectDay}
          onClose={() => {
            setPickingMonth(false);
            onToggleCalendar();
          }}
        />
      ) : (
        <WeekStripPager
          activeWeekAnchorKey={activeWeekAnchorKey}
          prevWeekKeys={prevWeekKeys}
          weekKeys={weekKeys}
          nextWeekKeys={nextWeekKeys}
          selectedDateKey={selectedDateKey}
          todayKey={todayKey}
          plans={plans}
          onSelectDate={handleSelectDay}
          onShiftWeek={shiftWeek}
        />
      )}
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
  containerEmbedded: {
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.background,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  monthTitleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingRight: 8,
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
    ...mobileTheme.type.captionStrong,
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
  pressed: {
    opacity: 0.72,
  },
}));

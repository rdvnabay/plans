import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { addDaysToKey, fromDateKey, logicalDayKey, type PlanBlock } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useDayPlans } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

type CalendarMonthViewCardProps = {
  selectedDateKey: string;
  onSelectDate: (dateKey: string) => void;
};

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const MONTH_NAMES = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

type DotType = "primary" | "success" | "accent" | "warning";

type ViewMonth = {
  year: number;
  month: number;
};

type CalendarDayCell = {
  dayNumber: number;
  dateKey: string;
  isCurrentMonth: boolean;
};

function shiftViewMonth(current: ViewMonth, offset: number): ViewMonth {
  const shifted = new Date(current.year, current.month + offset, 1, 12);
  return {
    year: shifted.getFullYear(),
    month: shifted.getMonth(),
  };
}

function getDotType(block: PlanBlock): DotType {
  const mod = block.link?.module;
  const cat = (block.category || "").toLowerCase();
  if (mod === "exams" || cat.includes("sınav") || cat.includes("ders")) return "primary";
  if (mod === "sports" || cat.includes("spor") || cat.includes("fitness")) return "success";
  if (mod === "library" || cat.includes("kitap") || cat.includes("okuma")) return "accent";
  return "warning";
}

export function CalendarMonthViewCard({ selectedDateKey, onSelectDate }: CalendarMonthViewCardProps) {
  const todayKey = useMemo(() => logicalDayKey(new Date()), []);
  const tomorrowKey = useMemo(() => addDaysToKey(todayKey, 1), [todayKey]);

  const [prevDateKey, setPrevDateKey] = useState(selectedDateKey);
  const [viewMonth, setViewMonth] = useState<ViewMonth>(() => {
    const initialDate = fromDateKey(selectedDateKey);
    return {
      year: initialDate.getFullYear(),
      month: initialDate.getMonth(),
    };
  });

  if (prevDateKey !== selectedDateKey) {
    setPrevDateKey(selectedDateKey);
    const selectedDate = fromDateKey(selectedDateKey);
    const nextYear = selectedDate.getFullYear();
    const nextMonth = selectedDate.getMonth();
    if (viewMonth.year !== nextYear || viewMonth.month !== nextMonth) {
      setViewMonth({ year: nextYear, month: nextMonth });
    }
  }

  const { year: currentYear, month: currentMonth } = viewMonth;

  const handlePrev = () => {
    setViewMonth(prev => shiftViewMonth(prev, -1));
  };

  const handleNext = () => {
    setViewMonth(prev => shiftViewMonth(prev, 1));
  };

  const isViewingTomorrow = useMemo(() => {
    const tomorrow = fromDateKey(tomorrowKey);
    return (
      selectedDateKey === tomorrowKey && currentMonth === tomorrow.getMonth() && currentYear === tomorrow.getFullYear()
    );
  }, [selectedDateKey, tomorrowKey, currentMonth, currentYear]);

  const handleJumpToTomorrow = () => {
    const tomorrow = fromDateKey(tomorrowKey);
    setViewMonth({
      year: tomorrow.getFullYear(),
      month: tomorrow.getMonth(),
    });
    onSelectDate(tomorrowKey);
  };

  // Ay görünümü için hücreler
  const { monthCells, monthDateKeys } = useMemo(() => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);

    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const totalCells = Math.ceil((startDayOfWeek + daysInMonth) / 7) * 7;
    const monthStr = String(currentMonth + 1).padStart(2, "0");
    const cells: (CalendarDayCell | null)[] = [];
    const dateKeys: string[] = [];

    for (let i = 0; i < totalCells; i += 1) {
      const dayNumber = i - startDayOfWeek + 1;
      if (dayNumber > 0 && dayNumber <= daysInMonth) {
        const dayStr = String(dayNumber).padStart(2, "0");
        const dateKey = `${currentYear}-${monthStr}-${dayStr}`;
        cells.push({ dayNumber, dateKey, isCurrentMonth: true });
        dateKeys.push(dateKey);
      } else {
        cells.push(null);
      }
    }

    return { monthCells: cells, monthDateKeys: dateKeys };
  }, [currentYear, currentMonth]);

  const activePlans = useDayPlans(monthDateKeys);

  return (
    <Card style={styles.card}>
      {/* Ay / Yıl Başlığı & Navigasyon */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[currentMonth]} {currentYear}
          </Text>
        </View>

        <View style={styles.navButtons}>
          {/* Yarın Butonu */}
          <Pressable
            hitSlop={8}
            onPress={handleJumpToTomorrow}
            style={({ pressed }) => [
              styles.todayBtn,
              !isViewingTomorrow && styles.todayBtnActive,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Yarının tarihine git"
          >
            <Ionicons
              name="calendar-outline"
              size={13}
              color={isViewingTomorrow ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
            />
            <Text style={[styles.todayBtnText, !isViewingTomorrow && styles.todayBtnTextActive]}>Yarın</Text>
          </Pressable>

          {/* Önceki / Sonraki Okları */}
          <Pressable
            hitSlop={8}
            onPress={handlePrev}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Önceki ay"
          >
            <Ionicons name="chevron-back" size={18} color={mobileTheme.colors.text} />
          </Pressable>
          <Pressable
            hitSlop={8}
            onPress={handleNext}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Sonraki ay"
          >
            <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Hafta Günleri Başlıkları */}
      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map(day => (
          <Text key={day} style={styles.weekdayText}>
            {day}
          </Text>
        ))}
      </View>

      {/* Gün Izgarası - Tam 7 eşit sütun */}
      <View style={styles.grid}>
        {monthCells.map((cell, index) => {
          if (!cell) {
            return <View key={`empty-${index}`} style={styles.emptyCell} />;
          }

          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;
          const activities = activePlans[cell.dateKey]?.activities ?? [];

          // Aktivite noktalarını türet (en fazla 3 adet)
          const dots: DotType[] = [];
          for (const act of activities) {
            const dt = getDotType(act);
            if (!dots.includes(dt)) dots.push(dt);
            if (dots.length >= 3) break;
          }

          return (
            <View key={cell.dateKey} style={styles.cellWrapper}>
              <Pressable
                onPress={() => onSelectDate(cell.dateKey)}
                style={[
                  styles.dayCell,
                  isSelected && styles.dayCellSelected,
                  isToday && !isSelected && styles.dayCellToday,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${cell.dayNumber} ${MONTH_NAMES[currentMonth]}`}
              >
                <Text
                  style={[
                    styles.dayText,
                    !cell.isCurrentMonth && styles.dayTextOtherMonth,
                    isSelected && styles.dayTextSelected,
                    isToday && !isSelected && styles.dayTextToday,
                  ]}
                >
                  {cell.dayNumber}
                </Text>

                {/* Aktivite Noktaları */}
                <View style={styles.dotsRow}>
                  {dots.slice(0, 3).map((dotType, dotIdx) => {
                    const dotColor =
                      dotType === "primary"
                        ? mobileTheme.colors.primary
                        : dotType === "success"
                          ? mobileTheme.colors.success
                          : dotType === "accent"
                            ? mobileTheme.colors.accent
                            : mobileTheme.colors.warning;

                    return (
                      <View
                        key={`dot-${dotIdx}`}
                        style={[styles.dot, { backgroundColor: isSelected ? mobileTheme.colors.onPrimary : dotColor }]}
                      />
                    );
                  })}
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  monthTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  navButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  todayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  todayBtnActive: {
    borderColor: mobileTheme.colors.primary,
  },
  todayBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  todayBtnTextActive: {
    color: mobileTheme.colors.primary,
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  pressed: {
    opacity: 0.65,
  },
  weekdaysRow: {
    flexDirection: "row",
    paddingVertical: 4,
  },
  weekdayText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
    width: "14.2857%",
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 2,
  },
  cellWrapper: {
    width: "14.2857%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  emptyCell: {
    width: "14.2857%",
    height: 38,
  },
  dayCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    backgroundColor: "transparent",
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dayText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  dayTextOtherMonth: {
    color: mobileTheme.colors.textMuted,
    opacity: 0.4,
  },
  dayTextToday: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  dayTextSelected: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 2,
    height: 3,
    alignItems: "center",
    marginTop: 1,
  },
  dot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
}));

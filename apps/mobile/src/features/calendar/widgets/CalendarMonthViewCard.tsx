import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { fromDateKey, logicalDayKey, type PlanBlock } from "@personalhub/shared";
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

  const handlePrevMonth = () => {
    setViewMonth(prev => shiftViewMonth(prev, -1));
  };

  const handleNextMonth = () => {
    setViewMonth(prev => shiftViewMonth(prev, 1));
  };

  const isViewingToday = useMemo(() => {
    const today = new Date();
    return (
      selectedDateKey === todayKey &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    );
  }, [selectedDateKey, todayKey, currentMonth, currentYear]);

  const handleJumpToToday = () => {
    const today = new Date();
    setViewMonth({
      year: today.getFullYear(),
      month: today.getMonth(),
    });
    onSelectDate(todayKey);
  };

  const { daysArray, monthDateKeys } = useMemo(() => {
    // Ayın günlerini hesapla (Pazartesi başlangıçlı)
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);

    // Pazartesi = 0, Pazar = 6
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

    return { daysArray: cells, monthDateKeys: dateKeys };
  }, [currentYear, currentMonth]);

  const monthPlans = useDayPlans(monthDateKeys);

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
          <Pressable
            hitSlop={8}
            onPress={handleJumpToToday}
            style={({ pressed }) => [
              styles.todayBtn,
              !isViewingToday && styles.todayBtnActive,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Bugünün tarihine git"
          >
            <Ionicons
              name="today-outline"
              size={14}
              color={isViewingToday ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
            />
            <Text style={[styles.todayBtnText, !isViewingToday && styles.todayBtnTextActive]}>
              Bugün
            </Text>
          </Pressable>

          <Pressable
            hitSlop={8}
            onPress={handlePrevMonth}
            style={({ pressed }) => [styles.navBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Önceki ay"
          >
            <Ionicons name="chevron-back" size={18} color={mobileTheme.colors.text} />
          </Pressable>
          <Pressable
            hitSlop={8}
            onPress={handleNextMonth}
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

      {/* Gün Izgarası (7 sütun) */}
      <View style={styles.grid}>
        {daysArray.map((cell, index) => {
          if (!cell) {
            return <View key={`empty-${index}`} style={styles.emptyCell} />;
          }

          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;
          const activities = monthPlans[cell.dateKey]?.activities ?? [];

          // Aktivite noktalarını türet (en fazla 3 adet)
          const dots: DotType[] = [];
          for (const act of activities) {
            const dt = getDotType(act);
            if (!dots.includes(dt)) dots.push(dt);
            if (dots.length >= 3) break;
          }

          return (
            <Pressable
              key={cell.dateKey}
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
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flex: 1,
  },
  monthTitle: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.text,
  },
  navButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  todayBtn: {
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  todayBtnActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  todayBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  todayBtnTextActive: {
    color: mobileTheme.colors.primary,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  weekdaysRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  weekdayText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
    width: 38,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    rowGap: 4,
  },
  emptyCell: {
    width: 38,
    height: 44,
  },
  dayCell: {
    width: 38,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    gap: 2,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dayText: {
    ...mobileTheme.type.body,
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  dayTextToday: {
    color: mobileTheme.colors.primary,
    fontWeight: "800",
  },
  dayTextSelected: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "800",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    height: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
}));

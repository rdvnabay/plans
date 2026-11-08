import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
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

type DotType = "primary" | "success" | "accent";

// Günlük aktivite yoğunluğu simülasyonu
const MOCK_ACTIVITY_DOTS: Record<string, DotType[]> = {
  "2026-11-02": ["primary", "success"],
  "2026-11-04": ["primary", "accent"],
  "2026-11-06": ["success", "accent"],
  "2026-11-08": ["primary", "success", "accent"],
  "2026-11-10": ["primary"],
  "2026-11-12": ["success"],
  "2026-11-15": ["accent", "primary"],
  "2026-11-18": ["primary", "success"],
  "2026-11-21": ["accent"],
  "2026-11-25": ["primary", "success"],
  "2026-11-28": ["primary"],
};

export function CalendarMonthViewCard({ selectedDateKey, onSelectDate }: CalendarMonthViewCardProps) {
  // Seçili tarihten yıl ve ayı al
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(10); // 0-indexed: 10 = Kasım

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Ayın günlerini hesapla (Pazartesi başlangıçlı)
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Pazartesi = 0, Pazar = 6
  let startDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6;

  const totalCells = Math.ceil((startDayOfWeek + daysInMonth) / 7) * 7;
  const daysArray = Array.from({ length: totalCells }, (_, i) => {
    const dayNumber = i - startDayOfWeek + 1;
    if (dayNumber > 0 && dayNumber <= daysInMonth) {
      const monthStr = String(currentMonth + 1).padStart(2, "0");
      const dayStr = String(dayNumber).padStart(2, "0");
      const dateKey = `${currentYear}-${monthStr}-${dayStr}`;
      return { dayNumber, dateKey, isCurrentMonth: true };
    }
    return null;
  });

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
          const isToday = cell.dateKey === "2026-11-08"; // Mevcut sistem saati
          const dots = MOCK_ACTIVITY_DOTS[cell.dateKey] ?? [];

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
                        : mobileTheme.colors.accent;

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
  navBtn: {
    width: 34,
    height: 34,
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

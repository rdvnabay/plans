import { Pressable, Text, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const dateKey = (year: number, monthIndex: number, day: number) =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export function monthDateKey(date: Date) {
  return dateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function shiftMonth(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1, 12);
}

type MonthlyCalendarProps = {
  month: Date;
  values: Record<string, number>;
  selectedDate: string;
  onSelect: (date: string) => void;
  onMonthChange: (month: Date) => void;
  /** Ekran okuyucu için değer birimi (ör. "dakika", "sayfa"). */
  valueLabel?: string;
};

/** Aylık takvim: kayıt olan günler noktalı; gün seçilince altındaki liste güncellenir. */
export function MonthlyCalendar({
  month,
  values,
  selectedDate,
  onSelect,
  onMonthChange,
  valueLabel = "kayıt",
}: MonthlyCalendarProps) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = monthDateKey(new Date());

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <IconButton
          icon="chevron-back"
          label="Önceki ay"
          variant="plain"
          onPress={() => onMonthChange(shiftMonth(month, -1))}
        />
        <Text style={styles.month}>{month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}</Text>
        <IconButton
          icon="chevron-forward"
          label="Sonraki ay"
          variant="plain"
          onPress={() => onMonthChange(shiftMonth(month, 1))}
        />
      </View>
      <View style={styles.grid}>
        {weekdays.map(day => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
        {Array.from({ length: firstOffset }, (_, index) => (
          <View key={`blank-${index}`} style={styles.dayCell} />
        ))}
        {Array.from({ length: dayCount }, (_, index) => {
          const day = index + 1;
          const key = dateKey(year, monthIndex, day);
          const value = values[key] ?? 0;
          const selected = key === selectedDate;
          const isToday = key === todayKey;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${day} ${month.toLocaleDateString("tr-TR", { month: "long" })}${isToday ? ", bugün" : ""}, ${value > 0 ? `${value} ${valueLabel}` : "kayıt yok"}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(key)}
              style={[styles.dayCell, isToday && !selected && styles.today, selected && styles.selectedDay]}
            >
              <Text style={[styles.dayNumber, value > 0 && styles.activeText, selected && styles.selectedText]}>
                {day}
              </Text>
              <View style={[styles.dot, value > 0 && styles.dotVisible, selected && value > 0 && styles.selectedDot]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: mobileTheme.spacing.xs,
    padding: mobileTheme.spacing.sm,
    paddingBottom: 12,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  month: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: {
    width: "14.2857%",
    paddingVertical: 6,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  dayCell: {
    width: "14.2857%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
  },
  today: { borderWidth: 1.5, borderColor: mobileTheme.colors.primary },
  selectedDay: { backgroundColor: mobileTheme.colors.primaryDeep },
  dayNumber: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  activeText: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  selectedText: { color: mobileTheme.colors.onPrimary },
  dot: { width: 5, height: 5, borderRadius: mobileTheme.radius.full, backgroundColor: "transparent" },
  dotVisible: { backgroundColor: mobileTheme.colors.primary },
  selectedDot: { backgroundColor: mobileTheme.colors.onPrimary },
}));

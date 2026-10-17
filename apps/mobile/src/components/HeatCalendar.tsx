import { StyleSheet, Text, View, Pressable } from "react-native";
import { monthDateKey, shiftMonth } from "@/components/MonthlyCalendar";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme } from "@/theme";

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
/** Seviye → birincil rengin yoğunluğu; 3. seviyede metin beyaza döner (kontrast ≥4.5). */
const levelOpacity = [0, 0.16, 0.42, 1] as const;

const dateKey = (year: number, monthIndex: number, day: number) =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

type HeatCalendarProps = {
  month: Date;
  /** Gün anahtarı → 0–3 yoğunluk. */
  levels: Record<string, 0 | 1 | 2 | 3>;
  /** Ek işaret (ör. deneme günü). */
  marked?: ReadonlySet<string>;
  markLabel?: string;
  selectedDate: string;
  onSelect: (date: string) => void;
  onMonthChange: (month: Date) => void;
  /** Ekran okuyucu için günün özeti (ör. "40 soru, 50 dk"). */
  describeDay: (date: string) => string;
};

/**
 * Isı haritalı aylık takvim: renk koyulaştıkça o gün daha çok çalışılmış demektir.
 * Seçili gün çerçeveli; işaretli günlerde (deneme) köşede nokta vardır. Anlam yalnız renkte kalmaz:
 * her gün ekran okuyucuya özetiyle okunur ve altta açıklama bulunur.
 */
export function HeatCalendar({ month, levels, marked, markLabel = "Deneme", selectedDate, onSelect, onMonthChange, describeDay }: HeatCalendarProps) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = monthDateKey(new Date());
  const isCurrentMonth = todayKey.startsWith(dateKey(year, monthIndex, 1).slice(0, 7));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" label="Önceki ay" variant="plain" onPress={() => onMonthChange(shiftMonth(month, -1))} />
        <Text style={styles.month}>{month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}</Text>
        <IconButton
          icon="chevron-forward"
          label="Sonraki ay"
          variant="plain"
          disabled={isCurrentMonth}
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
          <View key={`blank-${index}`} style={styles.cell} />
        ))}
        {Array.from({ length: dayCount }, (_, index) => {
          const day = index + 1;
          const key = dateKey(year, monthIndex, day);
          const level = levels[key] ?? 0;
          const selected = key === selectedDate;
          const isToday = key === todayKey;
          const isFuture = key > todayKey;
          const hasMark = marked?.has(key) ?? false;
          return (
            <View key={key} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${day} ${month.toLocaleDateString("tr-TR", { month: "long" })}${isToday ? ", bugün" : ""}: ${describeDay(key)}${hasMark ? `, ${markLabel.toLocaleLowerCase("tr-TR")} var` : ""}`}
                accessibilityState={{ selected, disabled: isFuture }}
                disabled={isFuture}
                hitSlop={3}
                onPress={() => onSelect(key)}
                style={[styles.day, selected && styles.selectedDay]}
              >
                <View style={[styles.fill, { opacity: levelOpacity[level] }]} />
                <Text
                  style={[
                    styles.dayNumber,
                    level > 0 && styles.activeNumber,
                    level === 3 && styles.strongNumber,
                    isToday && styles.today,
                    isFuture && styles.future,
                  ]}
                >
                  {day}
                </Text>
                {hasMark ? <View style={[styles.mark, level === 3 && styles.markOnStrong]} /> : null}
              </Pressable>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <Text style={styles.legendText}>Az</Text>
        {levelOpacity.map((opacity, index) => (
          <View key={index} style={styles.legendSwatch}>
            <View style={[styles.fill, { opacity }]} />
          </View>
        ))}
        <Text style={styles.legendText}>Çok</Text>
        {marked ? (
          <View style={styles.legendMark}>
            <View style={styles.markStatic} />
            <Text style={styles.legendText}>{markLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 4,
    padding: 8,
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
  cell: { width: "14.2857%", aspectRatio: 1, padding: 3 },
  day: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  selectedDay: { borderColor: mobileTheme.colors.primaryDeep },
  fill: { ...StyleSheet.absoluteFill, backgroundColor: mobileTheme.colors.primary },
  dayNumber: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  activeNumber: { color: mobileTheme.colors.text, fontWeight: "700" },
  strongNumber: { color: mobileTheme.colors.onPrimary },
  today: { textDecorationLine: "underline" },
  future: { color: mobileTheme.colors.textMuted, opacity: 0.6 },
  mark: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  markOnStrong: { backgroundColor: mobileTheme.colors.onPrimary },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8, paddingTop: 4 },
  legendText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  legendSwatch: {
    width: 16,
    height: 16,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  legendMark: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: "auto" },
  markStatic: { width: 7, height: 7, borderRadius: 4, backgroundColor: mobileTheme.colors.primaryDeep },
});

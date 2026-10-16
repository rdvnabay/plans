import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { mobileTheme } from "@/theme";

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const dateKey = (year: number, monthIndex: number, day: number) => `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
export function monthDateKey(date: Date) { return dateKey(date.getFullYear(), date.getMonth(), date.getDate()); }
export function shiftMonth(date: Date, offset: number) { return new Date(date.getFullYear(), date.getMonth() + offset, 1, 12); }
export function MonthlyCalendar({ month, values, selectedDate, onSelect, onMonthChange, valueLabel = "aktivite" }: {
  month: Date;
  values: Record<string, number>;
  selectedDate: string;
  onSelect: (date: string) => void;
  onMonthChange: (month: Date) => void;
  valueLabel?: string;
}) {
  const year = month.getFullYear(); const monthIndex = month.getMonth();
  const firstOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  return <View style={styles.card}>
    <View style={styles.header}><Pressable accessibilityLabel="Önceki ay" onPress={() => onMonthChange(shiftMonth(month, -1))} style={styles.arrow}><Ionicons name="chevron-back" size={18} color={mobileTheme.colors.textSecondary} /></Pressable><Text style={styles.month}>{month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}</Text><Pressable accessibilityLabel="Sonraki ay" onPress={() => onMonthChange(shiftMonth(month, 1))} style={styles.arrow}><Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textSecondary} /></Pressable></View>
    <View style={styles.grid}>{weekdays.map(day => <Text key={day} style={styles.weekday}>{day}</Text>)}{Array.from({ length: firstOffset }, (_, i) => <View key={`blank-${i}`} style={styles.dayCell} />)}{Array.from({ length: dayCount }, (_, i) => { const day = i + 1; const key = dateKey(year, monthIndex, day); const value = values[key] ?? 0; const selected = key === selectedDate; return <Pressable key={key} accessibilityRole="button" accessibilityLabel={`${day}, ${value} ${valueLabel}`} accessibilityState={{ selected }} onPress={() => onSelect(key)} style={[styles.dayCell, selected && styles.selectedDay, value > 0 && !selected && styles.activeDay]}><Text style={[styles.dayNumber, selected && styles.selectedText, value > 0 && !selected && styles.activeText]}>{day}</Text>{value > 0 && <View style={[styles.dot, selected && styles.selectedDot]} />}</Pressable>; })}</View>
    <View style={styles.legend}><View style={styles.dot} /><Text style={styles.legendText}>Kayıt bulunan gün</Text><Text style={styles.valueHint}>Gösterge: {valueLabel}</Text></View>
  </View>;
}
const styles = StyleSheet.create({ card: { padding: 16, gap: 13, borderRadius: mobileTheme.radius.lg, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface, ...mobileTheme.shadow.card }, header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, arrow: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: mobileTheme.colors.surfaceRaised }, month: { color: mobileTheme.colors.text, textTransform: "capitalize", fontSize: 15, fontWeight: "800" }, grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start" }, weekday: { width: "14.2857%", height: 28, color: mobileTheme.colors.textMuted, fontSize: 11, textAlign: "center", textAlignVertical: "center" }, dayCell: { width: "14.2857%", aspectRatio: 1, alignItems: "center", justifyContent: "center", borderRadius: 13, marginVertical: 1 }, selectedDay: { backgroundColor: mobileTheme.colors.primary }, activeDay: { backgroundColor: mobileTheme.colors.surfaceRaised }, dayNumber: { color: mobileTheme.colors.textSecondary, fontSize: 12, fontVariant: ["tabular-nums"] }, selectedText: { color: mobileTheme.colors.onPrimary, fontWeight: "700" }, activeText: { color: mobileTheme.colors.text, fontWeight: "600" }, dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: mobileTheme.colors.primary, marginTop: 2 }, selectedDot: { backgroundColor: mobileTheme.colors.onPrimary }, legend: { flexDirection: "row", alignItems: "center", gap: 6 }, legendText: { color: mobileTheme.colors.textMuted, fontSize: 10 }, valueHint: { marginLeft: "auto", color: mobileTheme.colors.textMuted, fontSize: 9 } });

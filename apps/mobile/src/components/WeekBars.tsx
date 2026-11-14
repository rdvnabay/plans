import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export type WeekBarDay = {
  key: string;
  /** Kısa gün adı (Pzt, Sal…). */
  label: string;
  value: number;
  /** Hedef/tam sayılır mı (yeşil sütun + ✓). */
  reached?: boolean;
  isFuture?: boolean;
  /** Ekran okuyucu metni (ör. "Pazartesi: 5 vakitten 4'ü"). */
  accessibilityLabel: string;
};

type WeekBarsProps = {
  days: readonly WeekBarDay[];
  maximum: number;
  selected: string;
  onSelect: (key: string) => void;
  /** Sütun üstündeki değer metni; boşsa gösterilmez. */
  formatValue?: (value: number) => string;
};

/**
 * Haftalık sütunlar (Kitaplar ve Spor'daki desen): Pazartesi–Pazar, seçili gün çerçeveli,
 * tam/hedefe ulaşan gün yeşil ve ✓ işaretli. Gelecek günler soluk ve seçilemez.
 */
export function WeekBars({
  days,
  maximum,
  selected,
  onSelect,
  formatValue = value => (value ? String(value) : ""),
}: WeekBarsProps) {
  const scale = Math.max(1, maximum);
  return (
    <View style={styles.week}>
      {days.map(day => {
        const isSelected = day.key === selected;
        return (
          <Pressable
            key={day.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled: day.isFuture }}
            accessibilityLabel={day.accessibilityLabel}
            disabled={day.isFuture}
            onPress={() => onSelect(day.key)}
            style={[styles.day, day.isFuture && styles.future]}
          >
            <View style={styles.valueRow}>
              {day.reached ? <Ionicons name="checkmark" size={12} color={mobileTheme.colors.success} /> : null}
              <Text style={[styles.value, day.reached && styles.valueReached, isSelected && styles.selectedText]}>
                {formatValue(day.value)}
              </Text>
            </View>
            <View style={[styles.track, isSelected && styles.trackSelected]}>
              <View
                style={[
                  styles.fill,
                  day.reached && styles.fillReached,
                  { height: `${Math.min(100, (day.value / scale) * 100)}%` },
                ]}
              />
            </View>
            <Text style={[styles.label, isSelected && styles.selectedText]}>{day.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  week: { flexDirection: "row", gap: mobileTheme.spacing.sm },
  day: { flex: 1, alignItems: "center", gap: mobileTheme.spacing.xs },
  future: { opacity: 0.4 },
  valueRow: { minHeight: 16, flexDirection: "row", alignItems: "center", gap: 1 },
  value: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  valueReached: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.success, fontVariant: ["tabular-nums"] },
  track: {
    width: "100%",
    height: 64,
    justifyContent: "flex-end",
    overflow: "hidden",
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  trackSelected: { borderWidth: 2, borderColor: mobileTheme.colors.primaryDeep },
  fill: { width: "100%", backgroundColor: mobileTheme.colors.primary },
  fillReached: { backgroundColor: mobileTheme.colors.success },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  selectedText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
}));

import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type MiniBarChartProps = {
  items: { label: string; value: number }[];
  formatValue?: (value: number) => string;
};

/** Basit sütun grafik (en fazla 8 sütun). En yüksek değer üstte yazılı; her sütun ekran okuyucuya değeriyle okunur. */
export function MiniBarChart({ items, formatValue = value => `${value}` }: MiniBarChartProps) {
  const visible = items.slice(-8);
  const maximum = Math.max(0, ...visible.map(item => item.value));
  if (visible.length === 0 || maximum === 0) {
    return <Text style={styles.empty}>Bu dönem için henüz veri yok.</Text>;
  }
  return (
    <View style={styles.container}>
      <Text style={styles.maxLabel}>En yüksek: {formatValue(maximum)}</Text>
      <View style={styles.chart}>
        {visible.map((item, index) => {
          const isPeak = item.value === maximum;
          return (
            <View
              key={`${item.label}-${index}`}
              style={styles.column}
              accessible
              accessibilityLabel={`${item.label}: ${formatValue(item.value)}`}
            >
              <View style={styles.track}>
                <View
                  style={[
                    styles.bar,
                    { height: `${Math.max(4, (item.value / maximum) * 100)}%` },
                    item.value === 0 && styles.barEmpty,
                    isPeak && styles.barPeak,
                  ]}
                />
              </View>
              <Text numberOfLines={1} style={styles.label}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: mobileTheme.spacing.sm },
  maxLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  column: { flex: 1, alignItems: "center", gap: 6 },
  track: { width: "100%", height: 96, justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: mobileTheme.radius.xxs, backgroundColor: mobileTheme.colors.primary },
  barEmpty: { backgroundColor: mobileTheme.colors.border },
  barPeak: { backgroundColor: mobileTheme.colors.primaryDeep },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  empty: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    paddingVertical: mobileTheme.spacing.md,
    textAlign: "center",
  },
}));

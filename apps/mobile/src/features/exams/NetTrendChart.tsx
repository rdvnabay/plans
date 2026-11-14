import { Text, View } from "react-native";
import { formatNet } from "@/features/exams/api";
import { mobileTheme, themedStyles } from "@/theme";

/** En yüksek sütunun yüksekliği (%); üstte net etiketine yer kalır. */
const BAR_SCALE = 82;

type NetTrendChartProps = {
  points: { label: string; net: number }[];
  /** Hedef net; grafikte yatay çizgiyle gösterilir. */
  target?: number | null;
};

/** Son denemelerin net sütunları: her sütunun üstünde neti yazar, son deneme vurgulu. */
export function NetTrendChart({ points, target }: NetTrendChartProps) {
  const visible = points.slice(-8);
  const maximum = Math.max(1, target ?? 0, ...visible.map(point => point.net));
  return (
    <View style={styles.container}>
      <View style={styles.chart}>
        {target ? (
          <View pointerEvents="none" style={[styles.targetLine, { bottom: `${(target / maximum) * BAR_SCALE}%` }]}>
            <Text style={styles.targetText}>Hedef {formatNet(target)}</Text>
          </View>
        ) : null}
        {visible.map((point, index) => {
          const isLast = index === visible.length - 1;
          return (
            <View
              key={`${point.label}-${index}`}
              style={styles.column}
              accessible
              accessibilityLabel={`${point.label}: ${formatNet(point.net)} net`}
            >
              <Text numberOfLines={1} style={[styles.value, isLast && styles.valueLast]}>
                {formatNet(Math.round(point.net * 10) / 10)}
              </Text>
              <View
                style={[
                  styles.bar,
                  { height: `${Math.max(3, (point.net / maximum) * BAR_SCALE)}%` },
                  isLast && styles.barLast,
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {visible.map((point, index) => (
          <Text key={`${point.label}-${index}`} numberOfLines={1} style={styles.label}>
            {point.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 6 },
  chart: { height: 140, flexDirection: "row", alignItems: "flex-end", gap: 6 },
  column: { flex: 1, height: "100%", alignItems: "center", justifyContent: "flex-end", gap: 4 },
  value: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  valueLast: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.text },
  bar: { width: "100%", borderRadius: 6, backgroundColor: mobileTheme.colors.accent },
  barLast: { backgroundColor: mobileTheme.colors.primary },
  targetLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderTopColor: mobileTheme.colors.primaryDeep,
  },
  targetText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
    alignSelf: "flex-end",
    marginTop: -18,
  },
  labels: { flexDirection: "row", gap: 6 },
  label: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));

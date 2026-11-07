import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DomainFocus = {
  id: string;
  name: string;
  hours: number;
  percentage: number;
  color: string;
};

const FOCUS_DATA: DomainFocus[] = [
  { id: "exam", name: "Sınav", hours: 14.0, percentage: 41, color: mobileTheme.colors.primary },
  { id: "lang", name: "Dil", hours: 7.5, percentage: 22, color: mobileTheme.colors.accent },
  { id: "library", name: "Kitap", hours: 5.0, percentage: 14, color: mobileTheme.colors.success },
  { id: "sports", name: "Spor", hours: 4.5, percentage: 13, color: mobileTheme.colors.textSecondary },
  { id: "islam", name: "İslami", hours: 3.5, percentage: 10, color: mobileTheme.colors.textMuted },
];

/**
 * Alan Bazlı Odaklanma Dağılımı:
 * Haftalık toplam odak süresinin alanlar arasındaki pasta/çubuk kırılımı.
 */
export function PanoFocusDomainDistributionCard({ totalHours = 34.5 }: { totalHours?: number }) {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Saat */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Odaklanma Dağılımı</Text>
            <Text style={styles.cardSubtitle}>Haftalık sürelerin alanlara oranı</Text>
          </View>
        </View>

        <View style={styles.hoursBadge}>
          <Text style={styles.hoursNum}>{totalHours}</Text>
          <Text style={styles.hoursUnit}>saat</Text>
        </View>
      </View>

      {/* Segmented Stacked Bar */}
      <View style={styles.segmentedBar}>
        {FOCUS_DATA.map(item => (
          <View
            key={item.id}
            style={[styles.barSegment, { width: `${item.percentage}%`, backgroundColor: item.color }]}
          />
        ))}
      </View>

      {/* Alan Detay Izgarası */}
      <View style={styles.grid}>
        {FOCUS_DATA.map(item => (
          <View key={item.id} style={styles.tile}>
            <View style={styles.tileHeader}>
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <Text style={styles.tileName} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
            <View style={styles.metrics}>
              <Text style={styles.hoursText}>{item.hours} sa</Text>
              <Text style={styles.percentText}>%{item.percentage}</Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  hoursBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  hoursNum: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
  },
  hoursUnit: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
  segmentedBar: {
    height: 10,
    borderRadius: 5,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  barSegment: {
    height: "100%",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tile: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
    padding: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tileName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hoursText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  percentText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textSecondary,
  },
}));

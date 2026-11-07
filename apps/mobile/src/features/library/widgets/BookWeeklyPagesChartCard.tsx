import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DayPageItem = {
  day: string;
  pages: number;
};

export function BookWeeklyPagesChartCard() {
  const weekData: DayPageItem[] = [
    { day: "Pt", pages: 30 },
    { day: "Sa", pages: 45 },
    { day: "Ça", pages: 20 },
    { day: "Pe", pages: 55 },
    { day: "Cu", pages: 35 },
    { day: "Ct", pages: 65 },
    { day: "Pz", pages: 40 },
  ];

  const totalPages = weekData.reduce((acc, curr) => acc + curr.pages, 0);
  const maxPages = Math.max(...weekData.map(d => d.pages));

  return (
    <Card style={styles.card}>
      {/* Başlık & Toplam */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Okuma Hacmi</Text>
            <Text style={styles.cardSubtitle}>Son 7 günün sayfa temposu</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalPages} Sayfa</Text>
        </View>
      </View>

      {/* Sütun Grafiği */}
      <View style={styles.chartContainer}>
        {weekData.map(item => {
          const heightPct = Math.round((item.pages / maxPages) * 100);
          const isHighest = item.pages === maxPages;
          return (
            <View key={item.day} style={styles.columnWrapper}>
              <Text style={styles.pageLabel}>{item.pages}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: isHighest ? mobileTheme.colors.primary : `${mobileTheme.colors.primary}80`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{item.day}</Text>
            </View>
          );
        })}
      </View>

      {/* Alt Bilgi */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="speedometer-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Günlük Ort: <Text style={styles.footerValue}>{Math.round(totalPages / 7)} sf</Text>
          </Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerItem}>
          <Ionicons name="trending-up-outline" size={14} color={mobileTheme.colors.textMuted} />
          <Text style={styles.footerText}>
            Zirve Gün: <Text style={styles.footerValue}>Cumartesi ({maxPages} sf)</Text>
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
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
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  totalText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 110,
    paddingTop: 10,
    paddingHorizontal: 6,
  },
  columnWrapper: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  pageLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  barTrack: {
    width: 14,
    height: 70,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: 7,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  footerValue: {
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
}));

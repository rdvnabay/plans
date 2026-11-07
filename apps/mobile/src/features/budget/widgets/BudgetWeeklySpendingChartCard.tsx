import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DailySpend = {
  day: string;
  amount: number;
};

const WEEKLY_DATA: DailySpend[] = [
  { day: "Pzt", amount: 420 },
  { day: "Sal", amount: 650 },
  { day: "Çar", amount: 310 },
  { day: "Per", amount: 540 },
  { day: "Cum", amount: 980 },
  { day: "Cmt", amount: 1450 },
  { day: "Paz", amount: 500 },
];

/**
 * Son 7 günün günlük harcama hacmi sütun grafiği ve trend kartı.
 */
export function BudgetWeeklySpendingChartCard() {
  const maxAmount = 1500;
  const totalAmount = WEEKLY_DATA.reduce((acc, curr) => acc + curr.amount, 0);
  const avgAmount = Math.round(totalAmount / WEEKLY_DATA.length);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Tutar */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Haftalık Harcama Hacmi</Text>
            <Text style={styles.cardSubtitle}>Günlük ortalama: {avgAmount.toLocaleString("tr-TR")} ₺</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalAmount.toLocaleString("tr-TR")} ₺</Text>
        </View>
      </View>

      {/* Sütun Grafiği */}
      <View style={styles.chartContainer}>
        {WEEKLY_DATA.map((item, index) => {
          const heightPercent = Math.min(Math.round((item.amount / maxAmount) * 100), 100);
          const isHighest = item.amount === 1450;
          return (
            <View key={item.day} style={styles.columnWrapper}>
              <Text style={styles.barValue}>{item.amount}₺</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: `${heightPercent}%` }, isHighest && styles.barFillHighest]} />
              </View>
              <Text style={[styles.dayLabel, index === 5 && styles.dayLabelActive]}>{item.day}</Text>
            </View>
          );
        })}
      </View>

      {/* Alt Trend Bilgisi */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Ionicons name="trending-up-outline" size={14} color={mobileTheme.colors.accent} />
          <Text style={styles.footerText}>
            Hafta sonu harcamaları ortalamanın <Text style={styles.footerBold}>%45 üzerinde</Text> seyretti.
          </Text>
        </View>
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
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  totalBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  totalText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 115,
    paddingTop: 10,
    paddingBottom: 4,
  },
  columnWrapper: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  barValue: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    width: 14,
    height: 68,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 7,
  },
  barFillHighest: {
    backgroundColor: mobileTheme.colors.accent,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  dayLabelActive: {
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  footerRow: {
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  footerBold: {
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
}));

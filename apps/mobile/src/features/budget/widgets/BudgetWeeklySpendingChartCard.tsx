import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { formatMoney } from "../api";
import { mobileTheme, themedStyles } from "@/theme";

type DailySpend = {
  day: string;
  amount: number;
};

type WeeklyChartProps = {
  data?: DailySpend[];
};

/**
 * Günlük harcama hacmi sütun grafiği ve trend kartı. Gerçek veriler yoksa boş durum gösterir.
 */
export function BudgetWeeklySpendingChartCard({ data = [] }: WeeklyChartProps) {
  const totalAmount = data.reduce((acc, curr) => acc + curr.amount, 0);
  const avgAmount = data.length > 0 ? Math.round(totalAmount / data.length) : 0;
  const maxAmount = Math.max(1, ...data.map(d => d.amount));

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Toplam Tutar */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="bar-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Harcama Dağılımı</Text>
            <Text style={styles.cardSubtitle}>
              {data.length > 0 ? `Ortalama: ${formatMoney(avgAmount)}` : "Harcama kayıtlarına göre hesaplanır"}
            </Text>
          </View>
        </View>

        {data.length > 0 && (
          <View style={styles.totalBadge}>
            <Text style={styles.totalText}>{formatMoney(totalAmount)}</Text>
          </View>
        )}
      </View>

      {/* Sütun Grafiği veya Boş Durum */}
      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bar-chart-outline" size={32} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyText}>Henüz analiz edilecek harcama verisi bulunmuyor.</Text>
        </View>
      ) : (
        <View style={styles.chartContainer}>
          {data.map((item, index) => {
            const barHeightPercent = Math.min(Math.round((item.amount / maxAmount) * 100), 100);
            return (
              <View key={`${item.day}-${index}`} style={styles.barColumn}>
                <Text style={styles.amountLabel}>{item.amount > 0 ? `${Math.round(item.amount)}` : ""}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { height: `${barHeightPercent}%` }]} />
                </View>
                <Text style={styles.dayLabel}>{item.day}</Text>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 16,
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
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    paddingTop: 16,
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  amountLabel: {
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
    minHeight: 12,
  },
  barTrack: {
    width: 14,
    height: 80,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 7,
    minHeight: 4,
  },
  dayLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 6,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
}));

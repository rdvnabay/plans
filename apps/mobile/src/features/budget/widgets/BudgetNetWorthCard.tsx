import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type NetWorthProps = {
  assets?: number;
  liabilities?: number;
  monthlyGrowthPercent?: number;
};

/**
 * Net varlık (net worth), aktif varlıklar ve yükümlülükler döküm kartı.
 */
export function BudgetNetWorthCard({
  assets = 245000,
  liabilities = 42000,
  monthlyGrowthPercent = 5.8,
}: NetWorthProps) {
  const netWorth = assets - liabilities;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Büyüme Oranı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="diamond-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Net Varlık</Text>
            <Text style={styles.cardSubtitle}>Varlık ve yükümlülük dengesi</Text>
          </View>
        </View>

        <View style={styles.growthBadge}>
          <Ionicons name="arrow-up" size={11} color={mobileTheme.colors.success} />
          <Text style={styles.growthText}>+%{monthlyGrowthPercent}</Text>
        </View>
      </View>

      {/* Net Varlık Ana Rakam */}
      <View style={styles.netWorthBox}>
        <Text style={styles.netWorthValue}>{netWorth.toLocaleString("tr-TR")} ₺</Text>
        <Text style={styles.netWorthSub}>Toplam finansal değerin</Text>
      </View>

      {/* Varlık & Borç Karşılaştırma Kutusu */}
      <View style={styles.breakdownRow}>
        <View style={styles.breakdownBox}>
          <View style={styles.boxTitleRow}>
            <View style={[styles.dot, { backgroundColor: mobileTheme.colors.success }]} />
            <Text style={styles.boxLabel}>Varlıklar</Text>
          </View>
          <Text style={styles.boxAmount}>{assets.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.boxSub}>Mevduat, Altın, Fon</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.breakdownBox}>
          <View style={styles.boxTitleRow}>
            <View style={[styles.dot, { backgroundColor: mobileTheme.colors.primary }]} />
            <Text style={styles.boxLabel}>Borçlar</Text>
          </View>
          <Text style={styles.boxAmount}>{liabilities.toLocaleString("tr-TR")} ₺</Text>
          <Text style={styles.boxSub}>Kredi Kartı, Kredi</Text>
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
  growthBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  growthText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.success,
  },
  netWorthBox: {
    gap: 2,
  },
  netWorthValue: {
    ...mobileTheme.type.heading,
    fontSize: 26,
    lineHeight: 32,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  netWorthSub: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  breakdownRow: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
  },
  breakdownBox: {
    flex: 1,
    gap: 3,
  },
  boxTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  boxLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  boxAmount: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  boxSub: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: mobileTheme.colors.border,
    marginHorizontal: 12,
  },
}));

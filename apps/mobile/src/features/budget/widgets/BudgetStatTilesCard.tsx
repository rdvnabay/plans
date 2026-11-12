import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { formatMoney } from "../api";
import { mobileTheme, themedStyles } from "@/theme";

type StatItem = {
  id: string;
  label: string;
  value: string;
  subValue: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  lightBg: string;
};

type BudgetStatTilesCardProps = {
  totalIncome?: number;
  totalExpense?: number;
  incomeCount?: number;
  expenseCount?: number;
};

/**
 * Üçlü hızlı bakış (glanceable) bütçe KPI metrik karoları. Gerçek API verilerine dayanır.
 */
export function BudgetStatTilesCard({
  totalIncome = 0,
  totalExpense = 0,
  incomeCount = 0,
  expenseCount = 0,
}: BudgetStatTilesCardProps) {
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((Math.max(0, netSavings) / totalIncome) * 100) : 0;

  const stats: StatItem[] = [
    {
      id: "income",
      label: "Aylık Gelir",
      value: formatMoney(totalIncome),
      subValue: incomeCount > 0 ? `${incomeCount} gelir kaydı` : "Kayıt yok",
      icon: "arrow-down-circle-outline",
      color: mobileTheme.colors.success,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "expense",
      label: "Toplam Gider",
      value: formatMoney(totalExpense),
      subValue: expenseCount > 0 ? `${expenseCount} harcama kaydı` : "Kayıt yok",
      icon: "arrow-up-circle-outline",
      color: mobileTheme.colors.danger,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
    {
      id: "savings",
      label: "Net Tasarruf",
      value: formatMoney(netSavings),
      subValue: totalIncome > 0 ? `%${savingsRate} tasarruf oranı` : "Gelir bekleniyor",
      icon: "wallet-outline",
      color: netSavings >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger,
      lightBg: mobileTheme.colors.surfaceRaised,
    },
  ];

  return (
    <View style={styles.container}>
      {stats.map(item => (
        <Card key={item.id} style={styles.tileCard}>
          <View style={[styles.iconWrapper, { backgroundColor: item.lightBg }]}>
            <Ionicons name={item.icon} size={16} color={item.color} />
          </View>
          <Text style={styles.tileLabel}>{item.label}</Text>
          <Text style={[styles.tileValue, { color: item.color }]}>{item.value}</Text>
          <Text style={styles.tileSub}>{item.subValue}</Text>
        </Card>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flexDirection: "row",
    gap: 8,
  },
  tileCard: {
    flex: 1,
    padding: 10,
    alignItems: "flex-start",
    gap: 4,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  tileLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  tileValue: {
    ...mobileTheme.type.label,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  tileSub: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    color: mobileTheme.colors.textMuted,
  },
}));

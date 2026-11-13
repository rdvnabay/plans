import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import type { BillItem } from "./BudgetBillFormSheet";
import { mobileTheme, themedStyles } from "@/theme";

type BudgetUpcomingBillsCardProps = {
  bills?: BillItem[];
  title?: string;
  subtitle?: string;
};

/**
 * Yaklaşan sabit faturalar ve abonelikler kartı.
 */
export function BudgetUpcomingBillsCard({
  title = "Faturalar & Abonelikler",
  subtitle = "Sabit giderler & aylık ödemeler",
}: BudgetUpcomingBillsCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="receipt-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardSubtitle}>{subtitle}</Text>
          </View>
        </View>
      </View>

      <View style={styles.emptyContainer}>
        <Ionicons name="warning-outline" size={34} color={mobileTheme.colors.warning} />
        <Text style={styles.emptyTitle}>Bu Alan Henüz API&apos;den Beslenmiyor</Text>
        <Text style={styles.emptyText}>
          Düzenli fatura ve abonelik takibi için sunucu uç noktası henüz aktif değil.
        </Text>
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
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
}));

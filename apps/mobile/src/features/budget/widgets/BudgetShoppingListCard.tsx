import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export type ShoppingItem = {
  id: string;
  name: string;
  amount?: number;
  completed: boolean;
  createdAt: number;
};

/**
 * Alışveriş ve Alınacaklar Listesi Kartı.
 */
export function BudgetShoppingListCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="cart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alışveriş & Alınacaklar</Text>
            <Text style={styles.cardSubtitle}>İhtiyaç ve alışveriş listesi</Text>
          </View>
        </View>
      </View>

      <View style={styles.warningContainer}>
        <Ionicons name="warning-outline" size={28} color={mobileTheme.colors.warning} />
        <Text style={styles.warningTitle}>Bu Alan Henüz API&apos;den Beslenmiyor</Text>
        <Text style={styles.warningText}>
          Alışveriş ve alınacaklar listesi için sunucu uç noktası henüz aktif değil.
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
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
  warningContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 12,
    gap: 6,
  },
  warningTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  warningText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
}));

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type CategoryBudget = {
  key: string;
  name: string;
  spent: number;
  limit: number;
  icon: keyof typeof Ionicons.glyphMap;
};

const CATEGORIES: CategoryBudget[] = [
  { key: "market", name: "Market & Gıda", spent: 6400, limit: 8000, icon: "cart-outline" },
  { key: "dining", name: "Yeme - İçme", spent: 3600, limit: 4000, icon: "restaurant-outline" },
  { key: "bills", name: "Faturalar", spent: 2800, limit: 3000, icon: "receipt-outline" },
  { key: "transit", name: "Ulaşım & Akaryakıt", spent: 1100, limit: 2000, icon: "car-outline" },
  { key: "fun", name: "Eğlence & Hobiler", spent: 900, limit: 1500, icon: "game-controller-outline" },
];

/**
 * Kategori bazlı harcama limitleri, doluluk oranları ve kalan bütçe kartı.
 */
export function BudgetCategoryLimitsCard() {
  return (
    <Card style={styles.card}>
      {/* Üst Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Kategori Limitleri</Text>
            <Text style={styles.cardSubtitle}>Harcama hedefleri ve doluluk</Text>
          </View>
        </View>

        <View style={styles.summaryBadge}>
          <Text style={styles.summaryText}>5 Kategori</Text>
        </View>
      </View>

      {/* Kategori Satırları */}
      <View style={styles.list}>
        {CATEGORIES.map(cat => {
          const percent = Math.min(Math.round((cat.spent / cat.limit) * 100), 100);
          const remaining = cat.limit - cat.spent;
          const isWarning = percent >= 85;

          return (
            <View key={cat.key} style={styles.categoryItem}>
              <View style={styles.itemHeader}>
                <View style={styles.nameGroup}>
                  <Ionicons name={cat.icon} size={15} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.categoryName}>{cat.name}</Text>
                </View>
                <View style={styles.amountGroup}>
                  <Text style={styles.spentText}>{cat.spent.toLocaleString("tr-TR")} ₺</Text>
                  <Text style={styles.limitText}>/ {cat.limit.toLocaleString("tr-TR")} ₺</Text>
                </View>
              </View>

              {/* İlerleme Çubuğu */}
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${percent}%` }, isWarning && styles.fillWarning]} />
              </View>

              {/* Alt Bilgi */}
              <View style={styles.itemFooter}>
                <Text style={styles.percentText}>%{percent} kullanıldı</Text>
                <Text style={[styles.remainingText, isWarning && styles.remainingTextWarning]}>
                  {remaining > 0 ? `${remaining.toLocaleString("tr-TR")} ₺ kaldı` : "Limit aşıldı"}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Alt Uyarı */}
      <View style={styles.footerRow}>
        <Ionicons name="information-circle-outline" size={14} color={mobileTheme.colors.accent} />
        <Text style={styles.footerNotice}>Yeme - İçme bütçen %90 dolulukta; ay sonuna kadar dikkatli ol!</Text>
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
  summaryBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  summaryText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  list: {
    gap: 12,
  },
  categoryItem: {
    gap: 4,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  nameGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categoryName: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  amountGroup: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  spentText: {
    ...mobileTheme.type.label,
    fontSize: 11,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  limitText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  fillWarning: {
    backgroundColor: mobileTheme.colors.accent,
  },
  itemFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  percentText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  remainingTextWarning: {
    color: mobileTheme.colors.accent,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  footerNotice: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    flex: 1,
  },
}));

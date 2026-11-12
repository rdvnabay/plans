import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import type { CategoryLimitItem } from "./BudgetLimitFormSheet";
import { DEFAULT_BUDGET_CATEGORIES } from "./BudgetLimitFormSheet";
import { mobileTheme, themedStyles } from "@/theme";

type BudgetCategoryLimitsCardProps = {
  categories?: CategoryLimitItem[];
};

/**
 * Kategori bazlı harcama limitleri, doluluk oranları ve kalan bütçe kartı.
 */
export function BudgetCategoryLimitsCard({ categories = DEFAULT_BUDGET_CATEGORIES }: BudgetCategoryLimitsCardProps) {
  const warningCategory = categories.find(c => c.spent / c.limit >= 0.85);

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

        {categories.length > 0 && (
          <View style={styles.summaryBadge}>
            <Text style={styles.summaryText}>{categories.length} Kategori</Text>
          </View>
        )}
      </View>

      {/* Kategori Satırları */}
      <View style={styles.list}>
        {categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="pie-chart-outline" size={38} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyTitle}>Henüz kategori limiti belirlenmemiş</Text>
            <Text style={styles.emptyText}>
              Aylık harcamalarını kontrol altında tutmak için sağ alttaki + butonuna dokunarak kategorilere bütçe limiti
              koyabilirsin.
            </Text>
          </View>
        ) : (
          categories.map(cat => {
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
          })
        )}
      </View>

      {/* Alt Uyarı */}
      {warningCategory && (
        <View style={styles.footerRow}>
          <Ionicons name="information-circle-outline" size={14} color={mobileTheme.colors.accent} />
          <Text style={styles.footerNotice}>
            {warningCategory.name} bütçen %{Math.round((warningCategory.spent / warningCategory.limit) * 100)}{" "}
            dolulukta; ay sonuna kadar dikkatli ol!
          </Text>
        </View>
      )}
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  summaryText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  list: {
    gap: 14,
  },
  categoryItem: {
    gap: 6,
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
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  amountGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  spentText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  limitText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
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
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  footerNotice: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.accent,
    flex: 1,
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

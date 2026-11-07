import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QuickTemplate = {
  id: string;
  name: string;
  amount: number;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const TEMPLATES: QuickTemplate[] = [
  { id: "coffee", name: "Kahve & Çay", amount: 85, category: "Yemek", icon: "cafe-outline" },
  { id: "lunch", name: "Öğle Yemeği", amount: 220, category: "Yemek", icon: "fast-food-outline" },
  { id: "grocery", name: "Hızlı Market", amount: 350, category: "Market", icon: "basket-outline" },
  { id: "taxi", name: "Taksi / Ulaşım", amount: 160, category: "Ulaşım", icon: "car-outline" },
];

/**
 * Tek dokunuşla sık yapılan harcamaları kaydetme şablon kartı.
 */
export function BudgetQuickEntryCard() {
  const [lastLogged, setLastLogged] = useState<string | null>(null);

  const handleQuickAdd = (template: QuickTemplate) => {
    setLastLogged(`${template.name} (${template.amount} ₺)`);
    setTimeout(() => {
      setLastLogged(null);
    }, 2000);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Geri Bildirim */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flash-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Harcama Ekle</Text>
            <Text style={styles.cardSubtitle}>Sık yapılan harcamalar tek tıkla</Text>
          </View>
        </View>

        {lastLogged && (
          <View style={styles.successBadge}>
            <Ionicons name="checkmark-circle" size={12} color={mobileTheme.colors.success} />
            <Text style={styles.successText}>Kaydedildi</Text>
          </View>
        )}
      </View>

      {/* 2x2 Şablon Izgarası */}
      <View style={styles.grid}>
        {TEMPLATES.map(item => (
          <Pressable
            key={item.id}
            accessibilityLabel={`${item.name} ${item.amount} TL harcamasını hızlıca ekle`}
            accessibilityRole="button"
            style={({ pressed }) => [styles.templateBtn, pressed && styles.btnPressed]}
            onPress={() => handleQuickAdd(item)}
          >
            <View style={styles.templateIconBox}>
              <Ionicons name={item.icon} size={18} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.templateDetails}>
              <Text style={styles.templateName}>{item.name}</Text>
              <Text style={styles.templateAmount}>{item.amount} ₺</Text>
            </View>
            <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.textMuted} style={styles.addIcon} />
          </Pressable>
        ))}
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
  successBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  successText: {
    ...mobileTheme.type.label,
    fontSize: 10,
    color: mobileTheme.colors.success,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  templateBtn: {
    flexBasis: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    gap: 8,
  },
  btnPressed: {
    opacity: 0.75,
  },
  templateIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  templateDetails: {
    flex: 1,
    gap: 2,
  },
  templateName: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.text,
    fontWeight: "600",
  },
  templateAmount: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  addIcon: {
    marginLeft: "auto",
  },
}));

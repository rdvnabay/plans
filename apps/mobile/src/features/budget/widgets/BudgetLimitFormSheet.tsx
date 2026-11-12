import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { parseAmount } from "../api";
import { mobileTheme, themedStyles } from "@/theme";

export type CategoryLimitItem = {
  key: string;
  name: string;
  spent: number;
  limit: number;
  icon: keyof typeof Ionicons.glyphMap;
};

export const AVAILABLE_BUDGET_CATEGORIES: { key: string; name: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "market", name: "Market & Gıda", icon: "cart-outline" },
  { key: "dining", name: "Yeme - İçme", icon: "restaurant-outline" },
  { key: "bills", name: "Faturalar", icon: "receipt-outline" },
  { key: "transit", name: "Ulaşım & Akaryakıt", icon: "car-outline" },
  { key: "fun", name: "Eğlence & Hobiler", icon: "game-controller-outline" },
  { key: "shopping", name: "Giyim & Alışveriş", icon: "shirt-outline" },
  { key: "health", name: "Sağlık & Bakım", icon: "medkit-outline" },
  { key: "education", name: "Eğitim & Kitap", icon: "school-outline" },
  { key: "other", name: "Diğer Harcamalar", icon: "ellipsis-horizontal-circle-outline" },
];

export const DEFAULT_BUDGET_CATEGORIES: CategoryLimitItem[] = [];

const PRESET_LIMITS = [1500, 3000, 5000, 8000, 10000];

type BudgetLimitFormSheetProps = {
  categories: CategoryLimitItem[];
  onSaveLimit: (
    categoryKey: string,
    newLimit: number,
    categoryMeta: { name: string; icon: keyof typeof Ionicons.glyphMap }
  ) => void;
  onClose: () => void;
};

/**
 * Kategori harcama limiti belirleme ve güncelleme form widget'ı.
 */
export function BudgetLimitFormSheet({ categories, onSaveLimit, onClose }: BudgetLimitFormSheetProps) {
  const [selectedKey, setSelectedKey] = useState<string>(AVAILABLE_BUDGET_CATEGORIES[0].key);
  const selectedMeta = AVAILABLE_BUDGET_CATEGORIES.find(c => c.key === selectedKey) ?? AVAILABLE_BUDGET_CATEGORIES[0];
  const existingCategory = categories.find(c => c.key === selectedKey);

  const [limitText, setLimitText] = useState(existingCategory ? String(existingCategory.limit) : "3000");

  const handleSelectCategory = (key: string) => {
    setSelectedKey(key);
    const existing = categories.find(c => c.key === key);
    if (existing) {
      setLimitText(String(existing.limit));
    }
  };

  const handleApplyPreset = (val: number) => {
    setLimitText(String(val));
  };

  const handleSave = () => {
    const parsed = parseAmount(limitText);
    if (!parsed || Number.isNaN(parsed) || parsed <= 0) {
      return;
    }
    onSaveLimit(selectedKey, parsed, {
      name: selectedMeta.name,
      icon: selectedMeta.icon,
    });
    onClose();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Başlık / Kategori Seçimi */}
      <Text style={styles.sectionTitle}>Limit Belirlenecek Kategori</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
        {AVAILABLE_BUDGET_CATEGORIES.map(cat => {
          const isSelected = cat.key === selectedKey;
          return (
            <Pressable
              key={cat.key}
              accessibilityRole="button"
              accessibilityLabel={`${cat.name} kategorisini seç`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => handleSelectCategory(cat.key)}
              style={({ pressed }) => [
                styles.categoryChip,
                isSelected && styles.categoryChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={cat.icon}
                size={16}
                color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
              />
              <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}>{cat.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Mevcut Durum Kartı (varsa) */}
      {existingCategory && (
        <View style={styles.currentInfoBox}>
          <View style={styles.currentInfoRow}>
            <Text style={styles.currentInfoLabel}>Bu Ayki Harcama:</Text>
            <Text style={styles.currentInfoValue}>{existingCategory.spent.toLocaleString("tr-TR")} ₺</Text>
          </View>
          <View style={styles.currentInfoRow}>
            <Text style={styles.currentInfoLabel}>Mevcut Limit:</Text>
            <Text style={styles.currentInfoLimit}>{existingCategory.limit.toLocaleString("tr-TR")} ₺</Text>
          </View>
        </View>
      )}

      {/* Limit Giriş Alanı */}
      <Text style={styles.sectionTitle}>Aylık Hedef Limit Tutarı (₺)</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          accessibilityLabel="Aylık hedef limit tutarı"
          keyboardType="numeric"
          value={limitText}
          onChangeText={setLimitText}
          placeholder="0"
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.input}
        />
        <Text style={styles.currencySymbol}>₺</Text>
      </View>

      {/* Hızlı Limit Butonları */}
      <View style={styles.presetsRow}>
        {PRESET_LIMITS.map(val => (
          <Pressable
            key={val}
            accessibilityRole="button"
            accessibilityLabel={`${val} TL limit`}
            onPress={() => handleApplyPreset(val)}
            style={({ pressed }) => [styles.presetBtn, pressed && styles.pressed]}
          >
            <Text style={styles.presetText}>{val.toLocaleString("tr-TR")} ₺</Text>
          </Pressable>
        ))}
      </View>

      {/* Kaydet Butonu */}
      <View style={styles.actionRow}>
        <Button label={existingCategory ? "Limiti Güncelle" : "Limiti Kaydet"} variant="primary" onPress={handleSave} />
      </View>
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  container: {
    paddingHorizontal: 4,
    paddingBottom: 24,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
  },
  categoryScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  categoryChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.text,
  },
  categoryChipTextActive: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  currentInfoBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  currentInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  currentInfoLabel: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  currentInfoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.danger,
  },
  currentInfoLimit: {
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 14,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  presetText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  actionRow: {
    marginTop: 8,
  },
  pressed: {
    opacity: 0.7,
  },
}));

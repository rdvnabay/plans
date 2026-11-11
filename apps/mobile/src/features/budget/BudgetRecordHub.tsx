import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { formatMoney, parseAmount, useCreateBudgetEntry } from "./api";
import { mobileTheme, themedStyles } from "@/theme";

type BudgetRecordHubProps = {
  initialMode?: Mode;
  scope?: number;
  entryDate?: string;
  lockMode?: boolean;
  onDone: (message: string) => void;
};

type Mode = "expense" | "income";

type CategoryItem = {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export function getCategoryIcon(category: string, type: number): keyof typeof Ionicons.glyphMap {
  const norm = category.toLowerCase();
  if (norm.includes("market")) return "basket-outline";
  if (norm.includes("yemek") || norm.includes("gıda") || norm.includes("kahve")) return "fast-food-outline";
  if (norm.includes("ulaşım") || norm.includes("taksi") || norm.includes("benzin") || norm.includes("yakıt"))
    return "car-outline";
  if (norm.includes("fatura") || norm.includes("kira") || norm.includes("elektrik") || norm.includes("su"))
    return "receipt-outline";
  if (norm.includes("eğlence") || norm.includes("sinema") || norm.includes("film")) return "film-outline";
  if (norm.includes("alışveriş") || norm.includes("giyim")) return "shirt-outline";
  if (norm.includes("sağlık") || norm.includes("eczane")) return "medkit-outline";
  if (norm.includes("maaş")) return "cash-outline";
  if (norm.includes("ek gelir") || norm.includes("freelance")) return "briefcase-outline";
  if (norm.includes("yatırım") || norm.includes("faiz") || norm.includes("temettü")) return "trending-up-outline";
  if (norm.includes("hediye") || norm.includes("burs")) return "gift-outline";
  return type === 1 ? "arrow-down-circle-outline" : "arrow-up-circle-outline";
}

const EXPENSE_CATEGORIES: CategoryItem[] = [
  { id: "market", name: "Market", icon: "basket-outline" },
  { id: "food", name: "Yemek", icon: "fast-food-outline" },
  { id: "transport", name: "Ulaşım", icon: "car-outline" },
  { id: "bills", name: "Fatura", icon: "receipt-outline" },
  { id: "entertainment", name: "Eğlence", icon: "film-outline" },
  { id: "shopping", name: "Alışveriş", icon: "shirt-outline" },
  { id: "other", name: "Diğer", icon: "ellipsis-horizontal-circle-outline" },
];

const INCOME_CATEGORIES: CategoryItem[] = [
  { id: "salary", name: "Maaş", icon: "cash-outline" },
  { id: "freelance", name: "Ek Gelir", icon: "briefcase-outline" },
  { id: "investment", name: "Yatırım", icon: "trending-up-outline" },
  { id: "gift", name: "Hediye / Diğer", icon: "gift-outline" },
];

const EXPENSE_PRESETS = [50, 100, 250, 500, 1000];
const INCOME_PRESETS = [1000, 5000, 10000, 25000];

const QUICK_TEMPLATES = [
  { name: "Kahve & Çay", amount: 85, category: "Yemek" },
  { name: "Öğle Yemeği", amount: 220, category: "Yemek" },
  { name: "Hızlı Market", amount: 350, category: "Market" },
  { name: "Taksi / Ulaşım", amount: 160, category: "Ulaşım" },
];

/**
 * Bütçe Hızlı Kayıt Merkezi:
 * Modülün tekil kayıt giriş kapısı. Hızlı harcama (gider) ve gelir ekleme,
 * kategori seçimi ve tek dokunuşluk hazır harcama şablonlarını tek merkezde sunar.
 */
export function BudgetRecordHub({
  initialMode = "expense",
  scope = 1,
  entryDate,
  lockMode = false,
  onDone,
}: BudgetRecordHubProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("market");
  const [incomeSource, setIncomeSource] = useState<string>("salary");
  const [note, setNote] = useState("");
  const create = useCreateBudgetEntry();

  const handleSave = () => {
    const val = parseAmount(amount);
    if (!val || Number.isNaN(val) || val <= 0) {
      onDone("Lütfen geçerli bir tutar girin.");
      return;
    }

    const isExpense = mode === "expense";
    const type = isExpense ? 2 : 1;
    const catName = isExpense
      ? EXPENSE_CATEGORIES.find(c => c.id === category)?.name ?? "Gider"
      : INCOME_CATEGORIES.find(c => c.id === incomeSource)?.name ?? "Gelir";

    create.mutate(
      {
        scope,
        type,
        amount: val,
        category: catName,
        description: note.trim() || undefined,
        entryDate: entryDate ?? toDateKey(new Date()),
      },
      {
        onSuccess: () => {
          onDone(`${catName} için ${formatMoney(val)} ${isExpense ? "harcama" : "gelir"} kaydedildi.`);
        },
        onError: err => {
          onDone(`Kayıt eklenemedi: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`);
        },
      }
    );
  };

  const handleQuickTemplate = (template: { name: string; amount: number; category: string }) => {
    create.mutate(
      {
        scope,
        type: 2,
        amount: template.amount,
        category: template.category,
        description: template.name,
        entryDate: entryDate ?? toDateKey(new Date()),
      },
      {
        onSuccess: () => {
          onDone(`“${template.name}” (${formatMoney(template.amount)}) harcaması kaydedildi.`);
        },
        onError: err => {
          onDone(`Şablon eklenemedi: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`);
        },
      }
    );
  };

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: Gider vs Gelir (Kilitli değilse gösterilir) */}
      {!lockMode ? (
        <View style={styles.modeTabs}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "expense" }}
            onPress={() => setMode("expense")}
            style={[styles.modeTab, mode === "expense" && styles.modeTabExpense]}
          >
            <Ionicons
              name={mode === "expense" ? "arrow-down-circle" : "arrow-down-circle-outline"}
              size={18}
              color={mode === "expense" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "expense" && styles.modeTabTextActive]}>Gider Ekle</Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === "income" }}
            onPress={() => setMode("income")}
            style={[styles.modeTab, mode === "income" && styles.modeTabIncome]}
          >
            <Ionicons
              name={mode === "income" ? "arrow-up-circle" : "arrow-up-circle-outline"}
              size={18}
              color={mode === "income" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
            />
            <Text style={[styles.modeTabText, mode === "income" && styles.modeTabTextActive]}>Gelir Ekle</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Tutar Girişi */}
        <View style={styles.amountBox}>
          <Text style={styles.currencySymbol}>₺</Text>
          <TextInput
            accessibilityLabel="Tutar girin"
            placeholder="0"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            style={styles.amountInput}
            autoFocus={false}
          />
        </View>

        {/* Hızlı Tutar Çipleri */}
        <View style={styles.presetsRow}>
          {(mode === "expense" ? EXPENSE_PRESETS : INCOME_PRESETS).map(val => (
            <Pressable
              key={val}
              accessibilityRole="button"
              accessibilityLabel={`${val} TL`}
              onPress={() => setAmount(String(val))}
              style={styles.presetChip}
            >
              <Text style={styles.presetChipText}>{val >= 1000 ? `${val / 1000}K ₺` : `${val} ₺`}</Text>
            </Pressable>
          ))}
        </View>

        {/* Kategori Seçimi */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionTitle}>{mode === "expense" ? "Harcama Kategorisi" : "Gelir Kaynağı"}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {(mode === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(item => {
              const selected = mode === "expense" ? category === item.id : incomeSource === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  onPress={() => (mode === "expense" ? setCategory(item.id) : setIncomeSource(item.id))}
                  style={[styles.categoryChip, selected && styles.categoryChipActive]}
                >
                  <Ionicons
                    name={item.icon}
                    size={16}
                    color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                  />
                  <Text style={[styles.categoryChipText, selected && styles.categoryChipTextActive]}>{item.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Not / Açıklama */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionTitle}>Açıklama (İsteğe bağlı)</Text>
          <TextInput
            accessibilityLabel="Açıklama"
            placeholder="Örn. Haftalık pazar alışverişi, akşam kahvesi..."
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={note}
            onChangeText={setNote}
            style={styles.noteInput}
            maxLength={100}
          />
        </View>

        {/* Sık Kullanılan Şablonlar (Yalnızca Gider modunda) */}
        {mode === "expense" ? (
          <View style={styles.sectionGroup}>
            <Text style={styles.sectionTitle}>Tek Dokunuşla Hızlı Harcama</Text>
            <View style={styles.templatesGrid}>
              {QUICK_TEMPLATES.map(tpl => (
                <Pressable
                  key={tpl.name}
                  accessibilityRole="button"
                  accessibilityLabel={`${tpl.name} ${tpl.amount} TL`}
                  disabled={create.isPending}
                  onPress={() => handleQuickTemplate(tpl)}
                  style={({ pressed }) => [
                    styles.templateBtn,
                    pressed && styles.pressed,
                    create.isPending && styles.disabled,
                  ]}
                >
                  <Text style={styles.templateName}>{tpl.name}</Text>
                  <Text style={styles.templateAmount}>{tpl.amount} ₺</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <Button
          label={mode === "expense" ? "Gideri Kaydet" : "Geliri Kaydet"}
          variant="primary"
          loading={create.isPending}
          disabled={create.isPending}
          onPress={handleSave}
        />
      </ScrollView>
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    gap: 16,
    paddingBottom: 16,
  },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  modeTabExpense: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabIncome: {
    backgroundColor: mobileTheme.colors.success,
  },
  modeTabText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 12,
  },
  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
  },
  amountInput: {
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    minWidth: 100,
    textAlign: "left",
  },
  presetsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  presetChip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  presetChipText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontSize: 12,
  },
  sectionGroup: {
    gap: 8,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  categoryRow: {
    gap: 8,
    paddingVertical: 2,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  categoryChipActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  categoryChipText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  categoryChipTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  noteInput: {
    ...mobileTheme.type.body,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  templatesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  templateBtn: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  templateName: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    fontSize: 12,
  },
  templateAmount: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.5,
  },
}));

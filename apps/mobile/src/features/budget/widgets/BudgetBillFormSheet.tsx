import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { parseAmount } from "../api";
import { mobileTheme, themedStyles } from "@/theme";

export type BillItem = {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  daysLeft: number;
  icon: keyof typeof Ionicons.glyphMap;
};

export const INITIAL_BILLS: BillItem[] = [
  { id: "rent", name: "Ev Kirası", amount: 14000, dueDate: "10 Kasım", daysLeft: 3, icon: "home-outline" },
  { id: "net", name: "TurkNet Fiber", amount: 380, dueDate: "13 Kasım", daysLeft: 6, icon: "wifi-outline" },
  { id: "nflx", name: "Netflix Premium", amount: 229, dueDate: "14 Kasım", daysLeft: 7, icon: "tv-outline" },
  { id: "spot", name: "Spotify Aile", amount: 59, dueDate: "16 Kasım", daysLeft: 9, icon: "musical-notes-outline" },
];

const BILL_ICONS: { label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Ev / Kira", icon: "home-outline" },
  { label: "İnternet", icon: "wifi-outline" },
  { label: "Elektrik / Su", icon: "flash-outline" },
  { label: "Abonelik / Medya", icon: "tv-outline" },
  { label: "Müzik", icon: "musical-notes-outline" },
  { label: "Telefon", icon: "call-outline" },
  { label: "Diğer", icon: "receipt-outline" },
];

type BudgetBillFormSheetProps = {
  onSaveBill: (bill: Omit<BillItem, "id">) => void;
  onClose: () => void;
};

/**
 * Yeni fatura veya sabit abonelik ekleme form widget'ı.
 */
export function BudgetBillFormSheet({ onSaveBill, onClose }: BudgetBillFormSheetProps) {
  const [name, setName] = useState("");
  const [amountText, setAmountText] = useState("");
  const [dueDateText, setDueDateText] = useState("15");
  const [selectedIcon, setSelectedIcon] = useState<keyof typeof Ionicons.glyphMap>("receipt-outline");

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const parsed = parseAmount(amountText);
    if (!parsed || Number.isNaN(parsed) || parsed <= 0) return;

    const dayNum = parseInt(dueDateText, 10);
    const day = Number.isNaN(dayNum) ? 15 : Math.min(Math.max(dayNum, 1), 31);

    onSaveBill({
      name: trimmed,
      amount: parsed,
      dueDate: `Her ayın ${day}. günü`,
      daysLeft: Math.max(1, (day - new Date().getDate() + 30) % 30),
      icon: selectedIcon,
    });

    onClose();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Fatura Adı */}
      <Text style={styles.sectionTitle}>Fatura / Abonelik Adı</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          accessibilityLabel="Fatura veya abonelik adı"
          value={name}
          onChangeText={setName}
          placeholder="Örn: Elektrik, Su, YouTube Premium..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.textInput}
        />
      </View>

      {/* Tutar */}
      <Text style={styles.sectionTitle}>Tutar (₺)</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          accessibilityLabel="Fatura tutarı"
          keyboardType="numeric"
          value={amountText}
          onChangeText={setAmountText}
          placeholder="0"
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.amountInput}
        />
        <Text style={styles.currencySymbol}>₺</Text>
      </View>

      {/* Son Ödeme Günü */}
      <Text style={styles.sectionTitle}>Son Ödeme Günü (Ayın kaçı? 1-31)</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          accessibilityLabel="Son ödeme günü"
          keyboardType="numeric"
          value={dueDateText}
          onChangeText={setDueDateText}
          placeholder="15"
          placeholderTextColor={mobileTheme.colors.textMuted}
          maxLength={2}
          style={styles.amountInput}
        />
        <Text style={styles.currencySymbol}>. gün</Text>
      </View>

      {/* İkon Seçimi */}
      <Text style={styles.sectionTitle}>Simge / Kategori</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconScroll}>
        {BILL_ICONS.map(item => {
          const isSelected = item.icon === selectedIcon;
          return (
            <Pressable
              key={item.icon}
              accessibilityRole="button"
              accessibilityLabel={`${item.label} simgesini seç`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedIcon(item.icon)}
              style={({ pressed }) => [
                styles.iconChip,
                isSelected && styles.iconChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={item.icon}
                size={18}
                color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
              />
              <Text style={[styles.iconChipText, isSelected && styles.iconChipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Kaydet Butonu */}
      <View style={styles.actionRow}>
        <Button
          label="Faturayı Kaydet"
          variant="filled"
          onPress={handleSave}
          icon="add-circle-outline"
        />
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
  textInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: mobileTheme.colors.text,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  iconScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  iconChip: {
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
  iconChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  iconChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.text,
  },
  iconChipTextActive: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  actionRow: {
    marginTop: 10,
  },
  pressed: {
    opacity: 0.7,
  },
}));

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export type ShoppingItem = {
  id: string;
  name: string;
  amount?: number;
  completed: boolean;
  createdAt: number;
};

const STORAGE_KEY = "@personalhub/budget/shopping-items-v1";

const INITIAL_ITEMS: ShoppingItem[] = [
  { id: "shop-1", name: "Süt & Yoğurt", amount: 75, completed: false, createdAt: 1 },
  { id: "shop-2", name: "Zeytinyağı (1 L)", amount: 320, completed: false, createdAt: 2 },
  { id: "shop-3", name: "Yumurta (15'li)", amount: 85, completed: true, createdAt: 3 },
  { id: "shop-4", name: "Meyve & Sebze", amount: 150, completed: false, createdAt: 4 },
];

type FilterMode = "all" | "pending" | "completed";

/**
 * Alışveriş ve Alınacaklar Listesi Kartı.
 * Market/mağaza alışverişinde ürünleri anlık işaretleme, bütçe takibi ve yerel saklama sunar.
 */
export function BudgetShoppingListCard() {
  const [items, setItems] = useState<ShoppingItem[]>(INITIAL_ITEMS);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [nameInput, setNameInput] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (!active || !stored) return;
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setItems(parsed);
        } catch {
          // yerel kayıt çözülemezse başlangıç listesi korunur
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const saveItems = (updated: ShoppingItem[]) => {
    setItems(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => undefined);
  };

  const handleToggle = (id: string) => {
    const updated = items.map(item => (item.id === id ? { ...item, completed: !item.completed } : item));
    saveItems(updated);
  };

  const handleDelete = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    saveItems(updated);
  };

  const handleClearCompleted = () => {
    const updated = items.filter(item => !item.completed);
    saveItems(updated);
  };

  const handleAddItem = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;

    const amt = amountInput.trim() ? Number(amountInput.replace(",", ".")) : undefined;
    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      amount: amt && !Number.isNaN(amt) && amt > 0 ? amt : undefined,
      completed: false,
      createdAt: Date.now(),
    };

    saveItems([newItem, ...items]);
    setNameInput("");
    setAmountInput("");
    setIsAdding(false);
  };

  const totalCount = items.length;
  const completedCount = items.filter(i => i.completed).length;
  const totalAmount = useMemo(() => items.reduce((sum, i) => sum + (i.amount ?? 0), 0), [items]);

  const filteredItems = useMemo(() => {
    if (filter === "pending") return items.filter(i => !i.completed);
    if (filter === "completed") return items.filter(i => i.completed);
    return items;
  }, [items, filter]);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Sepet Özeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="basket-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alışveriş & Alınacaklar</Text>
            <Text style={styles.cardSubtitle}>
              {totalCount === 0 ? "Liste boş" : `${completedCount}/${totalCount} ürün alındı`}
            </Text>
          </View>
        </View>

        {totalAmount > 0 && (
          <View style={styles.totalBadge}>
            <Text style={styles.totalAmount}>{totalAmount.toLocaleString("tr-TR")} ₺</Text>
            <Text style={styles.totalSub}>Tahmini sepet</Text>
          </View>
        )}
      </View>

      {/* Filtre ve Hızlı Ekleme Çubuğu */}
      <View style={styles.toolbarRow}>
        <View style={styles.filterChips}>
          {(["all", "pending", "completed"] as const).map(f => {
            const label = f === "all" ? "Tümü" : f === "pending" ? "Alınacak" : "Alınan";
            const active = filter === f;
            return (
              <Pressable
                key={f}
                accessibilityRole="button"
                accessibilityLabel={`${label} filtrele`}
                onPress={() => setFilter(f)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isAdding ? "Ürün eklemeyi kapat" : "Yeni ürün ekle"}
          onPress={() => setIsAdding(!isAdding)}
          style={({ pressed }) => [styles.addToggleBtn, pressed && styles.btnPressed]}
        >
          <Ionicons
            name={isAdding ? "close-circle" : "add-circle"}
            size={20}
            color={isAdding ? mobileTheme.colors.textMuted : mobileTheme.colors.primary}
          />
          <Text style={[styles.addToggleText, isAdding && styles.textMuted]}>{isAdding ? "Kapat" : "Yeni Ekle"}</Text>
        </Pressable>
      </View>

      {/* Hızlı Ürün Ekleme Formu */}
      {isAdding && (
        <View style={styles.addForm}>
          <TextInput
            accessibilityLabel="Ürün adı"
            placeholder="Ürün adı (örn. Zeytin, Ekmek)"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={nameInput}
            onChangeText={setNameInput}
            style={styles.nameInputField}
            returnKeyType="next"
          />
          <TextInput
            accessibilityLabel="Tahmini tutar"
            placeholder="₺ Tutar"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={amountInput}
            onChangeText={setAmountInput}
            keyboardType="numeric"
            style={styles.amountInputField}
            returnKeyType="done"
            onSubmitEditing={handleAddItem}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ürünü listeye ekle"
            onPress={handleAddItem}
            style={({ pressed }) => [styles.submitAddBtn, pressed && styles.btnPressed]}
          >
            <Ionicons name="checkmark" size={18} color={mobileTheme.colors.onPrimary} />
          </Pressable>
        </View>
      )}

      {/* Ürün Listesi */}
      <View style={styles.listContainer}>
        {filteredItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={24} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyText}>Bu görünümde ürün bulunmuyor.</Text>
          </View>
        ) : (
          filteredItems.map(item => (
            <View key={item.id} style={[styles.itemRow, item.completed && styles.itemRowCompleted]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.completed }}
                accessibilityLabel={`${item.name} ürününü ${item.completed ? "alınmadı" : "alındı"} yap`}
                onPress={() => handleToggle(item.id)}
                style={({ pressed }) => [styles.checkHitArea, pressed && styles.btnPressed]}
              >
                <Ionicons
                  name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                  size={22}
                  color={item.completed ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
              </Pressable>

              <View style={styles.itemCenter}>
                <Text style={[styles.itemName, item.completed && styles.itemNameCompleted]}>{item.name}</Text>
                {item.amount !== undefined && (
                  <Text style={[styles.itemAmount, item.completed && styles.itemAmountCompleted]}>
                    {item.amount.toLocaleString("tr-TR")} ₺
                  </Text>
                )}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name} ürününü sil`}
                onPress={() => handleDelete(item.id)}
                style={({ pressed }) => [styles.deleteHitArea, pressed && styles.btnPressed]}
              >
                <Ionicons name="trash-outline" size={18} color={mobileTheme.colors.textMuted} />
              </Pressable>
            </View>
          ))
        )}
      </View>

      {/* Alınanları Temizle Butonu */}
      {completedCount > 0 && (
        <View style={styles.footerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Alınmış olan ürünleri listeden temizle"
            onPress={handleClearCompleted}
            style={({ pressed }) => [styles.clearBtn, pressed && styles.btnPressed]}
          >
            <Ionicons name="trash-bin-outline" size={14} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.clearBtnText}>Alınanları Temizle ({completedCount})</Text>
          </Pressable>
        </View>
      )}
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
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  totalBadge: {
    alignItems: "flex-end",
  },
  totalAmount: {
    ...mobileTheme.type.title,
    fontSize: 15,
    color: mobileTheme.colors.primary,
  },
  totalSub: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  toolbarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  filterChips: {
    flexDirection: "row",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    minHeight: 28,
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  filterChipText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  filterChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  addToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 8,
  },
  addToggleText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  textMuted: {
    color: mobileTheme.colors.textMuted,
  },
  btnPressed: {
    opacity: 0.7,
  },
  addForm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  nameInputField: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  amountInputField: {
    width: 80,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    fontSize: 14,
    textAlign: "right",
  },
  submitAddBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  listContainer: {
    gap: 8,
  },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 6,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 10,
    paddingRight: 6,
    minHeight: mobileTheme.touchTarget.min,
  },
  itemRowCompleted: {
    opacity: 0.65,
  },
  checkHitArea: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  itemCenter: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 6,
  },
  itemName: {
    ...mobileTheme.type.body,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  itemNameCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  itemAmount: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
  itemAmountCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  deleteHitArea: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: 4,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    minHeight: 36,
  },
  clearBtnText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "600",
  },
}));

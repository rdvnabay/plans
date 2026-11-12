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

type FilterMode = "all" | "pending" | "completed";

/**
 * Alışveriş ve Alınacaklar Listesi Kartı.
 * Market/mağaza alışverişinde ürünleri anlık işaretleme, bütçe takibi ve yerel saklama sunar.
 */
export function BudgetShoppingListCard() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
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
          // ignore
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const saveItems = (next: ShoppingItem[]) => {
    setItems(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const handleToggle = (id: string) => {
    saveItems(items.map(it => (it.id === id ? { ...it, completed: !it.completed } : it)));
  };

  const handleDelete = (id: string) => {
    saveItems(items.filter(it => it.id !== id));
  };

  const handleAddItem = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    const amountVal = amountInput ? parseFloat(amountInput.replace(",", ".")) : undefined;
    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}`,
      name: trimmed,
      amount: amountVal && !Number.isNaN(amountVal) ? amountVal : undefined,
      completed: false,
      createdAt: Date.now(),
    };
    saveItems([newItem, ...items]);
    setNameInput("");
    setAmountInput("");
    setIsAdding(false);
  };

  const handleClearCompleted = () => {
    saveItems(items.filter(it => !it.completed));
  };

  const filteredItems = useMemo(() => {
    if (filter === "pending") return items.filter(it => !it.completed);
    if (filter === "completed") return items.filter(it => it.completed);
    return items;
  }, [items, filter]);

  const totalEstimated = items.reduce((sum, it) => sum + (it.amount ?? 0), 0);
  const pendingCount = items.filter(it => !it.completed).length;

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Ekle Butonu */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="cart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Alışveriş & Alınacaklar</Text>
            <Text style={styles.cardSubtitle}>
              {pendingCount > 0 ? `${pendingCount} alınacak ürün var` : "Tüm ihtiyaçlar tamamlandı"}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isAdding ? "İptal et" : "Yeni ürün ekle"}
          onPress={() => setIsAdding(!isAdding)}
          style={({ pressed }) => [styles.addToggleBtn, pressed && styles.btnPressed]}
        >
          <Ionicons name={isAdding ? "close" : "add"} size={18} color={mobileTheme.colors.primary} />
        </Pressable>
      </View>

      {/* Hızlı Ekleme Formu */}
      {isAdding && (
        <View style={styles.addForm}>
          <TextInput
            accessibilityLabel="Ürün adı"
            placeholder="Ürün adı (Örn: Zeytinyağı, Kahve)..."
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={nameInput}
            onChangeText={setNameInput}
            style={styles.nameInput}
            autoFocus
          />
          <View style={styles.addFormBottomRow}>
            <View style={styles.amountInputWrapper}>
              <TextInput
                accessibilityLabel="Tahmini tutar"
                placeholder="Tutar (opsiyonel)"
                placeholderTextColor={mobileTheme.colors.textMuted}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="numeric"
                style={styles.amountInput}
              />
              <Text style={styles.currencySuffix}>₺</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Listeye kaydet"
              onPress={handleAddItem}
              style={({ pressed }) => [styles.saveBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.saveBtnText}>Ekle</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Filtre Sekmeleri & Toplam Tutar */}
      {items.length > 0 && (
        <View style={styles.filterRow}>
          <View style={styles.filterChips}>
            <Pressable
              onPress={() => setFilter("all")}
              style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>
                Tümü ({items.length})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilter("pending")}
              style={[styles.filterChip, filter === "pending" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "pending" && styles.filterChipTextActive]}>
                Alınacak ({pendingCount})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilter("completed")}
              style={[styles.filterChip, filter === "completed" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "completed" && styles.filterChipTextActive]}>
                Alındı ({items.length - pendingCount})
              </Text>
            </Pressable>
          </View>

          {totalEstimated > 0 && (
            <Text style={styles.totalEstimatedText}>~{totalEstimated.toLocaleString("tr-TR")} ₺</Text>
          )}
        </View>
      )}

      {/* Ürün Listesi */}
      <View style={styles.list}>
        {filteredItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={32} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyText}>
              {items.length === 0
                ? "Alışveriş listeniz boş. + butonuna dokunarak ürün ekleyebilirsiniz."
                : "Bu filtreye uygun ürün bulunmuyor."}
            </Text>
          </View>
        ) : (
          filteredItems.map(item => (
            <View key={item.id} style={[styles.itemRow, item.completed && styles.itemRowCompleted]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.completed }}
                accessibilityLabel={`${item.name} alındı olarak işaretle`}
                onPress={() => handleToggle(item.id)}
                style={styles.checkboxWrapper}
              >
                <View style={[styles.checkbox, item.completed && styles.checkboxActive]}>
                  {item.completed && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.surface} />}
                </View>
                <Text style={[styles.itemName, item.completed && styles.itemTextCompleted]}>{item.name}</Text>
              </Pressable>

              <View style={styles.itemRight}>
                {item.amount !== undefined && item.amount !== null && item.amount > 0 && (
                  <Text style={[styles.itemAmount, item.completed && styles.itemTextCompleted]}>
                    {item.amount.toLocaleString("tr-TR")} ₺
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} ürününü sil`}
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteBtn}
                >
                  <Ionicons name="trash-outline" size={16} color={mobileTheme.colors.textMuted} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Tamamlananları Temizle */}
      {items.some(it => it.completed) && (
        <View style={styles.footerRow}>
          <Pressable onPress={handleClearCompleted}>
            <Text style={styles.clearCompletedText}>Alınanları Listeden Temizle</Text>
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
  addToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: {
    opacity: 0.7,
  },
  addForm: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    gap: 10,
  },
  nameInput: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    fontSize: 14,
    color: mobileTheme.colors.text,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  addFormBottomRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  amountInputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  amountInput: {
    flex: 1,
    fontSize: 14,
    color: mobileTheme.colors.text,
    height: 34,
  },
  currencySuffix: {
    fontSize: 13,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 16,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    color: mobileTheme.colors.onPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  filterChips: {
    flexDirection: "row",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  filterChipActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  filterChipText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  totalEstimatedText: {
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  list: {
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.sm,
  },
  itemRowCompleted: {
    opacity: 0.5,
  },
  checkboxWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  itemName: {
    fontSize: 13,
    fontWeight: "500",
    color: mobileTheme.colors.text,
    flex: 1,
  },
  itemTextCompleted: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  itemAmount: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  deleteBtn: {
    padding: 2,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 6,
  },
  emptyText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  footerRow: {
    alignItems: "flex-end",
    paddingTop: 4,
  },
  clearCompletedText: {
    fontSize: 11,
    color: mobileTheme.colors.primary,
    fontWeight: "600",
  },
}));

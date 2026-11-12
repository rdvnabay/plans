import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ListRow } from "@/components/ui/ListRow";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { useMonthSelection } from "@/features/modules";
import { formatMoney, useBudgetEntries, useCreateBudgetEntry, useDeleteBudgetEntry } from "./api";
import { BudgetBottomNav, type BudgetTab } from "./BudgetBottomNav";
import { BudgetRecordHub, getCategoryIcon } from "./BudgetRecordHub";
import {
  BudgetBillFormSheet,
  BudgetCategoryLimitsCard,
  BudgetLimitFormSheet,
  BudgetPaceCard,
  BudgetShoppingListCard,
  BudgetStatTilesCard,
  BudgetUpcomingBillsCard,
  BudgetWeeklySpendingChartCard,
  DEFAULT_BUDGET_CATEGORIES,
  INITIAL_BILLS,
  type BillItem,
  type CategoryLimitItem,
} from "./widgets";
import { mobileTheme, themedStyles } from "@/theme";

const scopes = [
  { value: "1", label: "Kişisel" },
  { value: "2", label: "Aile" },
] as const;

const QUICK_EXPENSE_PRESETS = [
  { name: "Kahve & Çay", amount: 85, category: "Yemek", icon: "cafe-outline" as const },
  { name: "Öğle Yemeği", amount: 220, category: "Yemek", icon: "fast-food-outline" as const },
  { name: "Hızlı Market", amount: 350, category: "Market", icon: "basket-outline" as const },
  { name: "Taksi / Ulaşım", amount: 160, category: "Ulaşım", icon: "car-outline" as const },
];

const QUICK_INCOME_PRESETS = [
  { name: "Maaş", amount: 35000, category: "Maaş", icon: "cash-outline" as const },
  { name: "Ek Gelir / Serbest", amount: 5000, category: "Ek Gelir", icon: "briefcase-outline" as const },
  { name: "Burs / Hediye", amount: 2000, category: "Hediye / Diğer", icon: "gift-outline" as const },
];

function formatEntryDate(dateStr: string): string {
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
    }
  } catch {
    // fallback
  }
  return dateStr;
}

/**
 * Modern Bütçe ve Kişisel Finans Ekranı.
 *
 * 5 Sekmeli Bağlamsal Gezinme & Gerçek API Verileri:
 * 1. Özet (overview): Net Bakiye, Gelir/Gider Kartı, Harcama Temposu, Alışveriş Listesi ve Son Hareketler
 * 2. Gelir (income): Gerçek Gelir Kayıtları, Toplam Gelir ve Hızlı Gelir Ekleme
 * 3. Gider (expense): Gerçek Harcama Kayıtları, Toplam Gider ve Tek Dokunuşluk Şablonlar
 * 4. Limitler (limits): Kategori Limitleri ve Yaklaşan Faturalar
 * 5. Analiz (analytics): Finansal KPI Karoları, Birikim Hedefleri ve Akıllı İçgörüler
 */
export function BudgetScreen() {
  const insets = useSafeAreaInsets();
  const selection = useMonthSelection();
  const [scope, setScope] = useState<"1" | "2">("1");
  const [activeTab, setActiveTab] = useState<BudgetTab>("overview");
  const [recordHubMode, setRecordHubMode] = useState<"expense" | "income">("expense");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [limitSheetOpen, setLimitSheetOpen] = useState(false);
  const [billSheetOpen, setBillSheetOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryLimitItem[]>(DEFAULT_BUDGET_CATEGORIES);
  const [bills, setBills] = useState<BillItem[]>(INITIAL_BILLS);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const entriesQuery = useBudgetEntries(Number(scope), selection.month);
  const deleteEntry = useDeleteBudgetEntry();
  const createEntry = useCreateBudgetEntry();

  const sortedEntries = [...(entriesQuery.data ?? [])].sort(
    (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime() || b.id.localeCompare(a.id)
  );

  const incomeEntries = sortedEntries.filter(e => e.type === 1);
  const expenseEntries = sortedEntries.filter(e => e.type === 2);
  const recentEntries = sortedEntries.slice(0, 5);

  const totalIncome = incomeEntries.reduce((acc, e) => acc + e.amount, 0);
  const totalExpense = expenseEntries.reduce((acc, e) => acc + e.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Son 7 günün günlük harcama dağılımı
  const spendingByDay = sortedEntries
    .filter(e => e.type === 2)
    .reduce<Record<string, number>>((acc, entry) => {
      const d = entry.entryDate;
      acc[d] = (acc[d] ?? 0) + entry.amount;
      return acc;
    }, {});

  const last7DaysChartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayKey = d.toISOString().split("T")[0];
    const dayLabel = d.toLocaleDateString("tr-TR", { weekday: "short" });
    return {
      day: dayLabel,
      amount: spendingByDay[dayKey] ?? 0,
    };
  });

  const monthLabel = selection.month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  const handleDeleteEntry = (id: string, category: string, amount: number, type: number) => {
    deleteEntry.mutate(id, {
      onSuccess: () => {
        setToast({
          id: `delete-${Date.now()}`,
          message: `${category} (${formatMoney(amount)}) ${type === 1 ? "gelir" : "gider"} kaydı silindi.`,
        });
      },
      onError: err => {
        setToast({
          id: `err-${Date.now()}`,
          message: `Silinemedi: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`,
        });
      },
    });
  };

  const handleQuickExpense = (name: string, amount: number, category: string) => {
    createEntry.mutate(
      {
        scope: Number(scope),
        type: 2,
        amount,
        category,
        description: name,
        entryDate: selection.selectedDate,
      },
      {
        onSuccess: () => {
          setToast({
            id: `quick-${Date.now()}`,
            message: `“${name}” (${formatMoney(amount)}) harcaması kaydedildi.`,
          });
        },
        onError: err => {
          setToast({
            id: `err-${Date.now()}`,
            message: `Eklenemedi: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`,
          });
        },
      }
    );
  };

  const handleQuickIncome = (name: string, amount: number, category: string) => {
    createEntry.mutate(
      {
        scope: Number(scope),
        type: 1,
        amount,
        category,
        description: name,
        entryDate: selection.selectedDate,
      },
      {
        onSuccess: () => {
          setToast({
            id: `quick-inc-${Date.now()}`,
            message: `“${name}” (+${formatMoney(amount)}) geliri kaydedildi.`,
          });
        },
        onError: err => {
          setToast({
            id: `err-${Date.now()}`,
            message: `Eklenemedi: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`,
          });
        },
      }
    );
  };

  const handleUpdateLimit = (
    categoryKey: string,
    newLimit: number,
    categoryMeta: { name: string; icon: keyof typeof Ionicons.glyphMap }
  ) => {
    setCategories(prev => {
      const exists = prev.some(c => c.key === categoryKey);
      if (exists) {
        return prev.map(c => (c.key === categoryKey ? { ...c, limit: newLimit } : c));
      }
      return [
        ...prev,
        {
          key: categoryKey,
          name: categoryMeta.name,
          spent: 0,
          limit: newLimit,
          icon: categoryMeta.icon,
        },
      ];
    });
    setToast({
      id: `limit-${Date.now()}`,
      message: `${categoryMeta.name} limiti ${newLimit.toLocaleString("tr-TR")} ₺ olarak güncellendi.`,
    });
  };

  const handleAddBill = (newBill: Omit<BillItem, "id">) => {
    const item: BillItem = {
      ...newBill,
      id: `bill-${Date.now()}`,
    };
    setBills(prev => [item, ...prev]);
    setToast({
      id: `bill-${Date.now()}`,
      message: `“${item.name}” (${item.amount.toLocaleString("tr-TR")} ₺) faturası eklendi.`,
    });
  };

  const fabLabel =
    activeTab === "income"
      ? "Gelir Ekle"
      : activeTab === "expense"
        ? "Gider Ekle"
        : activeTab === "limits"
          ? "Limit Belirle"
          : activeTab === "bills"
            ? "Fatura Ekle"
            : "Gelir veya Gider Ekle";

  const fabHint =
    activeTab === "income"
      ? "Yeni gelir kaydı ekler"
      : activeTab === "expense"
        ? "Yeni harcama kaydı ekler"
        : activeTab === "limits"
          ? "Kategori harcama limiti belirler"
          : activeTab === "bills"
            ? "Yeni fatura veya abonelik ekler"
            : "Yeni harcama veya gelir kaydı ekler";

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <Screen>
          <ScreenHeader showBack title="Bütçe & Harcama" subtitle={`${monthLabel} ayı gelir ve gider yönetimi`} />

          {/* Kapsam & Ay Seçimi Kontrol Barı */}
          <View style={styles.headerControls}>
            <SegmentedControl options={scopes} value={scope} onChange={setScope} />
            <View style={styles.monthSelector}>
              <IconButton
                icon="chevron-back"
                label="Önceki ay"
                variant="plain"
                onPress={() => selection.setMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1, 12))}
              />
              <View style={styles.monthTitleWrapper}>
                <Ionicons name="calendar-outline" size={15} color={mobileTheme.colors.primary} />
                <Text style={styles.monthTitleText}>{monthLabel}</Text>
              </View>
              <IconButton
                icon="chevron-forward"
                label="Sonraki ay"
                variant="plain"
                onPress={() => selection.setMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1, 12))}
              />
            </View>
          </View>

          {/* 1. ÖZET SEKME */}
          {activeTab === "overview" && (
            <View style={styles.tabContent}>
              {/* Net Bakiye & Harcama Özeti */}
              <Card style={styles.summaryCard}>
                <View style={styles.netBalanceHeader}>
                  <Text style={styles.netBalanceLabel}>Net Bakiye (Kalan)</Text>
                  <Text
                    style={[
                      styles.netBalanceValue,
                      { color: netBalance >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger },
                    ]}
                  >
                    {formatMoney(netBalance)}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryColumns}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Gelirler sekmesine geç"
                    onPress={() => setActiveTab("income")}
                    style={styles.summaryCol}
                  >
                    <View style={styles.summaryLabelRow}>
                      <Ionicons name="arrow-down-circle" size={14} color={mobileTheme.colors.success} />
                      <Text style={styles.summaryColLabel}>Toplam Gelir</Text>
                    </View>
                    <Text style={[styles.summaryColValue, { color: mobileTheme.colors.success }]}>
                      +{formatMoney(totalIncome)}
                    </Text>
                  </Pressable>
                  <View style={styles.colDivider} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Giderler sekmesine geç"
                    onPress={() => setActiveTab("expense")}
                    style={styles.summaryCol}
                  >
                    <View style={styles.summaryLabelRow}>
                      <Ionicons name="arrow-up-circle" size={14} color={mobileTheme.colors.danger} />
                      <Text style={styles.summaryColLabel}>Toplam Gider</Text>
                    </View>
                    <Text style={[styles.summaryColValue, { color: mobileTheme.colors.danger }]}>
                      −{formatMoney(totalExpense)}
                    </Text>
                  </Pressable>
                </View>
              </Card>

              <BudgetPaceCard spentAmount={totalExpense} totalBudget={totalIncome} />
              <BudgetShoppingListCard />

              {/* Son Hareketler */}
              <Card>
                <SectionHeader
                  title="Son Hareketler"
                  actionLabel={entriesQuery.data && entriesQuery.data.length > 5 ? "Tümünü Gör" : undefined}
                  onAction={() => setActiveTab("expense")}
                />
                {recentEntries.length === 0 ? (
                  <Text style={styles.mutedText}>Bu ay henüz kaydedilmiş bir gelir veya harcama bulunmuyor.</Text>
                ) : (
                  recentEntries.map(entry => {
                    const isIncome = entry.type === 1;
                    return (
                      <ListRow
                        key={entry.id}
                        icon={getCategoryIcon(entry.category, entry.type)}
                        iconColor={isIncome ? mobileTheme.colors.success : mobileTheme.colors.danger}
                        iconTint={mobileTheme.colors.surfaceRaised}
                        title={entry.category}
                        subtitle={`${formatEntryDate(entry.entryDate)}${entry.description ? ` · ${entry.description}` : ""}`}
                        trailing={
                          <View style={styles.trailingActionRow}>
                            <Text style={[styles.entryAmountText, isIncome ? styles.incomeText : styles.expenseText]}>
                              {isIncome ? "+" : "−"}
                              {formatMoney(entry.amount)}
                            </Text>
                            <IconButton
                              icon="trash-outline"
                              label={`${entry.category} kaydını sil`}
                              variant="plain"
                              onPress={() => handleDeleteEntry(entry.id, entry.category, entry.amount, entry.type)}
                            />
                          </View>
                        }
                      />
                    );
                  })
                )}
              </Card>
            </View>
          )}

          {/* 2. GELİR SEKME */}
          {activeTab === "income" && (
            <View style={styles.tabContent}>
              {/* Gelir Özeti Kartı */}
              <Card style={styles.incomeHeroCard}>
                <View style={styles.heroHeader}>
                  <View style={styles.heroIconBadgeIncome}>
                    <Ionicons name="arrow-down-circle" size={22} color={mobileTheme.colors.success} />
                  </View>
                  <View style={styles.heroCopy}>
                    <Text style={styles.heroTitle}>Aylık Toplam Gelir</Text>
                    <Text style={styles.heroSubtitle}>
                      {incomeEntries.length === 0
                        ? "Kayıtlı gelir hareketi yok"
                        : `${incomeEntries.length} adet gelir kaydı`}
                    </Text>
                  </View>
                </View>
                <Text style={styles.incomeHeroAmount}>+{formatMoney(totalIncome)}</Text>
              </Card>

              {/* Hızlı Gelir Şablonları */}
              <Card>
                <SectionHeader title="Tek Dokunuşla Hızlı Gelir" />
                <Text style={styles.cardHelperText}>
                  Test için sık kullanılan gelir türlerini tek dokunuşla ekleyebilirsiniz.
                </Text>
                <View style={styles.quickPresetsGrid}>
                  {QUICK_INCOME_PRESETS.map(preset => (
                    <Pressable
                      key={preset.name}
                      accessibilityRole="button"
                      accessibilityLabel={`${preset.name} ${preset.amount} TL ekle`}
                      disabled={createEntry.isPending}
                      onPress={() => handleQuickIncome(preset.name, preset.amount, preset.category)}
                      style={({ pressed }) => [styles.quickPresetBtn, pressed && styles.pressed]}
                    >
                      <View style={styles.presetIconRow}>
                        <Ionicons name={preset.icon} size={16} color={mobileTheme.colors.success} />
                        <Text style={styles.quickPresetName}>{preset.name}</Text>
                      </View>
                      <Text style={[styles.quickPresetAmount, { color: mobileTheme.colors.success }]}>
                        +{formatMoney(preset.amount)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </Card>

              {/* Gelir Kalemleri Listesi */}
              <Card>
                <SectionHeader
                  title="Gelir Kayıtları"
                  trailing={
                    incomeEntries.length > 0 ? (
                      <Text style={styles.headerCount}>{incomeEntries.length} kayıt</Text>
                    ) : undefined
                  }
                />
                {incomeEntries.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="cash-outline" size={40} color={mobileTheme.colors.textMuted} />
                    <Text style={styles.emptyTitle}>Henüz gelir kaydı yok</Text>
                    <Text style={styles.emptyDescription}>
                      Bu ay için sağ alttaki + butonuna dokunarak gelir ekleyebilirsin.
                    </Text>
                  </View>
                ) : (
                  incomeEntries.map(entry => (
                    <ListRow
                      key={entry.id}
                      icon={getCategoryIcon(entry.category, 1)}
                      iconColor={mobileTheme.colors.success}
                      iconTint={mobileTheme.colors.surfaceRaised}
                      title={entry.category}
                      subtitle={`${formatEntryDate(entry.entryDate)}${entry.description ? ` · ${entry.description}` : ""}`}
                      trailing={
                        <View style={styles.trailingActionRow}>
                          <Text style={styles.incomeText}>+{formatMoney(entry.amount)}</Text>
                          <IconButton
                            icon="trash-outline"
                            label={`${entry.category} kaydını sil`}
                            variant="plain"
                            onPress={() => handleDeleteEntry(entry.id, entry.category, entry.amount, 1)}
                          />
                        </View>
                      }
                    />
                  ))
                )}
              </Card>
            </View>
          )}

          {/* 3. GİDER SEKME */}
          {activeTab === "expense" && (
            <View style={styles.tabContent}>
              {/* Gider Özeti Kartı */}
              <Card style={styles.expenseHeroCard}>
                <View style={styles.heroHeader}>
                  <View style={styles.heroIconBadgeExpense}>
                    <Ionicons name="arrow-up-circle" size={22} color={mobileTheme.colors.danger} />
                  </View>
                  <View style={styles.heroCopy}>
                    <Text style={styles.heroTitle}>Aylık Toplam Harcama</Text>
                    <Text style={styles.heroSubtitle}>
                      {expenseEntries.length === 0
                        ? "Kayıtlı harcama yok"
                        : `${expenseEntries.length} adet harcama kaydı`}
                    </Text>
                  </View>
                </View>
                <Text style={styles.expenseHeroAmount}>−{formatMoney(totalExpense)}</Text>
              </Card>

              {/* Hızlı Harcama Şablonları */}
              <Card>
                <SectionHeader title="Tek Dokunuşla Hızlı Harcama" />
                <Text style={styles.cardHelperText}>
                  Günlük küçük harcamaları tek dokunuşla bütçene kaydedebilirsin.
                </Text>
                <View style={styles.quickPresetsGrid}>
                  {QUICK_EXPENSE_PRESETS.map(preset => (
                    <Pressable
                      key={preset.name}
                      accessibilityRole="button"
                      accessibilityLabel={`${preset.name} ${preset.amount} TL ekle`}
                      disabled={createEntry.isPending}
                      onPress={() => handleQuickExpense(preset.name, preset.amount, preset.category)}
                      style={({ pressed }) => [styles.quickPresetBtn, pressed && styles.pressed]}
                    >
                      <View style={styles.presetIconRow}>
                        <Ionicons name={preset.icon} size={16} color={mobileTheme.colors.primary} />
                        <Text style={styles.quickPresetName}>{preset.name}</Text>
                      </View>
                      <Text style={[styles.quickPresetAmount, { color: mobileTheme.colors.danger }]}>
                        −{formatMoney(preset.amount)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </Card>

              {/* Harcama Kalemleri Listesi */}
              <Card>
                <SectionHeader
                  title="Harcama Kayıtları"
                  trailing={
                    expenseEntries.length > 0 ? (
                      <Text style={styles.headerCount}>{expenseEntries.length} kayıt</Text>
                    ) : undefined
                  }
                />
                {expenseEntries.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="card-outline" size={40} color={mobileTheme.colors.textMuted} />
                    <Text style={styles.emptyTitle}>Henüz harcama kaydı yok</Text>
                    <Text style={styles.emptyDescription}>
                      Bu ay için sağ alttaki + butonuna dokunarak harcama ekleyebilirsin.
                    </Text>
                  </View>
                ) : (
                  expenseEntries.map(entry => (
                    <ListRow
                      key={entry.id}
                      icon={getCategoryIcon(entry.category, 2)}
                      iconColor={mobileTheme.colors.danger}
                      iconTint={mobileTheme.colors.surfaceRaised}
                      title={entry.category}
                      subtitle={`${formatEntryDate(entry.entryDate)}${entry.description ? ` · ${entry.description}` : ""}`}
                      trailing={
                        <View style={styles.trailingActionRow}>
                          <Text style={styles.expenseText}>−{formatMoney(entry.amount)}</Text>
                          <IconButton
                            icon="trash-outline"
                            label={`${entry.category} kaydını sil`}
                            variant="plain"
                            onPress={() => handleDeleteEntry(entry.id, entry.category, entry.amount, 2)}
                          />
                        </View>
                      }
                    />
                  ))
                )}
              </Card>
            </View>
          )}

          {/* 4. FATURALAR SEKME */}
          {activeTab === "bills" && (
            <View style={styles.tabContent}>
              <BudgetUpcomingBillsCard
                bills={bills}
                title="Aylık Faturalar & Abonelikler"
                subtitle="Düzenli ödemeler, abonelik takibi ve son ödeme tarihleri"
              />
            </View>
          )}

          {/* 5. LİMİTLER SEKME */}
          {activeTab === "limits" && (
            <View style={styles.tabContent}>
              <BudgetCategoryLimitsCard categories={categories} />
            </View>
          )}

          {/* 6. ANALİZ SEKME */}
          {activeTab === "analytics" && (
            <View style={styles.tabContent}>
              <BudgetStatTilesCard
                totalIncome={totalIncome}
                totalExpense={totalExpense}
                incomeCount={incomeEntries.length}
                expenseCount={expenseEntries.length}
              />
              <BudgetWeeklySpendingChartCard data={last7DaysChartData} />
            </View>
          )}

          {/* FAB için alt kaydırma payı */}
          <View style={{ height: 72 }} />
        </Screen>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu */}
        <FloatingActionButton
          label={fabLabel}
          hint={fabHint}
          onPress={() => {
            if (activeTab === "limits") {
              setLimitSheetOpen(true);
            } else if (activeTab === "bills") {
              setBillSheetOpen(true);
            } else {
              if (activeTab === "income") {
                setRecordHubMode("income");
              } else if (activeTab === "expense") {
                setRecordHubMode("expense");
              }
              setRecordHubOpen(true);
            }
          }}
          bottomOffset={68 + insets.bottom + 16}
        />

        {/* Bağlamsal Alt Gezinme Barı */}
        <BudgetBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

        {/* Kategori Limit Belirleme Paneli */}
        <Sheet visible={limitSheetOpen} title="Kategori Limiti Belirle" onClose={() => setLimitSheetOpen(false)}>
          <BudgetLimitFormSheet
            categories={categories}
            onSaveLimit={handleUpdateLimit}
            onClose={() => setLimitSheetOpen(false)}
          />
        </Sheet>

        {/* Fatura / Abonelik Ekleme Paneli */}
        <Sheet visible={billSheetOpen} title="Yeni Fatura & Abonelik Ekle" onClose={() => setBillSheetOpen(false)}>
          <BudgetBillFormSheet onSaveBill={handleAddBill} onClose={() => setBillSheetOpen(false)} />
        </Sheet>

        {/* Tek Merkezli Hızlı Kayıt Merkezi (Gelir / Gider) */}
        <Sheet
          visible={recordHubOpen}
          title={
            recordHubMode === "income"
              ? "Gelir Kaydı Ekle"
              : activeTab === "expense"
                ? "Harcama Kaydı Ekle"
                : "Hızlı İşlem & Kayıt Merkezi"
          }
          onClose={() => setRecordHubOpen(false)}
        >
          <BudgetRecordHub
            key={`${recordHubMode}-${activeTab}-${recordHubOpen ? "open" : "closed"}`}
            initialMode={recordHubMode}
            lockMode={activeTab === "income" || activeTab === "expense"}
            scope={Number(scope)}
            entryDate={selection.selectedDate}
            onDone={message => {
              setRecordHubOpen(false);
              setToast({ id: `budget-${Date.now()}`, message });
            }}
          />
        </Sheet>

        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  tabContent: {
    gap: 16,
    paddingBottom: 32,
  },
  headerControls: {
    gap: 10,
    marginBottom: 4,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  monthTitleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  monthTitleText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  summaryCard: {
    gap: 14,
  },
  netBalanceHeader: {
    alignItems: "center",
    gap: 4,
  },
  netBalanceLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 13,
  },
  netBalanceValue: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: mobileTheme.colors.border,
  },
  summaryColumns: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryCol: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  summaryLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  summaryColLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 12,
  },
  summaryColValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
  },
  colDivider: {
    width: 1,
    height: 32,
    backgroundColor: mobileTheme.colors.border,
  },
  incomeHeroCard: {
    gap: 14,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
  },
  expenseHeroCard: {
    gap: 14,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  heroIconBadgeIncome: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconBadgeExpense: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCopy: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 13,
  },
  heroSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  incomeHeroAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.success,
    letterSpacing: -0.5,
  },
  expenseHeroAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: mobileTheme.colors.danger,
    letterSpacing: -0.5,
  },
  cardHelperText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  quickPresetsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickPresetBtn: {
    width: "48%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  presetIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickPresetName: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    fontSize: 12,
  },
  quickPresetAmount: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    fontSize: 13,
  },
  pressed: {
    opacity: 0.7,
  },
  headerCount: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 15,
  },
  emptyDescription: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 24,
    fontSize: 13,
    lineHeight: 18,
  },
  trailingActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  entryAmountText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
  },
  incomeText: {
    color: mobileTheme.colors.success,
    fontWeight: "700",
  },
  expenseText: {
    color: mobileTheme.colors.danger,
    fontWeight: "700",
  },
  mutedText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    paddingVertical: 8,
  },
}));

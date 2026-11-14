import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { IconButton } from "@/components/ui/IconButton";
import { ListRow } from "@/components/ui/ListRow";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { useMonthSelection } from "@/features/modules";
import { formatMoney, useBudgetEntries, useDeleteBudgetEntry } from "./api";
import { BudgetBottomNav, type BudgetTab } from "./BudgetBottomNav";
import { BudgetRecordHub, getCategoryIcon } from "./BudgetRecordHub";
import {
  BudgetCategoryLimitsCard,
  BudgetPaceCard,
  BudgetShoppingListCard,
  BudgetStatTilesCard,
  BudgetUpcomingBillsCard,
  BudgetWeeklySpendingChartCard,
} from "./widgets";
import { mobileTheme, themedStyles } from "@/theme";

const scopes = [
  { value: "1", label: "Kişisel" },
  { value: "2", label: "Aile" },
] as const;

const BUDGET_TABS: readonly BudgetTab[] = ["overview", "income", "expense", "bills", "limits", "analytics"];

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
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const entriesQuery = useBudgetEntries(Number(scope), selection.month);
  const deleteEntry = useDeleteBudgetEntry();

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

  const fabLabel =
    activeTab === "income" ? "Gelir Ekle" : activeTab === "expense" ? "Gider Ekle" : "Gelir veya Gider Ekle";

  const fabHint =
    activeTab === "income"
      ? "Yeni gelir kaydı ekler"
      : activeTab === "expense"
        ? "Yeni harcama kaydı ekler"
        : "Yeni harcama veya gelir kaydı ekler";

  const showFab = activeTab === "overview" || activeTab === "income" || activeTab === "expense";

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          <OfflineBanner />
          <View style={styles.headerWrapper}>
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
          </View>

          <TabPager tabs={BUDGET_TABS} activeTab={activeTab} onSelectTab={setActiveTab}>
            {tab => (
              <ScrollView
                contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* 1. ÖZET SEKME */}
                {tab === "overview" && (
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
                                  <Text
                                    style={[styles.entryAmountText, isIncome ? styles.incomeText : styles.expenseText]}
                                  >
                                    {isIncome ? "+" : "−"}
                                    {formatMoney(entry.amount)}
                                  </Text>
                                  <IconButton
                                    icon="trash-outline"
                                    label={`${entry.category} kaydını sil`}
                                    variant="plain"
                                    onPress={() =>
                                      handleDeleteEntry(entry.id, entry.category, entry.amount, entry.type)
                                    }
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
                {tab === "income" && (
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
                {tab === "expense" && (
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
                {tab === "bills" && (
                  <View style={styles.tabContent}>
                    <BudgetUpcomingBillsCard
                      title="Aylık Faturalar & Abonelikler"
                      subtitle="Düzenli ödemeler, abonelik takibi ve son ödeme tarihleri"
                    />
                  </View>
                )}

                {/* 5. LİMİTLER SEKME */}
                {tab === "limits" && (
                  <View style={styles.tabContent}>
                    <BudgetCategoryLimitsCard />
                  </View>
                )}

                {/* 6. ANALİZ SEKME */}
                {tab === "analytics" && (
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
              </ScrollView>
            )}
          </TabPager>
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu */}
        {showFab && (
          <FloatingActionButton
            label={fabLabel}
            hint={fabHint}
            onPress={() => {
              if (activeTab === "income") {
                setRecordHubMode("income");
              } else if (activeTab === "expense") {
                setRecordHubMode("expense");
              }
              setRecordHubOpen(true);
            }}
            bottomOffset={68 + insets.bottom + 16}
          />
        )}

        {/* Bağlamsal Alt Gezinme Barı */}
        <BudgetBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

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
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16, gap: 16 },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 16 },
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

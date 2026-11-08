import { useCallback, useState } from "react";
import { View } from "react-native";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { BudgetBottomNav, type BudgetTab } from "./BudgetBottomNav";
import { BudgetRecordHub } from "./BudgetRecordHub";
import {
  BudgetCategoryLimitsCard,
  BudgetDailySafeSpendCard,
  BudgetFinancialHealthCard,
  BudgetNetWorthCard,
  BudgetPaceCard,
  BudgetQuickEntryCard,
  BudgetSavingsGoalsCard,
  BudgetSmartInsightsCard,
  BudgetStatTilesCard,
  BudgetUpcomingBillsCard,
  BudgetWeeklySpendingChartCard,
} from "./widgets";
import { themedStyles } from "@/theme";

/**
 * Modern Bütçe ve Kişisel Finans Ekranı.
 *
 * 4 Sekmeli Bağlamsal Alt Gezinme & Tek Merkezli Kayıt Hub'ı:
 * 1. Özet (overview): Harcama Temposu, Günlük Güvenli Harcama, Haftalık Harcama Grafiği
 * 2. Limitler (limits): Kategori Limitleri, Yaklaşan Faturalar
 * 3. (+) Butonu: BudgetRecordHub (Gider Ekle & Gelir Ekle)
 * 4. Varlık (wealth): Birikim Hedefleri, Net Varlık Dağılımı, Finansal Sağlık Skoru
 * 5. Analiz (analytics): Finansal KPI Karoları, Akıllı İçgörüler & Tasarruf Önerileri
 */
export function BudgetScreen() {
  const [activeTab, setActiveTab] = useState<BudgetTab>("overview");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <Screen>
          <ScreenHeader showBack title="Bütçe" subtitle="Aylık gelir, gider, harcama temposu ve birikim hedeflerin." />

          {/* Sekme İçerikleri */}
          {activeTab === "overview" && (
            <View style={styles.tabContent}>
              <BudgetPaceCard />
              <BudgetDailySafeSpendCard />
              <BudgetWeeklySpendingChartCard />
              <BudgetQuickEntryCard />
            </View>
          )}

          {activeTab === "limits" && (
            <View style={styles.tabContent}>
              <BudgetCategoryLimitsCard />
              <BudgetUpcomingBillsCard />
            </View>
          )}

          {activeTab === "wealth" && (
            <View style={styles.tabContent}>
              <BudgetSavingsGoalsCard />
              <BudgetNetWorthCard />
              <BudgetFinancialHealthCard />
            </View>
          )}

          {activeTab === "analytics" && (
            <View style={styles.tabContent}>
              <BudgetStatTilesCard />
              <BudgetSmartInsightsCard />
            </View>
          )}
        </Screen>

        {/* Bağlamsal Alt Gezinme Barı */}
        <BudgetBottomNav activeTab={activeTab} onSelectTab={setActiveTab} onQuickAdd={() => setRecordHubOpen(true)} />

        {/* Tek Merkezli Hızlı Kayıt Merkezi */}
        <Sheet visible={recordHubOpen} title="Hızlı İşlem & Kayıt Merkezi" onClose={() => setRecordHubOpen(false)}>
          <BudgetRecordHub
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
}));

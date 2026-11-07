import { useState } from "react";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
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

const budgetTabs = [
  { value: "overview", label: "Genel" },
  { value: "limits", label: "Limit & Fatura" },
  { value: "wealth", label: "Varlık & Hedef" },
] as const;

type BudgetTab = (typeof budgetTabs)[number]["value"];

/**
 * Modern Bütçe ve Kişisel Finans Ekranı.
 * Copilot Money ve YNAB esintili glanceable finans gösterge panosu.
 */
export function BudgetScreen() {
  const [activeTab, setActiveTab] = useState<BudgetTab>("overview");

  return (
    <Screen>
      <ScreenHeader showBack title="Bütçe" subtitle="Aylık gelir, gider, harcama temposu ve birikim hedeflerin." />

      {/* Hero Temposu & KPI Karoları */}
      <BudgetPaceCard />
      <BudgetStatTilesCard />

      {/* Bölüm Seçici */}
      <SegmentedControl options={budgetTabs} value={activeTab} onChange={setActiveTab} />

      {/* Seçili Bölüm İçerikleri */}
      {activeTab === "overview" && (
        <>
          <BudgetDailySafeSpendCard />
          <BudgetWeeklySpendingChartCard />
          <BudgetQuickEntryCard />
        </>
      )}

      {activeTab === "limits" && (
        <>
          <BudgetCategoryLimitsCard />
          <BudgetUpcomingBillsCard />
        </>
      )}

      {activeTab === "wealth" && (
        <>
          <BudgetSavingsGoalsCard />
          <BudgetNetWorthCard />
          <BudgetFinancialHealthCard />
          <BudgetSmartInsightsCard />
        </>
      )}
    </Screen>
  );
}

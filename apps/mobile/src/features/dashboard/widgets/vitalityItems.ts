import type { Ionicons } from "@expo/vector-icons";
import { formatDurationCompact } from "@personalhub/shared";
import type { BudgetEntryDto, DashboardSummaryDto } from "@personalhub/api-client";
import { formatMoney, netBalance } from "@/features/budget";
import { formatNet } from "@/features/exams";

export type VitalityItem = {
  key: string;
  title: string;
  value: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: "/sports" | "/exams" | "/budget";
  actionLabel: string;
};

/**
 * Spor ve sınav değerleri tüm zamanların toplamıdır (pano özeti), bütçe ise içinde bulunulan ayın bakiyesidir.
 * Son sınav neti yalnız son çalışma kayıtları arasında sınav varsa gösterilir.
 */
export function buildVitalityItems(
  summary: DashboardSummaryDto | undefined,
  entries: BudgetEntryDto[] | undefined,
  pending: { summary: boolean; budget: boolean }
): VitalityItem[] {
  const breakdown = summary?.moduleBreakdown;
  const sports = breakdown?.find(item => item.moduleKey === "sports");
  const exam = breakdown?.find(item => item.moduleKey === "exam");
  const examNet =
    summary?.recentActivities.find(activity => activity.moduleKey === "exam" && activity.netScore !== null)?.netScore ??
    null;
  const sportsWithRecords = sports !== undefined && sports.sessionCount > 0 ? sports : undefined;
  const examWithRecords = exam !== undefined && exam.sessionCount > 0 ? exam : undefined;
  const budgetWithRecords = entries !== undefined && entries.length > 0 ? entries : undefined;
  const noSummary = pending.summary ? "Yükleniyor…" : "Kayıt yok";

  return [
    {
      key: "sports",
      title: "Spor",
      value: sportsWithRecords ? formatDurationCompact(sportsWithRecords.totalMinutes) : "—",
      sub: sportsWithRecords ? `Toplam ${sportsWithRecords.sessionCount} seans` : noSummary,
      icon: "fitness-outline",
      route: "/sports",
      actionLabel: "Kaydet",
    },
    {
      key: "exams",
      title: "Sınav",
      value: examWithRecords ? formatDurationCompact(examWithRecords.totalMinutes) : "—",
      sub:
        examNet !== null
          ? `Son net ${formatNet(examNet)}`
          : examWithRecords
            ? `Toplam ${examWithRecords.sessionCount} kayıt`
            : noSummary,
      icon: "school-outline",
      route: "/exams",
      actionLabel: "Kaydet",
    },
    {
      key: "budget",
      title: "Bütçe",
      value: budgetWithRecords ? formatMoney(netBalance(budgetWithRecords)) : "—",
      sub: pending.budget ? "Yükleniyor…" : "Bu ay net",
      icon: "wallet-outline",
      route: "/budget",
      actionLabel: "Ekle",
    },
  ];
}

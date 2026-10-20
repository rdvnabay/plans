import { useCallback, useState } from "react";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { addDaysToKey, fromDateKey, toDateKey } from "@personalhub/shared";
import { dashboardQueryKey } from "@/features/dashboard/useDashboardSummary";

/** Alan ekranlarındaki ortak bölümler. */
export type ModuleSection = "log" | "history" | "stats";

export const statsPeriods = [
  { value: "weekly", label: "Hafta" },
  { value: "monthly", label: "Ay" },
  { value: "yearly", label: "Yıl" },
] as const;

export type StatsPeriod = (typeof statsPeriods)[number]["value"];

export function periodTitle(period: StatsPeriod): string {
  return period === "weekly" ? "Haftalık" : period === "monthly" ? "Aylık" : "Yıllık";
}

/** Günlük kayıt listesinin (Bugün → Gün akışı) sorgu kökü; her alan kaydından sonra tazelenir. */
export const activityQueryKey = ["activity"] as const;

/** Kayıttan sonra alanın kendi verisini, Bugün özetini ve günlük aktivite listesini tazeler. */
export function useRefreshAfterSave() {
  const queryClient = useQueryClient();
  return useCallback(
    (keys: QueryKey[]) =>
      Promise.all(
        [...keys, dashboardQueryKey, activityQueryKey].map(queryKey => queryClient.invalidateQueries({ queryKey }))
      ),
    [queryClient]
  );
}

/** Takvim için seçili ay ve gün. */
export function useMonthSelection() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  return { month, setMonth, selectedDate, setSelectedDate };
}

/** Ayın ilk ve son günü ("YYYY-AA-GG"). */
export function monthRange(month: Date): { from: string; to: string } {
  return {
    from: toDateKey(new Date(month.getFullYear(), month.getMonth(), 1, 12)),
    to: toDateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0, 12)),
  };
}

/** ISO tarih/saat metninden (veya Date) yerel gün anahtarı. */
export function dayKeyOf(value: string | Date): string {
  return toDateKey(new Date(value));
}

export function formatDayTitle(dateKey: string): string {
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

/** Kayıt tarihi kısa gösterimi: "Bugün", "Dün" ya da "15 Eki". */
export function formatLogDate(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "Bugün";
  if (dateKey === addDaysToKey(todayKey, -1)) return "Dün";
  return fromDateKey(dateKey).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

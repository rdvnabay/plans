import { useMutation, useQuery } from "@tanstack/react-query";
import type { BudgetEntryDto, BudgetEntryPayload } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { monthRange, useRefreshAfterSave } from "@/features/modules";

export const budgetKeys = {
  all: ["budget"] as const,
  entries: (scope: number, from: string, to: string) => ["budget", "entries", scope, from, to] as const,
};

export function useBudgetEntries(scope: number, month: Date) {
  const { from, to } = monthRange(month);
  return useQuery({
    queryKey: budgetKeys.entries(scope, from, to),
    queryFn: async () => (await mobileApi.getBudgetEntries(scope, from, to)).data,
  });
}

export function useCreateBudgetEntry() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: BudgetEntryPayload) => mobileApi.createBudgetEntry(payload),
    onSuccess: () => refresh([budgetKeys.all]),
  });
}

export function useDeleteBudgetEntry() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (id: string) => mobileApi.deleteBudgetEntry(id),
    onSuccess: () => refresh([budgetKeys.all]),
  });
}

const moneyFormatter = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

export function formatMoney(value: number): string {
  return moneyFormatter.format(value);
}

/** Gelir eksi gider; negatif olabilir. */
export function netBalance(entries: readonly Pick<BudgetEntryDto, "type" | "amount">[]): number {
  return entries.reduce((total, entry) => total + (entry.type === 1 ? entry.amount : -entry.amount), 0);
}

/** "1.250,5" veya "1250.5" → 1250.5; geçersizse NaN. */
export function parseAmount(text: string): number {
  const normalized = text
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  return normalized ? Number(normalized) : Number.NaN;
}

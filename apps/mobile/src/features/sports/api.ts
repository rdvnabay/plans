import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateSportSessionPayload } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave, type StatsPeriod } from "@/features/modules/shared";

export const sportsKeys = {
  all: ["sports"] as const,
  summary: ["sports", "summary"] as const,
  calendar: (year: number, month: number) => ["sports", "calendar", year, month] as const,
  analytics: (period: StatsPeriod) => ["sports", "analytics", period] as const,
};

export function useSportsSummary() {
  return useQuery({ queryKey: sportsKeys.summary, queryFn: async () => (await mobileApi.getSportsSummary()).data });
}

export function useSportsCalendar(month: Date) {
  const year = month.getFullYear();
  const monthNumber = month.getMonth() + 1;
  return useQuery({
    queryKey: sportsKeys.calendar(year, monthNumber),
    queryFn: async () => (await mobileApi.getSportsCalendar(year, monthNumber)).data,
  });
}

export function useSportsAnalytics(period: StatsPeriod, enabled: boolean) {
  return useQuery({
    queryKey: sportsKeys.analytics(period),
    queryFn: async () => (await mobileApi.getSportsAnalytics(period)).data,
    enabled,
  });
}

export function useRecordSportSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: CreateSportSessionPayload) => mobileApi.recordSportSession(payload),
    onSuccess: () => refresh([sportsKeys.all]),
  });
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateSportSessionPayload } from "@personalhub/api-client";
import { mobileApi, type UpdateSportSessionPayload } from "@/api/client";
import { useRefreshAfterSave, type StatsPeriod } from "@/features/modules/shared";
import type { SportPlan } from "@/features/sports/sportsStats";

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
    mutationFn: async (payload: CreateSportSessionPayload) => (await mobileApi.recordSportSession(payload)).data,
    onSuccess: () => refresh([sportsKeys.all]),
  });
}

/** Var olan kaydı günceller (bugünkü antrenmana ekleme ya da "Geri al" ile eski haline döndürme). */
export function useUpdateSportSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSportSessionPayload }) =>
      (await mobileApi.updateSportSession(id, payload)).data,
    onSuccess: () => refresh([sportsKeys.all]),
  });
}

/** "Geri al" için kaydı siler. */
export function useDeleteSportSession() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (sessionId: string) => mobileApi.deleteSportSession(sessionId),
    onSuccess: () => refresh([sportsKeys.all]),
  });
}

// ─── Cihazda tutulan tercihler: haftalık hareket hedefi ve haftalık program ─────────────

const preferencesKey = "personalhub.mobile.sports.v1";
export const sportsPreferencesKey = ["sports-preferences"] as const;

export type SportsPreferences = { weeklyMinutesGoal: number | null; plans: SportPlan[] };

const emptyPreferences: SportsPreferences = { weeklyMinutesGoal: null, plans: [] };

function parsePlan(value: unknown): SportPlan | null {
  if (!value || typeof value !== "object") return null;
  const { id, branch, weekdays, minutes } = value as Record<string, unknown>;
  if (typeof id !== "string" || typeof branch !== "string" || !branch.trim() || !Array.isArray(weekdays)) return null;
  const days = [
    ...new Set(weekdays.filter((day): day is number => Number.isInteger(day) && day >= 0 && day <= 6)),
  ].sort((a, b) => a - b);
  if (days.length === 0) return null;
  return {
    id,
    branch,
    weekdays: days,
    minutes: typeof minutes === "number" && minutes > 0 ? Math.round(minutes) : null,
  };
}

export function parseSportsPreferences(raw: string | null): SportsPreferences {
  try {
    if (!raw) return emptyPreferences;
    const parsed = JSON.parse(raw) as { weeklyMinutesGoal?: unknown; plans?: unknown };
    const goal = parsed.weeklyMinutesGoal;
    return {
      weeklyMinutesGoal: typeof goal === "number" && Number.isFinite(goal) && goal > 0 ? Math.round(goal) : null,
      plans: Array.isArray(parsed.plans)
        ? parsed.plans.map(parsePlan).filter((plan): plan is SportPlan => plan !== null)
        : [],
    };
  } catch {
    return emptyPreferences;
  }
}

export function useSportsPreferences() {
  return useQuery({
    queryKey: sportsPreferencesKey,
    queryFn: async () => parseSportsPreferences(await AsyncStorage.getItem(preferencesKey)),
    staleTime: Infinity,
  });
}

export function useUpdateSportsPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: SportsPreferences) => AsyncStorage.setItem(preferencesKey, JSON.stringify(next)),
    onMutate: async (next: SportsPreferences) => {
      await queryClient.cancelQueries({ queryKey: sportsPreferencesKey });
      const previous = queryClient.getQueryData<SportsPreferences>(sportsPreferencesKey);
      queryClient.setQueryData(sportsPreferencesKey, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(sportsPreferencesKey, context.previous);
    },
  });
}

/** Çıkışta: hareket hedefi ve haftalık program hesaba aittir; sonraki hesap görmesin (MSEC-05). */
export async function clearSportsPreferences(): Promise<void> {
  try {
    await AsyncStorage.removeItem(preferencesKey);
  } catch {
    // Silinemezse açılışta oturum yoksa yeniden silinir (AuthSession).
  }
}

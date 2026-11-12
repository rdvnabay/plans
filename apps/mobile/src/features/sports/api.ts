import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateSportSessionPayload, SportsPreferencesDto } from "@personalhub/api-client";
import { mobileApi, type UpdateSportSessionPayload } from "@/api/client";
import { isTransientError } from "@/api/errors";
import { useRefreshAfterSave, type StatsPeriod } from "@/features/modules";
import type { SportPlan } from "@/features/sports/sportsStats";
import { clearSportsBranchPreferences } from "./sportsBranchPreferences";

export const sportsKeys = {
  all: ["sports"] as const,
  summary: ["sports", "summary"] as const,
  preferences: ["sports", "preferences"] as const,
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
const preferencesMigratedKey = "personalhub.mobile.sports-migrated.v1";
export const sportsPreferencesKey = sportsKeys.preferences;
let sportsPreferencesMutationVersion = 0;
let sportsPreferencesWriteQueue: Promise<void> = Promise.resolve();

export type SportsPreferences = SportsPreferencesDto;

const emptyPreferences: SportsPreferences = { weeklyMinutesGoal: null, plans: [] };

function parsePlan(value: unknown): SportPlan | null {
  if (!value || typeof value !== "object") return null;
  const { id, branch, weekdays, minutes } = value as Record<string, unknown>;
  if (typeof id !== "string" || !id.trim() || typeof branch !== "string" || !branch.trim() || !Array.isArray(weekdays))
    return null;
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
    queryFn: getSportsPreferences,
  });
}

async function getSportsPreferences(): Promise<SportsPreferences> {
  const mutationVersion = sportsPreferencesMutationVersion;
  const [stored, migrationComplete] = await Promise.all([
    AsyncStorage.getItem(preferencesKey),
    AsyncStorage.getItem(preferencesMigratedKey),
  ]);

  try {
    const remote = (await mobileApi.getSportsPreferences()).data;
    if (migrationComplete === "true") return remote;

    const legacy = stored ? parseSportsPreferences(stored) : emptyPreferences;
    const hasLegacyPreferences = legacy.weeklyMinutesGoal !== null || legacy.plans.length > 0;
    if (!hasLegacyPreferences) {
      await finishSportsPreferencesMigration();
      return remote;
    }

    const plansById = new Map(remote.plans.map(plan => [plan.id, plan]));
    for (const plan of legacy.plans) plansById.set(plan.id, plan);
    const merged: SportsPreferences = {
      weeklyMinutesGoal: legacy.weeklyMinutesGoal ?? remote.weeklyMinutesGoal,
      plans: [...plansById.values()],
    };
    if (mutationVersion !== sportsPreferencesMutationVersion) return remote;
    const saved = JSON.stringify(merged) === JSON.stringify(remote) ? remote : await writeSportsPreferences(merged);
    await finishSportsPreferencesMigration();
    return saved;
  } catch (error) {
    if (migrationComplete !== "true" && stored && isTransientError(error)) return parseSportsPreferences(stored);
    throw error;
  }
}

function writeSportsPreferences(next: SportsPreferences): Promise<SportsPreferences> {
  const write = sportsPreferencesWriteQueue
    .catch(() => undefined)
    .then(async () => (await mobileApi.updateSportsPreferences(next)).data);
  sportsPreferencesWriteQueue = write.then(
    () => undefined,
    () => undefined
  );
  return write;
}

async function finishSportsPreferencesMigration(): Promise<void> {
  await AsyncStorage.setItem(preferencesMigratedKey, "true");
  await AsyncStorage.removeItem(preferencesKey);
}

export function useUpdateSportsPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: writeSportsPreferences,
    onMutate: async (next: SportsPreferences) => {
      sportsPreferencesMutationVersion += 1;
      await queryClient.cancelQueries({ queryKey: sportsPreferencesKey });
      const previous = queryClient.getQueryData<SportsPreferences>(sportsPreferencesKey);
      queryClient.setQueryData(sportsPreferencesKey, next);
      return { previous };
    },
    onSuccess: async saved => {
      queryClient.setQueryData(sportsPreferencesKey, saved);
      await finishSportsPreferencesMigration();
    },
    onError: (_error, _next, context) => {
      if (context?.previous) {
        queryClient.setQueryData(sportsPreferencesKey, context.previous);
      } else {
        queryClient.removeQueries({ queryKey: sportsPreferencesKey, exact: true });
      }
    },
  });
}

/** Çıkışta: hareket hedefi ve haftalık program hesaba aittir; sonraki hesap görmesin (MSEC-05). */
export async function clearSportsPreferences(): Promise<void> {
  await Promise.all([
    AsyncStorage.multiRemove([preferencesKey, preferencesMigratedKey]),
    clearSportsBranchPreferences(),
  ]);
}

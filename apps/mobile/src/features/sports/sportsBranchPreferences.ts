import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { branches } from "./branches";

const storageKey = "personalhub.mobile.sports.selected-branches.v1";
export const sportsBranchPreferencesKey = ["sports-branch-preferences"] as const;

/** İlk açılışta veya henüz özelleştirme yapılmadığında önerilen varsayılan branşlar. */
export const DEFAULT_SELECTED_BRANCHES: readonly string[] = [
  "Yürüyüş",
  "Koşu",
  "Fitness / Ağırlık",
];

const validBranchNames = new Set(branches.map(b => b.name));

export function parseBranchPreferences(raw: string | null): string[] {
  if (!raw) return [...DEFAULT_SELECTED_BRANCHES];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_SELECTED_BRANCHES];
    const filtered = parsed.filter((item): item is string => typeof item === "string" && validBranchNames.has(item));
    return filtered.length > 0 ? filtered : [...DEFAULT_SELECTED_BRANCHES];
  } catch {
    return [...DEFAULT_SELECTED_BRANCHES];
  }
}

export function useSportsBranchPreferences() {
  return useQuery({
    queryKey: sportsBranchPreferencesKey,
    queryFn: async () => parseBranchPreferences(await AsyncStorage.getItem(storageKey)),
    staleTime: Infinity,
  });
}

export function useUpdateSportsBranchPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: string[]) => AsyncStorage.setItem(storageKey, JSON.stringify(next)),
    onMutate: async (next: string[]) => {
      await queryClient.cancelQueries({ queryKey: sportsBranchPreferencesKey });
      const previous = queryClient.getQueryData<string[]>(sportsBranchPreferencesKey);
      queryClient.setQueryData(sportsBranchPreferencesKey, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) {
        queryClient.setQueryData(sportsBranchPreferencesKey, context.previous);
      }
    },
  });
}

/** Çıkışta: ilgilenilen spor dalları hesaba aittir; sonraki oturum görmesin (MSEC-05). */
export async function clearSportsBranchPreferences(): Promise<void> {
  await AsyncStorage.removeItem(storageKey);
}

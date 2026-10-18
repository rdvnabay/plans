import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/** Kitaplar alanının cihazda tutulan tercihleri. */
export type LibraryPreferences = {
  /** Haftalık sayfa hedefi (son 7 gün); `null` = hedef yok. */
  weeklyPagesGoal: number | null;
};

const storageKey = "personalhub.mobile.library.v1";
export const libraryPreferencesKey = ["library-preferences"] as const;

export function parseLibraryPreferences(raw: string | null): LibraryPreferences {
  try {
    const parsed = raw ? (JSON.parse(raw) as { weeklyPagesGoal?: unknown }) : {};
    const goal = parsed.weeklyPagesGoal;
    return { weeklyPagesGoal: typeof goal === "number" && Number.isFinite(goal) && goal > 0 ? Math.round(goal) : null };
  } catch {
    return { weeklyPagesGoal: null };
  }
}

export function useLibraryPreferences() {
  return useQuery({
    queryKey: libraryPreferencesKey,
    queryFn: async () => parseLibraryPreferences(await AsyncStorage.getItem(storageKey)),
    staleTime: Infinity,
  });
}

export function useUpdateLibraryPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: LibraryPreferences) => AsyncStorage.setItem(storageKey, JSON.stringify(next)),
    onMutate: async (next: LibraryPreferences) => {
      await queryClient.cancelQueries({ queryKey: libraryPreferencesKey });
      const previous = queryClient.getQueryData<LibraryPreferences>(libraryPreferencesKey);
      queryClient.setQueryData(libraryPreferencesKey, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(libraryPreferencesKey, context.previous);
    },
  });
}

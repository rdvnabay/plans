import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseReadingGoals, type ReadingGoals } from "@/features/library/readingGoals";

/** Kitaplar alanının cihazda tutulan tercihleri. */
export type LibraryPreferences = {
  /** Okuma hedefi: etkin yaklaşım ve her yaklaşımın ayrı ayarı. */
  readingGoals: ReadingGoals;
};

const storageKey = "personalhub.mobile.library.v1";
export const libraryPreferencesKey = ["library-preferences"] as const;

export function parseLibraryPreferences(raw: string | null): LibraryPreferences {
  try {
    // Eski sürüm yalnız `weeklyPagesGoal` saklıyordu; varsa haftalık yaklaşıma taşınır.
    const parsed = raw ? (JSON.parse(raw) as { readingGoals?: unknown; weeklyPagesGoal?: unknown }) : {};
    return { readingGoals: parseReadingGoals(parsed.readingGoals, parsed.weeklyPagesGoal) };
  } catch {
    return { readingGoals: parseReadingGoals(null) };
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

/** Çıkışta: okuma hedefi hesaba aittir; sonraki hesap görmesin (MSEC-05). */
export async function clearLibraryPreferences(): Promise<void> {
  try {
    await AsyncStorage.removeItem(storageKey);
  } catch {
    // Silinemezse açılışta oturum yoksa yeniden silinir (AuthSession).
  }
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isExamKind, type ExamKind } from "@personalhub/shared";

/** Kullanıcının hazırlandığı sınav için hedefi. */
export type ExamGoal = { targetNet: number | null; examDate: string | null };

export type ExamPreferences = {
  /** Hazırlanılan sınavlar; boşsa ilk açılışta sınav seçimi gösterilir. */
  exams: ExamKind[];
  /** Ekranda açık olan sınav. */
  active: ExamKind | null;
  goals: Partial<Record<ExamKind, ExamGoal>>;
};

const storageKey = "personalhub.mobile.exam-prep.v1";
export const examPreferencesKey = ["exam-preferences"] as const;
const emptyPreferences: ExamPreferences = { exams: [], active: null, goals: {} };

const isDateKey = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/** Bozuk veya eski kayıtları güvenli varsayılana indirger. */
export function parseExamPreferences(raw: string | null): ExamPreferences {
  if (!raw) return emptyPreferences;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return emptyPreferences;
    const record = parsed as { exams?: unknown; active?: unknown; goals?: unknown };
    const exams = Array.isArray(record.exams) ? [...new Set(record.exams.filter(isExamKind))] : [];
    const active = isExamKind(record.active) && exams.includes(record.active) ? record.active : (exams[0] ?? null);
    const goals: ExamPreferences["goals"] = {};
    if (record.goals && typeof record.goals === "object") {
      for (const [kind, goal] of Object.entries(record.goals as Record<string, unknown>)) {
        if (!isExamKind(kind) || !goal || typeof goal !== "object") continue;
        const { targetNet, examDate } = goal as { targetNet?: unknown; examDate?: unknown };
        goals[kind] = {
          targetNet: typeof targetNet === "number" && targetNet > 0 ? targetNet : null,
          examDate: isDateKey(examDate) ? examDate : null,
        };
      }
    }
    return { exams, active, goals };
  } catch {
    return emptyPreferences;
  }
}

export function useExamPreferences() {
  return useQuery({
    queryKey: examPreferencesKey,
    queryFn: async () => parseExamPreferences(await AsyncStorage.getItem(storageKey)),
    staleTime: Infinity,
  });
}

/** Tercihleri iyimser günceller; yazma başarısız olursa önceki hâle döner. */
export function useUpdateExamPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: ExamPreferences) => AsyncStorage.setItem(storageKey, JSON.stringify(next)),
    onMutate: async (next: ExamPreferences) => {
      await queryClient.cancelQueries({ queryKey: examPreferencesKey });
      const previous = queryClient.getQueryData<ExamPreferences>(examPreferencesKey);
      queryClient.setQueryData(examPreferencesKey, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(examPreferencesKey, context.previous);
    },
  });
}

/** Çıkışta: hazırlanılan sınavlar, hedef net ve sınav tarihi hesaba aittir; sonraki hesap görmesin (MSEC-05). */
export async function clearExamPreferences(): Promise<void> {
  try {
    await AsyncStorage.removeItem(storageKey);
  } catch {
    // Silinemezse açılışta oturum yoksa yeniden silinir (AuthSession).
  }
}

/** Sınav listesini değiştirir; açık sınav listeden çıktıysa ilk sınava geçer. */
export function withExams(preferences: ExamPreferences, exams: ExamKind[]): ExamPreferences {
  const active = preferences.active && exams.includes(preferences.active) ? preferences.active : (exams[0] ?? null);
  return { ...preferences, exams, active };
}

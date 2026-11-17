import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateLanguageProfilePayload } from "@personalhub/api-client";
import { fromDateKey } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { toPractice, type Practice, type Skill } from "@/features/language/practice";
import { useRefreshAfterSave } from "@/features/modules";

export const languageKeys = {
  all: ["language"] as const,
  profiles: ["language", "profiles"] as const,
  practices: ["language", "practices"] as const,
};

export function useLanguageProfiles() {
  return useQuery({
    queryKey: languageKeys.profiles,
    queryFn: async () => (await mobileApi.getLanguageProfiles()).data,
  });
}

/** Seçili dilin beceri pratikleri (okuma, yazma, dinleme, konuşma); yeni kayıt başta. */
export function useLanguagePractices(languageCode: string | undefined) {
  return useQuery({
    queryKey: languageKeys.practices,
    queryFn: async () => (await mobileApi.getStudySessions()).data.filter(session => session.moduleType === "language"),
    enabled: Boolean(languageCode),
    select: sessions =>
      sessions
        .map(session => toPractice(session, languageCode ?? ""))
        .filter((practice): practice is Practice => practice !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  });
}

export function useCreateLanguageProfile() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: CreateLanguageProfilePayload) => mobileApi.createLanguageProfile(payload),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

export function useUpdateLanguageLevel() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: ({ languageCode, level }: { languageCode: string; level: string }) =>
      mobileApi.updateLanguageLevel(languageCode, level),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

/** Dili listeden çıkarır; pratik geçmişi sunucuda kalır, dil yeniden eklenirse geri görünür. */
export function useDeleteLanguage() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (languageCode: string) => mobileApi.deleteLanguageProfile(languageCode),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

export type PracticeDraft = {
  languageCode: string;
  skill: Skill;
  minutes: number;
  notes?: string;
  /** Geçmiş gün için "YYYY-AA-GG". */
  dateKey?: string;
  /** Açık ISO tarih/saat; verilirse `dateKey` yerine kullanılır. */
  sessionDate?: string;
  /** Karşılanan günlük plan bloğu. */
  planBlockId?: string;
};

/** Pratiği kaydeder; oluşan kaydın kimliğini döndürür ("Geri al" için; eski API'de yoksa `null`). */
export function useRecordPractice() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (draft: PracticeDraft) => {
      // Geçmiş güne kayıt açık saat verilmezse öğlen saatiyle gönderilir; saat dilimi kaymasında gün değişmez.
      const sessionDate = draft.sessionDate ?? (draft.dateKey ? fromDateKey(draft.dateKey).toISOString() : undefined);
      const response = await mobileApi.recordLanguageSession(
        draft.languageCode,
        draft.minutes,
        draft.skill,
        draft.notes,
        sessionDate,
        draft.planBlockId
      );
      return response?.data?.id ?? null;
    },
    onSuccess: () => refresh([languageKeys.all]),
  });
}

export function useDeletePractice() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (id: string) => mobileApi.deleteExamSession(id),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

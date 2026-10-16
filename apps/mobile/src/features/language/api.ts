import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateLanguageProfilePayload, CreateVocabularyCardPayload, VocabularyCardDto } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave } from "@/features/modules/shared";

export const languageKeys = {
  all: ["language"] as const,
  profiles: ["language", "profiles"] as const,
  cards: (languageCode: string) => ["language", "cards", languageCode] as const,
};

export function useLanguageProfiles() {
  return useQuery({ queryKey: languageKeys.profiles, queryFn: async () => (await mobileApi.getLanguageProfiles()).data });
}

export function useVocabularyCards(languageCode: string | undefined) {
  return useQuery({
    queryKey: languageKeys.cards(languageCode ?? ""),
    queryFn: async () => (await mobileApi.getLanguageCards(languageCode ?? "")).data,
    enabled: Boolean(languageCode),
  });
}

export function useCreateLanguageProfile() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: CreateLanguageProfilePayload) => mobileApi.createLanguageProfile(payload),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

export function useCreateVocabularyCard() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: CreateVocabularyCardPayload) => mobileApi.createVocabularyCard(payload),
    onSuccess: () => refresh([languageKeys.all]),
  });
}

/** Kart tekrarı: SM-2 sonucu + 1 dakikalık çalışma kaydı. */
export function useReviewCard() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async ({ card, result }: { card: VocabularyCardDto; result: number }) => {
      await mobileApi.reviewVocabularyCard(card.id, result);
      await mobileApi.recordLanguageSession(card.languageCode, 1, "vocabulary-review");
    },
    onSuccess: () => refresh([languageKeys.all]),
  });
}

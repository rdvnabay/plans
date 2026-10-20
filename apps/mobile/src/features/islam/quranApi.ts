import { useMutation, useQuery } from "@tanstack/react-query";
import type { RecordQuranReadingPayload } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave } from "@/features/modules/shared";

export const quranKeys = {
  all: ["islam", "quran"] as const,
  progress: ["islam", "quran", "progress"] as const,
  range: (from: string, to: string) => ["islam", "quran", "range", from, to] as const,
  start: (date: string) => ["islam", "quran", "start", date] as const,
};

/** Genel hatim durumu: kaçıncı hatim, son sayfa, tamamlanan cüzler. */
export function useQuranProgress() {
  return useQuery({ queryKey: quranKeys.progress, queryFn: async () => (await mobileApi.getQuranProgress()).data });
}

/** Tarih aralığındaki günlük okuma kayıtları. */
export function useQuranReadings(from: string, to: string) {
  return useQuery({
    queryKey: quranKeys.range(from, to),
    queryFn: async () => (await mobileApi.getQuranReading(from, to)).data,
  });
}

/** Seçilen gün için okumaya başlanacak sayfa (önceki günlerin son sayfası). */
export function useQuranStart(date: string) {
  return useQuery({ queryKey: quranKeys.start(date), queryFn: async () => (await mobileApi.getQuranStart(date)).data });
}

export function useRecordQuranReading() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (payload: RecordQuranReadingPayload) => mobileApi.recordQuranReading(payload),
    onSuccess: () => refresh([quranKeys.all]),
  });
}

export function useDeleteQuranReading() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (id: string) => mobileApi.deleteQuranReading(id),
    onSuccess: () => refresh([quranKeys.all]),
  });
}

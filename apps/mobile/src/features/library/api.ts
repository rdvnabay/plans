import { useMutation, useQuery } from "@tanstack/react-query";
import type { RecordReadingSessionPayload } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave } from "@/features/modules/shared";

export const libraryKeys = {
  all: ["library"] as const,
  summary: ["library", "summary"] as const,
};

/** Kitap durumları (API): 1 okunacak, 2 okunuyor, 3 tamamlandı, 4 ara verildi. */
export const BOOK_STATUS = { planned: 1, reading: 2, done: 3, paused: 4 } as const;

export function statusLabel(status: number): string {
  switch (status) {
    case BOOK_STATUS.planned:
      return "Okunacak";
    case BOOK_STATUS.reading:
      return "Okunuyor";
    case BOOK_STATUS.done:
      return "Tamamlandı";
    case BOOK_STATUS.paused:
      return "Ara verildi";
    default:
      return "Bilinmiyor";
  }
}

export function useLibrarySummary(enabled = true) {
  return useQuery({ queryKey: libraryKeys.summary, queryFn: async () => (await mobileApi.getLibrarySummary()).data, enabled });
}

export function useRecordReading() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: ({ bookId, payload }: { bookId: string; payload: RecordReadingSessionPayload }) =>
      mobileApi.recordReadingSession(bookId, payload),
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

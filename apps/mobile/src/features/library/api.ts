import { useMutation, useQuery } from "@tanstack/react-query";
import type {
  BookDetailDto,
  CreateBookPayload,
  ListBooksParams,
  RecordReadingSessionPayload,
  UpdateBookPayload,
} from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useRefreshAfterSave } from "@/features/modules";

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
  return useQuery({
    queryKey: libraryKeys.summary,
    queryFn: async () => (await mobileApi.getLibrarySummary()).data,
    enabled,
  });
}

export function useBooksList(params?: ListBooksParams, enabled = true) {
  return useQuery({
    queryKey: [...libraryKeys.all, "list", params] as const,
    queryFn: () => mobileApi.listBooks(params),
    enabled,
  });
}

/** Başlatır ve eşitler: tamamlanmış bir kitap için yeni okuma döngüsü açar. */
export function useStartNewReadingCycle() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (bookId: string) => (await mobileApi.startNewReadingCycle(bookId)).data,
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

export function useRecordReading() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: ({ bookId, payload }: { bookId: string; payload: RecordReadingSessionPayload }) =>
      mobileApi.recordReadingSession(bookId, payload),
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

export function useCreateBook() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: async (payload: CreateBookPayload) => (await mobileApi.createBook(payload)).data,
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

export function useUpdateBook() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: ({ bookId, payload }: { bookId: string; payload: UpdateBookPayload }) =>
      mobileApi.updateBook(bookId, payload),
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

/** Yalnız durumu değiştirir (ör. "Okumaya başla", "Ara ver"); diğer alanlar korunur. */
export function useDeleteBook() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: (bookId: string) => mobileApi.deleteBook(bookId),
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

export function useChangeBookStatus() {
  const refresh = useRefreshAfterSave();
  return useMutation({
    mutationFn: ({ book, status, currentPage }: { book: BookDetailDto; status: number; currentPage?: number }) =>
      mobileApi.updateBook(book.id, {
        title: book.title,
        author: book.author,
        totalPages: book.totalPages,
        currentPage: currentPage ?? (status === BOOK_STATUS.done ? book.totalPages : book.currentPage),
        status,
      }),
    onSuccess: () => refresh([libraryKeys.all]),
  });
}

const DAY_MS = 86_400_000;

/**
 * Son 14 günlük okuma hızı (sayfa/gün) ve kalan sayfa için tahmini gün. Hız, o dönemdeki ilk kayıttan bugüne
 * geçen takvim günlerine bölünür; okunmayan günler de hesaba girer, tahmin iyimser kalmaz. Kayıt yoksa `null`.
 */
export function estimateFinish(
  book: BookDetailDto,
  now = new Date()
): { pagesPerDay: number; daysLeft: number } | null {
  const since = now.getTime() - 14 * DAY_MS;
  const recent = book.readingSessions.filter(session => new Date(session.createdAt).getTime() >= since);
  const pages = recent.reduce((sum, session) => sum + (session.pagesRead ?? 0), 0);
  if (recent.length === 0 || pages === 0) return null;
  const first = Math.min(...recent.map(session => new Date(session.createdAt).getTime()));
  const span = Math.max(1, Math.ceil((now.getTime() - first) / DAY_MS));
  const pagesPerDay = Math.max(1, Math.round(pages / span));
  return { pagesPerDay, daysLeft: Math.ceil((book.totalPages - book.currentPage) / pagesPerDay) };
}

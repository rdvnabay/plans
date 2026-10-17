import type { BookDetailDto } from "@personalhub/api-client";
import { addDaysToKey } from "@personalhub/shared";
import { BOOK_STATUS } from "@/features/library/api";
import { dayKeyOf } from "@/features/modules/shared";

export type WeeklyReading = {
  /** Son 7 günde (bugün dahil) okunan sayfa. */
  pages: number;
  /** Son 7 günde okuma yapılan gün sayısı. */
  days: number;
  /** Ondan önceki 7 günde okunan sayfa (kıyas için). */
  previousPages: number;
};

export function weeklyReading(books: readonly BookDetailDto[], todayKey: string): WeeklyReading {
  const start = addDaysToKey(todayKey, -6);
  const previousStart = addDaysToKey(todayKey, -13);
  const result: WeeklyReading = { pages: 0, days: 0, previousPages: 0 };
  const days = new Set<string>();
  for (const session of books.flatMap(book => book.readingSessions)) {
    const key = dayKeyOf(session.createdAt);
    const pages = session.pagesRead ?? 0;
    if (key >= start && key <= todayKey) {
      result.pages += pages;
      days.add(key);
    } else if (key >= previousStart && key < start) {
      result.previousPages += pages;
    }
  }
  return { ...result, days: days.size };
}

/** Önceki 7 güne göre farkı yargısız bir cümleyle anlatır. */
export function describeWeekChange({ pages, previousPages }: WeeklyReading): string | null {
  if (pages === 0 && previousPages === 0) return null;
  if (previousPages === 0) return "Önceki hafta kayıt yoktu; güzel bir başlangıç.";
  const diff = pages - previousPages;
  if (diff === 0) return "Önceki haftayla aynı tempodasın.";
  return diff > 0 ? `Önceki haftadan ${diff} sayfa fazla.` : `Önceki haftadan ${-diff} sayfa az; kısa bir okumayla yakalayabilirsin.`;
}

/** Bu yıl içinde bitirilen kitap sayısı (okuma döngüsünün bitiş tarihine göre). */
export function finishedInYear(books: readonly BookDetailDto[], year: number): number {
  return books.filter(
    book => book.status === BOOK_STATUS.done && book.readingCycles.some(cycle => cycle.completedAt && new Date(cycle.completedAt).getFullYear() === year)
  ).length;
}

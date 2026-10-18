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

export type GoalStatus = { kind: "below" | "met" | "above"; diff: number };

/** Okunan sayfanın hedefe göre durumu ve aradaki fark (her zaman pozitif). */
export function goalStatus(pages: number, goal: number): GoalStatus {
  if (pages < goal) return { kind: "below", diff: goal - pages };
  if (pages > goal) return { kind: "above", diff: pages - goal };
  return { kind: "met", diff: 0 };
}

export function describeGoalStatus(status: GoalStatus): string {
  if (status.kind === "below") return `Hedefin ${status.diff} sayfa altında`;
  if (status.kind === "above") return `Hedefin ${status.diff} sayfa üstünde`;
  return "Hedefe tam ulaştın";
}

/** Haftalık hedefin günlük karşılığı (en az 1 sayfa). */
export function dailyTarget(weeklyGoal: number): number {
  return Math.max(1, Math.round(weeklyGoal / 7));
}

export type ReadingWeek ={ start: string; end: string; pages: number };

/** Bugünle biten ardışık 7 günlük dönemler (en yeni başta); "Son 7 gün" ile aynı hesap. */
export function rollingWeeks(books: readonly BookDetailDto[], todayKey: string, count: number): ReadingWeek[] {
  const weeks: ReadingWeek[] = Array.from({ length: count }, (_, index) => ({
    end: addDaysToKey(todayKey, -7 * index),
    start: addDaysToKey(todayKey, -7 * index - 6),
    pages: 0,
  }));
  for (const session of books.flatMap(book => book.readingSessions)) {
    const key = dayKeyOf(session.createdAt);
    const week = weeks.find(item => key >= item.start && key <= item.end);
    if (week) week.pages += session.pagesRead ?? 0;
  }
  return weeks;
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

import { defaultReadingGoals, type ReadingGoals } from "@/features/library/readingGoals";

/** Test ekranının sahte okuma verisi; backend'e gitmez, uygulama kapanınca sıfırlanır. */

export const mockTieredGoals: ReadingGoals = { ...defaultReadingGoals, approach: "tiered" };
export const mockWeeklyGoals: ReadingGoals = { ...defaultReadingGoals, approach: "weekly" };

/** Pazartesiden pazara; `null` = henüz gelmemiş gün. Bugün perşembe (indeks 3). */
export const mockWeek: readonly { label: string; pages: number | null }[] = [
  { label: "Pzt", pages: 12 },
  { label: "Sal", pages: 0 },
  { label: "Çar", pages: 18 },
  { label: "Per", pages: 6 },
  { label: "Cum", pages: null },
  { label: "Cmt", pages: null },
  { label: "Paz", pages: null },
];
export const mockTodayIndex = 3;

export const mockBook = { title: "Sapiens", author: "Yuval Noah Harari", totalPages: 412, currentPage: 268 };

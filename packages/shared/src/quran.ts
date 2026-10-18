/**
 * Kur'an hatim takibi hesapları (604 sayfalık Medine mushafı, 30 cüz).
 * Web (QuranReadingTracker) ve mobil aynı sınırları kullanır.
 */

export const QURAN_TOTAL_PAGES = 604;

/** Her cüzün başladığı sayfa (1. cüz → 1. sayfa … 30. cüz → 582. sayfa). */
export const JUZ_START_PAGES: readonly number[] = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 202, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462,
  482, 502, 522, 542, 562, 582,
];

export type QuranReadingEntry = { date: string; startPage: number; lastPage: number };

/** Cüzün ilk ve son sayfası; geçersiz cüzde null. */
export function getJuzRange(juz: number): { start: number; end: number } | null {
  const start = JUZ_START_PAGES[juz - 1];
  if (start === undefined) return null;
  const nextStart = JUZ_START_PAGES[juz];
  return { start, end: nextStart === undefined ? QURAN_TOTAL_PAGES : nextStart - 1 };
}

/** Sayfanın bulunduğu cüz (1–30); 0 veya altı için 0. */
export function getJuzOfPage(page: number): number {
  if (page < 1) return 0;
  let juz = 0;
  JUZ_START_PAGES.forEach((start, index) => {
    if (page >= start) juz = index + 1;
  });
  return juz;
}

/** Son okunan sayfaya göre cüzün tamamlanma oranı (0–1). */
export function getJuzProgress(juz: number, lastPage: number): number {
  const range = getJuzRange(juz);
  if (!range) return 0;
  const pages = range.end - range.start + 1;
  return Math.min(1, Math.max(0, (lastPage - range.start + 1) / pages));
}

export function getPagesRead(entry: Pick<QuranReadingEntry, "startPage" | "lastPage">): number {
  return Math.max(0, entry.lastPage - entry.startPage);
}

/**
 * Son 7 günün ortalamasına göre hatmin bitmesine kalan tahmini gün.
 * Okuma yoksa veya hiç başlanmamışsa null.
 */
export function estimateDaysToFinish(
  entries: readonly QuranReadingEntry[],
  lastPage: number,
  todayKey: string,
  windowDays = 7
): number | null {
  if (lastPage <= 0 || lastPage >= QURAN_TOTAL_PAGES) return null;
  const windowStart = new Date(`${todayKey}T12:00:00`);
  windowStart.setDate(windowStart.getDate() - (windowDays - 1));
  const startKey = `${windowStart.getFullYear()}-${String(windowStart.getMonth() + 1).padStart(2, "0")}-${String(windowStart.getDate()).padStart(2, "0")}`;
  const pages = entries
    .filter(entry => entry.date.slice(0, 10) >= startKey && entry.date.slice(0, 10) <= todayKey)
    .reduce((total, entry) => total + getPagesRead(entry), 0);
  const average = pages / windowDays;
  return average > 0 ? Math.ceil((QURAN_TOTAL_PAGES - lastPage) / average) : null;
}

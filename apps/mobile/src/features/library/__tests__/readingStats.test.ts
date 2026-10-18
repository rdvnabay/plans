import type { BookDetailDto, ReadingSessionDto } from "@personalhub/api-client";
import { parseLibraryPreferences } from "@/features/library/libraryPreferences";
import { dailyTarget, describeGoalStatus, describeWeekChange, finishedInYear, goalStatus, rollingWeeks, weeklyReading } from "@/features/library/readingStats";

const session = (day: number, pages: number): ReadingSessionDto => ({
  id: `s${day}-${pages}`,
  createdAt: new Date(2026, 9, day, 20).toISOString(),
  durationMinutes: 0,
  startPage: 0,
  endPage: pages,
  pagesRead: pages,
  readingCycleNumber: 1,
  notes: null,
});

const book = (status: number, readingSessions: ReadingSessionDto[], completedAt: string | null = null): BookDetailDto => ({
  id: `b-${status}-${readingSessions.length}-${completedAt}`,
  title: "Kitap",
  author: "Yazar",
  isbn: null,
  category: null,
  totalPages: 300,
  currentPage: 0,
  progressPercentage: 0,
  status,
  totalMinutesRead: 0,
  sessionCount: readingSessions.length,
  rating: null,
  summary: null,
  lastReadAt: null,
  notes: [],
  currentReadingCycle: 1,
  readingCycles: completedAt
    ? [{ cycleNumber: 1, startedAt: completedAt, completedAt, pagesRead: 300, activeReadingDays: 5, daysToComplete: 5, totalMinutesRead: 0, sessionCount: 5 }]
    : [],
  readingSessions,
});

describe("weeklyReading", () => {
  it("son 7 günü önceki 7 günle kıyaslar ve okunan günleri sayar", () => {
    const books = [book(2, [session(17, 30), session(17, 10), session(12, 20), session(10, 50), session(3, 99)])];
    expect(weeklyReading(books, "2026-10-17")).toEqual({ pages: 60, days: 2, previousPages: 50 });
  });
});

describe("describeWeekChange", () => {
  it("farkı yargısız cümleyle anlatır", () => {
    expect(describeWeekChange({ pages: 60, days: 2, previousPages: 50 })).toBe("Önceki haftadan 10 sayfa fazla.");
    expect(describeWeekChange({ pages: 30, days: 1, previousPages: 50 })).toBe("Önceki haftadan 20 sayfa az; kısa bir okumayla yakalayabilirsin.");
    expect(describeWeekChange({ pages: 40, days: 2, previousPages: 0 })).toBe("Önceki hafta kayıt yoktu; güzel bir başlangıç.");
    expect(describeWeekChange({ pages: 0, days: 0, previousPages: 0 })).toBeNull();
  });
});

describe("goalStatus", () => {
  it("hedefin altında, tam ve üstünde durumlarını ve farkı verir", () => {
    expect(goalStatus(84, 150)).toEqual({ kind: "below", diff: 66 });
    expect(goalStatus(150, 150)).toEqual({ kind: "met", diff: 0 });
    expect(goalStatus(170, 150)).toEqual({ kind: "above", diff: 20 });
    expect(describeGoalStatus(goalStatus(84, 150))).toBe("Hedefin 66 sayfa altında");
    expect(describeGoalStatus(goalStatus(150, 150))).toBe("Hedefe tam ulaştın");
    expect(describeGoalStatus(goalStatus(170, 150))).toBe("Hedefin 20 sayfa üstünde");
  });
});

describe("dailyTarget", () => {
  it("haftalık hedefi güne böler, en az 1 sayfa", () => {
    expect(dailyTarget(150)).toBe(21);
    expect(dailyTarget(70)).toBe(10);
    expect(dailyTarget(3)).toBe(1);
  });
});

describe("rollingWeeks", () => {
  it("bugünle biten 7 günlük dönemlere böler (en yeni başta)", () => {
    const books = [book(2, [session(17, 30), session(11, 20), session(10, 50), session(3, 15), session(1, 99)])];
    expect(rollingWeeks(books, "2026-10-17", 3)).toEqual([
      { start: "2026-10-11", end: "2026-10-17", pages: 50 },
      { start: "2026-10-04", end: "2026-10-10", pages: 50 },
      { start: "2026-09-27", end: "2026-10-03", pages: 114 },
    ]);
  });
});

describe("finishedInYear", () => {
  it("yalnız bu yıl biten kitapları sayar", () => {
    const books = [book(3, [], "2026-03-01T10:00:00Z"), book(3, [], "2025-12-20T10:00:00Z"), book(2, [])];
    expect(finishedInYear(books, 2026)).toBe(1);
  });
});

describe("parseLibraryPreferences", () => {
  it("geçerli hedefi okur, bozuk veride hedefsiz başlar", () => {
    expect(parseLibraryPreferences(JSON.stringify({ weeklyPagesGoal: 150 }))).toEqual({ weeklyPagesGoal: 150 });
    expect(parseLibraryPreferences(JSON.stringify({ weeklyPagesGoal: -5 }))).toEqual({ weeklyPagesGoal: null });
    expect(parseLibraryPreferences("{bozuk")).toEqual({ weeklyPagesGoal: null });
    expect(parseLibraryPreferences(null)).toEqual({ weeklyPagesGoal: null });
  });
});

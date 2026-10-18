import { describe, expect, it } from "vitest";
import {
  estimateDaysToFinish,
  getJuzOfPage,
  getJuzProgress,
  getJuzRange,
  getPagesRead,
  JUZ_START_PAGES,
  QURAN_TOTAL_PAGES,
} from "./quran";

describe("cüz sınırları", () => {
  it("30 cüz tanımlı; ilk ve son cüz doğru", () => {
    expect(JUZ_START_PAGES).toHaveLength(30);
    expect(getJuzRange(1)).toEqual({ start: 1, end: 21 });
    expect(getJuzRange(30)).toEqual({ start: 582, end: QURAN_TOTAL_PAGES });
    expect(getJuzRange(31)).toBeNull();
  });

  it("sayfanın cüzünü bulur", () => {
    expect(getJuzOfPage(0)).toBe(0);
    expect(getJuzOfPage(21)).toBe(1);
    expect(getJuzOfPage(22)).toBe(2);
    expect(getJuzOfPage(604)).toBe(30);
  });

  it("cüz ilerlemesini 0–1 aralığında verir", () => {
    expect(getJuzProgress(2, 21)).toBe(0);
    expect(getJuzProgress(2, 31)).toBe(0.5);
    expect(getJuzProgress(2, 100)).toBe(1);
  });
});

describe("okuma hesapları", () => {
  it("okunan sayfa negatif olmaz", () => {
    expect(getPagesRead({ startPage: 20, lastPage: 30 })).toBe(10);
    expect(getPagesRead({ startPage: 30, lastPage: 20 })).toBe(0);
  });

  it("son 7 günün ortalamasıyla kalan günü tahmin eder", () => {
    const entries = [
      { date: "2026-10-17", startPage: 100, lastPage: 107 },
      { date: "2026-10-12", startPage: 93, lastPage: 100 },
      { date: "2026-10-01", startPage: 0, lastPage: 93 },
    ];
    // Son 7 günde 14 sayfa → günde 2 sayfa; kalan 497 sayfa → 249 gün.
    expect(estimateDaysToFinish(entries, 107, "2026-10-17")).toBe(249);
  });

  it("okuma yoksa veya hatim bitmişse null döner", () => {
    expect(estimateDaysToFinish([], 50, "2026-10-17")).toBeNull();
    expect(estimateDaysToFinish([{ date: "2026-10-17", startPage: 1, lastPage: 5 }], 0, "2026-10-17")).toBeNull();
    expect(estimateDaysToFinish([{ date: "2026-10-17", startPage: 600, lastPage: 604 }], 604, "2026-10-17")).toBeNull();
  });
});

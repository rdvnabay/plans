import { describe, expect, it } from "vitest";
import {
  describePageRange,
  describeQuestionResult,
  formatTimeOfDay,
  moduleOfSessionType,
  summarizeDayActivities,
  type DayActivity,
} from "./day-activities";

const activity = (
  id: string,
  module: DayActivity["module"],
  occurredAt: string,
  durationMinutes: number
): DayActivity => ({
  id,
  module,
  title: id,
  occurredAt,
  durationMinutes,
});

describe("summarizeDayActivities", () => {
  it("kayıtları saate göre sıralar, toplamı ve alan dağılımını çıkarır", () => {
    const summary = summarizeDayActivities([
      activity("akşam koşusu", "sports", "2026-10-17T17:00:00Z", 30),
      activity("sabah matematik", "exams", "2026-10-17T06:00:00Z", 45),
      activity("öğle okuma", "library", "2026-10-17T10:00:00Z", 20),
      activity("akşam fizik", "exams", "2026-10-17T18:00:00Z", 25),
    ]);

    expect(summary.items.map(item => item.id)).toEqual([
      "sabah matematik",
      "öğle okuma",
      "akşam koşusu",
      "akşam fizik",
    ]);
    expect(summary.totalMinutes).toBe(120);
    expect(summary.byModule).toEqual([
      { module: "exams", minutes: 70, count: 2 },
      { module: "sports", minutes: 30, count: 1 },
      { module: "library", minutes: 20, count: 1 },
    ]);
  });

  it("boş gün", () => {
    expect(summarizeDayActivities([])).toEqual({ items: [], totalMinutes: 0, byModule: [] });
  });
});

describe("ayrıntı metinleri", () => {
  it("modül türünü alan anahtarına çevirir", () => {
    expect(moduleOfSessionType("exam")).toBe("exams");
    expect(moduleOfSessionType("Library")).toBe("library");
    expect(moduleOfSessionType("bilinmeyen")).toBe("other");
    expect(moduleOfSessionType(undefined)).toBe("other");
  });

  it("soru sonucunu ve sayfa aralığını yazar", () => {
    expect(describeQuestionResult(12, 3, 1)).toBe("12 D · 3 Y · 1 B");
    expect(describeQuestionResult(12, 3, 0)).toBe("12 D · 3 Y");
    expect(describeQuestionResult(null, null)).toBe("");
    expect(describePageRange(14, 40)).toBe("s. 14–40");
    expect(describePageRange(null, 40)).toBe("s. 40");
    expect(describePageRange(null, null)).toBe("");
  });

  it("yerel saati SS:DD yazar", () => {
    const local = new Date(2026, 9, 17, 9, 5);
    expect(formatTimeOfDay(local.toISOString())).toBe("09:05");
    expect(formatTimeOfDay("geçersiz")).toBe("");
  });
});

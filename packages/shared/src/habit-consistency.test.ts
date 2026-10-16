import { describe, expect, it } from "vitest";
import {
  calculateConsistencyRate,
  calculateForgivingStreak,
  calculateHabitStrength,
  type HabitDay,
  type HabitDayStatus,
} from "./habit-consistency";

const toDays = (statuses: HabitDayStatus[]): HabitDay[] =>
  statuses.map((status, index) => ({ date: `2026-10-${String(index + 1).padStart(2, "0")}`, status }));

describe("calculateConsistencyRate", () => {
  it("dinlenme günlerini paydadan çıkarır", () => {
    expect(calculateConsistencyRate(toDays(["done", "rest", "missed", "done"]))).toBeCloseTo(2 / 3);
  });

  it("yalnızca son pencereyi dikkate alır", () => {
    expect(calculateConsistencyRate(toDays(["missed", "missed", "done", "done"]), 2)).toBe(1);
  });

  it("veri yoksa 0 döner", () => {
    expect(calculateConsistencyRate([])).toBe(0);
  });
});

describe("calculateHabitStrength", () => {
  it("uzun bir geçmişten sonra tek kaçırma skoru sıfırlamaz", () => {
    const history = toDays([...Array<HabitDayStatus>(28).fill("done"), "missed"]);
    const before = calculateHabitStrength(history.slice(0, -1));
    const after = calculateHabitStrength(history);
    expect(after).toBeLessThan(before);
    expect(after).toBeGreaterThan(before * 0.9);
  });

  it("0 ile 1 arasında kalır", () => {
    const strength = calculateHabitStrength(toDays(Array<HabitDayStatus>(365).fill("done")));
    expect(strength).toBeGreaterThan(0.99);
    expect(strength).toBeLessThanOrEqual(1);
  });
});

describe("calculateForgivingStreak", () => {
  it("tek kaçırma seriyi bozmaz", () => {
    expect(calculateForgivingStreak(toDays(["done", "done", "missed", "done"]))).toBe(3);
  });

  it("art arda iki kaçırma seriyi bozar", () => {
    expect(calculateForgivingStreak(toDays(["done", "done", "missed", "missed", "done"]))).toBe(1);
  });

  it("dinlenme günleri seriyi korur", () => {
    expect(calculateForgivingStreak(toDays(["done", "rest", "rest", "done"]))).toBe(2);
  });
});

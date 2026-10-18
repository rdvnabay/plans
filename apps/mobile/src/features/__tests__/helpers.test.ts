import { parseAmount } from "@/features/budget/api";
import { calculateNet } from "@/features/exams/api";
import { countDone, emptyPrayerDay, fardKeys } from "@/features/islam/api";
import { monthRange } from "@/features/modules/shared";

describe("parseAmount", () => {
  it.each([
    ["250", 250],
    ["1.250,5", 1250.5],
    ["1250.5", 1250.5],
    ["12,75", 12.75],
  ])("%s → %d", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it("boş veya geçersiz metinde NaN döner", () => {
    expect(parseAmount("")).toBeNaN();
    expect(parseAmount("abc")).toBeNaN();
  });
});

describe("calculateNet", () => {
  it("LGS'de 3, diğer sınavlarda 4 yanlış bir doğruyu götürür", () => {
    expect(calculateNet("tyt", 20, 8)).toBe(18);
    expect(calculateNet("lgs", 20, 9)).toBe(17);
  });

  it("net eksiye düşmez", () => {
    expect(calculateNet("ayt", 0, 10)).toBe(0);
  });
});

describe("namaz sayımı", () => {
  it("farzları ve tüm işaretleri ayrı sayar", () => {
    const day = { ...emptyPrayerDay("2026-10-16"), fajrFard: true, dhuhrFard: true, ishaWitr: true };
    expect(countDone(day, fardKeys)).toBe(2);
    expect(countDone(day)).toBe(3);
  });
});

describe("monthRange", () => {
  it("ayın ilk ve son gününü verir (artık yıl dahil)", () => {
    expect(monthRange(new Date(2028, 1, 1, 12))).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  });
});

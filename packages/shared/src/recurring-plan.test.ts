import { describe, expect, it } from "vitest";
import { createEmptyDayPlan, type DayPlanData } from "./day-plan";
import {
  addMonthsToKey,
  applyRecurringPlans,
  countOccurrences,
  formatDateLabel,
  formatRecurrence,
  formatWeekdays,
  nthOccurrence,
  recurrenceEndPresets,
  getWeekday,
  normalizeRecurringPlans,
  recurrenceAppliesOn,
  recurringInstanceId,
  updateRecurringPlanFrom,
  type RecurringPlan,
} from "./recurring-plan";

// 2026-10-19 Pazartesi.
const rule: RecurringPlan = {
  id: "r1",
  block: { title: "Spor", category: "Spor", start: "07:00", end: "07:45" },
  weekdays: [1, 3, 5],
  startDate: "2026-10-19",
};

describe("hafta günleri", () => {
  it("ISO hafta gününü verir", () => {
    expect(getWeekday("2026-10-19")).toBe(1);
    expect(getWeekday("2026-10-25")).toBe(7);
  });

  it("gün kümesini okunur yazar", () => {
    expect(formatWeekdays([])).toBe("Tekrarlanmıyor");
    expect(formatWeekdays([1, 2, 3, 4, 5, 6, 7])).toBe("Her gün");
    expect(formatWeekdays([5, 1, 2, 3, 4])).toBe("Hafta içi");
    expect(formatWeekdays([6, 7])).toBe("Hafta sonu");
    expect(formatWeekdays([3])).toBe("Her Çarşamba");
    expect(formatWeekdays([5, 1])).toBe("Pzt, Cum");
  });
});

describe("recurrenceAppliesOn", () => {
  it("seçili günlerde ve tarih aralığında geçerlidir", () => {
    expect(recurrenceAppliesOn(rule, "2026-10-19")).toBe(true);
    expect(recurrenceAppliesOn(rule, "2026-10-20")).toBe(false);
    expect(recurrenceAppliesOn(rule, "2026-10-12")).toBe(false);
    expect(recurrenceAppliesOn({ ...rule, endDate: "2026-10-21" }, "2026-10-23")).toBe(false);
  });
});

describe("applyRecurringPlans", () => {
  it("geçerli kuralın örneğini saat sırasına göre ekler", () => {
    const plan: DayPlanData = {
      ...createEmptyDayPlan(),
      activities: [{ id: "a", title: "Ders", category: "Genel", start: "09:00", end: "10:00" }],
    };
    const result = applyRecurringPlans(plan, [rule], "2026-10-21");
    expect(result.activities.map(block => block.id)).toEqual([recurringInstanceId("r1", "2026-10-21"), "a"]);
    expect(result.activities[0]).toMatchObject({ title: "Spor", recurringId: "r1", start: "07:00" });
  });

  it("işlenmiş ya da kalıcılaşmış kuralı tekrar eklemez", () => {
    const handled = applyRecurringPlans({ ...createEmptyDayPlan(), handledRecurring: ["r1"] }, [rule], "2026-10-21");
    expect(handled.activities).toEqual([]);
    const stored = applyRecurringPlans(
      {
        ...createEmptyDayPlan(),
        activities: [{ id: "x", title: "Spor", category: "Spor", recurringId: "r1", done: true }],
      },
      [rule],
      "2026-10-21"
    );
    expect(stored.activities).toHaveLength(1);
  });

  it("geçerli kural yoksa aynı nesneyi döner", () => {
    const plan = createEmptyDayPlan();
    expect(applyRecurringPlans(plan, [rule], "2026-10-20")).toBe(plan);
  });
});

describe("updateRecurringPlanFrom", () => {
  const block = { title: "Koşu", category: "Spor" };

  it("başlangıç gününde kuralı yerinde günceller", () => {
    const result = updateRecurringPlanFrom([rule], "r1", "2026-10-19", { block, weekdays: [2] }, () => "new");
    expect(result).toEqual({ rules: [{ ...rule, block, weekdays: [2] }], ruleId: "r1" });
  });

  it("sonraki bir günde eski kuralı kapatıp yenisini açar", () => {
    const result = updateRecurringPlanFrom([rule], "r1", "2026-10-23", { block, weekdays: [5] }, () => "new");
    expect(result.ruleId).toBe("new");
    expect(result.rules).toEqual([
      { ...rule, endDate: "2026-10-22" },
      { id: "new", block, weekdays: [5], startDate: "2026-10-23" },
    ]);
  });

  it("bitişi yeni değerle değiştirir ya da kaldırır", () => {
    const ending = { ...rule, endDate: "2026-12-31" };
    expect(
      updateRecurringPlanFrom(
        [ending],
        "r1",
        "2026-10-19",
        { block, weekdays: [2], endDate: "2026-11-30" },
        () => "new"
      ).rules
    ).toEqual([{ ...rule, block, weekdays: [2], endDate: "2026-11-30" }]);
    expect(updateRecurringPlanFrom([ending], "r1", "2026-10-23", { block, weekdays: [5] }, () => "new").rules).toEqual([
      { ...ending, endDate: "2026-10-22" },
      { id: "new", block, weekdays: [5], startDate: "2026-10-23" },
    ]);
  });

  it("gün seçilmezse tekrarı bu günden itibaren bitirir", () => {
    expect(updateRecurringPlanFrom([rule], "r1", "2026-10-19", null, () => "new")).toEqual({ rules: [] });
    expect(updateRecurringPlanFrom([rule], "r1", "2026-10-23", { block, weekdays: [] }, () => "new")).toEqual({
      rules: [{ ...rule, endDate: "2026-10-22" }],
    });
  });
});

describe("tekrar bitişi", () => {
  // Pzt, Çar, Cum; 2026-10-19 Pazartesi.
  const days = [1, 3, 5] as const;

  it("n. örneğin gününü bulur", () => {
    expect(nthOccurrence(days, "2026-10-19", 1)).toBe("2026-10-19");
    expect(nthOccurrence(days, "2026-10-19", 3)).toBe("2026-10-23");
    expect(nthOccurrence(days, "2026-10-19", 4)).toBe("2026-10-26");
    expect(nthOccurrence(days, "2026-10-20", 1)).toBe("2026-10-21");
    expect(nthOccurrence(days, "2026-10-19", 12)).toBe("2026-11-13");
    expect(nthOccurrence([], "2026-10-19", 1)).toBeUndefined();
    expect(nthOccurrence(days, "2026-10-19", 0)).toBeUndefined();
  });

  it("aralıktaki örnekleri sayar", () => {
    expect(countOccurrences(days, "2026-10-19", "2026-10-19")).toBe(1);
    expect(countOccurrences(days, "2026-10-19", "2026-10-25")).toBe(3);
    expect(countOccurrences(days, "2026-10-20", "2026-10-20")).toBe(0);
    expect(countOccurrences(days, "2026-10-19", "2026-11-13")).toBe(12);
    expect(countOccurrences(days, "2026-10-25", "2026-10-19")).toBe(0);
    // Yaz saati geçişini (25 Ekim) aşan aralık.
    expect(countOccurrences([7], "2026-03-01", "2026-12-31")).toBe(44);
  });

  it("ay eklerken ay sonuna sabitler", () => {
    expect(addMonthsToKey("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonthsToKey("2026-10-19", 3)).toBe("2027-01-19");
  });

  it("hazır bitişleri örneksiz ve tekrarlı olanları atarak verir", () => {
    expect(recurrenceEndPresets("2026-10-19", days)).toEqual([
      { label: "Bu hafta", endDate: "2026-10-25" },
      { label: "Bu ay", endDate: "2026-10-31" },
      { label: "3 ay", endDate: "2027-01-18" },
      { label: "Bu yıl", endDate: "2026-12-31" },
    ]);
    // Pazar günü, yalnızca Pazartesi: bu hafta örnek yok. Aralık'ta "Bu ay" = "Bu yıl".
    expect(recurrenceEndPresets("2026-12-06", [1]).map(preset => preset.label)).toEqual(["Bu ay", "3 ay"]);
  });

  it("tarihi okunur yazar", () => {
    expect(formatDateLabel("2026-11-13", "2026-10-19")).toBe("13 Kasım");
    expect(formatDateLabel("2027-01-18", "2026-10-19")).toBe("18 Ocak 2027");
  });

  it("özeti bitişle yazar", () => {
    expect(formatRecurrence(days)).toBe("Pzt, Çar, Cum · süresiz");
    expect(formatRecurrence(days, "2026-12-31", "2026-10-19")).toBe("Pzt, Çar, Cum · 31 Aralık'a kadar");
    expect(formatRecurrence([2], "2026-10-27")).toBe("Her Salı · 27 Ekim'e kadar");
    expect(formatRecurrence(days, "2027-01-18", "2026-10-19")).toBe("Pzt, Çar, Cum · 18 Ocak 2027 tarihine kadar");
    expect(formatRecurrence([], "2026-12-31")).toBe("Tekrarlanmıyor");
  });
});

describe("normalizeRecurringPlans", () => {
  it("bozuk kuralları atar", () => {
    const result = normalizeRecurringPlans([
      rule,
      { ...rule, id: "no-days", weekdays: [] },
      { ...rule, id: "bad-time", block: { title: "X", start: "25:00", end: "26:00" } },
      { ...rule, id: "bad-date", startDate: "dün" },
      null,
    ]);
    expect(result).toEqual([rule]);
    expect(normalizeRecurringPlans("x")).toEqual([]);
  });
});

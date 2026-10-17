import { describe, expect, it } from "vitest";
import { createEmptyDayPlan, type DayPlanData } from "./day-plan";
import {
  applyRecurringPlans,
  formatWeekdays,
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

  it("gün seçilmezse tekrarı bu günden itibaren bitirir", () => {
    expect(updateRecurringPlanFrom([rule], "r1", "2026-10-19", null, () => "new")).toEqual({ rules: [] });
    expect(updateRecurringPlanFrom([rule], "r1", "2026-10-23", { block, weekdays: [] }, () => "new")).toEqual({
      rules: [{ ...rule, endDate: "2026-10-22" }],
    });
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

import { describe, expect, it } from "vitest";
import type { DayPlanData, PlanBlock } from "./day-plan";
import { mergeDayPlans } from "./day-plan-merge";

const block = (id: string, changes: Partial<PlanBlock> = {}): PlanBlock => ({
  id,
  title: id,
  category: "Genel",
  ...changes,
});
const day = (activities: PlanBlock[], changes: Partial<DayPlanData> = {}): DayPlanData => ({
  wake: "07:00",
  sleep: "23:00",
  activities,
  ...changes,
});
const ids = (plan: DayPlanData) => plan.activities.map(item => item.id);

describe("mergeDayPlans", () => {
  it("iki taraftan yeni eklenen planları korur", () => {
    const base = day([block("a")]);
    const result = mergeDayPlans(base, day([block("a"), block("telefon")]), day([block("a"), block("tablet")]));
    expect(ids(result).sort()).toEqual(["a", "tablet", "telefon"]);
  });

  it("yalnız bir tarafın değiştirdiği planı o taraftan alır", () => {
    const base = day([block("a"), block("b")]);
    const result = mergeDayPlans(
      base,
      day([block("a", { done: true }), block("b")]),
      day([block("a"), block("b", { title: "Sunucuda düzenlendi" })])
    );
    expect(result.activities).toEqual([block("a", { done: true }), block("b", { title: "Sunucuda düzenlendi" })]);
  });

  it("iki taraf da değiştirdiyse bu cihazdaki hal kazanır", () => {
    const base = day([block("a")]);
    const result = mergeDayPlans(base, day([block("a", { title: "Telefon" })]), day([block("a", { title: "Tablet" })]));
    expect(result.activities[0]!.title).toBe("Telefon");
  });

  it("silme: öbür taraf değiştirmediyse silinir, değiştirdiyse korunur", () => {
    const base = day([block("a"), block("b")]);
    const result = mergeDayPlans(base, day([block("b", { done: true })]), day([block("a")]));
    // a: bu cihazda silindi, sunucuda değişmedi → silinir. b: sunucuda silindi ama burada tamamlandı → kalır.
    expect(ids(result)).toEqual(["b"]);
  });

  it("taban yoksa (hiç eşitlenmemiş) iki tarafı birleştirir ve gün aralığını bu cihazdan alır", () => {
    const result = mergeDayPlans(null, day([block("a")], { wake: "06:00" }), day([block("b")], { wake: "08:00" }));
    expect(ids(result).sort()).toEqual(["a", "b"]);
    expect(result.wake).toBe("06:00");
  });

  it("işlenmiş tekrar kurallarını birleştirir", () => {
    const result = mergeDayPlans(day([]), day([], { handledRecurring: ["r1"] }), day([], { handledRecurring: ["r2"] }));
    expect(result.handledRecurring?.sort()).toEqual(["r1", "r2"]);
  });
});

import { describe, expect, it } from "vitest";
import type { DayActivity } from "./day-activities";
import { buildDayFeed, minutesOfIso, type DayFeedItem } from "./day-feed";
import type { PlanBlock } from "./day-plan";

const at = (hour: number, minute = 0) => new Date(2026, 9, 17, hour, minute).toISOString();

const activity = (
  id: string,
  module: DayActivity["module"],
  hour: number,
  extra: Partial<DayActivity> = {}
): DayActivity => ({
  id,
  module,
  title: id,
  occurredAt: at(hour),
  durationMinutes: 30,
  ...extra,
});

const mathPlan: PlanBlock = {
  id: "math",
  start: "09:00",
  end: "10:00",
  title: "TYT Matematik",
  category: "Sınav",
  link: { module: "exams", refId: "subject-math", label: "TYT Matematik", examType: "tyt" },
  target: { unit: "questions", value: 40 },
};
const readPlan: PlanBlock = {
  id: "read",
  title: "Kitap",
  category: "Kitaplar",
  link: { module: "library", refId: "b1", label: "Suç ve Ceza" },
  target: { unit: "pages", value: 20 },
};
const runPlan: PlanBlock = {
  id: "run",
  start: "18:00",
  end: "18:45",
  title: "Koşu",
  category: "Spor",
  link: { module: "sports", refId: "Koşu", label: "Koşu" },
};
const generalPlan: PlanBlock = { id: "gen", start: "11:00", end: "12:00", title: "Sunum", category: "Genel" };

const labelOf = (item: DayFeedItem) => (item.kind === "plan" ? `plan:${item.block.id}` : `extra:${item.activity.id}`);

describe("buildDayFeed", () => {
  it("kaydı aynı alandaki planla eşler; eşleşmeyeni ekstra yapar ve saat sırasıyla dizer", () => {
    const feed = buildDayFeed(
      [runPlan, generalPlan, mathPlan],
      [
        activity("exam", "exams", 9, { amount: { unit: "questions", value: 40 } }),
        activity("swim", "sports", 7, { refId: "Yüzme" }),
        activity("vocab", "language", 13),
      ],
      14 * 60
    );

    expect(feed.timeline.map(labelOf)).toEqual(["extra:swim", "plan:math", "plan:gen", "extra:vocab", "plan:run"]);
    const math = feed.timeline.find(item => item.kind === "plan" && item.block.id === "math");
    expect(math).toMatchObject({ status: "fulfilled", progress: { value: 40, target: { value: 40 } } });
    expect(feed.summary).toEqual({ plans: 3, completedPlans: 1, extras: 2, loggedMinutes: 90 });
  });

  it("hedefe ulaşmayan kayıt kısmi ilerleme, birden çok kayıt toplanarak tamamlanma verir", () => {
    const partial = buildDayFeed(
      [readPlan],
      [activity("r1", "library", 10, { refId: "b1", amount: { unit: "pages", value: 12 } })],
      14 * 60
    );
    expect(partial.anytime[0]).toMatchObject({ status: "partial", progress: { value: 12 } });

    const full = buildDayFeed(
      [readPlan],
      [
        activity("r1", "library", 10, { refId: "b1", amount: { unit: "pages", value: 12 } }),
        activity("r2", "library", 21, { refId: "b1", amount: { unit: "pages", value: 8 } }),
      ],
      22 * 60
    );
    expect(full.anytime[0]).toMatchObject({ status: "fulfilled", progress: { value: 20 } });
    expect(full.anytime[0]!.activities.map(item => item.id)).toEqual(["r1", "r2"]);
  });

  it("farklı kitabın kaydı planı karşılamaz", () => {
    const feed = buildDayFeed(
      [readPlan],
      [activity("other", "library", 10, { refId: "b2", amount: { unit: "pages", value: 30 } })],
      12 * 60
    );
    expect(feed.anytime[0]!.status).toBe("pending");
    expect(feed.summary.extras).toBe(1);
  });

  it("hedefsiz saatli planı sürenin %80'i karşılar", () => {
    const short = buildDayFeed(
      [runPlan],
      [activity("r", "sports", 18, { refId: "Koşu", durationMinutes: 30 })],
      19 * 60
    );
    expect(short.timeline[0]).toMatchObject({ status: "partial" });
    const enough = buildDayFeed(
      [runPlan],
      [activity("r", "sports", 18, { refId: "Koşu", durationMinutes: 36 })],
      19 * 60
    );
    expect(enough.timeline[0]).toMatchObject({ status: "fulfilled" });
  });

  it("tam eşleşen ve henüz karşılanmamış planı yakın saatliye tercih eder", () => {
    const morning: PlanBlock = { ...mathPlan, id: "m1", link: { ...mathPlan.link!, refId: "subject-physics" } };
    const evening: PlanBlock = { ...mathPlan, id: "m2", start: "20:00", end: "21:00" };
    const exact = buildDayFeed([morning, evening], [activity("e", "exams", 9, { refId: "subject-math" })], 22 * 60);
    expect(exact.timeline.find(item => item.kind === "plan" && item.block.id === "m2")).toMatchObject({
      activities: [{ id: "e" }],
    });

    const first = { ...mathPlan, id: "a", target: { unit: "questions" as const, value: 10 } };
    const second = {
      ...mathPlan,
      id: "b",
      start: "12:00",
      end: "13:00",
      target: { unit: "questions" as const, value: 10 },
    };
    const feed = buildDayFeed(
      [first, second],
      [
        activity("e1", "exams", 9, { amount: { unit: "questions", value: 10 } }),
        activity("e2", "exams", 9, { amount: { unit: "questions", value: 10 } }),
      ],
      14 * 60
    );
    expect(feed.summary.completedPlans).toBe(2);
  });

  it("saati geçen kayıtsız plan kaçan; elle tamamlanan done; geçmiş günde saatsiz plan da kaçan", () => {
    const today = buildDayFeed([mathPlan, { ...generalPlan, done: true }, readPlan], [], 14 * 60);
    expect(today.timeline.map(item => (item.kind === "plan" ? item.status : ""))).toEqual(["missed", "done"]);
    expect(today.anytime[0]!.status).toBe("pending");

    const past = buildDayFeed([readPlan], [], 24 * 60);
    expect(past.anytime[0]!.status).toBe("missed");

    const future = buildDayFeed([mathPlan], [], -1);
    expect(future.timeline[0]).toMatchObject({ status: "pending" });
  });

  it("plana bağlı kayıt tahmin yapılmadan o plana gider; plan yoksa tahmine düşer", () => {
    const evening: PlanBlock = { ...mathPlan, id: "m2", start: "20:00", end: "21:00" };
    const feed = buildDayFeed(
      [mathPlan, evening],
      [
        activity("pinned", "exams", 9, { planBlockId: "m2", amount: { unit: "questions", value: 40 } }),
        activity("orphan", "exams", 9, { planBlockId: "silinmiş" }),
      ],
      22 * 60
    );
    const byId = (id: string) => feed.timeline.find(item => item.kind === "plan" && item.block.id === id);
    expect(byId("m2")).toMatchObject({ status: "fulfilled", activities: [{ id: "pinned" }] });
    expect(byId("math")).toMatchObject({ activities: [{ id: "orphan" }] });
  });

  it("genel plan kayıt almaz", () => {
    const feed = buildDayFeed([generalPlan], [activity("x", "exams", 11)], 12 * 60);
    expect(feed.timeline.map(labelOf)).toEqual(["plan:gen", "extra:x"]);
  });

  it("ISO zamanını yerel dakikaya çevirir", () => {
    expect(minutesOfIso(at(9, 5))).toBe(545);
    expect(minutesOfIso("geçersiz")).toBeNull();
  });
});

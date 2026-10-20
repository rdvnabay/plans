import type { SportSessionDto } from "@personalhub/api-client";
import {
  currentWeek,
  dayTotalsByBranch,
  describeWeekdays,
  paceLabel,
  planAdherence,
  plannedForDay,
  sportsWeek,
  weekStartOf,
  weekTitle,
  type SportPlan,
} from "@/features/sports/sportsStats";

const session = (
  id: string,
  branch: string,
  date: Date,
  durationMinutes: number,
  distanceKm: number | null = null
): SportSessionDto => ({
  id,
  branch,
  durationMinutes,
  distanceKm,
  caloriesBurned: null,
  notes: null,
  sessionDate: date.toISOString(),
  createdAt: date.toISOString(),
});

describe("currentWeek", () => {
  it("Pazartesi–Pazar günlerini ısı haritasından doldurur; gelecek günleri işaretler", () => {
    const week = currentWeek(
      [
        { date: "2026-10-12", totalMinutes: 30, sessionCount: 1 },
        { date: "2026-10-15T00:00:00", totalMinutes: 45, sessionCount: 1 },
        { date: "2026-10-11", totalMinutes: 99, sessionCount: 1 },
      ],
      "2026-10-15"
    );
    expect(week.map(day => day.label)).toEqual(["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]);
    expect(week[0]).toMatchObject({ key: "2026-10-12", minutes: 30 });
    expect(week[3]).toMatchObject({ key: "2026-10-15", minutes: 45, isToday: true, isFuture: false });
    expect(week[4]!.isFuture).toBe(true);
  });
});

describe("haftalık görünüm", () => {
  it("haftanın Pazartesi'sini bulur", () => {
    expect(weekStartOf("2026-10-17")).toBe("2026-10-12");
    expect(weekStartOf("2026-10-12")).toBe("2026-10-12");
    expect(weekStartOf("2026-10-18")).toBe("2026-10-12");
  });

  it("haftayı günlere böler, gün toplamı ve gelecek günleri verir", () => {
    const week = sportsWeek(
      "2026-10-12",
      [
        session("1", "Koşu", new Date(2026, 9, 14, 7), 30, 5),
        session("2", "Yoga / Esneme", new Date(2026, 9, 14, 21), 20),
        session("3", "Koşu", new Date(2026, 9, 20, 7), 99),
      ],
      "2026-10-15"
    );
    expect(week[2]).toMatchObject({ key: "2026-10-14", label: "Çar", minutes: 50 });
    expect(week[2]!.sessions.map(item => item.id)).toEqual(["2", "1"]);
    expect(week.reduce((sum, day) => sum + day.minutes, 0)).toBe(50);
    expect(week[4]!.isFuture).toBe(true);
  });

  it("hafta başlığı", () => {
    expect(weekTitle("2026-10-12", "2026-10-17")).toBe("Bu hafta");
    expect(weekTitle("2026-10-05", "2026-10-17")).toBe("Geçen hafta");
    expect(weekTitle("2026-09-28", "2026-10-17")).toBe("28 Eyl – 4 Eki");
    expect(weekTitle("2026-09-21", "2026-10-17")).toBe("21–27 Eyl");
  });
});

describe("paceLabel", () => {
  it("koşu ve yürüyüşte tempo, bisiklette hız", () => {
    expect(paceLabel("Koşu", 27.5, 5)).toBe("5:30 /km");
    expect(paceLabel("Yürüyüş", 50, 4)).toBe("12:30 /km");
    expect(paceLabel("Bisiklet", 60, 24.5)).toBe("24,5 km/sa");
  });

  it("mesafe yoksa ya da branşta anlamı yoksa null", () => {
    expect(paceLabel("Koşu", 30, null)).toBeNull();
    expect(paceLabel("Fitness / Ağırlık", 45, 3)).toBeNull();
  });
});

describe("dayTotalsByBranch", () => {
  it("o günün kayıtlarını branş başına toplar; şablon en son kayıttan gelir", () => {
    const totals = dayTotalsByBranch(
      [
        session("1", "Koşu", new Date(2026, 9, 14, 7), 30, 5),
        session("2", "Koşu", new Date(2026, 9, 14, 19), 20, 3.5),
        session("3", "Yoga / Esneme", new Date(2026, 9, 14, 12), 15),
        session("4", "Koşu", new Date(2026, 9, 13, 7), 99, 20),
      ],
      "2026-10-14"
    );
    expect(totals).toEqual([
      {
        branch: "Koşu",
        count: 2,
        minutes: 50,
        distanceKm: 8.5,
        last: { branch: "Koşu", durationMinutes: 20, distanceKm: 3.5 },
        lastSession: expect.objectContaining({ id: "2" }),
      },
      {
        branch: "Yoga / Esneme",
        count: 1,
        minutes: 15,
        distanceKm: 0,
        last: { branch: "Yoga / Esneme", durationMinutes: 15, distanceKm: null },
        lastSession: expect.objectContaining({ id: "3" }),
      },
    ]);
    expect(dayTotalsByBranch([], "2026-10-14")).toEqual([]);
  });
});

describe("haftalık program", () => {
  const plans: SportPlan[] = [
    { id: "p1", branch: "Koşu", weekdays: [0, 2, 4], minutes: 30 },
    { id: "p2", branch: "Yoga / Esneme", weekdays: [2], minutes: null },
  ];
  // 12 Ekim 2026 Pazartesi; bugün Çarşamba 14 Ekim.
  const sessions = [
    session("1", "Koşu", new Date(2026, 9, 14, 7), 32, 5),
    session("2", "Bisiklet", new Date(2026, 9, 12, 7), 40, 15),
  ];

  it("günün planlarını ve durumunu verir", () => {
    expect(
      plannedForDay("2026-10-12", plans, sessions, "2026-10-14").map(item => [item.plan.branch, item.status])
    ).toEqual([["Koşu", "missed"]]);
    expect(
      plannedForDay("2026-10-14", plans, sessions, "2026-10-14").map(item => [item.plan.branch, item.status])
    ).toEqual([
      ["Koşu", "done"],
      ["Yoga / Esneme", "today"],
    ]);
    expect(plannedForDay("2026-10-16", plans, sessions, "2026-10-14").map(item => item.status)).toEqual(["upcoming"]);
    expect(plannedForDay("2026-10-13", plans, sessions, "2026-10-14")).toEqual([]);
  });

  it("haftanın programa uyumunu sayar", () => {
    expect(planAdherence("2026-10-12", plans, sessions, "2026-10-14")).toEqual({ due: 3, done: 1, total: 4 });
  });

  it("günleri kısa ve okunur yazar", () => {
    expect(describeWeekdays([4, 0, 2])).toBe("Pzt · Çar · Cum");
    expect(describeWeekdays([0, 1, 2, 3, 4])).toBe("Hafta içi");
    expect(describeWeekdays([6, 5])).toBe("Hafta sonu");
    expect(describeWeekdays([0, 1, 2, 3, 4, 5, 6])).toBe("Her gün");
  });
});

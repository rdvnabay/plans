import type { StudySession } from "@personalhub/shared";
import { leastPracticed, recentDays, toPractice, weekSkills, type Practice } from "@/features/language/practice";

const session = (id: string, subjectName: string, minutes: number, date: Date, subjectId = "en"): StudySession =>
  ({
    id,
    moduleType: "language",
    subjectId,
    subjectName,
    durationMinutes: minutes,
    notes: "  ",
    createdAt: date.toISOString(),
  }) as unknown as StudySession;

const practice = (id: string, skill: Practice["skill"], minutes: number, date: Date): Practice => ({
  id,
  skill,
  minutes,
  notes: null,
  createdAt: date.toISOString(),
});

describe("toPractice", () => {
  it("API adından beceriyi okur; beceri olmayan ve başka dildeki kayıtları atlar", () => {
    expect(toPractice(session("1", "EN - listening", 20, new Date(2026, 9, 17)), "en")).toMatchObject({
      skill: "listening",
      minutes: 20,
      notes: null,
    });
    expect(toPractice(session("2", "EN - vocabulary-review", 1, new Date(2026, 9, 17)), "en")).toBeNull();
    expect(toPractice(session("3", "DE - reading", 10, new Date(2026, 9, 17), "de"), "en")).toBeNull();
  });
});

describe("weekSkills", () => {
  it("Pazartesi başlangıçlı haftada beceri başına dakikayı ve geçen haftayı toplar", () => {
    // 17 Ekim 2026 Cumartesi; hafta 12 Ekim Pazartesi başlar.
    const week = weekSkills(
      [
        practice("1", "reading", 20, new Date(2026, 9, 12, 9)),
        practice("2", "reading", 10, new Date(2026, 9, 17, 9)),
        practice("3", "speaking", 15, new Date(2026, 9, 17, 20)),
        practice("4", "listening", 40, new Date(2026, 9, 10, 9)),
      ],
      "2026-10-17"
    );
    expect(week).toEqual({
      minutes: { reading: 30, writing: 0, listening: 0, speaking: 15 },
      total: 45,
      days: 2,
      previousTotal: 40,
    });
  });
});

describe("leastPracticed", () => {
  it("en az çalışılan beceriyi önerir; boş ya da eşit haftada önermez", () => {
    expect(leastPracticed({ reading: 30, writing: 10, listening: 20, speaking: 0 })).toBe("speaking");
    expect(leastPracticed({ reading: 0, writing: 0, listening: 0, speaking: 0 })).toBeNull();
    expect(leastPracticed({ reading: 10, writing: 10, listening: 10, speaking: 10 })).toBeNull();
  });
});

describe("recentDays", () => {
  it("güne göre gruplar, en yeni gün başta", () => {
    const days = recentDays([
      practice("1", "reading", 20, new Date(2026, 9, 15, 9)),
      practice("2", "speaking", 15, new Date(2026, 9, 17, 20)),
      practice("3", "writing", 10, new Date(2026, 9, 17, 8)),
    ]);
    expect(days.map(day => [day.key, day.minutes, day.practices.map(item => item.id)])).toEqual([
      ["2026-10-17", 25, ["2", "3"]],
      ["2026-10-15", 20, ["1"]],
    ]);
  });
});

import { describe, expect, it } from "vitest";
import {
  bucketLogs,
  calendarWeeks,
  compareRanges,
  compareToRecent,
  filterLogs,
  mockInsights,
  netLostToWrongs,
  potentialNet,
  subjectBreakdown,
  totalsOf,
  type ExamLog,
} from "./exam-stats";

const today = "2026-10-17";
const log = (day: number, month: number, values: Partial<ExamLog> = {}): ExamLog => ({
  createdAt: new Date(2026, month - 1, day, 10),
  subjectId: "mat_temel",
  durationMinutes: 30,
  correctCount: 8,
  incorrectCount: 2,
  emptyCount: 0,
  totalCount: 10,
  ...values,
});

describe("dönem filtreleri", () => {
  const logs = [log(17, 10), log(11, 10), log(10, 10), log(20, 9), log(18, 10)];

  it("bugün dahil son N günü alır, gelecek tarihi dışarıda bırakır", () => {
    expect(filterLogs(logs, "7d", today)).toHaveLength(2);
    expect(filterLogs(logs, "30d", today)).toHaveLength(4);
    expect(filterLogs(logs, "all", today)).toHaveLength(4);
  });

  it("önceki eşit dönemle kıyaslar", () => {
    const { current, previous } = compareRanges(logs, "7d", today);
    expect(current.logs).toBe(2);
    expect(previous?.logs).toBe(1);
    expect(compareRanges(logs, "all", today).previous).toBeNull();
  });
});

describe("totalsOf", () => {
  it("doğruluğu boş hariç hesaplar ve aktif günü sayar", () => {
    const totals = totalsOf([
      log(17, 10, { correctCount: 12, incorrectCount: 2, emptyCount: 6, totalCount: 20 }),
      log(17, 10, { durationMinutes: 15 }),
    ]);
    expect(totals).toMatchObject({
      logs: 2,
      activeDays: 1,
      minutes: 45,
      questions: 30,
      correct: 20,
      incorrect: 4,
      empty: 6,
    });
    expect(totals.accuracy).toBeCloseTo(20 / 24);
  });

  it("soru yoksa doğruluk null", () => {
    expect(totalsOf([log(17, 10, { correctCount: 0, incorrectCount: 0, totalCount: 0 })]).accuracy).toBeNull();
  });
});

describe("bucketLogs", () => {
  it("7 günde gün gün, boş günler dahil", () => {
    const buckets = bucketLogs([log(17, 10), log(15, 10)], "7d", today);
    expect(buckets.map(item => item.label)).toEqual(["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"]);
    expect(buckets[6]).toMatchObject({ key: "2026-10-17", label: "Cmt", questions: 10 });
    expect(buckets[4]!.questions).toBe(10);
    expect(buckets[5]!.questions).toBe(0);
  });

  it("30 günde hafta hafta toplar", () => {
    const buckets = bucketLogs([log(17, 10), log(13, 10), log(12, 10), log(18, 9)], "30d", today);
    expect(buckets[0]!.key).toBe("2026-09-14");
    expect(buckets.at(-1)).toMatchObject({ key: "2026-10-12", questions: 30 });
    expect(buckets[0]).toMatchObject({ label: "18 Eyl", questions: 10 });
    expect(buckets.reduce((sum, item) => sum + item.questions, 0)).toBe(40);
  });

  it("Tümü'nde son 12 ay", () => {
    const buckets = bucketLogs([log(17, 10), log(5, 3)], "all", today);
    expect(buckets).toHaveLength(12);
    expect(buckets.at(-1)).toMatchObject({ key: "2026-10", label: "Eki", questions: 10 });
    expect(buckets.find(item => item.key === "2026-03")?.questions).toBe(10);
  });
});

describe("calendarWeeks", () => {
  it("7 günü Pazartesi başlangıçlı haftalara böler; dönem dışını işaretler", () => {
    const weeks = calendarWeeks("7d", today);
    expect(weeks.map(week => week.start)).toEqual(["2026-10-05", "2026-10-12"]);
    expect(weeks[0]!.days.filter(day => day.inRange).map(day => day.key)).toEqual(["2026-10-11"]);
    expect(weeks[1]!.days.at(-1)).toEqual({ key: "2026-10-18", inRange: false });
    expect(weeks.flatMap(week => week.days).filter(day => day.inRange)).toHaveLength(7);
  });

  it("30 ve 90 gün dönemle, Tümü son 13 haftayla hizalı", () => {
    expect(
      calendarWeeks("30d", today)
        .flatMap(week => week.days)
        .filter(day => day.inRange)
    ).toHaveLength(30);
    expect(
      calendarWeeks("90d", today)
        .flatMap(week => week.days)
        .filter(day => day.inRange)
    ).toHaveLength(90);
    expect(
      calendarWeeks("all", today)
        .flatMap(week => week.days)
        .filter(day => day.inRange)
    ).toHaveLength(91);
  });
});

describe("subjectBreakdown", () => {
  it("konuları derse toplar", () => {
    const map = new Map([
      ["mat_temel", { id: "tyt_mat", name: "Temel Matematik" }],
      ["mat_bolme", { id: "tyt_mat", name: "Temel Matematik" }],
      ["tur_sozcuk", { id: "tyt_turkce", name: "Türkçe" }],
    ]);
    const result = subjectBreakdown(
      [
        log(17, 10),
        log(16, 10, { subjectId: "mat_bolme" }),
        log(16, 10, { subjectId: "tur_sozcuk" }),
        log(16, 10, { subjectId: "bilinmeyen" }),
      ],
      map
    );
    expect(result.map(item => [item.subjectName, item.questions])).toEqual([
      ["Temel Matematik", 20],
      ["Türkçe", 10],
    ]);
  });
});

describe("deneme çıkarımları", () => {
  it("yanlışların götürdüğü net ve potansiyel net", () => {
    expect(netLostToWrongs("tyt", 8)).toBe(2);
    expect(netLostToWrongs("lgs", 3)).toBe(1);
    expect(potentialNet("tyt", 70, 4)).toBe(75);
    expect(potentialNet("lgs", 60, 3)).toBe(64);
  });

  it("son 5 denemenin ortalamasıyla kıyaslar", () => {
    expect(compareToRecent(70, [50, 60, 62, 64, 66, 68])).toEqual({ average: 64, diff: 6 });
    expect(compareToRecent(70, [])).toBeNull();
  });

  it("yargısız 2-3 madde üretir", () => {
    const insights = mockInsights("tyt", [
      { subjectName: "Türkçe", correctCount: 30, incorrectCount: 6, emptyCount: 4, totalCount: 40, netScore: 28.5 },
      {
        subjectName: "Temel Matematik",
        correctCount: 15,
        incorrectCount: 5,
        emptyCount: 20,
        totalCount: 40,
        netScore: 13.75,
      },
    ]);
    expect(insights).toEqual([
      "Yanlışlar 2,75 net götürdü; bunlar kurtarılabilir netler.",
      "En çok net Temel Matematik bölümünde kaçtı (26,3 net).",
      "Boş oranı %30; boş kalan konular tekrar listen için iyi bir başlangıç.",
    ]);
  });
});

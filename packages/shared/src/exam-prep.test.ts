import { describe, expect, it } from "vitest";
import {
  accuracyOf,
  activityLevel,
  formatAccuracy,
  buildExamActivity,
  calculateExamNet,
  classifyTopic,
  daysBetweenKeys,
  deriveEmptyCount,
  EXAM_DEFINITIONS,
  examStreak,
  getDisplayTopicName,
  getTopicGroupName,
  isExamKind,
  mockSubjectAverages,
  nextOfficialExamDate,
  recentDateKeys,
  summarizeMockTrend,
  type MockExamLike,
} from "./exam-prep";

describe("sınav tanımları", () => {
  it("resmî soru sayıları toplamı doğru", () => {
    const total = (kind: keyof typeof EXAM_DEFINITIONS) =>
      EXAM_DEFINITIONS[kind].sections.reduce((sum, item) => sum + item.questions, 0);
    expect(total("tyt")).toBe(120);
    expect(total("lgs")).toBe(90);
    expect(total("kpss")).toBe(120);
    expect(total("ayt")).toBe(160);
  });

  it("TYT matematik bölümü tam adıyla tanımlı", () => {
    expect(EXAM_DEFINITIONS.tyt.sections.find(item => item.subjectId === "tyt_mat")?.name).toBe("Temel Matematik");
  });

  it("geçerli sınav türünü tanır", () => {
    expect(isExamKind("ayt")).toBe(true);
    expect(isExamKind("ales")).toBe(false);
    expect(isExamKind(3)).toBe(false);
  });
});

describe("calculateExamNet", () => {
  it("LGS'de 3, diğerlerinde 4 yanlış bir doğruyu götürür", () => {
    expect(calculateExamNet("tyt", 30, 8)).toBe(28);
    expect(calculateExamNet("lgs", 18, 3)).toBe(17);
  });

  it("iki ondalığa yuvarlar ve eksiye düşmez", () => {
    expect(calculateExamNet("ayt", 10, 1)).toBe(9.75);
    expect(calculateExamNet("lgs", 10, 1)).toBe(9.67);
    expect(calculateExamNet("kpss", 0, 5)).toBe(0);
  });
});

describe("deriveEmptyCount", () => {
  it("boşu soru sayısından türetir", () => {
    expect(deriveEmptyCount(40, 30, 6)).toBe(4);
    expect(deriveEmptyCount(20, 20, 0)).toBe(0);
  });

  it("doğru + yanlış soru sayısını aşarsa null", () => {
    expect(deriveEmptyCount(20, 18, 3)).toBeNull();
  });
});

describe("konu grupları", () => {
  it("önekli konuyu gruplar ve öneki atar", () => {
    expect(getTopicGroupName("Fen Bilimleri", "Fizik: Kuvvet & Hareket")).toBe("Fizik");
    expect(getDisplayTopicName("Fizik: Kuvvet & Hareket")).toBe("Kuvvet & Hareket");
  });

  it("matematikteki geometri konularını ayırır", () => {
    expect(getTopicGroupName("Temel Matematik", "Üçgenler")).toBe("Geometri");
    expect(getTopicGroupName("Temel Matematik", "Olasılık")).toBeNull();
  });
});

describe("classifyTopic", () => {
  it("kaydı olmayan konu başlanmadı", () => {
    expect(classifyTopic(undefined)).toBe("new");
    expect(classifyTopic({ sessionCount: 0, totalCount: 0, correctCount: 0, incorrectCount: 0 })).toBe("new");
  });

  it("az soruda doğruluk oranına göre yargılamaz", () => {
    expect(classifyTopic({ sessionCount: 1, totalCount: 5, correctCount: 1, incorrectCount: 4 })).toBe("progressing");
  });

  it("doğruluk oranına (D / (D + Y)) göre sınıflar", () => {
    expect(classifyTopic({ sessionCount: 2, totalCount: 20, correctCount: 10, incorrectCount: 10 })).toBe("needsWork");
    expect(classifyTopic({ sessionCount: 2, totalCount: 20, correctCount: 14, incorrectCount: 6 })).toBe("progressing");
    expect(classifyTopic({ sessionCount: 2, totalCount: 20, correctCount: 17, incorrectCount: 3 })).toBe("strong");
  });

  it("boş bırakılan sorular doğruluğu düşürmez", () => {
    // 12 doğru, 2 yanlış, 6 boş: eski hesapta %60 idi, D/(D+Y) ile %86.
    expect(classifyTopic({ sessionCount: 1, totalCount: 20, correctCount: 12, incorrectCount: 2 })).toBe("strong");
  });
});

describe("accuracyOf", () => {
  it("boşu hariç tutar", () => {
    expect(accuracyOf(12, 2)).toBeCloseTo(12 / 14);
    expect(accuracyOf(0, 0)).toBeNull();
    expect(formatAccuracy(9, 1)).toBe("%90");
    expect(formatAccuracy(0, 0)).toBe("—");
  });
});

describe("sınav tarihi", () => {
  it("gün farkını takvim gününe göre hesaplar", () => {
    expect(daysBetweenKeys("2026-10-17", "2026-10-25")).toBe(8);
    expect(daysBetweenKeys("2026-10-17", "2026-10-17")).toBe(0);
    expect(daysBetweenKeys("2026-03-28", "2026-03-30")).toBe(2);
  });

  it("geçmiş resmî tarihleri atlar", () => {
    expect(nextOfficialExamDate("kpss", "2026-10-26")?.date).toBe("2026-11-01");
    expect(nextOfficialExamDate("tyt", "2026-10-17")).toBeNull();
  });
});

const mock = (
  takenAt: string,
  totalNet: number,
  scope: MockExamLike["scope"] = "fullExam",
  results: MockExamLike["results"] = []
): MockExamLike => ({
  takenAt,
  totalNet,
  scope,
  results,
});

describe("summarizeMockTrend", () => {
  it("deneme yoksa boş özet döner", () => {
    expect(summarizeMockTrend([])).toMatchObject({ count: 0, latestNet: null, delta: null, points: [] });
  });

  it("tarihe göre sıralar, son farkı ve ortalamayı hesaplar", () => {
    const summary = summarizeMockTrend([
      mock("2026-10-10T09:00:00Z", 70),
      mock("2026-10-01T09:00:00Z", 62.5),
      mock("2026-10-15T09:00:00Z", 74.25),
      mock("2026-10-12T09:00:00Z", 30, "subject"),
    ]);
    expect(summary.count).toBe(3);
    expect(summary.latestNet).toBe(74.25);
    expect(summary.delta).toBe(4.3);
    expect(summary.bestNet).toBe(74.25);
    expect(summary.averageNet).toBe(68.9);
    expect(summary.points.map(point => point.net)).toEqual([62.5, 70, 74.25]);
  });
});

describe("mockSubjectAverages", () => {
  it("tam denemelerden ders ortalaması ve son neti çıkarır", () => {
    const averages = mockSubjectAverages([
      mock("2026-10-01T09:00:00Z", 0, "fullExam", [
        { subjectId: "tyt_mat", subjectName: "Temel Matematik", netScore: 20, totalCount: 40 },
        { subjectId: "tyt_fen", subjectName: "Fen Bilimleri", netScore: 0, totalCount: 0 },
      ]),
      mock("2026-10-08T09:00:00Z", 0, "fullExam", [
        { subjectId: "tyt_mat", subjectName: "Temel Matematik", netScore: 25, totalCount: 40 },
      ]),
    ]);
    expect(averages).toEqual([
      { subjectId: "tyt_mat", subjectName: "Temel Matematik", averageNet: 22.5, latestNet: 25, attempts: 2 },
    ]);
  });
});

describe("çalışma takvimi", () => {
  const activity = buildExamActivity(
    [
      { createdAt: new Date(2026, 9, 17, 10), durationMinutes: 30, totalCount: 20 },
      { createdAt: new Date(2026, 9, 16, 10), durationMinutes: 20, totalCount: 0 },
      { createdAt: new Date(2026, 9, 14, 10), durationMinutes: 10, totalCount: 5 },
    ],
    [{ takenAt: new Date(2026, 9, 15, 10).toISOString(), durationMinutes: 165, results: [{ totalCount: 120 }] }]
  );

  it("günlere toplar", () => {
    expect(activity["2026-10-17"]).toEqual({ questions: 20, minutes: 30, mocks: 0 });
    expect(activity["2026-10-15"]).toEqual({ questions: 120, minutes: 165, mocks: 1 });
  });

  it("yoğunluk seviyesini hesaplar", () => {
    expect(activityLevel(undefined)).toBe(0);
    expect(activityLevel(activity["2026-10-14"])).toBe(1);
    expect(activityLevel(activity["2026-10-17"])).toBe(2);
    expect(activityLevel(activity["2026-10-15"])).toBe(3);
  });

  it("seriyi bugünden (veya dünden) geriye sayar", () => {
    expect(examStreak(activity, "2026-10-17")).toBe(4);
    expect(examStreak(activity, "2026-10-18")).toBe(4);
    expect(examStreak(activity, "2026-10-19")).toBe(0);
  });

  it("son günleri eskiden yeniye verir", () => {
    expect(recentDateKeys("2026-10-17", 3)).toEqual(["2026-10-15", "2026-10-16", "2026-10-17"]);
  });
});

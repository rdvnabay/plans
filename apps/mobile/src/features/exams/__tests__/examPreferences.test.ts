import { parseExamPreferences, withExams } from "@/features/exams/examPreferences";

describe("parseExamPreferences", () => {
  it("kayıt yoksa sınav seçilmemiş kabul eder", () => {
    expect(parseExamPreferences(null)).toEqual({ exams: [], active: null, goals: {} });
    expect(parseExamPreferences("{bozuk")).toEqual({ exams: [], active: null, goals: {} });
  });

  it("geçersiz sınavları ve hedefleri ayıklar", () => {
    const parsed = parseExamPreferences(
      JSON.stringify({
        exams: ["ayt", "ales", "tyt", "ayt"],
        active: "lgs",
        goals: {
          tyt: { targetNet: 85, examDate: "2027-06-19" },
          ales: { targetNet: 1 },
          ayt: { targetNet: -3, examDate: "yarın" },
        },
      })
    );
    expect(parsed).toEqual({
      exams: ["ayt", "tyt"],
      active: "ayt",
      goals: { tyt: { targetNet: 85, examDate: "2027-06-19" }, ayt: { targetNet: null, examDate: null } },
    });
  });
});

describe("withExams", () => {
  it("açık sınav listeden çıkınca ilk sınava geçer", () => {
    expect(withExams({ exams: ["tyt", "ayt"], active: "ayt", goals: {} }, ["tyt", "kpss"])).toEqual({
      exams: ["tyt", "kpss"],
      active: "tyt",
      goals: {},
    });
  });
});

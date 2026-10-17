import { describe, expect, it } from "vitest";
import { foldTurkish, matchesQuery } from "./text-search";

describe("foldTurkish", () => {
  it("Türkçe karakterleri ve büyük harfleri katlar", () => {
    expect(foldTurkish("  Kürk Mantolu   MADONNA ")).toBe("kurk mantolu madonna");
    expect(foldTurkish("IŞIK İĞNE Çiçek Öğün")).toBe("isik igne cicek ogun");
    expect(foldTurkish("Hâlâ")).toBe("hala");
  });
});

describe("matchesQuery", () => {
  const fields = ["Kürk Mantolu Madonna", "Sabahattin Ali"];

  it("Türkçe karakter yazmadan bulur", () => {
    expect(matchesQuery(fields, "kurk")).toBe(true);
    expect(matchesQuery(fields, "SABAHATTİN")).toBe(true);
  });

  it("her kelime bir alanda geçmeli; sıra önemsiz", () => {
    expect(matchesQuery(fields, "ali madonna")).toBe(true);
    expect(matchesQuery(fields, "ali tutunamayanlar")).toBe(false);
  });

  it("boş sorgu her şeyi eşler, boş alanlar yok sayılır", () => {
    expect(matchesQuery(fields, "   ")).toBe(true);
    expect(matchesQuery([null, "Oğuz Atay", undefined], "oguz")).toBe(true);
  });
});

import type { BookDetailDto } from "@personalhub/api-client";
import { describeResults, filterBooks, indexBooks } from "@/features/library/bookList";

const book = (
  id: string,
  title: string,
  author: string,
  status: number,
  lastReadAt: string | null = null
): BookDetailDto => ({
  id,
  title,
  author,
  isbn: null,
  category: null,
  totalPages: 100,
  currentPage: 0,
  progressPercentage: 0,
  status,
  totalMinutesRead: 0,
  sessionCount: 0,
  rating: null,
  summary: null,
  lastReadAt,
  notes: [],
  currentReadingCycle: 1,
  readingCycles: [],
  readingSessions: [],
});

const index = indexBooks([
  book("1", "Kürk Mantolu Madonna", "Sabahattin Ali", 3, "2026-10-01T10:00:00Z"),
  book("2", "Tutunamayanlar", "Oğuz Atay", 2, "2026-10-16T10:00:00Z"),
  book("3", "İçimizdeki Şeytan", "Sabahattin Ali", 1),
  book("4", "Çalıkuşu", "Reşat Nuri Güntekin", 1),
]);

describe("filterBooks", () => {
  it("Türkçe karakter yazmadan ad ve yazarda arar", () => {
    expect(filterBooks(index, { query: "sabahattin", filter: "all", sort: "title" }).map(item => item.id)).toEqual([
      "3",
      "1",
    ]);
    expect(filterBooks(index, { query: "calikusu", filter: "all", sort: "title" }).map(item => item.id)).toEqual(["4"]);
  });

  it("rafa göre süzer", () => {
    expect(filterBooks(index, { query: "", filter: "planned", sort: "title" }).map(item => item.id)).toEqual([
      "4",
      "3",
    ]);
  });

  it("Türkçe alfabe sırası ve son okunan sıralaması", () => {
    expect(filterBooks(index, { query: "", filter: "all", sort: "title" }).map(item => item.title)).toEqual([
      "Çalıkuşu",
      "İçimizdeki Şeytan",
      "Kürk Mantolu Madonna",
      "Tutunamayanlar",
    ]);
    expect(
      filterBooks(index, { query: "", filter: "all", sort: "recent" })
        .map(item => item.id)
        .slice(0, 2)
    ).toEqual(["2", "1"]);
  });
});

describe("describeResults", () => {
  it("sayıyı cümleyle anlatır", () => {
    expect(describeResults(12, { query: "", filter: "planned" })).toBe("12 okunacak kitap");
    expect(describeResults(2, { query: "ali", filter: "all" })).toBe("“ali” için 2 kitap");
    expect(describeResults(0, { query: "xyz", filter: "all" })).toBe("“xyz” için kitap bulunamadı.");
  });
});

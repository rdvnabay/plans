import type { BookDetailDto } from "@personalhub/api-client";
import { foldTurkish, matchesFolded } from "@personalhub/shared";
import { BOOK_STATUS } from "@/features/library/api";

export type BookFilter = "all" | "reading" | "planned" | "done" | "paused";
export type BookSort = "recent" | "title" | "author";

export const bookFilters: readonly { value: BookFilter; label: string; status?: number }[] = [
  { value: "all", label: "Tümü" },
  { value: "reading", label: "Okunuyor", status: BOOK_STATUS.reading },
  { value: "planned", label: "Okunacak", status: BOOK_STATUS.planned },
  { value: "done", label: "Bitti", status: BOOK_STATUS.done },
  { value: "paused", label: "Ara verildi", status: BOOK_STATUS.paused },
];

export const bookSorts: readonly { value: BookSort; label: string }[] = [
  { value: "recent", label: "Son okunan" },
  { value: "title", label: "Ada göre" },
  { value: "author", label: "Yazara göre" },
];

export type IndexedBook = { book: BookDetailDto; searchText: string };

/** Arama metni kitap başına bir kez katlanır; binlerce kitapta her tuş vuruşunda yeniden hesaplanmaz. */
export function indexBooks(books: readonly BookDetailDto[]): IndexedBook[] {
  return books.map(book => ({
    book,
    searchText: foldTurkish([book.title, book.author, book.category, book.isbn].filter(Boolean).join(" ")),
  }));
}

const collator = new Intl.Collator("tr-TR", { sensitivity: "base" });

const comparators: Record<BookSort, (a: BookDetailDto, b: BookDetailDto) => number> = {
  // Hiç okunmamış kitaplar sona; eşitlikte ada göre.
  recent: (a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? "") || collator.compare(a.title, b.title),
  title: (a, b) => collator.compare(a.title, b.title),
  author: (a, b) => collator.compare(a.author, b.author) || collator.compare(a.title, b.title),
};

export function filterBooks(
  index: readonly IndexedBook[],
  options: { query: string; filter: BookFilter; sort: BookSort }
): BookDetailDto[] {
  const status = bookFilters.find(item => item.value === options.filter)?.status;
  return index
    .filter(
      item => (status === undefined || item.book.status === status) && matchesFolded(item.searchText, options.query)
    )
    .map(item => item.book)
    .sort(comparators[options.sort]);
}

/** Sonuç sayısını cümleyle anlatır (ör. "Okunacak 12 kitap", "“kurk” için 2 kitap"). */
export function describeResults(count: number, options: { query: string; filter: BookFilter }): string {
  const scope =
    options.filter === "all"
      ? ""
      : `${bookFilters.find(item => item.value === options.filter)!.label.toLocaleLowerCase("tr-TR")} `;
  const query = options.query.trim();
  if (count === 0) return query ? `“${query}” için ${scope}kitap bulunamadı.` : `Bu rafta kitap yok.`;
  return query ? `“${query}” için ${count} ${scope}kitap` : `${count} ${scope}kitap`;
}

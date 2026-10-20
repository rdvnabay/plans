import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { estimateFinish } from "@/features/library/api";
import { booksReadOn } from "@/features/library/LibraryScreen";
import { ProgressForm } from "@/features/library/ProgressForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { recordReadingSession: jest.fn(async () => ({ data: {} })) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const book = (overrides: Partial<BookDetailDto> = {}): BookDetailDto => ({
  id: "b1",
  title: "Kürk Mantolu Madonna",
  author: "Sabahattin Ali",
  isbn: null,
  category: null,
  totalPages: 160,
  currentPage: 40,
  progressPercentage: 25,
  status: 2,
  totalMinutesRead: 0,
  sessionCount: 0,
  rating: null,
  summary: null,
  lastReadAt: null,
  notes: [],
  currentReadingCycle: 1,
  readingCycles: [],
  readingSessions: [],
  ...overrides,
});

describe("NumberStepper", () => {
  it("değere dokunup yazılan sayıyı sınırlar içinde uygular", async () => {
    const onChange = jest.fn();
    await render(<NumberStepper label="Sayfa" value={40} onChange={onChange} min={41} max={160} />);

    const input = screen.getByLabelText("Sayfa");
    await fireEvent(input, "focus");
    await fireEvent.changeText(input, "999");
    await fireEvent(input, "blur");
    expect(onChange).toHaveBeenLastCalledWith(160);

    await fireEvent(input, "focus");
    await fireEvent.changeText(input, "");
    await fireEvent(input, "blur");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("ProgressForm", () => {
  it("kaçıncı sayfada olunduğunu sorar ve okunan aralığı gönderir", async () => {
    const onSaved = jest.fn();
    await render(<ProgressForm book={book()} onSaved={onSaved} />, { wrapper: Providers });

    expect(screen.getByText("+10 sayfa · %31")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "+50" }));
    expect(screen.getByText("+50 sayfa · %56")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith("+50 sayfa kaydedildi; 90. sayfadasın."));
    expect(mobileApi.recordReadingSession).toHaveBeenCalledWith(
      "b1",
      expect.objectContaining({ newCurrentPage: 90, startPage: 40, endPage: 90, durationMinutes: 0 })
    );
  });

  it("son kaydı başta gösterir; tarih ve süre tek dokunuşla seçilir", async () => {
    await render(<ProgressForm book={book()} onSaved={jest.fn()} />, { wrapper: Providers });

    expect(screen.getByLabelText("Son kaydın 40. sayfa, yüzde 25. 120 sayfa kaldı.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("tab", { name: "Dün" }));
    await fireEvent.press(screen.getByRole("button", { name: "30 dk" }));
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    await waitFor(() =>
      expect(mobileApi.recordReadingSession).toHaveBeenLastCalledWith(
        "b1",
        expect.objectContaining({ durationMinutes: 30 })
      )
    );
    const payload = (mobileApi.recordReadingSession as jest.Mock).mock.calls.at(-1)![1] as { sessionDate: string };
    expect(new Date(payload.sessionDate).getDate()).toBe(new Date(Date.now() - 86_400_000).getDate());
  });

  it("'Bitirdim' son sayfayı seçer", async () => {
    await render(<ProgressForm book={book()} onSaved={jest.fn()} />, { wrapper: Providers });
    await fireEvent.press(screen.getByRole("button", { name: "Bitirdim" }));
    expect(screen.getByRole("button", { name: "Kitabı bitirdim" })).toBeOnTheScreen();
  });
});

describe("booksReadOn", () => {
  it("bir günün okumalarını kitap başına toplar", () => {
    const at = (hour: number) => new Date(2026, 9, 17, hour).toISOString();
    const session = (id: string, createdAt: string, startPage: number, endPage: number) => ({
      id,
      createdAt,
      durationMinutes: 10,
      startPage,
      endPage,
      pagesRead: endPage - startPage,
      readingCycleNumber: 1,
      notes: null,
    });
    const books = [
      book({
        readingSessions: [
          session("s1", at(9), 40, 55),
          session("s2", at(21), 55, 70),
          session("s3", new Date(2026, 9, 16, 9).toISOString(), 20, 40),
        ],
      }),
      book({ id: "b2", title: "Tutunamayanlar", readingSessions: [] }),
    ];
    expect(booksReadOn("2026-10-17", books)).toEqual([
      { bookId: "b1", title: "Kürk Mantolu Madonna", pages: 30, minutes: 20, startPage: 40, endPage: 70 },
    ]);
    expect(booksReadOn("2026-10-15", books)).toEqual([]);
  });
});

describe("estimateFinish", () => {
  it("son 14 günün takvim günlerine göre hız ve kalan gün", () => {
    const now = new Date(2026, 9, 17, 20);
    const sessions = [
      {
        id: "s1",
        createdAt: new Date(2026, 9, 13, 20).toISOString(),
        durationMinutes: 0,
        startPage: 0,
        endPage: 20,
        pagesRead: 20,
        readingCycleNumber: 1,
        notes: null,
      },
      {
        id: "s2",
        createdAt: new Date(2026, 9, 16, 20).toISOString(),
        durationMinutes: 0,
        startPage: 20,
        endPage: 40,
        pagesRead: 20,
        readingCycleNumber: 1,
        notes: null,
      },
    ];
    expect(estimateFinish(book({ readingSessions: sessions }), now)).toEqual({ pagesPerDay: 10, daysLeft: 12 });
    expect(estimateFinish(book(), now)).toBeNull();
  });
});

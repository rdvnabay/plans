import type { PropsWithChildren } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { BookDetailDto } from "@personalhub/api-client";
import { addDaysToKey, toDateKey } from "@personalhub/shared";
import { LibraryScreen } from "@/features/library/LibraryScreen";

const todayKey = toDateKey(new Date());
const at = (dayOffset: number, pages: number) => ({
  id: `s${dayOffset}`,
  createdAt: new Date(`${addDaysToKey(todayKey, dayOffset)}T12:00:00`).toISOString(),
  durationMinutes: 0,
  startPage: 0,
  endPage: pages,
  pagesRead: pages,
  readingCycleNumber: 1,
  notes: null,
});

const mockBook: BookDetailDto = {
  id: "b1",
  title: "Kürk Mantolu Madonna",
  author: "Sabahattin Ali",
  isbn: null,
  category: null,
  totalPages: 300,
  currentPage: 60,
  progressPercentage: 20,
  status: 2,
  totalMinutesRead: 0,
  sessionCount: 2,
  rating: null,
  summary: null,
  lastReadAt: null,
  notes: [],
  currentReadingCycle: 1,
  readingCycles: [],
  readingSessions: [at(0, 30), at(-1, 10)],
};

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() },
}));
jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getLibrarySummary: jest.fn(async () => ({
      data: {
        totalBooks: 1,
        currentlyReading: 1,
        completedBooks: 0,
        totalPagesRead: 40,
        totalMinutesRead: 0,
        books: [mockBook],
        deletedBookSessions: [],
      },
    })),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

describe("LibraryScreen günlük hedef", () => {
  it("haftalık 140 sayfa hedefiyle her günü günlük 20 sayfalık paya göre işaretler", async () => {
    await AsyncStorage.setItem("personalhub.mobile.library.v1", JSON.stringify({ weeklyPagesGoal: 140 }));
    await render(<LibraryScreen />, { wrapper: Providers });

    expect(await screen.findByText("Günlük pay 20 sayfa", {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getAllByText("Günlük pay tamam (20 sayfa)").length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/30 sayfa, günlük pay tamam \(20 sayfa\)$/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/10 sayfa, okuma günü sayıldı · günlük paya 10 sayfa$/)).toBeOnTheScreen();
  }, 30_000);
});

describe("LibraryScreen düzeni", () => {
  const { mobileApi } = jest.requireMock("@/api/client") as { mobileApi: { getLibrarySummary: jest.Mock } };
  const books = (count: number): BookDetailDto[] =>
    Array.from({ length: count }, (_, index) => ({
      ...mockBook,
      id: `b${index}`,
      title: `Kitap ${index + 1}`,
      readingSessions: [],
    }));

  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("okunan kitapları alt alta listeler; fazlası aynı yerde açılır", async () => {
    mobileApi.getLibrarySummary.mockResolvedValueOnce({
      data: {
        totalBooks: 4,
        currentlyReading: 4,
        completedBooks: 0,
        totalPagesRead: 0,
        totalMinutesRead: 0,
        books: books(4),
      },
    });
    await render(<LibraryScreen />, { wrapper: Providers });

    expect(await screen.findByRole("header", { name: "Okuduklarım" }, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: /^Kitap 3,/ })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: /^Kitap 4,/ })).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: /1 kitap daha göster/ }));
    expect(screen.getByRole("button", { name: /^Kitap 4,/ })).toBeOnTheScreen();
  }, 30_000);

  it("Okuduklarım durum filtreleriyle süzülür; boş filtre ve ayrı bitirilenler bölümü yok", async () => {
    const list = books(3);
    list[1] = { ...list[1]!, status: 1 };
    list[2] = { ...list[2]!, status: 3 };
    mobileApi.getLibrarySummary.mockResolvedValueOnce({
      data: {
        totalBooks: 3,
        currentlyReading: 1,
        completedBooks: 1,
        totalPagesRead: 0,
        totalMinutesRead: 0,
        books: list,
      },
    });
    await render(<LibraryScreen />, { wrapper: Providers });

    const reading = await screen.findByRole("button", { name: "Okunuyor · 1" }, { timeout: 5000 });
    expect(reading).toBeSelected();
    expect(screen.getByRole("button", { name: /^Kitap 1,/ })).toBeOnTheScreen();
    expect(screen.queryByText("Kitap 2")).toBeNull();
    expect(screen.queryByRole("button", { name: /Ara verildi/ })).toBeNull();
    expect(screen.queryByText("Bitirdiklerin")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "Okunacak · 1" }));
    expect(screen.getByText("Kitap 2")).toBeOnTheScreen();
    expect(screen.queryByText("Kitap 3")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "Tümü · 3" }));
    expect(screen.getByText("Kitap 2")).toBeOnTheScreen();
    expect(screen.getByText("Kitap 3")).toBeOnTheScreen();
  }, 30_000);

  it("hedef yokken en üstte hedef koyma kartı, grafik ve gün ayrı kartlarda görünür", async () => {
    await render(<LibraryScreen />, { wrapper: Providers });

    expect(await screen.findByRole("button", { name: "Hedef koy" }, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Son 7 gün" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Bugün" })).toBeOnTheScreen();
  }, 30_000);

  it("haftalık hedefte kart toplam sayfayı ve okuma günlerini gösterir", async () => {
    await AsyncStorage.setItem("personalhub.mobile.library.v1", JSON.stringify({ weeklyPagesGoal: 140 }));
    await render(<LibraryScreen />, { wrapper: Providers });

    expect(
      await screen.findByLabelText("Son 7 günde 40 sayfa, hedef 140. 100 sayfa kaldı.", {}, { timeout: 5000 })
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("Son 7 günün 2'inde okudun, hedef 5 gün")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Hedefi düzenle: Haftalık" })).toBeOnTheScreen();
  }, 30_000);
});

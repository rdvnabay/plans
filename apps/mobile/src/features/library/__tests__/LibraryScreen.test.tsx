import type { PropsWithChildren } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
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

jest.mock("expo-router", () => ({ router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() } }));
jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getLibrarySummary: jest.fn(async () => ({ data: { totalBooks: 1, currentlyReading: 1, completedBooks: 0, totalPagesRead: 40, totalMinutesRead: 0, books: [mockBook] } })),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

describe("LibraryScreen günlük hedef", () => {
  it("haftalık 140 sayfa hedefiyle her günü günlük 20 sayfaya göre işaretler", async () => {
    await AsyncStorage.setItem("personalhub.mobile.library.v1", JSON.stringify({ weeklyPagesGoal: 140 }));
    await render(<LibraryScreen />, { wrapper: Providers });

    expect(await screen.findByText("Günlük hedef 20 sayfa", {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByText("Günlük hedefin 10 sayfa üstünde (20 sayfa)")).toBeOnTheScreen();
    expect(screen.getByLabelText(/30 sayfa, günlük hedefin 10 sayfa üstünde$/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/10 sayfa, günlük hedefin 10 sayfa altında$/)).toBeOnTheScreen();
  }, 30_000);
});

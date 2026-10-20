import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { BookDetailDto } from "@personalhub/api-client";
import { AllBooksScreen } from "@/features/library/AllBooksScreen";

const book = (index: number, title: string, author: string, status: number): BookDetailDto => ({
  id: `b${index}`,
  title,
  author,
  isbn: null,
  category: null,
  totalPages: 200,
  currentPage: 0,
  progressPercentage: 0,
  status,
  totalMinutesRead: 0,
  sessionCount: 0,
  rating: null,
  summary: null,
  lastReadAt: null,
  notes: [],
  currentReadingCycle: 1,
  readingCycles: [],
  readingSessions: [],
});

const mockBooks = [
  book(0, "Kürk Mantolu Madonna", "Sabahattin Ali", 3),
  book(1, "İçimizdeki Şeytan", "Sabahattin Ali", 1),
  ...Array.from({ length: 1998 }, (_, index) =>
    book(index + 2, `Deneme Kitabı ${index + 1}`, `Yazar ${index % 50}`, 1 + (index % 4))
  ),
];

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => ({}),
}));

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getLibrarySummary: jest.fn(async () => ({
      data: {
        totalBooks: mockBooks.length,
        currentlyReading: 0,
        completedBooks: 0,
        totalPagesRead: 0,
        totalMinutesRead: 0,
        books: mockBooks,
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

describe("AllBooksScreen", () => {
  it("2000 kitapta yalnız görünen satırları çizer; Türkçe karaktersiz arar ve rafa göre süzer", async () => {
    await render(<AllBooksScreen />, { wrapper: Providers });

    expect(await screen.findByText("2000 kitap", {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getAllByText(/Deneme Kitabı/).length).toBeLessThan(100);

    await fireEvent.changeText(screen.getByLabelText("Kitap ara"), "sabahattin");
    expect(await screen.findByText("“sabahattin” için 2 kitap")).toBeOnTheScreen();
    expect(screen.getByText("Kürk Mantolu Madonna")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Okunacak" }));
    expect(await screen.findByText("“sabahattin” için 1 okunacak kitap")).toBeOnTheScreen();
    expect(screen.getByText("İçimizdeki Şeytan")).toBeOnTheScreen();
    expect(screen.queryByText("Kürk Mantolu Madonna")).toBeNull();
    // Tam ekran akış testi: paralel çalışmada varsayılan 5 sn yetmeyebiliyor.
  }, 30_000);
});

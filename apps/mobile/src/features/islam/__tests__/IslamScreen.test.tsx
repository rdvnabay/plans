import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { toDateKey } from "@personalhub/shared";
import { IslamScreen } from "@/features/islam/IslamScreen";

const mockToday = toDateKey(new Date());
const mockStore: { day: Record<string, unknown> } = {
  day: { date: mockToday, fajrFard: true, dhuhrFard: true, updatedAt: "" },
};

jest.mock("expo-router", () => ({ router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn() } }));
jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getPrayerTracking: jest.fn(async () => ({ data: [mockStore.day] })),
    savePrayerTracking: jest.fn(async (payload: Record<string, unknown>) => {
      mockStore.day = { ...payload, updatedAt: "" };
      return { data: mockStore.day };
    }),
    getQuranProgress: jest.fn(async () => ({
      data: {
        currentKhatmNumber: 1,
        completedKhatms: 0,
        lastPage: 30,
        currentJuzNumber: 2,
        completedJuzNumbers: [1],
        totalPages: 604,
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

describe("IslamScreen", () => {
  it("İslami gelişim başlığını ve namaz kartlarını gösterir", async () => {
    await render(<IslamScreen />, { wrapper: Providers });

    expect(screen.getByRole("header", { name: "İslami gelişim" })).toBeOnTheScreen();
    expect(screen.getAllByText(/(Sabah|Öğle|İkindi|Akşam|Yatsı) Vakti/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("5 Vakit Namaz Saat & Süreleri").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Günün 5 Vakti").length).toBeGreaterThanOrEqual(1);
  });
});

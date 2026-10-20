import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { toDateKey } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { IslamScreen } from "@/features/islam/IslamScreen";

const mockToday = toDateKey(new Date());
// Sunucu taklidi kaydı hatırlar; kayıttan sonraki yeniden çekme güncel günü döndürür.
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
  it("bugünün vakitlerini gösterir; daireye dokununca o vaktin farzını kaydeder", async () => {
    await render(<IslamScreen />, { wrapper: Providers });

    // Hem üst kartta hem seçili günün (bugün) başlığında görünür.
    expect(await screen.findAllByText("2/5 farz", {}, { timeout: 5000 })).toHaveLength(2);
    expect(screen.getByText("Hatim %5 · 2. cüz · 30. sayfa")).toBeOnTheScreen();
    expect(screen.getByRole("checkbox", { name: "Sabah farzı" })).toBeChecked();

    await fireEvent.press(screen.getByRole("checkbox", { name: "İkindi farzı" }));

    await waitFor(() =>
      expect(mobileApi.savePrayerTracking).toHaveBeenCalledWith(
        expect.objectContaining({ date: mockToday, asrFard: true, fajrFard: true })
      )
    );
    expect(await screen.findAllByText("3/5 farz")).toHaveLength(2);
  }, 30_000);
});

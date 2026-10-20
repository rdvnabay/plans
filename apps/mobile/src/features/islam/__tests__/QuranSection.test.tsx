import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { mobileApi } from "@/api/client";
import { QuranSection } from "@/features/islam/QuranSection";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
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
    getQuranReading: jest.fn(async () => ({ data: [] })),
    getQuranStart: jest.fn(async () => ({ data: { khatmNumber: 1, startPage: 30 } })),
    recordQuranReading: jest.fn(async (payload: { date: string; lastPage: number }) => ({
      data: { id: "r1", date: payload.date, khatmNumber: 1, startPage: 30, lastPage: payload.lastPage },
    })),
    deleteQuranReading: jest.fn(async () => undefined),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("QuranSection", () => {
  it("hatim durumunu ve şu anki cüzü gösterir", async () => {
    await render(<QuranSection />, { wrapper: Providers });

    expect(await screen.findByText("2. cüz · s. 22–41")).toBeOnTheScreen();
    expect(screen.getByText("1. hatim · 1/30 cüz · 30/604 sayfa")).toBeOnTheScreen();
    expect(screen.getByLabelText("2. cüz ilerlemesi yüzde 45")).toBeOnTheScreen();
  });

  it("seçilen son sayfayı bugünün kaydı olarak gönderir", async () => {
    await render(<QuranSection />, { wrapper: Providers });

    expect(await screen.findByText("Okumaya 31. sayfadan devam edilir.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "40" }));
    await fireEvent.press(screen.getByRole("button", { name: "İlerlemeyi kaydet" }));

    await waitFor(() =>
      expect(mobileApi.recordQuranReading).toHaveBeenCalledWith(expect.objectContaining({ lastPage: 40 }))
    );
    expect(await screen.findByText("40. sayfaya kadar kaydedildi (+10 sayfa).")).toBeOnTheScreen();
  });
});

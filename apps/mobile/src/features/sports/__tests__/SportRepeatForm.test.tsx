import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { SportSessionDto } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { SportRepeatForm } from "@/features/sports/SportRepeatForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    updateSportSession: jest.fn(async (id: string, payload: Record<string, unknown>) => ({
      data: { id, ...payload, createdAt: "" },
    })),
    recordSportSession: jest.fn(),
  },
}));

const morningRun: SportSessionDto = {
  id: "m1",
  branch: "Koşu",
  durationMinutes: 30,
  distanceKm: 5,
  caloriesBurned: 300,
  notes: "Sabah",
  sessionDate: "2026-10-17T07:00:00.000Z",
  createdAt: "2026-10-17T07:40:00.000Z",
};

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("SportRepeatForm", () => {
  beforeEach(() => jest.clearAllMocks());

  it("yalnız seçilen branşı gösterir ve diğer branşları sunmaz", async () => {
    await render(<SportRepeatForm session={morningRun} onSaved={jest.fn()} />, { wrapper: Providers });

    expect(screen.getByLabelText("Branş: Koşu")).toBeOnTheScreen();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText("Bisiklet")).toBeNull();
  });

  it("yeni kayıt açmadan var olan kaydı toplamla günceller", async () => {
    const onSaved = jest.fn();
    await render(<SportRepeatForm session={morningRun} onSaved={onSaved} />, { wrapper: Providers });

    // Eklenecek süre en küçük adımdan, mesafe sıfırdan başlar.
    expect(screen.getByText("30 dk + 5 dk")).toBeOnTheScreen();
    expect(screen.getByText("35 dk")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Kaydı güncelle" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(mobileApi.recordSportSession).not.toHaveBeenCalled();
    expect(mobileApi.updateSportSession).toHaveBeenCalledWith("m1", {
      branch: "Koşu",
      durationMinutes: 35,
      distanceKm: 5,
      caloriesBurned: 300,
      notes: "Sabah",
      sessionDate: "2026-10-17T07:00:00.000Z",
    });
    expect(onSaved.mock.calls[0][1]).toBe(morningRun);
  });
});

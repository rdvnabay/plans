import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { mobileApi } from "@/api/client";
import { parseSportsPreferences } from "@/features/sports/api";
import { SportLogForm } from "@/features/sports/SportLogForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    recordSportSession: jest.fn(async (payload: { branch: string; durationMinutes: number }) => ({
      data: {
        id: "s1",
        ...payload,
        distanceKm: null,
        caloriesBurned: null,
        notes: null,
        sessionDate: "",
        createdAt: "",
      },
    })),
    // Bugün sabah 30 dk / 5 km koşu yapılmış.
    getSportsCalendar: jest.fn(async (year: number, month: number) => {
      const morning = new Date();
      morning.setHours(7, 0, 0, 0);
      const session = {
        id: "m1",
        branch: "Koşu",
        durationMinutes: 30,
        distanceKm: 5,
        caloriesBurned: null,
        notes: null,
        sessionDate: morning.toISOString(),
        createdAt: morning.toISOString(),
      };
      const inMonth = morning.getFullYear() === year && morning.getMonth() + 1 === month;
      return {
        data: {
          year,
          month,
          totalMonthMinutes: 0,
          totalMonthSessions: 0,
          totalMonthDistanceKm: 0,
          totalMonthCalories: 0,
          days: inMonth
            ? [
                {
                  date: "",
                  totalMinutes: 30,
                  sessionCount: 1,
                  totalDistanceKm: 5,
                  totalCalories: 0,
                  sessions: [session],
                },
              ]
            : [],
        },
      };
    }),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("SportLogForm", () => {
  beforeEach(() => (mobileApi.recordSportSession as jest.Mock).mockClear());

  it("tekrarda bugünkü önceki kayıtla yeni kaydın toplamını gösterir ve tek dokunuşta kaydeder", async () => {
    const onSaved = jest.fn();
    await render(<SportLogForm template={{ branch: "Koşu", durationMinutes: 30, distanceKm: 5 }} onSaved={onSaved} />, {
      wrapper: Providers,
    });

    expect(await screen.findByText("Koşu toplamı")).toBeOnTheScreen();
    expect(screen.getByText("Bugün daha önce")).toBeOnTheScreen();
    expect(screen.getByText("+ 30 dk · 5 km")).toBeOnTheScreen();
    expect(screen.getByText("1 sa · 10 km")).toBeOnTheScreen();
    expect(screen.getByText("Ortalama 6:00 /km")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(mobileApi.recordSportSession).toHaveBeenCalledWith(
      expect.objectContaining({ branch: "Koşu", durationMinutes: 30, distanceKm: 5 })
    );
  });

  it("mesafesi anlamsız branşta mesafe alanını gizler ve göndermez", async () => {
    await render(<SportLogForm onSaved={jest.fn()} />, { wrapper: Providers });

    await fireEvent.press(screen.getByRole("radio", { name: "Fitness / Ağırlık" }));
    expect(screen.queryByRole("button", { name: /^Mesafe:/ })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    await waitFor(() => expect(mobileApi.recordSportSession).toHaveBeenCalled());
    expect((mobileApi.recordSportSession as jest.Mock).mock.calls[0][0]).not.toHaveProperty("distanceKm");
  });
});

describe("parseSportsPreferences", () => {
  it("geçerli hedefi okur, yoksa varsayılana bırakır", () => {
    expect(parseSportsPreferences(JSON.stringify({ weeklyMinutesGoal: 200 }))).toEqual({
      weeklyMinutesGoal: 200,
      plans: [],
    });
    expect(parseSportsPreferences(null)).toEqual({ weeklyMinutesGoal: null, plans: [] });
    expect(parseSportsPreferences("x")).toEqual({ weeklyMinutesGoal: null, plans: [] });
  });

  it("programı okur; geçersiz gün ve boş planları ayıklar", () => {
    const raw = JSON.stringify({
      plans: [
        { id: "p1", branch: "Koşu", weekdays: [4, 0, 0, 9], minutes: 30 },
        { id: "p2", branch: "Yüzme", weekdays: [] },
        { branch: "Yoga" },
      ],
    });
    expect(parseSportsPreferences(raw).plans).toEqual([{ id: "p1", branch: "Koşu", weekdays: [0, 4], minutes: 30 }]);
  });
});

import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { addDaysToKey, toDateKey } from "@personalhub/shared";
import { formatDayTitle } from "@/features/modules/shared";
import { weekStartOf } from "@/features/sports/sportsStats";
import { SportsWeek } from "@/features/sports/SportsWeek";

const mockToday = toDateKey(new Date());
const mockMonday = weekStartOf(mockToday);
const mockSession = (
  id: string,
  dateKey: string,
  branch: string,
  durationMinutes: number,
  distanceKm: number | null = null
) => ({
  id,
  branch,
  durationMinutes,
  distanceKm,
  caloriesBurned: null,
  notes: null,
  sessionDate: new Date(`${dateKey}T09:00:00`).toISOString(),
  createdAt: new Date(`${dateKey}T09:00:00`).toISOString(),
});

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getSportsCalendar: jest.fn(async (year: number, month: number) => {
      const sessions = [
        mockSession("today", mockToday, "Koşu", 30, 5),
        mockSession("monday", mockMonday, "Yoga / Esneme", 20),
      ].filter(item => {
        const date = new Date(item.sessionDate);
        return date.getFullYear() === year && date.getMonth() + 1 === month;
      });
      return {
        data: {
          year,
          month,
          totalMonthMinutes: 0,
          totalMonthSessions: 0,
          totalMonthDistanceKm: 0,
          totalMonthCalories: 0,
          days: sessions.map(item => ({
            date: item.sessionDate.slice(0, 10),
            totalMinutes: item.durationMinutes,
            sessionCount: 1,
            totalDistanceKm: 0,
            totalCalories: 0,
            sessions: [item],
          })),
        },
      };
    }),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("SportsWeek", () => {
  it("bugün seçili açılır ama bugünün antrenmanlarını tekrarlamaz; başka güne dokununca o günün antrenmanı altta görünür", async () => {
    await render(
      <SportsWeek weeklyGoal={140} plans={[]} onAdd={jest.fn()} onLogPlanned={jest.fn()} onEditProgram={jest.fn()} />,
      { wrapper: Providers }
    );

    expect(await screen.findByText(/^\d+ antrenman ·/, {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByText("Bu hafta")).toBeOnTheScreen();
    expect(screen.getByText("Günlük hedef 20 dk")).toBeOnTheScreen();
    // Bugünün yapılanları ekranın üstündeki "Bugün yaptıkların" listesinde.
    expect(screen.queryByText("Koşu")).toBeNull();
    expect(screen.queryByText("Bugün")).toBeNull();

    if (mockMonday !== mockToday) {
      await fireEvent.press(screen.getByRole("button", { name: new RegExp(`^${formatDayTitle(mockMonday)}:`) }));
      expect(screen.getByText("Yoga / Esneme")).toBeOnTheScreen();
      expect(screen.queryByText("Koşu")).toBeNull();
    }
  }, 30_000);

  it("önceki haftaya geçer; bu haftadan sonrası kapalıdır", async () => {
    await render(
      <SportsWeek weeklyGoal={150} plans={[]} onAdd={jest.fn()} onLogPlanned={jest.fn()} onEditProgram={jest.fn()} />,
      { wrapper: Providers }
    );

    expect(screen.getByRole("button", { name: "Sonraki hafta" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Önceki hafta" }));
    expect(await screen.findByText("Geçen hafta")).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(formatDayTitle(addDaysToKey(mockMonday, -7)), "i"))).toBeOnTheScreen();
  }, 30_000);

  it("bugünkü planlardan yapılmayanı gösterir ve tek dokunuşla kaydettirir", async () => {
    const onLogPlanned = jest.fn();
    const weekday = (new Date(`${mockToday}T12:00:00`).getDay() + 6) % 7;
    const plans = [
      { id: "p1", branch: "Koşu", weekdays: [weekday], minutes: 30 },
      { id: "p2", branch: "Yüzme", weekdays: [weekday], minutes: 45 },
    ];
    await render(
      <SportsWeek
        weeklyGoal={150}
        plans={plans}
        onAdd={jest.fn()}
        onLogPlanned={onLogPlanned}
        onEditProgram={jest.fn()}
      />,
      { wrapper: Providers }
    );

    expect(await screen.findByText(/^Program: 1\/2 yapıldı/, {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByText("Bugün · hedef 45 dk")).toBeOnTheScreen();
    // Yapılan plan (Koşu) bugünün listesinde zaten var; altta tekrarlanmaz.
    expect(screen.queryByText("Koşu")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Yüzme antrenmanını kaydet" }));
    expect(onLogPlanned).toHaveBeenCalledWith({ branch: "Yüzme", durationMinutes: 45, distanceKm: null }, mockToday);
  }, 30_000);
});

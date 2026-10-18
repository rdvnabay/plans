import type { PropsWithChildren } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { router } from "expo-router";
import { addDaysToKey, toDateKey } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { ActivityScreen } from "@/features/activity/ActivityScreen";
import { resetPlanStoreForTests } from "@/features/plan/planStore";

const todayKey = toDateKey(new Date());
const at = (hour: number, minute = 0, dayOffset = 0) => {
  const date = new Date(`${addDaysToKey(todayKey, dayOffset)}T00:00:00`);
  date.setHours(hour, minute);
  return date.toISOString();
};

jest.mock("expo-router", () => ({ router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn(), push: jest.fn() } }));
jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getStudySessions: jest.fn(),
    getSportsCalendar: jest.fn(),
    getDailyTimelineDay: jest.fn(async () => ({ data: null })),
    getRecurringPlans: jest.fn(async () => ({ data: [] })),
  },
}));

const api = jest.mocked(mobileApi);

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

describe("ActivityScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    resetPlanStoreForTests();
    api.getStudySessions.mockImplementation(async (date?: string) => ({
      data:
        date === todayKey
          ? ([
              { id: "e1", moduleType: "exam", subjectId: "math", subjectName: "TYT Matematik", durationMinutes: 45, correctCount: 18, incorrectCount: 4, emptyCount: 2, createdAt: at(9) },
              { id: "l1", moduleType: "library", subjectId: "b1", subjectName: "Kürk Mantolu Madonna", durationMinutes: 20, startPage: 40, endPage: 60, createdAt: at(13, 30) },
              // Spor ortak kayıttan değil spor kayıtlarından gelir; bu satır çift görünmemeli.
              { id: "s-log", moduleType: "sports", subjectId: "Koşu", subjectName: "Koşu Seansı", durationMinutes: 30, createdAt: at(18) },
            ] as never)
          : [],
    }));
    api.getSportsCalendar.mockImplementation(async (year: number, month: number) => ({
      data: {
        year,
        month,
        totalMonthMinutes: 30,
        totalMonthSessions: 1,
        totalMonthDistanceKm: 5,
        totalMonthCalories: 0,
        days: [
          {
            date: todayKey,
            totalMinutes: 30,
            sessionCount: 1,
            totalDistanceKm: 5,
            totalCalories: 0,
            sessions: [
              { id: "sp1", branch: "Koşu", durationMinutes: 30, distanceKm: 5, caloriesBurned: null, notes: null, sessionDate: at(7, 15), createdAt: at(18) },
              { id: "sp-yesterday", branch: "Yüzme", durationMinutes: 40, distanceKm: 1, caloriesBurned: null, notes: null, sessionDate: at(7, 0, -1), createdAt: at(18) },
            ],
          },
        ],
      },
    }));
  });

  it("günün kayıtlarını saat sırasıyla, alan ayrıntısıyla listeler", async () => {
    await render(<ActivityScreen />, { wrapper: Providers });

    expect(await screen.findByText("TYT Matematik")).toBeOnTheScreen();
    const titles = ["Koşu", "TYT Matematik", "Kürk Mantolu Madonna"];
    const rows = titles.map(title => screen.getByText(title));
    expect(rows).toHaveLength(3);
    expect(screen.queryByText("Koşu Seansı")).toBeNull();
    expect(screen.queryByText("Yüzme")).toBeNull();
    expect(screen.getByText("Sınav hazırlığı · 45 dk · 18 D · 4 Y · 2 B")).toBeOnTheScreen();
    expect(screen.getByText("Kitaplar · 20 dk · s. 40–60")).toBeOnTheScreen();
    expect(screen.getByText("3 kayıt · 1 sa 35 dk")).toBeOnTheScreen();
    expect(api.getStudySessions).toHaveBeenCalledWith(todayKey);

    // Saat sırası: 07:15 koşu, 09:00 matematik, 13:30 okuma.
    const times = screen.getAllByText(/^\d{2}:\d{2}$/).map(node => node.props.children);
    expect(times).toEqual(["07:15", "09:00", "13:30"]);
  });

  it("kayda dokununca ilgili alan ekranını açar", async () => {
    await render(<ActivityScreen />, { wrapper: Providers });

    await fireEvent.press(await screen.findByRole("button", { name: /TYT Matematik/ }));
    expect(router.push).toHaveBeenCalledWith("/exams");
  });

  it("önceki güne geçer; sporu antrenman gününe koyar; geleceğe gidilmez; kayıt yoksa boş durumu gösterir", async () => {
    await render(<ActivityScreen />, { wrapper: Providers });
    await screen.findByText("TYT Matematik");

    expect(screen.getByRole("button", { name: "Sonraki gün" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Önceki gün" }));

    // Dün girilen yüzme, kaydın oluşturulduğu bugüne değil antrenman gününe düşer.
    expect(await screen.findByText("Yüzme")).toBeOnTheScreen();
    expect(screen.queryByText("TYT Matematik")).toBeNull();
    expect(api.getStudySessions).toHaveBeenLastCalledWith(addDaysToKey(todayKey, -1));

    await fireEvent.press(screen.getByRole("button", { name: "Önceki gün" }));
    expect(await screen.findByText("Bu gün kayıt yok")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Bugüne dön" }));
    expect(await screen.findByText("TYT Matematik")).toBeOnTheScreen();
  });

  it("Alanlara göre görünümde kayıtları alan alan, sporu branşa göre gruplu listeler", async () => {
    const sport = (id: string, branch: string, minutes: number, hour: number) => ({
      id,
      branch,
      durationMinutes: minutes,
      distanceKm: null,
      caloriesBurned: null,
      notes: null,
      sessionDate: at(hour),
      createdAt: at(hour),
    });
    api.getSportsCalendar.mockImplementation(async (year: number, month: number) => ({
      data: {
        year,
        month,
        totalMonthMinutes: 0,
        totalMonthSessions: 0,
        totalMonthDistanceKm: 0,
        totalMonthCalories: 0,
        days: [
          {
            date: todayKey,
            totalMinutes: 0,
            sessionCount: 3,
            totalDistanceKm: 0,
            totalCalories: 0,
            sessions: [sport("k1", "Koşu", 30, 7), sport("y1", "Yüzme", 40, 8), sport("k2", "Koşu", 20, 19)],
          },
        ],
      },
    }));
    await render(<ActivityScreen />, { wrapper: Providers });
    await screen.findByText("TYT Matematik");

    await fireEvent.press(screen.getByRole("tab", { name: "Alanlara göre" }));

    expect(screen.queryByText("Gün akışı")).toBeNull();
    expect(screen.getByRole("header", { name: "Spor" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Sınav hazırlığı" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Kitaplar" })).toBeOnTheScreen();
    // Branş başlıkları ve branş toplamları.
    expect(screen.getByRole("header", { name: "Koşu" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Yüzme" })).toBeOnTheScreen();
    expect(screen.getByText("2 kayıt · 50 dk")).toBeOnTheScreen();
    expect(screen.getByText("3 kayıt · 1 sa 30 dk")).toBeOnTheScreen();
    expect(screen.getAllByRole("button", { name: /Koşu/ })).toHaveLength(2);

    await fireEvent.press(screen.getByRole("tab", { name: "Akış" }));
    expect(screen.getByText("Gün akışı")).toBeOnTheScreen();
  });

  it("planları akışta gösterir; kaydı aynı alandaki planın altına koyar, plansız kayıtları Ekstra işaretler", async () => {
    await AsyncStorage.setItem(
      `personalhub.mobile.timeline.${todayKey}`,
      JSON.stringify({
        wake: "07:00",
        sleep: "23:00",
        activities: [
          { id: "p1", title: "Sunum hazırla", category: "Genel", start: "10:00", end: "11:00", done: true },
          {
            id: "p2",
            title: "Kürk Mantolu Madonna",
            category: "Kitaplar",
            link: { module: "library", refId: "b1", label: "Kürk Mantolu Madonna" },
            target: { unit: "pages", value: 30 },
          },
        ],
      })
    );
    await render(<ActivityScreen />, { wrapper: Providers });

    expect(await screen.findByText("Sunum hazırla")).toBeOnTheScreen();
    expect(await screen.findByText("Gün içinde · 20/30 sayfa · Kitaplar")).toBeOnTheScreen();
    // Plan geçmiş günlerde ve bu ekranda salt okunurdur.
    expect(screen.getByRole("checkbox", { name: "Kürk Mantolu Madonna kısmen yapıldı" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Sunum hazırla tamamlandı" })).toBeChecked();
    // Okuma kaydı plana bağlandı; koşu ve matematik plansız.
    expect(screen.getAllByText("Ekstra")).toHaveLength(2);
    expect(within(screen.getByRole("button", { name: /Koşu/ })).getByText("Ekstra")).toBeOnTheScreen();
    expect(screen.getByText(/1\/2 plan$/)).toBeOnTheScreen();
  });
});

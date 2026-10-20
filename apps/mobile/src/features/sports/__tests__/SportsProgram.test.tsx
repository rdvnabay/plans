import type { PropsWithChildren } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SportsProgram } from "@/features/sports/SportsProgram";

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("SportsProgram", () => {
  beforeEach(() => AsyncStorage.clear());

  it("branş ve günleri seçip planı kaydeder; haftalık hedefi korur", async () => {
    await AsyncStorage.setItem("personalhub.mobile.sports.v1", JSON.stringify({ weeklyMinutesGoal: 200 }));
    await render(<SportsProgram onDone={jest.fn()} />, { wrapper: Providers });

    await fireEvent.press(await screen.findByRole("radio", { name: "Bisiklet" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Salı" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Perşembe" }));
    expect(screen.getByText("Bisiklet · Sal · Per · 30 dk")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(await screen.findByText("Sal · Per · 30 dk")).toBeOnTheScreen();
    await waitFor(async () => {
      const stored = JSON.parse((await AsyncStorage.getItem("personalhub.mobile.sports.v1")) ?? "{}");
      expect(stored.weeklyMinutesGoal).toBe(200);
      expect(stored.plans).toEqual([expect.objectContaining({ branch: "Bisiklet", weekdays: [1, 3], minutes: 30 })]);
    });
  }, 30_000);

  it("gün seçilmeden kaydetmez", async () => {
    await render(<SportsProgram onDone={jest.fn()} />, { wrapper: Providers });
    expect(await screen.findByText("En az bir gün seç.")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Plana ekle" })).toBeDisabled();
  }, 30_000);
});

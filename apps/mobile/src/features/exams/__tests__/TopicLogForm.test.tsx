import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { addDaysToKey, toDateKey } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { TopicLogForm } from "@/features/exams/TopicLogForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { createExamSession: jest.fn(async () => ({ data: { id: "s1" } })) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const topic = { id: "mat_temel", name: "Temel Kavramlar & Sayılar", subjectName: "Temel Matematik" };

describe("TopicLogForm", () => {
  beforeEach(() => (mobileApi.createExamSession as jest.Mock).mockClear());

  it("doğru yazılarak, yanlış ve boş 1'er artırılarak kaydeder; doğruluk boşu saymaz", async () => {
    const onSaved = jest.fn();
    await render(<TopicLogForm examType="tyt" topic={topic} onSaved={onSaved} />, { wrapper: Providers });

    await fireEvent.changeText(screen.getByLabelText("Doğru"), "36");
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Boş artır" }));

    expect(screen.getByRole("button", { name: "Sorular: 36 D · 4 Y · 1 B" })).toBeOnTheScreen();
    expect(screen.getByText("35")).toBeOnTheScreen();
    expect(screen.getByText("%90")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    await waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith({ id: "s1" }, false, expect.objectContaining({ minutes: 30 }))
    );
    const payload = (mobileApi.createExamSession as jest.Mock).mock.calls[0][0];
    expect(payload).toMatchObject({
      subjectId: "mat_temel",
      durationMinutes: 30,
      correctCount: 36,
      incorrectCount: 4,
      emptyCount: 1,
      totalCount: 41,
    });
    expect(payload.sessionDate).toBeUndefined();
  });

  it("dünkü kaydı not ile gönderir ve 'Kaydet ve yeni ekle' tarihi taşır", async () => {
    const onSaved = jest.fn();
    const yesterday = addDaysToKey(toDateKey(new Date()), -1);
    await render(<TopicLogForm examType="tyt" topic={topic} onSaved={onSaved} />, { wrapper: Providers });

    await fireEvent.press(screen.getByRole("button", { name: "Tarih: Bugün" }));
    await fireEvent.press(screen.getByRole("button", { name: "Dün" }));
    await fireEvent.press(screen.getByRole("button", { name: "Not: Not ekle" }));
    await fireEvent.changeText(screen.getByLabelText("Not"), "İşaret hatası");
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet ve yeni ekle" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith({ id: "s1" }, true, { dateKey: yesterday, minutes: 30 }));
    const payload = (mobileApi.createExamSession as jest.Mock).mock.calls[0][0];
    expect(payload.notes).toBe("İşaret hatası");
    expect(payload.sessionDate).toBe(new Date(`${yesterday}T12:00:00`).toISOString());
  });
});

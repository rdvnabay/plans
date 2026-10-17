import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { mobileApi } from "@/api/client";
import { TopicLogForm } from "@/features/exams/TopicLogForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { createExamSession: jest.fn(async () => ({})) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const topic = { id: "mat_temel", name: "Temel Kavramlar & Sayılar", subjectName: "Temel Matematik" };

describe("TopicLogForm", () => {
  it("doğru yazılarak, yanlış ve boş 1'er artırılarak kaydeder", async () => {
    const onSaved = jest.fn();
    await render(<TopicLogForm examType="tyt" topic={topic} onSaved={onSaved} />, { wrapper: Providers });

    await fireEvent.changeText(screen.getByLabelText("Doğru"), "37");
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Yanlış artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Boş artır" }));

    expect(screen.getByRole("button", { name: "Sorular: 37 D · 2 Y · 1 B" })).toBeOnTheScreen();
    expect(screen.getByText("36,5")).toBeOnTheScreen();
    expect(screen.getByText("%93")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Çalışmayı kaydet" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(mobileApi.createExamSession).toHaveBeenCalledWith(
      expect.objectContaining({ subjectId: "mat_temel", durationMinutes: 30, correctCount: 37, incorrectCount: 2, emptyCount: 1, totalCount: 40 })
    );
  });
});

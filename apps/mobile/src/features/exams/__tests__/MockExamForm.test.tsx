import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { ExamSubject } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { MockExamForm } from "@/features/exams/MockExamForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    createMockExam: jest.fn(async (input: { title: string }) => ({ data: { ...input, id: "m1", totalNet: 28.5 } })),
  },
}));

const subjects: ExamSubject[] = [
  { id: "tyt_turkce", name: "Türkçe", icon: "book", topics: [{ id: "tur_sozcuk", name: "Sözcükte Anlam", order: 1 }] },
  { id: "tyt_mat", name: "Temel Matematik", icon: "calculator", topics: [{ id: "mat_temel", name: "Temel Kavramlar & Sayılar", order: 1 }] },
];

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("MockExamForm", () => {
  it("tam denemede boşu resmî soru sayısından hesaplar ve gönderir", async () => {
    const onSaved = jest.fn();
    await render(<MockExamForm examType="tyt" subjects={subjects} onSaved={onSaved} />, { wrapper: Providers });

    expect(screen.getByRole("button", { name: "Temel Matematik", selected: true })).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText("Temel Matematik doğru"), "30");
    await fireEvent.changeText(screen.getByLabelText("Temel Matematik yanlış"), "6");

    expect(screen.getByLabelText("Temel Matematik boş: 4")).toBeOnTheScreen();
    expect(screen.getByText("28,5 net")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Denemeyi kaydet" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const payload = (mobileApi.createMockExam as jest.Mock).mock.calls[0][0];
    expect(payload).toMatchObject({ examType: "tyt", scope: "fullExam", title: "TYT denemesi", durationMinutes: 165 });
    expect(payload.results).toEqual([
      expect.objectContaining({ subjectId: "tyt_turkce", correctCount: 0, incorrectCount: 0, emptyCount: 40 }),
      expect.objectContaining({ subjectId: "tyt_mat", correctCount: 30, incorrectCount: 6, emptyCount: 4 }),
    ]);
  });

  it("doğru + yanlış soru sayısını aşınca kaydetmez", async () => {
    (mobileApi.createMockExam as jest.Mock).mockClear();
    await render(<MockExamForm examType="tyt" subjects={subjects} onSaved={jest.fn()} />, { wrapper: Providers });

    await fireEvent.changeText(screen.getByLabelText("Türkçe doğru"), "35");
    await fireEvent.changeText(screen.getByLabelText("Türkçe yanlış"), "10");
    await fireEvent.press(screen.getByRole("button", { name: "Denemeyi kaydet" }));

    expect(screen.getByText("Türkçe: doğru + yanlış 40 soruyu geçemez.")).toBeOnTheScreen();
    expect(mobileApi.createMockExam).not.toHaveBeenCalled();
  });
});

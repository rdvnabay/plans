import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { ExamSubject } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { MockExamScreen } from "@/features/exams/MockExamScreen";

const subjects: ExamSubject[] = [
  { id: "tyt_turkce", name: "Türkçe", icon: "book", topics: [{ id: "tur_sozcuk", name: "Sözcükte Anlam", order: 1 }] },
  {
    id: "tyt_mat",
    name: "Temel Matematik",
    icon: "calculator",
    topics: [{ id: "mat_temel", name: "Temel Kavramlar & Sayılar", order: 1 }],
  },
];

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  useLocalSearchParams: () => ({ type: "tyt" }),
}));

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getExamCurriculum: jest.fn(async () => ({ data: subjects })),
    getMockExams: jest.fn(async () => ({ data: [] })),
    createMockExam: jest.fn(
      async (input: {
        title: string;
        results: {
          subjectId: string;
          subjectName: string;
          correctCount: number;
          incorrectCount: number;
          emptyCount: number;
        }[];
      }) => ({
        data: {
          id: "m1",
          scope: "fullExam",
          title: input.title,
          totalNet: 58.25,
          results: input.results.map((result, index) => ({
            ...result,
            id: `r${index}`,
            topicName: null,
            totalCount: result.correctCount + result.incorrectCount + result.emptyCount,
            netScore: result.correctCount - result.incorrectCount / 4,
          })),
        },
      })
    ),
  },
}));

function Providers({ children }: PropsWithChildren) {
  // gcTime: Infinity → önbellek temizleme zamanlayıcısı kurulmaz; Jest test bitince beklemeden çıkar.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 24 },
      }}
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

describe("MockExamScreen", () => {
  it("bilgi → sonuçlar → çıkarımlar akışı; boş otomatik, soru sayısı düzenlenebilir", async () => {
    await render(<MockExamScreen />, { wrapper: Providers });

    expect(await screen.findByText("Deneme bilgisi", {}, { timeout: 5000 })).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText("Kaynak / yayın (isteğe bağlı)"), "Yayın A · 3");
    await fireEvent.press(screen.getByRole("button", { name: "Sonuçlara geç" }));

    await fireEvent.changeText(screen.getByLabelText("Türkçe doğru"), "30");
    await fireEvent.changeText(screen.getByLabelText("Türkçe yanlış"), "6");
    expect(screen.getByLabelText("Türkçe boş: 4")).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText("Temel Matematik soru sayısı"), "35");
    await fireEvent.changeText(screen.getByLabelText("Temel Matematik doğru"), "31");
    await fireEvent.changeText(screen.getByLabelText("Temel Matematik yanlış"), "3");
    expect(screen.getByLabelText("Temel Matematik boş: 1")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Denemeyi kaydet" }));

    expect(await screen.findByText("Bu denemeden çıkarımlar", {}, { timeout: 5000 })).toBeOnTheScreen();
    expect(screen.getByText("Yanlışlar 2,25 net götürdü; bunlar kurtarılabilir netler.")).toBeOnTheScreen();
    await waitFor(() => expect(mobileApi.createMockExam).toHaveBeenCalled());
    const payload = (mobileApi.createMockExam as jest.Mock).mock.calls[0][0];
    expect(payload).toMatchObject({ examType: "tyt", scope: "fullExam", title: "Yayın A · 3" });
    expect(payload.results).toEqual([
      expect.objectContaining({ subjectId: "tyt_turkce", correctCount: 30, incorrectCount: 6, emptyCount: 4 }),
      expect.objectContaining({ subjectId: "tyt_mat", correctCount: 31, incorrectCount: 3, emptyCount: 1 }),
    ]);
    // Tam ekran akış testi: paralel çalışmada varsayılan 5 sn yetmeyebiliyor.
  }, 30_000);
});

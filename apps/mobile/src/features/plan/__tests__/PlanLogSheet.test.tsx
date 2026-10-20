import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { PlanBlock } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { PlanLogSheet } from "@/features/plan/PlanLogSheet";
import { planActions } from "@/features/plan/planStore";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    recordLanguageSession: jest.fn(async () => ({ data: { id: "s1" } })),
    getLibrarySummary: jest.fn(async () => ({
      data: { books: [{ id: "b1", title: "Suç ve Ceza", currentPage: 40, totalPages: 600 }] },
    })),
    recordReadingSession: jest.fn(async () => ({ data: {} })),
  },
}));
jest.mock("@/features/plan/planStore", () => ({ planActions: { setDone: jest.fn(async () => undefined) } }));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

const languagePlan: PlanBlock = {
  id: "plan-en",
  start: "18:00",
  end: "18:30",
  title: "İngilizce",
  category: "Dil",
  link: { module: "language", refId: "en", label: "İngilizce" },
};

const readingPlan: PlanBlock = {
  id: "plan-read",
  title: "Suç ve Ceza",
  category: "Kitaplar",
  link: { module: "library", refId: "b1", label: "Suç ve Ceza" },
  target: { unit: "pages", value: 20 },
};

describe("PlanLogSheet", () => {
  beforeEach(() => jest.clearAllMocks());

  it("alan formunu plandaki süreyle açar ve kaydı plana bağlar", async () => {
    const onDone = jest.fn();
    await render(
      <PlanLogSheet target={{ dateKey: "2026-10-17", block: languagePlan }} onClose={jest.fn()} onDone={onDone} />,
      {
        wrapper: Providers,
      }
    );

    await fireEvent.press(screen.getByRole("button", { name: "Okuma pratiğini kaydet" }));

    // Tam pakette yük altında mutasyon 1 sn'yi aşabiliyor.
    await waitFor(() => expect(onDone).toHaveBeenCalledWith("İngilizce · Okuma · 30 dk kaydedildi."), {
      timeout: 5000,
    });
    expect(mobileApi.recordLanguageSession).toHaveBeenCalledWith("en", 30, "reading", undefined, undefined, "plan-en");
    expect(planActions.setDone).not.toHaveBeenCalled();
  });

  it("kitap planında sayfa hedefini öne doldurur", async () => {
    await render(
      <PlanLogSheet target={{ dateKey: "2026-10-17", block: readingPlan }} onClose={jest.fn()} onDone={jest.fn()} />,
      {
        wrapper: Providers,
      }
    );

    expect(await screen.findByText("+20 sayfa · %10")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));
    await waitFor(
      () =>
        expect(mobileApi.recordReadingSession).toHaveBeenCalledWith(
          "b1",
          expect.objectContaining({ startPage: 40, endPage: 60, planBlockId: "plan-read" })
        ),
      { timeout: 5000 }
    );
  });

  it("Kayıtsız işaretle planı veri girmeden tamamlar", async () => {
    const onDone = jest.fn();
    await render(
      <PlanLogSheet target={{ dateKey: "2026-10-17", block: languagePlan }} onClose={jest.fn()} onDone={onDone} />,
      {
        wrapper: Providers,
      }
    );

    await fireEvent.press(screen.getByRole("button", { name: "Kayıtsız işaretle" }));

    expect(planActions.setDone).toHaveBeenCalledWith("2026-10-17", "plan-en", true);
    expect(onDone).toHaveBeenCalledWith("“İngilizce” tamamlandı.");
    expect(mobileApi.recordLanguageSession).not.toHaveBeenCalled();
  });
});

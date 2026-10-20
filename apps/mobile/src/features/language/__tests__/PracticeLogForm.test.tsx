import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { addDaysToKey, toDateKey } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { PracticeLogForm } from "@/features/language/PracticeLogForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { recordLanguageSession: jest.fn(async () => ({ data: { id: "p1" } })) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("PracticeLogForm", () => {
  it("beceriyi değiştirir, beceriye uygun örnek gösterir ve notla kaydeder", async () => {
    const onSaved = jest.fn();
    await render(
      <PracticeLogForm languageCode="en" languageName="İngilizce" initialSkill="reading" onSaved={onSaved} />,
      { wrapper: Providers }
    );

    await fireEvent.press(screen.getByRole("radio", { name: "Dinleme" }));
    expect(screen.getByPlaceholderText("ör. 6 Minute English podcast")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "30 dk" }));
    await fireEvent.changeText(screen.getByLabelText("Ne yaptın"), "BBC podcast");
    await fireEvent.press(screen.getByRole("button", { name: "Dinleme pratiğini kaydet" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith("İngilizce · Dinleme · 30 dk kaydedildi.", "p1"));
    expect(mobileApi.recordLanguageSession).toHaveBeenCalledWith(
      "en",
      30,
      "listening",
      "BBC podcast",
      undefined,
      undefined
    );
  });

  it("plandan açılınca süreyi plandan alır ve kaydı plana bağlar", async () => {
    (mobileApi.recordLanguageSession as jest.Mock).mockClear();
    await render(
      <PracticeLogForm
        languageCode="en"
        languageName="İngilizce"
        initialSkill="reading"
        plan={{ blockId: "plan-1", minutes: 45 }}
        onSaved={jest.fn()}
      />,
      { wrapper: Providers }
    );

    await fireEvent.press(screen.getByRole("button", { name: "Okuma pratiğini kaydet" }));

    await waitFor(() =>
      expect(mobileApi.recordLanguageSession).toHaveBeenCalledWith("en", 45, "reading", undefined, undefined, "plan-1")
    );
  });

  it("dünkü pratiği öğlen saatiyle gönderir", async () => {
    (mobileApi.recordLanguageSession as jest.Mock).mockClear();
    await render(
      <PracticeLogForm languageCode="en" languageName="İngilizce" initialSkill="speaking" onSaved={jest.fn()} />,
      { wrapper: Providers }
    );

    await fireEvent.press(screen.getByRole("button", { name: "Dün" }));
    await fireEvent.press(screen.getByRole("button", { name: "Konuşma pratiğini kaydet" }));

    await waitFor(() => expect(mobileApi.recordLanguageSession).toHaveBeenCalled());
    const yesterday = addDaysToKey(toDateKey(new Date()), -1);
    expect((mobileApi.recordLanguageSession as jest.Mock).mock.calls[0][4]).toBe(
      new Date(`${yesterday}T12:00:00`).toISOString()
    );
  });
});

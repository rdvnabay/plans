import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { AddLanguageForm } from "@/features/language/AddLanguageForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { createLanguageProfile: jest.fn(async () => ({ data: {} })) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const english = {
  id: "p1",
  languageCode: "en",
  languageName: "İngilizce",
  flag: "🇬🇧",
  currentLevel: "B1",
} as LanguageProfileDto;

describe("AddLanguageForm", () => {
  it("eklenmiş dili kapatır, seçilen dili seviyesiyle ekler", async () => {
    const onAdded = jest.fn();
    await render(<AddLanguageForm existing={[english]} onAdded={onAdded} />, { wrapper: Providers });

    expect(screen.getByRole("radio", { name: "İngilizce, eklendi" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("radio", { name: "Japonca" }));
    await fireEvent.press(screen.getByRole("button", { name: "B2" }));
    expect(screen.getByText("Rahatça sohbet edebiliyorum")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "🇯🇵 Japonca ekle" }));

    await waitFor(() => expect(onAdded).toHaveBeenCalledWith("ja", "Japonca"));
    expect(mobileApi.createLanguageProfile).toHaveBeenCalledWith({
      languageCode: "ja",
      languageName: "Japonca",
      currentLevel: "B2",
      flag: "🇯🇵",
    });
  });
});

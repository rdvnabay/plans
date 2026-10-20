import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { ManageLanguageForm } from "@/features/language/ManageLanguageForm";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: { updateLanguageLevel: jest.fn(async () => ({})), deleteLanguageProfile: jest.fn(async () => undefined) },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const german = {
  id: "p2",
  languageCode: "de",
  languageName: "Almanca",
  flag: "🇩🇪",
  currentLevel: "A2",
} as LanguageProfileDto;

describe("ManageLanguageForm", () => {
  it("seviyeyi günceller; aynı seviyede kaydet kapalıdır", async () => {
    const onUpdated = jest.fn();
    await render(<ManageLanguageForm profile={german} onUpdated={onUpdated} onRemoved={jest.fn()} />, {
      wrapper: Providers,
    });

    expect(screen.getByRole("button", { name: "Seviyeyi kaydet" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "B1" }));
    await fireEvent.press(screen.getByRole("button", { name: "Seviyeyi kaydet" }));

    await waitFor(() => expect(onUpdated).toHaveBeenCalledWith("Almanca seviyen B1 olarak güncellendi."));
    expect(mobileApi.updateLanguageLevel).toHaveBeenCalledWith("de", "B1");
  });

  it("dili iki adımlı onayla çıkarır", async () => {
    const onRemoved = jest.fn();
    await render(<ManageLanguageForm profile={german} onUpdated={jest.fn()} onRemoved={onRemoved} />, {
      wrapper: Providers,
    });

    await fireEvent.press(screen.getByRole("button", { name: "Dili listeden çıkar" }));
    expect(mobileApi.deleteLanguageProfile).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("button", { name: "Almanca dilini çıkar" }));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledWith("Almanca listeden çıkarıldı."));
    expect(mobileApi.deleteLanguageProfile).toHaveBeenCalledWith("de");
  });
});

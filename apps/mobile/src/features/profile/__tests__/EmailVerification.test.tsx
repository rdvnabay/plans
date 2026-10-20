import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { PropsWithChildren } from "react";
import { mobileApi } from "@/api/client";
import { EmailVerification } from "@/features/profile/EmailVerification";

jest.mock("@/api/client", () => ({
  mobileApi: {
    confirmEmail: jest.fn(async () => undefined),
    resendEmailConfirmation: jest.fn(async () => undefined),
  },
}));

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => jest.clearAllMocks());

describe("EmailVerification", () => {
  it("geçersiz kodu göndermez, geçerli kodu doğrular", async () => {
    await render(<EmailVerification email="ayse@example.com" />, { wrapper: Providers });
    expect(screen.getByText(/ayse@example.com adresine/)).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText("Doğrulama kodu"), "12");
    await fireEvent.press(screen.getByRole("button", { name: "Doğrula" }));
    expect(mobileApi.confirmEmail).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText("Doğrulama kodu"), "654 321");
    await fireEvent.press(screen.getByRole("button", { name: "Doğrula" }));
    await waitFor(() => expect(mobileApi.confirmEmail).toHaveBeenCalledWith("654321"));
  });

  it("kodu yeniden gönderir ve bildirir", async () => {
    await render(<EmailVerification email="ayse@example.com" />, { wrapper: Providers });

    await fireEvent.press(screen.getByRole("button", { name: "Kodu yeniden gönder" }));

    expect(await screen.findByText(/Yeni kod gönderildi/)).toBeOnTheScreen();
    expect(mobileApi.resendEmailConfirmation).toHaveBeenCalled();
  });
});

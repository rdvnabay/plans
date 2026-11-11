import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { PropsWithChildren } from "react";
import { SignInScreen } from "@/features/auth/SignInScreen";

const mockAuth = {
  status: "signedOut" as const,
  notice: undefined as string | undefined,
  signIn: jest.fn(async () => undefined),
  register: jest.fn(async () => undefined),
  signInWithGoogle: jest.fn(async () => undefined),
  requestPasswordReset: jest.fn(async () => undefined),
  resetPassword: jest.fn(async () => undefined),
  signOut: jest.fn(),
  signOutEverywhere: jest.fn(),
};
const mockOnboarding = {
  ready: true,
  required: false,
  moduleKey: null,
  setModuleKey: jest.fn(),
  complete: jest.fn(async () => undefined),
  isTipDismissed: jest.fn(() => false),
  dismissTip: jest.fn(async () => undefined),
  clear: jest.fn(async () => undefined),
};
let mockOptions = { googleEnabled: true, passwordEnabled: true };

jest.mock("@/state/AuthSession", () => ({ useAuth: () => mockAuth }));
jest.mock("@/state/Onboarding", () => ({ useOnboarding: () => mockOnboarding }));
jest.mock("@/api/client", () => ({ getAuthOptions: jest.fn(async () => mockOptions) }));
jest.mock("@/auth/google", () => ({
  googleSignInConfigured: true,
  requestGoogleIdToken: jest.fn(async () => "google-id-token"),
}));
jest.mock("react-native-safe-area-context", () => {
  const { View } = jest.requireActual("react-native");
  return { SafeAreaView: View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
});

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.notice = undefined;
  mockOptions = { googleEnabled: true, passwordEnabled: true };
});

describe("SignInScreen", () => {
  it("geçersiz alanlarda istek göndermeden uyarır", async () => {
    await render(<SignInScreen />, { wrapper: Providers });

    await fireEvent.press(screen.getByRole("button", { name: "Giriş yap" }));

    expect(screen.getByText("Geçerli bir e-posta adresi gir.")).toBeOnTheScreen();
    expect(screen.getByText("Şifreni gir.")).toBeOnTheScreen();
    expect(mockAuth.signIn).not.toHaveBeenCalled();
  });

  it("e-postayı kırpıp giriş yapar ve onboarding'i tamamlar", async () => {
    await render(<SignInScreen />, { wrapper: Providers });

    await fireEvent.changeText(screen.getByLabelText("E-posta"), "  ayse@example.com ");
    await fireEvent.changeText(screen.getByLabelText("Şifre"), "Guclu-Sifre-2026");
    await fireEvent.press(screen.getByRole("button", { name: "Giriş yap" }));

    await waitFor(() => expect(mockAuth.signIn).toHaveBeenCalledWith("ayse@example.com", "Guclu-Sifre-2026"));
    expect(mockOnboarding.complete).toHaveBeenCalled();
  });

  it("kayıtta şifre koşullarını gösterir, onboarding durumunu sıfırlar ve zayıf şifreyi göndermez", async () => {
    await render(<SignInScreen />, { wrapper: Providers });
    await fireEvent.press(screen.getByRole("tab", { name: "Hesap oluştur" }));

    await fireEvent.changeText(screen.getByLabelText("E-posta"), "ayse@example.com");
    await fireEvent.changeText(screen.getByLabelText("Şifre"), "kisa");
    expect(screen.getByLabelText("En az 12 karakter: eksik")).toBeOnTheScreen();
    expect(screen.getByLabelText("Küçük harf: tamam")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Hesap oluştur" }));
    expect(mockAuth.register).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText("Şifre"), "Guclu-Sifre-2026");
    await fireEvent.press(screen.getByRole("button", { name: "Hesap oluştur" }));
    await waitFor(() => expect(mockAuth.register).toHaveBeenCalledWith("ayse@example.com", "Guclu-Sifre-2026"));
    expect(mockOnboarding.clear).toHaveBeenCalled();
  });

  it("Google düğmesi ID token'ı oturuma iletir", async () => {
    await render(<SignInScreen />, { wrapper: Providers });

    await fireEvent.press(await screen.findByRole("button", { name: "Google ile devam et" }));
    await waitFor(() => expect(mockAuth.signInWithGoogle).toHaveBeenCalledWith("google-id-token"));
  });

  it("Google yapılandırması kapalıysa Google butonu görünmez", async () => {
    mockOptions = { googleEnabled: false, passwordEnabled: true };
    await render(<SignInScreen />, { wrapper: Providers });

    expect(screen.queryByRole("button", { name: "Google ile devam et" })).toBeNull();
  });

  it("süresi dolan oturumun bildirimini gösterir", async () => {
    mockAuth.notice = "Oturumun süresi doldu. Lütfen yeniden giriş yap.";
    await render(<SignInScreen />, { wrapper: Providers });
    expect(screen.getByText("Oturumun süresi doldu. Lütfen yeniden giriş yap.")).toBeOnTheScreen();
  });
});

describe("Şifremi unuttum", () => {
  it("kod ister, ardından kod ve yeni şifreyle sıfırlayıp giriş yapar", async () => {
    await render(<SignInScreen />, { wrapper: Providers });
    await fireEvent.changeText(screen.getByLabelText("E-posta"), "ayse@example.com");
    await fireEvent.press(screen.getByRole("button", { name: "Şifremi unuttum" }));

    expect(screen.getByRole("header", { name: "Şifreni sıfırla" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Kod gönder" }));
    await waitFor(() => expect(mockAuth.requestPasswordReset).toHaveBeenCalledWith("ayse@example.com"));
    expect(await screen.findByText(/kayıtlı bir hesap varsa/)).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText("Doğrulama kodu"), "123 456");
    await fireEvent.changeText(screen.getByLabelText("Yeni şifre"), "kisa");
    await fireEvent.press(screen.getByRole("button", { name: "Şifreyi değiştir ve giriş yap" }));
    expect(mockAuth.resetPassword).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText("Yeni şifre"), "Yeni-Guclu-Sifre-2027");
    await fireEvent.press(screen.getByRole("button", { name: "Şifreyi değiştir ve giriş yap" }));
    await waitFor(() =>
      expect(mockAuth.resetPassword).toHaveBeenCalledWith("ayse@example.com", "123456", "Yeni-Guclu-Sifre-2027")
    );
    expect(mockOnboarding.complete).toHaveBeenCalled();
  });

  it("sunucu hatasını gösterir ve girişe dönülebilir", async () => {
    mockAuth.resetPassword.mockRejectedValueOnce(
      new Error("Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin.")
    );
    await render(<SignInScreen />, { wrapper: Providers });
    await fireEvent.press(screen.getByRole("button", { name: "Şifremi unuttum" }));
    await fireEvent.changeText(screen.getByLabelText("E-posta"), "ayse@example.com");
    await fireEvent.press(screen.getByRole("button", { name: "Kod gönder" }));
    await fireEvent.changeText(await screen.findByLabelText("Doğrulama kodu"), "000000");
    await fireEvent.changeText(screen.getByLabelText("Yeni şifre"), "Yeni-Guclu-Sifre-2027");
    await fireEvent.press(screen.getByRole("button", { name: "Şifreyi değiştir ve giriş yap" }));

    expect(await screen.findByText("Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Girişe dön" }));
    expect(screen.getByRole("tab", { name: "Giriş yap" })).toBeOnTheScreen();
  });
});

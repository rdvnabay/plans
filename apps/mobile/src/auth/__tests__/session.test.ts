import { mobileApi } from "@/api/client";
import { authSession, resetAuthSessionForTests, SESSION_EXPIRED_MESSAGE } from "@/auth/session";

jest.mock("@/api/config", () => ({ apiBaseUrl: "http://api.test" }));

// eslint-disable-next-line @typescript-eslint/no-require-imports -- jest taklidinin iç deposuna erişim
const secureStore: Map<string, string> = require("expo-secure-store").__secureStore;
const REFRESH_KEY = "personalhub.auth.refresh-token.v1";

type Route = (init: RequestInit | undefined) => Response | Promise<Response>;

function json(status: number, body: unknown = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function tokens(n: number, expiresIn = 900) {
  return { tokenType: "Bearer", accessToken: `access-${n}`, expiresIn, refreshToken: `refresh-${n}` };
}

let routes: Record<string, Route[]>;
const fetchMock = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const path = String(input).replace("http://api.test", "");
  const queue = routes[path];
  if (!queue?.length) throw new Error(`Beklenmeyen istek: ${path}`);
  return (queue.length > 1 ? queue.shift()! : queue[0])(init);
});

function calls(path: string) {
  return fetchMock.mock.calls.filter(([input]) => String(input).endsWith(path));
}

beforeEach(() => {
  resetAuthSessionForTests();
  secureStore.clear();
  fetchMock.mockClear();
  routes = {};
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe("authSession", () => {
  it("kayıtlı yenileme token'ıyla açılır ve eşzamanlı isteklerde tek yenileme yapar", async () => {
    secureStore.set(REFRESH_KEY, "refresh-0");
    routes["/api/v1/auth/refresh"] = [() => json(200, tokens(1))];
    await authSession.hydrate();
    expect(authSession.getSnapshot().status).toBe("user");

    const headers = await Promise.all([
      authSession.authorizationHeaders(),
      authSession.authorizationHeaders(),
      authSession.authorizationHeaders(),
    ]);

    expect(calls("/api/v1/auth/refresh")).toHaveLength(1);
    expect(headers.map(item => item.Authorization)).toEqual(["Bearer access-1", "Bearer access-1", "Bearer access-1"]);
    expect(secureStore.get(REFRESH_KEY)).toBe("refresh-1");
  });

  it("giriş token'ları SecureStore'a yalnız yenileme token'ı olarak yazar", async () => {
    routes["/api/v1/auth/login"] = [() => json(200, tokens(1))];
    await authSession.signIn("ayse@example.com", "Guclu-Sifre-2026");

    expect(authSession.getSnapshot().status).toBe("user");
    expect([...secureStore.values()]).toEqual(["refresh-1"]);
    expect(await authSession.authorizationHeaders()).toEqual({ Authorization: "Bearer access-1" });
  });

  it("sunucu hatasını kullanıcıya gösterilecek mesajla iletir", async () => {
    routes["/api/v1/auth/login"] = [
      () => json(401, { title: "Giriş başarısız", detail: "E-posta veya şifre hatalı." }),
    ];

    await expect(authSession.signIn("ayse@example.com", "yanlis")).rejects.toThrow("E-posta veya şifre hatalı.");
    expect(authSession.getSnapshot().status).toBe("loading");
  });

  it("401 alan isteği bir kez yenileyip tekrarlar", async () => {
    routes["/api/v1/auth/login"] = [() => json(200, tokens(1))];
    routes["/api/v1/auth/refresh"] = [() => json(200, tokens(2))];
    routes["/api/v1/user-preferences"] = [() => json(401), () => json(200, { data: { timeZoneId: "UTC" } })];
    await authSession.signIn("ayse@example.com", "Guclu-Sifre-2026");

    const result = await mobileApi.getUserPreferences();

    expect(result.data.timeZoneId).toBe("UTC");
    const retried = calls("/api/v1/user-preferences").at(-1)![1]!.headers as Headers;
    expect(retried.get("Authorization")).toBe("Bearer access-2");
  });

  it("yenileme reddedilirse oturumu kapatır, depoyu ve önbelleği temizler", async () => {
    secureStore.set(REFRESH_KEY, "refresh-0");
    routes["/api/v1/auth/refresh"] = [() => json(401)];
    const onSignedOut = jest.fn();
    authSession.setSignedOutHandler(onSignedOut);
    await authSession.hydrate();

    await expect(mobileApi.getUserPreferences()).rejects.toThrow();

    expect(authSession.getSnapshot()).toEqual({ status: "signedOut", notice: SESSION_EXPIRED_MESSAGE });
    expect(secureStore.size).toBe(0);
    expect(onSignedOut).toHaveBeenCalled();
  });

  it("ağ hatasında oturumu korur", async () => {
    secureStore.set(REFRESH_KEY, "refresh-0");
    routes["/api/v1/auth/refresh"] = [() => Promise.reject(new TypeError("Network request failed"))];
    await authSession.hydrate();

    await expect(mobileApi.getUserPreferences()).rejects.toThrow("Sunucuya ulaşılamadı");
    expect(authSession.getSnapshot().status).toBe("user");
    expect(secureStore.get(REFRESH_KEY)).toBe("refresh-0");
  });

  it("çıkışta sunucudaki oturumu iptal eder ve yerel token'ları siler", async () => {
    routes["/api/v1/auth/login"] = [() => json(200, tokens(1))];
    routes["/api/v1/auth/logout"] = [() => new Response(null, { status: 204 })];
    await authSession.signIn("ayse@example.com", "Guclu-Sifre-2026");

    await authSession.signOut();

    expect(JSON.parse(String(calls("/api/v1/auth/logout")[0][1]!.body))).toEqual({ refreshToken: "refresh-1" });
    expect(authSession.getSnapshot().status).toBe("signedOut");
    expect(secureStore.size).toBe(0);
    expect(await authSession.authorizationHeaders()).toEqual({});
  });

  it("misafir başlığını yalnız misafir oturumunda gönderir; sunucu reddederse çıkışa düşer", async () => {
    await authSession.continueAsGuest();
    expect(await authSession.authorizationHeaders()).toEqual({ "X-PersonalHub-Guest": "true" });

    routes["/api/v1/user-preferences"] = [() => json(401)];
    await expect(mobileApi.getUserPreferences()).rejects.toThrow();
    expect(authSession.getSnapshot().status).toBe("signedOut");
    expect(authSession.getSnapshot().notice).toMatch(/Misafir modu/);
  });
});

describe("şifre sıfırlama", () => {
  it("kod isteği hata vermedikçe sessizdir; sıfırlama oturumu açar", async () => {
    routes["/api/v1/auth/forgot-password"] = [() => new Response(null, { status: 204 })];
    routes["/api/v1/auth/reset-password"] = [() => json(200, tokens(5))];

    await authSession.requestPasswordReset("ayse@example.com");
    await authSession.resetPassword("ayse@example.com", "123456", "Yeni-Guclu-Sifre-2027");

    expect(JSON.parse(String(calls("/api/v1/auth/reset-password")[0][1]!.body))).toEqual({
      email: "ayse@example.com",
      code: "123456",
      newPassword: "Yeni-Guclu-Sifre-2027",
    });
    expect(authSession.getSnapshot().status).toBe("user");
    expect(secureStore.get(REFRESH_KEY)).toBe("refresh-5");
  });

  it("geçersiz kodda sunucu mesajını iletir", async () => {
    routes["/api/v1/auth/reset-password"] = [
      () =>
        json(400, { title: "Kod doğrulanamadı", detail: "Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin." }),
    ];

    await expect(authSession.resetPassword("ayse@example.com", "000000", "Yeni-Guclu-Sifre-2027")).rejects.toThrow(
      "Kod geçersiz"
    );
  });
});

import { apiBaseUrl } from "@/api/config";
import { MobileApiError, NETWORK_ERROR_MESSAGE, readProblemMessage } from "@/api/errors";
import { tokenStore } from "./tokenStore";

export type AuthStatus = "loading" | "signedOut" | "user" | "guest";
export type AuthSnapshot = { status: AuthStatus; notice?: string };

type TokenResponse = { accessToken: string; expiresIn: number; refreshToken: string };

export const SESSION_EXPIRED_MESSAGE = "Oturumun süresi doldu. Lütfen yeniden giriş yap.";
const GUEST_HEADER = "X-PersonalHub-Guest";
const REQUEST_TIMEOUT_MS = 15_000;
/** Erişim token'ı bitmeden bu kadar önce yenilenir; saat kayması ve yavaş ağ payı. */
const REFRESH_LEEWAY_MS = 60_000;

/**
 * Oturum durumu (React dışı): API istemcisi ve arayüz aynı kaynaktan okur.
 * - Erişim token'ı (15 dk) yalnız bellekte; yenileme token'ı SecureStore'da.
 * - Aynı anda gelen 401'ler tek bir yenileme isteği paylaşır (single-flight); sunucu yenileme token'ını
 *   her kullanımda döndürdüğü ve eski token'ın tekrarını hırsızlık saydığı için bu zorunludur.
 */
let snapshot: AuthSnapshot = { status: "loading" };
let accessToken: string | null = null;
let accessExpiresAt = 0;
let refreshToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;
let hydration: Promise<void> | null = null;
let onSignedOut: (() => void) | null = null;
const listeners = new Set<() => void>();

function setSnapshot(next: AuthSnapshot) {
  snapshot = next;
  listeners.forEach(listener => listener());
}

async function post(path: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  if (!apiBaseUrl) throw new MobileApiError("API adresi ayarlanmamış. apps/mobile/.env dosyasını kontrol edin.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${apiBaseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new MobileApiError(NETWORK_ERROR_MESSAGE);
  } finally {
    clearTimeout(timeout);
  }
}

async function applyTokens(tokens: TokenResponse) {
  accessToken = tokens.accessToken;
  accessExpiresAt = Date.now() + tokens.expiresIn * 1000;
  refreshToken = tokens.refreshToken;
  await tokenStore.setRefreshToken(tokens.refreshToken);
}

async function clearLocal() {
  accessToken = null;
  accessExpiresAt = 0;
  refreshToken = null;
  refreshInFlight = null;
  await tokenStore.clear().catch(() => undefined);
  onSignedOut?.();
}

async function expire(notice = SESSION_EXPIRED_MESSAGE) {
  await clearLocal();
  setSnapshot({ status: "signedOut", notice });
}

async function exchange(path: string, body: unknown, fallback: string) {
  const response = await post(path, body);
  if (!response.ok) throw new MobileApiError(await readProblemMessage(response, fallback), response.status);
  await applyTokens((await response.json()) as TokenResponse);
  await tokenStore.setGuest(false);
  setSnapshot({ status: "user" });
}

/** true: yeni token alındı. false: oturum geçersiz (çıkış yapıldı). Ağ hatasında fırlatır, oturumu korur. */
function refresh(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    const token = refreshToken;
    if (!token) return false;
    const response = await post("/api/v1/auth/refresh", { refreshToken: token });
    if (response.status === 401 || response.status === 400) {
      await expire();
      return false;
    }
    if (!response.ok) throw new MobileApiError(`Sunucu isteği tamamlayamadı (${response.status}).`, response.status);
    const tokens = (await response.json()) as TokenResponse;
    // Yenileme sürerken çıkış yapıldıysa oturumu geri diriltme.
    if (refreshToken !== token) return false;
    await applyTokens(tokens);
    return true;
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export const authSession = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => snapshot,

  /** Çıkışta (kullanıcı ya da süre dolması) çağrılır; ör. önbelleği temizlemek için. */
  setSignedOutHandler(handler: (() => void) | null) {
    onSignedOut = handler;
  },

  hydrate(): Promise<void> {
    hydration ??= (async () => {
      try {
        const [storedRefreshToken, guest] = await Promise.all([tokenStore.getRefreshToken(), tokenStore.isGuest()]);
        refreshToken = storedRefreshToken;
        setSnapshot({ status: storedRefreshToken ? "user" : guest ? "guest" : "signedOut" });
      } catch {
        setSnapshot({ status: "signedOut" });
      }
    })();
    return hydration;
  },

  signIn: (email: string, password: string) => exchange("/api/v1/auth/login", { email, password }, "Giriş yapılamadı."),
  register: (email: string, password: string) =>
    exchange("/api/v1/auth/register", { email, password }, "Hesap oluşturulamadı."),
  signInWithGoogle: (idToken: string) => exchange("/api/v1/auth/google", { idToken }, "Google ile giriş yapılamadı."),

  /** Sıfırlama kodu ister. Sunucu, adres kayıtlı olsun olmasın aynı yanıtı verir. */
  async requestPasswordReset(email: string) {
    const response = await post("/api/v1/auth/forgot-password", { email });
    if (!response.ok)
      throw new MobileApiError(await readProblemMessage(response, "Kod gönderilemedi. Tekrar dene."), response.status);
  },

  /** Kodla yeni şifre belirler; başarılıysa doğrudan oturum açar (diğer cihazlardaki oturumlar kapanır). */
  resetPassword: (email: string, code: string, newPassword: string) =>
    exchange("/api/v1/auth/reset-password", { email, code, newPassword }, "Şifre sıfırlanamadı."),

  async continueAsGuest() {
    await clearLocal();
    await tokenStore.setGuest(true);
    setSnapshot({ status: "guest" });
  },

  /** Bu cihazdaki oturumu kapatır; sunucudaki yenileme token'ı da iptal edilir (ağ yoksa yine yerelde kapanır). */
  async signOut() {
    const token = refreshToken;
    await clearLocal();
    setSnapshot({ status: "signedOut" });
    if (token) await post("/api/v1/auth/logout", { refreshToken: token }).catch(() => undefined);
  },

  /** Tüm cihazlardaki oturumları kapatır. */
  async signOutEverywhere() {
    const headers = await authSession.authorizationHeaders();
    const response = await post("/api/v1/auth/logout-all", {}, headers);
    if (!response.ok && response.status !== 401)
      throw new MobileApiError(await readProblemMessage(response, "Çıkış yapılamadı."), response.status);
    await clearLocal();
    setSnapshot({ status: "signedOut" });
  },

  /** İstek başlıkları: kullanıcı için geçerli erişim token'ı (gerekirse önce yeniler), misafir için başlık. */
  async authorizationHeaders(): Promise<Record<string, string>> {
    if (snapshot.status === "guest") return { [GUEST_HEADER]: "true" };
    if (snapshot.status !== "user") return {};
    if (!accessToken || Date.now() >= accessExpiresAt - REFRESH_LEEWAY_MS) await refresh();
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  },

  /** Sunucu 401 döndürdüğünde: kullanıcı oturumunu bir kez yenilemeyi dener; true ise istek tekrarlanır. */
  async handleUnauthorized(): Promise<boolean> {
    if (snapshot.status === "user") {
      accessToken = null;
      return refresh();
    }
    if (snapshot.status === "guest") await expire("Misafir modu bu sunucuda kapalı. Devam etmek için giriş yap.");
    return false;
  },
};

/** Yalnız testler için: modül durumunu sıfırlar. */
export function resetAuthSessionForTests() {
  snapshot = { status: "loading" };
  accessToken = null;
  accessExpiresAt = 0;
  refreshToken = null;
  refreshInFlight = null;
  hydration = null;
  onSignedOut = null;
  listeners.clear();
}

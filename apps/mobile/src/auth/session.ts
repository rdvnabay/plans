import { MobileApiError, readProblemMessage } from "@/api/errors";
import { fetchApi, type ApiResponse } from "@/api/fetchApi";
import { isUnreadableRecordError, tokenStore } from "./tokenStore";

export type AuthStatus = "loading" | "signedOut" | "user" | "guest";
export type AuthSnapshot = { status: AuthStatus; notice?: string };

type TokenResponse = { accessToken: string; expiresIn: number; refreshToken: string };

export const SESSION_EXPIRED_MESSAGE = "Oturumun süresi doldu. Lütfen yeniden giriş yap.";
const PENDING_SIGN_OUT_MESSAGE =
  "Önceki oturumun verisi bu cihazdan silinemedi. Uygulamayı kapatıp yeniden aç; sorun sürerse cihazda yer açıp tekrar dene.";
const GUEST_HEADER = "X-PersonalHub-Guest";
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
/** Her çıkışta ve girişte artar: bir oturumda başlayan istek, çıkıştan sonra açılan başka oturumun token'ıyla tekrarlanmaz. */
let generation = 0;
let hydration: Promise<void> | null = null;
let onSignedOut: (() => Promise<void> | void) | null = null;
const listeners = new Set<() => void>();

function setSnapshot(next: AuthSnapshot) {
  snapshot = next;
  listeners.forEach(listener => listener());
}

function post(path: string, body: unknown, headers: Record<string, string> = {}): Promise<ApiResponse> {
  return fetchApi(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

async function applyTokens(tokens: TokenResponse) {
  accessToken = tokens.accessToken;
  accessExpiresAt = Date.now() + tokens.expiresIn * 1000;
  refreshToken = tokens.refreshToken;
  try {
    await tokenStore.setRefreshToken(tokens.refreshToken);
  } catch {
    // Yeni token yazılamadıysa sunucunun tükettiği eski token diskte kalmamalı: sonraki açılışta tekrar kullanım
    // sayılıp oturum ailesi iptal edilirdi. Oturum bu açılışta bellekteki token'la sürer.
    await tokenStore.clear().catch(() => undefined);
  }
}

async function clearLocal() {
  accessToken = null;
  accessExpiresAt = 0;
  refreshToken = null;
  refreshInFlight = null;
  generation += 1;
  // İşaret token silinmeden önce yazılır, temizlik bitince kalkar. Uygulama arada kapanırsa sonraki açılış çıkışı
  // tamamlar. Token'ın yokluğu çıkış sayılmaz: token başka nedenle de silinmiş olabilir (ör. yazım hatası).
  await tokenStore.markSignOutPending();
  await tokenStore.clear().catch(() => undefined);
  try {
    await onSignedOut?.();
    await tokenStore.clearSignOutPending();
  } catch {
    // Temizlik tamamlanmadıysa işaret kalır; sonraki açılış yeniden dener.
  }
}

async function expire(notice = SESSION_EXPIRED_MESSAGE) {
  await clearLocal();
  setSnapshot({ status: "signedOut", notice });
}

/**
 * Önceki çıkışın temizliği yarıda kaldıysa yeni oturumdan önce tamamlanır. Tamamlanamazsa oturum açılmaz: önceki
 * hesabın kuyruğu yeni hesaba gönderilmez (MSEC-05), sonraki açılıştaki temizlik de yeni oturumu kapatmaz.
 */
async function finishPendingSignOut() {
  if (!(await tokenStore.isSignOutPending())) return;
  try {
    await onSignedOut?.();
  } catch {
    throw new Error(PENDING_SIGN_OUT_MESSAGE);
  }
  await tokenStore.clearSignOutPending();
}

async function exchange(path: string, body: unknown, fallback: string) {
  await finishPendingSignOut();
  const response = await post(path, body);
  if (!response.ok) throw new MobileApiError(readProblemMessage(response.text, fallback), response.status);
  generation += 1;
  await applyTokens(JSON.parse(response.text) as TokenResponse);
  await tokenStore.setGuest(false);
  setSnapshot({ status: "user" });
}

/** true: yeni token alındı. false: oturum geçersiz (çıkış yapıldı). Ağ hatasında fırlatır, oturumu korur. */
function refresh(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  const token = refreshToken;
  const current: Promise<boolean> = (async () => {
    if (!token) return false;
    const response = await post("/api/v1/auth/refresh", { refreshToken: token });
    // Yanıt beklenirken çıkış yapıldıysa ya da yeniden girildiyse sonuç yok sayılır: eski yenileme
    // çıkış yapılmış oturumu diriltmez, yeni oturumu da kapatmaz.
    if (refreshToken !== token) return false;
    if (response.status === 401 || response.status === 400) {
      await expire();
      return false;
    }
    if (!response.ok) throw new MobileApiError(`Sunucu isteği tamamlayamadı (${response.status}).`, response.status);
    await applyTokens(JSON.parse(response.text) as TokenResponse);
    return true;
  })().finally(() => {
    // Çıkıştan sonra başlamış yeni bir yenileme silinmez; silinseydi aynı token iki kez gönderilebilirdi.
    if (refreshInFlight === current) refreshInFlight = null;
  });
  refreshInFlight = current;
  return current;
}

export const authSession = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => snapshot,

  /**
   * Çıkışta (kullanıcı ya da süre dolması) ve yarıda kalan çıkış açılışta tamamlanırken çağrılır; ör. önbelleği
   * temizlemek için. Döndürdüğü iş bitince çıkış tamamlanmış sayılır; hata verirse sonraki açılış yeniden çağırır.
   */
  setSignedOutHandler(handler: (() => Promise<void> | void) | null) {
    onSignedOut = handler;
  },

  hydrate(): Promise<void> {
    hydration ??= (async () => {
      // Önceki çıkış yarıda kaldıysa önce tamamlanır; token silinmemiş olsa da oturum açılmaz. Sonraki hesap önceki
      // kullanıcının cihazdaki verisini görmez, kuyruğu ona gönderilmez (MSEC-05).
      if (await tokenStore.isSignOutPending()) {
        await clearLocal();
        setSnapshot({ status: "signedOut" });
        return;
      }
      try {
        const [storedRefreshToken, guest] = await Promise.all([tokenStore.getRefreshToken(), tokenStore.isGuest()]);
        refreshToken = storedRefreshToken;
        void tokenStore.markReadable();
        setSnapshot({ status: storedRefreshToken ? "user" : guest ? "guest" : "signedOut" });
      } catch (error) {
        // Art arda açılışlarda çözülemeyen kayıt silinir, yoksa aynı hata her açılışta tekrarlanırdı. Tek açılışa
        // bakılmaz: Android Keystore'un geçici hataları da aynı kodla gelir. Geçici hatada kayıt kalır ve oturum
        // sonraki açılışta geri gelir.
        if (isUnreadableRecordError(error) && (await tokenStore.countUnreadableOpen())) {
          await tokenStore.clear().then(
            () => console.warn("Kayıtlı oturum art arda çözülemedi; kayıt silindi."),
            () => undefined
          );
        }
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
      throw new MobileApiError(readProblemMessage(response.text, "Kod gönderilemedi. Tekrar dene."), response.status);
  },

  /** Kodla yeni şifre belirler; başarılıysa doğrudan oturum açar (diğer cihazlardaki oturumlar kapanır). */
  resetPassword: (email: string, code: string, newPassword: string) =>
    exchange("/api/v1/auth/reset-password", { email, code, newPassword }, "Şifre sıfırlanamadı."),

  async continueAsGuest() {
    await clearLocal();
    if (await tokenStore.isSignOutPending()) throw new Error(PENDING_SIGN_OUT_MESSAGE);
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
      throw new MobileApiError(readProblemMessage(response.text, "Çıkış yapılamadı."), response.status);
    await clearLocal();
    setSnapshot({ status: "signedOut" });
  },

  /** İstek başlıkları: kullanıcı için geçerli erişim token'ı (gerekirse önce yeniler), misafir için başlık. */
  async authorizationHeaders(): Promise<Record<string, string>> {
    if (snapshot.status === "guest") return { [GUEST_HEADER]: "true" };
    if (snapshot.status !== "user") return {};
    const startedIn = generation;
    if (!accessToken || Date.now() >= accessExpiresAt - REFRESH_LEEWAY_MS) await refresh();
    // Yenileme beklenirken çıkış yapılıp başka hesapla girildiyse istek o hesabın token'ını almaz.
    if (generation !== startedIn) return {};
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  },

  /** İsteğin başladığı oturum; `handleUnauthorized`'a geri verilir. */
  currentGeneration: () => generation,

  /**
   * Sunucu 401 döndürdüğünde; true ise istek tekrarlanır. `sentHeaders` reddedilen istekteki başlıklar, `sentIn`
   * isteğin başladığı oturumdur. Token aynı oturumda başka bir istekçe yenilendiyse yeniden yenilenmez, istek yeni
   * token'la tekrarlanır; oturum değiştiyse (çıkış, başka hesapla giriş) istek tekrarlanmaz.
   */
  async handleUnauthorized(sentHeaders: Record<string, string>, sentIn: number): Promise<boolean> {
    if (sentIn !== generation) return false;
    if (snapshot.status === "user") {
      if (accessToken && sentHeaders.Authorization !== `Bearer ${accessToken}`) return true;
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

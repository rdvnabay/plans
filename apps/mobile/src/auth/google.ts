/**
 * Google ile giriş (ücretsiz @react-native-google-signin/google-signin). Cihaz Google'dan bir ID token alır;
 * API bu token'ı Google'ın açık anahtarlarıyla doğrulayıp kendi oturumunu açar. İstemci sırrı uygulamada yoktur.
 *
 * Yerel modül Expo Go'da bulunmaz; bu yüzden kütüphane yalnız ihtiyaç anında yüklenir ve yapılandırma
 * yoksa düğme hiç gösterilmez.
 */
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();

export const googleSignInConfigured = Boolean(webClientId);

type GoogleModule = typeof import("@react-native-google-signin/google-signin");
let modulePromise: Promise<GoogleModule> | null = null;

async function loadGoogle(): Promise<GoogleModule> {
  modulePromise ??= import("@react-native-google-signin/google-signin").then(google => {
    google.GoogleSignin.configure({ webClientId, offlineAccess: false });
    return google;
  });
  return modulePromise;
}

export class GoogleSignInError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleSignInError";
  }
}

/** Google hesap seçiciyi açar. ID token döner; kullanıcı vazgeçerse null. */
export async function requestGoogleIdToken(): Promise<string | null> {
  if (!webClientId) throw new GoogleSignInError("Google ile giriş bu sürümde ayarlanmamış.");
  let google: GoogleModule;
  try {
    google = await loadGoogle();
  } catch {
    modulePromise = null;
    throw new GoogleSignInError("Google ile giriş bu uygulama sürümünde kullanılamıyor.");
  }

  try {
    await google.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await google.GoogleSignin.signIn();
    if (!google.isSuccessResponse(response)) return null;
    if (!response.data.idToken) throw new GoogleSignInError("Google kimlik bilgisi alınamadı.");
    return response.data.idToken;
  } catch (error) {
    if (error instanceof GoogleSignInError) throw error;
    if (google.isErrorWithCode(error)) {
      if (error.code === google.statusCodes.IN_PROGRESS) return null;
      if (error.code === google.statusCodes.PLAY_SERVICES_NOT_AVAILABLE)
        throw new GoogleSignInError("Google Play Hizmetleri bu cihazda kullanılamıyor.");
    }
    throw new GoogleSignInError("Google ile giriş tamamlanamadı. Tekrar dene.");
  }
}

/** Bir sonraki girişte hesap seçici yeniden açılsın diye Google oturumunu da kapatır. */
export async function signOutOfGoogle(): Promise<void> {
  if (!webClientId || !modulePromise) return;
  try {
    const google = await modulePromise;
    await google.GoogleSignin.signOut();
  } catch {
    // Google tarafı kapanamasa da uygulama oturumu zaten kapandı.
  }
}

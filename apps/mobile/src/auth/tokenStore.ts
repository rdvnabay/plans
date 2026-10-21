import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "personalhub.auth.refresh-token.v1";
const GUEST_KEY = "personalhub.auth.guest.v1";
/** Kayıtlı oturumun art arda kaç açılışta çözülemediği; sır değildir, AsyncStorage'da durur. */
const UNREADABLE_OPENS_KEY = "personalhub.auth.unreadable-opens.v1";
/** Çıkış başladı ama cihazdaki temizlik henüz bitmedi; sır değildir, AsyncStorage'da durur. */
const SIGN_OUT_PENDING_KEY = "personalhub.auth.sign-out-pending.v1";

// Yalnız bu cihazda ve kilit açıkken okunabilir; yedeklere/başka cihaza taşınmaz (iOS Keychain, Android Keystore).
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

/**
 * Hata kodları expo-secure-store 57.x'e göredir. Android: kayıt çözülemedi. Geçersizleşen anahtarda kütüphane `null`
 * döndürür, uyuşmayan kaydı (BadPadding) kendisi siler; bu kod Keystore'un geçici hatalarını da kapsar.
 */
const ANDROID_DECRYPT_ERROR = "ERR_DECRYPT";
/** iOS errSecDecode; tüm Keychain hataları aynı kodu taşıdığı için mesajdan tanınır. Kilitli cihaz hatası buna girmez. */
const IOS_DECODE_ERROR = "Unable to decode the provided data";
/** Android'in geçici Keystore hatası tek açılışta kaydı sildirmesin diye silme ikinci ardışık açılışı bekler. */
const UNREADABLE_OPENS_BEFORE_CLEAR = 2;

let queue: Promise<unknown> = Promise.resolve();

/**
 * İşlemler çağrıldıkları sırayla, biri bitince diğeri çalışır. Android'de yazım (şifreleme) silmeden yavaş ve ayrı
 * iş parçacığında çalıştığı için çıkıştan önce başlamış bir yazım silmeden sonra bitip token'ı diske geri yazabilirdi.
 */
function runInOrder<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation);
  queue = result.catch(() => undefined);
  return result;
}

/** Kalıcı oturum bilgisi. Erişim token'ı hiç diske yazılmaz; yalnız bellekte tutulur. */
export const tokenStore = {
  getRefreshToken: () => runInOrder(() => SecureStore.getItemAsync(REFRESH_TOKEN_KEY, options)),
  setRefreshToken: (token: string) => runInOrder(() => SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, options)),
  isGuest: () => runInOrder(async () => (await SecureStore.getItemAsync(GUEST_KEY, options)) === "true"),
  setGuest: (guest: boolean) =>
    runInOrder(() =>
      guest ? SecureStore.setItemAsync(GUEST_KEY, "true", options) : SecureStore.deleteItemAsync(GUEST_KEY, options)
    ),
  clear: () =>
    runInOrder(async () => {
      await Promise.all([
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, options),
        SecureStore.deleteItemAsync(GUEST_KEY, options),
      ]);
      await AsyncStorage.removeItem(UNREADABLE_OPENS_KEY).catch(() => undefined);
    }),

  /** Açılışta kayıt okunabildi; çözülemeyen açılış sayacı sıfırlanır. */
  markReadable: () => AsyncStorage.removeItem(UNREADABLE_OPENS_KEY).catch(() => undefined),

  /**
   * Bu açılışta kayıt çözülemedi. Art arda yeterince açılışta çözülemediyse `true` döner: kayıt artık okunamaz ve
   * silinmelidir. Sayaç okunamaz ya da yazılamazsa `false` döner; şüphede kayıt silinmez.
   */
  async countUnreadableOpen(): Promise<boolean> {
    try {
      // Bozuk değer (sayı değil) sayacı kilitlemesin diye sıfırdan sayılır.
      const stored = Number.parseInt((await AsyncStorage.getItem(UNREADABLE_OPENS_KEY)) ?? "", 10);
      const opens = (Number.isInteger(stored) && stored > 0 ? stored : 0) + 1;
      await AsyncStorage.setItem(UNREADABLE_OPENS_KEY, String(opens));
      return opens >= UNREADABLE_OPENS_BEFORE_CLEAR;
    } catch {
      return false;
    }
  },

  /** Çıkış başlıyor; token silinmeden önce yazılır. Yazılamazsa çıkış yine sürer. */
  markSignOutPending: () => AsyncStorage.setItem(SIGN_OUT_PENDING_KEY, "true").catch(() => undefined),
  /** Çıkışın cihazdaki temizliği bitti. */
  clearSignOutPending: () => AsyncStorage.removeItem(SIGN_OUT_PENDING_KEY).catch(() => undefined),
  /** Önceki çıkışın temizliği yarıda kaldıysa `true`. İşaret okunamazsa `false`; şüphede veri silinmez. */
  async isSignOutPending(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(SIGN_OUT_PENDING_KEY)) === "true";
    } catch {
      return false;
    }
  },
};

/**
 * Okuma hatası kaydın kendisinden mi gelebilir? Öyleyse kayıt hiçbir açılışta okunamayabilir. Değilse (ör. iOS'ta
 * kilitli cihazda arka plan açılışı) sonraki denemede okunur; sayılmaz, kayıt silinmez.
 */
export function isUnreadableRecordError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if ("code" in error && error.code === ANDROID_DECRYPT_ERROR) return true;
  return error.message.includes(IOS_DECODE_ERROR);
}

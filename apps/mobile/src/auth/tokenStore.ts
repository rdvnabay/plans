import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "personalhub.auth.refresh-token.v1";
const GUEST_KEY = "personalhub.auth.guest.v1";

// Yalnız bu cihazda ve kilit açıkken okunabilir; yedeklere/başka cihaza taşınmaz (iOS Keychain, Android Keystore).
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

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
    }),
};

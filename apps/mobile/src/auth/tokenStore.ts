import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "personalhub.auth.refresh-token.v1";
const GUEST_KEY = "personalhub.auth.guest.v1";

// Yalnız bu cihazda ve kilit açıkken okunabilir; yedeklere/başka cihaza taşınmaz (iOS Keychain, Android Keystore).
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

/** Kalıcı oturum bilgisi. Erişim token'ı hiç diske yazılmaz; yalnız bellekte tutulur. */
export const tokenStore = {
  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_TOKEN_KEY, options),
  setRefreshToken: (token: string) => SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, options),
  async isGuest() {
    return (await SecureStore.getItemAsync(GUEST_KEY, options)) === "true";
  },
  setGuest: (guest: boolean) =>
    guest ? SecureStore.setItemAsync(GUEST_KEY, "true", options) : SecureStore.deleteItemAsync(GUEST_KEY, options),
  async clear() {
    await Promise.all([
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, options),
      SecureStore.deleteItemAsync(GUEST_KEY, options),
    ]);
  },
};

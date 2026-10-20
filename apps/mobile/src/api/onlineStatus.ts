import NetInfo from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";
import { AccessibilityInfo } from "react-native";
import { BACK_ONLINE_MESSAGE, OFFLINE_MESSAGE } from "./errors";

/** Geliştirmede hızlı yenileme modülü yeniden çalıştırır; eski abonelik kaldırılmazsa duyurular çoğalırdı. */
let stopAnnouncing: (() => void) | undefined;

/**
 * TanStack Query'nin çevrimiçi durumunu cihaz bağlantısına bağlar; bağlantı gelince bekleyen sorgular tazelenir.
 * Yalnız `isConnected` kullanılır: `isInternetReachable` dış bir adrese deneme isteği atar ve internetsiz yerel ağda
 * (Expo Go + yerel API) uygulamayı yanlışlıkla çevrimdışı sayardı. Bilinmeyen durum (null) çevrimiçi kabul edilir.
 * Değişim ekran okuyucuya bir kez, buradan duyurulur (bant her ekranda ayrı çizilir).
 */
export function connectOnlineManagerToNetInfo(): void {
  onlineManager.setEventListener(setOnline =>
    NetInfo.addEventListener(state => setOnline(state.isConnected !== false))
  );
  stopAnnouncing?.();
  stopAnnouncing = onlineManager.subscribe(isOnline =>
    AccessibilityInfo.announceForAccessibility(isOnline ? BACK_ONLINE_MESSAGE : OFFLINE_MESSAGE)
  );
}

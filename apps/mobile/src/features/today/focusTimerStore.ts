import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import { normalizeFocusTimer, pauseFocusTimer, resumeFocusTimer, type FocusTimerState } from "@personalhub/shared";

/**
 * Süren planın odak sayacı (duraklat / devam et). Yalnızca bu cihazda tutulur, sunucuya gönderilmez;
 * uygulama kapanıp açılsa da duraklatma korunur. Aynı anda tek plan için tutulur.
 */

const storageKey = "personalhub.mobile.focusTimer";

let state: FocusTimerState | null = null;
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function set(next: FocusTimerState | null) {
  state = next;
  listeners.forEach(listener => listener());
  void (next ? AsyncStorage.setItem(storageKey, JSON.stringify(next)) : AsyncStorage.removeItem(storageKey)).catch(
    () => {
      // Cihaza yazılamazsa sayaç bu açılış boyunca bellekte çalışmaya devam eder.
    }
  );
}

function ensureLoaded(): Promise<void> {
  loaded ??= (async () => {
    try {
      const stored = await AsyncStorage.getItem(storageKey);
      // Yükleme sürerken kullanıcı bir işlem yaptıysa onun sonucu korunur.
      if (stored && !state) set(normalizeFocusTimer(JSON.parse(stored)));
    } catch {
      // Bozuk ya da okunamayan kayıt yok sayılır.
    }
  })();
  return loaded;
}

export const focusTimerActions = {
  pause: (dateKey: string, blockId: string) => set(pauseFocusTimer(state, dateKey, blockId, Date.now())),
  resume: () => {
    if (state) set(resumeFocusTimer(state, Date.now()));
  },
  /** Plan bitirildiğinde ya da çıkışta sayaç durumu silinir. */
  clear: () => set(null),
  /** "Geri al" ile önceki sayaç durumunu geri yazar. */
  restore: (previous: FocusTimerState | null) => set(previous),
};

export function useFocusTimer(): FocusTimerState | null {
  useEffect(() => {
    void ensureLoaded();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state
  );
}

/** Yalnızca testler için. */
export function resetFocusTimerForTests() {
  state = null;
  loaded = null;
  listeners.forEach(listener => listener());
}

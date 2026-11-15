import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import {
  normalizeFocusTimer,
  pauseFocusTimer,
  resumeFocusTimer,
  startFocusBreak,
  startFocusSession,
  type CustomFocusDurations,
  type FocusMode,
  type FocusTimerState,
} from "@personalhub/shared";
import { scheduleFocusStageNotifications, type FocusStageNotification } from "@/features/notifications";

/**
 * Süren planın odak sayacı (duraklat / devam et). Yalnızca bu cihazda tutulur, sunucuya gönderilmez;
 * uygulama kapanıp açılsa da duraklatma korunur. Aynı anda tek plan için tutulur.
 */

const storageKey = "personalhub.mobile.focusTimer";

let state: FocusTimerState | null = null;
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();
let notificationQueue: Promise<void> = Promise.resolve();

function focusStageNotifications(next: FocusTimerState | null): FocusStageNotification[] {
  const session = next?.session;
  if (!next || !session || next.pausedAt !== null) return [];
  const notifications: FocusStageNotification[] = [];
  if (session.phase === "break") {
    if (session.durationSeconds !== null) {
      notifications.push({
        id: "focus:break",
        title: "Mola tamamlandı",
        body: "Hazır olduğunda odağa devam edebilirsin.",
        date: new Date(session.startedAt + session.durationSeconds * 1000 + next.pausedMs),
      });
    }
    return notifications;
  }
  if (session.durationSeconds !== null) {
    notifications.push({
      id: "focus:stage",
      title: "Odak tamamlandı",
      body: "Mola zamanı.",
      date: new Date(session.startedAt + session.durationSeconds * 1000 + next.pausedMs),
    });
    if (session.breakDurationSeconds > 0) {
      notifications.push({
        id: "focus:break",
        title: "Mola tamamlandı",
        body: "Hazır olduğunda odağa devam edebilirsin.",
        date: new Date(
          session.startedAt + (session.durationSeconds + session.breakDurationSeconds) * 1000 + next.pausedMs
        ),
      });
    }
  }
  return notifications;
}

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
  const notifications = focusStageNotifications(next);
  notificationQueue = notificationQueue
    .catch(() => undefined)
    .then(() => scheduleFocusStageNotifications(notifications))
    .catch(() => {
      // Bildirim kurulamazsa cihaz içi sayaç çalışmayı sürdürür.
    });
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
  startSession: (
    dateKey: string,
    blockId: string,
    mode: FocusMode,
    focusedSeconds = 0,
    custom?: Partial<CustomFocusDurations>
  ) => set(startFocusSession(dateKey, blockId, mode, Date.now(), focusedSeconds, custom)),
  startBreak: (userSelectedBreakSeconds?: number) => {
    if (!state) return;
    const next = startFocusBreak(state, Date.now(), userSelectedBreakSeconds);
    if (next) set(next);
  },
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

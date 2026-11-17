import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_PRAYER_TEST_SCHEDULE,
  normalizePrayerTestSchedule,
  type PrayerTestScheduleSettings,
} from "@personalhub/shared";

const STORAGE_KEY = "personalhub.mobile.islam.prayerTestSchedule.v1";

let scheduleState: PrayerTestScheduleSettings = DEFAULT_PRAYER_TEST_SCHEDULE;
let loaded = false;
let loadPromise: Promise<void> | null = null;
let writeVersion = 0;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PrayerTestScheduleSettings {
  return scheduleState;
}

export function ensurePrayerScheduleLoaded(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (loadPromise) return loadPromise;

  const startVersion = writeVersion;
  loadPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw && writeVersion === startVersion) {
        scheduleState = normalizePrayerTestSchedule(JSON.parse(raw));
        notify();
      }
    } catch {
      // Depo okunamazsa veya bozuksa varsayılan test vakitleriyle devam edilir.
    } finally {
      loaded = true;
      loadPromise = null;
    }
  })();

  return loadPromise;
}

async function persistSchedule(next: PrayerTestScheduleSettings): Promise<void> {
  const normalized = normalizePrayerTestSchedule(next);
  writeVersion += 1;
  loaded = true;
  scheduleState = normalized;
  notify();
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Yazma başarısız olsa da oturum içi test değerleri bellekten korunur.
  }
}

export const prayerScheduleActions = {
  save: (next: PrayerTestScheduleSettings): Promise<void> => persistSchedule(next),
  setShowInFlow: (showInFlow: boolean): Promise<void> => persistSchedule({ ...scheduleState, showInFlow }),
  reset: (): Promise<void> => persistSchedule(DEFAULT_PRAYER_TEST_SCHEDULE),
};

/** Çıkışta hesaba özel test namaz takvimi tercihlerini bellekten ve cihazdan temizler (MSEC-05). */
export async function clearPrayerSchedulePreferences(): Promise<void> {
  writeVersion += 1;
  loaded = false;
  loadPromise = null;
  scheduleState = DEFAULT_PRAYER_TEST_SCHEDULE;
  notify();
  await AsyncStorage.removeItem(STORAGE_KEY);
}

/** Test amaçlı 5 vakit namaz saatlerini, sürelerini ve akış görünürlüğünü reaktif olarak döndürür. */
export function usePrayerTestSchedule(): PrayerTestScheduleSettings {
  useEffect(() => {
    void ensurePrayerScheduleLoaded();
  }, []);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

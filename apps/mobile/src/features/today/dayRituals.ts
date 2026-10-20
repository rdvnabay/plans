import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { formatClock, type DayFeed, type DayFeedPlanItem } from "@personalhub/shared";

/** Günü kapat'ta tek dokunuşla seçilen ruh hali; yargılayıcı olmayan sözcükler (06 kuralları). */
export const MOODS = [
  { value: 1, label: "Zor" },
  { value: 2, label: "Yorgun" },
  { value: 3, label: "Normal" },
  { value: 4, label: "İyi" },
  { value: 5, label: "Harika" },
] as const;

export function moodLabel(mood: number | undefined): string | undefined {
  return MOODS.find(item => item.value === mood)?.label;
}

/** Kapanmamış (bekleyen, kısmi ya da saati geçmiş) tekil planlar; tekrarlayan örnekler kendi günlerinde zaten gelir. */
export function unfinishedPlans(feed: DayFeed): DayFeedPlanItem[] {
  return [...feed.timeline, ...feed.anytime].filter(
    (item): item is DayFeedPlanItem =>
      item.kind === "plan" &&
      (item.status === "pending" || item.status === "partial" || item.status === "missed") &&
      !item.block.recurringId
  );
}

/** ISO anını yerel "SS:DD" olarak gösterir. */
export function clockOfIso(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? undefined : formatClock(date.getHours() * 60 + date.getMinutes());
}

/** Şimdiki saat, 5 dakikaya yuvarlanmış (gün içi dakika; gece yarısı sonrası saatler mantıksal günün devamıdır). */
export function roundedNow(): number {
  const now = new Date();
  return Math.min(Math.round((now.getHours() * 60 + now.getMinutes()) / 5) * 5, 24 * 60 - 5);
}

const skipStorageKey = "personalhub.mobile.day-start-skipped.v1";

/** "Güne başla" kartı o gün için atlandı mı (cihazda, yalnızca son atlanan gün tutulur). */
export function useDayStartSkip(dateKey: string): [boolean, () => void] {
  const [skippedKey, setSkippedKey] = useState<string | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(skipStorageKey)
      .then(setSkippedKey)
      .catch(() => undefined);
  }, []);
  const skip = useCallback(() => {
    setSkippedKey(dateKey);
    void AsyncStorage.setItem(skipStorageKey, dateKey).catch(() => undefined);
  }, [dateKey]);
  return [skippedKey === dateKey, skip];
}

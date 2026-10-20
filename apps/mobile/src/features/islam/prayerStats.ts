import type { PrayerTrackingDayDto } from "@personalhub/api-client";
import { addDaysToKey, fromDateKey } from "@personalhub/shared";
import { countDone, fardKeys, prayerKeys } from "@/features/islam/api";

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const WEEKDAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function weekStartOf(dateKey: string): string {
  return addDaysToKey(dateKey, -((fromDateKey(dateKey).getDay() + 6) % 7));
}

/** "Bu hafta", "Geçen hafta" ya da "6–12 Eki". */
export function weekTitle(weekStart: string, todayKey: string): string {
  const thisWeek = weekStartOf(todayKey);
  if (weekStart === thisWeek) return "Bu hafta";
  if (weekStart === addDaysToKey(thisWeek, -7)) return "Geçen hafta";
  const start = fromDateKey(weekStart);
  const end = fromDateKey(addDaysToKey(weekStart, 6));
  const month = (date: Date) => date.toLocaleDateString("tr-TR", { month: "short" });
  return start.getMonth() === end.getMonth()
    ? `${start.getDate()}–${end.getDate()} ${month(end)}`
    : `${start.getDate()} ${month(start)} – ${end.getDate()} ${month(end)}`;
}

export type PrayerWeekDay = {
  key: string;
  label: string;
  name: string;
  fard: number;
  total: number;
  isFuture: boolean;
};

/** Haftanın 7 günü: kılınan farz (0–5) ve tüm işaretler. */
export function prayerWeek(
  weekStart: string,
  days: readonly PrayerTrackingDayDto[],
  todayKey: string
): PrayerWeekDay[] {
  const byDate = new Map(days.map(day => [day.date.slice(0, 10), day]));
  return WEEKDAYS.map((label, index) => {
    const key = addDaysToKey(weekStart, index);
    const day = byDate.get(key);
    return {
      key,
      label,
      name: WEEKDAY_NAMES[index]!,
      fard: countDone(day, fardKeys),
      total: countDone(day, prayerKeys),
      isFuture: key > todayKey,
    };
  });
}

/** Haftanın özeti: kılınan farz / bugüne kadar kılınabilecek farz, beş vakti tam günler. */
export function prayerWeekSummary(week: readonly PrayerWeekDay[]) {
  const past = week.filter(day => !day.isFuture);
  return {
    fard: past.reduce((sum, day) => sum + day.fard, 0),
    possible: past.length * fardKeys.length,
    fullDays: past.filter(day => day.fard === fardKeys.length).length,
  };
}

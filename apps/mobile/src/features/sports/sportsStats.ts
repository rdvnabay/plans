import type { DailyActivityDto, SportSessionDto } from "@personalhub/api-client";
import { addDaysToKey, fromDateKey } from "@personalhub/shared";
import { dayKeyOf } from "@/features/modules/shared";

/** DSÖ'nün yetişkinler için önerdiği haftalık orta yoğunluklu hareket süresi; kullanıcı değiştirmediyse hedef budur. */
export const DEFAULT_WEEKLY_MINUTES = 150;

/** Mesafesi anlamlı branşlar (mesafe alanı yalnız bunlarda gösterilir). */
export const DISTANCE_BRANCHES: ReadonlySet<string> = new Set(["Yürüyüş", "Koşu", "Bisiklet", "Yüzme"]);

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export type WeekDay = { key: string; label: string; minutes: number; isToday: boolean; isFuture: boolean };

/** Bu takvim haftası (Pazartesi–Pazar); API'nin "bu hafta" toplamıyla aynı sınırlar. */
export function currentWeek(heatmap: readonly DailyActivityDto[], todayKey: string): WeekDay[] {
  const monday = addDaysToKey(todayKey, -((fromDateKey(todayKey).getDay() + 6) % 7));
  const minutesByDay = new Map(heatmap.map(day => [day.date.slice(0, 10), day.totalMinutes]));
  return WEEKDAYS.map((label, index) => {
    const key = addDaysToKey(monday, index);
    return { key, label, minutes: minutesByDay.get(key) ?? 0, isToday: key === todayKey, isFuture: key > todayKey };
  });
}

/** Koşu/yürüyüş için tempo ("5:30 /km"), bisiklet için hız ("24,5 km/sa"); hesaplanamıyorsa `null`. */
export function paceLabel(branch: string, minutes: number, distanceKm: number | null | undefined): string | null {
  if (!distanceKm || distanceKm <= 0 || minutes <= 0) return null;
  if (branch === "Bisiklet") {
    return `${(distanceKm / (minutes / 60)).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km/sa`;
  }
  if (branch === "Koşu" || branch === "Yürüyüş") {
    const secondsPerKm = Math.round((minutes * 60) / distanceKm);
    return `${Math.floor(secondsPerKm / 60)}:${String(secondsPerKm % 60).padStart(2, "0")} /km`;
  }
  return null;
}

export function formatKm(distanceKm: number): string {
  return `${distanceKm.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`;
}

export type QuickTemplate = { branch: string; durationMinutes: number; distanceKm: number | null };

export type BranchDayTotal = {
  branch: string;
  count: number;
  minutes: number;
  /** Mesafe girilmiş kayıtların toplamı (km); hiç yoksa 0. */
  distanceKm: number;
  /** Tekrar için şablon: o branşın o günkü en son kaydı. */
  last: QuickTemplate;
  /** O günkü en son kaydın kendisi; "Süre ekle" bu kaydı günceller. */
  lastSession: SportSessionDto;
};

/**
 * Bir gündeki antrenmanları branş başına toplar (en son yapılan branş başta).
 * Ana ekrandaki "bugün yaptıkların" ve tekrar kaydındaki önceki toplam bunu kullanır.
 */
export function dayTotalsByBranch(sessions: readonly SportSessionDto[], dateKey: string): BranchDayTotal[] {
  const totals = new Map<string, BranchDayTotal & { latest: string }>();
  for (const session of sessions) {
    if (dayKeyOf(session.sessionDate) !== dateKey) continue;
    const current = totals.get(session.branch);
    const isLatest = !current || session.sessionDate > current.latest;
    totals.set(session.branch, {
      branch: session.branch,
      count: (current?.count ?? 0) + 1,
      minutes: (current?.minutes ?? 0) + session.durationMinutes,
      distanceKm: Math.round(((current?.distanceKm ?? 0) + (session.distanceKm ?? 0)) * 100) / 100,
      last: isLatest
        ? { branch: session.branch, durationMinutes: session.durationMinutes, distanceKm: session.distanceKm }
        : current!.last,
      lastSession: isLatest ? session : current!.lastSession,
      latest: isLatest ? session.sessionDate : current!.latest,
    });
  }
  return [...totals.values()]
    .sort((a, b) => b.latest.localeCompare(a.latest))
    .map(({ latest: _latest, ...item }) => item);
}

/** Tarihin içinde bulunduğu haftanın Pazartesi'si. */
export function weekStartOf(dateKey: string): string {
  return addDaysToKey(dateKey, -((fromDateKey(dateKey).getDay() + 6) % 7));
}

export type SportsWeekDay = {
  key: string;
  label: string;
  minutes: number;
  sessions: SportSessionDto[];
  isFuture: boolean;
};

/** Pazartesi'den başlayan bir haftanın 7 günü ve o günlerin antrenmanları. */
export function sportsWeek(weekStart: string, sessions: readonly SportSessionDto[], todayKey: string): SportsWeekDay[] {
  return WEEKDAYS.map((label, index) => {
    const key = addDaysToKey(weekStart, index);
    const daySessions = sessions
      .filter(session => dayKeyOf(session.sessionDate) === key)
      .sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
    return {
      key,
      label,
      minutes: daySessions.reduce((sum, item) => sum + item.durationMinutes, 0),
      sessions: daySessions,
      isFuture: key > todayKey,
    };
  });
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

// ─── Haftalık program ─────────────────────────────────────────

/** Bir branşın haftanın hangi günlerinde yapılacağı. `weekdays`: 0 = Pazartesi … 6 = Pazar. */
export type SportPlan = { id: string; branch: string; weekdays: number[]; minutes: number | null };

export const WEEKDAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"] as const;
export const WEEKDAY_SHORT: readonly string[] = WEEKDAYS;

/** Tarihin hafta içi sırası (0 = Pazartesi). */
export function weekdayIndex(dateKey: string): number {
  return (fromDateKey(dateKey).getDay() + 6) % 7;
}

export type PlannedStatus = "done" | "missed" | "today" | "upcoming";

export type PlannedItem = { plan: SportPlan; status: PlannedStatus; session: SportSessionDto | null };

/**
 * O gün planlı antrenmanlar ve durumu: aynı branşta kayıt varsa "yapıldı"; yoksa geçmiş gün "yapılmadı",
 * bugün "bugün", gelecek gün "planlı".
 */
export function plannedForDay(
  dateKey: string,
  plans: readonly SportPlan[],
  sessions: readonly SportSessionDto[],
  todayKey: string
): PlannedItem[] {
  const weekday = weekdayIndex(dateKey);
  return plans
    .filter(plan => plan.weekdays.includes(weekday))
    .map(plan => {
      const session =
        sessions.find(item => item.branch === plan.branch && dayKeyOf(item.sessionDate) === dateKey) ?? null;
      const status: PlannedStatus = session
        ? "done"
        : dateKey < todayKey
          ? "missed"
          : dateKey === todayKey
            ? "today"
            : "upcoming";
      return { plan, status, session };
    });
}

/** Haftanın programa uyumu: bugüne kadar planlanan (`due`), yapılan (`done`) ve haftanın tamamındaki planlı (`total`). */
export function planAdherence(
  weekStart: string,
  plans: readonly SportPlan[],
  sessions: readonly SportSessionDto[],
  todayKey: string
) {
  let due = 0;
  let done = 0;
  let total = 0;
  for (let index = 0; index < 7; index += 1) {
    const key = addDaysToKey(weekStart, index);
    for (const item of plannedForDay(key, plans, sessions, todayKey)) {
      total += 1;
      if (key <= todayKey) due += 1;
      if (item.status === "done") done += 1;
    }
  }
  return { due, done, total };
}

/** "Pzt · Çar · Cum"; tüm günlerde "Her gün", hafta içi/sonu için kısa adlar. */
export function describeWeekdays(weekdays: readonly number[]): string {
  const sorted = [...new Set(weekdays)].sort((a, b) => a - b);
  if (sorted.length === 7) return "Her gün";
  if (sorted.join() === "0,1,2,3,4") return "Hafta içi";
  if (sorted.join() === "5,6") return "Hafta sonu";
  return sorted.map(index => WEEKDAYS[index]).join(" · ");
}

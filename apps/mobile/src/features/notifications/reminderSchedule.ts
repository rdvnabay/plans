import {
  formatTarget,
  fromDateKey,
  instantOnLogicalDay,
  isTimed,
  parseClock,
  type DayPlanData,
} from "@personalhub/shared";
import type { NotificationPreferences } from "@/features/notifications/notificationPreferences";

export type PlanReminder = {
  /** Plan örneğine bağlı sabit kimlik; aynı plan iki kez kurulmaz. */
  id: string;
  date: Date;
  title: string;
  body: string;
  channelId?: "reminders" | "habits";
  url?: string;
};

/** Gün içindeki dakika sessiz saat aralığında mı? Aralık gece yarısını aşabilir (23:00–07:00). */
export function isQuietMinute(minute: number, quiet: NotificationPreferences["quiet"]): boolean {
  if (!quiet.enabled || quiet.start === quiet.end) return false;
  return quiet.start < quiet.end
    ? minute >= quiet.start && minute < quiet.end
    : minute >= quiet.start || minute < quiet.end;
}

/**
 * Önümüzdeki günlerin saatli ve tamamlanmamış planları için hatırlatmalar: başlangıçtan `planLead` dakika önce.
 * O an geçtiyse ama plan henüz başlamadıysa başlangıç anında hatırlatılır. Başlamış, sessiz saate düşen ve gün
 * içinde (saatsiz) planlar atlanır.
 */
export function buildPlanReminders(
  days: readonly { dateKey: string; plan: DayPlanData }[],
  preferences: NotificationPreferences,
  now: Date
): PlanReminder[] {
  const reminders: PlanReminder[] = [];
  for (const { dateKey, plan } of days) {
    for (const block of plan.activities) {
      const start = parseClock(block.start);
      if (start === null || !isTimed(block) || block.done) continue;
      const startsAt = instantOnLogicalDay(dateKey, start);
      if (startsAt <= now) continue;
      const early = new Date(startsAt.getTime() - preferences.planLead * 60_000);
      const date = early > now ? early : startsAt;
      const lead = Math.round((startsAt.getTime() - date.getTime()) / 60_000);
      if (isQuietMinute(date.getHours() * 60 + date.getMinutes(), preferences.quiet)) continue;

      const target = block.target ? ` · ${formatTarget(block.target)}` : "";
      reminders.push({
        id: `plan:${dateKey}:${block.id}`,
        date,
        title: `${block.title}${target}`,
        body:
          lead === 0
            ? `Başlama zamanı (${block.start}).`
            : `${lead} dk sonra başlıyor (${block.start}). Hazır olunca başla.`,
      });
    }
  }
  return reminders.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Akşam hatırlatmasını, bütçenin her takvim günü için diğer hatırlatmalarla birlikte sayabilmesi için üretir. */
export function buildEveningReminders(dateKeys: readonly string[], minute: number | null, now: Date): PlanReminder[] {
  if (minute === null) return [];
  return dateKeys.flatMap(dateKey => {
    const date = fromDateKey(dateKey);
    date.setHours(Math.floor(minute / 60), minute % 60, 0, 0);
    if (date.getTime() <= now.getTime()) return [];
    return [
      {
        id: `daily:evening:${dateKey}`,
        date,
        title: "Bugün neler yaptın?",
        body: "Kayıtlarını girmek bir dakika sürer. Bugünü kapatmadan bakmak ister misin?",
        channelId: "habits",
      },
    ];
  });
}

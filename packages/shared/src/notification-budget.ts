import { toDateKey } from "./day-plan";

type DatedReminder = { date: Date };

function calendarDayOrdinal(date: Date): number {
  const dateKey = toDateKey(date);
  const year = Number(dateKey.slice(0, 4));
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/** Keep the earliest reminders up to a daily budget, using the device's local calendar day. */
export function limitRemindersPerCalendarDay<T extends DatedReminder>(reminders: readonly T[], limit: number): T[] {
  if (!Number.isInteger(limit) || limit < 1) return [];

  const counts = new Map<string, number>();
  return [...reminders]
    .filter(reminder => Number.isFinite(reminder.date.getTime()))
    .sort((left, right) => left.date.getTime() - right.date.getTime())
    .filter(reminder => {
      const day = toDateKey(reminder.date);
      const count = counts.get(day) ?? 0;
      if (count >= limit) return false;
      counts.set(day, count + 1);
      return true;
    });
}

/** After several unanswered days, allow one reminder every `repeatEveryDays` calendar days. */
export function applyUnansweredReminderCadence<T extends DatedReminder>(
  reminders: readonly T[],
  anchor: Date,
  unansweredDays = 3,
  repeatEveryDays = 3
): T[] {
  if (!Number.isFinite(anchor.getTime()) || unansweredDays < 1 || repeatEveryDays < 1) return [...reminders];

  const anchorDay = calendarDayOrdinal(anchor);
  return reminders.filter(reminder => {
    if (!Number.isFinite(reminder.date.getTime())) return false;
    const daysSinceAnchor = calendarDayOrdinal(reminder.date) - anchorDay;
    return daysSinceAnchor < unansweredDays || (daysSinceAnchor >= 0 && daysSinceAnchor % repeatEveryDays === 0);
  });
}

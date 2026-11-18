import { formatClock, normalizeWeekdays, parseClock, type PlanBlock, type Weekday } from "@personalhub/shared";

export type ProgramScheduleInput = {
  weekdays: Weekday[];
  isTimed: boolean;
  startMinutes: number;
};

export const MINUTES_PER_DAY = 24 * 60;
export const DEFAULT_START_MINUTES = 9 * 60;

export const WEEKDAY_ITEMS: readonly { day: Weekday; short: string; full: string }[] = [
  { day: 1, short: "Pzt", full: "Pazartesi" },
  { day: 2, short: "Sal", full: "Salı" },
  { day: 3, short: "Çar", full: "Çarşamba" },
  { day: 4, short: "Per", full: "Perşembe" },
  { day: 5, short: "Cum", full: "Cuma" },
  { day: 6, short: "Cmt", full: "Cumartesi" },
  { day: 7, short: "Paz", full: "Pazar" },
];

export const TIME_PRESETS: readonly { label: string; minutes: number }[] = [
  { label: "07:00", minutes: 7 * 60 },
  { label: "09:00", minutes: 9 * 60 },
  { label: "18:00", minutes: 18 * 60 },
  { label: "21:00", minutes: 21 * 60 },
];

export function clampProgramStartMinutes(minutes: number, durationMinutes: number): number {
  const safeDuration = Math.max(5, Math.min(durationMinutes, 180));
  return Math.max(0, Math.min(MINUTES_PER_DAY - safeDuration - 1, Math.round(minutes)));
}

export function buildProgramScheduleState(
  defaultWeekdays: readonly Weekday[],
  existingRule?: { weekdays: readonly Weekday[]; block: { start?: string } }
): ProgramScheduleInput {
  if (existingRule) {
    const parsedStart = parseClock(existingRule.block.start);
    return {
      weekdays: normalizeWeekdays(existingRule.weekdays),
      isTimed: parsedStart !== null,
      startMinutes: parsedStart ?? DEFAULT_START_MINUTES,
    };
  }
  return {
    weekdays: normalizeWeekdays(defaultWeekdays),
    isTimed: false,
    startMinutes: DEFAULT_START_MINUTES,
  };
}

export function applyScheduleToProgramDraft(
  baseDraft: Omit<PlanBlock, "id">,
  schedule: ProgramScheduleInput,
  durationMinutes: number
): Omit<PlanBlock, "id"> {
  const { start: _start, end: _end, ...cleanDraft } = baseDraft;
  if (!schedule.isTimed) return cleanDraft;
  const start = clampProgramStartMinutes(schedule.startMinutes, durationMinutes);
  const end = Math.min(MINUTES_PER_DAY - 1, start + Math.max(5, durationMinutes));
  return {
    ...cleanDraft,
    start: formatClock(start),
    end: formatClock(end),
  };
}

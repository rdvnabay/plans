import type { UpdateCourseSettingsPayload } from "@personalhub/api-client";
import { formatClock, parseClock, type CourseSettingsData } from "@personalhub/shared";

/** Sunucu doğrulamasıyla aynı sınırlar (`UpdateCourseSettingsCommandValidator`). */
export const BELL_LIMITS = {
  lessonMin: 15,
  lessonMax: 120,
  breakMin: 0,
  breakMax: 60,
  lunchMin: 15,
  lunchMax: 120,
  periodsMin: 1,
  periodsMax: 14,
} as const;

const LAST_MINUTE_OF_DAY = 23 * 60 + 59;

export interface BellPreset {
  key: string;
  label: string;
  settings: CourseSettingsData;
}

export const BELL_PRESETS: readonly BellPreset[] = [
  {
    key: "primary",
    label: "İlkokul",
    settings: {
      educationLevel: "k12",
      dayStartTime: "08:30",
      lessonDurationMinutes: 40,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 40,
      lunchAfterPeriod: 0,
      totalPeriods: 6,
    },
  },
  {
    key: "middle",
    label: "Ortaokul",
    settings: {
      educationLevel: "k12",
      dayStartTime: "08:30",
      lessonDurationMinutes: 40,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 40,
      lunchAfterPeriod: 4,
      totalPeriods: 7,
    },
  },
  {
    key: "high",
    label: "Lise",
    settings: {
      educationLevel: "k12",
      dayStartTime: "08:20",
      lessonDurationMinutes: 40,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 45,
      lunchAfterPeriod: 5,
      totalPeriods: 8,
    },
  },
  {
    key: "university",
    label: "Üniversite",
    settings: {
      educationLevel: "university",
      dayStartTime: "09:00",
      lessonDurationMinutes: 50,
      breakDurationMinutes: 10,
      lunchDurationMinutes: 60,
      lunchAfterPeriod: 4,
      totalPeriods: 8,
    },
  },
];

export const WEEK_DAYS: readonly { dayOfWeek: number; short: string; full: string }[] = [
  { dayOfWeek: 0, short: "Pzt", full: "Pazartesi" },
  { dayOfWeek: 1, short: "Sal", full: "Salı" },
  { dayOfWeek: 2, short: "Çar", full: "Çarşamba" },
  { dayOfWeek: 3, short: "Per", full: "Perşembe" },
  { dayOfWeek: 4, short: "Cum", full: "Cuma" },
  { dayOfWeek: 5, short: "Cmt", full: "Cumartesi" },
  { dayOfWeek: 6, short: "Paz", full: "Pazar" },
];

const WEEKEND_DAYS: readonly number[] = [5, 6];

export function isWeekendDay(dayOfWeek: number): boolean {
  return WEEKEND_DAYS.includes(dayOfWeek);
}

export function dayFullName(dayOfWeek: number): string {
  return WEEK_DAYS.find(day => day.dayOfWeek === dayOfWeek)?.full ?? "";
}

/** Hafta içi her zaman; Cumartesi ve Pazar yalnız ders atanmışsa (veya kullanıcı açtıysa) görünür. */
export function getVisibleWeekDays(slots: readonly { dayOfWeek: number }[], revealWeekend: boolean): typeof WEEK_DAYS {
  const daysWithLessons = new Set(slots.map(slot => slot.dayOfWeek));
  return WEEK_DAYS.filter(day => !isWeekendDay(day.dayOfWeek) || revealWeekend || daysWithLessons.has(day.dayOfWeek));
}

export function hasLunchBreak(settings: CourseSettingsData): boolean {
  return (
    settings.lunchAfterPeriod > 0 &&
    settings.lunchAfterPeriod < settings.totalPeriods &&
    settings.lunchDurationMinutes > 0
  );
}

/** Son dersin bittiği dakika; 23:59 sınırı uygulanmadan hesaplanır (taşmayı yakalamak için). */
export function computeDayEndMinutes(settings: CourseSettingsData): number | null {
  const start = parseClock(settings.dayStartTime);
  if (start === null) return null;
  const gaps = Math.max(0, settings.totalPeriods - 1);
  const lunchGaps = hasLunchBreak(settings) ? 1 : 0;
  return (
    start +
    settings.totalPeriods * settings.lessonDurationMinutes +
    (gaps - lunchGaps) * settings.breakDurationMinutes +
    lunchGaps * settings.lunchDurationMinutes
  );
}

export function exceedsDay(settings: CourseSettingsData): boolean {
  const end = computeDayEndMinutes(settings);
  return end === null || end > LAST_MINUTE_OF_DAY;
}

export function isSameBellSettings(a: CourseSettingsData, b: CourseSettingsData): boolean {
  return (
    a.dayStartTime === b.dayStartTime &&
    a.lessonDurationMinutes === b.lessonDurationMinutes &&
    a.breakDurationMinutes === b.breakDurationMinutes &&
    a.totalPeriods === b.totalPeriods &&
    hasLunchBreak(a) === hasLunchBreak(b) &&
    (!hasLunchBreak(a) ||
      (a.lunchAfterPeriod === b.lunchAfterPeriod && a.lunchDurationMinutes === b.lunchDurationMinutes))
  );
}

export function findMatchingPreset(settings: CourseSettingsData): BellPreset | undefined {
  return BELL_PRESETS.find(preset => isSameBellSettings(preset.settings, settings));
}

export function formatBellSummary(settings: CourseSettingsData): {
  range: string;
  detail: string;
  lunch: string;
} {
  const end = computeDayEndMinutes(settings);
  const range =
    end === null
      ? settings.dayStartTime
      : `${settings.dayStartTime} – ${formatClock(Math.min(end, LAST_MINUTE_OF_DAY))}`;
  const breakText = settings.breakDurationMinutes > 0 ? `${settings.breakDurationMinutes} dk teneffüs` : "teneffüs yok";
  return {
    range,
    detail: `${settings.totalPeriods} ders · ${settings.lessonDurationMinutes} dk ders · ${breakText}`,
    lunch: hasLunchBreak(settings)
      ? `Öğle arası ${settings.lunchAfterPeriod}. dersten sonra · ${settings.lunchDurationMinutes} dk`
      : "Öğle arası yok",
  };
}

export function toCourseSettingsPayload(settings: CourseSettingsData): UpdateCourseSettingsPayload {
  return {
    educationLevel: settings.educationLevel,
    dayStartTime: settings.dayStartTime,
    lessonDurationMinutes: settings.lessonDurationMinutes,
    breakDurationMinutes: settings.breakDurationMinutes,
    lunchDurationMinutes: settings.lunchDurationMinutes,
    lunchAfterPeriod: hasLunchBreak(settings) ? settings.lunchAfterPeriod : 0,
    totalPeriods: settings.totalPeriods,
  };
}

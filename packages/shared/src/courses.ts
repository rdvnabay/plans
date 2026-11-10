import { formatClock, fromDateKey, parseClock, type PlanBlock } from "./day-plan";
import type { FocusPhase } from "./focus-timer";

export type CourseEducationLevel = "k12" | "university" | "custom";

export interface CourseSettingsData {
  educationLevel: CourseEducationLevel;
  dayStartTime: string;
  lessonDurationMinutes: number;
  breakDurationMinutes: number;
  lunchDurationMinutes: number;
  lunchAfterPeriod: number;
  totalPeriods: number;
}

export interface CourseItem {
  id: string;
  name: string;
  teacher: string | null;
  room: string | null;
  color: string;
}

export interface CourseSlotAssignment {
  id: string;
  courseId: string;
  courseName: string;
  teacher: string | null;
  room: string | null;
  color: string;
  dayOfWeek: number;
  periodIndex: number;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  isLunchBreakAfter: boolean;
}

export interface CoursePeriodSlot {
  periodIndex: number;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  isLunchBreakAfter: boolean;
  breakStartTime: string;
  breakEndTime: string;
  assignment: CourseSlotAssignment | null;
}

export interface TodayCourseBreakMeta {
  periodIndex: number;
  teacher: string | null;
  room: string | null;
  breakDurationMinutes: number;
  isLunchBreakAfter: boolean;
  breakStartTime: string;
  breakEndTime: string;
}

export interface CourseFocusCyclePreset {
  id: string;
  label: string;
  subtitle: string;
  focusMinutes: number;
  breakMinutes: number;
  cyclesTarget: number;
}

export interface CourseFocusTimerState {
  focusMinutes: number;
  breakMinutes: number;
  cyclesTarget: number;
  phase: FocusPhase;
  currentCycle: number;
  startedAtMs: number;
  pausedAtMs: number | null;
  pausedTotalMs: number;
}

export interface CourseFocusTimerView {
  phase: FocusPhase;
  currentCycle: number;
  totalSeconds: number;
  remainingSeconds: number;
  progressPercent: number;
  paused: boolean;
}

export const DEFAULT_COURSE_SETTINGS: CourseSettingsData = {
  educationLevel: "k12",
  dayStartTime: "08:30",
  lessonDurationMinutes: 40,
  breakDurationMinutes: 10,
  lunchDurationMinutes: 45,
  lunchAfterPeriod: 4,
  totalPeriods: 7,
};

export const COURSE_FOCUS_PRESETS: readonly CourseFocusCyclePreset[] = [
  {
    id: "school_40_10",
    label: "Okul Zili (40 / 10)",
    subtitle: "40 dk ders · 10 dk teneffüs",
    focusMinutes: 40,
    breakMinutes: 10,
    cyclesTarget: 4,
  },
  {
    id: "pomodoro_25_5",
    label: "Klasik Pomodoro (25 / 5)",
    subtitle: "25 dk odak · 5 dk dinlenme",
    focusMinutes: 25,
    breakMinutes: 5,
    cyclesTarget: 4,
  },
  {
    id: "deep_50_10",
    label: "Derin Oturum (50 / 10)",
    subtitle: "50 dk sınav/okuma · 10 dk ara",
    focusMinutes: 50,
    breakMinutes: 10,
    cyclesTarget: 3,
  },
];

/** Pazartesi = 0 ... Pazar = 6 (YYYY-AA-GG mantıksal gün anahtarından hesaplanır). */
export function toCourseDayOfWeekFromDateKey(dateKey: string): number {
  const date = fromDateKey(dateKey);
  return (date.getDay() + 6) % 7;
}

export function addMinutesToClock(clock: string, minutesToAdd: number): string {
  const baseMinutes = parseClock(clock) ?? 8 * 60 + 30;
  const clamped = Math.max(0, Math.min(23 * 60 + 59, baseMinutes + minutesToAdd));
  return formatClock(clamped);
}

export function generateCoursePeriodSlots(
  settings: CourseSettingsData,
  dayOfWeek: number,
  slots: readonly CourseSlotAssignment[]
): CoursePeriodSlot[] {
  const byPeriod = new Map<number, CourseSlotAssignment>();
  for (const slot of slots) {
    if (slot.dayOfWeek === dayOfWeek) {
      byPeriod.set(slot.periodIndex, slot);
    }
  }

  const result: CoursePeriodSlot[] = [];
  let currentStart = settings.dayStartTime;

  for (let periodIndex = 1; periodIndex <= settings.totalPeriods; periodIndex++) {
    const endTime = addMinutesToClock(currentStart, settings.lessonDurationMinutes);
    const isLast = periodIndex === settings.totalPeriods;
    const isLunchBreakAfter =
      !isLast &&
      settings.lunchAfterPeriod > 0 &&
      periodIndex === settings.lunchAfterPeriod &&
      settings.lunchDurationMinutes > 0;
    const breakDurationMinutes = isLast
      ? 0
      : isLunchBreakAfter
        ? settings.lunchDurationMinutes
        : settings.breakDurationMinutes;
    const breakStartTime = endTime;
    const breakEndTime = addMinutesToClock(endTime, breakDurationMinutes);

    result.push({
      periodIndex,
      startTime: currentStart,
      endTime,
      breakDurationMinutes,
      isLunchBreakAfter,
      breakStartTime,
      breakEndTime,
      assignment: byPeriod.get(periodIndex) ?? null,
    });

    currentStart = breakEndTime;
  }

  return result;
}

export function buildTodayCourseBlocks(
  overview: { settings?: CourseSettingsData; slots: readonly CourseSlotAssignment[] } | undefined,
  dateKey: string,
  nowMinutes: number
): {
  blocks: PlanBlock[];
  courseMetaByBlockId: ReadonlyMap<string, TodayCourseBreakMeta>;
} {
  const courseMetaByBlockId = new Map<string, TodayCourseBreakMeta>();
  if (!overview) {
    return { blocks: [], courseMetaByBlockId };
  }

  const dayOfWeek = toCourseDayOfWeekFromDateKey(dateKey);
  const settings = overview.settings ?? DEFAULT_COURSE_SETTINGS;
  const periodSlots = generateCoursePeriodSlots(settings, dayOfWeek, overview.slots);

  const blocks: PlanBlock[] = [];
  for (const slot of periodSlots) {
    if (!slot.assignment) continue;
    const blockId = `course-slot-${slot.assignment.id}`;
    const endMinutes = parseClock(slot.endTime);
    const isPast = endMinutes !== null && nowMinutes >= endMinutes;
    const detailParts = [`${slot.periodIndex}. Ders`];
    if (slot.assignment.room) detailParts.push(slot.assignment.room);
    if (slot.assignment.teacher) detailParts.push(slot.assignment.teacher);

    blocks.push({
      id: blockId,
      title: `${slot.assignment.courseName}${slot.assignment.room ? ` · ${slot.assignment.room}` : ""}`,
      category: detailParts.join(" · "),
      start: slot.startTime,
      end: slot.endTime,
      done: isPast,
    });

    courseMetaByBlockId.set(blockId, {
      periodIndex: slot.periodIndex,
      teacher: slot.assignment.teacher,
      room: slot.assignment.room,
      breakDurationMinutes: slot.breakDurationMinutes,
      isLunchBreakAfter: slot.isLunchBreakAfter,
      breakStartTime: slot.breakStartTime,
      breakEndTime: slot.breakEndTime,
    });
  }

  return { blocks, courseMetaByBlockId };
}

export function createCourseFocusTimer(
  focusMinutes: number,
  breakMinutes: number,
  cyclesTarget: number,
  nowMs: number
): CourseFocusTimerState {
  return {
    focusMinutes: Math.max(1, focusMinutes),
    breakMinutes: Math.max(1, breakMinutes),
    cyclesTarget: Math.max(1, cyclesTarget),
    phase: "focus",
    currentCycle: 1,
    startedAtMs: nowMs,
    pausedAtMs: null,
    pausedTotalMs: 0,
  };
}

export function toggleCourseFocusPause(state: CourseFocusTimerState, nowMs: number): CourseFocusTimerState {
  if (state.pausedAtMs !== null) {
    return {
      ...state,
      pausedAtMs: null,
      pausedTotalMs: state.pausedTotalMs + Math.max(0, nowMs - state.pausedAtMs),
    };
  }
  return {
    ...state,
    pausedAtMs: nowMs,
  };
}

export function skipCourseFocusPhase(state: CourseFocusTimerState, nowMs: number): CourseFocusTimerState {
  const nextPhase: FocusPhase = state.phase === "focus" ? "break" : "focus";
  const nextCycle =
    state.phase === "break"
      ? state.currentCycle >= state.cyclesTarget
        ? 1
        : state.currentCycle + 1
      : state.currentCycle;
  return {
    ...state,
    phase: nextPhase,
    currentCycle: nextCycle,
    startedAtMs: nowMs,
    pausedAtMs: null,
    pausedTotalMs: 0,
  };
}

export function getCourseFocusTimerView(state: CourseFocusTimerState, nowMs: number): CourseFocusTimerView {
  const paused = state.pausedAtMs !== null;
  const activePauseMs = state.pausedAtMs !== null ? Math.max(0, nowMs - state.pausedAtMs) : 0;
  const effectiveElapsedSec = Math.max(
    0,
    Math.floor((nowMs - state.startedAtMs - state.pausedTotalMs - activePauseMs) / 1000)
  );

  const focusSec = state.focusMinutes * 60;
  const breakSec = state.breakMinutes * 60;
  const pairSec = focusSec + breakSec;

  if (state.phase === "focus") {
    const pairIndex = Math.floor(effectiveElapsedSec / pairSec);
    const inPairSec = effectiveElapsedSec % pairSec;
    const currentCycle = Math.min(state.cyclesTarget, state.currentCycle + pairIndex);
    if (inPairSec < focusSec) {
      const remainingSeconds = focusSec - inPairSec;
      const progressPercent = Math.min(100, Math.round((inPairSec / focusSec) * 100));
      return {
        phase: "focus",
        currentCycle,
        totalSeconds: focusSec,
        remainingSeconds,
        progressPercent,
        paused,
      };
    }
    const breakElapsed = inPairSec - focusSec;
    const remainingSeconds = Math.max(0, breakSec - breakElapsed);
    const progressPercent = Math.min(100, Math.round((breakElapsed / breakSec) * 100));
    return {
      phase: "break",
      currentCycle,
      totalSeconds: breakSec,
      remainingSeconds,
      progressPercent,
      paused,
    };
  }

  const remainingSeconds = Math.max(0, breakSec - effectiveElapsedSec);
  const progressPercent = Math.min(100, Math.round((Math.min(breakSec, effectiveElapsedSec) / breakSec) * 100));
  return {
    phase: "break",
    currentCycle: state.currentCycle,
    totalSeconds: breakSec,
    remainingSeconds,
    progressPercent,
    paused,
  };
}

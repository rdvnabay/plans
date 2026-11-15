import { formatClock, parseClock, type PlanBlock } from "./day-plan";

/**
 * Saatli planın odak sayacı. Sayaç planın başlangıç saatinde kendiliğinden başlar; cihazda yalnızca
 * duraklatmalar saklanır. Duraklatılan süre kadar plan uzar (bitiş ileri kayar).
 */
export type FocusTimerState = {
  dateKey: string;
  blockId: string;
  /** Duraklatıldıysa duraklatma anı (ms); çalışıyorsa null. */
  pausedAt: number | null;
  /** Biten duraklatmaların toplam süresi (ms). */
  pausedMs: number;
  /** Varsa plan saati yerine açık odak seansı çalışır. */
  session?: FocusSessionState;
};

export type FocusMode = "pomodoro25" | "pomodoro40" | "pomodoro50" | "custom" | "flowtime" | "free";
export type FocusPhase = "focus" | "break";

export type CustomFocusDurations = {
  /** Odak süresi (dk); en az 1, en fazla 180. */
  focusMinutes: number;
  /** Mola süresi (dk); 0 (mola yok) – 60 arası. */
  breakMinutes: number;
};

export const DEFAULT_CUSTOM_FOCUS: CustomFocusDurations = {
  focusMinutes: 35,
  breakMinutes: 5,
};

const MIN_CUSTOM_FOCUS_MINUTES = 1;
const MAX_CUSTOM_FOCUS_MINUTES = 180;
const MAX_CUSTOM_BREAK_MINUTES = 60;

export type FocusSessionState = {
  mode: FocusMode;
  phase: FocusPhase;
  /** Geçerli aşamanın başlangıç zamanı. */
  startedAt: number;
  /** Serbest odakta null; diğer aşamalarda saniye cinsinden süre. */
  durationSeconds: number | null;
  /** Sabit modlarda preset, Özel'de seçilen mola, Flowtime'da odak süresinin beşte biri. */
  breakDurationSeconds: number;
  /** Önceki odak aşamalarından biriken süre. */
  focusedSeconds: number;
};

export type FocusTimerView = {
  totalSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  paused: boolean;
  /** Planlanan süre (duraklatmalar düşüldükten sonra) doldu. */
  finished: boolean;
  phase?: FocusPhase;
  mode?: FocusMode;
  /** Bu alana süre dolmayan serbest odak için geçilen saniye. */
  countUp?: boolean;
  /** Çalışma kaydına girecek toplam odak süresi; mola sürelerini içermez. */
  focusedSeconds?: number;
};

/** "YYYY-AA-GG" günündeki "SS:DD" saatinin yerel zaman damgası (ms). */
export function clockOnDate(dateKey: string, clock: string | undefined): number | null {
  const minutes = parseClock(clock);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (minutes === null || !match) return null;
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Math.floor(minutes / 60),
    minutes % 60
  ).getTime();
}

function stateFor(state: FocusTimerState | null | undefined, dateKey: string, blockId: string): FocusTimerState | null {
  return state && state.dateKey === dateKey && state.blockId === blockId ? state : null;
}

/** Planın sayaç görünümü; saatli olmayan ya da süresi geçersiz planlarda null. */
export function getFocusTimerView(
  block: Pick<PlanBlock, "id" | "start" | "end">,
  dateKey: string,
  state: FocusTimerState | null | undefined,
  nowMs: number
): FocusTimerView | null {
  const own = stateFor(state, dateKey, block.id);
  if (own?.session) return getSessionTimerView(own, nowMs);
  const start = clockOnDate(dateKey, block.start);
  const end = clockOnDate(dateKey, block.end);
  if (start === null || end === null || end <= start) return null;
  const paused = own?.pausedAt != null;
  const pausedMs = (own?.pausedMs ?? 0) + (own?.pausedAt != null ? Math.max(0, nowMs - own.pausedAt) : 0);
  const totalSeconds = Math.round((end - start) / 1000);
  const elapsedSeconds = Math.min(totalSeconds, Math.max(0, Math.floor((nowMs - start - pausedMs) / 1000)));
  const remainingSeconds = totalSeconds - elapsedSeconds;
  return { totalSeconds, elapsedSeconds, remainingSeconds, paused, finished: remainingSeconds === 0 };
}

function getSessionTimerView(state: FocusTimerState, nowMs: number): FocusTimerView {
  const session = state.session!;
  const paused = state.pausedAt != null;
  const pausedMs = state.pausedMs + (state.pausedAt == null ? 0 : Math.max(0, nowMs - state.pausedAt));
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - session.startedAt - pausedMs) / 1000));

  if (session.phase === "focus" && session.durationSeconds !== null && elapsedSeconds >= session.durationSeconds) {
    if (session.breakDurationSeconds <= 0) {
      return {
        totalSeconds: session.durationSeconds,
        elapsedSeconds: session.durationSeconds,
        remainingSeconds: 0,
        paused,
        finished: true,
        phase: "focus",
        mode: session.mode,
        focusedSeconds: session.focusedSeconds + session.durationSeconds,
      };
    }
    const breakElapsed = elapsedSeconds - session.durationSeconds;
    const remainingSeconds = Math.max(0, session.breakDurationSeconds - breakElapsed);
    return {
      totalSeconds: session.breakDurationSeconds,
      elapsedSeconds: Math.min(session.breakDurationSeconds, breakElapsed),
      remainingSeconds,
      paused,
      finished: remainingSeconds === 0,
      phase: "break",
      mode: session.mode,
      focusedSeconds: session.focusedSeconds + session.durationSeconds,
    };
  }

  if (session.phase === "break") {
    const remainingSeconds = Math.max(0, (session.durationSeconds ?? 0) - elapsedSeconds);
    return {
      totalSeconds: session.durationSeconds ?? 0,
      elapsedSeconds: Math.min(session.durationSeconds ?? 0, elapsedSeconds),
      remainingSeconds,
      paused,
      finished: remainingSeconds === 0,
      phase: "break",
      mode: session.mode,
      focusedSeconds: session.focusedSeconds,
    };
  }

  const remainingSeconds = session.durationSeconds === null ? 0 : Math.max(0, session.durationSeconds - elapsedSeconds);
  return {
    totalSeconds: session.durationSeconds ?? 0,
    elapsedSeconds,
    remainingSeconds,
    paused,
    finished: false,
    phase: "focus",
    mode: session.mode,
    countUp: session.durationSeconds === null,
    focusedSeconds: session.focusedSeconds + elapsedSeconds,
  };
}

/** Özel odak/mola sürelerini güvenli aralığa (odak 1–180 dk, mola 0–60 dk) sabitler. */
export function clampCustomFocusDurations(input?: Partial<CustomFocusDurations>): CustomFocusDurations {
  const rawFocus = input?.focusMinutes;
  const rawBreak = input?.breakMinutes;
  const focusMinutes =
    typeof rawFocus === "number" && Number.isFinite(rawFocus)
      ? Math.min(MAX_CUSTOM_FOCUS_MINUTES, Math.max(MIN_CUSTOM_FOCUS_MINUTES, Math.round(rawFocus)))
      : DEFAULT_CUSTOM_FOCUS.focusMinutes;
  const breakMinutes =
    typeof rawBreak === "number" && Number.isFinite(rawBreak)
      ? Math.min(MAX_CUSTOM_BREAK_MINUTES, Math.max(0, Math.round(rawBreak)))
      : DEFAULT_CUSTOM_FOCUS.breakMinutes;
  return { focusMinutes, breakMinutes };
}

/** Verilen plan süresine (dk) en uygun sabit Pomodoro yöntemini önerir. */
export function recommendedFocusModeForMinutes(planMinutes: number): "pomodoro25" | "pomodoro50" | null {
  if (!Number.isFinite(planMinutes) || planMinutes <= 0) return null;
  if (planMinutes >= 60) return "pomodoro50";
  if (planMinutes >= 25) return "pomodoro25";
  return null;
}

export function startFocusSession(
  dateKey: string,
  blockId: string,
  mode: FocusMode,
  nowMs: number,
  focusedSeconds = 0,
  custom?: Partial<CustomFocusDurations>
): FocusTimerState {
  const safeCustom = clampCustomFocusDurations(custom);
  const durations: Record<FocusMode, { focus: number | null; rest: number }> = {
    pomodoro25: { focus: 25 * 60, rest: 5 * 60 },
    pomodoro40: { focus: 40 * 60, rest: 10 * 60 },
    pomodoro50: { focus: 50 * 60, rest: 10 * 60 },
    custom: { focus: safeCustom.focusMinutes * 60, rest: safeCustom.breakMinutes * 60 },
    flowtime: { focus: null, rest: 0 },
    free: { focus: null, rest: 0 },
  };
  const preset = durations[mode];
  return {
    dateKey,
    blockId,
    pausedAt: null,
    pausedMs: 0,
    session: {
      mode,
      phase: "focus",
      startedAt: nowMs,
      durationSeconds: preset.focus,
      breakDurationSeconds: preset.rest,
      focusedSeconds,
    },
  };
}

export function startFocusBreak(
  state: FocusTimerState,
  nowMs: number,
  userSelectedBreakSeconds?: number
): FocusTimerState | null {
  const session = state.session;
  if (!session || session.phase !== "focus") return null;
  const view = getSessionTimerView(state, nowMs);
  const focusSeconds = Math.max(0, view.focusedSeconds ?? 0);
  if (focusSeconds <= session.focusedSeconds) return null;
  const fallbackBreakSeconds = session.breakDurationSeconds > 0 ? session.breakDurationSeconds : 5 * 60;
  const durationSeconds =
    userSelectedBreakSeconds ??
    (session.mode === "flowtime" ? Math.round((focusSeconds - session.focusedSeconds) / 5) : fallbackBreakSeconds);
  return {
    ...state,
    pausedAt: null,
    pausedMs: 0,
    session: {
      ...session,
      phase: "break",
      startedAt: nowMs,
      durationSeconds,
      focusedSeconds: focusSeconds,
    },
  };
}

const LAST_MINUTE_OF_DAY = 24 * 60 - 1;

/**
 * Planı `minutes` dk uzatmak için yeni bitiş ("SS:DD"). Bitiş, sayaçta tam o kadar süre kalacak biçimde
 * hesaplanır: duraklatmalar düşülür, plan bitişten sonra açıldıysa süre şimdiden sayılır, dakika yukarı
 * yuvarlanır. Günün son dakikasını aşarsa (gece yarısından sonra dahil) ya da plan saatli değilse null.
 */
export function extendedBlockEnd(
  block: Pick<PlanBlock, "id" | "start">,
  dateKey: string,
  state: FocusTimerState | null | undefined,
  nowMs: number,
  minutes: number
): string | null {
  const start = clockOnDate(dateKey, block.start);
  const dayStart = clockOnDate(dateKey, "00:00");
  if (start === null || dayStart === null) return null;
  const own = stateFor(state, dateKey, block.id);
  const pausedMs = (own?.pausedMs ?? 0) + (own?.pausedAt != null ? Math.max(0, nowMs - own.pausedAt) : 0);
  // Sayacın "şimdi"si: duraklatılan süre kadar geride.
  const focusNowMs = Math.max(start, nowMs - pausedMs);
  const endMinute = Math.ceil((focusNowMs - dayStart) / 60_000) + minutes;
  return endMinute > LAST_MINUTE_OF_DAY ? null : formatClock(endMinute);
}

export function pauseFocusTimer(
  state: FocusTimerState | null | undefined,
  dateKey: string,
  blockId: string,
  nowMs: number
): FocusTimerState {
  const own = stateFor(state, dateKey, blockId) ?? { dateKey, blockId, pausedAt: null, pausedMs: 0 };
  return own.pausedAt != null ? own : { ...own, pausedAt: nowMs };
}

export function resumeFocusTimer(state: FocusTimerState, nowMs: number): FocusTimerState {
  if (state.pausedAt == null) return state;
  return { ...state, pausedAt: null, pausedMs: state.pausedMs + Math.max(0, nowMs - state.pausedAt) };
}

/** Kayda yazılacak odak süresi (dk); en az 1. */
export function focusedMinutes(view: Pick<FocusTimerView, "elapsedSeconds" | "focusedSeconds">): number {
  return Math.max(1, Math.round((view.focusedSeconds ?? view.elapsedSeconds) / 60));
}

/** Kalan süre metni: 3725 → "1:02:05", 2700 → "45:00". */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** Cihazdan okunan değeri doğrular; bozuksa null. */
export function normalizeFocusTimer(value: unknown): FocusTimerState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.dateKey !== "string" || typeof raw.blockId !== "string") return null;
  const pausedAt = typeof raw.pausedAt === "number" && Number.isFinite(raw.pausedAt) ? raw.pausedAt : null;
  const pausedMs = typeof raw.pausedMs === "number" && Number.isFinite(raw.pausedMs) ? Math.max(0, raw.pausedMs) : 0;
  const sessionRaw = raw.session;
  let session: FocusSessionState | undefined;
  if (sessionRaw && typeof sessionRaw === "object") {
    const item = sessionRaw as Record<string, unknown>;
    const modes: readonly FocusMode[] = ["pomodoro25", "pomodoro40", "pomodoro50", "custom", "flowtime", "free"];
    if (
      modes.includes(item.mode as FocusMode) &&
      (item.phase === "focus" || item.phase === "break") &&
      typeof item.startedAt === "number" &&
      Number.isFinite(item.startedAt) &&
      (item.durationSeconds === null ||
        (typeof item.durationSeconds === "number" && Number.isFinite(item.durationSeconds))) &&
      (item.mode !== "custom" || (typeof item.durationSeconds === "number" && item.durationSeconds > 0)) &&
      typeof item.breakDurationSeconds === "number" &&
      Number.isFinite(item.breakDurationSeconds) &&
      typeof item.focusedSeconds === "number" &&
      Number.isFinite(item.focusedSeconds)
    ) {
      session = {
        mode: item.mode as FocusMode,
        phase: item.phase,
        startedAt: item.startedAt,
        durationSeconds: item.durationSeconds as number | null,
        breakDurationSeconds: Math.max(0, item.breakDurationSeconds),
        focusedSeconds: Math.max(0, item.focusedSeconds),
      };
    }
  }
  return { dateKey: raw.dateKey, blockId: raw.blockId, pausedAt, pausedMs, ...(session ? { session } : {}) };
}

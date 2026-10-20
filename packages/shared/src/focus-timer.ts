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
};

export type FocusTimerView = {
  totalSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  paused: boolean;
  /** Planlanan süre (duraklatmalar düşüldükten sonra) doldu. */
  finished: boolean;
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
  const start = clockOnDate(dateKey, block.start);
  const end = clockOnDate(dateKey, block.end);
  if (start === null || end === null || end <= start) return null;
  const own = stateFor(state, dateKey, block.id);
  const paused = own?.pausedAt != null;
  const pausedMs = (own?.pausedMs ?? 0) + (own?.pausedAt != null ? Math.max(0, nowMs - own.pausedAt) : 0);
  const totalSeconds = Math.round((end - start) / 1000);
  const elapsedSeconds = Math.min(totalSeconds, Math.max(0, Math.floor((nowMs - start - pausedMs) / 1000)));
  const remainingSeconds = totalSeconds - elapsedSeconds;
  return { totalSeconds, elapsedSeconds, remainingSeconds, paused, finished: remainingSeconds === 0 };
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
export function focusedMinutes(view: Pick<FocusTimerView, "elapsedSeconds">): number {
  return Math.max(1, Math.round(view.elapsedSeconds / 60));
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
  return { dateKey: raw.dateKey, blockId: raw.blockId, pausedAt, pausedMs };
}

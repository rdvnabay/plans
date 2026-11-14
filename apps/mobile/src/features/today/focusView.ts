import {
  focusedMinutes,
  formatCountdown,
  getFocusTimerView,
  logicalMinutesOfDay,
  parseClock,
  type FocusMode,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";

export type ComputedFocusDisplay = {
  isPaused: boolean;
  isFinished: boolean;
  isSession: boolean;
  isBreak: boolean;
  activeMode: FocusMode | undefined;
  elapsedMinutes: number;
  progress: number;
  countdownText: string;
  compactTimeText: string;
  statusLabel: string;
};

/** Plan bloğu ve odak sayacından tek bir ortak arayüz görünümü türetir. */
export function computeFocusDisplay(
  block: PlanBlock,
  dateKey: string,
  timer: FocusTimerState | null | undefined,
  nowMs: number,
  nowDate: Date
): ComputedFocusDisplay {
  const timerView = getFocusTimerView(block, dateKey, timer ?? null, nowMs);
  const startMin = parseClock(block.start) ?? 0;
  const endMin = parseClock(block.end) ?? 0;
  const fallbackTotal = endMin > startMin ? endMin - startMin : 50;
  const fallbackElapsed = block.start ? Math.max(0, logicalMinutesOfDay(nowDate) - startMin) : 0;
  const fallbackRemainingMin = Math.max(0, fallbackTotal - fallbackElapsed);

  const isSession = Boolean(timerView?.mode);
  const isBreak = timerView?.phase === "break";
  const isPaused = timerView ? timerView.paused : false;
  const isFinished = timerView ? timerView.finished : fallbackRemainingMin <= 0;
  const elapsedMinutes = timerView ? focusedMinutes(timerView) : fallbackElapsed;

  const progress = timerView
    ? timerView.countUp
      ? 1
      : timerView.totalSeconds > 0
        ? Math.min(1, Math.max(0, timerView.elapsedSeconds / timerView.totalSeconds))
        : 1
    : Math.min(1, Math.max(0, fallbackElapsed / fallbackTotal));

  const countdownText = timerView
    ? timerView.countUp
      ? formatCountdown(timerView.elapsedSeconds)
      : formatCountdown(timerView.remainingSeconds)
    : `${fallbackTotal} dk`;

  const compactTimeText = isPaused
    ? "Duraklatıldı"
    : isFinished
      ? "Süre doldu"
      : isSession && timerView
        ? timerView.countUp
          ? formatCountdown(timerView.elapsedSeconds)
          : formatCountdown(timerView.remainingSeconds)
        : timerView
          ? `${Math.max(1, Math.ceil(timerView.remainingSeconds / 60))} dk`
          : `${fallbackRemainingMin} dk`;

  const statusLabel = isPaused
    ? "Duraklatıldı"
    : isFinished
      ? "Süre doldu"
      : isSession && timerView
        ? timerView.countUp
          ? `${formatCountdown(timerView.elapsedSeconds)} geçti`
          : `${isBreak ? "Mola" : "Odak"} · ${formatCountdown(timerView.remainingSeconds)}`
        : timerView
          ? `${Math.max(1, Math.ceil(timerView.remainingSeconds / 60))} dk kaldı`
          : `${fallbackRemainingMin} dk kaldı`;

  return {
    isPaused,
    isFinished,
    isSession,
    isBreak,
    activeMode: timerView?.mode,
    elapsedMinutes,
    progress,
    countdownText,
    compactTimeText,
    statusLabel,
  };
}

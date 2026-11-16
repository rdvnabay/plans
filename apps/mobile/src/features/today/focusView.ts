import { Ionicons } from "@expo/vector-icons";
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

export type BlockArtworkMeta = {
  icon: keyof typeof Ionicons.glyphMap;
  areaLabel: string;
};

const MODULE_ARTWORK: Record<string, BlockArtworkMeta> = {
  library: { icon: "book-outline", areaLabel: "Kitap" },
  exams: { icon: "school-outline", areaLabel: "Sınav" },
  sports: { icon: "fitness-outline", areaLabel: "Spor" },
  language: { icon: "language-outline", areaLabel: "Dil" },
};

/** Plan bloğunun bağlı olduğu alan veya kategoriye göre kapak ikonu ve etiketi döndürür. */
export function getBlockArtworkMeta(block: PlanBlock): BlockArtworkMeta {
  const mod = block.link?.module;
  if (mod && MODULE_ARTWORK[mod]) return MODULE_ARTWORK[mod];
  return { icon: "sparkles-outline", areaLabel: block.category || "Odak" };
}

/** Plan bloğunun miktar hedefini okunabilir Türkçe metne çevirir. */
export function formatPlanTargetText(block: PlanBlock): string | null {
  if (!block.target) return null;
  const { unit, value } = block.target;
  if (unit === "pages") return `${value} sayfa`;
  if (unit === "questions") return `${value} soru`;
  if (unit === "words") return `${value} kelime`;
  return null;
}

/**
 * Odak ekranlarında (mini çubuk ve seans paneli) alan ikonu zaten gösterildiği için
 * "Kitap oku · ", "Kitap: " gibi mükerrer modül açıklamalarını temizleyip asıl başlığı döndürür.
 */
export function formatFocusTitle(block: PlanBlock): string {
  if (block.link?.module === "library" && block.link.label) {
    return block.link.label;
  }
  const title = block.title || "";
  const cleaned = title.replace(/^(?:kitap\s*(?:oku(?:ma)?)?|kitap)\s*[:·•–-]\s*/i, "").trim();
  return cleaned || title;
}

export type ComputedFocusDisplay = {
  isPaused: boolean;
  isFinished: boolean;
  isSession: boolean;
  isBreak: boolean;
  isCountUp: boolean;
  isRunning: boolean;
  isStarted: boolean;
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
  const isCountUp = Boolean(timerView?.countUp);
  const nowMin = logicalMinutesOfDay(nowDate);
  const isStarted = isSession || (Boolean(block.start) && nowMin >= startMin);
  const isRunning = isSession
    ? !isPaused && !isFinished
    : Boolean(block.start) && isStarted && !isPaused && !isFinished;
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
    isCountUp,
    isRunning,
    isStarted,
    activeMode: timerView?.mode,
    elapsedMinutes,
    progress,
    countdownText,
    compactTimeText,
    statusLabel,
  };
}

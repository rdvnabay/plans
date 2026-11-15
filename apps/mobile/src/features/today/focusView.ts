import { Ionicons } from "@expo/vector-icons";
import {
  DEFAULT_CUSTOM_FOCUS,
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
  library: { icon: "book-outline", areaLabel: "Kitaplar" },
  exams: { icon: "school-outline", areaLabel: "Sınavlar" },
  courses: { icon: "library-outline", areaLabel: "Dersler" },
  sports: { icon: "fitness-outline", areaLabel: "Spor" },
  language: { icon: "language-outline", areaLabel: "Dil" },
  islam: { icon: "moon-outline", areaLabel: "İbadet" },
  budget: { icon: "wallet-outline", areaLabel: "Bütçe" },
};

/** Seçili odak modunu Odak ekranı alt tetikleyici kartı için özetler. */
export function formatFocusModeSummary(mode: FocusMode | undefined, timer: FocusTimerState | null | undefined): string {
  switch (mode) {
    case "pomodoro25":
      return "25 / 5 · 25 dk odak, 5 dk mola";
    case "pomodoro40":
      return "40 / 10 · 40 dk odak, 10 dk mola";
    case "pomodoro50":
      return "50 / 10 · 50 dk odak, 10 dk mola";
    case "free":
      return "Serbest · Mola yok, sadece süre tutulur";
    case "flowtime":
      return "Akış · İleri sayar, 1/5 mola";
    case "custom": {
      const session = timer?.session;
      const focusMin =
        session?.mode === "custom" && session.durationSeconds
          ? Math.round(session.durationSeconds / 60)
          : DEFAULT_CUSTOM_FOCUS.focusMinutes;
      const breakMin =
        session?.mode === "custom" ? Math.round(session.breakDurationSeconds / 60) : DEFAULT_CUSTOM_FOCUS.breakMinutes;
      return `Özel · ${focusMin} dk odak, ${breakMin > 0 ? `${breakMin} dk mola` : "mola yok"}`;
    }
    default:
      return "Plan sayacı · Yöntem seçmek için dokun";
  }
}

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

export type ComputedFocusDisplay = {
  isPaused: boolean;
  isFinished: boolean;
  isSession: boolean;
  isBreak: boolean;
  isCountUp: boolean;
  activeMode: FocusMode | undefined;
  elapsedMinutes: number;
  progress: number;
  countdownText: string;
  compactTimeText: string;
  heroValue: string;
  heroSuffix: string;
  miniSubtitleText: string;
  statusLabel: string;
};

function formatMinuteOrSecondValue(seconds: number, useCeil: boolean): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe > 0 && safe < 60) return `${safe} sn`;
  const mins = useCeil ? Math.ceil(safe / 60) : Math.floor(safe / 60);
  return `${Math.max(useCeil && safe > 0 ? 1 : 0, mins)} dk`;
}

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
  const isCountUp = Boolean(timerView?.countUp);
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

  const heroValue = isFinished
    ? "0 dk"
    : timerView
      ? timerView.countUp
        ? formatMinuteOrSecondValue(timerView.elapsedSeconds, false)
        : formatMinuteOrSecondValue(timerView.remainingSeconds, true)
      : `${fallbackRemainingMin} dk`;

  const heroSuffix = isFinished
    ? "süre doldu"
    : isPaused
      ? isCountUp
        ? "geçti · duraklatıldı"
        : "kaldı · duraklatıldı"
      : isCountUp
        ? "geçti"
        : isBreak
          ? "mola kaldı"
          : "kaldı";

  const timeRange = block.start && block.end ? `${block.start} – ${block.end}` : null;
  const miniPrimary = isFinished
    ? "Süre doldu"
    : isPaused
      ? `Duraklatıldı · ${heroValue} ${isCountUp ? "geçti" : "kaldı"}`
      : isBreak
        ? `Mola · ${heroValue} kaldı`
        : `${heroValue} ${isCountUp ? "geçti" : "kaldı"}`;
  const miniSubtitleText = timeRange ? `${miniPrimary} · ${timeRange}` : miniPrimary;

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
    activeMode: timerView?.mode,
    elapsedMinutes,
    progress,
    countdownText,
    compactTimeText,
    heroValue,
    heroSuffix,
    miniSubtitleText,
    statusLabel,
  };
}

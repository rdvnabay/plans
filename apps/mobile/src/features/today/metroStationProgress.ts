export type StationHourglassState = {
  /** 0..1 arası alttan yukarı doluluk oranı (tamamlananlarda 1, boş slotlarda 0). */
  progress: number;
  /** Görev şu an zaman penceresinin içinde alttan yukarı doluyor. */
  isFilling: boolean;
};

export type StationProgressInput = {
  kind: "plan" | "extra" | "free";
  startMinutes: number;
  endMinutes: number;
  isCompleted: boolean;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  exactNowMinutes: number;
  focusProgress?: number;
};

/** İstasyonun zamana ve tamamlanma durumuna göre kum saati doluluk oranını hesaplar. */
export function computeStationProgress(input: StationProgressInput): StationHourglassState {
  if (input.kind === "free") {
    return { progress: 0, isFilling: false };
  }
  if (input.isCompleted) {
    return { progress: 1, isFilling: false };
  }

  const hasTimedWindow = input.startMinutes < 9999 && input.endMinutes > input.startMinutes;
  let progress = 0;

  if (input.focusProgress !== undefined) {
    progress = Math.min(0.95, Math.max(0, input.focusProgress));
  } else if (hasTimedWindow && !input.isFuture && input.isToday) {
    const duration = input.endMinutes - input.startMinutes;
    const elapsed = input.exactNowMinutes - input.startMinutes;
    if (elapsed > 0 && elapsed < duration) {
      progress = Math.min(0.95, elapsed / duration);
    }
  }

  return {
    progress,
    isFilling: progress > 0 && progress < 1,
  };
}

/** Durak düğümü için durum bilgisini erişilebilirlik etiketine çevirir. */
export function buildNodeAccessibilityLabel(
  title: string,
  isCompleted: boolean,
  hourglass: StationHourglassState
): string {
  const status = isCompleted
    ? "tamamlandı"
    : hourglass.isFilling
      ? `%${Math.round(hourglass.progress * 100)} doldu`
      : "bekliyor";
  return `${title} istasyonu, ${status}`;
}

export type StationHourglassState = {
  /** 0..1 arası alttan yukarı doluluk oranı (tamamlananlarda 1, boş slotlarda 0). */
  progress: number;
  /** Süre doldu ve görev henüz tamamlanmadı (yukarı taşma durumu). */
  isOverflowing: boolean;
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
    return { progress: 0, isOverflowing: false, isFilling: false };
  }
  if (input.isCompleted) {
    return { progress: 1, isOverflowing: false, isFilling: false };
  }

  const hasTimedWindow = input.startMinutes < 9999 && input.endMinutes > input.startMinutes;
  let progress = 0;

  if (input.focusProgress !== undefined) {
    progress = Math.min(1, Math.max(0, input.focusProgress));
  } else if (hasTimedWindow) {
    if (input.isPast) {
      progress = 1;
    } else if (!input.isFuture && input.isToday) {
      const duration = input.endMinutes - input.startMinutes;
      const elapsed = input.exactNowMinutes - input.startMinutes;
      progress = Math.min(1, Math.max(0, elapsed / duration));
    }
  }

  return {
    progress,
    isOverflowing: progress >= 1,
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
    : hourglass.isOverflowing
      ? "süresi doldu"
      : hourglass.isFilling
        ? `%${Math.round(hourglass.progress * 100)} geçti`
        : "bekliyor";
  return `${title} istasyonu, ${status}`;
}

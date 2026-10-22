/**
 * Alışkanlık tutarlılığı hesapları — docs/product/vision.md "Ürün kuralları" ve
 * docs/product/research.md §2.5 (streak araştırması, "never miss twice", Loop güç skoru).
 *
 * Günler `YYYY-MM-DD` anahtarlarıyla, en eskiden en yeniye sıralı verilir.
 */

export type HabitDayStatus = "done" | "missed" | "rest" | "vacation";

export type HabitDay = { date: string; status: HabitDayStatus };

/** Son `windowDays` gün içinde yapılması beklenen günlerin (dinlenme hariç) tamamlanma oranı, 0–1. */
export function calculateConsistencyRate(days: readonly HabitDay[], windowDays = 30): number {
  const window = days.slice(-windowDays).filter(day => day.status !== "rest" && day.status !== "vacation");
  if (window.length === 0) return 0;
  const doneCount = window.filter(day => day.status === "done").length;
  return doneCount / window.length;
}

/**
 * Üstel ağırlıklı alışkanlık gücü (Loop Habit Tracker yaklaşımı), 0–1.
 * Her tamamlama skoru artırır, kaçırma azaltır; uzun bir geçmiş tek kaçırmayla silinmez.
 * `halfLifeDays`: bir tamamlamanın etkisinin yarıya indiği gün sayısı.
 */
export function calculateHabitStrength(days: readonly HabitDay[], halfLifeDays = 14): number {
  const decay = Math.pow(0.5, 1 / halfLifeDays);
  let strength = 0;
  for (const day of days) {
    if (day.status === "rest" || day.status === "vacation") continue;
    strength = strength * decay + (day.status === "done" ? 1 - decay : 0);
  }
  return strength;
}

/**
 * "İki kez kaçırma" kuralıyla seri: tek bir kaçırma seriyi bozmaz (seriye de eklenmez),
 * art arda iki kaçırma bozar. Dinlenme günleri seriyi korur. En güncel günden geriye sayılır.
 */
export function calculateForgivingStreak(days: readonly HabitDay[]): number {
  let streak = 0;
  let consecutiveMisses = 0;
  for (const { status } of [...days].reverse()) {
    if (status === "rest" || status === "vacation") continue;
    if (status === "missed") {
      consecutiveMisses += 1;
      if (consecutiveMisses >= 2) break;
      continue;
    }
    consecutiveMisses = 0;
    streak += 1;
  }
  return streak;
}

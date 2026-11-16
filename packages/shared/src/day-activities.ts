/**
 * Günlük aktivite listesi: farklı alanlardan gelen kayıtları (sınav, kitap, spor, dil, İslami…) tek zaman
 * çizelgesinde toplar ve günün özetini çıkarır. Mobil "Aktiviteler" sekmesi kullanır.
 */

import type { PlanTargetUnit } from "./day-plan";

export type DayActivityModule =
  "exams" | "library" | "sports" | "islam" | "language" | "courses" | "tech" | "health" | "other";

export type DayActivity = {
  id: string;
  module: DayActivityModule;
  title: string;
  /** Kaydın zamanı (ISO 8601). */
  occurredAt: string;
  durationMinutes: number;
  /** Alana özel kısa ayrıntı (ör. "12 D · 3 Y · 1 B", "s. 14–40", "5 km"). */
  detail?: string;
  /** Alandaki kaydın kimliği (kitap id, dil kodu, branş); plan bağıyla (`PlanLink.refId`) aynı anlamda. */
  refId?: string;
  /** Kayıt girilirken bağlandığı plan bloğu; varsa eşleşme tahmini yapılmaz. */
  planBlockId?: string;
  /** Plan hedefine sayılan miktar (okunan sayfa, çözülen soru). */
  amount?: { unit: PlanTargetUnit; value: number };
};

export type DayActivityModuleTotal = { module: DayActivityModule; minutes: number; count: number };

export type DayActivitySummary = {
  /** Eskiden yeniye. */
  items: DayActivity[];
  totalMinutes: number;
  /** En çok zaman ayrılan alan başta. */
  byModule: DayActivityModuleTotal[];
};

const moduleByType: Record<string, DayActivityModule> = {
  exam: "exams",
  exams: "exams",
  library: "library",
  sports: "sports",
  sport: "sports",
  islam: "islam",
  language: "language",
  course: "courses",
  courses: "courses",
  tech: "tech",
  health: "health",
};

/** Ortak kayıt tablosundaki modül türü ("exam", "library"…) → alan anahtarı. */
export function moduleOfSessionType(moduleType: string | number | null | undefined): DayActivityModule {
  return moduleByType[String(moduleType ?? "").toLowerCase()] ?? "other";
}

export function summarizeDayActivities(activities: readonly DayActivity[]): DayActivitySummary {
  const items = [...activities].sort((first, second) => Date.parse(first.occurredAt) - Date.parse(second.occurredAt));
  const totals = new Map<DayActivityModule, DayActivityModuleTotal>();
  for (const item of items) {
    const minutes = Math.max(0, Math.round(item.durationMinutes));
    const current = totals.get(item.module) ?? { module: item.module, minutes: 0, count: 0 };
    totals.set(item.module, { ...current, minutes: current.minutes + minutes, count: current.count + 1 });
  }
  return {
    items,
    totalMinutes: [...totals.values()].reduce((sum, total) => sum + total.minutes, 0),
    byModule: [...totals.values()].sort(
      (first, second) => second.minutes - first.minutes || second.count - first.count
    ),
  };
}

/** "12 D · 3 Y · 1 B"; soru sayısı yoksa boş. */
export function describeQuestionResult(
  correct?: number | null,
  incorrect?: number | null,
  empty?: number | null
): string {
  if (correct == null && incorrect == null) return "";
  const parts = [`${correct ?? 0} D`, `${incorrect ?? 0} Y`];
  if (empty) parts.push(`${empty} B`);
  return parts.join(" · ");
}

/** "s. 14–40" ya da tek sayfa "s. 14"; sayfa yoksa boş. */
export function describePageRange(startPage?: number | null, endPage?: number | null): string {
  if (startPage == null && endPage == null) return "";
  if (startPage != null && endPage != null && endPage > startPage) return `s. ${startPage}–${endPage}`;
  return `s. ${endPage ?? startPage}`;
}

/** Yerel saatle "SS:DD". */
export function formatTimeOfDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

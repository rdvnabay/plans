/**
 * Okuma hedefi için üç yaklaşım; kullanıcı aynı veriyle aralarında geçiş yapıp karşılaştırabilir:
 *
 * - Kademeli: günlük minimum / standart / üst hedef. Minimum devamlılığı korur, standart gelişimi yönlendirir,
 *   üst hedef iyi günlerde isteğe bağlıdır (uygulama niyetleri ve hedef esnekliği bulgularıyla uyumlu).
 * - Aralık: günlük alt–üst sınır; iki uç ayrı referans noktası gibi çalışır (Wallace ve Etkin, 2024).
 * - Haftalık: toplam sayfa ve okuma günü ayrı izlenir; günlük dalgalanma haftalık toplamı bozmaz,
 *   okumayı tek güne yığmak da devamlılık sayılmaz.
 *
 * Her yaklaşımın ayarı ayrı saklanır; yaklaşım değiştirmek diğerlerinin ayarını silmez.
 */
export type GoalApproach = "tiered" | "range" | "weekly";

export type TieredGoal = { minimum: number; standard: number; stretch: number };
export type RangeGoal = { low: number; high: number };
export type WeeklyGoal = { pages: number; days: number };

export type ReadingGoals = {
  /** Etkin yaklaşım; `null` = hedef yok. */
  approach: GoalApproach | null;
  tiered: TieredGoal;
  range: RangeGoal;
  weekly: WeeklyGoal;
};

export const defaultReadingGoals: ReadingGoals = {
  approach: null,
  tiered: { minimum: 5, standard: 10, stretch: 20 },
  range: { low: 8, high: 15 },
  weekly: { pages: 70, days: 5 },
};

export const goalApproaches: readonly { value: GoalApproach; label: string; summary: string }[] = [
  { value: "tiered", label: "Kademeli", summary: "Zor günde minimum, normal günde standart, iyi günde üst hedef." },
  { value: "range", label: "Aralık", summary: "Her gün bir alt ve üst sınır arasında kalmayı hedefle." },
  { value: "weekly", label: "Haftalık", summary: "Haftalık toplam sayfa ve kaç gün okuduğun ayrı izlenir." },
];

/**
 * Bir günün hedefe göre düzeyi: `none` hiç okuma yok, `below` okundu ama çizginin altında, `kept` yalnız
 * kademeli yaklaşımda minimum tutuldu, `met` hedef tamam, `stretch` üst hedef / aralığın üstü.
 */
export type DayLevel = "none" | "below" | "kept" | "met" | "stretch";

/** Haftalık hedefin günlük karşılığı (en az 1 sayfa). */
export function weeklyShare(goal: WeeklyGoal): number {
  return Math.max(1, Math.round(goal.pages / 7));
}

export function dayLevel(goals: ReadingGoals, pages: number): DayLevel {
  if (pages <= 0) return "none";
  switch (goals.approach) {
    case "tiered": {
      const { minimum, standard, stretch } = goals.tiered;
      if (pages >= stretch) return "stretch";
      if (pages >= standard) return "met";
      return pages >= minimum ? "kept" : "below";
    }
    case "range":
      if (pages > goals.range.high) return "stretch";
      return pages >= goals.range.low ? "met" : "below";
    case "weekly":
      return pages >= weeklyShare(goals.weekly) ? "met" : "below";
    default:
      return "below";
  }
}

/** Bir günün durumunu yargısız tek cümleyle anlatır (bugün ve geçmiş günler için ortak). */
export function describeDay(goals: ReadingGoals, pages: number): string {
  const level = dayLevel(goals, pages);
  switch (goals.approach) {
    case "tiered": {
      const { minimum, standard, stretch } = goals.tiered;
      if (level === "stretch") return "Üst hedefe ulaştın";
      if (level === "met") return `Standart tamam · üst hedefe ${stretch - pages} sayfa`;
      if (level === "kept") return `Minimum tamam · standarda ${standard - pages} sayfa`;
      return `Minimuma ${minimum - pages} sayfa var`;
    }
    case "range": {
      const { low, high } = goals.range;
      if (level === "stretch") return `Aralığın ${pages - high} sayfa üstünde`;
      if (level === "met") return `Aralıkta (${low}–${high} sayfa)`;
      return `Aralığa ${low - pages} sayfa var`;
    }
    case "weekly": {
      const share = weeklyShare(goals.weekly);
      if (level === "none") return "Okuma yok; haftalık toplam diğer günlerle tamamlanabilir";
      if (level === "met") return `Günlük pay tamam (${share} sayfa)`;
      return `Okuma günü sayıldı · günlük paya ${share - pages} sayfa`;
    }
    default:
      return "";
  }
}

/** Grafikte çizilecek referans çizgileri (küçükten büyüğe) ve açıklamaları. */
export function chartLines(goals: ReadingGoals): { value: number; label: string }[] {
  switch (goals.approach) {
    case "tiered":
      return [
        { value: goals.tiered.minimum, label: `Minimum ${goals.tiered.minimum}` },
        { value: goals.tiered.standard, label: `Standart ${goals.tiered.standard}` },
      ];
    case "range":
      return [
        { value: goals.range.low, label: `Alt ${goals.range.low}` },
        { value: goals.range.high, label: `Üst ${goals.range.high}` },
      ];
    case "weekly":
      return [{ value: weeklyShare(goals.weekly), label: `Günlük pay ${weeklyShare(goals.weekly)}` }];
    default:
      return [];
  }
}

export type WeekCounts = Record<DayLevel, number> & { pages: number; readDays: number };

/** Son günlerin (ör. 7 gün) düzey sayıları; devamlılık ve performans ayrı okunabilsin diye. */
export function countLevels(goals: ReadingGoals, pagesByDay: readonly number[]): WeekCounts {
  const counts: WeekCounts = { none: 0, below: 0, kept: 0, met: 0, stretch: 0, pages: 0, readDays: 0 };
  for (const pages of pagesByDay) {
    counts[dayLevel(goals, pages)] += 1;
    counts.pages += pages;
    if (pages > 0) counts.readDays += 1;
  }
  return counts;
}

/**
 * Hedefi gözden geçirme önerisi: üst sınır sık aşılıyorsa yükseltmeyi, standart uzun süre tutmuyorsa
 * hedefi veya okuma zamanını yeniden düşünmeyi önerir. Hiçbir zaman otomatik değiştirmez.
 */
export function adjustmentHint(goals: ReadingGoals, pagesByDay: readonly number[]): string | null {
  const counts = countLevels(goals, pagesByDay);
  const days = pagesByDay.length;
  switch (goals.approach) {
    case "tiered":
      if (counts.stretch >= 4) return "Üst hedefi sık aşıyorsun; standardı yükseltmeyi düşünebilirsin.";
      if (counts.met + counts.stretch <= 1 && counts.kept >= 3) return "Son günlerde çoğunlukla minimumdasın; devamlılık sürüyor. Standart zor geliyorsa okuma zamanını gözden geçirebilirsin.";
      if (counts.readDays <= 2 && days >= 7) return "Minimumu kolaylaştırmak için gün içinde sabit bir okuma anı seçmek işe yarayabilir.";
      return null;
    case "range":
      if (counts.stretch >= 4) return "Aralığın üstüne sık çıkıyorsun; sınırları yükseltebilirsin.";
      if (counts.met + counts.stretch <= 1 && counts.readDays >= 3) return "Okuyorsun ama çoğu gün aralığın altındasın; alt sınırı düşürmek devamlılığı kolaylaştırabilir.";
      return null;
    case "weekly":
      if (counts.pages >= goals.weekly.pages * 1.5 && counts.readDays >= goals.weekly.days) return "Haftalık hedefi rahat aşıyorsun; yükseltmeyi düşünebilirsin.";
      if (counts.pages >= goals.weekly.pages && counts.readDays < goals.weekly.days) return "Sayfa hedefi tamam ama okuma birkaç güne yığıldı; kısa okumalarla günleri yaymayı dene.";
      return null;
    default:
      return null;
  }
}

/** Formdaki sınırlar; saklanan veri de bunlara sıkıştırılır. */
const DAILY_MAX = 500;
const WEEKLY_MIN = 10;
const WEEKLY_MAX = 3000;

function positiveInt(value: unknown, fallback: number, max = DAILY_MAX): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(max, Math.round(value)) : fallback;
}

/** Saklanan (veya eski `weeklyPagesGoal` biçimindeki) veriyi okur; tutarsız kademeleri sıraya sokar. */
export function parseReadingGoals(raw: unknown, legacyWeeklyPages?: unknown): ReadingGoals {
  type Stored = { approach?: unknown; tiered?: Record<string, unknown>; range?: Record<string, unknown>; weekly?: Record<string, unknown> };
  const source = (raw && typeof raw === "object" ? raw : {}) as Stored;
  const tiered = source.tiered ?? {};
  const range = source.range ?? {};
  const weekly = source.weekly ?? {};
  const defaults = defaultReadingGoals;

  const minimum = positiveInt(tiered.minimum, defaults.tiered.minimum);
  const standard = Math.max(minimum, positiveInt(tiered.standard, defaults.tiered.standard));
  const stretch = Math.max(standard, positiveInt(tiered.stretch, defaults.tiered.stretch));
  const low = positiveInt(range.low, defaults.range.low);
  const high = Math.max(low, positiveInt(range.high, defaults.range.high));

  const legacy = positiveInt(legacyWeeklyPages, 0, WEEKLY_MAX);
  const approach = goalApproaches.some(item => item.value === source.approach) ? (source.approach as GoalApproach) : legacy ? "weekly" : null;

  return {
    approach,
    tiered: { minimum, standard, stretch },
    range: { low, high },
    weekly: {
      pages: Math.max(WEEKLY_MIN, positiveInt(weekly.pages, legacy || defaults.weekly.pages, WEEKLY_MAX)),
      days: positiveInt(weekly.days, defaults.weekly.days, 7),
    },
  };
}

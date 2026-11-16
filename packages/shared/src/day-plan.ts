/**
 * Günlük plan için saf yardımcılar. Mobil "Bugün" ve "Plan" ekranları kullanır.
 * Saatler gün içindeki dakika (0–1439) ya da "SS:DD" metni olarak tutulur.
 *
 * Bir plan iki biçimde olabilir:
 * - Saatli: `start` ve `end` dolu (ör. 09:00–09:45 kitap okuma).
 * - Gün içinde: saat yok, yalnızca hedef var (ör. bugün 20 sayfa oku).
 */

/** Planın bağlı olduğu alan kaydı (ör. belirli bir kitap, ders, branş). */
export type PlanLink = {
  module: "library" | "exams" | "sports" | "language" | "courses" | "islam";
  /** Alandaki kaydın kimliği (kitap id, ders id, dil kodu); branş gibi serbest seçimlerde ad. */
  refId: string;
  /** Kayıt adı (ör. kitap başlığı); kayıt silinse de plan okunabilir kalsın diye saklanır. */
  label: string;
  /** Sınav planlarında sınav türü (tyt, ayt…). */
  examType?: string;
};

export type PlanTargetUnit = "pages" | "questions" | "words";

/** Miktar hedefi; süre hedefi planın saat aralığıyla ifade edilir. */
export type PlanTarget = { unit: PlanTargetUnit; value: number };

export type PlanBlock = {
  id: string;
  /** Saatli planlarda "SS:DD"; gün içinde planlarında yok. */
  start?: string;
  end?: string;
  title: string;
  category: string;
  done?: boolean;
  link?: PlanLink;
  target?: PlanTarget;
  /** Tekrarlayan bir kuraldan geliyorsa kuralın kimliği. */
  recurringId?: string;
};

/** Güne başla / Günü kapat: gerçek uyanış ve yatış anı (ISO, UTC), ruh hali 1–5, gün sonu notu. */
export type DayRituals = {
  startedAt?: string;
  closedAt?: string;
  mood?: number;
  note?: string;
};

export type DayPlanData = {
  /** Planlanan uyanış–yatış aralığı; gerçek anlar `rituals` içindedir. */
  wake: string;
  sleep: string;
  activities: PlanBlock[];
  /** Bu gün için işlenmiş (tamamlanmış, düzenlenmiş ya da silinmiş) tekrar kuralları; yeniden eklenmezler. */
  handledRecurring?: string[];
  rituals?: DayRituals;
};

export type PlanGap = { start: number; end: number };

export const DEFAULT_WAKE = "07:00";
export const DEFAULT_SLEEP = "23:00";
const MINUTES_PER_DAY = 24 * 60;

const targetUnitLabels: Record<PlanTargetUnit, string> = { pages: "sayfa", questions: "soru", words: "kelime" };

export function createEmptyDayPlan(): DayPlanData {
  return { wake: DEFAULT_WAKE, sleep: DEFAULT_SLEEP, activities: [] };
}

/** "SS:DD" → dakika; geçersizse null. */
export function parseClock(value: string | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** Dakika → "SS:DD" (gün sınırına kırpılır). */
export function formatClock(totalMinutes: number): string {
  const clamped = Math.min(Math.max(Math.round(totalMinutes), 0), MINUTES_PER_DAY - 1);
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

/** "1 sa 15 dk", "45 dk", "2 sa". */
export function formatDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours === 0) return `${minutes} dk`;
  return minutes === 0 ? `${hours} sa` : `${hours} sa ${minutes} dk`;
}

/** Dar alanlar için kısa süre: "45 dk", "2 sa", "15,6 sa". */
export function formatDurationCompact(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  if (safe < 60) return `${safe} dk`;
  const hours = safe / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1).replace(".", ",")} sa`;
}

/** "20 sayfa", "40 soru". */
export function formatTarget(target: PlanTarget): string {
  return `${target.value} ${targetUnitLabels[target.unit]}`;
}

export function isTimed(block: Pick<PlanBlock, "start" | "end">): boolean {
  return parseClock(block.start) !== null && parseClock(block.end) !== null;
}

export function getBlockMinutes(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 0;
  return Math.max(0, end - start);
}

/**
 * Bloğun başlangıç ve bitiş saatini verilen dakika kadar ileri veya geri öteler.
 * Süre (duration) korunur ve gün sınırları (00:00 - 23:59) aşılmaz.
 */
export function shiftBlockTime(
  block: Pick<PlanBlock, "start" | "end">,
  deltaMinutes: number
): { start: string; end: string } | null {
  const startMin = parseClock(block.start);
  const endMin = parseClock(block.end);
  if (startMin === null || endMin === null) return null;
  const duration = Math.max(0, endMin - startMin);
  const nextStartMin = Math.max(0, Math.min(MINUTES_PER_DAY - duration - 1, startMin + deltaMinutes));
  const nextEndMin = Math.min(MINUTES_PER_DAY - 1, nextStartMin + duration);
  return { start: formatClock(nextStartMin), end: formatClock(nextEndMin) };
}

/**
 * Bloğun başlangıç saatini mevcut dakikaya (5 dk ızgaraya yuvarlanmış) çeker.
 * Bloğun mevcut süresi korunur (varsayılan: 30 dk).
 */
export function snapBlockToNow(
  block: Pick<PlanBlock, "start" | "end">,
  nowMinutes: number,
  roundStep = 5
): { start: string; end: string } {
  const startMin = parseClock(block.start);
  const endMin = parseClock(block.end);
  const duration = startMin !== null && endMin !== null && endMin > startMin ? endMin - startMin : 30;
  const roundedNow = Math.floor(nowMinutes / roundStep) * roundStep;
  const nextStartMin = Math.max(0, Math.min(MINUTES_PER_DAY - duration - 1, roundedNow));
  const nextEndMin = Math.min(MINUTES_PER_DAY - 1, nextStartMin + duration);
  return { start: formatClock(nextStartMin), end: formatClock(nextEndMin) };
}

/** Saatli planlar başlangıca göre; gün içinde planları en sonda, eklenme sırasıyla. */
export function sortBlocks(blocks: readonly PlanBlock[]): PlanBlock[] {
  const position = (block: PlanBlock) => parseClock(block.start) ?? MINUTES_PER_DAY;
  return [...blocks].sort((first, second) => position(first) - position(second));
}

export function getPlannedMinutes(blocks: readonly PlanBlock[]): number {
  return blocks.reduce((sum, block) => sum + getBlockMinutes(block), 0);
}

/** Planlama yanılgısına karşı tampon: planlanabilir süre, günün boş süresinin bu oranıdır (ürün kuralı 4). */
export const PLANNABLE_RATIO = 0.8;

export type PlanLoad = {
  /** Saatli planların toplamı (dk); "gün içinde" planlarının süresi yoktur. */
  plannedMinutes: number;
  /** Günün boş süresi: uyanış ile yatış arası (dk). */
  availableMinutes: number;
  /** Planlanabilir süre: boş sürenin `PLANNABLE_RATIO` katı (dk, aşağı yuvarlanır). */
  plannableMinutes: number;
  /** Planlanan süre planlanabilir süreyi aşıyor. */
  overloaded: boolean;
};

/** Günün plan yükü; gün aralığı geçersizse boş süre 0 sayılır ve uyarı verilmez. */
export function getPlanLoad(plan: Pick<DayPlanData, "wake" | "sleep" | "activities">): PlanLoad {
  const wake = parseClock(plan.wake);
  const sleep = parseClock(plan.sleep);
  const availableMinutes = wake !== null && sleep !== null && sleep > wake ? sleep - wake : 0;
  const plannableMinutes = Math.floor(availableMinutes * PLANNABLE_RATIO);
  const plannedMinutes = getPlannedMinutes(plan.activities);
  return {
    plannedMinutes,
    availableMinutes,
    plannableMinutes,
    overloaded: availableMinutes > 0 && plannedMinutes > plannableMinutes,
  };
}

/** [start, end) aralığıyla çakışan ilk saatli plan. Düzenlenen plan `ignoreId` ile hariç tutulur. */
export function findOverlappingBlock(
  blocks: readonly PlanBlock[],
  start: number,
  end: number,
  ignoreId?: string
): PlanBlock | undefined {
  return blocks.find(block => {
    if (block.id === ignoreId) return false;
    const blockStart = parseClock(block.start);
    const blockEnd = parseClock(block.end);
    if (blockStart === null || blockEnd === null) return false;
    return start < blockEnd && end > blockStart;
  });
}

/**
 * Şu an süren saatli plan, ondan sonraki ilk tamamlanmamış saatli plan ve
 * tamamlanmamış ilk "gün içinde" planı.
 */
export function getCurrentAndNextBlock(
  blocks: readonly PlanBlock[],
  nowMinutes: number
): { current?: PlanBlock; next?: PlanBlock; anytime?: PlanBlock } {
  const sorted = sortBlocks(blocks);
  const current = sorted.find(block => {
    const start = parseClock(block.start);
    const end = parseClock(block.end);
    return !block.done && start !== null && end !== null && start <= nowMinutes && nowMinutes < end;
  });
  const next = sorted.find(block => {
    const start = parseClock(block.start);
    return !block.done && start !== null && start > nowMinutes;
  });
  const anytime = sorted.find(block => !block.done && !isTimed(block));
  return { current, next, anytime };
}

/**
 * Saatteki bitişi geçmiş, tamamlanmamış en son saatli plan; bitişinin üzerinden `withinMinutes` geçtiyse ya da
 * bitişinden sonra başka bir saatli plan başladıysa (tamamlanmış olsa da) yoktur. Süresi dolan plan sıradaki
 * plan başlayana kadar odakta kalsın diye kullanılır; o planı bitirmek kullanıcıyı eski plana geri atmaz.
 */
export function getRecentlyEndedBlock(
  blocks: readonly PlanBlock[],
  nowMinutes: number,
  withinMinutes: number
): PlanBlock | undefined {
  let latest: { block: PlanBlock; end: number } | undefined;
  for (const block of blocks) {
    const end = parseClock(block.end);
    if (block.done || !isTimed(block) || end === null) continue;
    if (end > nowMinutes || nowMinutes - end >= withinMinutes) continue;
    if (!latest || end > latest.end) latest = { block, end };
  }
  if (!latest) return undefined;
  const { block: ended, end: endedAt } = latest;
  const laterStarted = blocks.some(block => {
    const start = parseClock(block.start);
    return block.id !== ended.id && start !== null && start >= endedAt && start <= nowMinutes;
  });
  return laterStarted ? undefined : ended;
}

/** Uyanış–yatış aralığında, saatli planlar arasındaki `minMinutes` ve üzeri boşluklar. */
export function findFreeGaps(plan: DayPlanData, minMinutes = 30): PlanGap[] {
  const dayStart = parseClock(plan.wake) ?? parseClock(DEFAULT_WAKE) ?? 0;
  const dayEnd = parseClock(plan.sleep) ?? parseClock(DEFAULT_SLEEP) ?? MINUTES_PER_DAY - 1;
  const gaps: PlanGap[] = [];
  let cursor = dayStart;
  for (const block of sortBlocks(plan.activities)) {
    const start = parseClock(block.start);
    const end = parseClock(block.end);
    if (start === null || end === null) continue;
    if (start - cursor >= minMinutes) gaps.push({ start: cursor, end: Math.min(start, dayEnd) });
    cursor = Math.max(cursor, end);
  }
  if (dayEnd - cursor >= minMinutes) gaps.push({ start: cursor, end: dayEnd });
  return gaps.filter(gap => gap.end - gap.start >= minMinutes);
}

/**
 * Yeni plan için önerilen başlangıç: şimdiden (veya uyanıştan) sonraki ilk çeyrek saat;
 * mevcut bir planla çakışıyorsa o planın bitişine kaydırılır. Gün içinde çakışmasız yer kalmadıysa
 * (ör. 00:00–04:00 arasında biten mantıksal gün, `nowMinutes` ≥ 1440) `null` döner; geçmiş saat önerilmez.
 */
export function suggestBlockStart(plan: DayPlanData, nowMinutes: number, durationMinutes = 30): number | null {
  const dayStart = parseClock(plan.wake) ?? 0;
  let candidate = Math.ceil(Math.max(nowMinutes, dayStart) / 15) * 15;
  for (let guard = 0; guard < plan.activities.length + 1; guard += 1) {
    const overlap = findOverlappingBlock(plan.activities, candidate, candidate + durationMinutes);
    if (!overlap) break;
    candidate = parseClock(overlap.end) ?? candidate;
  }
  return candidate + durationMinutes <= MINUTES_PER_DAY ? candidate : null;
}

/** Yerel tarih veya ISO tarih dizesi → "YYYY-AA-GG". */
export function toDateKey(date: Date | string): string {
  if (typeof date === "string") {
    const directMatch = date.match(/^(\d{4}-\d{2}-\d{2})/);
    if (directMatch) return directMatch[1]!;
  }
  const d = typeof date === "string" ? new Date(date) : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "YYYY-AA-GG" → öğlen saatli yerel Date (yaz saati kaymalarına dayanıklı). */
export function fromDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00`);
}

/** Geçerli bir "YYYY-AA-GG" takvim günü mü? Biçime ek olarak gidiş-dönüşle 2026-13-45 gibi olmayan günleri de reddeder. */
export function isDateKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateKey(fromDateKey(value)) === value;
}

/** Gün sınır saati (00:00). Gece yarısından itibaren yeni takvim gününe geçilir. */
export const LOGICAL_DAY_BOUNDARY_HOUR = 0;

/** Kullanıcının yaşadığı gün: gece yarısından sınır saatine kadar önceki takvim günü. */
export function logicalDayKey(date: Date, boundaryHour = LOGICAL_DAY_BOUNDARY_HOUR): string {
  const shifted = new Date(date);
  if (boundaryHour > 0 && shifted.getHours() < boundaryHour) shifted.setDate(shifted.getDate() - 1);
  return toDateKey(shifted);
}

/** Mantıksal gün içindeki dakika: sınır saatinden önceki saatler önceki günün devamıdır (01:30 → 25:30). */
export function logicalMinutesOfDay(date: Date, boundaryHour = LOGICAL_DAY_BOUNDARY_HOUR): number {
  const minutes = date.getHours() * 60 + date.getMinutes();
  return boundaryHour > 0 && date.getHours() < boundaryHour ? minutes + MINUTES_PER_DAY : minutes;
}

/** Tarih bugünün takvim günü mü? Kayıt anı "şimdi" yerine bu günün öğleni olarak gönderilecekse false döner. */
export function isCalendarToday(dateKey: string, now: Date = new Date()): boolean {
  return dateKey === toDateKey(now);
}

/** Mantıksal günün bir saatini (dakika) gerçek ana çevirir; sınır saatinden önceki saatler ertesi takvim günündedir. */
export function instantOnLogicalDay(dateKey: string, minutes: number, boundaryHour = LOGICAL_DAY_BOUNDARY_HOUR): Date {
  const date = fromDateKey(dateKey);
  if (boundaryHour > 0 && minutes < boundaryHour * 60) date.setDate(date.getDate() + 1);
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
}

export const MAX_DAY_NOTE_LENGTH = 500;

export function addDaysToKey(dateKey: string, days: number): string {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Tarihin içinde bulunduğu haftanın (Pazartesi başlangıçlı) 7 gün anahtarı. */
export function getWeekDateKeys(dateKey: string): string[] {
  const date = fromDateKey(dateKey);
  const mondayOffset = (date.getDay() + 6) % 7;
  const monday = addDaysToKey(dateKey, -mondayOffset);
  return Array.from({ length: 7 }, (_, index) => addDaysToKey(monday, index));
}

export type MonthGridCell = {
  dateKey: string;
  dayNumber: number;
  inMonth: boolean;
};

/** Pazartesi başlangıçlı aylık takvim hücresi listesi (5 veya 6 tam hafta). */
export function getMonthGridCells(year: number, monthIndex: number): MonthGridCell[] {
  const firstDay = new Date(year, monthIndex, 1, 12);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const gridStartKey = addDaysToKey(toDateKey(firstDay), -startOffset);
  return Array.from({ length: totalCells }, (_, index) => {
    const dateKey = addDaysToKey(gridStartKey, index);
    const cellDate = fromDateKey(dateKey);
    return {
      dateKey,
      dayNumber: cellDate.getDate(),
      inMonth: cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex,
    };
  });
}

export type DayPlanProgress = {
  total: number;
  completed: number;
  plannedMinutes: number;
};

/** Günün plan özetini hesaplar. */
export function getDayPlanProgress(plan: { activities: readonly PlanBlock[] }): DayPlanProgress {
  let completed = 0;
  for (const block of plan.activities) {
    if (block.done) completed += 1;
  }
  return {
    total: plan.activities.length,
    completed,
    plannedMinutes: getPlannedMinutes(plan.activities),
  };
}

const linkModules: readonly PlanLink["module"][] = ["library", "exams", "sports", "language", "courses", "islam"];
const targetUnits: readonly PlanTargetUnit[] = ["pages", "questions", "words"];

export function normalizeLink(value: unknown): PlanLink | undefined {
  if (!value || typeof value !== "object") return undefined;
  const link = value as Record<string, unknown>;
  if (!linkModules.includes(link.module as PlanLink["module"])) return undefined;
  if (typeof link.refId !== "string" || typeof link.label !== "string") return undefined;
  return {
    module: link.module as PlanLink["module"],
    refId: link.refId,
    label: link.label,
    ...(typeof link.examType === "string" ? { examType: link.examType } : {}),
  };
}

export function normalizeTarget(value: unknown): PlanTarget | undefined {
  if (!value || typeof value !== "object") return undefined;
  const target = value as Record<string, unknown>;
  if (!targetUnits.includes(target.unit as PlanTargetUnit)) return undefined;
  if (typeof target.value !== "number" || !Number.isFinite(target.value) || target.value <= 0) return undefined;
  return { unit: target.unit as PlanTargetUnit, value: Math.round(target.value) };
}

export function normalizeRituals(value: unknown): DayRituals | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const instant = (field: unknown) =>
    typeof field === "string" && !Number.isNaN(Date.parse(field)) ? field : undefined;
  const startedAt = instant(record.startedAt);
  const closedAt = instant(record.closedAt);
  const mood =
    typeof record.mood === "number" && Number.isInteger(record.mood) && record.mood >= 1 && record.mood <= 5
      ? record.mood
      : undefined;
  const note =
    typeof record.note === "string" && record.note.trim()
      ? record.note.trim().slice(0, MAX_DAY_NOTE_LENGTH)
      : undefined;
  const rituals: DayRituals = {
    ...(startedAt ? { startedAt } : {}),
    ...(closedAt ? { closedAt } : {}),
    ...(mood ? { mood } : {}),
    ...(note ? { note } : {}),
  };
  return Object.keys(rituals).length ? rituals : undefined;
}

/** Depodan okunan bilinmeyen değeri güvenle DayPlanData'ya çevirir. */
export function normalizeDayPlan(value: unknown): DayPlanData {
  if (!value || typeof value !== "object") return createEmptyDayPlan();
  const record = value as Record<string, unknown>;
  const wake = typeof record.wake === "string" && parseClock(record.wake) !== null ? record.wake : DEFAULT_WAKE;
  const sleep = typeof record.sleep === "string" && parseClock(record.sleep) !== null ? record.sleep : DEFAULT_SLEEP;
  const activities = Array.isArray(record.activities)
    ? record.activities.flatMap((item): PlanBlock[] => {
        if (!item || typeof item !== "object") return [];
        const block = item as Record<string, unknown>;
        if (typeof block.id !== "string" || typeof block.title !== "string") return [];
        const start = typeof block.start === "string" ? block.start : undefined;
        const end = typeof block.end === "string" ? block.end : undefined;
        const timed = parseClock(start) !== null && parseClock(end) !== null;
        // Yarım veya bozuk saat bilgisi olan kayıt atılır; hiç saat yoksa "gün içinde" planıdır.
        if (!timed && (start !== undefined || end !== undefined)) return [];
        const link = normalizeLink(block.link);
        const target = normalizeTarget(block.target);
        return [
          {
            id: block.id,
            ...(timed ? { start, end } : {}),
            title: block.title,
            category: typeof block.category === "string" ? block.category : "Genel",
            done: block.done === true,
            ...(link ? { link } : {}),
            ...(target ? { target } : {}),
            ...(typeof block.recurringId === "string" ? { recurringId: block.recurringId } : {}),
          },
        ];
      })
    : [];
  const handledRecurring = Array.isArray(record.handledRecurring)
    ? record.handledRecurring.filter((id): id is string => typeof id === "string")
    : [];
  const rituals = normalizeRituals(record.rituals);
  return {
    wake,
    sleep,
    activities: sortBlocks(activities),
    ...(handledRecurring.length ? { handledRecurring } : {}),
    ...(rituals ? { rituals } : {}),
  };
}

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
  module: "library" | "exams" | "sports" | "language";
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

export type DayPlanData = {
  wake: string;
  sleep: string;
  activities: PlanBlock[];
  /** Bu gün için işlenmiş (tamamlanmış, düzenlenmiş ya da silinmiş) tekrar kuralları; yeniden eklenmezler. */
  handledRecurring?: string[];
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

/** Saatli planlar başlangıca göre; gün içinde planları en sonda, eklenme sırasıyla. */
export function sortBlocks(blocks: readonly PlanBlock[]): PlanBlock[] {
  const position = (block: PlanBlock) => parseClock(block.start) ?? MINUTES_PER_DAY;
  return [...blocks].sort((first, second) => position(first) - position(second));
}

export function getPlannedMinutes(blocks: readonly PlanBlock[]): number {
  return blocks.reduce((sum, block) => sum + getBlockMinutes(block), 0);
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
 * mevcut bir planla çakışıyorsa o planın bitişine kaydırılır.
 */
export function suggestBlockStart(plan: DayPlanData, nowMinutes: number, durationMinutes = 30): number {
  const dayStart = parseClock(plan.wake) ?? 0;
  let candidate = Math.ceil(Math.max(nowMinutes, dayStart) / 15) * 15;
  for (let guard = 0; guard < plan.activities.length + 1; guard += 1) {
    const overlap = findOverlappingBlock(plan.activities, candidate, candidate + durationMinutes);
    if (!overlap) break;
    candidate = parseClock(overlap.end) ?? candidate;
  }
  return Math.min(candidate, MINUTES_PER_DAY - durationMinutes);
}

/** Yerel tarih → "YYYY-AA-GG". */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** "YYYY-AA-GG" → öğlen saatli yerel Date (yaz saati kaymalarına dayanıklı). */
export function fromDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00`);
}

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

const linkModules: readonly PlanLink["module"][] = ["library", "exams", "sports", "language"];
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
  return {
    wake,
    sleep,
    activities: sortBlocks(activities),
    ...(handledRecurring.length ? { handledRecurring } : {}),
  };
}

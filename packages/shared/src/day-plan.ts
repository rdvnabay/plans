/**
 * Günlük plan (zaman blokları) için saf yardımcılar. Mobil "Bugün" ve "Plan" ekranları kullanır.
 * Saatler gün içindeki dakika (0–1439) ya da "SS:DD" metni olarak tutulur.
 */

export type PlanBlock = {
  id: string;
  start: string;
  end: string;
  title: string;
  category: string;
  done?: boolean;
};

export type DayPlanData = { wake: string; sleep: string; activities: PlanBlock[] };

export type PlanGap = { start: number; end: number };

export const DEFAULT_WAKE = "07:00";
export const DEFAULT_SLEEP = "23:00";
const MINUTES_PER_DAY = 24 * 60;

export function createEmptyDayPlan(): DayPlanData {
  return { wake: DEFAULT_WAKE, sleep: DEFAULT_SLEEP, activities: [] };
}

/** "SS:DD" → dakika; geçersizse null. */
export function parseClock(value: string): number | null {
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

export function getBlockMinutes(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 0;
  return Math.max(0, end - start);
}

export function sortBlocks(blocks: readonly PlanBlock[]): PlanBlock[] {
  return [...blocks].sort((first, second) => (parseClock(first.start) ?? 0) - (parseClock(second.start) ?? 0));
}

export function getPlannedMinutes(blocks: readonly PlanBlock[]): number {
  return blocks.reduce((sum, block) => sum + getBlockMinutes(block), 0);
}

/** [start, end) aralığıyla çakışan ilk blok. Düzenlenen blok `ignoreId` ile hariç tutulur. */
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

/** Şu an süren blok ve ondan sonraki ilk tamamlanmamış blok. */
export function getCurrentAndNextBlock(
  blocks: readonly PlanBlock[],
  nowMinutes: number
): { current?: PlanBlock; next?: PlanBlock } {
  const sorted = sortBlocks(blocks);
  const current = sorted.find(block => {
    const start = parseClock(block.start) ?? 0;
    const end = parseClock(block.end) ?? 0;
    return !block.done && start <= nowMinutes && nowMinutes < end;
  });
  const next = sorted.find(block => !block.done && (parseClock(block.start) ?? 0) > nowMinutes);
  return { current, next };
}

/** Uyanış–yatış aralığında, bloklar arasındaki `minMinutes` ve üzeri boşluklar. */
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
 * Yeni blok için önerilen başlangıç: şimdiden (veya uyanıştan) sonraki ilk çeyrek saat;
 * mevcut bir blokla çakışıyorsa o bloğun bitişine kaydırılır.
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
        if (typeof block.start !== "string" || typeof block.end !== "string") return [];
        if (parseClock(block.start) === null || parseClock(block.end) === null) return [];
        return [
          {
            id: block.id,
            start: block.start,
            end: block.end,
            title: block.title,
            category: typeof block.category === "string" ? block.category : "Genel",
            done: block.done === true,
          },
        ];
      })
    : [];
  return { wake, sleep, activities: sortBlocks(activities) };
}

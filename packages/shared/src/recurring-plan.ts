/**
 * Tekrarlayan planlar: aynı planı her gün elle eklemek yerine haftanın günlerine göre bir kural tanımlanır;
 * kural, geçerli olduğu her günün planında kendiliğinden görünür.
 *
 * Kural gün deposuna yazılmaz; gün okunurken "sanal" örnek olarak eklenir. Kullanıcı bir örneğe dokunduğunda
 * (tamamla, düzenle, sil) o gün için kalıcı hale gelir ve günün `handledRecurring` listesine işlenir;
 * böylece kural sonradan değişse de geçmiş kayıtlar bozulmaz.
 */
import {
  addDaysToKey,
  fromDateKey,
  isTimed,
  normalizeLink,
  normalizeTarget,
  parseClock,
  sortBlocks,
  toDateKey,
  type DayPlanData,
  type PlanBlock,
} from "./day-plan";
import { uuidFromString } from "./ids";

/** ISO hafta günü: 1 = Pazartesi … 7 = Pazar. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const ALL_WEEKDAYS: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 7];
export const WEEKDAYS_WORKDAYS: readonly Weekday[] = [1, 2, 3, 4, 5];
export const WEEKDAYS_WEEKEND: readonly Weekday[] = [6, 7];

export const weekdayShortLabels: Record<Weekday, string> = {
  1: "Pzt",
  2: "Sal",
  3: "Çar",
  4: "Per",
  5: "Cum",
  6: "Cmt",
  7: "Paz",
};

export const weekdayLongLabels: Record<Weekday, string> = {
  1: "Pazartesi",
  2: "Salı",
  3: "Çarşamba",
  4: "Perşembe",
  5: "Cuma",
  6: "Cumartesi",
  7: "Pazar",
};

/** Kuralın her örneğe kopyalanan içeriği (saat, hedef, bağlantı dahil). */
export type RecurringPlanBlock = Omit<PlanBlock, "id" | "done" | "recurringId">;

export type RecurringPlan = {
  id: string;
  block: RecurringPlanBlock;
  weekdays: Weekday[];
  /** Kuralın ilk geçerli olduğu gün ("YYYY-AA-GG"); öncesindeki günlere eklenmez. */
  startDate: string;
  /** Varsa son geçerli gün; "bu ve sonraki günler" düzenlemesinde eski kural burada kapanır. */
  endDate?: string;
};

export function getWeekday(dateKey: string): Weekday {
  return (fromDateKey(dateKey).getDay() || 7) as Weekday;
}

export function normalizeWeekdays(values: readonly number[]): Weekday[] {
  return ALL_WEEKDAYS.filter(day => values.includes(day));
}

function sameDays(first: readonly Weekday[], second: readonly Weekday[]): boolean {
  return first.length === second.length && first.every(day => second.includes(day));
}

/** "Her gün", "Hafta içi", "Hafta sonu", "Pzt, Çar, Cum"; boşsa "Tekrarlanmıyor". */
export function formatWeekdays(weekdays: readonly Weekday[]): string {
  const days = normalizeWeekdays(weekdays);
  if (days.length === 0) return "Tekrarlanmıyor";
  if (sameDays(days, ALL_WEEKDAYS)) return "Her gün";
  if (sameDays(days, WEEKDAYS_WORKDAYS)) return "Hafta içi";
  if (sameDays(days, WEEKDAYS_WEEKEND)) return "Hafta sonu";
  if (days.length === 1) return `Her ${weekdayLongLabels[days[0]!]}`;
  return days.map(day => weekdayShortLabels[day]).join(", ");
}

const monthNames = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;

/** Ay adlarının yönelme hali ("Ekim'e", "Aralık'a"); ünlü uyumu aya göre değişir. */
const monthDatives = [
  "Ocak'a",
  "Şubat'a",
  "Mart'a",
  "Nisan'a",
  "Mayıs'a",
  "Haziran'a",
  "Temmuz'a",
  "Ağustos'a",
  "Eylül'e",
  "Ekim'e",
  "Kasım'a",
  "Aralık'a",
] as const;

function splitDateKey(dateKey: string): { year: number; month: number; day: number } {
  const [year, month, day] = dateKey.split("-").map(Number);
  return { year: year!, month: month!, day: day! };
}

/** "13 Kasım"; yıl `referenceKey` yılından farklıysa "18 Ocak 2027". */
export function formatDateLabel(dateKey: string, referenceKey?: string): string {
  const { year, month, day } = splitDateKey(dateKey);
  const label = `${day} ${monthNames[month - 1]}`;
  return referenceKey && splitDateKey(referenceKey).year !== year ? `${label} ${year}` : label;
}

/** "31 Aralık'a kadar"; yıl `referenceKey` yılından farklıysa "31 Aralık 2027 tarihine kadar". */
export function formatRecurrenceEnd(endDate: string, referenceKey?: string): string {
  const { year, month, day } = splitDateKey(endDate);
  if (referenceKey && splitDateKey(referenceKey).year !== year)
    return `${formatDateLabel(endDate, referenceKey)} tarihine kadar`;
  return `${day} ${monthDatives[month - 1]} kadar`;
}

/**
 * Tekrar özeti: "Pzt, Çar, Cum · 31 Aralık'a kadar"; bitiş yoksa "Pzt, Çar, Cum · süresiz" (sonraki tüm haftalarda
 * görüneceği gözden kaçmasın).
 */
export function formatRecurrence(weekdays: readonly Weekday[], endDate?: string, referenceKey?: string): string {
  const days = formatWeekdays(weekdays);
  if (normalizeWeekdays(weekdays).length === 0) return days;
  return `${days} · ${endDate ? formatRecurrenceEnd(endDate, referenceKey) : "süresiz"}`;
}

/** `fromKey` dahil, seçili günlere denk gelen `count`. gün (1'den başlar); gün yoksa undefined. */
export function nthOccurrence(weekdays: readonly Weekday[], fromKey: string, count: number): string | undefined {
  const days = normalizeWeekdays(weekdays);
  if (days.length === 0 || count < 1) return undefined;
  // Tam haftaları atla, kalan örnekleri gün gün say.
  const fullWeeks = Math.floor((count - 1) / days.length);
  let remaining = count - fullWeeks * days.length;
  let key = addDaysToKey(fromKey, fullWeeks * 7);
  for (;;) {
    if (days.includes(getWeekday(key)) && --remaining === 0) return key;
    key = addDaysToKey(key, 1);
  }
}

/** `fromKey`–`untilKey` (ikisi dahil) arasında seçili günlere denk gelen gün sayısı. */
export function countOccurrences(weekdays: readonly Weekday[], fromKey: string, untilKey: string): number {
  const days = normalizeWeekdays(weekdays);
  if (days.length === 0 || untilKey < fromKey) return 0;
  const span = Math.round((fromDateKey(untilKey).getTime() - fromDateKey(fromKey).getTime()) / 86_400_000) + 1;
  const fullWeeks = Math.floor(span / 7);
  let count = fullWeeks * days.length;
  for (let key = addDaysToKey(fromKey, fullWeeks * 7); key <= untilKey; key = addDaysToKey(key, 1)) {
    if (days.includes(getWeekday(key))) count += 1;
  }
  return count;
}

/** Ay ekler; hedef ayda o gün yoksa ayın son gününe sabitlenir (31 Ocak + 1 ay = 28/29 Şubat). */
export function addMonthsToKey(dateKey: string, months: number): string {
  const { year, month, day } = splitDateKey(dateKey);
  const target = new Date(year, month - 1 + months, 1, 12);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0, 12).getDate();
  target.setDate(Math.min(day, lastDay));
  return toDateKey(target);
}

export type RecurrenceEndPreset = { label: string; endDate: string };

/**
 * `startKey` gününden başlayan tekrar için hazır bitiş seçenekleri. En az bir örnek içermeyenler ve
 * önceki bir seçenekle aynı güne düşenler atlanır (ör. Aralık'ta "Bu ay" ile "Bu yıl").
 */
export function recurrenceEndPresets(startKey: string, weekdays: readonly Weekday[]): RecurrenceEndPreset[] {
  const { year, month } = splitDateKey(startKey);
  const candidates: RecurrenceEndPreset[] = [
    { label: "Bu hafta", endDate: addDaysToKey(startKey, 7 - getWeekday(startKey)) },
    { label: "Bu ay", endDate: toDateKey(new Date(year, month, 0, 12)) },
    { label: "3 ay", endDate: addDaysToKey(addMonthsToKey(startKey, 3), -1) },
    { label: "Bu yıl", endDate: `${year}-12-31` },
  ];
  const seen = new Set<string>();
  return candidates.filter(preset => {
    if (seen.has(preset.endDate) || countOccurrences(weekdays, startKey, preset.endDate) === 0) return false;
    seen.add(preset.endDate);
    return true;
  });
}

/** "YYYY-AA-GG" anahtarları sözlük sırasıyla karşılaştırılabilir. */
export function recurrenceAppliesOn(rule: RecurringPlan, dateKey: string): boolean {
  if (dateKey < rule.startDate) return false;
  if (rule.endDate && dateKey > rule.endDate) return false;
  return rule.weekdays.includes(getWeekday(dateKey));
}

/** Kuralın o günkü örneğinin kimliği: her okumada aynı, sunucuya gönderilebilir UUID. */
export function recurringInstanceId(ruleId: string, dateKey: string): string {
  return uuidFromString(`${ruleId}@${dateKey}`);
}

export function createRecurringInstance(rule: RecurringPlan, dateKey: string): PlanBlock {
  return { ...rule.block, id: recurringInstanceId(rule.id, dateKey), recurringId: rule.id };
}

/**
 * Günün kayıtlı planına, o gün geçerli olan ve henüz işlenmemiş kuralların örneklerini ekler.
 * Kayıtlı plan değişmez; yeni bir nesne döner.
 */
export function applyRecurringPlans(plan: DayPlanData, rules: readonly RecurringPlan[], dateKey: string): DayPlanData {
  const handled = new Set(plan.handledRecurring ?? []);
  plan.activities.forEach(block => {
    if (block.recurringId) handled.add(block.recurringId);
  });
  const instances = rules
    .filter(rule => !handled.has(rule.id) && recurrenceAppliesOn(rule, dateKey))
    .map(rule => createRecurringInstance(rule, dateKey));
  if (instances.length === 0) return plan;
  return { ...plan, activities: sortBlocks([...plan.activities, ...instances]) };
}

/**
 * Kuralı `dateKey` gününden itibaren değiştirir. Kural daha önce başladıysa eski kural bir gün önce kapanır
 * ve yeni kimlikli bir kural açılır (geçmiş günler eski haliyle kalır). `weekdays` boşsa kural bu günden
 * itibaren sona erer. `endDate` sonraki kuralın bitişidir (yoksa süresiz). Dönen `ruleId`, bu günden sonraki
 * geçerli kuralın kimliğidir (yoksa undefined).
 */
export function updateRecurringPlanFrom(
  rules: readonly RecurringPlan[],
  ruleId: string,
  dateKey: string,
  change: { block: RecurringPlanBlock; weekdays: readonly Weekday[]; endDate?: string } | null,
  createId: () => string
): { rules: RecurringPlan[]; ruleId?: string } {
  const rule = rules.find(item => item.id === ruleId);
  if (!rule) return { rules: [...rules] };
  const weekdays = change ? normalizeWeekdays(change.weekdays) : [];
  const others = rules.filter(item => item.id !== ruleId);
  const startsToday = dateKey <= rule.startDate;
  const closed: RecurringPlan[] = startsToday ? [] : [{ ...rule, endDate: addDaysToKey(dateKey, -1) }];
  if (!change || weekdays.length === 0) return { rules: [...others, ...closed] };

  const next: RecurringPlan = {
    id: startsToday ? rule.id : createId(),
    block: change.block,
    weekdays,
    startDate: startsToday ? rule.startDate : dateKey,
    ...(change.endDate ? { endDate: change.endDate } : {}),
  };
  return { rules: [...others, ...closed, next], ruleId: next.id };
}

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;

/** Depodan okunan bilinmeyen değeri güvenle kural listesine çevirir; bozuk kurallar atılır. */
export function normalizeRecurringPlans(value: unknown): RecurringPlan[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): RecurringPlan[] => {
    if (!item || typeof item !== "object") return [];
    const rule = item as Record<string, unknown>;
    if (typeof rule.id !== "string" || typeof rule.startDate !== "string" || !dateKeyPattern.test(rule.startDate))
      return [];
    const weekdays = Array.isArray(rule.weekdays)
      ? normalizeWeekdays(rule.weekdays.filter((day): day is number => typeof day === "number"))
      : [];
    if (weekdays.length === 0) return [];
    const block = rule.block as Record<string, unknown> | undefined;
    if (!block || typeof block.title !== "string" || !block.title.trim()) return [];
    const start = typeof block.start === "string" ? block.start : undefined;
    const end = typeof block.end === "string" ? block.end : undefined;
    const timed = isTimed({ start, end }) && (parseClock(end) ?? 0) > (parseClock(start) ?? 0);
    if (!timed && (start !== undefined || end !== undefined)) return [];
    const link = normalizeLink(block.link);
    const target = normalizeTarget(block.target);
    const endDate = typeof rule.endDate === "string" && dateKeyPattern.test(rule.endDate) ? rule.endDate : undefined;
    return [
      {
        id: rule.id,
        block: {
          title: block.title,
          category: typeof block.category === "string" ? block.category : "Genel",
          ...(timed ? { start, end } : {}),
          ...(link ? { link } : {}),
          ...(target ? { target } : {}),
        },
        weekdays,
        startDate: rule.startDate,
        ...(endDate ? { endDate } : {}),
      },
    ];
  });
}

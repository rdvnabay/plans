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
export function applyRecurringPlans(
  plan: DayPlanData,
  rules: readonly RecurringPlan[],
  dateKey: string
): DayPlanData {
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
 * itibaren sona erer. Dönen `ruleId`, bu günden sonraki geçerli kuralın kimliğidir (yoksa undefined).
 */
export function updateRecurringPlanFrom(
  rules: readonly RecurringPlan[],
  ruleId: string,
  dateKey: string,
  change: { block: RecurringPlanBlock; weekdays: readonly Weekday[] } | null,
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
    ...(rule.endDate ? { endDate: rule.endDate } : {}),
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

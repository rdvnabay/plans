/**
 * Gün akışı: günün planlarını ve alan kayıtlarını tek zaman çizelgesinde birleştirir. Bir kayıt aynı alandaki
 * (ve kimliği biliniyorsa aynı kitap/dil/branştaki) planı karşılar; hiçbir planı karşılamayan kayıt "ekstra"dır.
 * Mobil "Bugün" ve "Aktiviteler" kullanır. Bağ henüz kalıcı değildir; her çizimde yeniden çıkarılır.
 */

import type { DayActivity } from "./day-activities";
import { getBlockMinutes, isTimed, parseClock, sortBlocks, type PlanBlock, type PlanTarget } from "./day-plan";

/**
 * - `pending`: bekliyor
 * - `partial`: kaydı var ama hedefe ulaşmadı
 * - `fulfilled`: kayıtlarla karşılandı
 * - `done`: elle tamamlandı
 * - `missed`: saati geçti, kaydı yok
 */
export type DayFeedPlanStatus = "pending" | "partial" | "fulfilled" | "done" | "missed";

export type DayFeedPlanItem = {
  kind: "plan";
  block: PlanBlock;
  status: DayFeedPlanStatus;
  /** Bu planı karşılayan kayıtlar, eskiden yeniye. */
  activities: DayActivity[];
  /** Hedefli planlarda kayıtlardan toplanan miktar. */
  progress?: { value: number; target: PlanTarget };
};

export type DayFeedExtraItem = { kind: "extra"; activity: DayActivity };

export type DayFeedItem = DayFeedPlanItem | DayFeedExtraItem;

export type DayFeedSummary = {
  plans: number;
  /** Elle ya da kayıtla tamamlanan planlar. */
  completedPlans: number;
  extras: number;
  loggedMinutes: number;
};

export type DayFeed = {
  /** Saatli planlar ve ekstra kayıtlar, saat sırasıyla. */
  timeline: DayFeedItem[];
  /** Saatsiz ("gün içinde") planlar, eklenme sırasıyla. */
  anytime: DayFeedPlanItem[];
  summary: DayFeedSummary;
};

/** Süre planı, planlanan sürenin bu oranı kayda geçince karşılanmış sayılır. */
export const DURATION_FULFILL_RATIO = 0.8;

const MINUTES_PER_DAY = 24 * 60;
/** Saatsiz planın bir kayda "uzaklığı"; uzak saatli plan yerine gün içinde planı seçtirir. */
const ANYTIME_DISTANCE = 12 * 60;

/** Yerel saatle gün içindeki dakika; geçersizse null. */
export function minutesOfIso(iso: string): number | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.getHours() * 60 + date.getMinutes();
}

function canFulfill(block: PlanBlock, activity: DayActivity): boolean {
  const link = block.link;
  if (!link || link.module !== activity.module) return false;
  // Kimliklerden biri bilinmiyorsa (ör. sınav kaydı konu, plan ders tutar) alan eşleşmesi yeter.
  return !activity.refId || !link.refId || link.refId === activity.refId;
}

function distance(block: PlanBlock, minute: number | null): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null || minute === null) return ANYTIME_DISTANCE;
  if (minute >= start && minute < end) return 0;
  return Math.min(Math.abs(minute - start), Math.abs(minute - end));
}

function targetProgress(target: PlanTarget, activities: readonly DayActivity[]): number {
  return activities.reduce(
    (sum, activity) => sum + (activity.amount?.unit === target.unit ? activity.amount.value : 0),
    0
  );
}

function isSatisfied(block: PlanBlock, activities: readonly DayActivity[]): boolean {
  if (activities.length === 0) return false;
  if (block.target) {
    return targetProgress(block.target, activities) >= block.target.value;
  }
  if (isTimed(block)) {
    const logged = activities.reduce((sum, activity) => sum + Math.max(0, activity.durationMinutes), 0);
    return logged >= getBlockMinutes(block) * DURATION_FULFILL_RATIO;
  }
  return true;
}

function toPlanItem(block: PlanBlock, activities: DayActivity[], nowMinutes: number): DayFeedPlanItem {
  const item: DayFeedPlanItem = { kind: "plan", block, status: "pending", activities };
  if (block.target) {
    if (activities.length) item.progress = { value: targetProgress(block.target, activities), target: block.target };
  }
  if (block.done) item.status = "done";
  else if (isSatisfied(block, activities)) item.status = "fulfilled";
  else if (activities.length) item.status = "partial";
  else {
    const end = parseClock(block.end);
    const passed = isTimed(block) ? end !== null && end <= nowMinutes : nowMinutes >= MINUTES_PER_DAY;
    if (passed) item.status = "missed";
  }
  return item;
}

/**
 * Planları ve kayıtları birleştirir. `nowMinutes` günün o anki dakikasıdır; geçmiş günler için
 * `24 * 60` verilir (biten her plan "kaçan" sayılır), gelecek günler için `-1`.
 *
 * Her kayıt en çok bir planı karşılar. `planBlockId` taşıyan kayıt doğrudan o plana bağlanır (genel plan
 * dahil). Diğerlerinde aday planlar arasında sırasıyla: kimliği tam eşleşen, henüz
 * karşılanmamış ve saati kayda en yakın olan seçilir.
 */
export function buildDayFeed(
  blocks: readonly PlanBlock[],
  activities: readonly DayActivity[],
  nowMinutes: number
): DayFeed {
  const sortedBlocks = sortBlocks(blocks);
  const sortedActivities = [...activities].sort(
    (first, second) => Date.parse(first.occurredAt) - Date.parse(second.occurredAt)
  );
  const linked = new Map<string, DayActivity[]>(sortedBlocks.map(block => [block.id, []]));
  const extras: DayActivity[] = [];

  for (const activity of sortedActivities) {
    // Kayıt girilirken plana bağlandıysa tahmin yapılmaz; plan silinmişse tahmine düşer.
    const pinned = activity.planBlockId ? linked.get(activity.planBlockId) : undefined;
    if (pinned) {
      pinned.push(activity);
      continue;
    }
    const minute = minutesOfIso(activity.occurredAt);
    const ranked = sortedBlocks
      .filter(block => canFulfill(block, activity))
      .map(block => ({
        block,
        rank: [
          activity.refId && block.link?.refId === activity.refId ? 0 : 1,
          block.done || isSatisfied(block, linked.get(block.id) ?? []) ? 1 : 0,
          distance(block, minute),
        ],
      }))
      .sort(
        (first, second) =>
          first.rank[0]! - second.rank[0]! || first.rank[1]! - second.rank[1]! || first.rank[2]! - second.rank[2]!
      );
    const chosen = ranked[0]?.block;
    if (chosen) linked.get(chosen.id)!.push(activity);
    else extras.push(activity);
  }

  const planItems = sortedBlocks.map(block => toPlanItem(block, linked.get(block.id) ?? [], nowMinutes));
  const timedItems = planItems.filter(item => isTimed(item.block));
  const position = (item: DayFeedItem) =>
    item.kind === "plan"
      ? (parseClock(item.block.start) ?? MINUTES_PER_DAY)
      : (minutesOfIso(item.activity.occurredAt) ?? MINUTES_PER_DAY);
  // Kararlı sıralama: aynı dakikada plan, kayıttan önce gelir.
  const timeline: DayFeedItem[] = [
    ...timedItems,
    ...extras.map(activity => ({ kind: "extra" as const, activity })),
  ].sort((first, second) => position(first) - position(second));

  return {
    timeline,
    anytime: planItems.filter(item => !isTimed(item.block)),
    summary: {
      plans: planItems.length,
      completedPlans: planItems.filter(item => item.status === "done" || item.status === "fulfilled").length,
      extras: extras.length,
      loggedMinutes: activities.reduce((sum, activity) => sum + Math.max(0, Math.round(activity.durationMinutes)), 0),
    },
  };
}

/** Tamamlanmış sayılan plan (elle ya da kayıtla). */
export function isFeedPlanComplete(item: Pick<DayFeedPlanItem, "status">): boolean {
  return item.status === "done" || item.status === "fulfilled";
}

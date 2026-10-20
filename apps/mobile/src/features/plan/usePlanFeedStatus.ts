import { buildDayFeed, isFeedPlanComplete, type DayFeedPlanItem, type PlanBlock } from "@personalhub/shared";
import { useDayActivities } from "@/features/activity/api";

const PAST_DAY_MINUTES = 24 * 60;

type PlanFeedStatus = {
  /** Planın kayıtlardan türetilen durumu ve ilerlemesi; kayıtlar yoksa undefined (yalnız elle işaret geçerli). */
  itemFor: (blockId: string) => DayFeedPlanItem | undefined;
  /** Elle işaretlenmiş ya da kayıtla karşılanmış plan tamamlanmış sayılır (Bugün akışıyla aynı kural). */
  isComplete: (block: PlanBlock) => boolean;
};

/** Seçili günün planlarını o günün kayıtlarıyla birleştirir; Plan ekranı tamamlamayı Bugün gibi kayıtlardan görür. */
export function usePlanFeedStatus(
  dateKey: string,
  todayKey: string,
  blocks: readonly PlanBlock[],
  nowMinutes: number
): PlanFeedStatus {
  // Gelecek günün kaydı olmaz; istek atılmaz.
  const activities = useDayActivities(dateKey, { enabled: dateKey <= todayKey });
  // Kayıtlar gelmeden akış kurulmaz: boş listeyle geçmiş planlar yanlışlıkla "kaçırıldı" görünürdü.
  const feed = activities.data
    ? buildDayFeed(blocks, activities.data, dateKey === todayKey ? nowMinutes : PAST_DAY_MINUTES)
    : undefined;
  const items = new Map(
    feed
      ? [...feed.timeline, ...feed.anytime].flatMap(item =>
          item.kind === "plan" ? [[item.block.id, item] as const] : []
        )
      : []
  );
  const itemFor = (blockId: string) => items.get(blockId);
  const isComplete = (block: PlanBlock) => {
    const item = itemFor(block.id);
    return block.done === true || (item !== undefined && isFeedPlanComplete(item));
  };
  return { itemFor, isComplete };
}

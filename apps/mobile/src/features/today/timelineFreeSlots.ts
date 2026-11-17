import { getBlockMinutes, minutesOfIso, parseClock, type DayFeedItem } from "@personalhub/shared";
import type { TodayCourseBreakMeta } from "@/features/courses";

const MIN_FREE_SLOT_MINUTES = 20;
const END_OF_DAY_MINUTES = 23 * 60;

export type TimelineFreeSlot = {
  id: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  suggestedDuration: number;
  isNow: boolean;
  isTail: boolean;
};

export type TimelineSlotEntry =
  | { kind: "free"; slot: TimelineFreeSlot }
  | { kind: "item"; item: DayFeedItem; startMinutes: number | null; endMinutes: number | null };

type BuildTimelineSlotsOptions = {
  timeline: readonly DayFeedItem[];
  showFreeSlots: boolean;
  isToday: boolean;
  isPast: boolean;
  nowMinutes: number | undefined;
  wakeMinutes: number;
  courseMetaByBlockId?: ReadonlyMap<string, TodayCourseBreakMeta>;
};

/**
 * Saatlik akış öğeleri arasına (>= 20 dk) boş vakit slotlarını yerleştirir.
 * Bugünde şu anki dakikayı, geçmiş günlerde ise yalnızca öğe bulunan günlerde uyanış saatini başlangıç alır.
 */
export function buildTimelineSlots({
  timeline,
  showFreeSlots,
  isToday,
  isPast,
  nowMinutes,
  wakeMinutes,
  courseMetaByBlockId,
}: BuildTimelineSlotsOptions): TimelineSlotEntry[] {
  const entries: TimelineSlotEntry[] = [];
  const effectiveNow =
    showFreeSlots && isToday && !isPast && nowMinutes !== undefined && nowMinutes >= 0 && nowMinutes < 24 * 60
      ? Math.min(23 * 60 + 55, Math.ceil(nowMinutes / 5) * 5)
      : null;
  const pastMorningStart = showFreeSlots && isPast ? wakeMinutes : null;

  let prevEnd: number | null = null;

  for (const item of timeline) {
    let itemStart: number | null = null;
    let itemEnd: number | null = null;

    if (item.kind === "plan") {
      const block = item.block;
      itemStart = parseClock(block.start);
      const rawEnd = parseClock(block.end);
      const courseMeta = courseMetaByBlockId?.get(block.id);
      const breakEnd =
        courseMeta && courseMeta.breakDurationMinutes > 0 && courseMeta.breakEndTime
          ? parseClock(courseMeta.breakEndTime)
          : null;
      itemEnd = breakEnd ?? rawEnd ?? (itemStart !== null ? itemStart + (getBlockMinutes(block) || 30) : null);
    } else {
      itemStart = minutesOfIso(item.activity.occurredAt);
      if (itemStart !== null) {
        itemEnd = itemStart + Math.max(15, Math.round(item.activity.durationMinutes || 15));
      }
    }

    if (showFreeSlots && itemStart !== null) {
      if (prevEnd === null) {
        const morningAnchor = effectiveNow ?? pastMorningStart;
        if (morningAnchor !== null && itemStart - morningAnchor >= MIN_FREE_SLOT_MINUTES) {
          const gap = itemStart - morningAnchor;
          entries.push({
            kind: "free",
            slot: {
              id: `free-now-${morningAnchor}-${itemStart}`,
              startMinutes: morningAnchor,
              endMinutes: itemStart,
              durationMinutes: gap,
              suggestedDuration: gap <= 60 ? gap : 45,
              isNow: effectiveNow !== null,
              isTail: false,
            },
          });
        }
      } else {
        const gapStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
        if (itemStart - gapStart >= MIN_FREE_SLOT_MINUTES) {
          const gap = itemStart - gapStart;
          const isNow = effectiveNow !== null && prevEnd <= effectiveNow && itemStart > effectiveNow;
          entries.push({
            kind: "free",
            slot: {
              id: `free-gap-${gapStart}-${itemStart}`,
              startMinutes: gapStart,
              endMinutes: itemStart,
              durationMinutes: gap,
              suggestedDuration: gap <= 60 ? gap : 45,
              isNow,
              isTail: false,
            },
          });
        }
      }
    }

    entries.push({ kind: "item", item, startMinutes: itemStart, endMinutes: itemEnd });

    if (itemEnd !== null) {
      prevEnd = prevEnd === null ? itemEnd : Math.max(prevEnd, itemEnd);
    } else if (itemStart !== null) {
      const fallbackEnd = itemStart + 30;
      prevEnd = prevEnd === null ? fallbackEnd : Math.max(prevEnd, fallbackEnd);
    }
  }

  if (showFreeSlots && timeline.length > 0 && prevEnd !== null) {
    const tailStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
    if (END_OF_DAY_MINUTES - tailStart >= MIN_FREE_SLOT_MINUTES) {
      const gap = END_OF_DAY_MINUTES - tailStart;
      const isNow = effectiveNow !== null && prevEnd <= effectiveNow;
      entries.push({
        kind: "free",
        slot: {
          id: `free-tail-${tailStart}`,
          startMinutes: tailStart,
          endMinutes: END_OF_DAY_MINUTES,
          durationMinutes: gap,
          suggestedDuration: Math.min(45, gap),
          isNow,
          isTail: true,
        },
      });
    }
  }

  return entries;
}

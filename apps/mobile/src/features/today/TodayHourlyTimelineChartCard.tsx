import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  buildDayFeed,
  formatClock,
  formatDuration,
  formatTarget,
  formatTimeOfDay,
  getBlockMinutes,
  isFeedPlanComplete,
  minutesOfIso,
  parseClock,
  type DayActivity,
  type DayFeed,
  type DayFeedItem,
  type PlanBlock,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { canDeleteActivity, metaFor } from "@/features/activity";
import type { TodayCourseBreakMeta } from "@/features/courses";
import { mobileTheme, themedStyles } from "@/theme";

type HourlyBlock = {
  id: string;
  timeRange: string;
  title: string;
  area: string;
  durationMinutes: number;
  status: "past" | "current" | "future";
  isDone: boolean;
  icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_HOURLY: HourlyBlock[] = [
  {
    id: "h1",
    timeRange: "08:00 - 08:45",
    title: "Sabah Rutini, Esneme & Kahvaltı",
    area: "Sağlık",
    durationMinutes: 45,
    status: "past",
    isDone: true,
    icon: "sunny-outline",
  },
  {
    id: "h2",
    timeRange: "09:30 - 11:00",
    title: "TYT Matematik Problem Çözümü",
    area: "Sınav",
    durationMinutes: 90,
    status: "current",
    isDone: false,
    icon: "school-outline",
  },
  {
    id: "h3",
    timeRange: "12:30 - 13:15",
    title: "Öğle Molası & Açık Hava Yürüyüşü",
    area: "Spor",
    durationMinutes: 45,
    status: "future",
    isDone: false,
    icon: "walk-outline",
  },
  {
    id: "h4",
    timeRange: "14:30 - 16:00",
    title: "İngilizce B2 Kelime & Dinleme Pratiği",
    area: "Dil",
    durationMinutes: 90,
    status: "future",
    isDone: false,
    icon: "chatbubble-ellipses-outline",
  },
  {
    id: "h5",
    timeRange: "21:00 - 22:00",
    title: "Kitap Okuma & Gün Sonu Analizi",
    area: "Kitap",
    durationMinutes: 60,
    status: "future",
    isDone: false,
    icon: "book-outline",
  },
];

function getBlockMeta(block: PlanBlock): { icon: keyof typeof Ionicons.glyphMap; area: string } {
  if (block.link?.module) {
    const meta = metaFor(block.link.module);
    return { icon: meta.icon as keyof typeof Ionicons.glyphMap, area: meta.name };
  }
  const cat = (block.category || "").toLowerCase();
  if (cat.includes("sağlık") || cat.includes("spor") || cat.includes("fitness")) {
    return { icon: "walk-outline", area: block.category || "Spor" };
  }
  if (cat.includes("sınav") || cat.includes("çalışma") || cat.includes("ders")) {
    return { icon: "school-outline", area: block.category || "Sınav" };
  }
  if (cat.includes("dil") || cat.includes("ingilizce")) {
    return { icon: "chatbubble-ellipses-outline", area: block.category || "Dil" };
  }
  if (cat.includes("kitap") || cat.includes("oku")) {
    return { icon: "book-outline", area: block.category || "Kitap" };
  }
  if (cat.includes("kod") || cat.includes("yazılım") || cat.includes("tech")) {
    return { icon: "code-slash-outline", area: block.category || "Yazılım" };
  }
  if (cat.includes("namaz") || cat.includes("islam") || cat.includes("kuran") || cat.includes("dua")) {
    return { icon: "moon-outline", area: block.category || "İbadet" };
  }
  return { icon: "sunny-outline", area: block.category || "Rutin" };
}

export interface TodayHourlyTimelineChartCardProps {
  feed?: DayFeed;
  blocks?: PlanBlock[];
  courseMetaByBlockId?: ReadonlyMap<string, TodayCourseBreakMeta>;
  nowMinutes?: number;
  currentId?: string;
  onToggleDone?: (block: PlanBlock) => void;
  onPressBlock?: (block: PlanBlock) => void;
  onPressFreeSlot?: (startMinutes: number, durationMinutes: number) => void;
  onPlan?: () => void;
  onDeleteActivity?: (activity: DayActivity) => void;
}

const MIN_FREE_SLOT_MINUTES = 20;
const END_OF_DAY_MINUTES = 23 * 60;

type FreeTimeSlot = {
  kind: "free";
  id: string;
  startMinutes: number;
  endMinutes: number | null;
  durationMinutes: number;
  suggestedDuration: number;
  isNow: boolean;
};

type TimelineRenderEntry = DayFeedItem | FreeTimeSlot;

function buildTimelineEntries(
  timeline: readonly DayFeedItem[],
  courseMetaByBlockId: ReadonlyMap<string, TodayCourseBreakMeta> | undefined,
  nowMinutes: number | undefined
): TimelineRenderEntry[] {
  const entries: TimelineRenderEntry[] = [];
  const effectiveNow =
    nowMinutes !== undefined ? Math.min(23 * 60 + 55, Math.ceil(Math.max(0, nowMinutes) / 5) * 5) : null;

  let prevEnd: number | null = null;

  for (const item of timeline) {
    let itemStart: number | null = null;
    let itemEnd: number | null = null;

    if (item.kind === "plan") {
      itemStart = parseClock(item.block.start);
      const rawEnd = parseClock(item.block.end);
      const courseMeta = courseMetaByBlockId?.get(item.block.id);
      const breakEnd =
        courseMeta && courseMeta.breakDurationMinutes > 0 && courseMeta.breakEndTime
          ? parseClock(courseMeta.breakEndTime)
          : null;
      itemEnd = breakEnd ?? rawEnd;
    } else {
      itemStart = minutesOfIso(item.activity.occurredAt);
      if (itemStart !== null) {
        itemEnd = itemStart + Math.max(15, Math.round(item.activity.durationMinutes || 15));
      }
    }

    if (itemStart !== null) {
      if (prevEnd === null) {
        if (effectiveNow !== null && itemStart - effectiveNow >= MIN_FREE_SLOT_MINUTES) {
          const gap = itemStart - effectiveNow;
          entries.push({
            kind: "free",
            id: `free-now-${effectiveNow}-${itemStart}`,
            startMinutes: effectiveNow,
            endMinutes: itemStart,
            durationMinutes: gap,
            suggestedDuration: gap <= 60 ? gap : 45,
            isNow: true,
          });
        }
      } else {
        const gapStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
        if (itemStart - gapStart >= MIN_FREE_SLOT_MINUTES) {
          const gap = itemStart - gapStart;
          const isNow = effectiveNow !== null && prevEnd <= effectiveNow && itemStart > effectiveNow;
          entries.push({
            kind: "free",
            id: `free-gap-${gapStart}-${itemStart}`,
            startMinutes: gapStart,
            endMinutes: itemStart,
            durationMinutes: gap,
            suggestedDuration: gap <= 60 ? gap : 45,
            isNow,
          });
        }
      }
    }

    entries.push(item);

    if (itemEnd !== null) {
      prevEnd = prevEnd === null ? itemEnd : Math.max(prevEnd, itemEnd);
    } else if (itemStart !== null) {
      const fallbackEnd = itemStart + 30;
      prevEnd = prevEnd === null ? fallbackEnd : Math.max(prevEnd, fallbackEnd);
    }
  }

  // Son saatli plandan sonra gün bitimine (23:00) kadar anlamlı bir boşluk varsa tek bir yuva ekle
  if (timeline.length > 0 && prevEnd !== null) {
    const tailStart = effectiveNow !== null ? Math.max(prevEnd, effectiveNow) : prevEnd;
    if (END_OF_DAY_MINUTES - tailStart >= MIN_FREE_SLOT_MINUTES) {
      const gap = END_OF_DAY_MINUTES - tailStart;
      const isNow = effectiveNow !== null && prevEnd <= effectiveNow;
      entries.push({
        kind: "free",
        id: `free-tail-${tailStart}`,
        startMinutes: tailStart,
        endMinutes: null,
        durationMinutes: gap,
        suggestedDuration: Math.min(45, gap),
        isNow,
      });
    }
  }

  return entries;
}

/**
 * Saatlik Dikey Zaman Blokları Çizelgesi:
 * Canlı zaman çizgisi, geçmiş/şimdiki/gelecek bloklar ve hızlı tamamlama.
 */
export function TodayHourlyTimelineChartCard({
  feed,
  blocks: controlledBlocks,
  courseMetaByBlockId,
  nowMinutes,
  currentId,
  onToggleDone,
  onPressBlock,
  onPressFreeSlot,
  onPlan,
  onDeleteActivity,
}: TodayHourlyTimelineChartCardProps = {}) {
  const [mockBlocks, setMockBlocks] = useState<HourlyBlock[]>(INITIAL_HOURLY);

  const isControlled = feed !== undefined || controlledBlocks !== undefined;

  // Prototip mod (Test 3)
  if (!isControlled) {
    const toggleDone = (id: string) => {
      setMockBlocks(prev => prev.map(b => (b.id === id ? { ...b, isDone: !b.isDone } : b)));
    };

    const doneCount = mockBlocks.filter(b => b.isDone).length;

    return (
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.titleGroup}>
            <View style={styles.iconBadge}>
              <Ionicons name="time" size={18} color={mobileTheme.colors.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Saatlik Akış Çizelgesi</Text>
              <Text style={styles.cardSubtitle}>Canlı zaman çizgisi ve bloklar</Text>
            </View>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {doneCount}/{mockBlocks.length} Blok Bitti
            </Text>
          </View>
        </View>

        <View style={styles.timelineContainer}>
          {mockBlocks.map(block => {
            const isCurrent = block.status === "current";

            return (
              <View key={block.id} style={styles.itemWrapper}>
                <View style={styles.timeAxisCol}>
                  <Text style={[styles.timeLabel, isCurrent && styles.timeLabelCurrent]}>
                    {block.timeRange.split(" - ")[0]}
                  </Text>
                  <View style={styles.verticalLine} />
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${block.title}, ${block.timeRange}, ${block.isDone ? "tamamlandı" : "bekliyor"}`}
                  onPress={() => toggleDone(block.id)}
                  style={[styles.blockCard, isCurrent && styles.blockCardCurrent, block.isDone && styles.blockCardDone]}
                >
                  <View style={styles.blockHeader}>
                    <View style={styles.areaBadge}>
                      <Ionicons name={block.icon} size={12} color={mobileTheme.colors.primary} />
                      <Text style={styles.areaBadgeText}>{block.area}</Text>
                    </View>

                    <View style={styles.headerRight}>
                      {isCurrent && (
                        <View style={styles.liveIndicator}>
                          <View style={styles.liveDot} />
                          <Text style={styles.liveText}>ŞU AN</Text>
                        </View>
                      )}
                      <View style={styles.durationBadge}>
                        <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                        <Text style={styles.durationText}>{block.durationMinutes} dk</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.blockBody}>
                    <Text
                      style={[
                        styles.blockTitle,
                        block.isDone && styles.blockTitleDone,
                        isCurrent && styles.blockTitleCurrent,
                      ]}
                      numberOfLines={2}
                    >
                      {block.title}
                    </Text>

                    <View style={styles.checkWrap}>
                      <Ionicons
                        name={block.isDone ? "checkmark-circle" : "ellipse-outline"}
                        size={20}
                        color={
                          block.isDone
                            ? mobileTheme.colors.success
                            : isCurrent
                              ? mobileTheme.colors.primary
                              : mobileTheme.colors.textMuted
                        }
                      />
                    </View>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </Card>
    );
  }

  // Kontrollü mod (Gerçek Today verileri)
  const activeFeed: DayFeed = feed ?? buildDayFeed(controlledBlocks ?? [], [], nowMinutes ?? 0);
  const totalCount = activeFeed.summary.plans + activeFeed.summary.extras;
  const doneCount = activeFeed.summary.completedPlans + activeFeed.summary.extras;
  const hasItems = activeFeed.timeline.length > 0 || activeFeed.anytime.length > 0;
  const timelineEntries = buildTimelineEntries(activeFeed.timeline, courseMetaByBlockId, nowMinutes);

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="time" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Saatlik Akış Çizelgesi</Text>
            <Text style={styles.cardSubtitle}>Canlı zaman çizgisi ve bloklar</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {doneCount}/{totalCount} Bitti
          </Text>
        </View>
      </View>

      {!hasItems ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-clear-outline" size={26} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyText}>Bugün için henüz plan veya aktivite bulunmuyor.</Text>
          {onPlan ? (
            <Pressable
              style={styles.emptyPlanBtn}
              onPress={onPlan}
              accessibilityRole="button"
              accessibilityLabel="Plan ekle"
            >
              <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.emptyPlanBtnText}>Plan Ekle</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={styles.timelineContainer}>
          {timelineEntries.map((item, index) => {
            if (item.kind === "free") {
              const startLabel = formatClock(item.startMinutes);
              const rangeLabel =
                item.endMinutes !== null
                  ? `${startLabel} - ${formatClock(item.endMinutes)} · ${formatDuration(item.durationMinutes)}`
                  : `${startLabel} sonrası müsait`;

              return (
                <View key={item.id} style={styles.itemWrapper}>
                  <View style={styles.timeAxisCol}>
                    <Text style={[styles.timeLabel, item.isNow && styles.timeLabelCurrent]}>{startLabel}</Text>
                    <View style={styles.verticalLine} />
                  </View>

                  <View style={styles.rightColumnWrap}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${item.isNow ? "Şu an boş vakit" : "Boş vakit"}, ${rangeLabel}, plan ekle`}
                      onPress={() => {
                        if (onPressFreeSlot) {
                          onPressFreeSlot(item.startMinutes, item.suggestedDuration);
                        } else {
                          onPlan?.();
                        }
                      }}
                      style={({ pressed }) => [
                        styles.freeSlotCard,
                        item.isNow && styles.freeSlotCardNow,
                        pressed && styles.freeSlotPressed,
                      ]}
                    >
                      <View style={styles.freeSlotLeft}>
                        <View style={[styles.freeSlotPlusBadge, item.isNow && styles.freeSlotPlusBadgeNow]}>
                          <Ionicons
                            name="add"
                            size={14}
                            color={item.isNow ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                          />
                        </View>
                        <View style={styles.freeSlotCopy}>
                          <Text style={[styles.freeSlotTitle, item.isNow && styles.freeSlotTitleNow]}>
                            {item.isNow ? "Şu an boş vakit" : "Boş vakit"}
                          </Text>
                          <Text style={styles.freeSlotRange}>{rangeLabel}</Text>
                        </View>
                      </View>

                      <View style={styles.freeSlotActionPill}>
                        <Text style={styles.freeSlotActionText}>+ Plan ekle</Text>
                      </View>
                    </Pressable>
                  </View>
                </View>
              );
            }

            if (item.kind === "extra") {
              const activity = item.activity;
              const timeLabel = formatTimeOfDay(activity.occurredAt);
              const meta = metaFor(activity.module);
              const durationMinutes = Math.round(activity.durationMinutes);
              const deletable = onDeleteActivity !== undefined && canDeleteActivity(activity);

              return (
                <View key={`extra-${activity.module}-${activity.id}-${index}`} style={styles.itemWrapper}>
                  {/* Sol Zaman ve Çizgi */}
                  <View style={styles.timeAxisCol}>
                    <Text style={styles.timeLabel}>{timeLabel}</Text>
                    <View style={styles.verticalLine} />
                  </View>

                  {/* Sağ Blok Kartı */}
                  <View style={styles.rightColumnWrap}>
                    <View style={[styles.blockCard, styles.blockCardDone]}>
                      <View style={styles.blockHeader}>
                        <View style={[styles.areaBadge, { backgroundColor: meta.tint }]}>
                          <Ionicons name={meta.icon} size={12} color={meta.color} />
                          <Text style={[styles.areaBadgeText, { color: meta.color }]}>{meta.name}</Text>
                        </View>

                        <View style={styles.headerRight}>
                          {durationMinutes > 0 ? (
                            <View style={styles.durationBadge}>
                              <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                              <Text style={styles.durationText}>{durationMinutes} dk</Text>
                            </View>
                          ) : null}

                          {deletable ? (
                            <Pressable
                              hitSlop={8}
                              accessibilityRole="button"
                              accessibilityLabel={`${activity.title} kaydını sil`}
                              onPress={() => onDeleteActivity(activity)}
                              style={styles.actionBtn}
                            >
                              <Ionicons name="trash-outline" size={14} color={mobileTheme.colors.textMuted} />
                            </Pressable>
                          ) : null}
                        </View>
                      </View>

                      <View style={styles.blockBody}>
                        <View style={styles.bodyContent}>
                          <Text style={[styles.blockTitle, styles.blockTitleDone]} numberOfLines={2}>
                            {activity.title}
                          </Text>
                          {activity.detail ? (
                            <Text numberOfLines={1} style={styles.blockDetail}>
                              {activity.detail}
                            </Text>
                          ) : null}
                        </View>

                        <View style={styles.checkWrap}>
                          <Ionicons name="checkmark-circle" size={22} color={mobileTheme.colors.success} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            }

            const block = item.block;
            const isDone = isFeedPlanComplete(item);
            const isCurrent =
              currentId === block.id ||
              (parseClock(block.start) !== null &&
                parseClock(block.end) !== null &&
                nowMinutes !== undefined &&
                nowMinutes >= parseClock(block.start)! &&
                nowMinutes < parseClock(block.end)! &&
                !isDone);

            const durationMinutes = getBlockMinutes(block) || 30;

            const timeLabel = block.start ?? "—";
            const timeRangeText =
              block.start && block.end
                ? `${block.start} - ${block.end}`
                : `Gün içinde${block.target ? ` · ${formatTarget(block.target)}` : ""}`;

            const meta = getBlockMeta(block);
            const courseMeta = courseMetaByBlockId?.get(block.id);
            const hasAttachedBreak = Boolean(courseMeta && courseMeta.breakDurationMinutes > 0);

            return (
              <View key={`plan-${block.id}`} style={styles.itemWrapper}>
                {/* Sol Zaman ve Çizgi */}
                <View style={styles.timeAxisCol}>
                  <Text style={[styles.timeLabel, isCurrent && styles.timeLabelCurrent]}>{timeLabel}</Text>
                  <View style={styles.verticalLine} />
                </View>

                {/* Sağ Blok Kartı + Varsa Yapışık Teneffüs/Mola */}
                <View style={styles.rightColumnWrap}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${block.title}, ${timeRangeText}, ${isDone ? "tamamlandı" : "bekliyor"}`}
                    onPress={() => onPressBlock?.(block)}
                    style={[
                      styles.blockCard,
                      isCurrent && styles.blockCardCurrent,
                      isDone && styles.blockCardDone,
                      hasAttachedBreak && styles.blockCardWithAttachedBreak,
                    ]}
                  >
                    <View style={styles.blockHeader}>
                      <View style={styles.areaBadge}>
                        <Ionicons name={meta.icon} size={12} color={mobileTheme.colors.primary} />
                        <Text style={styles.areaBadgeText}>
                          {courseMeta ? `${courseMeta.periodIndex}. DERS` : meta.area}
                        </Text>
                      </View>

                      <View style={styles.headerRight}>
                        {isCurrent && (
                          <View style={styles.liveIndicator}>
                            <View style={styles.liveDot} />
                            <Text style={styles.liveText}>ŞU AN</Text>
                          </View>
                        )}
                        <View style={styles.durationBadge}>
                          <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                          <Text style={styles.durationText}>{durationMinutes} dk</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.blockBody}>
                      <View style={styles.bodyContent}>
                        <Text
                          style={[
                            styles.blockTitle,
                            isDone && styles.blockTitleDone,
                            isCurrent && styles.blockTitleCurrent,
                          ]}
                          numberOfLines={2}
                        >
                          {block.title}
                        </Text>
                      </View>

                      {!courseMeta ? (
                        <Pressable
                          style={styles.checkWrap}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={isDone ? "Tamamlandı" : "Tamamla"}
                          onPress={() => onToggleDone?.(block)}
                        >
                          <Ionicons
                            name={
                              isDone
                                ? "checkmark-circle"
                                : item.status === "partial"
                                  ? "contrast-outline"
                                  : "ellipse-outline"
                            }
                            size={22}
                            color={
                              isDone
                                ? mobileTheme.colors.success
                                : item.status === "partial"
                                  ? mobileTheme.colors.primary
                                  : isCurrent
                                    ? mobileTheme.colors.primary
                                    : mobileTheme.colors.textMuted
                            }
                          />
                        </Pressable>
                      ) : (
                        <View style={styles.checkWrap}>
                          <Ionicons
                            name={isDone ? "checkmark-circle" : "ellipse-outline"}
                            size={22}
                            color={isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                          />
                        </View>
                      )}
                    </View>

                    {item.activities.length > 0 ? (
                      <View style={styles.attachedActivitiesRow}>
                        <Ionicons name="checkmark-done" size={12} color={mobileTheme.colors.success} />
                        <Text numberOfLines={1} style={styles.attachedActivitiesText}>
                          {item.activities.map(a => `${a.title}${a.detail ? ` (${a.detail})` : ""}`).join(" · ")}
                        </Text>
                      </View>
                    ) : null}

                    {block.target || item.progress ? (
                      <View style={styles.blockFooter}>
                        <View style={styles.targetBadge}>
                          <Text style={styles.targetText}>
                            {item.progress
                              ? `${item.progress.value}/${item.progress.target.value} ${formatTarget(item.progress.target)}`
                              : formatTarget(block.target!)}
                          </Text>
                        </View>
                      </View>
                    ) : null}
                  </Pressable>

                  {hasAttachedBreak && courseMeta ? (
                    <View
                      style={[
                        styles.attachedBreakRow,
                        courseMeta.isLunchBreakAfter && styles.attachedLunchRow,
                        isCurrent && styles.attachedBreakRowCurrent,
                      ]}
                    >
                      <View style={styles.attachedBreakLeft}>
                        <Ionicons
                          name={courseMeta.isLunchBreakAfter ? "restaurant-outline" : "cafe-outline"}
                          size={14}
                          color={
                            courseMeta.isLunchBreakAfter
                              ? mobileTheme.colors.onAccent
                              : mobileTheme.colors.textSecondary
                          }
                        />
                        <Text
                          style={[styles.attachedBreakTitle, courseMeta.isLunchBreakAfter && styles.attachedLunchTitle]}
                        >
                          {courseMeta.isLunchBreakAfter
                            ? `${courseMeta.breakDurationMinutes} dk Öğle Arası`
                            : `${courseMeta.breakDurationMinutes} dk Teneffüs`}
                        </Text>
                      </View>
                      <Text style={styles.attachedBreakTime}>
                        {courseMeta.breakStartTime} - {courseMeta.breakEndTime}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}

          {activeFeed.anytime.length > 0 ? (
            <View style={styles.anytimeSection}>
              <View style={styles.anytimeHeader}>
                <Ionicons name="calendar-outline" size={13} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.anytimeTitle}>Gün içinde</Text>
              </View>
              {activeFeed.anytime.map(item => {
                const block = item.block;
                const isDone = isFeedPlanComplete(item);
                const durationMinutes = getBlockMinutes(block) || 30;
                const meta = getBlockMeta(block);

                return (
                  <View key={`anytime-${block.id}`} style={styles.itemWrapper}>
                    <View style={styles.timeAxisCol}>
                      <Text style={styles.timeLabel}>—</Text>
                      <View style={styles.verticalLine} />
                    </View>

                    <View style={styles.rightColumnWrap}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${block.title}, ${isDone ? "tamamlandı" : "bekliyor"}`}
                        onPress={() => onPressBlock?.(block)}
                        style={[styles.blockCard, isDone && styles.blockCardDone]}
                      >
                        <View style={styles.blockHeader}>
                          <View style={styles.areaBadge}>
                            <Ionicons name={meta.icon} size={12} color={mobileTheme.colors.primary} />
                            <Text style={styles.areaBadgeText}>{meta.area}</Text>
                          </View>
                          <View style={styles.headerRight}>
                            <View style={styles.durationBadge}>
                              <Ionicons name="time-outline" size={11} color={mobileTheme.colors.textMuted} />
                              <Text style={styles.durationText}>{durationMinutes} dk</Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.blockBody}>
                          <View style={styles.bodyContent}>
                            <Text style={[styles.blockTitle, isDone && styles.blockTitleDone]} numberOfLines={2}>
                              {block.title}
                            </Text>
                          </View>

                          <Pressable
                            style={styles.checkWrap}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel={isDone ? "Tamamlandı" : "Tamamla"}
                            onPress={() => onToggleDone?.(block)}
                          >
                            <Ionicons
                              name={
                                isDone
                                  ? "checkmark-circle"
                                  : item.status === "partial"
                                    ? "contrast-outline"
                                    : "ellipse-outline"
                              }
                              size={22}
                              color={
                                isDone
                                  ? mobileTheme.colors.success
                                  : item.status === "partial"
                                    ? mobileTheme.colors.primary
                                    : mobileTheme.colors.textMuted
                              }
                            />
                          </Pressable>
                        </View>

                        {item.activities.length > 0 ? (
                          <View style={styles.attachedActivitiesRow}>
                            <Ionicons name="checkmark-done" size={12} color={mobileTheme.colors.success} />
                            <Text numberOfLines={1} style={styles.attachedActivitiesText}>
                              {item.activities.map(a => `${a.title}${a.detail ? ` (${a.detail})` : ""}`).join(" · ")}
                            </Text>
                          </View>
                        ) : null}

                        {block.target || item.progress ? (
                          <View style={styles.blockFooter}>
                            <View style={styles.targetBadge}>
                              <Text style={styles.targetText}>
                                {item.progress
                                  ? `${item.progress.value}/${item.progress.target.value} ${formatTarget(item.progress.target)}`
                                  : formatTarget(block.target!)}
                              </Text>
                            </View>
                          </View>
                        ) : null}
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  badge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  timelineContainer: {
    gap: 6,
  },
  itemWrapper: {
    flexDirection: "row",
    gap: 10,
  },
  timeAxisCol: {
    width: 44,
    alignItems: "center",
  },
  timeLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
  },
  timeLabelCurrent: {
    color: mobileTheme.colors.primary,
    fontWeight: "800",
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginVertical: 4,
  },
  rightColumnWrap: {
    flex: 1,
    marginBottom: 6,
  },
  freeSlotCard: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
    backgroundColor: "transparent",
  },
  freeSlotCardNow: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  freeSlotPressed: {
    opacity: 0.75,
  },
  freeSlotLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  freeSlotPlusBadge: {
    width: 24,
    height: 24,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  freeSlotPlusBadgeNow: {
    backgroundColor: mobileTheme.colors.primary,
  },
  freeSlotCopy: {
    flex: 1,
    gap: 1,
  },
  freeSlotTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  freeSlotTitleNow: {
    color: mobileTheme.colors.primaryDeep,
  },
  freeSlotRange: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  freeSlotActionPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  freeSlotActionText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  blockCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
  },
  blockCardWithAttachedBreak: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  attachedBreakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderBottomLeftRadius: mobileTheme.radius.md,
    borderBottomRightRadius: mobileTheme.radius.md,
  },
  attachedLunchRow: {
    backgroundColor: mobileTheme.colors.accentSoft,
    borderColor: mobileTheme.colors.accent,
  },
  attachedBreakRowCurrent: {
    borderColor: mobileTheme.colors.primary,
  },
  attachedBreakLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  attachedBreakTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  attachedLunchTitle: {
    color: mobileTheme.colors.onAccent,
  },
  attachedBreakTime: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  blockCardCurrent: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  blockCardDone: {
    opacity: 0.65,
    backgroundColor: mobileTheme.colors.surface,
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  areaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtn: {
    width: 26,
    height: 26,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  durationText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  liveText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "800",
    color: mobileTheme.colors.onPrimary,
  },
  blockBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  bodyContent: {
    flex: 1,
    gap: 2,
  },
  blockTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  blockTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  blockTitleCurrent: {
    color: mobileTheme.colors.primary,
  },
  checkWrap: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  blockFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  targetBadge: {
    backgroundColor: mobileTheme.colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  targetText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  attachedActivitiesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  attachedActivitiesText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  blockDetail: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  anytimeSection: {
    marginTop: 10,
    gap: 8,
  },
  anytimeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 4,
    paddingVertical: 2,
  },
  anytimeTitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 8,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  emptyPlanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  emptyPlanBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
}));

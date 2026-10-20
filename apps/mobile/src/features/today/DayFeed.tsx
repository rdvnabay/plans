import { Fragment } from "react";
import { Text, View } from "react-native";
import {
  formatClock,
  minutesOfIso,
  parseClock,
  type DayFeed as DayFeedData,
  type DayActivity,
  type DayFeedItem,
  type DayFeedPlanItem,
  type PlanBlock,
} from "@personalhub/shared";
import { ActivityRow } from "@/features/activity/ActivityRow";
import { BlockRow } from "@/features/plan/BlockRow";
import { mobileTheme, themedStyles } from "@/theme";

export type DayFeedPlanHandlers = {
  onToggleDone: (block: PlanBlock) => void;
  onDelete: (block: PlanBlock) => void;
  onPress: (block: PlanBlock) => void;
};

type DayFeedProps = {
  feed: DayFeedData;
  /** Bugün için verilir; "şimdi" çizgisi bu dakikaya çizilir. */
  nowMinutes?: number;
  currentId?: string;
  /** En son yapılanlar (gün sonuna yakın olanlar) üstte listelenir. */
  latestFirst?: boolean;
  /** Verilmezse planlar salt okunur gösterilir (geçmiş günler). */
  handlers?: DayFeedPlanHandlers;
  /** Kayda dokununca (ayrıntı paneli). */
  onActivityPress?: (activity: DayActivity) => void;
  /** Verilirse silinebilen kayıtların sağında çöp kutusu çıkar (geçmiş günlerde verilmez). */
  onActivityDelete?: (activity: DayActivity) => void;
};

const positionOf = (item: DayFeedItem) =>
  item.kind === "plan" ? (parseClock(item.block.start) ?? 0) : (minutesOfIso(item.activity.occurredAt) ?? 0);

/**
 * Gün akışı: saatli planlar ve plansız (ekstra) kayıtlar saat sırasıyla (`latestFirst` ile en geç saat üstte),
 * planı karşılayan kayıtlar planın altında; en sonda saatsiz ("gün içinde") planlar.
 */
export function DayFeed({
  feed,
  nowMinutes,
  currentId,
  latestFirst = false,
  handlers,
  onActivityPress,
  onActivityDelete,
}: DayFeedProps) {
  const timeline = latestFirst ? [...feed.timeline].reverse() : feed.timeline;
  const nowIndex =
    nowMinutes === undefined || timeline.length === 0
      ? -1
      : (() => {
          const index = timeline.findIndex(item =>
            latestFirst ? positionOf(item) <= nowMinutes : positionOf(item) > nowMinutes
          );
          return index === -1 ? timeline.length : index;
        })();

  return (
    <View style={styles.feed}>
      {timeline.map((item, index) => (
        <Fragment
          key={item.kind === "plan" ? `plan-${item.block.id}` : `extra-${item.activity.module}-${item.activity.id}`}
        >
          {index === nowIndex ? <NowLine minutes={nowMinutes!} /> : null}
          {item.kind === "plan" ? (
            <PlanItem
              item={item}
              isCurrent={item.block.id === currentId}
              latestFirst={latestFirst}
              handlers={handlers}
              onActivityPress={onActivityPress}
              onActivityDelete={onActivityDelete}
            />
          ) : (
            <View style={styles.extra}>
              <ActivityRow
                item={item.activity}
                {...(onActivityPress ? { onPress: onActivityPress } : {})}
                {...(onActivityDelete ? { onDelete: onActivityDelete } : {})}
              />
            </View>
          )}
        </Fragment>
      ))}
      {nowIndex === timeline.length ? <NowLine minutes={nowMinutes!} /> : null}

      {feed.anytime.length ? (
        <>
          <Text accessibilityRole="header" style={styles.groupTitle}>
            Gün içinde
          </Text>
          {feed.anytime.map(item => (
            <PlanItem
              key={`plan-${item.block.id}`}
              item={item}
              isCurrent={false}
              handlers={handlers}
              onActivityPress={onActivityPress}
              onActivityDelete={onActivityDelete}
            />
          ))}
        </>
      ) : null}
    </View>
  );
}

function PlanItem({
  item,
  isCurrent,
  latestFirst = false,
  handlers,
  onActivityPress,
  onActivityDelete,
}: {
  item: DayFeedPlanItem;
  isCurrent: boolean;
  latestFirst?: boolean;
  handlers?: DayFeedPlanHandlers;
  onActivityPress?: DayFeedProps["onActivityPress"];
  onActivityDelete?: DayFeedProps["onActivityDelete"];
}) {
  const { block } = item;
  const activities = latestFirst ? [...item.activities].reverse() : item.activities;
  return (
    <View style={styles.planItem}>
      <BlockRow
        block={block}
        isCurrent={isCurrent}
        status={item.status}
        progress={item.progress}
        {...(handlers
          ? {
              onToggleDone: () => handlers.onToggleDone(block),
              onDelete: () => handlers.onDelete(block),
              onPress: () => handlers.onPress(block),
            }
          : {})}
      />
      {activities.map(activity => (
        <ActivityRow
          key={`${activity.module}-${activity.id}`}
          item={activity}
          nested
          {...(onActivityPress ? { onPress: onActivityPress } : {})}
          {...(onActivityDelete ? { onDelete: onActivityDelete } : {})}
        />
      ))}
    </View>
  );
}

function NowLine({ minutes }: { minutes: number }) {
  const label = formatClock(minutes);
  return (
    <View style={styles.now} accessible accessibilityLabel={`Şimdi, ${label}`}>
      <View style={styles.nowRule} />
      <Text style={styles.nowText}>Şimdi {label}</Text>
      <View style={styles.nowRule} />
    </View>
  );
}

const styles = themedStyles(() => ({
  feed: { gap: 8 },
  planItem: { gap: 2 },
  extra: {
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  groupTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, marginTop: 8 },
  now: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  nowRule: { flex: 1, height: 1, backgroundColor: mobileTheme.colors.primary },
  nowText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
}));

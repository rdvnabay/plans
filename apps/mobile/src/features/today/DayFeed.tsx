import { Fragment } from "react";
import { Text, View } from "react-native";
import { formatClock, minutesOfIso, parseClock, type DayFeed as DayFeedData, type DayFeedItem, type DayFeedPlanItem, type PlanBlock } from "@personalhub/shared";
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
  /** Verilmezse planlar salt okunur gösterilir (geçmiş günler). */
  handlers?: DayFeedPlanHandlers;
};

const positionOf = (item: DayFeedItem) =>
  item.kind === "plan" ? (parseClock(item.block.start) ?? 0) : (minutesOfIso(item.activity.occurredAt) ?? 0);

/**
 * Gün akışı: saatli planlar ve plansız (ekstra) kayıtlar saat sırasıyla, planı karşılayan kayıtlar planın
 * altında; en sonda saatsiz ("gün içinde") planlar.
 */
export function DayFeed({ feed, nowMinutes, currentId, handlers }: DayFeedProps) {
  const nowIndex =
    nowMinutes === undefined || feed.timeline.length === 0
      ? -1
      : (() => {
          const index = feed.timeline.findIndex(item => positionOf(item) > nowMinutes);
          return index === -1 ? feed.timeline.length : index;
        })();

  return (
    <View style={styles.feed}>
      {feed.timeline.map((item, index) => (
        <Fragment key={item.kind === "plan" ? `plan-${item.block.id}` : `extra-${item.activity.module}-${item.activity.id}`}>
          {index === nowIndex ? <NowLine minutes={nowMinutes!} /> : null}
          {item.kind === "plan" ? (
            <PlanItem item={item} isCurrent={item.block.id === currentId} handlers={handlers} />
          ) : (
            <View style={styles.extra}>
              <ActivityRow item={item.activity} extra />
            </View>
          )}
        </Fragment>
      ))}
      {nowIndex === feed.timeline.length ? <NowLine minutes={nowMinutes!} /> : null}

      {feed.anytime.length ? (
        <>
          <Text accessibilityRole="header" style={styles.groupTitle}>
            Gün içinde
          </Text>
          {feed.anytime.map(item => (
            <PlanItem key={`plan-${item.block.id}`} item={item} isCurrent={false} handlers={handlers} />
          ))}
        </>
      ) : null}
    </View>
  );
}

function PlanItem({ item, isCurrent, handlers }: { item: DayFeedPlanItem; isCurrent: boolean; handlers?: DayFeedPlanHandlers }) {
  const { block } = item;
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
      {item.activities.map(activity => (
        <ActivityRow key={`${activity.module}-${activity.id}`} item={activity} nested />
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

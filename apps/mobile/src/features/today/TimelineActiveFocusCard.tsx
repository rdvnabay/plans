import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { FocusTimerState, PlanBlock } from "@personalhub/shared";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay, getBlockArtworkMeta } from "./focusView";

type TimelineActiveFocusCardProps = {
  block: PlanBlock;
  dateKey: string;
  timer?: FocusTimerState | null;
  durationMinutes: number;
  onPress: () => void;
  onLongPress?: () => void;
};

/** Akış çizelgesindeki o an süren odak bloğu kartı; dokununca tam Odak ekranını açar. */
export function TimelineActiveFocusCard({
  block,
  dateKey,
  timer,
  durationMinutes,
  onPress,
  onLongPress,
}: TimelineActiveFocusCardProps) {
  const now = useNow(1000);
  const view = computeFocusDisplay(block, dateKey, timer, now.getTime(), now);
  const artwork = getBlockArtworkMeta(block);

  const stageCardStyle = view.isBreak
    ? styles.cardBreak
    : view.isPaused || view.isFinished
      ? styles.cardWarn
      : styles.cardActive;

  const badgeStyle = view.isBreak
    ? styles.badgeBreak
    : view.isPaused || view.isFinished
      ? styles.badgeWarn
      : styles.badgeActive;

  const accentColor = view.isBreak
    ? mobileTheme.colors.success
    : view.isPaused || view.isFinished
      ? mobileTheme.colors.warning
      : mobileTheme.colors.primary;

  const pillText = view.isPaused ? "DURAKLATILDI" : view.isFinished ? "SÜRE DOLDU" : view.isBreak ? "MOLA" : "ŞU AN";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${block.title}, ${view.heroValue} ${view.heroSuffix}. Odak ekranını aç`}
      accessibilityHint={onLongPress ? "Planı düzenlemek için basılı tut" : undefined}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.card, stageCardStyle, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.metaGroup}>
          <Ionicons name={artwork.icon} size={14} color={mobileTheme.colors.primaryDeep} />
          <Text numberOfLines={1} style={styles.metaText}>
            {artwork.areaLabel} · {durationMinutes} dk
          </Text>
        </View>

        <View style={[styles.liveBadge, badgeStyle]}>
          <View style={styles.liveDot} />
          <Text style={styles.liveBadgeText}>{pillText}</Text>
        </View>
      </View>

      <Text numberOfLines={2} style={styles.title}>
        {block.title}
      </Text>

      <View style={styles.countdownRow}>
        <Text style={styles.heroValue}>{view.heroValue}</Text>
        <Text style={styles.heroSuffix}>{view.heroSuffix}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[styles.progressFill, { width: `${Math.round(view.progress * 100)}%`, backgroundColor: accentColor }]}
        />
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  card: {
    flex: 1,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md + 2,
    borderWidth: 1.5,
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  cardActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  cardBreak: {
    backgroundColor: mobileTheme.colors.successSoft,
    borderColor: mobileTheme.colors.success,
  },
  cardWarn: {
    backgroundColor: mobileTheme.colors.warningSoft,
    borderColor: mobileTheme.colors.warning,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    flexWrap: "wrap",
  },
  metaGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs + 2,
    flexShrink: 1,
  },
  metaText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    flexShrink: 1,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  badgeActive: { backgroundColor: mobileTheme.colors.primary },
  badgeBreak: { backgroundColor: mobileTheme.colors.success },
  badgeWarn: { backgroundColor: mobileTheme.colors.warning },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  liveBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
    letterSpacing: 0.4,
  },
  title: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: mobileTheme.spacing.xs + 2,
    flexWrap: "wrap",
  },
  heroValue: {
    ...mobileTheme.type.display,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  heroSuffix: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  pressed: { opacity: 0.88 },
}));

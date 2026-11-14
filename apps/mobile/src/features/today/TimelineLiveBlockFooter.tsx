import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { FocusTimerState, PlanBlock } from "@personalhub/shared";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay } from "./focusView";

export type TimelineLiveBlockFooterProps = {
  block: PlanBlock;
  dateKey: string;
  timer?: FocusTimerState | null;
  onPause?: (block: PlanBlock) => void;
  onResume?: () => void;
  onFinish?: (block: PlanBlock, minutes: number) => void;
  onExtend?: (block: PlanBlock) => void;
  onOpenSession?: (block: PlanBlock) => void;
};

/** Akış çizelgesindeki aktif zaman diliminin içinde yaşayan canlı ilerleme ve hızlı kontrol satırı. */
export function TimelineLiveBlockFooter({
  block,
  dateKey,
  timer,
  onPause,
  onResume,
  onFinish,
  onExtend,
  onOpenSession,
}: TimelineLiveBlockFooterProps) {
  const now = useNow(1000);
  const view = computeFocusDisplay(block, dateKey, timer, now.getTime(), now);

  return (
    <View style={styles.container}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(view.progress * 100)}%` }]} />
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.statusText}>{view.statusLabel}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${block.title} odak yöntemini seç`}
          hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
          onPress={() => onOpenSession?.(block)}
          style={({ pressed }) => [styles.modeLink, pressed && styles.pressed]}
        >
          <Ionicons name="timer-outline" size={14} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.modeLinkText}>Odak Seç</Text>
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        {view.isPaused ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Odağı devam ettir"
            onPress={onResume}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="play" size={14} color={mobileTheme.colors.text} />
            <Text style={styles.btnText}>Devam</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Odağı duraklat"
            onPress={() => onPause?.(block)}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="pause" size={14} color={mobileTheme.colors.text} />
            <Text style={styles.btnText}>Duraklat</Text>
          </Pressable>
        )}

        {onExtend ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Süreyi 15 dakika uzat"
            onPress={() => onExtend(block)}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="add-circle-outline" size={14} color={mobileTheme.colors.text} />
            <Text style={styles.btnText}>+15 Dk</Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Planı tamamla"
          onPress={() => onFinish?.(block, view.elapsedMinutes)}
          style={({ pressed }) => [styles.btn, styles.btnDone, pressed && styles.pressed]}
        >
          <Ionicons name="checkmark-circle" size={14} color={mobileTheme.colors.success} />
          <Text style={[styles.btnText, styles.btnDoneText]}>Tamamla</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    marginTop: mobileTheme.spacing.sm,
    paddingTop: mobileTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  progressTrack: {
    height: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  statusText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  modeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  modeLinkText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  actionsRow: {
    flexDirection: "row",
    gap: mobileTheme.touchTarget.gap,
  },
  btn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  btnDone: {
    borderColor: mobileTheme.colors.success,
  },
  btnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  btnDoneText: {
    color: mobileTheme.colors.success,
  },
  pressed: { opacity: 0.78 },
}));

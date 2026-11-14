import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, parseClock, type PlanBlock } from "@personalhub/shared";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodayDockedSessionBarProps = {
  live: TodayLiveFocusController;
  onOpenSheet: (block: PlanBlock) => void;
};

/**
 * Alt gezinme çubuğuna boşluksuz yapışık Spotify tarzı kalıcı süreç ve sıradaki plan çubuğu.
 * Dün/Yarın görünümlerinde de Bugün'ün aktif odağını ve sıradaki işini görünür tutar.
 */
export function TodayDockedSessionBar({ live, onOpenSheet }: TodayDockedSessionBarProps) {
  const now = useNow(1000);
  const { todayKey, timer, focus, next, anytime, todayNowMinutes, onPause, onResume, onFinish, onComplete } = live;

  const target = focus ?? next ?? anytime;
  if (!target) return null;

  if (focus) {
    const view = computeFocusDisplay(focus, todayKey, timer, now.getTime(), now);
    const subtitle = view.isBreak
      ? "Mola aşaması"
      : view.isSession
        ? "Odak seansı"
        : focus.start && focus.end
          ? `${focus.start} - ${focus.end}`
          : "Şimdi";

    return (
      <View style={styles.dock}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(view.progress * 100)}%` }]} />
        </View>
        <View style={styles.barRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${focus.title}, ${view.compactTimeText}. Süreç kontrol panelini aç`}
            onPress={() => onOpenSheet(focus)}
            style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
          >
            <View style={styles.statusIconWrap}>
              <View style={[styles.statusDot, view.isPaused || view.isFinished ? styles.dotWarn : styles.dotActive]} />
            </View>
            <View style={styles.textCol}>
              <Text style={styles.title} numberOfLines={1}>
                {focus.title}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
                {next ? ` · Sonra: ${next.title}` : ""}
              </Text>
            </View>
            <Text style={styles.countdown}>{view.compactTimeText}</Text>
          </Pressable>

          {!view.isFinished ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={view.isPaused ? "Odağı devam ettir" : "Odağı duraklat"}
              onPress={() => (view.isPaused ? onResume() : onPause(focus))}
              style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}
            >
              <Ionicons name={view.isPaused ? "play" : "pause"} size={20} color={mobileTheme.colors.text} />
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${focus.title} planını tamamla`}
            onPress={() => onFinish(focus, view.elapsedMinutes)}
            style={({ pressed }) => [styles.iconAction, styles.doneAction, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark" size={20} color={mobileTheme.colors.success} />
          </Pressable>
        </View>
      </View>
    );
  }

  const startsIn = next ? Math.max(1, (parseClock(next.start) ?? todayNowMinutes) - todayNowMinutes) : 0;
  const idleSubtitle = next
    ? `Sırada · ${next.start ?? ""} - ${next.end ?? ""} (${formatDuration(startsIn)} sonra)`
    : "Gün içinde yapılacak plan";

  return (
    <View style={styles.dock}>
      <View style={styles.barRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${target.title}, ${idleSubtitle}. Odak başlat veya ayrıntıları aç`}
          onPress={() => onOpenSheet(target)}
          style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
        >
          <View style={styles.statusIconWrap}>
            <Ionicons name={next ? "time-outline" : "sunny-outline"} size={18} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.textCol}>
            <Text style={styles.title} numberOfLines={1}>
              {target.title}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {idleSubtitle}
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${target.title} için odak başlat`}
          onPress={() => onOpenSheet(target)}
          style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}
        >
          <Ionicons name="play" size={18} color={mobileTheme.colors.primary} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${target.title} planını tamamla`}
          onPress={() => onComplete(target)}
          style={({ pressed }) => [styles.iconAction, styles.doneAction, pressed && styles.pressed]}
        >
          <Ionicons name="checkmark" size={20} color={mobileTheme.colors.success} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: mobileTheme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    zIndex: 18,
  },
  progressTrack: {
    height: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  progressFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
  },
  barRow: {
    minHeight: mobileTheme.touchTarget.min + mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.xs,
    gap: mobileTheme.touchTarget.gap,
  },
  mainTouch: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  statusIconWrap: {
    width: mobileTheme.spacing.xl,
    height: mobileTheme.spacing.xl,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  statusDot: {
    width: mobileTheme.spacing.sm,
    height: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
  },
  dotActive: { backgroundColor: mobileTheme.colors.success },
  dotWarn: { backgroundColor: mobileTheme.colors.warning },
  textCol: { flex: 1, gap: mobileTheme.spacing.xs },
  title: { ...mobileTheme.type.label, fontWeight: "700", color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  countdown: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  iconAction: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  doneAction: { backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.78 },
}));

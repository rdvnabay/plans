import { useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { formatDuration, parseClock, type PlanBlock } from "@personalhub/shared";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay, formatPlanTargetText, getBlockArtworkMeta } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodayDockedSessionBarProps = {
  live: TodayLiveFocusController;
  onOpenSheet: (block: PlanBlock) => void;
};

/**
 * Alt gezinme çubuğunun hemen üstünde yüzen Spotify tarzı kalıcı mini odak çubuğu.
 * Dün/Yarın görünümlerinde de Bugün'ün aktif odağını ve sıradaki işini görünür tutar.
 */
export function TodayDockedSessionBar({ live, onOpenSheet }: TodayDockedSessionBarProps) {
  const now = useNow(1000);
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const { todayKey, timer, focus, next, anytime, todayNowMinutes, onPause, onResume, onFinish, onComplete } = live;

  const target = focus ?? next ?? anytime;
  const focusView = focus ? computeFocusDisplay(focus, todayKey, timer, now.getTime(), now) : null;
  const isActivelyRunning = Boolean(focusView && !focusView.isPaused && !focusView.isFinished);

  useEffect(() => {
    if (!isActivelyRunning || reducedMotion) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.45, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [isActivelyRunning, pulse, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  if (!target) return null;

  const artwork = getBlockArtworkMeta(target);
  const targetText = formatPlanTargetText(target);

  if (focus && focusView) {
    const phaseLabel = focusView.isBreak
      ? "Mola aşaması"
      : focusView.isSession
        ? "Odak seansı"
        : focus.start && focus.end
          ? `${focus.start} - ${focus.end}`
          : "Şimdi";

    const subtitleParts = [phaseLabel, targetText, next ? `Sonra: ${next.title}` : null].filter(Boolean);

    const artworkWrapStyle = focusView.isBreak
      ? styles.artworkBreak
      : focusView.isPaused || focusView.isFinished
        ? styles.artworkWarn
        : styles.artworkActive;

    const artworkIconColor = focusView.isBreak
      ? mobileTheme.colors.success
      : focusView.isPaused || focusView.isFinished
        ? mobileTheme.colors.warning
        : mobileTheme.colors.primary;

    const progressFillColor = focusView.isBreak
      ? mobileTheme.colors.success
      : focusView.isPaused || focusView.isFinished
        ? mobileTheme.colors.warning
        : mobileTheme.colors.primary;

    return (
      <View pointerEvents="box-none" style={styles.dock}>
        <View style={styles.card}>
          <View style={styles.barRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${focus.title}, ${focusView.compactTimeText}. Süreç kontrol panelini aç`}
              onPress={() => onOpenSheet(focus)}
              style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
            >
              <View style={[styles.artwork, artworkWrapStyle]}>
                <Ionicons name={artwork.icon} size={20} color={artworkIconColor} />
                <Animated.View
                  style={[
                    styles.liveDot,
                    focusView.isPaused || focusView.isFinished
                      ? styles.dotWarn
                      : focusView.isBreak
                        ? styles.dotBreak
                        : styles.dotActive,
                    pulseStyle,
                  ]}
                />
              </View>

              <View style={styles.textCol}>
                <Text style={styles.title} numberOfLines={1}>
                  {focus.title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitleParts.join(" · ")}
                </Text>
              </View>

              <View style={[styles.timePill, focusView.isBreak && styles.timePillBreak]}>
                <Text style={[styles.countdown, focusView.isBreak && styles.countdownBreak]}>
                  {focusView.compactTimeText}
                </Text>
              </View>
            </Pressable>

            {!focusView.isFinished ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={focusView.isPaused ? "Odağı devam ettir" : "Odağı duraklat"}
                onPress={() => (focusView.isPaused ? onResume() : onPause(focus))}
                style={({ pressed }) => [styles.circleAction, styles.playAction, pressed && styles.pressed]}
              >
                <Ionicons name={focusView.isPaused ? "play" : "pause"} size={18} color={mobileTheme.colors.onPrimary} />
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${focus.title} planını tamamla`}
              onPress={() => onFinish(focus, focusView.elapsedMinutes)}
              style={({ pressed }) => [styles.circleAction, styles.doneAction, pressed && styles.pressed]}
            >
              <Ionicons name="checkmark" size={20} color={mobileTheme.colors.success} />
            </Pressable>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(focusView.progress * 100)}%`, backgroundColor: progressFillColor },
              ]}
            />
          </View>
        </View>
      </View>
    );
  }

  const startsIn = next ? Math.max(1, (parseClock(next.start) ?? todayNowMinutes) - todayNowMinutes) : 0;
  const idleBase = next
    ? `Sırada · ${next.start ?? ""} (${formatDuration(startsIn)} sonra)`
    : "Gün içinde yapılacak plan";
  const idleSubtitle = targetText ? `${idleBase} · ${targetText}` : idleBase;

  return (
    <View pointerEvents="box-none" style={styles.dock}>
      <View style={styles.card}>
        <View style={styles.barRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${target.title}, ${idleSubtitle}. Odak başlat veya ayrıntıları aç`}
            onPress={() => onOpenSheet(target)}
            style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
          >
            <View style={[styles.artwork, styles.artworkActive]}>
              <Ionicons name={artwork.icon} size={20} color={mobileTheme.colors.primary} />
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
            style={({ pressed }) => [styles.circleAction, styles.playAction, pressed && styles.pressed]}
          >
            <Ionicons name="play" size={18} color={mobileTheme.colors.onPrimary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${target.title} planını tamamla`}
            onPress={() => onComplete(target)}
            style={({ pressed }) => [styles.circleAction, styles.doneAction, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark" size={20} color={mobileTheme.colors.success} />
          </Pressable>
        </View>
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
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingBottom: mobileTheme.spacing.sm,
    zIndex: 18,
  },
  card: {
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
    ...mobileTheme.shadow.raised,
  },
  barRow: {
    minHeight: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    gap: mobileTheme.touchTarget.gap,
  },
  mainTouch: {
    flex: 1,
    minWidth: 0,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  artwork: {
    width: mobileTheme.spacing.xxl + mobileTheme.spacing.xs,
    height: mobileTheme.spacing.xxl + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  artworkActive: { backgroundColor: mobileTheme.colors.primarySoft },
  artworkBreak: { backgroundColor: mobileTheme.colors.successSoft },
  artworkWarn: { backgroundColor: mobileTheme.colors.warningSoft },
  liveDot: {
    position: "absolute",
    top: mobileTheme.spacing.xs,
    right: mobileTheme.spacing.xs,
    width: mobileTheme.spacing.sm,
    height: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.surfaceRaised,
  },
  dotActive: { backgroundColor: mobileTheme.colors.primary },
  dotBreak: { backgroundColor: mobileTheme.colors.success },
  dotWarn: { backgroundColor: mobileTheme.colors.warning },
  textCol: { flex: 1, minWidth: 0, gap: mobileTheme.spacing.xs / 2 },
  title: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timePill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  timePillBreak: {
    backgroundColor: mobileTheme.colors.successSoft,
  },
  countdown: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  countdownBreak: {
    color: mobileTheme.colors.success,
  },
  circleAction: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  playAction: {
    backgroundColor: mobileTheme.colors.primary,
  },
  doneAction: {
    backgroundColor: mobileTheme.colors.successSoft,
  },
  progressTrack: {
    height: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  progressFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  pressed: { opacity: 0.85 },
}));

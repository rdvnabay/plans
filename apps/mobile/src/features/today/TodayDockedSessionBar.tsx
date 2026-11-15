import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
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
 * Alt gezinme çubuğunun hemen üstünde yüzen Spotify tarzı kalıcı mini odak oynatıcısı.
 * Dün/Yarın görünümlerinde de Bugün'ün aktif odağını veya sıradaki işini görünür tutar.
 */
export function TodayDockedSessionBar({ live, onOpenSheet }: TodayDockedSessionBarProps) {
  const now = useNow(1000);
  const { todayKey, timer, focus, next, anytime, todayNowMinutes, onPause, onResume, onFinish } = live;

  const target = focus ?? next ?? anytime;
  const focusView = focus ? computeFocusDisplay(focus, todayKey, timer, now.getTime(), now) : null;

  if (!target) return null;

  const artwork = getBlockArtworkMeta(target);

  if (focus && focusView) {
    const artworkWrapStyle = focusView.isBreak
      ? styles.artworkBreak
      : focusView.isPaused || focusView.isFinished
        ? styles.artworkWarn
        : styles.artworkActive;

    const artworkIconColor = focusView.isBreak
      ? mobileTheme.colors.success
      : focusView.isPaused || focusView.isFinished
        ? mobileTheme.colors.warning
        : mobileTheme.colors.primaryDeep;

    const progressFillColor = focusView.isBreak
      ? mobileTheme.colors.success
      : focusView.isPaused || focusView.isFinished
        ? mobileTheme.colors.warning
        : mobileTheme.colors.primary;

    const actionBackgroundColor = focusView.isFinished
      ? mobileTheme.colors.success
      : focusView.isBreak
        ? mobileTheme.colors.success
        : mobileTheme.colors.primary;

    return (
      <View pointerEvents="box-none" style={styles.dock}>
        <View style={styles.card}>
          <View style={styles.barRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${focus.title}, ${focusView.miniSubtitleText}. Odak ekranını aç`}
              onPress={() => onOpenSheet(focus)}
              style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
            >
              <View style={[styles.artwork, artworkWrapStyle]}>
                <Ionicons name={artwork.icon} size={22} color={artworkIconColor} />
              </View>

              <View style={styles.textCol}>
                <Text style={styles.title} numberOfLines={1}>
                  {focus.title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {focusView.miniSubtitleText}
                </Text>
              </View>
            </Pressable>

            {focusView.isFinished ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${focus.title} planını tamamla`}
                hitSlop={4}
                onPress={() => onFinish(focus, focusView.elapsedMinutes)}
                style={({ pressed }) => [
                  styles.circleAction,
                  { backgroundColor: actionBackgroundColor },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="checkmark" size={20} color={mobileTheme.colors.onPrimary} />
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={focusView.isPaused ? "Odağı devam ettir" : "Odağı duraklat"}
                hitSlop={4}
                onPress={() => (focusView.isPaused ? onResume() : onPause(focus))}
                style={({ pressed }) => [
                  styles.circleAction,
                  { backgroundColor: actionBackgroundColor },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={focusView.isPaused ? "play" : "pause"} size={20} color={mobileTheme.colors.onPrimary} />
              </Pressable>
            )}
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

  const targetText = formatPlanTargetText(target);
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
            accessibilityLabel={`${target.title}, ${idleSubtitle}. Odak ekranını aç`}
            onPress={() => onOpenSheet(target)}
            style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
          >
            <View style={[styles.artwork, styles.artworkActive]}>
              <Ionicons name={artwork.icon} size={22} color={mobileTheme.colors.primaryDeep} />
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
            hitSlop={4}
            onPress={() => onOpenSheet(target)}
            style={({ pressed }) => [styles.circleAction, styles.playAction, pressed && styles.pressed]}
          >
            <Ionicons name="play" size={20} color={mobileTheme.colors.onPrimary} />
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
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingBottom: mobileTheme.spacing.sm,
    zIndex: 18,
  },
  card: {
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
    position: "relative",
    ...mobileTheme.shadow.raised,
  },
  barRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.sm + 2,
    paddingVertical: mobileTheme.spacing.sm,
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  mainTouch: {
    flex: 1,
    minWidth: 0,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
  },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  artworkActive: { backgroundColor: mobileTheme.colors.primarySoft },
  artworkBreak: { backgroundColor: mobileTheme.colors.successSoft },
  artworkWarn: { backgroundColor: mobileTheme.colors.warningSoft },
  textCol: { flex: 1, minWidth: 0, gap: mobileTheme.spacing.xxs },
  title: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  subtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  circleAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  playAction: {
    backgroundColor: mobileTheme.colors.primary,
  },
  progressTrack: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: mobileTheme.colors.border,
  },
  progressFill: {
    height: "100%",
  },
  pressed: { opacity: 0.85 },
}));

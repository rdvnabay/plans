import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { PlanBlock } from "@personalhub/shared";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay, formatFocusTitle, formatPlanTargetText, getBlockArtworkMeta } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodayDockedSessionBarProps = {
  live: TodayLiveFocusController;
  onOpenSheet: (block: PlanBlock) => void;
};

/**
 * Alt gezinme çubuğunun hemen üstünde boşluksuz oturan Spotify tarzı mini odak çubuğu.
 * Yalnızca vakti devrede olan veya aktif odak sayacı çalışan aktiviteler için görünür.
 */
export function TodayDockedSessionBar({ live, onOpenSheet }: TodayDockedSessionBarProps) {
  const now = useNow(1000);
  const { todayKey, timer, focus, next, onPause, onResume } = live;

  const focusView = focus ? computeFocusDisplay(focus, todayKey, timer, now.getTime(), now) : null;

  if (!focus || !focusView || focusView.isFinished) return null;

  const artwork = getBlockArtworkMeta(focus);
  const targetText = formatPlanTargetText(focus);
  const displayTitle = formatFocusTitle(focus);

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
            accessibilityLabel={`${displayTitle}, ${focusView.compactTimeText}. Süreç kontrol panelini aç`}
            onPress={() => onOpenSheet(focus)}
            style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
          >
            <View style={[styles.artwork, artworkWrapStyle]}>
              <Ionicons name={artwork.icon} size={20} color={artworkIconColor} />
            </View>

            <View style={styles.textCol}>
              <Text style={styles.title} numberOfLines={1}>
                {displayTitle}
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

const styles = themedStyles(() => ({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 18,
  },
  card: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    overflow: "hidden",
    ...mobileTheme.shadow.raised,
  },
  barRow: {
    minHeight: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.md,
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
  },
  artworkActive: { backgroundColor: mobileTheme.colors.primarySoft },
  artworkBreak: { backgroundColor: mobileTheme.colors.successSoft },
  artworkWarn: { backgroundColor: mobileTheme.colors.warningSoft },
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

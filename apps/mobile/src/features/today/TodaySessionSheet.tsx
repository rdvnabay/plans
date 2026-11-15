import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Modal, PixelRatio, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  formatDuration,
  getBlockMinutes,
  logicalMinutesOfDay,
  parseClock,
  recommendedFocusModeForMinutes,
  type PlanBlock,
} from "@personalhub/shared";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { CircularFocusRing } from "./CircularFocusRing";
import { FocusModePicker } from "./FocusModePicker";
import { FocusTransportPanel } from "./FocusTransportPanel";
import { computeFocusDisplay, formatFocusModeSummary, formatPlanTargetText, getBlockArtworkMeta } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodaySessionSheetProps = {
  block: PlanBlock | null;
  live: TodayLiveFocusController;
  toast?: UndoToastState | null;
  onDismissToast?: () => void;
  onClose: () => void;
  onEditBlock?: (block: PlanBlock) => void;
};

/** Tam ekran dairesel sayaçlı Odak ve Süreç Kontrolü görünümü; kapalıyken zamanlayıcı tetiklemez. */
export function TodaySessionSheet({
  block,
  live,
  toast,
  onDismissToast,
  onClose,
  onEditBlock,
}: TodaySessionSheetProps) {
  if (!block) return null;
  return (
    <TodaySessionSheetContent
      block={block}
      live={live}
      toast={toast}
      onDismissToast={onDismissToast}
      onClose={onClose}
      onEditBlock={onEditBlock}
    />
  );
}

function TodaySessionSheetContent({
  block,
  live,
  toast,
  onDismissToast,
  onClose,
  onEditBlock,
}: Omit<TodaySessionSheetProps, "block"> & { block: PlanBlock }) {
  const now = useNow(1000);
  const { width, height } = useWindowDimensions();
  const largeTextMode = PixelRatio.getFontScale() >= 1.2;
  const [modePickerState, setModePickerState] = useState<{ blockId: string; open: boolean } | null>(null);

  const modePickerOpen = Boolean(modePickerState?.blockId === block.id && modePickerState.open);
  const openModePicker = () => setModePickerState({ blockId: block.id, open: true });
  const closeModePicker = () => setModePickerState(null);

  const { todayKey, timer, onPause, onResume, onExtend, onMoveToTomorrow, onFinish, onStartSession } = live;
  const view = computeFocusDisplay(block, todayKey, timer, now.getTime(), now);
  const artwork = getBlockArtworkMeta(block);
  const planMinutes = getBlockMinutes(block);
  const recommendedMode = recommendedFocusModeForMinutes(planMinutes || 25) ?? "pomodoro25";
  const targetText = formatPlanTargetText(block);

  const startMin = parseClock(block.start);
  const nowMinutes = logicalMinutesOfDay(now);
  const isScheduledPending = Boolean(startMin !== null && !view.isSession && !view.isFinished && nowMinutes < startMin);
  const isAnytimePending = Boolean(!block.start && !view.isSession && !view.isFinished);
  const isPendingStart = isScheduledPending || isAnytimePending;

  const ringSize = Math.min(288, Math.round(width * 0.72), Math.max(220, Math.round(height * 0.34)));

  const statusEyebrow = view.isBreak
    ? "MOLA ZAMANI"
    : view.isPaused
      ? "DURAKLATILDI"
      : view.isFinished
        ? "SÜRE DOLDU"
        : isScheduledPending
          ? "SIRADAKİ PLAN"
          : isAnytimePending
            ? "GÜN İÇİNDE PLAN"
            : "ŞU AN ODAKTA";

  const ringLabel = view.isBreak
    ? "mola kalan"
    : view.isCountUp
      ? "geçen süre"
      : isScheduledPending
        ? "planlanan süre"
        : isAnytimePending
          ? "önerilen odak"
          : "kalan süre";

  const displayProgress = isPendingStart ? 0 : view.progress;
  const displayCountdown =
    isAnytimePending && !block.end ? (recommendedMode === "pomodoro50" ? "50 dk" : "25 dk") : view.countdownText;
  const ringElapsedText = isPendingStart
    ? "Henüz başlamadı"
    : view.elapsedMinutes > 0
      ? `${formatDuration(view.elapsedMinutes)} geçti`
      : "Yeni başladı";

  const accentColor = view.isBreak
    ? mobileTheme.colors.success
    : view.isPaused || view.isFinished
      ? mobileTheme.colors.warning
      : mobileTheme.colors.primary;

  const metaLine = [
    block.start && block.end ? `${block.start} – ${block.end}` : null,
    planMinutes > 0 ? `${planMinutes} dk` : "Gün içinde",
    targetText,
  ]
    .filter(Boolean)
    .join(" · ");

  const primaryAction = view.isFinished ? "complete" : isPendingStart ? "start" : view.isPaused ? "resume" : "pause";
  const canExtend = Boolean(onExtend && block.end && !view.isSession && !view.isBreak && !isPendingStart);
  const modeSummary = formatFocusModeSummary(view.activeMode, timer);

  const handleCloseScreen = () => {
    closeModePicker();
    onClose();
  };

  const handleBackRequest = () => {
    if (modePickerOpen) {
      closeModePicker();
      return;
    }
    onClose();
  };

  const ringReadout = (
    <View style={styles.ringInner}>
      <Text style={styles.ringCaption}>{ringLabel}</Text>
      <Text style={styles.ringCountdown}>{displayCountdown}</Text>
      <Text style={styles.ringElapsed}>{ringElapsedText}</Text>
    </View>
  );

  return (
    <Modal
      visible={Boolean(block)}
      animationType="slide"
      onRequestClose={handleBackRequest}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom", "left", "right"]}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Odak ekranını küçült"
              hitSlop={4}
              onPress={handleCloseScreen}
              style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-down" size={22} color={mobileTheme.colors.text} />
            </Pressable>

            <View style={styles.headerCenter}>
              <Text style={styles.headerEyebrow}>{statusEyebrow}</Text>
              <Text accessibilityRole="header" numberOfLines={1} style={styles.headerArea}>
                {artwork.areaLabel}
              </Text>
            </View>

            {onEditBlock ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Planı düzenle"
                hitSlop={4}
                onPress={() => {
                  closeModePicker();
                  onEditBlock(block);
                }}
                style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={18} color={mobileTheme.colors.textSecondary} />
              </Pressable>
            ) : (
              <View style={styles.headerSpacer} />
            )}
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.ringSection}>
              {largeTextMode ? (
                <>
                  <CircularFocusRing
                    size={Math.min(136, Math.round(width * 0.36))}
                    strokeWidth={10}
                    progress={displayProgress}
                    trackColor={mobileTheme.colors.surfaceRaised}
                    progressColor={accentColor}
                  >
                    <Text style={styles.ringPercent}>{Math.round(displayProgress * 100)}%</Text>
                  </CircularFocusRing>
                  {ringReadout}
                </>
              ) : (
                <CircularFocusRing
                  size={ringSize}
                  strokeWidth={12}
                  progress={displayProgress}
                  trackColor={mobileTheme.colors.surfaceRaised}
                  progressColor={accentColor}
                >
                  {ringReadout}
                </CircularFocusRing>
              )}
            </View>

            <View style={styles.metaSection}>
              <Text numberOfLines={2} style={styles.title}>
                {block.title}
              </Text>
              <Text style={styles.metaSubtitle}>{metaLine}</Text>
            </View>

            <FocusTransportPanel
              block={block}
              primaryAction={primaryAction}
              canExtend={canExtend}
              elapsedMinutes={view.elapsedMinutes}
              accentColor={accentColor}
              modeSummary={modeSummary}
              onExtend={onExtend}
              onPause={onPause}
              onResume={onResume}
              onStartRecommended={target => onStartSession(target, recommendedMode)}
              onMoveToTomorrow={onMoveToTomorrow}
              onFinish={onFinish}
              onCloseAfterAction={handleCloseScreen}
              onOpenModePicker={openModePicker}
            />
          </ScrollView>
        </SafeAreaView>

        {toast && onDismissToast ? <UndoToast toast={toast} onDismiss={onDismissToast} /> : null}

        {modePickerOpen ? (
          <FocusModePicker
            block={block}
            todayKey={todayKey}
            activeMode={view.activeMode}
            timer={timer}
            onApplyMode={onStartSession}
            onClose={closeModePicker}
          />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  screen: {
    flex: 1,
    position: "relative",
    backgroundColor: mobileTheme.colors.background,
  },
  safeArea: {
    flex: 1,
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: mobileTheme.spacing.lg,
    paddingTop: mobileTheme.spacing.sm,
    paddingBottom: mobileTheme.spacing.xs,
    gap: mobileTheme.spacing.sm,
  },
  headerCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
  },
  headerEyebrow: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    letterSpacing: 1,
  },
  headerArea: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  headerSpacer: {
    width: 44,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: mobileTheme.spacing.lg,
    paddingTop: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.lg,
    gap: mobileTheme.spacing.lg,
  },
  ringSection: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: mobileTheme.spacing.xs,
    gap: mobileTheme.spacing.md,
  },
  ringPercent: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  ringInner: {
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  ringCaption: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  ringCountdown: {
    ...mobileTheme.type.timer,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  ringElapsed: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  metaSection: {
    alignItems: "center",
    gap: mobileTheme.spacing.xs + 2,
  },
  title: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  metaSubtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  pressed: { opacity: 0.84 },
}));

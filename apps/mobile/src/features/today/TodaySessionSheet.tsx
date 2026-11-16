import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, type PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Sheet } from "@/components/ui/Sheet";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay, formatPlanTargetText, getBlockArtworkMeta } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodaySessionSheetProps = {
  block: PlanBlock | null;
  live: TodayLiveFocusController;
  onClose: () => void;
};

/** Alt çubuktan veya akış içi bloktan açılan odak ve süreç kontrol paneli. */
export function TodaySessionSheet({ block, live, onClose }: TodaySessionSheetProps) {
  const now = useNow(1000);
  if (!block) return null;

  const { todayKey, timer, onPause, onResume, onExtend, onMoveToTomorrow, onFinish, onStartSession } = live;
  const view = computeFocusDisplay(block, todayKey, timer, now.getTime(), now);
  const artwork = getBlockArtworkMeta(block);
  const targetText = formatPlanTargetText(block);

  const phaseBadge = view.isBreak
    ? "MOLA AŞAMASI"
    : view.isPaused
      ? "DURAKLATILDI"
      : view.isFinished
        ? "SÜRE DOLDU"
        : view.isSession
          ? "AKTİF ODAK SEANSI"
          : block.start && block.end
            ? "PLANLANDI"
            : "GÜN İÇİNDE";

  const stageStyle = view.isBreak
    ? styles.heroBreak
    : view.isPaused || view.isFinished
      ? styles.heroWarn
      : view.isSession
        ? styles.heroActive
        : styles.heroIdle;

  const accentColor = view.isBreak
    ? mobileTheme.colors.success
    : view.isPaused || view.isFinished
      ? mobileTheme.colors.warning
      : mobileTheme.colors.primary;

  const subtitleParts = [
    block.link?.label && block.link.label !== block.title ? block.link.label : null,
    block.start && block.end ? `${block.start} – ${block.end}` : null,
  ].filter(Boolean);

  const canPlayPause = !view.isFinished;
  const isPlaying = view.isRunning;

  const handlePlayPause = () => {
    if (view.isPaused) {
      onResume();
    } else if (isPlaying) {
      onPause(block);
    } else {
      onStartSession(block, "free");
    }
  };

  const sheetHeader = (
    <View style={styles.sheetHeader}>
      <View style={styles.areaChip}>
        <Ionicons name={artwork.icon} size={14} color={mobileTheme.colors.textSecondary} />
        <Text style={styles.areaChipText} numberOfLines={1}>
          {artwork.areaLabel}
        </Text>
      </View>
      <Text accessibilityRole="header" style={styles.sheetHeaderTitle} numberOfLines={1}>
        ODAK & SÜREÇ KONTROLÜ
      </Text>
      <IconButton icon="chevron-down" label="Paneli küçült" variant="plain" onPress={onClose} />
    </View>
  );

  return (
    <Sheet visible={Boolean(block)} header={sheetHeader} onClose={onClose}>
      <View style={styles.root}>
        <View style={[styles.heroCard, stageStyle]}>
          <View style={styles.heroTopRow}>
            <View style={styles.phasePill}>
              <View style={[styles.phaseDot, { backgroundColor: accentColor }]} />
              <Text style={styles.phaseText}>{phaseBadge}</Text>
            </View>
            {targetText ? (
              <View style={styles.targetPill}>
                <Text style={styles.targetText}>{targetText}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.artworkTile}>
            <Ionicons name={artwork.icon} size={28} color={accentColor} />
          </View>

          <Text style={styles.bigTimer}>{view.countdownText}</Text>

          <View style={styles.trackMeta}>
            <Text style={styles.title} numberOfLines={2}>
              {block.title}
            </Text>
            {subtitleParts.length > 0 ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitleParts.join(" · ")}
              </Text>
            ) : null}
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.round(view.progress * 100)}%`, backgroundColor: accentColor },
                ]}
              />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressTime}>
                {view.elapsedMinutes > 0 ? `${formatDuration(view.elapsedMinutes)} geçti` : "Yeni başladı"}
              </Text>
              <Text style={styles.progressTime}>{view.isFinished ? "Süre doldu" : view.compactTimeText}</Text>
            </View>
          </View>
        </View>

        <View style={styles.transportRow}>
          {onExtend && block.end ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Süreyi 15 dakika uzat"
              onPress={() => onExtend(block)}
              style={({ pressed }) => [styles.secondaryControl, pressed && styles.pressed]}
            >
              <View style={styles.secondaryCircle}>
                <Ionicons name="add-outline" size={22} color={mobileTheme.colors.text} />
              </View>
              <Text style={styles.controlCaption}>+15 dk</Text>
            </Pressable>
          ) : (
            <View style={styles.controlSpacer} />
          )}

          {canPlayPause ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={view.isPaused ? "Odağı devam ettir" : isPlaying ? "Odağı duraklat" : "Odağı başlat"}
              onPress={handlePlayPause}
              style={({ pressed }) => [
                styles.primaryCircle,
                { backgroundColor: accentColor },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={view.isPaused || !isPlaying ? "play" : "pause"}
                size={28}
                color={mobileTheme.colors.onPrimary}
              />
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${block.title} planını tamamla`}
              onPress={() => {
                onFinish(block, view.elapsedMinutes);
                onClose();
              }}
              style={({ pressed }) => [styles.primaryCircle, styles.primaryComplete, pressed && styles.pressed]}
            >
              <Ionicons name="checkmark" size={28} color={mobileTheme.colors.onPrimary} />
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yarına taşı"
            onPress={() => {
              onMoveToTomorrow(block);
              onClose();
            }}
            style={({ pressed }) => [styles.secondaryControl, pressed && styles.pressed]}
          >
            <View style={styles.secondaryCircle}>
              <Ionicons name="arrow-forward-outline" size={20} color={mobileTheme.colors.text} />
            </View>
            <Text style={styles.controlCaption}>Yarına taşı</Text>
          </Pressable>
        </View>

        <Button
          label="Planı Tamamla"
          onPress={() => {
            onFinish(block, view.elapsedMinutes);
            onClose();
          }}
        />
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: mobileTheme.touchTarget.min,
    gap: mobileTheme.spacing.xs,
  },
  areaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    maxWidth: 96,
  },
  areaChipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  sheetHeaderTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.6,
    flex: 1,
    textAlign: "center",
  },
  root: { gap: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.md },
  heroCard: {
    padding: mobileTheme.spacing.lg,
    borderRadius: mobileTheme.radius.xl,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  heroActive: { backgroundColor: mobileTheme.colors.primarySoft },
  heroBreak: { backgroundColor: mobileTheme.colors.successSoft },
  heroWarn: { backgroundColor: mobileTheme.colors.warningSoft },
  heroIdle: { backgroundColor: mobileTheme.colors.surfaceRaised },
  heroTopRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  phasePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  phaseDot: {
    width: mobileTheme.spacing.sm,
    height: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
  },
  phaseText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    letterSpacing: 0.4,
  },
  targetPill: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  targetText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  artworkTile: {
    width: mobileTheme.spacing.xxl + mobileTheme.spacing.md,
    height: mobileTheme.spacing.xxl + mobileTheme.spacing.md,
    marginTop: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.card,
  },
  bigTimer: {
    ...mobileTheme.type.timer,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  trackMeta: {
    width: "100%",
    alignItems: "center",
    gap: mobileTheme.spacing.xs / 2,
    marginTop: mobileTheme.spacing.xs,
  },
  title: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  subtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  progressSection: {
    width: "100%",
    gap: mobileTheme.spacing.xs,
    marginTop: mobileTheme.spacing.xs,
  },
  progressTrack: {
    width: "100%",
    height: mobileTheme.spacing.xs + 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTime: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  transportRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xl,
    paddingVertical: mobileTheme.spacing.xs,
  },
  secondaryControl: {
    minWidth: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
  },
  controlSpacer: {
    minWidth: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
  },
  secondaryCircle: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  controlCaption: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  primaryCircle: {
    width: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
    height: mobileTheme.touchTarget.min + mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.raised,
  },
  primaryComplete: {
    backgroundColor: mobileTheme.colors.success,
  },
  pressed: { opacity: 0.85 },
}));

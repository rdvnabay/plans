import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";
import { FocusModePicker } from "./FocusModePicker";
import { computeFocusDisplay } from "./focusView";
import type { TodayLiveFocusController } from "./useTodayLiveFocus";

type TodaySessionSheetProps = {
  block: PlanBlock | null;
  live: TodayLiveFocusController;
  onClose: () => void;
};

/** Alt çubuktan veya akış içi bloktan açılan tam odak ve Pomodoro kontrol paneli. */
export function TodaySessionSheet({ block, live, onClose }: TodaySessionSheetProps) {
  const now = useNow(1000);
  if (!block) return null;

  const { todayKey, timer, onPause, onResume, onExtend, onMoveToTomorrow, onFinish, onStartSession } = live;
  const view = computeFocusDisplay(block, todayKey, timer, now.getTime(), now);

  const phaseBadge = view.isBreak
    ? "MOLA AŞAMASI"
    : view.isPaused
      ? "DURAKLATILDI"
      : view.isFinished
        ? "SÜRE DOLDU"
        : view.isSession
          ? "AKTİF ODAK SEANSI"
          : block.start && block.end
            ? `${block.start} - ${block.end}`
            : "GÜN İÇİNDE PLAN";

  return (
    <Sheet visible={Boolean(block)} title="Odak & Süreç Kontrolü" onClose={onClose}>
      <View style={styles.root}>
        <View style={styles.clockCard}>
          <Text style={styles.phaseBadge}>{phaseBadge}</Text>
          <Text style={styles.bigTimer}>{view.countdownText}</Text>
          <Text style={styles.title}>{block.title}</Text>
          {view.progress > 0 ? (
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.round(view.progress * 100)}%` }]} />
            </View>
          ) : null}
        </View>

        <View style={styles.actionsRow}>
          {!view.isFinished && (block.start || view.isSession) ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={view.isPaused ? "Odağı devam ettir" : "Odağı duraklat"}
              onPress={() => (view.isPaused ? onResume() : onPause(block))}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            >
              <Ionicons name={view.isPaused ? "play" : "pause"} size={18} color={mobileTheme.colors.text} />
              <Text style={styles.actionText}>{view.isPaused ? "Devam Et" : "Duraklat"}</Text>
            </Pressable>
          ) : null}

          {onExtend && block.end ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Süreyi 15 dakika uzat"
              onPress={() => onExtend(block)}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle-outline" size={18} color={mobileTheme.colors.text} />
              <Text style={styles.actionText}>+15 Dk</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yarına taşı"
            onPress={() => {
              onMoveToTomorrow(block);
              onClose();
            }}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-forward-circle-outline" size={18} color={mobileTheme.colors.text} />
            <Text style={styles.actionText}>Yarına Taşı</Text>
          </Pressable>
        </View>

        <Button
          label="Tamamla"
          onPress={() => {
            onFinish(block, view.elapsedMinutes);
            onClose();
          }}
        />

        <FocusModePicker block={block} activeMode={view.activeMode} onSelectMode={onStartSession} />
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.md },
  clockCard: {
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  phaseBadge: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  bigTimer: {
    ...mobileTheme.type.display,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, textAlign: "center" },
  progressTrack: {
    width: "100%",
    height: mobileTheme.spacing.xs,
    marginTop: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: mobileTheme.colors.primary },
  actionsRow: { flexDirection: "row", gap: mobileTheme.touchTarget.gap },
  actionBtn: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.text },
  pressed: { opacity: 0.8 },
}));

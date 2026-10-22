import { useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import {
  focusedMinutes,
  formatTarget,
  getFocusTimerView,
  type FocusMode,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";
import { CountdownRing } from "@/features/today/CountdownRing";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

const FINISHED_ANNOUNCEMENT = "Süre doldu. Planı tamamlayabilirsin.";

export type FocusSessionProps = {
  block: PlanBlock;
  dateKey: string;
  timer: FocusTimerState | null;
  onPause: (block: PlanBlock) => void;
  onResume: () => void;
  /** Plan bitirildi (erken ya da süre dolunca); `minutes` odakta geçen süredir. */
  onFinish: (block: PlanBlock, minutes: number) => void;
  onChooseMode?: (block: PlanBlock, focusedSeconds: number) => void;
  onStartBreak?: (block: PlanBlock) => void;
  onContinue?: (block: PlanBlock, mode: FocusMode, focusedSeconds: number) => void;
  /** Süre dolunca planı 15 dk uzatır; verilmezse (ör. gün sonuna sığmıyorsa) düğme gösterilmez. */
  onExtend?: (block: PlanBlock) => void;
  /** Süre dolunca planı yarına taşır; verilmezse düğme gösterilmez. */
  onMoveToTomorrow?: (block: PlanBlock) => void;
};

/**
 * Süren planın odak kartı: kalan süre halkası ile duraklat / devam et / bitir. Süre dolunca tek dokunuşla karar
 * verilir: Tamamla · +15 dk · Yarına taşı. Her saniye yalnızca bu kart çizilir.
 */
export function FocusSession({
  block,
  dateKey,
  timer,
  onPause,
  onResume,
  onFinish,
  onChooseMode,
  onStartBreak,
  onContinue,
  onExtend,
  onMoveToTomorrow,
}: FocusSessionProps) {
  const now = useNow(1000);
  const view = getFocusTimerView(block, dateKey, timer, now.getTime()) ?? {
    totalSeconds: 0,
    elapsedSeconds: 0,
    remainingSeconds: 0,
    paused: false,
    finished: true,
  };
  // Süre dolduğu an ekran okuyucuya bir kez duyurulur; kart zaten bitmiş açılırsa tekrar edilmez.
  const wasFinished = useRef(view.finished);
  const previousPhase = useRef(view.phase);
  useEffect(() => {
    if (view.finished && !wasFinished.current) {
      AccessibilityInfo.announceForAccessibility(
        view.phase === "break" ? "Mola tamamlandı. Hazır olduğunda odağa devam edebilirsin." : FINISHED_ANNOUNCEMENT
      );
    }
    if (view.phase && previousPhase.current && view.phase !== previousPhase.current) {
      AccessibilityInfo.announceForAccessibility(
        view.phase === "break" ? "Odak tamamlandı. Mola başladı." : "Odak başladı."
      );
    }
    wasFinished.current = view.finished;
    previousPhase.current = view.phase;
  }, [view.finished, view.phase]);

  const session = view.mode !== undefined;
  const finishedBreak = session && view.phase === "break" && view.finished;
  const phaseLabel = session ? (view.phase === "break" ? "MOLA" : "ODAK") : view.finished ? "BİTTİ" : "ŞU AN";
  const modeLabel = view.mode ? modeLabels[view.mode] : null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>
          {session ? `${modeLabel} · ${phaseLabel}` : `${phaseLabel} · ${block.start}–${block.end}`}
        </Text>
        <View style={styles.status}>
          <View style={[styles.statusDot, (view.paused || view.finished) && styles.statusDotPaused]} />
          <Text style={styles.statusText}>
            {finishedBreak
              ? "Mola bitti"
              : view.finished
                ? "Süre doldu"
                : view.paused
                  ? "Duraklatıldı"
                  : view.phase === "break"
                    ? "Mola"
                    : "Odakta"}
          </Text>
        </View>
      </View>
      <Text numberOfLines={2} style={styles.title}>
        {block.title}
      </Text>
      {block.target ? <Text style={styles.meta}>Hedef: {formatTarget(block.target)}</Text> : null}

      <View style={styles.ringArea}>
        <CountdownRing view={view} />
      </View>

      <View style={styles.controls}>
        {view.finished || finishedBreak ? null : (
          <ControlButton
            icon={view.paused ? "play" : "pause"}
            label={view.paused ? "Devam et" : "Duraklat"}
            variant="ghost"
            onPress={() => (view.paused ? onResume() : onPause(block))}
          />
        )}
        {finishedBreak && onContinue ? (
          <ControlButton
            icon="play"
            label="Odaklanmaya devam et"
            variant="solid"
            onPress={() => onContinue(block, view.mode!, view.focusedSeconds ?? 0)}
          />
        ) : session && view.phase === "focus" && view.mode === "flowtime" && onStartBreak ? (
          <ControlButton icon="cafe-outline" label="Mola ver" variant="ghost" onPress={() => onStartBreak(block)} />
        ) : null}
        {!finishedBreak ? (
          <ControlButton
            icon={view.finished ? "checkmark" : "stop"}
            label={view.finished ? "Tamamla" : "Bitir"}
            variant="solid"
            onPress={() => onFinish(block, focusedMinutes(view))}
          />
        ) : null}
      </View>
      {finishedBreak ? (
        <View style={styles.controls}>
          {onChooseMode ? (
            <ControlButton
              icon="options-outline"
              label="Mod seç"
              variant="ghost"
              onPress={() => onChooseMode(block, view.focusedSeconds ?? 0)}
            />
          ) : null}
          <ControlButton
            icon="checkmark"
            label="Planı tamamla"
            variant="ghost"
            onPress={() => onFinish(block, focusedMinutes(view))}
          />
        </View>
      ) : null}
      {finishedBreak && (onExtend || onMoveToTomorrow) ? (
        <View style={styles.controls}>
          {onExtend ? (
            <ControlButton
              icon="add"
              label="+15 dk"
              accessibilityLabel={`${block.title} planını 15 dakika uzat`}
              variant="ghost"
              onPress={() => onExtend(block)}
            />
          ) : null}
          {onMoveToTomorrow ? (
            <ControlButton
              icon="arrow-forward"
              label="Yarına taşı"
              accessibilityLabel={`${block.title} planını yarına taşı`}
              variant="ghost"
              onPress={() => onMoveToTomorrow(block)}
            />
          ) : null}
        </View>
      ) : null}
      {view.finished && !session && (onExtend || onMoveToTomorrow) ? (
        <View style={styles.controls}>
          {onExtend ? (
            <ControlButton
              icon="add"
              label="+15 dk"
              accessibilityLabel={`${block.title} planını 15 dakika uzat`}
              variant="ghost"
              onPress={() => onExtend(block)}
            />
          ) : null}
          {onMoveToTomorrow ? (
            <ControlButton
              icon="arrow-forward"
              label="Yarına taşı"
              accessibilityLabel={`${block.title} planını yarına taşı`}
              variant="ghost"
              onPress={() => onMoveToTomorrow(block)}
            />
          ) : null}
        </View>
      ) : null}
      {!session && onChooseMode ? (
        <ControlButton
          icon="options-outline"
          label="Odak yöntemi seç"
          variant="ghost"
          onPress={() => onChooseMode(block, view.focusedSeconds ?? view.elapsedSeconds)}
        />
      ) : null}
    </View>
  );
}

type ControlButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  /** Görünen etiket kısaysa ekran okuyucuya giden açık ad. */
  accessibilityLabel?: string;
  variant: "solid" | "ghost";
  onPress: () => void;
};

function ControlButton({ icon, label, accessibilityLabel, variant, onPress }: ControlButtonProps) {
  const solid = variant === "solid";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.control,
        solid ? styles.controlSolid : styles.controlGhost,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={18} color={solid ? mobileTheme.colors.onAccent : mobileTheme.colors.onPrimary} />
      <Text style={[styles.controlText, solid ? styles.controlTextSolid : null]}>{label}</Text>
    </Pressable>
  );
}

const modeLabels: Record<FocusMode, string> = {
  pomodoro25: "25/5",
  pomodoro50: "50/10",
  flowtime: "Akışına göre",
  free: "Serbest",
};

const styles = themedStyles(() => ({
  card: {
    gap: 8,
    padding: 20,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.primaryDeep,
    ...mobileTheme.shadow.card,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  eyebrow: { flexShrink: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft, letterSpacing: 1 },
  status: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: mobileTheme.colors.accent },
  statusDotPaused: { backgroundColor: mobileTheme.colors.accentSoft },
  statusText: { ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft },
  title: { ...mobileTheme.type.title, color: mobileTheme.colors.onPrimary },
  meta: { ...mobileTheme.type.body, color: mobileTheme.colors.accentSoft },
  ringArea: { paddingVertical: 12 },
  controls: { flexDirection: "row", gap: 10 },
  control: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.full,
  },
  controlSolid: { backgroundColor: mobileTheme.colors.accent },
  controlGhost: { borderWidth: 1.5, borderColor: mobileTheme.colors.accentSoft },
  controlText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.onPrimary },
  controlTextSolid: { color: mobileTheme.colors.onAccent },
  pressed: { opacity: 0.85 },
}));

import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { PlanBlock } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

export type FocusPrimaryAction = "pause" | "resume" | "start" | "complete";

type FocusTransportPanelProps = {
  block: PlanBlock;
  primaryAction: FocusPrimaryAction;
  canExtend: boolean;
  elapsedMinutes: number;
  accentColor: string;
  modeSummary: string;
  onExtend?: (block: PlanBlock) => void;
  onPause: (block: PlanBlock) => void;
  onResume: () => void;
  onStartRecommended: (block: PlanBlock) => void;
  onMoveToTomorrow: (block: PlanBlock) => void;
  onFinish: (block: PlanBlock, minutes: number) => void;
  onCloseAfterAction: () => void;
  onOpenModePicker: () => void;
};

/** Odak ekranındaki +15 / Ana oynatma-tamamlama / Yarına taşı kontrolleri ve yöntem seçici kartı. */
export function FocusTransportPanel({
  block,
  primaryAction,
  canExtend,
  elapsedMinutes,
  accentColor,
  modeSummary,
  onExtend,
  onPause,
  onResume,
  onStartRecommended,
  onMoveToTomorrow,
  onFinish,
  onCloseAfterAction,
  onOpenModePicker,
}: FocusTransportPanelProps) {
  const finishAndClose = () => {
    onFinish(block, elapsedMinutes);
    onCloseAfterAction();
  };

  const renderPrimaryCircle = () => {
    if (primaryAction === "complete") {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${block.title} planını tamamla`}
          onPress={finishAndClose}
          style={({ pressed }) => [styles.primaryCircle, styles.primaryCircleComplete, pressed && styles.pressed]}
        >
          <Ionicons name="checkmark" size={32} color={mobileTheme.colors.onPrimary} />
        </Pressable>
      );
    }

    const icon = primaryAction === "pause" ? "pause" : "play";
    const label =
      primaryAction === "pause"
        ? "Odağı duraklat"
        : primaryAction === "resume"
          ? "Odağı devam ettir"
          : "Odak seansı başlat";
    const handlePress = () => {
      if (primaryAction === "pause") {
        onPause(block);
        return;
      }
      if (primaryAction === "resume") {
        onResume();
        return;
      }
      onStartRecommended(block);
    };

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={handlePress}
        style={({ pressed }) => [styles.primaryCircle, { backgroundColor: accentColor }, pressed && styles.pressed]}
      >
        <Ionicons name={icon} size={32} color={mobileTheme.colors.onPrimary} />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.transportRow}>
        {canExtend && onExtend ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Süreye 15 dakika ekle"
            onPress={() => onExtend(block)}
            style={({ pressed }) => [styles.secondaryCol, pressed && styles.pressed]}
          >
            <View style={styles.secondaryCircle}>
              <Text style={styles.extendBadgeText}>+15</Text>
            </View>
            <Text style={styles.controlLabel}>Süre ekle</Text>
          </Pressable>
        ) : (
          <View style={styles.secondarySpacer} />
        )}

        {renderPrimaryCircle()}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Planı yarına taşı"
          onPress={() => {
            onMoveToTomorrow(block);
            onCloseAfterAction();
          }}
          style={({ pressed }) => [styles.secondaryCol, pressed && styles.pressed]}
        >
          <View style={styles.secondaryCircle}>
            <Ionicons name="arrow-forward-outline" size={22} color={mobileTheme.colors.text} />
          </View>
          <Text style={styles.controlLabel}>Yarına taşı</Text>
        </Pressable>
      </View>

      {primaryAction !== "complete" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${block.title} planını tamamla`}
          onPress={finishAndClose}
          style={({ pressed }) => [styles.completeBtn, pressed && styles.completeBtnPressed]}
        >
          <Ionicons name="checkmark" size={20} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.completeBtnText}>Planı tamamla</Text>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Odak yöntemi, ${modeSummary}. Değiştirmek için dokun`}
        onPress={onOpenModePicker}
        style={({ pressed }) => [styles.modeSelectorCard, pressed && styles.pressed]}
      >
        <View style={styles.modeSelectorText}>
          <Text style={styles.modeSelectorLabel}>Odak yöntemi</Text>
          <Text style={styles.modeSelectorValue}>{modeSummary}</Text>
        </View>
        <Ionicons name="chevron-up" size={20} color={mobileTheme.colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flexGrow: 1,
    gap: mobileTheme.spacing.lg,
  },
  transportRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: mobileTheme.spacing.lg + mobileTheme.spacing.xs,
  },
  secondaryCol: { minWidth: 72, alignItems: "center", gap: mobileTheme.spacing.sm },
  secondarySpacer: { minWidth: 72 },
  secondaryCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  extendBadgeText: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  controlLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  primaryCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.raised,
  },
  primaryCircleComplete: {
    backgroundColor: mobileTheme.colors.success,
  },
  completeBtn: {
    minHeight: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.sm,
  },
  completeBtnPressed: { backgroundColor: mobileTheme.colors.primarySoft },
  completeBtnText: { ...mobileTheme.type.subheading, color: mobileTheme.colors.primaryDeep },
  modeSelectorCard: {
    marginTop: "auto",
    minHeight: 60,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm + 2,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  modeSelectorText: { flex: 1, minWidth: 0, gap: mobileTheme.spacing.xxs },
  modeSelectorLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  modeSelectorValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  pressed: { opacity: 0.84 },
}));

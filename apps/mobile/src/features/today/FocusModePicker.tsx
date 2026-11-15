import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CustomFocusDurationBox } from "./CustomFocusDurationBox";
import {
  DEFAULT_CUSTOM_FOCUS,
  getBlockMinutes,
  recommendedFocusModeForMinutes,
  type CustomFocusDurations,
  type FocusMode,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type PickerOptionMode = "pomodoro25" | "pomodoro50" | "free" | "custom";

type ModeOption = {
  mode: PickerOptionMode;
  label: string;
  detail: string;
};

const FOCUS_OPTIONS: readonly ModeOption[] = [
  { mode: "pomodoro25", label: "25 / 5", detail: "25 dk odak · 5 dk mola" },
  { mode: "pomodoro50", label: "50 / 10", detail: "50 dk odak · 10 dk mola" },
  { mode: "free", label: "Serbest", detail: "Mola yok, sadece süre tutulur" },
  { mode: "custom", label: "Özel", detail: "Odak ve mola süresini kendin ayarla" },
];

type FocusModePickerProps = {
  block: PlanBlock;
  todayKey: string;
  activeMode: FocusMode | undefined;
  timer?: FocusTimerState | null;
  onApplyMode: (block: PlanBlock, mode: FocusMode, custom?: CustomFocusDurations) => void;
  onClose: () => void;
};

function initialCustomFromTimer(
  blockId: string,
  todayKey: string,
  timer: FocusTimerState | null | undefined
): CustomFocusDurations {
  const session = timer?.session;
  if (
    timer?.blockId === blockId &&
    timer.dateKey === todayKey &&
    session?.mode === "custom" &&
    session.durationSeconds
  ) {
    return {
      focusMinutes: Math.max(1, Math.min(180, Math.round(session.durationSeconds / 60))),
      breakMinutes: Math.max(0, Math.min(60, Math.round(session.breakDurationSeconds / 60))),
    };
  }
  return { ...DEFAULT_CUSTOM_FOCUS };
}

function stepMinutes(current: number, delta: number, min: number, max: number): number {
  const next = current === 1 && delta > 0 ? 5 : current + delta;
  return Math.min(max, Math.max(min, next));
}

/** Odak ekranının üzerine açılan alt sayfa yöntem seçicisi. */
export function FocusModePicker({ block, todayKey, activeMode, timer, onApplyMode, onClose }: FocusModePickerProps) {
  const insets = useSafeAreaInsets();
  const planMinutes = getBlockMinutes(block) || 30;
  const recommended = recommendedFocusModeForMinutes(planMinutes);

  const [draftMode, setDraftMode] = useState<PickerOptionMode>(() =>
    activeMode === "pomodoro25" || activeMode === "pomodoro50" || activeMode === "free" || activeMode === "custom"
      ? activeMode
      : (recommended ?? "pomodoro25")
  );
  const [customDurations, setCustomDurations] = useState<CustomFocusDurations>(() =>
    initialCustomFromTimer(block.id, todayKey, timer)
  );

  const adjustFocus = (delta: number) =>
    setCustomDurations(prev => ({ ...prev, focusMinutes: stepMinutes(prev.focusMinutes, delta, 1, 180) }));

  const adjustBreak = (delta: number) =>
    setCustomDurations(prev => ({ ...prev, breakMinutes: Math.min(60, Math.max(0, prev.breakMinutes + delta)) }));

  const handleApply = () => {
    onApplyMode(block, draftMode, draftMode === "custom" ? customDurations : undefined);
    onClose();
  };

  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Yöntem seçiciyi kapat"
        onPress={onClose}
        style={styles.scrim}
      />

      <View
        accessibilityViewIsModal
        style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, mobileTheme.spacing.lg) + 4 }]}
      >
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            Odak yöntemi
          </Text>
          <Text style={styles.subtitle}>İstediğin an değiştirebilirsin</Text>
        </View>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.optionsList}
        >
          {FOCUS_OPTIONS.map(option => {
            const selected = draftMode === option.mode;
            const fitsPlan = recommended === option.mode;
            const detailText =
              option.mode === "custom" && selected
                ? `${customDurations.focusMinutes} dk odak · ${customDurations.breakMinutes > 0 ? `${customDurations.breakMinutes} dk mola` : "mola yok"}`
                : option.detail;

            return (
              <Pressable
                key={option.mode}
                accessibilityRole="radio"
                accessibilityLabel={`${option.label}, ${detailText}${fitsPlan ? ", Plana uyar" : ""}`}
                accessibilityState={{ checked: selected }}
                onPress={() => setDraftMode(option.mode)}
                style={({ pressed }) => [
                  styles.optionRow,
                  selected && styles.optionRowSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.optionCopy}>
                  <View style={styles.optionTitleRow}>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                    {fitsPlan ? (
                      <View style={styles.fitBadge}>
                        <Text style={styles.fitBadgeText}>Plana uyar</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.optionDetail}>{detailText}</Text>
                </View>

                <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                  {selected ? <View style={styles.radioInner} /> : null}
                </View>
              </Pressable>
            );
          })}

          {draftMode === "custom" ? (
            <CustomFocusDurationBox
              durations={customDurations}
              onAdjustFocus={adjustFocus}
              onAdjustBreak={adjustBreak}
            />
          ) : null}
        </ScrollView>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Seçilen odak yöntemini uygula"
          onPress={handleApply}
          style={({ pressed }) => [styles.applyBtn, pressed && styles.pressed]}
        >
          <Text style={styles.applyText}>Uygula</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "flex-end",
    zIndex: 30,
  },
  scrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: mobileTheme.colors.scrim,
  },
  sheet: {
    maxHeight: "82%",
    backgroundColor: mobileTheme.colors.background,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    paddingTop: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingHorizontal: 20,
    gap: mobileTheme.spacing.md,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
  },
  header: {
    gap: mobileTheme.spacing.xs,
  },
  title: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textMuted,
  },
  scroll: {
    flexShrink: 1,
  },
  optionsList: {
    gap: 10,
  },
  optionRow: {
    minHeight: 68,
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
  optionRowSelected: {
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  optionCopy: {
    flex: 1,
    minWidth: 0,
    gap: mobileTheme.spacing.xxs,
  },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    flexWrap: "wrap",
  },
  optionLabel: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  fitBadge: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  fitBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  optionDetail: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: mobileTheme.colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.primary,
  },
  applyBtn: {
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  applyText: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.onPrimary,
  },
  pressed: { opacity: 0.85 },
}));

import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CustomFocusDurations } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type CustomFocusDurationBoxProps = {
  durations: CustomFocusDurations;
  onAdjustFocus: (delta: number) => void;
  onAdjustBreak: (delta: number) => void;
};

/** Özel odak yöntemi seçildiğinde odak ve mola sürelerini 5 dakikalık adımlarla ayarlar. */
export function CustomFocusDurationBox({ durations, onAdjustFocus, onAdjustBreak }: CustomFocusDurationBoxProps) {
  return (
    <View style={styles.customBox}>
      <View style={styles.stepperRow}>
        <Text style={styles.stepperLabel}>Odak süresi</Text>
        <View style={styles.stepperControls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Odak süresini 5 dakika azalt"
            accessibilityState={{ disabled: durations.focusMinutes <= 1 }}
            onPress={() => onAdjustFocus(-5)}
            disabled={durations.focusMinutes <= 1}
            style={({ pressed }) => [
              styles.stepBtn,
              durations.focusMinutes <= 1 && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
          </Pressable>
          <Text style={styles.stepperValue}>{durations.focusMinutes} dk</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Odak süresini 5 dakika artır"
            accessibilityState={{ disabled: durations.focusMinutes >= 180 }}
            onPress={() => onAdjustFocus(5)}
            disabled={durations.focusMinutes >= 180}
            style={({ pressed }) => [
              styles.stepBtn,
              durations.focusMinutes >= 180 && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.stepperDivider} />

      <View style={styles.stepperRow}>
        <Text style={styles.stepperLabel}>Mola süresi</Text>
        <View style={styles.stepperControls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mola süresini 5 dakika azalt"
            accessibilityState={{ disabled: durations.breakMinutes <= 0 }}
            onPress={() => onAdjustBreak(-5)}
            disabled={durations.breakMinutes <= 0}
            style={({ pressed }) => [
              styles.stepBtn,
              durations.breakMinutes <= 0 && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
          </Pressable>
          <Text style={styles.stepperValue}>{durations.breakMinutes > 0 ? `${durations.breakMinutes} dk` : "Yok"}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mola süresini 5 dakika artır"
            accessibilityState={{ disabled: durations.breakMinutes >= 60 }}
            onPress={() => onAdjustBreak(5)}
            disabled={durations.breakMinutes >= 60}
            style={({ pressed }) => [
              styles.stepBtn,
              durations.breakMinutes >= 60 && styles.stepBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  customBox: {
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  stepperRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  stepperLabel: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    flex: 1,
    flexShrink: 1,
    minWidth: 110,
  },
  stepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  stepBtn: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnDisabled: { opacity: 0.4 },
  stepperValue: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.primaryDeep,
    minWidth: 56,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  stepperDivider: {
    height: 1,
    backgroundColor: mobileTheme.colors.border,
  },
  pressed: { opacity: 0.85 },
}));

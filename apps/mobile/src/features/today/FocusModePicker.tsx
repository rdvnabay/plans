import { Pressable, Text, View } from "react-native";
import type { FocusMode, PlanBlock } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const FOCUS_MODES: readonly { mode: FocusMode; label: string; detail: string }[] = [
  { mode: "pomodoro25", label: "25 / 5", detail: "25 dk odak · 5 dk mola" },
  { mode: "pomodoro50", label: "50 / 10", detail: "50 dk odak · 10 dk mola" },
  { mode: "flowtime", label: "Akışına göre", detail: "İleri sayar · 1/5 mola" },
  { mode: "free", label: "Serbest", detail: "Süresiz odak sayacı" },
];

type FocusModePickerProps = {
  block: PlanBlock;
  activeMode: FocusMode | undefined;
  onSelectMode: (block: PlanBlock, mode: FocusMode) => void;
};

/** Odak kontrol panelindeki Pomodoro / Akışına göre / Serbest yöntem seçicisi. */
export function FocusModePicker({ block, activeMode, onSelectMode }: FocusModePickerProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>Odak yöntemini seç</Text>
      <Text style={styles.subtitle}>İstediğin zaman duraklatabilir veya bitirebilirsin.</Text>
      <View style={styles.grid}>
        {FOCUS_MODES.map(option => {
          const selected = activeMode === option.mode;
          return (
            <Pressable
              key={option.mode}
              accessibilityRole="button"
              accessibilityLabel={`${option.label}, ${option.detail}`}
              accessibilityState={{ selected }}
              onPress={() => onSelectMode(block, option.mode)}
              style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
              <Text style={styles.detail}>{option.detail}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  section: { gap: mobileTheme.spacing.sm, paddingTop: mobileTheme.spacing.xs },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.touchTarget.gap },
  card: {
    width: "48%",
    minHeight: mobileTheme.touchTarget.min,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.xs,
  },
  cardSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  label: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  labelSelected: { color: mobileTheme.colors.primaryDeep },
  detail: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.8 },
}));

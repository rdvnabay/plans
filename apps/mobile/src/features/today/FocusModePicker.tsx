import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { FocusMode, PlanBlock } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const FOCUS_MODES: readonly {
  mode: FocusMode;
  label: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { mode: "pomodoro25", label: "25 / 5", detail: "25 dk odak · 5 dk mola", icon: "timer-outline" },
  { mode: "pomodoro50", label: "50 / 10", detail: "50 dk odak · 10 dk mola", icon: "hourglass-outline" },
  { mode: "flowtime", label: "Akış", detail: "İleri sayar · 1/5 mola", icon: "pulse-outline" },
  { mode: "free", label: "Serbest", detail: "Süresiz odak sayacı", icon: "infinite-outline" },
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
      <View style={styles.headerRow}>
        <Text style={styles.title}>Odak Yöntemi</Text>
        <Text style={styles.subtitle}>İstediğin an değiştir</Text>
      </View>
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
              style={({ pressed }) => [styles.pill, selected && styles.pillSelected, pressed && styles.pressed]}
            >
              <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
                <Ionicons
                  name={option.icon}
                  size={16}
                  color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
                />
              </View>
              <View style={styles.textCol}>
                <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
                  {option.label}
                </Text>
                <Text style={styles.detail} numberOfLines={1}>
                  {option.detail}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  section: { gap: mobileTheme.spacing.sm, paddingTop: mobileTheme.spacing.xs },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  title: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.touchTarget.gap,
  },
  pill: {
    minWidth: "47%",
    flexGrow: 1,
    flexBasis: "47%",
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.sm,
  },
  pillSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  iconWrap: {
    width: mobileTheme.spacing.xl,
    height: mobileTheme.spacing.xl,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  textCol: { flex: 1, minWidth: 0, gap: mobileTheme.spacing.xs / 2 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  labelSelected: { color: mobileTheme.colors.primaryDeep },
  detail: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.85 },
}));

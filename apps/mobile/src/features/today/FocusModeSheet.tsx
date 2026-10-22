import { Pressable, Text, View } from "react-native";
import { type FocusMode } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";

const modes: readonly { value: FocusMode; title: string; description: string }[] = [
  { value: "pomodoro25", title: "25/5", description: "25 dk odak, 5 dk mola" },
  { value: "pomodoro50", title: "50/10", description: "50 dk odak, 10 dk mola" },
  { value: "flowtime", title: "Akışına göre", description: "Odak sürene göre orantılı mola" },
  { value: "free", title: "Serbest", description: "Süreyi sen belirle" },
];

export function FocusModeSheet({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (mode: FocusMode) => void;
}) {
  return (
    <Sheet visible={visible} title="Odak yöntemini seç" onClose={onClose}>
      <Text style={styles.description}>İstediğin zaman duraklatabilir veya bitirebilirsin.</Text>
      <View style={styles.options}>
        {modes.map(mode => (
          <Pressable
            key={mode.value}
            accessibilityRole="button"
            accessibilityLabel={`${mode.title}, ${mode.description}`}
            accessibilityState={{ selected: false }}
            onPress={() => onSelect(mode.value)}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Text style={styles.title}>{mode.title}</Text>
            <Text style={styles.description}>{mode.description}</Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  options: { gap: 8 },
  option: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.75 },
}));

import { Text, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type InlineStepperProps = {
  /** Ekran okuyucu ve küçük üst etiket (ör. "Başlangıç"). */
  label: string;
  /** Gösterilen değer (ör. "09:00", "45 dk"). */
  display: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  canIncrease?: boolean;
};

/** Yan yana iki tanesi sığan, etiketli tek satır −/+ seçici. */
export function InlineStepper({
  label,
  display,
  onDecrease,
  onIncrease,
  canDecrease = true,
  canIncrease = true,
}: InlineStepperProps) {
  return (
    <View style={styles.container}>
      <IconButton icon="remove" label={`${label} azalt`} variant="plain" disabled={!canDecrease} onPress={onDecrease} />
      <View style={styles.value}>
        <Text style={styles.label}>{label}</Text>
        <Text accessibilityLabel={`${label}: ${display}`} accessibilityLiveRegion="polite" style={styles.display}>
          {display}
        </Text>
      </View>
      <IconButton icon="add" label={`${label} artır`} variant="plain" disabled={!canIncrease} onPress={onIncrease} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  value: { flex: 1, alignItems: "center" },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  display: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
}));

import { Text, TextInput, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type CompactCounterProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Etiket rengi (ör. doğru = yeşil); anlam yalnızca renkte değil, etikette de var. */
  accent?: string;
  max?: number;
};

/**
 * Yan yana 2–3 tanesi sığan küçük sayaç (ör. Doğru / Yanlış / Boş).
 * Küçük değişiklikler −/+ ile, büyük sayılar değere dokunup yazılarak girilir.
 */
export function CompactCounter({ label, value, onChange, accent, max = 999 }: CompactCounterProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.label, accent ? { color: accent } : null]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={String(value)}
        onChangeText={text => {
          const digits = text.replace(/[^0-9]/g, "");
          onChange(Math.min(max, digits ? Number(digits) : 0));
        }}
        keyboardType="number-pad"
        selectTextOnFocus
        maxLength={String(max).length}
        style={styles.value}
      />
      <View style={styles.buttons}>
        <IconButton
          icon="remove"
          label={`${label} azalt`}
          disabled={value <= 0}
          onPress={() => onChange(Math.max(0, value - 1))}
        />
        <IconButton
          icon="add"
          label={`${label} artır`}
          disabled={value >= max}
          onPress={() => onChange(Math.min(max, value + 1))}
        />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  value: {
    width: 72,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 8,
    textAlign: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  buttons: { flexDirection: "row", gap: 4 },
}));

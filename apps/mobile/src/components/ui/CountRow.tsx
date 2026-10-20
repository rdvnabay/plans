import { Text, TextInput, View } from "react-native";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type CountRowProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Etiket rengi (ör. doğru = yeşil); anlam etikette de yazar. */
  accent?: string;
  /** Etiketin altındaki kısa açıklama. */
  hint?: string;
  max?: number;
};

/**
 * Tam genişlikte sayı satırı: küçük düzeltmeler −/+ (1'er), büyük sayılar değere dokunup doğrudan yazılarak girilir.
 * Üst üste 2–3 tanesi Doğru / Yanlış / Boş gibi alanlar için kullanılır.
 */
export function CountRow({ label, value, onChange, accent, hint, max = 999 }: CountRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={[styles.label, accent ? { color: accent } : null]}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <IconButton
        icon="remove"
        label={`${label} azalt`}
        variant="plain"
        disabled={value <= 0}
        onPress={() => onChange(Math.max(0, value - 1))}
      />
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
        style={styles.input}
      />
      <IconButton
        icon="add"
        label={`${label} artır`}
        variant="plain"
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  row: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 14,
    paddingRight: 4,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  copy: { flex: 1, gap: 2 },
  label: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  input: {
    width: 64,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 6,
    textAlign: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
}));

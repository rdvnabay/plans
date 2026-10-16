import { StyleSheet, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme } from "@/theme";

type NumberStepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Birim (ör. "dk", "sayfa", "km"). */
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  /** Tek dokunuşla seçilebilen hazır değerler. */
  presets?: readonly number[];
  /** Değerin gösterimi (ör. ondalık km). */
  format?: (value: number) => string;
};

/** Klavyesiz sayı girişi: −/+ ve hazır değer çipleri. */
export function NumberStepper({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  max = 9999,
  presets,
  format = current => String(current),
}: NumberStepperProps) {
  const display = `${format(value)}${unit ? ` ${unit}` : ""}`;
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next * 100) / 100));
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <IconButton icon="remove" label={`${label} azalt`} disabled={value <= min} onPress={() => onChange(clamp(value - step))} />
        <Text accessibilityLabel={`${label}: ${display}`} accessibilityLiveRegion="polite" style={styles.value}>
          {display}
        </Text>
        <IconButton icon="add" label={`${label} artır`} disabled={value >= max} onPress={() => onChange(clamp(value + step))} />
      </View>
      {presets?.length ? (
        <View style={styles.presets}>
          {presets.map(preset => (
            <Chip
              key={preset}
              label={`${format(preset)}${unit ? ` ${unit}` : ""}`}
              selected={preset === value}
              onPress={() => onChange(clamp(preset))}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  value: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  presets: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});

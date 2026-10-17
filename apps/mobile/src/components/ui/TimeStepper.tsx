import { Text, View } from "react-native";
import { formatClock } from "@personalhub/shared";
import { IconButton } from "@/components/ui/IconButton";
import { mobileTheme, themedStyles } from "@/theme";

type TimeStepperProps = {
  label: string;
  /** Gün içindeki dakika. */
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
};

/** Klavyesiz saat seçimi: −/+ ile çeyrek saatlik adımlar. */
export function TimeStepper({ label, value, onChange, step = 15, min = 0, max = 24 * 60 - step }: TimeStepperProps) {
  const clock = formatClock(value);
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <IconButton
          icon="remove"
          label={`${label} ${step} dakika geri`}
          disabled={value - step < min}
          onPress={() => onChange(Math.max(min, value - step))}
        />
        <Text accessibilityLabel={`${label}: ${clock}`} accessibilityLiveRegion="polite" style={styles.value}>
          {clock}
        </Text>
        <IconButton
          icon="add"
          label={`${label} ${step} dakika ileri`}
          disabled={value + step > max}
          onPress={() => onChange(Math.min(max, value + step))}
        />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { flex: 1, gap: 6 },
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
  value: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
}));

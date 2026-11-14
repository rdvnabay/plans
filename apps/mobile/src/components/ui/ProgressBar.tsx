import { View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type ProgressBarProps = {
  /** 0–1 arası. */
  value: number;
  color?: string;
  trackColor?: string;
  label: string;
};

export function ProgressBar({ value, color, trackColor, label }: ProgressBarProps) {
  const percent = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.track, trackColor ? { backgroundColor: trackColor } : null]}
    >
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color ?? mobileTheme.colors.primary }]} />
    </View>
  );
}

const styles = themedStyles(() => ({
  track: {
    height: 8,
    overflow: "hidden",
    borderRadius: mobileTheme.radius.xxs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  fill: { height: "100%", borderRadius: mobileTheme.radius.xxs },
}));

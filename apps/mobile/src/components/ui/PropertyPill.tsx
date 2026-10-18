import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type PropertyPillProps = {
  icon: keyof typeof Ionicons.glyphMap;
  /** Şu anki değer (ör. "09:00–09:45", "20 sayfa"). */
  value: string;
  /** Ekran okuyucu için alan adı (ör. "Saat"). */
  label: string;
  expanded: boolean;
  /** Değer atanmamışsa sönük görünür (ör. "Hedef ekle"). */
  empty?: boolean;
  onPress: () => void;
};

/** Değeri özetleyen, dokununca altındaki düzenleyiciyi açan hap. */
export function PropertyPill({ icon, value, label, expanded, empty = false, onPress }: PropertyPillProps) {
  const color = expanded
    ? mobileTheme.colors.primaryDeep
    : empty
      ? mobileTheme.colors.textSecondary
      : mobileTheme.colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      accessibilityState={{ expanded }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        empty && styles.empty,
        expanded && styles.expanded,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text numberOfLines={1} style={[styles.value, { color }]}>
        {value}
      </Text>
      <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={16} color={color} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  pill: {
    flexShrink: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  empty: { borderStyle: "dashed" },
  expanded: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.75 },
  value: { flexShrink: 1, ...mobileTheme.type.label, fontVariant: ["tabular-nums"] },
}));

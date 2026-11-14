import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  variant?: "plain" | "outlined" | "filled";
  disabled?: boolean;
};

/** Yalnız ikonlu düğme: her zaman 48dp dokunma alanı ve erişilebilir etiket. */
export function IconButton({ icon, label, onPress, variant = "outlined", disabled = false }: IconButtonProps) {
  const color = variant === "filled" ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        variant === "outlined" && styles.outlined,
        variant === "filled" && styles.filled,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  base: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
  },
  outlined: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  filled: { backgroundColor: mobileTheme.colors.primary },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
}));

import { ActivityIndicator, Pressable, Text } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
  /** Satırın tamamını kaplasın mı (varsayılan: evet). */
  block?: boolean;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  block = true,
}: ButtonProps) {
  const inactive = disabled || loading;
  const textColor =
    variant === "primary"
      ? mobileTheme.colors.onPrimary
      : variant === "danger"
        ? mobileTheme.colors.danger
        : mobileTheme.colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        block && styles.block,
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "danger" && styles.dangerButton,
        pressed && styles.pressed,
        inactive && styles.inactive,
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : null}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const MIN_HEIGHT = 52;

const styles = themedStyles(() => ({
  base: {
    minHeight: MIN_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    // Android'de yükseklikten çok büyük yarıçap (999), kesirli piksel yoğunluklu ekranlarda
    // (ör. Redmi Note 13, 2.75x) çerçevenin alt kenarını kırpıyor; yarıçap yüksekliğin yarısı.
    borderRadius: MIN_HEIGHT / 2,
  },
  block: { alignSelf: "stretch" },
  primary: { backgroundColor: mobileTheme.colors.primary },
  secondary: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dangerButton: { backgroundColor: mobileTheme.colors.dangerSoft },
  label: { ...mobileTheme.type.bodyStrong },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.55 },
}));

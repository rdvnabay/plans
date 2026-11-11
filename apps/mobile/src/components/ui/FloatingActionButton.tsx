import type { StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export type FloatingActionButtonProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  hint?: string;
  onPress: () => void;
  bottomOffset?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Başparmak erişimine uygun, sağ altta yüzen dairesel birincil eylem (FAB) butonu.
 */
export function FloatingActionButton({
  icon = "add",
  label,
  hint,
  onPress,
  bottomOffset = 20,
  style,
}: FloatingActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, { bottom: bottomOffset }, style, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={32} color={mobileTheme.colors.onPrimary} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  fab: {
    position: "absolute",
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.raised,
    elevation: 8,
    zIndex: 20,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
}));

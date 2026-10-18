import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type EmptyStateProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Boş durum = ne oldu + tek bir sonraki adım. */
export function EmptyState({ icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={24} color={mobileTheme.colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  icon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textAlign: "center" },
  message: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
  action: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    marginTop: 8,
    paddingHorizontal: 20,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  actionText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.8 },
}));

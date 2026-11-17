import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type StoreSectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** %200 yazı ölçeğinde taşmayı önleyen sarılabilir bölüm başlığı ve 48dp eylem bağlantısı. */
export function StoreSectionHeader({ title, subtitle, actionLabel, onAction }: StoreSectionHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {actionLabel && onAction ? (
          <Pressable
            accessibilityRole="button"
            onPress={onAction}
            hitSlop={8}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  wrap: {
    gap: mobileTheme.spacing.xxs,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: mobileTheme.spacing.sm,
  },
  title: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
    flexShrink: 1,
  },
  subtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  action: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
  },
  actionText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
}));

import type { ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconTint?: string;
  /** Sağ taraf; verilmezse ve `onPress` varsa ok gösterilir. */
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityHint?: string;
  /** Satır altına ince ayırıcı çizgi çizer. */
  showDivider?: boolean;
};

export function ListRow({
  title,
  subtitle,
  icon,
  iconColor,
  iconTint,
  trailing,
  onPress,
  accessibilityHint,
  showDivider = false,
}: ListRowProps) {
  const content = (
    <>
      {icon ? (
        <View style={[styles.iconTile, { backgroundColor: iconTint ?? mobileTheme.colors.primarySoft }]}>
          <Ionicons name={icon} size={20} color={iconColor ?? mobileTheme.colors.primaryDeep} />
        </View>
      ) : null}
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ??
        (onPress ? <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} /> : null)}
      {showDivider ? <View style={[styles.divider, !icon && styles.dividerNoIcon]} /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: mobileTheme.spacing.sm },
  iconTile: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
  },
  copy: { flex: 1, gap: mobileTheme.spacing.xxs },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pressed: { opacity: 0.7 },
  divider: {
    position: "absolute",
    left: 54,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: mobileTheme.colors.border,
    opacity: 0.6,
  },
  dividerNoIcon: {
    left: 0,
  },
}));

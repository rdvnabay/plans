import { Pressable, StyleSheet, Text, View } from "react-native";
import { mobileTheme } from "@/theme";

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={styles.action}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  title: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  action: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingLeft: 12 },
  actionText: { ...mobileTheme.type.label, color: mobileTheme.colors.primary },
});

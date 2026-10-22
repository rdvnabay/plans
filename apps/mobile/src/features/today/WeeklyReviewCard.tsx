import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function WeeklyReviewCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Haftalık gözden geçirme. Geçen haftana bak, yeni haftanı planla. Başla."
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        <View style={styles.icon}>
          <Ionicons name="calendar-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Haftalık gözden geçirme</Text>
          <Text style={styles.subtitle}>Geçen haftana bak, yeni haftanı planla.</Text>
        </View>
        <Text style={styles.action}>Başla</Text>
      </Card>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  pressable: { minHeight: mobileTheme.touchTarget.min },
  pressed: { opacity: 0.8 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: mobileTheme.touchTarget.min },
  icon: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flex: 1, gap: 4 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  action: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
}));

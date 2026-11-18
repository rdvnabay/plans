import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { AreaDisplayItem } from "./areasData";

type OtherAreaGridCardProps = {
  item: AreaDisplayItem;
  onOpenArea: (item: AreaDisplayItem) => void;
  onQuickAction: (item: AreaDisplayItem) => void;
};

/** Diğer alanlar bölümündeki 2 sütunlu ızgara kartı: sol üst ikon, sağ üst ikincil eylem ve alt metin. */
export function OtherAreaGridCard({ item, onOpenArea, onQuickAction }: OtherAreaGridCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title} alanını aç, ${item.subtitle}`}
        onPress={() => onOpenArea(item)}
        style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
      >
        <View style={styles.topRow}>
          <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
            <Ionicons name={item.icon} size={22} color={item.color} />
          </View>
        </View>

        <View style={styles.textGroup}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={item.actionLabel}
        hitSlop={4}
        onPress={() => onQuickAction(item)}
        style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
      >
        <Ionicons name={item.actionIcon} size={20} color={mobileTheme.colors.text} />
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    position: "relative",
    width: "48.4%",
    flexGrow: 1,
    borderRadius: 20,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  mainTouch: {
    flex: 1,
    padding: 12,
    gap: mobileTheme.spacing.sm,
    justifyContent: "space-between",
    minHeight: 108,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    paddingRight: 52,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  textGroup: {
    gap: mobileTheme.spacing.xxs,
  },
  title: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.8,
  },
}));

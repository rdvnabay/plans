import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { AreaDisplayItem } from "./areasData";

type PinnedAreaCardProps = {
  item: AreaDisplayItem;
  onOpenArea: (item: AreaDisplayItem) => void;
  onQuickAction: (item: AreaDisplayItem) => void;
};

/** Sabitlenenler bölümündeki tam genişlikli alan kartı: sol ikon, durum/ilerleme ve birincil eylem düğmesi. */
export function PinnedAreaCard({ item, onOpenArea, onQuickAction }: PinnedAreaCardProps) {
  const { indicator } = item;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title} alanını aç, ${item.subtitle}`}
        onPress={() => onOpenArea(item)}
        style={({ pressed }) => [styles.mainTouch, pressed && styles.pressed]}
      >
        <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
          <Ionicons name={item.icon} size={26} color={item.color} />
        </View>

        <View style={styles.body}>
          <View style={styles.textGroup}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>

          {indicator.type === "dots" ? (
            <View style={styles.dotsRow} accessibilityLabel={`${indicator.filled} / ${indicator.total} tamamlandı`}>
              {Array.from({ length: indicator.total }).map((_, index) => {
                const isFilled = index < indicator.filled;
                return (
                  <View
                    key={index}
                    style={[styles.dot, { backgroundColor: isFilled ? item.color : mobileTheme.colors.surfaceSoft }]}
                  />
                );
              })}
            </View>
          ) : (
            <View style={styles.progressTrack} accessibilityLabel={`İlerleme yüzde ${indicator.percent}`}>
              <View style={[styles.progressFill, { width: `${indicator.percent}%`, backgroundColor: item.color }]} />
            </View>
          )}
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={item.actionLabel}
        onPress={() => onQuickAction(item)}
        style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
      >
        <Ionicons name={item.actionIcon} size={22} color={mobileTheme.colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  mainTouch: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: mobileTheme.touchTarget.min,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 7,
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
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: mobileTheme.radius.xxs,
  },
  actionButton: {
    width: mobileTheme.touchTarget.min,
    height: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.8,
  },
}));

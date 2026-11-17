import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type StoreHeroCardProps = {
  onExplorePress: () => void;
};

/** Haftanın koleksiyonu öne çıkan afiş kartı; aksiyonla program listesine kaydırır. */
export function StoreHeroCard({ onExplorePress }: StoreHeroCardProps) {
  return (
    <View style={styles.hero}>
      <View style={styles.ringOuter} pointerEvents="none" />
      <View style={styles.ringInner} pointerEvents="none" />
      <View style={styles.artStack} pointerEvents="none">
        <View style={styles.artOrb} />
        <View style={[styles.artCard, styles.artCardBack]} />
        <View style={[styles.artCard, styles.artCardFront]} />
      </View>

      <View style={styles.content}>
        <View style={styles.kickerRow}>
          <Ionicons name="sparkles" size={14} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.kickerText}>HAFTANIN KOLEKSİYONU</Text>
        </View>

        <Text style={styles.title}>Küçük adımlar, kalıcı değişimler.</Text>
        <Text style={styles.body}>
          Kendine iyi gelecek alışkanlıkları keşfet. Sana uygun bir program seç ve gelişimini kendi ritminde takip et.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Programları keşfet"
          onPress={onExplorePress}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>Programları keşfet</Text>
          <Ionicons name="arrow-forward" size={16} color={mobileTheme.colors.accentText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  hero: {
    position: "relative",
    overflow: "hidden",
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primary,
    padding: mobileTheme.spacing.lg,
    minHeight: 224,
    justifyContent: "center",
    ...mobileTheme.shadow.raised,
  },
  ringOuter: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    right: -70,
    top: -80,
    borderWidth: 1,
    borderColor: mobileTheme.colors.onPrimaryOverlay,
  },
  ringInner: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    right: -35,
    top: -45,
    borderWidth: 1,
    borderColor: mobileTheme.colors.onPrimaryOverlay,
  },
  artStack: {
    position: "absolute",
    right: mobileTheme.spacing.md,
    top: mobileTheme.spacing.md,
    width: 96,
    height: 108,
    opacity: 0.25,
  },
  artOrb: {
    position: "absolute",
    width: 68,
    height: 68,
    borderRadius: 34,
    right: 6,
    top: 4,
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  artCard: {
    position: "absolute",
    bottom: 4,
    borderRadius: mobileTheme.radius.xs,
    borderWidth: 1,
    borderColor: mobileTheme.colors.onPrimaryOverlay,
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  artCardBack: {
    width: 44,
    height: 64,
    right: 38,
    transform: [{ rotate: "-10deg" }],
  },
  artCardFront: {
    width: 48,
    height: 76,
    right: 10,
    transform: [{ rotate: "8deg" }],
  },
  content: {
    gap: mobileTheme.spacing.sm,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
  },
  kickerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
    letterSpacing: 1,
  },
  title: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.onPrimary,
  },
  body: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.onPrimary,
  },
  cta: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.sm,
    marginTop: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  ctaText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.accentText,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
}));

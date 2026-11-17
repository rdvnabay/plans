import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type StoreRhythmBannerProps = {
  onHowItWorks: () => void;
};

/** HTML'deki "KENDİ RİTMİNİ BUL" alt özellik kartı; temaya duyarlı görsel üst şerit ve rehber bağlantısı içerir. */
export function StoreRhythmBanner({ onHowItWorks }: StoreRhythmBannerProps) {
  return (
    <View style={styles.card}>
      <View style={styles.visual} pointerEvents="none">
        <View style={styles.ringLarge} />
        <View style={styles.ringSmall} />
        <Ionicons name="sparkles" size={56} color={mobileTheme.colors.primary} style={styles.sparkIcon} />
      </View>

      <View style={styles.copy}>
        <Text style={styles.eyebrow}>KENDİ RİTMİNİ BUL</Text>
        <Text style={styles.title}>Her hedef büyük bir adımla başlamaz.</Text>
        <Text style={styles.description}>
          Bir alışkanlık seç, kendine uygun bir zaman belirle ve ilerlemeni takip etmeye başla. Mükemmel olmak değil,
          devam etmek önemli.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nasıl çalışır?"
          onPress={onHowItWorks}
          style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>Nasıl çalışır?</Text>
          <Ionicons name="arrow-forward" size={15} color={mobileTheme.colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    borderRadius: mobileTheme.radius.lg,
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  visual: {
    minHeight: 112,
    backgroundColor: mobileTheme.colors.primarySoft,
    position: "relative",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingRight: mobileTheme.spacing.xl,
  },
  ringLarge: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    left: "18%",
    top: -36,
    opacity: 0.7,
  },
  ringSmall: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    left: "26%",
    top: -6,
    opacity: 0.9,
  },
  sparkIcon: {
    opacity: 0.85,
    transform: [{ rotate: "12deg" }],
  },
  copy: {
    padding: mobileTheme.spacing.lg,
    gap: mobileTheme.spacing.sm,
  },
  eyebrow: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 1,
  },
  title: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  description: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  linkButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    minHeight: mobileTheme.touchTarget.min,
    paddingVertical: mobileTheme.spacing.xs,
  },
  linkText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
}));

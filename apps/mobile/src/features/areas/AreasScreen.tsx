import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Alanlar (Gelişim Alanları) Hub Ekranı.
 *
 * Alt gezinme çubuğundaki Alanlar sekmesinden açılır; tüm aktif gelişim modüllerini
 * net ve erişilebilir kartlar halinde listeler.
 */
export function AreasScreen() {
  const router = useRouter();

  return (
    <Screen>
      <ScreenHeader title="Alanlar" subtitle="Gelişim ve takip modülleri" />

      <View style={styles.list}>
        {moduleCatalog.map(item => (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.title} alanını aç`}
            accessibilityHint={item.description}
            onPress={() => router.push(item.route)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={styles.info}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>
                {item.description}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  list: {
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 14,
    ...mobileTheme.shadow.raised,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  cardTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));

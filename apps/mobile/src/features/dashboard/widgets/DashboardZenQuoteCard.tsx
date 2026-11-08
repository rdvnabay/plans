import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

export function DashboardZenQuoteCard() {
  return (
    <View style={styles.container}>
      <Card style={styles.quoteCard}>
        <View style={styles.iconWrap}>
          <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
        </View>

        <Text style={styles.quoteText}>
          “Mühim olan ne kadar hızlı koştuğun değil; hangi yöne, ne niyetle yürüdüğündür.”
        </Text>

        <Text style={styles.authorText}>GÜNÜN FARKINDALIĞI · İSTİKAMET</Text>
      </Card>

      {/* Alanları Özelleştirme Düğmesi */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Gelişim alanlarını düzenle veya yeni alan ekle"
        onPress={() => router.push("/profile")}
        style={({ pressed }) => [styles.manageButton, pressed && styles.pressed]}
      >
        <Ionicons name="options-outline" size={16} color={mobileTheme.colors.primary} />
        <Text style={styles.manageButtonText}>Gelişim Alanlarını Özelleştir</Text>
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
    marginBottom: 20,
  },
  quoteCard: {
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  quoteText: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontStyle: "italic",
    textAlign: "center",
    color: mobileTheme.colors.text,
    lineHeight: 20,
  },
  authorText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.primary,
  },
  manageButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  manageButtonText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));

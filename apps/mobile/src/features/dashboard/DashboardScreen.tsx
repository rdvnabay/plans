import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";
import { Screen } from "@/components/Screen";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { BentoGrid } from "@/features/dashboard/BentoGrid";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Pano Ekranı (Bento Dashboard)
 * Kullanıcının takip ettiği hayat alanlarına doğrudan erişim ve tek dokunuşla mikro aksiyon almasını sağlar.
 */
export function DashboardScreen() {
  const { data: summary } = useDashboardSummary();

  return (
    <Screen>
      <ScreenHeader
        title="Pano"
        subtitle="Gelişim alanların tek bakışta, anında aksiyon al."
        trailing={
          <IconButton
            icon="options-outline"
            label="Alanları düzenle"
            onPress={() => router.push("/profile")}
          />
        }
      />

      <BentoGrid
        activeStreakDays={summary?.activeStreakDays ?? 7}
        todayMinutes={summary?.todayMinutes ?? 65}
      />

      {/* Alanları Düzenleme / Yönetme Çubuğu */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Alanları yönet veya yeni alan ekle"
        onPress={() => router.push("/profile")}
        style={({ pressed }) => [styles.manageButton, pressed && styles.pressed]}
      >
        <Ionicons name="settings-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.manageButtonText}>Gelişim Alanlarını Düzenle</Text>
      </Pressable>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  manageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    marginTop: 8,
    minHeight: mobileTheme.touchTarget.min,
  },
  manageButtonText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));

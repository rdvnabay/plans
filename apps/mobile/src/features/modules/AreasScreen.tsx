import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { getVisibleModules } from "@/features/modules/moduleCatalog";
import { FirstUseTip, useOnboarding } from "@/features/onboarding";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

export function AreasScreen() {
  const { enabledModules } = useMobilePreferences();
  const { moduleKey } = useOnboarding();
  const modules = getVisibleModules(enabledModules);
  const focusArea = modules.find(module => module.key === moduleKey);

  return (
    <Screen>
      <ScreenHeader
        title="Alanlar"
        subtitle="Takip ettiğin alanlar. Birine dokun, kaydını gir."
        trailing={
          <IconButton icon="options-outline" label="Alanları düzenle" onPress={() => router.push("/profile")} />
        }
      />
      <FirstUseTip
        id="areas"
        title={focusArea ? `${focusArea.title} ile başlayabilirsin` : "Alanlarını keşfet"}
        message={
          focusArea
            ? `${focusArea.description}. Diğer alanlarını da dilediğin zaman kullanabilirsin.`
            : "Bir alan seçip ilk kaydını ekleyebilirsin."
        }
      />

      {modules.length === 0 ? (
        <EmptyState
          icon="grid-outline"
          title="Açık alan yok"
          message="Takip etmek istediğin alanları Profil ekranından seçebilirsin."
          actionLabel="Alanları seç"
          onAction={() => router.push("/profile")}
        />
      ) : (
        <View style={styles.grid}>
          {modules.map(entry => (
            <Pressable
              key={entry.key}
              accessibilityRole="button"
              accessibilityLabel={`${entry.title}. ${entry.description}`}
              onPress={() => router.push(entry.route)}
              style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
            >
              <View style={[styles.icon, { backgroundColor: entry.tint }]}>
                <Ionicons name={entry.icon} size={24} color={entry.color} />
              </View>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.title}>
                  {entry.title}
                </Text>
                <Text numberOfLines={2} style={styles.description}>
                  {entry.description}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable accessibilityRole="button" onPress={() => router.push("/profile")} style={styles.manage}>
        <Ionicons name="add-circle-outline" size={20} color={mobileTheme.colors.primary} />
        <Text style={styles.manageText}>Alan ekle veya gizle</Text>
      </Pressable>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 140,
    justifyContent: "space-between",
    gap: 12,
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  pressed: { opacity: 0.75 },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 16 },
  copy: { gap: 4 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  manage: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  manageText: { ...mobileTheme.type.label, color: mobileTheme.colors.primary },
}));

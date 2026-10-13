import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileTheme } from "@/theme";

const modules: {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
}[] = [
  { title: "Spor takibi", description: "Antrenman ve hareket geçmişin", icon: "fitness-outline", color: "#34d399", route: "/sports" },
  { title: "Dil öğrenme", description: "Kelime kartları ve tekrar çalışmaları", icon: "language-outline", color: "#c084fc", route: "/language" },
  { title: "İslami gelişim", description: "Günlük namaz takibi", icon: "moon-outline", color: "#f472b6", route: "/islam" },
  { title: "Bütçe", description: "Gelir ve gider kayıtların", icon: "wallet-outline", color: "#60a5fa", route: "/budget" },
  { title: "Günlük akış", description: "Günün saat saat planı", icon: "time-outline", color: "#fbbf24", route: "/timeline" },
  { title: "Ayarlar", description: "Modüller ve uygulama tercihleri", icon: "settings-outline", color: "#a1a1aa", route: "/settings" },
];

export default function MoreScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.kicker}>PERSONALHUB</Text>
        <Text style={styles.title}>Modüller</Text>
        <Text style={styles.subtitle}>Kişisel alanlarının tamamına buradan ulaşabilirsin.</Text>
      </View>

      <View style={styles.moduleList}>
        {modules.map(module => {
          return (
            <Pressable
              key={module.title}
              accessibilityRole="button"
              onPress={() => router.push(module.route as never)}
              style={({ pressed }) => [styles.moduleCard, pressed && styles.moduleCardPressed]}
            >
              <View style={[styles.iconTile, { backgroundColor: `${module.color}18` }]}>
                <Ionicons name={module.icon} size={21} color={module.color} />
              </View>
              <View style={styles.moduleCopy}>
                <Text style={styles.moduleTitle}>{module.title}</Text>
                <Text style={styles.moduleDescription}>{module.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footerCard}>
        <Ionicons name="phone-portrait-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.footerText}>Modülleri açıp kayıtlarını doğrudan telefonundan yönetebilirsin.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.sm },
  kicker: { color: mobileTheme.colors.primary, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  title: { marginTop: 7, color: mobileTheme.colors.text, fontSize: 28, fontWeight: "700" },
  subtitle: { marginTop: 6, color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  moduleList: { gap: 9 },
  moduleCard: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 11, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  moduleCardPressed: { backgroundColor: mobileTheme.colors.surfaceRaised, borderColor: mobileTheme.colors.primary },
  iconTile: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.sm },
  moduleCopy: { flex: 1, gap: 4 },
  moduleTitle: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  moduleDescription: { color: mobileTheme.colors.textMuted, fontSize: 11 },
  footerCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 13, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.surfaceRaised },
  footerText: { flex: 1, color: mobileTheme.colors.textSecondary, fontSize: 11, lineHeight: 17 },
});

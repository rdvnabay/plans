import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileTheme } from "@/theme";

const groups = [
  { title: "Eğitim ve okuma", items: [
    { title: "Sınav hazırlığı", description: "TYT, AYT ve deneme sonuçları", icon: "school-outline", color: "#a78bfa", route: "/exams" },
    { title: "Kitaplar", description: "Okuma rafı ve sayfa ilerlemesi", icon: "book-outline", color: "#60a5fa", route: "/library" },
    { title: "Dil öğrenme", description: "Kelime kartları ve tekrarlar", icon: "language-outline", color: "#c084fc", route: "/language" },
  ] },
  { title: "Sağlık ve hareket", items: [
    { title: "Spor takibi", description: "Antrenman ve hareket geçmişi", icon: "fitness-outline", color: "#34d399", route: "/sports" },
  ] },
  { title: "Maneviyat", items: [
    { title: "İslami gelişim", description: "Namaz, Kur’an ve günlük takip", icon: "moon-outline", color: "#f472b6", route: "/islam" },
  ] },
  { title: "Finans", items: [
    { title: "Bütçe", description: "Gelir ve gider kayıtları", icon: "wallet-outline", color: "#60a5fa", route: "/budget" },
  ] },
];

export default function TrackingScreen() {
  return <Screen>
    <View style={styles.header}><Text style={styles.kicker}>ALANLARINA GÖZ AT</Text><Text style={styles.title}>Takipler</Text><Text style={styles.subtitle}>İhtiyacın olan alanı seçip kaldığın yerden devam et.</Text></View>
    {groups.map(group => <View key={group.title}>
      <Text style={styles.groupTitle}>{group.title}</Text>
      <View style={styles.moduleList}>{group.items.map(module => <Pressable key={module.title} accessibilityRole="button" onPress={() => router.push(module.route as never)} style={({ pressed }) => [styles.moduleCard, pressed && styles.pressed]}>
        <View style={[styles.iconTile, { backgroundColor: `${module.color}18` }]}><Ionicons name={module.icon as keyof typeof Ionicons.glyphMap} size={21} color={module.color} /></View>
        <View style={styles.moduleCopy}><Text style={styles.moduleTitle}>{module.title}</Text><Text style={styles.moduleDescription}>{module.description}</Text></View>
        <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
      </Pressable>)}</View>
    </View>)}
  </Screen>;
}

const styles = StyleSheet.create({
  header: { paddingTop: mobileTheme.spacing.sm, paddingBottom: 4, gap: 5 },
  kicker: { color: mobileTheme.colors.primary, fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  title: { color: mobileTheme.colors.text, fontSize: 28, fontWeight: "700" },
  subtitle: { color: mobileTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
  groupTitle: { marginBottom: 9, color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  moduleList: { gap: 8 },
  moduleCard: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 11, paddingVertical: 9, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface },
  pressed: { backgroundColor: mobileTheme.colors.surfaceRaised, borderColor: mobileTheme.colors.primary },
  iconTile: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: mobileTheme.radius.sm },
  moduleCopy: { flex: 1, gap: 4 },
  moduleTitle: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  moduleDescription: { color: mobileTheme.colors.textMuted, fontSize: 11 },
});

import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileTheme } from "@/theme";
import { useMobilePreferences } from "@/state/MobilePreferences";

const groups = [
  { title: "Eğitim ve okuma", icon: "book-outline", items: [
    { key: "exams", title: "Sınav hazırlığı", description: "TYT, AYT ve deneme sonuçları", icon: "school-outline", color: "#6B55B5", tint: "#F0EDFA", route: "/exams" },
    { key: "library", title: "Kitaplar", description: "Okuma rafı ve sayfa ilerlemesi", icon: "book-outline", color: "#3172A0", tint: "#EAF3F8", route: "/library" },
    { key: "language", title: "Dil öğrenme", description: "Kelime kartları ve tekrarlar", icon: "language-outline", color: "#8550A5", tint: "#F4ECF8", route: "/language" },
  ] },
  { title: "Sağlık ve hareket", icon: "fitness-outline", items: [
    { key: "sports", title: "Spor takibi", description: "Antrenman ve hareket geçmişi", icon: "fitness-outline", color: "#16803D", tint: "#E9F4EC", route: "/sports" },
  ] },
  { title: "Maneviyat", icon: "moon-outline", items: [
    { key: "islam", title: "İslami gelişim", description: "Namaz, Kur’an ve günlük takip", icon: "moon-outline", color: "#A36A19", tint: "#FBF2E4", route: "/islam" },
  ] },
  { title: "Finans", icon: "wallet-outline", items: [
    { key: "budget", title: "Bütçe", description: "Gelir ve gider kayıtları", icon: "wallet-outline", color: "#2E7D70", tint: "#E9F4F1", route: "/budget" },
  ] },
];

export default function TrackingScreen() {
  const { enabledModules } = useMobilePreferences();
  const visibleGroups = groups.map(group => ({ ...group, items: group.items.filter(item => enabledModules.has(item.key)) })).filter(group => group.items.length > 0);
  const moduleCount = visibleGroups.reduce((count, group) => count + group.items.length, 0);
  return <Screen>
    <View style={styles.header}>
      <Text style={styles.kicker}>KİŞİSEL ALANIN</Text>
      <Text style={styles.title}>Takipler</Text>
      <Text style={styles.subtitle}>Önem verdiğin alanlarda ilerlemeni tek yerde takip et.</Text>
    </View>

    <View style={styles.introCard}>
      <View style={styles.introIcon}><Ionicons name="leaf-outline" size={22} color={mobileTheme.colors.primary} /></View>
      <View style={styles.introCopy}>
        <Text style={styles.introTitle}>Kendi ritminde ilerle</Text>
        <Text style={styles.introText}>{moduleCount} gelişim alanı seni bekliyor</Text>
      </View>
      <Ionicons name="sparkles-outline" size={20} color={mobileTheme.colors.primary} />
    </View>

    {visibleGroups.map(group => <View key={group.title} style={styles.group}>
      <View style={styles.groupHeading}>
        <View style={styles.groupIcon}><Ionicons name={group.icon as keyof typeof Ionicons.glyphMap} size={16} color={mobileTheme.colors.primary} /></View>
        <Text style={styles.groupTitle}>{group.title}</Text>
      </View>
      <View style={styles.moduleList}>{group.items.map(module => <Pressable key={module.title} accessibilityRole="button" onPress={() => router.push(module.route as never)} style={({ pressed }) => [styles.moduleCard, pressed && styles.pressed]}>
        <View style={[styles.iconTile, { backgroundColor: module.tint }]}><Ionicons name={module.icon as keyof typeof Ionicons.glyphMap} size={21} color={module.color} /></View>
        <View style={styles.moduleCopy}><Text style={styles.moduleTitle}>{module.title}</Text><Text style={styles.moduleDescription}>{module.description}</Text></View>
        <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
      </Pressable>)}</View>
    </View>)}
  </Screen>;
}

const styles = StyleSheet.create({
  header: { gap: 6, paddingTop: 5, paddingBottom: 2 },
  kicker: { color: mobileTheme.colors.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: mobileTheme.colors.text, fontSize: 31, lineHeight: 37, fontWeight: "800", letterSpacing: -0.7 },
  subtitle: { color: mobileTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  introCard: { minHeight: 78, flexDirection: "row", alignItems: "center", gap: 12, padding: 15, borderRadius: mobileTheme.radius.md, backgroundColor: mobileTheme.colors.primarySoft },
  introIcon: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: "#FFFFFF" },
  introCopy: { flex: 1, gap: 3 },
  introTitle: { color: mobileTheme.colors.primaryDeep, fontSize: 14, fontWeight: "800" },
  introText: { color: mobileTheme.colors.textSecondary, fontSize: 12 },
  group: { gap: 10 },
  groupHeading: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  groupIcon: { width: 27, height: 27, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: mobileTheme.colors.primarySoft },
  groupTitle: { color: mobileTheme.colors.text, fontSize: 15, fontWeight: "800" },
  moduleList: { gap: 9 },
  moduleCard: { minHeight: 78, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 13, paddingVertical: 12, borderRadius: mobileTheme.radius.md, borderWidth: 1, borderColor: mobileTheme.colors.border, backgroundColor: mobileTheme.colors.surface, ...mobileTheme.shadow.card },
  iconTile: { width: 46, height: 46, alignItems: "center", justifyContent: "center", borderRadius: 15 },
  moduleCopy: { flex: 1, gap: 4 },
  moduleTitle: { color: mobileTheme.colors.text, fontSize: 14, fontWeight: "700" },
  moduleDescription: { color: mobileTheme.colors.textMuted, fontSize: 12 },
  pressed: { opacity: 0.72 },
});

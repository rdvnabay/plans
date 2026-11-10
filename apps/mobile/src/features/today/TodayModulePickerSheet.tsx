import { Ionicons } from "@expo/vector-icons";
import { type Href, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export interface TodayModulePickerSheetProps {
  visible: boolean;
  onClose: () => void;
}

interface ModuleNavItem {
  id: string;
  name: string;
  route: Href;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const MODULES: readonly ModuleNavItem[] = [
  {
    id: "exams",
    name: "Sınav Hazırlığı",
    route: "/exams" as Href,
    icon: "school-outline",
    description: "Denemeler, soru hedefleri ve konu takibi",
  },
  {
    id: "courses",
    name: "Dersler",
    route: "/courses" as Href,
    icon: "calendar-outline",
    description: "Haftalık ders programı, zil ve sınav takvimi",
  },
  {
    id: "library",
    name: "Kitaplar",
    route: "/library" as Href,
    icon: "book-outline",
    description: "Okuma listesi, sayfa takibi ve kütüphane",
  },
  {
    id: "sports",
    name: "Spor & Egzersiz",
    route: "/sports" as Href,
    icon: "barbell-outline",
    description: "Antrenman programı ve günlük hareket",
  },
  {
    id: "islam",
    name: "İslami Gelişim",
    route: "/islam" as Href,
    icon: "moon-outline",
    description: "Namaz vakitleri, Kur'an ve zikir takibi",
  },
  {
    id: "language",
    name: "Yabancı Dil",
    route: "/language" as Href,
    icon: "language-outline",
    description: "Kelime kartları ve pratik hedefleri",
  },
  {
    id: "budget",
    name: "Bütçe & Harcama",
    route: "/budget" as Href,
    icon: "wallet-outline",
    description: "Gelir-gider dengesi ve harcama takibi",
  },
] as const;

/**
 * Bugün ekranı için Alanlar Geçiş Çekmecesi.
 *
 * Yalnızca modül sayfalarına hızlı, net ve dikkat dağıtmayan bir geçiş (navigasyon)
 * sunar. Her satır geniş bir dokunma hedefi olarak doğrudan ilgili alana yönlendirir.
 */
export function TodayModulePickerSheet({ visible, onClose }: TodayModulePickerSheetProps) {
  const router = useRouter();

  if (!visible) return null;

  const handleNavigate = (route: Href) => {
    onClose();
    router.push(route);
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {/* Karartma scrim - dışarı dokunulduğunda paneli kapatır */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Alanlar menüsünü kapat"
        onPress={onClose}
        style={styles.scrim}
      />

      <View style={styles.drawerCard}>
        {/* Üst tutamaç */}
        <View style={styles.drawerHandle} />

        {/* Başlık ve Kapatma */}
        <View style={styles.drawerHeader}>
          <View style={styles.headerTexts}>
            <Text style={styles.drawerTitle}>Alanlar</Text>
            <Text style={styles.drawerSubtitle}>Gitmek istediğin modülü seç</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Menüyü kapat"
            hitSlop={8}
            onPress={onClose}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
          >
            <Ionicons name="close" size={20} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>

        {/* 6 Modül Navigasyon Listesi */}
        <View style={styles.moduleList}>
          {MODULES.map(m => (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityLabel={`${m.name} sayfasına git`}
              accessibilityHint={`${m.description}`}
              onPress={() => handleNavigate(m.route)}
              style={({ pressed }) => [styles.moduleRow, pressed && styles.rowPressed]}
            >
              <View style={styles.iconBox}>
                <Ionicons name={m.icon} size={20} color={mobileTheme.colors.primary} />
              </View>

              <View style={styles.rowContent}>
                <Text style={styles.moduleName} numberOfLines={1}>
                  {m.name}
                </Text>
                <Text style={styles.moduleDesc} numberOfLines={1}>
                  {m.description}
                </Text>
              </View>

              <View style={styles.arrowBox}>
                <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    justifyContent: "flex-end",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: mobileTheme.colors.scrim,
  },
  drawerCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    borderTopWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.sm,
    paddingBottom: mobileTheme.spacing.xl,
    ...mobileTheme.shadow.raised,
  },
  drawerHandle: {
    width: 40,
    height: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.border,
    alignSelf: "center",
    marginBottom: mobileTheme.spacing.xs,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: mobileTheme.spacing.sm,
  },
  headerTexts: {
    flex: 1,
  },
  drawerTitle: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  drawerSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleList: {
    gap: 8,
  },
  moduleRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: 10,
    minHeight: mobileTheme.touchTarget.min,
    gap: mobileTheme.spacing.sm,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  rowContent: {
    flex: 1,
  },
  moduleName: {
    ...mobileTheme.type.label,
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  moduleDesc: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  arrowBox: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  rowPressed: {
    opacity: 0.75,
    backgroundColor: mobileTheme.colors.surface,
    transform: [{ scale: 0.99 }],
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.94 }],
  },
}));

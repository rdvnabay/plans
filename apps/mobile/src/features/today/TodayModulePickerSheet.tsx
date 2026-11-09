import { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export interface TodayModulePickerSheetProps {
  visible: boolean;
  onClose: () => void;
}

const MODULES = [
  {
    id: "exams",
    name: "Sınav Hazırlığı",
    shortName: "Sınav",
    route: "/exams" as Href,
    icon: "school-outline" as const,
  },
  { id: "library", name: "Kitaplar", shortName: "Kitap", route: "/library" as Href, icon: "book-outline" as const },
  { id: "sports", name: "Spor", shortName: "Spor", route: "/sports" as Href, icon: "barbell-outline" as const },
  { id: "islam", name: "İslami Gelişim", shortName: "İbadet", route: "/islam" as Href, icon: "moon-outline" as const },
  {
    id: "language",
    name: "Yabancı Dil",
    shortName: "Dil",
    route: "/language" as Href,
    icon: "language-outline" as const,
  },
  { id: "budget", name: "Bütçe", shortName: "Bütçe", route: "/budget" as Href, icon: "wallet-outline" as const },
] as const;

/**
 * Bugün ekranı için alt menüyü kapatmadan, hemen üzerinde yüzen hızlı modül geçiş kartı.
 * 6 modül ikonunu ve kısa isimlerini başparmak hizasında sunar.
 */
export function TodayModulePickerSheet({ visible, onClose }: TodayModulePickerSheetProps) {
  const router = useRouter();

  if (!visible) return null;

  const handleSelect = (route: Href) => {
    onClose();
    router.push(route);
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {/* Arka plan karartması - dışarı dokunulduğunda paneli kapatır */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Alanlar menüsünü kapat"
        onPress={onClose}
        style={styles.scrim}
      />

      {/* Alt menünün bir tık üstünde yüzen oval modül dock kartı */}
      <View style={styles.floatingCard}>
        <View style={styles.dockRow}>
          {MODULES.map(m => (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityLabel={m.name}
              accessibilityHint={`${m.name} modülünü açar`}
              onPress={() => handleSelect(m.route)}
              style={({ pressed }) => [styles.moduleItem, pressed && styles.pressed]}
            >
              <View style={styles.iconBox}>
                <Ionicons name={m.icon} size={22} color={mobileTheme.colors.text} />
              </View>
              <Text style={styles.moduleLabel} numberOfLines={1}>
                {m.shortName}
              </Text>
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
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  floatingCard: {
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 10,
    ...mobileTheme.shadow.raised,
    elevation: 12,
  },
  dockRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  moduleItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  moduleLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
}));

import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBarScreenProvider } from "@/components/Screen";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, [IconName, IconName]> = {
  index: ["sunny", "sunny-outline"],
  calendar: ["calendar", "calendar-outline"],
  dashboard: ["layers", "layers-outline"],
  test: ["flask", "flask-outline"],
  test2: ["add-circle", "add-circle-outline"],
  areas: ["apps", "apps-outline"],
};

/** Alt gezinme: Bugün · Takvim · Pano · Laboratuvar · test2 · Alanlar. */
export default function TabLayout() {
  // Sekme çubuğu renkleri temadan okunur; tema değişince çubuk yeniden çizilir.
  useThemePreferences();
  const insets = useSafeAreaInsets();

  return (
    <TabBarScreenProvider value>
      <Tabs
        safeAreaInsets={{ bottom: insets.bottom }}
        screenOptions={({ route }) => ({
          headerShown: false,
          sceneStyle: { backgroundColor: mobileTheme.colors.background },
          tabBarActiveTintColor: mobileTheme.colors.primary,
          tabBarInactiveTintColor: mobileTheme.colors.textMuted,
          tabBarLabelStyle: styles.label,
          tabBarStyle: [styles.bar, { height: 74 + insets.bottom, paddingBottom: insets.bottom + 8 }],
          tabBarIcon: ({ color, focused }) => {
            const icons = tabIcons[route.name];
            // Sekme renkleri tema token'larından gelen metinlerdir; ColorValue tipi null ve sayıyı da kapsar.
            const tint = typeof color === "string" ? color : undefined;
            return icons ? <Ionicons name={focused ? icons[0] : icons[1]} size={24} color={tint} /> : null;
          },
        })}
      >
        <Tabs.Screen name="index" options={{ title: "Bugün" }} />
        <Tabs.Screen name="calendar" options={{ title: "Takvim" }} />
        <Tabs.Screen name="dashboard" options={{ title: "Pano" }} />
        <Tabs.Screen name="test" options={{ title: "Laboratuvar" }} />
        <Tabs.Screen name="test2" options={{ title: "test2" }} />
        <Tabs.Screen name="areas" options={{ title: "Alanlar" }} />
        <Tabs.Screen name="add" options={{ href: null }} />
      </Tabs>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  bar: {
    paddingTop: 8,
    backgroundColor: mobileTheme.colors.surface,
    borderTopColor: mobileTheme.colors.border,
    borderTopWidth: 1,
    elevation: 12,
  },
  label: { fontSize: 12, fontWeight: "600", marginTop: 2 },
}));

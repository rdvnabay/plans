import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { mobileTheme } from "@/theme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const screenOptions = ({ route }: { route: { name: string } }) => ({
    headerShown: false,
    tabBarActiveTintColor: mobileTheme.colors.primary,
    tabBarInactiveTintColor: mobileTheme.colors.textMuted,
    tabBarStyle: {
      backgroundColor: mobileTheme.colors.surface,
      borderTopColor: mobileTheme.colors.border,
      borderTopWidth: 1,
      height: 64 + insets.bottom,
      paddingTop: 8,
      paddingBottom: Math.max(insets.bottom, 9),
      shadowColor: mobileTheme.colors.primaryDeep,
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: -4 },
      elevation: 12,
    },
    tabBarLabelStyle: { fontSize: 10, fontWeight: "600" as const, marginTop: 3 },
    tabBarIcon: ({ color, size, focused }: { color: import("react-native").ColorValue; size: number; focused: boolean }) => {
      const iconByRoute: Record<string, keyof typeof Ionicons.glyphMap> = {
        index: focused ? "home" : "home-outline",
        more: focused ? "albums" : "albums-outline",
        stats: focused ? "stats-chart" : "stats-chart-outline",
        timeline: focused ? "calendar" : "calendar-outline",
        settings: focused ? "person-circle" : "person-circle-outline",
      };
      return <Ionicons name={iconByRoute[route.name] ?? "ellipse-outline"} size={size} color={color} />;
    },
  });

  return (
    <Tabs safeAreaInsets={{ bottom: insets.bottom }} screenOptions={screenOptions}>
      <Tabs.Screen name="index" options={{ title: "Genel" }} />
      <Tabs.Screen name="more" options={{ title: "Takipler" }} />
      <Tabs.Screen name="stats" options={{ title: "İstatistik" }} />
      <Tabs.Screen name="timeline" options={{ title: "Takvim" }} />
      <Tabs.Screen name="settings" options={{ title: "Profil" }} />
      <Tabs.Screen name="exams" options={{ href: null, title: "Sınav" }} />
      <Tabs.Screen name="library" options={{ href: null, title: "Kitaplar" }} />
      <Tabs.Screen name="sports" options={{ href: null, title: "Spor takibi" }} />
      <Tabs.Screen name="language" options={{ href: null, title: "Dil öğrenme" }} />
      <Tabs.Screen name="islam" options={{ href: null, title: "İslami gelişim" }} />
      <Tabs.Screen name="budget" options={{ href: null, title: "Bütçe" }} />
    </Tabs>
  );
}

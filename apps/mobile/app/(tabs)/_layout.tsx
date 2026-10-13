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
      height: 58 + insets.bottom,
      paddingTop: 6,
      paddingBottom: Math.max(insets.bottom, 8),
    },
    tabBarLabelStyle: { fontSize: 11, fontWeight: "600" as const, marginTop: 2 },
    tabBarIcon: ({ color, size, focused }: { color: import("react-native").ColorValue; size: number; focused: boolean }) => {
      const iconByRoute: Record<string, keyof typeof Ionicons.glyphMap> = {
        index: focused ? "home" : "home-outline",
        exams: focused ? "school" : "school-outline",
        library: focused ? "book" : "book-outline",
        more: focused ? "apps" : "apps-outline",
      };
      return <Ionicons name={iconByRoute[route.name] ?? "ellipse-outline"} size={size} color={color} />;
    },
  });

  return (
    <Tabs safeAreaInsets={{ bottom: insets.bottom }} screenOptions={screenOptions}>
      <Tabs.Screen name="index" options={{ title: "Genel" }} />
      <Tabs.Screen name="exams" options={{ title: "Sınav" }} />
      <Tabs.Screen name="library" options={{ title: "Kitaplar" }} />
      <Tabs.Screen name="more" options={{ title: "Diğer" }} />
      <Tabs.Screen name="sports" options={{ href: null, title: "Spor takibi" }} />
      <Tabs.Screen name="language" options={{ href: null, title: "Dil öğrenme" }} />
      <Tabs.Screen name="islam" options={{ href: null, title: "İslami gelişim" }} />
      <Tabs.Screen name="budget" options={{ href: null, title: "Bütçe" }} />
      <Tabs.Screen name="timeline" options={{ href: null, title: "Günlük akış" }} />
      <Tabs.Screen name="settings" options={{ href: null, title: "Ayarlar" }} />
    </Tabs>
  );
}

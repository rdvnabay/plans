import { useCallback, useEffect, useState } from "react";
import { router, Tabs, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBarScreenProvider, useBottomTabSwipe } from "@/components/Screen";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, [IconName, IconName]> = {
  index: ["sunny", "sunny-outline"],
  test: ["flask", "flask-outline"],
  test2: ["add-circle", "add-circle-outline"],
  test3: ["school", "school-outline"],
  areas: ["apps", "apps-outline"],
};

const VISIBLE_TAB_HREFS = ["/", "/test", "/areas", "/test2", "/test3"] as const;
type VisibleTabHref = (typeof VISIBLE_TAB_HREFS)[number];

function MainTabSwipeBridge() {
  const pathname = usePathname();
  const handleSelectTab = useCallback((href: string) => {
    router.navigate(href as VisibleTabHref);
  }, []);

  useBottomTabSwipe<string>(VISIBLE_TAB_HREFS, pathname, handleSelectTab);
  return null;
}

/** Alt gezinme: Akış · Ajanda · Alanlar · test2 · test3. */
export default function TabLayout() {
  // Sekme çubuğu renkleri temadan okunur; tema değişince çubuk yeniden çizilir.
  useThemePreferences();
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (active) setReduceMotion(Boolean(enabled));
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", enabled => {
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return (
    <TabBarScreenProvider value>
      <MainTabSwipeBridge />
      <Tabs
        safeAreaInsets={{ bottom: insets.bottom }}
        screenOptions={({ route }) => ({
          headerShown: false,
          animation: reduceMotion ? "none" : "shift",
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
        <Tabs.Screen name="index" options={{ title: "Akış" }} />
        <Tabs.Screen name="calendar" options={{ href: null }} />
        <Tabs.Screen name="test" options={{ title: "Ajanda" }} />
        <Tabs.Screen name="areas" options={{ title: "Alanlar" }} />
        <Tabs.Screen name="test2" options={{ title: "test2" }} />
        <Tabs.Screen name="test3" options={{ title: "test3" }} />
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

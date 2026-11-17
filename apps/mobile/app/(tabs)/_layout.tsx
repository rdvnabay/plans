import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { TabBarScreenProvider } from "@/components/Screen";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, [IconName, IconName]> = {
  index: ["sunny", "sunny-outline"],
  agenda: ["calendar", "calendar-outline"],
  areas: ["apps", "apps-outline"],
  test: ["flask", "flask-outline"],
  store: ["storefront", "storefront-outline"],
};

function CustomBottomTabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      style={[
        styles.bar,
        {
          minHeight: 74 + insets.bottom,
          paddingBottom: insets.bottom + 8,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key] ?? {};
        if (options?.hidden) return null;

        const isFocused = state.index === index;
        const icons = tabIcons[route.name];
        const label = options?.title ?? route.name;

        const onPress = () => {
          if (!isFocused) {
            navigateToTab(route.key);
          }
        };

        const color = isFocused ? mobileTheme.colors.primary : mobileTheme.colors.textMuted;
        const iconName = icons ? (isFocused ? icons[0] : icons[1]) : "ellipse";

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={label}
            onPress={onPress}
            style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}
          >
            <Ionicons name={iconName} size={24} color={color} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Alt gezinme: Akış · Ajanda · Alanlar · test · Mağaza (yalnızca dokunarak geçiş). */
export default function TabLayout() {
  // Sekme çubuğu renkleri temadan okunur; tema değişince çubuk yeniden çizilir.
  useThemePreferences();
  const reduceMotion = useReduceMotion();

  return (
    <TabBarScreenProvider value>
      <Tabs
        tabBar={props => <CustomBottomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: reduceMotion ? "none" : "shift",
          sceneStyle: { backgroundColor: mobileTheme.colors.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Akış" }} />
        <Tabs.Screen name="agenda" options={{ title: "Ajanda" }} />
        <Tabs.Screen name="areas" options={{ title: "Alanlar" }} />
        <Tabs.Screen name="test" options={{ title: "test" }} />
        <Tabs.Screen name="store" options={{ title: "Mağaza" }} />
      </Tabs>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderTopColor: mobileTheme.colors.border,
    borderTopWidth: 1,
    elevation: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: mobileTheme.touchTarget.min,
    gap: mobileTheme.spacing.xxs,
  },
  pressed: {
    opacity: 0.7,
  },
  label: { ...mobileTheme.type.captionStrong, marginTop: mobileTheme.spacing.xxs },
}));

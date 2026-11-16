import { useEffect, useState } from "react";
import { TopTabs, type MaterialTopTabBarProps } from "expo-router/js-top-tabs";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, View, useWindowDimensions } from "react-native";
import { TabBarScreenProvider } from "@/components/Screen";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, [IconName, IconName]> = {
  index: ["sunny", "sunny-outline"],
  test: ["flask", "flask-outline"],
  test2: ["add-circle", "add-circle-outline"],
  test3: ["school", "school-outline"],
  test4: ["sparkles", "sparkles-outline"],
  areas: ["apps", "apps-outline"],
};

function CustomBottomTabBar({ state, descriptors, navigateToTab, insets }: MaterialTopTabBarProps) {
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

/** Alt gezinme: Akış · Ajanda · Alanlar · test2 · test3. */
export default function TabLayout() {
  // Sekme çubuğu renkleri temadan okunur; tema değişince çubuk yeniden çizilir.
  useThemePreferences();
  const { width } = useWindowDimensions();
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
      <TopTabs
        tabBarPosition="bottom"
        tabBar={props => <CustomBottomTabBar {...props} />}
        initialLayout={{ width }}
        screenOptions={{
          swipeEnabled: true,
          animationEnabled: !reduceMotion,
        }}
      >
        <TopTabs.Screen name="index" options={{ title: "Akış", swipeEnabled: true }} />
        <TopTabs.Screen name="test" options={{ title: "Ajanda", swipeEnabled: true }} />
        <TopTabs.Screen name="areas" options={{ title: "Alanlar", swipeEnabled: true }} />
        <TopTabs.Screen name="test2" options={{ title: "test2", swipeEnabled: true }} />
        <TopTabs.Screen name="test3" options={{ title: "test3", swipeEnabled: true }} />
        <TopTabs.Screen name="test4" options={{ title: "test4", swipeEnabled: true }} />
      </TopTabs>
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

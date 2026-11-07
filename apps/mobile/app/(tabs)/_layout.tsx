import type { ComponentProps } from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBarScreenProvider } from "@/components/Screen";
import { useQuickAdd } from "@/features/quick-add/QuickAddProvider";
import { useThemePreferences } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcons: Record<string, [IconName, IconName]> = {
  index: ["sunny", "sunny-outline"],
  plan: ["calendar", "calendar-outline"],
  dashboard: ["layers", "layers-outline"],
  areas: ["grid", "grid-outline"],
  test: ["flask", "flask-outline"],
  test2: ["analytics", "analytics-outline"],
  test3: ["time", "time-outline"],
};

/** Alt gezinme: Bugün · Plan · (+) · Pano · Alanlar · Test · Test 2. Ortadaki düğme Ekle panelini (Yaptım / Planla) açar. */
export default function TabLayout() {
  // Sekme çubuğu renkleri temadan okunur; tema değişince çubuk yeniden çizilir.
  useThemePreferences();
  const insets = useSafeAreaInsets();
  const { openQuickAdd } = useQuickAdd();

  return (
    <TabBarScreenProvider value>
      <Tabs
        safeAreaInsets={{ bottom: insets.bottom }}
        screenOptions={({ route }) => ({
          headerShown: false,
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
        <Tabs.Screen name="plan" options={{ title: "Plan" }} />
        <Tabs.Screen
          name="add"
          options={{
            title: "Ekle",
            tabBarButton: props => <QuickAddTabButton {...props} onOpen={() => openQuickAdd()} />,
          }}
          listeners={{ tabPress: event => event.preventDefault() }}
        />
        <Tabs.Screen name="dashboard" options={{ title: "Pano" }} />
        <Tabs.Screen name="areas" options={{ title: "Alanlar" }} />
        <Tabs.Screen name="test" options={{ title: "Test" }} />
        <Tabs.Screen name="test2" options={{ title: "Test 2" }} />
        <Tabs.Screen name="test3" options={{ title: "Test 3" }} />
      </Tabs>
    </TabBarScreenProvider>
  );
}

type TabButtonProps = { onOpen: () => void; style?: ComponentProps<typeof View>["style"] };

function QuickAddTabButton({ onOpen, style }: TabButtonProps) {
  return (
    <View style={[style, styles.addSlot]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ekle"
        accessibilityHint="Yaptığın bir işi kaydeder ya da bugüne plan ekler"
        onPress={onOpen}
        style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
      >
        <Ionicons name="add" size={30} color={mobileTheme.colors.onPrimary} />
      </Pressable>
    </View>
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
  addSlot: { flex: 1, alignItems: "center", justifyContent: "center" },
  addButton: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -18,
    borderRadius: 20,
    backgroundColor: mobileTheme.colors.primary,
    ...mobileTheme.shadow.raised,
  },
  addPressed: { transform: [{ scale: 0.95 }] },
}));

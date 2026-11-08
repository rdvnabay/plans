import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

export type LibraryTab = "reading" | "shelves" | "goals" | "analytics";

type LibraryBottomNavProps = {
  activeTab: LibraryTab;
  onSelectTab: (tab: LibraryTab) => void;
  onQuickAdd: () => void;
};

type TabItem = {
  key: LibraryTab;
  label: string;
  icons: [IconName, IconName];
};

const leftTabs: TabItem[] = [
  { key: "reading", label: "Okuma", icons: ["book", "book-outline"] },
  { key: "shelves", label: "Kitaplık", icons: ["library", "library-outline"] },
];

const rightTabs: TabItem[] = [
  { key: "goals", label: "Hedefler", icons: ["trophy", "trophy-outline"] },
  { key: "analytics", label: "Analiz", icons: ["stats-chart", "stats-chart-outline"] },
];

export function LibraryBottomNav({ activeTab, onSelectTab, onQuickAdd }: LibraryBottomNavProps) {
  const insets = useSafeAreaInsets();

  const renderTab = (item: TabItem) => {
    const focused = activeTab === item.key;
    const icon = focused ? item.icons[0] : item.icons[1];
    const color = focused ? mobileTheme.colors.primary : mobileTheme.colors.textMuted;

    return (
      <Pressable
        key={item.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={item.label}
        onPress={() => onSelectTab(item.key)}
        style={({ pressed }) => [styles.tabButton, pressed && styles.tabPressed]}
      >
        <Ionicons name={icon} size={23} color={color} />
        <Text style={[styles.label, { color }]}>{item.label}</Text>
      </Pressable>
    );
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          height: 68 + insets.bottom,
          paddingBottom: insets.bottom + 6,
        },
      ]}
    >
      {leftTabs.map(renderTab)}

      <View style={styles.addSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Okuma Kaydet veya Kitap Ekle"
          accessibilityHint="Kaldığın sayfayı günceller veya yeni kitap ekler"
          onPress={onQuickAdd}
          style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
        >
          <Ionicons name="add" size={28} color={mobileTheme.colors.onPrimary} />
        </Pressable>
      </View>

      {rightTabs.map(renderTab)}
    </View>
  );
}

const styles = themedStyles(() => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderTopColor: mobileTheme.colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
    elevation: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: mobileTheme.touchTarget.min,
    gap: 2,
  },
  tabPressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
  addSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  addButton: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -16,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.primary,
    elevation: 6,
    shadowColor: mobileTheme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  addPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
}));

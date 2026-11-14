import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabSwipe } from "@/components/Screen";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

export type BudgetTab = "overview" | "income" | "expense" | "bills" | "limits" | "analytics";

type BudgetBottomNavProps = {
  activeTab: BudgetTab;
  onSelectTab: (tab: BudgetTab) => void;
};

type TabItem = {
  key: BudgetTab;
  label: string;
  icons: [IconName, IconName];
};

const navTabs: TabItem[] = [
  { key: "overview", label: "Özet", icons: ["wallet", "wallet-outline"] },
  { key: "income", label: "Gelir", icons: ["arrow-down-circle", "arrow-down-circle-outline"] },
  { key: "expense", label: "Gider", icons: ["arrow-up-circle", "arrow-up-circle-outline"] },
  { key: "bills", label: "Faturalar", icons: ["receipt", "receipt-outline"] },
  { key: "limits", label: "Limitler", icons: ["card", "card-outline"] },
  { key: "analytics", label: "Analiz", icons: ["pie-chart", "pie-chart-outline"] },
];

const tabOrder: readonly BudgetTab[] = navTabs.map(item => item.key);

export function BudgetBottomNav({ activeTab, onSelectTab }: BudgetBottomNavProps) {
  const insets = useSafeAreaInsets();
  useBottomTabSwipe(tabOrder, activeTab, onSelectTab);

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
        <Ionicons name={icon} size={22} color={color} />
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
      {navTabs.map(renderTab)}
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
    fontSize: 10,
    fontWeight: "600",
  },
}));

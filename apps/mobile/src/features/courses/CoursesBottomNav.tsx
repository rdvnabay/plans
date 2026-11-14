import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabSwipe } from "@/components/Screen";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

export type CourseTab = "overview" | "timetable" | "courses" | "homework" | "exams";

type CoursesBottomNavProps = {
  activeTab: CourseTab;
  onSelectTab: (tab: CourseTab) => void;
};

type TabItem = {
  key: CourseTab;
  label: string;
  icons: [IconName, IconName];
};

const navTabs: TabItem[] = [
  { key: "overview", label: "Özet", icons: ["school", "school-outline"] },
  { key: "timetable", label: "Program", icons: ["calendar", "calendar-outline"] },
  { key: "courses", label: "Derslerim", icons: ["book", "book-outline"] },
  { key: "homework", label: "Ödevler", icons: ["document-text", "document-text-outline"] },
  { key: "exams", label: "Sınavlar", icons: ["alarm", "alarm-outline"] },
];

const tabOrder: readonly CourseTab[] = navTabs.map(item => item.key);

export function CoursesBottomNav({ activeTab, onSelectTab }: CoursesBottomNavProps) {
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
    fontSize: 11,
    fontWeight: "600",
  },
}));

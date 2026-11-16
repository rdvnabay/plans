import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenTopEdgeProvider } from "@/components/Screen";
import { SegmentedControl } from "@/components/ui/Chip";
import { Test2Screen } from "@/features/test2";
import { Test3Screen } from "@/features/test3";
import { Test4Screen } from "@/features/test4";
import { Test5Screen } from "@/features/test5";
import { mobileTheme, themedStyles } from "@/theme";

type TestSubTab = "test2" | "test3" | "test4" | "test5";

const SUB_TABS: readonly { value: TestSubTab; label: string }[] = [
  { value: "test2", label: "test2" },
  { value: "test3", label: "test3" },
  { value: "test4", label: "test4" },
  { value: "test5", label: "test5" },
];

export function TestHubScreen() {
  const [activeTab, setActiveTab] = useState<TestSubTab>("test5");

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.subMenuBar}>
        <SegmentedControl options={SUB_TABS} value={activeTab} onChange={setActiveTab} />
      </View>
      <ScreenTopEdgeProvider value={false}>
        <View style={styles.content}>
          {activeTab === "test2" && <Test2Screen />}
          {activeTab === "test3" && <Test3Screen />}
          {activeTab === "test4" && <Test4Screen />}
          {activeTab === "test5" && <Test5Screen />}
        </View>
      </ScreenTopEdgeProvider>
    </SafeAreaView>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  subMenuBar: {
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.xs,
    paddingBottom: mobileTheme.spacing.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  content: {
    flex: 1,
  },
}));

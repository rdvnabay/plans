import { useLocalSearchParams } from "expo-router";
import { TodayScreen } from "@/features/today/TodayScreen";
import { withTheme } from "@/state/ThemePreferences";

function FlowTab() {
  const { dateKey } = useLocalSearchParams<{ dateKey?: string }>();
  return <TodayScreen requestedDateKey={typeof dateKey === "string" ? dateKey : undefined} />;
}

export default withTheme(FlowTab);

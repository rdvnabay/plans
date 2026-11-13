import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { withTheme } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

function Test2Route() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container} />
    </SafeAreaView>
  );
}

export default withTheme(Test2Route);

const styles = themedStyles(() => ({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  container: {
    flex: 1,
  },
}));

import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { mobileTheme, themedStyles } from "@/theme";

export function TestScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Test
        </Text>
      </View>
      <View style={styles.content}>
        <EmptyState
          icon="flask-outline"
          title="Tasarım Laboratuvarı"
          message="Farklı arayüz prototipleri ve yeni tasarım denemeleri burada yer alacak."
        />
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  header: {
    paddingVertical: 8,
  },
  title: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 40,
  },
}));

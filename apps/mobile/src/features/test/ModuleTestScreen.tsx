import { useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { isTestPageKey, testPages } from "@/features/test/testPages";
import { mobileTheme, themedStyles } from "@/theme";

/** Bir modülün özellik önerileri; `?key=library` gibi açılır. Backend'e bağlanmaz. */
export function ModuleTestScreen() {
  const { key } = useLocalSearchParams<{ key?: string }>();

  if (!isTestPageKey(key)) {
    return (
      <Screen>
        <ScreenHeader title="Test" showBack />
        <EmptyState icon="flask-outline" title="Sayfa bulunamadı" message="Test sekmesinden bir alan seç." />
      </Screen>
    );
  }

  const { title, prefix, Page } = testPages[key];
  return (
    <Screen>
      <ScreenHeader eyebrow="TEST" title={title} showBack />
      <Text style={styles.hint}>Önizlemeler sahte veriyle çalışır. Beğendiğini kodu ile söyle (ör. {prefix}2).</Text>
      <Page />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  hint: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));

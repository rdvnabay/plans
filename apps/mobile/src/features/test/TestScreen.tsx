import { router, type Href } from "expo-router";
import { View } from "react-native";
import { Screen } from "@/components/Screen";
import { ListRow } from "@/components/ui/ListRow";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { testPages, type TestPageKey } from "@/features/test/testPages";
import { mobileTheme, themedStyles } from "@/theme";

const open = (key: TestPageKey) => router.push(`/test-module?key=${key}` as Href);

/** Özellik önerilerinin alan alan dendiği merkez. Backend'e bağlanmaz; tüm veriler sahtedir. */
export function TestScreen() {
  const general = testPages.general;
  return (
    <Screen>
      <ScreenHeader title="Test" subtitle="Önerilen özellikleri dene; beğendiğinin kodunu söyle." />
      <View style={styles.list}>
        <ListRow
          title={general.title}
          subtitle={`${general.count} öneri · ${general.prefix}1–${general.prefix}${general.count}`}
          icon="analytics-outline"
          iconColor={mobileTheme.colors.primaryDeep}
          iconTint={mobileTheme.colors.primarySoft}
          onPress={() => open("general")}
        />
        {moduleCatalog.map(entry => {
          const page = testPages[entry.key];
          return (
            <ListRow
              key={entry.key}
              title={page.title}
              subtitle={`${page.count} öneri · ${page.prefix}1–${page.prefix}${page.count}`}
              icon={entry.icon}
              iconColor={entry.color}
              iconTint={entry.tint}
              onPress={() => open(entry.key)}
            />
          );
        })}
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  list: { gap: 8 },
}));

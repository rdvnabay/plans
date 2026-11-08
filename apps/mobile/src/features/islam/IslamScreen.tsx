import { useState } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { QuranSection } from "@/features/islam/QuranSection";
import {
  IslamDailyAyahCard,
  IslamDailyPrayersRingCard,
  IslamEsmaDuaCard,
  IslamHijriCalendarCard,
  IslamPrayerCountdownCard,
  IslamQadaTrackerCard,
  IslamTasbihCounterCard,
} from "@/features/islam/widgets";
import { mobileTheme, themedStyles } from "@/theme";

const tabs = [
  { value: "prayer", label: "Namaz" },
  { value: "quran", label: "Kur’an" },
  { value: "dhikr", label: "Zikir" },
  { value: "spiritual", label: "Maneviyat" },
] as const;

type Tab = (typeof tabs)[number]["value"];

/**
 * İslami gelişim: üstte vakit geri sayımı;
 * altta Namaz (farz eda halkası ve kaza takibi),
 * Kur'an (bütünleşik hatim ve okuma takibi),
 * Zikir (dijital tesbih) ve Maneviyat sekmeleri.
 */
export function IslamScreen() {
  const [tab, setTab] = useState<Tab>("prayer");
  return (
    <Screen>
      <View style={styles.header}>
        <IconButton
          icon="arrow-back"
          label="Geri"
          variant="plain"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <Text accessibilityRole="header" style={styles.title}>
          İslami gelişim
        </Text>
      </View>
      <IslamPrayerCountdownCard />
      <SegmentedControl options={tabs} value={tab} onChange={setTab} />
      {tab === "prayer" && (
        <>
          <IslamDailyPrayersRingCard />
          <IslamQadaTrackerCard />
        </>
      )}
      {tab === "quran" && <QuranSection />}
      {tab === "dhikr" && <IslamTasbihCounterCard />}
      {tab === "spiritual" && (
        <>
          <IslamDailyAyahCard />
          <IslamEsmaDuaCard />
          <IslamHijriCalendarCard />
        </>
      )}
    </Screen>
  );
}

const styles = themedStyles(() => ({
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12, marginBottom: -8 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
}));

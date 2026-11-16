import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { TabBarScreenProvider } from "@/components/Screen";
import { TabPager } from "@/components/TabPager";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { IslamBottomNav, type IslamTab } from "@/features/islam/IslamBottomNav";
import { IslamRecordHub } from "@/features/islam/IslamRecordHub";
import { TodayAreaPlanWidget } from "@/features/plan";
import {
  IslamDailyAyahCard,
  IslamDailyPrayersRingCard,
  IslamEsmaDuaCard,
  IslamHijriCalendarCard,
  IslamPrayerCountdownCard,
  IslamQuranJuzProgressCard,
  IslamStatTilesCard,
  IslamTasbihCounterCard,
} from "@/features/islam/widgets";
import { mobileTheme, themedStyles } from "@/theme";

const ISLAM_TABS: readonly IslamTab[] = ["prayer", "quran", "dhikr", "spiritual"];

/**
 * İslami Gelişim Ekranı (İbadet Odası / Hub):
 *
 * 4 Sekmeli Bağlamsal Alt Gezinme & Tek Merkezli Kayıt Hub'ı:
 * 1. Namaz (prayer): Vakit Geri Sayımı, 5 Vakit Farz Halkası
 * 2. Kur'an (quran): Cüz İlerleme Matrisi
 * 3. Zikir (dhikr): Dijital Tesbih & Zikirmatik Sayacı
 * 4. Maneviyat (spiritual): Günün Ayeti, Esma-ül Hüsna & Dua, Hicri Takvim, İbadet KPI Karoları
 */
export function IslamScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<IslamTab>("prayer");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
          {/* Header Bar */}
          <View style={styles.headerWrapper}>
            <ScreenHeader showBack title="İslami gelişim" />
          </View>

          <View style={styles.workspace}>
            <TabPager tabs={ISLAM_TABS} activeTab={tab} onSelectTab={setTab}>
              {currentTab => (
                <ScrollView
                  contentContainerStyle={[styles.tabScrollContent, { paddingBottom: 88 }]}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {currentTab === "prayer" && (
                    <View style={styles.tabContent}>
                      {/* Günün Planı Odak Kartı (İslami Gelişim) */}
                      <TodayAreaPlanWidget module="islam" />
                      <IslamPrayerCountdownCard />
                      <IslamDailyPrayersRingCard />
                    </View>
                  )}

                  {currentTab === "quran" && (
                    <View style={styles.tabContent}>
                      <IslamQuranJuzProgressCard />
                    </View>
                  )}

                  {currentTab === "dhikr" && (
                    <View style={styles.tabContent}>
                      <IslamTasbihCounterCard />
                    </View>
                  )}

                  {currentTab === "spiritual" && (
                    <View style={styles.tabContent}>
                      <IslamDailyAyahCard />
                      <IslamEsmaDuaCard />
                      <IslamHijriCalendarCard />
                      <IslamStatTilesCard />
                    </View>
                  )}
                </ScrollView>
              )}
            </TabPager>
          </View>
        </SafeAreaView>

        {/* Sağ altta yüzen dairesel Hızlı Ekle (FAB) butonu */}
        <FloatingActionButton
          label="İbadet veya Okuma Kaydet"
          hint="Namaz eda et, kaza düş veya Kur'an okuması kaydet"
          onPress={() => setRecordHubOpen(true)}
          bottomOffset={68 + insets.bottom + 16}
        />

        {/* Bağlamsal Alt Gezinme Barı */}
        <IslamBottomNav activeTab={tab} onSelectTab={setTab} />

        {/* Tek Merkezli Kayıt Hub'ı */}
        <Sheet visible={recordHubOpen} title="Hızlı İbadet & Kayıt Merkezi" onClose={() => setRecordHubOpen(false)}>
          <IslamRecordHub
            onDone={message => {
              setRecordHubOpen(false);
              setToast({ id: `islam-${Date.now()}`, message });
            }}
          />
        </Sheet>

        <UndoToast toast={toast} onDismiss={dismissToast} />
      </View>
    </TabBarScreenProvider>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1, backgroundColor: mobileTheme.colors.background },
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  headerWrapper: { paddingHorizontal: 20, paddingTop: 16 },
  workspace: { flex: 1, backgroundColor: mobileTheme.colors.background },
  tabScrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, gap: 16 },
  tabContent: {
    gap: 16,
  },
}));

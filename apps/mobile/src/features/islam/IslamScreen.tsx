import { useCallback, useState } from "react";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { IslamBottomNav, type IslamTab } from "@/features/islam/IslamBottomNav";
import { IslamRecordHub } from "@/features/islam/IslamRecordHub";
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

/**
 * İslami Gelişim Ekranı (İbadet Odası / Hub):
 *
 * 4 Sekmeli Bağlamsal Alt Gezinme & Tek Merkezli Kayıt Hub'ı:
 * 1. Namaz (prayer): Vakit Geri Sayımı, 5 Vakit Farz Halkası
 * 2. Kur'an (quran): Cüz İlerleme Matrisi
 * 3. (+) Butonu: IslamRecordHub (Namaz Eda Et, Kaza Düş & Kur'an Okuması Kaydet)
 * 4. Zikir (dhikr): Dijital Tesbih & Zikirmatik Sayacı
 * 5. Maneviyat (spiritual): Günün Ayeti, Esma-ül Hüsna & Dua, Hicri Takvim, İbadet KPI Karoları
 */
export function IslamScreen() {
  const [tab, setTab] = useState<IslamTab>("prayer");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <TabBarScreenProvider value>
      <View style={styles.root}>
        <Screen>
          {/* Header Bar */}
          <ScreenHeader showBack title="İslami gelişim" />

          {tab === "prayer" && (
            <View style={styles.tabContent}>
              <IslamPrayerCountdownCard />
              <IslamDailyPrayersRingCard />
            </View>
          )}

          {tab === "quran" && (
            <View style={styles.tabContent}>
              <IslamQuranJuzProgressCard />
            </View>
          )}

          {tab === "dhikr" && (
            <View style={styles.tabContent}>
              <IslamTasbihCounterCard />
            </View>
          )}

          {tab === "spiritual" && (
            <View style={styles.tabContent}>
              <IslamDailyAyahCard />
              <IslamEsmaDuaCard />
              <IslamHijriCalendarCard />
              <IslamStatTilesCard />
            </View>
          )}
        </Screen>

        {/* Bağlamsal Alt Gezinme Barı */}
        <IslamBottomNav activeTab={tab} onSelectTab={setTab} onQuickAdd={() => setRecordHubOpen(true)} />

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
  root: { flex: 1 },
  tabContent: {
    gap: 16,
    paddingBottom: 32,
  },
}));

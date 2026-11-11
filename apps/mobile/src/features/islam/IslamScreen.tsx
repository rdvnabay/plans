import { useCallback, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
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
import { themedStyles } from "@/theme";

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

          {/* FAB için alt kaydırma payı */}
          <View style={{ height: 72 }} />
        </Screen>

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
  root: { flex: 1 },
  tabContent: {
    gap: 16,
    paddingBottom: 32,
  },
}));

import { useCallback, useState } from "react";
import { router } from "expo-router";
import { RefreshControl, View } from "react-native";
import { Screen } from "@/components/Screen";
import { IconButton } from "@/components/ui/IconButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  DashboardBooksCard,
  DashboardLanguageCard,
  DashboardSpiritCard,
  DashboardVitalityCard,
  DashboardZenHeroHeader,
  DashboardZenQuoteCard,
} from "@/features/dashboard/widgets";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { useQuickAdd } from "@/features/quick-add";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Pano Ekranı (Dashboard)
 * Kullanıcının 6 temel hayat alanını zarif, minimal ve yaşayan bir merkezde toplar.
 */
export function DashboardScreen() {
  const { refetch, isRefetching } = useDashboardSummary();
  const { openQuickAdd } = useQuickAdd();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing || isRefetching}
          onRefresh={onRefresh}
          tintColor={mobileTheme.colors.primary}
          colors={[mobileTheme.colors.primary]}
        />
      }
    >
      <ScreenHeader
        title="Pano"
        subtitle="Kişisel Gelişim ve Yaşam Merkezi"
        trailing={
          <View style={styles.headerActions}>
            <IconButton icon="add" label="Hızlı kayıt ekle" variant="filled" onPress={() => openQuickAdd("log")} />
            <IconButton
              icon="options-outline"
              label="Alanları düzenle"
              variant="plain"
              onPress={() => router.push("/profile")}
            />
          </View>
        }
      />

      {/* 1. Zen Karşılama & 6 Alan Canlı Matrisi */}
      <DashboardZenHeroHeader />

      {/* 2. Hero Bento: İslami Gelişim (Namaz Vakitleri & Hatim) */}
      <DashboardSpiritCard />

      {/* 3. İkiz Bento Kartları: Kitaplar & Günün Kelimesi */}
      <View style={styles.twinRow}>
        <DashboardBooksCard />
        <DashboardLanguageCard />
      </View>

      {/* 4. Trio Bento: Beden, Zihin & Bereket (Spor, Sınav, Bütçe) */}
      <DashboardVitalityCard />

      {/* 5. Günün Farkındalığı & Minimalist Kapanış */}
      <DashboardZenQuoteCard />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  twinRow: {
    flexDirection: "row",
    gap: 10,
  },
}));

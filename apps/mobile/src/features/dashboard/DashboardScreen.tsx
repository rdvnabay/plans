import { useCallback, useState } from "react";
import { RefreshControl, View } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { budgetKeys } from "@/features/budget";
import { DashboardBooksCard, DashboardLanguageCard, DashboardVitalityCard } from "@/features/dashboard/widgets";
import { dashboardQueryKey, useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { languageKeys } from "@/features/language";
import { libraryKeys } from "@/features/library";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Pano Ekranı (Dashboard)
 * Kitaplar, dil, spor, sınav ve bütçe özetlerini gerçek kayıtlardan tek ekranda toplar.
 */
export function DashboardScreen() {
  const queryClient = useQueryClient();
  const { isRefetching } = useDashboardSummary();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all(
        [dashboardQueryKey, libraryKeys.all, languageKeys.all, budgetKeys.all].map(queryKey =>
          queryClient.invalidateQueries({ queryKey })
        )
      );
    } finally {
      setRefreshing(false);
    }
  }, [queryClient]);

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
      <ScreenHeader title="Pano" subtitle="Kişisel Gelişim ve Yaşam Merkezi" />

      {/* 1. İkiz Bento Kartları: Kitaplar & Dil */}
      <View style={styles.twinRow}>
        <DashboardBooksCard />
        <DashboardLanguageCard />
      </View>

      {/* 2. Trio Bento: Beden, Zihin & Bereket (Spor, Sınav, Bütçe) */}
      <DashboardVitalityCard />
    </Screen>
  );
}

const styles = themedStyles(() => ({
  twinRow: {
    flexDirection: "row",
    gap: 10,
  },
}));

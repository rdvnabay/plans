import { useCallback, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { DashboardBooksCard, DashboardLanguageCard, DashboardVitalityCard } from "@/features/dashboard/widgets";
import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Pano Ekranı (Dashboard)
 * Kullanıcının 6 temel hayat alanını zarif, minimal ve yaşayan bir merkezde toplar.
 */
export function DashboardScreen() {
  const { refetch, isRefetching } = useDashboardSummary();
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
      />

      {/* 1. İkiz Bento Kartları: Kitaplar & Günün Kelimesi */}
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

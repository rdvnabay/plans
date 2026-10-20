import type { ReactNode } from "react";
import type { FetchStatus } from "@tanstack/react-query";
import { ActivityIndicator, Text, View } from "react-native";
import { EmptyState } from "@/components/ui/EmptyState";
import { MobileApiError } from "@/api/client";
import { mobileTheme, themedStyles } from "@/theme";

type QueryLike<T> = {
  data: T | undefined;
  isPending: boolean;
  isError: boolean;
  fetchStatus?: FetchStatus;
  error: unknown;
  refetch: () => unknown;
};

type QueryStateProps<T> = {
  query: QueryLike<T>;
  loadingText?: string;
  errorFallback?: string;
  children: (data: T) => ReactNode;
};

/** Sorgu durumları için tek davranış: yükleniyor → çevrimdışı ve veri yok → hata (yeniden dene) → içerik. */
export function QueryState<T>({
  query,
  loadingText = "Yükleniyor…",
  errorFallback = "Veriler yüklenemedi.",
  children,
}: QueryStateProps<T>) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  // Ağ sorgusu bağlantı bekliyor ve cihazda kopyası yok: sonsuz yükleniyor yerine durum açıklanır. Hatadan önce
  // bakılır; çevrimdışıyken "Yeniden dene"ye basılınca sorgu bekler ve eski hata bunu gizlemez.
  if (query.fetchStatus === "paused") {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Çevrimdışısın"
        message="Bu veri henüz cihazda yok. Bağlantı gelince yüklenecek."
      />
    );
  }
  if (query.isError) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Bağlantı sorunu"
        message={query.error instanceof MobileApiError ? query.error.message : errorFallback}
        actionLabel="Yeniden dene"
        onAction={() => void query.refetch()}
      />
    );
  }
  return (
    <View style={styles.loading} accessibilityLiveRegion="polite">
      <ActivityIndicator color={mobileTheme.colors.primary} />
      <Text style={styles.text}>{loadingText}</Text>
    </View>
  );
}

export function getMutationError(error: unknown, fallback: string): string {
  return error instanceof MobileApiError ? error.message : fallback;
}

const styles = themedStyles(() => ({
  loading: { alignItems: "center", gap: 10, paddingVertical: 32 },
  text: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));

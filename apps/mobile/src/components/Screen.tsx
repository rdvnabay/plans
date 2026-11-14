import { createContext, useContext, type PropsWithChildren, type ReactElement } from "react";
import { ScrollView, View, type RefreshControlProps } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { mobileTheme, themedStyles } from "@/theme";

const CONTENT_BOTTOM = 28;

/**
 * Alt sekme çubuğunun içindeki ekranlar `true` alır: alt güvenli alanı çubuk zaten karşılar.
 * Yığın ekranlarında (Sınav, Kitaplar…) Android kenardan kenara çizdiği için sistem gezinme çubuğu
 * içeriğin üstüne biner; bu ekranlarda son içeriğe alt boşluk kadar pay eklenir.
 */
const TabBarScreenContext = createContext(false);
export const TabBarScreenProvider = TabBarScreenContext.Provider;

/** Alt menü gezinme kancası uyumluluk işlevi. */
export function useBottomTabSwipe<T extends string>(
  _tabs: readonly T[],
  _activeTab: T,
  _onSelectTab: (tab: T) => void
): void {
  // ViewPager2 native düzeyde parmak hareketini takip eder.
}

type ScreenProps = PropsWithChildren<{
  scrollable?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
}>;

export function Screen({ children, scrollable = true, refreshControl }: ScreenProps) {
  const insideTabBar = useContext(TabBarScreenContext);
  const insets = useSafeAreaInsets();
  const bottomPadding = { paddingBottom: CONTENT_BOTTOM + (insideTabBar ? 0 : insets.bottom) };
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <OfflineBanner />
      {scrollable ? (
        <ScrollView
          contentContainerStyle={[styles.content, bottomPadding]}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, bottomPadding]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = themedStyles(() => ({
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, gap: 20 },
}));

import { createContext, useContext, type PropsWithChildren, type ReactElement } from "react";
import {
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type RefreshControlProps,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { mobileTheme, themedStyles } from "@/theme";

const CONTENT_BOTTOM = 28;

/**
 * Alt sekme çubuğunun içindeki ekranlar `true` alır: alt güvenli alanı çubuk zaten karşılar.
 * Yığın ekranlarında (Sınav, Kitaplar…) Android kenardan kenara çizdiği için sistem gezinme çubuğu
 * içeriğin üstüne biner; bu ekranlarda son içeriğe alt boşluk kadar pay eklenir.
 */
const TabBarScreenContext = createContext<boolean>(false);

const ScreenTopEdgeContext = createContext<boolean>(true);

export const ScreenTopEdgeProvider = ScreenTopEdgeContext.Provider;
export const useScreenTopEdge = () => useContext(ScreenTopEdgeContext);

type TabBarScreenProviderProps = PropsWithChildren<{
  value?: boolean;
}>;

export function TabBarScreenProvider({ value = true, children }: TabBarScreenProviderProps) {
  return <TabBarScreenContext.Provider value={value}>{children}</TabBarScreenContext.Provider>;
}

type ScreenProps = PropsWithChildren<{
  scrollable?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Yatay iç boşluğu özelleştirir (ör. kenardan kenara akış ekranı için `0`). Belirtilmezse varsayılan tema boşluğu kullanılır. */
  horizontalPadding?: number;
  /** Dikey iç boşluğu özelleştirir (ör. tüm ekranda yatay kaydırma alanı için `0`). Belirtilmezse varsayılan tema boşluğu kullanılır. */
  verticalPadding?: number;
  scrollViewRef?: React.Ref<React.ElementRef<typeof ScrollView>>;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onScrollBeginDrag?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollEventThrottle?: number;
}>;

export function Screen({
  children,
  scrollable = true,
  refreshControl,
  horizontalPadding,
  verticalPadding,
  scrollViewRef,
  onScroll,
  onScrollBeginDrag,
  scrollEventThrottle,
}: ScreenProps) {
  const insideTabBar = useContext(TabBarScreenContext);
  const topEdgeEnabled = useContext(ScreenTopEdgeContext);
  const insets = useSafeAreaInsets();
  const bottomInset = insideTabBar ? 0 : insets.bottom;
  const verticalOverride =
    verticalPadding !== undefined
      ? { paddingTop: verticalPadding, paddingBottom: verticalPadding + bottomInset }
      : { paddingBottom: CONTENT_BOTTOM + bottomInset };
  const paddingOverride = horizontalPadding !== undefined ? { paddingHorizontal: horizontalPadding } : undefined;
  const safeAreaEdges = topEdgeEnabled ? (["top", "left", "right"] as const) : (["left", "right"] as const);

  return (
    <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
      <OfflineBanner />
      {scrollable ? (
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.content, paddingOverride, verticalOverride]}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          onScrollBeginDrag={onScrollBeginDrag}
          scrollEventThrottle={scrollEventThrottle}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, paddingOverride, verticalOverride]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = themedStyles(() => ({
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, gap: 20 },
}));

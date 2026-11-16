import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type PropsWithChildren,
  type ReactElement,
} from "react";
import {
  PanResponder,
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
const SWIPE_ACTIVATION_DX = 28;
const SWIPE_DIRECTION_RATIO = 1.6;
const SWIPE_MIN_DISTANCE = 56;
const SWIPE_FLICK_DISTANCE = 32;
const SWIPE_VELOCITY_THRESHOLD = 0.45;

type TabSwipeHandler = (delta: -1 | 1) => boolean;

type TabBarScreenContextValue = {
  insideTabBar: boolean;
  registerSwipeHandler: (handler: TabSwipeHandler | null) => void;
  swipeByDelta: (delta: -1 | 1) => boolean;
  hasSwipeHandler: () => boolean;
};

const noopRegister = () => undefined;
const noopSwipe = () => false;
const noopHasHandler = () => false;

/**
 * Alt sekme çubuğunun içindeki ekranlar `true` alır: alt güvenli alanı çubuk zaten karşılar.
 * Yığın ekranlarında (Sınav, Kitaplar…) Android kenardan kenara çizdiği için sistem gezinme çubuğu
 * içeriğin üstüne biner; bu ekranlarda son içeriğe alt boşluk kadar pay eklenir.
 */
const TabBarScreenContext = createContext<TabBarScreenContextValue>({
  insideTabBar: false,
  registerSwipeHandler: noopRegister,
  swipeByDelta: noopSwipe,
  hasSwipeHandler: noopHasHandler,
});

const ScreenTopEdgeContext = createContext<boolean>(true);

export const ScreenTopEdgeProvider = ScreenTopEdgeContext.Provider;
export const useScreenTopEdge = () => useContext(ScreenTopEdgeContext);

type TabBarScreenProviderProps = PropsWithChildren<{
  value?: boolean;
}>;

export function TabBarScreenProvider({ value = true, children }: TabBarScreenProviderProps) {
  const handlerRef = useRef<TabSwipeHandler | null>(null);

  const registerSwipeHandler = useCallback((handler: TabSwipeHandler | null) => {
    handlerRef.current = handler;
  }, []);

  const swipeByDelta = useCallback((delta: -1 | 1): boolean => {
    if (!handlerRef.current) return false;
    return handlerRef.current(delta);
  }, []);

  const hasSwipeHandler = useCallback(() => Boolean(handlerRef.current), []);

  const contextValue = useMemo<TabBarScreenContextValue>(
    () => ({
      insideTabBar: value,
      registerSwipeHandler,
      swipeByDelta,
      hasSwipeHandler,
    }),
    [hasSwipeHandler, registerSwipeHandler, swipeByDelta, value]
  );

  return <TabBarScreenContext.Provider value={contextValue}>{children}</TabBarScreenContext.Provider>;
}

/**
 * Alt gezinme çubuğundaki sekme sırasını `TabBarScreenProvider` üzerinden `Screen` bileşenine bağlar.
 * Ekran sola kaydırıldığında sonraki sekmeye (`+1`), sağa kaydırıldığında önceki sekmeye (`-1`) geçilir.
 */
export function useBottomTabSwipe<T extends string>(
  tabs: readonly T[],
  activeTab: T,
  onSelectTab: (tab: T) => void
): void {
  const { registerSwipeHandler } = useContext(TabBarScreenContext);

  useEffect(() => {
    const handler: TabSwipeHandler = delta => {
      const currentIndex = tabs.indexOf(activeTab);
      if (currentIndex < 0) return false;
      const nextTab = tabs[currentIndex + delta];
      if (nextTab === undefined) return false;
      onSelectTab(nextTab);
      return true;
    };
    registerSwipeHandler(handler);
    return () => {
      registerSwipeHandler(null);
    };
  }, [activeTab, onSelectTab, registerSwipeHandler, tabs]);
}

type ScreenProps = PropsWithChildren<{
  scrollable?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Yatay iç boşluğu özelleştirir (ör. kenardan kenara akış ekranı için `0`). Belirtilmezse varsayılan tema boşluğu kullanılır. */
  horizontalPadding?: number;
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
  scrollViewRef,
  onScroll,
  onScrollBeginDrag,
  scrollEventThrottle,
}: ScreenProps) {
  const { insideTabBar, swipeByDelta, hasSwipeHandler } = useContext(TabBarScreenContext);
  const topEdgeEnabled = useContext(ScreenTopEdgeContext);
  const insets = useSafeAreaInsets();
  const bottomPadding = { paddingBottom: CONTENT_BOTTOM + (insideTabBar ? 0 : insets.bottom) };
  const paddingOverride = horizontalPadding !== undefined ? { paddingHorizontal: horizontalPadding } : undefined;
  const safeAreaEdges = topEdgeEnabled ? (["top", "left", "right"] as const) : (["left", "right"] as const);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) => {
          // Yalnızca bu ekran için aktif bir alt sekme kaydırma kancası kayıtlıysa yakala.
          // Ana sekmelerde (Akış, Alanlar vb.) kanca olmadığı için dokunma ViewPager2'ye geçer.
          if (!hasSwipeHandler()) return false;
          const absDx = Math.abs(gesture.dx);
          const absDy = Math.abs(gesture.dy);
          return absDx > SWIPE_ACTIVATION_DX && absDx > absDy * SWIPE_DIRECTION_RATIO;
        },
        onPanResponderTerminationRequest: () => true,
        onPanResponderRelease: (_event, gesture) => {
          if (!hasSwipeHandler()) return;
          const absDx = Math.abs(gesture.dx);
          const absVx = Math.abs(gesture.vx);
          const passedDistance = absDx >= SWIPE_MIN_DISTANCE;
          const passedVelocity =
            absVx >= SWIPE_VELOCITY_THRESHOLD &&
            absDx >= SWIPE_FLICK_DISTANCE &&
            Math.sign(gesture.vx) === Math.sign(gesture.dx);
          if (!passedDistance && !passedVelocity) return;
          const delta: -1 | 1 = gesture.dx < 0 ? 1 : -1;
          swipeByDelta(delta);
        },
      }),
    [hasSwipeHandler, swipeByDelta]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={safeAreaEdges} {...panResponder.panHandlers}>
      <OfflineBanner />
      {scrollable ? (
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.content, paddingOverride, bottomPadding]}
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
        <View style={[styles.content, paddingOverride, bottomPadding]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = themedStyles(() => ({
  safeArea: { flex: 1, backgroundColor: mobileTheme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, gap: 20 },
}));

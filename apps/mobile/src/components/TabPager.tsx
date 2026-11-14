import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, View, type StyleProp, type ViewStyle } from "react-native";
import PagerView, { type PagerViewOnPageSelectedEvent } from "react-native-pager-view";
import { themedStyles } from "@/theme";

export type TabPagerProps<T extends string> = {
  tabs: readonly T[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  children: (tab: T, index: number) => ReactNode;
  style?: StyleProp<ViewStyle>;
  swipeEnabled?: boolean;
};

/**
 * Modül ekranlarındaki alt sekmeleri donanım hızlandırmalı ViewPager2 ile
 * parmağı 1:1 anlık takip edecek şekilde kaydıran evrensel sayfa yöneticisi.
 */
export function TabPager<T extends string>({
  tabs,
  activeTab,
  onSelectTab,
  children,
  style,
  swipeEnabled = true,
}: TabPagerProps<T>) {
  const pagerRef = useRef<PagerView>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const activeIndex = tabs.indexOf(activeTab);
  const currentIndexRef = useRef(activeIndex);
  const activeTabRef = useRef(activeTab);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (active) setReduceMotion(Boolean(enabled));
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", enabled => {
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= 0 && activeIndex !== currentIndexRef.current) {
      currentIndexRef.current = activeIndex;
      if (reduceMotion) {
        pagerRef.current?.setPageWithoutAnimation(activeIndex);
      } else {
        pagerRef.current?.setPage(activeIndex);
      }
    }
  }, [activeIndex, reduceMotion]);

  const handlePageSelected = useCallback(
    (e: PagerViewOnPageSelectedEvent) => {
      const newIndex = e.nativeEvent.position;
      currentIndexRef.current = newIndex;
      const nextTab = tabs[newIndex];
      if (nextTab !== undefined && nextTab !== activeTabRef.current) {
        onSelectTab(nextTab);
      }
    },
    [onSelectTab, tabs]
  );

  return (
    <PagerView
      ref={pagerRef}
      style={[styles.pager, style]}
      initialPage={Math.max(0, activeIndex)}
      onPageSelected={handlePageSelected}
      scrollEnabled={swipeEnabled}
    >
      {tabs.map((tab, index) => (
        <View key={tab} style={styles.page}>
          {children(tab, index)}
        </View>
      ))}
    </PagerView>
  );
}

const styles = themedStyles(() => ({
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
}));

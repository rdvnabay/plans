import { useCallback, useRef, type ReactNode } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { addDaysToKey } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import { DayFlowPanel } from "./DayFlowPanel";
import { useDayFlowSwipeGesture } from "./useDayFlowSwipeGesture";

export type DayFlowPagerProps = {
  dateKey: string;
  todayKey: string;
  scrollYShared: SharedValue<number>;
  flowTopShared: SharedValue<number>;
  header?: ReactNode;
  dateStrip?: ReactNode;
  notice?: ReactNode;
  bottomSpacerHeight?: number;
  onSelectDate: (nextDateKey: string) => void;
  onLayoutFlowTop?: (y: number) => void;
  renderDay: (panelDateKey: string, isActive: boolean) => ReactNode;
};

/**
 * Akış ekranında başlık ve tüm alt akış boşluklarında parmağı 1:1 takip eden yatay gün geçiş taşıyıcısı:
 * Hafta şeridinin (`dateStrip`) kendi haftalık kaydırma jestine dokunmadan ekranın kalan tüm
 * yüzeyinde sola kaydırınca sonraki güne (`+1`), sağa kaydırınca önceki güne (`-1`) geçer.
 */
export function DayFlowPager({
  dateKey,
  todayKey,
  scrollYShared,
  flowTopShared,
  header,
  dateStrip,
  notice,
  bottomSpacerHeight = 0,
  onSelectDate,
  onLayoutFlowTop,
  renderDay,
}: DayFlowPagerProps) {
  const activeHeightShared = useSharedValue(0);
  const pagerTopRef = useRef(0);
  const bodyTopRef = useRef(0);
  const viewportTopRef = useRef(0);

  const { activeOffset, pageWidth, pageWidthShared, dragX, headerPanGesture, bodyPanGesture, updatePageWidth } =
    useDayFlowSwipeGesture(dateKey, todayKey, onSelectDate);

  const syncFlowTop = useCallback(() => {
    const top = pagerTopRef.current + bodyTopRef.current + viewportTopRef.current;
    flowTopShared.set(top);
    onLayoutFlowTop?.(top);
  }, [flowTopShared, onLayoutFlowTop]);

  const handlePagerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      pagerTopRef.current = event.nativeEvent.layout.y;
      syncFlowTop();
    },
    [syncFlowTop]
  );

  const handleBodyLayout = useCallback(
    (event: LayoutChangeEvent) => {
      bodyTopRef.current = event.nativeEvent.layout.y;
      syncFlowTop();
    },
    [syncFlowTop]
  );

  const handleViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, y } = event.nativeEvent.layout;
      viewportTopRef.current = y;
      syncFlowTop();
      updatePageWidth(width);
    },
    [syncFlowTop, updatePageWidth]
  );

  const panelSlots =
    pageWidth > 0
      ? [
          { key: addDaysToKey(dateKey, -1), offset: activeOffset - 1, isActive: false },
          { key: dateKey, offset: activeOffset, isActive: true },
          { key: addDaysToKey(dateKey, 1), offset: activeOffset + 1, isActive: false },
        ]
      : [{ key: dateKey, offset: activeOffset, isActive: true }];

  return (
    <View style={styles.pagerRoot} onLayout={handlePagerLayout}>
      {header ? (
        <GestureDetector gesture={headerPanGesture}>
          <View style={styles.headerWrap} collapsable={false}>
            {header}
          </View>
        </GestureDetector>
      ) : null}

      {dateStrip}

      <GestureDetector gesture={bodyPanGesture}>
        <View style={styles.bodyWrap} collapsable={false} onLayout={handleBodyLayout}>
          {notice}
          <View
            style={[styles.viewport, bottomSpacerHeight > 0 && { paddingBottom: bottomSpacerHeight }]}
            collapsable={false}
            onLayout={handleViewportLayout}
          >
            {panelSlots.map(slot => (
              <DayFlowPanel
                key={slot.key}
                offset={slot.offset}
                isActive={slot.isActive}
                pageWidth={pageWidthShared}
                dragX={dragX}
                scrollYShared={scrollYShared}
                flowTopShared={flowTopShared}
                activeHeightShared={activeHeightShared}
              >
                {renderDay(slot.key, slot.isActive)}
              </DayFlowPanel>
            ))}
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = themedStyles(() => ({
  pagerRoot: {
    width: "100%",
    flexGrow: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  headerWrap: {
    width: "100%",
    backgroundColor: mobileTheme.colors.background,
    paddingTop: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.md + mobileTheme.spacing.xs,
  },
  bodyWrap: {
    width: "100%",
    flexGrow: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  viewport: {
    width: "100%",
    flexGrow: 1,
    overflow: "hidden",
    position: "relative",
    backgroundColor: mobileTheme.colors.background,
  },
}));

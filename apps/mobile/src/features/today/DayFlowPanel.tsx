import { useCallback, useLayoutEffect, type ReactNode } from "react";
import { type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { themedStyles } from "@/theme";

export type DayFlowPanelProps = {
  offset: number;
  isActive: boolean;
  pageWidth: SharedValue<number>;
  dragX: SharedValue<number>;
  scrollYShared: SharedValue<number>;
  flowTopShared: SharedValue<number>;
  activeHeightShared: SharedValue<number>;
  children: ReactNode;
};

/**
 * Tek bir güne ait akış paneli: aktif panel normal akış yüksekliğini belirler,
 * komşu paneller sürükleme sırasında görünür kaydırma penceresine hizalanır.
 */
export function DayFlowPanel({
  offset,
  isActive,
  pageWidth,
  dragX,
  scrollYShared,
  flowTopShared,
  activeHeightShared,
  children,
}: DayFlowPanelProps) {
  const panelHeightShared = useSharedValue(0);

  useLayoutEffect(() => {
    if (!isActive) return;
    const measured = panelHeightShared.get();
    if (measured > 0) {
      activeHeightShared.set(measured);
    }
  }, [activeHeightShared, isActive, panelHeightShared]);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const measured = Math.round(event.nativeEvent.layout.height);
      if (measured <= 0) return;
      panelHeightShared.set(measured);
      if (isActive) {
        activeHeightShared.set(measured);
      }
    },
    [activeHeightShared, isActive, panelHeightShared]
  );

  const animatedStyle = useAnimatedStyle(() => {
    const width = pageWidth.get();
    const tx = width > 0 ? dragX.get() + offset * width : 0;
    if (isActive) {
      return { top: 0, transform: [{ translateX: tx }] };
    }
    const rawTop = scrollYShared.get() - flowTopShared.get();
    const maxTop = Math.max(0, activeHeightShared.get() - panelHeightShared.get());
    const top = rawTop <= 0 ? 0 : rawTop > maxTop ? maxTop : rawTop;
    return {
      top,
      transform: [{ translateX: tx }],
    };
  }, [offset, isActive]);

  return (
    <Animated.View
      onLayout={handleLayout}
      pointerEvents={isActive ? "auto" : "none"}
      accessible={isActive ? undefined : false}
      accessibilityElementsHidden={!isActive}
      importantForAccessibility={isActive ? "auto" : "no-hide-descendants"}
      style={[isActive ? styles.activePanel : styles.sidePanel, animatedStyle]}
    >
      {children}
    </Animated.View>
  );
}

const styles = themedStyles(() => ({
  activePanel: {
    width: "100%",
    top: 0,
  },
  sidePanel: {
    position: "absolute",
    left: 0,
    right: 0,
  },
}));

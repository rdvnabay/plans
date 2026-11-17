import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, View, type LayoutChangeEvent } from "react-native";
import { GestureDetector, usePanGesture, type PanGestureConfig } from "react-native-gesture-handler";
import {
  Easing,
  cancelAnimation,
  runOnJS,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { addDaysToKey, fromDateKey } from "@personalhub/shared";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { mobileTheme, themedStyles } from "@/theme";
import { DayFlowPanel } from "./DayFlowPanel";

const MIN_SWIPE_DISTANCE = 48;
const SWIPE_WIDTH_RATIO = 0.22;
const SWIPE_VELOCITY_THRESHOLD = 350;
const MIN_FLICK_DISTANCE = 20;
const ACTIVE_OFFSET_X: [number, number] = [-14, 14];
const FAIL_OFFSET_Y: [number, number] = [-12, 12];
const MOTION_FAST = mobileTheme.motion.fast;
const MOTION_STANDARD = mobileTheme.motion.standard;

function formatDateAnnouncement(dateKey: string, todayKey: string): string {
  const label = fromDateKey(dateKey).toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  if (dateKey === todayKey) return `Bugün, ${label}`;
  if (dateKey === addDaysToKey(todayKey, 1)) return `Yarın, ${label}`;
  if (dateKey === addDaysToKey(todayKey, -1)) return `Dün, ${label}`;
  return label;
}

export type DayFlowPagerProps = {
  dateKey: string;
  todayKey: string;
  scrollYShared: SharedValue<number>;
  flowTopShared: SharedValue<number>;
  onSelectDate: (nextDateKey: string) => void;
  onLayoutTop?: (y: number) => void;
  renderDay: (panelDateKey: string, isActive: boolean) => ReactNode;
};

/**
 * Akış gövdesinde parmağı 1:1 takip eden yatay gün geçiş taşıyıcısı:
 * Sola kaydırınca sonraki güne (`+1`), sağa kaydırınca önceki güne (`-1`) geçer;
 * dikey kaydırma ile çakışmaz ve komşu gün önizlemelerini görünür alana hizalar.
 */
export function DayFlowPager({
  dateKey,
  todayKey,
  scrollYShared,
  flowTopShared,
  onSelectDate,
  onLayoutTop,
  renderDay,
}: DayFlowPagerProps) {
  const reduceMotion = useReduceMotion();
  const [pageWidth, setPageWidth] = useState(0);
  const [pagerState, setPagerState] = useState<{ expectedKey: string; index: number; epoch: number }>({
    expectedKey: dateKey,
    index: 0,
    epoch: 0,
  });

  // Dışarıdan tarih seçildiğinde (hafta şeridi / aylık takvim) sanal indeksi sıfırla ve yeni dönem başlat.
  const isSameSequence = pagerState.expectedKey === dateKey;
  if (!isSameSequence) {
    setPagerState(prev => ({ expectedKey: dateKey, index: 0, epoch: prev.epoch + 1 }));
  }
  const activeOffset = isSameSequence ? pagerState.index : 0;
  const currentEpoch = isSameSequence ? pagerState.epoch : pagerState.epoch + 1;

  const pageWidthShared = useSharedValue(0);
  const activeOffsetShared = useSharedValue(activeOffset);
  const gestureEpoch = useSharedValue(currentEpoch);
  const activeDateKeyShared = useSharedValue(dateKey);
  const dragX = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const activeHeightShared = useSharedValue(0);
  const isTransitioning = useSharedValue(false);
  const reduceMotionShared = useSharedValue(reduceMotion);

  const lastAppliedEpochRef = useRef(currentEpoch);
  const dateKeyRef = useRef(dateKey);
  const todayKeyRef = useRef(todayKey);
  const activeOffsetRef = useRef(activeOffset);
  const currentEpochRef = useRef(currentEpoch);
  const onSelectDateRef = useRef(onSelectDate);

  useLayoutEffect(() => {
    reduceMotionShared.set(reduceMotion);
  }, [reduceMotion, reduceMotionShared]);

  useLayoutEffect(() => {
    dateKeyRef.current = dateKey;
    todayKeyRef.current = todayKey;
    activeOffsetRef.current = activeOffset;
    currentEpochRef.current = currentEpoch;
    onSelectDateRef.current = onSelectDate;
    activeDateKeyShared.set(dateKey);
    activeOffsetShared.set(activeOffset);

    if (lastAppliedEpochRef.current !== currentEpoch) {
      lastAppliedEpochRef.current = currentEpoch;
      gestureEpoch.set(currentEpoch);
      cancelAnimation(dragX);
      dragX.set(0);
    }
    isTransitioning.set(false);
  }, [
    activeDateKeyShared,
    activeOffset,
    activeOffsetShared,
    currentEpoch,
    dateKey,
    dragX,
    gestureEpoch,
    isTransitioning,
    onSelectDate,
    todayKey,
  ]);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, y } = event.nativeEvent.layout;
      onLayoutTop?.(y);
      const measured = Math.round(width);
      if (measured > 0 && measured !== pageWidth) {
        pageWidthShared.set(measured);
        dragX.set(-activeOffset * measured);
        setPageWidth(measured);
      }
    },
    [activeOffset, dragX, onLayoutTop, pageWidth, pageWidthShared]
  );

  const triggerCommit = useCallback((delta: -1 | 1, expectedEpoch: number, expectedDateKey: string) => {
    if (expectedEpoch !== currentEpochRef.current || expectedDateKey !== dateKeyRef.current) {
      return;
    }
    const nextKey = addDaysToKey(expectedDateKey, delta);
    const nextIndex = activeOffsetRef.current + delta;
    setPagerState(prev => ({
      expectedKey: nextKey,
      index: nextIndex,
      epoch: prev.epoch,
    }));
    onSelectDateRef.current(nextKey);
    AccessibilityInfo.announceForAccessibility(formatDateAnnouncement(nextKey, todayKeyRef.current));
  }, []);

  const panConfig = useMemo<PanGestureConfig>(
    () => ({
      activeOffsetX: ACTIVE_OFFSET_X,
      failOffsetY: FAIL_OFFSET_Y,
      onActivate: () => {
        "worklet";
        if (isTransitioning.get() || pageWidthShared.get() <= 0) return;
        cancelAnimation(dragX);
        dragStartX.set(-activeOffsetShared.get() * pageWidthShared.get());
      },
      onUpdate: event => {
        "worklet";
        if (isTransitioning.get()) return;
        const width = pageWidthShared.get();
        if (width <= 0) return;
        const minX = -(activeOffsetShared.get() + 1) * width;
        const maxX = -(activeOffsetShared.get() - 1) * width;
        const next = dragStartX.get() + event.translationX;
        dragX.set(next < minX ? minX : next > maxX ? maxX : next);
      },
      onDeactivate: event => {
        "worklet";
        if (isTransitioning.get()) return;
        const width = pageWidthShared.get();
        if (width <= 0) return;
        const base = -activeOffsetShared.get() * width;
        const activeEpoch = gestureEpoch.get();
        const activeDate = activeDateKeyShared.get();
        const dx = event.translationX;
        const vx = event.velocityX;
        const distanceThreshold = Math.max(MIN_SWIPE_DISTANCE, width * SWIPE_WIDTH_RATIO);
        const passedDistance = Math.abs(dx) >= distanceThreshold;
        const passedVelocity =
          Math.abs(vx) >= SWIPE_VELOCITY_THRESHOLD && Math.abs(dx) >= MIN_FLICK_DISTANCE && vx > 0 === dx > 0;

        if (event.canceled || (!passedDistance && !passedVelocity)) {
          if (reduceMotionShared.get()) {
            dragX.set(base);
            return;
          }
          dragX.set(
            withTiming(base, {
              duration: MOTION_FAST,
              easing: Easing.out(Easing.cubic),
            })
          );
          return;
        }

        const delta: -1 | 1 = dx < 0 ? 1 : -1;
        const targetX = -(activeOffsetShared.get() + delta) * width;
        isTransitioning.set(true);
        if (reduceMotionShared.get()) {
          dragX.set(targetX);
          runOnJS(triggerCommit)(delta, activeEpoch, activeDate);
          return;
        }
        dragX.set(
          withTiming(
            targetX,
            {
              duration: MOTION_STANDARD,
              easing: Easing.out(Easing.cubic),
            },
            finished => {
              if (gestureEpoch.get() !== activeEpoch) return;
              if (finished) {
                runOnJS(triggerCommit)(delta, activeEpoch, activeDate);
              } else {
                isTransitioning.set(false);
                dragX.set(base);
              }
            }
          )
        );
      },
    }),
    [
      activeDateKeyShared,
      activeOffsetShared,
      dragStartX,
      dragX,
      gestureEpoch,
      isTransitioning,
      pageWidthShared,
      reduceMotionShared,
      triggerCommit,
    ]
  );

  const panGesture = usePanGesture(panConfig);

  const panelSlots =
    pageWidth > 0
      ? [
          { key: addDaysToKey(dateKey, -1), offset: activeOffset - 1, isActive: false },
          { key: dateKey, offset: activeOffset, isActive: true },
          { key: addDaysToKey(dateKey, 1), offset: activeOffset + 1, isActive: false },
        ]
      : [{ key: dateKey, offset: activeOffset, isActive: true }];

  return (
    <GestureDetector gesture={panGesture}>
      <View style={styles.viewport} onLayout={handleLayout}>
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
    </GestureDetector>
  );
}

const styles = themedStyles(() => ({
  viewport: {
    width: "100%",
    overflow: "hidden",
    position: "relative",
  },
}));

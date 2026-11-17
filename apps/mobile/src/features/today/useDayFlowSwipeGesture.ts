import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { usePanGesture, type PanGestureConfig } from "react-native-gesture-handler";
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
import { mobileTheme } from "@/theme";

const MIN_SWIPE_DISTANCE = 48;
const SWIPE_WIDTH_RATIO = 0.22;
const SWIPE_VELOCITY_THRESHOLD = 350;
const MIN_FLICK_DISTANCE = 20;
const ACTIVE_OFFSET_X: [number, number] = [-10, 10];
const FAIL_OFFSET_Y: [number, number] = [-10, 10];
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

export type DayFlowSwipeController = {
  activeOffset: number;
  pageWidth: number;
  pageWidthShared: SharedValue<number>;
  dragX: SharedValue<number>;
  headerPanGesture: ReturnType<typeof usePanGesture>;
  bodyPanGesture: ReturnType<typeof usePanGesture>;
  updatePageWidth: (width: number) => void;
};

/**
 * Akış ekranında başlık ve gövde için ortak 1:1 yatay gün kaydırma jestlerini ve
 * dönem (epoch) korumalı animasyon durumunu yönetir.
 */
export function useDayFlowSwipeGesture(
  dateKey: string,
  todayKey: string,
  onSelectDate: (nextDateKey: string) => void
): DayFlowSwipeController {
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
    onSelectDateRef.current = onSelectDate;
  }, [onSelectDate]);

  useLayoutEffect(() => {
    dateKeyRef.current = dateKey;
    todayKeyRef.current = todayKey;
    activeOffsetRef.current = activeOffset;
    currentEpochRef.current = currentEpoch;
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
    todayKey,
  ]);

  const updatePageWidth = useCallback(
    (rawWidth: number) => {
      const measured = Math.round(rawWidth);
      if (measured > 0 && measured !== pageWidth) {
        pageWidthShared.set(measured);
        dragX.set(-activeOffset * measured);
        setPageWidth(measured);
      }
    },
    [activeOffset, dragX, pageWidth, pageWidthShared]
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
      maxPointers: 1,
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

  const headerPanGesture = usePanGesture(panConfig);
  const bodyPanGesture = usePanGesture(panConfig);

  return {
    activeOffset,
    pageWidth,
    pageWidthShared,
    dragX,
    headerPanGesture,
    bodyPanGesture,
    updatePageWidth,
  };
}

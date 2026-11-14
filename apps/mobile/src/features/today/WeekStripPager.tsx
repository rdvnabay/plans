import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Pressable,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type PanResponderGestureState,
} from "react-native";
import { fromDateKey, getDayPlanProgress, type DayPlanData } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const WEEKDAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as const;
const DRAG_ACTIVATION_DX = 10;
const DIRECTION_LOCK_RATIO = 1.2;
const MIN_SWIPE_DISTANCE = 42;
const SWIPE_WIDTH_RATIO = 0.22;
const SWIPE_VELOCITY_THRESHOLD = 0.35;
const MIN_FLICK_DISTANCE = 18;

export type WeekStripPagerProps = {
  activeWeekAnchorKey: string;
  prevWeekKeys: readonly string[];
  weekKeys: readonly string[];
  nextWeekKeys: readonly string[];
  selectedDateKey: string;
  todayKey: string;
  plans: Record<string, DayPlanData>;
  onSelectDate: (dateKey: string) => void;
  onShiftWeek: (deltaDays: -7 | 7) => void;
};

/**
 * 3 panelli (Önceki · Mevcut · Sonraki hafta) yatay sürüklenebilir hafta şeridi:
 * Parmak hareketini 1:1 takip eder ve bırakıldığında komşu haftaya oturur veya geri esner.
 */
export function WeekStripPager({
  activeWeekAnchorKey,
  prevWeekKeys,
  weekKeys,
  nextWeekKeys,
  selectedDateKey,
  todayKey,
  plans,
  onSelectDate,
  onShiftWeek,
}: WeekStripPagerProps) {
  const [pageWidth, setPageWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [translateX] = useState(() => new Animated.Value(0));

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

  useLayoutEffect(() => {
    translateX.setValue(0);
  }, [activeWeekAnchorKey, translateX]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const measured = Math.round(event.nativeEvent.layout.width);
    if (measured > 0) {
      setPageWidth(prev => (prev !== measured ? measured : prev));
    }
  }, []);

  const springBack = useCallback(() => {
    if (reduceMotion) {
      translateX.setValue(0);
      return;
    }
    Animated.spring(translateX, {
      toValue: 0,
      bounciness: 0,
      speed: 24,
      useNativeDriver: false,
    }).start();
  }, [reduceMotion, translateX]);

  const panResponder = useMemo(() => {
    const shouldClaim = (_event: GestureResponderEvent, gesture: PanResponderGestureState): boolean => {
      if (pageWidth <= 0) return false;
      return (
        Math.abs(gesture.dx) > DRAG_ACTIVATION_DX && Math.abs(gesture.dx) > Math.abs(gesture.dy) * DIRECTION_LOCK_RATIO
      );
    };

    return PanResponder.create({
      onMoveShouldSetPanResponder: shouldClaim,
      onMoveShouldSetPanResponderCapture: shouldClaim,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_event, gesture) => {
        if (pageWidth <= 0) return;
        const clampedDx = Math.max(-pageWidth, Math.min(pageWidth, gesture.dx));
        translateX.setValue(clampedDx);
      },
      onPanResponderRelease: (_event, gesture) => {
        if (pageWidth <= 0) return;
        const distanceThreshold = Math.max(MIN_SWIPE_DISTANCE, pageWidth * SWIPE_WIDTH_RATIO);
        const passedDistance = Math.abs(gesture.dx) >= distanceThreshold;
        const passedVelocity =
          Math.abs(gesture.vx) >= SWIPE_VELOCITY_THRESHOLD &&
          Math.abs(gesture.dx) >= MIN_FLICK_DISTANCE &&
          Math.sign(gesture.vx) === Math.sign(gesture.dx);

        if (!passedDistance && !passedVelocity) {
          springBack();
          return;
        }

        const direction: -1 | 1 = gesture.dx < 0 ? 1 : -1;
        const deltaDays: -7 | 7 = direction === 1 ? 7 : -7;
        const targetX = direction === 1 ? -pageWidth : pageWidth;

        if (reduceMotion) {
          translateX.setValue(0);
          onShiftWeek(deltaDays);
          return;
        }

        Animated.timing(translateX, {
          toValue: targetX,
          duration: mobileTheme.motion.fast,
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (finished) {
            onShiftWeek(deltaDays);
          } else {
            translateX.setValue(0);
          }
        });
      },
      onPanResponderTerminate: () => {
        springBack();
      },
    });
  }, [onShiftWeek, pageWidth, reduceMotion, springBack, translateX]);

  return (
    <View style={styles.viewport} onLayout={handleLayout} {...panResponder.panHandlers}>
      {pageWidth > 0 ? (
        <Animated.View
          style={[
            styles.track,
            {
              width: pageWidth * 3,
              marginLeft: -pageWidth,
              transform: [{ translateX }],
            },
          ]}
        >
          <View
            style={{ width: pageWidth }}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <WeekDaysRow
              weekKeys={prevWeekKeys}
              selectedDateKey={selectedDateKey}
              todayKey={todayKey}
              plans={plans}
              onSelectDate={onSelectDate}
            />
          </View>

          <View style={{ width: pageWidth }}>
            <WeekDaysRow
              weekKeys={weekKeys}
              selectedDateKey={selectedDateKey}
              todayKey={todayKey}
              plans={plans}
              onSelectDate={onSelectDate}
            />
          </View>

          <View
            style={{ width: pageWidth }}
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <WeekDaysRow
              weekKeys={nextWeekKeys}
              selectedDateKey={selectedDateKey}
              todayKey={todayKey}
              plans={plans}
              onSelectDate={onSelectDate}
            />
          </View>
        </Animated.View>
      ) : (
        <WeekDaysRow
          weekKeys={weekKeys}
          selectedDateKey={selectedDateKey}
          todayKey={todayKey}
          plans={plans}
          onSelectDate={onSelectDate}
        />
      )}
    </View>
  );
}

type WeekDaysRowProps = {
  weekKeys: readonly string[];
  selectedDateKey: string;
  todayKey: string;
  plans: Record<string, DayPlanData>;
  onSelectDate: (dateKey: string) => void;
};

function WeekDaysRow({ weekKeys, selectedDateKey, todayKey, plans, onSelectDate }: WeekDaysRowProps) {
  return (
    <View style={styles.daysRow}>
      {weekKeys.map((dateKey, index) => {
        const isSelected = dateKey === selectedDateKey;
        const isToday = dateKey === todayKey;
        const dayNum = fromDateKey(dateKey).getDate();
        const progress = getDayPlanProgress(plans[dateKey] ?? { activities: [] });
        const allDone = progress.total > 0 && progress.completed === progress.total;
        const hasPlans = progress.total > 0;

        return (
          <Pressable
            key={dateKey}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${fromDateKey(dateKey).toLocaleDateString("tr-TR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}${isToday ? ", Bugün" : ""}${hasPlans ? `, ${progress.completed}/${progress.total} plan` : ""}`}
            onPress={() => onSelectDate(dateKey)}
            style={({ pressed }) => [
              styles.dayCell,
              isToday && !isSelected && styles.dayCellToday,
              isSelected && styles.dayCellSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.weekdayText, isSelected && styles.textSelected]}>{WEEKDAY_SHORT[index]}</Text>
            <Text
              style={[
                styles.dayNumText,
                isToday && !isSelected && styles.dayNumToday,
                isSelected && styles.textSelected,
              ]}
            >
              {dayNum}
            </Text>
            <View
              style={[
                styles.dot,
                hasPlans && (isSelected ? styles.dotOnSelected : allDone ? styles.dotDone : styles.dotPlanned),
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  viewport: {
    width: "100%",
    overflow: "hidden",
  },
  track: {
    flexDirection: "row",
  },
  daysRow: {
    flexDirection: "row",
    gap: 4,
  },
  dayCell: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min + 6,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dayCellToday: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  dayCellSelected: {
    backgroundColor: mobileTheme.colors.primary,
  },
  weekdayText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  dayNumText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  dayNumToday: {
    color: mobileTheme.colors.primaryDeep,
  },
  textSelected: {
    color: mobileTheme.colors.onPrimary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: "transparent",
  },
  dotPlanned: {
    backgroundColor: mobileTheme.colors.primary,
  },
  dotDone: {
    backgroundColor: mobileTheme.colors.success,
  },
  dotOnSelected: {
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  pressed: {
    opacity: 0.72,
  },
}));

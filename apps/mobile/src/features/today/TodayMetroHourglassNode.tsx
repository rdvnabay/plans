import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { logicalMinutesOfDay, type FocusTimerState, type PlanBlock } from "@personalhub/shared";
import { useReduceMotion } from "@/hooks/useReduceMotion";
import { mobileTheme, themedStyles } from "@/theme";
import { computeFocusDisplay } from "./focusView";
import { buildNodeAccessibilityLabel, computeStationProgress } from "./metroStationProgress";

const STANDARD_NODE_SIZE = 38;
const STANDARD_BORDER = 2.5;
const CURRENT_NODE_SIZE = 44;
const CURRENT_BORDER = 3;

export type TodayMetroHourglassNodeProps = {
  kind: "plan" | "extra" | "free";
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  startMinutes: number;
  endMinutes: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isExpanded: boolean;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  nowMinutes: number;
  categoryColor: string;
  categorySoft: string;
  categoryOnColor: string;
  focusBlock?: PlanBlock;
  focusTodayKey?: string;
  focusTimer?: FocusTimerState | null;
  onPress: () => void;
};

function useActiveSecondTick(enabled: boolean): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const align = setTimeout(
      () => {
        setNow(new Date());
        timer = setInterval(() => setNow(new Date()), 1000);
      },
      1000 - (Date.now() % 1000)
    );
    return () => {
      clearTimeout(align);
      if (timer) clearInterval(timer);
    };
  }, [enabled]);

  return now;
}

/**
 * Akış istasyonu düğümü: tamamlandığında yeşil tik yerine görevin kendi ikonunu korur;
 * aktif zaman penceresinde yalnızca ilgili düğüm içinde saniyelik kum saati dolumu çalıştırır.
 */
export function TodayMetroHourglassNode({
  kind,
  title,
  icon,
  startMinutes,
  endMinutes,
  isCompleted,
  isCurrent,
  isExpanded,
  isToday,
  isPast,
  isFuture,
  nowMinutes,
  categoryColor,
  categorySoft,
  categoryOnColor,
  focusBlock,
  focusTodayKey,
  focusTimer,
  onPress,
}: TodayMetroHourglassNodeProps) {
  const reduceMotion = useReduceMotion();
  const hasTimedWindow = startMinutes < 9999 && endMinutes > startMinutes;
  const isInsideActiveWindow = hasTimedWindow && nowMinutes >= startMinutes && nowMinutes < endMinutes;
  const isExplicitSession = Boolean(
    focusBlock && focusTodayKey && focusTimer?.session && focusTimer.session.durationSeconds !== null
  );
  const shouldTickLive = !isCompleted && isToday && (isInsideActiveWindow || isExplicitSession);

  const liveNow = useActiveSecondTick(shouldTickLive);
  const exactNowMinutes = shouldTickLive ? logicalMinutesOfDay(liveNow) + liveNow.getSeconds() / 60 : nowMinutes;
  const focusDisplay =
    shouldTickLive && isExplicitSession && focusBlock && focusTodayKey && focusTimer
      ? computeFocusDisplay(focusBlock, focusTodayKey, focusTimer, liveNow.getTime(), liveNow)
      : null;
  const focusProgress = focusDisplay && !focusDisplay.isCountUp ? focusDisplay.progress : undefined;

  const hourglass = computeStationProgress({
    kind,
    startMinutes,
    endMinutes,
    isCompleted,
    isToday,
    isPast,
    isFuture,
    exactNowMinutes,
    focusProgress,
  });

  const progressSv = useSharedValue(hourglass.progress);
  const nodeSize = isCurrent ? CURRENT_NODE_SIZE : STANDARD_NODE_SIZE;
  const borderWidth = isCurrent ? CURRENT_BORDER : STANDARD_BORDER;
  const innerSize = nodeSize - borderWidth * 2;
  const innerRadius = innerSize / 2;
  const iconSize = isCurrent ? 22 : 19;

  useEffect(() => {
    const target = isCompleted ? 1 : hourglass.progress;
    if (reduceMotion) {
      cancelAnimation(progressSv);
      progressSv.set(target);
      return;
    }
    progressSv.set(withTiming(target, { duration: mobileTheme.motion.emphasized, easing: Easing.out(Easing.cubic) }));
  }, [hourglass.progress, isCompleted, progressSv, reduceMotion]);

  const risingFillStyle = useAnimatedStyle(() => ({
    height: Math.max(0, innerSize * progressSv.get()),
  }));

  const showDualFill = !isCompleted && hourglass.isFilling;
  const outerBg = isCompleted ? categoryColor : hourglass.isOverflowing ? categorySoft : mobileTheme.colors.surface;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={buildNodeAccessibilityLabel(title, isCompleted, hourglass)}
      accessibilityState={{ expanded: isExpanded }}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.node,
        isCurrent && styles.nodeCurrent,
        !isCompleted && hourglass.isOverflowing && styles.nodeOverflow,
        { borderColor: categoryColor, backgroundColor: outerBg },
        pressed && styles.pressed,
      ]}
    >
      {showDualFill ? (
        <View pointerEvents="none" style={[styles.innerClip, { borderRadius: innerRadius }]}>
          <View style={styles.iconCenter}>
            <Ionicons name={icon} size={iconSize} color={categoryColor} />
          </View>

          <Animated.View style={[styles.risingFill, { backgroundColor: categoryColor }, risingFillStyle]}>
            <View style={styles.meniscusEdge} />
            <View style={[styles.bottomPinnedIcon, { height: innerSize }]}>
              <Ionicons name={icon} size={iconSize} color={categoryOnColor} />
            </View>
          </Animated.View>
        </View>
      ) : (
        <Ionicons name={icon} size={iconSize} color={isCompleted ? categoryOnColor : categoryColor} />
      )}
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  node: {
    width: STANDARD_NODE_SIZE,
    height: STANDARD_NODE_SIZE,
    borderRadius: STANDARD_NODE_SIZE / 2,
    borderWidth: STANDARD_BORDER,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  nodeCurrent: {
    width: CURRENT_NODE_SIZE,
    height: CURRENT_NODE_SIZE,
    borderRadius: CURRENT_NODE_SIZE / 2,
    borderWidth: CURRENT_BORDER,
    elevation: 4,
  },
  nodeOverflow: {
    borderStyle: "dashed",
  },
  innerClip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  iconCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  risingFill: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  meniscusEdge: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
    zIndex: 2,
  },
  bottomPinnedIcon: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
  },
}));

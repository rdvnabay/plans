import { useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { formatDuration } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const BASE_DIAL_SIZE = 184;
const TICK_COUNT = 12;
const BASE_TICK_RADIUS = 78;
const TICK_WIDTH = 3;
const TICK_HEIGHT = 8;

type SessionCountdownDialProps = {
  countdownText: string;
  progress: number;
  elapsedMinutes: number;
  compactTimeText: string;
  isPaused: boolean;
  isFinished: boolean;
  isBreak: boolean;
  isRunning: boolean;
  isCountUp: boolean;
  accentColor: string;
};

/**
 * Odak & Süreç kontrolü popup'ındaki dairesel geri sayım kadranı.
 * 12 perimetre çentiği, animasyonlu kum saati ikonu ve merkezî geri sayımı içerir.
 */
export function SessionCountdownDial({
  countdownText,
  progress,
  elapsedMinutes,
  compactTimeText,
  isPaused,
  isFinished,
  isBreak,
  isRunning,
  isCountUp,
  accentColor,
}: SessionCountdownDialProps) {
  const { fontScale } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const rock = useSharedValue(0);

  // Yüksek yazı ölçeğinde daireyi orantılı büyütür
  const fontMultiplier = fontScale > 1.15 ? Math.min(1.45, 1 + (fontScale - 1) * 0.45) : 1;
  const dialSize = Math.round(BASE_DIAL_SIZE * fontMultiplier);
  const dialRadius = dialSize / 2;
  const tickRadius = Math.round(BASE_TICK_RADIUS * (dialSize / BASE_DIAL_SIZE));

  const percent = isCountUp ? 0 : Math.round(Math.min(1, Math.max(0, progress)) * 100);

  useEffect(() => {
    if (!isRunning || reducedMotion) {
      pulse.value = 1;
      rock.value = 0;
      cancelAnimation(pulse);
      cancelAnimation(rock);
      return;
    }

    pulse.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    rock.value = withRepeat(
      withSequence(
        withTiming(-0.12, { duration: 800, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.12, { duration: 800, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(pulse);
      cancelAnimation(rock);
    };
  }, [isRunning, pulse, rock, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  const iconRockStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rock.value}rad` }],
  }));

  const iconName: keyof typeof Ionicons.glyphMap = isBreak
    ? "cafe-outline"
    : isFinished
      ? "checkmark-circle-outline"
      : isPaused
        ? "pause-circle-outline"
        : "hourglass-outline";

  const statusLabel = isBreak
    ? "Mola"
    : isFinished
      ? "Süre doldu"
      : isPaused
        ? "Duraklatıldı"
        : isCountUp
          ? "Serbest odak"
          : !isRunning
            ? "Hazır"
            : `%${percent} tamamlandı`;

  return (
    <View style={styles.root}>
      {/* Kadran kabı */}
      <View style={[styles.dialContainer, { width: dialSize, height: dialSize }]}>
        {/* Aktifken hafif nefes alan dış dairesel parlama halkası (dekoratif) */}
        {isRunning ? (
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.dialGlowRing,
              {
                width: dialSize + 10,
                height: dialSize + 10,
                borderRadius: (dialSize + 10) / 2,
                borderColor: accentColor,
              },
              pulseStyle,
            ]}
          />
        ) : null}

        {/* Ana dairesel kart */}
        <View style={[styles.dialCard, { width: dialSize, height: dialSize, borderRadius: dialRadius }]}>
          {/* Kadran üzerindeki dekoratif 12 zaman çentiği */}
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.ticksOverlay}>
            {Array.from({ length: TICK_COUNT }, (_, i) => {
              const deg = i * (360 / TICK_COUNT);
              const rad = (deg - 90) * (Math.PI / 180);
              const left = dialRadius + tickRadius * Math.cos(rad) - TICK_WIDTH / 2;
              const top = dialRadius + tickRadius * Math.sin(rad) - TICK_HEIGHT / 2;
              const isFilled = !isCountUp && progress > i / TICK_COUNT;

              return (
                <View
                  key={i}
                  style={[
                    styles.tick,
                    {
                      left,
                      top,
                      transform: [{ rotateZ: `${deg}deg` }],
                      backgroundColor: isFilled ? accentColor : mobileTheme.colors.border,
                      opacity: isFilled ? 1 : 0.35,
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Daire içi içerik — Ekran okuyucu tarafından erişilebilir */}
          <View style={styles.dialContent}>
            {/* Kum saati / durum ikonu (dekoratif) */}
            <Animated.View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.iconPill, iconRockStyle]}
            >
              <Ionicons name={iconName} size={22} color={accentColor} />
            </Animated.View>

            {/* Büyük geri sayım sayacı */}
            <Text
              accessibilityRole="text"
              accessibilityLabel={`Geri sayım sayacı: ${countdownText}`}
              style={styles.timerText}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {countdownText}
            </Text>

            {/* Yüzde / durum rozeti */}
            <View style={styles.statusBadge}>
              <Text
                accessibilityRole="text"
                accessibilityLabel={`Odak durumu: ${statusLabel}`}
                style={[styles.statusBadgeText, { color: accentColor }]}
              >
                {statusLabel}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Kadran altındaki ince ilerleme çubuğu ve geçen/kalan süre etiketleri */}
      <View style={styles.progressSection}>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Odak ilerlemesi"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: accentColor }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.progressTime}>
            {elapsedMinutes > 0 ? `${formatDuration(elapsedMinutes)} geçti` : "Yeni başladı"}
          </Text>
          <Text style={styles.progressTime}>
            {isFinished ? "Süre doldu" : isCountUp ? "İleri sayım" : compactTimeText}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    width: "100%",
    alignItems: "center",
    gap: mobileTheme.spacing.md,
  },
  dialContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: mobileTheme.spacing.xs,
  },
  dialGlowRing: {
    position: "absolute",
    borderWidth: 2,
  },
  dialCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.card,
  },
  ticksOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tick: {
    position: "absolute",
    width: TICK_WIDTH,
    height: TICK_HEIGHT,
    borderRadius: mobileTheme.radius.full,
  },
  dialContent: {
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.md,
  },
  iconPill: {
    width: mobileTheme.spacing.xl,
    height: mobileTheme.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  timerText: {
    ...mobileTheme.type.timer,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  statusBadge: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs / 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statusBadgeText: {
    ...mobileTheme.type.captionStrong,
    letterSpacing: 0.3,
    fontVariant: ["tabular-nums"],
  },
  progressSection: {
    width: "100%",
    gap: mobileTheme.spacing.xs,
  },
  progressTrack: {
    width: "100%",
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.xs,
  },
  progressTime: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
}));

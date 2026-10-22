import { Text, View } from "react-native";
import { formatCountdown, type FocusTimerView } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

const SIZE = 196;
const STROKE = 12;

/**
 * Kalan süreyi saat yönünde boşalan kesintisiz bir halka içinde gösterir. SVG bağımlılığı olmadan
 * iki yarım halkanın döndürülüp kırpılmasıyla çizilir; uçlar yuvarlak noktalarla tamamlanır.
 */
export function CountdownRing({ view }: { view: FocusTimerView }) {
  const fraction = view.totalSeconds > 0 ? view.remainingSeconds / view.totalSeconds : 0;
  const degrees = fraction * 360;
  const text = formatCountdown(view.countUp ? view.elapsedSeconds : view.remainingSeconds);
  const arcStyle = view.paused ? styles.arcPaused : styles.arc;

  return (
    <View style={styles.ring}>
      <View style={styles.track} />
      {fraction > 0 ? (
        <>
          <View style={[styles.half, styles.rightHalf]}>
            <View
              style={[
                styles.halfRing,
                styles.rightRing,
                arcStyle,
                { transform: [{ rotate: `${Math.min(degrees, 180) - 135}deg` }] },
              ]}
            />
          </View>
          <View style={[styles.half, styles.leftHalf]}>
            <View
              style={[styles.halfRing, arcStyle, { transform: [{ rotate: `${Math.max(degrees, 180) - 135}deg` }] }]}
            />
          </View>
          <View style={styles.capSlot}>
            <View style={[styles.cap, view.paused ? styles.capPaused : null]} />
          </View>
          <View style={[styles.capSlot, { transform: [{ rotate: `${degrees}deg` }] }]}>
            <View style={[styles.knob, view.paused ? styles.knobPaused : null]} />
          </View>
        </>
      ) : null}
      <View style={styles.center}>
        <Text
          accessibilityRole="timer"
          accessibilityLabel={
            view.finished
              ? "Süre doldu"
              : `${view.countUp ? "Geçen süre" : "Kalan süre"} ${text}${view.paused ? ", duraklatıldı" : ""}`
          }
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={mobileTheme.type.caption.fontSize / mobileTheme.type.display.fontSize}
          style={[styles.time, view.paused && styles.timePaused]}
        >
          {text}
        </Text>
        <Text style={[styles.caption, view.paused && styles.captionPaused]}>
          {view.finished ? "SÜRE DOLDU" : view.paused ? "DURAKLATILDI" : view.countUp ? "GEÇEN SÜRE" : "KALAN SÜRE"}
        </Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  ring: { width: SIZE, height: SIZE, alignSelf: "center", alignItems: "center", justifyContent: "center" },
  track: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: STROKE,
    borderColor: mobileTheme.colors.onPrimary,
    opacity: 0.12,
  },
  half: { position: "absolute", top: 0, width: SIZE / 2, height: SIZE, overflow: "hidden" },
  rightHalf: { left: SIZE / 2 },
  leftHalf: { left: 0 },
  halfRing: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: STROKE,
    borderColor: "transparent",
  },
  rightRing: { left: -SIZE / 2 },
  arc: { borderTopColor: mobileTheme.colors.accent, borderRightColor: mobileTheme.colors.accent },
  arcPaused: { borderTopColor: mobileTheme.colors.accentSoft, borderRightColor: mobileTheme.colors.accentSoft },
  capSlot: { position: "absolute", top: 0, left: 0, width: SIZE, height: SIZE, alignItems: "center" },
  cap: { width: STROKE, height: STROKE, borderRadius: STROKE / 2, backgroundColor: mobileTheme.colors.accent },
  capPaused: { backgroundColor: mobileTheme.colors.accentSoft },
  knob: {
    width: STROKE + 8,
    height: STROKE + 8,
    marginTop: -4,
    borderRadius: (STROKE + 8) / 2,
    borderWidth: 4,
    borderColor: mobileTheme.colors.accent,
    backgroundColor: mobileTheme.colors.onPrimary,
  },
  knobPaused: { borderColor: mobileTheme.colors.accentSoft },
  center: { width: SIZE - STROKE * 2 - 28, alignItems: "center", gap: 2 },
  time: {
    ...mobileTheme.type.display,
    color: mobileTheme.colors.onPrimary,
    fontVariant: ["tabular-nums"],
  },
  timePaused: { opacity: 0.6 },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.accentSoft, letterSpacing: 1.5 },
  captionPaused: { color: mobileTheme.colors.accent },
}));

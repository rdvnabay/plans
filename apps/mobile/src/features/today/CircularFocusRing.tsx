import type { ReactNode } from "react";
import { View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

type CircularFocusRingProps = {
  /** Dış çap (dp). Yarım daire kırpımında alt piksel taşmasını önlemek için çift sayıya yuvarlanır. */
  size: number;
  strokeWidth?: number;
  /** 0–1 arasında ilerleme oranı. */
  progress: number;
  trackColor: string;
  progressColor: string;
  children?: ReactNode;
};

/**
 * Bağımlılık eklemeden iki yarım daire kırpımı ve saat yönü rotasyonla çizilen
 * yuvarlak uçlu dairesel odak sayacı halkası.
 */
export function CircularFocusRing({
  size,
  strokeWidth = 12,
  progress,
  trackColor,
  progressColor,
  children,
}: CircularFocusRingProps) {
  const diameter = Math.max(120, Math.round(size / 2) * 2);
  const half = diameter / 2;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const rightDeg = Math.min(0.5, clamped) * 360;
  const leftDeg = Math.max(0, clamped - 0.5) * 360;

  const trackRadius = half - strokeWidth / 2;
  const angleRad = clamped * 2 * Math.PI;
  const startCapStyle = {
    left: half - strokeWidth / 2,
    top: 0,
    width: strokeWidth,
    height: strokeWidth,
    borderRadius: strokeWidth / 2,
    backgroundColor: progressColor,
  };
  const endCapStyle = {
    left: half + trackRadius * Math.sin(angleRad) - strokeWidth / 2,
    top: half - trackRadius * Math.cos(angleRad) - strokeWidth / 2,
    width: strokeWidth,
    height: strokeWidth,
    borderRadius: strokeWidth / 2,
    backgroundColor: progressColor,
  };

  const fullCircleSize = { width: diameter, height: diameter, borderRadius: half };
  const halfBoxLeft = { left: 0, top: 0, width: half, height: diameter };
  const halfBoxRight = { left: half, top: 0, width: half, height: diameter };

  return (
    <View style={[styles.container, { width: diameter, height: diameter }]}>
      <View style={[styles.ringBase, fullCircleSize, { borderWidth: strokeWidth, borderColor: trackColor }]} />

      {clamped > 0 ? (
        <View style={[styles.clipBox, halfBoxRight]}>
          <View
            style={[
              styles.rotator,
              { left: -half, top: 0, width: diameter, height: diameter, transform: [{ rotate: `${rightDeg}deg` }] },
            ]}
          >
            <View style={[styles.clipBox, halfBoxLeft]}>
              <View
                style={[
                  styles.ringArc,
                  fullCircleSize,
                  { left: 0, top: 0, borderWidth: strokeWidth, borderColor: progressColor },
                ]}
              />
            </View>
          </View>
        </View>
      ) : null}

      {clamped > 0.5 ? (
        <View style={[styles.clipBox, halfBoxLeft]}>
          <View
            style={[
              styles.rotator,
              { left: 0, top: 0, width: diameter, height: diameter, transform: [{ rotate: `${leftDeg}deg` }] },
            ]}
          >
            <View style={[styles.clipBox, halfBoxRight]}>
              <View
                style={[
                  styles.ringArc,
                  fullCircleSize,
                  { left: -half, top: 0, borderWidth: strokeWidth, borderColor: progressColor },
                ]}
              />
            </View>
          </View>
        </View>
      ) : null}

      {clamped > 0.002 && clamped < 0.998 ? (
        <>
          <View style={[styles.capDot, startCapStyle]} />
          <View style={[styles.capDot, endCapStyle]} />
        </>
      ) : null}

      <View style={[styles.centerOverlay, { padding: strokeWidth + mobileTheme.spacing.xs }]}>{children}</View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  ringBase: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  clipBox: {
    position: "absolute",
    overflow: "hidden",
  },
  rotator: {
    position: "absolute",
  },
  ringArc: {
    position: "absolute",
  },
  capDot: {
    position: "absolute",
  },
  centerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
}));

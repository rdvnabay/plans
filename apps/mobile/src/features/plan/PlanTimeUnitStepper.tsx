import { useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

const REPEAT_DELAY_MS = 350;
const REPEAT_INTERVALS_MS = [140, 90, 50] as const;

export type TimeUnitItem = {
  key: "hour" | "minute";
  label: string;
  display: string;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
};

type PlanTimeUnitStepperProps = {
  units: readonly TimeUnitItem[];
  stacked: boolean;
};

type RepeatIconButtonProps = {
  icon: "add" | "remove";
  label: string;
  onStep: () => void;
};

/** Dokununca bir adım; basılı tutulunca hızlanarak ilerleyen erişilebilir düğme. */
function RepeatIconButton({ icon, label, onStep }: RepeatIconButtonProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestStep = useRef(onStep);

  useEffect(() => {
    latestStep.current = onStep;
  });

  const stop = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => stop, []);

  const repeat = (count: number) => {
    timerRef.current = setTimeout(
      () => {
        latestStep.current();
        repeat(count + 1);
      },
      REPEAT_INTERVALS_MS[Math.min(REPEAT_INTERVALS_MS.length - 1, Math.floor(count / 6))]
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onStep}
      onLongPress={() => {
        stop();
        latestStep.current();
        repeat(0);
      }}
      delayLongPress={REPEAT_DELAY_MS}
      onPressOut={stop}
      style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={18} color={mobileTheme.colors.primaryDeep} />
    </Pressable>
  );
}

/** Saat ve dakika için satır içi adımlayıcı grubu; büyük yazı ölçeğinde dikey yığılır. */
export function PlanTimeUnitStepper({ units, stacked }: PlanTimeUnitStepperProps) {
  return (
    <View style={[styles.row, stacked && styles.column]}>
      {units.map(unit => (
        <View key={unit.key} style={[styles.unitBox, stacked && styles.unitBoxFull]}>
          <Text style={styles.unitLabel}>{unit.label}</Text>
          <View style={styles.unitControls}>
            <RepeatIconButton icon="remove" label={unit.decreaseLabel} onStep={unit.onDecrease} />
            <Text accessibilityLabel={`${unit.label}: ${unit.display}`} style={styles.unitValue}>
              {unit.display}
            </Text>
            <RepeatIconButton icon="add" label={unit.increaseLabel} onStep={unit.onIncrease} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  column: {
    flexDirection: "column",
  },
  unitBox: {
    flex: 1,
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  unitBoxFull: {
    flex: undefined,
  },
  unitLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textAlign: "center",
  },
  unitControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.xs,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.xs,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  unitValue: {
    minWidth: 32,
    textAlign: "center",
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.72,
  },
}));

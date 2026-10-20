import { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { mobileTheme, themedStyles } from "@/theme";

type NumberStepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Birim (ör. "dk", "sayfa", "km"). */
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  /** Tek dokunuşla seçilebilen hazır değerler. */
  presets?: readonly number[];
  /** Hazır değer çipinin metni (ör. mevcut sayfaya göre "+10"). Varsayılan: değer + birim. */
  presetLabel?: (preset: number) => string;
  /** Değerin gösterimi (ör. ondalık km). */
  format?: (value: number) => string;
  /** Değerin altındaki kısa bağlam (ör. "+12 sayfa · %45"). */
  hint?: string;
};

/** Basılı tutunca ilk tekrar ve hızlanan aralıklar (ms). */
const REPEAT_DELAY = 350;
const REPEAT_INTERVALS = [140, 90, 50] as const;

/**
 * Sayı girişi: büyük değere dokunup doğrudan yazılır; −/+ tek dokunuşta bir adım, basılı tutunca hızlanarak ilerler;
 * hazır değer çipleri tek dokunuşla seçer. Sınırlar her yolda uygulanır.
 */
export function NumberStepper({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  max = 9999,
  presets,
  presetLabel,
  format = current => String(current),
  hint,
}: NumberStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next * 100) / 100));
  const allowsDecimals = !Number.isInteger(step);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number(draft.replace(",", "."));
    if (draft.trim() !== "" && Number.isFinite(parsed)) onChange(clamp(parsed));
    setDraft(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <RepeatButton
          icon="remove"
          label={`${label} azalt`}
          disabled={value <= min}
          onStep={() => onChange(clamp(value - step))}
        />
        <View style={styles.center}>
          <View style={styles.valueLine}>
            <TextInput
              accessibilityLabel={label}
              accessibilityHint="Dokunup değeri yazabilirsin"
              value={draft ?? format(value)}
              onFocus={() => setDraft(String(value))}
              onChangeText={text => setDraft(text.replace(allowsDecimals ? /[^0-9.,]/g : /[^0-9]/g, ""))}
              onBlur={commit}
              onSubmitEditing={commit}
              keyboardType={allowsDecimals ? "decimal-pad" : "number-pad"}
              returnKeyType="done"
              selectTextOnFocus
              maxLength={String(Math.floor(max)).length + (allowsDecimals ? 3 : 0)}
              style={styles.value}
            />
            {unit ? <Text style={styles.unit}>{unit}</Text> : null}
          </View>
          {hint ? (
            <Text style={styles.hint} accessibilityLiveRegion="polite">
              {hint}
            </Text>
          ) : null}
        </View>
        <RepeatButton
          icon="add"
          label={`${label} artır`}
          disabled={value >= max}
          onStep={() => onChange(clamp(value + step))}
        />
      </View>
      {presets?.length ? (
        <View style={styles.presets}>
          {presets.map(preset => (
            <Chip
              key={preset}
              label={presetLabel ? presetLabel(preset) : `${format(preset)}${unit ? ` ${unit}` : ""}`}
              selected={preset === value}
              onPress={() => onChange(clamp(preset))}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

type RepeatButtonProps = { icon: "add" | "remove"; label: string; disabled: boolean; onStep: () => void };

/** Dokununca bir adım; basılı tutulunca adımlar giderek hızlanır. Bırakınca veya sınıra gelince durur. */
function RepeatButton({ icon, label, disabled, onStep }: RepeatButtonProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Tekrar zamanlayıcısı her adımda güncel değerle çağırsın diye son geri çağırma saklanır.
  const latestStep = useRef(onStep);
  useEffect(() => {
    latestStep.current = onStep;
  });

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  const repeat = (count: number) => {
    timer.current = setTimeout(
      () => {
        latestStep.current();
        repeat(count + 1);
      },
      REPEAT_INTERVALS[Math.min(REPEAT_INTERVALS.length - 1, Math.floor(count / 6))]
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onStep}
      onLongPress={() => {
        latestStep.current();
        repeat(0);
      }}
      delayLongPress={REPEAT_DELAY}
      onPressOut={stop}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Ionicons name={icon} size={24} color={mobileTheme.colors.primaryDeep} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  row: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  center: { flex: 1, alignItems: "center" },
  valueLine: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: 6 },
  value: {
    minWidth: 56,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 4,
    paddingVertical: 0,
    textAlign: "center",
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  unit: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  button: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.35 },
  presets: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
}));

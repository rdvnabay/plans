import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, Text, View, useWindowDimensions } from "react-native";
import { formatClock } from "@personalhub/shared";
import { Chip } from "@/components/ui/Chip";
import { PlanTimeUnitStepper, type TimeUnitItem } from "@/features/plan/PlanTimeUnitStepper";
import { mobileTheme, themedStyles } from "@/theme";

const MINUTES_PER_DAY = 24 * 60;

const START_PRESETS = [
  { label: "09:00", value: 9 * 60 },
  { label: "12:00", value: 12 * 60 },
  { label: "18:00", value: 18 * 60 },
  { label: "21:00", value: 21 * 60 },
] as const;

type PlanStartTimePickerProps = {
  /** Seçili başlangıç saati (gün içindeki dakika, 0–1438). */
  value: number;
  /** Plan süresi (dakika); bitiş aralığını hesaplamak için. */
  durationMinutes: number;
  onChange: (minutes: number) => void;
};

/** Süreli planlar için gün sonu (23:59) taşmadan geçerli başlangıç–bitiş aralığını hesaplar. */
export function resolveTimedSpan(startMinutes: number, durationMinutes: number): { start: number; end: number } {
  const start = Math.min(Math.max(Math.round(startMinutes), 0), MINUTES_PER_DAY - 2);
  const end = Math.min(start + Math.max(1, Math.round(durationMinutes)), MINUTES_PER_DAY - 1);
  return { start, end };
}

function dateFromMinutes(totalMinutes: number): Date {
  const clamped = Math.min(Math.max(Math.round(totalMinutes), 0), MINUTES_PER_DAY - 2);
  const value = new Date();
  value.setHours(Math.floor(clamped / 60), clamped % 60, 0, 0);
  return value;
}

function wrapModulo(value: number, mod: number): number {
  return ((value % mod) + mod) % mod;
}

function padTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * "Daha sonra" seçeneği için başlangıç saati seçici:
 * hazır saat çipleri, dokununca native saat/dakika seçiciyi açan kart ve satır içi Saat/Dakika adımlayıcıları sunar.
 */
export function PlanStartTimePicker({ value, durationMinutes, onChange }: PlanStartTimePickerProps) {
  const { fontScale, width } = useWindowDimensions();
  const [showIosPicker, setShowIosPicker] = useState(false);

  const { start: safeMinutes, end: endMinutes } = resolveTimedSpan(value, durationMinutes);
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  const clockLabel = formatClock(safeMinutes);
  const rangeLabel = `${clockLabel} – ${formatClock(endMinutes)}`;
  const hasNativePicker = Platform.OS === "android" || Platform.OS === "ios";
  const isStacked = fontScale >= 1.4 || width < 340;

  const commitSelected = (nextMinutes: number) => {
    onChange(Math.min(Math.max(Math.round(nextMinutes), 0), MINUTES_PER_DAY - 2));
  };

  const stepHour = (delta: number) => {
    const nextHour = wrapModulo(hours + delta, 24);
    commitSelected(nextHour * 60 + minutes);
  };

  const stepMinute = (delta: number) => {
    const maxMinuteInHour = hours === 23 ? 58 : 59;
    const nextMinute = wrapModulo(minutes + delta, maxMinuteInHour + 1);
    commitSelected(hours * 60 + nextMinute);
  };

  const openNativePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromMinutes(safeMinutes),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, selectedDate) => {
          if (!selectedDate) return;
          commitSelected(selectedDate.getHours() * 60 + selectedDate.getMinutes());
        },
      });
      return;
    }
    if (Platform.OS === "ios") {
      setShowIosPicker(current => !current);
    }
  };

  const units: readonly TimeUnitItem[] = [
    {
      key: "hour",
      label: "Saat",
      display: padTwoDigits(hours),
      decreaseLabel: "Saati 1 azalt",
      increaseLabel: "Saati 1 artır",
      onDecrease: () => stepHour(-1),
      onIncrease: () => stepHour(1),
    },
    {
      key: "minute",
      label: "Dakika",
      display: padTwoDigits(minutes),
      decreaseLabel: "Dakikayı 1 azalt",
      increaseLabel: "Dakikayı 1 artır",
      onDecrease: () => stepMinute(-1),
      onIncrease: () => stepMinute(1),
    },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.chipsRow}>
        {START_PRESETS.map(opt => (
          <Chip
            key={opt.label}
            label={opt.label}
            selected={safeMinutes === opt.value}
            onPress={() => {
              setShowIosPicker(false);
              commitSelected(opt.value);
            }}
          />
        ))}
      </View>

      <View style={styles.card}>
        <View style={[styles.cardHeader, isStacked && styles.cardHeaderStacked]}>
          <Text style={styles.cardHeaderLabel}>Başlangıç saati</Text>
          <Text accessibilityLiveRegion="polite" style={styles.cardHeaderRange}>
            {rangeLabel}
          </Text>
        </View>

        {hasNativePicker ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Başlangıç saati ${clockLabel}`}
            accessibilityHint="Saat ve dakikayı seçiciden belirlemek için dokun"
            {...(Platform.OS === "ios" ? { accessibilityState: { expanded: showIosPicker } } : {})}
            onPress={openNativePicker}
            style={({ pressed }) => [
              styles.clockTrigger,
              isStacked && styles.clockTriggerStacked,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.clockLeft}>
              <View style={styles.clockIconBox}>
                <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.clockValue}>{clockLabel}</Text>
            </View>
            <View style={[styles.pickerActionPill, isStacked && styles.pickerActionPillStacked]}>
              <Text style={styles.pickerActionText}>{showIosPicker ? "Tamam" : "Saat seç"}</Text>
              <Ionicons
                name={showIosPicker ? "chevron-up" : "options-outline"}
                size={15}
                color={mobileTheme.colors.primaryDeep}
              />
            </View>
          </Pressable>
        ) : null}

        {Platform.OS === "ios" && showIosPicker ? (
          <View style={styles.iosPickerWrap}>
            <DateTimePicker
              value={dateFromMinutes(safeMinutes)}
              mode="time"
              display="spinner"
              locale="tr-TR"
              is24Hour
              themeVariant={mobileTheme.mode}
              onValueChange={(_event, selectedDate) => {
                if (!selectedDate) return;
                commitSelected(selectedDate.getHours() * 60 + selectedDate.getMinutes());
              }}
            />
          </View>
        ) : null}

        <PlanTimeUnitStepper units={units} stacked={isStacked} />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  wrapper: { gap: mobileTheme.spacing.sm },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.spacing.sm },
  card: {
    gap: mobileTheme.spacing.sm,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  cardHeaderStacked: { flexDirection: "column", alignItems: "flex-start", gap: mobileTheme.spacing.xxs },
  cardHeaderLabel: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.textSecondary },
  cardHeaderRange: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  clockTrigger: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  clockTriggerStacked: { flexDirection: "column", alignItems: "stretch" },
  clockLeft: { flexDirection: "row", alignItems: "center", gap: mobileTheme.spacing.sm, minWidth: 0 },
  clockIconBox: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.xs,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  clockValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  pickerActionPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.xs + mobileTheme.spacing.xxs,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pickerActionPillStacked: { alignSelf: "flex-start" },
  pickerActionText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  iosPickerWrap: {
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  pressed: { opacity: 0.72 },
}));

import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, Text, View } from "react-native";
import { formatClock } from "@personalhub/shared";
import { clampProgramStartMinutes, MINUTES_PER_DAY, TIME_PRESETS } from "@/components/ui/programScheduleHelpers";
import { mobileTheme, themedStyles } from "@/theme";

type ProgramTimePickerBlockProps = {
  startMinutes: number;
  durationMinutes: number;
  onChangeStartMinutes: (minutes: number) => void;
};

function dateFromMinutes(minutes: number): Date {
  const value = new Date();
  value.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return value;
}

/** Hazır saat çipleri, native saat seçici tetikleyicisi ve ±15 dk adımlayıcıları. */
export function ProgramTimePickerBlock({
  startMinutes,
  durationMinutes,
  onChangeStartMinutes,
}: ProgramTimePickerBlockProps) {
  const [showIosPicker, setShowIosPicker] = useState(false);
  const safeStart = clampProgramStartMinutes(startMinutes, durationMinutes);
  const safeEnd = Math.min(MINUTES_PER_DAY - 1, safeStart + Math.max(5, durationMinutes));

  const openNativeTimePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromMinutes(safeStart),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, selectedDate) => {
          if (!selectedDate) return;
          const next = selectedDate.getHours() * 60 + selectedDate.getMinutes();
          onChangeStartMinutes(clampProgramStartMinutes(next, durationMinutes));
        },
      });
      return;
    }
    if (Platform.OS === "ios") {
      setShowIosPicker(prev => !prev);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.presetsRow}>
        {TIME_PRESETS.map(preset => {
          const selected = safeStart === preset.minutes;
          return (
            <Pressable
              key={preset.label}
              accessibilityRole="button"
              accessibilityLabel={`Başlangıç saati ${preset.label}`}
              accessibilityState={{ selected }}
              hitSlop={{ top: 6, bottom: 6 }}
              onPress={() => {
                setShowIosPicker(false);
                onChangeStartMinutes(preset.minutes);
              }}
              style={({ pressed }) => [
                styles.presetChip,
                selected && styles.presetChipSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.presetChipText, selected && styles.presetChipTextSelected]}>{preset.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.timeCard}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Başlangıç saati seç, şu an ${formatClock(safeStart)} ile ${formatClock(safeEnd)} arası`}
          {...(Platform.OS === "ios" ? { accessibilityState: { expanded: showIosPicker } } : {})}
          onPress={openNativeTimePicker}
          style={({ pressed }) => [styles.clockTrigger, pressed && styles.pressed]}
        >
          <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
          <Text style={styles.clockText}>{`${formatClock(safeStart)} – ${formatClock(safeEnd)}`}</Text>
        </Pressable>

        <View style={styles.stepGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="15 dakika geri al"
            onPress={() => onChangeStartMinutes(clampProgramStartMinutes(safeStart - 15, durationMinutes))}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepBtnText}>−15</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="15 dakika ileri al"
            onPress={() => onChangeStartMinutes(clampProgramStartMinutes(safeStart + 15, durationMinutes))}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepBtnText}>+15</Text>
          </Pressable>
        </View>
      </View>

      {Platform.OS === "ios" && showIosPicker ? (
        <DateTimePicker
          value={dateFromMinutes(safeStart)}
          mode="time"
          display="spinner"
          locale="tr-TR"
          is24Hour
          themeVariant={mobileTheme.mode}
          onValueChange={(_event, selectedDate) => {
            if (!selectedDate) return;
            const next = selectedDate.getHours() * 60 + selectedDate.getMinutes();
            onChangeStartMinutes(clampProgramStartMinutes(next, durationMinutes));
          }}
        />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: mobileTheme.spacing.sm },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
  },
  presetChip: {
    minHeight: 36,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  presetChipSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  presetChipText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  presetChipTextSelected: {
    color: mobileTheme.colors.primaryDeep,
  },
  timeCard: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: mobileTheme.spacing.sm,
  },
  clockTrigger: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  clockText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  stepGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  stepBtn: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  pressed: { opacity: 0.75 },
}));

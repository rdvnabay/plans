import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, Text, View } from "react-native";
import { formatClock, parseClock } from "@personalhub/shared";
import { Chip } from "@/components/ui/Chip";
import { mobileTheme, themedStyles } from "@/theme";

const START_PRESETS = ["08:00", "08:20", "08:30", "09:00"] as const;

interface BellStartTimeFieldProps {
  /** "SS:DD" biçiminde ilk dersin başlangıcı. */
  value: string;
  onChange: (clock: string) => void;
}

function dateFromClock(clock: string): Date {
  const minutes = parseClock(clock) ?? 8 * 60 + 30;
  const date = new Date();
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
}

/** İlk ders başlangıcı: sık kullanılan saat çipleri ve dokununca açılan native saat seçici. */
export function BellStartTimeField({ value, onChange }: BellStartTimeFieldProps) {
  const [showIosPicker, setShowIosPicker] = useState(false);

  const commitDate = (date: Date | undefined) => {
    if (!date) return;
    onChange(formatClock(date.getHours() * 60 + date.getMinutes()));
  };

  const openPicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromClock(value),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, date) => commitDate(date),
      });
      return;
    }
    setShowIosPicker(current => !current);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>İlk ders başlangıcı</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`İlk ders başlangıcı ${value}`}
        accessibilityHint="Saati seçiciden belirlemek için dokun"
        {...(Platform.OS === "ios" ? { accessibilityState: { expanded: showIosPicker } } : {})}
        onPress={openPicker}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <View style={styles.triggerLeft}>
          <View style={styles.iconBox}>
            <Ionicons name="alarm-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          </View>
          <Text style={styles.value}>{value}</Text>
        </View>
        <View style={styles.actionPill}>
          <Text style={styles.actionText}>{showIosPicker ? "Tamam" : "Saat seç"}</Text>
        </View>
      </Pressable>

      {Platform.OS === "ios" && showIosPicker ? (
        <View style={styles.iosPickerWrap}>
          <DateTimePicker
            value={dateFromClock(value)}
            mode="time"
            display="spinner"
            locale="tr-TR"
            is24Hour
            themeVariant={mobileTheme.mode}
            onValueChange={(_event, date) => commitDate(date)}
          />
        </View>
      ) : null}

      <View style={styles.chips}>
        {START_PRESETS.map(clock => (
          <Chip
            key={clock}
            label={clock}
            selected={value === clock}
            onPress={() => {
              setShowIosPicker(false);
              onChange(clock);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  trigger: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  triggerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  value: { ...mobileTheme.type.titleSm, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  actionPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  actionText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  iosPickerWrap: {
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pressed: { opacity: 0.72 },
}));

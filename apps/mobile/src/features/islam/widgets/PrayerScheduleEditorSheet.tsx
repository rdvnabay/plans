import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, Switch, Text, View } from "react-native";
import {
  DEFAULT_PRAYER_TEST_SCHEDULE,
  PRAYER_DURATION_LIMITS,
  PRAYER_TIME_DEFINITIONS,
  clampPrayerDuration,
  formatClock,
  parseClock,
  type PrayerTestScheduleSettings,
  type PrayerTimeId,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";

type PrayerScheduleEditorSheetProps = {
  visible: boolean;
  schedule: PrayerTestScheduleSettings;
  onClose: () => void;
  onSave: (next: PrayerTestScheduleSettings) => Promise<void>;
};

function dateFromClock(clock: string): Date {
  const minutes = parseClock(clock) ?? 6 * 60;
  const date = new Date();
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
}

function PrayerScheduleEditorBody({
  initialSchedule,
  onClose,
  onSave,
}: {
  initialSchedule: PrayerTestScheduleSettings;
  onClose: () => void;
  onSave: (next: PrayerTestScheduleSettings) => Promise<void>;
}) {
  const [draft, setDraft] = useState<PrayerTestScheduleSettings>(() => ({
    ...initialSchedule,
    times: { ...initialSchedule.times },
    durations: { ...initialSchedule.durations },
  }));
  const [iosPickerId, setIosPickerId] = useState<PrayerTimeId | null>(null);

  const updateTime = (id: PrayerTimeId, date: Date | undefined) => {
    if (!date) return;
    const clock = formatClock(date.getHours() * 60 + date.getMinutes());
    setDraft(current => ({ ...current, times: { ...current.times, [id]: clock } }));
  };

  const updateDuration = (id: PrayerTimeId, delta: number) => {
    setDraft(current => ({
      ...current,
      durations: {
        ...current.durations,
        [id]: clampPrayerDuration(current.durations[id] + delta),
      },
    }));
  };

  const openTimePicker = (id: PrayerTimeId, currentClock: string) => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromClock(currentClock),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, date) => updateTime(id, date),
      });
      return;
    }
    setIosPickerId(current => (current === id ? null : id));
  };

  return (
    <View style={styles.root}>
      <Text style={styles.intro}>
        Test amaçlı 5 vakit saatini ve akışta ayrılacak namaz süresini düzenleyebilirsin.
      </Text>

      <View style={styles.switchCard}>
        <View style={styles.switchCopy}>
          <Text style={styles.switchTitle}>Akışta göster</Text>
          <Text style={styles.switchSubtitle}>Gün akışına 5 vakit namaz planı ekler</Text>
        </View>
        <Switch
          accessibilityLabel="Namaz vakitlerini akışta göster"
          value={draft.showInFlow}
          onValueChange={showInFlow => setDraft(current => ({ ...current, showInFlow }))}
          trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
          thumbColor={mobileTheme.colors.surface}
        />
      </View>

      <View style={styles.rowsList}>
        {PRAYER_TIME_DEFINITIONS.map(def => {
          const clock = draft.times[def.id];
          const duration = draft.durations[def.id];
          const isIosOpen = Platform.OS === "ios" && iosPickerId === def.id;

          return (
            <View key={def.id} style={styles.prayerCard}>
              <Text style={styles.prayerName}>{def.name}</Text>

              <View style={styles.controlsRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${def.name} vakit saati ${clock}`}
                  accessibilityHint="Saati seçmek için dokun"
                  onPress={() => openTimePicker(def.id, clock)}
                  style={({ pressed }) => [styles.timeBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="time-outline" size={16} color={mobileTheme.colors.primaryDeep} />
                  <View style={styles.timeCopy}>
                    <Text style={styles.timeLabel}>Saat</Text>
                    <Text style={styles.timeValue}>{clock}</Text>
                  </View>
                </Pressable>

                <InlineStepper
                  label="Süre"
                  display={`${duration} dk`}
                  canDecrease={duration > PRAYER_DURATION_LIMITS.min}
                  canIncrease={duration < PRAYER_DURATION_LIMITS.max}
                  onDecrease={() => updateDuration(def.id, -5)}
                  onIncrease={() => updateDuration(def.id, 5)}
                />
              </View>

              {isIosOpen ? (
                <View style={styles.iosPickerWrap}>
                  <DateTimePicker
                    value={dateFromClock(clock)}
                    mode="time"
                    display="spinner"
                    locale="tr-TR"
                    is24Hour
                    themeVariant={mobileTheme.mode}
                    onValueChange={(_event, date) => updateTime(def.id, date)}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Button
          label="Kaydet"
          onPress={() => {
            void onSave(draft).then(onClose);
          }}
        />
        <Button
          label="Varsayılan test vakitlerine dön"
          variant="secondary"
          onPress={() => {
            setIosPickerId(null);
            setDraft({
              ...DEFAULT_PRAYER_TEST_SCHEDULE,
              times: { ...DEFAULT_PRAYER_TEST_SCHEDULE.times },
              durations: { ...DEFAULT_PRAYER_TEST_SCHEDULE.durations },
            });
          }}
        />
      </View>
    </View>
  );
}

/** İslami gelişim › Namaz sekmesinden 5 vakit test saat ve sürelerini düzenleme paneli. */
export function PrayerScheduleEditorSheet({ visible, schedule, onClose, onSave }: PrayerScheduleEditorSheetProps) {
  return (
    <Sheet visible={visible} title="Namaz Vakitleri (Test)" onClose={onClose}>
      {visible ? <PrayerScheduleEditorBody initialSchedule={schedule} onClose={onClose} onSave={onSave} /> : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md, paddingBottom: mobileTheme.spacing.md },
  intro: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  switchCard: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  switchCopy: { flex: 1, gap: 2 },
  switchTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  switchSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  rowsList: { gap: mobileTheme.spacing.sm },
  prayerCard: {
    padding: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: mobileTheme.spacing.xs,
  },
  prayerName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  controlsRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: mobileTheme.spacing.xs },
  timeBtn: {
    minHeight: mobileTheme.touchTarget.min,
    minWidth: 112,
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    paddingHorizontal: mobileTheme.spacing.sm,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  timeCopy: { gap: 1 },
  timeLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  timeValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  iosPickerWrap: {
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    overflow: "hidden",
  },
  actions: { gap: mobileTheme.spacing.xs },
  pressed: { opacity: 0.72 },
}));

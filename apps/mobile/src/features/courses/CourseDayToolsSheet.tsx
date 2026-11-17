import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { DeleteConfirmRow } from "@/components/ui/DeleteConfirmRow";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { dayFullName, isWeekendDay, WEEK_DAYS } from "./bellSchedule";

interface CourseDayToolsSheetProps {
  visible: boolean;
  sourceDayOfWeek: number;
  sourceLessonCount: number;
  daysWithLessons: ReadonlySet<number>;
  isSubmitting: boolean;
  onClose: () => void;
  onCopyToDays: (targetDays: readonly number[]) => void;
  onClearDay: () => void;
}

/** Seçili günün programını başka günlere kopyalar veya günü onaylı olarak temizler. */
export function CourseDayToolsSheet({
  visible,
  sourceDayOfWeek,
  sourceLessonCount,
  daysWithLessons,
  isSubmitting,
  onClose,
  onCopyToDays,
  onClearDay,
}: CourseDayToolsSheetProps) {
  const [targetDays, setTargetDays] = useState<number[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const sourceName = dayFullName(sourceDayOfWeek);
  const otherDays = WEEK_DAYS.filter(day => day.dayOfWeek !== sourceDayOfWeek);
  const otherWeekdays = otherDays.filter(day => !isWeekendDay(day.dayOfWeek)).map(day => day.dayOfWeek);
  const allWeekdaysSelected =
    otherWeekdays.length > 0 && otherWeekdays.every(dayOfWeek => targetDays.includes(dayOfWeek));
  const overwritesExisting = targetDays.some(dayOfWeek => daysWithLessons.has(dayOfWeek));

  const toggleDay = (dayOfWeek: number) => {
    setTargetDays(current =>
      current.includes(dayOfWeek) ? current.filter(item => item !== dayOfWeek) : [...current, dayOfWeek]
    );
  };

  const toggleAllWeekdays = () => {
    setTargetDays(allWeekdaysSelected ? [] : otherWeekdays);
  };

  return (
    <Sheet visible={visible} title={`${sourceName} işlemleri`} onClose={onClose}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Başka günlere kopyala</Text>
          {sourceLessonCount > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={allWeekdaysSelected ? "Hafta içi seçimini kaldır" : "Hafta içi tüm günleri seç"}
              onPress={toggleAllWeekdays}
              hitSlop={8}
              style={({ pressed }) => [styles.quickSelectButton, pressed && styles.pressed]}
            >
              <Text style={styles.quickSelectText}>{allWeekdaysSelected ? "Seçimi temizle" : "Hafta içi tümü"}</Text>
            </Pressable>
          ) : null}
        </View>

        {sourceLessonCount === 0 ? (
          <Text style={styles.emptyHint}>
            {sourceName} gününde henüz ders yok. Önce bu güne ders ekleyip sonra diğer günlere kopyalayabilirsin.
          </Text>
        ) : (
          <>
            <Text style={styles.subtitle}>
              {sourceName} günündeki {sourceLessonCount} dersi seçtiğin günlere aynı saatlerle yerleştirir.
            </Text>
            <View style={styles.chips}>
              {otherDays.map(day => (
                <Chip
                  key={day.dayOfWeek}
                  label={day.full}
                  selected={targetDays.includes(day.dayOfWeek)}
                  onPress={() => toggleDay(day.dayOfWeek)}
                />
              ))}
            </View>

            {overwritesExisting ? (
              <View style={styles.warningBox} accessibilityLiveRegion="polite">
                <Ionicons name="information-circle-outline" size={18} color={mobileTheme.colors.warning} />
                <Text style={styles.warningText}>
                  Seçili günlerin mevcut dersleri {sourceName} programıyla değiştirilecek. İşlemden sonra geri
                  alabilirsin.
                </Text>
              </View>
            ) : null}

            <Button
              label={targetDays.length > 0 ? `${targetDays.length} güne kopyala` : "Kopyalanacak günleri seç"}
              loading={isSubmitting}
              disabled={targetDays.length === 0}
              onPress={() => onCopyToDays(targetDays)}
            />
          </>
        )}
      </View>

      {sourceLessonCount > 0 ? (
        <View style={styles.clearSection}>
          <Text style={styles.sectionTitle}>Günü sıfırla</Text>
          {confirmClear ? (
            <DeleteConfirmRow
              title={`${sourceName} programı`}
              label={`${sourceName} programındaki tüm dersleri kaldır`}
              onCancel={() => setConfirmClear(false)}
              onConfirm={onClearDay}
            />
          ) : (
            <Button
              label={`${sourceName} gününü temizle`}
              variant="danger"
              disabled={isSubmitting}
              onPress={() => setConfirmClear(true)}
            />
          )}
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  section: { gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sectionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  emptyHint: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  quickSelectButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    justifyContent: "center",
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  quickSelectText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.warningSoft,
  },
  warningText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  clearSection: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  pressed: { opacity: 0.7 },
}));

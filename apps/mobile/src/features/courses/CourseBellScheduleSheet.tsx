import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Switch, Text, View } from "react-native";
import { formatClock, generateCoursePeriodSlots, type CourseSettingsData } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import { BellStartTimeField } from "./BellStartTimeField";
import {
  BELL_LIMITS,
  BELL_PRESETS,
  computeDayEndMinutes,
  exceedsDay,
  findMatchingPreset,
  hasLunchBreak,
  isSameBellSettings,
} from "./bellSchedule";

interface CourseBellScheduleSheetProps {
  visible: boolean;
  settings: CourseSettingsData;
  /** Programdaki atanmış saatlerin ders sıraları; ders sayısı azalınca kalkacakları saymak için. */
  assignedPeriodIndexes: readonly number[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (next: CourseSettingsData) => void;
}

const DEFAULT_LUNCH_MINUTES = 45;

/** Zil saatleri: başlangıç, ders/teneffüs süresi, ders sayısı ve öğle arası; tüm saatler canlı önizlemeyle hesaplanır. */
export function CourseBellScheduleSheet({
  visible,
  settings,
  assignedPeriodIndexes,
  isSaving,
  onClose,
  onSave,
}: CourseBellScheduleSheetProps) {
  const [draft, setDraft] = useState<CourseSettingsData>(settings);
  const lunchOn = hasLunchBreak(draft);

  const preview = useMemo(() => generateCoursePeriodSlots(draft, 0, []), [draft]);
  const endMinutes = computeDayEndMinutes(draft);
  const overflow = exceedsDay(draft);
  const removedCount = assignedPeriodIndexes.filter(index => index > draft.totalPeriods).length;
  const activePreset = findMatchingPreset(draft);
  const dirty = !isSameBellSettings(draft, settings) || draft.educationLevel !== settings.educationLevel;

  const update = (patch: Partial<CourseSettingsData>) => setDraft(current => ({ ...current, ...patch }));

  const setTotalPeriods = (totalPeriods: number) =>
    setDraft(current => {
      // Öğle arası son dersten sonraya düşmesin; tek derste öğle arası olmaz.
      const lunchAfterPeriod =
        current.lunchAfterPeriod > 0 ? Math.min(current.lunchAfterPeriod, Math.max(0, totalPeriods - 1)) : 0;
      return { ...current, totalPeriods, lunchAfterPeriod };
    });

  const toggleLunch = (on: boolean) =>
    setDraft(current => ({
      ...current,
      lunchAfterPeriod: on ? Math.max(1, Math.min(Math.ceil(current.totalPeriods / 2), current.totalPeriods - 1)) : 0,
      lunchDurationMinutes:
        on && current.lunchDurationMinutes < BELL_LIMITS.lunchMin
          ? DEFAULT_LUNCH_MINUTES
          : current.lunchDurationMinutes,
    }));

  const lunchSlot = preview.find(slot => slot.isLunchBreakAfter);
  const canHaveLunch = draft.totalPeriods > 1;

  return (
    <Sheet visible={visible} title="Zil saatleri" onClose={onClose}>
      <Text style={styles.intro}>Okulunun düzenini gir; tüm ders ve teneffüs saatleri otomatik hesaplanır.</Text>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Hazır şablon</Text>
        <View style={styles.chips}>
          {BELL_PRESETS.map(preset => (
            <Chip
              key={preset.key}
              label={preset.label}
              selected={activePreset?.key === preset.key}
              onPress={() => setDraft(preset.settings)}
            />
          ))}
        </View>
      </View>

      <BellStartTimeField value={draft.dayStartTime} onChange={dayStartTime => update({ dayStartTime })} />

      <NumberStepper
        label="Ders süresi"
        unit="dk"
        step={5}
        min={BELL_LIMITS.lessonMin}
        max={BELL_LIMITS.lessonMax}
        presets={[30, 40, 45, 50]}
        value={draft.lessonDurationMinutes}
        onChange={lessonDurationMinutes => update({ lessonDurationMinutes })}
      />

      <NumberStepper
        label="Teneffüs süresi"
        unit="dk"
        step={5}
        min={BELL_LIMITS.breakMin}
        max={BELL_LIMITS.breakMax}
        presets={[5, 10, 15]}
        hint={draft.breakDurationMinutes === 0 ? "Dersler arka arkaya" : undefined}
        value={draft.breakDurationMinutes}
        onChange={breakDurationMinutes => update({ breakDurationMinutes })}
      />

      <NumberStepper
        label="Günlük ders sayısı"
        unit="ders"
        min={BELL_LIMITS.periodsMin}
        max={BELL_LIMITS.periodsMax}
        presets={[6, 7, 8]}
        value={draft.totalPeriods}
        onChange={setTotalPeriods}
      />

      <View style={styles.lunchCard}>
        <View style={styles.lunchHeader}>
          <View style={styles.lunchTitleCol}>
            <Text style={styles.lunchTitle}>Öğle arası</Text>
            <Text style={styles.lunchSubtitle}>
              {!canHaveLunch
                ? "Tek derslik günde öğle arası olmaz"
                : lunchOn && lunchSlot
                  ? `${lunchSlot.breakStartTime} – ${lunchSlot.breakEndTime}`
                  : "Kapalı"}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Öğle arası"
            value={lunchOn}
            disabled={!canHaveLunch}
            onValueChange={toggleLunch}
            trackColor={{ false: mobileTheme.colors.border, true: mobileTheme.colors.primary }}
            thumbColor={mobileTheme.colors.surface}
          />
        </View>
        {lunchOn ? (
          <>
            <NumberStepper
              label="Kaçıncı dersten sonra"
              min={1}
              max={draft.totalPeriods - 1}
              format={value => `${value}.`}
              unit="ders"
              value={draft.lunchAfterPeriod}
              onChange={lunchAfterPeriod => update({ lunchAfterPeriod })}
            />
            <NumberStepper
              label="Öğle arası süresi"
              unit="dk"
              step={5}
              min={BELL_LIMITS.lunchMin}
              max={BELL_LIMITS.lunchMax}
              presets={[30, 40, 45, 60]}
              value={draft.lunchDurationMinutes}
              onChange={lunchDurationMinutes => update({ lunchDurationMinutes })}
            />
          </>
        ) : null}
      </View>

      <View style={styles.previewCard} accessibilityLabel="Günün zil çizelgesi önizlemesi">
        <View style={styles.previewHeader}>
          <Text style={styles.previewTitle}>Günün akışı</Text>
          {endMinutes !== null && !overflow ? (
            <Text style={styles.previewEnd} accessibilityLiveRegion="polite">
              Bitiş {formatClock(endMinutes)}
            </Text>
          ) : null}
        </View>
        {preview.map(slot => (
          <View key={slot.periodIndex}>
            <View style={styles.previewRow}>
              <Text style={styles.previewPeriod}>{slot.periodIndex}. ders</Text>
              <Text style={styles.previewTime}>
                {slot.startTime} – {slot.endTime}
              </Text>
            </View>
            {slot.breakDurationMinutes > 0 ? (
              <View style={[styles.previewBreak, slot.isLunchBreakAfter && styles.previewLunch]}>
                <Ionicons
                  name={slot.isLunchBreakAfter ? "restaurant-outline" : "cafe-outline"}
                  size={14}
                  color={slot.isLunchBreakAfter ? mobileTheme.colors.accentText : mobileTheme.colors.textMuted}
                />
                <Text style={[styles.previewBreakText, slot.isLunchBreakAfter && styles.previewLunchText]}>
                  {slot.isLunchBreakAfter ? "Öğle arası" : "Teneffüs"} · {slot.breakDurationMinutes} dk
                </Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>

      {overflow ? (
        <View style={[styles.notice, styles.noticeDanger]} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle-outline" size={18} color={mobileTheme.colors.danger} />
          <Text style={styles.noticeText}>
            Son ders gece yarısını geçiyor. Başlangıcı öne al ya da ders sayısını azalt.
          </Text>
        </View>
      ) : null}

      {removedCount > 0 ? (
        <View style={[styles.notice, styles.noticeWarning]} accessibilityLiveRegion="polite">
          <Ionicons name="warning-outline" size={18} color={mobileTheme.colors.warning} />
          <Text style={styles.noticeText}>
            Ders sayısını azalttığın için {draft.totalPeriods + 1}. ve sonraki saatlerdeki {removedCount} ders
            programdan kalkacak. Kaydettikten sonra geri alabilirsin.
          </Text>
        </View>
      ) : null}

      <Button
        label={dirty ? "Zil saatlerini kaydet" : "Değişiklik yok"}
        loading={isSaving}
        disabled={!dirty || overflow}
        onPress={() => onSave(draft)}
      />
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  intro: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  section: { gap: 8 },
  sectionLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  lunchCard: {
    gap: 12,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  lunchHeader: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: mobileTheme.touchTarget.min },
  lunchTitleCol: { flex: 1, gap: 2 },
  lunchTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  lunchSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  previewCard: {
    gap: 4,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  previewHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },
  previewTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  previewEnd: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  previewRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, paddingVertical: 4 },
  previewPeriod: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  previewTime: { ...mobileTheme.type.label, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  previewBreak: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 2, paddingLeft: 8 },
  previewLunch: {
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.accentSoft,
  },
  previewBreakText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  previewLunchText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.accentText },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
  },
  noticeDanger: { backgroundColor: mobileTheme.colors.dangerSoft },
  noticeWarning: { backgroundColor: mobileTheme.colors.warningSoft },
  noticeText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
}));

import { useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";
import {
  describeWeekdaysShort,
  getBranchSpec,
  WEEKDAY_FULL_LABELS,
  WEEKDAY_SHORT_LABELS,
  type BranchProgramGoal,
} from "./types";

type BranchPlanGoalSheetProps = {
  config: BranchProgramGoal | null;
  canRemove: boolean;
  onSave: (
    branchName: string,
    updates: {
      weekdays: number[];
      sessionMinutes: number;
      weeklyGoalMinutes: number;
      weeklyDistanceGoalKm: number | null;
    }
  ) => void;
  onRemoveBranch: (branchName: string) => void;
  onClose: () => void;
};

const DAY_PRESETS = [
  { label: "Hafta içi", days: [0, 1, 2, 3, 4] },
  { label: "Hafta sonu", days: [5, 6] },
  { label: "Pzt · Çar · Cum", days: [0, 2, 4] },
  { label: "Sal · Per · Cmt", days: [1, 3, 5] },
  { label: "Her gün", days: [0, 1, 2, 3, 4, 5, 6] },
] as const;

export function BranchPlanGoalSheet({ config, canRemove, onSave, onRemoveBranch, onClose }: BranchPlanGoalSheetProps) {
  if (!config) return null;

  return (
    <Sheet visible title={`${config.branch} · Program & Hedef`} onClose={onClose}>
      <BranchPlanGoalForm
        key={config.branch}
        config={config}
        canRemove={canRemove}
        onSave={onSave}
        onRemoveBranch={onRemoveBranch}
        onClose={onClose}
      />
    </Sheet>
  );
}

function BranchPlanGoalForm({
  config,
  canRemove,
  onSave,
  onRemoveBranch,
  onClose,
}: {
  config: BranchProgramGoal;
  canRemove: boolean;
  onSave: BranchPlanGoalSheetProps["onSave"];
  onRemoveBranch: (branchName: string) => void;
  onClose: () => void;
}) {
  const [weekdays, setWeekdays] = useState<number[]>(config.weekdays);
  const [sessionMinutes, setSessionMinutes] = useState<number>(config.sessionMinutes);
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState<number>(config.weeklyGoalMinutes);
  const [distanceGoalKm, setDistanceGoalKm] = useState<number>(config.weeklyDistanceGoalKm ?? 0);

  const spec = getBranchSpec(config.branch);
  const suggestedWeeklyMinutes = Math.max(15, weekdays.length * sessionMinutes);

  const toggleDay = (dayIndex: number) => {
    setWeekdays(prev =>
      prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex].sort((a, b) => a - b)
    );
  };

  const applyDaysPreset = (days: readonly number[]) => {
    const nextDays = [...days];
    setWeekdays(nextDays);
    setWeeklyGoalMinutes(nextDays.length * sessionMinutes);
  };

  const handleSave = () => {
    if (weekdays.length === 0) return;
    AccessibilityInfo.announceForAccessibility(
      `${config.branch} programı ve hedefi kaydedildi: ${describeWeekdaysShort(weekdays)}, haftalık hedef ${weeklyGoalMinutes} dakika.`
    );
    onSave(config.branch, {
      weekdays,
      sessionMinutes,
      weeklyGoalMinutes,
      weeklyDistanceGoalKm: spec.hasDistance && distanceGoalKm > 0 ? distanceGoalKm : null,
    });
    onClose();
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionBlock}>
        <Text style={styles.sectionTitle}>1. Haftalık Program Günleri</Text>
        <View style={styles.daysRow}>
          {WEEKDAY_SHORT_LABELS.map((shortLabel, idx) => {
            const selected = weekdays.includes(idx);
            return (
              <Pressable
                key={shortLabel}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={WEEKDAY_FULL_LABELS[idx]}
                onPress={() => toggleDay(idx)}
                style={({ pressed }) => [styles.dayBox, selected && styles.dayBoxSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{shortLabel}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.presetRow}>
          {DAY_PRESETS.map(preset => {
            const isMatch = preset.days.length === weekdays.length && preset.days.every(day => weekdays.includes(day));
            return (
              <Chip
                key={preset.label}
                label={preset.label}
                selected={isMatch}
                onPress={() => applyDaysPreset(preset.days)}
              />
            );
          })}
        </View>
      </View>

      <NumberStepper
        label="2. Antrenman Başı Süre (Program)"
        unit="dk"
        value={sessionMinutes}
        onChange={next => {
          setSessionMinutes(next);
          if (weekdays.length > 0) setWeeklyGoalMinutes(weekdays.length * next);
        }}
        step={5}
        min={10}
        max={240}
        presets={[20, 30, 45, 60]}
        hint={`Haftada ${weekdays.length} gün × ${sessionMinutes} dk = ${suggestedWeeklyMinutes} dk`}
      />

      <NumberStepper
        label="3. Haftalık Süre Hedefi"
        unit="dk"
        value={weeklyGoalMinutes}
        onChange={setWeeklyGoalMinutes}
        step={15}
        min={15}
        max={1200}
        presets={[60, 90, 120, 150, 210]}
        hint={`Haftalık ${weekdays.length} seans hedefiyle takip edilir`}
      />

      {spec.hasDistance ? (
        <NumberStepper
          label="4. Haftalık Mesafe Hedefi (İsteğe Bağlı)"
          unit="km"
          value={distanceGoalKm}
          onChange={setDistanceGoalKm}
          step={1}
          min={0}
          max={300}
          presets={config.branch === "Bisiklet" ? [20, 40, 60] : config.branch === "Yüzme" ? [2, 3, 5] : [10, 15, 25]}
          hint={distanceGoalKm === 0 ? "Mesafe hedefi kapalı" : `Haftada ${distanceGoalKm} km hedef`}
        />
      ) : null}

      <View style={styles.summaryBanner} accessibilityLiveRegion="polite">
        <Text style={styles.summaryText}>
          {weekdays.length > 0
            ? `${config.branch}: ${describeWeekdaysShort(weekdays)} (${weekdays.length} gün · seans ${sessionMinutes} dk) · Hedef ${weeklyGoalMinutes} dk/hf${spec.hasDistance && distanceGoalKm > 0 ? ` · ${distanceGoalKm} km` : ""}`
            : "Programı kaydetmek için en az 1 gün seçin."}
        </Text>
      </View>

      <Button label="Programı ve Hedefi Kaydet" disabled={weekdays.length === 0} onPress={handleSave} />
      {canRemove ? (
        <Button
          label="Bu Spor Dalını Programımdan Çıkar"
          variant="danger"
          onPress={() => {
            onRemoveBranch(config.branch);
            onClose();
          }}
        />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  sectionBlock: { gap: 8 },
  sectionTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  daysRow: { flexDirection: "row", gap: 6 },
  dayBox: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  dayBoxSelected: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  dayText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  dayTextSelected: { color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  presetRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summaryBanner: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  summaryText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.text, textAlign: "center" },
  pressed: { opacity: 0.8 },
}));

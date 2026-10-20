import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { useSportsPreferences, useUpdateSportsPreferences } from "@/features/sports/api";
import { BranchGrid } from "@/features/sports/BranchGrid";
import { iconFor } from "@/features/sports/branches";
import { describeWeekdays, WEEKDAY_NAMES, WEEKDAY_SHORT, type SportPlan } from "@/features/sports/sportsStats";
import { mobileTheme, themedStyles } from "@/theme";

const dayPresets = [
  { label: "Hafta içi", days: [0, 1, 2, 3, 4] },
  { label: "Hafta sonu", days: [5, 6] },
  { label: "Her gün", days: [0, 1, 2, 3, 4, 5, 6] },
] as const;

/** Haftalık program: her branş için haftanın hangi günleri ve isteğe bağlı hedef süre. */
export function SportsProgram({ onDone }: { onDone: () => void }) {
  const preferences = useSportsPreferences();
  const update = useUpdateSportsPreferences();
  const plans = preferences.data?.plans ?? [];
  const [editing, setEditing] = useState<SportPlan | "new" | null>(plans.length ? null : "new");

  const save = (next: SportPlan[]) =>
    update.mutate(
      { weeklyMinutesGoal: preferences.data?.weeklyMinutesGoal ?? null, plans: next },
      { onSuccess: () => setEditing(null) }
    );

  if (editing) {
    return (
      <PlanEditor
        plan={editing === "new" ? null : editing}
        saving={update.isPending}
        onCancel={plans.length ? () => setEditing(null) : onDone}
        onSave={plan =>
          save(editing === "new" ? [...plans, plan] : plans.map(item => (item.id === plan.id ? plan : item)))
        }
        onDelete={editing === "new" ? undefined : () => save(plans.filter(item => item.id !== editing.id))}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.muted}>
        Planlı günler haftalık görünümde işaretlenir; o gün antrenmanı tek dokunuşla kaydedebilirsin.
      </Text>
      {plans.map(plan => (
        <Pressable
          key={plan.id}
          accessibilityRole="button"
          accessibilityLabel={`${plan.branch}: ${describeWeekdays(plan.weekdays)}${plan.minutes ? `, ${plan.minutes} dakika` : ""}. Düzenle`}
          onPress={() => setEditing(plan)}
          style={({ pressed }) => [styles.planRow, pressed && styles.pressed]}
        >
          <View style={styles.iconTile}>
            <Ionicons name={iconFor(plan.branch)} size={22} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View style={styles.planCopy}>
            <Text style={styles.planTitle}>{plan.branch}</Text>
            <Text style={styles.muted}>
              {describeWeekdays(plan.weekdays)}
              {plan.minutes ? ` · ${plan.minutes} dk` : ""}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
        </Pressable>
      ))}
      <Button label="Plan ekle" variant="secondary" onPress={() => setEditing("new")} />
      <Button label="Tamam" onPress={onDone} />
    </View>
  );
}

type PlanEditorProps = {
  plan: SportPlan | null;
  saving: boolean;
  onSave: (plan: SportPlan) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

function PlanEditor({ plan, saving, onSave, onCancel, onDelete }: PlanEditorProps) {
  const [branch, setBranch] = useState(plan?.branch ?? "Koşu");
  const [weekdays, setWeekdays] = useState<number[]>(plan?.weekdays ?? []);
  const [minutes, setMinutes] = useState(plan?.minutes ?? 30);

  const toggleDay = (day: number) =>
    setWeekdays(current =>
      current.includes(day) ? current.filter(item => item !== day) : [...current, day].sort((a, b) => a - b)
    );

  return (
    <View style={styles.container}>
      <BranchGrid value={branch} onChange={setBranch} />

      <View style={styles.block}>
        <Text style={styles.label}>Hangi günler?</Text>
        <View style={styles.days}>
          {WEEKDAY_SHORT.map((label, index) => {
            const selected = weekdays.includes(index);
            return (
              <Pressable
                key={label}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={WEEKDAY_NAMES[index]}
                onPress={() => toggleDay(index)}
                style={({ pressed }) => [styles.day, selected && styles.daySelected, pressed && styles.pressed]}
              >
                <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.chips}>
          {dayPresets.map(preset => (
            <Chip
              key={preset.label}
              label={preset.label}
              selected={preset.days.length === weekdays.length && preset.days.every(day => weekdays.includes(day))}
              onPress={() => setWeekdays([...preset.days])}
            />
          ))}
        </View>
      </View>

      <NumberStepper
        label="Hedef süre (isteğe bağlı)"
        unit="dk"
        value={minutes}
        onChange={setMinutes}
        step={5}
        max={600}
        presets={[20, 30, 45, 60]}
        hint={minutes === 0 ? "Süre hedefi yok" : undefined}
      />

      <Text style={styles.summary} accessibilityLiveRegion="polite">
        {weekdays.length
          ? `${branch} · ${describeWeekdays(weekdays)}${minutes ? ` · ${minutes} dk` : ""}`
          : "En az bir gün seç."}
      </Text>
      <Button
        label={plan ? "Planı kaydet" : "Plana ekle"}
        disabled={weekdays.length === 0}
        loading={saving}
        onPress={() =>
          onSave({ id: plan?.id ?? `plan-${Date.now()}`, branch, weekdays, minutes: minutes > 0 ? minutes : null })
        }
      />
      {onDelete ? <Button label="Planı sil" variant="danger" onPress={onDelete} /> : null}
      <Button label="Vazgeç" variant="secondary" onPress={onCancel} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  block: { gap: 10 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  days: { flexDirection: "row", gap: 6 },
  day: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  daySelected: { backgroundColor: mobileTheme.colors.primaryDeep, borderColor: mobileTheme.colors.primaryDeep },
  dayText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  dayTextSelected: { color: mobileTheme.colors.onPrimary },
  planRow: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12 },
  iconTile: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  planCopy: { flex: 1, gap: 2 },
  planTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  summary: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textAlign: "center" },
  pressed: { opacity: 0.8 },
}));

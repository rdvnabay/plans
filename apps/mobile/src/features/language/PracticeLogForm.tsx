import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { addDaysToKey, formatDuration, isCalendarToday, logicalDayKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { useRecordPractice } from "@/features/language/api";
import { SKILLS, skillMeta, type Skill } from "@/features/language/practice";
import type { PlanPrefill } from "@/features/plan/planKinds";
import { mobileTheme, themedStyles } from "@/theme";

const NOTE_MAX = 200;

type PracticeLogFormProps = {
  languageCode: string;
  languageName: string;
  initialSkill: Skill;
  /** Plandan açıldıysa süre plandan gelir; kayıt plana bağlanır. */
  plan?: PlanPrefill;
  /** `sessionId`: "Geri al" için; API kimlik döndürmezse `null`. */
  onSaved: (message: string, sessionId: string | null) => void;
};

/**
 * Beceri pratiği kaydı: beceri (4 döşeme), süre, isteğe bağlı "ne yaptın" notu.
 * Not becerisine göre örnek önerir (ör. dinlemede podcast adı); kayıt bugüne yazılır.
 */
export function PracticeLogForm({ languageCode, languageName, initialSkill, plan, onSaved }: PracticeLogFormProps) {
  const record = useRecordPractice();
  const [skill, setSkill] = useState<Skill>(initialSkill);
  const [minutes, setMinutes] = useState(plan?.minutes ?? 20);
  const [notes, setNotes] = useState("");
  const todayKey = logicalDayKey(new Date());
  const [dateKey, setDateKey] = useState(todayKey);
  const [status, setStatus] = useState<Status>(null);
  const meta = skillMeta(skill);

  const save = () => {
    setStatus(null);
    record.mutate(
      {
        languageCode,
        skill,
        minutes,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        ...(isCalendarToday(dateKey) ? {} : { dateKey }),
        ...(plan ? { planBlockId: plan.blockId } : {}),
      },
      {
        onSuccess: id => onSaved(`${languageName} · ${meta.label} · ${formatDuration(minutes)} kaydedildi.`, id),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Pratik kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Beceri">
        {SKILLS.map(item => {
          const selected = item.key === skill;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={item.label}
              onPress={() => setSkill(item.key)}
              style={({ pressed }) => [styles.tile, selected && styles.tileSelected, pressed && styles.pressed]}
            >
              <Ionicons
                name={item.icon}
                size={24}
                color={selected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primaryDeep}
              />
              <Text style={[styles.tileLabel, selected && styles.tileLabelSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Ne zaman?</Text>
        <View style={styles.chips}>
          {[0, 1, 2].map(offset => {
            const key = addDaysToKey(todayKey, -offset);
            return (
              <Chip
                key={key}
                label={offset === 0 ? "Bugün" : offset === 1 ? "Dün" : "2 gün önce"}
                selected={dateKey === key}
                onPress={() => setDateKey(key)}
              />
            );
          })}
        </View>
      </View>

      <NumberStepper
        label="Süre"
        unit="dk"
        value={minutes}
        onChange={setMinutes}
        step={5}
        min={5}
        max={600}
        presets={[10, 15, 30, 45, 60]}
      />

      <View style={styles.field}>
        <Text style={styles.label}>Ne yaptın? (isteğe bağlı)</Text>
        <TextInput
          accessibilityLabel="Ne yaptın"
          value={notes}
          onChangeText={setNotes}
          maxLength={NOTE_MAX}
          multiline
          placeholder={meta.placeholder}
          placeholderTextColor={mobileTheme.colors.textMuted}
          style={styles.note}
        />
        <Text style={[styles.label, styles.counter]}>
          {notes.length}/{NOTE_MAX}
        </Text>
      </View>

      <StatusMessage status={status} />
      <Button label={`${meta.label} pratiğini kaydet`} loading={record.isPending} onPress={save} />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  grid: { flexDirection: "row", gap: 8 },
  tile: {
    flex: 1,
    minHeight: 76,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tileSelected: { backgroundColor: mobileTheme.colors.primaryDeep, borderColor: mobileTheme.colors.primaryDeep },
  tileLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  tileLabelSelected: { color: mobileTheme.colors.onPrimary },
  pressed: { opacity: 0.8 },
  field: { gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  counter: { alignSelf: "flex-end", color: mobileTheme.colors.textMuted },
  note: {
    minHeight: 72,
    padding: 12,
    textAlignVertical: "top",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
}));

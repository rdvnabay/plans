import { useState } from "react";
import { Text, View } from "react-native";
import {
  addDaysToKey,
  EXAM_DEFINITIONS,
  fromDateKey,
  nextOfficialExamDate,
  toDateKey,
  type ExamKind,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { NumberStepper } from "@/components/ui/NumberStepper";
import type { ExamGoal } from "@/features/exams/examPreferences";
import { mobileTheme, themedStyles } from "@/theme";

type GoalFormProps = {
  examType: ExamKind;
  goal: ExamGoal | undefined;
  saving: boolean;
  onSave: (goal: ExamGoal) => void;
};

function shiftMonthKey(dateKey: string, offset: number): string {
  const date = fromDateKey(dateKey);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
  return toDateKey(date);
}

/** Hedef net ve sınav tarihi; geri sayım ve hedef çizgisi bu bilgilerle çalışır. */
export function GoalForm({ examType, goal, saving, onSave }: GoalFormProps) {
  const definition = EXAM_DEFINITIONS[examType];
  const maxNet = definition.sections.reduce((sum, item) => sum + item.questions, 0);
  const todayKey = toDateKey(new Date());
  const official = nextOfficialExamDate(examType, todayKey);
  const [targetNet, setTargetNet] = useState(goal?.targetNet ?? Math.round(maxNet * 0.6));
  const [examDate, setExamDate] = useState<string | null>(goal?.examDate ?? official?.date ?? null);

  return (
    <View style={styles.form}>
      <NumberStepper
        label={`Hedef net (en fazla ${maxNet})`}
        unit="net"
        value={targetNet}
        onChange={setTargetNet}
        step={5}
        min={5}
        max={maxNet}
        presets={[0.5, 0.65, 0.8].map(ratio => Math.round((maxNet * ratio) / 5) * 5)}
      />

      <View style={styles.block}>
        <Text style={styles.label}>Sınav tarihi</Text>
        {official ? (
          <View style={styles.wrap}>
            <Chip
              label={`${official.label} · ${fromDateKey(official.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}`}
              icon="calendar"
              selected={examDate === official.date}
              onPress={() => setExamDate(official.date)}
            />
          </View>
        ) : (
          <Text style={styles.muted}>
            Yeni dönemin resmî tarihi henüz uygulamada yok; açıklanan tarihi kendin seçebilirsin.
          </Text>
        )}
        {examDate ? (
          <>
            <Text style={styles.date}>
              {fromDateKey(examDate).toLocaleDateString("tr-TR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
            <View style={styles.row}>
              <InlineStepper
                label="Ay"
                display={fromDateKey(examDate).toLocaleDateString("tr-TR", { month: "short" })}
                onDecrease={() => setExamDate(shiftMonthKey(examDate, -1))}
                onIncrease={() => setExamDate(shiftMonthKey(examDate, 1))}
                canDecrease={shiftMonthKey(examDate, -1) > todayKey}
              />
              <InlineStepper
                label="Gün"
                display={String(fromDateKey(examDate).getDate())}
                onDecrease={() => setExamDate(addDaysToKey(examDate, -1))}
                onIncrease={() => setExamDate(addDaysToKey(examDate, 1))}
                canDecrease={addDaysToKey(examDate, -1) > todayKey}
              />
            </View>
            <View style={styles.wrap}>
              <Chip label="Tarihi kaldır" icon="close" onPress={() => setExamDate(null)} />
            </View>
          </>
        ) : (
          <View style={styles.wrap}>
            <Chip label="Tarih seç" icon="add" onPress={() => setExamDate(shiftMonthKey(todayKey, 6))} />
          </View>
        )}
      </View>

      <Button label="Hedefi kaydet" loading={saving} onPress={() => onSave({ targetNet, examDate })} />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 18 },
  block: { gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row", gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  date: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, textTransform: "capitalize" },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));

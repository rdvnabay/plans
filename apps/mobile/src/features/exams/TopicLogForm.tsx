import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatDuration, type ExamKind } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CountRow } from "@/components/ui/CountRow";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { calculateNet, formatNet, useCreateExamSession } from "@/features/exams/api";
import { mobileTheme } from "@/theme";

const DURATION_STEP = 5;
const DURATION_MAX = 600;
const DURATION_PRESETS = [20, 30, 45, 60, 90] as const;

/** Kayıt panelinin açıldığı konu. */
export type TopicTarget = { id: string; name: string; subjectName: string };

type TopicLogFormProps = { examType: ExamKind; topic: TopicTarget; onSaved: (message: string) => void };

/**
 * Konu çalışması kaydı — plan formundaki gibi iki hap: "Süre" ve "Sorular".
 * Haplar değeri özetler; dokununca düzenleyici açılır. Soru sayıları 1'er artar ya da doğrudan yazılır.
 * Soru hiç girilmezse yalnız süre (konu tekrarı) kaydedilir.
 */
export function TopicLogForm({ examType, topic, onSaved }: TopicLogFormProps) {
  const create = useCreateExamSession();
  const [minutes, setMinutes] = useState(30);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [empty, setEmpty] = useState(0);
  const [expanded, setExpanded] = useState<"duration" | "questions" | null>("questions");
  const [status, setStatus] = useState<Status>(null);
  const total = correct + incorrect + empty;

  const toggle = (section: "duration" | "questions") => setExpanded(current => (current === section ? null : section));

  const save = () => {
    setStatus(null);
    if (minutes === 0 && total === 0) {
      setStatus({ tone: "error", text: "Süre veya soru sayısı gir." });
      return;
    }
    create.mutate(
      { topicId: topic.id, topicName: topic.name, durationMinutes: minutes, correctCount: correct, incorrectCount: incorrect, emptyCount: empty },
      {
        onSuccess: () => onSaved(`“${topic.name}” kaydedildi${total ? ` · ${total} soru` : ""} · ${formatDuration(minutes)}.`),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Çalışma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <Text style={styles.subject}>{topic.subjectName}</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Ne kadar, nasıl geçti?</Text>
        <View style={styles.pills}>
          <PropertyPill
            icon="time-outline"
            label="Süre"
            value={minutes ? formatDuration(minutes) : "Süre yok"}
            expanded={expanded === "duration"}
            empty={minutes === 0}
            onPress={() => toggle("duration")}
          />
          <PropertyPill
            icon="checkmark-done-outline"
            label="Sorular"
            value={total ? `${correct} D · ${incorrect} Y · ${empty} B` : "Soru ekle"}
            expanded={expanded === "questions"}
            empty={total === 0}
            onPress={() => toggle("questions")}
          />
        </View>

        {expanded === "duration" ? (
          <View style={styles.editor}>
            <View style={styles.editorRow}>
              <InlineStepper
                label="Süre"
                display={minutes ? formatDuration(minutes) : "0 dk"}
                canDecrease={minutes > 0}
                canIncrease={minutes < DURATION_MAX}
                onDecrease={() => setMinutes(value => Math.max(0, value - DURATION_STEP))}
                onIncrease={() => setMinutes(value => Math.min(DURATION_MAX, value + DURATION_STEP))}
              />
            </View>
            <View style={styles.chips}>
              {DURATION_PRESETS.map(preset => (
                <Chip key={preset} label={formatDuration(preset)} selected={preset === minutes} onPress={() => setMinutes(preset)} />
              ))}
            </View>
          </View>
        ) : null}

        {expanded === "questions" ? (
          <View style={styles.editor}>
            <Text style={styles.hint}>Sayıya dokunup doğrudan yazabilirsin.</Text>
            <CountRow label="Doğru" value={correct} onChange={setCorrect} accent={mobileTheme.colors.success} />
            <CountRow label="Yanlış" value={incorrect} onChange={setIncorrect} accent={mobileTheme.colors.danger} />
            <CountRow label="Boş" value={empty} onChange={setEmpty} />
            {total ? (
              <View style={styles.summary} accessible accessibilityLiveRegion="polite">
                <Summary label="Soru" value={String(total)} />
                <Summary label="Net" value={formatNet(calculateNet(examType, correct, incorrect))} />
                <Summary label="Doğruluk" value={`%${Math.round((correct / total) * 100)}`} />
              </View>
            ) : null}
            {total ? (
              <TextAction
                label="Soruları sıfırla (yalnız konu tekrarı)"
                onPress={() => {
                  setCorrect(0);
                  setIncorrect(0);
                  setEmpty(0);
                }}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <StatusMessage status={status} />
      <Button label="Çalışmayı kaydet" loading={create.isPending} onPress={save} />
    </View>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.hint}>{label}</Text>
    </View>
  );
}

function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textAction}>
      <Text style={styles.textActionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  form: { gap: 18 },
  subject: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, marginTop: -8 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  editor: {
    gap: 8,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  editorRow: { flexDirection: "row", gap: 8 },
  summary: {
    flexDirection: "row",
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
  },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  textAction: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
  },
  textActionLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primaryDeep,
    textDecorationLine: "underline",
  },
});

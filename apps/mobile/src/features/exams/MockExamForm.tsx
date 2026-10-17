import { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { CreateMockExamInput, ExamSubject } from "@personalhub/api-client";
import {
  addDaysToKey,
  calculateExamNet,
  deriveEmptyCount,
  EXAM_DEFINITIONS,
  findExamSection,
  fromDateKey,
  toDateKey,
  type ExamKind,
  type MockScope,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { formatNet, useCreateMockExam } from "@/features/exams/api";
import { mobileTheme } from "@/theme";

const scopes = [
  { value: "fullExam", label: "Tam deneme" },
  { value: "subject", label: "Branş" },
  { value: "topic", label: "Konu testi" },
] as const satisfies readonly { value: MockScope; label: string }[];

type Row = { correct: number; incorrect: number; empty: number };
const emptyRow: Row = { correct: 0, incorrect: 0, empty: 0 };

type MockExamFormProps = {
  examType: ExamKind;
  subjects: ExamSubject[];
  onSaved: (message: string) => void;
};

/**
 * Deneme sonucu girişi. Tam denemede soru sayıları resmî formattan gelir ve boş otomatik hesaplanır;
 * kullanıcı yalnız doğru ve yanlışı yazar.
 */
export function MockExamForm({ examType, subjects, onSaved }: MockExamFormProps) {
  const definition = EXAM_DEFINITIONS[examType];
  const create = useCreateMockExam();
  const todayKey = toDateKey(new Date());
  const sections = useMemo(
    () => subjects.flatMap(subject => {
      const known = findExamSection(examType, subject.id);
      return known ? [{ subject, questions: known.questions }] : [];
    }),
    [examType, subjects]
  );

  const [scope, setScope] = useState<MockScope>("fullExam");
  const [included, setIncluded] = useState<string[]>(() =>
    (definition.presets?.[0]?.subjectIds ?? definition.sections.map(item => item.subjectId)).slice()
  );
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [dateKey, setDateKey] = useState(todayKey);
  const [minutes, setMinutes] = useState(definition.minutes);
  const [reviewTopics, setReviewTopics] = useState("");
  const [status, setStatus] = useState<Status>(null);

  const subject = subjects.find(item => item.id === subjectId) ?? subjects[0];
  const topic = subject?.topics.find(item => item.id === topicId) ?? null;
  const subjectLimit = subject ? findExamSection(examType, subject.id)?.questions ?? null : null;

  const activeRows: { subject: ExamSubject; questions: number | null; key: string }[] =
    scope === "fullExam"
      ? sections.filter(item => included.includes(item.subject.id)).map(item => ({ subject: item.subject, questions: item.questions, key: item.subject.id }))
      : subject
        ? [{ subject, questions: scope === "subject" ? subjectLimit : null, key: `${scope}:${subject.id}` }]
        : [];

  const resolved = activeRows.map(item => {
    const row = rows[item.key] ?? emptyRow;
    const empty = item.questions === null ? row.empty : deriveEmptyCount(item.questions, row.correct, row.incorrect);
    return { ...item, row, empty };
  });
  const totals = resolved.reduce(
    (sum, item) => ({
      correct: sum.correct + item.row.correct,
      incorrect: sum.incorrect + item.row.incorrect,
      empty: sum.empty + (item.empty ?? 0),
      net: sum.net + calculateExamNet(examType, item.row.correct, item.row.incorrect),
    }),
    { correct: 0, incorrect: 0, empty: 0, net: 0 }
  );

  const updateRow = (key: string, field: keyof Row, value: number) =>
    setRows(current => ({ ...current, [key]: { ...(current[key] ?? emptyRow), [field]: value } }));

  const changeScope = (next: MockScope) => {
    setScope(next);
    setStatus(null);
    setMinutes(next === "fullExam" ? definition.minutes : next === "subject" ? 40 : 20);
  };

  const save = () => {
    setStatus(null);
    if (resolved.length === 0) {
      setStatus({ tone: "error", text: scope === "fullExam" ? "En az bir ders seç." : "Ders seç." });
      return;
    }
    if (scope === "topic" && !topic) {
      setStatus({ tone: "error", text: "Konu testi için konu seç." });
      return;
    }
    const overflow = resolved.find(item => item.empty === null);
    if (overflow) {
      setStatus({ tone: "error", text: `${overflow.subject.name}: doğru + yanlış ${overflow.questions} soruyu geçemez.` });
      return;
    }
    if (totals.correct + totals.incorrect + totals.empty === 0 || totals.correct + totals.incorrect === 0) {
      setStatus({ tone: "error", text: "Doğru ve yanlış sayılarını gir." });
      return;
    }
    const fallbackTitle =
      scope === "fullExam" ? `${definition.label} denemesi` : scope === "subject" ? `${subject!.name} branş denemesi` : `${topic!.name} testi`;
    const takenAt = dateKey === todayKey ? new Date() : fromDateKey(dateKey);
    const input: CreateMockExamInput = {
      examType,
      scope,
      title: title.trim() || fallbackTitle,
      takenAt: takenAt.toISOString(),
      durationMinutes: minutes,
      ...(reviewTopics.trim() ? { reviewTopics: reviewTopics.trim() } : {}),
      results: resolved.map(item => ({
        subjectId: item.subject.id,
        subjectName: item.subject.name,
        topicId: scope === "topic" ? topic!.id : null,
        topicName: scope === "topic" ? topic!.name : null,
        correctCount: item.row.correct,
        incorrectCount: item.row.incorrect,
        emptyCount: item.empty ?? 0,
        durationMinutes: 0,
      })),
    };
    create.mutate(input, {
      onSuccess: saved => onSaved(`“${saved.title}” kaydedildi · ${formatNet(saved.totalNet)} net.`),
      onError: error => setStatus({ tone: "error", text: getMutationError(error, "Deneme kaydedilemedi.") }),
    });
  };

  return (
    <View style={styles.form}>
      <SegmentedControl options={scopes} value={scope} onChange={changeScope} />

      {scope === "fullExam" ? (
        <View style={styles.block}>
          <Text style={styles.label}>Dersler</Text>
          {definition.presets ? (
            <View style={styles.wrap}>
              {definition.presets.map(preset => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  selected={preset.subjectIds.length === included.length && preset.subjectIds.every(id => included.includes(id))}
                  onPress={() => setIncluded(preset.subjectIds.slice())}
                />
              ))}
            </View>
          ) : null}
          <View style={styles.wrap}>
            {sections.map(item => (
              <Chip
                key={item.subject.id}
                label={item.subject.name}
                icon={included.includes(item.subject.id) ? "checkmark" : "add"}
                selected={included.includes(item.subject.id)}
                onPress={() =>
                  setIncluded(current =>
                    current.includes(item.subject.id) ? current.filter(id => id !== item.subject.id) : [...current, item.subject.id]
                  )
                }
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.block}>
          <Text style={styles.label}>Ders</Text>
          <View style={styles.wrap}>
            {subjects.map(item => (
              <Chip
                key={item.id}
                label={item.name}
                selected={item.id === subject?.id}
                onPress={() => {
                  setSubjectId(item.id);
                  setTopicId(null);
                }}
              />
            ))}
          </View>
          {scope === "topic" && subject ? (
            <>
              <Text style={styles.label}>Konu</Text>
              <View style={styles.wrap}>
                {subject.topics.map(item => (
                  <Chip key={item.id} label={item.name} selected={item.id === topicId} onPress={() => setTopicId(item.id)} />
                ))}
              </View>
            </>
          ) : null}
        </View>
      )}

      <View style={styles.block}>
        <View style={styles.tableHeader}>
          <Text style={[styles.label, styles.nameColumn]}>Sonuçlar</Text>
          <Text style={[styles.label, styles.numberColumn]}>Doğru</Text>
          <Text style={[styles.label, styles.numberColumn]}>Yanlış</Text>
          <Text style={[styles.label, styles.numberColumn]}>Boş</Text>
        </View>
        {resolved.map(item => (
          <View key={item.key} style={styles.resultRow}>
            <View style={styles.nameColumn}>
              <Text style={styles.rowName}>{scope === "topic" && topic ? topic.name : item.subject.name}</Text>
              <Text style={[styles.caption, item.empty === null && styles.error]}>
                {item.questions !== null ? `${item.questions} soru · ` : ""}
                {formatNet(calculateExamNet(examType, item.row.correct, item.row.incorrect))} net
              </Text>
            </View>
            <CountInput label={`${item.subject.name} doğru`} value={item.row.correct} max={item.questions ?? 200} onChange={value => updateRow(item.key, "correct", value)} />
            <CountInput label={`${item.subject.name} yanlış`} value={item.row.incorrect} max={item.questions ?? 200} onChange={value => updateRow(item.key, "incorrect", value)} />
            {item.questions === null ? (
              <CountInput label={`${item.subject.name} boş`} value={item.row.empty} max={200} onChange={value => updateRow(item.key, "empty", value)} />
            ) : (
              <View style={[styles.numberColumn, styles.derived]} accessible accessibilityLabel={`${item.subject.name} boş: ${item.empty ?? "hatalı"}`}>
                <Text style={[styles.derivedText, item.empty === null && styles.error]}>{item.empty ?? "!"}</Text>
              </View>
            )}
          </View>
        ))}
        <View style={styles.totals} accessible accessibilityLiveRegion="polite">
          <Text style={styles.totalNet}>{formatNet(totals.net)} net</Text>
          <Text style={styles.caption}>
            {totals.correct} D · {totals.incorrect} Y · {totals.empty} B
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <InlineStepper
          label="Tarih"
          display={dateKey === todayKey ? "Bugün" : fromDateKey(dateKey).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
          onDecrease={() => setDateKey(current => addDaysToKey(current, -1))}
          onIncrease={() => setDateKey(current => addDaysToKey(current, 1))}
          canIncrease={dateKey < todayKey}
        />
      </View>
      <NumberStepper label="Süre" unit="dk" value={minutes} onChange={setMinutes} step={5} max={600} />
      <TextField label="Deneme adı (isteğe bağlı)" placeholder="ör. Yayın adı ve deneme no" value={title} onChangeText={setTitle} maxLength={160} />
      <TextField
        label="Tekrar edilecek konular (isteğe bağlı)"
        placeholder="Yanlış yaptığın konuları not al"
        value={reviewTopics}
        onChangeText={setReviewTopics}
        multiline
        maxLength={2000}
      />
      <StatusMessage status={status} />
      <Button label="Denemeyi kaydet" loading={create.isPending} onPress={save} />
    </View>
  );
}

function CountInput({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  return (
    <TextInput
      accessibilityLabel={label}
      value={value ? String(value) : ""}
      placeholder="0"
      placeholderTextColor={mobileTheme.colors.textMuted}
      onChangeText={text => {
        const digits = text.replace(/[^0-9]/g, "");
        onChange(Math.min(max, digits ? Number(digits) : 0));
      }}
      keyboardType="number-pad"
      selectTextOnFocus
      maxLength={3}
      style={[styles.numberColumn, styles.countInput]}
    />
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  block: { gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row" },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  error: { color: mobileTheme.colors.danger },
  tableHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  nameColumn: { flex: 1, gap: 2 },
  numberColumn: { width: 58, textAlign: "center" },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  rowName: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  countInput: {
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  derived: {
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  derivedText: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  totals: {
    alignItems: "center",
    gap: 2,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  totalNet: { ...mobileTheme.type.title, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
});

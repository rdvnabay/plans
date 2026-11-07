import { useEffect, useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { CreateMockExamInput, ExamSubject, MockExamDto } from "@personalhub/api-client";
import {
  addDaysToKey,
  calculateExamNet,
  compareToRecent,
  deriveEmptyCount,
  EXAM_DEFINITIONS,
  findExamSection,
  fromDateKey,
  isExamKind,
  mockInsights,
  resolvePresetSubjectIds,
  toDateKey,
  type ExamKind,
  type MockScope,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { formatNet, useCreateMockExam, useExamCurriculum, useMockExams } from "@/features/exams/api";
import {
  clearMockDraft,
  saveMockDraft,
  useMockDraft,
  type MockDraft,
  type MockRowDraft,
} from "@/features/exams/mockDraft";
import { formatLogDate } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

const scopes = [
  { value: "fullExam", label: "Tam deneme" },
  { value: "subject", label: "Branş" },
  { value: "topic", label: "Konu testi" },
] as const satisfies readonly { value: MockScope; label: string }[];

/** Konu testinde varsayılan soru sayısı (kullanıcı değiştirebilir). */
const TOPIC_TEST_QUESTIONS = 10;
const emptyRow: MockRowDraft = { correct: 0, incorrect: 0 };

/** S07 · Deneme kaydı: Bilgi → Sonuçlar → Çıkarımlar. Yarıda bırakılırsa taslak saklanır. */
export function MockExamScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const examType = isExamKind(params.type) ? params.type : null;
  return (
    <Screen>
      {examType ? (
        <MockExamLoader examType={examType} />
      ) : (
        <>
          <ScreenHeader showBack title="Deneme kaydı" />
          <Text style={styles.muted}>Sınav türü bulunamadı.</Text>
        </>
      )}
    </Screen>
  );
}

function MockExamLoader({ examType }: { examType: ExamKind }) {
  const curriculum = useExamCurriculum(examType);
  const draft = useMockDraft(examType);
  return (
    <QueryState query={curriculum} loadingText="Dersler yükleniyor…">
      {subjects => (
        <QueryState query={draft} loadingText="Hazırlanıyor…">
          {saved => <MockExamWizard examType={examType} subjects={subjects} savedDraft={saved} />}
        </QueryState>
      )}
    </QueryState>
  );
}

function freshDraft(examType: ExamKind, subjects: ExamSubject[]): MockDraft {
  const definition = EXAM_DEFINITIONS[examType];
  const initialPresetIds = definition.presets?.[0]?.subjectIds ?? definition.sections.map(item => item.subjectId);
  return {
    version: 1,
    examType,
    step: 1,
    scope: "fullExam",
    included: resolvePresetSubjectIds(examType, initialPresetIds, subjects),
    subjectId: subjects[0]?.id ?? "",
    topicId: null,
    dateKey: toDateKey(new Date()),
    source: "",
    minutes: definition.minutes,
    rows: {},
  };
}

type ResolvedRow = {
  key: string;
  subject: ExamSubject;
  name: string;
  questions: number;
  row: MockRowDraft;
  empty: number | null;
};

export function resolveRows(draft: MockDraft, subjects: ExamSubject[]): ResolvedRow[] {
  const subject = subjects.find(item => item.id === draft.subjectId) ?? subjects[0];
  const base: { key: string; subject: ExamSubject; name: string; questions: number }[] =
    draft.scope === "fullExam"
      ? subjects.flatMap(item => {
          const section = findExamSection(draft.examType, item.name) ?? findExamSection(draft.examType, item.id);
          return section && draft.included.includes(item.id)
            ? [{ key: item.id, subject: item, name: item.name, questions: section.questions }]
            : [];
        })
      : subject
        ? [
            {
              key: `${draft.scope}:${subject.id}`,
              subject,
              name:
                draft.scope === "topic"
                  ? (subject.topics.find(topic => topic.id === draft.topicId)?.name ?? subject.name)
                  : subject.name,
              questions:
                draft.scope === "subject"
                  ? ((findExamSection(draft.examType, subject.name) ?? findExamSection(draft.examType, subject.id))
                      ?.questions ?? 20)
                  : TOPIC_TEST_QUESTIONS,
            },
          ]
        : [];
  return base.map(item => {
    const row = draft.rows[item.key] ?? emptyRow;
    const questions = row.questions ?? item.questions;
    return { ...item, questions, row, empty: deriveEmptyCount(questions, row.correct, row.incorrect) };
  });
}

type WizardProps = { examType: ExamKind; subjects: ExamSubject[]; savedDraft: MockDraft | null };

function MockExamWizard({ examType, subjects, savedDraft }: WizardProps) {
  const definition = EXAM_DEFINITIONS[examType];
  const create = useCreateMockExam();
  const mocks = useMockExams(examType);
  const [pendingResume, setPendingResume] = useState(savedDraft !== null);
  const [draft, setDraft] = useState<MockDraft>(() => freshDraft(examType, subjects));
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState<MockExamDto | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const todayKey = toDateKey(new Date());

  // Taslak her değişiklikte yerel depoya yazılır (dış sisteme senkronizasyon; veri çekme değil).
  useEffect(() => {
    if (touched && !saved) void saveMockDraft(draft);
  }, [draft, touched, saved]);

  const update = (patch: Partial<MockDraft>) => {
    setTouched(true);
    setStatus(null);
    setDraft(current => ({ ...current, ...patch }));
  };
  const updateRow = (key: string, patch: Partial<MockRowDraft>) => {
    setTouched(true);
    setStatus(null);
    setDraft(current => ({
      ...current,
      rows: { ...current.rows, [key]: { ...(current.rows[key] ?? emptyRow), ...patch } },
    }));
  };

  const rows = resolveRows(draft, subjects);
  const totals = rows.reduce(
    (sum, item) => ({
      correct: sum.correct + item.row.correct,
      incorrect: sum.incorrect + item.row.incorrect,
      empty: sum.empty + (item.empty ?? 0),
      net: sum.net + calculateExamNet(examType, item.row.correct, item.row.incorrect),
    }),
    { correct: 0, incorrect: 0, empty: 0, net: 0 }
  );
  const sources = useMemo(
    () =>
      [
        ...new Set(
          (mocks.data ?? [])
            .map(mock => mock.title)
            .filter(title => !title.endsWith("denemesi") && !title.endsWith("testi"))
        ),
      ].slice(0, 4),
    [mocks.data]
  );

  if (pendingResume && savedDraft) {
    return (
      <>
        <ScreenHeader showBack eyebrow={definition.label} title="Yarım kalan deneme" />
        <Card>
          <Text style={styles.body}>
            {formatLogDate(savedDraft.dateKey, todayKey)} tarihli {savedDraft.source || `${definition.label} denemesi`}{" "}
            taslağın duruyor.
          </Text>
          <Button
            label="Kaldığın yerden devam et"
            onPress={() => {
              setDraft(savedDraft);
              setTouched(true);
              setPendingResume(false);
            }}
          />
          <Button
            label="Yeni başla"
            variant="secondary"
            onPress={() => {
              void clearMockDraft(examType);
              setPendingResume(false);
            }}
          />
        </Card>
      </>
    );
  }

  if (saved) {
    const previous = (mocks.data ?? [])
      .filter(mock => mock.id !== saved.id && mock.scope === saved.scope)
      .sort((a, b) => a.takenAt.localeCompare(b.takenAt))
      .map(mock => mock.totalNet);
    return (
      <MockResult
        examType={examType}
        mock={saved}
        previousNets={previous}
        onAnother={() => {
          setSaved(null);
          setTouched(false);
          setDraft(freshDraft(examType, subjects));
        }}
      />
    );
  }

  const validateStep1 = (): string | null => {
    if (rows.length === 0) return draft.scope === "fullExam" ? "En az bir ders seç." : "Ders seç.";
    if (draft.scope === "topic" && !draft.topicId) return "Konu testi için konu seç.";
    return null;
  };

  const submit = () => {
    const overflow = rows.find(item => item.empty === null);
    if (overflow) {
      setStatus({ tone: "error", text: `${overflow.name}: doğru + yanlış ${overflow.questions} soruyu geçemez.` });
      return;
    }
    if (totals.correct + totals.incorrect === 0) {
      setStatus({ tone: "error", text: "Doğru ve yanlış sayılarını gir." });
      return;
    }
    const topic = draft.scope === "topic" ? rows[0]?.subject.topics.find(item => item.id === draft.topicId) : undefined;
    const fallbackTitle =
      draft.scope === "fullExam"
        ? `${definition.label} denemesi`
        : draft.scope === "subject"
          ? `${rows[0]!.name} branş denemesi`
          : `${rows[0]!.name} testi`;
    const input: CreateMockExamInput = {
      examType,
      scope: draft.scope,
      title: draft.source.trim() || fallbackTitle,
      takenAt: (draft.dateKey === todayKey ? new Date() : fromDateKey(draft.dateKey)).toISOString(),
      durationMinutes: draft.minutes,
      results: rows.map(item => ({
        subjectId: item.subject.id,
        subjectName: item.subject.name,
        topicId: topic?.id ?? null,
        topicName: topic?.name ?? null,
        correctCount: item.row.correct,
        incorrectCount: item.row.incorrect,
        emptyCount: item.empty ?? 0,
        durationMinutes: 0,
      })),
    };
    create.mutate(input, {
      onSuccess: result => {
        void clearMockDraft(examType);
        setSaved(result);
      },
      onError: error => setStatus({ tone: "error", text: getMutationError(error, "Deneme kaydedilemedi.") }),
    });
  };

  return (
    <>
      <ScreenHeader
        showBack
        eyebrow={`${definition.label} · Adım ${draft.step}/2`}
        title={draft.step === 1 ? "Deneme bilgisi" : "Sonuçlar"}
        subtitle={
          draft.step === 1
            ? "Yarıda bırakırsan taslak olarak saklanır."
            : "Doğru ve yanlışı yaz; boş otomatik hesaplanır."
        }
      />
      <ProgressBar value={draft.step / 2} label={`Adım ${draft.step} / 2`} />

      {draft.step === 1 ? (
        <>
          <SegmentedControl
            options={scopes}
            value={draft.scope}
            onChange={scope =>
              update({ scope, minutes: scope === "fullExam" ? definition.minutes : scope === "subject" ? 40 : 20 })
            }
          />

          {draft.scope === "fullExam" ? (
            <View style={styles.block}>
              <Text style={styles.label}>Dersler</Text>
              {definition.presets ? (
                <View style={styles.wrap}>
                  {definition.presets.map(preset => {
                    const resolvedPresetIds = resolvePresetSubjectIds(examType, preset.subjectIds, subjects);
                    return (
                      <Chip
                        key={preset.label}
                        label={preset.label}
                        selected={
                          resolvedPresetIds.length === draft.included.length &&
                          resolvedPresetIds.every(id => draft.included.includes(id))
                        }
                        onPress={() => update({ included: resolvedPresetIds })}
                      />
                    );
                  })}
                </View>
              ) : null}
              <View style={styles.wrap}>
                {subjects
                  .filter(item => findExamSection(examType, item.name) ?? findExamSection(examType, item.id))
                  .map(item => {
                    const included = draft.included.includes(item.id);
                    return (
                      <Chip
                        key={item.id}
                        label={item.name}
                        icon={included ? "checkmark" : "add"}
                        selected={included}
                        onPress={() =>
                          update({
                            included: included
                              ? draft.included.filter(id => id !== item.id)
                              : [...draft.included, item.id],
                          })
                        }
                      />
                    );
                  })}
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
                    selected={item.id === draft.subjectId}
                    onPress={() => update({ subjectId: item.id, topicId: null })}
                  />
                ))}
              </View>
              {draft.scope === "topic" ? (
                <>
                  <Text style={styles.label}>Konu</Text>
                  <View style={styles.wrap}>
                    {(subjects.find(item => item.id === draft.subjectId) ?? subjects[0])?.topics.map(topic => (
                      <Chip
                        key={topic.id}
                        label={topic.name}
                        selected={topic.id === draft.topicId}
                        onPress={() => update({ topicId: topic.id })}
                      />
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          )}

          <View style={styles.row}>
            <InlineStepper
              label="Tarih"
              display={formatLogDate(draft.dateKey, todayKey)}
              canIncrease={draft.dateKey < todayKey}
              onDecrease={() => update({ dateKey: addDaysToKey(draft.dateKey, -1) })}
              onIncrease={() =>
                update({ dateKey: draft.dateKey < todayKey ? addDaysToKey(draft.dateKey, 1) : draft.dateKey })
              }
            />
          </View>
          <View style={styles.block}>
            <TextField
              label="Kaynak / yayın (isteğe bağlı)"
              placeholder="ör. Yayın adı ve deneme no"
              value={draft.source}
              onChangeText={source => update({ source })}
              maxLength={160}
            />
            {sources.length ? (
              <View style={styles.wrap}>
                {sources.map(source => (
                  <Chip
                    key={source}
                    label={source}
                    selected={source === draft.source}
                    onPress={() => update({ source })}
                  />
                ))}
              </View>
            ) : null}
          </View>
          <NumberStepper
            label="Toplam süre (isteğe bağlı)"
            unit="dk"
            value={draft.minutes}
            onChange={minutes => update({ minutes })}
            step={5}
            max={600}
          />
          <StatusMessage status={status} />
          <Button
            label="Sonuçlara geç"
            onPress={() => {
              const error = validateStep1();
              if (error) setStatus({ tone: "error", text: error });
              else update({ step: 2 });
            }}
          />
        </>
      ) : (
        <>
          <View style={styles.totals} accessible accessibilityLiveRegion="polite">
            <Text style={styles.totalNet}>{formatNet(totals.net)} net</Text>
            <Text style={styles.muted}>
              {totals.correct} D · {totals.incorrect} Y · {totals.empty} B
            </Text>
          </View>
          <Card>
            <View style={styles.tableHeader}>
              <Text style={[styles.label, styles.nameColumn]}>Ders · soru sayısı</Text>
              <Text style={[styles.label, styles.numberColumn]}>Doğru</Text>
              <Text style={[styles.label, styles.numberColumn]}>Yanlış</Text>
              <Text style={[styles.label, styles.numberColumn]}>Boş</Text>
            </View>
            {rows.map(item => (
              <View key={item.key} style={styles.resultRow}>
                <View style={styles.nameColumn}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <View style={styles.questionLine}>
                    <NumberInput
                      label={`${item.name} soru sayısı`}
                      value={item.questions}
                      max={200}
                      compact
                      onChange={questions => updateRow(item.key, { questions })}
                    />
                    <Text style={[styles.muted, item.empty === null && styles.error]}>
                      soru · {formatNet(calculateExamNet(examType, item.row.correct, item.row.incorrect))} net
                    </Text>
                  </View>
                </View>
                <NumberInput
                  label={`${item.name} doğru`}
                  value={item.row.correct}
                  max={item.questions}
                  onChange={correct => updateRow(item.key, { correct })}
                />
                <NumberInput
                  label={`${item.name} yanlış`}
                  value={item.row.incorrect}
                  max={item.questions}
                  onChange={incorrect => updateRow(item.key, { incorrect })}
                />
                <View
                  style={[styles.numberColumn, styles.derived]}
                  accessible
                  accessibilityLabel={`${item.name} boş: ${item.empty ?? "hatalı"}`}
                >
                  <Text style={[styles.derivedText, item.empty === null && styles.error]}>{item.empty ?? "!"}</Text>
                </View>
              </View>
            ))}
          </Card>
          <StatusMessage status={status} />
          <Button label="Denemeyi kaydet" loading={create.isPending} onPress={submit} />
          <Button label="Bilgilere dön" variant="secondary" onPress={() => update({ step: 1 })} />
        </>
      )}
    </>
  );
}

type NumberInputProps = {
  label: string;
  value: number;
  max: number;
  compact?: boolean;
  onChange: (value: number) => void;
};

function NumberInput({ label, value, max, compact = false, onChange }: NumberInputProps) {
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
      style={[compact ? styles.compactInput : styles.numberColumn, styles.input]}
    />
  );
}

type MockResultProps = { examType: ExamKind; mock: MockExamDto; previousNets: number[]; onAnother: () => void };

/** Sonuç ekranı: önce çıkarımlar, sonra net ve son 5 deneme ortalamasıyla kıyas. */
function MockResult({ examType, mock, previousNets, onAnother }: MockResultProps) {
  const insights = mockInsights(examType, mock.results);
  const comparison = compareToRecent(mock.totalNet, previousNets);
  return (
    <>
      <ScreenHeader
        showBack
        eyebrow={EXAM_DEFINITIONS[examType].label}
        title="Deneme kaydedildi"
        subtitle={mock.title}
      />
      <Card>
        <Text accessibilityRole="header" style={styles.heading}>
          Bu denemeden çıkarımlar
        </Text>
        {insights.map(text => (
          <View key={text} style={styles.insight}>
            <View style={styles.bullet} />
            <Text style={styles.body}>{text}</Text>
          </View>
        ))}
      </Card>
      <View style={styles.totals}>
        <Text style={styles.totalNet}>{formatNet(mock.totalNet)} net</Text>
        <Text style={styles.muted}>
          {comparison
            ? `Son ${Math.min(5, previousNets.length)} denemenin ortalaması ${formatNet(comparison.average)} · ${comparison.diff >= 0 ? "+" : ""}${formatNet(comparison.diff)}`
            : "Kıyas için ilk denemen; sonrakiler burada karşılaştırılacak."}
        </Text>
      </View>
      <Card>
        {mock.results.map(result => (
          <View key={result.id} style={styles.subjectResult}>
            <View style={styles.subjectHeader}>
              <Text style={styles.rowName}>{result.topicName ?? result.subjectName}</Text>
              <Text style={styles.rowName}>{formatNet(result.netScore)} net</Text>
            </View>
            <ProgressBar
              value={result.totalCount ? result.netScore / result.totalCount : 0}
              label={`${result.subjectName} net oranı`}
            />
            <Text style={styles.muted}>
              {result.correctCount} D · {result.incorrectCount} Y · {result.emptyCount} B
            </Text>
          </View>
        ))}
      </Card>
      <Button label="Denemelere dön" onPress={() => router.back()} />
      <Button label="Bir deneme daha ekle" variant="secondary" onPress={onAnother} />
    </>
  );
}

const styles = themedStyles(() => ({
  block: { gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row" },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  body: { flex: 1, ...mobileTheme.type.body, color: mobileTheme.colors.text },
  heading: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  error: { color: mobileTheme.colors.danger },
  totals: {
    alignItems: "center",
    gap: 2,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  totalNet: { ...mobileTheme.type.title, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  tableHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  nameColumn: { flex: 1, gap: 4 },
  numberColumn: { width: 54, textAlign: "center" },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  rowName: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  questionLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  input: {
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  compactInput: { width: 48, textAlign: "center" },
  derived: {
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  derivedText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  insight: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  bullet: { width: 8, height: 8, marginTop: 7, borderRadius: 4, backgroundColor: mobileTheme.colors.accent },
  subjectResult: { gap: 6, paddingVertical: 4 },
  subjectHeader: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
}));

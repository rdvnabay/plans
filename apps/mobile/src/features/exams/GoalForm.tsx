import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import type { ExamGoalDto, ExamGoalMetric, ExamGoalPeriod, ExamGoalScope, ExamSubject } from "@personalhub/api-client";
import {
  EXAM_GOAL_METRIC_LABELS,
  EXAM_GOAL_PERIOD_LABELS,
  EXAM_GOAL_SCOPE_LABELS,
  EXAM_GOAL_TARGET_BOUNDS,
  examGoalDefaultTarget,
  examGoalPeriodsForMetric,
  examGoalPresets,
  formatExamGoalDuration,
  formatExamGoalValue,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { mobileTheme, themedStyles } from "@/theme";

export type GoalPreset = {
  period?: ExamGoalPeriod;
  metric?: ExamGoalMetric;
  scope?: ExamGoalScope;
  subjectId?: string | null;
  topicId?: string | null;
};

export type GoalFormSubmit = {
  existingGoalId?: string;
  period: ExamGoalPeriod;
  metric: ExamGoalMetric;
  scope: ExamGoalScope;
  subjectId: string | null;
  topicId: string | null;
  targetValue: number;
};

type GoalFormProps = {
  subjects: ExamSubject[];
  existingGoals: ExamGoalDto[];
  initialGoal?: ExamGoalDto | null;
  initialPreset?: GoalPreset | null;
  saving: boolean;
  errorMessage?: string | null;
  onSave: (payload: GoalFormSubmit) => void;
};

const METRIC_OPTIONS: { value: ExamGoalMetric; label: string }[] = [
  { value: "questions", label: EXAM_GOAL_METRIC_LABELS.questions },
  { value: "durationMinutes", label: EXAM_GOAL_METRIC_LABELS.durationMinutes },
  { value: "net", label: EXAM_GOAL_METRIC_LABELS.net },
];

const SCOPE_OPTIONS: { value: ExamGoalScope; label: string }[] = [
  { value: "exam", label: EXAM_GOAL_SCOPE_LABELS.exam },
  { value: "subject", label: EXAM_GOAL_SCOPE_LABELS.subject },
  { value: "topic", label: EXAM_GOAL_SCOPE_LABELS.topic },
];

const METRIC_HINTS: Record<ExamGoalMetric, string> = {
  questions: "Konu çalışmaları ve denemelerdeki toplam soru sayısından hesaplanır.",
  durationMinutes: "Konu anlatımı, ders çalışması ve deneme sürelerinin toplamından hesaplanır.",
  net: "Seçili kapsam ve dönemdeki en güncel net sonucun baz alınır.",
};

export function GoalForm({
  subjects,
  existingGoals,
  initialGoal,
  initialPreset,
  saving,
  errorMessage,
  onSave,
}: GoalFormProps) {
  const initialMetric: ExamGoalMetric = initialGoal?.metric ?? initialPreset?.metric ?? "questions";
  const initialPeriod: ExamGoalPeriod =
    initialGoal?.period ?? initialPreset?.period ?? (initialMetric === "net" ? "overall" : "daily");
  const initialScope: ExamGoalScope = initialGoal?.scope ?? initialPreset?.scope ?? "exam";
  const defaultSubjectId = initialGoal?.subjectId ?? initialPreset?.subjectId ?? subjects[0]?.id ?? null;

  const [metric, setMetric] = useState<ExamGoalMetric>(initialMetric);
  const [period, setPeriod] = useState<ExamGoalPeriod>(initialPeriod);
  const [scope, setScope] = useState<ExamGoalScope>(initialScope);
  const [subjectId, setSubjectId] = useState<string | null>(defaultSubjectId);
  const [topicId, setTopicId] = useState<string | null>(initialGoal?.topicId ?? initialPreset?.topicId ?? null);
  const [targetValue, setTargetValue] = useState<number>(
    initialGoal?.targetValue ?? examGoalDefaultTarget(initialMetric, initialPeriod)
  );
  const [targetEdited, setTargetEdited] = useState<boolean>(Boolean(initialGoal));

  const periodOptions = useMemo(
    () =>
      examGoalPeriodsForMetric(metric).map(value => ({
        value,
        label: EXAM_GOAL_PERIOD_LABELS[value],
      })),
    [metric]
  );

  const selectedSubject = useMemo(
    () => subjects.find(item => item.id === subjectId) ?? subjects[0] ?? null,
    [subjects, subjectId]
  );

  const availableTopics = useMemo(() => selectedSubject?.topics ?? [], [selectedSubject]);

  const effectiveSubjectId = scope === "exam" ? null : (selectedSubject?.id ?? null);
  const effectiveTopicId =
    scope === "topic" ? (availableTopics.find(t => t.id === topicId)?.id ?? availableTopics[0]?.id ?? null) : null;

  const matchingExisting = useMemo(() => {
    if (initialGoal) return null;
    return (
      existingGoals.find(
        goal =>
          goal.period === period &&
          goal.metric === metric &&
          goal.scope === scope &&
          goal.subjectId === effectiveSubjectId &&
          goal.topicId === effectiveTopicId
      ) ?? null
    );
  }, [existingGoals, initialGoal, period, metric, scope, effectiveSubjectId, effectiveTopicId]);

  function handleMetricChange(nextMetric: ExamGoalMetric) {
    const allowedPeriods = examGoalPeriodsForMetric(nextMetric);
    const nextPeriod = allowedPeriods.includes(period) ? period : "daily";
    setMetric(nextMetric);
    setPeriod(nextPeriod);
    if (!targetEdited) {
      setTargetValue(examGoalDefaultTarget(nextMetric, nextPeriod));
    } else if (nextMetric !== "net") {
      setTargetValue(current => Math.max(EXAM_GOAL_TARGET_BOUNDS.minInteger, Math.round(current)));
    }
  }

  function handlePeriodChange(nextPeriod: ExamGoalPeriod) {
    setPeriod(nextPeriod);
    if (!targetEdited) {
      setTargetValue(examGoalDefaultTarget(metric, nextPeriod));
    }
  }

  const minTarget = metric === "net" ? EXAM_GOAL_TARGET_BOUNDS.minNet : EXAM_GOAL_TARGET_BOUNDS.minInteger;
  const step =
    metric === "net"
      ? period === "overall"
        ? 2.5
        : 0.5
      : metric === "durationMinutes"
        ? 15
        : period === "daily"
          ? 10
          : 50;
  const unit = metric === "questions" ? "soru" : metric === "net" ? "net" : undefined;
  const presets = examGoalPresets(metric, period);
  const canSubmit =
    !saving &&
    targetValue >= minTarget &&
    targetValue <= EXAM_GOAL_TARGET_BOUNDS.max &&
    (scope === "exam" || Boolean(effectiveSubjectId)) &&
    (scope !== "topic" || Boolean(effectiveTopicId));

  function handleSubmit() {
    if (!canSubmit) return;
    onSave({
      ...(matchingExisting ? { existingGoalId: matchingExisting.id } : {}),
      period,
      metric,
      scope,
      subjectId: effectiveSubjectId,
      topicId: effectiveTopicId,
      targetValue: metric === "net" ? Math.round(targetValue * 100) / 100 : Math.round(targetValue),
    });
  }

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text style={styles.label}>Hedef türü</Text>
        <SegmentedControl options={METRIC_OPTIONS} value={metric} onChange={handleMetricChange} disabled={saving} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Dönem</Text>
        <SegmentedControl options={periodOptions} value={period} onChange={handlePeriodChange} disabled={saving} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Kapsam</Text>
        <SegmentedControl options={SCOPE_OPTIONS} value={scope} onChange={setScope} disabled={saving} />
      </View>

      {scope !== "exam" ? (
        <View style={styles.field}>
          <Text style={styles.label}>Ders</Text>
          {subjects.length === 0 ? (
            <Text style={styles.emptyHint}>Bu sınav için ders listesi yüklenemedi.</Text>
          ) : (
            <View style={styles.chips}>
              {subjects.map(item => (
                <Chip
                  key={item.id}
                  label={item.name}
                  selected={item.id === effectiveSubjectId}
                  disabled={saving}
                  onPress={() => {
                    setSubjectId(item.id);
                    setTopicId(item.topics[0]?.id ?? null);
                  }}
                />
              ))}
            </View>
          )}
        </View>
      ) : null}

      {scope === "topic" ? (
        <View style={styles.field}>
          <Text style={styles.label}>Konu</Text>
          {availableTopics.length === 0 ? (
            <Text style={styles.emptyHint}>Bu derste kayıtlı konu bulunamadı.</Text>
          ) : (
            <View style={styles.chips}>
              {availableTopics.map(topic => (
                <Chip
                  key={topic.id}
                  label={topic.name}
                  selected={topic.id === effectiveTopicId}
                  disabled={saving}
                  onPress={() => setTopicId(topic.id)}
                />
              ))}
            </View>
          )}
        </View>
      ) : null}

      <NumberStepper
        label="Hedef"
        value={targetValue}
        onChange={next => {
          setTargetEdited(true);
          setTargetValue(next);
        }}
        unit={unit}
        step={step}
        min={minTarget}
        max={EXAM_GOAL_TARGET_BOUNDS.max}
        presets={presets}
        presetLabel={metric === "durationMinutes" ? value => formatExamGoalDuration(value) : undefined}
        format={
          metric === "durationMinutes"
            ? value => formatExamGoalDuration(value)
            : metric === "net"
              ? value => value.toLocaleString("tr-TR", { maximumFractionDigits: 2 })
              : undefined
        }
        hint={METRIC_HINTS[metric]}
      />

      {matchingExisting ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Bu seçim için mevcut hedefin ({formatExamGoalValue(matchingExisting.targetValue, metric)}) güncellenecek.
          </Text>
        </View>
      ) : null}

      {errorMessage ? <StatusMessage status={{ tone: "error", text: errorMessage }} /> : null}

      <Button
        label={initialGoal || matchingExisting ? "Hedefi Güncelle" : "Hedef Ekle"}
        loading={saving}
        disabled={!canSubmit}
        onPress={handleSubmit}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16, paddingBottom: 8 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  emptyHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  notice: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  noticeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
}));

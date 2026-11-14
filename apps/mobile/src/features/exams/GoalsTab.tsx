import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ExamGoalDto, ExamGoalPeriod } from "@personalhub/api-client";
import {
  EXAM_GOAL_METRIC_LABELS,
  EXAM_GOAL_PERIOD_LABELS,
  examGoalScopeLabel,
  formatExamGoalValue,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import type { GoalPreset } from "@/features/exams/GoalForm";
import { mobileTheme, themedStyles } from "@/theme";

type PeriodFilter = "all" | ExamGoalPeriod;

type GoalsTabProps = {
  goalsQuery: UseQueryResult<ExamGoalDto[]>;
  deletingGoalId?: string | null;
  onAddGoal: (preset?: GoalPreset) => void;
  onEditGoal: (goal: ExamGoalDto) => void;
  onDeleteGoal: (goal: ExamGoalDto) => void;
};

const FILTER_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "daily", label: EXAM_GOAL_PERIOD_LABELS.daily },
  { value: "weekly", label: EXAM_GOAL_PERIOD_LABELS.weekly },
  { value: "monthly", label: EXAM_GOAL_PERIOD_LABELS.monthly },
  { value: "overall", label: EXAM_GOAL_PERIOD_LABELS.overall },
];

const QUICK_STARTERS: { label: string; preset: GoalPreset }[] = [
  { label: "Günlük 60 soru", preset: { period: "daily", metric: "questions", scope: "exam" } },
  { label: "Günlük 90 dk çalışma", preset: { period: "daily", metric: "durationMinutes", scope: "exam" } },
  { label: "Genel net hedefi", preset: { period: "overall", metric: "net", scope: "exam" } },
];

export function GoalsTab({ goalsQuery, deletingGoalId, onAddGoal, onEditGoal, onDeleteGoal }: GoalsTabProps) {
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");

  return (
    <QueryState query={goalsQuery} loadingText="Hedefler yükleniyor…" errorFallback="Hedefler yüklenemedi.">
      {goals => (
        <GoalsContent
          goals={goals}
          deletingGoalId={deletingGoalId}
          periodFilter={periodFilter}
          onChangeFilter={setPeriodFilter}
          onAddGoal={onAddGoal}
          onEditGoal={onEditGoal}
          onDeleteGoal={onDeleteGoal}
        />
      )}
    </QueryState>
  );
}

type GoalsContentProps = {
  goals: ExamGoalDto[];
  deletingGoalId?: string | null;
  periodFilter: PeriodFilter;
  onChangeFilter: (next: PeriodFilter) => void;
  onAddGoal: (preset?: GoalPreset) => void;
  onEditGoal: (goal: ExamGoalDto) => void;
  onDeleteGoal: (goal: ExamGoalDto) => void;
};

function GoalsContent({
  goals,
  deletingGoalId,
  periodFilter,
  onChangeFilter,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
}: GoalsContentProps) {
  const filteredGoals = useMemo(
    () => (periodFilter === "all" ? goals : goals.filter(goal => goal.period === periodFilter)),
    [goals, periodFilter]
  );

  const completedCount = useMemo(() => goals.filter(goal => goal.isCompleted).length, [goals]);
  const averagePercent = useMemo(() => {
    if (goals.length === 0) return 0;
    const sum = goals.reduce((acc, goal) => acc + Math.min(goal.progressPercent, 100), 0);
    return Math.round(sum / goals.length);
  }, [goals]);

  if (goals.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          icon="flag-outline"
          title="Henüz hedefin yok"
          message="Günlük, haftalık veya aylık soru, süre ve net hedefleri koyup ilerlemeni tek yerden takip et."
          actionLabel="İlk Hedefi Ekle"
          onAction={() => onAddGoal()}
        />
        <View style={styles.starterBox}>
          <Text style={styles.starterTitle}>Hızlı başlangıç önerileri</Text>
          <View style={styles.starterChips}>
            {QUICK_STARTERS.map(item => (
              <Chip
                key={item.label}
                icon="add-circle-outline"
                label={item.label}
                onPress={() => onAddGoal(item.preset)}
              />
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatRow>
        <StatTile label="Aktif hedef" value={String(goals.length)} />
        <StatTile label="Tamamlanan" value={`${completedCount}/${goals.length}`} />
        <StatTile label="Ortalama" value={`%${averagePercent}`} />
      </StatRow>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTER_OPTIONS.map(option => {
          const count =
            option.value === "all" ? goals.length : goals.filter(goal => goal.period === option.value).length;
          return (
            <Chip
              key={option.value}
              label={`${option.label} (${count})`}
              selected={periodFilter === option.value}
              onPress={() => onChangeFilter(option.value)}
            />
          );
        })}
      </ScrollView>

      {filteredGoals.length === 0 ? (
        <EmptyState
          icon="funnel-outline"
          title="Bu dönemde hedef yok"
          message="Seçili dönem için henüz hedef eklemedin."
          actionLabel="Hedef Ekle"
          onAction={() => onAddGoal(periodFilter === "all" ? undefined : { period: periodFilter })}
        />
      ) : (
        <View style={styles.list}>
          {filteredGoals.map(goal => (
            <ExamGoalCard
              key={goal.id}
              goal={goal}
              deleting={deletingGoalId === goal.id}
              onEdit={onEditGoal}
              onDelete={onDeleteGoal}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function ExamGoalCard({
  goal,
  deleting,
  onEdit,
  onDelete,
}: {
  goal: ExamGoalDto;
  deleting: boolean;
  onEdit: (goal: ExamGoalDto) => void;
  onDelete: (goal: ExamGoalDto) => void;
}) {
  const scopeTitle = examGoalScopeLabel(goal);
  const periodLabel = EXAM_GOAL_PERIOD_LABELS[goal.period];
  const metricLabel = EXAM_GOAL_METRIC_LABELS[goal.metric];
  const percent = Math.round(goal.progressPercent);
  const remaining = Math.max(0, goal.targetValue - goal.currentValue);
  const barColor = goal.isCompleted ? mobileTheme.colors.success : mobileTheme.colors.primary;

  return (
    <Card>
      <View style={styles.cardHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${scopeTitle}, ${periodLabel} ${metricLabel} hedefini düzenle`}
          onPress={() => onEdit(goal)}
          style={({ pressed }) => [styles.cardMeta, pressed && styles.pressed]}
        >
          <Text numberOfLines={2} style={styles.cardTitle}>
            {scopeTitle}
          </Text>
          <View style={styles.badges}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{periodLabel}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{metricLabel}</Text>
            </View>
          </View>
        </Pressable>
        <View style={styles.actions}>
          <View style={[styles.percentPill, goal.isCompleted && styles.percentPillDone]}>
            <Text style={[styles.percentText, goal.isCompleted && styles.percentTextDone]}>%{percent}</Text>
          </View>
          <IconButton
            icon="trash-outline"
            label="Hedefi sil"
            variant="plain"
            disabled={deleting}
            onPress={() => onDelete(goal)}
          />
        </View>
      </View>

      <ProgressBar
        value={goal.progressPercent / 100}
        color={barColor}
        label={`${scopeTitle} ${periodLabel} ${metricLabel} ilerlemesi`}
      />

      <View style={styles.footer}>
        <Text style={styles.values}>
          {formatExamGoalValue(goal.currentValue, goal.metric)} / {formatExamGoalValue(goal.targetValue, goal.metric)}
        </Text>
        <Text style={[styles.status, goal.isCompleted && styles.statusDone]}>
          {goal.isCompleted ? "Hedef tamamlandı" : `Kalan: ${formatExamGoalValue(remaining, goal.metric)}`}
        </Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  emptyWrap: { gap: 16 },
  starterBox: { gap: 8 },
  starterTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  starterChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filters: { gap: 8, paddingVertical: 2 },
  list: { gap: 12 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardMeta: { flex: 1, minHeight: mobileTheme.touchTarget.min, justifyContent: "center", gap: 6 },
  pressed: { opacity: 0.7 },
  cardTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  actions: { flexDirection: "row", alignItems: "center", gap: 4 },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  percentPillDone: { backgroundColor: mobileTheme.colors.successSoft },
  percentText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  percentTextDone: { color: mobileTheme.colors.success },
  footer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  values: {
    flexShrink: 1,
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  status: {
    flexShrink: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  statusDone: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.success },
}));

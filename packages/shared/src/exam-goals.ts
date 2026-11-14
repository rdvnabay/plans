export const EXAM_GOAL_PERIODS = ["daily", "weekly", "monthly", "overall"] as const;
export const EXAM_GOAL_METRICS = ["questions", "durationMinutes", "net"] as const;
export const EXAM_GOAL_SCOPES = ["exam", "subject", "topic"] as const;

export type ExamGoalPeriodValue = (typeof EXAM_GOAL_PERIODS)[number];
export type ExamGoalMetricValue = (typeof EXAM_GOAL_METRICS)[number];
export type ExamGoalScopeValue = (typeof EXAM_GOAL_SCOPES)[number];

export const EXAM_GOAL_PERIOD_LABELS: Record<ExamGoalPeriodValue, string> = {
  daily: "Günlük",
  weekly: "Haftalık",
  monthly: "Aylık",
  overall: "Genel",
};

export const EXAM_GOAL_METRIC_LABELS: Record<ExamGoalMetricValue, string> = {
  questions: "Soru",
  durationMinutes: "Süre",
  net: "Net",
};

export const EXAM_GOAL_METRIC_UNITS: Record<ExamGoalMetricValue, string> = {
  questions: "soru",
  durationMinutes: "dk",
  net: "net",
};

export const EXAM_GOAL_SCOPE_LABELS: Record<ExamGoalScopeValue, string> = {
  exam: "Genel Sınav",
  subject: "Ders",
  topic: "Konu",
};

export const EXAM_GOAL_TARGET_BOUNDS = {
  minInteger: 1,
  minNet: 0.25,
  max: 100_000,
} as const;

export function examGoalPeriodsForMetric(metric: ExamGoalMetricValue): readonly ExamGoalPeriodValue[] {
  return metric === "net" ? EXAM_GOAL_PERIODS : ["daily", "weekly", "monthly"];
}

export function formatExamGoalDuration(minutes: number): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  if (safe < 60) {
    return `${safe} dk`;
  }
  const hours = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${hours} sa` : `${hours} sa ${rem} dk`;
}

export function formatExamGoalValue(value: number, metric: ExamGoalMetricValue): string {
  const finite = Number.isFinite(value) ? value : 0;
  if (metric === "durationMinutes") {
    return formatExamGoalDuration(finite);
  }
  if (metric === "questions") {
    return `${Math.max(0, Math.round(finite)).toLocaleString("tr-TR")} soru`;
  }
  const rounded = Math.round(finite * 100) / 100;
  const text = rounded.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
  return `${text} net`;
}

export function examGoalScopeLabel(goal: {
  scope: ExamGoalScopeValue;
  subjectName: string | null;
  topicName: string | null;
}): string {
  if (goal.scope === "exam") {
    return EXAM_GOAL_SCOPE_LABELS.exam;
  }
  if (goal.scope === "subject") {
    return goal.subjectName ?? EXAM_GOAL_SCOPE_LABELS.subject;
  }
  if (goal.subjectName && goal.topicName) {
    return `${goal.subjectName} · ${goal.topicName}`;
  }
  return goal.topicName ?? goal.subjectName ?? EXAM_GOAL_SCOPE_LABELS.topic;
}

const DEFAULT_TARGETS: Record<ExamGoalMetricValue, Record<ExamGoalPeriodValue, number>> = {
  questions: { daily: 60, weekly: 350, monthly: 1500, overall: 1500 },
  durationMinutes: { daily: 90, weekly: 600, monthly: 2400, overall: 2400 },
  net: { daily: 10, weekly: 30, monthly: 60, overall: 85 },
};

const GOAL_PRESETS: Record<ExamGoalMetricValue, Record<ExamGoalPeriodValue, readonly number[]>> = {
  questions: {
    daily: [30, 50, 80, 120],
    weekly: [200, 350, 500, 750],
    monthly: [1000, 1500, 2000, 3000],
    overall: [1000, 1500, 2000, 3000],
  },
  durationMinutes: {
    daily: [45, 90, 120, 180],
    weekly: [300, 600, 900, 1200],
    monthly: [1200, 2400, 3600, 4800],
    overall: [1200, 2400, 3600, 4800],
  },
  net: {
    daily: [5, 10, 15, 25],
    weekly: [15, 30, 45, 60],
    monthly: [40, 60, 75, 90],
    overall: [50, 70, 85, 100],
  },
};

export function examGoalDefaultTarget(metric: ExamGoalMetricValue, period: ExamGoalPeriodValue): number {
  return DEFAULT_TARGETS[metric][period];
}

export function examGoalPresets(metric: ExamGoalMetricValue, period: ExamGoalPeriodValue): readonly number[] {
  return GOAL_PRESETS[metric][period];
}

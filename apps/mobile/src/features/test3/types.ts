export type TytSubTab = "today" | "plan" | "mocks" | "analysis";

export type TytSectionKey = "tyt_turkce" | "tyt_sosyal" | "tyt_mat" | "tyt_fen";

export type TytErrorCause = "knowledge_gap" | "carelessness" | "time_pressure";

export type SpacedIntervalDays = 1 | 3 | 7 | 30 | 90;

export type StatsPeriod = "7d" | "30d" | "all";

export type ChartMode = "trend" | "subjects";

export type TytPlanDayKey = "pzt" | "sal" | "car" | "per" | "cum" | "cmt" | "paz";

export type TytToneKey = "primary" | "accent" | "success" | "warning";

export type TytSubjectMeta = {
  key: TytSectionKey;
  label: string;
  shortLabel: string;
  questionCount: number;
  tone: TytToneKey;
  topics: readonly string[];
};

export type TytSectionInput = {
  correct: number;
  incorrect: number;
};

export type TytSectionResult = {
  section: TytSectionKey;
  correct: number;
  incorrect: number;
  empty: number;
  net: number;
};

export type TytFlaggedTopic = {
  section: TytSectionKey;
  topic: string;
  cause: TytErrorCause;
};

export type TytMockEntry = {
  id: string;
  title: string;
  dateKey: string;
  durationMinutes: number;
  sections: readonly TytSectionResult[];
  totalNet: number;
  dominantCause: TytErrorCause;
  flaggedTopics: readonly TytFlaggedTopic[];
};

export type TytPlanItem = {
  id: string;
  day: TytPlanDayKey;
  /** Clock slot such as "19:00", or null for flexible "Gün içinde" tasks. */
  timeSlot: string | null;
  section: TytSectionKey;
  topic: string;
  targetMinutes: number;
  targetQuestions: number;
  done: boolean;
  recurring: boolean;
  source: "manual" | "mock_loop" | "spaced_review";
};

export type TytReviewTopic = {
  id: string;
  section: TytSectionKey;
  topic: string;
  cause: TytErrorCause;
  intervalDays: SpacedIntervalDays;
  dueLabel: string;
  isDueToday: boolean;
  wrongNote: string;
  addedToPlan: boolean;
};

export type TytStudyLog = {
  id: string;
  dateKey: string;
  section: TytSectionKey;
  topic: string;
  minutes: number;
  correct: number;
  incorrect: number;
  cause: TytErrorCause | null;
};

export type TytGoalConfig = {
  targetNet: number;
  targetRank: string;
  targetProgram: string;
  weeklyDayGoal: number;
  completedDaysThisWeek: readonly TytPlanDayKey[];
  examDateKey: string;
};

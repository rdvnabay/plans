import type { DayActivityModule } from "@personalhub/shared";

export type SummaryScenarioId = "live" | "productive-exam" | "balanced-growth" | "recovery";

export type ScenarioOption = {
  id: SummaryScenarioId;
  label: string;
  subtitle: string;
};

export type SleepStatusTone = "optimal" | "steady" | "attention";

export type SleepSummary = {
  plannedBedtime: string;
  plannedWake: string;
  actualBedtime: string;
  actualWake: string;
  sleepMinutes: number;
  targetSleepMinutes: number;
  awakeMinutes: number;
  adherencePercent: number;
  wakeDeltaMinutes: number;
  statusLabel: string;
  statusTone: SleepStatusTone;
  insight: string;
};

export type MacroBucketKey = "sleep" | "focus" | "routine" | "free";

export type MacroTimeBucket = {
  key: MacroBucketKey;
  label: string;
  minutes: number;
  percent: number;
  description: string;
};

export type ModuleTimeAllocation = {
  module: DayActivityModule;
  plannedMinutes: number;
  actualMinutes: number;
  sharePercent: number;
  sessionCount: number;
  highlightMetric: string;
};

export type SummaryPlanStatus = "completed" | "partial" | "pending";

export type SummaryPlanItem = {
  id: string;
  title: string;
  timeRange: string;
  module: DayActivityModule;
  plannedMinutes: number;
  actualMinutes: number;
  status: SummaryPlanStatus;
};

export type DailySummaryViewModel = {
  dateKey: string;
  scenarioId: SummaryScenarioId;
  isLiveEmpty: boolean;
  dayClosed: boolean;
  headline: string;
  subheadline: string;
  rhythmScore: number;
  sleep: SleepSummary;
  macroBuckets: MacroTimeBucket[];
  totalFocusMinutes: number;
  plannedTotalMinutes: number;
  calibrationNote: string;
  byModule: ModuleTimeAllocation[];
  plans: SummaryPlanItem[];
  completedPlansCount: number;
  extraActivitiesCount: number;
  mood?: number;
  reflectionTags: string[];
  note: string;
};

import type { DayActivityModule } from "@personalhub/shared";

export type SleepSummary = {
  plannedBedtime: string;
  plannedWake: string;
  actualBedtime: string;
  actualWake: string;
  sleepMinutes: number;
  targetSleepMinutes: number;
  awakeMinutes: number;
  statusLabel: string;
  insight: string;
};

export type ModuleHighlight = {
  module: DayActivityModule;
  actualMinutes: number;
  sessionCount: number;
  highlightMetric: string;
  sharePercent: number;
};

export type SummaryPlanItem = {
  id: string;
  title: string;
  timeRange: string;
  module: DayActivityModule;
  plannedMinutes: number;
  actualMinutes: number;
  status: "completed" | "partial" | "pending";
};

export type DailySummaryViewModel = {
  dateKey: string;
  isLiveEmpty: boolean;
  dayClosed: boolean;
  greetingTitle: string;
  storySummary: string;
  topModuleTitle?: string;
  totalFocusMinutes: number;
  plannedTotalMinutes: number;
  completedPlansCount: number;
  totalPlansCount: number;
  extraActivitiesCount: number;
  highlights: ModuleHighlight[];
  sleep: SleepSummary;
  unfinishedPlans: SummaryPlanItem[];
  allPlans: SummaryPlanItem[];
  mood?: number;
  note: string;
};

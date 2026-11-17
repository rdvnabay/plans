import type { Ionicons } from "@expo/vector-icons";

export type AgendaPrototypeId = "horizon" | "chronos" | "bento" | "swimlanes" | "ledger";

export type AgendaLabCategory = "all" | "bill" | "exam" | "homework" | "calendar";

export type AgendaLabUrgency = "critical" | "warning" | "normal";

export type AgendaLabEvent = {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<AgendaLabCategory, "all">;
  categoryLabel: string;
  areaTitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  year: number;
  month: number; // 0..11
  day: number; // 1..31
  weekdayShort: string;
  dateLabel: string;
  timeLabel: string;
  dueTimestamp: number;
  daysRemaining: number;
  remainingLabel: string;
  urgency: AgendaLabUrgency;
  weekOfMonth: 1 | 2 | 3 | 4;
  amount?: number;
  isCompleted: boolean;
};

export type AgendaPrototypeSpec = {
  id: AgendaPrototypeId;
  label: string;
  badge: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  philosophy: string;
  conceptSummary: string;
  benchmarkRef: string;
  uxHighlight: string;
  cognitiveLoad: string;
  interactionSpeed: string;
};

export type AgendaPrototypeProps = {
  events: AgendaLabEvent[];
  selectedYear: number;
  selectedMonth: number;
  periodMode: "month" | "year";
  onChangePeriodMode: (mode: "month" | "year") => void;
  onSelectMonth: (monthIndex: number) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToCurrentMonth: () => void;
  onToggleComplete: (id: string) => void;
};

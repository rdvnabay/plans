import type { Ionicons } from "@expo/vector-icons";

export type UpcomingEventType = "bill" | "exam" | "homework" | "calendar" | "general";

export type UpcomingEventCategory = "all" | "bill" | "homework" | "exam" | "calendar";

export type EventUrgency = "critical" | "warning" | "normal";

export type UpcomingEventItem = {
  id: string;
  module: "budget" | "courses" | "exams" | "calendar" | "general";
  type: UpcomingEventType;
  title: string;
  subtitle?: string;
  categoryLabel: string;
  dateLabel: string; // örn: "14 Kasım"
  timeLabel?: string; // opsiyonel saat, örn: "18:42"
  dayNumber?: number; // örn: 14
  shortMonthLabel?: string; // örn: "KAS"
  weekdayShort?: string; // örn: "Cum"
  dueTimestamp: number; // sıralama için timestamp
  remainingText: string; // örn: "18 dk kaldı", "2 gün kaldı"
  urgency: EventUrgency;
  icon: keyof typeof Ionicons.glyphMap;
  amount?: number; // faturalar vb. için
  isCompleted?: boolean;
  isCustom?: boolean;
};

export type AgendaAreaKey = "academy" | "budget" | "calendar" | "general";

export type AgendaAreaConfig = {
  key: AgendaAreaKey;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export type AgendaPeriodMode = "month" | "year";

export type YearlyMonthSummary = {
  monthIndex: number;
  monthName: string;
  shortName: string;
  totalCount: number;
  pendingCount: number;
  completedCount: number;
  isCurrentMonth: boolean;
  isSelectedMonth: boolean;
};

export type AgendaCalendarCell = {
  key: string;
  day: number | null;
  isToday: boolean;
  items: UpcomingEventItem[];
};

export type AgendaWeekDayCell = {
  dateKey: string;
  weekdayLabel: string;
  dayNumber: number;
  monthIndex: number;
  year: number;
  isToday: boolean;
  isSelected: boolean;
  items: UpcomingEventItem[];
};

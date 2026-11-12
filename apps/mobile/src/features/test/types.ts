import type { Ionicons } from "@expo/vector-icons";

export type UpcomingEventType = "prayer" | "bill" | "exam" | "homework" | "calendar" | "general";

export type UpcomingEventCategory = "all" | "prayer" | "bill" | "homework" | "exam" | "calendar";

export type EventUrgency = "critical" | "warning" | "normal";

export type UpcomingEventItem = {
  id: string;
  module: "islam" | "budget" | "courses" | "exams" | "calendar" | "general";
  type: UpcomingEventType;
  title: string;
  subtitle?: string;
  categoryLabel: string;
  dateLabel: string; // örn: "Bugün 18:42", "14 Kasım Cuma"
  timeLabel?: string; // örn: "18:42"
  dueTimestamp: number; // sıralama için timestamp
  remainingText: string; // örn: "18 dk kaldı", "2 gün kaldı"
  urgency: EventUrgency;
  icon: keyof typeof Ionicons.glyphMap;
  amount?: number; // faturalar vb. için
  isCompleted?: boolean;
  isCustom?: boolean; // laboratuvarda test amaçlı eklenenler
};

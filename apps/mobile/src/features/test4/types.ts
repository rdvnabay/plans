import type { Ionicons } from "@expo/vector-icons";

export type PrototypeId = "dial" | "bento" | "story" | "metro" | "glance";

export type ActivityCategory = "sports" | "book" | "study" | "code" | "routine" | "prayer" | "break";

export type FlowActivity = {
  id: string;
  title: string;
  category: ActivityCategory;
  categoryLabel: string;
  startTime: string; // "07:00"
  endTime: string; // "07:45"
  startMinutes: number; // 420
  endMinutes: number; // 465
  durationMinutes: number; // 45
  targetMetric?: string; // "5.2 km", "22 sayfa", "40 Soru"
  notes?: string;
  isCompleted: boolean;
  isCurrent?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
};

export type PrototypeSpec = {
  id: PrototypeId;
  label: string;
  badge: string;
  title: string;
  conceptSummary: string;
  uxHighlight: string;
  icon: keyof typeof Ionicons.glyphMap;
};

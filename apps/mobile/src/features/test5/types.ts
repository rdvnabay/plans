import type { Ionicons } from "@expo/vector-icons";

export type Prototype5Id = "breadcrumb" | "two_tier" | "embedded" | "adaptive" | "thumb_bar";

export type PlanAreaKey = "general" | "exams" | "library" | "courses" | "sports" | "language" | "islam";

export type SubItemOption = {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
};

export type PlanAreaMeta = {
  key: PlanAreaKey;
  label: string;
  shortLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  quickStat: string;
  defaultUnit?: string;
  defaultAmount?: number;
  subItems: readonly SubItemOption[];
};

export type SelectedPlanAreaState = {
  areaKey: PlanAreaKey;
  subItemId?: string;
  customTitle?: string;
};

export type RecentFocusShortcut = {
  id: string;
  areaKey: PlanAreaKey;
  subItemId: string;
  label: string;
  subLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export type Prototype5Spec = {
  id: Prototype5Id;
  label: string;
  badge: string;
  title: string;
  conceptSummary: string;
  uxAnalysis: string;
  philosophy: string;
  cognitiveLoad: "Minimal" | "Düşük" | "Dengeli";
  interactionSpeed: "1 Dokunuş (~0.4s)" | "2 Dokunuş (~0.8s)" | "Akıcı (~1.0s)";
  benchmarkRef: string;
  icon: keyof typeof Ionicons.glyphMap;
};

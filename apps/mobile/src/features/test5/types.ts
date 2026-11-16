import type { Ionicons } from "@expo/vector-icons";

export type Prototype5Id = "bento" | "dial" | "intent" | "accordion" | "hud";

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

export type Prototype5Spec = {
  id: Prototype5Id;
  label: string;
  badge: string;
  title: string;
  conceptSummary: string;
  uxHighlight: string;
  philosophy: string;
  cognitiveLoad: "Düşük" | "Orta" | "Dengeli" | "Minimal";
  speedRating: "⭐⭐⭐⭐⭐" | "⭐⭐⭐⭐" | "⭐⭐⭐";
  bestFor: string;
  icon: keyof typeof Ionicons.glyphMap;
};

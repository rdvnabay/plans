import type { Ionicons } from "@expo/vector-icons";
import type { NativeModuleColorKey } from "@personalhub/ui-tokens/native";

export type AreaPrototypeId =
  | "bento"
  | "dock"
  | "spotlight"
  | "widget"
  | "radar"
  | "stories"
  | "rail"
  | "skill_tree"
  | "peek_drawer"
  | "timeline_matrix";

export type AreaModuleKey = NativeModuleColorKey;

export type AreaLiveCardData = {
  key: AreaModuleKey;
  title: string;
  shortLabel: string;
  category: "study" | "health" | "spirit" | "finance" | "growth";
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  statValue: string;
  statLabel: string;
  progressPercent: number; // 0 - 100
  streakDays: number;
  quickActionLabel: string;
  timeSlot: "morning" | "afternoon" | "evening";
  level: number;
  xp: number;
  nextLevelXp: number;
  lastActivity: string;
  route: string;
};

export type AreaPrototypeSpec = {
  id: AreaPrototypeId;
  label: string;
  badge: string;
  title: string;
  conceptSummary: string;
  expertRationale: string;
  uxAdvantage: string;
  accessParadigm:
    | "Sayfa İçi Grid"
    | "Yüzen Dock"
    | "Spotlight Arama"
    | "Widget Stack"
    | "Yaşam Çemberi"
    | "Story Halkaları"
    | "Split Rail"
    | "Oyunlaştırılmış Ağaç"
    | "Peek Çekmecesi"
    | "Zaman Matrisi";
  bestFor: string;
  benchmarkRef: string;
  icon: keyof typeof Ionicons.glyphMap;
};

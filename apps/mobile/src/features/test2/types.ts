import type { Ionicons } from "@expo/vector-icons";
import { mobileTheme } from "@/theme";

export type IconName = keyof typeof Ionicons.glyphMap;

export type SportsPrototypeId = "compass" | "matrix" | "bento" | "towers" | "studio";

export type BranchTone = "primary" | "accent" | "success" | "warning" | "danger";

export type SportBranchSpec = {
  name: string;
  icon: IconName;
  category: string;
  hasDistance: boolean;
  defaultSessionMinutes: number;
  defaultWeeklyGoalMinutes: number;
  defaultWeeklyDistanceKm: number | null;
  tone: BranchTone;
};

export type BranchProgramGoal = {
  branch: string;
  selected: boolean;
  weekdays: number[];
  sessionMinutes: number;
  weeklyGoalMinutes: number;
  weeklyDistanceGoalKm: number | null;
  completedWeekdays: number[];
  completedMinutes: number;
  completedDistanceKm: number;
};

export type SportsPrototypeSpec = {
  id: SportsPrototypeId;
  shortLabel: string;
  title: string;
  userQuestion: string;
  uxPrinciple: string;
};

export type SharedSportsPrototypeProps = {
  activeBranches: readonly BranchProgramGoal[];
  allBranches: readonly BranchProgramGoal[];
  selectedDayIndex: number;
  onSelectDay: (dayIndex: number) => void;
  onOpenBranchSelector: () => void;
  onOpenPlanGoalModal: (branchName: string) => void;
  onToggleTodaySession: (branchName: string, dayIndex?: number) => void;
  onQuickToggleWeekday: (branchName: string, dayIndex: number) => void;
};

export const WEEKDAY_SHORT_LABELS: readonly string[] = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
export const WEEKDAY_FULL_LABELS: readonly string[] = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];

/** Sistemde tanımlı 10 spor dalı (`features/sports/branches.ts` ile birebir uyumlu). */
export const SYSTEM_SPORT_BRANCHES: readonly [SportBranchSpec, ...SportBranchSpec[]] = [
  {
    name: "Yürüyüş",
    icon: "walk-outline",
    category: "Kardiyo · Açık Hava",
    hasDistance: true,
    defaultSessionMinutes: 30,
    defaultWeeklyGoalMinutes: 120,
    defaultWeeklyDistanceKm: 12,
    tone: "success",
  },
  {
    name: "Koşu",
    icon: "speedometer-outline",
    category: "Kardiyo · Tempo",
    hasDistance: true,
    defaultSessionMinutes: 35,
    defaultWeeklyGoalMinutes: 105,
    defaultWeeklyDistanceKm: 15,
    tone: "primary",
  },
  {
    name: "Fitness / Ağırlık",
    icon: "barbell-outline",
    category: "Kuvvet · Salon",
    hasDistance: false,
    defaultSessionMinutes: 45,
    defaultWeeklyGoalMinutes: 135,
    defaultWeeklyDistanceKm: null,
    tone: "accent",
  },
  {
    name: "Bisiklet",
    icon: "bicycle-outline",
    category: "Dayanıklılık · Yol",
    hasDistance: true,
    defaultSessionMinutes: 45,
    defaultWeeklyGoalMinutes: 90,
    defaultWeeklyDistanceKm: 30,
    tone: "warning",
  },
  {
    name: "Yüzme",
    icon: "water-outline",
    category: "Tam Vücut · Havuz",
    hasDistance: true,
    defaultSessionMinutes: 40,
    defaultWeeklyGoalMinutes: 80,
    defaultWeeklyDistanceKm: 3,
    tone: "primary",
  },
  {
    name: "İp Atlama",
    icon: "pulse-outline",
    category: "Kondisyon · HIIT",
    hasDistance: false,
    defaultSessionMinutes: 20,
    defaultWeeklyGoalMinutes: 60,
    defaultWeeklyDistanceKm: null,
    tone: "danger",
  },
  {
    name: "Yoga / Esneme",
    icon: "body-outline",
    category: "Esneklik · Mobilite",
    hasDistance: false,
    defaultSessionMinutes: 25,
    defaultWeeklyGoalMinutes: 75,
    defaultWeeklyDistanceKm: null,
    tone: "accent",
  },
  {
    name: "Dövüş Sanatları",
    icon: "hand-left-outline",
    category: "Çeviklik · Teknik",
    hasDistance: false,
    defaultSessionMinutes: 50,
    defaultWeeklyGoalMinutes: 100,
    defaultWeeklyDistanceKm: null,
    tone: "danger",
  },
  {
    name: "Basketbol",
    icon: "basketball-outline",
    category: "Takım · Salon",
    hasDistance: false,
    defaultSessionMinutes: 60,
    defaultWeeklyGoalMinutes: 120,
    defaultWeeklyDistanceKm: null,
    tone: "warning",
  },
  {
    name: "Futbol",
    icon: "football-outline",
    category: "Takım · Saha",
    hasDistance: false,
    defaultSessionMinutes: 60,
    defaultWeeklyGoalMinutes: 60,
    defaultWeeklyDistanceKm: null,
    tone: "success",
  },
];

export const SPORTS_PROTOTYPE_SPECS: readonly [SportsPrototypeSpec, ...SportsPrototypeSpec[]] = [
  {
    id: "compass",
    shortLabel: "1 · Koç Pusulası",
    title: "Koç Pusulası (Günlük Odak & Branş Hedefleri)",
    userQuestion: "Bugün hangi spor dalında antrenmanım var ve seçtiğim dallarda hedefimin neresindeyim?",
    uxPrinciple:
      "Üstte bugünün planlı antrenmanını tek dokunuşla tamamlama kartı, ortada ilgilenilen spor dalları çubuğu, altta branş bazlı program ve hedef kartları sunar.",
  },
  {
    id: "matrix",
    shortLabel: "2 · Program Matrisi",
    title: "Haftalık Program Matrisi (Pzt–Paz Ritim & Hedef)",
    userQuestion: "Haftanın hangi günü hangi sporu yapacağım ve günlük/haftalık programımı nasıl dengelerim?",
    uxPrinciple:
      "Pazartesi–Pazar gün şeridinde seçili günün spor planlarını gösterir; altta ilgilenilen her dalın haftalık gün dağılımını ve hedefini yönetir.",
  },
  {
    id: "bento",
    shortLabel: "3 · Bento Spor Panosu",
    title: "Bento Spor Panosu (Kuşbakışı Hedef & Branş Izgarası)",
    userQuestion: "Kaydırma yapmadan tüm haftalık hedefimi ve seçtiğim spor dallarını tek ekranda nasıl görürüm?",
    uxPrinciple:
      "Üstte 2 sütunlu toplam süre/gün/mesafe Bento kutuları, altta seçili spor dallarını 2 sütunlu kompakt hedef ve program kartları halinde dizer.",
  },
  {
    id: "towers",
    shortLabel: "4 · Adım Kuleleri",
    title: "Adım Kuleleri (1-Dallarım · 2-Bugün · 3-Hedefler)",
    userQuestion: "Spor dallarımı seçip, bugünkü antrenmanımı yapıp haftalık hedeflerimi sırayla nasıl yönetirim?",
    uxPrinciple:
      "Ekranı 1-İlgilendiğim Spor Dalları, 2-Bugünün Planlı Antrenmanları ve 3-Haftalık Program & Hedefler olarak 3 net adıma böler.",
  },
  {
    id: "studio",
    shortLabel: "5 · Branş Stüdyosu",
    title: "Branş Stüdyosu (Kart Üstü Gün Seçimi & Hedef Koyma)",
    userQuestion: "Her spor dalının haftalık günlerini ve hedeflerini kartın içinden ayrılmadan nasıl düzenlerim?",
    uxPrinciple:
      "Seçili her spor dalı için etkileşimli Pzt–Paz gün düğmelerini ve hedef göstergesini doğrudan kart üzerinde sunar.",
  },
];

export function buildInitialBranchConfigs(): BranchProgramGoal[] {
  return SYSTEM_SPORT_BRANCHES.map(spec => {
    if (spec.name === "Koşu") {
      return {
        branch: spec.name,
        selected: true,
        weekdays: [0, 2, 4],
        sessionMinutes: 35,
        weeklyGoalMinutes: 105,
        weeklyDistanceGoalKm: 15,
        completedWeekdays: [0, 2],
        completedMinutes: 70,
        completedDistanceKm: 10,
      };
    }
    if (spec.name === "Fitness / Ağırlık") {
      return {
        branch: spec.name,
        selected: true,
        weekdays: [1, 3, 5],
        sessionMinutes: 45,
        weeklyGoalMinutes: 135,
        weeklyDistanceGoalKm: null,
        completedWeekdays: [1],
        completedMinutes: 45,
        completedDistanceKm: 0,
      };
    }
    if (spec.name === "Yürüyüş") {
      return {
        branch: spec.name,
        selected: true,
        weekdays: [0, 1, 2, 3, 4],
        sessionMinutes: 30,
        weeklyGoalMinutes: 150,
        weeklyDistanceGoalKm: 12,
        completedWeekdays: [0, 1, 2],
        completedMinutes: 90,
        completedDistanceKm: 7.5,
      };
    }
    return {
      branch: spec.name,
      selected: false,
      weekdays: [1, 4],
      sessionMinutes: spec.defaultSessionMinutes,
      weeklyGoalMinutes: spec.defaultWeeklyGoalMinutes,
      weeklyDistanceGoalKm: spec.defaultWeeklyDistanceKm,
      completedWeekdays: [],
      completedMinutes: 0,
      completedDistanceKm: 0,
    };
  });
}

export function getBranchSpec(branchName: string): SportBranchSpec {
  return SYSTEM_SPORT_BRANCHES.find(item => item.name === branchName) ?? SYSTEM_SPORT_BRANCHES[0];
}

export function describeWeekdaysShort(weekdays: readonly number[]): string {
  const sorted = [...new Set(weekdays)].sort((a, b) => a - b);
  if (sorted.length === 0) return "Gün seçilmedi";
  if (sorted.length === 7) return "Her gün";
  if (sorted.join(",") === "0,1,2,3,4") return "Hafta içi";
  if (sorted.join(",") === "5,6") return "Hafta sonu";
  return sorted.map(index => WEEKDAY_SHORT_LABELS[index] ?? "").join(" · ");
}

export function resolveBranchToneColor(tone: BranchTone): string {
  switch (tone) {
    case "accent":
      return mobileTheme.colors.accentText;
    case "success":
      return mobileTheme.colors.success;
    case "warning":
      return mobileTheme.colors.warning;
    case "danger":
      return mobileTheme.colors.danger;
    default:
      return mobileTheme.colors.primary;
  }
}

export function calculatePortfolioTotals(branches: readonly BranchProgramGoal[]): {
  totalGoalMinutes: number;
  totalCompletedMinutes: number;
  totalPlannedSessions: number;
  totalCompletedSessions: number;
  totalDistanceGoalKm: number;
  totalCompletedDistanceKm: number;
  overallProgressRatio: number;
} {
  let totalGoalMinutes = 0;
  let totalCompletedMinutes = 0;
  let totalPlannedSessions = 0;
  let totalCompletedSessions = 0;
  let totalDistanceGoalKm = 0;
  let totalCompletedDistanceKm = 0;

  for (const item of branches) {
    if (!item.selected) continue;
    totalGoalMinutes += item.weeklyGoalMinutes;
    totalCompletedMinutes += item.completedMinutes;
    totalPlannedSessions += item.weekdays.length;
    totalCompletedSessions += item.completedWeekdays.length;
    if (item.weeklyDistanceGoalKm) {
      totalDistanceGoalKm += item.weeklyDistanceGoalKm;
      totalCompletedDistanceKm += item.completedDistanceKm;
    }
  }

  const overallProgressRatio = totalGoalMinutes > 0 ? Math.min(1, totalCompletedMinutes / totalGoalMinutes) : 0;

  return {
    totalGoalMinutes,
    totalCompletedMinutes,
    totalPlannedSessions,
    totalCompletedSessions,
    totalDistanceGoalKm,
    totalCompletedDistanceKm: Math.round(totalCompletedDistanceKm * 10) / 10,
    overallProgressRatio,
  };
}

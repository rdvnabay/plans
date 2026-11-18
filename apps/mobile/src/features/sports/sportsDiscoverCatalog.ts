import type { Ionicons } from "@expo/vector-icons";
import {
  ALL_WEEKDAYS,
  WEEKDAYS_WORKDAYS,
  addDaysToKey,
  getWeekday,
  matchesQuery,
  normalizeWeekdays,
  type PlanBlock,
  type RecurringPlan,
  type Weekday,
} from "@personalhub/shared";
import { nativeThemes } from "@personalhub/ui-tokens/native";
import { mobileTheme } from "@/theme";

export type SportsGoalId = "Koşu" | "Kuvvet" | "Esneklik" | "Kardiyo";

export type SportsProgramLevel = "Başlangıç" | "Orta" | "İleri";

export type SportsLevelFilter = "Tümü" | SportsProgramLevel;

export type SportsBadgeTone = "free" | "neutral";

export type SportsCoverTone = "running" | "strength" | "flexibility" | "cardio";

export type SportsGoalItem = {
  id: SportsGoalId;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export type SportsDiscoverProgram = {
  id: string;
  title: string;
  goal: SportsGoalId;
  level: SportsProgramLevel;
  levelMetaLabel: string;
  durationLabel: string;
  durationDays: number;
  frequencyLabel: string;
  daysPerWeek: number;
  sessionDurationMinutes: number;
  badgeLabel: string;
  badgeTone: SportsBadgeTone;
  coverTone: SportsCoverTone;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  searchKeywords: string;
  highlights: readonly string[];
  planDraft: Omit<PlanBlock, "id">;
};

export const SPORTS_LEVEL_OPTIONS: readonly { value: SportsLevelFilter; label: string }[] = [
  { value: "Tümü", label: "Tümü" },
  { value: "Başlangıç", label: "Başlangıç" },
  { value: "Orta", label: "Orta seviye" },
  { value: "İleri", label: "İleri" },
];

export const SPORTS_GOAL_ITEMS: readonly SportsGoalItem[] = [
  {
    id: "Koşu",
    title: "Koşu",
    description: "Dayanıklılık ve tempo",
    icon: "footsteps-outline",
  },
  {
    id: "Kuvvet",
    title: "Kuvvet",
    description: "Güç ve kas gelişimi",
    icon: "barbell-outline",
  },
  {
    id: "Esneklik",
    title: "Esneklik",
    description: "Mobilite ve hareket",
    icon: "body-outline",
  },
  {
    id: "Kardiyo",
    title: "Kardiyo",
    description: "Genel kondisyon",
    icon: "heart-outline",
  },
];

const DEFAULT_HIGHLIGHTS: readonly string[] = [
  "Seviyene uygun kademeli antrenman akışı.",
  "Haftalık tekrarlayan planına tek dokunuşla eklenir.",
  "Bugün ve Akış ekranlarından günlük ilerlemeni takip edebilirsin.",
];

export const SPORTS_DISCOVER_PROGRAMS: readonly SportsDiscoverProgram[] = [
  {
    id: "sports-program-running-start",
    title: "Koşuya başlangıç",
    goal: "Koşu",
    level: "Başlangıç",
    levelMetaLabel: "Başlangıç seviyesi",
    durationLabel: "4 hafta",
    durationDays: 28,
    frequencyLabel: "Haftada 3 gün",
    daysPerWeek: 3,
    sessionDurationMinutes: 25,
    badgeLabel: "Ücretsiz program",
    badgeTone: "free",
    coverTone: "running",
    icon: "footsteps-outline",
    description: "Adım adım koşu rutinine geç, nefes kontrolünü ve dayanıklılığını kendi ritminde geliştir.",
    searchKeywords: "koşuya başlangıç koşu dayanıklılık tempo yürüyüş ücretsiz",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Koşuya başlangıç",
      category: "Spor",
      link: { module: "sports", refId: "Koşu", label: "Koşu" },
    },
  },
  {
    id: "sports-program-home-20",
    title: "Evde 20 dakika",
    goal: "Kuvvet",
    level: "Başlangıç",
    levelMetaLabel: "Başlangıç seviyesi",
    durationLabel: "14 gün",
    durationDays: 14,
    frequencyLabel: "Haftada 5 gün",
    daysPerWeek: 5,
    sessionDurationMinutes: 20,
    badgeLabel: "Popüler",
    badgeTone: "neutral",
    coverTone: "strength",
    icon: "barbell-outline",
    description: "Ev ortamında kısa ve etkili kuvvet egzersizleriyle temel kas gücünü ve enerjini artır.",
    searchKeywords: "evde 20 dakika kuvvet güç kas fitness ağırlık popüler",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Evde 20 dakika",
      category: "Spor",
      link: { module: "sports", refId: "Fitness / Ağırlık", label: "Fitness / Ağırlık" },
    },
  },
  {
    id: "sports-program-daily-mobility",
    title: "Günlük mobilite ve esneme",
    goal: "Esneklik",
    level: "Başlangıç",
    levelMetaLabel: "Başlangıç seviyesi",
    durationLabel: "21 gün",
    durationDays: 21,
    frequencyLabel: "Haftada 4 gün",
    daysPerWeek: 4,
    sessionDurationMinutes: 15,
    badgeLabel: "Ücretsiz program",
    badgeTone: "free",
    coverTone: "flexibility",
    icon: "body-outline",
    description: "Eklem hareketliliğini artır, kas gerginliğini azalt ve güne daha esnek bir bedenle devam et.",
    searchKeywords: "günlük mobilite esneme esneklik yoga hareket",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Günlük mobilite ve esneme",
      category: "Spor",
      link: { module: "sports", refId: "Yoga / Esneme", label: "Yoga / Esneme" },
    },
  },
  {
    id: "sports-program-cardio-flow",
    title: "Tempolu kardiyo serisi",
    goal: "Kardiyo",
    level: "Orta",
    levelMetaLabel: "Orta seviye",
    durationLabel: "4 hafta",
    durationDays: 28,
    frequencyLabel: "Haftada 3 gün",
    daysPerWeek: 3,
    sessionDurationMinutes: 30,
    badgeLabel: "Popüler",
    badgeTone: "neutral",
    coverTone: "cardio",
    icon: "heart-outline",
    description: "Dengeli tempo aralıklarıyla kalp-damar kondisyonunu ve günlük dayanıklılığını yükselt.",
    searchKeywords: "tempolu kardiyo serisi kondisyon ip atlama orta seviye",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Tempolu kardiyo serisi",
      category: "Spor",
      link: { module: "sports", refId: "İp Atlama", label: "İp Atlama" },
    },
  },
  {
    id: "sports-program-5k-tempo",
    title: "5K tempo geliştirme",
    goal: "Koşu",
    level: "Orta",
    levelMetaLabel: "Orta seviye",
    durationLabel: "6 hafta",
    durationDays: 42,
    frequencyLabel: "Haftada 4 gün",
    daysPerWeek: 4,
    sessionDurationMinutes: 35,
    badgeLabel: "Ücretsiz program",
    badgeTone: "free",
    coverTone: "running",
    icon: "speedometer-outline",
    description: "Düzenli koşu temponu koruyarak 5 kilometre mesafede hızını ve dayanıklılığını ileri taşı.",
    searchKeywords: "5k tempo geliştirme koşu orta seviye dayanıklılık",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "5K tempo geliştirme",
      category: "Spor",
      link: { module: "sports", refId: "Koşu", label: "Koşu" },
    },
  },
  {
    id: "sports-program-advanced-strength",
    title: "Tam vücut güç programı",
    goal: "Kuvvet",
    level: "İleri",
    levelMetaLabel: "İleri seviye",
    durationLabel: "4 hafta",
    durationDays: 28,
    frequencyLabel: "Haftada 4 gün",
    daysPerWeek: 4,
    sessionDurationMinutes: 45,
    badgeLabel: "Popüler",
    badgeTone: "neutral",
    coverTone: "strength",
    icon: "barbell-outline",
    description: "Bileşik kuvvet egzersizleri ve planlı yüklenme ile kas gücünü üst seviyeye çıkar.",
    searchKeywords: "tam vücut güç programı kuvvet ileri fitness ağırlık",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Tam vücut güç programı",
      category: "Spor",
      link: { module: "sports", refId: "Fitness / Ağırlık", label: "Fitness / Ağırlık" },
    },
  },
];

export function resolveSportsCoverTone(tone: SportsCoverTone): { tint: string; color: string; accent: string } {
  const palette = nativeThemes[mobileTheme.themeId].moduleColors[mobileTheme.mode];
  switch (tone) {
    case "running":
      return {
        tint: mobileTheme.colors.warningSoft,
        color: mobileTheme.colors.warning,
        accent: mobileTheme.colors.accentSoft,
      };
    case "strength":
      return {
        tint: palette.sports.tint,
        color: palette.sports.color,
        accent: mobileTheme.colors.surfaceRaised,
      };
    case "flexibility":
      return {
        tint: palette.courses.tint,
        color: palette.courses.color,
        accent: mobileTheme.colors.infoSoft,
      };
    case "cardio":
      return {
        tint: mobileTheme.colors.dangerSoft,
        color: mobileTheme.colors.danger,
        accent: mobileTheme.colors.warningSoft,
      };
  }
}

export function filterSportsPrograms(
  programs: readonly SportsDiscoverProgram[],
  activeGoal: SportsGoalId | null,
  activeLevel: SportsLevelFilter,
  query: string
): readonly SportsDiscoverProgram[] {
  const trimmedQuery = query.trim();
  return programs.filter(program => {
    if (activeGoal && program.goal !== activeGoal) return false;
    if (activeLevel !== "Tümü" && program.level !== activeLevel) return false;
    if (!trimmedQuery) return true;
    return matchesQuery(
      [program.title, program.description, program.goal, program.levelMetaLabel, program.searchKeywords],
      trimmedQuery
    );
  });
}

export function findActiveSportsProgramRule(
  program: SportsDiscoverProgram,
  rules: readonly RecurringPlan[] | null,
  todayKey: string
): RecurringPlan | undefined {
  if (!rules) return undefined;
  return rules.find(
    rule =>
      rule.block.title === program.planDraft.title &&
      rule.block.category === program.planDraft.category &&
      (!rule.endDate || rule.endDate >= todayKey)
  );
}

export function weekdaysForSportsProgram(daysPerWeek: number, todayKey: string): Weekday[] {
  if (daysPerWeek >= 7) return [...ALL_WEEKDAYS];
  const todayWeekday = getWeekday(todayKey);
  if (daysPerWeek === 5) {
    return WEEKDAYS_WORKDAYS.includes(todayWeekday)
      ? [...WEEKDAYS_WORKDAYS]
      : normalizeWeekdays([1, 2, 3, 4, todayWeekday]);
  }
  const picked: Weekday[] = [];
  for (let i = 0; i < daysPerWeek; i += 1) {
    const offset = i * 2;
    picked.push((((todayWeekday - 1 + offset) % 7) + 1) as Weekday);
  }
  return normalizeWeekdays(picked);
}

export function sportsProgramEndDateKey(todayKey: string, durationDays: number): string {
  return addDaysToKey(todayKey, Math.max(0, durationDays - 1));
}

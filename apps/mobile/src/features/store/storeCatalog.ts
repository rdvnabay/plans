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

export type StoreCategoryId = "Spor" | "Eğitim" | "Sağlık" | "Kitap" | "Finans" | "Kişisel gelişim";

export type StoreLevel = "Başlangıç" | "Orta" | "İleri";

export type StoreLevelFilter = "Tümü" | StoreLevel;

export type StoreTone = "sports" | "courses" | "health" | "sleep" | "library" | "budget" | "mind";

export type StoreCategoryItem = {
  id: StoreCategoryId;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: StoreTone;
};

export type StoreProgram = {
  id: string;
  title: string;
  category: StoreCategoryId;
  level: StoreLevel;
  levelBadge: string;
  tag: string;
  durationLabel: string;
  durationDetailLabel: string;
  durationDays: number;
  frequencyLabel: string;
  daysPerWeek: number;
  sessionDurationLabel: string;
  sessionDurationMinutes: number;
  description: string;
  searchKeywords: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: StoreTone;
  highlights: readonly string[];
  planDraft: Omit<PlanBlock, "id">;
};

export type StoreMiniRoutine = {
  id: string;
  title: string;
  subtitle: string;
  category: StoreCategoryId;
  icon: keyof typeof Ionicons.glyphMap;
  tone: StoreTone;
  planDraft: Omit<PlanBlock, "id">;
};

export const STORE_CATEGORIES: readonly StoreCategoryItem[] = [
  { id: "Spor", title: "Spor", description: "Hareket ve kondisyon", icon: "barbell-outline", tone: "sports" },
  { id: "Eğitim", title: "Eğitim", description: "Öğrenme ve gelişim", icon: "school-outline", tone: "courses" },
  { id: "Sağlık", title: "Sağlık", description: "İyi yaşam rutinleri", icon: "heart-outline", tone: "health" },
  { id: "Kitap", title: "Kitap", description: "Okuma alışkanlığı", icon: "book-outline", tone: "library" },
  { id: "Finans", title: "Finans", description: "Bütçe ve tasarruf", icon: "wallet-outline", tone: "budget" },
  {
    id: "Kişisel gelişim",
    title: "Kişisel gelişim",
    description: "Odak ve rutinler",
    icon: "bulb-outline",
    tone: "mind",
  },
];

export const STORE_LEVEL_OPTIONS: readonly { value: StoreLevelFilter; label: string }[] = [
  { value: "Tümü", label: "Tümü" },
  { value: "Başlangıç", label: "Başlangıç" },
  { value: "Orta", label: "Orta seviye" },
  { value: "İleri", label: "İleri" },
];

const DEFAULT_HIGHLIGHTS: readonly string[] = [
  "Günlük veya haftalık planına eklenen aktiviteler.",
  "İlerlemeyi takip edebileceğin basit tamamlanma adımları.",
  "Hedefine göre düzenleyebileceğin esnek bir rutin.",
];

export const STORE_PROGRAMS: readonly StoreProgram[] = [
  {
    id: "program-running",
    title: "Koşuya başlangıç",
    category: "Spor",
    level: "Başlangıç",
    levelBadge: "SPOR · BAŞLANGIÇ",
    tag: "POPÜLER",
    durationLabel: "4 HAFTA",
    durationDetailLabel: "4 hafta",
    durationDays: 28,
    frequencyLabel: "3 gün/hafta",
    daysPerWeek: 3,
    sessionDurationLabel: "25 dk",
    sessionDurationMinutes: 25,
    description: "Adım adım koşu rutinine geç, dayanıklılığını geliştir.",
    searchKeywords: "koşuya başlangıç koşu spor dayanıklılık yürüyüş",
    icon: "walk-outline",
    tone: "sports",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Koşuya başlangıç",
      category: "Spor",
      link: { module: "sports", refId: "Koşu", label: "Koşu" },
    },
  },
  {
    id: "program-reading",
    title: "Günde 20 sayfa oku",
    category: "Kitap",
    level: "Başlangıç",
    levelBadge: "KİTAP · BAŞLANGIÇ",
    tag: "ÖNERİLEN",
    durationLabel: "30 GÜN",
    durationDetailLabel: "30 gün",
    durationDays: 30,
    frequencyLabel: "Her gün",
    daysPerWeek: 7,
    sessionDurationLabel: "20 dk",
    sessionDurationMinutes: 20,
    description: "Her gün kendine ayıracağın kısa bir zamanla okuma alışkanlığı kazan.",
    searchKeywords: "günde 20 sayfa kitap okuma okuma alışkanlığı",
    icon: "book-outline",
    tone: "library",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Günde 20 sayfa oku",
      category: "Kitap",
      target: { unit: "pages", value: 20 },
    },
  },
  {
    id: "program-english",
    title: "30 günde İngilizce",
    category: "Eğitim",
    level: "Orta",
    levelBadge: "EĞİTİM · ORTA",
    tag: "YENİ",
    durationLabel: "30 GÜN",
    durationDetailLabel: "30 gün",
    durationDays: 30,
    frequencyLabel: "5 gün/hafta",
    daysPerWeek: 5,
    sessionDurationLabel: "15 dk",
    sessionDurationMinutes: 15,
    description: "Kelime, dinleme ve kısa tekrarlarla öğrenme rutinini oluştur.",
    searchKeywords: "30 günde ingilizce eğitim dil öğrenme kelime",
    icon: "school-outline",
    tone: "courses",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "30 günde İngilizce",
      category: "Eğitim",
      link: { module: "language", refId: "en", label: "İngilizce" },
    },
  },
  {
    id: "program-sleep",
    title: "Daha iyi uyku rutini",
    category: "Sağlık",
    level: "Başlangıç",
    levelBadge: "SAĞLIK · BAŞLANGIÇ",
    tag: "İYİ YAŞAM",
    durationLabel: "14 GÜN",
    durationDetailLabel: "14 gün",
    durationDays: 14,
    frequencyLabel: "Her gün",
    daysPerWeek: 7,
    sessionDurationLabel: "20 dk",
    sessionDurationMinutes: 20,
    description: "Akşam alışkanlıklarını düzenle, dinlenmeye zaman ayır.",
    searchKeywords: "daha iyi uyku rutini sağlık dinlenme akşam",
    icon: "moon-outline",
    tone: "sleep",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Daha iyi uyku rutini",
      category: "Sağlık",
    },
  },
  {
    id: "program-savings",
    title: "30 günlük tasarruf",
    category: "Finans",
    level: "Başlangıç",
    levelBadge: "FİNANS · BAŞLANGIÇ",
    tag: "BAŞLANGIÇ",
    durationLabel: "30 GÜN",
    durationDetailLabel: "30 gün",
    durationDays: 30,
    frequencyLabel: "Her gün",
    daysPerWeek: 7,
    sessionDurationLabel: "5 dk",
    sessionDurationMinutes: 5,
    description: "Harcamalarını fark et ve küçük birikim adımları planla.",
    searchKeywords: "30 günlük tasarruf finans bütçe para birikim",
    icon: "wallet-outline",
    tone: "budget",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "30 günlük tasarruf",
      category: "Finans",
    },
  },
  {
    id: "program-focus",
    title: "Odak zamanını artır",
    category: "Kişisel gelişim",
    level: "Orta",
    levelBadge: "KİŞİSEL GELİŞİM · ORTA",
    tag: "ÇOK TERCİH EDİLEN",
    durationLabel: "21 GÜN",
    durationDetailLabel: "21 gün",
    durationDays: 21,
    frequencyLabel: "5 gün/hafta",
    daysPerWeek: 5,
    sessionDurationLabel: "25 dk",
    sessionDurationMinutes: 25,
    description: "Dikkat dağıtıcıları azalt ve odaklı çalışma dilimleri oluştur.",
    searchKeywords: "odak zamanı derin çalışma dikkat kişisel gelişim",
    icon: "locate-outline",
    tone: "mind",
    highlights: DEFAULT_HIGHLIGHTS,
    planDraft: {
      title: "Odak zamanını artır",
      category: "Kişisel gelişim",
    },
  },
];

export const STORE_MINI_ROUTINES: readonly StoreMiniRoutine[] = [
  {
    id: "mini-reading",
    title: "Uyumadan önce 10 sayfa",
    subtitle: "Kitap · 10 dakika",
    category: "Kitap",
    icon: "book-outline",
    tone: "library",
    planDraft: {
      title: "Uyumadan önce 10 sayfa",
      category: "Kitap",
      target: { unit: "pages", value: 10 },
    },
  },
  {
    id: "mini-walk",
    title: "Öğle arası kısa yürüyüş",
    subtitle: "Spor · 15 dakika",
    category: "Spor",
    icon: "walk-outline",
    tone: "sports",
    planDraft: {
      title: "Öğle arası kısa yürüyüş",
      category: "Spor",
      link: { module: "sports", refId: "Yürüyüş", label: "Yürüyüş" },
    },
  },
  {
    id: "mini-review",
    title: "Günün kısa değerlendirmesi",
    subtitle: "Kişisel gelişim · 5 dakika",
    category: "Kişisel gelişim",
    icon: "bulb-outline",
    tone: "mind",
    planDraft: {
      title: "Günün kısa değerlendirmesi",
      category: "Kişisel gelişim",
    },
  },
];

export function resolveStoreTone(tone: StoreTone): { tint: string; color: string } {
  const palette = nativeThemes[mobileTheme.themeId].moduleColors[mobileTheme.mode];
  switch (tone) {
    case "sports":
      return palette.sports;
    case "courses":
      return palette.courses;
    case "library":
      return palette.library;
    case "budget":
      return palette.budget;
    case "mind":
      return palette.language;
    case "health":
      return { tint: mobileTheme.colors.accentSoft, color: mobileTheme.colors.accentText };
    case "sleep":
      return { tint: mobileTheme.colors.infoSoft, color: mobileTheme.colors.info };
  }
}

export function filterStorePrograms(
  programs: readonly StoreProgram[],
  activeCategory: StoreCategoryId | null,
  activeLevel: StoreLevelFilter,
  query: string
): readonly StoreProgram[] {
  const trimmedQuery = query.trim();
  return programs.filter(program => {
    if (activeCategory && program.category !== activeCategory) return false;
    if (activeLevel !== "Tümü" && program.level !== activeLevel) return false;
    if (!trimmedQuery) return true;
    return matchesQuery(
      [program.title, program.description, program.category, program.level, program.searchKeywords],
      trimmedQuery
    );
  });
}

export function findActiveProgramRule(
  program: StoreProgram,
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

export function weekdaysForProgram(daysPerWeek: number, todayKey: string): Weekday[] {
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

export function programEndDateKey(todayKey: string, durationDays: number): string {
  return addDaysToKey(todayKey, Math.max(0, durationDays - 1));
}

import type { Ionicons } from "@expo/vector-icons";
import {
  EXAM_DEFINITIONS,
  calculateExamNet,
  daysBetweenKeys,
  deriveEmptyCount,
  nextOfficialExamDate,
  toDateKey,
} from "@personalhub/shared";
import { mobileTheme } from "@/theme";
import type {
  SpacedIntervalDays,
  StatsPeriod,
  TytErrorCause,
  TytFlaggedTopic,
  TytMockEntry,
  TytPlanDayKey,
  TytSectionInput,
  TytSectionKey,
  TytSectionResult,
  TytStudyLog,
  TytSubjectMeta,
  TytToneKey,
} from "./types";

export const SPACED_INTERVALS: readonly SpacedIntervalDays[] = [1, 3, 7, 30, 90];

export const TYT_DAYS: readonly { key: TytPlanDayKey; shortLabel: string; label: string }[] = [
  { key: "pzt", shortLabel: "Pzt", label: "Pazartesi" },
  { key: "sal", shortLabel: "Sal", label: "Salı" },
  { key: "car", shortLabel: "Çar", label: "Çarşamba" },
  { key: "per", shortLabel: "Per", label: "Perşembe" },
  { key: "cum", shortLabel: "Cum", label: "Cuma" },
  { key: "cmt", shortLabel: "Cmt", label: "Cumartesi" },
  { key: "paz", shortLabel: "Paz", label: "Pazar" },
];

const TYT_SECTION_MAP = new Map(EXAM_DEFINITIONS.tyt.sections.map(s => [s.subjectId, s]));

function questionCountFor(key: TytSectionKey, fallback: number): number {
  return TYT_SECTION_MAP.get(key)?.questions ?? fallback;
}

export const TYT_SUBJECTS: readonly TytSubjectMeta[] = [
  {
    key: "tyt_turkce",
    label: "Türkçe",
    shortLabel: "TR",
    questionCount: questionCountFor("tyt_turkce", 40),
    tone: "primary",
    topics: ["Paragraf ve Anlam", "Dil Bilgisi", "Yazım ve Noktalama", "Ses ve Sözcük Yapısı", "Cümle Anlamı"],
  },
  {
    key: "tyt_sosyal",
    label: "Sosyal Bilimler",
    shortLabel: "SOS",
    questionCount: questionCountFor("tyt_sosyal", 20),
    tone: "accent",
    topics: [
      "Tarih · İlk ve Orta Çağ",
      "Coğrafya · İklim Bilgisi",
      "Coğrafya · Nüfus",
      "Felsefe · Bilgi Felsefesi",
      "Din · Temel Kavramlar",
    ],
  },
  {
    key: "tyt_mat",
    label: "Temel Matematik",
    shortLabel: "MAT",
    questionCount: questionCountFor("tyt_mat", 40),
    tone: "warning",
    topics: [
      "Temel Kavramlar",
      "Sayı ve Kesir Problemleri",
      "Oran - Orantı",
      "Yüzde ve Karışım",
      "Fonksiyonlar",
      "Üçgenler",
    ],
  },
  {
    key: "tyt_fen",
    label: "Fen Bilimleri",
    shortLabel: "FEN",
    questionCount: questionCountFor("tyt_fen", 20),
    tone: "success",
    topics: [
      "Fizik · Hareket ve Kuvvet",
      "Fizik · Optik",
      "Kimya · Mol ve Karışımlar",
      "Kimya · Periyodik Sistem",
      "Biyoloji · Hücre",
    ],
  },
];

export const ERROR_CAUSE_LIST: readonly {
  key: TytErrorCause;
  label: string;
  shortLabel: string;
  hint: string;
  tone: TytToneKey;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    key: "knowledge_gap",
    label: "Bilgi Eksiği",
    shortLabel: "Bilgi",
    hint: "Konu özetine kısa dönüş + 15 soruluk pekiştirme planla.",
    tone: "warning",
    icon: "book-outline",
  },
  {
    key: "carelessness",
    label: "Dikkat Hatası",
    shortLabel: "Dikkat",
    hint: "Soru kökünü çizerek son 5 dakikayı kontrol turuna ayır.",
    tone: "primary",
    icon: "eye-outline",
  },
  {
    key: "time_pressure",
    label: "Süre Yetmedi",
    shortLabel: "Süre",
    hint: "Kronometre ile 20 dakikalık turlu branş pratiği uygula.",
    tone: "accent",
    icon: "hourglass-outline",
  },
];

export function getSubjectMeta(section: TytSectionKey): TytSubjectMeta {
  return TYT_SUBJECTS.find(item => item.key === section) ?? TYT_SUBJECTS[0];
}

export function getErrorCauseMeta(cause: TytErrorCause): (typeof ERROR_CAUSE_LIST)[number] {
  return ERROR_CAUSE_LIST.find(item => item.key === cause) ?? ERROR_CAUSE_LIST[0];
}

/** Resolves dynamic theme foreground and soft background colors without module-level caching. */
export function resolveToneColors(tone: TytToneKey): { color: string; softBg: string } {
  const { colors } = mobileTheme;
  if (tone === "accent") return { color: colors.accentText, softBg: colors.accentSoft };
  if (tone === "success") return { color: colors.success, softBg: colors.successSoft };
  if (tone === "warning") return { color: colors.warning, softBg: colors.warningSoft };
  return { color: colors.primaryDeep, softBg: colors.primarySoft };
}

export function formatTytNet(net: number): string {
  const rounded = Math.round(net * 100) / 100;
  return Number.isInteger(rounded)
    ? `${rounded}`
    : rounded
        .toFixed(2)
        .replace(/\.?0+$/, "")
        .replace(".", ",");
}

export function formatMinutesLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours} sa` : `${hours} sa ${rem} dk`;
}

export function getTodayDayKey(now: Date = new Date()): TytPlanDayKey {
  const map: readonly TytPlanDayKey[] = ["paz", "pzt", "sal", "car", "per", "cum", "cmt"];
  return map[now.getDay()] ?? "pzt";
}

export function shiftDateKey(base: Date, deltaDays: number): string {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + deltaDays);
  return toDateKey(copy);
}

export function resolveTytExamDateKey(todayKey: string): string {
  const official = nextOfficialExamDate("tyt", todayKey);
  if (official) return official.date;
  if (todayKey <= "2027-06-19") return "2027-06-19";
  return "2028-06-17";
}

export function computeTytDaysLeft(todayKey: string, examDateKey: string): number {
  return Math.max(0, daysBetweenKeys(todayKey, examDateKey));
}

export function buildSectionResults(counts: Record<TytSectionKey, TytSectionInput>): {
  sections: TytSectionResult[];
  totalNet: number;
} {
  const sections: TytSectionResult[] = TYT_SUBJECTS.map(subject => {
    const input = counts[subject.key];
    const empty = deriveEmptyCount(subject.questionCount, input.correct, input.incorrect) ?? 0;
    const net = calculateExamNet("tyt", input.correct, input.incorrect);
    return {
      section: subject.key,
      correct: input.correct,
      incorrect: input.incorrect,
      empty,
      net,
    };
  });
  const totalNet = Math.round(sections.reduce((sum, s) => sum + s.net, 0) * 100) / 100;
  return { sections, totalNet };
}

export function buildMockEntry(params: {
  id: string;
  title: string;
  dateKey: string;
  durationMinutes: number;
  counts: Record<TytSectionKey, TytSectionInput>;
  dominantCause: TytErrorCause;
  flaggedTopics: readonly TytFlaggedTopic[];
}): TytMockEntry {
  const { sections, totalNet } = buildSectionResults(params.counts);
  return {
    id: params.id,
    title: params.title,
    dateKey: params.dateKey,
    durationMinutes: params.durationMinutes,
    sections,
    totalNet,
    dominantCause: params.dominantCause,
    flaggedTopics: params.flaggedTopics,
  };
}

export function computeMockDelta(
  mocksNewestFirst: readonly TytMockEntry[],
  mockId: string
): { totalDelta: number | null; sectionDeltas: Partial<Record<TytSectionKey, number>> } {
  const idx = mocksNewestFirst.findIndex(m => m.id === mockId);
  if (idx < 0 || idx === mocksNewestFirst.length - 1) {
    return { totalDelta: null, sectionDeltas: {} };
  }
  const current = mocksNewestFirst[idx];
  const previous = mocksNewestFirst[idx + 1];
  const sectionDeltas: Partial<Record<TytSectionKey, number>> = {};
  for (const sec of current.sections) {
    const prevSec = previous.sections.find(p => p.section === sec.section);
    if (prevSec) {
      sectionDeltas[sec.section] = Math.round((sec.net - prevSec.net) * 100) / 100;
    }
  }
  return {
    totalDelta: Math.round((current.totalNet - previous.totalNet) * 100) / 100,
    sectionDeltas,
  };
}

export function nextSpacedInterval(current: SpacedIntervalDays): {
  next: SpacedIntervalDays;
  dueLabel: string;
  completedCycle: boolean;
} {
  const index = SPACED_INTERVALS.indexOf(current);
  if (index < 0 || index === SPACED_INTERVALS.length - 1) {
    return { next: 90, dueLabel: "Döngü tamamlandı", completedCycle: true };
  }
  const next = SPACED_INTERVALS[index + 1];
  return { next, dueLabel: `${next} gün sonra`, completedCycle: false };
}

export function filterByPeriod<T extends { dateKey: string }>(
  items: readonly T[],
  period: StatsPeriod,
  todayKey: string
): T[] {
  if (period === "all") return [...items];
  const limit = period === "7d" ? 7 : 30;
  return items.filter(item => {
    const diff = daysBetweenKeys(item.dateKey, todayKey);
    return diff >= 0 && diff <= limit;
  });
}

export function computeErrorCauseStats(
  mocks: readonly TytMockEntry[],
  logs: readonly TytStudyLog[]
): {
  total: number;
  dominant: TytErrorCause;
  counts: { cause: TytErrorCause; count: number; percent: number }[];
} {
  const map: Record<TytErrorCause, number> = {
    knowledge_gap: 0,
    carelessness: 0,
    time_pressure: 0,
  };
  for (const m of mocks) {
    map[m.dominantCause] += 1;
    for (const flag of m.flaggedTopics) {
      map[flag.cause] += 1;
    }
  }
  for (const log of logs) {
    if (log.cause) map[log.cause] += 1;
  }
  const total = map.knowledge_gap + map.carelessness + map.time_pressure;
  const counts = ERROR_CAUSE_LIST.map(item => ({
    cause: item.key,
    count: map[item.key],
    percent: total === 0 ? 0 : Math.round((map[item.key] / total) * 100),
  }));
  const sorted = [...counts].sort((a, b) => b.count - a.count);
  return {
    total,
    dominant: sorted[0]?.cause ?? "carelessness",
    counts,
  };
}

export function formatShortTurkishDate(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const monthIdx = Number(parts[1]) - 1;
  const dayNum = Number(parts[2]);
  return `${dayNum} ${months[monthIdx] ?? parts[1]}`;
}

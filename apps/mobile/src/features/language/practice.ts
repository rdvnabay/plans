import type { Ionicons } from "@expo/vector-icons";
import { addDaysToKey, fromDateKey, type StudySession } from "@personalhub/shared";
import { dayKeyOf } from "@/features/modules";

/** Dört temel dil becerisi; değerler API'nin kabul ettiği etkinlik türleridir. */
export type Skill = "reading" | "writing" | "listening" | "speaking";

export const SKILLS: readonly {
  key: Skill;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
}[] = [
  { key: "reading", label: "Okuma", icon: "book-outline", placeholder: "ör. Graded reader, 2. bölüm" },
  { key: "writing", label: "Yazma", icon: "create-outline", placeholder: "ör. Günlük, 150 kelimelik paragraf" },
  { key: "listening", label: "Dinleme", icon: "headset-outline", placeholder: "ör. 6 Minute English podcast" },
  { key: "speaking", label: "Konuşma", icon: "mic-outline", placeholder: "ör. Konuşma partneriyle 20 dk sohbet" },
];

export function skillMeta(skill: Skill) {
  return SKILLS.find(item => item.key === skill)!;
}

export type Practice = { id: string; skill: Skill; minutes: number; notes: string | null; createdAt: string };

/**
 * API dil oturumunu "EN - reading" adıyla saklar; beceri bu addan okunur.
 * Beceri olmayan eski kayıtlar (ör. kelime kartı tekrarı) pratik sayılmaz.
 */
export function toPractice(session: StudySession, languageCode: string): Practice | null {
  if (session.moduleType !== "language" || session.subjectId.toLowerCase() !== languageCode.toLowerCase()) return null;
  const skill = session.subjectName.split(" - ").pop()?.trim().toLowerCase();
  if (!SKILLS.some(item => item.key === skill)) return null;
  return {
    id: session.id,
    skill: skill as Skill,
    minutes: session.durationMinutes,
    notes: session.notes?.trim() || null,
    createdAt: String(session.createdAt),
  };
}

export type WeekSkills = {
  minutes: Record<Skill, number>;
  total: number;
  days: number;
  previousTotal: number;
  count: number;
};

/** Bu takvim haftası (Pzt–Paz) beceri başına dakika; kıyas için geçen haftanın toplamı. */
export function weekSkills(practices: readonly Practice[], todayKey: string): WeekSkills {
  const monday = addDaysToKey(todayKey, -((fromDateKey(todayKey).getDay() + 6) % 7));
  const previousMonday = addDaysToKey(monday, -7);
  const minutes: Record<Skill, number> = { reading: 0, writing: 0, listening: 0, speaking: 0 };
  const days = new Set<string>();
  let previousTotal = 0;
  let count = 0;
  for (const practice of practices) {
    const key = dayKeyOf(practice.createdAt);
    if (key >= monday && key <= todayKey) {
      minutes[practice.skill] += practice.minutes;
      days.add(key);
      count++;
    } else if (key >= previousMonday && key < monday) {
      previousTotal += practice.minutes;
    }
  }
  return {
    minutes,
    total: Object.values(minutes).reduce((sum, value) => sum + value, 0),
    days: days.size,
    previousTotal,
    count,
  };
}

/**
 * Dengeyi hatırlatmak için bu hafta en az çalışılan beceri. Hafta boşsa ya da beceriler eşitse `null`
 * (yargılamayan bir öneri; zorunlu değil).
 */
export function leastPracticed(minutes: Record<Skill, number>): Skill | null {
  const values = SKILLS.map(item => minutes[item.key]);
  if (values.every(value => value === 0) || values.every(value => value === values[0])) return null;
  return SKILLS.reduce((least, item) => (minutes[item.key] < minutes[least.key] ? item : least)).key;
}

export type PracticeDay = { key: string; minutes: number; practices: Practice[] };

/** Son pratikler güne göre gruplu (en yeni gün başta), en fazla `limit` gün. */
export function recentDays(practices: readonly Practice[], limit = 7): PracticeDay[] {
  const days = new Map<string, Practice[]>();
  for (const practice of [...practices].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = dayKeyOf(practice.createdAt);
    days.set(key, [...(days.get(key) ?? []), practice]);
  }
  return [...days.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, limit)
    .map(([key, items]) => ({ key, minutes: items.reduce((sum, item) => sum + item.minutes, 0), practices: items }));
}

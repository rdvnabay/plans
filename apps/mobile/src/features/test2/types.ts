import { mobileTheme } from "@/theme";

export type PrototypeId = "compass" | "notebook" | "bento" | "towers" | "rhythm";
export type StudentScenarioId = "in_class" | "between_classes" | "after_school" | "free_day";
export type CourseTone = "primary" | "accent" | "success" | "warning" | "danger";

export type PrototypeSpec = {
  id: PrototypeId;
  shortLabel: string;
  title: string;
  studentQuestion: string;
  uxPrinciple: string;
};

export type ScenarioSpec = {
  id: StudentScenarioId;
  label: string;
  clockLabel: string;
};

export type ProtoLessonSlot = {
  id: string;
  periodIndex: number;
  courseName: string;
  startTime: string;
  endTime: string;
  room: string;
  teacher: string;
  tone: CourseTone;
  status: "past" | "current" | "next" | "upcoming";
  remainingMinutes?: number;
  startsInMinutes?: number;
  progressRatio?: number;
  breakAfterMinutes?: number;
};

export type ProtoHomeworkItem = {
  id: string;
  courseName: string;
  title: string;
  dueLabel: string;
  dueTime: string;
  isUrgent: boolean;
  tone: CourseTone;
  dayIndex: number;
};

export type ProtoExamItem = {
  id: string;
  courseName: string;
  examTypeLabel: string;
  dateLabel: string;
  timeLabel: string;
  room: string;
  daysLeft: number;
  tone: CourseTone;
  dayIndex: number;
};

export type ProtoGradeItem = {
  id: string;
  courseName: string;
  examTypeLabel: string;
  dateLabel: string;
  score: number;
  maxScore: number;
  feedback: string;
};

export type ProtoWeekDay = {
  dayIndex: number;
  shortName: string;
  fullName: string;
  dateNum: string;
  isToday: boolean;
  lessons: readonly ProtoLessonSlot[];
};

export type StudentScenarioData = {
  id: StudentScenarioId;
  statusBannerTitle: string;
  statusBannerSubtitle: string;
  todayLessons: readonly ProtoLessonSlot[];
  tomorrowLessons: readonly ProtoLessonSlot[];
  weekDays: readonly [ProtoWeekDay, ...ProtoWeekDay[]];
  homeworkList: readonly ProtoHomeworkItem[];
  upcomingExams: readonly ProtoExamItem[];
  recentGrades: readonly ProtoGradeItem[];
};

export const PROTOTYPE_SPECS: readonly [PrototypeSpec, ...PrototypeSpec[]] = [
  {
    id: "compass",
    shortLabel: "1 · Kampüs Pusulası",
    title: "Kampüs Pusulası (Canlı Odak & Akıllı Sıra)",
    studentQuestion: "Şu an hangi dersteyim, sırada ne var ve bugün ne yetiştirmeliyim?",
    uxPrinciple:
      "3 saniye kuralı: Canlı ders/teneffüs ilerlemesini, yatay ders adımlarını ve acil teslimleri tek bakışta sunar.",
  },
  {
    id: "notebook",
    shortLabel: "2 · Ders Defteri",
    title: "Günlük Ders Defteri (Birleşik Zaman Çizgisi)",
    studentQuestion: "Bugün ve yarın derslerim, boşluklarım ve teslimlerim saat kaçta?",
    uxPrinciple:
      "Dersleri, teneffüs boşluklarını ve ödev teslim saatlerini ayrı kartlar yerine tek bir dikey gün akışında birleştirir.",
  },
  {
    id: "bento",
    shortLabel: "3 · Bento Masa",
    title: "Bento Öğrenci Masası (Kuşbakışı Izgara)",
    studentQuestion: "Kaydırma yapmadan tüm akademik durumumu tek ekranda nasıl görürüm?",
    uxPrinciple:
      "2 sütunlu modüler Bento kutuları ve sekmeli alt kart ile ders, ödev, sınav ve notları tek ekrana sığdırır.",
  },
  {
    id: "towers",
    shortLabel: "4 · Odak Kuleleri",
    title: "Odak & Eylem Kuleleri (3 Adımlı Sakin Akış)",
    studentQuestion: "Biten derslerin kalabalığı olmadan sırasıyla ne yapmalıyım?",
    uxPrinciple:
      "Geçmiş dersleri tek satırda katlar; ekranı 1-Ders, 2-Ödev, 3-Sınav ve Notlar olarak numaralı eylem basamaklarına böler.",
  },
  {
    id: "rhythm",
    shortLabel: "5 · Haftalık Ritim",
    title: "Haftalık Ritim & Nabız (Panoramik Gün Şeridi)",
    studentQuestion: "Bu hafta hangi gün ne yoğunluğum var, seçtiğim günde beni ne bekliyor?",
    uxPrinciple:
      "Üstte ders/sınav işaretli Pzt–Paz gün şeridiyle özet ekranından ayrılmadan tüm haftanın ders ve teslimlerini gezdirir.",
  },
];

export const SCENARIO_SPECS: readonly ScenarioSpec[] = [
  { id: "in_class", label: "Ders Anı", clockLabel: "Salı 10:22" },
  { id: "between_classes", label: "Teneffüs", clockLabel: "Salı 09:50" },
  { id: "after_school", label: "Okul Sonrası", clockLabel: "Salı 17:30" },
  { id: "free_day", label: "Boş Gün", clockLabel: "Cumartesi 11:00" },
];

export function resolveToneColor(tone: CourseTone): string {
  switch (tone) {
    case "accent":
      return mobileTheme.colors.accent;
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

export function resolveScoreColor(score: number, maxScore: number): string {
  const ratio = maxScore > 0 ? (score / maxScore) * 100 : score;
  if (ratio >= 85) return mobileTheme.colors.success;
  if (ratio >= 70) return mobileTheme.colors.primary;
  if (ratio >= 50) return mobileTheme.colors.warning;
  return mobileTheme.colors.danger;
}

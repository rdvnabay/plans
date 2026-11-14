import type {
  ProtoExamItem,
  ProtoGradeItem,
  ProtoHomeworkItem,
  ProtoLessonSlot,
  ProtoWeekDay,
  StudentScenarioData,
  StudentScenarioId,
} from "./types";

const BASE_TOMORROW_LESSONS: readonly ProtoLessonSlot[] = [
  {
    id: "tm-1",
    periodIndex: 1,
    courseName: "Edebiyat",
    startTime: "09:00",
    endTime: "09:40",
    room: "A-104",
    teacher: "Selin Kaya",
    tone: "accent",
    status: "upcoming",
    breakAfterMinutes: 15,
  },
  {
    id: "tm-2",
    periodIndex: 2,
    courseName: "Biyoloji",
    startTime: "09:55",
    endTime: "10:35",
    room: "Bio-Lab",
    teacher: "Burak Demir",
    tone: "success",
    status: "upcoming",
    breakAfterMinutes: 45,
  },
  {
    id: "tm-3",
    periodIndex: 3,
    courseName: "İngilizce",
    startTime: "11:20",
    endTime: "12:00",
    room: "C-201",
    teacher: "Deniz Arslan",
    tone: "primary",
    status: "upcoming",
  },
];

const BASE_HOMEWORK: readonly ProtoHomeworkItem[] = [
  {
    id: "hw-1",
    courseName: "Matematik",
    title: "Türev uygulama föyü (Sayfa 42–45)",
    dueLabel: "Bugün",
    dueTime: "21:00",
    isUrgent: true,
    tone: "primary",
    dayIndex: 1,
  },
  {
    id: "hw-2",
    courseName: "Fizik",
    title: "Atışlar deney raporu özeti",
    dueLabel: "Yarın",
    dueTime: "14:00",
    isUrgent: true,
    tone: "warning",
    dayIndex: 2,
  },
  {
    id: "hw-3",
    courseName: "Edebiyat",
    title: "Cumhuriyet dönemi roman incelemesi",
    dueLabel: "Cuma",
    dueTime: "17:00",
    isUrgent: false,
    tone: "accent",
    dayIndex: 4,
  },
];

const BASE_EXAMS: readonly ProtoExamItem[] = [
  {
    id: "ex-1",
    courseName: "Matematik",
    examTypeLabel: "1. Vize",
    dateLabel: "17 Kas Per",
    timeLabel: "10:00",
    room: "Amfi-2",
    daysLeft: 2,
    tone: "danger",
    dayIndex: 3,
  },
  {
    id: "ex-2",
    courseName: "Kimya",
    examTypeLabel: "Kısa Quiz",
    dateLabel: "20 Kas Cum",
    timeLabel: "11:00",
    room: "B-202",
    daysLeft: 5,
    tone: "warning",
    dayIndex: 4,
  },
];

const BASE_GRADES: readonly ProtoGradeItem[] = [
  {
    id: "gr-1",
    courseName: "Fizik",
    examTypeLabel: "Kısa Quiz",
    dateLabel: "10 Kas",
    score: 90,
    maxScore: 100,
    feedback: "Vektörler tam puan",
  },
  {
    id: "gr-2",
    courseName: "Tarih",
    examTypeLabel: "1. Yazılı",
    dateLabel: "4 Kas",
    score: 78,
    maxScore: 100,
    feedback: "Klasik sorular iyi",
  },
];

function buildLessonsForScenario(scenario: StudentScenarioId): readonly ProtoLessonSlot[] {
  if (scenario === "free_day") return [];
  const statuses: Record<Exclude<StudentScenarioId, "free_day">, ProtoLessonSlot["status"][]> = {
    in_class: ["past", "current", "next", "upcoming"],
    between_classes: ["past", "next", "upcoming", "upcoming"],
    after_school: ["past", "past", "past", "past"],
  };
  const s = statuses[scenario];

  return [
    {
      id: "td-1",
      periodIndex: 1,
      courseName: "Matematik",
      startTime: "09:00",
      endTime: "09:40",
      room: "D-204",
      teacher: "Ahmet Yılmaz",
      tone: "primary",
      status: s[0] ?? "past",
      breakAfterMinutes: 20,
    },
    {
      id: "td-2",
      periodIndex: 2,
      courseName: "Fizik",
      startTime: "10:00",
      endTime: "10:40",
      room: "Fizik Lab",
      teacher: "Zeynep Kara",
      tone: "warning",
      status: s[1] ?? "current",
      remainingMinutes: scenario === "in_class" ? 18 : undefined,
      startsInMinutes: scenario === "between_classes" ? 10 : undefined,
      progressRatio: scenario === "in_class" ? 0.55 : undefined,
      breakAfterMinutes: 15,
    },
    {
      id: "td-3",
      periodIndex: 3,
      courseName: "Kimya",
      startTime: "10:55",
      endTime: "11:35",
      room: "B-202",
      teacher: "Murat Çelik",
      tone: "success",
      status: s[2] ?? "next",
      startsInMinutes: scenario === "in_class" ? 33 : undefined,
      breakAfterMinutes: 55,
    },
    {
      id: "td-4",
      periodIndex: 4,
      courseName: "Tarih",
      startTime: "12:30",
      endTime: "13:10",
      room: "A-101",
      teacher: "Elif Aydın",
      tone: "accent",
      status: s[3] ?? "upcoming",
    },
  ];
}

export function getStudentScenarioData(scenario: StudentScenarioId): StudentScenarioData {
  const todayLessons = buildLessonsForScenario(scenario);
  const weekDays: readonly [ProtoWeekDay, ...ProtoWeekDay[]] = [
    {
      dayIndex: 0,
      shortName: "Pzt",
      fullName: "Pazartesi",
      dateNum: "13",
      isToday: false,
      lessons: BASE_TOMORROW_LESSONS.slice(0, 2),
    },
    { dayIndex: 1, shortName: "Sal", fullName: "Salı", dateNum: "14", isToday: true, lessons: todayLessons },
    {
      dayIndex: 2,
      shortName: "Çar",
      fullName: "Çarşamba",
      dateNum: "15",
      isToday: false,
      lessons: BASE_TOMORROW_LESSONS,
    },
    {
      dayIndex: 3,
      shortName: "Per",
      fullName: "Perşembe",
      dateNum: "16",
      isToday: false,
      lessons: BASE_TOMORROW_LESSONS.slice(0, 2),
    },
    {
      dayIndex: 4,
      shortName: "Cum",
      fullName: "Cuma",
      dateNum: "17",
      isToday: false,
      lessons: BASE_TOMORROW_LESSONS.slice(1, 3),
    },
    { dayIndex: 5, shortName: "Cmt", fullName: "Cumartesi", dateNum: "18", isToday: false, lessons: [] },
    { dayIndex: 6, shortName: "Paz", fullName: "Pazar", dateNum: "19", isToday: false, lessons: [] },
  ];
  const banners: Record<StudentScenarioId, { title: string; subtitle: string }> = {
    in_class: {
      title: "Şu an Fizik dersindesin · 18 dk kaldı",
      subtitle: "Fizik Lab · Sırada 10:55 Kimya (B-202) dersi var",
    },
    between_classes: {
      title: "Teneffüstesin · 10 dk sonra Fizik başlıyor",
      subtitle: "2. Ders saat 10:00'da · Fizik Lab (Zeynep Kara)",
    },
    after_school: {
      title: "Bugünkü 4 dersin tamamlandı",
      subtitle: "Yarın ilk ders 09:00 Edebiyat (A-104) · Bu akşam 1 ödev teslimin var",
    },
    free_day: {
      title: "Bugün ders programın boş",
      subtitle: "Dinlenme ve yaklaşan Matematik vizesine hazırlık için harika bir gün",
    },
  };

  return {
    id: scenario,
    statusBannerTitle: banners[scenario].title,
    statusBannerSubtitle: banners[scenario].subtitle,
    todayLessons,
    tomorrowLessons: BASE_TOMORROW_LESSONS,
    weekDays,
    homeworkList: BASE_HOMEWORK,
    upcomingExams: BASE_EXAMS,
    recentGrades: BASE_GRADES,
  };
}

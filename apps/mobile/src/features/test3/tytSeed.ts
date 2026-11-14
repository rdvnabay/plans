import { toDateKey } from "@personalhub/shared";
import type { TytGoalConfig, TytMockEntry, TytPlanDayKey, TytPlanItem, TytReviewTopic, TytStudyLog } from "./types";
import { buildMockEntry, getTodayDayKey, resolveTytExamDateKey, shiftDateKey } from "./tytData";

export type TytInitialState = {
  todayKey: string;
  todayDay: TytPlanDayKey;
  goal: TytGoalConfig;
  mocks: TytMockEntry[];
  plan: TytPlanItem[];
  reviews: TytReviewTopic[];
  logs: TytStudyLog[];
};

/** Builds date-relative initial TYT study plan, mock history, and spaced repetition data. */
export function createInitialTytState(now: Date = new Date()): TytInitialState {
  const todayKey = toDateKey(now);
  const todayDay = getTodayDayKey(now);
  const examDateKey = resolveTytExamDateKey(todayKey);

  const otherDay: TytPlanDayKey = todayDay === "pzt" ? "sal" : "pzt";
  const midDay: TytPlanDayKey = todayDay === "car" ? "per" : "car";

  const mocks: TytMockEntry[] = [
    buildMockEntry({
      id: "mock-4",
      title: "3D Türkiye Geneli TYT #4",
      dateKey: shiftDateKey(now, -2),
      durationMinutes: 165,
      dominantCause: "carelessness",
      counts: {
        tyt_turkce: { correct: 33, incorrect: 5 },
        tyt_sosyal: { correct: 15, incorrect: 3 },
        tyt_mat: { correct: 22, incorrect: 6 },
        tyt_fen: { correct: 11, incorrect: 4 },
      },
      flaggedTopics: [
        { section: "tyt_mat", topic: "Oran - Orantı", cause: "knowledge_gap" },
        { section: "tyt_turkce", topic: "Dil Bilgisi", cause: "carelessness" },
      ],
    }),
    buildMockEntry({
      id: "mock-3",
      title: "Bilgi Sarmal TYT #3",
      dateKey: shiftDateKey(now, -9),
      durationMinutes: 165,
      dominantCause: "time_pressure",
      counts: {
        tyt_turkce: { correct: 31, incorrect: 6 },
        tyt_sosyal: { correct: 14, incorrect: 4 },
        tyt_mat: { correct: 20, incorrect: 5 },
        tyt_fen: { correct: 10, incorrect: 4 },
      },
      flaggedTopics: [{ section: "tyt_fen", topic: "Fizik · Optik", cause: "knowledge_gap" }],
    }),
    buildMockEntry({
      id: "mock-2",
      title: "Özdebir TYT Kurumsal #2",
      dateKey: shiftDateKey(now, -18),
      durationMinutes: 165,
      dominantCause: "knowledge_gap",
      counts: {
        tyt_turkce: { correct: 29, incorrect: 6 },
        tyt_sosyal: { correct: 13, incorrect: 4 },
        tyt_mat: { correct: 18, incorrect: 6 },
        tyt_fen: { correct: 9, incorrect: 5 },
      },
      flaggedTopics: [{ section: "tyt_mat", topic: "Üçgenler", cause: "knowledge_gap" }],
    }),
    buildMockEntry({
      id: "mock-1",
      title: "Başlangıç Seviye TYT #1",
      dateKey: shiftDateKey(now, -36),
      durationMinutes: 165,
      dominantCause: "knowledge_gap",
      counts: {
        tyt_turkce: { correct: 27, incorrect: 8 },
        tyt_sosyal: { correct: 12, incorrect: 5 },
        tyt_mat: { correct: 15, incorrect: 7 },
        tyt_fen: { correct: 8, incorrect: 4 },
      },
      flaggedTopics: [],
    }),
  ];

  const completedDays: TytPlanDayKey[] = ["pzt", "sal", "per", "cmt"];
  const goal: TytGoalConfig = {
    targetNet: 85,
    targetRank: "İlk 25.000",
    targetProgram: "Mühendislik / Sayısal",
    weeklyDayGoal: 5,
    completedDaysThisWeek: completedDays,
    examDateKey,
  };

  const plan: TytPlanItem[] = [
    {
      id: "plan-1",
      day: todayDay,
      timeSlot: "17:30",
      section: "tyt_turkce",
      topic: "Paragraf ve Anlam",
      targetMinutes: 35,
      targetQuestions: 30,
      done: true,
      recurring: true,
      source: "manual",
    },
    {
      id: "plan-2",
      day: todayDay,
      timeSlot: "19:30",
      section: "tyt_mat",
      topic: "Sayı ve Kesir Problemleri",
      targetMinutes: 45,
      targetQuestions: 25,
      done: false,
      recurring: false,
      source: "manual",
    },
    {
      id: "plan-3",
      day: todayDay,
      timeSlot: null,
      section: "tyt_fen",
      topic: "Fizik · Optik",
      targetMinutes: 25,
      targetQuestions: 15,
      done: false,
      recurring: false,
      source: "spaced_review",
    },
    {
      id: "plan-4",
      day: otherDay,
      timeSlot: "18:00",
      section: "tyt_turkce",
      topic: "Dil Bilgisi",
      targetMinutes: 30,
      targetQuestions: 20,
      done: true,
      recurring: true,
      source: "manual",
    },
    {
      id: "plan-5",
      day: midDay,
      timeSlot: null,
      section: "tyt_sosyal",
      topic: "Coğrafya · İklim Bilgisi",
      targetMinutes: 25,
      targetQuestions: 20,
      done: false,
      recurring: false,
      source: "manual",
    },
  ];

  const reviews: TytReviewTopic[] = [
    {
      id: "rev-1",
      section: "tyt_mat",
      topic: "Oran - Orantı",
      cause: "knowledge_gap",
      intervalDays: 1,
      dueLabel: "Bugün tekrar",
      isDueToday: true,
      wrongNote: "Ters orantılı işçi problemlerinde sabit çarpımı kurmayı atladım.",
      addedToPlan: false,
    },
    {
      id: "rev-2",
      section: "tyt_turkce",
      topic: "Dil Bilgisi",
      cause: "carelessness",
      intervalDays: 3,
      dueLabel: "Bugün tekrar",
      isDueToday: true,
      wrongNote: "Ses düşmesi ve ünsüz yumuşaması aynı kelimede birleşince gözden kaçtı.",
      addedToPlan: false,
    },
    {
      id: "rev-3",
      section: "tyt_fen",
      topic: "Fizik · Optik",
      cause: "knowledge_gap",
      intervalDays: 7,
      dueLabel: "3 gün sonra",
      isDueToday: false,
      wrongNote: "Çukur aynada odak-merkez arası görüntü büyütme oranları tekrar edilecek.",
      addedToPlan: true,
    },
    {
      id: "rev-4",
      section: "tyt_sosyal",
      topic: "Coğrafya · İklim Bilgisi",
      cause: "time_pressure",
      intervalDays: 30,
      dueLabel: "12 gün sonra",
      isDueToday: false,
      wrongNote: "Akdeniz ve muson yağış rejimi grafikleri hızlı okunmalı.",
      addedToPlan: false,
    },
  ];

  const logs: TytStudyLog[] = [
    {
      id: "log-1",
      dateKey: todayKey,
      section: "tyt_turkce",
      topic: "Paragraf ve Anlam",
      minutes: 35,
      correct: 27,
      incorrect: 3,
      cause: "carelessness",
    },
    {
      id: "log-2",
      dateKey: shiftDateKey(now, -1),
      section: "tyt_mat",
      topic: "Sayı ve Kesir Problemleri",
      minutes: 50,
      correct: 21,
      incorrect: 4,
      cause: "time_pressure",
    },
    {
      id: "log-3",
      dateKey: shiftDateKey(now, -3),
      section: "tyt_fen",
      topic: "Kimya · Mol ve Karışımlar",
      minutes: 40,
      correct: 17,
      incorrect: 3,
      cause: "knowledge_gap",
    },
    {
      id: "log-4",
      dateKey: shiftDateKey(now, -12),
      section: "tyt_sosyal",
      topic: "Tarih · İlk ve Orta Çağ",
      minutes: 30,
      correct: 16,
      incorrect: 4,
      cause: "knowledge_gap",
    },
  ];

  return { todayKey, todayDay, goal, mocks, plan, reviews, logs };
}

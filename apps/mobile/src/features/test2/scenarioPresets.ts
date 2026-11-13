import type {
  DailySummaryViewModel,
  ModuleTimeAllocation,
  ScenarioOption,
  SummaryPlanItem,
  SummaryScenarioId,
} from "./types";

export const SCENARIO_OPTIONS: ScenarioOption[] = [
  { id: "live", label: "Canlı Veri", subtitle: "Seçili günün gerçek plan ve kayıtları" },
  { id: "productive-exam", label: "Yoğun Odak", subtitle: "Sınav + teknik çalışma ağırlıklı yüksek verimli gün" },
  { id: "balanced-growth", label: "Dengeli Gün", subtitle: "Kitap, spor, dil ve manevi denge" },
  { id: "recovery", label: "Toparlanma", subtitle: "Esnek tempo ve enerji yenileme günü" },
];

export const REFLECTION_TAG_OPTIONS = [
  "Derin odak",
  "Planlı ilerledim",
  "Enerjim yüksekti",
  "Erken başladım",
  "Çok bölündüm",
  "Dinlendirici gün",
] as const;

type PresetConfig = {
  headline: string;
  subheadline: string;
  dayClosed: boolean;
  plannedBedtime: string;
  plannedWake: string;
  actualBedtime: string;
  actualWake: string;
  byModule: ModuleTimeAllocation[];
  plans: SummaryPlanItem[];
  extraActivitiesCount: number;
  mood: number;
  reflectionTags: string[];
  note: string;
};

export const PRESET_CONFIGS: Record<Exclude<SummaryScenarioId, "live">, PresetConfig> = {
  "productive-exam": {
    headline: "Yüksek odak ve güçlü plan uyumu",
    subheadline: "Sabah erken başlangıçla günün en verimli saatleri sınav ve derin çalışma bloklarına ayrıldı.",
    dayClosed: true,
    plannedBedtime: "23:00",
    plannedWake: "06:45",
    actualBedtime: "23:00",
    actualWake: "06:45",
    byModule: [
      {
        module: "exams",
        plannedMinutes: 180,
        actualMinutes: 195,
        sharePercent: 48,
        sessionCount: 3,
        highlightMetric: "85 soru · 74D 8Y (+15 dk ekstra)",
      },
      {
        module: "tech",
        plannedMinutes: 120,
        actualMinutes: 110,
        sharePercent: 27,
        sessionCount: 2,
        highlightMetric: "2 ders bloğu · Algoritma & Analiz",
      },
      {
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 50,
        sharePercent: 12,
        sessionCount: 1,
        highlightMetric: "38 sayfa okundu · Atomik Alışkanlıklar",
      },
      {
        module: "sports",
        plannedMinutes: 30,
        actualMinutes: 30,
        sharePercent: 8,
        sessionCount: 1,
        highlightMetric: "30 dk tempolu yürüyüş · 3.4 km",
      },
      {
        module: "islam",
        plannedMinutes: 25,
        actualMinutes: 20,
        sharePercent: 5,
        sessionCount: 2,
        highlightMetric: "5/5 vakit · 10 sayfa hatim",
      },
    ],
    plans: [
      {
        id: "p-exam-1",
        title: "Matematik Deneme & Analiz",
        timeRange: "08:00 – 10:00",
        module: "exams",
        plannedMinutes: 120,
        actualMinutes: 125,
        status: "completed",
      },
      {
        id: "p-course-1",
        title: "Veri Yapıları Ders Tekrarı",
        timeRange: "10:30 – 12:30",
        module: "tech",
        plannedMinutes: 120,
        actualMinutes: 110,
        status: "completed",
      },
      {
        id: "p-exam-2",
        title: "Paragraf & Problem Rutini",
        timeRange: "14:00 – 15:00",
        module: "exams",
        plannedMinutes: 60,
        actualMinutes: 70,
        status: "completed",
      },
      {
        id: "p-sport-1",
        title: "Akşamüstü Tempolu Yürüyüş",
        timeRange: "17:30 – 18:00",
        module: "sports",
        plannedMinutes: 30,
        actualMinutes: 30,
        status: "completed",
      },
      {
        id: "p-book-1",
        title: "Uykudan Önce Kitap Okuma",
        timeRange: "21:30 – 22:15",
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 50,
        status: "completed",
      },
    ],
    extraActivitiesCount: 2,
    mood: 5,
    reflectionTags: ["Derin odak", "Planlı ilerledim", "Erken başladım"],
    note: "Sabah telefon bildirimlerini kapatmak ilk 4 saatlik bloğu çok verimli kıldı.",
  },
  "balanced-growth": {
    headline: "Çok yönlü ve sürdürülebilir tempo",
    subheadline: "Tek bir alana yüklenmek yerine zihinsel, fiziksel ve ruhsal gelişim dengeli dağıtıldı.",
    dayClosed: false,
    plannedBedtime: "23:15",
    plannedWake: "07:15",
    actualBedtime: "23:30",
    actualWake: "07:15",
    byModule: [
      {
        module: "language",
        plannedMinutes: 60,
        actualMinutes: 65,
        sharePercent: 28,
        sessionCount: 2,
        highlightMetric: "24 yeni kelime · 25 dk dinleme pratiği",
      },
      {
        module: "sports",
        plannedMinutes: 60,
        actualMinutes: 55,
        sharePercent: 24,
        sessionCount: 1,
        highlightMetric: "55 dk kuvvet antrenmanı",
      },
      {
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 45,
        sharePercent: 20,
        sessionCount: 1,
        highlightMetric: "32 sayfa · Derin Çalışma",
      },
      {
        module: "exams",
        plannedMinutes: 60,
        actualMinutes: 40,
        sharePercent: 17,
        sessionCount: 1,
        highlightMetric: "25 soru · Geometri tekrar",
      },
      {
        module: "islam",
        plannedMinutes: 30,
        actualMinutes: 25,
        sharePercent: 11,
        sessionCount: 2,
        highlightMetric: "Sabah/akşam zikirleri · 1 cüz",
      },
    ],
    plans: [
      {
        id: "b-lang-1",
        title: "İngilizce Kelime & Makale Okuma",
        timeRange: "09:00 – 10:00",
        module: "language",
        plannedMinutes: 60,
        actualMinutes: 65,
        status: "completed",
      },
      {
        id: "b-exam-1",
        title: "Geometri Soru Çözümü",
        timeRange: "11:00 – 12:00",
        module: "exams",
        plannedMinutes: 60,
        actualMinutes: 40,
        status: "partial",
      },
      {
        id: "b-sport-1",
        title: "Fonksiyonel Antrenman",
        timeRange: "16:30 – 17:30",
        module: "sports",
        plannedMinutes: 60,
        actualMinutes: 55,
        status: "completed",
      },
      {
        id: "b-book-1",
        title: "Akşam Okuma Saati",
        timeRange: "21:00 – 21:45",
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 0,
        status: "pending",
      },
    ],
    extraActivitiesCount: 1,
    mood: 4,
    reflectionTags: ["Enerjim yüksekti", "Planlı ilerledim"],
    note: "Spor sonrası enerji tazelendi; akşam okuma bloğunu yarına devredebilirim.",
  },
  recovery: {
    headline: "Yumuşak geçiş ve enerji tazeleme günü",
    subheadline: "Yoğun haftanın ardından uyku borcunu kapatmaya ve hafif alışkanlıklara odaklanıldı.",
    dayClosed: true,
    plannedBedtime: "22:45",
    plannedWake: "07:30",
    actualBedtime: "22:30",
    actualWake: "07:30",
    byModule: [
      {
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 60,
        sharePercent: 50,
        sessionCount: 2,
        highlightMetric: "44 sayfa edebi okuma",
      },
      {
        module: "islam",
        plannedMinutes: 30,
        actualMinutes: 35,
        sharePercent: 29,
        sessionCount: 2,
        highlightMetric: "Tefekkür & meal okuması",
      },
      {
        module: "sports",
        plannedMinutes: 30,
        actualMinutes: 25,
        sharePercent: 21,
        sessionCount: 1,
        highlightMetric: "25 dk esneme & mobilite",
      },
    ],
    plans: [
      {
        id: "r-book-1",
        title: "Sabah Kahvesi & Kitap",
        timeRange: "09:30 – 10:15",
        module: "library",
        plannedMinutes: 45,
        actualMinutes: 60,
        status: "completed",
      },
      {
        id: "r-sport-1",
        title: "Hafif Mobilite & Yürüyüş",
        timeRange: "15:00 – 15:30",
        module: "sports",
        plannedMinutes: 30,
        actualMinutes: 25,
        status: "completed",
      },
      {
        id: "r-exam-1",
        title: "Haftalık Konu Özeti Tarama",
        timeRange: "18:00 – 19:00",
        module: "exams",
        plannedMinutes: 60,
        actualMinutes: 0,
        status: "pending",
      },
    ],
    extraActivitiesCount: 1,
    mood: 4,
    reflectionTags: ["Dinlendirici gün"],
    note: "9 saatlik uyku zihinsel yorgunluğu tamamen aldı. Konu taramasını yarına taşıdım.",
  },
};

export type PresetSummarySeed = Omit<DailySummaryViewModel, "dateKey" | "sleep" | "macroBuckets">;

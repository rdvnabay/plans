import { addDaysToKey, toDateKey } from "./day-plan";

/**
 * Sınav hazırlığı alanının platformdan bağımsız iş mantığı: sınav formatları, net hesabı,
 * konu durumu, deneme trendi ve çalışma takvimi.
 */

export type ExamKind = "tyt" | "ayt" | "lgs" | "kpss";

export const EXAM_KINDS: readonly ExamKind[] = ["tyt", "ayt", "lgs", "kpss"];

export interface ExamSection {
  subjectId: string;
  name: string;
  /** Resmî oturumdaki soru sayısı. */
  questions: number;
}

export interface ExamDefinition {
  kind: ExamKind;
  label: string;
  title: string;
  /** Sınavı seçerken gösterilen kısa açıklama. */
  audience: string;
  /** Resmî oturum süresi (dk). */
  minutes: number;
  /** Kaç yanlışın bir doğruyu götürdüğü. */
  wrongPenalty: number;
  sections: readonly ExamSection[];
  /** Puan türü gibi hazır ders grupları (ör. AYT Sayısal). */
  presets?: readonly { label: string; subjectIds: readonly string[] }[];
}

const section = (subjectId: string, name: string, questions: number): ExamSection => ({ subjectId, name, questions });

export const EXAM_DEFINITIONS: Record<ExamKind, ExamDefinition> = {
  tyt: {
    kind: "tyt",
    label: "TYT",
    title: "Temel Yeterlilik Testi",
    audience: "YKS 1. oturum · 120 soru",
    minutes: 165,
    wrongPenalty: 4,
    sections: [
      section("tyt_turkce", "Türkçe", 40),
      section("tyt_sosyal", "Sosyal Bilimler", 20),
      section("tyt_mat", "Temel Matematik", 40),
      section("tyt_fen", "Fen Bilimleri", 20),
    ],
  },
  ayt: {
    kind: "ayt",
    label: "AYT",
    title: "Alan Yeterlilik Testleri",
    audience: "YKS 2. oturum · puan türüne göre",
    minutes: 180,
    wrongPenalty: 4,
    sections: [
      section("ayt_mat", "Matematik", 40),
      section("ayt_fizik", "Fizik", 14),
      section("ayt_kimya", "Kimya", 13),
      section("ayt_biyoloji", "Biyoloji", 13),
      section("ayt_edebiyat", "Türk Dili ve Edebiyatı", 24),
      section("ayt_tarih1", "Tarih-1", 10),
      section("ayt_cografya1", "Coğrafya-1", 6),
      section("ayt_tarih2", "Tarih-2", 11),
      section("ayt_cografya2", "Coğrafya-2", 11),
      section("ayt_felsefe", "Felsefe Grubu", 12),
      section("ayt_din", "Din Kültürü ve Ahlak Bilgisi", 6),
    ],
    presets: [
      { label: "Sayısal", subjectIds: ["ayt_mat", "ayt_fizik", "ayt_kimya", "ayt_biyoloji"] },
      { label: "Eşit ağırlık", subjectIds: ["ayt_mat", "ayt_edebiyat", "ayt_tarih1", "ayt_cografya1"] },
      {
        label: "Sözel",
        subjectIds: [
          "ayt_edebiyat",
          "ayt_tarih1",
          "ayt_cografya1",
          "ayt_tarih2",
          "ayt_cografya2",
          "ayt_felsefe",
          "ayt_din",
        ],
      },
    ],
  },
  lgs: {
    kind: "lgs",
    label: "LGS",
    title: "Liselere Geçiş Sınavı",
    audience: "8. sınıf · 90 soru",
    minutes: 155,
    wrongPenalty: 3,
    sections: [
      section("lgs_turkce", "Türkçe", 20),
      section("lgs_mat", "Matematik", 20),
      section("lgs_fen", "Fen Bilimleri", 20),
      section("lgs_inkilap", "T.C. İnkılap Tarihi ve Atatürkçülük", 10),
      section("lgs_din", "Din Kültürü ve Ahlak Bilgisi", 10),
      section("lgs_ingilizce", "İngilizce", 10),
    ],
  },
  kpss: {
    kind: "kpss",
    label: "KPSS",
    title: "Kamu Personeli Seçme Sınavı",
    audience: "Genel yetenek · genel kültür · 120 soru",
    minutes: 130,
    wrongPenalty: 4,
    sections: [
      section("kpss_turkce", "Türkçe", 30),
      section("kpss_matematik", "Matematik ve Geometri", 30),
      section("kpss_tarih", "Tarih", 27),
      section("kpss_cografya", "Coğrafya", 18),
      section("kpss_vatandaslik", "Vatandaşlık", 9),
      section("kpss_guncel", "Güncel Bilgiler", 6),
    ],
  },
};

export function isExamKind(value: unknown): value is ExamKind {
  return typeof value === "string" && (EXAM_KINDS as readonly string[]).includes(value);
}

/** ÖSYM/MEB net hesabı; net eksiye düşmez ve iki ondalığa yuvarlanır. */
export function calculateExamNet(kind: ExamKind, correct: number, incorrect: number): number {
  const net = correct - incorrect / EXAM_DEFINITIONS[kind].wrongPenalty;
  return Math.max(0, Math.round(net * 100) / 100);
}

export function findExamSection(kind: ExamKind, subjectIdOrName: string): ExamSection | undefined {
  return EXAM_DEFINITIONS[kind].sections.find(
    item => item.subjectId === subjectIdOrName || item.name === subjectIdOrName
  );
}

/** Puan türü gibi hazır ders grubunun (`preset.subjectIds`) API'den gelen derslerdeki gerçek `id` karşılıklarını çözer. */
export function resolvePresetSubjectIds(
  kind: ExamKind,
  presetSubjectIds: readonly string[],
  subjects: readonly { id: string; name: string }[]
): string[] {
  const sectionNames = new Set(
    presetSubjectIds.map(id => findExamSection(kind, id)?.name).filter((name): name is string => Boolean(name))
  );
  return subjects
    .filter(subject => presetSubjectIds.includes(subject.id) || sectionNames.has(subject.name))
    .map(subject => subject.id);
}

/** Soru sayısı bilinen bölümde boşu türetir; doğru + yanlış soru sayısını aşarsa `null`. */
export function deriveEmptyCount(questions: number, correct: number, incorrect: number): number | null {
  const empty = questions - correct - incorrect;
  return empty < 0 ? null : empty;
}

/** "Fizik: Kuvvet" gibi önekli konuları ve matematikteki geometri konularını gruplar. */
export function getTopicGroupName(subjectName: string, topicName: string): string | null {
  const prefix = /^([^:：]+)[:：]/.exec(topicName)?.[1]?.trim();
  if (prefix) return prefix;
  if (
    subjectName.toLocaleLowerCase("tr-TR").includes("matematik") &&
    /geometri|üçgen|dörtgen|çember|analitik/i.test(topicName)
  ) {
    return "Geometri";
  }
  return null;
}

export function getDisplayTopicName(topicName: string): string {
  return topicName.replace(/^[^:：]+[:：]\s*/, "");
}

export type TopicStatus = "new" | "needsWork" | "progressing" | "strong";

export const TOPIC_STATUS_LABELS: Record<TopicStatus, string> = {
  new: "Başlanmadı",
  needsWork: "Tekrar et",
  progressing: "Gelişiyor",
  strong: "İyi",
};

/** Doğru oranı güvenilir olsun diye en az bu kadar soru gerekir. */
export const MIN_QUESTIONS_FOR_ACCURACY = 10;

/**
 * Doğruluk = D / (D + Y). Boş hariç tutulur: çözülmeyen soru doğruluğu düşürmez.
 * Hiç doğru/yanlış yoksa `null`.
 */
export function accuracyOf(correct: number, incorrect: number): number | null {
  const answered = correct + incorrect;
  return answered > 0 ? correct / answered : null;
}

export function formatAccuracy(correct: number, incorrect: number): string {
  const accuracy = accuracyOf(correct, incorrect);
  return accuracy === null ? "—" : `%${Math.round(accuracy * 100)}`;
}

export function classifyTopic(
  progress?: { sessionCount: number; totalCount: number; correctCount: number; incorrectCount: number } | null
): TopicStatus {
  if (!progress || (progress.sessionCount === 0 && progress.totalCount === 0)) return "new";
  if (progress.totalCount < MIN_QUESTIONS_FOR_ACCURACY) return "progressing";
  const accuracy = accuracyOf(progress.correctCount, progress.incorrectCount);
  if (accuracy === null) return "progressing";
  if (accuracy < 0.6) return "needsWork";
  if (accuracy < 0.8) return "progressing";
  return "strong";
}

/** İki "YYYY-AA-GG" arasındaki takvim günü farkı (hedef geçmişteyse negatif). */
export function daysBetweenKeys(fromKey: string, toKey: string): number {
  const utc = (key: string) => {
    const [year = 1970, month = 1, day = 1] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((utc(toKey) - utc(fromKey)) / 86_400_000);
}

/**
 * Açıklanmış resmî sınav tarihleri. Yeni takvim ÖSYM/MEB tarafından duyurulunca güncellenir;
 * listede gelecek tarih yoksa kullanıcıdan kendi hedef tarihini girmesi istenir.
 */
export const OFFICIAL_EXAM_DATES: Record<ExamKind, readonly { date: string; label: string }[]> = {
  tyt: [{ date: "2026-06-20", label: "2026 YKS · TYT" }],
  ayt: [{ date: "2026-06-21", label: "2026 YKS · AYT" }],
  lgs: [{ date: "2026-06-13", label: "2026 LGS" }],
  kpss: [
    { date: "2026-10-25", label: "2026 KPSS Ortaöğretim" },
    { date: "2026-11-01", label: "2026 KPSS DHBT" },
  ],
};

export function nextOfficialExamDate(kind: ExamKind, todayKey: string): { date: string; label: string } | null {
  return OFFICIAL_EXAM_DATES[kind].find(item => item.date >= todayKey) ?? null;
}

// ─── Denemeler ────────────────────────────────────────────────

export type MockScope = "subject" | "topic" | "fullExam";

export interface MockExamLike {
  takenAt: string;
  scope: MockScope;
  totalNet: number;
  results: readonly { subjectId: string; subjectName: string; netScore: number; totalCount: number }[];
}

export interface MockTrendSummary {
  count: number;
  latestNet: number | null;
  /** Son deneme ile bir önceki arasındaki fark. */
  delta: number | null;
  bestNet: number | null;
  averageNet: number | null;
  /** Eskiden yeniye, grafik için. */
  points: { takenAt: string; net: number }[];
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Aynı kapsamdaki denemelerin (varsayılan: tam deneme) net gelişimi. */
export function summarizeMockTrend(mocks: readonly MockExamLike[], scope: MockScope = "fullExam"): MockTrendSummary {
  const ordered = mocks.filter(mock => mock.scope === scope).sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  if (ordered.length === 0) {
    return { count: 0, latestNet: null, delta: null, bestNet: null, averageNet: null, points: [] };
  }
  const nets = ordered.map(mock => mock.totalNet);
  const latestNet = nets[nets.length - 1]!;
  const previous = nets.length > 1 ? nets[nets.length - 2]! : null;
  return {
    count: ordered.length,
    latestNet,
    delta: previous === null ? null : round1(latestNet - previous),
    bestNet: Math.max(...nets),
    averageNet: round1(nets.reduce((sum, net) => sum + net, 0) / nets.length),
    points: ordered.map(mock => ({ takenAt: mock.takenAt, net: mock.totalNet })),
  };
}

export interface MockSubjectAverage {
  subjectId: string;
  subjectName: string;
  averageNet: number;
  latestNet: number;
  attempts: number;
}

/** Tam denemelerden ders bazında ortalama ve son net. */
export function mockSubjectAverages(mocks: readonly MockExamLike[]): MockSubjectAverage[] {
  const ordered = mocks.filter(mock => mock.scope === "fullExam").sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const bySubject = new Map<string, { subjectName: string; nets: number[] }>();
  for (const mock of ordered) {
    for (const result of mock.results) {
      if (result.totalCount === 0) continue;
      const entry = bySubject.get(result.subjectId) ?? { subjectName: result.subjectName, nets: [] };
      entry.nets.push(result.netScore);
      bySubject.set(result.subjectId, entry);
    }
  }
  return [...bySubject.entries()].map(([subjectId, { subjectName, nets }]) => ({
    subjectId,
    subjectName,
    averageNet: round1(nets.reduce((sum, net) => sum + net, 0) / nets.length),
    latestNet: nets[nets.length - 1]!,
    attempts: nets.length,
  }));
}

// ─── Çalışma takvimi ──────────────────────────────────────────

export interface ExamActivityDay {
  questions: number;
  minutes: number;
  mocks: number;
}

/** Konu çalışmalarını ve denemeleri yerel güne göre toplar. */
export function buildExamActivity(
  sessions: readonly { createdAt: string | Date; durationMinutes: number; totalCount?: number | null }[],
  mocks: readonly { takenAt: string; durationMinutes: number; results: readonly { totalCount: number }[] }[]
): Record<string, ExamActivityDay> {
  const days: Record<string, ExamActivityDay> = {};
  const day = (key: string) => (days[key] ??= { questions: 0, minutes: 0, mocks: 0 });
  for (const session of sessions) {
    const entry = day(toDateKey(new Date(session.createdAt)));
    entry.questions += session.totalCount ?? 0;
    entry.minutes += session.durationMinutes;
  }
  for (const mock of mocks) {
    const entry = day(toDateKey(new Date(mock.takenAt)));
    entry.questions += mock.results.reduce((sum, result) => sum + result.totalCount, 0);
    entry.minutes += mock.durationMinutes;
    entry.mocks += 1;
  }
  return days;
}

export type ActivityLevel = 0 | 1 | 2 | 3;

/** Takvim yoğunluğu: soru ve süreyi tek ölçekte birleştirir (1 dk ≈ 1 soru). */
export function activityLevel(day?: ExamActivityDay | null): ActivityLevel {
  if (!day) return 0;
  const score = day.questions + day.minutes + day.mocks * 60;
  if (score === 0) return 0;
  if (score < 45) return 1;
  if (score < 120) return 2;
  return 3;
}

/** Bugün (veya bugün henüz çalışılmadıysa dün) biten kesintisiz çalışma günü sayısı. */
export function examStreak(activity: Readonly<Record<string, ExamActivityDay>>, todayKey: string): number {
  const active = (key: string) => activityLevel(activity[key]) > 0;
  let cursor = active(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  let streak = 0;
  while (active(cursor)) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }
  return streak;
}

/** Bugünle biten son `count` günün anahtarları (eskiden yeniye). */
export function recentDateKeys(todayKey: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => addDaysToKey(todayKey, index - count + 1));
}

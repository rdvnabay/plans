import { addDaysToKey, fromDateKey, toDateKey } from "./day-plan";
import { accuracyOf, EXAM_DEFINITIONS, type ExamKind } from "./exam-prep";

/**
 * Sınav istatistikleri istemcide, kayıtlardan hesaplanır (dönem filtreleri, karşılaştırma, ders dağılımı)
 * ve deneme sonrası çıkarımlar üretilir. Saf fonksiyonlar; platformdan bağımsız.
 */

export type StatsRange = "7d" | "30d" | "90d" | "all";

export const STATS_RANGES: readonly { value: StatsRange; label: string; days: number | null }[] = [
  { value: "7d", label: "7 gün", days: 7 },
  { value: "30d", label: "30 gün", days: 30 },
  { value: "90d", label: "90 gün", days: 90 },
  { value: "all", label: "Tümü", days: null },
];

/** Konu çalışması kaydı (`subjectId` konu kimliğidir). */
export interface ExamLog {
  createdAt: string | Date;
  subjectId: string;
  durationMinutes: number;
  correctCount?: number | null;
  incorrectCount?: number | null;
  emptyCount?: number | null;
  totalCount?: number | null;
}

export interface LogTotals {
  logs: number;
  activeDays: number;
  minutes: number;
  questions: number;
  correct: number;
  incorrect: number;
  empty: number;
  /** D / (D + Y); yoksa `null`. */
  accuracy: number | null;
}

const logKey = (log: ExamLog) => toDateKey(new Date(log.createdAt));

function rangeDays(range: StatsRange): number | null {
  return STATS_RANGES.find(item => item.value === range)?.days ?? null;
}

/** Dönemin (bugün dahil) ilk günü; "Tümü" için `null`. */
export function rangeStartKey(range: StatsRange, todayKey: string): string | null {
  const days = rangeDays(range);
  return days === null ? null : addDaysToKey(todayKey, -(days - 1));
}

export function filterLogs<T extends ExamLog>(logs: readonly T[], range: StatsRange, todayKey: string): T[] {
  const start = rangeStartKey(range, todayKey);
  return logs.filter(log => {
    const key = logKey(log);
    return key <= todayKey && (start === null || key >= start);
  });
}

export function totalsOf(logs: readonly ExamLog[]): LogTotals {
  const days = new Set<string>();
  const totals = { minutes: 0, questions: 0, correct: 0, incorrect: 0, empty: 0 };
  for (const log of logs) {
    days.add(logKey(log));
    const correct = log.correctCount ?? 0;
    const incorrect = log.incorrectCount ?? 0;
    const empty = log.emptyCount ?? 0;
    totals.minutes += log.durationMinutes;
    totals.correct += correct;
    totals.incorrect += incorrect;
    totals.empty += empty;
    totals.questions += log.totalCount ?? correct + incorrect + empty;
  }
  return {
    logs: logs.length,
    activeDays: days.size,
    ...totals,
    accuracy: accuracyOf(totals.correct, totals.incorrect),
  };
}

/** Seçili dönem ve hemen önceki eşit uzunluktaki dönem ("Tümü" için önceki yok). */
export function compareRanges(
  logs: readonly ExamLog[],
  range: StatsRange,
  todayKey: string
): { current: LogTotals; previous: LogTotals | null } {
  const current = totalsOf(filterLogs(logs, range, todayKey));
  const days = rangeDays(range);
  if (days === null) return { current, previous: null };
  const previousEnd = addDaysToKey(todayKey, -days);
  const previousStart = addDaysToKey(previousEnd, -(days - 1));
  const previous = totalsOf(
    logs.filter(log => {
      const key = logKey(log);
      return key >= previousStart && key <= previousEnd;
    })
  );
  return { current, previous };
}

export interface StatsBucket extends Omit<LogTotals, "logs" | "activeDays"> {
  key: string;
  label: string;
}

const WEEKDAYS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

const weekStartKey = (key: string) => addDaysToKey(key, -((fromDateKey(key).getDay() + 6) % 7));
const shortDate = (key: string) => `${fromDateKey(key).getDate()} ${MONTHS[fromDateKey(key).getMonth()]}`;

/**
 * Grafik sütunları: 7 gün → gün gün, 30/90 gün → hafta hafta (Pazartesi başlangıçlı), Tümü → son 12 ay.
 * Kaydı olmayan sütunlar da yer alır; boşluk da bilgidir.
 */
export function bucketLogs(logs: readonly ExamLog[], range: StatsRange, todayKey: string): StatsBucket[] {
  const keys: { key: string; label: string; match: (dayKey: string) => boolean }[] = [];
  if (range === "7d") {
    for (let offset = 6; offset >= 0; offset -= 1) {
      const key = addDaysToKey(todayKey, -offset);
      keys.push({ key, label: WEEKDAYS[fromDateKey(key).getDay()]!, match: dayKey => dayKey === key });
    }
  } else if (range === "all") {
    const today = fromDateKey(todayKey);
    for (let offset = 11; offset >= 0; offset -= 1) {
      const month = new Date(today.getFullYear(), today.getMonth() - offset, 1, 12);
      const prefix = toDateKey(month).slice(0, 7);
      keys.push({ key: prefix, label: MONTHS[month.getMonth()]!, match: dayKey => dayKey.startsWith(prefix) });
    }
  } else {
    const start = rangeStartKey(range, todayKey)!;
    for (let week = weekStartKey(start); week <= todayKey; week = addDaysToKey(week, 7)) {
      const end = addDaysToKey(week, 6);
      keys.push({
        key: week,
        label: shortDate(week < start ? start : week),
        match: dayKey => dayKey >= week && dayKey <= end && dayKey >= start,
      });
    }
  }
  const inRange = range === "all" ? logs : filterLogs(logs, range, todayKey);
  return keys.map(({ key, label, match }) => {
    const { logs: _logs, activeDays: _days, ...totals } = totalsOf(inRange.filter(log => match(logKey(log))));
    return { key, label, ...totals };
  });
}

/** Takvim görünümünde "Tümü" için gösterilen hafta sayısı. */
export const CALENDAR_ALL_WEEKS = 13;

export interface CalendarWeek {
  /** Haftanın Pazartesi'si. */
  start: string;
  /** Pazartesi → Pazar 7 gün; dönem dışı ya da gelecekteki günler `inRange: false`. */
  days: { key: string; inRange: boolean }[];
}

/**
 * Dönemle hizalı takvim: seçili dönemin günlerini Pazartesi başlangıçlı haftalara böler (eskiden yeniye).
 * Grafik ve tablo ile aynı dönemi gösterir; "Tümü" son 13 haftadır.
 */
export function calendarWeeks(range: StatsRange, todayKey: string): CalendarWeek[] {
  const start =
    range === "all" ? addDaysToKey(todayKey, -(CALENDAR_ALL_WEEKS * 7 - 1)) : rangeStartKey(range, todayKey)!;
  const weeks: CalendarWeek[] = [];
  for (let week = weekStartKey(start); week <= todayKey; week = addDaysToKey(week, 7)) {
    weeks.push({
      start: week,
      days: Array.from({ length: 7 }, (_, index) => {
        const key = addDaysToKey(week, index);
        return { key, inRange: key >= start && key <= todayKey };
      }),
    });
  }
  return weeks;
}

export interface SubjectStats extends Omit<LogTotals, "logs" | "activeDays"> {
  subjectId: string;
  subjectName: string;
}

/** Konu kayıtlarını derse toplar (konu → ders eşlemesi müfredattan gelir); en çok soru çözülen ders başta. */
export function subjectBreakdown(
  logs: readonly ExamLog[],
  topicToSubject: ReadonlyMap<string, { id: string; name: string }>
): SubjectStats[] {
  const groups = new Map<string, { subject: { id: string; name: string }; logs: ExamLog[] }>();
  for (const log of logs) {
    const subject = topicToSubject.get(log.subjectId);
    if (!subject) continue;
    const group = groups.get(subject.id) ?? { subject, logs: [] };
    group.logs.push(log);
    groups.set(subject.id, group);
  }
  return [...groups.values()]
    .map(({ subject, logs: subjectLogs }) => {
      const { logs: _logs, activeDays: _days, ...totals } = totalsOf(subjectLogs);
      return { subjectId: subject.id, subjectName: subject.name, ...totals };
    })
    .sort((a, b) => b.questions - a.questions || b.minutes - a.minutes);
}

// ─── Deneme çıkarımları ───────────────────────────────────────

export interface MockResultLike {
  subjectName: string;
  topicName?: string | null;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  totalCount: number;
  netScore: number;
}

/** Yanlışların götürdüğü net: Y / k. */
export function netLostToWrongs(kind: ExamKind, incorrect: number): number {
  return Math.round((incorrect / EXAM_DEFINITIONS[kind].wrongPenalty) * 100) / 100;
}

/**
 * Potansiyel net: net + dikkatHatası × (1 + 1/k). Dikkat hatası bir yanlışı doğruya çevirir:
 * hem kaybedilen 1/k geri gelir hem 1 doğru eklenir.
 */
export function potentialNet(kind: ExamKind, net: number, attentionErrors: number): number {
  const k = EXAM_DEFINITIONS[kind].wrongPenalty;
  return Math.round((net + attentionErrors * (1 + 1 / k)) * 100) / 100;
}

/** Aynı türdeki son en çok 5 denemenin ortalaması ile fark. */
export function compareToRecent(
  net: number,
  previousNets: readonly number[]
): { average: number; diff: number } | null {
  const recent = previousNets.slice(-5);
  if (recent.length === 0) return null;
  const average = Math.round((recent.reduce((sum, value) => sum + value, 0) / recent.length) * 10) / 10;
  return { average, diff: Math.round((net - average) * 10) / 10 };
}

const formatNumber = (value: number) => value.toLocaleString("tr-TR", { maximumFractionDigits: 2 });

/**
 * Denemeden 2–3 yargısız çıkarım: kurtarılabilir net, en çok net kaçan ders, boş oranı.
 * Kötü sonuç "hata" değil "bilgi" olarak sunulur.
 */
export function mockInsights(kind: ExamKind, results: readonly MockResultLike[]): string[] {
  const totals = results.reduce(
    (sum, item) => ({
      incorrect: sum.incorrect + item.incorrectCount,
      empty: sum.empty + item.emptyCount,
      total: sum.total + item.totalCount,
    }),
    { incorrect: 0, empty: 0, total: 0 }
  );
  const insights: string[] = [];
  if (totals.incorrect > 0) {
    insights.push(
      `Yanlışlar ${formatNumber(netLostToWrongs(kind, totals.incorrect))} net götürdü; bunlar kurtarılabilir netler.`
    );
  }
  if (results.length > 1) {
    const k = EXAM_DEFINITIONS[kind].wrongPenalty;
    const ranked = results
      .map(item => ({
        name: item.topicName ?? item.subjectName,
        missed: item.incorrectCount * (1 + 1 / k) + item.emptyCount,
      }))
      .sort((a, b) => b.missed - a.missed);
    const top = ranked[0];
    if (top && top.missed > 0)
      insights.push(`En çok net ${top.name} bölümünde kaçtı (${formatNumber(Math.round(top.missed * 10) / 10)} net).`);
  }
  if (totals.total > 0 && totals.empty / totals.total >= 0.2) {
    insights.push(
      `Boş oranı %${Math.round((totals.empty / totals.total) * 100)}; boş kalan konular tekrar listen için iyi bir başlangıç.`
    );
  }
  if (insights.length === 0 && totals.total > 0) {
    insights.push("Yanlış ve boş yok; bu seviyeyi korumak için düzenli deneme yeterli.");
  }
  return insights.slice(0, 3);
}

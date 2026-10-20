import type { StudySession, SubjectProgress, DailyStats, WeeklyReport } from "./domain-types";

// ─── Progress Hesaplama ───────────────────────────────────────

/**
 * Verilen seanslardan konu bazlı istatistikleri hesaplar.
 * Pure function — test edilebilir, bağımlılık yok.
 */
export function calculateSubjectProgress(
  sessions: StudySession[],
  subjectId: string
): Omit<SubjectProgress, keyof { id: string; createdAt: Date; updatedAt: Date; userId: string }> {
  const filtered = sessions.filter(s => s.subjectId === subjectId);

  const totalMinutes = filtered.reduce((sum, s) => sum + s.durationMinutes, 0);
  const correctCount = filtered.reduce((sum, s) => sum + (s.correctCount ?? 0), 0);
  const totalCount = filtered.reduce((sum, s) => sum + (s.totalCount ?? 0), 0);
  const sessionCount = filtered.length;
  const lastStudiedAt = filtered.length
    ? new Date(Math.max(...filtered.map(s => new Date(s.createdAt).getTime())))
    : new Date();

  const masteryScore = computeMasteryScore({ totalMinutes, correctCount, totalCount, sessionCount });

  return {
    moduleType: filtered[0]?.moduleType ?? "exam",
    subjectId,
    subjectName: filtered[0]?.subjectName ?? "",
    totalMinutes,
    sessionCount,
    correctCount,
    totalCount,
    lastStudiedAt,
    masteryScore,
    nextReviewAt: computeNextReview(lastStudiedAt, masteryScore),
  };
}

/**
 * Ustalık skoru: süre (40%) + doğruluk (40%) + tekrar sıklığı (20%)
 */
export function computeMasteryScore(params: {
  totalMinutes: number;
  correctCount: number;
  totalCount: number;
  sessionCount: number;
}): number {
  const { totalMinutes, correctCount, totalCount, sessionCount } = params;

  // 120 dakika → 40 puan maks
  const durationScore = Math.min(40, (totalMinutes / 120) * 40);

  // Doğruluk oranı → 40 puan maks
  const accuracyScore = totalCount > 0 ? (correctCount / totalCount) * 40 : 0;

  // 5+ seans → 20 puan maks
  const frequencyScore = Math.min(20, (sessionCount / 5) * 20);

  return Math.round(durationScore + accuracyScore + frequencyScore);
}

/**
 * Spaced repetition: ustalık skoruna göre sonraki tekrar tarihi
 */
export function computeNextReview(lastStudied: Date, masteryScore: number): Date {
  // Düşük skor → kısa aralık, yüksek skor → uzun aralık
  const daysUntilReview =
    masteryScore < 30 ? 1 : masteryScore < 50 ? 3 : masteryScore < 70 ? 7 : masteryScore < 90 ? 14 : 30;

  const next = new Date(lastStudied);
  next.setDate(next.getDate() + daysUntilReview);
  return next;
}

// ─── Zayıf Nokta Analizi ─────────────────────────────────────

/**
 * En az çalışılan ve en düşük ustalık skoruna sahip konuları döner.
 * Rule-based öneri motoru.
 */
export function detectWeakAreas(
  progresses: Array<{
    subjectId: string;
    subjectName: string;
    totalMinutes: number;
    masteryScore: number;
    lastStudiedAt: Date;
  }>,
  topN = 3
): typeof progresses {
  const now = Date.now();

  return [...progresses]
    .map(p => {
      const daysSinceStudy = (now - new Date(p.lastStudiedAt).getTime()) / 86_400_000;
      // Bileşik zayıflık skoru: düşük ustalık + uzun süre çalışılmamış
      const weaknessScore = (100 - p.masteryScore) * 0.7 + Math.min(daysSinceStudy, 30) * 0.3;
      return { ...p, weaknessScore };
    })
    .sort((a, b) => b.weaknessScore - a.weaknessScore)
    .slice(0, topN);
}

// ─── Günlük İstatistikler ─────────────────────────────────────

/**
 * Seansları günlük istatistiklere dönüştürür.
 */
export function buildDailyStats(sessions: StudySession[]): DailyStats[] {
  const map = new Map<string, DailyStats>();

  for (const session of sessions) {
    const date = new Date(session.createdAt).toISOString().split("T")[0] as string;
    const existing = map.get(date) ?? {
      date,
      totalMinutes: 0,
      sessionCount: 0,
      moduleBreakdown: {},
    };

    existing.totalMinutes += session.durationMinutes;
    existing.sessionCount += 1;
    existing.moduleBreakdown[session.moduleType] =
      (existing.moduleBreakdown[session.moduleType] ?? 0) + session.durationMinutes;

    map.set(date, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Gün bazlı aktivite serisi (streak) hesaplar.
 */
export function calculateStreak(dailyStats: DailyStats[]): number {
  if (!dailyStats.length) return 0;

  const sortedDates = dailyStats
    .filter(d => d.totalMinutes > 0)
    .map(d => d.date)
    .sort()
    .reverse();

  let streak = 0;
  let expected = new Date().toISOString().split("T")[0] as string;

  for (const date of sortedDates) {
    if (date === expected) {
      streak++;
      const prev = new Date(expected);
      prev.setDate(prev.getDate() - 1);
      expected = prev.toISOString().split("T")[0] as string;
    } else {
      break;
    }
  }

  return streak;
}

// ─── SM-2 Spaced Repetition ───────────────────────────────────
type ReviewQuality = "easy" | "good" | "hard" | "again";

const QUALITY_MAP: Record<ReviewQuality, number> = {
  easy: 5,
  good: 4,
  hard: 2,
  again: 0,
};

export interface SM2Card {
  easinessFactor: number;
  interval: number;
  repetitions: number;
}

/**
 * SM-2 algoritması: tekrar kalitesine göre kartın yeni interval'ını hesaplar.
 */
export function applySM2(card: SM2Card, result: ReviewQuality): SM2Card {
  const q = QUALITY_MAP[result];
  let { easinessFactor, interval, repetitions } = card;

  if (q < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * easinessFactor);

    repetitions++;
  }

  easinessFactor = Math.max(1.3, easinessFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));

  return { easinessFactor, interval, repetitions };
}

import { useQuery } from "@tanstack/react-query";
import type { SportSessionDto } from "@personalhub/api-client";
import {
  describePageRange,
  describeQuestionResult,
  fromDateKey,
  moduleOfSessionType,
  type DayActivity,
  type StudySession,
} from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { usePendingRemovals, withoutPendingRemovals } from "@/features/activity/pendingRemovals";
import { activityQueryKey, dayKeyOf } from "@/features/modules/shared";
import { DISTANCE_BRANCHES, formatKm } from "@/features/sports/sportsStats";

export const activityKeys = {
  all: activityQueryKey,
  day: (dateKey: string) => [...activityQueryKey, "day", dateKey] as const,
};

/**
 * Seçili günün aktiviteleri. Alan kayıtları ortak kayıt tablosundan gelir; spor doğrudan spor kayıtlarından
 * alınır. Sunucu artık spor seansını günlükte antrenman tarihiyle tutup güncelleme/silmeyi yansıtıyor, ama
 * mesafe yalnız spor kaydında var ve eski sürümlerden kalan (silinmiş seansa ait, bağlanamamış) günlük
 * kayıtları listede görünmesin diye spor buradan okunur. "Geri al" süresi dolmamış silmeler listeden gizlenir.
 */
export function useDayActivities(dateKey: string, options: { enabled?: boolean } = {}) {
  const pendingRemovals = usePendingRemovals();
  return useQuery({
    queryKey: activityKeys.day(dateKey),
    enabled: options.enabled ?? true,
    queryFn: async (): Promise<DayActivity[]> => {
      const date = fromDateKey(dateKey);
      const [sessions, sports] = await Promise.all([
        mobileApi.getStudySessions(dateKey),
        mobileApi.getSportsCalendar(date.getFullYear(), date.getMonth() + 1),
      ]);
      const sportSessions = sports.data.days
        .flatMap(day => day.sessions)
        .filter(session => dayKeyOf(session.sessionDate) === dateKey);
      return [
        ...sessions.data.filter(session => moduleOfSessionType(session.moduleType) !== "sports").map(fromStudySession),
        ...sportSessions.map(fromSportSession),
      ];
    },
    select: items => withoutPendingRemovals(items, pendingRemovals),
  });
}

export function fromStudySession(session: StudySession): DayActivity {
  const module = moduleOfSessionType(session.moduleType);
  const detail =
    module === "exams"
      ? describeQuestionResult(session.correctCount, session.incorrectCount, session.emptyCount)
      : module === "library"
        ? describePageRange(session.startPage, session.endPage)
        : "";
  return {
    id: session.id,
    module,
    title: session.subjectName,
    occurredAt: new Date(session.createdAt).toISOString(),
    durationMinutes: session.durationMinutes,
    ...(detail ? { detail } : {}),
    // Sınav kaydı konu kimliği tutar, plan ders kimliği; bu yüzden sınavda yalnızca alan eşleşmesi yapılır.
    ...(module === "library" || module === "language" ? { refId: session.subjectId } : {}),
    ...amountOf(module, session),
    ...(session.planBlockId ? { planBlockId: session.planBlockId } : {}),
  };
}

/** Plan hedefine sayılan miktar: çözülen soru ya da okunan sayfa. */
function amountOf(module: DayActivity["module"], session: StudySession): Pick<DayActivity, "amount"> {
  if (module === "exams") {
    const total =
      session.totalCount ?? (session.correctCount ?? 0) + (session.incorrectCount ?? 0) + (session.emptyCount ?? 0);
    return total > 0 ? { amount: { unit: "questions", value: total } } : {};
  }
  const { startPage, endPage } = session;
  if (module === "library" && typeof startPage === "number" && typeof endPage === "number" && endPage > startPage) {
    return { amount: { unit: "pages", value: endPage - startPage } };
  }
  return {};
}

export function fromSportSession(session: SportSessionDto): DayActivity {
  const distance = DISTANCE_BRANCHES.has(session.branch) && session.distanceKm ? formatKm(session.distanceKm) : "";
  return {
    id: session.id,
    module: "sports",
    title: session.branch,
    occurredAt: session.sessionDate,
    durationMinutes: session.durationMinutes,
    ...(distance ? { detail: distance } : {}),
    refId: session.branch,
    ...(session.planBlockId ? { planBlockId: session.planBlockId } : {}),
  };
}

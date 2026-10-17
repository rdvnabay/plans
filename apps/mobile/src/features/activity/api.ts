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
 * kayıtları listede görünmesin diye spor buradan okunur.
 */
export function useDayActivities(dateKey: string) {
  return useQuery({
    queryKey: activityKeys.day(dateKey),
    queryFn: async (): Promise<DayActivity[]> => {
      const date = fromDateKey(dateKey);
      const [sessions, sports] = await Promise.all([
        mobileApi.getStudySessions(dateKey),
        mobileApi.getSportsCalendar(date.getFullYear(), date.getMonth() + 1),
      ]);
      const sportSessions = sports.data.days.flatMap(day => day.sessions).filter(session => dayKeyOf(session.sessionDate) === dateKey);
      return [
        ...sessions.data.filter(session => moduleOfSessionType(session.moduleType) !== "sports").map(fromStudySession),
        ...sportSessions.map(fromSportSession),
      ];
    },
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
  };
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
  };
}

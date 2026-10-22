import { useQuery } from "@tanstack/react-query";
import { moduleOfSessionType, type StudySession } from "@personalhub/shared";
import { mobileApi } from "@/api/client";

export const weeklyReviewKeys = {
  activity: (start: string, end: string) => ["weekly-review", "activity", start, end] as const,
  goals: ["weekly-review", "goals"] as const,
};

export type WeeklyActivitySummary = { minutes: number; sessions: number };

export function useWeeklyActivitySummary(dateKeys: readonly string[]) {
  const start = dateKeys[0] ?? "";
  const end = dateKeys.at(-1) ?? "";
  return useQuery({
    queryKey: weeklyReviewKeys.activity(start, end),
    enabled: dateKeys.length > 0,
    queryFn: async (): Promise<WeeklyActivitySummary> => {
      const months = [...new Set(dateKeys.map(key => key.slice(0, 7)))];
      const [sessionsByDay, sportsCalendars] = await Promise.all([
        Promise.all(dateKeys.map(key => mobileApi.getStudySessions(key))),
        Promise.all(
          months.map(month => {
            const [year, monthNumber] = month.split("-").map(Number);
            return mobileApi.getSportsCalendar(year, monthNumber);
          })
        ),
      ]);
      const studySessions = sessionsByDay
        .flatMap(result => result.data)
        .filter((session: StudySession) => moduleOfSessionType(session.moduleType) !== "sports");
      const sportDays = sportsCalendars.flatMap(result => result.data.days).filter(day => dateKeys.includes(day.date));
      return {
        minutes:
          studySessions.reduce((sum, session) => sum + session.durationMinutes, 0) +
          sportDays.reduce((sum, day) => sum + day.totalMinutes, 0),
        sessions: studySessions.length + sportDays.reduce((sum, day) => sum + day.sessionCount, 0),
      };
    },
  });
}

export function useWeeklyGoals() {
  return useQuery({
    queryKey: weeklyReviewKeys.goals,
    queryFn: async () => (await mobileApi.getGoals()).data.goals,
  });
}

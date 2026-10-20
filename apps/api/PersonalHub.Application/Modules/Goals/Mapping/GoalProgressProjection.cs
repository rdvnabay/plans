using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Goals.Mapping;

internal static class GoalProgressProjection
{
    private static readonly IReadOnlyDictionary<string, ModuleType> ModuleTypes =
        new Dictionary<string, ModuleType>(StringComparer.OrdinalIgnoreCase)
        {
            ["exam"] = ModuleType.Exam,
            ["library"] = ModuleType.Library,
            ["sports"] = ModuleType.Sports,
            ["islam"] = ModuleType.Islam,
            ["language"] = ModuleType.Language,
            ["tech"] = ModuleType.Tech
        };

    public static GoalDto ToDto(Goal goal, IReadOnlyCollection<StudySession> sessions, IReadOnlyCollection<SportSession> sportSessions, TimeProvider timeProvider, string timeZoneId)
    {
        var now = PersonalHubTime.LocalNow(timeProvider, timeZoneId);
        var periodStart = goal.PeriodType == GoalPeriods.Monthly
            ? new DateTime(now.Year, now.Month, 1)
            : now.Date.AddDays(-(((int)now.DayOfWeek + 6) % 7));

        var isSportsGoal = string.Equals(goal.ModuleKey, "sports", StringComparison.OrdinalIgnoreCase);
        var moduleType = ModuleTypes.GetValueOrDefault(goal.ModuleKey);
        var currentMinutes = SumMinutes(periodStart, now.Date.AddDays(1));

        var firstEligibleDate = PersonalHubTime.LocalDate(goal.CreatedAt, timeZoneId);
        var periodHistory = new List<GoalPeriodHistoryDto>();
        var historyStart = periodStart;
        for (var index = 0; index < 6; index++)
        {
            historyStart = goal.PeriodType == GoalPeriods.Monthly
                ? historyStart.AddMonths(-1)
                : historyStart.AddDays(-7);
            var historyEnd = goal.PeriodType == GoalPeriods.Monthly ? historyStart.AddMonths(1) : historyStart.AddDays(7);
            if (historyEnd <= firstEligibleDate) break;

            var completedMinutes = SumMinutes(historyStart, historyEnd);
            var percentage = goal.TargetMinutes > 0
                ? Math.Min(100.0, completedMinutes * 100.0 / goal.TargetMinutes)
                : 0;
            periodHistory.Add(new GoalPeriodHistoryDto(
                historyStart.ToString("yyyy-MM-dd"), goal.TargetMinutes, completedMinutes,
                Math.Round(percentage, 1), percentage >= 100));
        }

        var progressPercent = goal.TargetMinutes > 0
            ? Math.Min(100.0, currentMinutes * 100.0 / goal.TargetMinutes)
            : 0;

        return new GoalDto(
            goal.Id.ToString(),
            goal.ModuleKey,
            goal.ModuleName,
            goal.Title,
            goal.PeriodType,
            goal.TargetMinutes,
            currentMinutes,
            Math.Round(progressPercent, 1),
            progressPercent >= 100,
            goal.CreatedAt.ToString("O"),
            periodHistory);

        int SumMinutes(DateTime start, DateTime endExclusive) => isSportsGoal
            ? sportSessions
                .Where(session => session.UserId == goal.UserId &&
                    PersonalHubTime.LocalDate(session.SessionDate, timeZoneId) >= start &&
                    PersonalHubTime.LocalDate(session.SessionDate, timeZoneId) < endExclusive)
                .Sum(session => session.DurationMinutes)
            : sessions
                .Where(session => session.UserId == goal.UserId &&
                    session.ModuleType == moduleType &&
                    PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) >= start &&
                    PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) < endExclusive)
                .Sum(session => session.DurationMinutes);
    }
}

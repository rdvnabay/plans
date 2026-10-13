using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Time;

namespace PersonalHub.Application.Modules.Goals;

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

    public static GoalDto ToDto(Goal goal, IReadOnlyCollection<StudySession> sessions, TimeProvider timeProvider, string timeZoneId)
    {
        var now = PersonalHubTime.LocalNow(timeProvider, timeZoneId);
        var periodStart = goal.PeriodType == "monthly"
            ? new DateTime(now.Year, now.Month, 1)
            : now.Date.AddDays(-(((int)now.DayOfWeek + 6) % 7));

        var moduleType = ModuleTypes.GetValueOrDefault(goal.ModuleKey);
        var currentMinutes = sessions
            .Where(session => session.UserId == goal.UserId &&
                session.ModuleType == moduleType &&
                PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) >= periodStart)
            .Sum(session => session.DurationMinutes);

        var firstEligibleDate = PersonalHubTime.LocalDate(goal.CreatedAt, timeZoneId);
        var periodHistory = new List<GoalPeriodHistoryDto>();
        var historyStart = periodStart;
        for (var index = 0; index < 6; index++)
        {
            historyStart = goal.PeriodType == "monthly"
                ? historyStart.AddMonths(-1)
                : historyStart.AddDays(-7);
            var historyEnd = goal.PeriodType == "monthly" ? historyStart.AddMonths(1) : historyStart.AddDays(7);
            if (historyEnd <= firstEligibleDate) break;

            var completedMinutes = sessions
                .Where(session => session.UserId == goal.UserId &&
                    session.ModuleType == moduleType &&
                    PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) >= historyStart &&
                    PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) < historyEnd)
                .Sum(session => session.DurationMinutes);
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
    }
}

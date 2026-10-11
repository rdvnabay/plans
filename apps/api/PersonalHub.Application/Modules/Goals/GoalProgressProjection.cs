using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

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

    public static GoalDto ToDto(Goal goal, IReadOnlyCollection<StudySession> sessions)
    {
        var now = DateTime.UtcNow;
        var periodStart = goal.PeriodType == "monthly"
            ? new DateTime(now.Year, now.Month, 1)
            : now.AddDays(-(int)now.DayOfWeek);

        var moduleType = ModuleTypes.GetValueOrDefault(goal.ModuleKey);
        var currentMinutes = sessions
            .Where(session => session.UserId == goal.UserId &&
                session.ModuleType == moduleType &&
                session.CreatedAt >= periodStart)
            .Sum(session => session.DurationMinutes);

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
            goal.CreatedAt.ToString("O"));
    }
}

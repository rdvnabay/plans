using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Time;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Internal;

internal sealed class ExamGoalProgressLoader(
    IExamRepository examRepository,
    IExamStudySessionReader sessionReader,
    IExamTimeZoneProvider timeZoneProvider,
    TimeProvider timeProvider)
{
    public async Task<ExamGoalProgressContext> LoadAsync(
        string userId,
        ExamType examType,
        IReadOnlyList<ExamGoal> goals,
        CancellationToken cancellationToken,
        IReadOnlyList<ExamSubject>? curriculum = null)
    {
        var loadedCurriculum = curriculum ?? await examRepository.GetCurriculumAsync(examType, userId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        var localNow = ExamsTime.LocalNow(timeProvider, timeZoneId);
        var sessions = await LoadSessionsAsync(userId, goals, localNow, timeZoneId, cancellationToken);
        var mockExams = await examRepository.GetMockExamsAsync(userId, examType, cancellationToken);

        return new ExamGoalProgressContext(loadedCurriculum, sessions, mockExams, timeZoneId, localNow);
    }

    private async Task<IReadOnlyList<ExamStudySession>> LoadSessionsAsync(
        string userId,
        IReadOnlyList<ExamGoal> goals,
        DateTime localNow,
        string timeZoneId,
        CancellationToken cancellationToken)
    {
        var sessionGoals = goals
            .Where(goal => goal.Metric != ExamGoalMetric.Net || goal.Scope == ExamGoalScope.Topic)
            .ToList();
        if (sessionGoals.Count == 0)
            return [];

        if (sessionGoals.Any(goal => goal.Period == ExamGoalPeriod.Overall && goal.Scope == ExamGoalScope.Topic))
            return await sessionReader.GetAllExamSessionsAsync(userId, cancellationToken);

        var earliestLocalStart = sessionGoals
            .Select(goal => ResolveLocalStart(goal.Period, localNow) ?? localNow.Date)
            .Min();
        var sinceUtc = ExamsTime.LocalStartOfDayUtc(earliestLocalStart, timeZoneId);
        return await sessionReader.GetExamSessionsSinceAsync(userId, sinceUtc, cancellationToken);
    }

    public static DateTime? ResolveLocalStart(ExamGoalPeriod period, DateTime localNow) => period switch
    {
        ExamGoalPeriod.Daily => localNow.Date,
        ExamGoalPeriod.Weekly => localNow.Date.AddDays(-(((int)localNow.Date.DayOfWeek + 6) % 7)),
        ExamGoalPeriod.Monthly => new DateTime(localNow.Year, localNow.Month, 1),
        _ => null
    };
}

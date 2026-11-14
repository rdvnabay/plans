using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Internal;
using PersonalHub.Modules.Exams.Application.Time;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Mapping;

internal static class ExamGoalProgressProjection
{
    public static ExamGoalDto ToDto(ExamGoal goal, ExamGoalProgressContext context)
    {
        var subject = goal.SubjectId.HasValue
            ? context.Curriculum.FirstOrDefault(item => item.Id == goal.SubjectId.Value)
            : null;
        var topic = goal.TopicId.HasValue
            ? subject?.Topics.FirstOrDefault(item => item.Id == goal.TopicId.Value)
            : null;

        var start = ExamGoalProgressLoader.ResolveLocalStart(goal.Period, context.LocalNow);
        var endExclusive = context.LocalNow.Date.AddDays(1);
        var currentValue = CalculateCurrentValue(goal, context, subject, start, endExclusive);
        var progressPercent = goal.TargetValue > 0
            ? Math.Min(100.0, Math.Round(currentValue * 100.0 / goal.TargetValue, 1))
            : 0.0;

        return new ExamGoalDto(
            goal.Id.Value,
            ExamMappings.ToContract(goal.ExamType),
            ExamMappings.ToContract(goal.Period),
            ExamMappings.ToContract(goal.Metric),
            ExamMappings.ToContract(goal.Scope),
            goal.SubjectId?.Value,
            subject?.Name,
            goal.TopicId?.Value,
            topic?.Name,
            goal.TargetValue,
            currentValue,
            progressPercent,
            goal.TargetValue > 0 && currentValue >= goal.TargetValue,
            goal.CreatedAt,
            goal.UpdatedAt);
    }

    private static double CalculateCurrentValue(
        ExamGoal goal,
        ExamGoalProgressContext context,
        ExamSubject? subject,
        DateTime? start,
        DateTime endExclusive)
    {
        var topicIds = ResolveScopedTopicIds(goal, context.Curriculum, subject);
        var scopedSessions = context.Sessions
            .Where(session => topicIds.Contains(session.SubjectId)
                && IsLocalDateInRange(session.CreatedAt, start, endExclusive, context.TimeZoneId))
            .ToList();
        var scopedMocks = context.MockExams
            .Where(mock => IsLocalDateInRange(mock.TakenAt, start, endExclusive, context.TimeZoneId))
            .ToList();

        return goal.Metric switch
        {
            ExamGoalMetric.Questions => SumQuestions(goal, scopedSessions, scopedMocks),
            ExamGoalMetric.DurationMinutes => SumMinutes(goal, scopedSessions, scopedMocks),
            ExamGoalMetric.Net => LatestNet(goal, scopedSessions, scopedMocks),
            _ => 0
        };
    }

    private static HashSet<string> ResolveScopedTopicIds(
        ExamGoal goal,
        IReadOnlyList<ExamSubject> curriculum,
        ExamSubject? subject)
    {
        if (goal.Scope == ExamGoalScope.Exam)
            return curriculum.SelectMany(item => item.Topics).Select(topic => topic.Id.ToString()).ToHashSet(StringComparer.Ordinal);

        if (goal.Scope == ExamGoalScope.Subject && subject is not null)
            return subject.Topics.Select(topic => topic.Id.ToString()).ToHashSet(StringComparer.Ordinal);

        if (goal.Scope == ExamGoalScope.Topic && goal.TopicId.HasValue)
            return [goal.TopicId.Value.ToString()];

        return [];
    }

    private static bool IsLocalDateInRange(DateTime utcInstant, DateTime? start, DateTime endExclusive, string timeZoneId)
    {
        var localDate = ExamsTime.LocalDate(utcInstant, timeZoneId);
        return (!start.HasValue || localDate >= start.Value) && localDate < endExclusive;
    }

    private static double SumQuestions(
        ExamGoal goal,
        IReadOnlyList<ExamStudySession> sessions,
        IReadOnlyList<MockExam> mocks)
    {
        var sessionQuestions = sessions.Sum(SessionQuestionCount);
        var mockQuestions = goal.Scope switch
        {
            ExamGoalScope.Exam => mocks.SelectMany(mock => mock.Results).Sum(result => result.TotalCount),
            ExamGoalScope.Subject => mocks.SelectMany(mock => mock.Results)
                .Where(result => result.SubjectId == goal.SubjectId)
                .Sum(result => result.TotalCount),
            ExamGoalScope.Topic => mocks.SelectMany(mock => mock.Results)
                .Where(result => result.TopicId == goal.TopicId)
                .Sum(result => result.TotalCount),
            _ => 0
        };

        return sessionQuestions + mockQuestions;
    }

    private static double SumMinutes(
        ExamGoal goal,
        IReadOnlyList<ExamStudySession> sessions,
        IReadOnlyList<MockExam> mocks)
    {
        var sessionMinutes = sessions.Sum(session => session.DurationMinutes);
        var mockMinutes = goal.Scope switch
        {
            ExamGoalScope.Exam => mocks.Sum(mock => mock.DurationMinutes),
            ExamGoalScope.Subject => mocks.SelectMany(mock => mock.Results)
                .Where(result => result.SubjectId == goal.SubjectId)
                .Sum(result => result.DurationMinutes),
            ExamGoalScope.Topic => mocks.SelectMany(mock => mock.Results)
                .Where(result => result.TopicId == goal.TopicId)
                .Sum(result => result.DurationMinutes),
            _ => 0
        };

        return sessionMinutes + mockMinutes;
    }

    private static double LatestNet(
        ExamGoal goal,
        IReadOnlyList<ExamStudySession> sessions,
        IReadOnlyList<MockExam> mocks)
    {
        var orderedMocks = mocks
            .OrderByDescending(mock => mock.TakenAt)
            .ThenByDescending(mock => mock.CreatedAt)
            .ToList();

        if (goal.Scope == ExamGoalScope.Exam)
            return orderedMocks.FirstOrDefault(mock => mock.Scope == MockExamScope.FullExam)?.TotalNet ?? 0;

        if (goal.Scope == ExamGoalScope.Subject)
        {
            var latestSubjectResult = orderedMocks
                .Where(mock => mock.Scope != MockExamScope.Topic)
                .SelectMany(mock => mock.Results)
                .FirstOrDefault(result => result.SubjectId == goal.SubjectId && result.TopicId is null && result.TotalCount > 0);
            return latestSubjectResult?.NetScore ?? 0;
        }

        return LatestTopicNet(goal.ExamType, goal.TopicId, sessions, orderedMocks);
    }

    private static double LatestTopicNet(
        ExamType examType,
        ExamTopicId? topicId,
        IReadOnlyList<ExamStudySession> sessions,
        IReadOnlyList<MockExam> orderedMocks)
    {
        var latestSession = sessions
            .Where(session =>
                SessionQuestionCount(session) > 0 &&
                (session.CorrectCount.HasValue || session.IncorrectCount.HasValue))
            .OrderByDescending(session => session.CreatedAt)
            .FirstOrDefault();

        var latestMock = orderedMocks
            .Select(mock => new
            {
                mock.TakenAt,
                Result = mock.Results.FirstOrDefault(result => result.TopicId == topicId && result.TotalCount > 0)
            })
            .FirstOrDefault(entry => entry.Result is not null);

        if (latestSession is null && latestMock?.Result is null)
            return 0;

        if (latestSession is not null && (latestMock is null || latestSession.CreatedAt >= latestMock.TakenAt))
            return ExamNetRule.Calculate(examType, latestSession.CorrectCount ?? 0, latestSession.IncorrectCount ?? 0);

        return latestMock!.Result!.NetScore;
    }

    private static int SessionQuestionCount(ExamStudySession session) =>
        session.TotalCount ?? ((session.CorrectCount ?? 0) + (session.IncorrectCount ?? 0) + (session.EmptyCount ?? 0));
}

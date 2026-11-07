using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Queries.GetSummary;

internal sealed class GetExamSummaryQueryHandler(
    IExamRepository exams,
    IExamStudySessionReader sessions) : IQueryHandler<GetExamSummaryQuery, ExamSummaryResponse>
{
    public async Task<ExamSummaryResponse> HandleAsync(
        GetExamSummaryQuery query,
        CancellationToken cancellationToken = default)
    {
        var examType = ExamMappings.ToDomain(query.ExamType);
        var subjects = await exams.GetCurriculumAsync(examType, query.UserId, cancellationToken);
        var topicIds = subjects.SelectMany(subject => subject.Topics).Select(topic => topic.Id.ToString()).ToHashSet(StringComparer.Ordinal);
        var examSessions = (await sessions.GetAllExamSessionsAsync(query.UserId, cancellationToken))
            .Where(session => topicIds.Contains(session.SubjectId))
            .ToList();
        var progresses = subjects.SelectMany(subject => subject.Topics.Select(topic =>
        {
            var topicSessions = examSessions.Where(session => session.SubjectId == topic.Id.ToString()).ToList();
            var minutes = topicSessions.Sum(session => session.DurationMinutes);
            var correct = topicSessions.Sum(session => session.CorrectCount ?? 0);
            var incorrect = topicSessions.Sum(session => session.IncorrectCount ?? 0);
            var total = topicSessions.Sum(session => session.TotalCount ?? ((session.CorrectCount ?? 0) + (session.IncorrectCount ?? 0)) + (session.EmptyCount ?? 0));
            var accuracy = total > 0 ? Math.Round((double)correct / total * 100, 1) : 0;
            var mastery = Math.Min(40, (int)(minutes / 120d * 40))
                + (total > 0 ? (int)(accuracy / 100d * 40) : 0)
                + Math.Min(20, topicSessions.Count * 4);

            return new ExamProgressDto(
                subject.Id.Value,
                subject.Name,
                topic.Id.Value,
                topic.Name,
                minutes,
                topicSessions.Count,
                correct,
                incorrect,
                total,
                ExamNetRule.Calculate(examType, correct, incorrect),
                accuracy,
                mastery,
                topicSessions.Count == 0 ? null : topicSessions.Max(session => session.CreatedAt));
        })).ToList();

        var totalMinutes = progresses.Sum(item => item.TotalMinutes);
        var totalQuestions = progresses.Sum(item => item.TotalCount);
        var totalCorrect = progresses.Sum(item => item.CorrectCount);
        var totalIncorrect = progresses.Sum(item => item.IncorrectCount);
        var overallAccuracy = totalQuestions > 0 ? Math.Round((double)totalCorrect / totalQuestions * 100, 1) : 0;

        return new ExamSummaryResponse(
            query.ExamType,
            totalMinutes,
            totalQuestions,
            totalCorrect,
            totalIncorrect,
            ExamNetRule.Calculate(examType, totalCorrect, totalIncorrect),
            overallAccuracy,
            progresses,
            progresses.OrderBy(item => item.MasteryScore).Take(4).ToList());
    }
}

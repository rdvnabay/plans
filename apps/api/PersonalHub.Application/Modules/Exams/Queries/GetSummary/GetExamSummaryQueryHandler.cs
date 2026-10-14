using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Exams;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams.Queries.GetSummary;

public sealed class GetExamSummaryQueryHandler(IExamRepository exams, IStudySessionRepository sessions)
{
    public async Task<ExamSummaryResponse> HandleAsync(GetExamSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var subjects = await exams.GetCurriculumAsync(query.ExamType, query.UserId, cancellationToken);
        var topicIds = subjects.SelectMany(subject => subject.Topics).Select(topic => topic.Id).ToHashSet(StringComparer.Ordinal);
        var examSessions = (await sessions.GetAllAsync(query.UserId, cancellationToken))
            .Where(session => session.ModuleType == ModuleType.Exam && topicIds.Contains(session.SubjectId))
            .ToList();
        var wrongRatio = query.ExamType == ExamType.Lgs ? 3d : 4d;
        var progresses = subjects.SelectMany(subject => subject.Topics.Select(topic =>
        {
            var topicSessions = examSessions.Where(session => session.SubjectId == topic.Id).ToList();
            var minutes = topicSessions.Sum(session => session.DurationMinutes);
            var correct = topicSessions.Sum(session => session.CorrectCount ?? 0);
            var incorrect = topicSessions.Sum(session => session.IncorrectCount ?? 0);
            var total = topicSessions.Sum(session => session.TotalCount ?? ((session.CorrectCount ?? 0) + (session.IncorrectCount ?? 0)) + (session.EmptyCount ?? 0));
            var accuracy = total > 0 ? Math.Round((double)correct / total * 100, 1) : 0;
            var mastery = Math.Min(40, (int)(minutes / 120d * 40))
                + (total > 0 ? (int)(accuracy / 100d * 40) : 0)
                + Math.Min(20, topicSessions.Count * 4);

            return new ExamProgressDto(subject.Id, subject.Name, topic.Id, topic.Name, minutes, topicSessions.Count,
                correct, incorrect, total, Math.Round(correct - incorrect / wrongRatio, 2), accuracy, mastery,
                topicSessions.Count == 0 ? null : topicSessions.Max(session => session.CreatedAt));
        })).ToList();

        var totalMinutes = progresses.Sum(item => item.TotalMinutes);
        var totalQuestions = progresses.Sum(item => item.TotalCount);
        var totalCorrect = progresses.Sum(item => item.CorrectCount);
        var totalIncorrect = progresses.Sum(item => item.IncorrectCount);
        var overallAccuracy = totalQuestions > 0 ? Math.Round((double)totalCorrect / totalQuestions * 100, 1) : 0;
        return new ExamSummaryResponse(query.ExamType, totalMinutes, totalQuestions, totalCorrect, totalIncorrect,
            Math.Round(totalCorrect - totalIncorrect / wrongRatio, 2), overallAccuracy, progresses,
            progresses.OrderBy(item => item.MasteryScore).Take(4).ToList());
    }
}

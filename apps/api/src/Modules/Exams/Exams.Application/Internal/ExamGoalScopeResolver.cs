using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Internal;

internal sealed class ExamGoalScopeResolver(IExamRepository examRepository)
{
    public async Task<(ExamSubjectId? SubjectId, ExamTopicId? TopicId, IReadOnlyList<ExamSubject>? Curriculum)> ResolveAsync(
        string userId,
        ExamType examType,
        ExamGoalScope scope,
        Guid? rawSubjectId,
        Guid? rawTopicId,
        CancellationToken cancellationToken)
    {
        if (scope == ExamGoalScope.Exam)
            return (null, null, null);

        var subjectId = rawSubjectId.HasValue && rawSubjectId.Value != Guid.Empty
            ? new ExamSubjectId(rawSubjectId.Value)
            : throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var curriculum = await examRepository.GetCurriculumAsync(examType, userId, cancellationToken);
        var subject = curriculum.FirstOrDefault(item => item.Id == subjectId)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        if (scope == ExamGoalScope.Subject)
            return (subject.Id, null, curriculum);

        var topicId = rawTopicId.HasValue && rawTopicId.Value != Guid.Empty
            ? new ExamTopicId(rawTopicId.Value)
            : throw new UseCaseException(ExamsErrors.TopicNotFound);

        var topic = subject.Topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);

        return (subject.Id, topic.Id, curriculum);
    }
}

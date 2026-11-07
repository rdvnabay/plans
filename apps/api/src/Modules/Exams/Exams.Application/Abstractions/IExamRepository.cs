using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Abstractions;

/// <summary>Read-only exam curriculum and mock exam query port.</summary>
public interface IExamRepository
{
    Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(
        ExamType examType,
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyDictionary<ExamSubjectId, ExamSubject>> GetSubjectsByIdsAsync(
        IReadOnlyCollection<ExamSubjectId> subjectIds,
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyDictionary<ExamTopicId, ExamType>> GetExamTypesAsync(
        IReadOnlyCollection<ExamTopicId> topicIds,
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MockExam>> GetMockExamsAsync(
        string userId,
        ExamType examType,
        CancellationToken cancellationToken = default);

    Task<MockExam?> GetMockExamAsync(
        string userId,
        Guid id,
        CancellationToken cancellationToken = default);
}

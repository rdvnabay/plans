using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Abstractions;

/// <summary>Sınav müfredatı ve denemeler. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
public interface IExamRepository
{
    Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, string userId, CancellationToken cancellationToken = default);

    /// <summary>Tracked subject by id with shared topics and the user's own personal topics.</summary>
    Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, string? userId, CancellationToken cancellationToken = default);

    /// <summary>Read-only subjects by id with shared topics and the user's own personal topics.</summary>
    Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyDictionary<string, ExamType>> GetExamTypesAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default);
    void AddSubject(ExamSubject subject);
    void RemoveSubject(ExamSubject subject);

    Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, ExamType examType, CancellationToken cancellationToken = default);
    Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default);
    void AddMockExam(MockExam exam);
}

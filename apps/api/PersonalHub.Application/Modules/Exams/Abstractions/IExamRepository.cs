using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Abstractions;

public interface IExamRepository
{
    Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, string userId, CancellationToken cancellationToken = default);
    /// <summary>Tracked subject by id with shared topics and the user's own personal topics.</summary>
    Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, string userId, CancellationToken cancellationToken = default);
    /// <summary>Read-only subjects by id with shared topics and the user's own personal topics.</summary>
    Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default);
    Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, ExamType examType, CancellationToken cancellationToken = default);
    Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default);
    Task AddMockExamAsync(MockExam exam, CancellationToken cancellationToken = default);
    Task<ExamTopic> AddPersonalTopicAsync(string subjectId, string userId, string name, int order, CancellationToken cancellationToken = default);
}

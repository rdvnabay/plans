using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Exams;

public interface IExamRepository
{
    Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default);
    Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, CancellationToken cancellationToken = default);
    Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default);
}

using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Interfaces;

public interface IExamRepository
{
    Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default);
    Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, CancellationToken cancellationToken = default);
    Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default);
    Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default);

    Task AddTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default);
    Task UpdateTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default);
}

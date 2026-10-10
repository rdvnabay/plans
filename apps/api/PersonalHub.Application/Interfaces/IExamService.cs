using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface IExamService
{
    Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default);
    Task<ExamSummaryResponse> GetExamSummaryAsync(string userId, ExamType examType, CancellationToken cancellationToken = default);
    Task<ExamAnalyticsResponse> GetExamAnalyticsAsync(string userId, ExamType examType, string timeframe, CancellationToken cancellationToken = default);
    Task<ExamSubject> AddSubjectAsync(ExamType examType, string name, string icon, CancellationToken cancellationToken = default);
    Task<ExamSubject> UpdateSubjectAsync(string subjectId, string name, string icon, CancellationToken cancellationToken = default);
    Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default);

    Task<ExamTopic> AddTopicAsync(string subjectId, string name, int order, CancellationToken cancellationToken = default);
    Task<ExamTopic> UpdateTopicAsync(string subjectId, string topicId, string name, int order, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default);
}

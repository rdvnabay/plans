namespace PersonalHub.Modules.Exams.Application.Abstractions;

public interface IExamStudySessionReader
{
    Task<IReadOnlyList<ExamStudySession>> GetAllExamSessionsAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ExamStudySession>> GetExamSessionsSinceAsync(string userId, DateTime sinceUtc, CancellationToken cancellationToken = default);
}

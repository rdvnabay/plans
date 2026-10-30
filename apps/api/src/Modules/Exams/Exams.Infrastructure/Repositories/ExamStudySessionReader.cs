using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class ExamStudySessionReader(IStudySessionRepository repository) : IExamStudySessionReader
{
    public async Task<IReadOnlyList<ExamStudySession>> GetAllExamSessionsAsync(string userId, CancellationToken cancellationToken = default) =>
        (await repository.GetByModuleAsync(userId, ModuleType.Exam, cancellationToken)).Select(Map).ToList();

    public async Task<IReadOnlyList<ExamStudySession>> GetExamSessionsSinceAsync(string userId, DateTime sinceUtc, CancellationToken cancellationToken = default) =>
        (await repository.GetByModuleSinceAsync(userId, ModuleType.Exam, sinceUtc, cancellationToken)).Select(Map).ToList();

    private static ExamStudySession Map(PersonalHub.Domain.StudySessions.StudySession session) =>
        new(session.SubjectId, session.DurationMinutes, session.CorrectCount, session.IncorrectCount, session.EmptyCount, session.TotalCount, session.CreatedAt);
}

internal sealed class ExamTimeZoneProvider(IUserTimeZoneProvider provider) : IExamTimeZoneProvider
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) => provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

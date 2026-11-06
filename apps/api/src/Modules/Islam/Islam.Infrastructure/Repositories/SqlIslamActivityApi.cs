using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlIslamActivityApi(
    IStudySessionRepository sessionRepository,
    IUserTimeZoneProvider timeZoneProvider) : IIslamActivityRepository
{
    public async Task<IReadOnlyList<IslamActivitySession>> GetSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetByModuleAsync(userId, ModuleType.Islam, cancellationToken);
        return sessions
            .Select(session => new IslamActivitySession(
                session.Id.Value,
                session.UserId,
                session.SubjectId,
                session.SubjectName,
                session.DurationMinutes,
                session.Notes,
                session.CreatedAt))
            .ToArray();
    }

    public void AddSession(IslamActivitySession session) =>
        sessionRepository.Add(StudySession.Create(
            new StudySessionId(session.Id),
            session.UserId,
            ModuleType.Islam,
            session.SubjectId,
            session.SubjectName,
            session.DurationMinutes,
            session.CreatedAt,
            notes: session.Notes));

    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
}

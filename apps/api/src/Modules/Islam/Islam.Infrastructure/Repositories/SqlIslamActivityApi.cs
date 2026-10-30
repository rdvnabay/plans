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
    public async Task<IReadOnlyList<IslamActivitySession>> GetSessionsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetByModuleAsync(userId, ModuleType.Islam, cancellationToken);
        return sessions
            .Select(session => new IslamActivitySession(
                session.Id,
                session.UserId,
                session.SubjectId,
                session.SubjectName,
                session.DurationMinutes,
                session.Notes,
                session.CreatedAt))
            .ToArray();
    }

    public void AddSession(IslamActivitySession session) =>
        sessionRepository.Add(new StudySession
        {
            Id = session.Id,
            UserId = session.UserId,
            ModuleType = ModuleType.Islam,
            SubjectId = session.SubjectId,
            SubjectName = session.SubjectName,
            DurationMinutes = session.DurationMinutes,
            Notes = session.Notes,
            CreatedAt = session.CreatedAt
        });

    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
}

using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Infrastructure.Repositories;

internal sealed class SqlTechActivityApi(IStudySessionRepository sessionRepository) : ITechActivityRepository
{
    public async Task<IReadOnlyList<TechSessionSummary>> GetSessionSummariesAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetByModuleAsync(userId, ModuleType.Tech, cancellationToken);
        return sessions
            .Select(session => new TechSessionSummary(session.SubjectId, session.DurationMinutes))
            .ToArray();
    }

    public Guid AddSession(TechActivitySession session)
    {
        var studySession = StudySession.Create(
            StudySessionId.New(),
            session.UserId,
            ModuleType.Tech,
            session.TopicId,
            session.TopicTitle,
            session.DurationMinutes,
            DateTime.UtcNow,
            notes: session.Notes);

        sessionRepository.Add(studySession);
        return studySession.Id.Value;
    }
}

using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

internal sealed class SqlLanguagesActivityApi(IStudySessionRepository sessionRepository) : ILanguagesActivityRepository
{
    public async Task<IReadOnlyList<LanguagesSessionSummary>> GetSessionSummariesAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetByModuleAsync(userId, ModuleType.Language, cancellationToken);
        return sessions
            .Select(session => new LanguagesSessionSummary(session.SubjectId, session.DurationMinutes))
            .ToArray();
    }

    public Guid AddSession(LanguagesActivitySession session)
    {
        var studySession = StudySession.Create(
            StudySessionId.New(),
            session.UserId,
            ModuleType.Language,
            session.LanguageCode,
            $"{session.LanguageCode.ToUpperInvariant()} - {session.ActivityType}",
            session.DurationMinutes,
            session.SessionDate?.UtcDateTime ?? DateTime.UtcNow,
            notes: session.Notes,
            planBlockId: session.PlanBlockId);

        sessionRepository.Add(studySession);
        return studySession.Id.Value;
    }
}

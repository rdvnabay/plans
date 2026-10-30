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
        var studySession = new StudySession
        {
            UserId = session.UserId,
            ModuleType = ModuleType.Language,
            SubjectId = session.LanguageCode,
            SubjectName = $"{session.LanguageCode.ToUpperInvariant()} - {session.ActivityType}",
            DurationMinutes = session.DurationMinutes,
            Notes = session.Notes,
            PlanBlockId = session.PlanBlockId
        };
        if (session.SessionDate.HasValue)
            studySession.CreatedAt = session.SessionDate.Value.UtcDateTime;

        sessionRepository.Add(studySession);
        return studySession.Id;
    }
}

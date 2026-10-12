using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Language.RecordSession;

public sealed class RecordLanguageSessionCommandHandler(
    IStudySessionRepository sessionRepository)
{
    public Task HandleAsync(
        RecordLanguageSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var session = new StudySession
        {
            UserId = command.UserId,
            ModuleType = ModuleType.Language,
            SubjectId = command.LanguageCode,
            SubjectName = $"{command.LanguageCode.ToUpperInvariant()} - {request.ActivityType}",
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };

        return sessionRepository.AddAsync(session, cancellationToken);
    }
}

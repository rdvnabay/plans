using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Activity;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Language.RecordSession;

public sealed class RecordLanguageSessionCommandHandler(
    IStudySessionRepository sessionRepository)
{
    /// <returns>Oluşturulan oturumun kimliği (istemci "Geri al" için kullanır).</returns>
    public async Task<Guid> HandleAsync(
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
            Notes = request.Notes,
            PlanBlockId = request.PlanBlockId
        };
        if (request.SessionDate.HasValue)
            session.CreatedAt = request.SessionDate.Value.UtcDateTime;

        await sessionRepository.AddAsync(session, cancellationToken);
        return session.Id;
    }
}

using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Language.Commands.RecordSession;

public sealed class RecordLanguageSessionCommandHandler(
    IStudySessionRepository sessionRepository,
    IUnitOfWork unitOfWork)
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

        sessionRepository.Add(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return session.Id;
    }
}

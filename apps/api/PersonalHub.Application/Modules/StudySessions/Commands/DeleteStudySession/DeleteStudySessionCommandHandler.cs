using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Activity;

namespace PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;

public sealed class DeleteStudySessionCommandHandler(IStudySessionRepository repository)
{
    public async Task HandleAsync(DeleteStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await repository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        // Yalnız tek tek kaydedilen oturumlar silinebilir; kitap ve spor oturumları kendi modüllerinin kayıtlarına bağlıdır.
        if (session.ModuleType is not (PersonalHub.Domain.Enums.ModuleType.Exam or PersonalHub.Domain.Enums.ModuleType.Language))
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        await repository.DeleteAsync(session.Id, command.UserId, cancellationToken);
    }
}

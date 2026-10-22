using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;

public sealed class DeleteStudySessionCommandHandler(IStudySessionRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await repository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        // Yalnız tek başına girilen kayıtlar burada silinir; kitap kaydı kitabın ilerlemesini, spor kaydı spor
        // seansını yansıttığı için kendi modüllerinin uçlarından silinir.
        if (session.ModuleType is not (ModuleType.Exam or ModuleType.Language or ModuleType.Islam or ModuleType.Tech))
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        repository.Remove(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;

public sealed class DeleteStudySessionCommandHandler(IStudySessionStore store, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        // Yalnız tek başına girilen kayıtlar burada silinir; kitap kaydı kitabın ilerlemesini, spor kaydı spor
        // seansını yansıttığı için kendi modüllerinin uçlarından silinir.
        if (session.ModuleType is not (ModuleType.Exam or ModuleType.Language or ModuleType.Islam or ModuleType.Tech))
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        store.Remove(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

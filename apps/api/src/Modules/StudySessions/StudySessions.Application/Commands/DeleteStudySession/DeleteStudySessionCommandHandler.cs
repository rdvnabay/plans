using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;

public sealed class DeleteStudySessionCommandHandler(IStudySessionStore store, IStudySessionsUnitOfWork unitOfWork) : ICommandHandler<DeleteStudySessionCommand>
{
    public async Task HandleAsync(DeleteStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(new StudySessionId(command.SessionId), command.UserId, cancellationToken)
            ?? throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);

        // Yalnız tek başına girilen kayıtlar burada silinir; kitap kaydı kitabın ilerlemesini, spor kaydı spor
        // seansını yansıttığı için kendi modüllerinin uçlarından silinir.
        if (session.ModuleType is not (ModuleType.Exam or ModuleType.Language or ModuleType.Islam or ModuleType.Tech))
            throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);

        store.Remove(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

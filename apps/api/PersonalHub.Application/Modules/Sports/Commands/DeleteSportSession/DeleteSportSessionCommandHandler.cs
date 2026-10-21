using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;

namespace PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;

/// <summary>Spor seansını ve ortak aktivite günlüğündeki yansımasını tek kayıtta siler.</summary>
public sealed class DeleteSportSessionCommandHandler(
    ISportRepository sportRepository,
    IStudySessionRepository activityRepository,
    IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        sportRepository.RemoveSession(session);
        if (await activityRepository.GetBySourceAsync(command.UserId, session.Id, cancellationToken) is { } entry)
            activityRepository.Remove(entry);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

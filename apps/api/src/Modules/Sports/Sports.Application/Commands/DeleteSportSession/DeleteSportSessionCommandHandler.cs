using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

/// <summary>Spor seansını ve ortak aktivite günlüğündeki yansımasını tek kayıtta siler.</summary>
internal sealed class DeleteSportSessionCommandHandler(
    ISportRepository sportRepository,
    ISportsActivityApi activityApi,
    IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        sportRepository.RemoveSession(session);
        await activityApi.RemoveSportSessionAsync(command.UserId, session.Id, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

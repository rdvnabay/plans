using PersonalHub.Application.Interfaces;

namespace PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;

public sealed class DeleteSportSessionCommandHandler(ISportRepository sportRepository)
{
    public async Task HandleAsync(DeleteSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        await sportRepository.DeleteSessionAsync(session.Id, command.UserId, cancellationToken);
    }
}

using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;

namespace PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;

/// <summary>Spor seansını ve ortak aktivite günlüğündeki yansımasını aynı işlemde siler.</summary>
public sealed class DeleteSportSessionCommandHandler(
    ISportRepository sportRepository,
    IStudySessionRepository activityRepository,
    ITransactionRunner transactionRunner)
{
    public async Task HandleAsync(DeleteSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        await transactionRunner.ExecuteAsync(async token =>
        {
            await sportRepository.DeleteSessionAsync(session.Id, command.UserId, token);
            if (await activityRepository.GetBySourceAsync(command.UserId, session.Id, token) is { } entry)
                await activityRepository.DeleteAsync(entry.Id, command.UserId, token);
        }, cancellationToken);
    }
}

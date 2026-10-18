using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Mapping;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;

/// <summary>Spor seansını ve ortak aktivite günlüğündeki yansımasını aynı işlemde günceller.</summary>
public sealed class UpdateSportSessionCommandHandler(
    ISportRepository sportRepository,
    IStudySessionRepository activityRepository,
    ITransactionRunner transactionRunner,
    TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(UpdateSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        var request = command.Request;
        if (string.IsNullOrWhiteSpace(request.Branch))
            throw new ArgumentException("Sport branch is required.", nameof(request));
        if (request.DurationMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(request), "Duration must be greater than zero.");

        session.UpdateDetails(request.Branch, request.DurationMinutes, request.DistanceKm,
            request.CaloriesBurned, request.Notes, request.SessionDate ?? session.SessionDate);

        await transactionRunner.ExecuteAsync(async token =>
        {
            await sportRepository.UpdateSessionAsync(session, token);
            await SportActivityLog.SyncAsync(activityRepository, session, timeProvider.GetUtcNow().UtcDateTime, token);
        }, cancellationToken);
        return SportSessionProjection.ToDto(session);
    }
}

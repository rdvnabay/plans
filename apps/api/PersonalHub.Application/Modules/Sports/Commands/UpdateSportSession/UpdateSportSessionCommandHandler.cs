using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Sports;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;

public sealed class UpdateSportSessionCommandHandler(ISportRepository sportRepository)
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

        await sportRepository.UpdateSessionAsync(session, cancellationToken);
        return SportSessionProjection.ToDto(session);
    }
}

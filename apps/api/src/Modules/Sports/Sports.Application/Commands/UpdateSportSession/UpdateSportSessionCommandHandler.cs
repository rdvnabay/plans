using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

/// <summary>Spor seansını ve ortak aktivite günlüğündeki yansımasını tek kayıtta günceller.</summary>
internal sealed class UpdateSportSessionCommandHandler(
    ISportRepository sportRepository,
    ISportsActivityApi activityApi,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(UpdateSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        session.UpdateDetails(command.Branch, command.DurationMinutes, command.DistanceKm,
            command.CaloriesBurned, command.Notes, command.SessionDate ?? session.SessionDate);
        await activityApi.SyncSportSessionAsync(session.UserId, session.Id, session.Branch, session.DurationMinutes, session.Notes, session.SessionDate, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }
}

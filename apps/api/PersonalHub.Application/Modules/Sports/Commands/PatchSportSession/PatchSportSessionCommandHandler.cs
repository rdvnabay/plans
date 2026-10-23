using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Mapping;

namespace PersonalHub.Application.Modules.Sports.Commands.PatchSportSession;

public sealed class PatchSportSessionCommandHandler(
    ISportRepository sportRepository,
    IStudySessionRepository activityRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(PatchSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await sportRepository.GetSessionByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Sport session not found: {command.SessionId}");
        var request = command.Request;
        session.UpdateDetails(
            request.Branch ?? session.Branch,
            request.DurationMinutes ?? session.DurationMinutes,
            request.DistanceKmSpecified ? request.DistanceKm : session.DistanceKm,
            request.CaloriesBurnedSpecified ? request.CaloriesBurned : session.CaloriesBurned,
            request.NotesSpecified ? request.Notes : session.Notes,
            request.SessionDate ?? session.SessionDate);
        await SportActivityLog.SyncAsync(activityRepository, session, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;

public sealed class PatchSportSessionCommandHandler : ICommandHandler<PatchSportSessionCommand, SportSessionDto>
{
    private readonly ISportRepository _sportRepository;
    private readonly ISportsActivityApi _activityApi;
    private readonly ISportsUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal PatchSportSessionCommandHandler(
        ISportRepository sportRepository,
        ISportsActivityApi activityApi,
        ISportsUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _sportRepository = sportRepository;
        _activityApi = activityApi;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<SportSessionDto> HandleAsync(
        PatchSportSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var session = await _sportRepository.GetSessionByIdAsync(
            new SportSessionId(command.SessionId),
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(SportsErrors.SportSessionNotFound);

        session.UpdateDetails(
            command.Branch ?? session.Branch,
            command.DurationMinutes ?? session.DurationMinutes,
            command.DistanceKmSpecified ? command.DistanceKm : session.DistanceKm,
            command.CaloriesBurnedSpecified ? command.CaloriesBurned : session.CaloriesBurned,
            command.NotesSpecified ? command.Notes : session.Notes,
            command.SessionDate ?? session.SessionDate);

        await _activityApi.SyncSportSessionAsync(
            session.UserId,
            session.Id.Value,
            session.Branch,
            session.DurationMinutes,
            session.Notes,
            session.SessionDate,
            _timeProvider.GetUtcNow().UtcDateTime,
            cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

/// <summary>Spor seansını, günlükteki yansımasını ve mesafe rekorunu tek kayıtta yazar.</summary>
public sealed class RecordSportSessionCommandHandler : ICommandHandler<RecordSportSessionCommand, SportSessionDto>
{
    private readonly ISportRepository _sportRepository;
    private readonly ISportsActivityApi _activityApi;
    private readonly ISportsUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal RecordSportSessionCommandHandler(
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
        RecordSportSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var session = SportSession.Record(
            SportSessionId.New(),
            command.UserId,
            command.Branch,
            command.DurationMinutes,
            command.DistanceKm,
            command.CaloriesBurned,
            command.Notes,
            command.SessionDate ?? now,
            now,
            command.PlanBlockId);

        _sportRepository.AddSession(session);

        _activityApi.AddSportSession(
            command.UserId,
            session.Id.Value,
            session.Branch,
            session.DurationMinutes,
            session.Notes,
            session.SessionDate,
            now);

        if (session.DistanceKm is { } distanceKm)
        {
            await TrackDistanceRecordAsync(session, distanceKm, now, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }

    private async Task TrackDistanceRecordAsync(
        SportSession session,
        double distanceKm,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var record = await _sportRepository.GetDistanceRecordAsync(
            session.UserId,
            session.Branch,
            cancellationToken);

        if (record is null)
        {
            _sportRepository.AddRecord(PersonalRecord.ForDistance(
                PersonalRecordId.New(),
                session.UserId,
                session.Branch,
                distanceKm,
                now));
        }
        else
        {
            record.KeepBest(distanceKm, now);
        }
    }
}

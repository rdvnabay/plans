using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Application.Mapping;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

/// <summary>Spor seansını, günlükteki yansımasını ve mesafe rekorunu tek kayıtta yazar.</summary>
internal sealed class RecordSportSessionCommandHandler(ISportRepository sportRepository, ISportsActivityApi activityApi, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(RecordSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var session = SportSession.Record(command.UserId, command.Branch, command.DurationMinutes,
            command.DistanceKm, command.CaloriesBurned, command.Notes, command.SessionDate ?? now, command.PlanBlockId);
        sportRepository.AddSession(session);

        // Günlükteki zaman antrenman tarihidir; geçmiş güne girilen antrenman o güne sayılır.
        activityApi.AddSportSession(command.UserId, session.Id, session.Branch, session.DurationMinutes, session.Notes, session.SessionDate, now);

        if (session.DistanceKm is { } distanceKm)
            await TrackDistanceRecordAsync(session, distanceKm, now, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }

    private async Task TrackDistanceRecordAsync(SportSession session, double distanceKm, DateTime now, CancellationToken cancellationToken)
    {
        var record = await sportRepository.GetDistanceRecordAsync(session.UserId, session.Branch, cancellationToken);
        if (record == null)
            sportRepository.AddRecord(PersonalRecord.ForDistance(session.UserId, session.Branch, distanceKm, now));
        else
            record.KeepBest(distanceKm, now);
    }
}

using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Mapping;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

/// <summary>Spor seansını, günlükteki yansımasını ve mesafe rekorunu tek kayıtta yazar.</summary>
public sealed class RecordSportSessionCommandHandler(ISportRepository sportRepository, IStudySessionRepository activityRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(RecordSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        if (string.IsNullOrWhiteSpace(request.Branch))
            throw new ArgumentException("Sport branch is required.", nameof(request));
        if (request.DurationMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(request), "Duration must be greater than zero.");

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var session = SportSession.Record(command.UserId, request.Branch, request.DurationMinutes,
            request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate ?? now, request.PlanBlockId);
        sportRepository.AddSession(session);

        // Günlükteki zaman antrenman tarihidir; geçmiş güne girilen antrenman o güne sayılır.
        activityRepository.Add(StudySession.ForSport(command.UserId, session.Id, session.Branch, session.DurationMinutes,
            session.Notes, session.SessionDate, now));

        if (session.DistanceKm is { } distanceKm)
            await TrackDistanceRecordAsync(session, distanceKm, now, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return SportSessionProjection.ToDto(session);
    }

    private async Task TrackDistanceRecordAsync(SportSession session, double distanceKm, DateTime now, CancellationToken cancellationToken)
    {
        var record = (await sportRepository.GetRecordsAsync(session.UserId, cancellationToken))
            .FirstOrDefault(existing => existing.Branch == session.Branch && existing.Unit == PersonalRecord.DistanceUnit);
        if (record == null)
            sportRepository.AddRecord(PersonalRecord.ForDistance(session.UserId, session.Branch, distanceKm, now));
        else
            record.KeepBest(distanceKm, now);
    }
}

using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Mapping;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

public sealed class RecordSportSessionCommandHandler(ISportRepository sportRepository, IStudySessionRepository activityRepository, ITransactionRunner transactionRunner, TimeProvider timeProvider)
{
    public async Task<SportSessionDto> HandleAsync(RecordSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        if (string.IsNullOrWhiteSpace(request.Branch))
            throw new ArgumentException("Sport branch is required.", nameof(request));
        if (request.DurationMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(request), "Duration must be greater than zero.");

        var session = SportSession.Record(command.UserId, request.Branch, request.DurationMinutes,
            request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate ?? timeProvider.GetUtcNow().UtcDateTime, request.PlanBlockId);
        await transactionRunner.ExecuteAsync(async token =>
        {
            await sportRepository.AddSessionAsync(session, token);

            // Günlükteki zaman antrenman tarihidir; geçmiş güne girilen antrenman o güne sayılır.
            var activity = StudySession.ForSport(command.UserId, session.Id, session.Branch, session.DurationMinutes,
                session.Notes, session.SessionDate, timeProvider.GetUtcNow().UtcDateTime);
            await activityRepository.AddAsync(activity, token);

            if (session.DistanceKm.HasValue)
            {
                var record = (await sportRepository.GetRecordsAsync(command.UserId, token))
                    .FirstOrDefault(existing => existing.Branch == session.Branch && existing.Unit == PersonalRecord.DistanceUnit);
                if (record == null)
                {
                    await sportRepository.AddRecordAsync(new PersonalRecord
                    {
                        UserId = command.UserId,
                        Branch = session.Branch,
                        Title = $"En Uzun {session.Branch} Mesafesi",
                        Value = session.DistanceKm.Value,
                        Unit = PersonalRecord.DistanceUnit
                    }, token);
                }
                else if (session.DistanceKm.Value > record.Value)
                {
                    record.Value = session.DistanceKm.Value;
                    record.AchievedAt = timeProvider.GetUtcNow().UtcDateTime;
                    await sportRepository.UpdateRecordAsync(record, token);
                }
            }
        }, cancellationToken);

        return SportSessionProjection.ToDto(session);
    }
}

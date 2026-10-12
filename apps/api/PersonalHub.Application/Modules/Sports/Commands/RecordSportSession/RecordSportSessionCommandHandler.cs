using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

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
            request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate ?? timeProvider.GetUtcNow().UtcDateTime);
        await transactionRunner.ExecuteAsync(async token =>
        {
            await sportRepository.AddSessionAsync(session, token);

            var activity = new StudySession
            {
                CreatedAt = session.CreatedAt,
                UserId = command.UserId,
                ModuleType = ModuleType.Sports,
                SubjectId = session.Branch,
                SubjectName = $"{session.Branch} Seansı",
                DurationMinutes = session.DurationMinutes,
                Notes = session.Notes
            };
            await activityRepository.AddAsync(activity, token);

            if (session.DistanceKm.HasValue)
            {
                var record = (await sportRepository.GetRecordsAsync(command.UserId, token))
                    .FirstOrDefault(existing => existing.Branch == session.Branch && existing.Unit == "km");
                if (record == null)
                {
                    await sportRepository.AddRecordAsync(new PersonalRecord
                    {
                        UserId = command.UserId,
                        Branch = session.Branch,
                        Title = $"En Uzun {session.Branch} Mesafesi",
                        Value = session.DistanceKm.Value,
                        Unit = "km"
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

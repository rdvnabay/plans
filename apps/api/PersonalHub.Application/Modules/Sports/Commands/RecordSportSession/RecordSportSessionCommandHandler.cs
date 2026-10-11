using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

public sealed class RecordSportSessionCommandHandler(ISportRepository sportRepository, IStudySessionRepository activityRepository)
{
    public async Task<SportSessionDto> HandleAsync(RecordSportSessionCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        if (string.IsNullOrWhiteSpace(request.Branch))
            throw new ArgumentException("Sport branch is required.", nameof(request));
        if (request.DurationMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(request), "Duration must be greater than zero.");

        var session = SportSession.Record(command.UserId, request.Branch, request.DurationMinutes,
            request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate ?? DateTime.UtcNow);
        await sportRepository.AddSessionAsync(session, cancellationToken);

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
        await activityRepository.AddAsync(activity, cancellationToken);

        if (session.DistanceKm.HasValue)
        {
            var record = (await sportRepository.GetRecordsAsync(command.UserId, cancellationToken))
                .Where(existing => existing.Branch == session.Branch && existing.Unit == "km")
                .FirstOrDefault();
            if (record == null)
            {
                await sportRepository.AddRecordAsync(new PersonalRecord
                {
                    UserId = command.UserId,
                    Branch = session.Branch,
                    Title = $"En Uzun {session.Branch} Mesafesi",
                    Value = session.DistanceKm.Value,
                    Unit = "km"
                }, cancellationToken);
            }
            else if (session.DistanceKm.Value > record.Value)
            {
                record.Value = session.DistanceKm.Value;
                record.AchievedAt = DateTime.UtcNow;
                await sportRepository.UpdateRecordAsync(record, cancellationToken);
            }
        }

        return SportSessionProjection.ToDto(session);
    }
}

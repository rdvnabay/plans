using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Time;

namespace PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

/// <summary>Günlükteki sınav dışı kaydın zamanını, süresini veya içerik alanlarını düzeltir.</summary>
public sealed class AdjustStudySessionCommandHandler(
    IStudySessionStore store,
    IUnitOfWork unitOfWork,
    IStudySessionTimeZoneProvider timeZoneProvider,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(AdjustStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");
        if (session.ModuleType == ModuleType.Sports)
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        session.AdjustEntry(
            command.SessionDate?.UtcDateTime,
            command.DurationMinutes,
            command.SubjectName,
            command.StartPage,
            command.EndPage,
            command.Notes,
            StudySessionsTime.GetTimeZone(timeZoneId),
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

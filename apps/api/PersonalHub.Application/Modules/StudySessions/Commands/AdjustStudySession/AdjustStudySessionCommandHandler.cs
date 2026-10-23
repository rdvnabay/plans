using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Time;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.StudySessions.Commands.AdjustStudySession;

/// <summary>Günlükteki sınav dışı kaydın zamanını, süresini veya içerik alanlarını düzeltir.</summary>
public sealed class AdjustStudySessionCommandHandler(
    IStudySessionRepository repository,
    IUnitOfWork unitOfWork,
    IUserTimeZoneProvider timeZoneProvider,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(AdjustStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await repository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");
        if (session.ModuleType == ModuleType.Sports)
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        session.AdjustEntry(
            command.Request.SessionDate?.UtcDateTime,
            command.Request.DurationMinutes,
            command.Request.SubjectName,
            command.Request.StartPage,
            command.Request.EndPage,
            command.Request.Notes,
            PersonalHubTime.GetTimeZone(timeZoneId),
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Time;

namespace PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

/// <summary>Günlükteki sınav dışı kaydın zamanını, süresini veya içerik alanlarını düzeltir.</summary>
public sealed class AdjustStudySessionCommandHandler(
    IStudySessionStore store,
    IStudySessionsUnitOfWork unitOfWork,
    IStudySessionTimeZoneProvider timeZoneProvider,
    TimeProvider timeProvider) : ICommandHandler<AdjustStudySessionCommand>
{
    public async Task HandleAsync(AdjustStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(new StudySessionId(command.SessionId), command.UserId, cancellationToken)
            ?? throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);
        if (session.ModuleType == ModuleType.Sports)
            throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);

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

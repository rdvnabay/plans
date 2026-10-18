using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Modules.StudySessions.Contracts;

namespace PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;

public sealed class UpdateExamStudySessionCommandHandler(
    IStudySessionRepository repository,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(UpdateExamStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await repository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");
        if (session.ModuleType != PersonalHub.Domain.Enums.ModuleType.Exam)
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        session.UpdateExamResults(
            command.Request.DurationMinutes,
            command.Request.CorrectCount,
            command.Request.IncorrectCount,
            command.Request.EmptyCount,
            command.Request.Notes,
            timeProvider.GetUtcNow().UtcDateTime);

        await repository.UpdateAsync(session, command.UserId, cancellationToken);
    }
}

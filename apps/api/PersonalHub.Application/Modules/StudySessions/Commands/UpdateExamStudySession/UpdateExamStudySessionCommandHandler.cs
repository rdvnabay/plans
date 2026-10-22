using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.StudySessions.Contracts;

namespace PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;

public sealed class UpdateExamStudySessionCommandHandler(
    IStudySessionRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(UpdateExamStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await repository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");
        if (session.ModuleType != PersonalHub.Domain.SharedKernel.ModuleType.Exam)
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        session.UpdateExamResults(
            command.Request.DurationMinutes,
            command.Request.CorrectCount,
            command.Request.IncorrectCount,
            command.Request.EmptyCount,
            command.Request.Notes,
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

public sealed class UpdateExamStudySessionCommandHandler(
    IStudySessionStore store,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(UpdateExamStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(command.SessionId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Study session not found: {command.SessionId}");
        if (session.ModuleType != ModuleType.Exam)
            throw new KeyNotFoundException($"Study session not found: {command.SessionId}");

        session.UpdateExamResults(
            command.DurationMinutes,
            command.CorrectCount,
            command.IncorrectCount,
            command.EmptyCount,
            command.Notes,
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

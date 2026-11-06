using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

public sealed class UpdateExamStudySessionCommandHandler(
    IStudySessionStore store,
    IStudySessionsUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateExamStudySessionCommand>
{
    public async Task HandleAsync(UpdateExamStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var session = await store.GetByIdAsync(new StudySessionId(command.SessionId), command.UserId, cancellationToken)
            ?? throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);
        if (session.ModuleType != ModuleType.Exam)
            throw new UseCaseException(StudySessionsErrors.StudySessionNotFound);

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

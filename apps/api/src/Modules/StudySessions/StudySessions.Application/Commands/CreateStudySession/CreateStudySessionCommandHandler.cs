using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.StudySessions.Application.Mapping;

namespace PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

public sealed class CreateStudySessionCommandHandler(
    IStudySessionStore store,
    IStudySessionsUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<CreateStudySessionCommand, StudySessionResponse>
{
    public async Task<StudySessionResponse> HandleAsync(
        CreateStudySessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var emptyCount = command.EmptyCount ?? (command.TotalCount.HasValue
            ? Math.Max(0, command.TotalCount.Value - (command.CorrectCount ?? 0) - (command.IncorrectCount ?? 0))
            : null);
        var sessionDate = command.SessionDate?.UtcDateTime ?? timeProvider.GetUtcNow().UtcDateTime;

        var session = StudySession.Create(
            StudySessionId.New(),
            command.UserId,
            command.ModuleType,
            command.SubjectId,
            command.SubjectName,
            command.DurationMinutes,
            sessionDate,
            command.CorrectCount,
            command.IncorrectCount,
            emptyCount,
            command.TotalCount,
            notes: command.Notes,
            planBlockId: command.PlanBlockId);

        store.Add(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return StudySessionProjection.ToDto(session);
    }
}

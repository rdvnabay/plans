using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.StudySessions.Application.Mapping;

namespace PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

public sealed class CreateStudySessionCommandHandler(IStudySessionStore store, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<StudySessionResponse> HandleAsync(CreateStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var emptyCount = command.EmptyCount ?? (command.TotalCount.HasValue
            ? Math.Max(0, command.TotalCount.Value - (command.CorrectCount ?? 0) - (command.IncorrectCount ?? 0))
            : null);
        var session = new StudySession
        {
            UserId = command.UserId,
            ModuleType = command.ModuleType,
            SubjectId = command.SubjectId,
            SubjectName = command.SubjectName,
            DurationMinutes = command.DurationMinutes,
            CorrectCount = command.CorrectCount,
            IncorrectCount = command.IncorrectCount,
            EmptyCount = emptyCount,
            TotalCount = command.TotalCount,
            Notes = command.Notes,
            PlanBlockId = command.PlanBlockId,
            CreatedAt = command.SessionDate?.UtcDateTime ?? timeProvider.GetUtcNow().UtcDateTime
        };

        store.Add(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return StudySessionProjection.ToDto(session);
    }
}

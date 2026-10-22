using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.StudySessions.Contracts;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.StudySessions.Commands.CreateStudySession;

public sealed class CreateStudySessionCommandHandler(IStudySessionRepository repository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
{
    public async Task<StudySession> HandleAsync(CreateStudySessionCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var emptyCount = request.EmptyCount ?? (request.TotalCount.HasValue
            ? Math.Max(0, request.TotalCount.Value - (request.CorrectCount ?? 0) - (request.IncorrectCount ?? 0))
            : null);
        var session = new StudySession
        {
            UserId = command.UserId,
            ModuleType = request.ModuleType,
            SubjectId = request.SubjectId,
            SubjectName = request.SubjectName,
            DurationMinutes = request.DurationMinutes,
            CorrectCount = request.CorrectCount,
            IncorrectCount = request.IncorrectCount,
            EmptyCount = emptyCount,
            TotalCount = request.TotalCount,
            Notes = request.Notes,
            PlanBlockId = request.PlanBlockId,
            CreatedAt = request.SessionDate?.UtcDateTime ?? timeProvider.GetUtcNow().UtcDateTime
        };

        repository.Add(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return session;
    }
}

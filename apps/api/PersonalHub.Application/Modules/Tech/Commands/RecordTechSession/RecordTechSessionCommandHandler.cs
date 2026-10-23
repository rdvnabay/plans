using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Tech.Commands.RecordTechSession;

public sealed class RecordTechSessionCommandHandler(
    IStudySessionRepository sessionRepository,
    IUnitOfWork unitOfWork)
{
    public async Task<Guid> HandleAsync(RecordTechSessionCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var session = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Tech,
            SubjectId = request.TopicId,
            SubjectName = request.TopicTitle,
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };

        sessionRepository.Add(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return session.Id;
    }
}

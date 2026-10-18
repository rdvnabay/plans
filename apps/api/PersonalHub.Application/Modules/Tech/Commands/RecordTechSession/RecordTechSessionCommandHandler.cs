using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Tech.Commands.RecordTechSession;

public sealed class RecordTechSessionCommandHandler(IStudySessionRepository _sessionRepository)
{
    public async Task HandleAsync(RecordTechSessionCommand command, CancellationToken cancellationToken = default)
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

        await _sessionRepository.AddAsync(session, cancellationToken);
    }
}

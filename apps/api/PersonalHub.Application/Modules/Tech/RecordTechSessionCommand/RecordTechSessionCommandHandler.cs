using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Tech.RecordTechSessionCommand;

public sealed class RecordTechSessionCommandHandler(IStudySessionRepository _sessionRepository)
{
    public async Task HandleAsync(string userId, RecordTechSessionRequest request, CancellationToken cancellationToken = default)
    {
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
